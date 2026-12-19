<script lang="ts">
  import { nav } from '../lib/stores/nav.svelte';
  import { findLessonIn } from '../lib/content/course';
  import { locale } from '../lib/stores/locale.svelte';
  import { tr } from '../lib/i18n';
  import CourseMap from './CourseMap.svelte';
  import LessonView from './LessonView.svelte';

  const entry = $derived(nav.lessonId ? findLessonIn(locale.locale, nav.lessonId) : undefined);
</script>

{#if entry}
  {#key entry.lesson.id}
    <LessonView {entry} />
  {/key}
{:else if nav.lessonId}
  <div class="not-found">
    <h1>{tr('Esa lección no existe')}</h1>
    <p>{tr('Puede que el enlace esté mal escrito. Vuelve al mapa del curso y elige una lección.')}</p>
    <a class="btn btn-primary" href="#/curso">{tr('Ver el curso')}</a>
  </div>
{:else}
  <CourseMap />
{/if}

<style>
  .not-found {
    max-width: 560px;
    margin: 80px auto;
    padding: 0 24px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
  }

  .not-found h1 {
    font-size: 38px;
    letter-spacing: -0.03em;
  }

  .not-found p {
    color: var(--ink-2);
  }
</style>
