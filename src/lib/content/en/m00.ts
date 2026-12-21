import type { Module } from '../types';
import { clean } from '../patches';

export const m00: Module = {
  id: 'm00',
  n: 0,
  title: 'Sound fundamentals',
  tagline: 'What sound is, what a wave is, and how to read the graphs.',
  level: 'iniciacion',
  lessons: [
    {
      id: 'm00-l1',
      title: 'What is sound?',
      minutes: 3,
      patch: clean(),
      note: 60,
      blocks: [
        {
          t: 'p',
          md: 'Every sound starts with a **vibration**. When something vibrates —a string, a speaker, your own voice— it pushes the air molecules around it, and that pressure travels as a **wave** to your ear. Your brain interprets it as sound.'
        },
        {
          t: 'p',
          md: 'A synthesizer does not wait for something to vibrate: **it creates the vibration**. What you see on the oscilloscope is exactly that: the amplitude of the wave plotted over time.'
        },
        {
          t: 'try',
          md: 'Turn on the sound, hold down a key, and look at the oscilloscope: the line becomes a wave.',
          patch: clean(),
          note: 60
        },
        {
          t: 'quiz',
          id: 'q-0-1',
          q: 'What does the oscilloscope represent?',
          options: [
            'The total volume throughout the entire song',
            'The shape of the vibration (amplitude) over time',
            'The notes that are currently playing'
          ],
          answer: 1,
          explain: 'The oscilloscope plots amplitude against time: the exact shape of the wave.'
        },
        {
          t: 'quiz',
          id: 'q-0-2',
          q: 'What is needed for sound to exist?',
          options: [
            'A vibration that is transmitted through a medium (air, water…)',
            'Only electricity',
            'Just a speaker'
          ],
          answer: 0,
          explain: 'Sound is a vibration that travels through a physical medium. In a vacuum, there is no sound.'
        }
      ],
      sources: ['puckette', 'roads']
    },
    {
      id: 'm00-l2',
      title: 'Frequency and pitch',
      minutes: 4,
      patch: clean(),
      note: 60,
      blocks: [
        {
          t: 'p',
          md: '**Frequency** is how many times per second the wave repeats. It is measured in **hertz (Hz)**. More Hz means a higher-pitched sound; fewer Hz, a lower-pitched one.'
        },
        {
          t: 'p',
          md: 'Middle A (**A4**) vibrates at **440 Hz**. If you double the frequency (880 Hz), you go up exactly one **octave**. The MIDI standard numbers the notes: A4 is note 69, and each neighboring number is one semitone.'
        },
        {
          t: 'challenge',
          id: 'ch-0-1',
          title: 'Go up an octave',
          md: 'Take **Oscillator 1** up +1 octave and play again. Then leave it at 0 and compare: it sounds twice as high because its frequency has been multiplied by two.',
          goal: {
            kind: 'param',
            path: 'osc1.octave',
            op: 'gte',
            value: 1,
            label: 'Oscillator 1 at one octave or more'
          },
          hint: 'In the Osc tab, move the Oscillator 1 “Octave” knob up to +1.'
        },
        {
          t: 'quiz',
          id: 'q-0-3',
          q: 'If a note vibrates at 220 Hz, at what frequency will it vibrate one octave higher?',
          options: ['110 Hz', '330 Hz', '440 Hz', '880 Hz'],
          answer: 2,
          explain: 'An octave doubles the frequency: 220 × 2 = 440 Hz.'
        }
      ],
      sources: ['puckette', 'roads']
    },
    {
      id: 'm00-l3',
      title: 'Amplitude and volume',
      minutes: 4,
      patch: clean(),
      note: 60,
      blocks: [
        {
          t: 'p',
          md: '**Amplitude** is the size of the vibration: how far the wave moves away from its center line. More amplitude is perceived as **more volume**. On the oscilloscope, the wave grows taller; in the spectrum, all of its bars rise.'
        },
        {
          t: 'p',
          md: 'Decibels do not add up like apples: they count **times**, not amounts. Doubling the amplitude is **+6 dB**; halving it, **−6 dB**. And for something to sound *twice as loud* you need about **+10 dB**. Try it: lower Oscillator 1 level from 100 % to 50 % (−6 dB) and notice whether it sounds half as loud or just a bit quieter.'
        },
        {
          t: 'p',
          md: 'The ear responds logarithmically, so intensity is measured in **decibels (dB)**, not in simple ratios. Doubling the amplitude does not “double” the sensation of volume: to our ears it is a moderate increase.'
        },
        {
          t: 'challenge',
          id: 'ch-0-2',
          title: 'Make it fade out',
          md: 'Lower the **Level** of Oscillator 1 below 50% and play. Watch how the wave flattens and the sound loses strength. The frequency does not change: only the amplitude.',
          goal: {
            kind: 'param',
            path: 'osc1.level',
            op: 'lte',
            value: 0.5,
            label: 'Oscillator 1 level at 50% or less'
          },
          hint: 'In the Osc tab, move the Oscillator 1 “Level” knob down.'
        },
        {
          t: 'quiz',
          id: 'q-0-4',
          q: 'If you double the amplitude of a wave, what mainly changes?',
          options: [
            'The note sounds an octave higher',
            'The sound is heard louder; the pitch does not change',
            'The timbre becomes more metallic'
          ],
          answer: 1,
          explain: 'Amplitude controls volume. Frequency determines pitch; timbre depends on the spectrum.'
        }
      ],
      sources: ['roads']
    },
    {
      id: 'm00-l4',
      title: 'Timbre: the color of sound',
      minutes: 5,
      patch: clean(),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Two instruments can play the same note at the same intensity and sound completely different. That difference is **timbre**: the color or character of the sound.'
        },
        {
          t: 'p',
          md: 'Timbre depends above all on which **partials** (additional frequencies) accompany the fundamental and how they evolve over time. A sine is a “pure” wave; a sawtooth adds a great many partials and sounds brighter.'
        },
        {
          t: 'try',
          md: 'Listen to a sawtooth. Then change Oscillator 1 to sine and play again: same note, same frequency… a different color.',
          patch: clean({ osc1: { wave: 'sawtooth', level: 0.8 } }),
          note: 57
        },
        {
          t: 'try',
          md: 'And now a triangle: less bright than the sawtooth, sweeter than the square wave.',
          patch: clean({ osc1: { wave: 'triangle', level: 0.8 } }),
          note: 57
        },
        {
          t: 'quiz',
          id: 'q-0-5',
          q: 'What mainly determines the timbre of a sound?',
          options: [
            'The fundamental frequency',
            'The total amplitude',
            'Its spectrum of partials and how it evolves over time'
          ],
          answer: 2,
          explain: 'Timbre is the color contributed by the set of partials (harmonic and inharmonic) and their evolution.'
        }
      ],
      sources: ['roads', 'ableton']
    },
    {
      id: 'm00-l5',
      title: 'Reading the graphs',
      minutes: 5,
      patch: clean({ osc1: { wave: 'sawtooth', level: 0.8 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'The **oscilloscope** shows *amplitude against time*: the shape of the wave. A pure sine looks like a smooth curve; a sawtooth, like a ramp that rises and then drops suddenly.'
        },
        {
          t: 'p',
          md: 'The **spectrum analyzer** shows *amplitude against frequency*: how much energy is in each region of the spectrum. A pure sine is a single mountain; a sawtooth, a staircase of harmonics that slopes down as frequency rises.'
        },
        {
          t: 'p',
          md: 'The **filter curve** draws its response: which frequencies it lets through. The **envelope** plots volume over time. Together, these four graphs are the map of everything you are going to learn.'
        },
        {
          t: 'quiz',
          id: 'q-0-6',
          q: 'You see a single spike in the spectrum. What type of wave is it probably?',
          options: ['A sawtooth', 'A square wave', 'A pure sine'],
          answer: 2,
          explain: 'A sine has a single frequency component: one lone spike in the spectrum.'
        },
        {
          t: 'quiz',
          id: 'q-0-7',
          q: 'On the oscilloscope, what indicates that a wave is “taller”?',
          options: ['More frequency', 'More amplitude', 'More harmonics'],
          answer: 1,
          explain: 'The height of the wave on the screen is its amplitude; frequency appears as “more cycles” per unit of time.'
        }
      ],
      sources: ['smith', 'ableton']
    }
  ]
};
