import type { Source } from './types';

/**
 * Catálogo de fuentes contrastadas. Cada lección cita las que respaldan
 * sus afirmaciones técnicas.
 */
export const SOURCES: Record<string, Source> = {
  roads: {
    id: 'roads',
    author: 'Curtis Roads',
    title: 'The Computer Music Tutorial',
    year: 1996,
    url: 'https://mitpress.mit.edu/9780262680820/the-computer-music-tutorial/',
    note: 'Tratado de referencia sobre síntesis, análisis y música por ordenador.'
  },
  puckette: {
    id: 'puckette',
    author: 'Miller Puckette',
    title: 'The Theory and Technique of Electronic Music',
    year: 2007,
    url: 'http://msp.ucsd.edu/techniques.htm',
    note: 'Libro libre de teoría de señales, síntesis y modulación.'
  },
  smith: {
    id: 'smith',
    author: 'Julius O. Smith III',
    title: 'Mathematics of the Discrete Fourier Transform',
    year: 2007,
    url: 'https://ccrma.stanford.edu/~jos/mdft/',
    note: 'Fundamentos matemáticos de la FFT y el análisis espectral.'
  },
  sos: {
    id: 'sos',
    author: 'Gordon Reid',
    title: 'Synth Secrets',
    year: '1999–2004',
    url: 'https://www.soundonsound.com/techniques/synth-secrets',
    note: 'Serie de referencia sobre síntesis y diseño de sonido.'
  },
  ableton: {
    id: 'ableton',
    author: 'Ableton',
    title: 'Learning Synths',
    url: 'https://learningsynths.ableton.com',
    note: 'Recurso interactivo para explorar la síntesis.'
  },
  chowning: {
    id: 'chowning',
    author: 'John Chowning',
    title: 'The Synthesis of Complex Audio Spectra by Means of Frequency Modulation',
    year: 1973,
    note: 'Artículo fundacional de la síntesis FM (Journal of the Audio Engineering Society).'
  },
  webaudio: {
    id: 'webaudio',
    author: 'W3C',
    title: 'Web Audio API',
    url: 'https://www.w3.org/TR/webaudio/',
    note: 'Especificación del motor de audio del navegador.'
  },
  webmidi: {
    id: 'webmidi',
    author: 'W3C',
    title: 'Web MIDI API',
    url: 'https://www.w3.org/TR/webmidi/',
    note: 'Especificación de acceso a dispositivos MIDI.'
  },
  mdn: {
    id: 'mdn',
    author: 'MDN Web Docs',
    title: 'Web Audio API',
    url: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API',
    note: 'Documentación práctica de la API.'
  },
  akai: {
    id: 'akai',
    author: 'Akai Professional',
    title: 'MPK mini mk3 — Frequently Asked Questions',
    url: 'https://support.akaipro.com/en/support/solutions/articles/69000798861-akai-pro-mpk-mini-mk3-frequently-asked-questions',
    note: 'Comportamiento oficial del controlador (pads, CC, Full Level, Note Repeat…).'
  }
};

export function getSources(ids: string[] | undefined): Source[] {
  if (!ids) return [];
  return ids.map((id) => SOURCES[id]).filter(Boolean);
}
