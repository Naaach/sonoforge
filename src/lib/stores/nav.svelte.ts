export type ViewName = 'home' | 'learn' | 'sandbox' | 'progress' | 'settings';

/**
 * Enrutado mínimo por hash (deep-linkable) sin dependencias externas.
 *   #/               → inicio
 *   #/curso          → mapa del curso
 *   #/curso/<id>     → lección
 *   #/laboratorio    → sandbox
 *   #/progreso       → progreso
 *   #/ajustes        → ajustes
 */
class NavStore {
  view = $state<ViewName>('home');
  lessonId = $state('');
  private initialized = false;

  init(): void {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;
    window.addEventListener('hashchange', () => this.parse());
    this.parse();
  }

  private parse(): void {
    const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const head = parts[0] ?? '';
    if (head === 'curso') {
      this.view = 'learn';
      this.lessonId = parts[1] ?? '';
    } else if (head === 'laboratorio') {
      this.view = 'sandbox';
      this.lessonId = '';
    } else if (head === 'progreso') {
      this.view = 'progress';
      this.lessonId = '';
    } else if (head === 'ajustes') {
      this.view = 'settings';
      this.lessonId = '';
    } else {
      this.view = 'home';
      this.lessonId = '';
    }
  }

  go(view: ViewName, lessonId?: string): void {
    if (typeof window === 'undefined') return;
    const map: Record<ViewName, string> = {
      home: '',
      learn: 'curso',
      sandbox: 'laboratorio',
      progress: 'progreso',
      settings: 'ajustes'
    };
    const hash = view === 'learn' && lessonId ? `#/curso/${lessonId}` : `#/${map[view]}`;
    if (window.location.hash === hash) {
      this.parse();
      return;
    }
    window.location.hash = hash;
  }
}

export const nav = new NavStore();
