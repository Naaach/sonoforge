<script lang="ts">
  import { onMount } from 'svelte';
  import { LOGO } from '../ascii-logo';
  import { midi } from '../stores/midi.svelte';
  import { tr } from '../i18n';

  const KEY = 'sonoforge.boot';
  let show = $state(false);
  let leaving = $state(false);
  let steps = $state<{ text: string; ok: boolean }[]>([]);
  const timers: number[] = [];

  function finish(): void {
    if (leaving) return;
    leaving = true;
    timers.forEach((t) => window.clearTimeout(t));
    window.setTimeout(() => (show = false), 320);
  }

  onMount(() => {
    // Solo una vez por sesión y nunca con "reducir movimiento".
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try {
      if (reduced || sessionStorage.getItem(KEY)) return;
      sessionStorage.setItem(KEY, '1');
    } catch {
      return;
    }
    show = true;
    const script = [
      { text: 'iniciando motor de audio', ok: true },
      { text: 'cargando módulos del curso', ok: true },
      { text: 'buscando teclado MIDI', ok: midi.supported }
    ];
    script.forEach((s, i) => timers.push(window.setTimeout(() => (steps = [...steps, s]), 350 + i * 330)));
    timers.push(window.setTimeout(finish, 350 + script.length * 330 + 450));
    return () => timers.forEach((t) => window.clearTimeout(t));
  });
</script>

<svelte:window onkeydown={() => show && finish()} />

{#if show}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="boot" class:leaving aria-hidden="true" onclick={finish}>
    <div class="boot-box">
      <pre class="boot-logo">{LOGO}</pre>
      <p class="boot-line dim">sonoforge v{__APP_VERSION__} · {tr('laboratorio de sonido')}</p>
      {#each steps as s (s.text)}
        <p class="boot-line">
          <span class="boot-prompt">&gt;</span>
          {tr(s.text)} <span class="boot-dots">{'.'.repeat(Math.max(3, 34 - tr(s.text).length))}</span>
          <b class:fail={!s.ok}>{s.ok ? '[ok]' : '[--]'}</b>
        </p>
      {/each}
      <span class="boot-cursor">█</span>
    </div>
  </div>
{/if}

<style>
  .boot {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: grid;
    place-items: center;
    background: var(--bg);
    cursor: pointer;
    transition: opacity 0.3s ease;
  }

  .boot.leaving {
    opacity: 0;
    pointer-events: none;
  }

  .boot-box {
    width: min(700px, 94vw);
    font-size: 13px;
  }

  .boot-logo {
    margin: 0 0 18px;
    color: var(--accent);
    font-family: var(--font-mono);
    font-size: 17px;
    line-height: 1;
    letter-spacing: 0;
    font-variant-ligatures: none;
    white-space: pre;
    overflow: hidden;
  }

  @media (max-width: 760px) {
    .boot-logo {
      font-size: 9px;
    }
  }

  .boot-line {
    margin: 4px 0;
    white-space: nowrap;
    overflow: hidden;
  }

  .boot-prompt {
    color: var(--accent);
    margin-right: 0.6ch;
  }

  .boot-dots {
    color: var(--ink-3);
  }

  .boot-line b {
    color: var(--accent);
  }

  .boot-line b.fail {
    color: var(--warn);
  }

  .boot-cursor {
    color: var(--accent);
    animation: ascii-blink 0.9s steps(1) infinite;
  }
</style>
