import { getByPath, type SynthParams } from '../audio/params';
import type { Goal } from './types';

export interface GoalContext {
  notesPlayed: number;
  customPresets: number;
}

/** Evalúa si un objetivo de reto se cumple con el estado actual del synth/progreso. */
export function goalMet(goal: Goal, params: SynthParams, ctx: GoalContext): boolean {
  if (goal.kind === 'note') return ctx.notesPlayed > 0;
  if (goal.kind === 'presets') return ctx.customPresets >= goal.min;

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
