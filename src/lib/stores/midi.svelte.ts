import { fromNormalized, noteName } from '../audio/params';
import { SECTIONS } from '../synth-config';
import { synth } from './synth.svelte';
import { toasts } from './ui.svelte';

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
const KNOB_BY_PATH = new Map(KNOBS.map((k) => [k.path, k]));

export const ASSIGNABLE_KNOBS: KnobInfo[] = KNOBS;

/** Mapeo por defecto de los 8 knobs del Akai MPK Mini MK3 (CC 70–77, canal 1). */
export const DEFAULT_BINDINGS: Record<string, string> = {
  'cc:70': 'filter.cutoff',
  'cc:71': 'filter.q',
  'cc:72': 'ampEnv.attack',
  'cc:73': 'ampEnv.release',
  'cc:74': 'filter.envAmount',
  'cc:75': 'lfo.rate',
  'cc:76': 'lfo.depth',
  'cc:77': 'volume'
};

const CC_LABELS: Record<string, string> = {
  'cc:70': 'Knob 1',
  'cc:71': 'Knob 2',
  'cc:72': 'Knob 3',
  'cc:73': 'Knob 4',
  'cc:74': 'Knob 5',
  'cc:75': 'Knob 6',
  'cc:76': 'Knob 7',
  'cc:77': 'Knob 8'
};

class MidiStore {
  supported = $state(false);
  status = $state<'idle' | 'requesting' | 'granted' | 'denied' | 'unsupported'>('idle');
  error = $state<string | null>(null);
  inputs = $state<{ id: string; name: string; connected: boolean }[]>([]);
  lastMessage = $state('');
  lastAt = $state(0);
  bindings = $state<Record<string, string>>({ ...DEFAULT_BINDINGS });
  learnTarget = $state<string | null>(null);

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
      const data = JSON.parse(raw) as { bindings?: Record<string, string> };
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
      localStorage.setItem(STORE_KEY, JSON.stringify({ bindings: this.bindings }));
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
        toasts.push('MIDI permitido, pero no hay dispositivos conectados. Conecta tu MPK por USB y vuelve a intentarlo.', 'warn');
      } else {
        toasts.push(`Teclado MIDI listo: ${this.inputs[0].name}`, 'ok');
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
        if (synth.engine.started) synth.engine.setModWheel(d2 / 127);
        return;
      }
      if (d1 === 64) {
        this.lastMessage = `Sustain · ${d2 >= 64 ? 'on' : 'off'}`;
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

    const path = this.bindings[key];
    if (!path) return;
    const knob = KNOB_BY_PATH.get(path);
    if (!knob) return;
    const paramValue = fromNormalized(value / 127, knob.min, knob.max, knob.log);
    synth.setParam(path, paramValue);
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
    const knob = KNOB_BY_PATH.get(path);
    toasts.push(`Asignado: ${CC_LABELS[key] ?? 'CC ' + key.slice(3)} → ${knob?.label ?? path}`, 'ok');
  }

  startLearn(path: string): void {
    this.learnTarget = path;
    const knob = KNOB_BY_PATH.get(path);
    toasts.push(`Mueve un knob del MPK (o envía un CC) para controlar «${knob?.label ?? path}».`, 'info');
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
    this.bindings = { ...DEFAULT_BINDINGS };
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
