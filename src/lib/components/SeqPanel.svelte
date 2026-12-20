<script lang="ts">
  import { onDestroy } from 'svelte';
  import Ico from './Ico.svelte';
  import Spectrum from './Spectrum.svelte';
  import { sequencer as seq } from '../stores/sequencer.svelte';
  import { synth } from '../stores/synth.svelte';
  import Piano from './Piano.svelte';
  import { presets } from '../stores/presets.svelte';
  import { PRESETS } from '../presets';
  import { noteName } from '../audio/params';
  import { ROOT_NAMES, SCALES, SCALE_LABELS, TEMPLATES, stepMidi, type ScaleId } from '../sequencer/model';
  import { toasts } from '../stores/ui.svelte';
  import type { SeqInit } from '../content/types';
  import { nav } from '../stores/nav.svelte';
  import { tr, trf } from '../i18n';

  $effect(() => {
    void seq.openSharedFrom(nav.query);
  });

  let { slot = 'lab', init }: { slot?: string; init?: SeqInit } = $props();
  seq.useSlot(slot, init);

  $effect(() => {
    synth.noteInterceptor = (n, v) => seq.onKeyboardNote(n, v);
    return () => (synth.noteInterceptor = null);
  });

  // RF-SEQ-5: el transporte se para al salir de la vista.
  onDestroy(() => seq.dispose());

  const p = $derived(seq.pattern);
  const sel = $derived(p.tracks[seq.selectedTrack]);
  const selStep = $derived(seq.selectedStep === null ? null : sel.steps[seq.selectedStep]);
  const STATE_LABEL = ['apagado', 'encendido', 'acento'];

  function label(t: number, s: number): string {
    const tk = p.tracks[t];
    const st = tk.steps[s];
    const note = st.state && tk.kind === 'melodic' ? `, ${noteName(stepMidi(tk, st, p.root, p.scale))}` : '';
    return `${tk.name}, ${tr('paso')} ${s + 1}, ${tr(STATE_LABEL[st.state])}${note}`;
  }

  function onKey(e: KeyboardEvent, t: number, s: number): void {
    const move = (nt: number, ns: number) => {
      e.preventDefault();
      document.getElementById(`seq-${Math.max(0, Math.min(3, nt))}-${(ns + 16) % 16}`)?.focus();
    };
    const tk = p.tracks[t];
    if (e.key === 'ArrowLeft') move(t, s - 1);
    else if (e.key === 'ArrowRight') move(t, s + 1);
    else if (e.key === 'ArrowUp' && tk.kind === 'melodic' && tk.steps[s].state) {
      e.preventDefault();
      seq.nudge(t, s, 1, e.shiftKey);
    } else if (e.key === 'ArrowDown' && tk.kind === 'melodic' && tk.steps[s].state) {
      e.preventDefault();
      seq.nudge(t, s, -1, e.shiftKey);
    } else if (e.key === 'ArrowUp') move(t - 1, s);
    else if (e.key === 'ArrowDown') move(t + 1, s);
  }

  function onWheel(e: WheelEvent, t: number, s: number): void {
    const tk = p.tracks[t];
    if (tk.kind !== 'melodic' || !tk.steps[s].state) return;
    e.preventDefault();
    seq.nudge(t, s, e.deltaY < 0 ? 1 : -1, e.shiftKey);
  }

  let saveOpen = $state(false);
  let saveName = $state('');
  function openSave(): void {
    saveName = `${tr('Mi sonido')} ${presets.userPresets.length + 1}`;
    saveOpen = true;
  }
  function doSave(e: Event): void {
    e.preventDefault();
    const name = seq.saveTrackAsPreset(saveName.trim() || `${tr('Mi sonido')} ${presets.userPresets.length + 1}`);
    saveOpen = false;
    toasts.push(trf('Preset «{name}» guardado.', { name }), 'ok');
  }

  function onSpace(e: KeyboardEvent): void {
    const el = e.target as HTMLElement;
    if (e.code === 'Space' && !el.closest('button, input, select, textarea')) {
      e.preventDefault();
      seq.toggle();
    }
  }
</script>

<svelte:window onkeydown={onSpace} />

<div class="seq">
  <div class="transport card">
    <button class="btn btn-primary play" onclick={() => seq.toggle()} aria-label={seq.playing ? tr('Parar') : tr('Reproducir')}>
      {#if seq.playing}<Ico n="stop" size={16} />{:else}<Ico n="play" size={16} />{/if}
      {seq.playing ? tr('Parar') : tr('Reproducir')}
    </button>

    <div class="field">
      <span class="lbl">BPM</span>
      <button class="btn btn-ghost btn-sm" onclick={() => seq.setBpm(p.bpm - 1)} aria-label={tr('Bajar tempo')}>−</button>
      <input class="input bpm" type="number" min="60" max="180" value={p.bpm} onchange={(e) => seq.setBpm(+e.currentTarget.value)} aria-label="BPM" />
      <button class="btn btn-ghost btn-sm" onclick={() => seq.setBpm(p.bpm + 1)} aria-label={tr('Subir tempo')}>+</button>
    </div>

    <label class="field">
      <span class="lbl">Swing {Math.round(p.swing * 100)} %</span>
      <input type="range" min="0" max="0.5" step="0.01" value={p.swing} oninput={(e) => seq.setSwing(+e.currentTarget.value)} />
    </label>

    <label class="field">
      <span class="lbl">{tr('Escala')}</span>
      <select class="select" value={p.root} onchange={(e) => seq.setRoot(+e.currentTarget.value)} aria-label={tr('Tónica')}>
        {#each ROOT_NAMES as n, i (n)}<option value={i}>{n}</option>{/each}
      </select>
      <select class="select" value={p.scale} onchange={(e) => seq.setScale(e.currentTarget.value as ScaleId)} aria-label={tr('Escala')}>
        {#each Object.keys(SCALES) as id (id)}<option value={id}>{tr(SCALE_LABELS[id as ScaleId])}</option>{/each}
      </select>
    </label>

    <label class="field">
      <span class="lbl">{tr('Plantilla')}</span>
      <select class="select" value="" onchange={(e) => { if (e.currentTarget.value) seq.loadTemplate(e.currentTarget.value); e.currentTarget.value = ''; }} aria-label={tr('Plantilla')}>
        <option value="">{tr('Cargar…')}</option>
        {#each TEMPLATES as t (t.id)}<option value={t.id}>{tr(t.name)}</option>{/each}
      </select>
    </label>
    <button class="btn btn-secondary" onclick={() => void seq.shareLink()}>{tr('Compartir')}</button>
  </div>

  {#if seq.incoming}
    <div class="editbar card" role="status">
      <p>{tr('Has abierto un patrón compartido. No pisa el tuyo hasta que lo guardes.')}</p>
      <button class="btn btn-primary btn-sm" onclick={() => seq.listenIncoming()}>{tr('Escuchar')}</button>
      <button class="btn btn-secondary btn-sm" onclick={() => seq.keepIncoming()}>{tr('Guardar copia')}</button>
      <button class="btn btn-ghost btn-sm" onclick={() => seq.discardIncoming()}>{tr('Descartar')}</button>
    </div>
  {/if}

  <p class="hint">{tr('Pulsa ▶ y escucha. Luego enciende pasos: cada fila es un sonido, cada casilla una semicorchea.')}</p>

  <div class="grid card" aria-label={tr('Rejilla de 4 pistas por 16 pasos')}>
    {#each p.tracks as tk, t (t)}
      <div class="row" class:sel={seq.selectedTrack === t} class:muted={tk.mute}>
        <div class="head">
          <button class="name" onclick={() => seq.selectTrack(t)} aria-pressed={seq.selectedTrack === t}>
            <b>{t + 1}</b> {tk.name}
          </button>
          <select
            class="select snd"
            value={tk.source}
            aria-label={`${tr('Sonido de la pista')} ${t + 1}`}
            onchange={(e) => seq.setTrackSound(t, e.currentTarget.value)}
          >
            {#if !PRESETS.some((x) => x.id === tk.source) && !presets.userPresets.some((x) => x.id === tk.source)}
              <option value={tk.source}>{tk.name}</option>
            {/if}
            <optgroup label={tr('De fábrica')}>
              {#each PRESETS as x (x.id)}<option value={x.id}>{tr(x.name)}</option>{/each}
            </optgroup>
            {#if presets.userPresets.length}
              <optgroup label={tr('Mis presets')}>
                {#each presets.userPresets as x (x.id)}<option value={x.id}>{x.name}</option>{/each}
              </optgroup>
            {/if}
          </select>
        </div>

        <div class="cells" role="group" aria-label={`${tr('Pista del secuenciador')} ${t + 1}`}>
          {#each tk.steps as st, s (s)}
            <button
              id={`seq-${t}-${s}`}
              class="cell"
              class:on={st.state === 1}
              class:acc={st.state === 2}
              class:now={seq.step === s}
              class:beat={s % 4 === 0}
              class:picked={seq.selectedTrack === t && seq.selectedStep === s}
              aria-pressed={st.state > 0}
              aria-label={label(t, s)}
              tabindex={(seq.selectedTrack === t && (seq.selectedStep ?? 0) === s) ? 0 : -1}
              onclick={() => seq.cycleStep(t, s)}
              onkeydown={(e) => onKey(e, t, s)}
              onwheel={(e) => onWheel(e, t, s)}
            >
              {#if st.state === 2}<span class="mark">▲</span>{:else if st.state === 1}<span class="mark">■</span>{:else}<span class="mark dim">·</span>{/if}
              {#if st.state && tk.kind === 'melodic'}<small>{noteName(stepMidi(tk, st, p.root, p.scale))}</small>{/if}
            </button>
          {/each}
        </div>

        <div class="mix">
          <button class="mini" class:active={tk.mute} aria-pressed={tk.mute} onclick={() => seq.setMix(t, { mute: !tk.mute })} aria-label={`${tr('Silenciar')} ${t + 1}`}>M</button>
          <button class="mini" class:active={tk.solo} aria-pressed={tk.solo} onclick={() => seq.setMix(t, { solo: !tk.solo })} aria-label={`Solo ${t + 1}`}>S</button>
          <input type="range" min="0" max="1" step="0.01" value={tk.volume} oninput={(e) => seq.setMix(t, { volume: +e.currentTarget.value })} aria-label={`${tr('Volumen')} ${t + 1}`} />
        </div>
      </div>
    {/each}
  </div>

  <div class="strip card">
    <span class="lbl">{tr('Pista del secuenciador')} {seq.selectedTrack + 1} · {sel.name}</span>
    <div class="seg" role="group" aria-label={tr('Tipo de pista')}>
      <button class="seg-btn" class:active={sel.kind === 'drum'} onclick={() => seq.setKind(seq.selectedTrack, 'drum')}>{tr('Percusión')}</button>
      <button class="seg-btn" class:active={sel.kind === 'melodic'} onclick={() => seq.setKind(seq.selectedTrack, 'melodic')}>{tr('Melódica')}</button>
    </div>
    {#if sel.kind === 'melodic'}
      <span class="lbl">{tr('Octava')} {sel.octave}</span>
      <button class="btn btn-ghost btn-sm" onclick={() => seq.setOctave(seq.selectedTrack, sel.octave - 1)}>−</button>
      <button class="btn btn-ghost btn-sm" onclick={() => seq.setOctave(seq.selectedTrack, sel.octave + 1)}>+</button>
      {#if seq.selectedStep !== null && selStep && selStep.state}
        <span class="lbl">{tr('Paso')} {seq.selectedStep + 1}</span>
        <button class="btn btn-secondary btn-sm" onclick={() => seq.nudge(seq.selectedTrack, seq.selectedStep!, -1)} aria-label={tr('Nota más grave')}>▼</button>
        <button class="btn btn-secondary btn-sm" onclick={() => seq.nudge(seq.selectedTrack, seq.selectedStep!, 1)} aria-label={tr('Nota más aguda')}>▲</button>
      {/if}
    {/if}
    <label class="field"><span class="lbl">Gate {Math.round(sel.gate * 100)} %</span>
      <input type="range" min="0.1" max="1" step="0.05" value={sel.gate} oninput={(e) => seq.setMix(seq.selectedTrack, { gate: +e.currentTarget.value })} />
    </label>
    <label class="field"><input type="checkbox" checked={sel.choke} onchange={(e) => seq.setMix(seq.selectedTrack, { choke: e.currentTarget.checked })} /> <span class="lbl">Choke</span></label>
    <button class="btn btn-ghost btn-sm" onclick={() => seq.clearTrack(seq.selectedTrack)}>{tr('Limpiar pista')}</button>
    {#if seq.editing === null}
      <button class="btn btn-primary btn-sm" onclick={() => seq.editTrack(seq.selectedTrack)}>{tr('Editar el sonido de la pista')}</button>
    {/if}
  </div>

  {#if seq.editing !== null}
    <div class="editbar card" role="status">
      <p>
        <b>{tr('Editando')}: {tr('Pista del secuenciador')} {seq.editing + 1} · {p.tracks[seq.editing].name}</b>
        {#if p.tracks[seq.editing].source === 'custom'}<span class="chip chip-warn">{tr('Modificado')}</span>{/if}
        <br />{tr('Lo que muevas en el rack (o en los knobs del MPK) se oye en el loop.')}
      </p>
      {#if saveOpen}
        <form class="save" onsubmit={doSave}>
          <input class="input" maxlength="40" bind:value={saveName} aria-label={tr('Nombre del preset')} />
          <button type="submit" class="btn btn-primary btn-sm">{tr('Guardar preset')}</button>
          <button type="button" class="btn btn-ghost btn-sm" onclick={() => (saveOpen = false)}>{tr('Cancelar')}</button>
        </form>
      {:else}
        <button class="btn btn-secondary btn-sm" onclick={openSave}>{tr('Guardar como preset')}</button>
        <button class="btn btn-ghost btn-sm" onclick={() => seq.stopEditing()}>{tr('Dejar de editar')}</button>
      {/if}
    </div>
  {/if}

  {#if seq.editing === null}
    <div class="side card">
      <header><h2>{tr('Teclado')}</h2><span class="dim">{tr('Con un paso seleccionado, la tecla escribe su nota.')}</span></header>
      <Piano start={48} count={25} height={110} />
    </div>
    <div class="side card">
      <header><h2>{tr('Espectro')}</h2><span class="dim">{tr('mezcla del loop')}</span></header>
      <Spectrum height={150} />
    </div>
  {/if}
  <p class="hint">{tr('En el secuenciador el delay va a tempo: aquí solo cuenta la mezcla del preset.')}</p>
</div>

<style>
  .seq { display: flex; flex-direction: column; gap: 14px; margin-top: 20px; min-width: 0; }
  .card { padding: 14px 16px; min-width: 0; }
  .hint { font-size: 13px; color: var(--ink-3); font-style: italic; }
  .transport { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 14px 22px; }
  .field { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--ink-2); }
  .lbl { font-size: 11.5px; color: var(--ink-2); }
  .bpm { width: 64px; text-align: center; }
  .grid { display: flex; flex-direction: column; gap: 10px; }
  .row { display: grid; grid-template-columns: 210px minmax(0, 1fr) 150px; gap: 12px; align-items: center; padding: 6px; border-radius: 10px; }
  .row.sel { background: var(--surface-2); }
  .row.muted { opacity: 0.55; }
  .head { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  .name { text-align: left; font-weight: 600; font-size: 13px; }
  .snd { font-size: 12px; }
  .cells { display: grid; grid-template-columns: repeat(16, minmax(0, 1fr)); gap: 3px; }
  .cell { position: relative; height: 40px; min-width: 0; border: 1px solid var(--line); border-radius: 6px; background: var(--surface); color: var(--ink-3); display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1; }
  .cell:nth-child(4n) { margin-right: 6px; }
  .cell.on { background: var(--accent-soft); color: var(--accent); border-color: var(--accent); }
  .cell.acc { background: var(--accent); color: var(--surface); border-color: var(--accent); }
  .cell.now { outline: 2px solid var(--ink); outline-offset: 1px; }
  .cell.picked { box-shadow: 0 0 0 2px var(--accent); }
  .cell small { font-size: 9.5px; margin-top: 2px; }
  .dim { opacity: 0.5; }
  .mix { display: flex; align-items: center; gap: 4px; }
  .mix input { width: 70px; }
  .mini { width: 26px; height: 26px; border: 1px solid var(--line); border-radius: 6px; font-size: 11px; font-weight: 700; }
  .mini.active { background: var(--ink); color: var(--surface); }
  .strip { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
  .seg { display: flex; gap: 2px; padding: 3px; background: var(--surface-2); border-radius: 10px; }
  .seg-btn { padding: 5px 10px; border-radius: 7px; font-size: 12px; font-weight: 600; color: var(--ink-2); }
  .seg-btn.active { background: var(--surface); color: var(--ink); }
  .editbar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; border: 1px solid var(--accent); }
  .editbar p { flex: 1 1 280px; font-size: 13px; line-height: 1.5; }
  .save { display: flex; gap: 8px; flex-wrap: wrap; }
  .side header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 2px 12px; margin-bottom: 8px; }
  .side h2 { font-family: var(--font-display); font-size: 18px; font-weight: 600; }

  /* Móvil: solo la pista elegida es editable (2 × 8); las demás quedan como resumen en puntos. */
  @media (max-width: 640px) {
    .row { grid-template-columns: 1fr; gap: 6px; }
    .row:not(.sel) .snd, .row:not(.sel) .mix { display: none; }
    .row:not(.sel) .cells { grid-template-columns: repeat(16, 1fr); pointer-events: none; }
    .row:not(.sel) .cell { height: 10px; border-radius: 3px; }
    .row:not(.sel) .cell > * { display: none; }
    .row.sel .cells { grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 4px; }
    .row.sel .cell { height: 44px; }
    .cell:nth-child(4n) { margin-right: 0; }
    .card { padding: 12px; }
  }
</style>
