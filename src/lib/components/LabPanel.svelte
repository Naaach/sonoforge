<script lang="ts">
  import Volume2 from 'lucide-svelte/icons/volume-2';
  import { noteName } from '../audio/params';
  import { synth } from '../stores/synth.svelte';
  import { toasts } from '../stores/ui.svelte';
  import { midi } from '../stores/midi.svelte';
  import { tr } from '../i18n';
  import Oscilloscope from './Oscilloscope.svelte';
  import Spectrum from './Spectrum.svelte';
  import FilterCurve from './FilterCurve.svelte';
  import EnvelopeView from './EnvelopeView.svelte';
  import SynthTabs from './SynthTabs.svelte';
  import Piano from './Piano.svelte';

  let { suggestedGroup = 'osc', note = 57 }: { suggestedGroup?: string; note?: number } = $props();

  type VizTab = 'wave' | 'spectrum' | 'filter' | 'env';
  const vizTabs: { id: VizTab; label: string; caption: string }[] = [
    { id: 'wave', label: 'Onda', caption: 'La onda que generan los osciladores (antes del filtro).' },
    { id: 'spectrum', label: 'Espectro', caption: 'Energía por frecuencia: qué parciales suenan.' },
    { id: 'filter', label: 'Filtro', caption: 'Respuesta del filtro: qué frecuencias deja pasar.' },
    { id: 'env', label: 'Envolvente', caption: 'ADSR: cómo evoluciona la amplitud (y el filtro).' }
  ];

  let vizTab = $state<VizTab>('wave');
  let octaveBase = $state(Math.max(24, Math.min(84, Math.floor(note / 12) * 12)));

  let lastNote = note;
  $effect(() => {
    if (note !== lastNote) {
      lastNote = note;
      octaveBase = Math.max(24, Math.min(84, Math.floor(note / 12) * 12));
    }
  });

  const currentTab = $derived(vizTabs.find((t) => t.id === vizTab) ?? vizTabs[0]);

  async function activateAudio(): Promise<void> {
    await synth.ensureAudio();
    if (synth.audioReady) toasts.push(tr('Audio activado. Toca una tecla para oír tu sonido.'), 'ok');
    else if (synth.audioError) toasts.push(tr(synth.audioError), 'warn');
  }

  function shiftOctave(d: number): void {
    octaveBase = Math.max(24, Math.min(84, octaveBase + d));
  }
</script>

<aside class="lab-panel card" aria-label={tr('Laboratorio del sintetizador')}>
  <header class="lab-head">
    <div class="lab-title">
      <span class="lab-dot" class:on={synth.audioReady}></span>
      {tr('Tu laboratorio')}
      {#if midi.connected}<span class="chip chip-ok lab-midi">{tr('MPK conectado')}</span>{/if}
    </div>
    {#if !synth.audioReady}
      <button class="btn btn-secondary btn-sm" onclick={activateAudio}>
        <Volume2 size={14} /> {tr('Activar audio')}
      </button>
    {/if}
  </header>

  <div class="viz-tabs" role="tablist" aria-label={tr('Visualización')}>
    {#each vizTabs as t (t.id)}
      <button
        type="button"
        role="tab"
        aria-selected={vizTab === t.id}
        class="viz-tab"
        class:active={vizTab === t.id}
        onclick={() => (vizTab = t.id)}
      >
        {tr(t.label)}
      </button>
    {/each}
  </div>

  <div class="viz-box">
    {#if vizTab === 'wave'}
      <Oscilloscope height={104} />
    {:else if vizTab === 'spectrum'}
      <Spectrum height={104} />
    {:else if vizTab === 'filter'}
      <FilterCurve />
    {:else}
      <EnvelopeView />
    {/if}
  </div>
  <p class="viz-cap">{tr(currentTab.caption)}</p>

  <SynthTabs initialGroup={suggestedGroup} />

  <div class="piano-block">
    <div class="piano-row">
      <span class="piano-label">{tr('Teclado')} <span class="mono">{noteName(octaveBase)} – {noteName(octaveBase + 12)}</span></span>
      <div class="oct-btns">
        <button type="button" class="btn btn-ghost btn-sm" onclick={() => shiftOctave(-12)} aria-label={tr('Bajar una octava')}>{tr('− oct')}</button>
        <button type="button" class="btn btn-ghost btn-sm" onclick={() => shiftOctave(12)} aria-label={tr('Subir una octava')}>{tr('+ oct')}</button>
      </div>
    </div>
    <Piano start={octaveBase} count={13} height={78} />
  </div>
</aside>

<style>
  .lab-panel {
    padding: 16px 16px 18px;
    box-shadow: var(--shadow-1);
  }

  .lab-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    margin-bottom: 12px;
  }

  .lab-title {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-family: var(--font-display);
    font-size: 17px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }

  .lab-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--line-strong);
    flex: none;
  }

  .lab-dot.on {
    background: var(--ok);
  }

  .lab-midi {
    font-size: 10.5px;
    padding: 1px 7px;
  }

  .viz-tabs {
    display: flex;
    gap: 2px;
    padding: 3px;
    border-radius: 10px;
    background: var(--surface-2);
  }

  .viz-tab {
    flex: 1;
    padding: 5px 4px;
    border-radius: 7px;
    font-size: 12px;
    font-weight: 600;
    color: var(--ink-2);
    transition:
      background-color 0.14s ease,
      color 0.14s ease;
  }

  .viz-tab:hover {
    color: var(--ink);
  }

  .viz-tab.active {
    background: var(--surface);
    color: var(--ink);
    box-shadow: 0 1px 2px rgba(15, 21, 36, 0.12);
  }

  .viz-box {
    margin-top: 8px;
    padding: 8px 8px 4px;
    border-radius: 12px;
    background: var(--surface-2);
    overflow: hidden;
  }

  .viz-cap {
    margin-top: 5px;
    font-size: 11.5px;
    line-height: 1.4;
    color: var(--ink-3);
    min-height: 16px;
  }

  .piano-block {
    margin-top: 14px;
    padding-top: 14px;
    border-top: 1px solid var(--line);
  }

  .piano-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 8px;
  }

  .piano-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--ink-2);
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .piano-label .mono {
    font-weight: 500;
    color: var(--ink-3);
    font-size: 11px;
  }

  .oct-btns {
    display: flex;
    gap: 2px;
  }

  .oct-btns .btn {
    padding: 4px 8px;
    font-size: 12px;
  }

  @media (min-width: 1025px) {
    .lab-panel {
      max-height: calc(100vh - 92px);
      overflow-y: auto;
    }
  }
</style>
