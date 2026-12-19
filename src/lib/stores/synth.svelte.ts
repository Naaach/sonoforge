import {
  DEFAULT_PARAMS,
  cloneParams,
  mergeParams,
  setByPath,
  type DeepPartial,
  type SynthParams
} from '../audio/params';
import { SynthEngine } from '../audio/engine';
import { progress } from './progress.svelte';
import { unaVez } from '../analytics';

class SynthStore {
  params = $state<SynthParams>(cloneParams(DEFAULT_PARAMS));
  activeNotes = $state<number[]>([]);
  lastNote = $state<number | null>(null);
  analyser = $state<AnalyserNode | null>(null);
  audioReady = $state(false);
  audioError = $state<string | null>(null);

  readonly engine = new SynthEngine(cloneParams(DEFAULT_PARAMS));

  async ensureAudio(): Promise<void> {
    if (this.audioReady) return;
    try {
      await this.engine.start();
      this.analyser = this.engine.analyser;
      this.audioReady = true;
      this.audioError = null;
      unaVez('audio-activado', 'audio-activado');
    } catch (err) {
      this.audioError = err instanceof Error ? err.message : 'No se pudo iniciar el audio.';
    }
  }

  /** Notas cuyo noteOff llegó antes de que terminase noteOn (primer clic, audio aún arrancando). */
  private pendingOff = new Set<number>();

  async noteOn(note: number, velocity = 0.8): Promise<void> {
    this.pendingOff.delete(note);
    await this.ensureAudio();
    if (!this.engine.started) return;
    this.engine.noteOn(note, velocity);
    if (!this.activeNotes.includes(note)) this.activeNotes = [...this.activeNotes, note];
    this.lastNote = note;
    progress.notePlayed();
    if (this.pendingOff.has(note)) {
      this.pendingOff.delete(note);
      this.noteOff(note);
    }
  }

  noteOff(note: number): void {
    if (!this.activeNotes.includes(note)) {
      this.pendingOff.add(note);
      return;
    }
    this.engine.noteOff(note);
    this.activeNotes = this.activeNotes.filter((n) => n !== note);
  }

  async playNote(note: number, velocity = 0.8, ms = 700): Promise<void> {
    await this.noteOn(note, velocity);
    window.setTimeout(() => this.noteOff(note), ms);
  }

  async toggleNote(note: number, velocity = 0.8): Promise<void> {
    if (this.activeNotes.includes(note)) this.noteOff(note);
    else await this.noteOn(note, velocity);
  }

  setParam(path: string, value: number | string): void {
    setByPath(this.params, path, value);
    this.engine.setParams(this.params);
  }

  setAll(params: SynthParams): void {
    this.params = cloneParams(params);
    this.engine.setParams(this.params);
  }

  /** Aplica un parche parcial sobre los valores por defecto. */
  applyPatch(patch?: DeepPartial<SynthParams> | null): void {
    this.setAll(mergeParams(DEFAULT_PARAMS, patch ?? null));
  }

  loadPresetParams(params: SynthParams): void {
    this.setAll(params);
  }

  allNotesOff(): void {
    this.engine.allNotesOff();
    this.activeNotes = [];
  }

  resetToInit(): void {
    this.applyPatch(null);
  }
}

export const synth = new SynthStore();
