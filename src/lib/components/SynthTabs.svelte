<script lang="ts">
  import { PANEL_GROUPS } from '../synth-config';
  import SynthSections from './SynthSections.svelte';
  import { tr } from '../i18n';

  let { initialGroup = 'osc' }: { initialGroup?: string } = $props();

  let active = $state(initialGroup);

  $effect(() => {
    // Cuando cambia la lección (initialGroup) volvemos a la pestaña sugerida.
    active = initialGroup;
  });

  const group = $derived(PANEL_GROUPS.find((g) => g.id === active) ?? PANEL_GROUPS[0]);
</script>

<div class="panel-tabs" role="tablist" aria-label={tr('Secciones del sintetizador')}>
  {#each PANEL_GROUPS as g (g.id)}
    <button
      type="button"
      role="tab"
      aria-selected={active === g.id}
      class="panel-tab"
      class:active={active === g.id}
      onclick={() => (active = g.id)}
    >
      {tr(g.label)}
    </button>
  {/each}
</div>

<SynthSections sectionIds={group.sections} />

<style>
  .panel-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 3px;
    margin: 10px 0 4px;
  }

  .panel-tab {
    padding: 5px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    color: var(--ink-2);
    transition:
      background-color 0.14s ease,
      color 0.14s ease;
  }

  .panel-tab:hover {
    background: var(--surface-2);
    color: var(--ink);
  }

  .panel-tab.active {
    background: var(--ink);
    color: var(--bg);
  }
</style>
