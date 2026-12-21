<script lang="ts">
  import type { LessonVideo } from '../content/types';
  import { tr } from '../i18n';
  import { locale } from '../stores/locale.svelte';

  let { videos }: { videos: LessonVideo[] } = $props();

  // Primero los del idioma de la interfaz.
  const sorted = $derived([...videos].sort((a, b) => Number(b.lang === locale.locale) - Number(a.lang === locale.locale)));
  let active = $state<Record<string, number | null>>({});

  const key = (v: LessonVideo) => v.id;
  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const watch = (v: LessonVideo, i: number) => `https://www.youtube.com/watch?v=${v.id}&t=${v.segments[i][0]}s`;
  // youtube-nocookie: no deja cookies hasta que se reproduce; el iframe solo existe tras pulsar.
  const embed = (v: LessonVideo, i: number) => {
    const [a, b] = v.segments[i];
    return `https://www.youtube-nocookie.com/embed/${v.id}?start=${a}&end=${b}&autoplay=1&rel=0&cc_load_policy=1&cc_lang_pref=${locale.locale}&hl=${locale.locale}`;
  };
</script>

<section class="video-ref">
  <h2>{tr('Para reforzar en vídeo')}</h2>
  <ul>
    {#each sorted as v (key(v))}
      <li>
        <div class="head">
          <strong>{v.title}</strong>
          <span class="chip">{v.lang === 'es' ? 'ES' : 'EN'} · {v.subs}</span>
        </div>
        <div class="segs" role="group" aria-label={tr('Tramo')}>
          {#each v.segments as s, i (i)}
            <button class="btn btn-secondary btn-sm" class:on={active[key(v)] === i} onclick={() => (active[key(v)] = i)} data-ev="video-cargado" data-ev-video={v.id}>
              ▶ {mmss(s[0])}–{mmss(s[1])}
            </button>
          {/each}
          {#if active[key(v)] != null}
            <a class="link-quiet" href={watch(v, active[key(v)] as number)} target="_blank" rel="noopener noreferrer">{tr('Abrir en YouTube')}</a>
          {/if}
        </div>
        {#if active[key(v)] != null}
          {#key `${v.id}-${active[key(v)]}`}
            <div class="frame">
              <iframe
                src={embed(v, active[key(v)] as number)}
                title={v.title}
                loading="lazy"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowfullscreen
                referrerpolicy="strict-origin-when-cross-origin"
              ></iframe>
            </div>
          {/key}
        {:else}
          <p class="hint">{tr('Se carga desde YouTube (sin cookies hasta que pulses). Subtítulos:')} {v.subs}</p>
        {/if}
      </li>
    {/each}
  </ul>
</section>

<style>
  .video-ref { margin-top: 32px; }
  h2 { font-size: 15px; margin: 0 0 10px; }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; }
  li { border: 1px solid var(--line, #ddd); border-radius: 12px; padding: 12px 14px; }
  .head { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; margin-bottom: 8px; }
  .segs { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .on { outline: 2px solid var(--accent, currentColor); }
  .frame { position: relative; aspect-ratio: 16 / 9; margin-top: 10px; border-radius: 10px; overflow: hidden; background: #000; }
  iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
  .hint { margin: 8px 0 0; font-size: 12.5px; color: var(--ink-2); }
</style>
