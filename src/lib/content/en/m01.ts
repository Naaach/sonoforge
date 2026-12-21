import type { Module } from '../types';
import { clean } from '../patches';

export const m01: Module = {
  id: 'm01',
  n: 1,
  title: 'Oscillators and waveforms',
  tagline: 'The four classic waveforms, noise, and how they mix.',
  level: 'basico',
  lessons: [
    {
      id: 'm01-l1',
      title: 'Sine: the pure wave',
      minutes: 4,
      patch: clean({ osc2: { level: 0.3 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'The **sine** is the simplest wave: a single frequency, no harmonics. It sounds clean, smooth, almost “without a body”. In the spectrum it is a single spike.'
        },
        {
          t: 'p',
          md: 'It is the raw material of **additive** synthesis (adding sines together) and the usual carrier of **FM**. It is also the clearest starting point for understanding the rest: as you take elements away while listening to a sine, you hear what frequency does.'
        },
        {
          t: 'try',
          md: 'Listen to this clean sine: a single oscillator, no filter or effects.',
          patch: clean({ osc1: { wave: 'sine', level: 0.8 } }),
          note: 57
        },
        {
          t: 'challenge',
          id: 'ch-1-1',
          title: 'Leave only the sine',
          md: 'Now two sines are playing: Oscillator 2 is adding a little level. Lower it **below 2%** and keep only the pure wave.',
          goal: {
            kind: 'param',
            path: 'osc2.level',
            op: 'lte',
            value: 0.02,
            label: 'Oscillator 2 level at 0'
          },
          hint: 'Osc tab → Oscillator 2 “Level” → bring it to 0.'
        },
        {
          t: 'quiz',
          id: 'q-1-1',
          q: 'How many harmonics accompany the fundamental of a pure sine?',
          options: ['None: only the fundamental', 'One even harmonic', 'Infinitely many odd harmonics'],
          answer: 0,
          explain: 'A sine contains a single frequency component: the fundamental. That is why it sounds “pure”.'
        }
      ],
      sources: ['roads', 'ableton']
    },
    {
      id: 'm01-l2',
      title: 'Triangle and sawtooth',
      minutes: 5,
      patch: clean({ osc1: { wave: 'triangle', level: 0.8 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'The **triangle** has **odd** harmonics that fall very quickly with frequency. It sounds sweeter and softer than the sawtooth: it is “almost” a sine with a little color.'
        },
        {
          t: 'p',
          md: 'The **sawtooth** contains **all** the whole-number harmonics (even and odd), and each one weighs roughly 1/n. It is the quintessential “bright” timbre: the foundation of countless basses, leads, and pads.'
        },
        {
          t: 'try',
          md: 'Listen to the triangle. Notice its spectrum: odd harmonics that decay quickly.',
          patch: clean({ osc1: { wave: 'triangle', level: 0.8 } }),
          note: 57
        },
        {
          t: 'try',
          md: 'Now the sawtooth: more harmonics, a fuller spectrum, a brighter sound.',
          patch: clean({ osc1: { wave: 'sawtooth', level: 0.8 } }),
          note: 57
        },
        {
          t: 'challenge',
          id: 'ch-1-2',
          title: 'From triangle to sawtooth',
          md: 'The oscillator starts on triangle. Change it to **Sawtooth** and watch how the spectrum fills in. Then compare it again with the triangle.',
          goal: {
            kind: 'param',
            path: 'osc1.wave',
            op: 'eq',
            value: 'sawtooth',
            label: 'Oscillator 1 set to sawtooth waveform'
          },
          hint: 'Osc tab → Oscillator 1 “Waveform” → Sawtooth.'
        },
        {
          t: 'quiz',
          id: 'q-1-2',
          q: 'Which waveform contains all the whole-number harmonics (even and odd)?',
          options: ['Sine', 'Triangle', 'Sawtooth', 'Square'],
          answer: 2,
          explain: 'A sawtooth contains the full series of whole-number harmonics; that is why it sounds so bright.'
        }
      ],
      sources: ['roads', 'ableton']
    },
    {
      id: 'm01-l3',
      title: 'Square: the hollow timbre',
      minutes: 4,
      patch: clean({ osc1: { wave: 'square', level: 0.75 }, osc2: { wave: 'sine', level: 0.4 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'The **square** wave contains only **odd** harmonics, but it makes them far stronger than the triangle does. Its sound is “hollow”, nasal, full-bodied: the other great family of classic synthesis.'
        },
        {
          t: 'p',
          md: 'In a synthesizer with **PWM** (pulse width modulation), you can change the proportion of time the wave spends “up” and “down”. That variation shifts the spectrum and adds movement. In this lab we work with the symmetric square.'
        },
        {
          t: 'challenge',
          id: 'ch-1-3',
          title: 'Add a square wave',
          md: 'Oscillator 2 is set to sine. Change it to **Square** and listen to how the sound thickens. Then raise its level to 50% and observe the spectrum.',
          goal: {
            kind: 'param',
            path: 'osc2.wave',
            op: 'eq',
            value: 'square',
            label: 'Oscillator 2 set to square waveform'
          },
          hint: 'Osc tab → Oscillator 2 “Waveform” → Square.'
        },
        {
          t: 'quiz',
          id: 'q-1-3',
          q: 'A square wave contains…',
          options: ['Only even harmonics', 'Only odd harmonics', 'All harmonics, even and odd'],
          answer: 1,
          explain: 'The square shares odd harmonics with the triangle, but with much more energy in each one.'
        }
      ],
      sources: ['roads', 'ableton']
    },
    {
      id: 'm01-l4',
      title: 'Noise: sound without pitch',
      minutes: 4,
      patch: clean({ osc1: { wave: 'sawtooth', level: 0.45 }, osc2: { wave: 'square', level: 0.2 }, noise: { level: 0 } }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: '**Noise** is not a periodic wave: it is a random signal that contains **all frequencies** at once. That is why it has no definite pitch. **White noise** spreads its energy equally across the entire spectrum; it sounds like a bright “ssss”.'
        },
        {
          t: 'p',
          md: 'Noise is the raw material of synthesized percussion: snares, hi-hats, cymbals, wind, waves… Everything that “has no note” starts here.'
        },
        {
          t: 'challenge',
          id: 'ch-1-4',
          title: 'Turn up the noise',
          md: 'Noise is at 0. Raise it **to 80% or more** and play. Watch how the spectrum fills with energy at all frequencies. Then lower it again to return to the tone.',
          goal: {
            kind: 'param',
            path: 'noise.level',
            op: 'gte',
            value: 0.8,
            label: 'Noise at 80% or more'
          },
          hint: 'Osc tab → “Sub · Noise · FM” group → “Noise” knob.'
        },
        {
          t: 'quiz',
          id: 'q-1-4',
          q: 'White noise is characterized by…',
          options: [
            'Having a single very high frequency',
            'Containing all frequencies with energy spread across them',
            'Having only odd harmonics'
          ],
          answer: 1,
          explain: 'White noise is a random signal with energy across the whole spectrum: that is why it has no pitch.'
        }
      ],
      sources: ['roads']
    },
    {
      id: 'm01-l5',
      title: 'Mixing waves: detune, octave, and sub',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.7 },
        osc2: { wave: 'sawtooth', level: 0.45, detune: 0, octave: 0 },
        sub: { level: 0.25 },
        filter: { cutoff: 4000 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Hardly any interesting sound is a single wave. You **mix** layers: a second detuned oscillator, one an octave above or below, a **sub** that reinforces the low end…'
        },
        {
          t: 'p',
          md: 'The beat pulses as many times per second as there are **hertz of difference** between the two oscillators. With 8 cents of detune on A3 (220 Hz) the difference is 1 Hz: one swell per second. Go up an octave with the same detune and it beats twice as fast: that is why a detune that sounds wide in the bass can sound jittery up high. Try two sines with Oscillator 2 Detune at +8.'
        },
        {
          t: 'p',
          md: 'When you slightly detune two identical oscillators, **beating** appears: the difference in tuning makes the volume “undulate” at a frequency equal to that difference. It is the **unison** trick that thickens leads and pads.'
        },
        {
          t: 'challenge',
          id: 'ch-1-5',
          title: 'Detune Oscillator 2',
          md: 'The two oscillators are identical (detune 0) and sound like one. Raise the **Detune** of Oscillator 2 to +7 cents or more and listen to the beating.',
          goal: {
            kind: 'param',
            path: 'osc2.detune',
            op: 'gte',
            value: 7,
            label: 'Oscillator 2 detune at +7 cents or more'
          },
          hint: 'Osc tab → Oscillator 2 “Detune”.'
        },
        {
          t: 'quiz',
          id: 'q-1-5',
          q: 'What do you get by slightly detuning two sawtooths?',
          options: [
            'A higher-pitched sound',
            'A wider sound, with beating and movement',
            'A sound with no harmonics'
          ],
          answer: 1,
          explain: 'Detune slightly separates the frequencies and produces beating and a sense of width (unison).'
        }
      ],
      sources: ['sos', 'ableton']
    }
  ]
};
