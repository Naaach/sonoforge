<script lang="ts">
  import Ico from './lib/components/Ico.svelte';
  import { onMount } from 'svelte';
  import { nav, type ViewName } from './lib/stores/nav.svelte';
  import { settings } from './lib/stores/settings.svelte';
  import { midi } from './lib/stores/midi.svelte';
  import { synth } from './lib/stores/synth.svelte';
  import { progress } from './lib/stores/progress.svelte';
  import { toasts } from './lib/stores/ui.svelte';
  import { findLessonIn, TOTAL_LESSONS } from './lib/content/course';
  import { locale } from './lib/stores/locale.svelte';
  import { tr, trf } from './lib/i18n';
  import Home from './views/Home.svelte';
  import Learn from './views/Learn.svelte';
  import Sandbox from './views/Sandbox.svelte';
  import ProgressView from './views/ProgressView.svelte';
  import GlossaryView from './views/GlossaryView.svelte';
  import GlossaryTip from './lib/components/GlossaryTip.svelte';
  import SettingsView from './views/SettingsView.svelte';
  import Toasts from './lib/components/Toasts.svelte';
  import MidiHud from './lib/components/MidiHud.svelte';
  import Boot from './lib/components/Boot.svelte';

  const items: { view: ViewName; label: string }[] = [
    { view: 'home', label: 'Inicio' },
    { view: 'learn', label: 'Curso' },
    { view: 'sandbox', label: 'Laboratorio' },
    { view: 'progress', label: 'Progreso' },
    { view: 'glossary', label: 'Glosario' },
    { view: 'settings', label: 'Ajustes' }
  ];

  function hrefFor(view: ViewName): string {
    switch (view) {
      case 'home':
        return '#/';
      case 'learn':
        return '#/curso';
      case 'sandbox':
        return '#/laboratorio';
      case 'progress':
        return '#/progreso';
      case 'glossary':
        return '#/glosario';
      case 'settings':
        return '#/ajustes';
    }
  }

  const pageTitles: Record<ViewName, string> = {
    home: 'Inicio',
    learn: 'El curso',
    sandbox: 'Laboratorio',
    progress: 'Progreso',
    glossary: 'Glosario',
    settings: 'Ajustes'
  };

  const pageTitle = $derived.by(() => {
    if (nav.view === 'learn' && nav.lessonId) {
      const r = findLessonIn(locale.locale, nav.lessonId);
      if (r) return r.lesson.title;
    }
    return tr(pageTitles[nav.view]);
  });

  const midiStatusText = $derived.by(() => {
    if (midi.status === 'unsupported') return tr('Web MIDI no disponible en este navegador.');
    if (midi.status === 'requesting') return tr('Esperando permiso…');
    if (midi.status === 'denied') return tr('Permiso denegado. Reintenta en Ajustes.');
    if (midi.status === 'granted') {
      return midi.inputs.some((i) => i.connected)
        ? tr('Conectado · listo para tocar')
        : tr('Conecta el teclado por USB y actualiza.');
    }
    return tr('Conecta tu teclado MIDI.');
  });

  onMount(() => {
    settings.apply();
    locale.apply();
    midi.init();
    nav.init();
  });

  $effect(() => {
    if (typeof document !== 'undefined') {
      document.title = `${pageTitle} · Sonoforge`;
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  });

  async function activateAudio(): Promise<void> {
    await synth.ensureAudio();
    if (synth.audioReady) toasts.push(tr('Audio activado.'), 'ok');
    else if (synth.audioError) toasts.push(tr(synth.audioError), 'warn');
  }
</script>

<a
  class="skip-link"
  href="#main"
  onclick={(e) => {
    e.preventDefault();
    document.getElementById('main')?.focus();
  }}
>
  {tr('Saltar al contenido')}
</a>

<div class="app-shell">
  <aside class="rail">
    <a class="brand" href="#/" aria-label={tr('Sonoforge, ir al inicio')}>
      <span class="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 34 34">
          <rect width="34" height="34" rx="10" fill="var(--accent)" />
          <path
            d="M5 18.5c2 0 2.5-7 4.5-7s2.6 11 4.6 11 2.5-15 4.6-15 2.6 18 4.6 18 2.4-11 4.3-11 2.2 4.5 4.2 4.5"
            fill="none"
            stroke="var(--accent-ink)"
            stroke-width="1.9"
            stroke-linecap="round"
          />
        </svg>
      </span>
      <span class="brand-text">
        <span class="brand-name">Sonoforge</span>
        <span class="brand-sub">{tr('laboratorio de sonido')}</span>
      </span>
    </a>

    <nav class="nav" aria-label={tr('Principal')}>
      {#each items as item (item.view)}
        <a
          class="nav-item"
          class:active={nav.view === item.view}
          href={hrefFor(item.view)}
          aria-label={tr(item.label)}
          aria-current={nav.view === item.view ? 'page' : undefined}
        >
          <span>{tr(item.label)}</span>
        </a>
      {/each}
    </nav>

    <div class="rail-bottom">
      <div class="midi-mini">
        <div class="midi-mini-top">
          <span class="midi-dot" class:on={midi.connected}></span>
          <span class="midi-mini-name">
            {midi.connected ? midi.inputs.find((i) => i.connected)?.name ?? tr('Teclado MIDI') : tr('Tu teclado MIDI')}
          </span>
        </div>
        <p class="midi-mini-state">{midiStatusText}</p>
        {#if midi.status !== 'granted'}
          <button
            class="btn btn-secondary btn-sm midi-mini-btn"
            onclick={() => midi.enable()}
            disabled={midi.status === 'requesting' || midi.status === 'unsupported'}
          >
            {midi.status === 'requesting' ? tr('Pidiendo permiso…') : midi.status === 'unsupported' ? tr('Web MIDI no disponible') : tr('Conectar')}
          </button>
        {:else}
          <a class="midi-mini-link" href="#/ajustes">{tr('Configurar MIDI')}</a>
        {/if}
      </div>
      <p class="rail-foot">{tr('Aprende haciendo.')}</p>
    </div>
  </aside>

  <div class="app-main">
    <header class="topbar">
      <span class="crumb">{pageTitle}</span>
      <div class="topbar-right">
        {#if synth.audioReady}
          <span class="chip chip-ok audio-chip"><span class="audio-dot"></span> {tr('Audio activo')}</span>
        {:else}
          <button class="btn btn-secondary btn-sm" onclick={activateAudio}>
            <Ico n="volume" size={14} /> {tr('Activar audio')}
          </button>
        {/if}
        <div class="lang-switch" role="group" aria-label={tr('Idioma')}>
          {#each ['es', 'en'] as l (l)}
            <button
              type="button"
              class="lang-btn"
              class:active={locale.locale === l}
              aria-pressed={locale.locale === l}
              lang={l}
              onclick={() => locale.set(l as 'es' | 'en')}
            >
              {l.toUpperCase()}
            </button>
          {/each}
        </div>
        <button
          class="btn-icon"
          aria-label={settings.theme === 'light' ? tr('Cambiar a tema oscuro') : tr('Cambiar a tema claro')}
          title={settings.theme === 'light' ? tr('Tema oscuro') : tr('Tema claro')}
          onclick={() => settings.toggle()}
        >
          {#if settings.theme === 'light'}
            <Ico n="moon" size={17} />
          {:else}
            <Ico n="sun" size={17} />
          {/if}
        </button>
      </div>
    </header>

    <main class="view" id="main" tabindex="-1">
      {#if nav.view === 'home'}
        <Home />
      {:else if nav.view === 'learn'}
        <Learn />
      {:else if nav.view === 'sandbox'}
        <Sandbox />
      {:else if nav.view === 'progress'}
        <ProgressView />
      {:else if nav.view === 'glossary'}
        <GlossaryView />
      {:else}
        <SettingsView />
      {/if}
    </main>

    <footer class="app-footer" aria-label={tr('Estado')}>
      <span class="sb-seg sb-brand">sonoforge v{__APP_VERSION__}</span>
      <span class="sb-seg">audio <b class:on={synth.audioReady}>{synth.audioReady ? 'on' : 'off'}</b></span>
      <span class="sb-seg">midi <b class:on={midi.connected}>{midi.connected ? 'on' : 'off'}</b></span>
      <span class="sb-seg">{locale.locale}</span>
      <span class="sb-seg sb-grow">{trf('{done} de {total} lecciones completadas', { done: progress.completed.length, total: TOTAL_LESSONS })}</span>
      <a class="sb-seg sb-credit" href="https://nachodiaz.es/?utm_source=sonoforge&utm_medium=referral"
        target="_blank"
        rel="noopener noreferrer"
        data-ev="enlace-externo"
        data-ev-destino="nachodiaz"
      >{tr('creada por')} nachodiaz.es</a>
    </footer>
  </div>
</div>

<Boot />
<Toasts />
<GlossaryTip />
<MidiHud />

<style>
  .skip-link {
    position: absolute;
    left: -9999px;
    top: 8px;
    z-index: 200;
    background: var(--accent);
    color: var(--accent-ink);
    padding: 8px 14px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    text-decoration: none;
  }

  .skip-link:focus {
    left: 12px;
  }

  .app-shell {
    display: flex;
    min-height: 100vh;
  }

  /* Rail ------------------------------------------------------------------ */

  .rail {
    width: var(--rail-w);
    flex: none;
    position: sticky;
    top: 0;
    height: 100vh;
    display: flex;
    flex-direction: column;
    padding: 20px 14px 16px;
    background: var(--surface);
    border-right: 1px solid var(--line);
    overflow-y: auto;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 4px 8px;
    border-radius: 12px;
    text-decoration: none;
    color: inherit;
  }

  .brand-mark {
    width: 34px;
    height: 34px;
    flex: none;
  }

  .brand-text {
    display: flex;
    flex-direction: column;
    line-height: 1.1;
    gap: 2px;
  }

  .brand-name {
    font-family: var(--font-display);
    font-size: 23px;
    font-weight: 600;
    letter-spacing: -0.03em;
  }

  .brand-sub {
    font-size: 10.5px;
    color: var(--ink-3);
    letter-spacing: 0.01em;
  }

  .nav {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin-top: 26px;
  }

  .nav-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 10px;
    border-radius: 10px;
    text-decoration: none;
    color: var(--ink-2);
    font-size: 14px;
    font-weight: 550;
    transition:
      background-color 0.14s ease,
      color 0.14s ease;
  }

  .nav-item:hover {
    background: var(--surface-2);
    color: var(--ink);
  }

  .nav-item.active {
    background: var(--ink);
    color: var(--bg);
  }

  .rail-bottom {
    margin-top: auto;
    padding-top: 18px;
  }

  .midi-mini {
    border: 1px solid var(--line);
    border-radius: 14px;
    padding: 11px 12px 12px;
    background: var(--bg);
  }

  .midi-mini-top {
    display: flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
  }

  .midi-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--line-strong);
    flex: none;
  }

  .midi-dot.on {
    background: var(--ok);
  }

  .midi-mini-name {
    font-size: 12.5px;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .midi-mini-state {
    margin-top: 5px;
    font-size: 11.5px;
    line-height: 1.4;
    color: var(--ink-3);
  }

  .midi-mini-btn {
    margin-top: 9px;
    width: 100%;
  }

  .midi-mini-link {
    display: inline-block;
    margin-top: 8px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--accent);
    text-decoration: none;
  }

  .midi-mini-link:hover {
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  .rail-foot {
    margin-top: 12px;
    padding: 0 4px;
    font-size: 10.5px;
    color: var(--ink-3);
  }

  /* Main ------------------------------------------------------------------ */

  .app-main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    min-height: 100vh;
  }

  .topbar {
    position: sticky;
    top: 0;
    z-index: 30;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    height: 56px;
    padding: 0 28px;
    background: var(--bg);
    border-bottom: 1px solid var(--line);
  }

  .crumb {
    font-size: 13px;
    font-weight: 600;
    color: var(--ink-2);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .topbar-right {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: none;
  }

  .lang-switch {
    display: inline-flex;
    padding: 3px;
    gap: 2px;
    border-radius: 10px;
    background: var(--surface-2);
  }

  .lang-btn {
    padding: 5px 10px;
    border-radius: 7px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: var(--ink-2);
  }

  .lang-btn.active {
    background: var(--surface);
    color: var(--ink);
    box-shadow: 0 1px 2px rgba(15, 21, 36, 0.12);
  }

  .audio-chip {
    font-size: 12px;
    padding: 5px 10px;
  }

  .audio-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--ok);
  }

  .view {
    flex: 1;
    min-width: 0;
  }

  .view:focus {
    outline: none;
  }

  .app-footer {
    padding: 16px 28px 22px;
    border-top: 1px solid var(--line);
    font-size: 12px;
    color: var(--ink-3);
  }

  /* Responsive ------------------------------------------------------------ */

  @media (max-width: 900px) {
    .app-shell {
      display: block;
    }

    .rail {
      position: sticky;
      top: 0;
      z-index: 40;
      width: 100%;
      height: auto;
      flex-direction: row;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border-right: 0;
      border-bottom: 1px solid var(--line);
      overflow-x: auto;
      overflow-y: hidden;
    }

    .brand {
      padding: 2px 4px;
      flex: none;
    }

    .brand-mark {
      width: 28px;
      height: 28px;
    }

    .brand-text {
      display: none;
    }

    .nav {
      flex-direction: row;
      margin-top: 0;
      gap: 2px;
    }

    .nav-item {
      padding: 7px 9px;
      font-size: 12.5px;
      gap: 6px;
      white-space: nowrap;
    }

    .nav-item :global(svg) {
      width: 15px;
      height: 15px;
    }

    .rail-bottom {
      display: none;
    }

    .topbar {
      height: 48px;
      padding: 0 14px;
    }

    .app-footer {
      padding: 14px 16px 18px;
    }
  }

  @media (max-width: 560px) {
    .nav-item span {
      display: none;
    }

    .nav-item {
      padding: 7px 9px;
    }

    .audio-chip {
      display: none;
    }
  }
</style>
