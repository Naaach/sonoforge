<script lang="ts">
  import Ico from '../lib/components/Ico.svelte';
  import type { LessonRef } from '../lib/content/course';
  import { nextLessonIn, prevLessonIn } from '../lib/content/course';
  import { locale } from '../lib/stores/locale.svelte';
  import { tr, trf } from '../lib/i18n';
  import { getSources } from '../lib/content/sources';
  import type { QuizBlock, Block } from '../lib/content/types';
  import { progress } from '../lib/stores/progress.svelte';
  import { synth } from '../lib/stores/synth.svelte';
  import { toasts } from '../lib/stores/ui.svelte';
  import { unaVez } from '../lib/analytics';
  import { getVideos } from '../lib/content/videos';
  import VideoRefuerzo from '../lib/components/VideoRefuerzo.svelte';
  import BlockView from '../lib/components/BlockView.svelte';
  import LabPanel from '../lib/components/LabPanel.svelte';

  let { entry }: { entry: LessonRef } = $props();

  const lesson = $derived(entry.lesson);
  const module = $derived(entry.module);

  const quizIds = $derived(
    lesson.blocks.filter((b): b is QuizBlock => b.t === 'quiz').map((b) => b.id)
  );
  const quizDone = $derived(quizIds.filter((id) => progress.quizCorrect.includes(id)).length);
  const allQuizDone = $derived(quizIds.length === 0 || quizDone === quizIds.length);
  const completed = $derived(progress.completed.includes(lesson.id));
  const sources = $derived(getSources(lesson.sources));
  const videos = $derived(getVideos(lesson.id));
  const prev = $derived(prevLessonIn(locale.locale, lesson.id));
  const next = $derived(nextLessonIn(locale.locale, lesson.id));
  const suggestedGroup = $derived(suggestGroup(lesson.blocks, module.n));

  let appliedId = '';
  $effect(() => {
    const id = lesson.id;
    if (appliedId === id) return;
    appliedId = id;
    synth.applyPatch(lesson.patch ?? null);
    if (!progress.lastLessonId && progress.completed.length === 0) unaVez('curso-empezado', 'curso-empezado');
    unaVez(`leccion-vista:${id}`, 'leccion-vista', { leccion: id, modulo: module.id });
    progress.setLastLesson(id);
  });

  function suggestGroup(blocks: Block[], moduleN: number): string {
    const byPath = (p: string): string | null => {
      if (p.startsWith('filter')) return 'filter';
      if (p.startsWith('ampEnv') || p.startsWith('filterEnv')) return 'env';
      if (p.startsWith('lfo')) return 'lfo';
      if (p.startsWith('fx')) return 'fx';
      if (p.startsWith('osc') || p.startsWith('fm') || p.startsWith('noise') || p.startsWith('sub')) return 'osc';
      if (p.startsWith('vel') || p.startsWith('glide') || p.startsWith('bend')) return 'voice';
      return null;
    };
    for (const b of blocks) {
      if (b.t === 'challenge' && b.goal.kind === 'param') {
        const g = byPath(b.goal.path);
        if (g) return g;
      }
    }
    const map: Record<number, string> = { 3: 'filter', 4: 'env', 5: 'lfo', 6: 'voice', 11: 'fx' };
    return map[moduleN] ?? 'osc';
  }

  function complete(): void {
    if (!allQuizDone || completed) return;
    progress.completeLesson(lesson.id);
    toasts.push(tr('Lección completada. ¡Buen trabajo!'), 'ok');
  }
</script>

<div class="lesson-view">
  <div class="lesson-top">
    <a class="back-link" href="#/curso"><Ico n="left" size={15} /> {tr('Curso')}</a>
    <div class="lesson-meta">
      <span class="chip chip-accent">{tr('Módulo')} {module.n} · {module.title}</span>
      <span class="meta"><Ico n="clock" size={13} /> {lesson.minutes} min</span>
      <span class="meta">{trf('Lección {n} de {total}', { n: entry.lessonIndex + 1, total: module.lessons.length })}</span>
    </div>
  </div>

  <div class="lesson-grid">
    <article class="lesson-main">
      <header class="lesson-head">
        <h1>{lesson.title}</h1>
      </header>

      <div class="blocks">
        {#each lesson.blocks as block, i (`${lesson.id}-${i}`)}
          <BlockView {block} lessonNote={lesson.note ?? 57} />
        {/each}
      </div>

      {#if videos.length}
        <VideoRefuerzo {videos} />
      {/if}

      {#if sources.length}
        <footer class="sources">
          <h2>{tr('Fuentes de esta lección')}</h2>
          <ul class="source-list">
            {#each sources as s (s.id)}
              <li class="source">
                {#if s.url}
                  <a
                    class="source-link"
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-ev="fuente-abierta"
                    data-ev-fuente={s.id}
                  >
                    {s.author} · {s.title}
                    {#if s.year}<span class="mono">({s.year})</span>{/if}
                    <Ico n="link" size={12} />
                  </a>
                {:else}
                  <span class="source-link">
                    {s.author} · {s.title}
                    {#if s.year}<span class="mono">({s.year})</span>{/if}
                  </span>
                {/if}
                {#if s.note}<p class="source-note">{tr(s.note)}</p>{/if}
              </li>
            {/each}
          </ul>
        </footer>
      {/if}

      <footer class="lesson-foot">
        <div class="foot-left">
          {#if prev}
            <a class="btn btn-ghost btn-sm prev-link" href={`#/curso/${prev.lesson.id}`}>
              <Ico n="left" size={15} /> {tr('Anterior')}
            </a>
          {/if}
        </div>
        <div class="foot-right">
          {#if completed}
            <span class="chip chip-ok"><Ico n="check" size={14} /> {tr('Lección completada')}</span>
          {:else}
            <button class="btn btn-primary" onclick={complete} disabled={!allQuizDone}>
              <Ico n="check" size={16} /> {tr('Completar lección')}
            </button>
          {/if}
          {#if next}
            <a class="btn btn-secondary" href={`#/curso/${next.lesson.id}`}>
              {tr('Siguiente lección')} <Ico n="right" size={15} />
            </a>
          {/if}
        </div>
      </footer>

      {#if !completed && !allQuizDone}
        <p class="quiz-note">
          {trf('Responde correctamente los quizzes ({done}/{total}) para poder completar la lección.', { done: quizDone, total: quizIds.length })}
        </p>
      {/if}

      {#if completed && !next}
        <p class="finish-note">
          {tr('Has llegado al final del curso. Sigue experimentando en el')} <a class="link-quiet" href="#/laboratorio">{tr('Laboratorio')}</a>.
        </p>
      {/if}
    </article>

    <aside class="lesson-aside">
      <LabPanel suggestedGroup={suggestedGroup} note={lesson.note ?? 57} />
    </aside>
  </div>
</div>

<style>
  .lesson-view {
    max-width: var(--content-max);
    margin: 0 auto;
    padding: 24px 32px 72px;
  }

  .lesson-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 18px;
    margin-bottom: 24px;
  }

  .back-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 13.5px;
    font-weight: 600;
    color: var(--ink-2);
    padding: 5px 8px;
    margin-left: -8px;
    border-radius: 8px;
    text-decoration: none;
  }

  .back-link:hover {
    color: var(--ink);
    background: var(--surface-2);
  }

  .lesson-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }

  .meta {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 12.5px;
    color: var(--ink-3);
  }

  .lesson-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 392px;
    gap: 40px;
    align-items: start;
  }

  .lesson-main {
    min-width: 0;
  }

  .lesson-head h1 {
    font-size: clamp(32px, 3.5vw, 46px);
    letter-spacing: -0.03em;
    line-height: 1.04;
    max-width: 22ch;
  }

  .blocks {
    display: flex;
    flex-direction: column;
    gap: 20px;
    margin-top: 26px;
  }

  .lesson-aside {
    position: sticky;
    top: 74px;
  }

  .sources {
    margin-top: 34px;
    padding-top: 20px;
    border-top: 1px solid var(--line);
  }

  .sources h2 {
    font-family: var(--font-ui);
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: var(--ink-3);
    margin-bottom: 10px;
  }

  .source-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    max-width: 68ch;
  }

  .source-link {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    flex-wrap: wrap;
    font-size: 13.5px;
    font-weight: 600;
    color: var(--ink);
    text-decoration: underline;
    text-decoration-color: var(--line-strong);
    text-underline-offset: 3px;
  }

  .source-link:hover {
    text-decoration-color: var(--accent);
    color: var(--accent);
  }

  .source-note {
    font-size: 12.5px;
    color: var(--ink-3);
    margin-top: 2px;
    line-height: 1.45;
  }

  .lesson-foot {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 14px;
    margin-top: 30px;
    padding-top: 20px;
    border-top: 1px solid var(--line);
  }

  .foot-left,
  .foot-right {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }

  .prev-link {
    padding-left: 0;
  }

  .quiz-note {
    margin-top: 10px;
    font-size: 12.5px;
    color: var(--ink-3);
  }

  .finish-note {
    margin-top: 14px;
    font-size: 14px;
    color: var(--ink-2);
  }

  @media (max-width: 1024px) {
    .lesson-view {
      padding: 20px 20px 60px;
    }

    .lesson-grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 26px;
    }

    .lesson-aside {
      position: static;
    }
  }

  @media (max-width: 560px) {
    .lesson-view {
      padding: 16px 14px 52px;
    }
  }
</style>
