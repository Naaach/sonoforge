import type { Module } from '../types';
import { clean } from '../patches';

export const m10: Module = {
  id: 'm10',
  n: 10,
  title: 'Wavetable and granular',
  tagline: 'Two ways to go further: wave tables you scan through and grains of sound.',
  level: 'avanzado',
  lessons: [
    {
      id: 'm10-l1',
      title: 'What is a wavetable?',
      minutes: 5,
      patch: clean({ osc1: { wave: 'sawtooth', level: 0.8 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'A **wavetable** is a table with many “snapshots” of a wave cycle. A wavetable synthesizer **scans** that table (the *position*): as it moves from one cycle to the next, the timbre **morphs** smoothly. It is like having many waveforms and sliding from one to another.'
        },
        {
          t: 'p',
          md: 'Advantage over subtractive synthesis: you can get very complex spectra without a filter, and make them evolve over time (a movement you can modulate with an LFO or an envelope). '
        },
        {
          t: 'p',
          md: 'Your classic oscillators (sine, triangle, saw, square) are, in a sense, single-frame wavetables. In Sonoforge you can switch between those “tables” with the waveform selector and see how the spectrum changes.'
        },
        {
          t: 'quiz',
          id: 'q-10-1',
          q: 'What does a wavetable synthesizer do that a classic oscillator does not?',
          options: [
            'Scan through a table of wave cycles and morph the timbre',
            'Remove the high frequencies',
            'Only generate noise'
          ],
          answer: 0,
          explain: 'The wavetable contains multiple cycles; moving through it changes the timbre continuously (morphing).'
        }
      ],
      sources: ['roads']
    },
    {
      id: 'm10-l2',
      title: 'Granular synthesis',
      minutes: 5,
      patch: clean({ osc1: { wave: 'sine', level: 0.8 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: '**Granular synthesis** chops a sound into **grains**: fragments of a few milliseconds (10–100 ms). By playing many grains per second —each with its own position, pitch and duration— you build textures, clouds, endless pads and impossible sounds.'
        },
        {
          t: 'p',
          md: 'The key parameters are the **density** (grains per second), the **size** of the grain, its **position** in the source sound, the **pitch** and the **window** (the grain’s fade-in/fade-out shape). A grain cut dead makes a “click”; with a smooth window, it blends in.'
        },
        {
          t: 'tip',
          title: 'Where to try it',
          md: 'This laboratory focuses on classic and FM synthesis. To explore granular you will need a tool with a grain engine. What you learn here —windows, density, spectrum— will help you understand it on the first day.'
        },
        {
          t: 'quiz',
          id: 'q-10-2',
          q: 'A grain in granular synthesis is…',
          options: [
            'A very short fragment of sound (a few milliseconds)',
            'A repeated MIDI note',
            'A type of filter'
          ],
          answer: 0,
          explain: 'The grain is the smallest unit: a brief piece of a signal, with a window that smooths its edges.'
        },
        {
          t: 'quiz',
          id: 'q-10-3',
          q: 'Which parameter controls how many grains sound per second?',
          options: ['The size', 'The density', 'The FM ratio'],
          answer: 1,
          explain: 'Density (grains per second) determines how many grains are triggered per unit of time.'
        }
      ],
      sources: ['roads']
    }
  ]
};
