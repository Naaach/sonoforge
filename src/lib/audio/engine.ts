/**
 * Motor de sonido de Sonoforge — núcleo didáctico sobre Web Audio API.
 *
 * - Cada nota crea una "voz": 2 osciladores + sub + ruido + FM + filtro
 *   + envolventes + LFO + vibrato.
 * - La UI puede actualizar en caliente cutoff, resonancia, niveles y detune
 *   de las voces que ya están sonando.
 * - `renderPatchOffline` usa el mismo constructor de voz para representar
 *   el timbre sin altavoces; sirve para comparar tu sonido con el objetivo.
 */

import {
  DEFAULT_PARAMS,
  clamp,
  clamp01,
  cloneParams,
  midiToFreq,
  type ADSR,
  type SynthParams
} from './params';

const OSC_GAIN = 0.28;
const MAX_VOICES = 10;
const NOISE_CACHE = new WeakMap<BaseAudioContext, AudioBuffer>();

export type VoiceSource = OscillatorNode | AudioBufferSourceNode | ConstantSourceNode;

export interface VoiceOsc {
  node: OscillatorNode;
  gain: GainNode;
  kind: 'osc1' | 'osc2' | 'sub';
  baseDetune: number;
  baseLevel: number;
  mult: number;
}

export interface VoiceFilterEnv {
  cs: ConstantSourceNode;
  gain: GainNode;
  attack: number;
  decay: number;
  sustain: number;
  release: number;
}

export interface VoiceHandle {
  note: number;
  velocity: number;
  startedAt: number;
  oscillators: VoiceOsc[];
  filters: BiquadFilterNode[];
  amp: GainNode;
  ampEnv: ADSR;
  releaseTime: number;
  velCutoffScale: number;
  filterEnv: VoiceFilterEnv | null;
  lfoGain: GainNode | null;
  lfoNode: OscillatorNode | null;
  noiseGain: GainNode | null;
  fm: { mod: OscillatorNode; gain: GainNode } | null;
  vibrato: GainNode;
  sources: VoiceSource[];
  nodes: AudioNode[];
  released: boolean;
  stopAt: number | null;
}

export interface BuildVoiceOptions {
  note: number;
  /** 0..1 */
  velocity: number;
  startTime: number;
  destination: AudioNode;
  prevFreq?: number | null;
  bendCents?: number;
  /** 0..1 */
  modWheel?: number;
  /** No crear osciladores con nivel ~0 (solo el secuenciador; el Laboratorio los necesita para subirlos en vivo). */
  skipSilent?: boolean;
}

export function dbForResonance(type: SynthParams['filter']['type'], q: number, second: boolean): number {
  if (type === 'lowpass' || type === 'highpass') {
    // En low/high-pass, Web Audio interpreta Q en dB.
    return second ? 0.0001 : Math.min(30, Math.max(0, q) * 1.5);
  }
  // En band-pass / notch, Q es lineal.
  return second ? 0.7 : 0.5 + Math.max(0, q) * 0.8;
}

function getNoiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  let buf = NOISE_CACHE.get(ctx);
  if (!buf) {
    const length = Math.floor(ctx.sampleRate * 1.5);
    buf = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let seed = 22222;
    for (let i = 0; i < length; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      data[i] = (seed / 4294967296) * 2 - 1;
    }
    NOISE_CACHE.set(ctx, buf);
  }
  return buf;
}

function lfoDepth(target: SynthParams['lfo']['target'], depth: number, cutoff: number): number {
  if (target === 'pitch') return depth * 120; // cents
  if (target === 'cutoff') return depth * Math.max(150, cutoff * 2.5);
  return depth * 0.45;
}

/** Crea una voz completa y la conecta a `destination`, con sus envolventes programadas. */
export function buildVoice(ctx: BaseAudioContext, params: SynthParams, o: BuildVoiceOptions): VoiceHandle {
  const freq = midiToFreq(o.note);
  const vel = clamp01(o.velocity);
  const velAmp = 1 - params.velToAmp + params.velToAmp * vel;
  const velCutoffScale = 1 + params.velToCutoff * (vel - 0.72);
  const baseCutoff = clamp(params.filter.cutoff * velCutoffScale, 20, 18000);
  const bendCents = o.bendCents ?? 0;
  const modWheel = clamp01(o.modWheel ?? 0);

  const amp = ctx.createGain();
  amp.gain.value = 0.0001;
  amp.connect(o.destination);

  const mix = ctx.createGain();
  mix.gain.value = 1;
  const nodes: AudioNode[] = [amp, mix];
  const sources: VoiceSource[] = [];
  const oscillators: VoiceOsc[] = [];

  const addOsc = (
    kind: VoiceOsc['kind'],
    wave: SynthParams['osc1']['wave'],
    mult: number,
    detune: number,
    level: number
  ) => {
    if (o.skipSilent && level < 0.0001) return;
    const node = ctx.createOscillator();
    node.type = wave;
    const targetFreq = freq * mult;
    if (o.prevFreq && params.glide > 0.001) {
      node.frequency.setValueAtTime(Math.max(1, o.prevFreq * mult), o.startTime);
      node.frequency.exponentialRampToValueAtTime(Math.max(1, targetFreq), o.startTime + params.glide);
    } else {
      node.frequency.setValueAtTime(Math.max(1, targetFreq), o.startTime);
    }
    node.detune.setValueAtTime(detune + bendCents, o.startTime);
    const gain = ctx.createGain();
    gain.gain.value = level * OSC_GAIN;
    node.connect(gain);
    gain.connect(mix);
    node.start(o.startTime);
    sources.push(node);
    nodes.push(node, gain);
    oscillators.push({ node, gain, kind, baseDetune: detune, baseLevel: level * OSC_GAIN, mult });
  };

  addOsc('osc1', params.osc1.wave, Math.pow(2, params.osc1.octave), params.osc1.detune, params.osc1.level);
  addOsc('osc2', params.osc2.wave, Math.pow(2, params.osc2.octave), params.osc2.detune, params.osc2.level);
  addOsc('sub', 'sine', 0.5, 0, params.sub.level);

  // Ruido blanco (buffer fijo, en bucle)
  let noiseGain: GainNode | null = null;
  if (params.noise.level > 0.0001 || !o.skipSilent) {
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    src.loop = true;
    const g = ctx.createGain();
    g.gain.value = params.noise.level * 0.2;
    noiseGain = g;
    src.connect(g);
    g.connect(mix);
    src.start(o.startTime);
    sources.push(src);
    nodes.push(src, g);
  }

  // FM: un seno modula la frecuencia del oscilador 1
  const osc1Node = oscillators.find((x) => x.kind === 'osc1')?.node;
  const carrierFreq = freq * Math.pow(2, params.osc1.octave);
  let fm: VoiceHandle['fm'] = null;
  if (osc1Node && (params.fm.amount > 0.001 || !o.skipSilent)) {
    const modNode = ctx.createOscillator();
    modNode.type = 'sine';
    modNode.frequency.setValueAtTime(carrierFreq * params.fm.ratio, o.startTime);
    const modGain = ctx.createGain();
    modGain.gain.setValueAtTime(carrierFreq * params.fm.amount * 8, o.startTime);
    fm = { mod: modNode, gain: modGain };
    modNode.connect(modGain);
    modGain.connect(osc1Node.frequency);
    modNode.start(o.startTime);
    sources.push(modNode);
    nodes.push(modNode, modGain);
  }

  // Filtro (1 biquad para 12 dB/oct, 2 en cascada para 24 dB/oct)
  const f1 = ctx.createBiquadFilter();
  f1.type = params.filter.type;
  f1.frequency.setValueAtTime(baseCutoff, o.startTime);
  f1.Q.setValueAtTime(dbForResonance(params.filter.type, params.filter.q, false), o.startTime);
  mix.connect(f1);
  nodes.push(f1);
  const filters: BiquadFilterNode[] = [f1];
  let tail: AudioNode = f1;
  if (params.filter.slope === 24) {
    const f2 = ctx.createBiquadFilter();
    f2.type = params.filter.type;
    f2.frequency.setValueAtTime(baseCutoff, o.startTime);
    f2.Q.setValueAtTime(dbForResonance(params.filter.type, params.filter.q, true), o.startTime);
    f1.connect(f2);
    filters.push(f2);
    nodes.push(f2);
    tail = f2;
  }
  tail.connect(amp);

  // Envolvente de filtro: suma Hz (ConstantSource → Gain → frequency) sobre el cutoff base.
  let filterEnv: VoiceFilterEnv | null = null;
  const envAmount = clamp01(params.filter.envAmount);
  const span = baseCutoff * envAmount * 18;
  if (span > 0.01) {
    const cs = ctx.createConstantSource();
    cs.offset.value = 1;
    const eg = ctx.createGain();
    eg.gain.value = 0;
    cs.connect(eg);
    eg.connect(f1.frequency);
    if (filters[1]) eg.connect(filters[1].frequency);
    cs.start(o.startTime);
    const fe = params.filterEnv;
    const a = Math.max(0.001, fe.attack);
    const d = Math.max(0.001, fe.decay);
    const s = clamp01(fe.sustain);
    eg.gain.setValueAtTime(0, o.startTime);
    eg.gain.linearRampToValueAtTime(span, o.startTime + a);
    eg.gain.linearRampToValueAtTime(span * s, o.startTime + a + d);
    sources.push(cs);
    nodes.push(cs, eg);
    filterEnv = { cs, gain: eg, attack: a, decay: d, sustain: s, release: Math.max(0.001, fe.release) };
  }

  // LFO de modulación (pitch / cutoff / amplitud)
  let lfoGain: GainNode | null = null;
  let lfoNode: OscillatorNode | null = null;
  const lfo = params.lfo;
  if (lfo.target !== 'none' && (lfo.depth > 0.0001 || !o.skipSilent)) {
    const node = ctx.createOscillator();
    node.type = lfo.wave;
    node.frequency.value = lfo.rate;
    lfoNode = node;
    lfoGain = ctx.createGain();
    lfoGain.gain.value = lfoDepth(lfo.target, lfo.depth, baseCutoff);
    node.connect(lfoGain);
    if (lfo.target === 'pitch') {
      for (const osc of oscillators) lfoGain.connect(osc.node.detune);
    } else if (lfo.target === 'cutoff') {
      lfoGain.connect(f1.frequency);
      if (filters[1]) lfoGain.connect(filters[1].frequency);
    } else {
      lfoGain.connect(amp.gain);
    }
    node.start(o.startTime);
    sources.push(node);
    nodes.push(node, lfoGain);
  }

  // Vibrato ligado al mod wheel (siempre presente, profundidad va por la rueda)
  const vibNode = ctx.createOscillator();
  vibNode.type = 'sine';
  vibNode.frequency.value = 5.5;
  const vibrato = ctx.createGain();
  vibrato.gain.value = modWheel * 35;
  vibNode.connect(vibrato);
  for (const osc of oscillators) vibrato.connect(osc.node.detune);
  vibNode.start(o.startTime);
  sources.push(vibNode);
  nodes.push(vibNode, vibrato);

  // Envolvente de amplitud (ADSR) sobre la salida de la voz
  const env = params.ampEnv;
  // Ataque mínimo de 8 ms: garantiza varios quanta de render incluso en contextos
  // en vivo (donde el render-ahead puede "tragarse" un ataque de 1–3 ms) y evita
  // el escalón inicial en ondas como la cuadrada.
  const a = Math.max(0.008, env.attack);
  const d = Math.max(0.001, env.decay);
  const s = clamp01(env.sustain);
  const peak = 0.9 * velAmp;
  const g = amp.gain;
  g.setValueAtTime(0.0001, o.startTime);
  g.exponentialRampToValueAtTime(Math.max(0.0002, peak), o.startTime + a);
  g.exponentialRampToValueAtTime(Math.max(0.0002, peak * s), o.startTime + a + d);

  return {
    note: o.note,
    velocity: vel,
    startedAt: o.startTime,
    oscillators,
    filters,
    amp,
    ampEnv: env,
    releaseTime: Math.max(0.01, env.release),
    velCutoffScale,
    filterEnv,
    lfoGain,
    lfoNode,
    noiseGain,
    fm,
    vibrato,
    sources,
    nodes,
    released: false,
    stopAt: null
  };
}

/** Programa el release de una voz y detiene sus fuentes. */
export function releaseVoice(v: VoiceHandle, when: number, fast = false): void {
  if (v.released) return;
  v.released = true;
  const t = Math.max(when, v.startedAt + 0.004);
  const rel = fast ? Math.min(0.03, v.releaseTime) : Math.max(0.02, v.releaseTime);

  // Release universal y sin clic: cancela los eventos futuros y decae
  // exponencialmente con setTargetAtTime. No depende de `cancelAndHoldAtTime`
  // (ausente en Safari/Firefox) ni de leer `param.value` (poco fiable durante
  // una automatización), que son las dos causas típicas de clic en el release.
  const tc = Math.max(0.005, rel / 4);
  try {
    v.amp.gain.cancelScheduledValues(t);
  } catch {
    /* noop */
  }
  v.amp.gain.setTargetAtTime(0, t, tc);

  // Desvanece la modulación al soltar (un LFO→amplitud no debe seguir modulando).
  if (v.lfoGain) {
    try {
      v.lfoGain.gain.setTargetAtTime(0, t, 0.02);
    } catch {
      /* noop */
    }
  }
  try {
    v.vibrato.gain.setTargetAtTime(0, t, 0.02);
  } catch {
    /* noop */
  }
  if (v.filterEnv) {
    try {
      v.filterEnv.gain.gain.cancelScheduledValues(t);
    } catch {
      /* noop */
    }
    v.filterEnv.gain.gain.setTargetAtTime(0, t, Math.max(0.005, Math.min(v.filterEnv.release, rel * 2) / 4));
  }

  v.stopAt = t + rel + 0.08;
  // Fuerza silencio exacto justo antes de detener las fuentes (evita el corte abrupto).
  try {
    v.amp.gain.setValueAtTime(0, v.stopAt - 0.002);
  } catch {
    /* noop */
  }
  for (const s of v.sources) {
    try {
      s.stop(v.stopAt);
    } catch {
      /* ya detenido */
    }
  }
}

function disconnectVoice(v: VoiceHandle): void {
  for (const n of v.nodes) {
    try {
      n.disconnect();
    } catch {
      /* noop */
    }
  }
}

export function makeImpulse(ctx: BaseAudioContext, seconds = 2.4): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  let seed = 987654321;
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const noise = (seed / 4294967296) * 2 - 1;
      const env = Math.pow(1 - i / len, 3.2);
      data[i] = noise * env;
    }
  }
  return buf;
}

export function makeDriveCurve(amount: number): Float32Array<ArrayBuffer> {
  const n = 1024;
  const curve = new Float32Array(n);
  if (amount < 0.001) {
    for (let i = 0; i < n; i++) curve[i] = (i * 2) / (n - 1) - 1;
    return curve;
  }
  const k = 1 + amount * 24;
  const norm = Math.tanh(k);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / (n - 1) - 1;
    curve[i] = Math.tanh(k * x) / norm;
  }
  return curve;
}

/** Aplica en caliente cutoff, resonancia, ondas, niveles y detune a una voz que ya suena. */
export function applyLiveParams(v: VoiceHandle, p: SynthParams, now: number, bendCents = 0): void {
  const cutoff = clamp(p.filter.cutoff * v.velCutoffScale, 20, 18000);
  for (const [i, f] of v.filters.entries()) {
    f.type = p.filter.type;
    f.frequency.setTargetAtTime(cutoff, now, 0.015);
    f.Q.setTargetAtTime(dbForResonance(p.filter.type, p.filter.q, i > 0), now, 0.015);
  }
  for (const osc of v.oscillators) {
    const spec = osc.kind === 'osc1' ? p.osc1 : osc.kind === 'osc2' ? p.osc2 : null;
    const level = spec ? spec.level : p.sub.level;
    osc.gain.gain.setTargetAtTime(level * OSC_GAIN, now, 0.012);
    if (spec) {
      osc.node.type = spec.wave;
      osc.baseDetune = spec.detune;
      osc.node.detune.setTargetAtTime(spec.detune + bendCents, now, 0.012);
      osc.mult = Math.pow(2, spec.octave);
      osc.node.frequency.setTargetAtTime(Math.max(1, midiToFreq(v.note) * osc.mult), now, 0.012);
    }
  }
  v.noiseGain?.gain.setTargetAtTime(p.noise.level * 0.2, now, 0.012);
  if (v.fm) {
    const carrier = midiToFreq(v.note) * Math.pow(2, p.osc1.octave);
    v.fm.mod.frequency.setTargetAtTime(carrier * p.fm.ratio, now, 0.012);
    v.fm.gain.gain.setTargetAtTime(carrier * p.fm.amount * 8, now, 0.012);
  }
  // El destino del LFO (tono/corte/volumen) se cablea al crear la nota; el resto sí cambia en vivo.
  if (v.lfoNode && v.lfoGain) {
    v.lfoNode.type = p.lfo.wave;
    v.lfoNode.frequency.setTargetAtTime(p.lfo.rate, now, 0.015);
    v.lfoGain.gain.setTargetAtTime(lfoDepth(p.lfo.target, p.lfo.depth, cutoff), now, 0.015);
  }
}

/**
 * Motor en vivo: grafo maestro (voz → drive → dry/delay/reverb → master → limitador → analyser → salida).
 */
export class SynthEngine {
  ctx: AudioContext | null = null;
  analyser: AnalyserNode | null = null;
  params: SynthParams = cloneParams(DEFAULT_PARAMS);

  private master: GainNode | null = null;
  private sum: GainNode | null = null;
  private voiceBus: GainNode | null = null;
  private driveNode: WaveShaperNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFb: GainNode | null = null;
  private delayWet: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbWet: GainNode | null = null;
  private limiter: DynamicsCompressorNode | null = null;
  private extIn: GainNode | null = null;

  private voices: VoiceHandle[] = [];
  private held = new Map<number, VoiceHandle>();
  private sustained: VoiceHandle[] = [];
  private sustainOn = false;
  private bendNorm = 0;
  private modWheel = 0;
  private lastFreq: number | null = null;

  constructor(params?: SynthParams) {
    if (params) this.params = cloneParams(params);
  }

  /** Nodo donde enchufar fuentes externas (suman antes del limitador y del analyser). */
  get externalIn(): AudioNode | null {
    return this.extIn;
  }

  get started(): boolean {
    return this.ctx !== null;
  }

  async start(): Promise<AudioContext> {
    if (!this.ctx) {
      const w = window as unknown as {
        AudioContext: typeof AudioContext;
        webkitAudioContext?: typeof AudioContext;
      };
      const Ctor = w.AudioContext ?? w.webkitAudioContext;
      this.ctx = new Ctor({ latencyHint: 'interactive' });
      this.buildGraph();
    }
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    return this.ctx;
  }

  private buildGraph(): void {
    const ctx = this.ctx as AudioContext;
    const master = ctx.createGain();
    master.gain.value = clamp01(this.params.volume) * 0.8;

    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -6;
    limiter.knee.value = 8;
    limiter.ratio.value = 8;
    limiter.attack.value = 0.005;
    limiter.release.value = 0.25;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.82;

    const sum = ctx.createGain();
    const voiceBus = ctx.createGain();
    const driveNode = ctx.createWaveShaper();
    driveNode.oversample = '2x';
    driveNode.curve = makeDriveCurve(this.params.fx.drive);

    const dry = ctx.createGain();
    dry.gain.value = 1;

    const delayNode = ctx.createDelay(1.5);
    delayNode.delayTime.value = this.params.fx.delayTime;
    const delayFb = ctx.createGain();
    delayFb.gain.value = this.params.fx.delayFeedback * 0.9;
    const delayWet = ctx.createGain();
    delayWet.gain.value = this.params.fx.delayMix;

    const reverbNode = ctx.createConvolver();
    reverbNode.buffer = makeImpulse(ctx, 2.4);
    const reverbWet = ctx.createGain();
    reverbWet.gain.value = this.params.fx.reverbMix * 0.35;

    // Entrada externa (secuenciador): después del master del Lab y antes del limitador.
    const extIn = ctx.createGain();
    extIn.connect(limiter);
    this.extIn = extIn;

    voiceBus.connect(driveNode);
    driveNode.connect(dry);
    dry.connect(sum);
    driveNode.connect(delayNode);
    delayNode.connect(delayFb);
    delayFb.connect(delayNode);
    delayNode.connect(delayWet);
    delayWet.connect(sum);
    driveNode.connect(reverbNode);
    reverbNode.connect(reverbWet);
    reverbWet.connect(sum);
    sum.connect(master);
    master.connect(limiter);
    limiter.connect(analyser);
    analyser.connect(ctx.destination);

    this.master = master;
    this.sum = sum;
    this.voiceBus = voiceBus;
    this.driveNode = driveNode;
    this.delayNode = delayNode;
    this.delayFb = delayFb;
    this.delayWet = delayWet;
    this.reverbNode = reverbNode;
    this.reverbWet = reverbWet;
    this.limiter = limiter;
    this.analyser = analyser;
  }

  /** Aplica cambios de parámetros en caliente a las voces activas y al grafo maestro. */
  setParams(p: SynthParams): void {
    this.params = cloneParams(p);
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.master) this.master.gain.setTargetAtTime(clamp01(p.volume) * 0.8, now, 0.02);

    if (this.driveNode) this.driveNode.curve = makeDriveCurve(p.fx.drive);
    if (this.delayNode) this.delayNode.delayTime.setTargetAtTime(clamp(p.fx.delayTime, 0.01, 1.4), now, 0.05);
    if (this.delayFb) this.delayFb.gain.setTargetAtTime(clamp(p.fx.delayFeedback, 0, 0.95) * 0.9, now, 0.05);
    if (this.delayWet) this.delayWet.gain.setTargetAtTime(clamp01(p.fx.delayMix), now, 0.05);
    if (this.reverbWet) this.reverbWet.gain.setTargetAtTime(clamp01(p.fx.reverbMix) * 0.35, now, 0.05);

    for (const v of this.voices) {
      if (v.released) continue;
      applyLiveParams(v, p, now, this.bendNorm * p.bendRange * 100);
    }
  }

  private activeVoiceCount(): number {
    let n = 0;
    for (const v of this.voices) if (!v.released) n++;
    return n;
  }

  private enforcePolyphony(now: number): void {
    let guard = 0;
    while (this.activeVoiceCount() >= MAX_VOICES && guard < MAX_VOICES + 2) {
      guard++;
      let oldest: VoiceHandle | null = null;
      for (const v of this.voices) {
        if (v.released) continue;
        if (!oldest || v.startedAt < oldest.startedAt) oldest = v;
      }
      if (!oldest) break;
      releaseVoice(oldest, now, true);
      this.held.forEach((hv, k) => {
        if (hv === oldest) this.held.delete(k);
      });
      this.sustained = this.sustained.filter((x) => x !== oldest);
      this.scheduleCleanup(oldest);
    }
  }

  private scheduleCleanup(v: VoiceHandle): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const stopAt = v.stopAt ?? ctx.currentTime + v.releaseTime + 0.1;
    const delay = Math.max(40, (stopAt - ctx.currentTime) * 1000 + 140);
    window.setTimeout(() => {
      this.voices = this.voices.filter((x) => x !== v);
      disconnectVoice(v);
    }, delay);
  }

  private release(v: VoiceHandle, when: number, fast = false): void {
    if (v.released) return;
    releaseVoice(v, when, fast);
    this.scheduleCleanup(v);
  }

  /** Dispara una nota. Debe llamarse después de `start()`. */
  noteOn(note: number, velocity = 0.8): void {
    const ctx = this.ctx;
    if (!ctx || !this.voiceBus) return;
    const now = ctx.currentTime;

    const prev = this.held.get(note);
    if (prev) {
      this.held.delete(note);
      this.release(prev, now, true);
    }

    this.enforcePolyphony(now);

    const startTime = now + 0.004;
    const voice = buildVoice(ctx, this.params, {
      note,
      velocity: clamp01(velocity),
      startTime,
      destination: this.voiceBus,
      prevFreq: this.params.glide > 0.001 ? this.lastFreq : null,
      bendCents: this.bendNorm * this.params.bendRange * 100,
      modWheel: this.modWheel
    });
    this.lastFreq = midiToFreq(note);
    this.voices.push(voice);
    this.held.set(note, voice);
  }

  noteOff(note: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const v = this.held.get(note);
    if (!v) return;
    this.held.delete(note);
    if (this.sustainOn) {
      this.sustained.push(v);
    } else {
      this.release(v, ctx.currentTime);
    }
  }

  setSustain(on: boolean): void {
    if (on === this.sustainOn) return;
    this.sustainOn = on;
    if (!on && this.ctx) {
      const now = this.ctx.currentTime;
      for (const v of this.sustained) this.release(v, now);
      this.sustained = [];
    }
  }

  setPitchBend(norm: number): void {
    this.bendNorm = clamp(norm, -1, 1);
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const cents = this.bendNorm * this.params.bendRange * 100;
    for (const v of this.voices) {
      if (v.released) continue;
      for (const osc of v.oscillators) {
        if (osc.kind === 'sub') continue;
        osc.node.detune.setTargetAtTime(osc.baseDetune + cents, now, 0.008);
      }
    }
  }

  setModWheel(v: number): void {
    this.modWheel = clamp01(v);
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const voice of this.voices) {
      if (voice.released) continue;
      voice.vibrato.gain.setTargetAtTime(this.modWheel * 35, now, 0.02);
    }
  }

  /** Apaga todas las voces (pánico). */
  allNotesOff(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const v of this.voices) {
      if (!v.released) this.release(v, now, true);
    }
    this.held.clear();
    this.sustained = [];
  }

  getActiveNotes(): number[] {
    return [...this.held.keys()];
  }

  dispose(): void {
    this.allNotesOff();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.analyser = null;
    }
  }
}

// ---------------------------------------------------------------------------
// Render offline + evaluación de "replica el sonido"
// ---------------------------------------------------------------------------

import { compareFeatures, extractFeatures, type AudioFeatures, type MatchResult } from './fft';

export interface OfflineOptions {
  note?: number;
  /** 0..1 */
  velocity?: number;
  duration?: number;
  hold?: number;
  sampleRate?: number;
}

function resolveOffline(opts: OfflineOptions = {}) {
  const sampleRate = opts.sampleRate ?? 44100;
  const duration = opts.duration ?? 2.2;
  const hold = opts.hold ?? Math.min(0.8, duration * 0.45);
  const note = opts.note ?? 57;
  const velocity = opts.velocity ?? 0.75;
  return { sampleRate, duration, hold, note, velocity };
}

/** Renderiza una nota del parche a un buffer mono (sin efectos, para analizar el timbre). */
export async function renderPatchOffline(params: SynthParams, opts: OfflineOptions = {}): Promise<Float32Array<ArrayBuffer>> {
  const { sampleRate, duration, hold, note, velocity } = resolveOffline(opts);
  const off = new OfflineAudioContext(1, Math.ceil(sampleRate * duration), sampleRate);
  const out = off.createGain();
  out.gain.value = 1;
  out.connect(off.destination);
  const voice = buildVoice(off, params, { note, velocity, startTime: 0.01, destination: out });
  releaseVoice(voice, hold + 0.01);
  const buffer = await off.startRendering();
  return new Float32Array(buffer.getChannelData(0));
}

export async function featuresOf(params: SynthParams, opts: OfflineOptions = {}): Promise<AudioFeatures> {
  const { sampleRate, hold } = resolveOffline(opts);
  const samples = await renderPatchOffline(params, opts);
  return extractFeatures(samples, sampleRate, hold + 0.01);
}

const targetFeaturesCache = new Map<string, AudioFeatures>();

export function clearFeatureCache(): void {
  targetFeaturesCache.clear();
}

/** Compara el timbre del parche actual con el parche objetivo (0..100). */
export async function evaluateReplica(
  current: SynthParams,
  target: SynthParams,
  opts: OfflineOptions = {}
): Promise<MatchResult> {
  const key = JSON.stringify([target, opts]);
  let targetFeatures = targetFeaturesCache.get(key);
  if (!targetFeatures) {
    targetFeatures = await featuresOf(target, opts);
    if (targetFeaturesCache.size > 60) targetFeaturesCache.clear();
    targetFeaturesCache.set(key, targetFeatures);
  }
  const currentFeatures = await featuresOf(current, opts);
  return compareFeatures(currentFeatures, targetFeatures);
}
