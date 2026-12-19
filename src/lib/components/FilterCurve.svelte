<script lang="ts">
  import { dbForResonance } from '../audio/engine';
  import { clamp, clamp01 } from '../audio/params';
  import { synth } from '../stores/synth.svelte';
  import { tr, trf } from '../i18n';

  const N = 128;
  const W = 400;
  const H = 160;
  const FMIN = 20;
  const FMAX = 20000;

  let path = $state(`M 0 ${H / 2} L ${W} ${H / 2}`);
  let cutoffX = $state(0);
  let cutoffY = $state(H / 2);
  let zeroY = $state(H / 2);

  let respCtx: OfflineAudioContext | null = null;
  let dragging = $state(false);

  const freqs = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    freqs[i] = FMIN * Math.pow(FMAX / FMIN, i / (N - 1));
  }

  function dbToY(db: number): number {
    return H - ((Math.max(-48, Math.min(24, db)) + 48) / 72) * H;
  }

  function xOfHz(hz: number): number {
    return (Math.log(hz / FMIN) / Math.log(FMAX / FMIN)) * W;
  }

  function hzOfX(x: number): number {
    return FMIN * Math.pow(FMAX / FMIN, clamp01(x / W));
  }

  function qOfY(y: number): number {
    return (1 - clamp01(y / H)) * 20;
  }

  $effect(() => {
    const filter = synth.params.filter;
    if (typeof OfflineAudioContext === 'undefined') return;
    if (!respCtx) respCtx = new OfflineAudioContext(1, 1, 44100);

    const mags = new Float32Array(N);
    const phases = new Float32Array(N);

    const makeNode = (second: boolean) => {
      const node = (respCtx as OfflineAudioContext).createBiquadFilter();
      node.type = filter.type;
      node.frequency.value = filter.cutoff;
      node.Q.value = dbForResonance(filter.type, filter.q, second);
      return node;
    };

    const n1 = makeNode(false);
    n1.getFrequencyResponse(freqs, mags, phases);
    if (filter.slope === 24) {
      const m2 = new Float32Array(N);
      const p2 = new Float32Array(N);
      const n2 = makeNode(true);
      n2.getFrequencyResponse(freqs, m2, p2);
      for (let i = 0; i < N; i++) mags[i] *= m2[i];
    }

    const parts: string[] = [];
    for (let i = 0; i < N; i++) {
      const db = 20 * Math.log10(Math.max(mags[i], 1e-6));
      const x = (i / (N - 1)) * W;
      const y = dbToY(db);
      parts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    path = parts.join(' ');

    let best = 0;
    for (let i = 0; i < N; i++) {
      if (Math.abs(freqs[i] - filter.cutoff) < Math.abs(freqs[best] - filter.cutoff)) best = i;
    }
    cutoffX = xOfHz(filter.cutoff);
    cutoffY = dbToY(20 * Math.log10(Math.max(mags[best], 1e-6)));
    zeroY = dbToY(0);
  });

  function apply(e: PointerEvent): void {
    const svg = e.currentTarget as SVGSVGElement;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    synth.setParam('filter.cutoff', Math.round(clamp(hzOfX(x), FMIN, FMAX)));
    synth.setParam('filter.q', Math.round(clamp(qOfY(y), 0, 20) * 10) / 10);
  }

  function onDown(e: PointerEvent): void {
    e.preventDefault();
    (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
    dragging = true;
    apply(e);
  }

  function onMove(e: PointerEvent): void {
    if (!dragging) return;
    apply(e);
  }

  function onUp(e: PointerEvent): void {
    dragging = false;
    try {
      (e.currentTarget as SVGSVGElement).releasePointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
  }

  const typeLabel = $derived(
    { lowpass: 'Low-pass', highpass: 'High-pass', bandpass: 'Band-pass', notch: 'Notch' }[
      synth.params.filter.type
    ]
  );

  const tickXs = [
    { x: xOfHz(100), label: '100' },
    { x: xOfHz(1000), label: '1k' },
    { x: xOfHz(10000), label: '10k' }
  ];
</script>

<svg
  class="curve"
  viewBox={`0 0 ${W} ${H}`}
  role="img"
  aria-label={trf('Curva de respuesta del filtro {type}; arrastra para cambiar cutoff (horizontal) y resonancia (vertical)', { type: typeLabel })}
  onpointerdown={onDown}
  onpointermove={onMove}
  onpointerup={onUp}
  onpointercancel={onUp}
>
  <title>{tr('Arrastra: horizontal = cutoff, vertical = resonancia (Q)')}</title>
  <line class="zero" x1="0" x2={W} y1={zeroY} y2={zeroY} />
  {#each tickXs as t (t.label)}
    <line class="tick" x1={t.x} x2={t.x} y1="0" y2={H} />
    <text class="tick-label" x={t.x} y={H - 4} text-anchor="middle">{t.label}</text>
  {/each}
  <text class="tick-label" x="4" y={Math.max(10, zeroY - 4)}>0 dB</text>

  <path class="area" d={`${path} L ${W} ${H} L 0 ${H} Z`} />
  <path class="resp" d={path} />

  <line class="cutoff" x1={cutoffX} x2={cutoffX} y1="0" y2={H} />
  <circle class="cutoff-dot" cx={cutoffX} cy={cutoffY} r="5.5" />
  <circle class="cutoff-hit" cx={cutoffX} cy={cutoffY} r="16" />
  <text class="cutoff-label" x={Math.min(W - 66, Math.max(64, cutoffX))} y="14">
    {Math.round(synth.params.filter.cutoff)} Hz · Q {synth.params.filter.q.toFixed(1)}
  </text>
</svg>

<style>
  .curve {
    width: 100%;
    height: auto;
    display: block;
    overflow: visible;
    cursor: crosshair;
    touch-action: none;
  }

  .zero {
    stroke: var(--line-strong);
    stroke-width: 1;
    stroke-dasharray: 3 5;
  }

  .tick {
    stroke: var(--viz-grid);
    stroke-width: 1;
  }

  .tick-label {
    font-family: var(--font-mono);
    font-size: 10px;
    fill: var(--ink-3);
    pointer-events: none;
  }

  .area {
    fill: var(--viz-filter);
    opacity: 0.09;
  }

  .resp {
    fill: none;
    stroke: var(--viz-filter);
    stroke-width: 2.2;
    stroke-linejoin: round;
    stroke-linecap: round;
  }

  .cutoff {
    stroke: var(--viz-envelope);
    stroke-width: 1;
    stroke-dasharray: 2 4;
    opacity: 0.55;
  }

  .cutoff-dot {
    fill: var(--viz-envelope);
    stroke: var(--surface);
    stroke-width: 1.5;
  }

  .cutoff-hit {
    fill: transparent;
  }

  .cutoff-label {
    font-family: var(--font-mono);
    font-size: 11px;
    fill: var(--ink);
    pointer-events: none;
  }
</style>
