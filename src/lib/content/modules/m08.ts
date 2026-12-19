import type { Module } from '../types';
import { clean } from '../patches';

export const m08: Module = {
  id: 'm08',
  n: 8,
  title: 'Síntesis aditiva',
  tagline: 'Construir un timbre sumando parciales, como bloques de Lego.',
  level: 'avanzado',
  lessons: [
    {
      id: 'm08-l1',
      title: 'Sumar parciales',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sine', level: 0.8 },
        osc2: { wave: 'sawtooth', octave: 1, level: 0.4 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'La **síntesis aditiva** construye el timbre **sumando** ondas seno: cada una es un parcial con su frecuencia y su nivel. Es el camino inverso a la sustractiva: en vez de quitar con un filtro, añades piezas.'
        },
        {
          t: 'p',
          md: 'Joseph Fourier demostró que cualquier sonido periódico puede descomponerse en una suma de senos. La serie armónica (2f, 3f, 4f…) es justamente eso: el «esqueleto» de todos los timbres armónicos.'
        },
        {
          t: 'challenge',
          id: 'ch-8-1',
          title: 'Añade un parcial puro',
          md: 'El oscilador 2 está en sierra. Cámbialo a **Seno** y escucha: ahora sumas una seno pura (un único parcial) a la fundamental.',
          goal: {
            kind: 'param',
            path: 'osc2.wave',
            op: 'eq',
            value: 'sine',
            label: 'Oscilador 2 en seno'
          },
          hint: 'Pestaña Osc → «Forma de onda» del Oscilador 2 → Seno.'
        },
        {
          t: 'quiz',
          id: 'q-8-1',
          q: 'La síntesis aditiva construye timbres…',
          options: [
            'Sumando ondas seno (parciales)',
            'Filtrando una sierra',
            'Solo con ruido blanco'
          ],
          answer: 0,
          explain: 'Aditiva = sumar parciales (senos). Cada parcial aporta una frecuencia y un nivel al timbre.'
        }
      ],
      sources: ['roads', 'ableton']
    },
    {
      id: 'm08-l2',
      title: 'Diseña tu timbre con parciales',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sine', level: 0.8 },
        osc2: { wave: 'sine', octave: 0, level: 0.2 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Juega con los **parciales** que te da el laboratorio: el oscilador 1 (fundamental), el oscilador 2 (que puedes subir de octava o de nivel) y el sub (una octava por debajo). Subir una octava el oscilador 2 añade el **armónico 2f**; a −1 octava, refuerzas el grave.'
        },
        {
          t: 'challenge',
          id: 'ch-8-2',
          title: 'Añade el armónico 2f',
          md: 'Sube el **Oscilador 2** a **+1 octava**. Ahora tu timbre es la suma de la fundamental y su segundo armónico (2f), que suena una octava más agudo.',
          goal: {
            kind: 'param',
            path: 'osc2.octave',
            op: 'gte',
            value: 1,
            label: 'Oscilador 2 a +1 octava o más'
          },
          hint: 'Pestaña Osc → «Octava» del Oscilador 2 → +1.'
        },
        {
          t: 'quiz',
          id: 'q-8-2',
          q: 'Si sumas a la fundamental un seno al doble de frecuencia, ¿qué armónico añades?',
          options: ['El 2f (segundo armónico)', 'El 3f (tercer armónico)', 'Un parcial inarmónico'],
          answer: 0,
          explain: '2f es el segundo armónico: está una octava por encima de la fundamental.'
        }
      ],
      sources: ['roads', 'smith']
    },
    {
      id: 'm08-l3',
      title: 'El límite de la aditiva',
      minutes: 4,
      patch: clean({ osc1: { wave: 'sine', level: 0.8 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Para un timbre con, digamos, 20 parciales, la aditiva necesita 20 osciladores y 20 envolventes por nota. Esa es su debilidad: es **muy costosa** y poco flexible cuando quieres barridos o ataques complejos.'
        },
        {
          t: 'p',
          md: 'Por eso surgieron **FM** (pocos operadores generan muchísimos parciales) y **wavetable** (tablas con miles de armónicos ya calculados). La aditiva, sin embargo, sigue siendo la forma más intuitiva de entender qué es el timbre: cada parcial es una pieza independiente.'
        },
        {
          t: 'quiz',
          id: 'q-8-3',
          q: '¿Cuál es la principal desventaja de la síntesis aditiva?',
          options: [
            'Necesita muchos osciladores (uno por parcial)',
            'No permite crear timbres armónicos',
            'No puede usarse con teclados MIDI'
          ],
          answer: 0,
          explain: 'Cada parcial exige su propio oscilador y su envolvente: el coste crece mucho con el número de parciales.'
        }
      ],
      sources: ['roads', 'chowning']
    }
  ]
};
