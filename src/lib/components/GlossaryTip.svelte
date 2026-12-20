<script lang="ts">
  import { GLOSSARY_BY_ID } from '../content/glossary';
  import { locale } from '../stores/locale.svelte';
  import { tr } from '../i18n';

  let id = $state('');
  let pos = $state({ x: 0, y: 0, below: false });
  let card = $state<HTMLElement>();
  let timer: number | undefined;

  const entry = $derived(id ? GLOSSARY_BY_ID.get(id) : undefined);
  const t = $derived(entry?.[locale.locale]);

  const OPEN_DELAY = 500; // ms: evita que salte al pasar el ratón de largo

  function show(el: HTMLElement) {
    clearTimeout(timer);
    timer = window.setTimeout(() => open(el), id ? 120 : OPEN_DELAY);
  }
  function open(el: HTMLElement) {
    const r = el.getBoundingClientRect();
    const below = r.top < 170;
    pos = {
      x: Math.min(Math.max(r.left + r.width / 2, 150), window.innerWidth - 150),
      y: below ? r.bottom + 8 : r.top - 8,
      below
    };
    id = el.dataset.gl ?? '';
  }
  function hideSoon() {
    clearTimeout(timer);
    timer = window.setTimeout(() => (id = ''), 180);
  }
  const target = (e: Event) => (e.target as HTMLElement | null)?.closest?.<HTMLElement>('.gl');

  $effect(() => {
    const over = (e: Event) => {
      const el = target(e);
      if (el) show(el);
    };
    const out = (e: Event) => {
      if (target(e)) hideSoon();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') id = '';
    };
    document.addEventListener('mouseover', over);
    document.addEventListener('mouseout', out);
    document.addEventListener('focusin', over);
    document.addEventListener('focusout', out);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('mouseover', over);
      document.removeEventListener('mouseout', out);
      document.removeEventListener('focusin', over);
      document.removeEventListener('focusout', out);
      document.removeEventListener('keydown', key);
    };
  });
</script>

{#if t}
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div
    class="gtip"
    class:below={pos.below}
    role="tooltip"
    bind:this={card}
    style={`left:${pos.x}px;top:${pos.y}px`}
    onmouseenter={() => clearTimeout(timer)}
    onmouseleave={hideSoon}
  >
    <strong>{t.term}</strong>
    <p>{t.def}</p>
    <a href={`#/glosario?t=${id}`} onclick={() => (id = '')}>{tr('Ver más en el glosario')} →</a>
  </div>
{/if}

<style>
  .gtip {
    position: fixed;
    z-index: 120;
    width: 290px;
    transform: translate(-50%, -100%);
    padding: 12px 14px 11px;
    border-radius: 12px;
    background: var(--surface);
    border: 1px solid var(--line-strong);
    box-shadow: 0 10px 30px rgba(15, 21, 36, 0.18);
    font-size: 13px;
    line-height: 1.5;
    color: var(--ink);
  }
  .gtip.below {
    transform: translate(-50%, 0);
  }
  .gtip strong {
    font-family: var(--font-display);
    font-size: 15px;
  }
  .gtip p {
    margin: 4px 0 8px;
    color: var(--ink-2);
  }
  .gtip a {
    font-size: 12px;
    font-weight: 600;
    color: var(--accent);
    text-decoration: none;
  }
  .gtip a:hover {
    text-decoration: underline;
  }
</style>
