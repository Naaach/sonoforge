import type { ChallengeBlock, Lesson, MatchBlock, Module, QuizBlock } from './types';
import { m00 } from './modules/m00';
import { m01 } from './modules/m01';
import { m02 } from './modules/m02';
import { m03 } from './modules/m03';
import { m04 } from './modules/m04';
import { m05 } from './modules/m05';
import { m06 } from './modules/m06';
import { m07 } from './modules/m07';
import { m08 } from './modules/m08';
import { m09 } from './modules/m09';
import { m10 } from './modules/m10';
import { m11 } from './modules/m11';
import { m12 } from './modules/m12';
import { m13 } from './modules/m13';
import { m14 } from './modules/m14';
import { EN_MODULES } from './en/index';

export const MODULES: Module[] = [m00, m01, m02, m03, m04, m05, m06, m07, m08, m09, m10, m11, m12, m13, m14];

export interface LessonRef {
  module: Module;
  lesson: Lesson;
  lessonIndex: number;
  index: number;
}

export const LESSON_REFS: LessonRef[] = (() => {
  const out: LessonRef[] = [];
  let index = 0;
  for (const module of MODULES) {
    module.lessons.forEach((lesson, lessonIndex) => {
      out.push({ module, lesson, lessonIndex, index: index++ });
    });
  }
  return out;
})();

 export const TOTAL_LESSONS = LESSON_REFS.length;

export const TOTAL_MINUTES = LESSON_REFS.reduce((sum, r) => sum + r.lesson.minutes, 0);

const byLessonId = new Map(LESSON_REFS.map((r) => [r.lesson.id, r]));

export function findLesson(id: string): LessonRef | undefined {
  return byLessonId.get(id);
}

export function nextLesson(id: string): LessonRef | undefined {
  const ref = byLessonId.get(id);
  if (!ref) return undefined;
  return LESSON_REFS[ref.index + 1];
}

export function prevLesson(id: string): LessonRef | undefined {
  const ref = byLessonId.get(id);
  if (!ref) return undefined;
  return LESSON_REFS[ref.index - 1];
}

export type QuizWithContext = QuizBlock & { lessonId: string };
export type ChallengeWithContext = ChallengeBlock & { lessonId: string };
export type MatchWithContext = MatchBlock & { lessonId: string };

export const ALL_QUIZZES: QuizWithContext[] = LESSON_REFS.flatMap((r) =>
  r.lesson.blocks
    .filter((b): b is QuizBlock => b.t === 'quiz')
    .map((b) => ({ ...b, lessonId: r.lesson.id }))
);

export const ALL_CHALLENGES: ChallengeWithContext[] = LESSON_REFS.flatMap((r) =>
  r.lesson.blocks
    .filter((b): b is ChallengeBlock => b.t === 'challenge')
    .map((b) => ({ ...b, lessonId: r.lesson.id }))
);

export const ALL_MATCHES: MatchWithContext[] = LESSON_REFS.flatMap((r) =>
  r.lesson.blocks
    .filter((b): b is MatchBlock => b.t === 'match')
    .map((b) => ({ ...b, lessonId: r.lesson.id }))
);

export function lessonQuizIds(lesson: Lesson): string[] {
  return lesson.blocks.filter((b): b is QuizBlock => b.t === 'quiz').map((b) => b.id);
}

export function lessonChallengeIds(lesson: Lesson): string[] {
  return lesson.blocks.filter((b): b is ChallengeBlock => b.t === 'challenge').map((b) => b.id);
}

export function lessonMatchIds(lesson: Lesson): string[] {
  return lesson.blocks.filter((b): b is MatchBlock => b.t === 'match').map((b) => b.id);
}

// ---------------------------------------------------------------------------
// Curso consciente del idioma (mismas ids/estructura; textos traducidos)
// ---------------------------------------------------------------------------

export type Lang = 'es' | 'en';

export function modulesFor(lang: Lang): Module[] {
  return lang === 'en' ? EN_MODULES : MODULES;
}

const refsByLang: Partial<Record<Lang, LessonRef[]>> = {};

export function lessonRefsFor(lang: Lang): LessonRef[] {
  const cached = refsByLang[lang];
  if (cached) return cached;
  const out: LessonRef[] = [];
  let index = 0;
  for (const module of modulesFor(lang)) {
    module.lessons.forEach((lesson, lessonIndex) => {
      out.push({ module, lesson, lessonIndex, index: index++ });
    });
  }
  refsByLang[lang] = out;
  return out;
}

export function findLessonIn(lang: Lang, id: string): LessonRef | undefined {
  return lessonRefsFor(lang).find((r) => r.lesson.id === id);
}

export function nextLessonIn(lang: Lang, id: string): LessonRef | undefined {
  const refs = lessonRefsFor(lang);
  const i = refs.findIndex((r) => r.lesson.id === id);
  return i >= 0 ? refs[i + 1] : undefined;
}

export function prevLessonIn(lang: Lang, id: string): LessonRef | undefined {
  const refs = lessonRefsFor(lang);
  const i = refs.findIndex((r) => r.lesson.id === id);
  return i > 0 ? refs[i - 1] : undefined;
}
