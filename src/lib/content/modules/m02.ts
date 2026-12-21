import type { Module } from '../types';
import { clean } from '../patches';

export const m02: Module = {
  id: 'm02',
  n: 2,
  title: 'Armónicos y espectro',
  tagline: 'Cómo se descompone un sonido y por qué cada forma se oye distinta.',
  level: 'basico',
  lessons: [
    {
      id: 'm02-l1',
      title: 'Fundamental y parciales',
      minutes: 4,
      patch: clean({ osc1: { wave: 'sawtooth', level: 0.8 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'La **fundamental** es la frecuencia más baja de un sonido armónico: la que define la nota que oímos. Por encima de ella puede haber muchas otras frecuencias, los **parciales**.'
        },
        {
          t: 'p',
          md: 'Cuando un parcial es un múltiplo entero de la fundamental hablamos de **armónico**: 2f, 3f, 4f… Cuando no lo es, es un parcial **inarmónico** (campanas, metal, ruidos). El espectro es el retrato de todos ellos.'
        },
        {
          t: 'quiz',
          id: 'q-2-1',
          q: '¿Qué es la fundamental de un sonido?',
          options: [
            'La frecuencia más aguda del espectro',
            'La frecuencia más baja y que define la nota percibida',
            'El volumen total del sonido'
          ],
          answer: 1,
          explain: 'La fundamental es la frecuencia base; los parciales superiores son los armónicos que le dan color.'
        },
        {
          t: 'quiz',
          id: 'q-2-2',
          q: 'Un parcial inarmónico es aquel que…',
          options: [
            'Suena más fuerte',
            'No es un múltiplo entero de la fundamental',
            'No se puede oír'
          ],
          answer: 1,
          explain: 'Los armónicos son múltiplos enteros (2f, 3f…); los inarmónicos no lo son y aportan timbres metálicos o de campana.'
        }
      ],
      sources: ['roads', 'smith']
    },
    {
      id: 'm02-l2',
      title: 'La serie armónica',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sine', level: 0.8 },
        osc2: { wave: 'sine', level: 0.4, octave: 0 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Si una nota vibra a **f**, sus armónicos son **2f, 3f, 4f, 5f**… y suenan cada vez más agudos. Esa sucesión —la **serie armónica**— está detrás de los intervalos musicales.'
        },
        {
          t: 'p',
          md: 'Entre armónicos consecutivos aparecen los intervalos justos: de f a 2f hay una **octava** (2:1), de 2f a 3f una **quinta** justa (3:2), de 3f a 4f una **cuarta** justa (4:3) y de 4f a 5f una **tercera** mayor (5:4). Por eso los timbres armónicos suenan «afinados» y los inarmónicos nos suenan a percusión o metal.'
        },
        {
          t: 'challenge',
          id: 'ch-2-1',
          title: 'Escucha el segundo armónico',
          md: 'Tienes dos senos: el oscilador 1 toca la fundamental y el 2 está en la misma octava. **Sube el Oscilador 2 a +1 octava**: ahora estás oyendo la fundamental y su segundo armónico (2f), a la vez.',
          goal: {
            kind: 'param',
            path: 'osc2.octave',
            op: 'gte',
            value: 1,
            label: 'Oscilador 2 una octava por encima'
          },
          hint: 'Pestaña Osc → «Octava» del Oscilador 2 → +1.'
        },
        {
          t: 'quiz',
          id: 'q-2-3',
          q: '¿Qué intervalo hay entre la fundamental y su segundo armónico (2f)?',
          options: ['Una octava', 'Una quinta justa', 'Una tercera mayor'],
          answer: 0,
          explain: '2f es el doble de frecuencia que f: exactamente una octava.'
        }
      ],
      sources: ['puckette', 'roads']
    },
    {
      id: 'm02-l3',
      title: 'El espectro de cada forma',
      minutes: 5,
      patch: clean({ osc1: { wave: 'sawtooth', level: 0.8 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Cada forma de onda tiene una «firma» espectral: el **seno** solo la fundamental; el **triángulo**, armónicos impares que caen como 1/n²; la **cuadrada**, armónicos impares que caen como 1/n; la **sierra**, todos los enteros que caen como 1/n.'
        },
        {
          t: 'p',
          md: 'Por eso la sierra es tan brillante: su espectro está lleno hasta muy arriba. Y por eso, si cierras mucho el filtro, todas tienden a parecerse a un seno.'
        },
        {
          t: 'try',
          md: 'Mira el espectro de esta sierra: armónicos enteros decrecientes, como los peldaños de una escalera.',
          patch: clean({ osc1: { wave: 'sawtooth', level: 0.8 } }),
          note: 57
        },
        {
          t: 'try',
          md: 'Y el de una cuadrada: solo peldaños impares, más altos que en la sierra.',
          patch: clean({ osc1: { wave: 'square', level: 0.8 } }),
          note: 57
        },
        {
          t: 'quiz',
          id: 'q-2-4',
          q: '¿Qué forma tiene armónicos impares que caen como 1/n² (más suave que la cuadrada)?',
          options: ['Seno', 'Triángulo', 'Sierra'],
          answer: 1,
          explain: 'El triángulo tiene armónicos impares con amplitudes 1/n², por eso suena más dulce que la cuadrada.'
        }
      ],
      sources: ['roads', 'smith']
    },
    {
      id: 'm02-l4',
      title: 'Timbre = espectro + tiempo',
      minutes: 4,
      patch: clean({ osc1: { wave: 'sawtooth', level: 0.7 }, filter: { cutoff: 900, envAmount: 0.5 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'El timbre no es solo *qué* parciales hay, sino **cómo cambian en el tiempo**. Una nota de piano es brillante en el ataque y se oscurece al apagarse; una cuerda sostenida mantiene su color.'
        },
        {
          t: 'p',
          md: 'En el sintetizador, esa evolución la controlan la **envolvente de amplitud** (cuándo suena más o menos) y la **envolvente de filtro** (cuándo está más abierto o más cerrado). En los próximos módulos las manipularás a fondo.'
        },
        {
          t: 'quiz',
          id: 'q-2-5',
          q: 'Dos sonidos tienen el mismo espectro en un instante. ¿Pueden sonar distintos igualmente?',
          options: [
            'No, el timbre es solo el espectro instantáneo',
            'Sí, si la forma en que ese espectro evoluciona en el tiempo es diferente',
            'Solo si tienen distinto volumen'
          ],
          answer: 1,
          explain: 'El timbre también es dinámico: la evolución temporal de los parciales y de la amplitud forma parte de él.'
        }
      ],
      sources: ['sos', 'roads']
    }
  ]
};
