import { MODULES, TOTAL_LESSONS } from '../content/course';
import { evento } from '../analytics';

const KEY = 'timbre.progress.v1';

function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function dayStr(d = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function previousDayStr(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return dayStr(dt);
}

interface PersistedProgress {
  completed: string[];
  quizCorrect: string[];
  challenges: string[];
  matches: Record<string, number>;
  notesPlayed: number;
  lastLessonId: string | null;
  lastActiveDay: string | null;
  streak: number;
}

class ProgressStore {
  completed = $state<string[]>([]);
  quizCorrect = $state<string[]>([]);
  challenges = $state<string[]>([]);
  matches = $state<Record<string, number>>({});
  notesPlayed = $state(0);
  lastLessonId = $state<string | null>(null);
  lastActiveDay = $state<string | null>(null);
  streak = $state(0);

  constructor() {
    this.load();
  }

  load(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const data = JSON.parse(raw) as Partial<PersistedProgress>;
      this.completed = Array.isArray(data.completed) ? data.completed : [];
      this.quizCorrect = Array.isArray(data.quizCorrect) ? data.quizCorrect : [];
      this.challenges = Array.isArray(data.challenges) ? data.challenges : [];
      this.matches = data.matches && typeof data.matches === 'object' ? data.matches : {};
      this.notesPlayed = typeof data.notesPlayed === 'number' ? data.notesPlayed : 0;
      this.lastLessonId = typeof data.lastLessonId === 'string' ? data.lastLessonId : null;
      this.lastActiveDay = typeof data.lastActiveDay === 'string' ? data.lastActiveDay : null;
      this.streak = typeof data.streak === 'number' ? data.streak : 0;

      // Si la racha se rompió (último día activo anterior a ayer), se reinicia.
      if (this.lastActiveDay && this.lastActiveDay !== dayStr() && this.lastActiveDay !== previousDayStr(dayStr())) {
        this.streak = 0;
      }
    } catch {
      /* datos corruptos: empezamos limpios */
    }
  }

  private persist(): void {
    if (typeof localStorage === 'undefined') return;
    const data: PersistedProgress = {
      completed: this.completed,
      quizCorrect: this.quizCorrect,
      challenges: this.challenges,
      matches: this.matches,
      notesPlayed: this.notesPlayed,
      lastLessonId: this.lastLessonId,
      lastActiveDay: this.lastActiveDay,
      streak: this.streak
    };
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* cuota llena o modo privado */
    }
  }

  private touchDay(): void {
    const today = dayStr();
    if (this.lastActiveDay === today) return;
    if (this.lastActiveDay && this.lastActiveDay === previousDayStr(today)) {
      this.streak = Math.max(1, this.streak) + 1;
    } else {
      this.streak = 1;
    }
    this.lastActiveDay = today;
  }

  notePlayed(): void {
    this.notesPlayed += 1;
    this.touchDay();
    this.persist();
  }

  answerQuiz(id: string, correct: boolean): void {
    if (!correct) return;
    if (!this.quizCorrect.includes(id)) {
      this.quizCorrect = [...this.quizCorrect, id];
      evento('quiz-acertado', { quiz: id });
      this.touchDay();
      this.persist();
    }
  }

  achieveChallenge(id: string): void {
    if (this.challenges.includes(id)) return;
    this.challenges = [...this.challenges, id];
    evento('reto-superado', { reto: id });
    this.touchDay();
    this.persist();
  }

  recordMatch(id: string, score: number): void {
    const prev = this.matches[id] ?? 0;
    if (score > prev) {
      this.matches = { ...this.matches, [id]: score };
      this.touchDay();
      this.persist();
    }
  }

  completeLesson(id: string): void {
    if (!this.completed.includes(id)) {
      this.completed = [...this.completed, id];
      this.touchDay();
      this.trackCompletion(id);
    }
    this.lastLessonId = id;
    this.persist();
  }

  private trackCompletion(id: string): void {
    const mod = MODULES.find((m) => m.lessons.some((l) => l.id === id));
    evento('leccion-completada', { leccion: id, modulo: mod?.id ?? '' });
    if (mod && mod.lessons.every((l) => this.completed.includes(l.id))) {
      evento('modulo-completado', { modulo: mod.id });
    }
    if (this.completed.length >= TOTAL_LESSONS) evento('curso-completado');
  }

  setLastLesson(id: string): void {
    if (this.lastLessonId === id) return;
    this.lastLessonId = id;
    this.persist();
  }

  isLessonComplete(id: string): boolean {
    return this.completed.includes(id);
  }

  reset(): void {
    this.completed = [];
    this.quizCorrect = [];
    this.challenges = [];
    this.matches = {};
    this.notesPlayed = 0;
    this.lastLessonId = null;
    this.streak = 0;
    this.lastActiveDay = null;
    this.persist();
  }

  exportJson(): string {
    return JSON.stringify(
      {
        app: 'timbre',
        version: 1,
        exportedAt: new Date().toISOString(),
        progress: {
          completed: this.completed,
          quizCorrect: this.quizCorrect,
          challenges: this.challenges,
          matches: this.matches,
          notesPlayed: this.notesPlayed,
          lastLessonId: this.lastLessonId,
          lastActiveDay: this.lastActiveDay,
          streak: this.streak
        }
      },
      null,
      2
    );
  }

  importJson(raw: string): { ok: boolean; error?: string } {
    try {
      const data = JSON.parse(raw) as { progress?: Partial<PersistedProgress> };
      const p = data.progress ?? (data as Partial<PersistedProgress>);
      if (!p || typeof p !== 'object') return { ok: false, error: 'Formato no reconocido.' };
      this.completed = Array.isArray(p.completed) ? p.completed : [];
      this.quizCorrect = Array.isArray(p.quizCorrect) ? p.quizCorrect : [];
      this.challenges = Array.isArray(p.challenges) ? p.challenges : [];
      this.matches = p.matches && typeof p.matches === 'object' ? p.matches : {};
      this.notesPlayed = typeof p.notesPlayed === 'number' ? p.notesPlayed : 0;
      this.lastLessonId = typeof p.lastLessonId === 'string' ? p.lastLessonId : null;
      this.lastActiveDay = typeof p.lastActiveDay === 'string' ? p.lastActiveDay : null;
      this.streak = typeof p.streak === 'number' ? p.streak : 0;
      this.persist();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'JSON inválido.' };
    }
  }
}

export const progress = new ProgressStore();
