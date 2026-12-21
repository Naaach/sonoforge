import type { Module } from '../types';
import { clean } from '../patches';

export const m01: Module = {
  id: 'm01',
  n: 1,
  title: 'Osciladores y formas de onda',
  tagline: 'Las cuatro formas clásicas, el ruido y cómo se mezclan.',
  level: 'basico',
  lessons: [
    {
      id: 'm01-l1',
      title: 'Seno: la onda pura',
      minutes: 4,
      patch: clean({ osc2: { level: 0.3 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'El **seno** es la onda más simple: una sola frecuencia, sin armónicos. Suena limpio, suave, casi «sin cuerpo». En el espectro es una única espiga.'
        },
        {
          t: 'p',
          md: 'Es la materia prima de la síntesis **aditiva** (sumar senos) y la portadora habitual de la **FM**. También es la mejor referencia para entender el resto: como no tiene armónicos, lo único que oyes es la frecuencia.'
        },
        {
          t: 'try',
          md: 'Escucha este seno limpio: un solo oscilador, sin filtro ni efectos.',
          patch: clean({ osc1: { wave: 'sine', level: 0.8 } }),
          note: 57
        },
        {
          t: 'challenge',
          id: 'ch-1-1',
          title: 'Deja solo el seno',
          md: 'Ahora suenan dos senos: el Oscilador 2 está sumando un poco de nivel. Bájalo **por debajo del 2 %** y quédate con la onda pura.',
          goal: {
            kind: 'param',
            path: 'osc2.level',
            op: 'lte',
            value: 0.02,
            label: 'Nivel del oscilador 2 a 0'
          },
          hint: 'Pestaña Osc → «Nivel» del Oscilador 2 → llévalo a 0.'
        },
        {
          t: 'quiz',
          id: 'q-1-1',
          q: '¿Cuántos armónicos acompañan a la fundamental de un seno puro?',
          options: ['Ninguno: solo la fundamental', 'Un armónico par', 'Infinitos armónicos impares'],
          answer: 0,
          explain: 'El seno contiene una única componente de frecuencia: la fundamental. Por eso suena «puro».'
        }
      ],
      sources: ['roads', 'ableton']
    },
    {
      id: 'm01-l2',
      title: 'Triángulo y sierra',
      minutes: 5,
      patch: clean({ osc1: { wave: 'triangle', level: 0.8 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'El **triángulo** tiene armónicos **impares** que caen muy rápido con la frecuencia. Suena más dulce y suave que la sierra: es «casi» un seno con un poco de color.'
        },
        {
          t: 'p',
          md: 'La **sierra** contiene **todos** los armónicos enteros (pares e impares), y cada uno pesa aproximadamente 1/n. Es el timbre «brillante» por excelencia: la base de incontables bajos, leads y pads.'
        },
        {
          t: 'try',
          md: 'Escucha el triángulo. Fíjate en su espectro: armónicos impares que decaen rápido.',
          patch: clean({ osc1: { wave: 'triangle', level: 0.8 } }),
          note: 57
        },
        {
          t: 'try',
          md: 'Ahora la sierra: más armónicos, espectro más lleno, sonido más brillante.',
          patch: clean({ osc1: { wave: 'sawtooth', level: 0.8 } }),
          note: 57
        },
        {
          t: 'challenge',
          id: 'ch-1-2',
          title: 'De triángulo a sierra',
          md: 'El oscilador empieza en triángulo. Cámbialo a **Sierra** y observa cómo se llena el espectro. Luego vuelve a comparar con el triángulo.',
          goal: {
            kind: 'param',
            path: 'osc1.wave',
            op: 'eq',
            value: 'sawtooth',
            label: 'Oscilador 1 en forma de sierra'
          },
          hint: 'Pestaña Osc → «Forma de onda» del Oscilador 1 → Sierra.'
        },
        {
          t: 'quiz',
          id: 'q-1-2',
          q: '¿Qué forma de onda contiene todos los armónicos enteros (pares e impares)?',
          options: ['Seno', 'Triángulo', 'Sierra', 'Cuadrada'],
          answer: 2,
          explain: 'La sierra contiene la serie completa de armónicos enteros; por eso suena tan brillante.'
        }
      ],
      sources: ['roads', 'ableton']
    },
    {
      id: 'm01-l3',
      title: 'Cuadrada: el timbre hueco',
      minutes: 4,
      patch: clean({ osc1: { wave: 'square', level: 0.75 }, osc2: { wave: 'sine', level: 0.4 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'La **cuadrada** contiene solo armónicos **impares**, pero los hace pesar mucho más que el triángulo. Su sonido es «hueco», nasal, con cuerpo: la otra gran familia de la síntesis clásica.'
        },
        {
          t: 'p',
          md: 'En un sintetizador con **PWM** (modulación del ancho de pulso) puedes cambiar la proporción de tiempo que la onda está «arriba» y «abajo». Esa variación mueve el espectro y añade movimiento. En este laboratorio trabajamos la cuadrada simétrica.'
        },
        {
          t: 'challenge',
          id: 'ch-1-3',
          title: 'Añade una cuadrada',
          md: 'El Oscilador 2 está en seno. Cámbialo a **Cuadrado** y escucha cómo engorda el sonido. Después sube su nivel al 50 % y observa el espectro.',
          goal: {
            kind: 'param',
            path: 'osc2.wave',
            op: 'eq',
            value: 'square',
            label: 'Oscilador 2 en forma cuadrada'
          },
          hint: 'Pestaña Osc → «Forma de onda» del Oscilador 2 → Cuadrada.'
        },
        {
          t: 'quiz',
          id: 'q-1-3',
          q: 'Una onda cuadrada contiene…',
          options: ['Solo armónicos pares', 'Solo armónicos impares', 'Todos los armónicos, pares e impares'],
          answer: 1,
          explain: 'La cuadrada comparte con el triángulo los armónicos impares, pero con mucha más energía en cada uno.'
        }
      ],
      sources: ['roads', 'ableton']
    },
    {
      id: 'm01-l4',
      title: 'Ruido: el sonido sin tono',
      minutes: 4,
      patch: clean({ osc1: { wave: 'sawtooth', level: 0.45 }, osc2: { wave: 'square', level: 0.2 }, noise: { level: 0 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'El **ruido** no es una onda periódica: es una señal aleatoria que contiene **todas las frecuencias** a la vez. Por eso no tiene tono definido. El **ruido blanco** reparte su energía por igual en todo el espectro; suena a «ssss» brillante.'
        },
        {
          t: 'p',
          md: 'El ruido es la materia prima de la percusión sintética: cajas, charles, platos, vientos, olas… Todo lo que «no tiene nota» empieza aquí.'
        },
        {
          t: 'challenge',
          id: 'ch-1-4',
          title: 'Sube el ruido',
          md: 'El ruido está a 0. Súbelo **al 80 % o más** y toca. Observa cómo el espectro se llena de energía en todas las frecuencias. Después bájalo para volver al tono.',
          goal: {
            kind: 'param',
            path: 'noise.level',
            op: 'gte',
            value: 0.8,
            label: 'Ruido al 80 % o más'
          },
          hint: 'Pestaña Osc → grupo «Sub · Ruido · FM» → knob «Ruido».'
        },
        {
          t: 'quiz',
          id: 'q-1-4',
          q: 'El ruido blanco se caracteriza por…',
          options: [
            'Tener una sola frecuencia muy aguda',
            'Contener todas las frecuencias con energía repartida',
            'Tener solo armónicos impares'
          ],
          answer: 1,
          explain: 'El ruido blanco es una señal aleatoria con energía en todo el espectro: por eso no tiene tono.'
        }
      ],
      sources: ['roads']
    },
    {
      id: 'm01-l5',
      title: 'Mezclar ondas: detune, octava y sub',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.7 },
        osc2: { wave: 'sawtooth', level: 0.45, detune: 0, octave: 0 },
        sub: { level: 0.25 },
        filter: { cutoff: 4000 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Casi ningún sonido interesante es una sola onda. Se **mezclan** capas: un segundo oscilador desafinado, uno una octava arriba o abajo, un **sub** que refuerza los graves…'
        },
        {
          t: 'p',
          md: 'El batido late tantas veces por segundo como **hercios de diferencia** haya entre los dos osciladores. Con 8 cents de desafinación en A3 (220 Hz) la diferencia es de 1 Hz: un vaivén por segundo. Sube una octava con el mismo detune y late el doble de rápido: por eso un detune que en el bajo suena ancho, en agudo puede sonar nervioso. Prueba con dos senos y el Detune del Oscilador 2 a +8.'
        },
        {
          t: 'p',
          md: 'Al desafinar ligeramente dos osciladores iguales aparece el **batido**: la diferencia de afinación hace que el volumen «ondule» a una frecuencia igual a esa diferencia. Es el truco de **unison** que engorda leads y pads.'
        },
        {
          t: 'challenge',
          id: 'ch-1-5',
          title: 'Desafina el oscilador 2',
          md: 'Los dos osciladores están idénticos (detune 0) y suenan como uno solo. Sube el **Detune** del Oscilador 2 a +7 cents o más y escucha el batido.',
          goal: {
            kind: 'param',
            path: 'osc2.detune',
            op: 'gte',
            value: 7,
            label: 'Detune del oscilador 2 a +7 cents o más'
          },
          hint: 'Pestaña Osc → «Detune» del Oscilador 2.'
        },
        {
          t: 'quiz',
          id: 'q-1-5',
          q: '¿Qué consigues al desafinar ligeramente dos sierras?',
          options: [
            'Un sonido más agudo',
            'Un sonido más ancho, con batido y movimiento',
            'Un sonido sin armónicos'
          ],
          answer: 1,
          explain: 'El detune separa ligeramente las frecuencias y produce batido y sensación de anchura (unison).'
        }
      ],
      sources: ['sos', 'ableton']
    }
  ]
};
