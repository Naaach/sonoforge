import { describe, expect, it } from 'vitest';
import { KNOB_TARGETS, PROFILES, eightKnobs, isAutoAssignable, matchProfile, nextFreeTarget } from './midi-profiles';

describe('detección por nombre', () => {
  it('reconoce los MPK Mini (con fabricante y variantes de nombre)', () => {
    for (const n of ['MPK mini 3', 'MPK Mini Plus', 'MPKmini2', 'Akai MPK mini MK3 MIDI 1']) {
      expect(matchProfile(n)?.id, n).toBe('mpk');
    }
    expect(matchProfile('Mini', 'AKAI professional')?.id).toBeUndefined(); // sin «mpk» no se adivina
  });
  it('no confunde los MPK grandes con el Mini (otros CC)', () => {
    expect(matchProfile('MPK249 Port 1')).toBeUndefined();
    expect(matchProfile('MPK261')).toBeUndefined();
  });
  it('reconoce Launchkey y deja pasar lo desconocido', () => {
    expect(matchProfile('Launchkey Mini MK3 MIDI Port')?.id).toBe('launchkey');
    expect(matchProfile('Arturia MiniLab3')).toBeUndefined();
  });
});

describe('perfiles', () => {
  it('ids únicos y ocho CC consecutivos para los de fábrica', () => {
    expect(new Set(PROFILES.map((p) => p.id)).size).toBe(PROFILES.length);
    expect(Object.keys(eightKnobs(70))).toEqual(Array.from({ length: 8 }, (_, i) => `cc:${70 + i}`));
    expect(PROFILES.find((p) => p.id === 'mpk')?.bindings['cc:70']).toBe('filter.cutoff');
    expect(PROFILES.find((p) => p.id === 'auto')?.autoAssign).toBe(true);
  });
});

describe('autoasignación', () => {
  it('reparte los parámetros por orden sin repetir y se agota a los ocho', () => {
    const b: Record<string, string> = {};
    for (let cc = 20; cc < 40; cc++) {
      const t = nextFreeTarget(b);
      if (t) b[`cc:${cc}`] = t;
    }
    expect(Object.values(b)).toEqual(KNOB_TARGETS);
    expect(nextFreeTarget(b)).toBeNull();
  });
  it('respeta los parámetros ya asignados a mano', () => {
    expect(nextFreeTarget({ 'cc:5': 'filter.cutoff' })).toBe('filter.q');
  });
  it('no autoasigna rueda de mod, volumen/pan de canal, sustain ni mensajes de modo', () => {
    for (const cc of [1, 7, 10, 64, 120, 123]) expect(isAutoAssignable(cc), String(cc)).toBe(false);
    for (const cc of [14, 21, 70, 74, 102]) expect(isAutoAssignable(cc), String(cc)).toBe(true);
  });
});
