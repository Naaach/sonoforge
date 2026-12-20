import { describe, expect, it } from 'vitest';
import { DEFAULT_PARAMS } from '../audio/params';
import { defaultPattern } from '../sequencer/model';
import { goalMet } from './goals';

const p = defaultPattern();
const ctx = (loops = 0) => ({ notesPlayed: 0, customPresets: 0, seqPattern: () => p, seqLoops: () => loops });
const met = (goal: Parameters<typeof goalMet>[0], c = ctx()) => goalMet(goal, DEFAULT_PARAMS, c);

describe('objetivos seq-*', () => {
  it('seq-steps', () => {
    expect(met({ kind: 'seq-steps', block: 'x', track: 0, on: [1, 5, 9, 13], max: 4, label: '' })).toBe(true);
    expect(met({ kind: 'seq-steps', block: 'x', track: 0, on: [2], label: '' })).toBe(false);
    expect(met({ kind: 'seq-steps', block: 'x', track: 0, off: [1], label: '' })).toBe(false);
    expect(met({ kind: 'seq-steps', block: 'x', track: 0, min: 5, label: '' })).toBe(false);
  });
  it('seq-avoid cuenta pasos del bajo sin kick', () => {
    expect(met({ kind: 'seq-avoid', block: 'x', track: 2, other: 0, min: 4, label: '' })).toBe(true);
    expect(met({ kind: 'seq-avoid', block: 'x', track: 2, other: 0, min: 5, label: '' })).toBe(false);
  });
  it('seq-param, seq-tempo, seq-own y seq-loops', () => {
    expect(met({ kind: 'seq-param', block: 'x', track: 2, path: 'filter.cutoff', op: 'lte', value: 500, label: '' })).toBe(true);
    expect(met({ kind: 'seq-param', block: 'x', track: 2, path: 'filter.type', op: 'eq', value: 'highpass', label: '' })).toBe(false);
    expect(met({ kind: 'seq-tempo', block: 'x', min: 100, max: 120, label: '' })).toBe(true);
    expect(met({ kind: 'seq-tempo', block: 'x', min: 120, max: 130, label: '' })).toBe(false);
    expect(met({ kind: 'seq-own', block: 'x', min: 1, label: '' })).toBe(false);
    expect(met({ kind: 'seq-loops', block: 'x', min: 4, label: '' }, ctx(3))).toBe(false);
    expect(met({ kind: 'seq-loops', block: 'x', min: 4, label: '' }, ctx(4))).toBe(true);
  });
  it('sin patrón no se cumple nada', () => {
    expect(goalMet({ kind: 'seq-tempo', block: 'x', min: 60, max: 180, label: '' }, DEFAULT_PARAMS, { notesPlayed: 0, customPresets: 0 })).toBe(false);
  });
});
