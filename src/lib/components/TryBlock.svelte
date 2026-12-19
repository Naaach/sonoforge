<script lang="ts">
  import Play from 'lucide-svelte/icons/play';
  import type { TryBlock } from '../content/types';
  import { DEFAULT_PARAMS, mergeParams } from '../audio/params';
  import { synth } from '../stores/synth.svelte';
  import { tr } from '../i18n';
  import Md from './Md.svelte';

  let { block, lessonNote = 57 }: { block: TryBlock; lessonNote?: number } = $props();

  let busy = $state(false);

  async function play(): Promise<void> {
    if (busy) return;
    busy = true;
    if (block.patch) synth.setAll(mergeParams(DEFAULT_PARAMS, block.patch));
    await synth.playNote(block.note ?? lessonNote, 0.82, 900);
    window.setTimeout(() => (busy = false), 950);
  }
</script>

<div class="try">
  <p class="try-text"><Md text={block.md} /></p>
  <button class="btn btn-secondary btn-sm" onclick={play} disabled={busy}>
    <Play size={14} />
    {busy ? tr('Sonando…') : (block.title ?? tr('Cargar y escuchar'))}
  </button>
</div>

<style>
  .try {
    border: 1px dashed var(--line-strong);
    border-radius: 13px;
    padding: 13px 16px 14px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    background: color-mix(in srgb, var(--surface) 55%, transparent);
  }

  .try-text {
    font-size: 14.5px;
    line-height: 1.6;
    color: var(--ink);
  }
</style>
