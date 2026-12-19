<script lang="ts">
  import { noteName } from '../audio/params';
  import { synth } from '../stores/synth.svelte';
  import { tr, trf } from '../i18n';

  interface Props {
    start?: number;
    count?: number;
    height?: number;
  }

  let { start = 48, count = 25, height = 108 }: Props = $props();

  const BLACKS = [1, 3, 6, 8, 10];
  function isBlack(note: number): boolean {
    return BLACKS.includes(((note % 12) + 12) % 12);
  }

  const notes = $derived(Array.from({ length: count }, (_, i) => start + i));
  const whites = $derived(notes.filter((n) => !isBlack(n)));
  const blacks = $derived(
    notes.filter(isBlack).map((n) => {
      const idx = whites.indexOf(n - 1);
      return { note: n, leftPct: ((idx + 1) / Math.max(1, whites.length)) * 100 };
    })
  );

  function pointerDown(note: number, e: PointerEvent): void {
    e.preventDefault();
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
    void synth.noteOn(note, 0.82);
  }

  function pointerUp(note: number, e: PointerEvent): void {
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
    synth.noteOff(note);
  }

  function keyDown(note: number, e: KeyboardEvent): void {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) void synth.noteOn(note, 0.82);
    }
  }

  function keyUp(note: number, e: KeyboardEvent): void {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      synth.noteOff(note);
    }
  }
</script>

<div class="piano" style={`--piano-h:${height}px`} role="group" aria-label={tr('Teclado virtual')}>
  <div class="whites">
    {#each whites as note (note)}
      <button
        type="button"
        class="key white"
        class:active={synth.activeNotes.includes(note)}
        aria-label={trf('Toca {note}', { note: noteName(note) })}
        onpointerdown={(e) => pointerDown(note, e)}
        onpointerup={(e) => pointerUp(note, e)}
        onpointercancel={(e) => pointerUp(note, e)}
        onkeydown={(e) => keyDown(note, e)}
        onkeyup={(e) => keyUp(note, e)}
        onblur={() => synth.noteOff(note)}
      >
        {#if note % 12 === 0}
          <span class="note-label mono">{noteName(note)}</span>
        {/if}
      </button>
    {/each}
  </div>
  {#each blacks as b (b.note)}
    <button
      type="button"
      class="key black"
      class:active={synth.activeNotes.includes(b.note)}
      style={`left:${b.leftPct}%;width:calc((100% / ${whites.length}) * 0.64);`}
      aria-label={trf('Toca {note}', { note: noteName(b.note) })}
      onpointerdown={(e) => pointerDown(b.note, e)}
      onpointerup={(e) => pointerUp(b.note, e)}
      onpointercancel={(e) => pointerUp(b.note, e)}
      onkeydown={(e) => keyDown(b.note, e)}
      onkeyup={(e) => keyUp(b.note, e)}
      onblur={() => synth.noteOff(b.note)}
    ></button>
  {/each}
</div>

<style>
  .piano {
    position: relative;
    width: 100%;
    height: var(--piano-h);
    user-select: none;
    touch-action: none;
  }

  .whites {
    display: flex;
    height: 100%;
    width: 100%;
  }

  .key {
    touch-action: none;
  }

  /* Colores propios del piano: no dependen del tema (las teclas negras
     deben seguir siendo negras también en modo oscuro). */
  .white {
    position: relative;
    flex: 1 1 0;
    height: 100%;
    background: var(--key-white);
    border: 1px solid var(--key-line);
    border-radius: 0 0 7px 7px;
    margin-right: -1px;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    padding-bottom: 5px;
    transition: background-color 0.06s ease;
  }

  .white:hover {
    background: var(--key-white-hover);
  }

  .white.active {
    background: var(--accent);
    border-color: var(--accent);
  }

  .white.active .note-label {
    color: var(--accent-ink);
  }

  .black {
    position: absolute;
    top: 0;
    height: 62%;
    background: var(--key-black);
    border: 1px solid var(--key-black-line);
    border-top: 0;
    border-radius: 0 0 5px 5px;
    z-index: 2;
    transform: translateX(-50%);
    box-shadow: 0 3px 0 rgba(0, 0, 0, 0.25);
    transition: background-color 0.06s ease;
  }

  .black:hover {
    background: var(--key-black-hover);
  }

  .black.active {
    background: var(--accent);
    border-color: var(--accent);
  }

  .note-label {
    font-size: 9.5px;
    color: var(--ink-3);
    pointer-events: none;
  }
</style>
