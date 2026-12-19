import type { Module } from '../types';
import { clean } from '../patches';

export const m02: Module = {
  id: 'm02',
  n: 2,
  title: 'Harmonics and spectrum',
  tagline: 'How sound breaks down and why each waveform sounds different.',
  level: 'basico',
  lessons: [
    {
      id: 'm02-l1',
      title: 'Fundamental and partials',
      minutes: 4,
      patch: clean({ osc1: { wave: 'sawtooth', level: 0.8 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'The **fundamental** is the lowest frequency of a harmonic sound: the one that defines the note we hear. Above it there may be many other frequencies: the **partials**.'
        },
        {
          t: 'p',
          md: 'When a partial is a whole-number multiple of the fundamental, we call it a **harmonic**: 2f, 3f, 4f… When it is not, it is an **inharmonic** partial (bells, metal, noises). The spectrum is the portrait of all of them.'
        },
        {
          t: 'quiz',
          id: 'q-2-1',
          q: 'What is the fundamental of a sound?',
          options: [
            'The highest frequency in the spectrum',
            'The lowest frequency, which defines the perceived note',
            'The total volume of the sound'
          ],
          answer: 1,
          explain: 'The fundamental is the base frequency; the higher partials are the harmonics that give it color.'
        },
        {
          t: 'quiz',
          id: 'q-2-2',
          q: 'An inharmonic partial is one that…',
          options: [
            'Sounds louder',
            'Is not a whole-number multiple of the fundamental',
            'Cannot be heard'
          ],
          answer: 1,
          explain: 'Harmonics are whole-number multiples (2f, 3f…); inharmonic partials are not, and they contribute metallic or bell-like timbres.'
        }
      ],
      sources: ['roads', 'smith']
    },
    {
      id: 'm02-l2',
      title: 'The harmonic series',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sine', level: 0.8 },
        osc2: { wave: 'sine', level: 0.4, octave: 0 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'If a note vibrates at **f**, its harmonics are **2f, 3f, 4f, 5f**… and they sound progressively higher. That succession —the **harmonic series**— lies behind musical intervals.'
        },
        {
          t: 'p',
          md: 'Between consecutive harmonics, just intervals appear: from f to 2f there is an **octave** (2:1), from 2f to 3f a just **fifth** (3:2), from 3f to 4f a just **fourth** (4:3), and from 4f to 5f a **major third** (5:4). That is why harmonic timbres sound “in tune” and inharmonic ones sound like percussion or metal to us.'
        },
        {
          t: 'challenge',
          id: 'ch-2-1',
          title: 'Listen to the second harmonic',
          md: 'You have two sines: Oscillator 1 plays the fundamental and Oscillator 2 is in the same octave. **Raise Oscillator 2 by +1 octave**: now you are hearing the fundamental and its second harmonic (2f) at the same time.',
          goal: {
            kind: 'param',
            path: 'osc2.octave',
            op: 'gte',
            value: 1,
            label: 'Oscillator 2 one octave above'
          },
          hint: 'Osc tab → Oscillator 2 “Octave” → +1.'
        },
        {
          t: 'quiz',
          id: 'q-2-3',
          q: 'What interval is there between the fundamental and its second harmonic (2f)?',
          options: ['An octave', 'A perfect fifth', 'A major third'],
          answer: 0,
          explain: '2f is twice the frequency of f: exactly one octave.'
        }
      ],
      sources: ['puckette', 'roads']
    },
    {
      id: 'm02-l3',
      title: 'The spectrum of each waveform',
      minutes: 5,
      patch: clean({ osc1: { wave: 'sawtooth', level: 0.8 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Each waveform has a spectral “signature”: a **sine** has only the fundamental; a **triangle**, odd harmonics that fall as 1/n²; a **square**, odd harmonics that fall as 1/n; a **sawtooth**, all whole-number harmonics, which fall as 1/n.'
        },
        {
          t: 'p',
          md: 'That is why the sawtooth is so bright: its spectrum is full all the way up. And that is why, if you close the filter far enough, they all tend to resemble a sine.'
        },
        {
          t: 'try',
          md: 'Look at the spectrum of this sawtooth: falling whole-number harmonics, like the steps of a staircase.',
          patch: clean({ osc1: { wave: 'sawtooth', level: 0.8 } }),
          note: 57
        },
        {
          t: 'try',
          md: 'And that of a square wave: only odd steps, taller than in the sawtooth.',
          patch: clean({ osc1: { wave: 'square', level: 0.8 } }),
          note: 57
        },
        {
          t: 'quiz',
          id: 'q-2-4',
          q: 'Which waveform has odd harmonics that fall as 1/n² (softer than the square wave)?',
          options: ['Sine', 'Triangle', 'Sawtooth'],
          answer: 1,
          explain: 'The triangle has odd harmonics with amplitudes of 1/n², which is why it sounds sweeter than the square wave.'
        }
      ],
      sources: ['roads', 'smith']
    },
    {
      id: 'm02-l4',
      title: 'Timbre = spectrum + time',
      minutes: 4,
      patch: clean({ osc1: { wave: 'sawtooth', level: 0.7 }, filter: { cutoff: 900, envAmount: 0.5 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Timbre is not only *which* partials are present, but **how they change over time**. A piano note is bright at the attack and darkens as it dies away; a sustained string keeps its color.'
        },
        {
          t: 'p',
          md: 'In a synthesizer, that evolution is controlled by the **amplitude envelope** (when it sounds louder or softer) and the **filter envelope** (when it is more open or more closed). In the coming modules you will manipulate them in depth.'
        },
        {
          t: 'quiz',
          id: 'q-2-5',
          q: 'Two sounds have the same spectrum at one instant. Can they still sound different?',
          options: [
            'No, timbre is only the instantaneous spectrum',
            'Yes, if the way that spectrum evolves over time is different',
            'Only if they have different volumes'
          ],
          answer: 1,
          explain: 'Timbre is also dynamic: the evolution of partials and amplitude over time is part of it.'
        }
      ],
      sources: ['sos', 'roads']
    }
  ]
};
