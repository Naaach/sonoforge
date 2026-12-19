import { describe, expect, it } from 'vitest';
import { compareFeatures, extractFeatures, fftMagnitudes } from './fft';

const SR = 44100;

function makeSine(freq: number, n: number, amplitude = 0.5): Float32Array {
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = Math.sin((2 * Math.PI * freq * i) / SR) * amplitude;
  return out;
}

describe('fftMagnitudes', () => {
  it('coloca el pico en la frecuencia correcta', () => {
    const n = 4096;
    const freq = 440;
    const mags = fftMagnitudes(makeSine(freq, n));
    let peak = 0;
    let peakIdx = 0;
    for (let i = 0; i < mags.length; i++) {
      if (mags[i] > mags[peakIdx]) peakIdx = i;
    }
    peak = mags[peakIdx];
    const expectedBin = Math.round((freq * n) / SR);
    expect(Math.abs(peakIdx - expectedBin)).toBeLessThanOrEqual(1);
    // La energía debe concentrarse en el pico (seno puro).
    let total = 0;
    for (const m of mags) total += m;
    expect(peak / total).toBeGreaterThan(0.25);
  });

  it('lanza con longitudes que no son potencia de 2', () => {
    expect(() => fftMagnitudes(new Float32Array(1000))).toThrow();
  });
});

function makeTone(freq: number, seconds: number, attack: number, releaseStart: number): Float32Array {
  const n = Math.floor(seconds * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let env = 1;
    if (t < attack) env = t / attack;
    if (t > releaseStart) env = Math.max(0, 1 - (t - releaseStart) / (seconds - releaseStart));
    out[i] = Math.sin(2 * Math.PI * freq * t) * env * 0.5;
  }
  return out;
}

describe('extractFeatures', () => {
  it('detecta el centroide de un tono de 440 Hz', () => {
    const samples = makeTone(440, 1.5, 0.005, 0.6);
    const f = extractFeatures(samples, SR, 0.6);
    expect(f.centroid).toBeGreaterThan(350);
    expect(f.centroid).toBeLessThan(550);
    expect(f.attackMs).toBeLessThan(40);
    expect(f.releaseMs).toBeGreaterThan(0);
    expect(f.rms).toBeGreaterThan(0.05);
  });

  it('un tono agudo tiene centroide mayor y más energía aguda', () => {
    const low = extractFeatures(makeTone(220, 1.5, 0.005, 0.6), SR, 0.6);
    const high = extractFeatures(makeTone(3520, 1.5, 0.005, 0.6), SR, 0.6);
    expect(high.centroid).toBeGreaterThan(low.centroid * 2);
    expect(high.highRatio).toBeGreaterThan(low.highRatio);
  });

  it('no produce NaN en silencio', () => {
    const f = extractFeatures(new Float32Array(44100), SR, 0.6);
    expect(Number.isFinite(f.centroid)).toBe(true);
    expect(Number.isFinite(f.attackMs)).toBe(true);
    expect(Number.isFinite(f.releaseMs)).toBe(true);
    expect(f.centroid).toBe(0);
  });
});

describe('compareFeatures', () => {
  it('idénticas → 100', () => {
    const a = extractFeatures(makeTone(440, 1.5, 0.005, 0.6), SR, 0.6);
    const res = compareFeatures(a, { ...a });
    expect(res.score).toBe(100);
    expect(res.items).toHaveLength(4);
  });

  it('una diferencia grande de brillo baja la puntuación', () => {
    const a = extractFeatures(makeTone(440, 1.5, 0.005, 0.6), SR, 0.6);
    const b = extractFeatures(makeTone(3520, 1.5, 0.005, 0.6), SR, 0.6);
    const res = compareFeatures(a, b);
    expect(res.score).toBeLessThan(80);
    expect(res.items.map((i) => i.key)).toEqual(['centroid', 'highRatio', 'attackMs', 'releaseMs']);
    const centroid = res.items.find((i) => i.key === 'centroid');
    expect(centroid?.hint.length).toBeGreaterThan(10);
  });
});
