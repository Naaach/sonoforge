import { describe, expect, it } from 'vitest';
import {
  ALL_CHALLENGES,
  ALL_MATCHES,
  ALL_QUIZZES,
  LESSON_REFS,
  MODULES,
  TOTAL_LESSONS,
  findLesson,
  nextLesson,
  prevLesson
} from './course';
import { SOURCES } from './sources';
import { goalMet } from './goals';
import { DEFAULT_PARAMS, getByPath, mergeParams } from '../audio/params';
import type { ChallengeBlock, MatchBlock, QuizBlock } from './types';
import { defaultPattern, patternFromInit } from '../sequencer/model';

describe('estructura del curso', () => {
  it('hay un curso sustancial (15 módulos, 50+ lecciones)', () => {
    expect(MODULES).toHaveLength(15);
    expect(TOTAL_LESSONS).toBeGreaterThanOrEqual(50);
    expect(new Set(MODULES.map((m) => m.id)).size).toBe(MODULES.length);
    expect(MODULES.map((m) => m.n)).toEqual(MODULES.map((_, i) => i));
  });

  it('los ids de lección son únicos y enlazables', () => {
    const ids = LESSON_REFS.map((r) => r.lesson.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(findLesson(ids[0])).toBeDefined();
    expect(findLesson('no-existe')).toBeUndefined();
    expect(nextLesson(ids[0])?.lesson.id).toBe(ids[1]);
    expect(prevLesson(ids[0])).toBeUndefined();
  });

  it('los ids de quiz, reto y réplica son únicos', () => {
    const quizIds = ALL_QUIZZES.map((q) => q.id);
    const chIds = ALL_CHALLENGES.map((c) => c.id);
    const mIds = ALL_MATCHES.map((m) => m.id);
    expect(new Set(quizIds).size).toBe(quizIds.length);
    expect(new Set(chIds).size).toBe(chIds.length);
    expect(new Set(mIds).size).toBe(mIds.length);
    expect(quizIds.length).toBeGreaterThan(30);
    expect(chIds.length).toBeGreaterThan(20);
  });

  it('cada lección tiene título, minutos, bloques y fuentes válidas', () => {
    for (const r of LESSON_REFS) {
      expect(r.lesson.title.length).toBeGreaterThan(2);
      expect(r.lesson.minutes).toBeGreaterThan(0);
      expect(r.lesson.blocks.length).toBeGreaterThan(0);
      for (const sid of r.lesson.sources ?? []) {
        expect(SOURCES[sid], `fuente inexistente: ${sid}`).toBeDefined();
      }
    }
  });

  it('los quizzes son bien formados', () => {
    for (const q of ALL_QUIZZES) {
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
      expect(q.explain.length).toBeGreaterThan(5);
      expect(new Set(q.options).size).toBe(q.options.length);
    }
  });
});

describe('retos: alcanzables y no resueltos de inicio', () => {
  it('toda ruta de parámetro existe', () => {
    for (const c of ALL_CHALLENGES) {
      if (c.goal.kind === 'param') {
        expect(getByPath(DEFAULT_PARAMS, c.goal.path), `${c.id}: ${c.goal.path}`).not.toBeUndefined();
      }
    }
  });

  it('ningún reto se cumple ya con el parche inicial de su lección', () => {
    const emptyCtx = { notesPlayed: 0, customPresets: 0 };
    const failures: string[] = [];
    for (const r of LESSON_REFS) {
      const params = mergeParams(DEFAULT_PARAMS, r.lesson.patch ?? null);
      for (const b of r.lesson.blocks) {
        if (b.t === 'challenge') {
          if (goalMet(b.goal, params, emptyCtx)) failures.push(`${r.lesson.id} / ${b.id} (${b.goal.label})`);
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it('todas las réplicas tienen objetivo, umbral razonable y nota sugerida', () => {
    const seen: string[] = [];
    for (const r of LESSON_REFS) {
      for (const b of r.lesson.blocks) {
        if (b.t === 'match') {
          seen.push(b.id);
          expect(b.title.length).toBeGreaterThan(2);
          expect(b.target).toBeTruthy();
          const threshold = b.threshold ?? 85;
          expect(threshold).toBeGreaterThan(50);
          expect(threshold).toBeLessThanOrEqual(95);
          const target = mergeParams(DEFAULT_PARAMS, b.target);
          expect(target.filter.cutoff).toBeGreaterThan(0);
        }
      }
    }
    expect(seen.length).toBeGreaterThanOrEqual(3);
  });

  it('las réplicas parten de un parche distinto al objetivo', () => {
    const failures: string[] = [];
    for (const r of LESSON_REFS) {
      const startPatch = mergeParams(DEFAULT_PARAMS, r.lesson.patch ?? null);
      for (const b of r.lesson.blocks) {
        if (b.t === 'match') {
          const target = mergeParams(DEFAULT_PARAMS, b.target);
          if (JSON.stringify(startPatch) === JSON.stringify(target)) failures.push(b.id);
        }
      }
    }
    expect(failures).toEqual([]);
  });
});

describe('tipos de bloque', () => {
  it('los quiz y retos llevan sus ids en el bloque', () => {
    for (const r of LESSON_REFS) {
      for (const b of r.lesson.blocks) {
        if (b.t === 'quiz') expect((b as QuizBlock).id.length).toBeGreaterThan(2);
        if (b.t === 'challenge') expect((b as ChallengeBlock).title.length).toBeGreaterThan(2);
        if (b.t === 'match') expect((b as MatchBlock).id.length).toBeGreaterThan(2);
      }
    }
  });
});

describe('retos del secuenciador', () => {
  it('cada objetivo seq-* apunta a un bloque seq existente y no se cumple con su patrón inicial', () => {
    const initials = new Map<string, ReturnType<typeof defaultPattern>>([['lab', defaultPattern()]]);
    for (const r of LESSON_REFS) for (const b of r.lesson.blocks) if (b.t === 'seq') initials.set(b.id, patternFromInit(b.pattern));
    const failures: string[] = [];
    for (const c of ALL_CHALLENGES) {
      if (!c.goal.kind.startsWith('seq-')) continue;
      const block = (c.goal as { block: string }).block;
      if (!initials.has(block)) {
        failures.push(`${c.id}: bloque inexistente ${block}`);
        continue;
      }
      const ctx = { notesPlayed: 0, customPresets: 0, seqPattern: (id: string) => initials.get(id), seqLoops: () => 0 };
      if (goalMet(c.goal, DEFAULT_PARAMS, ctx)) failures.push(`${c.id}: ya se cumple al abrir la lección`);
    }
    expect(failures).toEqual([]);
  });
});
