/**
 * Modelo de parámetros del sintetizador y utilidades puras.
 * Todo en unidades del mundo real: Hz, segundos, cent, semitonos, 0..1.
 */

export type OscWave = 'sine' | 'triangle' | 'sawtooth' | 'square';
export type FilterType = 'lowpass' | 'highpass' | 'bandpass' | 'notch';
export type LfoTarget = 'none' | 'pitch' | 'cutoff' | 'amp';

export interface ADSR {
  attack: number;
  decay: number;
  sustain: number;
  release: number;
}

export interface FxParams {
  delayTime: number;
  delayFeedback: number;
  delayMix: number;
  reverbMix: number;
  drive: number;
}

export interface SynthParams {
  osc1: { wave: OscWave; octave: number; detune: number; level: number };
  osc2: { wave: OscWave; octave: number; detune: number; level: number };
  sub: { level: number };
  noise: { level: number };
  fm: { amount: number; ratio: number };
  filter: { type: FilterType; cutoff: number; q: number; slope: 12 | 24; envAmount: number };
  ampEnv: ADSR;
  filterEnv: ADSR;
  lfo: { wave: OscWave; rate: number; depth: number; target: LfoTarget };
  glide: number;
  volume: number;
  velToAmp: number;
  velToCutoff: number;
  bendRange: number;
  fx: FxParams;
}

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export const DEFAULT_PARAMS: SynthParams = {
  osc1: { wave: 'sawtooth', octave: 0, detune: 0, level: 0.72 },
  osc2: { wave: 'sawtooth', octave: 0, detune: 8, level: 0.28 },
  sub: { level: 0 },
  noise: { level: 0 },
  fm: { amount: 0, ratio: 2 },
  filter: { type: 'lowpass', cutoff: 1600, q: 1, slope: 24, envAmount: 0.25 },
  ampEnv: { attack: 0.01, decay: 0.35, sustain: 0.65, release: 0.4 },
  filterEnv: { attack: 0.02, decay: 0.4, sustain: 0.35, release: 0.4 },
  lfo: { wave: 'sine', rate: 5.2, depth: 0, target: 'none' },
  glide: 0,
  volume: 0.7,
  velToAmp: 0.6,
  velToCutoff: 0.25,
  bendRange: 2,
  fx: { delayTime: 0.3, delayFeedback: 0.35, delayMix: 0, reverbMix: 0, drive: 0 }
};

export function cloneParams(p: SynthParams): SynthParams {
  return JSON.parse(JSON.stringify(p)) as SynthParams;
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Mezcla profunda de un parche parcial sobre unos parámetros base (sin mutar la base). */
export function mergeParams(base: SynthParams, patch?: DeepPartial<SynthParams> | null): SynthParams {
  const out = cloneParams(base);
  if (!patch) return out;
  const apply = (target: Record<string, unknown>, src: Record<string, unknown>) => {
    for (const key of Object.keys(src)) {
      const val = src[key];
      if (isPlainObject(val) && isPlainObject(target[key])) {
        apply(target[key] as Record<string, unknown>, val);
      } else if (val !== undefined) {
        target[key] = val;
      }
    }
  };
  apply(out as unknown as Record<string, unknown>, patch as unknown as Record<string, unknown>);
  return out;
}

/** Lee un valor por ruta: getByPath(p, 'filter.cutoff'). */
export function getByPath(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc === null || acc === undefined) return undefined;
    return (acc as Record<string, unknown>)[key];
  }, obj);
}

/** Escribe un valor por ruta, mutando `obj`. */
export function setByPath<T>(obj: T, path: string, value: unknown): void {
  const keys = path.split('.');
  const last = keys.pop() as string;
  let cur: unknown = obj;
  for (const key of keys) cur = (cur as Record<string, unknown>)[key];
  (cur as Record<string, unknown>)[last] = value;
}

export function midiToFreq(note: number): number {
  return 440 * Math.pow(2, (note - 69) / 12);
}

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

export function noteName(note: number): string {
  const n = ((Math.round(note) % 12) + 12) % 12;
  const oct = Math.floor(Math.round(note) / 12) - 1;
  return `${NOTE_NAMES[n]}${oct}`;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

export function clamp01(v: number): number {
  return clamp(v, 0, 1);
}

/** Mapea un valor 0..1 a un rango (lineal o logarítmico). */
export function fromNormalized(norm: number, min: number, max: number, log = false): number {
  const n = clamp01(norm);
  if (log) return min * Math.pow(max / min, n);
  return min + (max - min) * n;
}

export function toNormalized(value: number, min: number, max: number, log = false): number {
  if (log) return clamp01(Math.log(value / min) / Math.log(max / min));
  return clamp01((value - min) / (max - min));
}

export const WAVE_LABELS: Record<OscWave, string> = {
  sine: 'Seno',
  triangle: 'Triángulo',
  sawtooth: 'Sierra',
  square: 'Cuadrada'
};

export const FILTER_LABELS: Record<FilterType, string> = {
  lowpass: 'Low-pass',
  highpass: 'High-pass',
  bandpass: 'Band-pass',
  notch: 'Notch'
};

export const LFO_TARGET_LABELS: Record<LfoTarget, string> = {
  none: 'Apagado',
  pitch: 'Afinación',
  cutoff: 'Filtro',
  amp: 'Amplitud'
};

/** Nota MIDI: A4 = 69 = 440 Hz. */
export const A4 = 69;

/** Frecuencias de las notas de una octava (C4 = 60). */
export const KEYBOARD_START = 48; // C3
export const KEYBOARD_KEYS = 25; // dos octavas + 1 (como el MPK Mini)
