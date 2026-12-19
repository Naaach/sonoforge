import { evento } from '../analytics';
const KEY = 'timbre.settings.v1';

export type Theme = 'light' | 'dark';

interface PersistedSettings {
  theme: Theme;
}

class SettingsStore {
  theme = $state<Theme>('light');

  constructor() {
    this.load();
  }

  load(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const data = JSON.parse(raw) as Partial<PersistedSettings>;
        if (data.theme === 'dark' || data.theme === 'light') this.theme = data.theme;
      }
    } catch {
      /* ignore */
    }
  }

  apply(): void {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.theme = this.theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', this.theme === 'dark' ? '#0b0e14' : '#f4f5f8');
  }

  setTheme(theme: Theme): void {
    if (theme !== this.theme) evento('tema-cambiado', { tema: theme });
    this.theme = theme;
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(KEY, JSON.stringify({ theme }));
      } catch {
        /* ignore */
      }
    }
    this.apply();
  }

  toggle(): void {
    this.setTheme(this.theme === 'light' ? 'dark' : 'light');
  }
}

export const settings = new SettingsStore();
