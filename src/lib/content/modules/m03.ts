import type { Module } from '../types';
import { clean } from '../patches';

export const m03: Module = {
  id: 'm03',
  n: 3,
  title: 'Filtros',
  tagline: 'Cutoff, resonancia y los cuatro tipos: esculpir el espectro.',
  level: 'basico',
  lessons: [
    {
      id: 'm03-l1',
      title: '¿Qué hace un filtro?',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { type: 'lowpass', cutoff: 4000, q: 1, slope: 24, envAmount: 0 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Un **filtro** deja pasar unas frecuencias y atenúa otras. Es el «escultor» del sonido: cambia su brillo sin tocar la nota que suena. Mira la curva del filtro: la zona a la izquierda pasa, la de la derecha se va cayendo.'
        },
        {
          t: 'p',
          md: 'El **cutoff** es la frontera: la frecuencia a partir de la cual el filtro empieza a cortar. Bajarlo oscurece el sonido; subirlo lo abre.'
        },
        {
          t: 'challenge',
          id: 'ch-3-1',
          title: 'Oscurece el sonido',
          md: 'Baja el **Cutoff** por debajo de **500 Hz** y toca. Fíjate en cómo el espectro pierde sus armónicos altos y el sonido se vuelve mate.',
          goal: {
            kind: 'param',
            path: 'filter.cutoff',
            op: 'lte',
            value: 500,
            label: 'Cutoff a 500 Hz o menos'
          },
          hint: 'Pestaña Filtro → knob «Cutoff» → arrastra hacia abajo (o haz clic en el valor y escribe).'
        },
        {
          t: 'quiz',
          id: 'q-3-1',
          q: 'Un filtro low-pass (paso bajo)…',
          options: [
            'Deja pasar los agudos y atenúa los graves',
            'Deja pasar los graves y atenúa los agudos',
            'Elimina la fundamental y deja los armónicos'
          ],
          answer: 1,
          explain: 'El low-pass deja pasar las frecuencias por debajo del cutoff y va atenuando las que quedan por encima.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm03-l2',
      title: 'Low-pass y high-pass',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { type: 'lowpass', cutoff: 1200, q: 1, slope: 24, envAmount: 0 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'El **low-pass** es el filtro más usado en síntesis: conserva los graves y va quitando agudos. El **high-pass** hace lo contrario: quita los graves y deja brillar los agudos.'
        },
        {
          t: 'p',
          md: 'Un high-pass con el cutoff alto convierte cualquier sonido en algo fino y «telefónico». A veces se usa para quitar el barro de un pad sin perder su brillo.'
        },
        {
          t: 'challenge',
          id: 'ch-3-2',
          title: 'Cambia a high-pass',
          md: 'Cambia el tipo de filtro a **High-pass** y mueve el cutoff hacia 1200 Hz. Ahora los graves desaparecen y el sonido queda delgado y brillante.',
          goal: {
            kind: 'param',
            path: 'filter.type',
            op: 'eq',
            value: 'highpass',
            label: 'Filtro en modo high-pass'
          },
          hint: 'Pestaña Filtro → selector «Tipo de filtro» → High-pass.'
        },
        {
          t: 'quiz',
          id: 'q-3-2',
          q: '¿Qué filtro usarías para eliminar los graves y dejar los agudos?',
          options: ['Low-pass', 'High-pass', 'Band-pass'],
          answer: 1,
          explain: 'El high-pass atenúa por debajo del cutoff: deja pasar los agudos.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm03-l3',
      title: 'Band-pass y notch',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { type: 'lowpass', cutoff: 2000, q: 2, slope: 12, envAmount: 0 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'El **band-pass** deja pasar solo una **banda** alrededor del cutoff: todo lo demás se atenúa. Cuanto más alta la resonancia, más estrecha es la banda. Es el filtro de los sonidos «telefónicos», de viento o de caja.'
        },
        {
          t: 'p',
          md: 'El **notch** (o band-stop) hace lo contrario: elimina una banda estrecha y deja el resto. Es sutil: empobrece una zona concreta del espectro.'
        },
        {
          t: 'challenge',
          id: 'ch-3-3',
          title: 'Deja una sola banda',
          md: 'Cambia el filtro a **Band-pass**. Mueve el cutoff y la resonancia: cuanto más subes la Q, más estrecha es la banda que queda.',
          goal: {
            kind: 'param',
            path: 'filter.type',
            op: 'eq',
            value: 'bandpass',
            label: 'Filtro en modo band-pass'
          },
          hint: 'Pestaña Filtro → selector «Tipo de filtro» → Band-pass.'
        },
        {
          t: 'quiz',
          id: 'q-3-3',
          q: 'Un filtro band-pass…',
          options: [
            'Deja pasar una banda de frecuencias y atenúa el resto',
            'Solo deja pasar los graves',
            'No modifica el espectro'
          ],
          answer: 0,
          explain: 'El band-pass conserva las frecuencias cercanas al cutoff y atenúa las que quedan lejos por arriba y por abajo.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm03-l4',
      title: 'Resonancia (Q)',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { type: 'lowpass', cutoff: 1200, q: 1, slope: 24, envAmount: 0 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'La **resonancia** (Q) realza las frecuencias que están justo alrededor del cutoff. En la curva del filtro verás un **pico** que crece al subir la Q; en el espectro, una joroba que se levanta.'
        },
        {
          t: 'p',
          md: 'Demasiada resonancia puede hacer que el filtro «silbe» o incluso se auto-oscile. En un filtro low-pass, un toque de Q da mordiente; pasarse, chilla.'
        },
        {
          t: 'challenge',
          id: 'ch-3-4',
          title: 'Sube la resonancia',
          md: 'Sube la **Resonancia (Q)** a **10 o más** y escucha cómo aparece un pico en la curva del filtro y un silbido en el sonido.',
          goal: {
            kind: 'param',
            path: 'filter.q',
            op: 'gte',
            value: 10,
            label: 'Resonancia (Q) en 10 o más'
          },
          hint: 'Pestaña Filtro → knob «Resonancia (Q)».'
        },
        {
          t: 'quiz',
          id: 'q-3-4',
          q: '¿Qué hace subir la resonancia de un filtro?',
          options: [
            'Realza las frecuencias cercanas al cutoff',
            'Elimina la fundamental',
            'Aumenta la velocidad del LFO'
          ],
          answer: 0,
          explain: 'La resonancia (Q) realza una banda estrecha alrededor del cutoff: el pico de la curva.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm03-l5',
      title: 'Pendiente: 12 vs 24 dB por octava',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { type: 'lowpass', cutoff: 1000, q: 0.7, slope: 12, envAmount: 0 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'La **pendiente** dice cuánto atenúa el filtro por cada octava que subimos por encima del cutoff. Un filtro de 12 dB/oct deja caer los agudos suavemente; uno de 24 dB/oct lo hace el doble de rápido (dos biquads en cascada).'
        },
        {
          t: 'p',
          md: 'El filtro no corta: **baja una cuesta**. Con el cutoff en 500 Hz, a 1000 Hz (una octava por encima) un filtro de 12 dB/oct deja ¼ de la amplitud (−12 dB) y uno de 24 dB/oct, 1/16 (−24 dB). A 2000 Hz quedan 1/16 y 1/250. Alterna 12 y 24 mirando el espectro: la fundamental casi no cambia; lo que se hunde es la parte derecha.'
        },
        {
          t: 'p',
          md: 'Un 24 dB/oct suena más «cerrado» y definido; un 12 dB/oct es más abierto y deja más aire. Los sintetizadores clásicos suelen ofrecer ambos.'
        },
        {
          t: 'challenge',
          id: 'ch-3-5',
          title: 'Haz la pendiente más empinada',
          md: 'Cambia la **Pendiente** a 24 dB/oct y vuelve a tocar. Escucha cómo los agudos desaparecen antes y con más contundencia.',
          goal: {
            kind: 'param',
            path: 'filter.slope',
            op: 'eq',
            value: 24,
            label: 'Pendiente de 24 dB/oct'
          },
          hint: 'Pestaña Filtro → selector «Pendiente» → 24 dB/oct.'
        },
        {
          t: 'quiz',
          id: 'q-3-5',
          q: '¿Qué diferencia hay entre 12 y 24 dB/oct?',
          options: [
            'El de 24 dB/oct atenúa más rápido las frecuencias fuera de paso',
            'El de 12 dB/oct elimina completamente las agudas',
            'Son iguales pero el de 24 suena más fuerte'
          ],
          answer: 0,
          explain: '24 dB/oct es el doble de empinado que 12 dB/oct, es decir, atenúa dos veces más por octava.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm03-l6',
      title: 'Reto: replica un sonido más oscuro',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { type: 'lowpass', cutoff: 3800, q: 2.5, slope: 24, envAmount: 0 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Ya tienes todas las piezas del filtro. Ahora escucha el sonido objetivo y ajusta el tuyo hasta que se parezca. El medidor compara **brillo** (centroide espectral), **energía aguda**, ataque y cola.'
        },
        {
          t: 'match',
          id: 'match-3-1',
          title: 'Oscurece tu sierra',
          md: 'Solo tienes que tocar el filtro. Empieza escuchando el objetivo y baja el cutoff de tu versión hasta que el medidor te dé el visto bueno.',
          target: clean({
            osc1: { wave: 'sawtooth', level: 0.8 },
            filter: { type: 'lowpass', cutoff: 520, q: 2.5, slope: 24, envAmount: 0 }
          }),
          threshold: 86,
          hint: 'Baja el Cutoff hasta que el espectro del objetivo y el tuyo se parezcan. Un Cutoff entre 450 y 650 Hz debería acercarte mucho.',
          note: 57
        }
      ],
      sources: ['sos', 'smith']
    }
  ]
};
