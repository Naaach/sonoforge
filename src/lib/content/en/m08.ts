import type { Module } from '../types';
import { clean } from '../patches';

export const m08: Module = {
  id: 'm08',
  n: 8,
  title: 'Additive synthesis',
  tagline: 'Building a timbre by adding partials, like Lego bricks.',
  level: 'avanzado',
  lessons: [
    {
      id: 'm08-l1',
      title: 'Adding partials',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sine', level: 0.8 },
        osc2: { wave: 'sawtooth', octave: 1, level: 0.4 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: '**Additive synthesis** builds the timbre by **adding** sine waves: each one is a partial with its own frequency and level. It is the reverse path of subtractive synthesis: instead of removing with a filter, you add pieces.'
        },
        {
          t: 'p',
          md: 'Joseph Fourier proved that any periodic sound can be broken down into a sum of sines. The harmonic series (2f, 3f, 4f…) is exactly that: the “skeleton” of all harmonic timbres.'
        },
        {
          t: 'challenge',
          id: 'ch-8-1',
          title: 'Add a pure partial',
          md: 'Oscillator 2 is on sawtooth. Change it to **Sine** and listen: you are now adding a pure sine (a single partial) to the fundamental.',
          goal: {
            kind: 'param',
            path: 'osc2.wave',
            op: 'eq',
            value: 'sine',
            label: 'Oscillator 2 on sine'
          },
          hint: 'Osc tab → “Waveform” of Oscillator 2 → Sine.'
        },
        {
          t: 'quiz',
          id: 'q-8-1',
          q: 'Additive synthesis builds timbres…',
          options: [
            'By adding sine waves (partials)',
            'By filtering a sawtooth',
            'Using only white noise'
          ],
          answer: 0,
          explain: 'Additive = adding partials (sines). Each partial contributes a frequency and a level to the timbre.'
        }
      ],
      sources: ['roads', 'ableton']
    },
    {
      id: 'm08-l2',
      title: 'Design your timbre with partials',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sine', level: 0.8 },
        osc2: { wave: 'sine', octave: 0, level: 0.2 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Play with the **partials** the lab gives you: oscillator 1 (the fundamental), oscillator 2 (which you can raise by an octave or in level) and the sub (an octave below). Raising oscillator 2 by an octave adds the **2f harmonic**; at −1 octave, you reinforce the low end.'
        },
        {
          t: 'challenge',
          id: 'ch-8-2',
          title: 'Add the 2f harmonic',
          md: 'Raise **Oscillator 2** to **+1 octave**. Now your timbre is the sum of the fundamental and its second harmonic (2f), which sounds an octave higher.',
          goal: {
            kind: 'param',
            path: 'osc2.octave',
            op: 'gte',
            value: 1,
            label: 'Oscillator 2 at +1 octave or more'
          },
          hint: 'Osc tab → “Octave” of Oscillator 2 → +1.'
        },
        {
          t: 'quiz',
          id: 'q-8-2',
          q: 'If you add a sine at twice the frequency to the fundamental, which harmonic do you add?',
          options: ['The 2f (second harmonic)', 'The 3f (third harmonic)', 'An inharmonic partial'],
          answer: 0,
          explain: '2f is the second harmonic: it lies an octave above the fundamental.'
        }
      ],
      sources: ['roads', 'smith']
    },
    {
      id: 'm08-l3',
      title: 'The limit of additive synthesis',
      minutes: 4,
      patch: clean({ osc1: { wave: 'sine', level: 0.8 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'For a timbre with, say, 20 partials, additive synthesis needs 20 oscillators and 20 envelopes per note. That is its weakness: it is **very expensive** and not very flexible when you want sweeps or complex attacks.'
        },
        {
          t: 'p',
          md: 'That is why **FM** (a few operators generate a great many partials) and **wavetable** synthesis (tables with thousands of pre-calculated harmonics) came about. Additive synthesis, however, remains the most intuitive way to understand what timbre is: each partial is an independent piece.'
        },
        {
          t: 'quiz',
          id: 'q-8-3',
          q: 'What is the main disadvantage of additive synthesis?',
          options: [
            'It needs many oscillators (one per partial)',
            'It does not allow creating harmonic timbres',
            'It cannot be used with MIDI keyboards'
          ],
          answer: 0,
          explain: 'Each partial requires its own oscillator and envelope: the cost grows a lot with the number of partials.'
        }
      ],
      sources: ['roads', 'chowning']
    }
  ]
};
