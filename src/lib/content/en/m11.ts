import type { Module } from '../types';
import { clean } from '../patches';

export const m11: Module = {
  id: 'm11',
  n: 11,
  title: 'Effects',
  tagline: 'Delay, reverb and saturation: space and character for your sounds.',
  level: 'intermedio',
  lessons: [
    {
      id: 'm11-l1',
      title: 'Delay: the echo',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'triangle', octave: 1, level: 0.6 },
        osc2: { wave: 'sine', octave: 0, level: 0.4 },
        filter: { type: 'lowpass', cutoff: 4200, q: 2, slope: 24, envAmount: 0.2 },
        ampEnv: { attack: 0.002, decay: 0.16, sustain: 0, release: 0.22 },
        filterEnv: { attack: 0.002, decay: 0.12, sustain: 0, release: 0.15 },
        fx: { delayTime: 0.28, delayFeedback: 0.35, delayMix: 0, reverbMix: 0, drive: 0 }
      }),
      note: 72,
      blocks: [
        {
          t: 'p',
          md: '**Delay** repeats the sound after a time. The **time** sets the lag between echoes; the **feedback** how much signal is fed back (how many repetitions and how long they last); the **mix** how much effect you hear against the dry sound.'
        },
        {
          t: 'challenge',
          id: 'ch-11-1',
          title: 'Give a pluck an echo',
          md: 'Turn the **Delay mix** up to **30 % or more** and play. The pluck starts repeating with a rhythm that grows fainter each time.',
          goal: {
            kind: 'param',
            path: 'fx.delayMix',
            op: 'gte',
            value: 0.3,
            label: 'Delay mix at 30 % or more'
          },
          hint: 'Effects tab → “Delay · mix” knob.'
        },
        {
          t: 'quiz',
          id: 'q-11-1',
          q: 'What does a delay’s feedback do?',
          options: [
            'It feeds the echo back and makes it repeat',
            'It changes the pitch of the echo',
            'It turns the delay into reverb'
          ],
          answer: 0,
          explain: 'Feedback returns part of the delay output to its input: each repetition is weaker than the previous one.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm11-l2',
      title: 'Reverb: the space',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.7 },
        filter: { type: 'lowpass', cutoff: 2600, q: 1, slope: 24, envAmount: 0.2 },
        ampEnv: { attack: 0.002, decay: 0.2, sustain: 0, release: 0.25 },
        filterEnv: { attack: 0.002, decay: 0.15, sustain: 0, release: 0.15 },
        fx: { delayTime: 0.3, delayFeedback: 0.3, delayMix: 0, reverbMix: 0, drive: 0 }
      }),
      note: 69,
      blocks: [
        {
          t: 'p',
          md: '**Reverb** simulates how a sound bounces around a space: a host of reflections that arrive and die away. It turns a dry, “stuck” sound into something that seems to be in a room or a cathedral.'
        },
        {
          t: 'p',
          md: 'A room is a **response**: clap in a church and what comes back is, roughly, the room’s *impulse response*. Sonoforge’s reverb applies a tail like that, 2.4 seconds long, to every instant of your sound (this is called **convolution**). The tail here is synthetic, not a recording of a real room.'
        },
        {
          t: 'challenge',
          id: 'ch-11-2',
          title: 'Take it to another room',
          md: 'Turn the **Reverb mix** up to **40 % or more** and play. The dry pluck starts to float in a large space.',
          goal: {
            kind: 'param',
            path: 'fx.reverbMix',
            op: 'gte',
            value: 0.4,
            label: 'Reverb mix at 40 % or more'
          },
          hint: 'Effects tab → “Reverb · mix” knob.'
        },
        {
          t: 'quiz',
          id: 'q-11-2',
          q: 'What does reverberation simulate?',
          options: [
            'The reflections of sound in a space',
            'The tuning of an instrument',
            'A high-pass filter'
          ],
          answer: 0,
          explain: 'Reverb recreates the sum of early and late reflections of a sound in an enclosure.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm11-l3',
      title: 'Drive: saturation',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.7 },
        filter: { type: 'lowpass', cutoff: 2400, q: 1.2, slope: 24, envAmount: 0.2 },
        ampEnv: { attack: 0.005, decay: 0.25, sustain: 0.7, release: 0.2 },
        fx: { delayTime: 0.3, delayFeedback: 0.3, delayMix: 0, reverbMix: 0, drive: 0 }
      }),
      note: 45,
      blocks: [
        {
          t: 'p',
          md: '**Drive** pushes the signal against a limit (saturation). The result: more harmonics, more density, and a natural compression of dynamics. On a bass it adds bite; on a pad it dirties it on purpose.'
        },
        {
          t: 'challenge',
          id: 'ch-11-3',
          title: 'Warm up the sound',
          md: 'Turn **Drive** up to **50 % or more** and play. Watch how the spectrum gains harmonics and the wave gets “squashed” at the peaks.',
          goal: {
            kind: 'param',
            path: 'fx.drive',
            op: 'gte',
            value: 0.5,
            label: 'Drive at 50 % or more'
          },
          hint: 'Effects tab → “Drive” knob.'
        },
        {
          t: 'quiz',
          id: 'q-11-3',
          q: 'Saturation (drive) mainly adds…',
          options: [
            'Harmonics and density to the signal',
            'Reverberation',
            'A rhythmic delay'
          ],
          answer: 0,
          explain: 'Distortion/saturation clips the wave and generates new harmonics: the signal sounds fuller and more aggressive.'
        }
      ],
      sources: ['sos']
    }
  ]
};
