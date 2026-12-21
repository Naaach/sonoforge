import type { Module } from '../types';
import { clean } from '../patches';

export const m00: Module = {
  id: 'm00',
  n: 0,
  title: 'Fundamentos del sonido',
  tagline: 'Qué es el sonido, qué es una onda y cómo leer las gráficas.',
  level: 'iniciacion',
  lessons: [
    {
      id: 'm00-l1',
      title: '¿Qué es el sonido?',
      minutes: 3,
      patch: clean(),
      note: 60,
      blocks: [
        {
          t: 'p',
          md: 'Todo sonido empieza con una **vibración**. Cuando algo vibra —una cuerda, un altavoz, tu propia voz— empuja las moléculas de aire a su alrededor y esa presión viaja en forma de **onda** hasta tu oído. Tu cerebro la interpreta como sonido.'
        },
        {
          t: 'p',
          md: 'Un sintetizador no espera a que algo vibre: **fabrica la vibración**. Lo que ves en el osciloscopio es exactamente eso, la amplitud de la onda dibujada en el tiempo.'
        },
        {
          t: 'try',
          md: 'Activa el sonido, mantén una tecla y mira el osciloscopio: la línea se convierte en una onda.',
          patch: clean(),
          note: 60
        },
        {
          t: 'quiz',
          id: 'q-0-1',
          q: '¿Qué representa el osciloscopio?',
          options: [
            'El volumen total a lo largo de toda la canción',
            'La forma de la vibración (amplitud) a lo largo del tiempo',
            'Las notas que están sonando ahora mismo'
          ],
          answer: 1,
          explain: 'El osciloscopio dibuja amplitud frente a tiempo: la forma exacta de la onda.'
        },
        {
          t: 'quiz',
          id: 'q-0-2',
          q: '¿Qué hace falta para que exista sonido?',
          options: [
            'Una vibración que se transmita por un medio (aire, agua…)',
            'Solo electricidad',
            'Únicamente un altavoz'
          ],
          answer: 0,
          explain: 'El sonido es una vibración que viaja por un medio material. En el vacío no hay sonido.'
        }
      ],
      sources: ['puckette', 'roads']
    },
    {
      id: 'm00-l2',
      title: 'Frecuencia y tono',
      minutes: 4,
      patch: clean(),
      note: 60,
      blocks: [
        {
          t: 'p',
          md: 'La **frecuencia** es cuántas veces por segundo se repite la onda. Se mide en **hercios (Hz)**. Más Hz significa un sonido más agudo; menos Hz, más grave.'
        },
        {
          t: 'p',
          md: 'La nota La central (**A4**) vibra a **440 Hz**. Si duplicas la frecuencia (880 Hz) subes exactamente una **octava**. El estándar MIDI numera las notas: A4 es la nota 69, y cada número vecino es un semitono.'
        },
        {
          t: 'challenge',
          id: 'ch-0-1',
          title: 'Sube una octava',
          md: 'Lleva el **Oscilador 1** a +1 octava y vuelve a tocar. Después déjalo en 0 y compara: suena el doble de agudo porque su frecuencia se ha multiplicado por dos.',
          goal: {
            kind: 'param',
            path: 'osc1.octave',
            op: 'gte',
            value: 1,
            label: 'Oscilador 1 a una octava o más'
          },
          hint: 'En la pestaña Osc, mueve el knob «Octava» del Oscilador 1 hasta +1.'
        },
        {
          t: 'quiz',
          id: 'q-0-3',
          q: 'Si una nota vibra a 220 Hz, ¿a cuántos hercios vibrará una octava por encima?',
          options: ['110 Hz', '330 Hz', '440 Hz', '880 Hz'],
          answer: 2,
          explain: 'Una octava multiplica la frecuencia por 2: 220 × 2 = 440 Hz.'
        }
      ],
      sources: ['puckette', 'roads']
    },
    {
      id: 'm00-l3',
      title: 'Amplitud y volumen',
      minutes: 4,
      patch: clean(),
      note: 60,
      blocks: [
        {
          t: 'p',
          md: 'La **amplitud** es el tamaño de la vibración: cuánto se aparta la onda de su línea central. Más amplitud se percibe como **más volumen**. En el osciloscopio, la onda se hace más alta; en el espectro, suben todas sus barras.'
        },
        {
          t: 'p',
          md: 'Los decibelios no se suman como manzanas: cuentan **veces**, no cantidades. Doblar la amplitud son **+6 dB**; dejarla en la mitad, **−6 dB**. Y para que algo te parezca *el doble de fuerte* hacen falta unos **+10 dB**. Prueba: baja el nivel del Oscilador 1 del 100 % al 50 % (−6 dB) y fíjate en si lo oyes a la mitad o solo un poco más bajo.'
        },
        {
          t: 'p',
          md: 'El oído responde de forma logarítmica, así que la intensidad se mide en **decibelios (dB)**, no en proporciones simples. Duplicar la amplitud no «duplica» la sensación de volumen: para nuestro oído supone un aumento moderado.'
        },
        {
          t: 'challenge',
          id: 'ch-0-2',
          title: 'Haz que se apague',
          md: 'Baja el **Nivel** del Oscilador 1 por debajo del 50 % y toca. Observa cómo la onda se aplana y el sonido pierde fuerza. La frecuencia no cambia: solo la amplitud.',
          goal: {
            kind: 'param',
            path: 'osc1.level',
            op: 'lte',
            value: 0.5,
            label: 'Nivel del oscilador 1 al 50 % o menos'
          },
          hint: 'En la pestaña Osc, mueve el knob «Nivel» del Oscilador 1 hacia abajo.'
        },
        {
          t: 'quiz',
          id: 'q-0-4',
          q: 'Si duplicas la amplitud de una onda, ¿qué cambia principalmente?',
          options: [
            'La nota suena una octava más aguda',
            'El sonido se oye más fuerte; el tono no cambia',
            'El timbre se vuelve más metálico'
          ],
          answer: 1,
          explain: 'La amplitud controla el volumen. La frecuencia determina el tono; el timbre depende del espectro.'
        }
      ],
      sources: ['roads']
    },
    {
      id: 'm00-l4',
      title: 'Timbre: el color del sonido',
      minutes: 5,
      patch: clean(),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Dos instrumentos pueden tocar la misma nota, a la misma intensidad, y sonar completamente distintos. Esa diferencia es el **timbre**: el color o carácter del sonido.'
        },
        {
          t: 'p',
          md: 'El timbre depende sobre todo de qué **parciales** (frecuencias adicionales) acompañan a la fundamental y de cómo evolucionan en el tiempo. Un seno es una onda «pura»; una sierra añade muchísimos parciales y suena más brillante.'
        },
        {
          t: 'try',
          md: 'Escucha una sierra. Después cambia el oscilador 1 a seno y vuelve a tocar: misma nota, misma frecuencia… otro color.',
          patch: clean({ osc1: { wave: 'sawtooth', level: 0.8 } }),
          note: 57
        },
        {
          t: 'try',
          md: 'Y ahora un triángulo: menos brillante que la sierra, más dulce que la cuadrada.',
          patch: clean({ osc1: { wave: 'triangle', level: 0.8 } }),
          note: 57
        },
        {
          t: 'quiz',
          id: 'q-0-5',
          q: '¿Qué determina principalmente el timbre de un sonido?',
          options: [
            'La frecuencia fundamental',
            'La amplitud total',
            'Su espectro de parciales y cómo evoluciona en el tiempo'
          ],
          answer: 2,
          explain: 'El timbre es el color que aporta el conjunto de parciales (armónicos y no armónicos) y su evolución.'
        }
      ],
      sources: ['roads', 'ableton']
    },
    {
      id: 'm00-l5',
      title: 'Leer las gráficas',
      minutes: 5,
      patch: clean({ osc1: { wave: 'sawtooth', level: 0.8 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'El **osciloscopio** muestra *amplitud frente a tiempo*: la forma de la onda. Un seno puro se ve como una curva suave; una sierra, como una rampa que sube y cae de golpe.'
        },
        {
          t: 'p',
          md: 'El **analizador de espectro** muestra *amplitud frente a frecuencia*: cuánta energía hay en cada zona del espectro. Un seno puro es una sola montaña; una sierra, una escalera de armónicos que va bajando a medida que sube la frecuencia.'
        },
        {
          t: 'p',
          md: 'La **curva del filtro** dibuja su respuesta: qué frecuencias deja pasar. La **envolvente** dibuja el volumen a lo largo del tiempo. Juntas, estas cuatro gráficas son el mapa de todo lo que vas a aprender.'
        },
        {
          t: 'quiz',
          id: 'q-0-6',
          q: 'Ves una sola espiga en el espectro. ¿Qué tipo de onda es probablemente?',
          options: ['Una sierra', 'Una cuadrada', 'Un seno puro'],
          answer: 2,
          explain: 'El seno tiene una única componente de frecuencia: una sola espiga en el espectro.'
        },
        {
          t: 'quiz',
          id: 'q-0-7',
          q: 'En el osciloscopio, ¿qué indica que una onda es más «alta»?',
          options: ['Más frecuencia', 'Más amplitud', 'Más armónicos'],
          answer: 1,
          explain: 'La altura de la onda en la pantalla es su amplitud; la frecuencia se ve como «más ciclos» por unidad de tiempo.'
        }
      ],
      sources: ['smith', 'ableton']
    }
  ]
};
