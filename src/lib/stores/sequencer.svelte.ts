import { SequencerEngine } from '../audio/sequencer';
import { cloneParams, type SynthParams } from '../audio/params';
import { PRESET_BY_ID, presetParams } from '../presets';
import {
  defaultPattern,
  patternFromInit,
  midiToDegree,
  sanitizePattern,
  templatePattern,
  SCALES,
  type ScaleId,
  type SeqPattern,
  type StepState
} from '../sequencer/model';
import type { SeqInit } from '../content/types';
import { evento, unaVez } from '../analytics';
import { decodePattern, encodePattern } from '../sequencer/share';
import { presets } from './presets.svelte';
import { synth } from './synth.svelte';
import { toasts } from './ui.svelte';
import { tr } from '../i18n';

const KEY = 'timbre.sequencer.v1';

interface Persisted {
  lab: SeqPattern;
  lessons: Record<string, SeqPattern>;
  loops: Record<string, number>;
}

function load(): Persisted {
  const out: Persisted = { lab: defaultPattern(), lessons: {}, loops: {} };
  try {
    const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY);
    if (!raw) return out;
    const d = JSON.parse(raw) as { current?: unknown; lessons?: Record<string, unknown>; loops?: Record<string, unknown> };
    out.lab = sanitizePattern(d.current) ?? out.lab;
    for (const [id, v] of Object.entries(d.lessons ?? {})) {
      const p = sanitizePattern(v);
      if (p) out.lessons[id.slice(0, 40)] = p;
    }
    for (const [id, n] of Object.entries(d.loops ?? {})) if (typeof n === 'number' && Number.isFinite(n)) out.loops[id.slice(0, 40)] = Math.max(0, Math.floor(n));
  } catch {
    /* datos corruptos: se usa el patrón de ejemplo */
  }
  return out;
}

class SequencerStore {
  private saved0 = load();
  /** Un patrón por espacio: 'lab' (el del Laboratorio) o el id de un bloque `seq` de lección. */
  slots = $state<Record<string, SeqPattern>>({ ...this.saved0.lessons, lab: this.saved0.lab });
  loops = $state<Record<string, number>>(this.saved0.loops);
  slot = $state('lab');

  get pattern(): SeqPattern {
    return this.slots[this.slot];
  }
  set pattern(p: SeqPattern) {
    this.slots[this.slot] = p;
  }

  patternOf(id: string): SeqPattern | undefined {
    return this.slots[id];
  }

  /** Cambia de espacio (Laboratorio ↔ bloque de lección): un bloque no pisa el patrón del Laboratorio. */
  useSlot(id: string, init?: SeqInit): void {
    if (id === this.slot) return;
    this.stop();
    this.stopEditing();
    this.slots[id] ??= patternFromInit(init);
    this.slot = id;
    this.selectedStep = null;
    this.selectedTrack = 0;
  }
  playing = $state(false);
  step = $state(-1);
  selectedTrack = $state(0);
  selectedStep = $state<number | null>(null);

  /** Pista cuyo sonido edita el rack del Laboratorio (null = el rack edita el sintetizador). */
  editing = $state<number | null>(null);
  /** Patrón recibido por enlace, sin aplicar. */
  incoming = $state<SeqPattern | null>(null);
  /** Mientras se escucha un patrón ajeno: el propio se guarda aquí y no se pisa en localStorage. */
  private own: SeqPattern | null = null;
  private labBackup: SynthParams | null = null;
  private engine: SequencerEngine | null = null;
  private saveTimer = 0;

  constructor() {
    synth.onParamsChange = (p) => {
      if (this.editing === null) return;
      const t = this.pattern.tracks[this.editing];
      t.params = cloneParams(p);
      t.source = 'custom';
      this.engine?.applyTrackParams(this.editing, t.params);
      this.persist();
      unaVez('secuenciador-editar', 'secuenciador-editar');
    };
  }

  /** El rack pasa a editar el sonido de la pista `t`; se guarda el del Laboratorio para restaurarlo. */
  editTrack(t: number): void {
    this.selectedTrack = t;
    if (this.editing === null) this.labBackup = cloneParams(synth.params);
    this.editing = t;
    synth.setAll(this.pattern.tracks[t].params);
  }

  stopEditing(): void {
    if (this.editing === null) return;
    this.editing = null;
    if (this.labBackup) synth.setAll(this.labBackup);
    this.labBackup = null;
  }

  selectTrack(t: number): void {
    if (this.editing !== null) this.editTrack(t);
    else this.selectedTrack = t;
  }

  /** «Guardar como preset» desde la pista (cuenta para el reto de m13). */
  saveTrackAsPreset(name: string): string {
    const t = this.pattern.tracks[this.selectedTrack];
    const p = presets.save(name, t.params);
    t.source = p.id;
    t.name = p.name;
    this.persist();
    return p.name;
  }

  private eng(): SequencerEngine {
    this.engine ??= new SequencerEngine({
      engine: synth.engine,
      getPattern: () => this.pattern,
      onStep: (s) => (this.step = s),
      onLoop: () => (this.loops[this.slot] = (this.loops[this.slot] ?? 0) + 1),
      onLate: () => toasts.push(tr('Tu dispositivo va justo con tantas voces: baja el BPM o silencia una pista.'), 'warn')
    });
    return this.engine;
  }

  private persist(): void {
    if (this.own) return;
    clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify({
            current: this.slots.lab,
            lessons: Object.fromEntries(Object.entries(this.slots).filter(([k]) => k !== 'lab')),
            loops: this.loops
          }));
      } catch {
        /* sin espacio o modo privado */
      }
    }, 300);
  }

  /** Tras cualquier cambio: guarda y refresca la mezcla del motor. */
  private touch(): void {
    this.persist();
    this.engine?.refreshMix();
  }

  async play(): Promise<void> {
    await synth.ensureAudio();
    if (!synth.engine.started) return;
    await this.eng().start();
    this.playing = true;
    unaVez('secuenciador-play', 'secuenciador-play');
  }

  stop(): void {
    this.engine?.stop();
    this.playing = false;
    this.step = -1;
  }

  toggle(): void {
    if (this.playing) this.stop();
    else void this.play();
  }

  cycleStep(t: number, s: number): void {
    const st = this.pattern.tracks[t].steps[s];
    st.state = ((st.state + 1) % 3) as StepState;
    this.selectedTrack = t;
    this.selectedStep = s;
    if (st.state === 1 && !this.playing) void synth.ensureAudio().then(() => this.eng().audition(t, s));
    this.touch();
  }

  setDegree(t: number, s: number, degree: number): void {
    const st = this.pattern.tracks[t].steps[s];
    st.degree = Math.max(-40, Math.min(40, Math.round(degree)));
    if (st.state === 0) st.state = 1;
    void this.eng().audition(t, s); // también con el loop sonando: así se oye la nota que eliges
    this.touch();
  }

  /** Mueve un paso melódico un grado (o una octava) arriba/abajo. */
  nudge(t: number, s: number, dir: 1 | -1, octave = false): void {
    const st = this.pattern.tracks[t].steps[s];
    this.setDegree(t, s, st.degree + dir * (octave ? SCALES[this.pattern.scale].length : 1));
  }

  /**
   * Teclado virtual o MIDI con el secuenciador abierto: con un paso melódico seleccionado escribe la nota
   * (ajustada a la escala) y avanza. Devuelve true si la nota ya sonó aquí con el sonido de la pista;
   * si el rack edita la pista, el sintetizador ya suena igual y no hace falta.
   */
  onKeyboardNote(note: number, velocity: number): boolean {
    const t = this.selectedTrack;
    const tk = this.pattern.tracks[t];
    if (tk.kind === 'melodic' && this.selectedStep !== null) {
      const st = tk.steps[this.selectedStep];
      st.degree = midiToDegree(note, tk.octave, this.pattern.root, this.pattern.scale);
      if (st.state === 0) st.state = 1;
      this.selectedStep = (this.selectedStep + 1) % 16;
      this.persist();
      unaVez('secuenciador-midi-teclas', 'secuenciador-midi', { modo: 'teclas' });
    }
    if (this.editing !== null) return false;
    void this.eng().playNote(t, note, velocity);
    return true;
  }

  setBpm(bpm: number): void {
    this.pattern.bpm = Math.max(60, Math.min(180, Math.round(bpm) || 112));
    this.touch();
  }

  setSwing(v: number): void {
    this.pattern.swing = Math.max(0, Math.min(0.5, v));
    this.touch();
  }

  setScale(scale: ScaleId): void {
    this.pattern.scale = scale;
    this.touch();
  }

  setRoot(root: number): void {
    this.pattern.root = root;
    this.touch();
  }

  setOctave(t: number, oct: number): void {
    this.pattern.tracks[t].octave = Math.max(1, Math.min(6, oct));
    this.touch();
  }

  setKind(t: number, kind: 'drum' | 'melodic'): void {
    this.pattern.tracks[t].kind = kind;
    this.touch();
  }

  setMix(t: number, patch: { volume?: number; mute?: boolean; solo?: boolean; gate?: number; choke?: boolean }): void {
    Object.assign(this.pattern.tracks[t], patch);
    this.touch();
  }

  loadTemplate(id: string): void {
    this.pattern = templatePattern(id);
    this.selectedStep = null;
    evento('secuenciador-plantilla', { plantilla: id });
    this.touch();
  }

  /** Sonido de una pista desde un preset de fábrica o uno propio (`u-…`). */
  setTrackSound(t: number, id: string): void {
    const tr_ = this.pattern.tracks[t];
    const user = presets.userPresets.find((p) => p.id === id);
    const factory = PRESET_BY_ID[id];
    if (user) {
      tr_.params = cloneParams(user.params);
      tr_.name = user.name;
    } else if (factory) {
      tr_.params = presetParams(factory);
      tr_.name = factory.name;
      tr_.drumNote = factory.note ?? tr_.drumNote;
    } else return;
    tr_.source = id;
    if (this.editing === t) synth.setAll(tr_.params);
    this.engine?.applyTrackParams(t, tr_.params);
    unaVez(`secuenciador-sonido-${user ? 'propio' : id}`, 'secuenciador-sonido', { preset: user ? 'propio' : id });
    this.touch();
  }

  async shareLink(): Promise<string> {
    const base = location.href.split('#')[0] + '#/laboratorio/secuenciador?p=';
    const url = base + (await encodePattern(this.pattern));
    evento('secuenciador-compartido');
    try {
      await navigator.clipboard.writeText(url);
      toasts.push(tr('Enlace copiado. Quien lo abra oirá tu patrón con tus sonidos; no se guarda en ningún servidor.'), 'ok');
    } catch {
      toasts.push(url, 'info'); // sin portapapeles (http, permisos): al menos se puede copiar a mano
    }
    return url;
  }

  /** Lee `?p=` de la ruta (al abrir la pestaña o al cambiar el hash). */
  async openSharedFrom(query: string): Promise<void> {
    const code = new URLSearchParams(query).get('p');
    if (!code) return;
    const p = await decodePattern(code);
    if (!p) {
      toasts.push(tr('El enlace no es válido o es de otra versión.'), 'warn');
    } else {
      this.incoming = p;
      evento('secuenciador-compartido-abierto');
    }
    history.replaceState(null, '', location.href.split('?')[0]); // la query no se queda en la barra
  }

  listenIncoming(): void {
    if (!this.incoming) return;
    this.stopEditing();
    this.own ??= JSON.parse(JSON.stringify(this.pattern)) as SeqPattern;
    this.pattern = this.incoming;
    this.engine?.refreshMix();
    if (!this.playing) void this.play();
  }

  keepIncoming(): void {
    this.own = null;
    this.incoming = null;
    this.touch();
  }

  discardIncoming(): void {
    if (this.own) {
      this.pattern = this.own;
      this.own = null;
      this.touch();
    }
    this.incoming = null;
  }

  clearTrack(t: number): void {
    for (const s of this.pattern.tracks[t].steps) s.state = 0;
    this.touch();
  }

  dispose(): void {
    this.stop();
    this.stopEditing();
  }
}

export const sequencer = new SequencerStore();
