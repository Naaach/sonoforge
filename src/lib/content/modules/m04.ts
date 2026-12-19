import type { Module } from '../types';
import { clean } from '../patches';

const ENV_BASE = clean({
  osc1: { wave: 'sawtooth', level: 0.8 },
  filter: { type: 'lowpass', cutoff: 3200, q: 1, slope: 24, envAmount: 0 },
  ampEnv: { attack: 0.01, decay: 0.3, sustain: 0.8, release: 0.25 }
});

export const m04: Module = {
  id: 'm04',
  n: 4,
  title: 'Envolventes y amplitud',
  tagline: 'ADSR: dar forma al volumen y al filtro a lo largo del tiempo.',
  level: 'basico',
  lessons: [
    {
      id: 'm04-l1',
      title: 'La vida de una nota: ADSR',
      minutes: 4,
      patch: ENV_BASE,
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Una nota no empieza y termina de golpe: tiene una **forma en el tiempo**. La envolvente **ADSR** la describe con cuatro fases: **A**ttack (subida), **D**ecay (caída), **S**ustain (nivel sostenido) y **R**elease (caída final al soltar).'
        },
        {
          t: 'p',
          md: 'Mira la gráfica de envolvente del panel: el punto recorre las cuatro fases. Attack y Decay son **tiempos**; Sustain es un **nivel** (0–100 %); Release es un tiempo.'
        },
        {
          t: 'quiz',
          id: 'q-4-1',
          q: '¿Qué significa la S de ADSR?',
          options: ['Subida', 'Sustain (nivel sostenido)', 'Saturación'],
          answer: 1,
          explain: 'ADSR = Attack, Decay, Sustain, Release. Sustain es el nivel que se mantiene mientras la tecla sigue pulsada.'
        },
        {
          t: 'quiz',
          id: 'q-4-2',
          q: '¿Cuál de las cuatro fases es un nivel y no un tiempo?',
          options: ['Attack', 'Decay', 'Sustain', 'Release'],
          answer: 2,
          explain: 'Sustain es un nivel (0–1); Attack, Decay y Release son duraciones.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm04-l2',
      title: 'Attack',
      minutes: 4,
      patch: ENV_BASE,
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'El **Attack** es el tiempo que tarda la nota en pasar de silencio a su volumen máximo. Un ataque muy corto (1–10 ms) suena a golpe o «pluck»; uno largo (0,5–2 s) hace que el sonido «aparezca» poco a poco, como un pad o un arco.'
        },
        {
          t: 'challenge',
          id: 'ch-4-1',
          title: 'Haz que aparezca despacio',
          md: 'Sube el **Attack** a **0,8 s o más**, mantén una tecla y observa cómo la nota crece poco a poco en la gráfica.',
          goal: {
            kind: 'param',
            path: 'ampEnv.attack',
            op: 'gte',
            value: 0.8,
            label: 'Attack a 0,8 s o más'
          },
          hint: 'Pestaña Envolvente → «Attack» de la Envolvente de amplitud.'
        },
        {
          t: 'quiz',
          id: 'q-4-3',
          q: '¿Qué controla el Attack?',
          options: [
            'El tiempo que tarda la nota en alcanzar su máximo volumen',
            'El volumen máximo de la nota',
            'El tiempo que suena la nota tras soltar la tecla'
          ],
          answer: 0,
          explain: 'Attack es la rampa de subida desde el silencio hasta el pico.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm04-l3',
      title: 'Decay y Sustain',
      minutes: 4,
      patch: ENV_BASE,
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Tras el pico, el **Decay** hace caer el volumen hasta el nivel de **Sustain**, que se mantiene mientras tengas la tecla pulsada. Si Sustain está al 100 %, la nota no cae. Si está a 0, se apaga sola aunque sigas pulsando.'
        },
        {
          t: 'p',
          md: 'Piensa en un piano: el ataque es el golpe, el decay es cómo se apaga mientras la nota sigue sonando. Con Sustain a 0 conseguirás ese comportamiento «de pluck» que se apaga solo.'
        },
        {
          t: 'challenge',
          id: 'ch-4-2',
          title: 'Deja que se apague sola',
          md: 'Baja el **Sustain** al **5 % o menos** y mantén una tecla. La nota caerá hasta casi desaparecer aunque no sueltes.',
          goal: {
            kind: 'param',
            path: 'ampEnv.sustain',
            op: 'lte',
            value: 0.05,
            label: 'Sustain al 5 % o menos'
          },
          hint: 'Pestaña Envolvente → «Sustain» de la Envolvente de amplitud.'
        },
        {
          t: 'quiz',
          id: 'q-4-4',
          q: '¿Qué diferencia hay entre Decay y Sustain?',
          options: [
            'Decay es un tiempo de caída; Sustain es el nivel que se mantiene',
            'Son dos nombres para lo mismo',
            'Decay es el volumen máximo; Sustain es el ataque'
          ],
          answer: 0,
          explain: 'Decay es cuánto tarda en caer hasta el nivel de Sustain; Sustain es ese nivel sostenido.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm04-l4',
      title: 'Release',
      minutes: 4,
      patch: ENV_BASE,
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'El **Release** es el tiempo que tarda el sonido en desaparecer cuando sueltas la tecla. Corto = seco y preciso; largo = cola que se queda flotando.'
        },
        {
          t: 'challenge',
          id: 'ch-4-3',
          title: 'Dale una cola larga',
          md: 'Sube el **Release** a **1,2 s o más**, toca y suelta la tecla: el sonido sigue sonando mientras cae.',
          goal: {
            kind: 'param',
            path: 'ampEnv.release',
            op: 'gte',
            value: 1.2,
            label: 'Release a 1,2 s o más'
          },
          hint: 'Pestaña Envolvente → «Release» de la Envolvente de amplitud.'
        },
        {
          t: 'quiz',
          id: 'q-4-5',
          q: 'El Release actúa…',
          options: [
            'Al principio de la nota',
            'Cuando sueltas la tecla',
            'Solo si el sustain es 0'
          ],
          answer: 1,
          explain: 'El Release comienza en el momento en que se suelta la nota.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm04-l5',
      title: 'La envolvente de filtro',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { type: 'lowpass', cutoff: 700, q: 1.5, slope: 24, envAmount: 0.2 },
        filterEnv: { attack: 0.005, decay: 0.25, sustain: 0.1, release: 0.2 },
        ampEnv: { attack: 0.005, decay: 0.3, sustain: 0.8, release: 0.25 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'El sintetizador tiene una segunda envolvente: la **de filtro**. No cambia el volumen, sino el **cutoff** a lo largo del tiempo. Es lo que hace que un bajo o un pluck «abran» el filtro en el ataque y luego se oscurezcan.'
        },
        {
          t: 'p',
          md: 'La cantidad de efecto la marca **Envolvente → filtro** (`envAmount`). Si está a 0, la segunda envolvente no hace nada. La **Sustain** de esta envolvente también cuenta: si es baja, el filtro se cierra mientras mantienes la nota.'
        },
        {
          t: 'challenge',
          id: 'ch-4-4',
          title: 'Abre el filtro con la envolvente',
          md: 'Sube **Envolvente → filtro** por encima del **60 %** y toca. Verás cómo el filtro se abre de golpe al atacar y se cierra después.',
          goal: {
            kind: 'param',
            path: 'filter.envAmount',
            op: 'gte',
            value: 0.6,
            label: 'Envolvente → filtro al 60 % o más'
          },
          hint: 'Pestaña Filtro → knob «Envolvente → filtro».'
        },
        {
          t: 'quiz',
          id: 'q-4-6',
          q: '¿Qué hace la envolvente de filtro?',
          options: [
            'Cambia el volumen de la nota',
            'Modifica el cutoff del filtro a lo largo del tiempo',
            'Desafina los osciladores'
          ],
          answer: 1,
          explain: 'La envolvente de filtro mueve el cutoff en el tiempo según su ADSR y la cantidad (envAmount).'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm04-l6',
      title: 'Reto: replica la envolvente',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { type: 'lowpass', cutoff: 1400, q: 1, slope: 24, envAmount: 0 },
        ampEnv: { attack: 0.01, decay: 0.3, sustain: 0.8, release: 0.15 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'El objetivo es una nota de ataque lento y cola larga. Ajusta tu envolvente hasta que el medidor marque una similitud suficiente. El medidor compara el **tiempo de ataque** y el **tiempo de release** medidos sobre el sonido.'
        },
        {
          t: 'match',
          id: 'match-4-1',
          title: 'Ataque lento, cola larga',
          md: 'Escucha el objetivo y ajusta Attack y Release en tu versión. El resto del sonido ya coincide.',
          target: clean({
            osc1: { wave: 'sawtooth', level: 0.8 },
            filter: { type: 'lowpass', cutoff: 1400, q: 1, slope: 24, envAmount: 0 },
            ampEnv: { attack: 0.35, decay: 0.4, sustain: 0.7, release: 0.9 }
          }),
          threshold: 82,
          hint: 'Sube el Attack hasta unos 300–400 ms y el Release hasta unos 800–1000 ms.',
          note: 57
        }
      ],
      sources: ['sos', 'smith']
    }
  ]
};
