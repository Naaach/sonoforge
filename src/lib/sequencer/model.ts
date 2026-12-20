/** Modelo del secuenciador 4 × 16 (docs/12-secuenciador.md §5). Puro: sin Svelte ni Web Audio. */
import { DEFAULT_PARAMS, clamp, cloneParams, mergeParams, type DeepPartial, type SynthParams } from '../audio/params';
import { PRESET_BY_ID, presetParams } from '../presets';

export type ScaleId = 'penta-menor' | 'penta-mayor' | 'menor' | 'mayor' | 'cromatica';
export type StepState = 0 | 1 | 2; // apagado · encendido · acento

export interface SeqStep {
  state: StepState;
  /** Grado de la escala relativo a la tónica de la octava base (puede ser negativo). Ignorado en percusión. */
  degree: number;
}

export interface SeqTrack {
  name: string;
  kind: 'drum' | 'melodic';
  /** Id del preset de fábrica de origen, `u-…` si es propio, `custom` si se editó. Solo para la etiqueta. */
  source: string;
  params: SynthParams;
  drumNote: number;
  octave: number;
  steps: SeqStep[];
  volume: number;
  mute: boolean;
  solo: boolean;
  gate: number;
  choke: boolean;
}

export interface SeqPattern {
  v: 1;
  name: string;
  bpm: number;
  swing: number;
  root: number;
  scale: ScaleId;
  tracks: [SeqTrack, SeqTrack, SeqTrack, SeqTrack];
}

export const STEPS = 16;
export const VEL_NORMAL = 0.72;
export const VEL_ACCENT = 1;

export const SCALES: Record<ScaleId, number[]> = {
  'penta-menor': [0, 3, 5, 7, 10],
  'penta-mayor': [0, 2, 4, 7, 9],
  menor: [0, 2, 3, 5, 7, 8, 10],
  mayor: [0, 2, 4, 5, 7, 9, 11],
  cromatica: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
};

export const SCALE_LABELS: Record<ScaleId, string> = {
  'penta-menor': 'Pentatónica menor',
  'penta-mayor': 'Pentatónica mayor',
  menor: 'Menor natural',
  mayor: 'Mayor',
  cromatica: 'Cromática'
};

export const ROOT_NAMES = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'] as const;

/** C4 = 60 → octava 4. */
export function degreeToMidi(degree: number, octave: number, root: number, scale: ScaleId): number {
  const s = SCALES[scale];
  const oct = Math.floor(degree / s.length);
  const idx = ((degree % s.length) + s.length) % s.length;
  return 12 * (octave + 1) + root + 12 * oct + s[idx];
}

/** Nota MIDI que suena en un paso de una pista. */
export function stepMidi(t: SeqTrack, step: SeqStep, root: number, scale: ScaleId): number {
  return t.kind === 'drum' ? t.drumNote : degreeToMidi(step.degree, t.octave, root, scale);
}

/** Grado de la escala más cercano a una nota MIDI (para el teclado / MPK). */
export function midiToDegree(note: number, octave: number, root: number, scale: ScaleId): number {
  const len = SCALES[scale].length;
  let best = 0;
  let bestDist = Infinity;
  const guess = Math.round(((note - 12 * (octave + 1) - root) / 12) * len);
  for (let d = guess - len; d <= guess + len; d++) {
    const dist = Math.abs(degreeToMidi(d, octave, root, scale) - note);
    if (dist < bestDist) {
      bestDist = dist;
      best = d;
    }
  }
  return best;
}

export function emptySteps(): SeqStep[] {
  return Array.from({ length: STEPS }, () => ({ state: 0 as StepState, degree: 0 }));
}

export function makeTrack(presetId: string, kind: 'drum' | 'melodic', octave = 4): SeqTrack {
  const preset = PRESET_BY_ID[presetId] ?? PRESET_BY_ID['init'];
  return {
    name: preset.name,
    kind,
    source: preset.id,
    params: presetParams(preset),
    drumNote: preset.note ?? 48,
    octave,
    steps: emptySteps(),
    volume: 0.85,
    mute: false,
    solo: false,
    gate: kind === 'drum' ? 1 : 0.8,
    choke: kind === 'drum' || preset.family === 'Bajos'
  };
}

// --- Plantillas (pasos 1–16; en melódica «paso:grado») -----------------------------------------

type Notes = Record<number, number>;
interface TemplateDef {
  id: string;
  name: string;
  bpm: number;
  kick: number[];
  snare: number[];
  bass?: Notes;
  lead?: Notes;
}

export const TEMPLATES: TemplateDef[] = [
  {
    id: 'primer-loop',
    name: 'Primer loop',
    bpm: 112,
    kick: [1, 5, 9, 13],
    snare: [5, 13],
    bass: { 3: 0, 7: 0, 11: 1, 15: -1 },
    lead: { 1: 0, 4: 2, 7: 1, 11: 0 }
  },
  { id: 'four-on-the-floor', name: 'Four on the floor', bpm: 124, kick: [1, 5, 9, 13], snare: [5, 13], bass: { 3: 0, 7: 0, 11: 0, 15: 0 } },
  { id: 'boom-bap', name: 'Boom bap', bpm: 90, kick: [1, 8, 11], snare: [5, 13] },
  { id: 'dembow', name: 'Dembow', bpm: 98, kick: [1, 5, 9, 13], snare: [4, 7, 12, 15] },
  { id: 'vacio', name: 'Vacío', bpm: 112, kick: [], snare: [] }
];

export function templatePattern(id: string): SeqPattern {
  const t = TEMPLATES.find((x) => x.id === id) ?? TEMPLATES[0];
  const tracks: SeqPattern['tracks'] = [
    makeTrack('kick-sintetico', 'drum'),
    makeTrack('caja-ruido', 'drum'),
    makeTrack('bajo-redondo', 'melodic', 2),
    makeTrack('pluck-cristalino', 'melodic', 4)
  ];
  for (const n of t.kick) tracks[0].steps[n - 1].state = 1;
  for (const n of t.snare) tracks[1].steps[n - 1].state = 1;
  for (const [i, notes] of [t.bass, t.lead].entries()) {
    for (const [n, degree] of Object.entries(notes ?? {})) tracks[2 + i].steps[Number(n) - 1] = { state: 1, degree };
  }
  return { v: 1, name: t.name, bpm: t.bpm, swing: 0, root: 9, scale: 'penta-menor', tracks };
}

export function defaultPattern(): SeqPattern {
  return templatePattern('primer-loop');
}

// --- Saneado (RNF-SEQ-8): todo lo que viene de localStorage o de un enlace pasa por aquí --------

const num = (v: unknown, min: number, max: number, def: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? clamp(v, min, max) : def;

function sanitizeParams(raw: unknown): SynthParams {
  // Mezcla sobre los valores por defecto y vuelve a clonar: descarta claves ajenas con prototipo raro.
  try {
    const merged = mergeParams(DEFAULT_PARAMS, raw as never);
    // Los tipos numéricos se validan contra los defaults: cualquier NaN/Inf/tipo erróneo vuelve al valor por defecto.
    const fix = (d: unknown, v: unknown): unknown => {
      if (typeof d === 'number') return typeof v === 'number' && Number.isFinite(v) ? v : d;
      if (typeof d === 'string') return typeof v === 'string' ? v : d;
      if (d && typeof d === 'object') {
        const out: Record<string, unknown> = {};
        for (const k of Object.keys(d)) out[k] = fix((d as Record<string, unknown>)[k], (v as Record<string, unknown> | undefined)?.[k]);
        return out;
      }
      return d;
    };
    return cloneParams(fix(DEFAULT_PARAMS, merged) as SynthParams);
  } catch {
    return cloneParams(DEFAULT_PARAMS);
  }
}

function sanitizeTrack(raw: unknown, fallback: SeqTrack): SeqTrack {
  if (!raw || typeof raw !== 'object') return fallback;
  const r = raw as Record<string, unknown>;
  const rawSteps = Array.isArray(r.steps) ? r.steps : [];
  const steps: SeqStep[] = Array.from({ length: STEPS }, (_, i) => {
    const s = (rawSteps[i] ?? {}) as Record<string, unknown>;
    const st = s.state === 1 || s.state === 2 ? s.state : 0;
    return { state: st as StepState, degree: Math.round(num(s.degree, -40, 40, 0)) };
  });
  return {
    name: typeof r.name === 'string' ? r.name.slice(0, 40) : fallback.name,
    kind: r.kind === 'melodic' ? 'melodic' : r.kind === 'drum' ? 'drum' : fallback.kind,
    source: typeof r.source === 'string' ? r.source.slice(0, 40) : 'custom',
    params: sanitizeParams(r.params),
    drumNote: Math.round(num(r.drumNote, 0, 127, fallback.drumNote)),
    octave: Math.round(num(r.octave, 0, 7, fallback.octave)),
    steps,
    volume: num(r.volume, 0, 1, fallback.volume),
    mute: r.mute === true,
    solo: r.solo === true,
    gate: num(r.gate, 0.1, 1, fallback.gate),
    choke: typeof r.choke === 'boolean' ? r.choke : fallback.choke
  };
}

/** Devuelve un patrón válido a partir de cualquier cosa; `null` si no es un patrón v1. */
export function sanitizePattern(raw: unknown): SeqPattern | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (r.v !== 1 || !Array.isArray(r.tracks) || r.tracks.length !== 4) return null;
  const base = defaultPattern();
  return {
    v: 1,
    name: typeof r.name === 'string' ? r.name.slice(0, 40) : '',
    bpm: Math.round(num(r.bpm, 60, 180, 112)),
    swing: num(r.swing, 0, 0.5, 0),
    root: Math.round(num(r.root, 0, 11, 9)),
    scale: typeof r.scale === 'string' && r.scale in SCALES ? (r.scale as ScaleId) : 'penta-menor',
    tracks: r.tracks.map((t, i) => sanitizeTrack(t, base.tracks[i])) as SeqPattern['tracks']
  };
}

/** Patrón inicial de un bloque `seq` de lección (`SeqInit`, pasos 1–16). */
export function patternFromInit(init?: { template?: string; bpm?: number; tracks?: Record<number, { on?: number[]; degrees?: Record<number, number>; patch?: DeepPartial<SynthParams> }> }): SeqPattern {
  const p = templatePattern(init?.template ?? 'vacio');
  if (init?.bpm) p.bpm = init.bpm;
  for (const [i, spec] of Object.entries(init?.tracks ?? {})) {
    const t = p.tracks[Number(i)];
    if (!t) continue;
    for (const n of spec.on ?? []) t.steps[n - 1].state = 1;
    for (const [n, degree] of Object.entries(spec.degrees ?? {})) t.steps[Number(n) - 1] = { state: 1, degree };
    if (spec.patch) t.params = mergeParams(t.params, spec.patch);
  }
  return p;
}
