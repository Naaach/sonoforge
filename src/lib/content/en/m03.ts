import type { Module } from '../types';
import { clean } from '../patches';

export const m03: Module = {
  id: 'm03',
  n: 3,
  title: 'Filters',
  tagline: 'Cutoff, resonance, and the four types: sculpting the spectrum.',
  level: 'basico',
  lessons: [
    {
      id: 'm03-l1',
      title: 'What does a filter do?',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { type: 'lowpass', cutoff: 4000, q: 1, slope: 24, envAmount: 0 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'A **filter** lets some frequencies through and attenuates others. It is the “sculptor” of sound: it changes brightness without touching the note being played. Look at the filter curve: the region on the left passes, the region on the right falls away.'
        },
        {
          t: 'p',
          md: 'The **cutoff** is the boundary: the frequency from which the filter begins to cut. Lowering it darkens the sound; raising it opens it up.'
        },
        {
          t: 'challenge',
          id: 'ch-3-1',
          title: 'Darken the sound',
          md: 'Lower the **Cutoff** below **500 Hz** and play. Notice how the spectrum loses its high harmonics and the sound becomes dull.',
          goal: {
            kind: 'param',
            path: 'filter.cutoff',
            op: 'lte',
            value: 500,
            label: 'Cutoff at 500 Hz or less'
          },
          hint: 'Filter tab → “Cutoff” knob → drag down (or click the value and type).'
        },
        {
          t: 'quiz',
          id: 'q-3-1',
          q: 'A low-pass filter…',
          options: [
            'Lets highs through and attenuates lows',
            'Lets lows through and attenuates highs',
            'Removes the fundamental and leaves the harmonics'
          ],
          answer: 1,
          explain: 'A low-pass lets frequencies below the cutoff through and gradually attenuates those above it.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm03-l2',
      title: 'Low-pass and high-pass',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { type: 'lowpass', cutoff: 1200, q: 1, slope: 24, envAmount: 0 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'The **low-pass** is the most-used filter in synthesis: it keeps the lows and takes away the highs. The **high-pass** does the opposite: it removes the lows and lets the highs shine.'
        },
        {
          t: 'p',
          md: 'A high-pass with a high cutoff turns any sound into something thin and “telephone-like”. It is sometimes used to remove the mud from a pad without losing its brightness.'
        },
        {
          t: 'challenge',
          id: 'ch-3-2',
          title: 'Switch to high-pass',
          md: 'Change the filter type to **High-pass** and move the cutoff toward 1200 Hz. Now the lows disappear and the sound becomes thin and bright.',
          goal: {
            kind: 'param',
            path: 'filter.type',
            op: 'eq',
            value: 'highpass',
            label: 'Filter in high-pass mode'
          },
          hint: 'Filter tab → “Filter type” selector → High-pass.'
        },
        {
          t: 'quiz',
          id: 'q-3-2',
          q: 'Which filter would you use to remove the lows and leave the highs?',
          options: ['Low-pass', 'High-pass', 'Band-pass'],
          answer: 1,
          explain: 'A high-pass attenuates below the cutoff: it lets the highs through.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm03-l3',
      title: 'Band-pass and notch',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { type: 'lowpass', cutoff: 2000, q: 2, slope: 12, envAmount: 0 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'The **band-pass** lets only a **band** around the cutoff through: everything else is attenuated. The higher the resonance, the narrower the band. It is the filter of “telephone-like” sounds, wind, or snares.'
        },
        {
          t: 'p',
          md: 'The **notch** (or band-stop) does the opposite: it removes a narrow band and leaves the rest. It is subtle: it thins out a specific region of the spectrum.'
        },
        {
          t: 'challenge',
          id: 'ch-3-3',
          title: 'Leave only one band',
          md: 'Switch the filter to **Band-pass**. Move the cutoff and resonance: the more you raise Q, the narrower the remaining band.',
          goal: {
            kind: 'param',
            path: 'filter.type',
            op: 'eq',
            value: 'bandpass',
            label: 'Filter in band-pass mode'
          },
          hint: 'Filter tab → “Filter type” selector → Band-pass.'
        },
        {
          t: 'quiz',
          id: 'q-3-3',
          q: 'A band-pass filter…',
          options: [
            'Lets a band of frequencies through and attenuates the rest',
            'Only lets the lows through',
            'Does not modify the spectrum'
          ],
          answer: 0,
          explain: 'A band-pass keeps frequencies near the cutoff and attenuates those far above and below.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm03-l4',
      title: 'Resonance (Q)',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { type: 'lowpass', cutoff: 1200, q: 1, slope: 24, envAmount: 0 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: '**Resonance** (Q) boosts the frequencies right around the cutoff. On the filter curve you will see a **peak** that grows as Q rises; in the spectrum, a hump that rises up.'
        },
        {
          t: 'p',
          md: 'Too much resonance can make the filter “whistle” or even self-oscillate. In a low-pass filter, a touch of Q adds bite; overdo it and it squeals.'
        },
        {
          t: 'challenge',
          id: 'ch-3-4',
          title: 'Raise the resonance',
          md: 'Raise **Resonance (Q)** to **10 or more** and listen for how a peak appears in the filter curve and a whistle appears in the sound.',
          goal: {
            kind: 'param',
            path: 'filter.q',
            op: 'gte',
            value: 10,
            label: 'Resonance (Q) at 10 or more'
          },
          hint: 'Filter tab → “Resonance (Q)” knob.'
        },
        {
          t: 'quiz',
          id: 'q-3-4',
          q: 'What does raising the resonance of a filter do?',
          options: [
            'Boosts frequencies near the cutoff',
            'Removes the fundamental',
            'Increases the speed of the LFO'
          ],
          answer: 0,
          explain: 'Resonance (Q) boosts a narrow band around the cutoff: the peak in the curve.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm03-l5',
      title: 'Slope: 12 vs 24 dB per octave',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { type: 'lowpass', cutoff: 1000, q: 0.7, slope: 12, envAmount: 0 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'The **slope** tells you how much the filter attenuates for each octave we rise above the cutoff. A 12 dB/oct filter lets the highs fall gently; a 24 dB/oct does it twice as fast (two biquads in cascade).'
        },
        {
          t: 'p',
          md: 'The filter does not cut: it **slides down a slope**. With the cutoff at 500 Hz, at 1000 Hz (one octave above) a 12 dB/oct filter leaves ¼ of the amplitude (−12 dB) and a 24 dB/oct one leaves 1/16 (−24 dB). At 2000 Hz you get 1/16 and 1/250. Switch between 12 and 24 while watching the spectrum: the fundamental barely changes; what sinks is the right-hand side.'
        },
        {
          t: 'p',
          md: 'A 24 dB/oct sounds more “closed” and defined; a 12 dB/oct is more open and leaves more air. Classic synthesizers usually offer both.'
        },
        {
          t: 'challenge',
          id: 'ch-3-5',
          title: 'Make the slope steeper',
          md: 'Change the **Slope** to 24 dB/oct and play again. Hear how the highs disappear sooner and more decisively.',
          goal: {
            kind: 'param',
            path: 'filter.slope',
            op: 'eq',
            value: 24,
            label: 'Slope of 24 dB/oct'
          },
          hint: 'Filter tab → “Slope” selector → 24 dB/oct.'
        },
        {
          t: 'quiz',
          id: 'q-3-5',
          q: 'What is the difference between 12 and 24 dB/oct?',
          options: [
            'The 24 dB/oct attenuates out-of-band frequencies faster',
            'The 12 dB/oct removes the highs completely',
            'They are the same, but the 24 sounds louder'
          ],
          answer: 0,
          explain: '24 dB/oct is twice as steep as 12 dB/oct, meaning it attenuates twice as much per octave.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm03-l6',
      title: 'Challenge: recreate a darker sound',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { type: 'lowpass', cutoff: 3800, q: 2.5, slope: 24, envAmount: 0 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'You now have all the filter pieces. Now listen to the target sound and adjust yours until it resembles it. The meter compares **brightness** (spectral centroid), **high-frequency energy**, attack, and tail.'
        },
        {
          t: 'match',
          id: 'match-3-1',
          title: 'Darken your sawtooth',
          md: 'You only need to adjust the filter. Start by listening to the target and lower the cutoff on your version until the meter gives you the go-ahead.',
          target: clean({
            osc1: { wave: 'sawtooth', level: 0.8 },
            filter: { type: 'lowpass', cutoff: 520, q: 2.5, slope: 24, envAmount: 0 }
          }),
          threshold: 86,
          hint: 'Lower the Cutoff until the target spectrum and yours resemble each other. A Cutoff between 450 and 650 Hz should bring you very close.',
          note: 57
        }
      ],
      sources: ['sos', 'smith']
    }
  ]
};
