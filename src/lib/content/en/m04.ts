import type { Module } from '../types';
import { clean } from '../patches';

const ENV_BASE = clean({
  osc1: { wave: 'sawtooth', level: 0.8 },
  filter: { type: 'lowpass', cutoff: 3200, q: 1, slope: 24, envAmount: 0 },
  ampEnv: { attack: 0.01, decay: 0.3, sustain: 0.8, release: 0.25 }
});

export const m04: Module = {
  id: 'm04',
  n: 4,
  title: 'Envelopes and amplitude',
  tagline: 'ADSR: shaping volume and the filter over time.',
  level: 'basico',
  lessons: [
    {
      id: 'm04-l1',
      title: 'The life of a note: ADSR',
      minutes: 4,
      patch: ENV_BASE,
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'A note does not start and end abruptly: it has a **shape over time**. The **ADSR** envelope describes it with four stages: **A**ttack (rise), **D**ecay (fall), **S**ustain (held level), and **R**elease (final fall when you let go).'
        },
        {
          t: 'p',
          md: 'Look at the envelope graph on the panel: the dot travels through all four stages. Attack and Decay are **times**; Sustain is a **level** (0–100%); Release is a time.'
        },
        {
          t: 'quiz',
          id: 'q-4-1',
          q: 'What does the S in ADSR stand for?',
          options: ['Rise', 'Sustain (held level)', 'Saturation'],
          answer: 1,
          explain: 'ADSR = Attack, Decay, Sustain, Release. Sustain is the level held while the key remains pressed.'
        },
        {
          t: 'quiz',
          id: 'q-4-2',
          q: 'Which of the four stages is a level rather than a time?',
          options: ['Attack', 'Decay', 'Sustain', 'Release'],
          answer: 2,
          explain: 'Sustain is a level (0–1); Attack, Decay, and Release are durations.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm04-l2',
      title: 'Attack',
      minutes: 4,
      patch: ENV_BASE,
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'The **Attack** is how long the note takes to go from silence to its maximum volume. A very short attack (1–10 ms) sounds like a hit or “pluck”; a long one (0.5–2 s) makes the sound “appear” little by little, like a pad or a bowed string.'
        },
        {
          t: 'challenge',
          id: 'ch-4-1',
          title: 'Make it appear slowly',
          md: 'Raise the **Attack** to **0.8 s or more**, hold a key, and watch how the note grows little by little on the graph.',
          goal: {
            kind: 'param',
            path: 'ampEnv.attack',
            op: 'gte',
            value: 0.8,
            label: 'Attack at 0.8 s or more'
          },
          hint: 'Envelope tab → “Attack” on the amplitude envelope.'
        },
        {
          t: 'quiz',
          id: 'q-4-3',
          q: 'What does Attack control?',
          options: [
            'The time it takes for the note to reach its maximum volume',
            'The maximum volume of the note',
            'The time the note sounds after you release the key'
          ],
          answer: 0,
          explain: 'Attack is the rising ramp from silence to the peak.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm04-l3',
      title: 'Decay and Sustain',
      minutes: 4,
      patch: ENV_BASE,
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'After the peak, **Decay** brings the volume down to the **Sustain** level, which is held while you keep the key pressed. If Sustain is at 100%, the note does not fall. If it is at 0, the note fades out by itself even if you keep holding the key.'
        },
        {
          t: 'p',
          md: 'Think of a piano: the attack is the strike, and the decay is how it dies away while the note keeps sounding. With Sustain at 0 you get that “pluck” behavior that fades by itself.'
        },
        {
          t: 'challenge',
          id: 'ch-4-2',
          title: 'Let it fade by itself',
          md: 'Lower **Sustain** to **5% or less** and hold a key. The note will fall until it almost disappears even if you do not let go.',
          goal: {
            kind: 'param',
            path: 'ampEnv.sustain',
            op: 'lte',
            value: 0.05,
            label: 'Sustain at 5% or less'
          },
          hint: 'Envelope tab → “Sustain” on the amplitude envelope.'
        },
        {
          t: 'quiz',
          id: 'q-4-4',
          q: 'What is the difference between Decay and Sustain?',
          options: [
            'Decay is a fall time; Sustain is the level that is held',
            'They are two names for the same thing',
            'Decay is the maximum volume; Sustain is the attack'
          ],
          answer: 0,
          explain: 'Decay is how long it takes to fall to the Sustain level; Sustain is that held level.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm04-l4',
      title: 'Release',
      minutes: 4,
      patch: ENV_BASE,
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'The **Release** is how long the sound takes to disappear after you let go of the key. Short = dry and precise; long = a tail that lingers in the air.'
        },
        {
          t: 'challenge',
          id: 'ch-4-3',
          title: 'Give it a long tail',
          md: 'Raise the **Release** to **1.2 s or more**, play a note, and let go of the key: the sound keeps sounding as it falls.',
          goal: {
            kind: 'param',
            path: 'ampEnv.release',
            op: 'gte',
            value: 1.2,
            label: 'Release at 1.2 s or more'
          },
          hint: 'Envelope tab → “Release” on the amplitude envelope.'
        },
        {
          t: 'quiz',
          id: 'q-4-5',
          q: 'Release acts…',
          options: [
            'At the beginning of the note',
            'When you let go of the key',
            'Only if sustain is 0'
          ],
          answer: 1,
          explain: 'Release begins the moment the note is let go.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm04-l5',
      title: 'The filter envelope',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { type: 'lowpass', cutoff: 700, q: 1.5, slope: 24, envAmount: 0.2 },
        filterEnv: { attack: 0.005, decay: 0.25, sustain: 0.1, release: 0.2 },
        ampEnv: { attack: 0.005, decay: 0.3, sustain: 0.8, release: 0.25 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'The synthesizer has a second envelope: the **filter envelope**. It does not change volume but the **cutoff** over time. It is what makes a bass or a pluck “open” the filter at the attack and then darken.'
        },
        {
          t: 'p',
          md: 'The amount of effect is set by **Envelope → filter** (`envAmount`). If it is at 0, the second envelope does nothing. The **Sustain** of this envelope also counts: if it is low, the filter closes while you hold the note.'
        },
        {
          t: 'challenge',
          id: 'ch-4-4',
          title: 'Open the filter with the envelope',
          md: 'Raise **Envelope → filter** above **60%** and play. You will see the filter open abruptly at the attack and then close.',
          goal: {
            kind: 'param',
            path: 'filter.envAmount',
            op: 'gte',
            value: 0.6,
            label: 'Envelope → filter at 60% or more'
          },
          hint: 'Filter tab → “Envelope → filter” knob.'
        },
        {
          t: 'quiz',
          id: 'q-4-6',
          q: 'What does the filter envelope do?',
          options: [
            'Changes the volume of the note',
            'Modifies the cutoff of the filter over time',
            'Detunes the oscillators'
          ],
          answer: 1,
          explain: 'The filter envelope moves the cutoff over time according to its ADSR and the amount (envAmount).'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm04-l6',
      title: 'Challenge: recreate the envelope',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { type: 'lowpass', cutoff: 1400, q: 1, slope: 24, envAmount: 0 },
        ampEnv: { attack: 0.01, decay: 0.3, sustain: 0.8, release: 0.15 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'The target is a note with a slow attack and a long tail. Adjust your envelope until the meter shows enough similarity. The meter compares the **attack time** and the **release time** measured on the sound.'
        },
        {
          t: 'match',
          id: 'match-4-1',
          title: 'Slow attack, long tail',
          md: 'Listen to the target and adjust Attack and Release in your version. The rest of the sound already matches.',
          target: clean({
            osc1: { wave: 'sawtooth', level: 0.8 },
            filter: { type: 'lowpass', cutoff: 1400, q: 1, slope: 24, envAmount: 0 },
            ampEnv: { attack: 0.35, decay: 0.4, sustain: 0.7, release: 0.9 }
          }),
          threshold: 82,
          hint: 'Raise Attack to about 300–400 ms and Release to about 800–1000 ms.',
          note: 57
        }
      ],
      sources: ['sos', 'smith']
    }
  ]
};
