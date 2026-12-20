import { fromNormalized, noteName } from '../audio/params';
import { SECTIONS } from '../synth-config';
import { synth } from './synth.svelte';
import { toasts } from './ui.svelte';
import { tr, trf } from '../i18n';
import { evento, unaVez } from '../analytics';
import { PROFILES, isAutoAssignable, matchProfile, nextFreeTarget, type ControllerProfile } from '../midi-profiles';

export { PROFILES, type ControllerProfile };

const STORE_KEY = 'timbre.midi.v1';

interface NMidiMessageEvent {
  data: Uint8Array | null;
}

interface NMidiInput extends EventTarget {
  id: string;
  name: string | null;
  manufacturer: string | null;
  state: string;
  onmidimessage: ((ev: NMidiMessageEvent) => void) | null;
}

interface NMidiAccess extends EventTarget {
  inputs: Map<string, NMidiInput>;
  onstatechange: ((ev: Event) => void) | null;
}

type RequestMidiAccess = (options?: { sysex?: boolean }) => Promise<NMidiAccess>;

export interface KnobInfo {
  path: string;
  label: string;
  min: number;
  max: number;
  log?: boolean;
}

const KNOBS: KnobInfo[] = [];
for (const section of SECTIONS) {
  for (const control of section.controls) {
    if (control.type === 'knob') {
      KNOBS.push({ path: control.path, label: control.label, min: control.min, max: control.max, log: control.log });
    }
  }
}
const KNOB_FORMAT = new Map<string, (v: number) => string>();
for (const section of SECTIONS) for (const c of section.controls) if (c.type === 'knob') KNOB_FORMAT.set(c.path, c.format);
const KNOB_BY_PATH = new Map(KNOBS.map((k) => [k.path, k]));

export const ASSIGNABLE_KNOBS: KnobInfo[] = KNOBS;

const PROFILE_BY_ID = new Map(PROFILES.map((p) => [p.id, p]));

/** Mapeo por defecto de los 8 knobs del Akai MPK Mini (CC 70–77). */
export const DEFAULT_BINDINGS: Record<string, string> = PROFILES[0].bindings;

class MidiStore {
  supported = $state(false);
  status = $state<'idle' | 'requesting' | 'granted' | 'denied' | 'unsupported'>('idle');
  error = $state<string | null>(null);
  inputs = $state<{ id: string; name: string; connected: boolean }[]>([]);
  lastMessage = $state('');
  lastAt = $state(0);
  bindings = $state<Record<string, string>>({ ...DEFAULT_BINDINGS });
  learnTarget = $state<string | null>(null);
  /** Último control que se movió (fader, knob, rueda, pad): lo pinta `MidiHud` unos instantes. */
  hud = $state<{ label: string; value: string; norm: number; at: number } | null>(null);
  private hudTimer = 0;
  profile = $state('mpk');
  /** true si la persona eligió el perfil (así no lo cambiamos al detectar un dispositivo). */
  profileChosen = $state(false);

  private access: NMidiAccess | null = null;
  private attached = new WeakSet<object>();
  private loaded = false;

  init(): void {
    if (this.loaded) return;
    this.loaded = true;
    if (typeof navigator !== 'undefined') {
      this.supported = 'requestMIDIAccess' in navigator;
    }
    this.status = this.supported ? 'idle' : 'unsupported';
    this.loadBindings();
  }

  private loadBindings(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw) as { bindings?: Record<string, string>; profile?: string; profileChosen?: boolean };
      if (data.profile && PROFILE_BY_ID.has(data.profile)) this.profile = data.profile;
      this.profileChosen = data.profileChosen === true;
      if (data.bindings && typeof data.bindings === 'object') {
        const out: Record<string, string> = {};
        for (const [k, v] of Object.entries(data.bindings)) {
          if (typeof v === 'string' && KNOB_BY_PATH.has(v)) out[k] = v;
        }
        this.bindings = out;
      }
    } catch {
      /* ignore */
    }
  }

  private persistBindings(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(
        STORE_KEY,
        JSON.stringify({ bindings: this.bindings, profile: this.profile, profileChosen: this.profileChosen })
      );
    } catch {
      /* ignore */
    }
  }

  get connected(): boolean {
    return this.status === 'granted' && this.inputs.some((i) => i.connected);
  }

  get deviceName(): string {
    return this.inputs.find((i) => i.connected)?.name ?? 'Sin dispositivo';
  }

  async enable(): Promise<void> {
    if (!this.supported) {
      this.status = 'unsupported';
      return;
    }
    if (this.status === 'granted') {
      this.refresh();
      return;
    }
    unaVez('midi-conectar-clic', 'midi-conectar-clic');
    this.status = 'requesting';
    this.error = null;
    try {
      const nav = navigator as unknown as { requestMIDIAccess: RequestMidiAccess };
      const access = await nav.requestMIDIAccess({ sysex: false });
      this.access = access;
      access.onstatechange = () => this.refresh();
      this.status = 'granted';
      this.attachInputs(access);
      this.refresh();
      if (this.inputs.length === 0) {
        toasts.push(tr('MIDI permitido, pero no hay dispositivos conectados. Conecta tu teclado por USB y vuelve a intentarlo.'), 'warn');
      } else {
        toasts.push(trf('Teclado MIDI listo: {name}', { name: this.inputs[0].name }), 'ok');
      }
    } catch (err) {
      this.status = 'denied';
      this.error = err instanceof Error ? err.message : 'Permiso MIDI denegado.';
    }
  }

  private attachInputs(access: NMidiAccess): void {
    access.inputs.forEach((input) => this.attachInput(input));
  }

  private attachInput(input: NMidiInput): void {
    if (this.attached.has(input)) return;
    this.attached.add(input);
    input.onmidimessage = (ev) => this.handleMessage(ev);
  }

  refresh(): void {
    if (!this.access) return;
    const list: { id: string; name: string; connected: boolean }[] = [];
    this.access.inputs.forEach((input) => {
      this.attachInput(input);
      list.push({
        id: input.id,
        name: input.name ?? 'Dispositivo MIDI',
        connected: input.state === 'connected'
      });
    });
    this.inputs = list;
    if (list.some((i) => i.connected)) unaVez('midi-conectado', 'midi-conectado');
    this.autoProfile();
  }

  private announced = new Set<string>();

  /**
   * Si nadie eligió perfil, lo deducimos del dispositivo conectado (nombre + fabricante: la Web MIDI API no da
   * más). Si no lo conocemos, pasa a «auto»: aprende los primeros CC que muevas. No pisa asignaciones propias.
   */
  private autoProfile(): void {
    if (this.profileChosen) return;
    const dev = this.access && [...this.access.inputs.values()].find((i) => i.state === 'connected');
    if (!dev) return;
    const name = dev.name ?? '';
    const hit = matchProfile(name, dev.manufacturer ?? '');
    const target = hit ?? PROFILE_BY_ID.get('auto');
    if (!target) return;
    const untouched = JSON.stringify(this.bindings) === JSON.stringify(PROFILE_BY_ID.get(this.profile)?.bindings ?? {});
    if (target.id !== this.profile && untouched) this.setProfile(target.id, false);
    if (!this.announced.has(name)) {
      this.announced.add(name);
      toasts.push(
        hit
          ? trf('Detectado: {name}. Knobs asignados automáticamente.', { name })
          : trf('Detectado: {name}. Mueve tus knobs: los primeros ocho se asignan solos.', { name }),
        'ok'
      );
      evento('midi-detectado', { perfil: target.id });
    }
  }

  setProfile(id: string, chosen = true): void {
    const p = PROFILE_BY_ID.get(id);
    if (!p) return;
    this.profile = id;
    this.profileChosen = chosen;
    this.bindings = { ...p.bindings };
    this.learnTarget = null;
    this.persistBindings();
    if (chosen) evento('midi-perfil-cambiado', { perfil: id });
    if (chosen) toasts.push(trf('Perfil cargado: {name}', { name: tr(p.name) }), 'ok');
  }

  /** Nombre corto de un control: «Knob n» si es de la fila de ocho del perfil, si no «CC n». */
  labelForKey(key: string): string {
    const keys = Object.keys(PROFILE_BY_ID.get(this.profile)?.bindings ?? {});
    const i = keys.indexOf(key);
    return i >= 0 ? `Knob ${i + 1}` : `CC ${key.slice(3)}`;
  }

  private showHud(label: string, value: string, norm: number): void {
    this.hud = { label, value, norm, at: Date.now() };
    clearTimeout(this.hudTimer);
    this.hudTimer = window.setTimeout(() => (this.hud = null), 1400);
  }

  private handleMessage(ev: NMidiMessageEvent): void {
    const data = ev.data;
    if (!data || data.length < 2) return;
    const type = data[0] & 0xf0;
    const d1 = data[1] & 0x7f;
    const d2 = data.length > 2 ? data[2] & 0x7f : 0;
    this.lastAt = Date.now();

    if (type === 0x90 && d2 > 0) {
      this.lastMessage = `Note On · ${noteName(d1)} · vel ${d2}`;
      // Los pads del MPK mandan por el canal 10; las teclas ya se ven en el piano.
      if ((data[0] & 0x0f) === 9) this.showHud(`Pad ${noteName(d1)}`, `vel ${d2}`, d2 / 127);
      void synth.noteOn(d1, d2 / 127);
      return;
    }
    if (type === 0x80 || (type === 0x90 && d2 === 0)) {
      this.lastMessage = `Note Off · ${noteName(d1)}`;
      synth.noteOff(d1);
      return;
    }
    if (type === 0xe0) {
      const bend = ((d2 << 7) | d1) - 8192;
      this.lastMessage = `Pitch Bend · ${bend}`;
      this.showHud('Pitch bend', String(bend), (bend + 8192) / 16383);
      if (synth.engine.started) synth.engine.setPitchBend(bend / 8192);
      return;
    }
    if (type === 0xd0) {
      this.lastMessage = `Aftertouch · ${d1}`;
      return;
    }
    if (type === 0xb0) {
      if (d1 === 1) {
        this.lastMessage = `Mod Wheel · ${d2}`;
        this.showHud('Mod wheel', `${Math.round((d2 / 127) * 100)} %`, d2 / 127);
        if (synth.engine.started) synth.engine.setModWheel(d2 / 127);
        return;
      }
      if (d1 === 64) {
        this.lastMessage = `Sustain · ${d2 >= 64 ? 'on' : 'off'}`;
        this.showHud('Sustain', d2 >= 64 ? 'on' : 'off', d2 / 127);
        if (synth.engine.started) synth.engine.setSustain(d2 >= 64);
        return;
      }
      this.handleCC(d1, d2);
    }
  }

  private handleCC(cc: number, value: number): void {
    const key = `cc:${cc}`;
    this.lastMessage = `CC ${cc} · ${value}`;

    if (this.learnTarget) {
      this.bindCC(key, this.learnTarget);
      return;
    }

    let path = this.bindings[key];
    if (!path && PROFILE_BY_ID.get(this.profile)?.autoAssign && isAutoAssignable(cc)) {
      const free = nextFreeTarget(this.bindings);
      if (free) {
        this.bindings = { ...this.bindings, [key]: free };
        this.persistBindings();
        path = free;
        evento('midi-auto-asignado', { parametro: free });
        toasts.push(trf('{control} → {target} (automático)', { control: this.labelForKey(key), target: tr(KNOB_BY_PATH.get(free)?.label ?? free) }), 'ok');
      }
    }
    const knob = path ? KNOB_BY_PATH.get(path) : undefined;
    if (!path || !knob) {
      this.showHud(this.labelForKey(key), String(value), value / 127); // sin asignar: se ve igual que se mueve
      return;
    }
    const paramValue = fromNormalized(value / 127, knob.min, knob.max, knob.log);
    synth.setParam(path, paramValue);
    this.showHud(tr(knob.label), KNOB_FORMAT.get(path)?.(paramValue) ?? String(value), value / 127);
  }

  private bindCC(key: string, path: string): void {
    // Un mismo parámetro no necesita dos CC distintas.
    const next: Record<string, string> = {};
    for (const [k, v] of Object.entries(this.bindings)) {
      if (v !== path) next[k] = v;
    }
    next[key] = path;
    this.bindings = next;
    this.learnTarget = null;
    this.persistBindings();
    evento('midi-learn-asignado', { parametro: path });
    const knob = KNOB_BY_PATH.get(path);
    toasts.push(trf('Asignado: {control} → {target}', { control: this.labelForKey(key), target: tr(knob?.label ?? path) }), 'ok');
  }

  startLearn(path: string): void {
    this.learnTarget = path;
    const knob = KNOB_BY_PATH.get(path);
    toasts.push(trf('Mueve un knob de tu teclado (o envía un CC) para controlar «{target}».', { target: tr(knob?.label ?? path) }), 'info');
  }

  cancelLearn(): void {
    this.learnTarget = null;
  }

  forget(path: string): void {
    const next: Record<string, string> = {};
    for (const [k, v] of Object.entries(this.bindings)) {
      if (v !== path) next[k] = v;
    }
    this.bindings = next;
    this.persistBindings();
  }

  resetBindings(): void {
    this.bindings = { ...(PROFILE_BY_ID.get(this.profile)?.bindings ?? {}) };
    this.persistBindings();
  }

  boundKeyFor(path: string): string | null {
    for (const [k, v] of Object.entries(this.bindings)) {
      if (v === path) return k;
    }
    return null;
  }
}

export const midi = new MidiStore();
