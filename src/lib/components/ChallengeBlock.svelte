<script lang="ts">
  import Ico from './Ico.svelte';
  import type { ChallengeBlock } from '../content/types';
  import { goalMet } from '../content/goals';
  import { synth } from '../stores/synth.svelte';
  import { progress } from '../stores/progress.svelte';
  import { sequencer as seq } from '../stores/sequencer.svelte';
  import { presets } from '../stores/presets.svelte';
  import { tr } from '../i18n';
  import Md from './Md.svelte';

  let { block }: { block: ChallengeBlock } = $props();

  const met = $derived(
    goalMet(block.goal, synth.params, {
      notesPlayed: progress.notesPlayed,
      customPresets: presets.userPresets.length,
      seqPattern: (id) => seq.patternOf(id),
      seqLoops: (id) => seq.loops[id] ?? 0
    })
  );
  const done = $derived(progress.challenges.includes(block.id));
  const achieved = $derived(met || done);

  $effect(() => {
    if (met && !progress.challenges.includes(block.id)) {
      progress.achieveChallenge(block.id);
    }
  });
</script>

<div class="challenge" class:met={achieved}>
  <div class="ch-head">
    <span class="ch-tag"><Ico n="target" size={14} /> {tr('Reto')}</span>
    {#if achieved}
      <span class="chip chip-ok"><Ico n="check" size={13} /> {tr('Conseguido')}</span>
    {:else}
      <span class="chip">{tr('En curso')}</span>
    {/if}
  </div>

  <h4>{block.title}</h4>

  {#if block.md}
    <p class="ch-body"><Md text={block.md} /></p>
  {/if}

  <p class="ch-goal">
    <span class="goal-dot" class:on={achieved}></span>
    {block.goal.label}
  </p>

  {#if block.hint}
    <details class="ch-hint">
      <summary><Ico n="bulb" size={14} /> {tr('Pista')}</summary>
      <p><Md text={block.hint} /></p>
    </details>
  {/if}
</div>

<style>
  .challenge {
    border: 1px solid var(--line);
    border-radius: 14px;
    padding: 15px 18px 16px;
    background: var(--surface);
    transition:
      background-color 0.25s ease,
      border-color 0.25s ease;
  }

  .challenge.met {
    border-color: var(--ok);
    background: var(--ok-soft);
  }

  .ch-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 8px;
  }

  .ch-tag {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.03em;
    color: var(--accent);
  }

  .challenge.met .ch-tag {
    color: var(--ok);
  }

  .challenge h4 {
    font-family: var(--font-display);
    font-size: 20px;
    font-weight: 600;
    margin-bottom: 6px;
  }

  .ch-body {
    font-size: 15px;
    line-height: 1.62;
    color: var(--ink);
    margin-bottom: 12px;
  }

  .ch-goal {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 11px;
    border-radius: 8px;
    background: var(--surface-2);
    font-size: 12.5px;
    font-weight: 600;
    color: var(--ink-2);
  }

  .challenge.met .ch-goal {
    background: color-mix(in srgb, var(--ok) 14%, var(--surface));
    color: var(--ink);
  }

  .goal-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--accent);
    flex: none;
  }

  .goal-dot.on {
    background: var(--ok);
  }

  .ch-hint {
    margin-top: 12px;
    font-size: 13px;
    color: var(--ink-2);
  }

  .ch-hint summary {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    font-weight: 600;
    list-style: none;
    padding: 3px 0;
  }

  .ch-hint summary::-webkit-details-marker {
    display: none;
  }

  .ch-hint p {
    margin-top: 6px;
    padding-left: 20px;
    line-height: 1.5;
  }
</style>
