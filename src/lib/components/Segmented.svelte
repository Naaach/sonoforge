<script lang="ts">
  import { getByPath } from '../audio/params';
  import { synth } from '../stores/synth.svelte';
  import { tr } from '../i18n';

  interface Option {
    value: string | number;
    label: string;
  }

  let { path, label, options }: { path: string; label: string; options: Option[] } = $props();

  const current = $derived(getByPath(synth.params, path));
</script>

<div class="choice">
  <span class="choice-label">{tr(label)}</span>
  <div class="seg" role="group" aria-label={tr(label)}>
    {#each options as opt (opt.value)}
      <button
        type="button"
        class="seg-btn"
        class:active={current === opt.value}
        aria-pressed={current === opt.value}
        onclick={() => synth.setParam(path, opt.value)}
      >
        {tr(opt.label)}
      </button>
    {/each}
  </div>
</div>

<style>
  .choice {
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-width: 0;
  }

  .choice-label {
    font-size: 11.5px;
    color: var(--ink-2);
    line-height: 1.2;
  }

  .seg {
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
    padding: 3px;
    background: var(--surface-2);
    border-radius: 10px;
  }

  .seg-btn {
    flex: 1 1 auto;
    padding: 5px 8px;
    border-radius: 7px;
    font-size: 12px;
    font-weight: 600;
    color: var(--ink-2);
    white-space: nowrap;
    transition:
      background-color 0.14s ease,
      color 0.14s ease;
  }

  .seg-btn:hover {
    color: var(--ink);
  }

  .seg-btn.active {
    background: var(--surface);
    color: var(--ink);
    box-shadow: 0 1px 2px rgba(15, 21, 36, 0.12);
  }
</style>
