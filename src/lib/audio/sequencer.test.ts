import { describe, expect, it } from 'vitest';
import { StepScheduler } from './sequencer';

function run(opts: { bpm?: () => number; swing?: () => number; ticks: number[]; start?: number }) {
  const calls: { step: number; when: number }[] = [];
  let late = 0;
  const s = new StepScheduler({
    bpm: opts.bpm ?? (() => 120),
    swing: opts.swing ?? (() => 0),
    schedule: (step, when) => calls.push({ step, when }),
    onLate: () => late++
  });
  s.start(opts.start ?? 0);
  for (const t of opts.ticks) s.tick(t);
  return { calls, late: () => late };
}

const regular = (from: number, to: number, every: number) => {
  const out: number[] = [];
  for (let t = from; t <= to; t += every) out.push(t);
  return out;
};

describe('StepScheduler', () => {
  it('a 120 BPM los pasos caen cada 0,125 s', () => {
    const { calls } = run({ ticks: regular(0, 2, 0.025) });
    expect(calls[1].when - calls[0].when).toBeCloseTo(0.125, 6);
    expect(calls[15].when - calls[0].when).toBeCloseTo(15 * 0.125, 6);
  });
  it('swing 33 % retrasa 0,04125 s los pasos impares (2, 4, 6…)', () => {
    const { calls } = run({ swing: () => 0.33, ticks: regular(0, 1, 0.025) });
    expect(calls[1].when - (calls[0].when + 0.125)).toBeCloseTo(0.04125, 6);
    expect(calls[2].when - calls[0].when).toBeCloseTo(0.25, 6);
  });
  it('con ticks irregulares cada paso se programa una sola vez, en orden', () => {
    const ticks: number[] = [];
    let t = 0;
    let seed = 1;
    while (t < 6) {
      seed = (seed * 16807) % 2147483647;
      t += 0.01 + (seed / 2147483647) * 0.07;
      ticks.push(t);
    }
    const { calls, late } = run({ ticks });
    expect(calls.map((c) => c.step)).toEqual(calls.map((_, i) => i % 16));
    expect(calls.length).toBeGreaterThan(48); // 3 vueltas
    expect(late()).toBe(0);
  });
  it('cambiar el BPM a mitad no repite ni salta pasos', () => {
    let bpm = 120;
    const calls: number[] = [];
    const s = new StepScheduler({ bpm: () => bpm, swing: () => 0, schedule: (st) => calls.push(st) });
    s.start(0);
    for (let t = 0; t < 3; t += 0.025) {
      if (t > 1.2) bpm = 90;
      s.tick(t);
    }
    expect(calls).toEqual(calls.map((_, i) => i % 16));
  });
  it('descarta los pasos con más de 20 ms de retraso', () => {
    const first = run({ ticks: [0] }).calls.length;
    const { calls, late } = run({ ticks: [0, 1] }); // la pestaña se duerme 1 s
    expect(late()).toBeGreaterThan(0);
    expect(calls.slice(first).every((c) => c.when >= 1 - 0.02)).toBe(true);
  });
});
