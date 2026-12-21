import type { Module } from '../types';
import { clean } from '../patches';
import { mergeParams } from '../../audio/params';
import { PRESET_BY_ID, presetParams } from '../../presets';

const BAJO = presetParams(PRESET_BY_ID['bajo-redondo']);
const BAJO_START = mergeParams(BAJO, {
  filter: { cutoff: 2600, q: 1, envAmount: 0.15 },
  ampEnv: { attack: 0.01, decay: 0.3, sustain: 0.55, release: 0.4 },
  filterEnv: { attack: 0.01, decay: 0.35, sustain: 0.5, release: 0.3 },
  osc2: { detune: 0 }
});

export const m07: Module = {
  id: 'm07',
  n: 7,
  title: 'Complete subtractive synthesis',
  tagline: 'The craft: building basses, leads, pads and plucks with what you have learned.',
  level: 'intermedio',
  lessons: [
    {
      id: 'm07-l1',
      title: 'Anatomy of a bass',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sawtooth', octave: -1, level: 0.82 },
        osc2: { wave: 'square', octave: -1, detune: 5, level: 0.3 },
        sub: { level: 0.5 },
        filter: { type: 'lowpass', cutoff: 2400, q: 1.5, slope: 24, envAmount: 0.3 },
        ampEnv: { attack: 0.003, decay: 0.2, sustain: 0.7, release: 0.15 },
        filterEnv: { attack: 0.003, decay: 0.15, sustain: 0.2, release: 0.15 }
      }),
      note: 45,
      blocks: [
        {
          t: 'p',
          md: 'A synth bass is built on four decisions: **low register**, **a wave with body**, **a closed filter** and **a fast envelope**. It does not need many parts: it needs the right ones.'
        },
        {
          t: 'p',
          md: 'Recipe: sawtooth + square an octave down, some **sub** for weight, a low-pass filter with a touch of resonance, and a filter envelope that gives bite to the attack. You already have almost everything set up; it just needs to be darkened a little.'
        },
        {
          t: 'challenge',
          id: 'ch-7-1',
          title: 'Close down the bass',
          md: 'Lower the **Cutoff** below **700 Hz** so the bass sounds round and does not encroach on the mids.',
          goal: {
            kind: 'param',
            path: 'filter.cutoff',
            op: 'lte',
            value: 700,
            label: 'Cutoff at 700 Hz or less'
          },
          hint: 'Filter tab → “Cutoff” knob.'
        },
        {
          t: 'quiz',
          id: 'q-7-1',
          q: 'Which three elements give a synth bass its “weight”?',
          options: [
            'Low register, sub-oscillator and low-pass filter',
            'Large reverb, delay and chorus',
            'Slow attack, high sustain and infinite release'
          ],
          answer: 0,
          explain: 'Weight comes from low frequencies: a low octave, the sub and a low-pass filter.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm07-l2',
      title: 'Anatomy of a lead',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sawtooth', octave: 0, detune: 0, level: 0.72 },
        osc2: { wave: 'sawtooth', octave: 0, detune: 9, level: 0.35 },
        sub: { level: 0.1 },
        filter: { type: 'lowpass', cutoff: 1200, q: 1.2, slope: 24, envAmount: 0.35 },
        ampEnv: { attack: 0.008, decay: 0.25, sustain: 0.75, release: 0.3 },
        filterEnv: { attack: 0.01, decay: 0.25, sustain: 0.4, release: 0.3 },
        glide: 0.06,
        lfo: { wave: 'sine', rate: 5.4, depth: 0.12, target: 'pitch' },
        fx: { delayTime: 0.28, delayFeedback: 0.32, delayMix: 0.18, reverbMix: 0.1, drive: 0.05 }
      }),
      note: 69,
      blocks: [
        {
          t: 'p',
          md: 'A **lead** is a prominent sound, usually playing one note at a time and full of character. Recipe: two detuned sawtooth waves, a fast attack, a bit of glide and a fairly open filter. A touch of vibrato and delay makes it sing.'
        },
        {
          t: 'p',
          md: 'The **detune** between the two sawtooth waves is what gives it width and movement. The filter envelope with medium sustain keeps the brightness alive throughout the note.'
        },
        {
          t: 'challenge',
          id: 'ch-7-2',
          title: 'Open up the lead',
          md: 'Raise the **Cutoff** to **2800 Hz or more** and play. The lead goes from dull to bright and present.',
          goal: {
            kind: 'param',
            path: 'filter.cutoff',
            op: 'gte',
            value: 2800,
            label: 'Cutoff at 2800 Hz or more'
          },
          hint: 'Filter tab → “Cutoff” knob.'
        },
        {
          t: 'quiz',
          id: 'q-7-2',
          q: 'What does the detune between the two lead oscillators contribute?',
          options: [
            'Width, beating and movement',
            'More low end',
            'A higher note'
          ],
          answer: 0,
          explain: 'By slightly separating the tunings, the sawtooth waves sum with beating and the sound becomes wider.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm07-l3',
      title: 'Anatomy of a pad',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sawtooth', octave: 0, detune: -7, level: 0.55 },
        osc2: { wave: 'triangle', octave: 0, detune: 7, level: 0.5 },
        sub: { level: 0.15 },
        filter: { type: 'lowpass', cutoff: 1150, q: 0.7, slope: 24, envAmount: 0.15 },
        ampEnv: { attack: 0.08, decay: 0.8, sustain: 0.8, release: 1.3 },
        filterEnv: { attack: 0.7, decay: 0.6, sustain: 0.5, release: 0.8 },
        lfo: { wave: 'sine', rate: 0.25, depth: 0.2, target: 'cutoff' },
        fx: { delayTime: 0.42, delayFeedback: 0.35, delayMix: 0.16, reverbMix: 0.55, drive: 0 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'A **pad** is an atmospheric layer that sustains the harmony. It needs a **slow attack**, a gentle filter, slow movement (an LFO on the cutoff) and space (reverb). It must not steal the spotlight: its charm lies in the nuances.'
        },
        {
          t: 'challenge',
          id: 'ch-7-3',
          title: 'Make the pad breathe',
          md: 'Raise the **Attack** of the amplitude envelope to **0.45 s or more**. The note now appears slowly, like an arc.',
          goal: {
            kind: 'param',
            path: 'ampEnv.attack',
            op: 'gte',
            value: 0.45,
            label: 'Attack at 0.45 s or more'
          },
          hint: 'Envelope tab → “Attack” of the Amplitude Envelope.'
        },
        {
          t: 'quiz',
          id: 'q-7-3',
          q: 'Which envelope does a pad mainly need?',
          options: [
            'A very short attack and zero sustain',
            'A slow attack and a long release',
            'Instant attack and release'
          ],
          answer: 1,
          explain: 'The pad comes in slowly (long attack) and keeps floating when you let go (long release).'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm07-l4',
      title: 'Anatomy of a pluck',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'triangle', octave: 0, detune: 0, level: 0.6 },
        osc2: { wave: 'sine', octave: 0, detune: 0, level: 0.4 },
        filter: { type: 'lowpass', cutoff: 4200, q: 2, slope: 24, envAmount: 0.2 },
        ampEnv: { attack: 0.002, decay: 0.16, sustain: 0.5, release: 0.22 },
        filterEnv: { attack: 0.002, decay: 0.12, sustain: 0, release: 0.15 },
        fx: { delayTime: 0.22, delayFeedback: 0.3, delayMix: 0.22, reverbMix: 0.25, drive: 0 }
      }),
      note: 72,
      blocks: [
        {
          t: 'p',
          md: 'A **pluck** is a plucked sound: immediate attack and fast decay. The key is a **low or zero Sustain** on the amplitude envelope and a **short Decay**. Add a generous delay and you have an arpeggio ready to go.'
        },
        {
          t: 'challenge',
          id: 'ch-7-4',
          title: 'Turn it into a pluck',
          md: 'Lower the **Sustain** of the amplitude envelope to **12% or less**: the note will fade out on its own even if you hold the key.',
          goal: {
            kind: 'param',
            path: 'ampEnv.sustain',
            op: 'lte',
            value: 0.12,
            label: 'Sustain at 12% or less'
          },
          hint: 'Envelope tab → “Sustain” of the Amplitude Envelope.'
        },
        {
          t: 'quiz',
          id: 'q-7-4',
          q: 'Which two settings turn a sustained note into a pluck?',
          options: [
            'Low Sustain and short Decay',
            'Long Attack and long Release',
            'High Sub and an open filter'
          ],
          answer: 0,
          explain: 'A pluck needs the note to fall quickly: Sustain at 0 (or very low) and a short Decay.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm07-l5',
      title: 'Anatomy of a kick',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sine', octave: 0, detune: 0, level: 0.95 },
        osc2: { wave: 'sine', octave: 0, detune: 0, level: 0 },
        sub: { level: 0 },
        noise: { level: 0.04 },
        filter: { type: 'lowpass', cutoff: 900, q: 0.6, slope: 24, envAmount: 0.8 },
        ampEnv: { attack: 0.001, decay: 0.5, sustain: 0.4, release: 0.2 },
        filterEnv: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.1 },
        fx: { drive: 0.15, reverbMix: 0.02, delayMix: 0 }
      }),
      note: 48,
      blocks: [
        {
          t: 'p',
          md: 'A synthesized **kick** is a low sine with a very fast volume drop. The lower you set it and the shorter the decay, the more “thump” it has. A touch of noise in the attack gives the initial “click”.'
        },
        {
          t: 'p',
          md: '**Pitch drop trick:** set **Glide** to 0.06 s, play a very high note (C6) and then a very low one (C2). The second one falls four octaves in an instant: that is the thump of a kick. At 0.02 s it is almost a click; at 0.3 s, a laser. Only the first low note falls: if you repeat it, there is no jump.'
        },
        {
          t: 'p',
          md: 'Commercial kicks often also have a very fast pitch drop (the so-called *pitch drop*). In this lab you can get very close with a sine an octave down and a very short envelope.'
        },
        {
          t: 'challenge',
          id: 'ch-7-5',
          title: 'Drop the kick an octave',
          md: 'Set **Oscillator 1** to **−1 octave** and play C3. Then shorten the Decay of the amplitude envelope to 0.3 s and lower Sustain to 0: you will have your thump.',
          goal: {
            kind: 'param',
            path: 'osc1.octave',
            op: 'eq',
            value: -1,
            label: 'Oscillator 1 at −1 octave'
          },
          hint: 'Osc tab → “Octave” of Oscillator 1 → −1.'
        },
        {
          t: 'quiz',
          id: 'q-7-5',
          q: 'What makes a kick sound like a “thump”?',
          options: [
            'A low sine with a very fast volume drop',
            'A slow attack and lots of reverb',
            'A sustained high sawtooth'
          ],
          answer: 0,
          explain: 'The kick relies on a low end with a very short envelope (and, in real kicks, a fast pitch drop).'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm07-l6',
      title: 'Final challenge: recreate your first bass',
      minutes: 6,
      patch: BAJO_START,
      note: 45,
      blocks: [
        {
          t: 'p',
          md: 'It is time to put everything together. The goal is a round bass with bite in the attack. Your starting point is brighter and has less character. Adjust oscillators, filter and envelopes until you get closer.'
        },
        {
          t: 'match',
          id: 'match-7-1',
          title: 'Recreate the round bass',
          md: 'Listen to the target and to your version. Hint: the target has a fairly closed filter, the octaver of oscillator 2 slightly detuned, and a filter envelope that opens for an instant. Minimum score: 75.',
          target: BAJO,
          threshold: 75,
          hint: 'Cutoff around 420 Hz, resonance ~2.4, Env → filter ~0.55, osc2 detune ~6, short attack/decay.',
          note: 45
        }
      ],
      sources: ['sos']
    }
  ]
};
