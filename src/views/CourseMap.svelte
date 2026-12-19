<script lang="ts">
  import ArrowRight from 'lucide-svelte/icons/arrow-right';
import Check from 'lucide-svelte/icons/check';
import ChevronDown from 'lucide-svelte/icons/chevron-down';
import Clock from 'lucide-svelte/icons/clock';
  import { modulesFor, lessonRefsFor, TOTAL_LESSONS, TOTAL_MINUTES, findLessonIn } from '../lib/content/course';
  import { locale } from '../lib/stores/locale.svelte';
  import { tr, trf } from '../lib/i18n';
  import { LEVEL_LABELS } from '../lib/content/types';
  import { progress } from '../lib/stores/progress.svelte';

  const modules = $derived(modulesFor(locale.locale));
  const refs = $derived(lessonRefsFor(locale.locale));
  const doneCount = $derived(progress.completed.length);
  const pct = $derived(Math.round((doneCount / TOTAL_LESSONS) * 100));

  const nextRef = $derived.by(() => {
    if (progress.lastLessonId) {
      const r = findLessonIn(locale.locale, progress.lastLessonId);
      if (r && !progress.completed.includes(r.lesson.id)) return r;
    }
    return refs.find((r) => !progress.completed.includes(r.lesson.id)) ?? refs[0];
  });

  let expanded = $state<string[]>([]);
  expanded = [nextRef.module.id];

  function toggle(id: string): void {
    expanded = expanded.includes(id) ? expanded.filter((x) => x !== id) : [...expanded, id];
  }
</script>

<div class="course-map">
  <header class="cm-head">
    <h1>{tr('El curso completo')}</h1>
    <p class="cm-sub">
      {trf('Catorce módulos, {total} lecciones. Empieza por donde quieras: el progreso es tuyo.', { total: TOTAL_LESSONS })}
    </p>

    <div class="cm-progress">
      <div class="cm-progress-top">
        <span>{trf('{done} de {total} lecciones completadas', { done: doneCount, total: TOTAL_LESSONS })}</span>
        <span class="mono">{pct} %</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style={`width:${pct}%`}></div>
      </div>
      <div class="cm-foot">
        <span class="dim">{trf('Aproximadamente {min} min de lectura y práctica guiada.', { min: TOTAL_MINUTES })}</span>
        <a class="btn btn-primary" href={`#/curso/${nextRef.lesson.id}`}>
          {doneCount > 0 ? tr('Continuar') : tr('Empezar')} · {nextRef.lesson.title}
          <ArrowRight size={15} />
        </a>
      </div>
    </div>
  </header>

  <div class="cm-modules">
    {#each modules as mod (mod.id)}
      {@const modDone = mod.lessons.filter((l) => progress.completed.includes(l.id)).length}
      {@const isOpen = expanded.includes(mod.id)}
      <section class="cm-module" class:open={isOpen}>
        <button type="button" class="cm-toggle" aria-expanded={isOpen} onclick={() => toggle(mod.id)}>
          <span class="mod-num mono">{String(mod.n).padStart(2, '0')}</span>
          <span class="cm-mmain">
            <span class="cm-mtitle">{mod.title}</span>
            <span class="cm-mtag">{mod.tagline}</span>
          </span>
          <span class="cm-mmeta">
            <span class="chip chip-line cm-level">{tr(LEVEL_LABELS[mod.level])}</span>
            <span class="mono dim cm-count">{modDone}/{mod.lessons.length}</span>
            <span class="cm-chev" class:open={isOpen}><ChevronDown size={18} /></span>
          </span>
        </button>

        <div class="cm-bar">
          <div class="progress-track">
            <div class="progress-fill" style={`width:${Math.round((modDone / mod.lessons.length) * 100)}%`}></div>
          </div>
        </div>

        {#if isOpen}
          <ol class="cm-lessons">
            {#each mod.lessons as l, i (l.id)}
              {@const ldone = progress.completed.includes(l.id)}
              <li>
                <a class="cm-lesson" class:done={ldone} href={`#/curso/${l.id}`}>
                  <span class="cl-status">
                    {#if ldone}<Check size={15} strokeWidth={2.5} />{:else}<span class="mono">{i + 1}</span>{/if}
                  </span>
                  <span class="cl-title">{l.title}</span>
                  <span class="cl-min mono"><Clock size={12} /> {l.minutes} min</span>
                </a>
              </li>
            {/each}
          </ol>
        {/if}
      </section>
    {/each}
  </div>
</div>

<style>
  .course-map {
    max-width: 980px;
    margin: 0 auto;
    padding: 32px 32px 80px;
  }

  .cm-head h1 {
    font-size: clamp(38px, 4.6vw, 58px);
    letter-spacing: -0.035em;
  }

  .cm-sub {
    margin-top: 12px;
    font-size: 16px;
    color: var(--ink-2);
    max-width: 54ch;
    line-height: 1.55;
  }

  .cm-progress {
    margin-top: 26px;
    padding: 18px 20px;
    border: 1px solid var(--line);
    border-radius: 16px;
    background: var(--surface);
  }

  .cm-progress-top {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 8px;
  }

  .cm-foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 14px;
  }

  .cm-foot .dim {
    font-size: 12.5px;
  }

  .cm-foot a {
    text-decoration: none;
  }

  .cm-modules {
    margin-top: 26px;
    border-top: 1px solid var(--line);
  }

  .cm-module {
    border-bottom: 1px solid var(--line);
    padding: 4px 0 8px;
  }

  .cm-toggle {
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    text-align: left;
    padding: 13px 6px;
    border-radius: 10px;
    transition: background-color 0.14s ease;
  }

  .cm-toggle:hover {
    background: var(--surface);
  }

  .mod-num {
    font-size: 13px;
    color: var(--ink-3);
    flex: none;
    width: 24px;
  }

  .cm-mmain {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .cm-mtitle {
    font-family: var(--font-display);
    font-size: 21px;
    font-weight: 600;
    letter-spacing: -0.015em;
    line-height: 1.2;
  }

  .cm-mtag {
    font-size: 13px;
    color: var(--ink-2);
    line-height: 1.4;
  }

  .cm-mmeta {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    flex: none;
  }

  .cm-count {
    font-size: 12px;
    min-width: 30px;
    text-align: right;
  }

  .cm-chev {
    color: var(--ink-3);
    display: inline-flex;
    transition: transform 0.18s ease;
  }

  .cm-chev.open {
    transform: rotate(180deg);
  }

  .cm-bar {
    padding: 0 6px 10px 44px;
  }

  .cm-lessons {
    padding: 2px 0 8px 44px;
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .cm-lesson {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border-radius: 9px;
    text-decoration: none;
    color: inherit;
    font-size: 14px;
    transition: background-color 0.12s ease;
  }

  .cm-lesson:hover {
    background: var(--surface);
  }

  .cl-status {
    flex: none;
    width: 22px;
    height: 22px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: var(--surface-2);
    color: var(--ink-2);
    font-size: 11px;
  }

  .cm-lesson.done .cl-status {
    background: var(--ok-soft);
    color: var(--ok);
  }

  .cl-title {
    flex: 1;
    min-width: 0;
    line-height: 1.35;
  }

  .cm-lesson.done .cl-title {
    color: var(--ink-2);
  }

  .cl-min {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    color: var(--ink-3);
    white-space: nowrap;
  }

  @media (max-width: 640px) {
    .course-map {
      padding: 22px 16px 64px;
    }

    .cm-level {
      display: none;
    }

    .cm-mtag {
      display: none;
    }

    .cm-lessons {
      padding-left: 8px;
    }

    .cm-bar {
      padding-left: 6px;
    }
  }
</style>
