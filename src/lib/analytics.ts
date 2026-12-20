/**
 * Analítica con Umami (sin cookies). Todo pasa por aquí: si Umami no carga
 * (bloqueador, dominio no autorizado, localhost) no ocurre nada.
 *
 * Reglas: nombres en minúsculas con guiones y prefijo por tema; propiedades en
 * vez de un evento por variante; nunca se envía texto escrito por la persona
 * (ni el nombre de un preset propio). Catálogo en docs/11-eventos-umami.md.
 */
type Datos = Record<string, string | number | boolean>;

interface UmamiGlobal {
  track: (...args: unknown[]) => void;
}

function umami(): UmamiGlobal | undefined {
  return typeof window === 'undefined' ? undefined : (window as unknown as { umami?: UmamiGlobal }).umami;
}

export function evento(nombre: string, datos?: Datos): void {
  try {
    umami()?.track(nombre, datos);
  } catch {
    /* la analítica nunca rompe la app */
  }
}

const vistos = new Set<string>();

/** Como `evento`, pero una sola vez por visita para la misma clave. */
export function unaVez(clave: string, nombre: string, datos?: Datos): void {
  if (vistos.has(clave)) return;
  vistos.add(clave);
  evento(nombre, datos);
}

/** La app usa rutas con «#», que Umami no detecta solo: cada cambio es una página vista. */
function pagina(): void {
  try {
    // Sin la query del fragmento: un enlace compartido (`?p=…`) lleva el patrón y su nombre, y no debe llegar a Umami.
    umami()?.track((props: Record<string, unknown>) => ({ ...props, url: String(props.url ?? '').split('?')[0] }));
  } catch {
    /* ignorar */
  }
}

/**
 * Clics declarativos: `data-ev="nombre"` y `data-ev-algo="valor"` (propiedad `algo`).
 * No se usa `data-umami-event` porque retrasa la navegación de los enlaces internos.
 */
function alHacerClic(e: MouseEvent): void {
  const el = (e.target as Element | null)?.closest<HTMLElement>('[data-ev]');
  if (!el) return;
  const datos: Datos = {};
  for (const [k, v] of Object.entries(el.dataset)) {
    if (k.startsWith('ev') && k.length > 2 && v !== undefined) {
      datos[k.charAt(2).toLowerCase() + k.slice(3)] = v;
    }
  }
  evento(el.dataset.ev as string, Object.keys(datos).length ? datos : undefined);
}

export function iniciarAnalitica(): void {
  if (typeof window === 'undefined') return;
  window.addEventListener('hashchange', pagina);
  // `data-auto-track="false"` en index.html: la primera página vista la mandamos nosotros, ya saneada.
  window.addEventListener('load', pagina);
  document.addEventListener('click', alHacerClic);
}
