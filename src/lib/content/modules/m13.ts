import type { Module } from '../types';
import { clean } from '../patches';

export const m13: Module = {
  id: 'm13',
  n: 13,
  title: 'Proyecto final: tu kit de sonidos',
  tagline: 'Diseña, guarda y documenta un conjunto de sonidos propio.',
  level: 'experto',
  lessons: [
    {
      id: 'm13-l1',
      title: 'Tu kit de sonidos',
      minutes: 6,
      patch: clean(),
      note: 60,
      blocks: [
        {
          t: 'p',
          md: 'El proyecto final reúne todo lo aprendido. Construye **desde Init** (o desde un preset que conozcas) un kit de al menos **tres sonidos propios**: por ejemplo un bajo, un lead y un pad, o un pluck, un kick y una textura.'
        },
        {
          t: 'p',
          md: 'Para cada sonido: empieza por la onda y la octava, decide el filtro, da forma con las envolventes, añade movimiento con el LFO o la modulación y termina con los efectos. **Guarda cada preset** con un nombre que te diga algo.'
        },
        {
          t: 'challenge',
          id: 'ch-13-1',
          title: 'Guarda tres presets propios',
          md: 'Ve al Laboratorio, diseña tus sonidos y pulsa **Guardar** en cada uno. Cuando tengas al menos tres presets guardados, este objetivo se cumplirá.',
          goal: {
            kind: 'presets',
            min: 3,
            label: 'Al menos 3 presets propios guardados'
          },
          hint: 'Laboratorio → botón «Guardar» (arriba a la derecha del panel). Ponles un nombre.'
        },
        {
          t: 'tip',
          title: 'Sin prisa',
          md: 'No hace falta que suenen como un disco. Lo importante es que cada decisión sea **intencionada**: sabes por qué cada parámetro está donde está.'
        }
      ],
      sources: ['sos', 'roads']
    },
    {
      id: 'm13-l2',
      title: 'Documenta tu intención',
      minutes: 3,
      patch: clean(),
      note: 60,
      blocks: [
        {
          t: 'p',
          md: 'Un buen diseñador de sonido sabe **explicar** lo que hizo. Para cada preset, anota en una frase: qué querías conseguir, con qué osciladores/filtro/envolventes lo hiciste y qué probarías después.'
        },
        {
          t: 'p',
          md: 'Este ejercicio de **metacognición** consolida el aprendizaje: poner en palabras por qué un parámetro da un resultado te prepara para improvisar y resolver problemas nuevos.'
        },
        {
          t: 'quiz',
          id: 'q-13-1',
          q: '¿Por qué conviene documentar un sonido que has diseñado?',
          options: [
            'Porque te obliga a entender qué decisión causó qué resultado y te permite reproducirlo',
            'Porque así suena más fuerte',
            'Porque el sintetizador lo guarda automáticamente'
          ],
          answer: 0,
          explain: 'Explicar el proceso fija el aprendizaje y hace que tus sonidos sean reproducibles y mejorables.'
        }
      ],
      sources: ['ableton']
    },
    {
      id: 'm13-l3',
      title: 'Sigue explorando',
      minutes: 3,
      patch: clean(),
      note: 60,
      blocks: [
        {
          t: 'p',
          md: 'Has recorrido el camino completo: del fenómeno físico a la síntesis sustractiva, la FM y el diseño aplicado. Pero esto no se acaba aquí. El siguiente paso es **experimentar sin miedo** en el Laboratorio: carga presets, mezcla ideas, rompe cosas.'
        },
        {
          t: 'p',
          md: 'Ante un sinte nuevo no leas todos los knobs. Busca cinco cosas, en este orden: la **onda** del oscilador, el **cutoff** y la **resonancia**, cuánto **mueve la envolvente al filtro**, el **ADSR** de amplitud y el **destino del LFO**. Luego haz cuatro sonidos: un bajo sostenido, una línea acid, un pluck y un pad largo. Si te salen los cuatro, ya lo conoces.'
        },
        {
          t: 'p',
          md: 'Retos para seguir: consigue un sonido con FM + reverb que parezca una campana; construye un pad que respire con un LFO de 0,1 Hz; diseña un kick usando solo ruido y un filtro; y sobre todo: **vuelve a escuchar los presets** que guardaste hace unos módulos y mejóralos.'
        },
        {
          t: 'tip',
          title: 'Tu MPK, tu instrumento',
          md: 'Conecta el Akai y practica a diario: los knobs (CC 70–77) te dan ocho parámetros a mano. En Ajustes → MIDI puedes reasignarlos a lo que más uses. El objetivo es que diseñar un sonido te salga casi sin pensar.'
        },
        {
          t: 'quiz',
          id: 'q-13-2',
          q: '¿Cuál es la mejor forma de seguir mejorando después del curso?',
          options: [
            'Experimentar en el Laboratorio y volver a los retos con intención',
            'Memorizar los nombres de los presets',
            'Evitar tocar los parámetros para no romper nada'
          ],
          answer: 0,
          explain: 'La práctica deliberada —experimentar, escuchar, comparar— es la que consolida el oído y el criterio.'
        }
      ],
      sources: ['ableton', 'sos']
    }
  ]
};
