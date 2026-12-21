import type { Module } from '../types';
import { clean } from '../patches';

export const m14: Module = {
  id: "m14",
  n: 14,
  title: "Del sonido a la canción",
  tagline: "Usa lo aprendido en un patrón de 4 pistas que suena a música.",
  level: "experto",
  lessons: [
    {
      id: "m14-l1",
      title: "El pulso",
      minutes: 6,
      blocks: [
        {
          t: "p",
          md: "Una canción empieza por el **pulso**. En 4/4 un compás tiene cuatro tiempos y cada tiempo se divide en cuatro **semicorcheas**: de ahí los 16 pasos de la rejilla. Cada casilla es una semicorchea; el BPM dice cuántos tiempos caben en un minuto."
        },
        {
          t: "p",
          md: "**Swing.** Con el swing a 0, los 16 pasos caen como un reloj. Al subirlo, los pasos **pares llegan un poco tarde** y los impares no se mueven: a 33 % cada pareja se reparte 66 / 33, un tresillo; a 50 %, 75 / 25, un galope. Pon charles en los 16 pasos y sube el swing: el ritmo pasa de marchar a caminar."
        },
        {
          t: "seq",
          id: "seq-14-1",
          pattern: {
            template: "vacio",
            bpm: 90,
            tracks: {}
          }
        },
        {
          t: "challenge",
          id: "ch-14-1",
          title: "Kick a cuatro tiempos",
          md: "Enciende el kick (pista 1) en los pasos **1, 5, 9 y 13**: un golpe por tiempo.",
          goal: {
            kind: "seq-steps",
            block: "seq-14-1",
            track: 0,
            on: [
              1,
              5,
              9,
              13
            ],
            max: 4,
            label: "Kick solo en los pasos 1, 5, 9 y 13"
          }
        },
        {
          t: "challenge",
          id: "ch-14-2",
          title: "Ajusta el tempo",
          md: "Sube el tempo a una zona de baile: entre **110 y 130 BPM**.",
          goal: {
            kind: "seq-tempo",
            block: "seq-14-1",
            min: 110,
            max: 130,
            label: "Tempo entre 110 y 130 BPM"
          }
        },
        {
          t: "quiz",
          id: "q-14-1",
          q: "¿Cuántas semicorcheas tiene un compás de 4/4?",
          options: [
            "8",
            "12",
            "16",
            "32"
          ],
          answer: 2,
          explain: "Cuatro tiempos × cuatro semicorcheas por tiempo = 16."
        }
      ],
      sources: [
        "sos"
      ],
      patch: clean(),
      note: 60
    },
    {
      id: "m14-l2",
      title: "Un hueco para cada sonido",
      minutes: 7,
      blocks: [
        {
          t: "p",
          md: "Cuando dos sonidos graves suenan a la vez se tapan. Aquí el bajo cae justo con el kick. **Dale un hueco a cada uno**: mueve el bajo a pasos donde el kick calla, y mira el espectro para ver cómo se reparten las frecuencias."
        },
        {
          t: "p",
          md: "Esto se llama **enmascaramiento**: cuando dos sonidos comparten zona, el más fuerte esconde al otro, y los graves tapan hacia arriba con más facilidad que al revés. Tienes tres salidas: **cuándo** suena (mueve los pasos), **dónde** suena (cambia de octava) y **qué** suena (filtra)."
        },
        {
          t: "seq",
          id: "seq-14-2",
          pattern: { template: 'vacio', tracks: { 0: { on: [1, 5, 9, 13] }, 2: { on: [1, 5, 9, 13] } } }
        },
        {
          t: "challenge",
          id: "ch-14-3",
          title: "El bajo sin tapar al kick",
          md: "Consigue que el bajo (pista 3) suene en **al menos 3 pasos** donde el kick calla.",
          goal: {
            kind: "seq-avoid",
            block: "seq-14-2",
            track: 2,
            other: 0,
            min: 3,
            label: "Bajo en ≥ 3 pasos sin kick"
          }
        },
        {
          t: "challenge",
          id: "ch-14-4",
          title: "Quita los graves del pluck",
          md: "Edita el sonido de la pista 4 y cámbiale el filtro a **high-pass**: así deja los graves al bajo.",
          goal: {
            kind: "seq-param",
            block: "seq-14-2",
            track: 3,
            path: "filter.type",
            op: "eq",
            value: "highpass",
            label: "Pluck con filtro high-pass"
          },
          hint: "Pulsa «Editar el sonido de la pista» con la pista 4 elegida."
        },
        {
          t: "quiz",
          id: "q-14-2",
          q: "¿Qué filtro deja pasar solo lo agudo y aparta los graves?",
          options: [
            "Low-pass",
            "High-pass",
            "Notch",
            "Ninguno"
          ],
          answer: 1,
          explain: "El high-pass elimina lo que está por debajo del cutoff."
        }
      ],
      sources: [
        "sos"
      ],
      patch: clean(),
      note: 60
    },
    {
      id: "m14-l3",
      title: "La envolvente marca el groove",
      minutes: 7,
      blocks: [
        {
          t: "p",
          md: "El bajo tiene sustain alto y release largo: suena **pegado** y emborrona el ritmo. Una envolvente corta (*staccato*) deja respirar el patrón. Y la **velocity** (los acentos) puede abrir el filtro si el sonido responde a ella."
        },
        {
          t: "seq",
          id: "seq-14-3",
          pattern: {
            template: "primer-loop",
            tracks: {
              2: {
                patch: {
                  ampEnv: {
                    sustain: 0.9,
                    release: 0.5
                  },
                  velToCutoff: 0.1
                }
              }
            }
          }
        },
        {
          t: "challenge",
          id: "ch-14-5",
          title: "Bajo staccato",
          md: "Edita el bajo (pista 3) y baja el **Sustain** de la envolvente de amplitud a 0,2 o menos.",
          goal: {
            kind: "seq-param",
            block: "seq-14-3",
            track: 2,
            path: "ampEnv.sustain",
            op: "lte",
            value: 0.2,
            label: "ampEnv.sustain ≤ 0,2"
          }
        },
        {
          t: "challenge",
          id: "ch-14-6",
          title: "Acentos que abren el filtro",
          md: "Sube **Vel → cutoff** del bajo a 0,5 o más y marca algún paso con acento (▲).",
          goal: {
            kind: "seq-param",
            block: "seq-14-3",
            track: 2,
            path: "velToCutoff",
            op: "gte",
            value: 0.5,
            label: "Vel → cutoff ≥ 0,5"
          }
        },
        {
          t: "quiz",
          id: "q-14-3",
          q: "¿Qué hace bajar el Sustain a casi cero?",
          options: [
            "La nota suena más fuerte",
            "La nota cae enseguida tras el ataque",
            "Cambia la afinación"
          ],
          answer: 1,
          explain: "Con sustain bajo la nota decae hasta casi el silencio aunque la tecla siga pulsada."
        }
      ],
      sources: [
        "sos"
      ],
      patch: clean(),
      note: 60
    },
    {
      id: "m14-l4",
      title: "Espacio y movimiento",
      minutes: 7,
      blocks: [
        {
          t: "p",
          md: "Un delay **a tempo** dibuja eco rítmico y el **glide** une notas en líneas tipo *acid*. Ambos son del sonido de la pista: edítalo en el rack. En el secuenciador el delay va sincronizado; aquí solo cuenta cuánto mandas."
        },
        {
          t: "seq",
          id: "seq-14-4",
          pattern: {
            template: "primer-loop",
            tracks: {
              3: {
                patch: {
                  fx: {
                    delayMix: 0
                  }
                }
              }
            }
          }
        },
        {
          t: "challenge",
          id: "ch-14-7",
          title: "Eco en el pluck",
          md: "Edita el pluck (pista 4) y sube el **Mix del delay** a 0,25 o más.",
          goal: {
            kind: "seq-param",
            block: "seq-14-4",
            track: 3,
            path: "fx.delayMix",
            op: "gte",
            value: 0.25,
            label: "Delay mix ≥ 0,25"
          }
        },
        {
          t: "challenge",
          id: "ch-14-8",
          title: "Línea acid en el bajo",
          md: "Edita el bajo (pista 3) y sube el **Glide** a 0,05 s o más.",
          goal: {
            kind: "seq-param",
            block: "seq-14-4",
            track: 2,
            path: "glide",
            op: "gte",
            value: 0.05,
            label: "Glide ≥ 0,05 s"
          }
        },
        {
          t: "quiz",
          id: "q-14-4",
          q: "¿Qué es el glide?",
          options: [
            "Un efecto de reverb",
            "El deslizamiento de una nota a la siguiente",
            "Un tipo de onda"
          ],
          answer: 1,
          explain: "El glide (portamento) hace que el tono viaje de la nota anterior a la nueva."
        }
      ],
      sources: [
        "sos"
      ],
      patch: clean(),
      note: 60
    },
    {
      id: "m14-l5",
      title: "Tu canción",
      minutes: 8,
      blocks: [
        {
          t: "p",
          md: "Todo junto. Esta rejilla es **la del Laboratorio**: lo que hagas aquí se guarda. Cambia el sonido de al menos dos pistas por uno **tuyo** (editado o guardado) y deja sonar el loop cuatro vueltas."
        },
        {
          t: "seq",
          id: "lab"
        },
        {
          t: "challenge",
          id: "ch-14-9",
          title: "Dos sonidos tuyos",
          md: "Edita el sonido de dos pistas en el rack, o asígnales presets propios.",
          goal: {
            kind: "seq-own",
            block: "lab",
            min: 2,
            label: "≥ 2 pistas con sonido propio"
          }
        },
        {
          t: "challenge",
          id: "ch-14-10",
          title: "Escucha tu loop",
          md: "Pulsa ▶ y deja que suene **4 vueltas**.",
          goal: {
            kind: "seq-loops",
            block: "lab",
            min: 4,
            label: "4 vueltas escuchadas"
          }
        },
        {
          t: "quiz",
          id: "q-14-5",
          q: "Si cambias la escala de La menor a La mayor, ¿qué pasa con tu patrón?",
          options: [
            "Se borra",
            "Se transpone a la nueva escala",
            "Suena igual"
          ],
          answer: 1,
          explain: "El patrón guarda grados de la escala, no notas: al cambiar de escala, las notas se adaptan."
        }
      ],
      sources: [
        "sos"
      ],
      patch: clean(),
      note: 60
    }
  ]
};
