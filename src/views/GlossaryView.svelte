<script lang="ts">
  import { GLOSSARY } from '../lib/content/glossary';
  import { locale } from '../lib/stores/locale.svelte';
  import { nav } from '../lib/stores/nav.svelte';
  import { tr, trf } from '../lib/i18n';

  let q = $state('');
  const focus = $derived(new URLSearchParams(nav.query).get('t') ?? '');

  const items = $derived(
    GLOSSARY.map((e) => ({ id: e.id, ...e[locale.locale] }))
      .filter((e) => !q.trim() || `${e.term} ${e.def}`.toLowerCase().includes(q.trim().toLowerCase()))
      .sort((a, b) => a.term.localeCompare(b.term, locale.locale))
  );

  $effect(() => {
    if (!focus) return;
    q = '';
    queueMicrotask(() => document.getElementById(`g-${focus}`)?.scrollIntoView({ block: 'center' }));
  });
</script>

<div class="gl-view">
  <header>
    <h1>{tr('Glosario')}</h1>
    <p>{tr('Los términos del curso explicados en pocas palabras. En las lecciones, pasa el ratón por las palabras subrayadas para ver su definición.')}</p>
    <input type="search" bind:value={q} placeholder={tr('Buscar un término…')} aria-label={tr('Buscar un término…')} />
  </header>

  <dl>
    {#each items as e (e.id)}
      <div class="entry" class:hl={e.id === focus} id={`g-${e.id}`}>
        <dt>{e.term}</dt>
        <dd>{e.def}</dd>
      </div>
    {:else}
      <p class="dim">{trf('Sin resultados para «{q}».', { q })}</p>
    {/each}
  </dl>
</div>

<style>
  .gl-view {
    max-width: 860px;
    margin: 0 auto;
    padding: 32px 32px 80px;
  }
  h1 {
    font-size: clamp(36px, 4.2vw, 54px);
    letter-spacing: -0.035em;
  }
  header p {
    margin: 10px 0 18px;
    font-size: 15.5px;
    color: var(--ink-2);
  }
  input {
    width: 100%;
    padding: 10px 14px;
    border-radius: 12px;
    border: 1px solid var(--line);
    background: var(--surface);
    color: var(--ink);
    font: inherit;
  }
  dl {
    margin-top: 22px;
    display: grid;
    gap: 10px;
  }
  .entry {
    padding: 14px 18px;
    border: 1px solid var(--line);
    border-radius: 14px;
    background: var(--surface);
    scroll-margin-top: 80px;
  }
  .entry.hl {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 18%, transparent);
  }
  dt {
    font-family: var(--font-display);
    font-size: 19px;
    font-weight: 600;
  }
  dd {
    margin: 4px 0 0;
    font-size: 14.5px;
    line-height: 1.6;
    color: var(--ink-2);
  }
</style>
