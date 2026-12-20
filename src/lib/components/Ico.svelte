<script lang="ts">
  // Iconos como caracteres: encajan con la estética ASCII y pesan 0 bytes de SVG.
  const GLYPHS = {
    check: '✓',
    x: '×',
    info: 'i',
    play: '▶',
    stop: '■',
    volume: '♪',
    sun: '☼',
    moon: '☾',
    right: '→',
    left: '←',
    down: '▾',
    clock: '◷',
    usb: '⌁',
    flame: '▲',
    target: '◎',
    bulb: '✦',
    link: '↗',
    reset: '↺',
    save: '▣',
    trash: '⌫',
    download: '↓',
    upload: '↑'
  } as const;

  let { n, size = 14 }: { n: keyof typeof GLYPHS; size?: number } = $props();
</script>

<span class="ico" aria-hidden="true" style={`font-size:${Math.round(size * 0.95)}px`}>{GLYPHS[n]}</span>

<style>
  .ico {
    display: inline-block;
    min-width: 1ch;
    text-align: center;
    line-height: 1;
    font-family: var(--font-mono);
    font-weight: 700;
    flex: none;
  }
</style>
