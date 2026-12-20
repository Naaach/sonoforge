<script lang="ts">
  import Ico from './Ico.svelte';
  import type { QuizBlock } from '../content/types';
  import { progress } from '../stores/progress.svelte';
  import { unaVez } from '../analytics';
  import { tr } from '../i18n';
  import Md from './Md.svelte';

  let { block }: { block: QuizBlock } = $props();

  let chosen = $state<number | null>(null);

  // Orden aleatorio de las opciones (cada vez que se abre); `chosen` y `answer` siguen usando el índice original.
  const order = $derived.by(() => {
    const o = block.options.map((_, i) => i);
    for (let i = o.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [o[i], o[j]] = [o[j], o[i]];
    }
    return o;
  });

  const solved = $derived(progress.quizCorrect.includes(block.id));
  const isCorrect = $derived(chosen === block.answer);

  $effect(() => {
    if (solved && chosen === null) chosen = block.answer;
  });

  function pick(i: number): void {
    if (solved) return;
    chosen = i;
    if (i === block.answer) progress.answerQuiz(block.id, true);
    else unaVez(`quiz-fallado:${block.id}`, 'quiz-fallado', { quiz: block.id });
  }
</script>

<div class="quiz" class:solved>
  <div class="quiz-head">
    <span class="quiz-tag">{tr('Comprueba')}</span>
    {#if solved}
      <span class="chip chip-ok"><Ico n="check" size={13} /> {tr('Correcto')}</span>
    {/if}
  </div>

  <p class="quiz-q"><Md text={block.q} /></p>

  <div class="quiz-options" role="group" aria-label={tr('Opciones de respuesta')}>
    {#each order as i, pos (i)}
      {@const opt = block.options[i]}
      <button
        type="button"
        class="quiz-opt"
        class:wrong={chosen === i && !isCorrect}
        class:correct={solved && chosen === i}
        disabled={solved}
        onclick={() => pick(i)}
      >
        <span class="opt-mark mono">{String.fromCharCode(65 + pos)}</span>
        <span class="opt-text">{opt}</span>
        {#if solved && chosen === i}
          <Ico n="check" size={16} />
        {:else if chosen === i && !isCorrect}
          <Ico n="x" size={16} />
        {/if}
      </button>
    {/each}
  </div>

  {#if chosen !== null && !isCorrect}
    <p class="quiz-feedback wrong" role="status">
      <strong>{tr('No es esa.')}</strong> {tr('Vuelve a leer la pregunta e inténtalo de nuevo.')}
    </p>
  {/if}

  {#if solved}
    <p class="quiz-feedback ok" role="status">
      <strong>{tr('Correcto.')}</strong> <Md text={block.explain} />
    </p>
  {/if}
</div>

<style>
  .quiz {
    border: 1px solid var(--line);
    border-radius: 14px;
    padding: 16px 18px 18px;
    background: var(--surface);
  }

  .quiz.solved {
    border-color: color-mix(in srgb, var(--ok) 45%, var(--line));
  }

  .quiz-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 8px;
  }

  .quiz-tag {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.035em;
    color: var(--accent);
  }

  .quiz-q {
    font-size: 16px;
    font-weight: 600;
    line-height: 1.45;
    margin-bottom: 12px;
  }

  .quiz-options {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .quiz-opt {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    text-align: left;
    padding: 9px 12px;
    border: 1px solid var(--line);
    border-radius: 10px;
    background: var(--surface);
    font-size: 14px;
    line-height: 1.35;
    color: var(--ink);
    transition:
      background-color 0.14s ease,
      border-color 0.14s ease;
  }

  .quiz-opt:hover:not(:disabled) {
    background: var(--surface-2);
    border-color: var(--line-strong);
  }

  .quiz-opt:disabled {
    cursor: default;
  }

  .opt-mark {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border-radius: 6px;
    background: var(--surface-2);
    color: var(--ink-2);
    font-size: 11.5px;
    font-weight: 600;
  }

  .opt-text {
    flex: 1;
  }

  .quiz-opt.correct {
    background: var(--ok-soft);
    border-color: var(--ok);
    color: var(--ok);
    font-weight: 600;
  }

  .quiz-opt.correct .opt-mark {
    background: var(--ok);
    color: var(--surface);
  }

  .quiz-opt.wrong {
    background: var(--danger-soft);
    border-color: var(--danger);
    color: var(--danger);
  }

  .quiz-opt.wrong .opt-mark {
    background: var(--danger);
    color: var(--surface);
  }

  .quiz-feedback {
    margin-top: 12px;
    font-size: 13.5px;
    line-height: 1.5;
    padding: 10px 12px;
    border-radius: 10px;
  }

  .quiz-feedback.ok {
    background: var(--ok-soft);
    color: var(--ink);
  }

  .quiz-feedback.wrong {
    background: var(--danger-soft);
    color: var(--ink);
  }
</style>
