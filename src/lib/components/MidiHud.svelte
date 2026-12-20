<script lang="ts">
  import { midi } from '../stores/midi.svelte';
  import { tr } from '../i18n';
</script>

<!-- Aviso sutil: qué control se está moviendo (muchos knobs/faders no caben a la vista). No roba el foco ni los clics. -->
<div class="hud" class:show={midi.hud !== null} role="status" aria-live="off" aria-label={tr('Control MIDI')}>
  {#if midi.hud}
    <span class="name">{midi.hud.label}</span>
    <span class="bar"><i style={`width:${Math.round(midi.hud.norm * 100)}%`}></i></span>
    <span class="val">{midi.hud.value}</span>
  {/if}
</div>

<style>
  .hud {
    position: fixed;
    left: 50%;
    bottom: 18px;
    z-index: 90;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 12px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface);
    color: var(--ink);
    font-size: 12px;
    box-shadow: 0 2px 10px rgba(15, 21, 36, 0.14);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.18s ease;
    max-width: calc(100vw - 24px);
  }

  .hud.show {
    opacity: 0.94;
  }

  .name {
    font-weight: 600;
    white-space: nowrap;
  }

  .bar {
    width: 90px;
    height: 4px;
    border-radius: 2px;
    background: var(--surface-2);
    overflow: hidden;
  }

  .bar i {
    display: block;
    height: 100%;
    background: var(--accent);
  }

  .val {
    min-width: 44px;
    text-align: right;
    font-variant-numeric: tabular-nums;
    color: var(--ink-2);
  }
</style>
