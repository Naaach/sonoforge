/**
 * Perfiles de controladores MIDI y autoasignación (docs/13-controladores-midi.md).
 * Puro (sin Svelte ni Web MIDI) para poder probarlo.
 */

/** Parámetros que se reparten, en este orden, entre los knobs/faders de un controlador. */
export const KNOB_TARGETS = [
  'filter.cutoff',
  'filter.q',
  'ampEnv.attack',
  'ampEnv.release',
  'filter.envAmount',
  'lfo.rate',
  'lfo.depth',
  'volume'
];

/** Ocho CC consecutivos → los ocho parámetros más útiles, en este orden. */
export function eightKnobs(firstCc: number): Record<string, string> {
  return Object.fromEntries(KNOB_TARGETS.map((path, i) => [`cc:${firstCc + i}`, path]));
}

export interface ControllerProfile {
  id: string;
  name: string;
  /** Se prueba contra «fabricante nombre» del dispositivo (el navegador no da más: no hay ID de modelo). */
  match?: RegExp;
  bindings: Record<string, string>;
  /** Sin tabla conocida: los primeros CC distintos que se muevan se asignan solos a KNOB_TARGETS. */
  autoAssign?: boolean;
}

/**
 * Solo hay tabla de fábrica donde está contrastada. El resto de modelos caen en «auto», que no necesita saber el
 * modelo. Tablas sin verificar NO se incluyen: un mapeo equivocado es peor que ninguno.
 */
export const PROFILES: ControllerProfile[] = [
  // CC 70–77 contrastado en el MPK Mini MK3 (guía de Spectrasonics) y en el MPK mini original. Los MPK grandes
  // (MPK249, MPK261…) usan otros CC, por eso el patrón exige «mini».
  { id: 'mpk', name: 'Akai MPK Mini', match: /mpk\s*mini/i, bindings: eightKnobs(70) },
  // CC 21–28 es lo que documenta Novation para el Launchkey original; en el Mini MK3 no se ha podido verificar.
  { id: 'launchkey', name: 'Novation Launchkey Mini', match: /launchkey/i, bindings: eightKnobs(21) },
  { id: 'auto', name: 'Automático (aprende tus knobs)', autoAssign: true, bindings: {} },
  { id: 'generic', name: 'Genérico (MIDI Learn)', bindings: {} }
];

export function matchProfile(deviceName: string, manufacturer = ''): ControllerProfile | undefined {
  const text = `${manufacturer} ${deviceName}`;
  return PROFILES.find((p) => p.match?.test(text));
}

/**
 * CC que sí se pueden autoasignar: se excluyen los de sistema (rueda de mod 1, volumen de canal 7 y pan 10, que
 * muchos teclados mandan solos, sustain 64 y los mensajes de modo de canal 120+).
 */
export function isAutoAssignable(cc: number): boolean {
  return cc !== 1 && cc !== 7 && cc !== 10 && cc !== 64 && cc < 120;
}

export function nextFreeTarget(bindings: Record<string, string>): string | null {
  const used = new Set(Object.values(bindings));
  return KNOB_TARGETS.find((t) => !used.has(t)) ?? null;
}
