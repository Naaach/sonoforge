<script lang="ts">
  import { SECTION_BY_ID } from '../synth-config';
  import Knob from './Knob.svelte';
  import Segmented from './Segmented.svelte';
  import { tr } from '../i18n';

  let { sectionIds, showHint = true }: { sectionIds: string[]; showHint?: boolean } = $props();

  const sections = $derived(sectionIds.map((id) => SECTION_BY_ID[id]).filter(Boolean));
</script>

{#each sections as section (section.id)}
  <section class="synth-section">
    <header class="ss-head">
      <h3>{tr(section.label)}</h3>
      {#if showHint}<p>{tr(section.hint)}</p>{/if}
    </header>
    <div class="controls">
      {#each section.controls as control (control.path)}
        <div class="control-cell" class:wide={control.type === 'choice'}>
          {#if control.type === 'knob'}
            <Knob
              path={control.path}
              label={control.label}
              min={control.min}
              max={control.max}
              step={control.step}
              log={control.log}
              format={control.format}
            />
          {:else}
            <Segmented path={control.path} label={control.label} options={control.options} />
          {/if}
        </div>
      {/each}
    </div>
  </section>
{/each}

<style>
  .synth-section {
    padding: 14px 0 4px;
    border-top: 1px solid var(--line);
  }

  .synth-section:first-child {
    border-top: 0;
    padding-top: 4px;
  }

  .ss-head h3 {
    font-size: 13.5px;
    letter-spacing: -0.01em;
    font-weight: 600;
    font-family: var(--font-ui);
    color: var(--ink);
  }

  .ss-head p {
    margin-top: 3px;
    font-size: 12px;
    line-height: 1.45;
    color: var(--ink-3);
  }

  .controls {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(78px, 1fr));
    gap: 12px 4px;
    margin-top: 12px;
    align-items: start;
  }

  .control-cell {
    min-width: 0;
    display: flex;
    justify-content: center;
  }

  .control-cell.wide {
    grid-column: 1 / -1;
    justify-content: stretch;
  }
</style>
