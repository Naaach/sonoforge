<script lang="ts">
  import Ico from '../lib/components/Ico.svelte';
  import { SECTIONS } from '../lib/synth-config';
  import { midi, PROFILES } from '../lib/stores/midi.svelte';
  import { synth } from '../lib/stores/synth.svelte';
  import { settings } from '../lib/stores/settings.svelte';
  import { progress } from '../lib/stores/progress.svelte';
  import { presets } from '../lib/stores/presets.svelte';
  import { toasts } from '../lib/stores/ui.svelte';
  import { evento } from '../lib/analytics';
  import { locale } from '../lib/stores/locale.svelte';
  import { tr, trf } from '../lib/i18n';

  const knobOptions = $derived(
    SECTIONS.flatMap((s) =>
      s.controls
        .filter((c) => c.type === 'knob')
        .map((c) => ({ path: c.path, label: `${tr(s.label)} · ${tr(c.label)}` }))
    )
  );

  let chosenPath = $state('filter.cutoff');

  const bindingRows = $derived(
    Object.entries(midi.bindings)
      .map(([key, path]) => {
        const cc = Number(key.split(':')[1]);
        const opt = knobOptions.find((o) => o.path === path);
        const kn = midi.labelForKey(key);
        return { key, cc, kn, target: opt?.label ?? path, path };
      })
      .sort((a, b) => a.cc - b.cc)
  );

  const midiStatusLabel = $derived.by(() => {
    switch (midi.status) {
      case 'unsupported':
        return tr('Tu navegador no soporta Web MIDI. Usa Chrome o Edge; el teclado virtual sigue disponible.');
      case 'requesting':
        return tr('Esperando tu permiso para usar MIDI…');
      case 'denied':
        return tr('Permiso MIDI denegado. Vuelve a intentarlo.');
      case 'granted':
        return midi.inputs.some((i) => i.connected)
          ? tr('Conectado y escuchando.')
          : tr('Permiso concedido, pero no hay dispositivos conectados.');
      default:
        return tr('Aún no has conectado el teclado.');
    }
  });

  function labelFor(path: string): string {
    return knobOptions.find((o) => o.path === path)?.label ?? path;
  }

  async function connect(): Promise<void> {
    await midi.enable();
  }

  function refresh(): void {
    midi.refresh();
    toasts.push(tr('Dispositivos actualizados.'), 'info');
  }

  async function activateAudio(): Promise<void> {
    await synth.ensureAudio();
    if (synth.audioReady) toasts.push(tr('Audio activado.'), 'ok');
    else if (synth.audioError) toasts.push(tr(synth.audioError), 'warn');
  }

  function testSound(): void {
    void synth.playNote(60, 0.8, 500);
  }

  function exportProgress(): void {
    const blob = new Blob([progress.exportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sonoforge-progreso-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    evento('progreso-exportado');
    toasts.push(tr('Progreso exportado.'), 'ok');
  }

  async function importProgress(e: Event): Promise<void> {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = progress.importJson(text);
      if (res.ok) toasts.push(tr('Progreso importado.'), 'ok');
      else toasts.push(trf('No se pudo importar: {error}', { error: tr(res.error ?? 'formato no reconocido') }), 'warn');
    } catch {
      toasts.push(tr('No se pudo leer el archivo.'), 'warn');
    }
    input.value = '';
  }

  function resetProgress(): void {
    if (!confirm(tr('¿Seguro que quieres borrar todo tu progreso? Esta acción no se puede deshacer.'))) return;
    evento('progreso-reiniciado');
    progress.reset();
    toasts.push(tr('Progreso reiniciado.'), 'info');
  }

  function resetPresets(): void {
    if (!confirm(tr('¿Eliminar todos tus presets guardados?'))) return;
    for (const p of [...presets.userPresets]) presets.remove(p.id);
    toasts.push(tr('Presets eliminados.'), 'info');
  }

  function resetBindings(): void {
    midi.resetBindings();
    toasts.push(tr('Mapeo MIDI restablecido al de fábrica.'), 'info');
  }
</script>

<div class="settings">
  <header class="st-head">
    <h1>{tr('Ajustes')}</h1>
    <p>{tr('Audio, teclado MIDI, apariencia y tus datos.')}</p>
  </header>

  <div class="st-grid">
    <section class="panel card">
      <h2>{tr('Apariencia')}</h2>
      <p class="pd">{tr('Tema de la interfaz. Se guarda en este dispositivo.')}</p>
      <div class="theme-switch" role="group" aria-label={tr('Tema')}>
        <button
          type="button"
          class="theme-btn"
          class:active={settings.theme === 'light'}
          aria-pressed={settings.theme === 'light'}
          onclick={() => settings.setTheme('light')}
        >
          {tr('Claro')}
        </button>
        <button
          type="button"
          class="theme-btn"
          class:active={settings.theme === 'dark'}
          aria-pressed={settings.theme === 'dark'}
          onclick={() => settings.setTheme('dark')}
        >
          {tr('Oscuro')}
        </button>
      </div>
      <div class="theme-switch" role="group" aria-label={tr('Idioma')}>
        <button
          type="button"
          class="theme-btn"
          class:active={locale.locale === 'es'}
          aria-pressed={locale.locale === 'es'}
          lang="es"
          onclick={() => locale.set('es')}
        >
          Español
        </button>
        <button
          type="button"
          class="theme-btn"
          class:active={locale.locale === 'en'}
          aria-pressed={locale.locale === 'en'}
          lang="en"
          onclick={() => locale.set('en')}
        >
          English
        </button>
      </div>
    </section>

    <section class="panel card">
      <h2>{tr('Audio')}</h2>
      <p class="pd">
        {tr('El sintetizador corre en tu navegador con Web Audio API. El audio se activa con tu primer gesto (tocar una tecla o este botón).')}
      </p>
      <div class="row">
        {#if synth.audioReady}
          <span class="chip chip-ok"><Ico n="check" size={13} /> {tr('Audio activo')}</span>
          <button class="btn btn-secondary btn-sm" onclick={testSound}><Ico n="volume" size={14} /> {tr('Probar sonido')}</button>
        {:else}
          <button class="btn btn-primary btn-sm" onclick={activateAudio}>{tr('Activar audio')}</button>
        {/if}
      </div>
      {#if synth.audioReady && synth.engine.ctx}
        <dl class="facts">
          <div><dt>{tr('Frecuencia de muestreo')}</dt><dd class="mono">{Math.round(synth.engine.ctx.sampleRate)} Hz</dd></div>
          <div><dt>{tr('Voces máximas')}</dt><dd class="mono">10</dd></div>
          <div><dt>{tr('Estado del contexto')}</dt><dd class="mono">{synth.engine.ctx.state}</dd></div>
        </dl>
      {/if}
      {#if synth.audioError}
        <p class="err">{tr(synth.audioError)}</p>
      {/if}
    </section>
  </div>

  <section class="panel card">
    <h2>{tr('Teclado MIDI')}</h2>
    <p class="pd">
      {tr('Conecta tu teclado MIDI por USB. Sonoforge lee notas, velocidad, pitch bend, mod wheel (CC 1), sustain (CC 64) y los knobs (CC) que asignes.')}
    </p>

    <p class="status-line">
      <span class="status-dot" class:on={midi.connected}></span>
      {midiStatusLabel}
    </p>

    <div class="row">
      {#if midi.status === 'granted'}
        <button class="btn btn-secondary btn-sm" onclick={refresh}>{tr('Actualizar dispositivos')}</button>
      {:else}
        <button
          class="btn btn-primary btn-sm"
          onclick={connect}
          disabled={midi.status === 'requesting' || midi.status === 'unsupported'}
        >
          <Ico n="usb" size={14} />
          {midi.status === 'denied' ? tr('Reintentar') : tr('Conectar teclado MIDI')}
        </button>
      {/if}
      {#if midi.inputs.length > 0}
        <span class="dim small">{tr('Detectados')}: {midi.inputs.map((i) => i.name).join(', ')}</span>
      {/if}
    </div>

    <div class="midi-monitor">
      <span class="mono">{midi.lastMessage || tr('Sin mensajes todavía')}</span>
      {#if midi.lastAt}
        <span class="dim mono">{new Date(midi.lastAt).toLocaleTimeString()}</span>
      {/if}
    </div>

    <h3 class="sub">{tr('Mapeo de controles')}</h3>

    {#if midi.learnTarget}
      <div class="learn-banner">
        <span>{@html trf('Esperando un CC de tu teclado… mueve el knob que quieras asignar a {target}.', { target: `<strong>${labelFor(midi.learnTarget).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</strong>` })}</span>
        <button class="btn btn-secondary btn-sm" onclick={() => midi.cancelLearn()}>{tr('Cancelar')}</button>
      </div>
    {/if}

    <div class="profile-row">
      <label for="midi-profile">{tr('Perfil del teclado')}</label>
      <select
        id="midi-profile"
        class="select"
        value={midi.profile}
        onchange={(e) => midi.setProfile(e.currentTarget.value)}
      >
        {#each PROFILES as p (p.id)}
          <option value={p.id}>{tr(p.name)}</option>
        {/each}
      </select>
    </div>
    <p class="hintline">{tr('Elige tu teclado para cargar su mapeo de fábrica. Si no está en la lista, usa «Genérico» y asigna cada control con MIDI Learn.')}</p>

    {#if bindingRows.length === 0}
      <p class="hintline">{tr('Sin controles asignados todavía.')}</p>
    {/if}

    <ul class="bindings">
      {#each bindingRows as row (row.key)}
        <li class="binding">
          <span class="binding-key mono">{row.kn}</span>
          <span class="binding-arrow">→</span>
          <span class="binding-target">{row.target}</span>
          <button class="binding-forget" onclick={() => midi.forget(row.path)}>{tr('Olvidar')}</button>
        </li>
      {/each}
    </ul>

    <div class="learn-row">
      <label class="sr-only" for="learn-knob">{tr('Parámetro a asignar')}</label>
      <select id="learn-knob" class="select" bind:value={chosenPath}>
        {#each knobOptions as opt (opt.path)}
          <option value={opt.path}>{opt.label}</option>
        {/each}
      </select>
      <button class="btn btn-primary btn-sm" onclick={() => midi.startLearn(chosenPath)} disabled={midi.status !== 'granted'}>
        {tr('Asignar con MIDI Learn')}
      </button>
      <button class="btn btn-ghost btn-sm" onclick={resetBindings}>{tr('Restablecer mapeo')}</button>
    </div>
    {#if midi.status !== 'granted'}
      <p class="hintline">{tr('Conecta el teclado para poder usar MIDI Learn.')}</p>
    {/if}
  </section>

  <section class="panel card">
    <h2>{tr('Tus datos')}</h2>
    <p class="pd">
      {tr('El progreso, los presets y el mapeo MIDI viven en tu navegador (almacenamiento local). Exporta una copia si quieres llevarla a otro equipo.')}
    </p>
    <div class="row">
      <button class="btn btn-secondary btn-sm" onclick={exportProgress}><Ico n="download" size={14} /> {tr('Exportar progreso')}</button>
      <label class="btn btn-secondary btn-sm file-btn">
        <Ico n="upload" size={14} /> {tr('Importar progreso')}
        <input type="file" accept="application/json,.json" onchange={importProgress} class="sr-only" />
      </label>
      <button class="btn btn-ghost btn-sm" onclick={resetProgress}><Ico n="reset" size={14} /> {tr('Reiniciar progreso')}</button>
      {#if presets.userPresets.length > 0}
        <button class="btn btn-ghost btn-sm" onclick={resetPresets}>{tr('Borrar mis presets')} ({presets.userPresets.length})</button>
      {/if}
    </div>
    <p class="hintline">
      {progress.completed.length} {tr('lecciones completadas')} · {presets.userPresets.length} {tr('presets propios')} ·
      {Object.keys(midi.bindings).length} {tr('controles MIDI asignados')}
    </p>
  </section>

  <section class="panel card about">
    <h2>{tr('Acerca de Sonoforge')}</h2>
    <p class="pd">
      {tr('Un laboratorio de síntesis para aprender de 0 a héroe. Cada lección cita sus fuentes y todo se calcula en tu navegador: no se envía nada a ningún servidor.')}
    </p>
    <p class="pd dim">
      {tr('Especificación completa del producto en la carpeta docs/ del repositorio.')}
    </p>
  </section>
</div>

<style>
  .settings {
    max-width: 980px;
    margin: 0 auto;
    padding: 32px 32px 80px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .st-head h1 {
    font-size: clamp(36px, 4.2vw, 54px);
    letter-spacing: -0.035em;
  }

  .st-head p {
    margin-top: 10px;
    font-size: 15.5px;
    color: var(--ink-2);
  }

  .st-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
  }

  .panel {
    padding: 18px 20px 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 0;
  }

  .panel h2 {
    font-size: 24px;
    letter-spacing: -0.02em;
  }

  .panel h3.sub {
    font-family: var(--font-ui);
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.01em;
    margin-top: 8px;
    color: var(--ink);
  }

  .pd {
    font-size: 13.5px;
    line-height: 1.55;
    color: var(--ink-2);
    max-width: 64ch;
  }

  .pd.dim {
    color: var(--ink-3);
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .small {
    font-size: 12px;
  }

  .theme-switch {
    display: inline-flex;
    padding: 3px;
    gap: 2px;
    border-radius: 12px;
    background: var(--surface-2);
    align-self: flex-start;
  }

  .theme-btn {
    padding: 7px 18px;
    border-radius: 9px;
    font-size: 13px;
    font-weight: 600;
    color: var(--ink-2);
  }

  .theme-btn.active {
    background: var(--surface);
    color: var(--ink);
    box-shadow: 0 1px 2px rgba(15, 21, 36, 0.12);
  }

  .facts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 22px;
    margin: 4px 0 0;
  }

  .facts div {
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .facts dt {
    font-size: 11px;
    color: var(--ink-3);
  }

  .facts dd {
    margin: 0;
    font-size: 12px;
    color: var(--ink-2);
  }

  .status-line {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    font-size: 13px;
    color: var(--ink-2);
  }

  .status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--line-strong);
    flex: none;
    margin-top: 5px;
  }

  .status-dot.on {
    background: var(--ok);
  }

  .midi-monitor {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 11px;
    border-radius: 9px;
    background: var(--surface-2);
    font-size: 12px;
    color: var(--ink-2);
    min-height: 34px;
    align-items: center;
  }

  .learn-banner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--accent-soft);
    color: var(--ink);
    font-size: 13px;
    line-height: 1.45;
  }

  .bindings {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4px 18px;
  }

  .binding {
    display: grid;
    grid-template-columns: 62px 14px minmax(0, 1fr) auto;
    gap: 8px;
    align-items: center;
    padding: 6px 0;
    border-bottom: 1px solid var(--line);
    font-size: 12.5px;
  }

  .binding-key {
    font-size: 11.5px;
    color: var(--ink);
  }

  .binding-arrow {
    color: var(--ink-3);
  }

  .binding-target {
    color: var(--ink-2);
    line-height: 1.3;
  }

  .binding-forget {
    font-size: 11px;
    color: var(--ink-3);
    text-decoration: underline;
    text-underline-offset: 2px;
    white-space: nowrap;
  }

  .binding-forget:hover {
    color: var(--ink);
  }

  .profile-row {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    margin: 4px 0 6px;
    font-size: 13px;
    font-weight: 600;
  }

  .learn-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    margin-top: 4px;
  }

  .learn-row .select {
    max-width: 280px;
  }

  .hintline {
    font-size: 12px;
    color: var(--ink-3);
  }

  .err {
    font-size: 12.5px;
    color: var(--danger);
  }

  .file-btn {
    cursor: pointer;
  }

  @media (max-width: 760px) {
    .settings {
      padding: 22px 16px 60px;
    }

    .st-grid {
      grid-template-columns: 1fr;
    }

    .bindings {
      grid-template-columns: 1fr;
    }
  }
</style>
