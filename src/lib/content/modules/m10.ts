import type { Module } from '../types';
import { clean } from '../patches';

export const m10: Module = {
  id: 'm10',
  n: 10,
  title: 'Wavetable y granular',
  tagline: 'Dos formas de ir más allá: tablas de onda que se recorren y granos de sonido.',
  level: 'avanzado',
  lessons: [
    {
      id: 'm10-l1',
      title: '¿Qué es una wavetable?',
      minutes: 5,
      patch: clean({ osc1: { wave: 'sawtooth', level: 0.8 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Una **wavetable** es una tabla con muchas «instantáneas» de un ciclo de onda. Un sintetizador wavetable **recorre** esa tabla (la *posición*): al pasar de un ciclo a otro, el timbre **se transforma** suavemente. Es como tener muchas formas de onda y deslizarse de una a otra.'
        },
        {
          t: 'p',
          md: 'Ventaja frente a la sustractiva: puedes obtener espectros muy complejos sin filtro, y hacer que evolucionen con el tiempo (un movimiento que se puede modular con un LFO o una envolvente). '
        },
        {
          t: 'p',
          md: 'Tus osciladores clásicos (seno, triángulo, sierra, cuadrada) son, en cierto sentido, wavetables de un solo fotograma. En Sonoforge puedes cambiar entre esas «tablas» con el selector de forma de onda y ver cómo cambia el espectro.'
        },
        {
          t: 'quiz',
          id: 'q-10-1',
          q: '¿Qué hace un sintetizador wavetable que no hace un oscilador clásico?',
          options: [
            'Recorrer una tabla de ciclos de onda y morphar el timbre',
            'Eliminar las frecuencias agudas',
            'Solo generar ruido'
          ],
          answer: 0,
          explain: 'La wavetable contiene múltiples ciclos; al moverse por ella el timbre cambia de forma continua (morphing).'
        }
      ],
      sources: ['roads']
    },
    {
      id: 'm10-l2',
      title: 'Síntesis granular',
      minutes: 5,
      patch: clean({ osc1: { wave: 'sine', level: 0.8 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'La **síntesis granular** trocea un sonido en **granos**: fragmentos de unos pocos milisegundos (10–100 ms). Reproduciendo muchos granos por segundo —con su propia posición, afinación y duración— se construyen texturas, nubes, pads infinitos y sonidos imposibles.'
        },
        {
          t: 'p',
          md: 'Los parámetros clave son la **densidad** (granos por segundo), el **tamaño** del grano, su **posición** en el sonido fuente, la **afinación** y la **ventana** (forma de entrada/salida del grano). Un grano cortado en seco hace «clic»; con una ventana suave, se funde.'
        },
        {
          t: 'tip',
          title: 'Dónde probarlo',
          md: 'Este laboratorio se centra en síntesis clásica y FM. Para explorar el granular necesitarás una herramienta con motor de granos. Lo que aprendas aquí —ventanas, densidad, espectro— te servirá para entenderlo el primer día.'
        },
        {
          t: 'quiz',
          id: 'q-10-2',
          q: 'Un grano de síntesis granular es…',
          options: [
            'Un fragmento muy corto de sonido (de milisegundos)',
            'Una nota MIDI repetida',
            'Un tipo de filtro'
          ],
          answer: 0,
          explain: 'El grano es la unidad mínima: un trozo breve de una señal, con una ventana que suaviza sus bordes.'
        },
        {
          t: 'quiz',
          id: 'q-10-3',
          q: '¿Qué parámetro controla cuántos granos suenan por segundo?',
          options: ['El tamaño', 'La densidad', 'El ratio FM'],
          answer: 1,
          explain: 'La densidad (grains per second) determina cuántos granos se disparan por unidad de tiempo.'
        }
      ],
      sources: ['roads']
    }
  ]
};
