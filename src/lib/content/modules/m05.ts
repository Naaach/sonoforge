import type { Module } from '../types';
import { clean } from '../patches';

export const m05: Module = {
  id: 'm05',
  n: 5,
  title: 'LFO y modulación',
  tagline: 'Un oscilador lento que da movimiento: vibrato, trémolo y barridos.',
  level: 'intermedio',
  lessons: [
    {
      id: 'm05-l1',
      title: '¿Qué es un LFO?',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.75 },
        filter: { cutoff: 2400, q: 1, slope: 24, envAmount: 0 },
        lfo: { wave: 'sine', rate: 5, depth: 0.3, target: 'none' }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Un **LFO** (*Low Frequency Oscillator*) es un oscilador que trabaja por debajo del rango audible: no lo oímos como nota, sino que lo usamos para **mover** otro parámetro de forma repetida.'
        },
        {
          t: 'p',
          md: 'Elige un **destino** (afinación, filtro, amplitud…), una **velocidad** (rate) y una **profundidad** (depth). La profundidad ya está puesta; ahora solo falta apuntar a un destino…'
        },
        {
          t: 'challenge',
          id: 'ch-5-1',
          title: 'Apunta el LFO a la afinación',
          md: 'Cambia el **Destino** del LFO a **Afinación** y toca. La altura de la nota empieza a ondular: es el **vibrato**.',
          goal: {
            kind: 'param',
            path: 'lfo.target',
            op: 'eq',
            value: 'pitch',
            label: 'LFO apuntando a la afinación'
          },
          hint: 'Pestaña LFO → selector «Destino» → Afinación.'
        },
        {
          t: 'quiz',
          id: 'q-5-1',
          q: '¿Qué es un LFO?',
          options: [
            'Un oscilador de baja frecuencia que modula otro parámetro',
            'Un filtro que solo deja pasar frecuencias bajas',
            'El volumen general del sintetizador'
          ],
          answer: 0,
          explain: 'LFO = oscilador de baja frecuencia; no se oye como nota, se usa para modular otros parámetros.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm05-l2',
      title: 'Velocidad y profundidad: vibrato',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.75 },
        filter: { cutoff: 2400, q: 1, slope: 24, envAmount: 0 },
        lfo: { wave: 'sine', rate: 5, depth: 0.15, target: 'pitch' }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'La **velocidad** (rate) del LFO marca cuántas veces por segundo se repite el movimiento. La **profundidad** (depth) marca cuánto se aleja el parámetro de su valor central.'
        },
        {
          t: 'p',
          md: 'Con destino afinación hablamos de **vibrato**: un vaivén de tono como el de un cantante o un violinista. Con 5 Hz y poca profundidad suena natural; con mucha velocidad y profundidad, robótico.'
        },
        {
          t: 'challenge',
          id: 'ch-5-2',
          title: 'Aumenta la profundidad',
          md: 'Sube la **Profundidad** del LFO al **40 % o más** y toca: el vibrato será mucho más evidente.',
          goal: {
            kind: 'param',
            path: 'lfo.depth',
            op: 'gte',
            value: 0.4,
            label: 'Profundidad del LFO al 40 % o más'
          },
          hint: 'Pestaña LFO → knob «Profundidad».'
        },
        {
          t: 'quiz',
          id: 'q-5-2',
          q: '¿Qué controla la profundidad (depth) del LFO?',
          options: [
            'La velocidad a la que oscila',
            'Cuánto se aleja el parámetro modulado de su valor central',
            'El tipo de filtro'
          ],
          answer: 1,
          explain: 'Depth determina la amplitud del movimiento aplicado al parámetro destino.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm05-l3',
      title: 'Trémolo: LFO → amplitud',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.75 },
        filter: { cutoff: 2400, q: 1, slope: 24, envAmount: 0 },
        lfo: { wave: 'sine', rate: 4, depth: 0.4, target: 'none' }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Si el LFO mueve la **amplitud**, el volumen sube y baja rítmicamente. Eso es el **trémolo**. Con un LFO lento (1–3 Hz) da una respiración; con uno rápido simula una «ametralladora».'
        },
        {
          t: 'challenge',
          id: 'ch-5-3',
          title: 'Haz un trémolo',
          md: 'Lleva el **Destino** del LFO a **Amplitud** y toca. El volumen empieza a ondular cuatro veces por segundo.',
          goal: {
            kind: 'param',
            path: 'lfo.target',
            op: 'eq',
            value: 'amp',
            label: 'LFO apuntando a la amplitud'
          },
          hint: 'Pestaña LFO → selector «Destino» → Amplitud.'
        },
        {
          t: 'quiz',
          id: 'q-5-3',
          q: '¿Cómo se llama la modulación periódica del volumen?',
          options: ['Vibrato', 'Trémolo', 'Glide'],
          answer: 1,
          explain: 'El trémolo es la modulación de la amplitud (volumen); el vibrato es la modulación de la afinación.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm05-l4',
      title: 'Barrido de filtro: LFO → cutoff',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.75 },
        filter: { type: 'lowpass', cutoff: 1200, q: 2, slope: 24, envAmount: 0 },
        lfo: { wave: 'sine', rate: 1.5, depth: 0.5, target: 'none' }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'El destino más expresivo del LFO es el **cutoff** del filtro. Un LFO lento que abre y cierra el filtro da esa sensación de «wah» o de pad que respira. Un LFO rápido sincronizado crea ritmo (el famoso *wobble*).'
        },
        {
          t: 'challenge',
          id: 'ch-5-4',
          title: 'Haz que el filtro respire',
          md: 'Cambia el **Destino** del LFO a **Filtro** y toca. El cutoff sube y baja, y con él el brillo del sonido.',
          goal: {
            kind: 'param',
            path: 'lfo.target',
            op: 'eq',
            value: 'cutoff',
            label: 'LFO apuntando al filtro'
          },
          hint: 'Pestaña LFO → selector «Destino» → Filtro.'
        },
        {
          t: 'quiz',
          id: 'q-5-4',
          q: 'Un LFO apuntando al cutoff produce…',
          options: [
            'Un cambio de nota',
            'Un barrido periódico del brillo del sonido',
            'Un cambio de tipo de filtro'
          ],
          answer: 1,
          explain: 'Al modular el cutoff, el filtro se abre y se cierra cíclicamente: barrido de brillo.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm05-l5',
      title: 'Formas de LFO',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.75 },
        filter: { type: 'lowpass', cutoff: 1200, q: 2, slope: 24, envAmount: 0 },
        lfo: { wave: 'sine', rate: 2, depth: 0.5, target: 'cutoff' }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'La forma del LFO decide **cómo** se mueve el parámetro: una **onda seno** va y viene suave; una **triángulo** lo hace lineal; una **sierra** sube despacio y cae de golpe (o al revés); una **cuadrada** salta entre dos valores. Una seno y una cuadrada sobre el cutoff suenan muy distintas.'
        },
        {
          t: 'challenge',
          id: 'ch-5-5',
          title: 'Cambia a LFO cuadrado',
          md: 'Cambia la **Forma** del LFO de seno a **Cuadrada** y escucha: el filtro ya no barre de forma continua, sino que salta entre abierto y cerrado.',
          goal: {
            kind: 'param',
            path: 'lfo.wave',
            op: 'eq',
            value: 'square',
            label: 'Forma del LFO: cuadrada'
          },
          hint: 'Pestaña LFO → selector «Forma» → Cuadrada.'
        },
        {
          t: 'quiz',
          id: 'q-5-5',
          q: 'Con un LFO cuadrado aplicado al cutoff, el filtro…',
          options: [
            'Salta de forma brusca entre dos valores',
            'Se mueve de forma suave y continua',
            'No cambia'
          ],
          answer: 0,
          explain: 'La onda cuadrada alterna dos niveles: el parámetro salta de uno a otro.'
        }
      ],
      sources: ['sos', 'ableton']
    }
  ]
};
