import type { Module } from '../types';
import { clean } from '../patches';

export const m06: Module = {
  id: 'm06',
  n: 6,
  title: 'Expresión y modulación',
  tagline: 'Velocity, pitch bend, mod wheel, glide: tocar con intención.',
  level: 'intermedio',
  lessons: [
    {
      id: 'm06-l1',
      title: 'Velocity: la fuerza de la pulsación',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { cutoff: 2000, q: 1, slope: 24, envAmount: 0 },
        velToAmp: 0.2
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Cada tecla del MPK Mini MK3 envía un valor de **velocity** (0–127) según lo **rápido** que baja la tecla (no la fuerza: para sonar más fuerte basta bajarla más deprisa). El sintetizador puede usar ese dato para modular parámetros: volumen, brillo, etc.'
        },
        {
          t: 'p',
          md: 'En Sonoforge, **Velocidad → volumen** decide cuánto afecta la fuerza al volumen. A 0 %, todas las notas suenan igual; al 100 %, tocar suave apenas suena y tocar fuerte da todo su volumen.'
        },
        {
          t: 'challenge',
          id: 'ch-6-1',
          title: 'Hazte sensible a la fuerza',
          md: 'Sube **Velocidad → volumen** al **90 % o más** y toca la misma tecla con suavidad y luego con fuerza: la dinámica cambia por completo.',
          goal: {
            kind: 'param',
            path: 'velToAmp',
            op: 'gte',
            value: 0.9,
            label: 'Velocidad → volumen al 90 % o más'
          },
          hint: 'Pestaña Voz → knob «Velocidad → volumen».'
        },
        {
          t: 'quiz',
          id: 'q-6-1',
          q: '¿Qué es la velocity de una nota MIDI?',
          options: [
            'Lo rápido que baja la tecla (0–127)',
            'La nota que suena (C, D, E…)',
            'El tiempo que se mantiene pulsada'
          ],
          answer: 0,
          explain: 'Velocity es la velocidad de pulsación; el número de nota es otro dato distinto del mensaje MIDI.'
        }
      ],
      sources: ['ableton', 'akai']
    },
    {
      id: 'm06-l2',
      title: 'Pitch bend, mod wheel y joystick',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { cutoff: 2400, q: 1, slope: 24, envAmount: 0 },
        lfo: { wave: 'sine', rate: 5.2, depth: 0, target: 'none' },
        bendRange: 2
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'El **joystick** del MPK Mini MK3 envía dos mensajes: **pitch bend** (desplaza la afinación de forma continua) y **mod wheel / CC 1** (una rueda de modulación). En Sonoforge, el mod wheel añade **vibrato** automáticamente.'
        },
        {
          t: 'p',
          md: 'El **rango de pitch bend** dice cuántos semitonos se puede desviar la nota. A 2 semitonos tienes un vibrato amplio; a 12, un deslizamiento de una octava completa. En los ajustes puedes reasignar los knobs y CC del MPK.'
        },
        {
          t: 'challenge',
          id: 'ch-6-2',
          title: 'Amplía el rango del pitch bend',
          md: 'Sube **Rango pitch bend** a **±5 semitonos o más**, toca una tecla y mueve el joystick del MPK (o prueba el pitch bend en pantalla).',
          goal: {
            kind: 'param',
            path: 'bendRange',
            op: 'gte',
            value: 5,
            label: 'Rango de pitch bend a ±5 semitonos o más'
          },
          hint: 'Pestaña Voz → knob «Rango pitch bend».'
        },
        {
          t: 'quiz',
          id: 'q-6-2',
          q: 'En el MPK Mini MK3, ¿qué control envía el pitch bend?',
          options: ['Los pads', 'El joystick', 'Los knobs 5–8'],
          answer: 1,
          explain: 'El joystick de 4 vías del MPK envía pitch bend y modulación (CC 1).'
        },
        {
          t: 'quiz',
          id: 'q-6-3',
          q: '¿Qué añade el mod wheel en Sonoforge?',
          options: ['Un vibrato (modulación de la afinación)', 'Un cambio de octava', 'Un filtro paso alto'],
          answer: 0,
          explain: 'El mod wheel (CC 1) añade vibrato mediante un pequeño LFO sobre la afinación.'
        }
      ],
      sources: ['akai', 'webmidi']
    },
    {
      id: 'm06-l3',
      title: 'Glide (portamento)',
      minutes: 3,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { cutoff: 2400, q: 1, slope: 24, envAmount: 0 },
        glide: 0
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'El **glide** (o portamento) hace que la afinación se deslice de una nota a la siguiente en lugar de saltar. Es muy usado en leads y en bajos solistas: da una sensación «cantada».'
        },
        {
          t: 'challenge',
          id: 'ch-6-3',
          title: 'Desliza entre notas',
          md: 'Sube el **Glide** a **0,2 s o más** y toca dos notas seguidas: la segunda llegará deslizándose desde la primera.',
          goal: {
            kind: 'param',
            path: 'glide',
            op: 'gte',
            value: 0.2,
            label: 'Glide a 0,2 s o más'
          },
          hint: 'Pestaña Voz → knob «Glide (portamento)».'
        },
        {
          t: 'quiz',
          id: 'q-6-4',
          q: '¿Qué hace el glide?',
          options: [
            'Desliza la afinación entre notas',
            'Aumenta la reverberación',
            'Corta los agudos'
          ],
          answer: 0,
          explain: 'El portamento/glide interpola la frecuencia entre la nota anterior y la nueva durante el tiempo indicado.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm06-l4',
      title: 'Modulación con velocity y filtro',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { cutoff: 1000, q: 1.5, slope: 24, envAmount: 0.15 },
        velToCutoff: 0.25
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'La velocity también puede abrir el filtro: es la asignación **Velocidad → filtro**. Con ella, tocar fuerte suena más brillante y tocar suave más oscuro, como en un piano o una cuerda real.'
        },
        {
          t: 'p',
          md: 'Junto con el LFO y las envolventes, ya tienes un **sistema de modulación**: varias fuentes que mueven destinos. Los ocho knobs del MPK (por defecto CC 70–77) pueden controlar cualquiera de estos parámetros desde Ajustes → MIDI.'
        },
        {
          t: 'challenge',
          id: 'ch-6-4',
          title: 'Brillo según la fuerza',
          md: 'Sube **Velocidad → filtro** al **60 % o más**. Toca suave y luego fuerte: la nota fuerte debe sonar claramente más brillante.',
          goal: {
            kind: 'param',
            path: 'velToCutoff',
            op: 'gte',
            value: 0.6,
            label: 'Velocidad → filtro al 60 % o más'
          },
          hint: 'Pestaña Voz → knob «Velocidad → filtro».'
        },
        {
          t: 'quiz',
          id: 'q-6-5',
          q: '¿Qué significa «Velocidad → filtro»?',
          options: [
            'Que el filtro cambia de tipo según la nota',
            'Que cuanto más fuerte tocas, más se abre el cutoff',
            'Que el volumen depende de la nota'
          ],
          answer: 1,
          explain: 'La velocity modula el cutoff: más fuerza, filtro más abierto y por tanto más brillo.'
        }
      ],
      sources: ['sos', 'ableton']
    }
  ]
};
