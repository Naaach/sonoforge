import { getByPath, type SynthParams } from '../audio/params';
import type { SeqPattern } from '../sequencer/model';
import type { Goal } from './types';

export interface GoalContext {
  notesPlayed: number;
  customPresets: number;
  /** Patrón del secuenciador de un espacio ('lab' o id de bloque `seq`). */
  seqPattern?: (slot: string) => SeqPattern | undefined;
  /** Vueltas completas escuchadas en un espacio. */
  seqLoops?: (slot: string) => number;
}

function cmp(value: unknown, g: { op: 'gte' | 'lte' | 'between' | 'eq'; value?: number | string; min?: number; max?: number }): boolean {
  if (g.op === 'eq') {
    if (typeof g.value === 'string') return value === g.value;
    return typeof value === 'number' && typeof g.value === 'number' && Math.abs(value - g.value) < 0.001;
  }
  if (typeof value !== 'number') return false;
  if (g.op === 'gte') return typeof g.value === 'number' && value >= g.value;
  if (g.op === 'lte') return typeof g.value === 'number' && value <= g.value;
  return typeof g.min === 'number' && typeof g.max === 'number' && value >= g.min && value <= g.max;
}

function seqGoalMet(goal: Extract<Goal, { block: string }>, ctx: GoalContext): boolean {
  if (goal.kind === 'seq-loops') return (ctx.seqLoops?.(goal.block) ?? 0) >= goal.min;
  const p = ctx.seqPattern?.(goal.block);
  if (!p) return false;
  switch (goal.kind) {
    case 'seq-tempo':
      return p.bpm >= goal.min && p.bpm <= goal.max;
    case 'seq-own':
      return p.tracks.filter((t) => t.source === 'custom' || t.source.startsWith('u-')).length >= goal.min;
    case 'seq-param':
      return cmp(getByPath(p.tracks[goal.track]?.params, goal.path), goal);
    case 'seq-avoid': {
      const a = p.tracks[goal.track]?.steps;
      const b = p.tracks[goal.other]?.steps;
      return !!a && !!b && a.filter((s, i) => s.state > 0 && b[i].state === 0).length >= goal.min;
    }
    case 'seq-steps': {
      const steps = p.tracks[goal.track]?.steps;
      if (!steps) return false;
      const n = steps.filter((s) => s.state > 0).length;
      return (
        (goal.on ?? []).every((k) => steps[k - 1]?.state > 0) &&
        (goal.off ?? []).every((k) => steps[k - 1]?.state === 0) &&
        n >= (goal.min ?? 0) &&
        n <= (goal.max ?? 16)
      );
    }
  }
}

/** Evalúa si un objetivo de reto se cumple con el estado actual del synth/progreso. */
export function goalMet(goal: Goal, params: SynthParams, ctx: GoalContext): boolean {
  if (goal.kind === 'note') return ctx.notesPlayed > 0;
  if (goal.kind === 'presets') return ctx.customPresets >= goal.min;
  if (goal.kind !== 'param') return seqGoalMet(goal, ctx);

  const value = getByPath(params, goal.path);
  switch (goal.op) {
    case 'eq':
      if (typeof goal.value === 'string') return value === goal.value;
      return typeof value === 'number' && typeof goal.value === 'number' && Math.abs(value - goal.value) < 0.001;
    case 'gte':
      return typeof value === 'number' && typeof goal.value === 'number' && value >= goal.value;
    case 'lte':
      return typeof value === 'number' && typeof goal.value === 'number' && value <= goal.value;
    case 'between':
      return (
        typeof value === 'number' &&
        typeof goal.min === 'number' &&
        typeof goal.max === 'number' &&
        value >= goal.min &&
        value <= goal.max
      );
    default:
      return false;
  }
}
