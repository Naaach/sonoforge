import type { Module } from '../types';
import { clean } from '../patches';

export const m12: Module = {
  id: 'm12',
  n: 12,
  title: 'Diseño de sonido aplicado',
  tagline: 'Recetas para percusión, risers, impactos y texturas hechas desde cero.',
  level: 'experto',
  lessons: [
    {
      id: 'm12-l1',
      title: 'Kick y caja sintéticos',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'triangle', octave: 0, level: 0.22 },
        osc2: { level: 0 },
        noise: { level: 0.85 },
        filter: { type: 'lowpass', cutoff: 4000, q: 1, slope: 12, envAmount: 0.2 },
        ampEnv: { attack: 0.001, decay: 0.16, sustain: 0, release: 0.12 },
        filterEnv: { attack: 0.001, decay: 0.1, sustain: 0, release: 0.1 },
        fx: { delayTime: 0.18, delayFeedback: 0.2, delayMix: 0.05, reverbMix: 0.08, drive: 0.1 }
      }),
      note: 48,
      blocks: [
        {
          t: 'p',
          md: 'Una **caja** (snare) sintética se hace casi siempre con **ruido** filtrado en banda más una pequeña parte tonal. Envolvente muy corta (decay ~0.15 s, sustain 0). El filtro **band-pass** es lo que hace que el ruido suene a caja y no a «shhh».'
        },
        {
          t: 'p',
          md: 'El **kick** es lo contrario: un seno grave con una caída rapidísima. Ya lo montaste en el módulo 7. Con estos dos sonidos ya tienes la base rítmica de cualquier pista.'
        },
        {
          t: 'challenge',
          id: 'ch-12-1',
          title: 'Afinando la caja',
          md: 'El filtro está en low-pass. Cámbialo a **Band-pass** y escucha: el ruido se concentra en una banda y el sonido pasa a sonar como una caja.',
          goal: {
            kind: 'param',
            path: 'filter.type',
            op: 'eq',
            value: 'bandpass',
            label: 'Filtro en band-pass'
          },
          hint: 'Pestaña Filtro → selector «Tipo de filtro» → Band-pass.'
        },
        {
          t: 'quiz',
          id: 'q-12-1',
          q: '¿Qué fuente de sonido es protagonista en una caja (snare) sintética?',
          options: ['El ruido', 'Un seno puro', 'Una onda cuadrada sostenida'],
          answer: 0,
          explain: 'La caja se construye con ruido filtrado (band-pass) y una pequeña parte tonal en el ataque.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm12-l2',
      title: 'Risers: construir tensión',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.25 },
        osc2: { wave: 'sawtooth', octave: 1, detune: 12, level: 0.15 },
        noise: { level: 0.8 },
        filter: { type: 'lowpass', cutoff: 1800, q: 3, slope: 24, envAmount: 0.4 },
        ampEnv: { attack: 0.05, decay: 0.2, sustain: 0.9, release: 0.3 },
        filterEnv: { attack: 0.05, decay: 0.15, sustain: 0.8, release: 0.2 },
        lfo: { wave: 'sine', rate: 5, depth: 0.2, target: 'cutoff' },
        fx: { delayTime: 0.4, delayFeedback: 0.4, delayMix: 0.2, reverbMix: 0.45, drive: 0.05 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Un **riser** es un barrido que sube y crea tensión antes del «drop». Receta: ruido + sierras, **attack largo** en la envolvente de amplitud y, sobre todo, un **attack largo en la envolvente de filtro** con la cantidad al máximo para que el brillo suba poco a poco.'
        },
        {
          t: 'challenge',
          id: 'ch-12-2',
          title: 'Alarga la subida del filtro',
          md: 'Sube el **Attack de la envolvente de filtro** a **1,5 s o más**, mantén la tecla y escucha cómo el brillo asciende durante la nota.',
          goal: {
            kind: 'param',
            path: 'filterEnv.attack',
            op: 'gte',
            value: 1.5,
            label: 'Attack de la envolvente de filtro a 1,5 s o más'
          },
          hint: 'Pestaña Envolvente → «Attack» de la Envolvente de filtro.'
        },
        {
          t: 'quiz',
          id: 'q-12-2',
          q: '¿Qué hace un riser?',
          options: [
            'Un barrido ascendente que aumenta la tensión antes de un cambio',
            'Un golpe grave para terminar una frase',
            'Un sonido estático de fondo'
          ],
          answer: 0,
          explain: 'El riser asciende (en brillo, tono o ruido) y genera expectativa antes de un drop o una sección nueva.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm12-l3',
      title: 'Texturas y atmósferas',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', octave: 0, detune: -7, level: 0.5 },
        osc2: { wave: 'triangle', octave: 0, detune: 7, level: 0.5 },
        sub: { level: 0.2 },
        noise: { level: 0.12 },
        filter: { type: 'lowpass', cutoff: 900, q: 1, slope: 24, envAmount: 0.2 },
        ampEnv: { attack: 0.5, decay: 0.8, sustain: 0.8, release: 1.6 },
        filterEnv: { attack: 0.8, decay: 0.6, sustain: 0.6, release: 0.9 },
        lfo: { wave: 'sine', rate: 0.2, depth: 0.25, target: 'cutoff' },
        fx: { delayTime: 0.45, delayFeedback: 0.4, delayMix: 0.2, reverbMix: 0.5, drive: 0 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Una **textura** es un sonido que no busca ritmo ni melodía: busca sensación de espacio. Mezcla osciladores desafinados, ruido muy suave, un filtro con movimiento lento (LFO al cutoff) y una **reverb generosa**. El release largo hace que se funda con la siguiente nota.'
        },
        {
          t: 'challenge',
          id: 'ch-12-3',
          title: 'Alarga la cola de la textura',
          md: 'Sube el **Release de la envolvente de amplitud** a **2 s o más**. La textura se quedará flotando mucho después de soltar la tecla.',
          goal: {
            kind: 'param',
            path: 'ampEnv.release',
            op: 'gte',
            value: 2,
            label: 'Release de amplitud a 2 s o más'
          },
          hint: 'Pestaña Envolvente → «Release» de la Envolvente de amplitud.'
        },
        {
          t: 'quiz',
          id: 'q-12-3',
          q: '¿Qué ajuste da a una textura su sensación de «espacio»?',
          options: [
            'Reverb generosa y release largo',
            'Ataque inmediato y sustain 0',
            'Pendiente de filtro de 12 dB'
          ],
          answer: 0,
          explain: 'La reverb crea el espacio y el release largo hace que el sonido se disuelva suavemente.'
        }
      ],
      sources: ['sos']
    }
  ]
};
