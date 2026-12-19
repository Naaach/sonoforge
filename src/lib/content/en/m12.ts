import type { Module } from '../types';
import { clean } from '../patches';

export const m12: Module = {
  id: 'm12',
  n: 12,
  title: 'Applied sound design',
  tagline: 'Recipes for percussion, risers, impacts and textures made from scratch.',
  level: 'experto',
  lessons: [
    {
      id: 'm12-l1',
      title: 'Synthetic kick and snare',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'triangle', octave: 0, level: 0.22 },
        osc2: { level: 0 },
        noise: { level: 0.85 },
        filter: { type: 'lowpass', cutoff: 4000, q: 1, slope: 12, envAmount: 0.2 },
        ampEnv: { attack: 0.001, decay: 0.16, sustain: 0, release: 0.12 },
        filterEnv: { attack: 0.001, decay: 0.1, sustain: 0, release: 0.1 },
        fx: { delayTime: 0.18, delayFeedback: 0.2, delayMix: 0.05, reverbMix: 0.08, drive: 0.1 }
      }),
      note: 48,
      blocks: [
        {
          t: 'p',
          md: 'A synthetic **snare** is almost always made with **noise** filtered in a band plus a small tonal part. A very short envelope (decay ~0.15 s, sustain 0). The **band-pass** filter is what makes the noise sound like a snare and not like “shhh”.'
        },
        {
          t: 'p',
          md: 'The **kick** is the opposite: a low sine with a very fast drop. You already built it in module 7. With these two sounds you already have the rhythmic base of any track.'
        },
        {
          t: 'challenge',
          id: 'ch-12-1',
          title: 'Tuning the snare',
          md: 'The filter is set to low-pass. Switch it to **Band-pass** and listen: the noise concentrates in one band and the sound starts to sound like a snare.',
          goal: {
            kind: 'param',
            path: 'filter.type',
            op: 'eq',
            value: 'bandpass',
            label: 'Filter in band-pass'
          },
          hint: 'Filter tab → “Filter type” selector → Band-pass.'
        },
        {
          t: 'quiz',
          id: 'q-12-1',
          q: 'Which sound source is the main one in a synthetic snare?',
          options: ['The noise', 'A pure sine', 'A sustained square wave'],
          answer: 0,
          explain: 'The snare is built with filtered noise (band-pass) and a small tonal part in the attack.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm12-l2',
      title: 'Risers: building tension',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.25 },
        osc2: { wave: 'sawtooth', octave: 1, detune: 12, level: 0.15 },
        noise: { level: 0.8 },
        filter: { type: 'lowpass', cutoff: 1800, q: 3, slope: 24, envAmount: 0.4 },
        ampEnv: { attack: 0.05, decay: 0.2, sustain: 0.9, release: 0.3 },
        filterEnv: { attack: 0.05, decay: 0.15, sustain: 0.8, release: 0.2 },
        lfo: { wave: 'sine', rate: 5, depth: 0.2, target: 'cutoff' },
        fx: { delayTime: 0.4, delayFeedback: 0.4, delayMix: 0.2, reverbMix: 0.45, drive: 0.05 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'A **riser** is a sweep that rises and creates tension before the “drop”. Recipe: noise + saws, a **long attack** on the amplitude envelope and, above all, a **long attack on the filter envelope** with the amount at maximum so that the brightness rises little by little.'
        },
        {
          t: 'challenge',
          id: 'ch-12-2',
          title: 'Lengthen the filter’s rise',
          md: 'Raise the **Attack of the filter envelope** to **1.5 s or more**, hold the key and listen to how the brightness climbs during the note.',
          goal: {
            kind: 'param',
            path: 'filterEnv.attack',
            op: 'gte',
            value: 1.5,
            label: 'Filter envelope attack at 1.5 s or more'
          },
          hint: 'Envelope tab → “Attack” of the Filter Envelope.'
        },
        {
          t: 'quiz',
          id: 'q-12-2',
          q: 'What does a riser do?',
          options: [
            'An upward sweep that increases tension before a change',
            'A low hit to end a phrase',
            'A static background sound'
          ],
          answer: 0,
          explain: 'The riser climbs (in brightness, pitch or noise) and builds anticipation before a drop or a new section.'
        }
      ],
      sources: ['sos']
    },
    {
      id: 'm12-l3',
      title: 'Textures and atmospheres',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', octave: 0, detune: -7, level: 0.5 },
        osc2: { wave: 'triangle', octave: 0, detune: 7, level: 0.5 },
        sub: { level: 0.2 },
        noise: { level: 0.12 },
        filter: { type: 'lowpass', cutoff: 900, q: 1, slope: 24, envAmount: 0.2 },
        ampEnv: { attack: 0.5, decay: 0.8, sustain: 0.8, release: 1.6 },
        filterEnv: { attack: 0.8, decay: 0.6, sustain: 0.6, release: 0.9 },
        lfo: { wave: 'sine', rate: 0.2, depth: 0.25, target: 'cutoff' },
        fx: { delayTime: 0.45, delayFeedback: 0.4, delayMix: 0.2, reverbMix: 0.5, drive: 0 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'A **texture** is a sound that seeks neither rhythm nor melody: it seeks a feeling of space. Mix detuned oscillators, very soft noise, a slowly moving filter (LFO to cutoff) and a **generous reverb**. The long release makes it melt into the next note.'
        },
        {
          t: 'challenge',
          id: 'ch-12-3',
          title: 'Lengthen the texture’s tail',
          md: 'Raise the **Release of the amplitude envelope** to **2 s or more**. The texture will keep floating long after you let go of the key.',
          goal: {
            kind: 'param',
            path: 'ampEnv.release',
            op: 'gte',
            value: 2,
            label: 'Amplitude release at 2 s or more'
          },
          hint: 'Envelope tab → “Release” of the Amplitude Envelope.'
        },
        {
          t: 'quiz',
          id: 'q-12-3',
          q: 'Which setting gives a texture its feeling of “space”?',
          options: [
            'Generous reverb and long release',
            'Immediate attack and sustain 0',
            'A 12 dB filter slope'
          ],
          answer: 0,
          explain: 'Reverb creates the space and the long release makes the sound dissolve smoothly.'
        }
      ],
      sources: ['sos']
    }
  ]
};
