import { DEFAULT_PARAMS, mergeParams, type DeepPartial, type SynthParams } from './audio/params';

export interface Preset {
  id: string;
  name: string;
  family: string;
  blurb: string;
  /** Nota sugerida para escucharlo (MIDI). */
  note?: number;
  patch: DeepPartial<SynthParams>;
}

export const PRESET_FAMILIES = ['Todos', 'Base', 'Bajos', 'Leads', 'Pads', 'Plucks', 'Percusión', 'FX'] as const;

export const PRESETS: Preset[] = [
  {
    id: 'init',
    name: 'Init · onda base',
    family: 'Base',
    blurb: 'El punto de partida: dos sierras ligeramente desafinadas y un filtro paso bajo.',
    patch: {}
  },
  {
    id: 'bajo-redondo',
    name: 'Bajo redondo',
    family: 'Bajos',
    note: 45,
    blurb: 'Sierra + cuadrada una octava abajo, filtro cerrado y envolvente de filtro que abre un instante.',
    patch: {
      osc1: { wave: 'sawtooth', octave: -1, detune: 0, level: 0.82 },
      osc2: { wave: 'square', octave: -1, detune: 6, level: 0.3 },
      sub: { level: 0.55 },
      noise: { level: 0 },
      filter: { type: 'lowpass', cutoff: 420, q: 2.4, slope: 24, envAmount: 0.55 },
      ampEnv: { attack: 0.004, decay: 0.22, sustain: 0.68, release: 0.16 },
      filterEnv: { attack: 0.004, decay: 0.18, sustain: 0.15, release: 0.2 },
      lfo: { wave: 'sine', rate: 5, depth: 0, target: 'none' },
      fx: { delayMix: 0, reverbMix: 0.04, drive: 0.08, delayTime: 0.3, delayFeedback: 0.3 },
      volume: 0.72
    }
  },
  {
    id: 'bajo-fm',
    name: 'Bajo FM',
    family: 'Bajos',
    note: 45,
    blurb: 'Un seno grave con modulación de frecuencia suave: cálido pero con mordiente.',
    patch: {
      osc1: { wave: 'sine', octave: -1, detune: 0, level: 0.85 },
      osc2: { wave: 'sine', octave: -1, detune: 0, level: 0 },
      sub: { level: 0.35 },
      fm: { amount: 0.3, ratio: 1 },
      filter: { type: 'lowpass', cutoff: 1400, q: 0.8, slope: 24, envAmount: 0.2 },
      ampEnv: { attack: 0.003, decay: 0.3, sustain: 0.55, release: 0.14 },
      filterEnv: { attack: 0.004, decay: 0.2, sustain: 0.3, release: 0.15 },
      fx: { drive: 0.12, reverbMix: 0.05, delayMix: 0 },
      volume: 0.68
    }
  },
  {
    id: 'lead-brillante',
    name: 'Lead brillante',
    family: 'Leads',
    note: 69,
    blurb: 'Dos sierras desafinadas, ataque rápido, un toque de glide y delay.',
    patch: {
      osc1: { wave: 'sawtooth', octave: 0, detune: 0, level: 0.72 },
      osc2: { wave: 'sawtooth', octave: 0, detune: 9, level: 0.36 },
      sub: { level: 0.1 },
      filter: { type: 'lowpass', cutoff: 3200, q: 1.2, slope: 24, envAmount: 0.35 },
      ampEnv: { attack: 0.008, decay: 0.25, sustain: 0.75, release: 0.3 },
      filterEnv: { attack: 0.01, decay: 0.25, sustain: 0.4, release: 0.3 },
      glide: 0.06,
      lfo: { wave: 'sine', rate: 5.4, depth: 0.12, target: 'pitch' },
      fx: { delayTime: 0.28, delayFeedback: 0.32, delayMix: 0.18, reverbMix: 0.1, drive: 0.05 },
      volume: 0.68
    }
  },
  {
    id: 'pad-amplio',
    name: 'Pad amplio',
    family: 'Pads',
    note: 57,
    blurb: 'Ataque lento, filtro que respira con el LFO y mucha reverberación.',
    patch: {
      osc1: { wave: 'sawtooth', octave: 0, detune: -7, level: 0.55 },
      osc2: { wave: 'triangle', octave: 0, detune: 7, level: 0.5 },
      sub: { level: 0.15 },
      filter: { type: 'lowpass', cutoff: 1150, q: 0.7, slope: 24, envAmount: 0.15 },
      ampEnv: { attack: 0.55, decay: 0.8, sustain: 0.8, release: 1.3 },
      filterEnv: { attack: 0.7, decay: 0.6, sustain: 0.5, release: 0.8 },
      lfo: { wave: 'sine', rate: 0.25, depth: 0.2, target: 'cutoff' },
      fx: { delayTime: 0.42, delayFeedback: 0.35, delayMix: 0.16, reverbMix: 0.55, drive: 0 },
      volume: 0.6
    }
  },
  {
    id: 'cuerdas',
    name: 'Cuerdas analógicas',
    family: 'Pads',
    note: 60,
    blurb: 'Dos sierras separadas en octava, vibrato sutil y medio espacio.',
    patch: {
      osc1: { wave: 'sawtooth', octave: 0, detune: -10, level: 0.5 },
      osc2: { wave: 'sawtooth', octave: 0, detune: 10, level: 0.5 },
      sub: { level: 0.1 },
      filter: { type: 'lowpass', cutoff: 2400, q: 0.8, slope: 24, envAmount: 0.25 },
      ampEnv: { attack: 0.18, decay: 0.5, sustain: 0.85, release: 0.5 },
      filterEnv: { attack: 0.25, decay: 0.4, sustain: 0.5, release: 0.4 },
      lfo: { wave: 'sine', rate: 5.2, depth: 0.05, target: 'pitch' },
      fx: { delayTime: 0.35, delayFeedback: 0.3, delayMix: 0.1, reverbMix: 0.3, drive: 0.03 },
      volume: 0.62
    }
  },
  {
    id: 'organo',
    name: 'Órgano aditivo',
    family: 'Pads',
    note: 60,
    blurb: 'Solo senos (fundamental, octava y sub) sumados: un timbre limpio y estable.',
    patch: {
      osc1: { wave: 'sine', octave: 0, detune: 0, level: 0.6 },
      osc2: { wave: 'sine', octave: 1, detune: 0, level: 0.34 },
      sub: { level: 0.5 },
      filter: { type: 'lowpass', cutoff: 9000, q: 0.4, slope: 12, envAmount: 0 },
      ampEnv: { attack: 0.004, decay: 0.1, sustain: 0.95, release: 0.12 },
      filterEnv: { attack: 0.01, decay: 0.2, sustain: 0.5, release: 0.2 },
      fx: { reverbMix: 0.12, delayMix: 0 },
      volume: 0.62
    }
  },
  {
    id: 'pluck-cristalino',
    name: 'Pluck cristalino',
    family: 'Plucks',
    note: 72,
    blurb: 'Ataque inmediato, caída corta y un delay que dibuja el eco.',
    patch: {
      osc1: { wave: 'triangle', octave: 1, detune: 0, level: 0.6 },
      osc2: { wave: 'sine', octave: 0, detune: 0, level: 0.4 },
      sub: { level: 0 },
      filter: { type: 'lowpass', cutoff: 4800, q: 2, slope: 24, envAmount: 0.2 },
      ampEnv: { attack: 0.002, decay: 0.16, sustain: 0, release: 0.22 },
      filterEnv: { attack: 0.002, decay: 0.12, sustain: 0, release: 0.15 },
      fx: { delayTime: 0.22, delayFeedback: 0.3, delayMix: 0.22, reverbMix: 0.25, drive: 0 },
      volume: 0.66
    }
  },
  {
    id: 'campana-fm',
    name: 'Campana FM',
    family: 'Plucks',
    note: 69,
    blurb: 'Un seno que modula a otro con ratio inarmónico: metal, campana, cristal.',
    patch: {
      osc1: { wave: 'sine', octave: 0, detune: 0, level: 0.8 },
      osc2: { wave: 'sine', octave: 0, detune: 0, level: 0 },
      sub: { level: 0 },
      fm: { amount: 0.55, ratio: 3.5 },
      filter: { type: 'lowpass', cutoff: 8000, q: 0.5, slope: 12, envAmount: 0 },
      ampEnv: { attack: 0.002, decay: 1.4, sustain: 0, release: 0.8 },
      filterEnv: { attack: 0.01, decay: 0.8, sustain: 0.2, release: 0.4 },
      fx: { delayTime: 0.34, delayFeedback: 0.3, delayMix: 0.16, reverbMix: 0.3, drive: 0 },
      volume: 0.62
    }
  },
  {
    id: 'kick-sintetico',
    name: 'Kick sintético',
    family: 'Percusión',
    note: 48,
    blurb: 'Seno grave con caída rapidísima. Toca C3 (o más grave) para sentirlo.',
    patch: {
      osc1: { wave: 'sine', octave: -1, detune: 0, level: 0.95 },
      osc2: { wave: 'sine', octave: -1, detune: 0, level: 0 },
      sub: { level: 0 },
      noise: { level: 0.04 },
      filter: { type: 'lowpass', cutoff: 700, q: 0.6, slope: 24, envAmount: 0.8 },
      ampEnv: { attack: 0.001, decay: 0.34, sustain: 0, release: 0.12 },
      filterEnv: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.1 },
      fx: { drive: 0.15, reverbMix: 0.02, delayMix: 0 },
      volume: 0.78
    }
  },
  {
    id: 'caja-ruido',
    name: 'Caja de ruido',
    family: 'Percusión',
    note: 48,
    blurb: 'Ruido filtrado en banda con una cola corta: un snare básico.',
    patch: {
      osc1: { wave: 'triangle', octave: 0, detune: 0, level: 0.22 },
      osc2: { wave: 'sine', octave: 0, detune: 0, level: 0 },
      sub: { level: 0 },
      noise: { level: 0.85 },
      filter: { type: 'bandpass', cutoff: 1800, q: 1.5, slope: 12, envAmount: 0.25 },
      ampEnv: { attack: 0.001, decay: 0.16, sustain: 0, release: 0.12 },
      filterEnv: { attack: 0.001, decay: 0.1, sustain: 0, release: 0.1 },
      fx: { drive: 0.1, reverbMix: 0.08, delayMix: 0.06, delayTime: 0.18, delayFeedback: 0.2 },
      volume: 0.7
    }
  },
  {
    id: 'riser',
    name: 'Riser',
    family: 'FX',
    note: 57,
    blurb: 'Ruido con filtro que se abre y ataque largo: la subida antes del drop.',
    patch: {
      osc1: { wave: 'sawtooth', octave: 0, detune: 0, level: 0.3 },
      osc2: { wave: 'sawtooth', octave: 1, detune: 12, level: 0.18 },
      sub: { level: 0 },
      noise: { level: 0.8 },
      filter: { type: 'lowpass', cutoff: 300, q: 4, slope: 24, envAmount: 1 },
      ampEnv: { attack: 1.8, decay: 0.2, sustain: 1, release: 0.5 },
      filterEnv: { attack: 2.5, decay: 0.1, sustain: 1, release: 0.3 },
      lfo: { wave: 'sine', rate: 5, depth: 0.25, target: 'cutoff' },
      fx: { delayTime: 0.4, delayFeedback: 0.4, delayMix: 0.2, reverbMix: 0.45, drive: 0.05 },
      volume: 0.55
    }
  }
];

export const PRESET_BY_ID: Record<string, Preset> = Object.fromEntries(PRESETS.map((p) => [p.id, p]));

export function presetParams(p: Preset): SynthParams {
  return mergeParams(DEFAULT_PARAMS, p.patch);
}

export function presetById(id: string): SynthParams | null {
  const p = PRESET_BY_ID[id];
  return p ? presetParams(p) : null;
}
