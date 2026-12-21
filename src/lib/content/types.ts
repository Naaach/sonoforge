import type { DeepPartial, SynthParams } from '../audio/params';

/** Vídeo de refuerzo: se enlaza el fragmento (segundos), no el vídeo entero. */
export interface LessonVideo {
  id: string;
  title: string;
  lang: 'es' | 'en';
  /** Pista de subtítulos: ES, EN, con † si no está revisada, o «auto». */
  subs: string;
  segments: [number, number][];
}

export interface Source {
  id: string;
  author: string;
  title: string;
  year?: number | string;
  url?: string;
  note?: string;
}

/**
 * Objetivo comprobable de un reto.
 * - param: el valor de un parámetro del synth cumple una condición.
 * - note: el usuario ha tocado al menos una nota.
 * - presets: el usuario ha guardado al menos N presets propios.
 */
export type Goal =
  | {
      kind: 'param';
      path: string;
      op: 'gte' | 'lte' | 'between' | 'eq';
      value?: number | string;
      min?: number;
      max?: number;
      label: string;
    }
  | { kind: 'note'; label: string }
  | { kind: 'presets'; min: number; label: string }
  // Objetivos sobre el patrón del secuenciador. `block` = id del bloque `seq` de la lección, o 'lab' (el del Laboratorio).
  | { kind: 'seq-steps'; block: string; track: number; on?: number[]; off?: number[]; min?: number; max?: number; label: string }
  | { kind: 'seq-avoid'; block: string; track: number; other: number; min: number; label: string }
  | {
      kind: 'seq-param';
      block: string;
      track: number;
      path: string;
      op: 'gte' | 'lte' | 'between' | 'eq';
      value?: number | string;
      min?: number;
      max?: number;
      label: string;
    }
  | { kind: 'seq-tempo'; block: string; min: number; max: number; label: string }
  | { kind: 'seq-loops'; block: string; min: number; label: string }
  | { kind: 'seq-own'; block: string; min: number; label: string };

export interface TextBlock {
  t: 'p';
  md: string;
}

export interface SubheadBlock {
  t: 'h';
  text: string;
}

export interface TipBlock {
  t: 'tip';
  title?: string;
  md: string;
}

export interface QuizBlock {
  t: 'quiz';
  id: string;
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface ChallengeBlock {
  t: 'challenge';
  id: string;
  title: string;
  md?: string;
  goal: Goal;
  hint?: string;
}

export interface MatchBlock {
  t: 'match';
  id: string;
  title: string;
  md?: string;
  /** Parche objetivo completo (o parcial; se mezcla sobre DEFAULT_PARAMS). */
  target: DeepPartial<SynthParams>;
  /** Puntuación mínima para considerar superado el reto (0..100). */
  threshold?: number;
  hint?: string;
  note?: number;
}

export interface TryBlock {
  t: 'try';
  title?: string;
  md: string;
  patch?: DeepPartial<SynthParams>;
  note?: number;
}

/** Patrón inicial (parcial) de un bloque `seq`. Pasos numerados 1–16. */
export interface SeqInit {
  /** Plantilla de partida (por defecto `vacio`). */
  template?: string;
  bpm?: number;
  tracks?: Record<number, { on?: number[]; degrees?: Record<number, number>; patch?: DeepPartial<SynthParams> }>;
}

export interface SeqBlock {
  t: 'seq';
  /** Espacio de patrón propio de la lección; 'lab' usa el del Laboratorio. */
  id: string;
  pattern?: SeqInit;
}

export type Block = TextBlock | SubheadBlock | TipBlock | QuizBlock | ChallengeBlock | MatchBlock | TryBlock | SeqBlock;

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  blocks: Block[];
  sources?: string[];
  /** Parche que se carga en el laboratorio al abrir la lección. */
  patch?: DeepPartial<SynthParams>;
  /** Nota sugerida para las demostraciones. */
  note?: number;
}

export type Level = 'iniciacion' | 'basico' | 'intermedio' | 'avanzado' | 'experto';

export interface Module {
  id: string;
  n: number;
  title: string;
  tagline: string;
  level: Level;
  lessons: Lesson[];
}

export const LEVEL_LABELS: Record<Level, string> = {
  iniciacion: 'Iniciación',
  basico: 'Básico',
  intermedio: 'Intermedio',
  avanzado: 'Avanzado',
  experto: 'Experto'
};
