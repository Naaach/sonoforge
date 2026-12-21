import type { Module } from '../types';
import { clean } from '../patches';
import { mergeParams } from '../../audio/params';
import { PRESET_BY_ID, presetParams } from '../../presets';

const BAJO = presetParams(PRESET_BY_ID['bajo-redondo']);
const BAJO_START = mergeParams(BAJO, {
  filter: { cutoff: 2600, q: 1, envAmount: 0.15 },
  ampEnv: { attack: 0.01, decay: 0.3, sustain: 0.55, release: 0.4 },
  filterEnv: { attack: 0.01, decay: 0.35, sustain: 0.5, release: 0.3 },
  osc2: { detune: 0 }
});

export const m07: Module = {
  id: 'm07',
  n: 7,
  title: 'Síntesis sustractiva completa',
  tagline: 'El oficio: construir bajos, leads, pads y plucks con lo aprendido.',
  level: 'intermedio',
  lessons: [
    {
      id: 'm07-l1',
      title: 'Anatomía de un bajo',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sawtooth', octave: -1, level: 0.82 },
        osc2: { wave: 'square', octave: -1, detune: 5, level: 0.3 },
        sub: { level: 0.5 },
        filter: { type: 'lowpass', cutoff: 2400, q: 1.5, slope: 24, envAmount: 0.3 },
        ampEnv: { attack: 0.003, decay: 0.2, sustain: 0.7, release: 0.15 },
        filterEnv: { attack: 0.003, decay: 0.15, sustain: 0.2, release: 0.15 }
      }),
      note: 45,
      blocks: [
        {
          t: 'p',
          md: 'Un bajo de sintetizador se construye con cuatro decisiones: **registro grave**, **onda con cuerpo**, **filtro cerrado** y **envolvente rápida**. No necesita muchas piezas: necesita las correctas.'
        },
        {
          t: 'p',
          md: 'Receta: sierra + cuadrada una octava abajo, algo de **sub** para el peso, filtro low-pass con un toque de resonancia, y una envolvente de filtro que da mordiente en el ataque. Ya tienes casi todo montado; solo falta oscurecerlo un poco.'
        },
        {
          t: 'challenge',
          id: 'ch-7-1',
          title: 'Cierra el bajo',
          md: 'Baja el **Cutoff** por debajo de **700 Hz** para que el bajo suene redondo y no invada los medios.',
          goal: {
            kind: 'param',
            path: 'filter.cutoff',
            op: 'lte',
            value: 700,
            label: 'Cutoff a 700 Hz o menos'
          },
          hint: 'Pestaña Filtro → knob «Cutoff».'
        },
        {
          t: 'quiz',
          id: 'q-7-1',
          q: '¿Qué tres elementos dan «peso» a un bajo sintético?',
          options: [
            'Registro grave, sub-oscilador y filtro paso bajo',
            'Reverb grande, delay y chorus',
            'Ataque lento, sustain alto y release infinito'
          ],
          answer: 0,
          explain: 'El peso viene de las frecuencias graves: octava baja, sub y filtro low-pass.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm07-l2',
      title: 'Anatomía de un lead',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sawtooth', octave: 0, detune: 0, level: 0.72 },
        osc2: { wave: 'sawtooth', octave: 0, detune: 9, level: 0.35 },
        sub: { level: 0.1 },
        filter: { type: 'lowpass', cutoff: 1200, q: 1.2, slope: 24, envAmount: 0.35 },
        ampEnv: { attack: 0.008, decay: 0.25, sustain: 0.75, release: 0.3 },
        filterEnv: { attack: 0.01, decay: 0.25, sustain: 0.4, release: 0.3 },
        glide: 0.06,
        lfo: { wave: 'sine', rate: 5.4, depth: 0.12, target: 'pitch' },
        fx: { delayTime: 0.28, delayFeedback: 0.32, delayMix: 0.18, reverbMix: 0.1, drive: 0.05 }
      }),
      note: 69,
      blocks: [
        {
          t: 'p',
          md: 'Un **lead** es un sonido protagonista, normalmente en una sola nota y con carácter. Receta: dos sierras desafinadas, ataque rápido, algo de glide y un filtro más bien abierto. Un toque de vibrato y de delay lo hace cantar.'
        },
        {
          t: 'p',
          md: 'El **detune** entre las dos sierras es lo que le da anchura y movimiento. La envelope de filtro con sustain medio mantiene el brillo durante la nota.'
        },
        {
          t: 'challenge',
          id: 'ch-7-2',
          title: 'Abre el lead',
          md: 'Sube el **Cutoff** a **2800 Hz o más** y toca. El lead pasa de apagado a brillante y presente.',
          goal: {
            kind: 'param',
            path: 'filter.cutoff',
            op: 'gte',
            value: 2800,
            label: 'Cutoff a 2800 Hz o más'
          },
          hint: 'Pestaña Filtro → knob «Cutoff».'
        },
        {
          t: 'quiz',
          id: 'q-7-2',
          q: '¿Qué aporta el detune entre los dos osciladores de un lead?',
          options: [
            'Anchura, batido y movimiento',
            'Más graves',
            'Una nota más aguda'
          ],
          answer: 0,
          explain: 'Al separar ligeramente las afinaciones, las sierras se suman con batido y el sonido se ensancha.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm07-l3',
      title: 'Anatomía de un pad',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sawtooth', octave: 0, detune: -7, level: 0.55 },
        osc2: { wave: 'triangle', octave: 0, detune: 7, level: 0.5 },
        sub: { level: 0.15 },
        filter: { type: 'lowpass', cutoff: 1150, q: 0.7, slope: 24, envAmount: 0.15 },
        ampEnv: { attack: 0.08, decay: 0.8, sustain: 0.8, release: 1.3 },
        filterEnv: { attack: 0.7, decay: 0.6, sustain: 0.5, release: 0.8 },
        lfo: { wave: 'sine', rate: 0.25, depth: 0.2, target: 'cutoff' },
        fx: { delayTime: 0.42, delayFeedback: 0.35, delayMix: 0.16, reverbMix: 0.55, drive: 0 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Un **pad** es una capa atmosférica que sostiene la armonía. Necesita **ataque lento**, filtro suave, movimiento lento (un LFO al cutoff) y espacio (reverb). No debe robar protagonismo: su encanto está en los matices.'
        },
        {
          t: 'challenge',
          id: 'ch-7-3',
          title: 'Haz que el pad respire',
          md: 'Sube el **Attack** de la envolvente de amplitud a **0,45 s o más**. La nota ahora aparece lentamente, como un arco.',
          goal: {
            kind: 'param',
            path: 'ampEnv.attack',
            op: 'gte',
            value: 0.45,
            label: 'Attack a 0,45 s o más'
          },
          hint: 'Pestaña Envolvente → «Attack» de la envolvente de amplitud.'
        },
        {
          t: 'quiz',
          id: 'q-7-3',
          q: '¿Qué envolvente necesita principalmente un pad?',
          options: [
            'Ataque muy corto y sustain cero',
            'Ataque lento y release largo',
            'Ataque y release instantáneos'
          ],
          answer: 1,
          explain: 'El pad entra despacio (attack largo) y se queda flotando al soltar (release largo).'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm07-l4',
      title: 'Anatomía de un pluck',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'triangle', octave: 1, detune: 0, level: 0.6 },
        osc2: { wave: 'sine', octave: 0, detune: 0, level: 0.4 },
        filter: { type: 'lowpass', cutoff: 4200, q: 2, slope: 24, envAmount: 0.2 },
        ampEnv: { attack: 0.002, decay: 0.16, sustain: 0.5, release: 0.22 },
        filterEnv: { attack: 0.002, decay: 0.12, sustain: 0, release: 0.15 },
        fx: { delayTime: 0.22, delayFeedback: 0.3, delayMix: 0.22, reverbMix: 0.25, drive: 0 }
      }),
      note: 72,
      blocks: [
        {
          t: 'p',
          md: 'Un **pluck** es un sonido punteado: ataque inmediato y caída rápida. La clave está en una **Sustain baja o cero** en la envolvente de amplitud y un **Decay corto**. Añade un delay generoso y tienes un arpegio listo.'
        },
        {
          t: 'challenge',
          id: 'ch-7-4',
          title: 'Conviértelo en pluck',
          md: 'Baja el **Sustain** de la envolvente de amplitud al **12 % o menos**: la nota se apagará sola aunque mantengas la tecla.',
          goal: {
            kind: 'param',
            path: 'ampEnv.sustain',
            op: 'lte',
            value: 0.12,
            label: 'Sustain al 12 % o menos'
          },
          hint: 'Pestaña Envolvente → «Sustain» de la envolvente de amplitud.'
        },
        {
          t: 'quiz',
          id: 'q-7-4',
          q: '¿Qué dos ajustes convierten una nota sostenida en un pluck?',
          options: [
            'Sustain bajo y Decay corto',
            'Attack largo y Release largo',
            'Sub alto y filtro abierto'
          ],
          answer: 0,
          explain: 'El pluck necesita que la nota caiga rápido: Sustain a 0 (o muy bajo) y Decay corto.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm07-l5',
      title: 'Anatomía de un kick',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sine', octave: 0, detune: 0, level: 0.95 },
        osc2: { wave: 'sine', octave: 0, detune: 0, level: 0 },
        sub: { level: 0 },
        noise: { level: 0.04 },
        filter: { type: 'lowpass', cutoff: 900, q: 0.6, slope: 24, envAmount: 0.8 },
        ampEnv: { attack: 0.001, decay: 0.5, sustain: 0.4, release: 0.2 },
        filterEnv: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.1 },
        fx: { drive: 0.15, reverbMix: 0.02, delayMix: 0 }
      }),
      note: 48,
      blocks: [
        {
          t: 'p',
          md: 'Un **kick** sintético es un seno grave con una caída de volumen muy rápida. Cuanto más grave lo pongas y más corto sea el decay, más «patada». Un toque de ruido en el ataque da el «clic» inicial.'
        },
        {
          t: 'p',
          md: '**Truco para el *pitch drop*:** pon el **Glide** en 0,06 s, toca una nota muy aguda (C6) y luego una muy grave (C2). La segunda cae cuatro octavas en un instante: ese es el golpe de un kick. Con 0,02 s es casi un clic; con 0,3 s, un láser. Solo cae la primera grave: si la repites, ya no hay salto.'
        },
        {
          t: 'p',
          md: 'Los kicks comerciales suelen tener también una caída de tono muy rápida (el llamado *pitch drop*). En este laboratorio puedes acercarte mucho con un seno una octava abajo y una envolvente muy corta.'
        },
        {
          t: 'challenge',
          id: 'ch-7-5',
          title: 'Baja el kick una octava',
          md: 'Pon el **Oscilador 1** a **−1 octava** y toca C3. Después acorta el Decay de la envolvente de amplitud hasta 0,3 s y baja el Sustain a 0: tendrás tu patada.',
          goal: {
            kind: 'param',
            path: 'osc1.octave',
            op: 'eq',
            value: -1,
            label: 'Oscilador 1 a −1 octava'
          },
          hint: 'Pestaña Osc → «Octava» del Oscilador 1 → −1.'
        },
        {
          t: 'quiz',
          id: 'q-7-5',
          q: '¿Qué hace que un kick suene a «patada»?',
          options: [
            'Un seno grave con caída de volumen muy rápida',
            'Un ataque lento y mucha reverberación',
            'Una sierra aguda sostenida'
          ],
          answer: 0,
          explain: 'El kick se basa en un grave con envolvente muy corta (y, en kicks reales, una caída de tono rápida).'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm07-l6',
      title: 'Reto final: replica tu primer bajo',
      minutes: 6,
      patch: BAJO_START,
      note: 45,
      blocks: [
        {
          t: 'p',
          md: 'Es el momento de juntar todo. El objetivo es un bajo redondo con mordiente en el ataque. Tu punto de partida es más brillante y con menos carácter. Ajusta osciladores, filtro y envolventes hasta acercarte.'
        },
        {
          t: 'match',
          id: 'match-7-1',
          title: 'Replica el bajo redondo',
          md: 'Escucha el objetivo y tu versión. Pista: el objetivo tiene el filtro bastante cerrado, el octavador del oscilador 2 ligeramente desafinado y una envolvente de filtro que abre un instante. Puntuación mínima: 75.',
          target: BAJO,
          threshold: 75,
          hint: 'Cutoff sobre 420 Hz, resonancia ~2.4, Env → filtro ~0.55, osc2 detune ~6, ataque/decay cortos.',
          note: 45
        }
      ],
      sources: ['sos']
    }
  ]
};
