import { evento } from '../analytics';
import type { SynthParams } from '../audio/params';

const KEY = 'timbre.presets.v1';

export interface UserPreset {
  id: string;
  name: string;
  createdAt: number;
  params: SynthParams;
}

class PresetsStore {
  userPresets = $state<UserPreset[]>([]);

  constructor() {
    this.load();
  }

  load(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as UserPreset[];
      if (Array.isArray(parsed)) this.userPresets = parsed.filter((p) => p && p.params);
    } catch {
      /* ignore */
    }
  }

  private persist(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(KEY, JSON.stringify(this.userPresets));
    } catch {
      /* ignore */
    }
  }

  save(name: string, params: SynthParams): UserPreset {
    evento('preset-guardado');
    const cleanName = name.trim() || 'Mi sonido';
    const id =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? `u-${crypto.randomUUID()}`
        : `u-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
    const preset: UserPreset = {
      id,
      name: cleanName,
      createdAt: Date.now(),
      params: JSON.parse(JSON.stringify(params)) as SynthParams
    };
    this.userPresets = [preset, ...this.userPresets];
    this.persist();
    return preset;
  }

  remove(id: string): void {
    this.userPresets = this.userPresets.filter((p) => p.id !== id);
    this.persist();
  }

  rename(id: string, name: string): void {
    this.userPresets = this.userPresets.map((p) => (p.id === id ? { ...p, name: name.trim() || p.name } : p));
    this.persist();
  }
}

export const presets = new PresetsStore();
