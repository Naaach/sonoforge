import type { Locale } from '../stores/locale.svelte';

interface Lang {
  /** Nombre que se muestra. */
  term: string;
  /** Definición corta (tooltip y glosario). */
  def: string;
  /** Palabras del texto que activan el tooltip (por defecto, solo `term`). */
  match?: string[];
}
export interface GlossaryEntry {
  id: string;
  es: Lang;
  en: Lang;
}

export const GLOSSARY: GlossaryEntry[] = [
  {
    id: 'frecuencia',
    es: { term: 'Frecuencia', def: 'Cuántas veces por segundo vibra una onda, medida en hercios (Hz). A más frecuencia, sonido más agudo.', match: ['frecuencia', 'frecuencias', 'hercios'] },
    en: { term: 'Frequency', def: 'How many times per second a wave vibrates, measured in hertz (Hz). Higher frequency means a higher pitch.', match: ['frequency', 'frequencies', 'hertz'] }
  },
  {
    id: 'amplitud',
    es: { term: 'Amplitud', def: 'La altura de la onda: determina cuánto volumen tiene el sonido.', match: ['amplitud'] },
    en: { term: 'Amplitude', def: 'The height of the wave: it sets how loud the sound is.', match: ['amplitude'] }
  },
  {
    id: 'timbre',
    es: { term: 'Timbre', def: 'El “color” de un sonido: lo que distingue un piano de una flauta tocando la misma nota. Depende de los armónicos que lo componen.' },
    en: { term: 'Timbre', def: 'The “colour” of a sound: what tells a piano from a flute playing the same note. It depends on the harmonics that make it up.' }
  },
  {
    id: 'oscilador',
    es: { term: 'Oscilador', def: 'La fuente del sonido en un sintetizador: genera una onda que se repite a la frecuencia de la nota.', match: ['oscilador', 'osciladores'] },
    en: { term: 'Oscillator', def: 'The sound source of a synthesizer: it generates a wave that repeats at the note’s frequency.', match: ['oscillator', 'oscillators'] }
  },
  {
    id: 'seno',
    es: { term: 'Onda seno', def: 'La onda más pura: solo tiene la fundamental, sin armónicos. Suena suave y redonda.', match: ['onda seno', 'seno'] },
    en: { term: 'Sine wave', def: 'The purest wave: only the fundamental, no harmonics. It sounds soft and round.', match: ['sine wave', 'sine'] }
  },
  {
    id: 'sierra',
    es: { term: 'Onda de sierra', def: 'Onda con todos los armónicos (pares e impares). Suena brillante y rica; ideal para bajos y leads.', match: ['sierra'] },
    en: { term: 'Sawtooth wave', def: 'A wave with all harmonics (even and odd). Bright and rich; great for basses and leads.', match: ['sawtooth', 'saw'] }
  },
  {
    id: 'cuadrada',
    es: { term: 'Onda cuadrada', def: 'Onda con solo armónicos impares. Suena hueca, como un clarinete o un sonido de videojuego clásico.', match: ['cuadrada'] },
    en: { term: 'Square wave', def: 'A wave with only odd harmonics. Sounds hollow, like a clarinet or a classic video-game tone.', match: ['square'] }
  },
  {
    id: 'triangulo',
    es: { term: 'Onda triangular', def: 'Como la cuadrada pero con armónicos mucho más débiles: suena suave, entre el seno y la cuadrada.', match: ['triángulo', 'triangular'] },
    en: { term: 'Triangle wave', def: 'Like the square wave but with much weaker harmonics: soft, between sine and square.', match: ['triangle'] }
  },
  {
    id: 'fundamental',
    es: { term: 'Fundamental', def: 'La frecuencia más baja de un sonido: define la nota que oímos.', match: ['fundamental'] },
    en: { term: 'Fundamental', def: 'The lowest frequency of a sound: it defines the note we hear.', match: ['fundamental'] }
  },
  {
    id: 'armonico',
    es: { term: 'Armónico / parcial', def: 'Cada una de las frecuencias que componen un sonido. Un armónico es un múltiplo entero de la fundamental (2f, 3f…); si no lo es, es inarmónico.', match: ['armónicos', 'armónico', 'parciales', 'parcial', 'inarmónico', 'serie armónica'] },
    en: { term: 'Harmonic / partial', def: 'Each of the frequencies a sound is made of. A harmonic is an integer multiple of the fundamental (2f, 3f…); if it isn’t, it is inharmonic.', match: ['harmonics', 'harmonic', 'partials', 'partial', 'inharmonic', 'harmonic series'] }
  },
  {
    id: 'espectro',
    es: { term: 'Espectro', def: 'El retrato de un sonido: muestra cuánta energía hay en cada frecuencia. Los picos son los armónicos.', match: ['espectro', 'analizador de espectro'] },
    en: { term: 'Spectrum', def: 'A portrait of a sound: how much energy sits at each frequency. The peaks are the harmonics.', match: ['spectrum', 'spectrum analyzer'] }
  },
  {
    id: 'filtro',
    es: { term: 'Filtro', def: 'Deja pasar unas frecuencias y atenúa otras. Es la herramienta principal para esculpir el brillo de un sonido.', match: ['filtro', 'filtros'] },
    en: { term: 'Filter', def: 'Lets some frequencies through and attenuates others. The main tool for shaping a sound’s brightness.', match: ['filter', 'filters'] }
  },
  {
    id: 'lowpass',
    es: { term: 'Paso bajo (low-pass)', def: 'Filtro que deja pasar los graves y recorta los agudos. Es el más usado: vuelve el sonido más oscuro y suave.', match: ['low-pass'] },
    en: { term: 'Low-pass', def: 'A filter that lets lows through and cuts highs. The most common one: it makes a sound darker and softer.', match: ['low-pass'] }
  },
  {
    id: 'highpass',
    es: { term: 'Paso alto (high-pass)', def: 'Filtro que deja pasar los agudos y recorta los graves. Útil para quitar peso o hacer sonidos finos.', match: ['high-pass'] },
    en: { term: 'High-pass', def: 'A filter that lets highs through and cuts lows. Useful to remove weight or make thin sounds.', match: ['high-pass'] }
  },
  {
    id: 'bandpass',
    es: { term: 'Paso banda (band-pass)', def: 'Filtro que solo deja pasar una franja de frecuencias alrededor del cutoff. Suena “nasal” o de teléfono.', match: ['band-pass'] },
    en: { term: 'Band-pass', def: 'A filter that only lets a band of frequencies around the cutoff through. Sounds “nasal” or telephone-like.', match: ['band-pass'] }
  },
  {
    id: 'cutoff',
    es: { term: 'Cutoff (frecuencia de corte)', def: 'La frecuencia a partir de la cual el filtro empieza a actuar. Bajarlo oscurece el sonido; subirlo lo abre.', match: ['cutoff', 'frecuencia de corte'] },
    en: { term: 'Cutoff', def: 'The frequency where the filter starts to act. Lowering it darkens the sound; raising it opens it up.', match: ['cutoff'] }
  },
  {
    id: 'resonancia',
    es: { term: 'Resonancia', def: 'Refuerza las frecuencias justo alrededor del cutoff. Con mucha, el filtro “silba” y el sonido se vuelve más vocal.', match: ['resonancia'] },
    en: { term: 'Resonance', def: 'Boosts the frequencies right around the cutoff. With a lot of it the filter “whistles” and the sound becomes more vocal.', match: ['resonance'] }
  },
  {
    id: 'envolvente',
    es: { term: 'Envolvente', def: 'Cómo cambia algo (volumen, filtro…) desde que pulsas la tecla hasta que la sueltas. Se describe con Attack, Decay, Sustain y Release.', match: ['envolvente', 'envolventes'] },
    en: { term: 'Envelope', def: 'How something (volume, filter…) changes from the moment you press a key until you release it. Described by Attack, Decay, Sustain and Release.', match: ['envelope', 'envelopes'] }
  },
  {
    id: 'attack',
    es: { term: 'Attack (ataque)', def: 'Tiempo que tarda el sonido en llegar a su máximo al pulsar. Corto: percusivo. Largo: suave, como un pad.', match: ['attack', 'ataque'] },
    en: { term: 'Attack', def: 'Time the sound takes to reach its peak after pressing. Short: percussive. Long: soft, like a pad.', match: ['attack'] }
  },
  {
    id: 'decay',
    es: { term: 'Decay', def: 'Tiempo que tarda en bajar desde el máximo hasta el nivel de sustain.', match: ['decay'] },
    en: { term: 'Decay', def: 'Time it takes to fall from the peak to the sustain level.', match: ['decay'] }
  },
  {
    id: 'sustain',
    es: { term: 'Sustain', def: 'El nivel (no el tiempo) que se mantiene mientras sigues pulsando la tecla.', match: ['sustain'] },
    en: { term: 'Sustain', def: 'The level (not a time) held while you keep the key pressed.', match: ['sustain'] }
  },
  {
    id: 'release',
    es: { term: 'Release', def: 'Tiempo que tarda el sonido en apagarse después de soltar la tecla.', match: ['release'] },
    en: { term: 'Release', def: 'Time the sound takes to fade out after you let go of the key.', match: ['release'] }
  },
  {
    id: 'lfo',
    es: { term: 'LFO', def: 'Oscilador de baja frecuencia: no se oye como nota, sino que mueve otro parámetro (tono, corte o volumen) de forma periódica.', match: ['LFO'] },
    en: { term: 'LFO', def: 'Low-frequency oscillator: you don’t hear it as a note; it moves another parameter (pitch, cutoff or volume) periodically.', match: ['LFO'] }
  },
  {
    id: 'vibrato',
    es: { term: 'Vibrato / trémolo', def: 'Vibrato: la altura de la nota oscila suavemente. Trémolo: lo que oscila es el volumen.', match: ['vibrato', 'trémolo'] },
    en: { term: 'Vibrato / tremolo', def: 'Vibrato: the pitch wobbles gently. Tremolo: the volume wobbles.', match: ['vibrato', 'tremolo'] }
  },
  {
    id: 'fm',
    es: { term: 'Síntesis FM', def: 'Un oscilador (modulador) hace vibrar la frecuencia de otro (portadora). Crea timbres metálicos y complejos con poco esfuerzo.', match: ['síntesis FM', 'FM', 'portadora', 'modulador'] },
    en: { term: 'FM synthesis', def: 'One oscillator (modulator) makes another’s (carrier) frequency vibrate. It creates metallic, complex timbres cheaply.', match: ['FM synthesis', 'FM', 'carrier', 'modulator'] }
  },
  {
    id: 'detune',
    es: { term: 'Detune', def: 'Desafinar ligeramente un oscilador respecto a otro. Al sonar juntos “baten” y el sonido se vuelve más ancho y vivo.', match: ['detune', 'batido'] },
    en: { term: 'Detune', def: 'Slightly mistuning one oscillator against another. Played together they “beat” and the sound gets wider and livelier.', match: ['detune', 'beating'] }
  },
  {
    id: 'ruido',
    es: { term: 'Ruido blanco', def: 'Todas las frecuencias a la vez con la misma energía. Sirve para sonidos de aire, platos y percusión.', match: ['ruido blanco', 'ruido'] },
    en: { term: 'White noise', def: 'All frequencies at once with equal energy. Used for air, hi-hats and percussion.', match: ['white noise', 'noise'] }
  },
  {
    id: 'octava',
    es: { term: 'Octava', def: 'Intervalo entre una nota y otra con el doble de frecuencia: suena “la misma nota” más aguda.', match: ['octava', 'octavas'] },
    en: { term: 'Octave', def: 'The interval between a note and one with double its frequency: the “same note”, higher.', match: ['octave', 'octaves'] }
  },
  {
    id: 'glide',
    es: { term: 'Glide (portamento)', def: 'La nota se desliza desde la anterior hasta la nueva en vez de saltar.', match: ['glide', 'portamento'] },
    en: { term: 'Glide (portamento)', def: 'The pitch slides from the previous note to the new one instead of jumping.', match: ['glide', 'portamento'] }
  },
  {
    id: 'velocity',
    es: { term: 'Velocity', def: 'La fuerza con la que pulsas una tecla MIDI (0–127). Puede controlar volumen, brillo, etc.', match: ['velocity'] },
    en: { term: 'Velocity', def: 'How hard you press a MIDI key (0–127). It can control volume, brightness, etc.', match: ['velocity'] }
  },
  {
    id: 'pitchbend',
    es: { term: 'Pitch bend', def: 'La rueda o palanca del teclado que sube o baja la afinación de las notas mientras suenan.', match: ['pitch bend'] },
    en: { term: 'Pitch bend', def: 'The keyboard wheel or lever that raises or lowers the pitch of sounding notes.', match: ['pitch bend'] }
  },
  {
    id: 'midi',
    es: { term: 'MIDI', def: 'Protocolo que envía qué nota pulsas, con qué fuerza y qué mandos mueves. No transporta audio, solo instrucciones.', match: ['MIDI'] },
    en: { term: 'MIDI', def: 'A protocol that sends which note you press, how hard and which knobs you move. It carries no audio, only instructions.', match: ['MIDI'] }
  },
  {
    id: 'drive',
    es: { term: 'Drive', def: 'Distorsión suave que añade armónicos y “calidez” saturando la señal.', match: ['drive'] },
    en: { term: 'Drive', def: 'Soft distortion that adds harmonics and “warmth” by saturating the signal.', match: ['drive'] }
  },
  {
    id: 'delay',
    es: { term: 'Delay', def: 'Eco: repite el sonido tras un tiempo. El feedback controla cuántas repeticiones se oyen.', match: ['delay', 'feedback'] },
    en: { term: 'Delay', def: 'Echo: repeats the sound after a time. Feedback sets how many repeats you hear.', match: ['delay', 'feedback'] }
  },
  {
    id: 'reverb',
    es: { term: 'Reverb', def: 'Simula el rebote del sonido en una sala: da sensación de espacio.', match: ['reverb'] },
    en: { term: 'Reverb', def: 'Simulates sound bouncing around a room: it gives a sense of space.', match: ['reverb'] }
  },
  {
    id: 'sub',
    es: { term: 'Sub', def: 'Oscilador extra una octava por debajo que añade peso en los graves.', match: ['sub'] },
    en: { term: 'Sub', def: 'An extra oscillator one octave below that adds low-end weight.', match: ['sub'] }
  },
  {
    id: 'secuenciador',
    es: { term: 'Secuenciador', def: 'Reproduce una secuencia de notas en pasos, en bucle y a un tempo, sin que tengas que tocarlas.', match: ['secuenciador'] },
    en: { term: 'Sequencer', def: 'Plays a sequence of notes in steps, looped at a tempo, without you playing them.', match: ['sequencer'] }
  }
];

export const GLOSSARY_BY_ID = new Map(GLOSSARY.map((e) => [e.id, e]));

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const cache = new Map<Locale, { re: RegExp; ids: Map<string, string> }>();

function matcher(loc: Locale) {
  let m = cache.get(loc);
  if (!m) {
    const ids = new Map<string, string>();
    for (const e of GLOSSARY) for (const w of e[loc].match ?? [e[loc].term]) ids.set(w.toLowerCase(), e.id);
    const words = [...ids.keys()].sort((a, b) => b.length - a.length).map(esc);
    m = { re: new RegExp(`(?<![\\p{L}\\p{N}-])(${words.join('|')})(?![\\p{L}\\p{N}-])`, 'giu'), ids };
    cache.set(loc, m);
  }
  return m;
}

/**
 * Envuelve en `<span class="gl">` la primera aparición de cada término en un HTML ya escapado.
 * No toca etiquetas ni `<code>` / `<strong>`-anidados dentro de atributos.
 */
export function linkGlossary(html: string, loc: Locale): string {
  const { re, ids } = matcher(loc);
  const seen = new Set<string>();
  let inCode = false;
  return html
    .split(/(<[^>]+>)/)
    .map((part) => {
      if (part.startsWith('<')) {
        if (part === '<code>') inCode = true;
        else if (part === '</code>') inCode = false;
        return part;
      }
      if (inCode) return part;
      return part.replace(re, (w) => {
        const id = ids.get(w.toLowerCase())!;
        if (seen.has(id)) return w;
        seen.add(id);
        return `<span class="gl" data-gl="${id}" tabindex="0">${w}</span>`;
      });
    })
    .join('');
}
