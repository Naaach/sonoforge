import type { Module } from '../types';
import { clean } from '../patches';

export const m05: Module = {
  id: 'm05',
  n: 5,
  title: 'LFO and modulation',
  tagline: 'A slow oscillator that adds movement: vibrato, tremolo and sweeps.',
  level: 'intermedio',
  lessons: [
    {
      id: 'm05-l1',
      title: 'What is an LFO?',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.75 },
        filter: { cutoff: 2400, q: 1, slope: 24, envAmount: 0 },
        lfo: { wave: 'sine', rate: 5, depth: 0.3, target: 'none' }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'An **LFO** (*Low Frequency Oscillator*) is an oscillator that works below the audible range: we do not hear it as a note; instead, we use it to **move** another parameter repeatedly.'
        },
        {
          t: 'p',
          md: 'Choose a **target** (pitch, filter, amplitude…), a **rate** (speed) and a **depth**. The depth is already set; now you just need to point it at a target…'
        },
        {
          t: 'challenge',
          id: 'ch-5-1',
          title: 'Point the LFO at pitch',
          md: 'Change the LFO **Target** to **Pitch** and play. The pitch of the note starts to wobble: that is **vibrato**.',
          goal: {
            kind: 'param',
            path: 'lfo.target',
            op: 'eq',
            value: 'pitch',
            label: 'LFO pointed at pitch'
          },
          hint: 'LFO tab → “Target” selector → Pitch.'
        },
        {
          t: 'quiz',
          id: 'q-5-1',
          q: 'What is an LFO?',
          options: [
            'A low-frequency oscillator that modulates another parameter',
            'A filter that only lets low frequencies through',
            'The overall volume of the synthesizer'
          ],
          answer: 0,
          explain: 'LFO = low-frequency oscillator; it is not heard as a note, it is used to modulate other parameters.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm05-l2',
      title: 'Rate and depth: vibrato',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.75 },
        filter: { cutoff: 2400, q: 1, slope: 24, envAmount: 0 },
        lfo: { wave: 'sine', rate: 5, depth: 0.15, target: 'pitch' }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'The LFO **rate** (speed) marks how many times per second the movement repeats. The **depth** marks how far the parameter moves away from its center value.'
        },
        {
          t: 'p',
          md: 'With pitch as the target we talk about **vibrato**: a back-and-forth wobble in pitch like that of a singer or a violinist. At 5 Hz and low depth it sounds natural; at high rate and depth, robotic.'
        },
        {
          t: 'challenge',
          id: 'ch-5-2',
          title: 'Increase the depth',
          md: 'Raise the LFO **Depth** to **40% or more** and play: the vibrato will be much more noticeable.',
          goal: {
            kind: 'param',
            path: 'lfo.depth',
            op: 'gte',
            value: 0.4,
            label: 'LFO depth at 40% or more'
          },
          hint: 'LFO tab → “Depth” knob.'
        },
        {
          t: 'quiz',
          id: 'q-5-2',
          q: 'What does the LFO depth control?',
          options: [
            'The rate at which it oscillates',
            'How far the modulated parameter moves away from its center value',
            'The filter type'
          ],
          answer: 1,
          explain: 'Depth determines the amplitude of the movement applied to the target parameter.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm05-l3',
      title: 'Tremolo: LFO → amplitude',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.75 },
        filter: { cutoff: 2400, q: 1, slope: 24, envAmount: 0 },
        lfo: { wave: 'sine', rate: 4, depth: 0.4, target: 'none' }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'If the LFO moves the **amplitude**, the volume rises and falls rhythmically. That is **tremolo**. With a slow LFO (1–3 Hz) it gives a breathing effect; with a fast one it imitates a “machine gun”.'
        },
        {
          t: 'challenge',
          id: 'ch-5-3',
          title: 'Make a tremolo',
          md: 'Set the LFO **Target** to **Amplitude** and play. The volume starts to wobble four times per second.',
          goal: {
            kind: 'param',
            path: 'lfo.target',
            op: 'eq',
            value: 'amp',
            label: 'LFO pointed at amplitude'
          },
          hint: 'LFO tab → “Target” selector → Amplitude.'
        },
        {
          t: 'quiz',
          id: 'q-5-3',
          q: 'What is the periodic modulation of volume called?',
          options: ['Vibrato', 'Tremolo', 'Glide'],
          answer: 1,
          explain: 'Tremolo is the modulation of amplitude (volume); vibrato is the modulation of pitch.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm05-l4',
      title: 'Filter sweep: LFO → cutoff',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.75 },
        filter: { type: 'lowpass', cutoff: 1200, q: 2, slope: 24, envAmount: 0 },
        lfo: { wave: 'sine', rate: 1.5, depth: 0.5, target: 'none' }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'The most expressive LFO target is the filter **cutoff**. A slow LFO that opens and closes the filter gives that “wah” feeling or the sense of a breathing pad. A fast synchronized LFO creates rhythm (the famous *wobble*).'
        },
        {
          t: 'challenge',
          id: 'ch-5-4',
          title: 'Make the filter breathe',
          md: 'Change the LFO **Target** to **Filter** and play. The cutoff rises and falls, and with it the brightness of the sound.',
          goal: {
            kind: 'param',
            path: 'lfo.target',
            op: 'eq',
            value: 'cutoff',
            label: 'LFO pointed at the filter'
          },
          hint: 'LFO tab → “Target” selector → Filter.'
        },
        {
          t: 'quiz',
          id: 'q-5-4',
          q: 'An LFO pointed at the cutoff produces…',
          options: [
            'A change of note',
            'A periodic sweep of the brightness of the sound',
            'A change of filter type'
          ],
          answer: 1,
          explain: 'By modulating the cutoff, the filter opens and closes cyclically: a sweep of brightness.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm05-l5',
      title: 'LFO shapes',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.75 },
        filter: { type: 'lowpass', cutoff: 1200, q: 2, slope: 24, envAmount: 0 },
        lfo: { wave: 'sine', rate: 2, depth: 0.5, target: 'cutoff' }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'The shape of the LFO decides **how** the parameter moves: a **sine wave** goes back and forth smoothly; a **triangle** does so linearly; a **sawtooth** rises slowly and drops suddenly (or vice versa); a **square** jumps between two values. A sine and a square on the cutoff sound very different.'
        },
        {
          t: 'challenge',
          id: 'ch-5-5',
          title: 'Switch to a square LFO',
          md: 'Change the LFO **Shape** from sine to **Square** and listen: the filter no longer sweeps continuously; it jumps between open and closed.',
          goal: {
            kind: 'param',
            path: 'lfo.wave',
            op: 'eq',
            value: 'square',
            label: 'LFO shape: square'
          },
          hint: 'LFO tab → “Shape” selector → Square.'
        },
        {
          t: 'quiz',
          id: 'q-5-5',
          q: 'With a square LFO applied to the cutoff, the filter…',
          options: [
            'Jumps abruptly between two values',
            'Moves smoothly and continuously',
            'Does not change'
          ],
          answer: 0,
          explain: 'The square wave alternates between two levels: the parameter jumps from one to the other.'
        }
      ],
      sources: ['sos', 'ableton']
    }
  ]
};
