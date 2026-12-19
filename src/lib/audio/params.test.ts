import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PARAMS,
  cloneParams,
  fromNormalized,
  getByPath,
  mergeParams,
  midiToFreq,
  noteName,
  setByPath,
  toNormalized
} from './params';

describe('midiToFreq / noteName', () => {
  it('A4 = 69 = 440 Hz', () => {
    expect(midiToFreq(69)).toBeCloseTo(440, 5);
    expect(noteName(69)).toBe('A4');
  });

  it('una octava duplica la frecuencia', () => {
    expect(midiToFreq(69 + 12)).toBeCloseTo(880, 5);
    expect(midiToFreq(57)).toBeCloseTo(220, 5);
    expect(noteName(60)).toBe('C4');
    expect(noteName(61)).toBe('C#4');
  });
});

describe('notación normalizada (log y lineal)', () => {
  it('hace round-trip en escala logarítmica', () => {
    const min = 40;
    const max = 18000;
    for (const v of [40, 100, 1000, 5000, 18000]) {
      const n = toNormalized(v, min, max, true);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThanOrEqual(1);
      expect(fromNormalized(n, min, max, true)).toBeCloseTo(v, 6);
    }
    expect(toNormalized(40, min, max, true)).toBe(0);
    expect(toNormalized(18000, min, max, true)).toBe(1);
    // El punto medio logarítmico entre 40 y 18000 Hz es sqrt(40 * 18000) ≈ 848 Hz.
    expect(toNormalized(Math.sqrt(min * max), min, max, true)).toBeCloseTo(0.5, 3);
  });

  it('hace round-trip en escala lineal', () => {
    expect(fromNormalized(toNormalized(0.8, 0, 1), 0, 1)).toBeCloseTo(0.8, 10);
    expect(fromNormalized(0.5, 0, 1)).toBe(0.5);
  });
});

describe('mergeParams', () => {
  it('mezcla en profundidad sin mutar la base', () => {
    const base = cloneParams(DEFAULT_PARAMS);
    const before = JSON.stringify(base);
    const out = mergeParams(base, { filter: { cutoff: 520 }, ampEnv: { release: 2 } });

    expect(out.filter.cutoff).toBe(520);
    expect(out.ampEnv.release).toBe(2);
    expect(out.filter.q).toBe(base.filter.q);
    expect(out.ampEnv.attack).toBe(base.ampEnv.attack);
    expect(JSON.stringify(base)).toBe(before);
  });

  it('ignora undefined', () => {
    const out = mergeParams(DEFAULT_PARAMS, { filter: { cutoff: undefined } });
    expect(out.filter.cutoff).toBe(DEFAULT_PARAMS.filter.cutoff);
  });
});

describe('getByPath / setByPath', () => {
  it('lee y escribe rutas anidadas', () => {
    const p = cloneParams(DEFAULT_PARAMS);
    expect(getByPath(p, 'filter.cutoff')).toBe(DEFAULT_PARAMS.filter.cutoff);
    setByPath(p, 'filter.cutoff', 1234);
    expect(p.filter.cutoff).toBe(1234);
    setByPath(p, 'osc1.wave', 'square');
    expect(p.osc1.wave).toBe('square');
  });
});
