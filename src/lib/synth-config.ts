/**
 * Catálogo declarativo de controles del sintetizador: se usa para pintar
 * el panel (knobs, selectores) y para nombrar parámetros en los ejercicios.
 */
import { FILTER_LABELS, LFO_TARGET_LABELS, WAVE_LABELS } from './audio/params';

export interface KnobSpec {
  type: 'knob';
  path: string;
  label: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
  log?: boolean;
  format: (v: number) => string;
}

export interface ChoiceSpec {
  type: 'choice';
  path: string;
  label: string;
  options: { value: string | number; label: string }[];
}

export type ControlSpec = KnobSpec | ChoiceSpec;

export interface SectionSpec {
  id: string;
  label: string;
  hint: string;
  controls: ControlSpec[];
}

export interface PanelGroup {
  id: string;
  label: string;
  sections: string[];
}

const pct = (v: number) => `${Math.round(v * 100)} %`;
const secs = (v: number) =>
  v < 1 ? `${Math.round(v * 1000)} ms` : `${v.toFixed(v < 10 ? 2 : 1)} s`;
const hz = (v: number) =>
  v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1)} kHz` : `${Math.round(v)} Hz`;
const cents = (v: number) => `${Math.round(v)} ct`;
const octs = (v: number) => `${v > 0 ? '+' : ''}${v} oct`;
const semis = (v: number) => `±${Math.round(v)} st`;
const num1 = (v: number) => `${v.toFixed(1)}`;
const num2 = (v: number) => `${v.toFixed(2)}`;

const waveOptions = (Object.keys(WAVE_LABELS) as (keyof typeof WAVE_LABELS)[]).map((w) => ({
  value: w,
  label: WAVE_LABELS[w]
}));

export const SECTIONS: SectionSpec[] = [
  {
    id: 'osc1',
    label: 'Oscilador 1',
    hint: 'La onda principal. Su forma decide el color base del sonido.',
    controls: [
      { type: 'choice', path: 'osc1.wave', label: 'Forma de onda', options: waveOptions },
      { type: 'knob', path: 'osc1.octave', label: 'Octava', min: -2, max: 2, step: 1, format: octs },
      { type: 'knob', path: 'osc1.detune', label: 'Detune', min: -50, max: 50, step: 1, unit: 'ct', format: cents },
      { type: 'knob', path: 'osc1.level', label: 'Nivel', min: 0, max: 1, step: 0.01, format: pct }
    ]
  },
  {
    id: 'osc2',
    label: 'Oscilador 2',
    hint: 'Una segunda onda para engordar, desafinar o cambiar de registro.',
    controls: [
      { type: 'choice', path: 'osc2.wave', label: 'Forma de onda', options: waveOptions },
      { type: 'knob', path: 'osc2.octave', label: 'Octava', min: -2, max: 2, step: 1, format: octs },
      { type: 'knob', path: 'osc2.detune', label: 'Detune', min: -50, max: 50, step: 1, unit: 'ct', format: cents },
      { type: 'knob', path: 'osc2.level', label: 'Nivel', min: 0, max: 1, step: 0.01, format: pct }
    ]
  },
  {
    id: 'extras',
    label: 'Sub · Ruido · FM',
    hint: 'Capas extra: refuerzo de graves, ruido y modulación de frecuencia.',
    controls: [
      { type: 'knob', path: 'sub.level', label: 'Sub (octava abajo)', min: 0, max: 1, step: 0.01, format: pct },
      { type: 'knob', path: 'noise.level', label: 'Ruido', min: 0, max: 1, step: 0.01, format: pct },
      { type: 'knob', path: 'fm.amount', label: 'FM · cantidad', min: 0, max: 1, step: 0.01, format: pct },
      { type: 'knob', path: 'fm.ratio', label: 'FM · ratio', min: 0.5, max: 8, step: 0.5, format: num1 }
    ]
  },
  {
    id: 'filter',
    label: 'Filtro',
    hint: 'Esculpe el espectro: qué frecuencias pasan y cuáles se quedan fuera.',
    controls: [
      {
        type: 'choice',
        path: 'filter.type',
        label: 'Tipo de filtro',
        options: (Object.keys(FILTER_LABELS) as (keyof typeof FILTER_LABELS)[]).map((t) => ({
          value: t,
          label: FILTER_LABELS[t]
        }))
      },
      {
        type: 'knob',
        path: 'filter.cutoff',
        label: 'Cutoff',
        min: 40,
        max: 18000,
        step: 1,
        unit: 'Hz',
        log: true,
        format: hz
      },
      { type: 'knob', path: 'filter.q', label: 'Resonancia (Q)', min: 0, max: 20, step: 0.1, format: num1 },
      {
        type: 'choice',
        path: 'filter.slope',
        label: 'Pendiente',
        options: [
          { value: 12, label: '12 dB/oct' },
          { value: 24, label: '24 dB/oct' }
        ]
      },
      { type: 'knob', path: 'filter.envAmount', label: 'Envolvente → filtro', min: 0, max: 1, step: 0.01, format: pct }
    ]
  },
  {
    id: 'ampEnv',
    label: 'Envolvente de amplitud',
    hint: 'Cómo sube, se sostiene y cae el volumen de cada nota.',
    controls: [
      { type: 'knob', path: 'ampEnv.attack', label: 'Attack', min: 0.001, max: 4, step: 0.001, log: true, format: secs },
      { type: 'knob', path: 'ampEnv.decay', label: 'Decay', min: 0.005, max: 4, step: 0.001, log: true, format: secs },
      { type: 'knob', path: 'ampEnv.sustain', label: 'Sustain', min: 0, max: 1, step: 0.01, format: pct },
      { type: 'knob', path: 'ampEnv.release', label: 'Release', min: 0.01, max: 5, step: 0.01, log: true, format: secs }
    ]
  },
  {
    id: 'filterEnv',
    label: 'Envolvente de filtro',
    hint: 'Un segundo ADSR que «abre» y «cierra» el filtro mientras suena la nota.',
    controls: [
      { type: 'knob', path: 'filterEnv.attack', label: 'Attack', min: 0.001, max: 4, step: 0.001, log: true, format: secs },
      { type: 'knob', path: 'filterEnv.decay', label: 'Decay', min: 0.005, max: 4, step: 0.001, log: true, format: secs },
      { type: 'knob', path: 'filterEnv.sustain', label: 'Sustain', min: 0, max: 1, step: 0.01, format: pct },
      { type: 'knob', path: 'filterEnv.release', label: 'Release', min: 0.01, max: 5, step: 0.01, log: true, format: secs }
    ]
  },
  {
    id: 'lfo',
    label: 'LFO',
    hint: 'Un oscilador lento que mueve otro parámetro: vibrato, trémolo, barridos…',
    controls: [
      {
        type: 'choice',
        path: 'lfo.target',
        label: 'Destino',
        options: (Object.keys(LFO_TARGET_LABELS) as (keyof typeof LFO_TARGET_LABELS)[]).map((t) => ({
          value: t,
          label: LFO_TARGET_LABELS[t]
        }))
      },
      { type: 'choice', path: 'lfo.wave', label: 'Forma', options: waveOptions },
      { type: 'knob', path: 'lfo.rate', label: 'Velocidad', min: 0.05, max: 20, step: 0.01, log: true, format: (v) => `${v.toFixed(2)} Hz` },
      { type: 'knob', path: 'lfo.depth', label: 'Profundidad', min: 0, max: 1, step: 0.01, format: pct }
    ]
  },
  {
    id: 'fx',
    label: 'Efectos',
    hint: 'Espacio y carácter: delay, reverberación y saturación.',
    controls: [
      { type: 'knob', path: 'fx.delayTime', label: 'Delay · tiempo', min: 0.02, max: 1.2, step: 0.01, format: secs },
      { type: 'knob', path: 'fx.delayFeedback', label: 'Delay · feedback', min: 0, max: 0.95, step: 0.01, format: pct },
      { type: 'knob', path: 'fx.delayMix', label: 'Delay · mezcla', min: 0, max: 1, step: 0.01, format: pct },
      { type: 'knob', path: 'fx.reverbMix', label: 'Reverb · mezcla', min: 0, max: 1, step: 0.01, format: pct },
      { type: 'knob', path: 'fx.drive', label: 'Drive', min: 0, max: 1, step: 0.01, format: pct }
    ]
  },
  {
    id: 'voice',
    label: 'Voz y expresión',
    hint: 'Cómo responde el sintetizador a tu forma de tocar.',
    controls: [
      { type: 'knob', path: 'glide', label: 'Glide (portamento)', min: 0, max: 0.5, step: 0.005, format: secs },
      { type: 'knob', path: 'velToAmp', label: 'Velocidad → volumen', min: 0, max: 1, step: 0.01, format: pct },
      { type: 'knob', path: 'velToCutoff', label: 'Velocidad → filtro', min: 0, max: 1, step: 0.01, format: pct },
      { type: 'knob', path: 'bendRange', label: 'Rango pitch bend', min: 0, max: 12, step: 1, format: semis },
      { type: 'knob', path: 'volume', label: 'Volumen general', min: 0, max: 1, step: 0.01, format: pct }
    ]
  }
];

export const SECTION_BY_ID: Record<string, SectionSpec> = Object.fromEntries(
  SECTIONS.map((s) => [s.id, s])
);

/** Agrupación en pestañas para el panel compacto de las lecciones. */
export const PANEL_GROUPS: PanelGroup[] = [
  { id: 'osc', label: 'Osc', sections: ['osc1', 'osc2', 'extras'] },
  { id: 'filter', label: 'Filtro', sections: ['filter'] },
  { id: 'env', label: 'Envolvente', sections: ['ampEnv', 'filterEnv'] },
  { id: 'lfo', label: 'LFO', sections: ['lfo'] },
  { id: 'fx', label: 'Efectos', sections: ['fx'] },
  { id: 'voice', label: 'Voz', sections: ['voice'] }
];

/** Mapa ruta → etiqueta legible (para feedback de retos). */
export const PARAM_LABELS: Record<string, string> = {};
for (const s of SECTIONS) {
  for (const c of s.controls) PARAM_LABELS[c.path] = c.label;
}
PARAM_LABELS['ampEnv.attack'] = 'Attack';
PARAM_LABELS['ampEnv.release'] = 'Release';
PARAM_LABELS['filter.cutoff'] = 'Cutoff';
PARAM_LABELS['filter.q'] = 'Resonancia';
PARAM_LABELS['filter.type'] = 'Tipo de filtro';
PARAM_LABELS['filter.slope'] = 'Pendiente';
PARAM_LABELS['osc1.wave'] = 'Onda del oscilador 1';
PARAM_LABELS['osc2.wave'] = 'Onda del oscilador 2';
PARAM_LABELS['lfo.target'] = 'Destino del LFO';
PARAM_LABELS['lfo.rate'] = 'Velocidad del LFO';
PARAM_LABELS['lfo.depth'] = 'Profundidad del LFO';
