<script lang="ts">
  import type { Block } from '../content/types';
  import { tr } from '../i18n';
  import Md from './Md.svelte';
  import QuizBlock from './QuizBlock.svelte';
  import ChallengeBlock from './ChallengeBlock.svelte';
  import TryBlock from './TryBlock.svelte';
  import MatchBlock from './MatchBlock.svelte';
  import SeqPanel from './SeqPanel.svelte';

  let { block, lessonNote = 57 }: { block: Block; lessonNote?: number } = $props();
</script>

{#if block.t === 'p'}
  <p class="prose"><Md text={block.md} /></p>
{:else if block.t === 'h'}
  <h3 class="subhead">{block.text}</h3>
{:else if block.t === 'tip'}
  <aside class="tip">
    <span class="tip-title">{block.title ?? tr('Consejo')}</span>
    <p><Md text={block.md} /></p>
  </aside>
{:else if block.t === 'quiz'}
  <QuizBlock {block} />
{:else if block.t === 'challenge'}
  <ChallengeBlock {block} />
{:else if block.t === 'try'}
  <TryBlock {block} {lessonNote} />
{:else if block.t === 'match'}
  <MatchBlock {block} {lessonNote} />
{:else if block.t === 'seq'}
  <SeqPanel slot={block.id} init={block.pattern} />
{/if}

<style>
  .prose {
    font-size: 17px;
    line-height: 1.68;
    color: var(--ink);
    max-width: 68ch;
  }

  .subhead {
    font-family: var(--font-display);
    font-size: 24px;
    font-weight: 600;
    letter-spacing: -0.02em;
    margin-top: 8px;
  }

  .tip {
    background: var(--surface-2);
    border-radius: 13px;
    padding: 12px 16px 13px;
    max-width: 68ch;
  }

  .tip-title {
    display: block;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.03em;
    color: var(--accent);
    margin-bottom: 3px;
  }

  .tip p {
    font-size: 14.5px;
    line-height: 1.58;
    color: var(--ink-2);
  }
</style>
