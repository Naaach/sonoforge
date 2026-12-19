import { MODULES } from './content/course';

export interface BadgeDef {
  id: string;
  label: string;
  description: string;
}

export interface BadgeState {
  completed: string[];
  notesPlayed: number;
  quizCorrect: string[];
  challenges: string[];
  customPresets: number;
}

export const BADGES: BadgeDef[] = [
  {
    id: 'first-note',
    label: 'Primera nota',
    description: 'Toca tu primera nota, con tu teclado MIDI o con el teclado virtual.'
  },
  {
    id: 'first-lesson',
    label: 'Primer paso',
    description: 'Completa tu primera lección.'
  },
  {
    id: 'fundamentals',
    label: 'Fundamentos',
    description: 'Completa el módulo 0: el sonido como fenómeno.'
  },
  {
    id: 'waveforms',
    label: 'Alquimista de ondas',
    description: 'Completa el módulo 1: osciladores y formas de onda.'
  },
  {
    id: 'filters',
    label: 'Escultor de espectro',
    description: 'Completa el módulo 3: filtros.'
  },
  {
    id: 'envelopes',
    label: 'Arquitecto de envolventes',
    description: 'Completa el módulo 4: ADSR.'
  },
  {
    id: 'lfo',
    label: 'Maestro del movimiento',
    description: 'Completa el módulo 5: LFO y modulación.'
  },
  {
    id: 'subtractive',
    label: 'Sintetizador sustractivo',
    description: 'Completa el módulo 7: bajos, leads, pads, plucks y kick.'
  },
  {
    id: 'fm',
    label: 'Operador FM',
    description: 'Completa el módulo 9: síntesis FM.'
  },
  {
    id: 'creator',
    label: 'Creador',
    description: 'Guarda 3 presets propios en el Laboratorio.'
  },
  {
    id: 'hero',
    label: 'De 0 a héroe',
    description: 'Completa todas las lecciones del curso.'
  }
];

function moduleCompleted(state: BadgeState, moduleId: string): boolean {
  const mod = MODULES.find((m) => m.id === moduleId);
  if (!mod) return false;
  return mod.lessons.every((l) => state.completed.includes(l.id));
}

export function isBadgeEarned(id: string, state: BadgeState): boolean {
  switch (id) {
    case 'first-note':
      return state.notesPlayed > 0;
    case 'first-lesson':
      return state.completed.length > 0;
    case 'fundamentals':
      return moduleCompleted(state, 'm00');
    case 'waveforms':
      return moduleCompleted(state, 'm01');
    case 'filters':
      return moduleCompleted(state, 'm03');
    case 'envelopes':
      return moduleCompleted(state, 'm04');
    case 'lfo':
      return moduleCompleted(state, 'm05');
    case 'subtractive':
      return moduleCompleted(state, 'm07');
    case 'fm':
      return moduleCompleted(state, 'm09');
    case 'creator':
      return state.customPresets >= 3;
    case 'hero':
      return MODULES.every((m) => m.lessons.every((l) => state.completed.includes(l.id)));
    default:
      return false;
  }
}
