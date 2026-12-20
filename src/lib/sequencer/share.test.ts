import { describe, expect, it } from 'vitest';
import { defaultPattern } from './model';
import { decodePattern, encodePattern } from './share';

describe('enlace compartido', () => {
  it('ida y vuelta conserva el patrón', async () => {
    const p = defaultPattern();
    p.name = 'Mi loop';
    p.tracks[2].steps[0] = { state: 2, degree: -3 };
    const code = await encodePattern(p);
    expect(await decodePattern(code)).toEqual(p);
  });
  it('el patrón por defecto cabe en ~1,5 KB', async () => {
    expect((await encodePattern(defaultPattern())).length).toBeLessThan(1500);
  });
  it('rechaza versión desconocida, basura y enlaces enormes', async () => {
    expect(await decodePattern('v9.abc')).toBeNull();
    expect(await decodePattern('v1.@@@')).toBeNull();
    expect(await decodePattern('v1.' + 'a'.repeat(9000))).toBeNull();
  });
});
