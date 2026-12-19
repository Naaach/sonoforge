/** Reproductor de muestras cortas para los ejercicios de escucha (objetivo vs. tu versión). */

let ctx: AudioContext | null = null;
let out: GainNode | null = null;

export async function playSamples(samples: Float32Array<ArrayBuffer>, sampleRate = 44100, volume = 0.75): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    if (!ctx) {
      const w = window as unknown as {
        AudioContext?: typeof AudioContext;
        webkitAudioContext?: typeof AudioContext;
      };
      const Ctor = w.AudioContext ?? w.webkitAudioContext;
      if (!Ctor) return;
      ctx = new Ctor();
      out = ctx.createGain();
      out.gain.value = volume;
      out.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') await ctx.resume();
    const buffer = ctx.createBuffer(1, samples.length, sampleRate);
    buffer.copyToChannel(samples, 0);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(out as GainNode);
    src.start();
  } catch (err) {
    console.warn('No se pudo reproducir la muestra', err);
  }
}
