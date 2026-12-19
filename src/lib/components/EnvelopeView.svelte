<script lang="ts">
  import { synth } from '../stores/synth.svelte';
  import { tr } from '../i18n';
  import { clamp, clamp01, type ADSR } from '../audio/params';

  const W = 400;
  const H = 150;
  const TOP = 14;
  const BOTTOM = 26;
  const T = 2.5; // ventana temporal fija (segundos)
  const CURVE = 3;

  const plotH = H - TOP - BOTTOM;
  const yBottom = H - BOTTOM;

  let svgEl: SVGSVGElement | undefined = $state();
  let dragMode: 'A' | 'S' | 'R' | null = null;

  function layout(env: ADSR) {
    const attack = clamp(env.attack, 0.003, 2);
    const decay = clamp(env.decay, 0.005, 2);
    const sustain = clamp01(env.sustain);
    const release = clamp(env.release, 0.01, 2);
    const xA = (attack / T) * W;
    const xDS = ((attack + decay) / T) * W;
    const xR = ((T - release) / T) * W;
    const yS = TOP + (1 - sustain) * plotH;
    return { attack, decay, sustain, release, xA, xDS, xR, yS };
  }

  function ampOf(t: number): number {
    return (Math.exp(CURVE * t) - 1) / (Math.exp(CURVE) - 1);
  }

  function points(env: ADSR): string {
    const l = layout(env);
    const s = l.sustain;
    const n = 12;
    const pts: string[] = [];
    const y = (v: number) => yBottom + (TOP - yBottom) * v;

    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pts.push(`${((l.attack * t) / T) * W},${y(ampOf(t))}`);
    }
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const v = s + (1 - s) * ((Math.exp(CURVE * (1 - t)) - 1) / (Math.exp(CURVE) - 1));
      pts.push(`${((l.attack + l.decay * t) / T) * W},${y(v)}`);
    }
    pts.push(`${l.xR},${y(s)}`);
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const v = s * ((Math.exp(CURVE * (1 - t)) - 1) / (Math.exp(CURVE) - 1));
      pts.push(`${(l.xR + (l.release * t) / T) * W},${y(v)}`);
    }
    return 'M ' + pts.join(' L ');
  }

  const amp = $derived(layout(synth.params.ampEnv));
  const ampPath = $derived(points(synth.params.ampEnv));
  const filtPath = $derived(points(synth.params.filterEnv));
  const showFilter = $derived(synth.params.filter.envAmount > 0.001);

  function round3(x: number): number {
    return Math.round(x * 1000) / 1000;
  }

  function pointerToView(e: PointerEvent): { vx: number; vy: number } {
    const rect = svgEl?.getBoundingClientRect();
    if (!rect) return { vx: 0, vy: 0 };
    return {
      vx: ((e.clientX - rect.left) / rect.width) * W,
      vy: ((e.clientY - rect.top) / rect.height) * H
    };
  }

  function applyDrag(vx: number, vy: number): void {
    if (!dragMode) return;
    const t = (vx / W) * T;
    const level = clamp01(1 - (vy - TOP) / plotH);
    const l = amp;

    if (dragMode === 'A') {
      const a = clamp(t, 0.003, l.attack + l.decay - 0.005);
      synth.setParam('ampEnv.attack', round3(a));
    } else if (dragMode === 'S') {
      const d = clamp(t - l.attack, 0.005, T - l.release - l.attack - 0.01);
      synth.setParam('ampEnv.decay', round3(d));
      synth.setParam('ampEnv.sustain', Math.round(level * 100) / 100);
    } else if (dragMode === 'R') {
      const r = clamp(T - t, 0.01, T - l.attack - l.decay - 0.01);
      synth.setParam('ampEnv.release', round3(r));
    }
  }

  function begin(mode: 'A' | 'S' | 'R', e: PointerEvent): void {
    e.preventDefault();
    dragMode = mode;
    try {
      svgEl?.setPointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
    const { vx, vy } = pointerToView(e);
    applyDrag(vx, vy);
  }

  function move(e: PointerEvent): void {
    if (!dragMode) return;
    const { vx, vy } = pointerToView(e);
    applyDrag(vx, vy);
  }

  function end(e: PointerEvent): void {
    dragMode = null;
    try {
      svgEl?.releasePointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
  }

  function onKey(mode: 'A' | 'S' | 'R', e: KeyboardEvent): void {
    const step = e.shiftKey ? 0.005 : 0.02;
    let handled = true;
    const l = amp;
    if (mode === 'A') {
      if (e.key === 'ArrowLeft') synth.setParam('ampEnv.attack', round3(clamp(l.attack - step, 0.003, l.attack + l.decay - 0.005)));
      else if (e.key === 'ArrowRight') synth.setParam('ampEnv.attack', round3(clamp(l.attack + step, 0.003, l.attack + l.decay - 0.005)));
      else handled = false;
    } else if (mode === 'S') {
      if (e.key === 'ArrowLeft') synth.setParam('ampEnv.decay', round3(clamp(l.decay - step, 0.005, T - l.release - l.attack - 0.01)));
      else if (e.key === 'ArrowRight') synth.setParam('ampEnv.decay', round3(clamp(l.decay + step, 0.005, T - l.release - l.attack - 0.01)));
      else if (e.key === 'ArrowUp') synth.setParam('ampEnv.sustain', Math.round(clamp01(l.sustain + 0.02) * 100) / 100);
      else if (e.key === 'ArrowDown') synth.setParam('ampEnv.sustain', Math.round(clamp01(l.sustain - 0.02) * 100) / 100);
      else handled = false;
    } else {
      if (e.key === 'ArrowLeft') synth.setParam('ampEnv.release', round3(clamp(l.release - step, 0.01, T - l.attack - l.decay - 0.01)));
      else if (e.key === 'ArrowRight') synth.setParam('ampEnv.release', round3(clamp(l.release + step, 0.01, T - l.attack - l.decay - 0.01)));
      else handled = false;
    }
    if (handled) e.preventDefault();
  }
</script>

<svg
  class="env"
  viewBox={`0 0 ${W} ${H}`}
  bind:this={svgEl}
  role="img"
  aria-label={tr('Envolvente ADSR; arrastra los puntos A, S y R para editar el ataque, decay/sustain y release')}
  onpointermove={move}
  onpointerup={end}
  onpointercancel={end}
>
  <title>{tr('Arrastra A (ataque), S (decay + sustain) y R (release)')}</title>
  <line class="base" x1="0" x2={W} y1={yBottom} y2={yBottom} />

  {#each [0, 1, 2] as sec (sec)}
    {@const x = (sec / T) * W}
    <line class="tick" x1={x} x2={x} y1="0" y2={H} />
    <text class="tick-label" x={x} y={H - 8} text-anchor="middle">{sec}s</text>
  {/each}

  <text class="tick-label" x={amp.xA / 2} y={H - 14} text-anchor="middle">A</text>
  <text class="tick-label" x={(amp.xA + amp.xDS) / 2} y={H - 14} text-anchor="middle">D</text>
  <text class="tick-label" x={(amp.xDS + amp.xR) / 2} y={H - 14} text-anchor="middle">S</text>
  <text class="tick-label" x={(amp.xR + W) / 2} y={H - 14} text-anchor="middle">R</text>

  {#if showFilter}
    <path class="filt" d={filtPath} />
  {/if}

  <path class="area" d={`${ampPath} L ${W} ${yBottom} L 0 ${yBottom} Z`} />
  <path class="amp" d={ampPath} />

  <!-- Asa A: ataque -->
  <g
    class="handle"
    tabindex="0"
    role="slider"
    aria-label="Attack"
    aria-valuemin="0.003"
    aria-valuemax="2"
    aria-valuenow={amp.attack}
    aria-valuetext={`${amp.attack.toFixed(3)} s`}
    onpointerdown={(e) => begin('A', e)}
    onkeydown={(e) => onKey('A', e)}
  >
    <circle class="h-hit" cx={amp.xA} cy={TOP} r="15" />
    <circle class="h-dot" cx={amp.xA} cy={TOP} r="5.5" />
  </g>

  <!-- Asa S: decay (x) + sustain (y) -->
  <g
    class="handle"
    tabindex="0"
    role="slider"
    aria-label={tr('Decay y Sustain')}
    aria-valuenow={amp.decay}
    aria-valuetext={`decay ${amp.decay.toFixed(3)} s, sustain ${Math.round(amp.sustain * 100)} %`}
    onpointerdown={(e) => begin('S', e)}
    onkeydown={(e) => onKey('S', e)}
  >
    <circle class="h-hit" cx={amp.xDS} cy={amp.yS} r="15" />
    <circle class="h-dot" cx={amp.xDS} cy={amp.yS} r="5.5" />
  </g>

  <!-- Asa R: release -->
  <g
    class="handle"
    tabindex="0"
    role="slider"
    aria-label="Release"
    aria-valuemin="0.01"
    aria-valuemax="2"
    aria-valuenow={amp.release}
    aria-valuetext={`${amp.release.toFixed(3)} s`}
    onpointerdown={(e) => begin('R', e)}
    onkeydown={(e) => onKey('R', e)}
  >
    <circle class="h-hit" cx={amp.xR} cy={amp.yS} r="15" />
    <circle class="h-dot" cx={amp.xR} cy={amp.yS} r="5.5" />
  </g>
</svg>

<div class="legend">
  <span class="legend-item"><i class="sw amp-sw"></i> {tr('Amplitud (arrastra A · S · R)')}</span>
  {#if showFilter}
    <span class="legend-item"><i class="sw filt-sw"></i> {tr('Filtro (forma)')}</span>
  {/if}
</div>

<style>
  .env {
    width: 100%;
    height: auto;
    display: block;
    touch-action: none;
  }

  .base {
    stroke: var(--line);
    stroke-width: 1;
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
    fill: var(--viz-envelope);
    opacity: 0.1;
  }

  .amp {
    fill: none;
    stroke: var(--viz-envelope);
    stroke-width: 2.4;
    stroke-linejoin: round;
    stroke-linecap: round;
  }

  .filt {
    fill: none;
    stroke: var(--viz-mod);
    stroke-width: 1.6;
    stroke-dasharray: 4 4;
    opacity: 0.85;
    stroke-linejoin: round;
  }

  .handle {
    cursor: grab;
  }

  .handle:active {
    cursor: grabbing;
  }

  .h-hit {
    fill: transparent;
  }

  .h-dot {
    fill: var(--viz-envelope);
    stroke: var(--surface);
    stroke-width: 2;
  }

  .handle:focus .h-dot,
  .handle:focus-visible .h-dot {
    stroke: var(--focus-ring);
    stroke-width: 3;
  }

  .legend {
    display: flex;
    gap: 14px;
    flex-wrap: wrap;
    margin-top: 2px;
    font-size: 11.5px;
    color: var(--ink-3);
  }

  .legend-item {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }

  .sw {
    display: inline-block;
    width: 14px;
    height: 3px;
    border-radius: 2px;
  }

  .amp-sw {
    background: var(--viz-envelope);
  }

  .filt-sw {
    background: repeating-linear-gradient(90deg, var(--viz-mod) 0 4px, transparent 4px 7px);
  }
</style>
