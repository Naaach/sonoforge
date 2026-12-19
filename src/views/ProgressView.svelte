<script lang="ts">
  import Check from 'lucide-svelte/icons/check';
import Flame from 'lucide-svelte/icons/flame';
import Target from 'lucide-svelte/icons/target';
  import {
    modulesFor,
    TOTAL_LESSONS,
    ALL_QUIZZES,
    ALL_CHALLENGES,
    ALL_MATCHES
  } from '../lib/content/course';
  import { progress } from '../lib/stores/progress.svelte';
  import { presets } from '../lib/stores/presets.svelte';
  import { BADGES, isBadgeEarned } from '../lib/badges';
  import { locale } from '../lib/stores/locale.svelte';
  import { tr, trf } from '../lib/i18n';

  const MODULES = $derived(modulesFor(locale.locale));

  const done = $derived(progress.completed.length);
  const pct = $derived(Math.round((done / TOTAL_LESSONS) * 100));

  const badgeState = $derived({
    completed: progress.completed,
    notesPlayed: progress.notesPlayed,
    quizCorrect: progress.quizCorrect,
    challenges: progress.challenges,
    customPresets: presets.userPresets.length
  });

  const matchesPassed = $derived(
    ALL_MATCHES.filter((m) => (progress.matches[m.id] ?? 0) >= (m.threshold ?? 85)).length
  );
  const challengesDone = $derived(progress.challenges.length + matchesPassed);
  const challengesTotal = $derived(ALL_CHALLENGES.length + ALL_MATCHES.length);
  const earnedBadges = $derived(BADGES.filter((b) => isBadgeEarned(b.id, badgeState)).length);
</script>

<div class="progress-view">
  <header class="pv-head">
    <h1>{tr('Tu progreso')}</h1>
    <p>{tr('Se guarda solo, en este navegador. Nada sale de tu dispositivo.')}</p>
  </header>

  <section class="pv-stats" aria-label={tr('Resumen')}>
    <div class="pv-stat pv-stat-main">
      <div class="pv-big">{pct}<span>%</span></div>
      <div class="pv-stat-label">{tr('del curso completado')}</div>
      <div class="progress-track pv-track">
        <div class="progress-fill" style={`width:${pct}%`}></div>
      </div>
      <div class="dim pv-small">{trf('{done} de {total} lecciones', { done, total: TOTAL_LESSONS })}</div>
    </div>

    <div class="pv-stat">
      <div class="pv-num">{challengesDone}<span>/{challengesTotal}</span></div>
      <div class="pv-stat-label">{tr('retos superados')}</div>
    </div>

    <div class="pv-stat">
      <div class="pv-num">{progress.quizCorrect.length}<span>/{ALL_QUIZZES.length}</span></div>
      <div class="pv-stat-label">{tr('respuestas correctas')}</div>
    </div>

    <div class="pv-stat">
      <div class="pv-num">{progress.notesPlayed}</div>
      <div class="pv-stat-label">{tr('notas tocadas')}</div>
    </div>

    <div class="pv-stat">
      <div class="pv-num pv-streak"><Flame size={20} /> {progress.streak}<span> {tr('días')}</span></div>
      <div class="pv-stat-label">{tr('racha de práctica')}</div>
    </div>
  </section>

  <section class="pv-section">
    <h2>{tr('Por módulo')}</h2>
    <ul class="pv-modules">
      {#each MODULES as mod (mod.id)}
        {@const md = mod.lessons.filter((l) => progress.completed.includes(l.id)).length}
        {@const target = (mod.lessons.find((l) => !progress.completed.includes(l.id)) ?? mod.lessons[0]).id}
        <li class="pv-mod">
          <a class="pv-mod-link" href={`#/curso/${target}`}>
            <span class="mono pv-mod-num">{String(mod.n).padStart(2, '0')}</span>
            <span class="pv-mod-title">{mod.title}</span>
            <span class="pv-mod-bar">
              <span class="progress-track">
                <span class="progress-fill" style={`width:${Math.round((md / mod.lessons.length) * 100)}%`}></span>
              </span>
            </span>
            <span class="mono dim pv-mod-count">{md}/{mod.lessons.length}</span>
          </a>
        </li>
      {/each}
    </ul>
  </section>

  <section class="pv-section">
    <h2>{tr('Logros')} <span class="dim pv-count">· {earnedBadges}/{BADGES.length}</span></h2>
    <div class="badges">
      {#each BADGES as b (b.id)}
        {@const earned = isBadgeEarned(b.id, badgeState)}
        <div class="badge" class:earned>
          <span class="badge-ico">
            {#if earned}<Check size={16} strokeWidth={2.5} />{:else}<Target size={16} />{/if}
          </span>
          <div class="badge-text">
            <div class="badge-title">{tr(b.label)}</div>
            <p class="badge-desc">{tr(b.description)}</p>
          </div>
        </div>
      {/each}
    </div>
  </section>
</div>

<style>
  .progress-view {
    max-width: 1060px;
    margin: 0 auto;
    padding: 32px 32px 80px;
  }

  .pv-head h1 {
    font-size: clamp(36px, 4.2vw, 54px);
    letter-spacing: -0.035em;
  }

  .pv-head p {
    margin-top: 10px;
    font-size: 15.5px;
    color: var(--ink-2);
  }

  .pv-stats {
    display: grid;
    grid-template-columns: 1.6fr repeat(4, minmax(0, 1fr));
    gap: 12px;
    margin-top: 26px;
  }

  .pv-stat {
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: 16px;
    padding: 16px 16px 15px;
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .pv-stat-main {
    padding: 16px 18px;
  }

  .pv-big {
    font-family: var(--font-display);
    font-size: 52px;
    font-weight: 600;
    letter-spacing: -0.04em;
    line-height: 1;
  }

  .pv-big span {
    font-size: 20px;
    color: var(--ink-3);
    margin-left: 2px;
    letter-spacing: 0;
  }

  .pv-num {
    font-family: var(--font-display);
    font-size: 32px;
    font-weight: 600;
    letter-spacing: -0.03em;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
  }

  .pv-num span {
    font-size: 14px;
    color: var(--ink-3);
    font-weight: 500;
    letter-spacing: 0;
  }

  .pv-streak {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .pv-streak :global(svg) {
    color: var(--viz-envelope);
  }

  .pv-stat-label {
    font-size: 12.5px;
    color: var(--ink-2);
    line-height: 1.35;
  }

  .pv-track {
    margin-top: 9px;
    margin-bottom: 5px;
  }

  .pv-small {
    font-size: 11.5px;
    font-variant-numeric: tabular-nums;
  }

  .pv-section {
    margin-top: 34px;
  }

  .pv-section h2 {
    font-size: 26px;
    letter-spacing: -0.02em;
    margin-bottom: 12px;
  }

  .pv-count {
    font-family: var(--font-ui);
    font-size: 14px;
    font-weight: 500;
    letter-spacing: 0;
  }

  .pv-modules {
    border-top: 1px solid var(--line);
  }

  .pv-mod {
    border-bottom: 1px solid var(--line);
  }

  .pv-mod-link {
    display: grid;
    grid-template-columns: 30px minmax(0, 1fr) 140px 44px;
    gap: 12px;
    align-items: center;
    padding: 11px 6px;
    border-radius: 8px;
    text-decoration: none;
    color: inherit;
    font-size: 14px;
    transition: background-color 0.12s ease;
  }

  .pv-mod-link:hover {
    background: var(--surface);
  }

  .pv-mod-num {
    font-size: 12px;
    color: var(--ink-3);
  }

  .pv-mod-title {
    font-weight: 500;
    line-height: 1.35;
  }

  .pv-mod-count {
    text-align: right;
    font-size: 11.5px;
  }

  .badges {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 10px;
  }

  .badge {
    display: flex;
    gap: 11px;
    align-items: flex-start;
    border: 1px solid var(--line);
    border-radius: 14px;
    padding: 13px 14px;
    background: var(--surface);
    opacity: 0.58;
    min-width: 0;
  }

  .badge.earned {
    opacity: 1;
    border-color: color-mix(in srgb, var(--ok) 45%, var(--line));
  }

  .badge-ico {
    flex: none;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--surface-2);
    color: var(--ink-3);
  }

  .badge.earned .badge-ico {
    background: var(--ok-soft);
    color: var(--ok);
  }

  .badge-title {
    font-weight: 600;
    font-size: 14px;
    line-height: 1.3;
  }

  .badge-desc {
    font-size: 12px;
    color: var(--ink-3);
    line-height: 1.42;
    margin-top: 2px;
  }

  @media (max-width: 900px) {
    .pv-stats {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .pv-stat-main {
      grid-column: 1 / -1;
    }
  }

  @media (max-width: 620px) {
    .progress-view {
      padding: 22px 16px 60px;
    }

    .pv-mod-link {
      grid-template-columns: 24px minmax(0, 1fr) 70px 34px;
      gap: 8px;
    }
  }
</style>
