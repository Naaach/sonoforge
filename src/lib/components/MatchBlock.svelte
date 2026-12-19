<script lang="ts">
  import Ico from './Ico.svelte';
  import type { MatchBlock } from '../content/types';
  import { DEFAULT_PARAMS, cloneParams, mergeParams } from '../audio/params';
  import { evaluateReplica, renderPatchOffline } from '../audio/engine';
  import { playSamples } from '../audio/preview';
  import type { MatchItem, MatchResult } from '../audio/fft';
  import { synth } from '../stores/synth.svelte';
  import { evento } from '../analytics';
  import { progress } from '../stores/progress.svelte';
  import { tr, trf } from '../i18n';
  import Md from './Md.svelte';

  let { block, lessonNote = 57 }: { block: MatchBlock; lessonNote?: number } = $props();

  const targetParams = $derived(mergeParams(DEFAULT_PARAMS, block.target));
  const note = $derived(block.note ?? lessonNote);
  const threshold = $derived(block.threshold ?? 85);
  const best = $derived(progress.matches[block.id] ?? 0);
  const passed = $derived(best >= threshold);

  // Solo cuenta cuando se supera durante la visita, no si ya venía superado de antes.
  let wasPassed = best >= threshold;
  $effect(() => {
    if (passed && !wasPassed) evento('replica-superada', { ejercicio: block.id });
    wasPassed = passed;
  });

  let result = $state<MatchResult | null>(null);
  let evaluating = $state(false);
  let error = $state<string | null>(null);
  let playing = $state<'target' | 'current' | null>(null);
  let seq = 0;

  $effect(() => {
    // Leer los parámetros de forma síncrona registra la dependencia reactiva.
    const snapshot = cloneParams(synth.params);
    const target = targetParams;
    const n = note;
    const mySeq = ++seq;

    const timer = window.setTimeout(async () => {
      try {
        evaluating = true;
        const res = await evaluateReplica(snapshot, target, { note: n });
        if (mySeq !== seq) return;
        result = res;
        error = null;
        progress.recordMatch(block.id, res.score);
      } catch {
        if (mySeq === seq) error = tr('No se pudo analizar el sonido en este navegador.');
      } finally {
        if (mySeq === seq) evaluating = false;
      }
    }, 420);

    return () => window.clearTimeout(timer);
  });

  const lowestItem = $derived.by(() => {
    if (!result || result.items.length === 0) return null;
    return [...result.items].sort((a, b) => a.score - b.score)[0];
  });

  function fmtItem(item: MatchItem): string {
    switch (item.key) {
      case 'centroid':
        return `${Math.round(item.current)} → ${Math.round(item.target)} Hz`;
      case 'highRatio':
        return `${Math.round(item.current * 100)} → ${Math.round(item.target * 100)} %`;
      case 'attackMs':
        return `${Math.round(item.current)} → ${Math.round(item.target)} ms`;
      case 'releaseMs':
        return `${Math.round(item.current)} → ${Math.round(item.target)} ms`;
    }
  }

  async function play(kind: 'target' | 'current'): Promise<void> {
    if (playing) return;
    playing = kind;
    try {
      const params = kind === 'target' ? targetParams : cloneParams(synth.params);
      const samples = await renderPatchOffline(params, { note });
      await playSamples(samples, 44100, 0.72);
      window.setTimeout(() => {
        if (playing === kind) playing = null;
      }, 1900);
    } catch {
      playing = null;
      error = tr('No se pudo reproducir la muestra.');
    }
  }
</script>

<div class="match" class:passed>
  <div class="match-head">
    <span class="match-tag"><Ico n="target" size={14} /> {tr('Replica el sonido')}</span>
    {#if passed}
      <span class="chip chip-ok"><Ico n="check" size={13} /> {tr('Superado')}</span>
    {:else}
      <span class="chip">{trf('Objetivo: {threshold} %', { threshold })}</span>
    {/if}
  </div>

  <h4>{block.title}</h4>
  {#if block.md}
    <p class="match-body"><Md text={block.md} /></p>
  {/if}

  <div class="listen-row">
    <button class="btn btn-secondary btn-sm" onclick={() => play('target')} disabled={playing !== null}>
      <Ico n="play" size={14} /> {playing === 'target' ? tr('Sonando…') : tr('Escuchar objetivo')}
    </button>
    <button class="btn btn-secondary btn-sm" onclick={() => play('current')} disabled={playing !== null}>
      <Ico n="play" size={14} /> {playing === 'current' ? tr('Sonando…') : tr('Escuchar tu versión')}
    </button>
  </div>

  <div class="score-row">
    <div class="score-num">
      {result ? Math.round(result.score) : '—'}<span>%</span>
    </div>
    <div class="score-side">
      <div class="score-track">
        <div class="score-fill" style={`width:${result ? Math.round(result.score) : 0}%`}></div>
      </div>
      <div class="score-meta">
        <span>{evaluating ? tr('Analizando…') : tr('Similitud con el objetivo')}</span>
        <span class="mono">{trf('mejor: {score} %', { score: Math.round(best) })}</span>
      </div>
    </div>
  </div>

  {#if result}
    <ul class="items">
      {#each result.items as item (item.key)}
        <li class="item">
          <div class="item-head">
            <span class="item-name">{tr(item.label)}</span>
            <span class="item-vals mono">{fmtItem(item)}</span>
          </div>
          <div class="item-bar">
            <div class="item-fill" style={`width:${Math.round(item.score * 100)}%`}></div>
          </div>
        </li>
      {/each}
    </ul>

    {#if lowestItem}
      <p class="match-hint">
        <Ico n="bulb" size={14} /> {tr(lowestItem.hint)}
      </p>
    {/if}
  {/if}

  {#if error}
    <p class="match-error">{error}</p>
  {/if}

  {#if block.hint}
    <details class="match-details">
      <summary>{tr('Pista general')}</summary>
      <p><Md text={block.hint} /></p>
    </details>
  {/if}
</div>

<style>
  .match {
    border: 1px solid var(--line);
    border-radius: 14px;
    padding: 15px 18px 16px;
    background: var(--surface);
  }

  .match.passed {
    border-color: var(--ok);
  }

  .match-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 8px;
  }

  .match-tag {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.03em;
    color: var(--violet);
  }

  .match h4 {
    font-family: var(--font-display);
    font-size: 20px;
    font-weight: 600;
    margin-bottom: 6px;
  }

  .match-body {
    font-size: 15px;
    line-height: 1.62;
    margin-bottom: 12px;
  }

  .listen-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 14px;
  }

  .score-row {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 14px;
  }

  .score-num {
    font-family: var(--font-display);
    font-size: 42px;
    font-weight: 600;
    letter-spacing: -0.03em;
    line-height: 1;
    min-width: 86px;
    font-variant-numeric: tabular-nums;
    color: var(--ink);
  }

  .score-num span {
    font-size: 18px;
    color: var(--ink-3);
    margin-left: 2px;
    letter-spacing: 0;
  }

  .match.passed .score-num {
    color: var(--ok);
  }

  .score-side {
    flex: 1;
    min-width: 0;
  }

  .score-track {
    height: 8px;
    border-radius: 999px;
    background: var(--surface-3);
    overflow: hidden;
  }

  .score-fill {
    height: 100%;
    border-radius: inherit;
    background: var(--accent);
    transition: width 0.35s ease;
  }

  .match.passed .score-fill {
    background: var(--ok);
  }

  .score-meta {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    margin-top: 5px;
    font-size: 12px;
    color: var(--ink-3);
  }

  .items {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px 16px;
    margin-bottom: 12px;
  }

  .item-head {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    align-items: baseline;
    margin-bottom: 4px;
  }

  .item-name {
    font-size: 12px;
    font-weight: 600;
    color: var(--ink-2);
  }

  .item-vals {
    font-size: 10.5px;
    color: var(--ink-3);
    white-space: nowrap;
  }

  .item-bar {
    height: 4px;
    border-radius: 999px;
    background: var(--surface-3);
    overflow: hidden;
  }

  .item-fill {
    height: 100%;
    border-radius: inherit;
    background: var(--viz-spectrum);
    transition: width 0.3s ease;
  }

  .match-hint {
    display: flex;
    align-items: flex-start;
    gap: 7px;
    font-size: 13px;
    line-height: 1.5;
    color: var(--ink-2);
    background: var(--surface-2);
    border-radius: 10px;
    padding: 9px 11px;
    margin-bottom: 4px;
  }

  .match-hint :global(svg) {
    flex: none;
    margin-top: 2px;
    color: var(--viz-envelope);
  }

  .match-error {
    font-size: 13px;
    color: var(--danger);
    margin-top: 8px;
  }

  .match-details {
    margin-top: 10px;
    font-size: 13px;
    color: var(--ink-2);
  }

  .match-details summary {
    cursor: pointer;
    font-weight: 600;
  }

  .match-details p {
    margin-top: 6px;
    line-height: 1.5;
  }

  @media (max-width: 640px) {
    .items {
      grid-template-columns: 1fr;
    }
    .score-row {
      gap: 10px;
    }
    .score-num {
      font-size: 34px;
      min-width: 68px;
    }
  }
</style>
