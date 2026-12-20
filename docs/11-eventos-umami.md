# Eventos de Umami

Sonoforge manda a Umami (además de las páginas vistas) los eventos de este catálogo. Todos pasan por `evento()` / `unaVez()` en `src/lib/analytics.ts`: si Umami no carga (bloqueador de anuncios, dominio no autorizado, `localhost`), no pasa nada.

## Privacidad

- **Sin cookies.** Umami Cloud es *cookieless*; el script va sin atributos extra.
- **Solo dominios autorizados.** El script lleva `data-domains="sonoforge.nachodiaz.es"`: en `localhost`, en las previews de Cloudflare (`*.pages.dev`) y en cualquier copia no se envía nada.
- **Nunca se envía lo que escribe la persona**: ni el nombre de un preset propio (solo `propio`), ni nada de formularios. Solo ids internos de lecciones, quizzes, retos y presets de fábrica.
- El progreso vive en `localStorage` del navegador y no se envía; solo se mandan los hitos de abajo.

## Páginas vistas

La app usa rutas con `#` (`/#/curso/m03-l1`), que Umami no detecta solo. `iniciarAnalitica()` manda una página vista en cada `hashchange`, así el *Recorrido* y los embudos por página funcionan. La primera la envía el propio script.

## Catálogo

| Evento | Cuándo | Propiedades |
|---|---|---|
| `curso-empezado` | Abre su primera lección sin haber completado ninguna (1 vez por visita) | — |
| `leccion-vista` | Abre una lección (1 vez por lección y visita) | `leccion`, `modulo` |
| `leccion-completada` | Pulsa «Completar lección» | `leccion`, `modulo` |
| `modulo-completado` | Completa la última lección de un módulo | `modulo` |
| `curso-completado` | Completa las 63 lecciones | — |
| `quiz-acertado` | Acierta un quiz (la primera vez) | `quiz` |
| `quiz-fallado` | Primera respuesta equivocada de un quiz en la visita | `quiz` |
| `reto-superado` | Cumple el objetivo de un reto | `reto` |
| `replica-superada` | Supera un ejercicio «replica el sonido» durante la visita | `ejercicio` |
| `fuente-abierta` | Clic en una fuente de una lección | `fuente` |
| `navegacion` | Clic en los botones de la portada | `origen` (`portada`), `destino` (`curso`, `laboratorio`) |
| `preset-cargado` | Elige un preset en el Laboratorio | `preset` (id de fábrica o `propio`) |
| `preset-guardado` | Guarda un preset propio | — |
| `secuenciador-play` | Primer ▶ del secuenciador (1 vez por visita) | — |
| `secuenciador-plantilla` | Carga una plantilla | `plantilla` (id) |
| `secuenciador-sonido` | Cambia el sonido de una pista (1 vez por valor y visita) | `preset` (id de fábrica o `propio`) |
| `secuenciador-midi` | Primera nota escrita desde el teclado en un paso (1 vez por visita) | `modo` (`teclas`) |
| `secuenciador-editar` | Primera vez que edita el sonido de una pista (1 vez por visita) | — |
| `secuenciador-compartido` | Copia un enlace del patrón | — |
| `secuenciador-compartido-abierto` | Abre un enlace compartido | — |
| `audio-activado` | El audio arranca (1 vez por visita) | — |
| `midi-conectar-clic` | Pide conectar el teclado MIDI (1 vez por visita) | — |
| `midi-conectado` | Hay un teclado MIDI conectado (1 vez por visita) | — |
| `midi-perfil-cambiado` | Elige perfil de teclado a mano | `perfil` (`mpk`, `launchkey`, `auto`, `generic`) |
| `midi-detectado` | Se detecta un teclado al conectarlo | `perfil` (`mpk`, `launchkey`, `auto`) |
| `midi-auto-asignado` | Un CC se asigna solo a un parámetro (perfil auto) | `parametro` |
| `midi-learn-asignado` | Asigna un control con MIDI Learn | `parametro` |
| `idioma-cambiado` | Cambia entre ES y EN | `idioma` |
| `tema-cambiado` | Cambia entre claro y oscuro | `tema` |
| `progreso-exportado` / `progreso-reiniciado` | Exporta o borra su progreso | — |
| `enlace-externo` | Clic en el crédito del footer | `destino` (`nachodiaz`) |

Los marcados «1 vez por visita» usan `unaVez()`, para que los números se lean como «cuánta gente llegó a…» y no se gaste cupo del plan gratis.

**Privacidad del enlace compartido:** un enlace `#/laboratorio/secuenciador?p=…` lleva el patrón (y su nombre). El script de Umami va con `data-auto-track="false"` y `pagina()` (`analytics.ts`) manda cada página vista —también la primera, al cargar— con la URL **sin la query del fragmento**. Hay que comprobar en producción que en Umami no aparece ningún `?p=`.

## Cómo añadir uno

**Un clic:** atributos en el HTML, sin JS:

```html
<a href="…" data-ev="enlace-externo" data-ev-destino="tiktok">
```

`data-ev` es el nombre y cada `data-ev-algo` es una propiedad (`algo`). No se usa `data-umami-event` porque Umami retrasa la navegación de los enlaces internos hasta enviar el evento.

**Cualquier otra cosa:** `evento('nombre', { propiedad: 'valor' })`.

Nombres en minúsculas con guiones y prefijo por tema; propiedades en vez de un evento por variante.

## Embudos (se crean en el panel de Umami)

Los embudos viven en Umami (*Funnels → Create funnel*), no en el código. Cada paso es una **página** (ruta) o un **evento** (nombre). Ventana sugerida: 1 día para los cortos, 7 días para los largos.

1. **Primer contacto con el curso** — Página `/` → Evento `curso-empezado` → Evento `leccion-completada` → Evento `quiz-acertado`
2. **Práctica activa** — Evento `leccion-vista` → Evento `quiz-acertado` → Evento `reto-superado` → Evento `replica-superada`
3. **Avance por módulos** (hasta 8 pasos, páginas) — `/#/curso/m00-l1` → `/#/curso/m01-l1` → `/#/curso/m03-l1` → `/#/curso/m04-l1` → `/#/curso/m07-l1` → `/#/curso/m09-l1` → `/#/curso/m11-l1` → `/#/curso/m13-l1`
4. **Terminar el curso** — Evento `curso-empezado` → Evento `modulo-completado` → Evento `curso-completado`
5. **Teclado MIDI** — Evento `midi-conectar-clic` → Evento `midi-conectado` → Evento `midi-learn-asignado`
6. **Laboratorio** — Página `/#/laboratorio` → Evento `preset-cargado` → Evento `preset-guardado`

Dónde se abandona cada lección: en *Events*, `leccion-vista` frente a `leccion-completada`, desglosados por la propiedad `leccion`.

> Si en el panel las páginas aparecen sin el `#…` (Umami lo omite según la versión), los embudos 1 y 6 siguen valiendo con sus pasos de evento, y el 3 se puede reconstruir con `leccion-vista` filtrando por la propiedad `modulo`.
