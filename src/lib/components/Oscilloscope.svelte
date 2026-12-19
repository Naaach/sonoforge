<script lang="ts">
  import { midiToFreq, noteName, type OscWave } from '../audio/params';
  import { synth } from '../stores/synth.svelte';
  import { settings } from '../stores/settings.svelte';
  import { onMount } from 'svelte';

  let { height = 120 }: { height?: number } = $props();

  let canvas: HTMLCanvasElement | undefined = $state();
  let box: HTMLDivElement | undefined = $state();

  // Desplazamiento de fase (en ciclos de la fundamental). Se anima despacio.
  let phase = 0;
  let reduceMotion = false;
  let lastTime = 0;

  function waveValue(wave: OscWave, phase: number): number {
    // phase ∈ [0,1)
    switch (wave) {
      case 'sine':
        return Math.sin(2 * Math.PI * phase);
      case 'triangle':
        return (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * phase));
      case 'sawtooth':
        return 2 * phase - 1;
      case 'square':
        return phase < 0.5 ? 1 : -1;
    }
  }

  const frac = (x: number): number => ((x % 1) + 1) % 1;

  onMount(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reduceMotion = mq.matches;
    const onChange = () => (reduceMotion = mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  });

  $effect(() => {
    const el = canvas;
    const container = box;
    if (!el || !container) return;
    const ctx = el.getContext('2d');
    if (!ctx) return;

    let raf = 0;

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const rect = container.getBoundingClientRect();
      if (rect.width < 8 || rect.height < 8) return;

      const dt = lastTime ? Math.min(0.1, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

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
      const waveColor = dark ? '#8fd1a9' : '#2e6a56';
      const gridColor = dark ? 'rgba(207,210,199,0.11)' : 'rgba(39,42,38,0.12)';

      // Retícula
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 1; i < 4; i++) {
        const y = (h * i) / 4 + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      const p = synth.params;
      const note = synth.lastNote ?? 69;
      const fund = midiToFreq(note);
      const playing = synth.activeNotes.length > 0;

      // La onda se desliza despacio; más calmada en reposo, más viva al tocar.
      if (!reduceMotion) {
        phase += dt * (playing ? 0.5 : 0.22);
      }

      const oscs = [
        { wave: p.osc1.wave, ratio: Math.pow(2, p.osc1.octave) * Math.pow(2, p.osc1.detune / 1200), level: p.osc1.level },
        { wave: p.osc2.wave, ratio: Math.pow(2, p.osc2.octave) * Math.pow(2, p.osc2.detune / 1200), level: p.osc2.level },
        { wave: 'sine' as OscWave, ratio: 0.5, level: p.sub.level }
      ].filter((o) => o.level > 0.001);

      const cycles = 2;
      const N = 320;
      const samples = new Float32Array(N);
      let peak = 0;

      for (let i = 0; i < N; i++) {
        const u = (i / (N - 1)) * cycles;
        let v = 0;
        for (const o of oscs) {
          v += o.level * waveValue(o.wave, frac(phase * o.ratio + u * o.ratio));
        }
        samples[i] = v;
        const a = Math.abs(v);
        if (a > peak) peak = a;
      }

      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      if (peak > 0) {
        const amp = (h / 2 - 7) / peak;
        const trace = () => {
          ctx.beginPath();
          for (let i = 0; i < N; i++) {
            const x = (i / (N - 1)) * w;
            const y = h / 2 - samples[i] * amp;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
        };

        // Halo suave + trazo nítido
        ctx.strokeStyle = waveColor;
        ctx.globalAlpha = playing ? 0.22 : 0.12;
        ctx.lineWidth = 7;
        trace();
        ctx.stroke();

        ctx.globalAlpha = playing ? 1 : 0.62;
        ctx.lineWidth = 1.9;
        trace();
        ctx.stroke();
        ctx.globalAlpha = 1;
      } else {
        const mid = h / 2 + 0.5;
        ctx.strokeStyle = waveColor;
        ctx.globalAlpha = 0.4;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, mid);
        ctx.lineTo(w, mid);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Marca de disparo (izquierda): la onda entra por aquí.
      ctx.strokeStyle = dark ? 'rgba(207,210,199,0.35)' : 'rgba(39,42,38,0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0.5, 0);
      ctx.lineTo(0.5, h);
      ctx.stroke();
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  });
</script>

<div class="scope" bind:this={box} style={`height:${height}px`}>
  <canvas bind:this={canvas} aria-hidden="true"></canvas>
  <span class="scope-note mono">
    {noteName(synth.lastNote ?? 69)} · {Math.round(midiToFreq(synth.lastNote ?? 69))} Hz
  </span>
</div>

<style>
  .scope {
    position: relative;
    width: 100%;
    overflow: hidden;
  }

  canvas {
    width: 100%;
    height: 100%;
    display: block;
  }

  .scope-note {
    position: absolute;
    top: 5px;
    right: 8px;
    font-size: 10px;
    color: var(--ink-3);
    letter-spacing: 0.01em;
    pointer-events: none;
  }
</style>
