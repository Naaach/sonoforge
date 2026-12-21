import type { Module } from '../types';
import { clean } from '../patches';

export const m09: Module = {
  id: 'm09',
  n: 9,
  title: 'FM synthesis',
  tagline: 'One oscillator modulates another: few operators, infinite partials.',
  level: 'avanzado',
  lessons: [
    {
      id: 'm09-l1',
      title: 'One oscillator modulates another',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sine', level: 0.8 },
        osc2: { level: 0 },
        fm: { amount: 0, ratio: 2 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'In **FM synthesis** (*Frequency Modulation*) one oscillator —the **modulator**— changes the frequency of another —the **carrier**— hundreds of times per second. The result does not sound like two notes, but like a completely new timbre.'
        },
        {
          t: 'p',
          md: 'The magic: a few operators generate a great many partials, even inharmonic ones. It is the technique behind most bells, electric pianos, metallic basses and “digital” effects of the 80s.'
        },
        {
          t: 'challenge',
          id: 'ch-9-1',
          title: 'Turn on FM',
          md: 'Raise the **FM amount** to **30% or more** and play. Your clean sine turns into a bright, metallic timbre.',
          goal: {
            kind: 'param',
            path: 'fm.amount',
            op: 'gte',
            value: 0.3,
            label: 'FM amount at 30% or more'
          },
          hint: 'Osc tab → “Sub · Noise · FM” group → “FM · amount” knob.'
        },
        {
          t: 'quiz',
          id: 'q-9-1',
          q: 'What does FM synthesis consist of?',
          options: [
            'One oscillator modulates the frequency of another',
            'Sine waves of different frequencies are added',
            'The spectrum is carved with a filter'
          ],
          answer: 0,
          explain: 'FM = frequency modulation: the modulator varies the frequency of the carrier and creates new partials.'
        }
      ],
      sources: ['chowning', 'roads']
    },
    {
      id: 'm09-l2',
      title: 'Ratio and metallic timbres',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sine', level: 0.8 },
        fm: { amount: 0.5, ratio: 2 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'The **ratio** is the relationship between the modulator frequency and the carrier frequency. With **integer** ratios (1, 2, 3, 4…) the resulting partials are harmonic: they sound “musical”. With **non-integer** ratios (2.5, 3.5…) inharmonic partials appear: bells, gongs, metal.'
        },
        {
          t: 'p',
          md: 'In Sonoforge, the real index is **8 × amount ÷ ratio**: if you raise the ratio without touching the amount, the sound also loses sidebands. To compare ratios fairly, raise the amount in the same proportion. Ratio 1 gives every harmonic; ratio 2, odd ones only (hollow, clarinet-like); ratio 3.5, skipped, non-integer partials: a bell.'
        },
        {
          t: 'challenge',
          id: 'ch-9-2',
          title: 'Try an inharmonic ratio',
          md: 'Change the FM **Ratio** to **3.5** and listen. The timbre becomes clearly more “metallic” than with integer ratios.',
          goal: {
            kind: 'param',
            path: 'fm.ratio',
            op: 'between',
            min: 3.4,
            max: 3.6,
            label: 'FM ratio of 3.5'
          },
          hint: 'Osc tab → “Sub · Noise · FM” group → “FM · ratio” knob → 3.5.'
        },
        {
          t: 'quiz',
          id: 'q-9-2',
          q: 'Which FM ratio produces a more inharmonic, metallic timbre?',
          options: ['An integer ratio such as 2', 'A non-integer ratio such as 3.5', 'The ratio has no influence'],
          answer: 1,
          explain: 'Non-integer ratios generate inharmonic partials, responsible for the metallic or bell-like character.'
        }
      ],
      sources: ['chowning']
    },
    {
      id: 'm09-l3',
      title: 'The index as brightness',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sine', level: 0.8 },
        fm: { amount: 0.15, ratio: 2.5 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'The **FM amount** (the index) decides how far the carrier frequency deviates: the higher the index, the more sidebands and the more brightness. If the amount is 0, you are back to a pure sine.'
        },
        {
          t: 'p',
          md: 'In a classic FM synthesizer, an **envelope** on the modulator index makes the brightness drop after the attack: that is the trick behind the electric piano or the bell.'
        },
        {
          t: 'challenge',
          id: 'ch-9-3',
          title: 'Take it to the extreme',
          md: 'Raise the **FM amount** to **70% or more** and play. Then lower it to 0 and compare: the same note, two worlds.',
          goal: {
            kind: 'param',
            path: 'fm.amount',
            op: 'gte',
            value: 0.7,
            label: 'FM amount at 70% or more'
          },
          hint: 'Osc tab → “Sub · Noise · FM” group → “FM · amount” knob.'
        },
        {
          t: 'quiz',
          id: 'q-9-3',
          q: 'When you increase the FM index (amount), the sound…',
          options: [
            'Gains sidebands and brightness',
            'Becomes a pure sine',
            'Loses all its harmonics'
          ],
          answer: 0,
          explain: 'More index = more frequency deviation = more sidebands = a brighter, more complex timbre.'
        }
      ],
      sources: ['chowning', 'roads']
    }
  ]
};
