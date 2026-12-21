import type { Module } from '../types';
import { clean } from '../patches';

export const m11: Module = {
  id: 'm11',
  n: 11,
  title: 'Efectos',
  tagline: 'Delay, reverberación y saturación: espacio y carácter para tus sonidos.',
  level: 'intermedio',
  lessons: [
    {
      id: 'm11-l1',
      title: 'Delay: el eco',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'triangle', octave: 1, level: 0.6 },
        osc2: { wave: 'sine', octave: 0, level: 0.4 },
        filter: { type: 'lowpass', cutoff: 4200, q: 2, slope: 24, envAmount: 0.2 },
        ampEnv: { attack: 0.002, decay: 0.16, sustain: 0, release: 0.22 },
        filterEnv: { attack: 0.002, decay: 0.12, sustain: 0, release: 0.15 },
        fx: { delayTime: 0.28, delayFeedback: 0.35, delayMix: 0, reverbMix: 0, drive: 0 }
      }),
      note: 72,
      blocks: [
        {
          t: 'p',
          md: 'El **delay** repite el sonido tras un tiempo. El **tiempo** fija el retardo entre ecos; el **feedback** cuánta señal se realimenta (cuántas repeticiones y cuánto duran); la **mezcla** cuánto efecto oyes frente al sonido seco.'
        },
        {
          t: 'challenge',
          id: 'ch-11-1',
          title: 'Dale eco a un pluck',
          md: 'Sube la **mezcla de Delay** al **30 % o más** y toca. El pluck empieza a repetirse con un ritmo cada vez más tenue.',
          goal: {
            kind: 'param',
            path: 'fx.delayMix',
            op: 'gte',
            value: 0.3,
            label: 'Mezcla de delay al 30 % o más'
          },
          hint: 'Pestaña Efectos → knob «Delay · mezcla».'
        },
        {
          t: 'quiz',
          id: 'q-11-1',
          q: '¿Qué hace el feedback de un delay?',
          options: [
            'Realimenta el eco y hace que se repita',
            'Cambia la afinación del eco',
            'Convierte el delay en reverb'
          ],
          answer: 0,
          explain: 'El feedback devuelve parte de la salida del delay a su entrada: cada repetición es más débil que la anterior.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm11-l2',
      title: 'Reverb: el espacio',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.7 },
        filter: { type: 'lowpass', cutoff: 2600, q: 1, slope: 24, envAmount: 0.2 },
        ampEnv: { attack: 0.002, decay: 0.2, sustain: 0, release: 0.25 },
        filterEnv: { attack: 0.002, decay: 0.15, sustain: 0, release: 0.15 },
        fx: { delayTime: 0.3, delayFeedback: 0.3, delayMix: 0, reverbMix: 0, drive: 0 }
      }),
      note: 69,
      blocks: [
        {
          t: 'p',
          md: 'La **reverb** simula cómo un sonido rebota en un espacio: una multitud de reflexiones que van llegando y apagándose. Convierte un sonido seco y «pegado» en algo que parece estar en una sala o en una catedral.'
        },
        {
          t: 'p',
          md: 'Una sala es una **respuesta**: da una palmada en una iglesia y lo que vuelve es, casi, la *respuesta al impulso* de la sala. La reverb de Sonoforge aplica una cola de ese tipo, de 2,4 segundos, a cada instante de tu sonido (se llama **convolución**). La cola de aquí es sintética, no la grabación de una sala real.'
        },
        {
          t: 'challenge',
          id: 'ch-11-2',
          title: 'Llévalo a otra sala',
          md: 'Sube la **mezcla de Reverb** al **40 % o más** y toca. El pluck seco empieza a flotar en un espacio grande.',
          goal: {
            kind: 'param',
            path: 'fx.reverbMix',
            op: 'gte',
            value: 0.4,
            label: 'Mezcla de reverb al 40 % o más'
          },
          hint: 'Pestaña Efectos → knob «Reverb · mezcla».'
        },
        {
          t: 'quiz',
          id: 'q-11-2',
          q: '¿Qué simula la reverberación?',
          options: [
            'Las reflexiones del sonido en un espacio',
            'La afinación de un instrumento',
            'Un filtro paso alto'
          ],
          answer: 0,
          explain: 'La reverb recrea la suma de reflexiones tempranas y tardías de un sonido en un recinto.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm11-l3',
      title: 'Drive: saturación',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.7 },
        filter: { type: 'lowpass', cutoff: 2400, q: 1.2, slope: 24, envAmount: 0.2 },
        ampEnv: { attack: 0.005, decay: 0.25, sustain: 0.7, release: 0.2 },
        fx: { delayTime: 0.3, delayFeedback: 0.3, delayMix: 0, reverbMix: 0, drive: 0 }
      }),
      note: 45,
      blocks: [
        {
          t: 'p',
          md: 'El **drive** empuja la señal contra un límite (saturación). El resultado: más armónicos, más densidad, y una compresión natural de la dinámica. En un bajo, aporta mordiente; en un pad, lo ensucia a propósito.'
        },
        {
          t: 'challenge',
          id: 'ch-11-3',
          title: 'Calienta el sonido',
          md: 'Sube el **Drive** al **50 % o más** y toca. Observa cómo el espectro gana armónicos y la onda se «aplasta» en los picos.',
          goal: {
            kind: 'param',
            path: 'fx.drive',
            op: 'gte',
            value: 0.5,
            label: 'Drive al 50 % o más'
          },
          hint: 'Pestaña Efectos → knob «Drive».'
        },
        {
          t: 'quiz',
          id: 'q-11-3',
          q: 'La saturación (drive) añade principalmente…',
          options: [
            'Armónicos y densidad a la señal',
            'Reverberación',
            'Un retardo rítmico'
          ],
          answer: 0,
          explain: 'La distorsión/saturación recorta la onda y genera armónicos nuevos: la señal suena más llena y agresiva.'
        }
      ],
      sources: ['sos']
    }
  ]
};
