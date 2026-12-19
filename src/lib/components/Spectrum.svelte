<script lang="ts">
  import { synth } from '../stores/synth.svelte';
  import { settings } from '../stores/settings.svelte';
  import { tr } from '../i18n';
  import { clamp, noteName } from '../audio/params';

  let { height = 120 }: { height?: number } = $props();

  let canvas: HTMLCanvasElement | undefined = $state();
  let box: HTMLDivElement | undefined = $state();

  // Estado del puntero (leído por el bucle de dibujo cada frame; no necesita runes).
  let hoverX: number | null = null;
  let dragging = false;

  const fMin = 20;
  const fMax = 20000;
  const logSpan = Math.log(fMax / fMin);

  function pointerX(e: PointerEvent): number {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    return e.clientX - rect.left;
  }

  function freqAtX(x: number, w: number): number {
    return fMin * Math.pow(fMax / fMin, clamp(x / w, 0, 1));
  }

  function applyCutoff(e: PointerEvent): void {
    const w = (e.currentTarget as HTMLElement).getBoundingClientRect().width;
    const freq = freqAtX(pointerX(e), w);
    synth.setParam('filter.cutoff', Math.round(clamp(freq, fMin, fMax)));
  }

  function onDown(e: PointerEvent): void {
    if (e.button !== 0) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragging = true;
    applyCutoff(e);
  }

  function onMove(e: PointerEvent): void {
    hoverX = pointerX(e);
    if (dragging) applyCutoff(e);
  }

  function onUp(e: PointerEvent): void {
    dragging = false;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
  }

  $effect(() => {
    const el = canvas;
    const container = box;
    if (!el || !container) return;
    const ctx = el.getContext('2d');
    if (!ctx) return;

    const analyser = synth.analyser;
    const data = analyser ? new Float32Array(analyser.frequencyBinCount) : null;
    const sampleRate = analyser ? analyser.context.sampleRate : 44100;
    const fftSize = analyser ? analyser.fftSize : 2048;

    let raf = 0;

    const draw = () => {
      raf = requestAnimationFrame(draw);
      const rect = container.getBoundingClientRect();
      if (rect.width < 8 || rect.height < 8) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = rect.width;
      const h = rect.height;
      const cw = Math.round(w * dpr);
      const ch = Math.round(h * dpr);
      if (el.width !== cw || el.height !== ch) {
        el.width = cw;
        el.height = ch;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const dark = settings.theme === 'dark';
      const color = dark ? '#7cc3cc' : '#3b7d86';
      const gridColor = dark ? 'rgba(207,210,199,0.11)' : 'rgba(39,42,38,0.12)';
      const axisColor = dark ? '#8a9085' : '#6f7368';
      const cursorColor = dark ? '#dcae63' : '#a06a14';

      const xOf = (f: number) => (Math.log(f / fMin) / logSpan) * w;

      // Retícula vertical: 100 Hz · 1 kHz · 10 kHz
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const f of [100, 1000, 10000]) {
        const x = Math.round(xOf(f)) + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      ctx.stroke();

      ctx.fillStyle = axisColor;
      ctx.font = '10px "JetBrains Mono Variable", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText('100', xOf(100), h - 3);
      ctx.fillText('1k', xOf(1000), h - 3);
      ctx.fillText('10k', xOf(10000), h - 3);

      if (analyser && data) {
        analyser.getFloatFrequencyData(data);
        const pts: number[] = [];
        const stepX = 2;

        for (let x = 0; x <= w; x += stepX) {
          const f0 = fMin * Math.pow(fMax / fMin, x / w);
          const f1 = fMin * Math.pow(fMax / fMin, Math.min(1, (x + stepX) / w));
          let b0 = Math.floor((f0 / (sampleRate / 2)) * fftSize);
          let b1 = Math.ceil((f1 / (sampleRate / 2)) * fftSize);
          b0 = Math.max(0, Math.min(data.length - 1, b0));
          b1 = Math.max(b0 + 1, Math.min(data.length, b1));

          let maxDb = -Infinity;
          for (let b = b0; b < b1; b++) {
            if (data[b] > maxDb) maxDb = data[b];
          }

          const norm = Number.isFinite(maxDb) ? Math.max(0, Math.min(1, (maxDb + 90) / 90)) : 0;
          const y = h - 6 - norm * (h - 20);
          pts.push(x, y);
        }

        if (pts.length >= 4) {
          ctx.beginPath();
          ctx.moveTo(0, h);
          for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
          ctx.lineTo(w, h);
          ctx.closePath();
          ctx.fillStyle = color;
          ctx.globalAlpha = 0.17;
          ctx.fill();
          ctx.globalAlpha = 1;

          ctx.beginPath();
          for (let i = 0; i < pts.length; i += 2) {
            if (i === 0) ctx.moveTo(pts[i], pts[i + 1]);
            else ctx.lineTo(pts[i], pts[i + 1]);
          }
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.7;
          ctx.lineJoin = 'round';
          ctx.stroke();
        }
      } else {
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.3;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, h - 8);
        ctx.lineTo(w, h - 8);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Cursor de lectura
      if (hoverX !== null && hoverX >= 0 && hoverX <= w) {
        const x = Math.round(hoverX) + 0.5;
        const freq = freqAtX(hoverX, w);
        const note = noteName(Math.round((12 * Math.log2(freq / 440)) + 69));

        ctx.strokeStyle = cursorColor;
        ctx.globalAlpha = 0.7;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
        ctx.globalAlpha = 1;

        const label = `${Math.round(freq)} Hz · ${note}`;
        ctx.font = '600 11px "JetBrains Mono Variable", ui-monospace, monospace';
        const tw = ctx.measureText(label).width;
        const lx = Math.min(Math.max(4, x - tw / 2), w - tw - 4);
        ctx.fillStyle = cursorColor;
        ctx.fillText(label, lx, 12);
      }
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  });
</script>

<div
  class="spectrum"
  bind:this={box}
  style={`height:${height}px`}
  role="img"
  aria-label={tr('Espectro de la salida; arrastra para mover el cutoff del filtro')}
  title={tr('Pasa el cursor para leer · arrastra para mover el cutoff')}
  onpointerdown={onDown}
  onpointermove={onMove}
  onpointerup={onUp}
  onpointercancel={onUp}
  onpointerleave={() => (hoverX = null)}
>
  <canvas bind:this={canvas} aria-hidden="true"></canvas>
</div>

<style>
  .spectrum {
    position: relative;
    width: 100%;
    overflow: hidden;
    cursor: crosshair;
    touch-action: none;
  }

  canvas {
    width: 100%;
    height: 100%;
    display: block;
  }
</style>
