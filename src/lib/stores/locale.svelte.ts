import { evento } from '../analytics';
export type Locale = 'es' | 'en';

const KEY = 'timbre.locale.v1';

class LocaleStore {
  locale = $state<Locale>('es');

  constructor() {
    if (typeof localStorage !== 'undefined') {
      try {
        const v = localStorage.getItem(KEY);
        if (v === 'en' || v === 'es') this.locale = v;
      } catch {
        /* ignore */
      }
    }
  }

  set(l: Locale): void {
    if (l !== this.locale) evento('idioma-cambiado', { idioma: l });
    this.locale = l;
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(KEY, l);
      } catch {
        /* ignore */
      }
    }
    if (typeof document !== 'undefined') document.documentElement.lang = l;
  }

  toggle(): void {
    this.set(this.locale === 'es' ? 'en' : 'es');
  }

  apply(): void {
    if (typeof document !== 'undefined') document.documentElement.lang = this.locale;
  }
}

export const locale = new LocaleStore();
