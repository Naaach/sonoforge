import type { Module } from '../types';
import { clean } from '../patches';

export const m14: Module = {
  id: "m14",
  n: 14,
  title: "From sound to song",
  tagline: "Use what you learned in a 4-track pattern that sounds like music.",
  level: "experto",
  lessons: [
    {
      id: "m14-l1",
      title: "The pulse",
      minutes: 6,
      blocks: [
        {
          t: "p",
          md: "A song starts with the **pulse**. In 4/4 a bar has four beats and each beat splits into four **sixteenth notes**: that is where the 16 steps of the grid come from. Each cell is a sixteenth note; the BPM says how many beats fit in a minute."
        },
        {
          t: "p",
          md: "**Swing.** With swing at 0, the 16 steps fall like a clock. Raise it and the **even steps arrive a little late** while the odd ones stay put: at 33 % each pair splits 66 / 33, a triplet feel; at 50 %, 75 / 25, a gallop. Put hi-hats on all 16 steps and raise the swing: the rhythm goes from marching to walking."
        },
        {
          t: "seq",
          id: "seq-14-1",
          pattern: {
            template: "vacio",
            bpm: 90,
            tracks: {}
          }
        },
        {
          t: "challenge",
          id: "ch-14-1",
          title: "Four on the floor kick",
          md: "Switch the kick (track 1) on at steps **1, 5, 9 and 13**: one hit per beat.",
          goal: {
            kind: "seq-steps",
            block: "seq-14-1",
            track: 0,
            on: [
              1,
              5,
              9,
              13
            ],
            max: 4,
            label: "Kick only on steps 1, 5, 9 and 13"
          }
        },
        {
          t: "challenge",
          id: "ch-14-2",
          title: "Set the tempo",
          md: "Raise the tempo to dance territory: between **110 and 130 BPM**.",
          goal: {
            kind: "seq-tempo",
            block: "seq-14-1",
            min: 110,
            max: 130,
            label: "Tempo between 110 and 130 BPM"
          }
        },
        {
          t: "quiz",
          id: "q-14-1",
          q: "How many sixteenth notes are in a 4/4 bar?",
          options: [
            "8",
            "12",
            "16",
            "32"
          ],
          answer: 2,
          explain: "Four beats × four sixteenth notes per beat = 16."
        }
      ],
      sources: [
        "sos"
      ],
      patch: clean(),
      note: 60
    },
    {
      id: "m14-l2",
      title: "A gap for every sound",
      minutes: 7,
      blocks: [
        {
          t: "p",
          md: "When two low sounds play together they mask each other. Here the bass lands right on the kick. **Give each one its own gap**: move the bass to steps where the kick is silent, and watch the spectrum to see how the frequencies are shared."
        },
        {
          t: "p",
          md: "This is called **masking**: when two sounds share a range, the louder one hides the other, and lows mask upwards more easily than the reverse. You have three ways out: **when** it plays (move the steps), **where** it plays (change octave) and **what** plays (filter)."
        },
        {
          t: "seq",
          id: "seq-14-2",
          pattern: { template: 'vacio', tracks: { 0: { on: [1, 5, 9, 13] }, 2: { on: [1, 5, 9, 13] } } }
        },
        {
          t: "challenge",
          id: "ch-14-3",
          title: "Bass out of the kick's way",
          md: "Make the bass (track 3) play on **at least 3 steps** where the kick is silent.",
          goal: {
            kind: "seq-avoid",
            block: "seq-14-2",
            track: 2,
            other: 0,
            min: 3,
            label: "Bass on ≥ 3 steps without kick"
          }
        },
        {
          t: "challenge",
          id: "ch-14-4",
          title: "Cut the low end from the pluck",
          md: "Edit track 4's sound and set its filter to **high-pass**, leaving the low end to the bass.",
          goal: {
            kind: "seq-param",
            block: "seq-14-2",
            track: 3,
            path: "filter.type",
            op: "eq",
            value: "highpass",
            label: "Pluck with a high-pass filter"
          },
          hint: "Press “Edit the track sound” with track 4 selected."
        },
        {
          t: "quiz",
          id: "q-14-2",
          q: "Which filter lets only the highs through and moves the lows out of the way?",
          options: [
            "Low-pass",
            "High-pass",
            "Notch",
            "Ninguno"
          ],
          answer: 1,
          explain: "A high-pass removes everything below the cutoff."
        }
      ],
      sources: [
        "sos"
      ],
      patch: clean(),
      note: 60
    },
    {
      id: "m14-l3",
      title: "The envelope sets the groove",
      minutes: 7,
      blocks: [
        {
          t: "p",
          md: "The bass has a high sustain and a long release: it sounds **smeared** and blurs the rhythm. A short envelope (*staccato*) lets the pattern breathe. And **velocity** (accents) can open the filter if the sound responds to it."
        },
        {
          t: "seq",
          id: "seq-14-3",
          pattern: {
            template: "primer-loop",
            tracks: {
              2: {
                patch: {
                  ampEnv: {
                    sustain: 0.9,
                    release: 0.5
                  },
                  velToCutoff: 0.1
                }
              }
            }
          }
        },
        {
          t: "challenge",
          id: "ch-14-5",
          title: "Staccato bass",
          md: "Edit the bass (track 3) and lower the amplitude envelope **Sustain** to 0.2 or less.",
          goal: {
            kind: "seq-param",
            block: "seq-14-3",
            track: 2,
            path: "ampEnv.sustain",
            op: "lte",
            value: 0.2,
            label: "ampEnv.sustain ≤ 0,2"
          }
        },
        {
          t: "challenge",
          id: "ch-14-6",
          title: "Accents that open the filter",
          md: "Raise the bass **Vel → cutoff** to 0.5 or more and mark a step with an accent (▲).",
          goal: {
            kind: "seq-param",
            block: "seq-14-3",
            track: 2,
            path: "velToCutoff",
            op: "gte",
            value: 0.5,
            label: "Vel → cutoff ≥ 0,5"
          }
        },
        {
          t: "quiz",
          id: "q-14-3",
          q: "What does lowering Sustain to almost zero do?",
          options: [
            "The note gets louder",
            "The note drops right after the attack",
            "It changes the pitch"
          ],
          answer: 1,
          explain: "With a low sustain the note decays to near silence even while the key is held."
        }
      ],
      sources: [
        "sos"
      ],
      patch: clean(),
      note: 60
    },
    {
      id: "m14-l4",
      title: "Space and movement",
      minutes: 7,
      blocks: [
        {
          t: "p",
          md: "A **tempo-synced** delay draws a rhythmic echo and **glide** joins notes into *acid*-style lines. Both belong to the track's sound: edit it in the rack. In the sequencer the delay is synced; only the amount you send counts."
        },
        {
          t: "seq",
          id: "seq-14-4",
          pattern: {
            template: "primer-loop",
            tracks: {
              3: {
                patch: {
                  fx: {
                    delayMix: 0
                  }
                }
              }
            }
          }
        },
        {
          t: "challenge",
          id: "ch-14-7",
          title: "Echo on the pluck",
          md: "Edit the pluck (track 4) and raise the **delay Mix** to 0.25 or more.",
          goal: {
            kind: "seq-param",
            block: "seq-14-4",
            track: 3,
            path: "fx.delayMix",
            op: "gte",
            value: 0.25,
            label: "Delay mix ≥ 0.25"
          }
        },
        {
          t: "challenge",
          id: "ch-14-8",
          title: "Acid line on the bass",
          md: "Edit the bass (track 3) and raise **Glide** to 0.05 s or more.",
          goal: {
            kind: "seq-param",
            block: "seq-14-4",
            track: 2,
            path: "glide",
            op: "gte",
            value: 0.05,
            label: "Glide ≥ 0,05 s"
          }
        },
        {
          t: "quiz",
          id: "q-14-4",
          q: "What is glide?",
          options: [
            "A reverb effect",
            "The slide from one note to the next",
            "A kind of wave"
          ],
          answer: 1,
          explain: "Glide (portamento) makes the pitch travel from the previous note to the new one."
        }
      ],
      sources: [
        "sos"
      ],
      patch: clean(),
      note: 60
    },
    {
      id: "m14-l5",
      title: "Your song",
      minutes: 8,
      blocks: [
        {
          t: "p",
          md: "All together. This grid is **the Laboratory's own**: what you do here is saved. Change the sound of at least two tracks to one of **your own** (edited or saved) and let the loop play for four rounds."
        },
        {
          t: "seq",
          id: "lab"
        },
        {
          t: "challenge",
          id: "ch-14-9",
          title: "Two sounds of your own",
          md: "Edit the sound of two tracks in the rack, or give them presets of your own.",
          goal: {
            kind: "seq-own",
            block: "lab",
            min: 2,
            label: "≥ 2 tracks with your own sound"
          }
        },
        {
          t: "challenge",
          id: "ch-14-10",
          title: "Listen to your loop",
          md: "Press ▶ and let it play for **4 rounds**.",
          goal: {
            kind: "seq-loops",
            block: "lab",
            min: 4,
            label: "4 loops heard"
          }
        },
        {
          t: "quiz",
          id: "q-14-5",
          q: "If you change the scale from A minor to A major, what happens to your pattern?",
          options: [
            "It is erased",
            "It is transposed to the new scale",
            "It sounds the same"
          ],
          answer: 1,
          explain: "The pattern stores scale degrees, not notes: change the scale and the notes follow."
        }
      ],
      sources: [
        "sos"
      ],
      patch: clean(),
      note: 60
    }
  ]
};
