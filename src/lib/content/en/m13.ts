import type { Module } from '../types';
import { clean } from '../patches';

export const m13: Module = {
  id: 'm13',
  n: 13,
  title: 'Final project: your sound kit',
  tagline: 'Design, save and document a set of sounds of your own.',
  level: 'experto',
  lessons: [
    {
      id: 'm13-l1',
      title: 'Your sound kit',
      minutes: 6,
      patch: clean(),
      note: 60,
      blocks: [
        {
          t: 'p',
          md: 'The final project brings together everything you have learned. Build **from Init** (or from a preset you know well) a kit of at least **three sounds of your own**: for example a bass, a lead and a pad, or a pluck, a kick and a texture.'
        },
        {
          t: 'p',
          md: 'For each sound: start with the wave and the octave, decide on the filter, shape it with the envelopes, add movement with the LFO or modulation and finish with the effects. **Save each preset** with a name that tells you something.'
        },
        {
          t: 'challenge',
          id: 'ch-13-1',
          title: 'Save three presets of your own',
          md: 'Go to the Laboratory, design your sounds and press **Save** on each one. Once you have at least three presets saved, this goal will be met.',
          goal: {
            kind: 'presets',
            min: 3,
            label: 'At least 3 presets of your own saved'
          },
          hint: 'Laboratory → “Save” button (top right of the panel). Give them a name.'
        },
        {
          t: 'tip',
          title: 'No rush',
          md: 'They do not need to sound like a record. What matters is that every decision is **intentional**: you know why each parameter is where it is.'
        }
      ],
      sources: ['sos', 'roads']
    },
    {
      id: 'm13-l2',
      title: 'Document your intention',
      minutes: 3,
      patch: clean(),
      note: 60,
      blocks: [
        {
          t: 'p',
          md: 'A good sound designer knows how to **explain** what they did. For each preset, write down in one sentence: what you wanted to achieve, which oscillators/filter/envelopes you used to do it and what you would try next.'
        },
        {
          t: 'p',
          md: 'This **metacognition** exercise consolidates learning: putting into words why a parameter gives a result prepares you to improvise and solve new problems.'
        },
        {
          t: 'quiz',
          id: 'q-13-1',
          q: 'Why is it worth documenting a sound you have designed?',
          options: [
            'Because it forces you to understand which decision caused which result and lets you reproduce it',
            'Because that makes it sound louder',
            'Because the synthesizer saves it automatically'
          ],
          answer: 0,
          explain: 'Explaining the process fixes the learning and makes your sounds reproducible and improvable.'
        }
      ],
      sources: ['ableton']
    },
    {
      id: 'm13-l3',
      title: 'Keep exploring',
      minutes: 3,
      patch: clean(),
      note: 60,
      blocks: [
        {
          t: 'p',
          md: 'You have travelled the whole path: from the physical phenomenon to subtractive synthesis, FM and applied design. But it does not end here. The next step is to **experiment without fear** in the Laboratory: load presets, mix ideas, break things.'
        },
        {
          t: 'p',
          md: 'With a new synth, do not read every knob. Look for five things, in this order: the oscillator **wave**, the **cutoff** and **resonance**, how much the **envelope moves the filter**, the amplitude **ADSR** and the **LFO destination**. Then make four sounds: a sustained bass, an acid line, a pluck and a long pad. If you get all four, you know it.'
        },
        {
          t: 'p',
          md: 'Challenges to keep going: get a sound with FM + reverb that sounds like a bell; build a pad that breathes with a 0.1 Hz LFO; design a kick using only noise and a filter; and above all: **go back and listen to the presets** you saved a few modules ago and improve them.'
        },
        {
          t: 'tip',
          title: 'Your MPK, your instrument',
          md: 'Connect the Akai and practise every day: the knobs (CC 70–77) give you eight parameters at your fingertips. In Settings → MIDI you can reassign them to whatever you use most. The goal is for designing a sound to come to you almost without thinking.'
        },
        {
          t: 'quiz',
          id: 'q-13-2',
          q: 'What is the best way to keep improving after the course?',
          options: [
            'Experimenting in the Laboratory and returning to the challenges with intention',
            'Memorizing the names of the presets',
            'Avoiding touching the parameters so as not to break anything'
          ],
          answer: 0,
          explain: 'Deliberate practice —experimenting, listening, comparing— is what consolidates your ear and your judgement.'
        }
      ],
      sources: ['ableton', 'sos']
    }
  ]
};
