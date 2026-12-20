import { describe, expect, it } from 'vitest';
import { SCALES, defaultPattern, degreeToMidi, midiToDegree, sanitizePattern, templatePattern, TEMPLATES, type ScaleId } from './model';

describe('degreeToMidi', () => {
  it('La2 es el grado 0 del bajo en La penta menor', () => {
    expect(degreeToMidi(0, 2, 9, 'penta-menor')).toBe(45);
    expect(degreeToMidi(1, 2, 9, 'penta-menor')).toBe(48);
    expect(degreeToMidi(-1, 2, 9, 'penta-menor')).toBe(43); // Sol2
    expect(degreeToMidi(5, 2, 9, 'penta-menor')).toBe(57); // una octava arriba
  });
  it('funciona con grados negativos y mayores que la escala en las 5 escalas', () => {
    for (const id of Object.keys(SCALES) as ScaleId[]) {
      const n = SCALES[id].length;
      expect(degreeToMidi(n, 4, 0, id)).toBe(degreeToMidi(0, 4, 0, id) + 12);
      expect(degreeToMidi(-n, 4, 0, id)).toBe(degreeToMidi(0, 4, 0, id) - 12);
      expect(degreeToMidi(-1, 4, 0, id)).toBeLessThan(degreeToMidi(0, 4, 0, id));
    }
  });
  it('midiToDegree ajusta a la escala', () => {
    expect(midiToDegree(48, 2, 9, 'penta-menor')).toBe(1);
    expect(midiToDegree(46, 2, 9, 'penta-menor')).toBe(0); // La# no está: baja a La (o sube a Do) → la más cercana
  });
});

describe('plantillas', () => {
  it('todas generan 4 pistas de 16 pasos', () => {
    for (const t of TEMPLATES) {
      const p = templatePattern(t.id);
      expect(p.tracks).toHaveLength(4);
      for (const tr of p.tracks) expect(tr.steps).toHaveLength(16);
    }
  });
  it('Primer loop: kick en 1 5 9 13', () => {
    const on = defaultPattern().tracks[0].steps.flatMap((s, i) => (s.state ? [i + 1] : []));
    expect(on).toEqual([1, 5, 9, 13]);
  });
});

describe('sanitizePattern', () => {
  it('ida y vuelta por JSON conserva el patrón', () => {
    const p = defaultPattern();
    expect(sanitizePattern(JSON.parse(JSON.stringify(p)))).toEqual(p);
  });
  it('rechaza lo que no es un patrón v1', () => {
    expect(sanitizePattern(null)).toBeNull();
    expect(sanitizePattern({ v: 2 })).toBeNull();
    const p = JSON.parse(JSON.stringify(defaultPattern()));
    p.tracks.pop();
    expect(sanitizePattern(p)).toBeNull();
  });
  it('sanea valores corruptos', () => {
    const p = JSON.parse(JSON.stringify(defaultPattern()));
    p.bpm = 9999;
    p.swing = 'x';
    p.scale = 'inventada';
    p.name = 'a'.repeat(500);
    p.tracks[0].steps = p.tracks[0].steps.slice(0, 15);
    p.tracks[1].steps.push({ state: 1, degree: 0 });
    p.tracks[2].volume = Infinity;
    p.tracks[2].params.filter.cutoff = NaN;
    p.tracks[3].steps[0] = { state: 7, degree: 1e9 };
    const s = sanitizePattern(p)!;
    expect(s.bpm).toBe(180);
    expect(s.swing).toBe(0);
    expect(s.scale).toBe('penta-menor');
    expect(s.name).toHaveLength(40);
    expect(s.tracks.every((t) => t.steps.length === 16)).toBe(true);
    expect(s.tracks[2].volume).toBe(0.85);
    expect(Number.isFinite(s.tracks[2].params.filter.cutoff)).toBe(true);
    expect(s.tracks[3].steps[0]).toEqual({ state: 0, degree: 40 });
  });
});
