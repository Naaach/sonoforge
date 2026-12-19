/**
 * FFT radix-2 propia (sin dependencias) + extracción de características
 * de audio para la validación de ejercicios "replica el sonido".
 * Funciones puras: se pueden testear en Node sin Web Audio.
 */

export function hannWindow(n: number, i: number): number {
  if (n <= 1) return 1;
  return 0.5 * (1 - Math.cos((2 * Math.PI * i) / (n - 1)));
}

/**
 * Magnitudes del espectro de una trama de longitud potencia de 2.
 * Devuelve solo las frecuencias positivas (n/2).
 */
export function fftMagnitudes(frame: Float32Array): Float32Array {
  const n = frame.length;
  if (n < 2 || (n & (n - 1)) !== 0) {
    throw new Error('fftMagnitudes: la longitud de la trama debe ser una potencia de 2');
  }
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  for (let i = 0; i < n; i++) re[i] = frame[i] * hannWindow(n, i);

  // Bit reversal
  let j = 0;
  for (let i = 0; i < n; i++) {
    if (i < j) {
      const tr = re[i];
      re[i] = re[j];
      re[j] = tr;
      const ti = im[i];
      im[i] = im[j];
      im[j] = ti;
    }
    let m = n >> 1;
    while (m >= 1 && j >= m) {
      j -= m;
      m >>= 1;
    }
    j += m;
  }

  // Cooley-Tukey
  for (let size = 2; size <= n; size <<= 1) {
    const half = size >> 1;
    const step = (2 * Math.PI) / size;
    for (let i = 0; i < n; i += size) {
      for (let k = 0; k < half; k++) {
        const angle = -step * k;
        const c = Math.cos(angle);
        const s = Math.sin(angle);
        const a = i + k;
        const b = a + half;
        const tr = re[b] * c - im[b] * s;
        const ti = re[b] * s + im[b] * c;
        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
      }
    }
  }

  const out = new Float32Array(n >> 1);
  const scale = 2 / n;
  for (let i = 0; i < out.length; i++) {
    out[i] = Math.hypot(re[i], im[i]) * scale;
  }
  return out;
}

export interface AudioFeatures {
  /** Centroide espectral en Hz (brillo). */
  centroid: number;
  /** Fracción de energía por encima de ~2 kHz. */
  highRatio: number;
  /** Fracción de energía por debajo de ~250 Hz. */
  lowRatio: number;
  /** Tiempo hasta el 80 % del pico de amplitud (ms). */
  attackMs: number;
  /** Tiempo desde el note-off hasta caer al 5 % del pico (ms). */
  releaseMs: number;
  /** RMS máximo (0..1). */
  rms: number;
}

function rmsOf(samples: Float32Array, start: number, size: number): number {
  const end = Math.min(samples.length, start + size);
  if (end <= start) return 0;
  let sum = 0;
  for (let i = start; i < end; i++) sum += samples[i] * samples[i];
  return Math.sqrt(sum / (end - start));
}

/**
 * Extrae características de un buffer mono.
 * @param samples muestras mono (ya mezcladas)
 * @param sampleRate Hz
 * @param holdSeconds instante en que se soltó la nota (para medir el release)
 */
export function extractFeatures(samples: Float32Array, sampleRate: number, holdSeconds: number): AudioFeatures {
  const frame = 1024;
  const hop = 512;
  const count = Math.max(1, Math.floor((samples.length - frame) / hop) + 1);
  const rms: number[] = [];
  for (let f = 0; f < count; f++) rms.push(rmsOf(samples, f * hop, frame));

  let peakIdx = 0;
  let peak = 0;
  for (let i = 0; i < rms.length; i++) {
    if (rms[i] > peak) {
      peak = rms[i];
      peakIdx = i;
    }
  }
  const peakTime = (peakIdx * hop) / sampleRate;

  // Ataque: primer instante en alcanzar 80 % del pico
  let attackMs = peakTime * 1000;
  const target80 = peak * 0.8;
  for (let i = 0; i <= peakIdx; i++) {
    if (rms[i] >= target80) {
      attackMs = ((i * hop) / sampleRate) * 1000;
      break;
    }
  }

  // Release: después de holdSeconds, primer frame por debajo del 5 % del pico
  let releaseMs = Math.max(0, ((samples.length / sampleRate) - holdSeconds) * 1000);
  if (peak > 0) {
    const holdIdx = Math.floor((holdSeconds * sampleRate) / hop);
    for (let i = Math.max(holdIdx, peakIdx); i < rms.length; i++) {
      if (rms[i] < peak * 0.05) {
        releaseMs = Math.max(0, ((i * hop) / sampleRate - holdSeconds) * 1000);
        break;
      }
    }
  }

  // Espectro en el entorno del pico (ventana de 4096 centrada en el pico)
  const nfft = 4096;
  let start = Math.max(0, Math.floor(peakTime * sampleRate) - Math.floor(nfft * 0.3));
  start = Math.min(start, Math.max(0, samples.length - nfft));
  const win = new Float32Array(nfft);
  for (let i = 0; i < nfft; i++) {
    const idx = start + i;
    win[i] = idx < samples.length ? samples[idx] : 0;
  }
  const mags = fftMagnitudes(win);
  const binHz = sampleRate / nfft;

  let centroidNum = 0;
  let centroidDen = 0;
  let energy = 0;
  let highEnergy = 0;
  let lowEnergy = 0;

  for (let i = 1; i < mags.length; i++) {
    const f = i * binHz;
    if (f < 20 || f > Math.min(18000, sampleRate / 2)) continue;
    const m = mags[i];
    centroidNum += f * m;
    centroidDen += m;
    const e = m * m;
    energy += e;
    if (f > 2000) highEnergy += e;
    if (f < 250) lowEnergy += e;
  }

  const centroid = centroidDen > 0 ? centroidNum / centroidDen : 0;
  const highRatio = energy > 0 ? highEnergy / energy : 0;
  const lowRatio = energy > 0 ? lowEnergy / energy : 0;

  return {
    centroid,
    highRatio,
    lowRatio,
    attackMs,
    releaseMs,
    rms: peak
  };
}

export interface MatchItem {
  key: 'centroid' | 'highRatio' | 'attackMs' | 'releaseMs';
  label: string;
  current: number;
  target: number;
  /** 0..1 */
  score: number;
  hint: string;
}

export interface MatchResult {
  /** 0..100 */
  score: number;
  items: MatchItem[];
}

function logCloseness(a: number, b: number, sensitivity: number): number {
  const eps = 1e-6;
  const d = Math.abs(Math.log2((Math.max(a, eps) + eps) / (Math.max(b, eps) + eps)));
  return Math.exp(-d / sensitivity);
}

function ratioCloseness(a: number, b: number, sensitivity = 0.28): number {
  return Math.exp(-Math.abs(a - b) / sensitivity);
}

/**
 * Compara dos conjuntos de características y devuelve una puntuación
 * ponderada 0..100 con pistas concretas para el estudiante.
 */
export function compareFeatures(current: AudioFeatures, target: AudioFeatures): MatchResult {
  const items: MatchItem[] = [];

  {
    const score = logCloseness(current.centroid, target.centroid, 0.38);
    let hint = 'Tu brillo está muy cerca del objetivo.';
    if (current.centroid < target.centroid * 0.82) {
      hint = 'Tu sonido es más oscuro que el objetivo: sube el cutoff o abre el filtro.';
    } else if (current.centroid > target.centroid * 1.22) {
      hint = 'Tu sonido es más brillante que el objetivo: baja el cutoff o ciérralo.';
    }
    items.push({ key: 'centroid', label: 'Brillo (centroide)', current: current.centroid, target: target.centroid, score, hint });
  }

  {
    const score = ratioCloseness(current.highRatio, target.highRatio);
    let hint = 'La proporción de agudos coincide.';
    if (current.highRatio < target.highRatio - 0.06) {
      hint = 'Faltan agudos: abre el filtro (cutoff más alto) o añade una onda más brillante.';
    } else if (current.highRatio > target.highRatio + 0.06) {
      hint = 'Sobran agudos: cierra el filtro o baja el nivel de la onda brillante.';
    }
    items.push({ key: 'highRatio', label: 'Energía aguda', current: current.highRatio, target: target.highRatio, score, hint });
  }

  {
    const score = logCloseness(current.attackMs, target.attackMs, 0.55);
    let hint = 'El ataque encaja.';
    if (current.attackMs > target.attackMs * 1.25) {
      hint = 'Tu ataque es más lento que el objetivo: baja el Attack de la envolvente.';
    } else if (current.attackMs < target.attackMs * 0.8) {
      hint = 'Tu ataque es más rápido que el objetivo: sube el Attack (o el Decay, si el pico es inmediato).';
    }
    items.push({ key: 'attackMs', label: 'Ataque', current: current.attackMs, target: target.attackMs, score, hint });
  }

  {
    const score = logCloseness(current.releaseMs, target.releaseMs, 0.55);
    let hint = 'La cola encaja.';
    if (current.releaseMs > target.releaseMs * 1.25) {
      hint = 'Tu cola es más larga que el objetivo: baja el Release.';
    } else if (current.releaseMs < target.releaseMs * 0.8) {
      hint = 'Tu cola es más corta que el objetivo: sube el Release.';
    }
    items.push({ key: 'releaseMs', label: 'Cola (release)', current: current.releaseMs, target: target.releaseMs, score, hint });
  }

  const weights: Record<MatchItem['key'], number> = {
    centroid: 0.35,
    highRatio: 0.25,
    attackMs: 0.2,
    releaseMs: 0.2
  };
  let total = 0;
  let weightSum = 0;
  for (const it of items) {
    total += it.score * weights[it.key];
    weightSum += weights[it.key];
  }
  return { score: Math.round((total / weightSum) * 100), items };
}
