<script lang="ts">
  import { clamp, fromNormalized, getByPath, toNormalized } from '../audio/params';
  import { synth } from '../stores/synth.svelte';
  import { tr } from '../i18n';

  interface Props {
    path: string;
    label: string;
    min: number;
    max: number;
    step: number;
    log?: boolean;
    format: (v: number) => string;
  }

  let { path, label, min, max, step, log = false, format }: Props = $props();

  const value = $derived(Number(getByPath(synth.params, path) ?? 0));
  const norm = $derived(toNormalized(value, min, max, log));
  const kbStep = $derived(log ? 0.02 : Math.max(0.02, step / (max - min)));

  let dragging = $state(false);
  let startY = 0;
  let startNorm = 0;

  function quantize(v: number): number {
    if (!Number.isFinite(v)) return min;
    const q = Math.round((v - min) / step) * step + min;
    // Evita errores de coma flotante en valores como 0.07200000000000001
    const decimals = Math.max(0, Math.min(6, String(step).split('.')[1]?.length ?? 0));
    return clamp(Number(q.toFixed(decimals)), min, max);
  }

  function emit(nextNorm: number): void {
    const n = clamp(nextNorm, 0, 1);
    synth.setParam(path, quantize(fromNormalized(n, min, max, log)));
  }

  function onPointerDown(e: PointerEvent): void {
    if (e.button !== 0) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragging = true;
    startY = e.clientY;
    startNorm = norm;
  }

  function onPointerMove(e: PointerEvent): void {
    if (!dragging) return;
    const dy = startY - e.clientY;
    const sensitivity = e.shiftKey ? 620 : 150;
    emit(startNorm + dy / sensitivity);
  }

  function endDrag(e: PointerEvent): void {
    if (!dragging) return;
    dragging = false;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
  }

  function onWheel(e: WheelEvent): void {
    e.preventDefault();
    const dir = e.deltaY < 0 ? 1 : -1;
    emit(norm + dir * (e.shiftKey ? 0.005 : 0.022));
  }

  function onKeyDown(e: KeyboardEvent): void {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault();
      emit(norm + kbStep);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault();
      emit(norm - kbStep);
    } else if (e.key === 'Home') {
      e.preventDefault();
      emit(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      emit(1);
    }
  }

  function polar(angleDeg: number, r: number): [number, number] {
    const a = (angleDeg * Math.PI) / 180;
    return [32 + r * Math.cos(a), 32 + r * Math.sin(a)];
  }

  function arcPath(n: number): string {
    const a0 = 135;
    const a1 = 135 + Math.max(0.0001, n) * 270;
    const [x0, y0] = polar(a0, 24);
    const [x1, y1] = polar(a1, 24);
    const large = a1 - a0 > 180 ? 1 : 0;
    return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A 24 24 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
  }
</script>

<div class="knob" class:dragging>
  <div
    class="knob-dial"
    role="slider"
    tabindex="0"
    aria-label={tr(label)}
    aria-valuemin={min}
    aria-valuemax={max}
    aria-valuenow={value}
    aria-valuetext={format(value)}
    onpointerdown={onPointerDown}
    onpointermove={onPointerMove}
    onpointerup={endDrag}
    onpointercancel={endDrag}
    onwheel={onWheel}
    onkeydown={onKeyDown}
  >
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path class="knob-track" d={arcPath(1)} />
      <path class="knob-value" d={arcPath(norm)} />
      <g transform={`rotate(${norm * 270 - 135} 32 32)`}>
        <line class="knob-pointer" x1="32" y1="13.5" x2="32" y2="23" />
      </g>
      <circle class="knob-cap" cx="32" cy="32" r="3.4" />
    </svg>
  </div>
  <div class="knob-readout mono">{format(value)}</div>
  <div class="knob-label">{tr(label)}</div>
</div>

<style>
  .knob {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1px;
    min-width: 0;
    text-align: center;
  }

  .knob-dial {
    width: 50px;
    height: 50px;
    cursor: ns-resize;
    touch-action: none;
    border-radius: 50%;
    transition: transform 0.12s ease;
  }

  .knob-dial:hover {
    transform: scale(1.04);
  }

  .knob-dial:active,
  .knob.dragging .knob-dial {
    cursor: grabbing;
  }

  .knob-dial svg {
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  .knob-track {
    fill: none;
    stroke: var(--surface-3);
    stroke-width: 4.5;
    stroke-linecap: round;
  }

  .knob-value {
    fill: none;
    stroke: var(--accent);
    stroke-width: 4.5;
    stroke-linecap: round;
  }

  .knob-pointer {
    stroke: var(--ink);
    stroke-width: 3;
    stroke-linecap: round;
  }

  .knob-cap {
    fill: var(--ink);
    opacity: 0.55;
  }

  .knob-readout {
    font-size: 11.5px;
    color: var(--ink);
    font-weight: 550;
    line-height: 1.5;
    white-space: nowrap;
  }

  .knob-label {
    font-size: 11.5px;
    color: var(--ink-2);
    line-height: 1.3;
    max-width: 96px;
  }
</style>
