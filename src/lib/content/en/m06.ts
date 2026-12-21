import type { Module } from '../types';
import { clean } from '../patches';

export const m06: Module = {
  id: 'm06',
  n: 6,
  title: 'Expression and modulation',
  tagline: 'Velocity, pitch bend, mod wheel, glide: playing with intention.',
  level: 'intermedio',
  lessons: [
    {
      id: 'm06-l1',
      title: 'Velocity: the force of the key press',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { cutoff: 2000, q: 1, slope: 24, envAmount: 0 },
        velToAmp: 0.2
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Each key on the MPK Mini MK3 sends a **velocity** value (0–127) depending on how **fast** the key goes down (not how hard: to play louder you just press faster). The synthesizer can use that data to modulate parameters: volume, brightness, etc.'
        },
        {
          t: 'p',
          md: 'In Sonoforge, **Velocity → volume** decides how much the force affects the volume. At 0%, all notes sound the same; at 100%, playing softly barely makes a sound and playing hard gives full volume.'
        },
        {
          t: 'challenge',
          id: 'ch-6-1',
          title: 'Become sensitive to force',
          md: 'Raise **Velocity → volume** to **90% or more** and play the same key softly and then forcefully: the dynamics change completely.',
          goal: {
            kind: 'param',
            path: 'velToAmp',
            op: 'gte',
            value: 0.9,
            label: 'Velocity → volume at 90% or more'
          },
          hint: 'Voice tab → “Velocity → volume” knob.'
        },
        {
          t: 'quiz',
          id: 'q-6-1',
          q: 'What is the velocity of a MIDI note?',
          options: [
            'How fast the key goes down (0–127)',
            'The note that sounds (C, D, E…)',
            'How long it is held down'
          ],
          answer: 0,
          explain: 'Velocity is the speed of the key press; the note number is a separate piece of data in the MIDI message.'
        }
      ],
      sources: ['ableton', 'akai']
    },
    {
      id: 'm06-l2',
      title: 'Pitch bend, mod wheel and joystick',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { cutoff: 2400, q: 1, slope: 24, envAmount: 0 },
        lfo: { wave: 'sine', rate: 5.2, depth: 0, target: 'none' },
        bendRange: 2
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'The **joystick** on the MPK Mini MK3 sends two messages: **pitch bend** (shifts the pitch continuously) and **mod wheel / CC 1** (a modulation wheel). In Sonoforge, the mod wheel adds **vibrato** automatically.'
        },
        {
          t: 'p',
          md: 'The **pitch bend range** tells you how many semitones the note can be bent. At 2 semitones you get a wide vibrato; at 12, a slide of a full octave. In the settings you can reassign the knobs and CCs of the MPK.'
        },
        {
          t: 'challenge',
          id: 'ch-6-2',
          title: 'Widen the pitch bend range',
          md: 'Raise **Pitch bend range** to **±5 semitones or more**, play a key and move the MPK joystick (or try the pitch bend on screen).',
          goal: {
            kind: 'param',
            path: 'bendRange',
            op: 'gte',
            value: 5,
            label: 'Pitch bend range at ±5 semitones or more'
          },
          hint: 'Voice tab → “Pitch bend range” knob.'
        },
        {
          t: 'quiz',
          id: 'q-6-2',
          q: 'On the MPK Mini MK3, which control sends the pitch bend?',
          options: ['The pads', 'The joystick', 'Knobs 5–8'],
          answer: 1,
          explain: 'The 4-way joystick on the MPK sends pitch bend and modulation (CC 1).'
        },
        {
          t: 'quiz',
          id: 'q-6-3',
          q: 'What does the mod wheel add in Sonoforge?',
          options: ['A vibrato (modulation of pitch)', 'An octave change', 'A high-pass filter'],
          answer: 0,
          explain: 'The mod wheel (CC 1) adds vibrato through a small LFO on the pitch.'
        }
      ],
      sources: ['akai', 'webmidi']
    },
    {
      id: 'm06-l3',
      title: 'Glide (portamento)',
      minutes: 3,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { cutoff: 2400, q: 1, slope: 24, envAmount: 0 },
        glide: 0
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: '**Glide** (or portamento) makes the pitch slide from one note to the next instead of jumping. It is widely used in leads and solo basses: it gives a “singing” feel.'
        },
        {
          t: 'challenge',
          id: 'ch-6-3',
          title: 'Slide between notes',
          md: 'Raise **Glide** to **0.2 s or more** and play two notes in a row: the second one will arrive sliding from the first.',
          goal: {
            kind: 'param',
            path: 'glide',
            op: 'gte',
            value: 0.2,
            label: 'Glide at 0.2 s or more'
          },
          hint: 'Voice tab → “Glide (portamento)” knob.'
        },
        {
          t: 'quiz',
          id: 'q-6-4',
          q: 'What does glide do?',
          options: [
            'It slides the pitch between notes',
            'It increases the reverb',
            'It cuts the highs'
          ],
          answer: 0,
          explain: 'Portamento/glide interpolates the frequency between the previous note and the new one over the specified time.'
        }
      ],
      sources: ['sos', 'ableton']
    },
    {
      id: 'm06-l4',
      title: 'Modulation with velocity and filter',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sawtooth', level: 0.8 },
        filter: { cutoff: 1000, q: 1.5, slope: 24, envAmount: 0.15 },
        velToCutoff: 0.25
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'Velocity can also open the filter: that is the **Velocity → filter** assignment. With it, playing hard sounds brighter and playing softly sounds darker, as on a real piano or string instrument.'
        },
        {
          t: 'p',
          md: 'Together with the LFO and the envelopes, you now have a **modulation system**: several sources that move targets. The eight knobs on the MPK (by default CC 70–77) can control any of these parameters from Settings → MIDI.'
        },
        {
          t: 'challenge',
          id: 'ch-6-4',
          title: 'Brightness according to force',
          md: 'Raise **Velocity → filter** to **60% or more**. Play softly and then hard: the loud note should sound clearly brighter.',
          goal: {
            kind: 'param',
            path: 'velToCutoff',
            op: 'gte',
            value: 0.6,
            label: 'Velocity → filter at 60% or more'
          },
          hint: 'Voice tab → “Velocity → filter” knob.'
        },
        {
          t: 'quiz',
          id: 'q-6-5',
          q: 'What does “Velocity → filter” mean?',
          options: [
            'That the filter changes type depending on the note',
            'That the harder you play, the more the cutoff opens',
            'That the volume depends on the note'
          ],
          answer: 1,
          explain: 'Velocity modulates the cutoff: more force, a more open filter and therefore more brightness.'
        }
      ],
      sources: ['sos', 'ableton']
    }
  ]
};
