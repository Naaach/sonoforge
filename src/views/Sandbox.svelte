<script lang="ts">
  import Ico from '../lib/components/Ico.svelte';
  import { PRESETS, PRESET_BY_ID, presetParams } from '../lib/presets';
  import { noteName } from '../lib/audio/params';
  import { synth } from '../lib/stores/synth.svelte';
  import { presets } from '../lib/stores/presets.svelte';
  import { toasts } from '../lib/stores/ui.svelte';
  import { evento } from '../lib/analytics';
  import { tr, trf } from '../lib/i18n';
  import SynthSections from '../lib/components/SynthSections.svelte';
  import Oscilloscope from '../lib/components/Oscilloscope.svelte';
  import Spectrum from '../lib/components/Spectrum.svelte';
  import FilterCurve from '../lib/components/FilterCurve.svelte';
  import EnvelopeView from '../lib/components/EnvelopeView.svelte';
  import Piano from '../lib/components/Piano.svelte';
  import SeqPanel from '../lib/components/SeqPanel.svelte';
  import { sequencer as seq } from '../lib/stores/sequencer.svelte';
  import { nav } from '../lib/stores/nav.svelte';

  let selected = $state('init');
  let saveOpen = $state(false);
  let saveName = $state('');
  let octaveBase = $state(48);

  const currentFactory = $derived(PRESET_BY_ID[selected]);
  const currentUser = $derived(presets.userPresets.find((p) => p.id === selected));
  const blurb = $derived(
    (currentFactory ? tr(currentFactory.blurb) : undefined) ?? (currentUser ? tr('Preset guardado por ti en este navegador.') : '')
  );

  const selectedPresetParams = $derived.by(() => {
    if (selected === 'init') return presetParams(PRESET_BY_ID['init']);
    if (selected.startsWith('u-')) return presets.userPresets.find((p) => p.id === selected)?.params ?? null;
    const f = PRESET_BY_ID[selected];
    return f ? presetParams(f) : null;
  });
  const dirty = $derived(
    selectedPresetParams !== null && JSON.stringify(synth.params) !== JSON.stringify(selectedPresetParams)
  );

  function loadSelected(): void {
    evento('preset-cargado', { preset: selected.startsWith('u-') ? 'propio' : selected });
    if (selected.startsWith('u-')) {
      const p = presets.userPresets.find((x) => x.id === selected);
      if (p) synth.setAll(p.params);
    } else if (selected === 'init') {
      synth.applyPatch(null);
    } else {
      const p = PRESET_BY_ID[selected];
      if (p) synth.setAll(presetParams(p));
    }
  }

  function openSave(): void {
    saveName = `${tr('Mi sonido')} ${presets.userPresets.length + 1}`;
    saveOpen = true;
  }

  function doSave(e?: Event): void {
    e?.preventDefault();
    const name = saveName.trim() || `${tr('Mi sonido')} ${presets.userPresets.length + 1}`;
    const p = presets.save(name, synth.params);
    selected = p.id;
    saveOpen = false;
    saveName = '';
    toasts.push(trf('Preset «{name}» guardado.', { name: p.name }), 'ok');
  }

  function removeSelected(): void {
    const p = presets.userPresets.find((x) => x.id === selected);
    if (!p) return;
    if (!confirm(trf('¿Eliminar el preset «{name}»?', { name: p.name }))) return;
    presets.remove(p.id);
    selected = 'init';
    synth.applyPatch(null);
    toasts.push(tr('Preset eliminado.'), 'info');
  }

  function loadInit(): void {
    selected = 'init';
    synth.applyPatch(null);
  }

  function shiftOctave(d: number): void {
    octaveBase = Math.max(24, Math.min(84, octaveBase + d));
  }

  async function activateAudio(): Promise<void> {
    await synth.ensureAudio();
    if (synth.audioError) toasts.push(tr(synth.audioError), 'warn');
  }
</script>

<div class="sandbox">
  <div class="sb-tabs" role="tablist" aria-label={tr('Laboratorio')}>
    <button role="tab" class="sb-tab" class:active={nav.sandboxTab === 'synth'} aria-selected={nav.sandboxTab === 'synth'} onclick={() => nav.goSandbox('synth')}>{tr('Sintetizador')}</button>
    <button role="tab" class="sb-tab" class:active={nav.sandboxTab === 'seq'} aria-selected={nav.sandboxTab === 'seq'} onclick={() => nav.goSandbox('seq')}>{tr('Secuenciador')}</button>
  </div>

  {#if nav.sandboxTab === 'seq'}
    <SeqPanel />
  {:else}
  <header class="sb-head">
    <div class="sb-title">
      <h1>{tr('Laboratorio')}</h1>
      <p>{tr('Tu sintetizador, etapa por etapa. Arrastra sobre las gráficas para esculpir el sonido.')}</p>
    </div>
    <div class="sb-actions">
      <select class="select sb-select" aria-label={tr('Elegir preset')} bind:value={selected} onchange={loadSelected}>
        <optgroup label={tr('De fábrica')}>
          {#each PRESETS as p (p.id)}
            <option value={p.id}>{tr(p.name)}</option>
          {/each}
        </optgroup>
        {#if presets.userPresets.length > 0}
          <optgroup label={tr('Mis presets')}>
            {#each presets.userPresets as p (p.id)}
              <option value={p.id}>{p.name}</option>
            {/each}
          </optgroup>
        {/if}
      </select>
      {#if dirty}
        <span class="chip chip-warn sb-dirty" title={tr('Los parámetros actuales no coinciden con el preset seleccionado')}>{tr('Modificado')}</span>
      {/if}
      <button class="btn btn-secondary" onclick={openSave}><Ico n="save" size={15} /> {tr('Guardar')}</button>
      <button class="btn btn-ghost" onclick={loadInit}><Ico n="reset" size={15} /> Init</button>
      {#if currentUser}
        <button class="btn-icon" onclick={removeSelected} aria-label={tr('Eliminar preset')} title={tr('Eliminar preset')}>
          <Ico n="trash" size={16} />
        </button>
      {/if}
    </div>
  </header>

  {#if blurb}
    <p class="sb-blurb">{blurb}</p>
  {/if}

  {#if saveOpen}
    <form class="sb-save" onsubmit={doSave}>
      <label class="sr-only" for="preset-name">{tr('Nombre del preset')}</label>
      <input id="preset-name" class="input" maxlength="40" bind:value={saveName} placeholder={tr('Nombre del preset')} />
      <button type="submit" class="btn btn-primary btn-sm">{tr('Guardar preset')}</button>
      <button type="button" class="btn btn-ghost btn-sm" onclick={() => (saveOpen = false)}>{tr('Cancelar')}</button>
    </form>
  {/if}

  {/if}

  {#if nav.sandboxTab === 'synth' || seq.editing !== null}
  <div class="workbench">
    <div class="wb-main">
      <section class="module-card card">
        <header class="module-head">
          <h2>{tr('Generador')}</h2>
          <p>{tr('La onda que producen los osciladores, antes del filtro.')}</p>
        </header>
        <div class="module-plot"><Oscilloscope height={132} /></div>
        <div class="module-controls">
          <SynthSections sectionIds={['osc1', 'osc2', 'extras']} showHint={false} />
        </div>
      </section>

      <section class="module-card card">
        <header class="module-head">
          <h2>{tr('Filtro')}</h2>
          <p>{tr('Arrastra sobre la curva: horizontal = cutoff, vertical = resonancia.')}</p>
        </header>
        <div class="module-plot"><FilterCurve /></div>
        <div class="module-controls">
          <SynthSections sectionIds={['filter']} showHint={false} />
        </div>
      </section>

      <section class="module-card card">
        <header class="module-head">
          <h2>{tr('Envolvente')}</h2>
          <p>{tr('Arrastra los puntos A · S · R para modelar la amplitud en el tiempo.')}</p>
        </header>
        <div class="module-plot"><EnvelopeView /></div>
        <div class="module-controls">
          <SynthSections sectionIds={['ampEnv', 'filterEnv']} showHint={false} />
        </div>
      </section>

      <section class="module-card card">
        <header class="module-head">
          <h2>{tr('Modulación, efectos y voz')}</h2>
          <p>{tr('LFO, delay, reverb, drive, glide y sensibilidad a la velocidad.')}</p>
        </header>
        <div class="module-controls">
          <SynthSections sectionIds={['lfo', 'fx', 'voice']} showHint={false} />
        </div>
      </section>
    </div>

    <aside class="wb-side">
      <div class="side-card card">
        <header class="side-head">
          <h2>{tr('Espectro')}</h2>
          <span class="dim">{tr('salida · frecuencia')}</span>
        </header>
        <div class="side-plot">
          <Spectrum height={190} />
        </div>
      </div>

      <div class="side-card card">
        <header class="side-head">
          <h2>{tr('Teclado')}</h2>
          <span class="dim mono">{noteName(octaveBase)} – {noteName(octaveBase + 24)}</span>
        </header>
        <div class="side-keys">
          <Piano start={octaveBase} count={25} height={128} />
          <div class="oct-row">
            <button class="btn btn-ghost btn-sm" onclick={() => shiftOctave(-12)}>{tr('− octava')}</button>
            <button class="btn btn-ghost btn-sm" onclick={() => shiftOctave(12)}>{tr('+ octava')}</button>
            {#if !synth.audioReady}
              <button class="btn btn-secondary btn-sm" onclick={activateAudio}><Ico n="volume" size={14} /> {tr('Activar audio')}</button>
            {/if}
          </div>
        </div>
      </div>
    </aside>
  </div>
  {/if}
</div>

<style>
  .sandbox {
    max-width: var(--content-max);
    margin: 0 auto;
    padding: 28px 28px 88px;
  }

  .sb-tabs {
    display: flex;
    gap: 4px;
    margin-bottom: 18px;
  }

  .sb-tab {
    padding: 7px 14px;
    border-radius: 9px;
    font-size: 13px;
    font-weight: 600;
    color: var(--ink-2);
    border: 1px solid var(--line);
  }

  .sb-tab.active {
    background: var(--ink);
    color: var(--surface);
    border-color: var(--ink);
  }

  .sb-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-end;
    gap: 18px 30px;
  }

  .sb-title h1 {
    font-size: clamp(34px, 4vw, 50px);
    letter-spacing: -0.035em;
  }

  .sb-title p {
    margin-top: 8px;
    font-size: 15px;
    color: var(--ink-2);
    max-width: 54ch;
    line-height: 1.5;
  }

  .sb-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .sb-select {
    max-width: 240px;
  }

  .sb-dirty {
    font-size: 11px;
  }

  .sb-blurb {
    margin-top: 12px;
    font-size: 13.5px;
    color: var(--ink-3);
    font-style: italic;
  }

  .sb-save {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 12px;
    padding: 12px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--surface);
  }

  .sb-save .input {
    max-width: 280px;
  }

  /* Banco de trabajo ------------------------------------------------------ */

  .workbench {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 380px;
    gap: 16px;
    align-items: start;
    margin-top: 20px;
  }

  .wb-main {
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-width: 0;
  }

  .wb-side {
    position: sticky;
    top: 74px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .module-card {
    padding: 14px 16px 14px;
    min-width: 0;
  }

  .module-head {
    margin-bottom: 10px;
  }

  .module-head h2 {
    font-family: var(--font-display);
    font-size: 21px;
    font-weight: 600;
    letter-spacing: -0.015em;
  }

  .module-head p {
    margin-top: 2px;
    font-size: 12.5px;
    color: var(--ink-3);
    line-height: 1.45;
  }

  .module-plot {
    background: var(--surface-2);
    border-radius: 12px;
    padding: 8px 8px 4px;
    margin-bottom: 8px;
    overflow: hidden;
  }

  .side-card {
    padding: 14px 16px;
    min-width: 0;
  }

  .side-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 8px;
  }

  .side-head h2 {
    font-family: var(--font-display);
    font-size: 18px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }

  .side-head .dim {
    font-size: 11px;
  }

  .side-plot {
    background: var(--surface-2);
    border-radius: 12px;
    padding: 8px 8px 4px;
    overflow: hidden;
  }

  .side-keys {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .oct-row {
    display: flex;
    gap: 4px;
    justify-content: flex-end;
    flex-wrap: wrap;
  }

  @media (max-width: 1080px) {
    .workbench {
      grid-template-columns: 1fr;
    }

    .wb-side {
      position: static;
      order: -1;
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: 16px;
    }
  }

  @media (max-width: 640px) {
    .sandbox {
      padding: 22px 14px 64px;
    }

    .wb-side {
      grid-template-columns: 1fr;
    }

    .module-card {
      padding: 12px 12px 12px;
    }
  }
</style>
