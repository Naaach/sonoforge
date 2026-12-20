/**
 * Motor del secuenciador (docs/12 §6.3). Sin Svelte.
 * Reloj de «dos relojes»: un tic de Worker (25 ms) programa en el reloj de audio todo lo que cae en los próximos 120 ms.
 */
import { applyLiveParams, buildVoice, releaseVoice, type SynthEngine, type VoiceHandle } from './engine';
import type { SynthParams } from './params';
import { STEPS, VEL_ACCENT, VEL_NORMAL, stepMidi, type SeqPattern } from '../sequencer/model';

export const LOOKAHEAD = 0.12;
export const START_DELAY = 0.06;
export const LATE_LIMIT = 0.02;
const MAX_PER_TRACK = 4;
const MAX_TOTAL = 16;

/** Planificador puro (testeable con reloj falso): cada paso se programa exactamente una vez. */
export class StepScheduler {
  private step = 0;
  private nextTime = 0;

  constructor(
    private o: {
      bpm: () => number;
      swing: () => number;
      /** `when` ya incluye el swing; `dur` es la duración del paso. */
      schedule: (step: number, when: number, dur: number) => void;
      onLate?: () => void;
      onLoop?: () => void;
    }
  ) {}

  start(now: number): void {
    this.step = 0;
    this.nextTime = now + START_DELAY;
  }

  tick(now: number): void {
    while (this.nextTime < now + LOOKAHEAD) {
      const dur = 60 / this.o.bpm() / 4;
      const when = this.nextTime + (this.step % 2 === 1 ? this.o.swing() * dur : 0);
      if (when < now - LATE_LIMIT) this.o.onLate?.();
      else this.o.schedule(this.step, when, dur);
      this.step = (this.step + 1) % STEPS;
      if (this.step === 0) this.o.onLoop?.();
      this.nextTime += dur; // incremental: cambiar el BPM sonando no da saltos
    }
  }
}

interface Channel {
  gain: GainNode;
  voices: VoiceHandle[];
  lastFreq: number | null;
}

export class SequencerEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private channels: Channel[] = [];
  private sched: StepScheduler;
  private worker: Worker | null = null;
  private timer = 0;
  private raf = 0;
  private queue: { step: number; when: number }[] = [];
  private lastLate = -Infinity;
  playing = false;

  constructor(
    private o: {
      engine: SynthEngine;
      getPattern: () => SeqPattern;
      onStep: (step: number) => void;
      onLoop: () => void;
      onLate?: () => void;
    }
  ) {
    this.sched = new StepScheduler({
      bpm: () => this.o.getPattern().bpm,
      swing: () => this.o.getPattern().swing,
      schedule: (step, when, dur) => this.scheduleStep(step, when, dur),
      onLate: () => {
        const now = this.ctx?.currentTime ?? 0;
        if (now - this.lastLate > 10) {
          this.lastLate = now;
          this.o.onLate?.();
        }
      },
      onLoop: () => this.o.onLoop()
    });
  }

  private ensureGraph(): AudioContext {
    const ctx = this.o.engine.ctx as AudioContext;
    if (this.ctx === ctx && this.master) return ctx;
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0.8;
    this.master.connect(this.o.engine.externalIn as AudioNode);
    this.channels = Array.from({ length: 4 }, () => {
      const gain = ctx.createGain();
      gain.connect(this.master as GainNode);
      return { gain, voices: [], lastFreq: null };
    });
    this.refreshMix();
    return ctx;
  }

  async start(): Promise<void> {
    if (this.playing) return;
    const ctx = await this.o.engine.start();
    this.ensureGraph();
    this.sched.start(ctx.currentTime);
    this.playing = true;
    this.sched.tick(ctx.currentTime);
    this.startClock();
    const frame = () => {
      if (!this.playing || !this.ctx) return;
      const lat = this.ctx.outputLatency ?? this.ctx.baseLatency ?? 0;
      const t = this.ctx.currentTime - lat;
      while (this.queue.length && this.queue[0].when <= t) this.o.onStep(this.queue.shift()!.step);
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  private startClock(): void {
    const tick = () => this.ctx && this.sched.tick(this.ctx.currentTime);
    try {
      const url = URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),25)'], { type: 'text/javascript' }));
      this.worker = new Worker(url);
      URL.revokeObjectURL(url);
      this.worker.onmessage = tick;
    } catch {
      this.timer = window.setInterval(tick, 25); // shortcut: sin Worker se frena en pestañas en segundo plano
    }
  }

  stop(): void {
    this.playing = false;
    this.worker?.terminate();
    this.worker = null;
    clearInterval(this.timer);
    cancelAnimationFrame(this.raf);
    this.queue = [];
    if (this.ctx) {
      const t = this.ctx.currentTime;
      for (const ch of this.channels) for (const v of ch.voices) this.kill(v, t);
    }
    this.o.onStep(-1);
  }

  /** Recalcula fader / mute / solo de cada pista (llamar al cambiar el volumen o el estado). */
  refreshMix(): void {
    if (!this.ctx) return;
    const tracks = this.o.getPattern().tracks;
    const anySolo = tracks.some((t) => t.solo);
    tracks.forEach((t, i) => {
      const audible = !t.mute && (!anySolo || t.solo);
      this.channels[i]?.gain.gain.setTargetAtTime(audible ? t.volume * t.params.volume : 0, this.ctx!.currentTime, 0.015);
    });
  }

  /** Edición en directo: aplica los parámetros a las voces de la pista que aún suenan (también en release). */
  applyTrackParams(i: number, p: SynthParams): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const v of this.channels[i]?.voices ?? []) if (v.stopAt === null || v.stopAt > now) applyLiveParams(v, p, now);
    this.refreshMix();
  }

  /** Suena una nota suelta con el sonido de la pista `i` (teclado virtual / MIDI mientras se secuencia). */
  async playNote(i: number, note: number, velocity = 0.8, seconds = 0.4): Promise<void> {
    const ctx = await this.o.engine.start();
    this.ensureGraph();
    this.refreshMix();
    const t = this.o.getPattern().tracks[i];
    const when = ctx.currentTime + 0.004;
    const v = buildVoice(ctx, t.params, { note, velocity, startTime: when, destination: this.channels[i].gain, skipSilent: true });
    releaseVoice(v, when + seconds);
    v.sources[0].onended = () => v.nodes.forEach((n) => n.disconnect());
  }

  /** Suena un paso suelto (al encenderlo con el loop parado). */
  async audition(i: number, step: number): Promise<void> {
    const ctx = await this.o.engine.start();
    this.ensureGraph();
    this.refreshMix();
    this.playStep(i, step, ctx.currentTime + 0.01, 60 / this.o.getPattern().bpm / 4);
  }

  private kill(v: VoiceHandle, t: number): void {
    try {
      v.amp.gain.cancelScheduledValues(t);
      v.amp.gain.setTargetAtTime(0, t, 0.01);
      v.stopAt = t + 0.08;
      for (const s of v.sources) s.stop(v.stopAt);
    } catch {
      /* ya detenida */
    }
    v.released = true;
  }

  private scheduleStep(step: number, when: number, dur: number): void {
    this.queue.push({ step, when });
    for (let i = 0; i < 4; i++) this.playStep(i, step, when, dur);
  }

  private playStep(i: number, step: number, when: number, dur: number): void {
    const ctx = this.ctx as AudioContext;
    const p = this.o.getPattern();
    const t = p.tracks[i];
    const st = t.steps[step];
    const ch = this.channels[i];
    if (!st || st.state === 0 || !ch) return;
    const anySolo = p.tracks.some((x) => x.solo);
    if (t.mute || (anySolo && !t.solo)) return;

    if (t.choke) for (const v of ch.voices) v.amp.gain.setTargetAtTime(0, when, 0.008);
    // Tope de voces: la más antigua se apaga rápido.
    const all = this.channels.flatMap((c) => c.voices).sort((a, b) => a.startedAt - b.startedAt);
    if (ch.voices.length >= MAX_PER_TRACK) this.kill(ch.voices[0], when);
    else if (all.length >= MAX_TOTAL) this.kill(all[0], when);

    const note = stepMidi(t, st, p.root, p.scale);
    const v = buildVoice(ctx, t.params, {
      note,
      velocity: st.state === 2 ? VEL_ACCENT : VEL_NORMAL,
      startTime: when,
      destination: ch.gain,
      prevFreq: t.params.glide > 0.001 ? ch.lastFreq : null,
      skipSilent: true
    });
    ch.lastFreq = 440 * Math.pow(2, (note - 69) / 12);
    releaseVoice(v, when + t.gate * dur);
    ch.voices.push(v);
    v.sources[0].onended = () => {
      ch.voices = ch.voices.filter((x) => x !== v);
      for (const n of v.nodes) {
        try {
          n.disconnect();
        } catch {
          /* noop */
        }
      }
    };
  }

  dispose(): void {
    this.stop();
    this.master?.disconnect();
    this.master = null;
    this.ctx = null;
  }
}
