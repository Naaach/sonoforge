export type ViewName = 'home' | 'learn' | 'sandbox' | 'progress' | 'glossary' | 'settings';

/**
 * Enrutado mínimo por hash (deep-linkable) sin dependencias externas.
 *   #/               → inicio
 *   #/curso          → mapa del curso
 *   #/curso/<id>     → lección
 *   #/laboratorio    → sandbox
 *   #/laboratorio/secuenciador → sandbox, pestaña del secuenciador
 *   #/progreso       → progreso
 *   #/glosario       → glosario (`?t=<id>` resalta un término)
 *   #/ajustes        → ajustes
 */
class NavStore {
  view = $state<ViewName>('home');
  lessonId = $state('');
  /** Query del fragmento (`#/ruta?p=…`), sin el `?`. */
  query = $state('');
  sandboxTab = $state<'synth' | 'seq'>('synth');
  private initialized = false;

  init(): void {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;
    window.addEventListener('hashchange', () => this.parse());
    this.parse();
  }

  private parse(): void {
    this.query = window.location.hash.split('?')[1] ?? '';
    const parts = window.location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean);
    const head = parts[0] ?? '';
    if (head === 'curso') {
      this.view = 'learn';
      this.lessonId = parts[1] ?? '';
    } else if (head === 'laboratorio') {
      this.view = 'sandbox';
      this.sandboxTab = parts[1] === 'secuenciador' ? 'seq' : 'synth';
      this.lessonId = '';
    } else if (head === 'progreso') {
      this.view = 'progress';
      this.lessonId = '';
    } else if (head === 'glosario') {
      this.view = 'glossary';
      this.lessonId = '';
    } else if (head === 'ajustes') {
      this.view = 'settings';
      this.lessonId = '';
    } else {
      this.view = 'home';
      this.lessonId = '';
    }
  }

  /** Cambia de pestaña del Laboratorio sin tocar el resto de la ruta. */
  goSandbox(tab: 'synth' | 'seq'): void {
    window.location.hash = tab === 'seq' ? '#/laboratorio/secuenciador' : '#/laboratorio';
  }

  go(view: ViewName, lessonId?: string): void {
    if (typeof window === 'undefined') return;
    const map: Record<ViewName, string> = {
      home: '',
      learn: 'curso',
      sandbox: 'laboratorio',
      progress: 'progreso',
      glossary: 'glosario',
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
