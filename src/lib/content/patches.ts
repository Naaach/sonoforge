import { DEFAULT_PARAMS, mergeParams, type DeepPartial, type SynthParams } from '../audio/params';

/**
 * Parche "limpio": un único seno, sin filtro ni efectos.
 * Es el lienzo en blanco de los primeros módulos.
 */
export const CLEAN_PATCH: SynthParams = mergeParams(DEFAULT_PARAMS, {
  osc1: { wave: 'sine', octave: 0, detune: 0, level: 0.8 },
  osc2: { wave: 'sine', octave: 0, detune: 0, level: 0 },
  sub: { level: 0 },
  noise: { level: 0 },
  fm: { amount: 0, ratio: 2 },
  filter: { type: 'lowpass', cutoff: 12000, q: 0.5, slope: 12, envAmount: 0 },
  ampEnv: { attack: 0.01, decay: 0.3, sustain: 0.8, release: 0.25 },
  filterEnv: { attack: 0.01, decay: 0.3, sustain: 0.5, release: 0.2 },
  lfo: { wave: 'sine', rate: 5, depth: 0, target: 'none' },
  glide: 0,
  fx: { delayTime: 0.3, delayFeedback: 0.3, delayMix: 0, reverbMix: 0, drive: 0 },
  volume: 0.65
});

/** Parche limpio + ajustes parciales. Devuelve siempre un SynthParams completo. */
export function clean(overrides: DeepPartial<SynthParams> = {}): SynthParams {
  return mergeParams(CLEAN_PATCH, overrides);
}
