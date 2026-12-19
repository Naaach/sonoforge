# Sonoforge — laboratorio de síntesis de sonido

> Aprende a esculpir el sonido con tu Akai MPK Mini MK3. De cero a héroe, tocando y viendo lo que pasa.

**🌐 En vivo: <https://sonoforge.nachodiaz.es>** · Español / English (selector arriba a la derecha).

**Sonoforge** es una aplicación web para aprender **síntesis de sonido** desde cero: 14 módulos, 58 lecciones,
60 quizzes, 43 retos con validación en vivo y 3 ejercicios de «replica el sonido» con análisis espectral real.
Todo corre en el navegador; no hay backend ni cuentas.

![Inicio de Sonoforge](docs/capturas/inicio.png)

Analítica sin cookies (Umami) y catálogo de eventos: [docs/11-eventos-umami.md](docs/11-eventos-umami.md).

---

## Arrancar

**Requisitos:** [Bun](https://bun.sh) ≥ 1.1 y **Chrome o Edge** (para Web MIDI). Node 20+ solo si quieres ejecutar el E2E con Playwright.

```bash
bun install
bun run dev        # → http://127.0.0.1:5173
```

Build de producción y servidor estático:

```bash
bun run build
bun run serve      # → http://127.0.0.1:4173
```

> El audio se activa con el primer gesto (tocar una tecla o pulsar «Activar audio»), como exige el navegador.
> Para conectar el Akai: pulsa **Conectar** → acepta el permiso MIDI. En Safari/Firefox, que no tienen Web MIDI,
> el teclado virtual y todo lo demás siguen funcionando.

---

## Qué incluye

### Sintetizador didáctico (Web Audio nativo)

- **10 voces** polifónicas con robo de voz, más glide y bend.
- **2 osciladores** (seno, triángulo, sierra, cuadrada) con octava, detune y nivel, **sub-oscilador**, **ruido** y **FM** (ratio + cantidad).
- **Filtro** biquad: low-pass, high-pass, band-pass, notch; cutoff, resonancia (Q) y pendiente **12 / 24 dB por octava**.
- **Dos envolventes ADSR**: amplitud y filtro (con `Envolvente → filtro`).
- **LFO** con forma, velocidad, profundidad y destino: afinación, filtro o amplitud.
- **Expresión**: velocity → volumen / filtro, pitch bend con rango, mod wheel (vibrato), sustain.
- **Efectos**: delay (tiempo, feedback, mezcla), reverb por convolución, drive; limitador de salida.
- **12 presets de fábrica** + presets propios guardables y borrables.

### MIDI — Akai MPK Mini MK3

- Web MIDI API: detección en caliente, permisos, estado y monitor del último mensaje.
- Notas + velocity, pitch bend, mod wheel (CC 1), sustain (CC 64) y los ocho knobs (**CC 70–77**).
- Mapeo por defecto: Cutoff · Resonancia · Attack · Release · Env→filtro · LFO rate · LFO depth · Volumen.
- **MIDI Learn** para reasignar cualquier parámetro a cualquier CC; mapeo persistente y restaurable.
- Scroll wheel, arrastre y teclado (flechas, Home/End) en todos los knobs.

### Visualización en tiempo real

- **Osciloscopio** (dominio del tiempo) y **espectro** logarítmico (20 Hz – 20 kHz), en Canvas.
- **Curva del filtro** real (respuesta calculada con `BiquadFilterNode.getFrequencyResponse`).
- **Envolvente ADSR** de amplitud y filtro (forma animada con las fases A · D · S · R).
- Teclado virtual que se ilumina con las notas que llegan por MIDI o por clic.
- Cuatro pestañas de visualización en el laboratorio de cada lección y las cuatro a la vez en el **Laboratorio**.

### Curso «0 → héroe»

- **14 módulos**, **58 lecciones**, 249 minutos estimados: fundamentos → osciladores → espectro → filtros →
  envolventes → LFO → expresión → sustractiva → aditiva → FM → wavetable/granular → efectos → diseño aplicado
  → proyecto final.
- Cada lección: teoría breve + interacción + fuentes citadas (Roads, Puckette, Smith, Reid/SOS, Ableton, Chowning, W3C…).
- **60 quizzes** con corrección y explicación.
- **43 retos** comprobados en vivo contra los parámetros del sintetizador.
- **3 réplicas de sonido** («replica el sonido») validadas con **análisis espectral offline**:
  centroide, energía aguda, ataque y release comparados con el objetivo en una puntuación 0–100.
- Laboratorio lateral en cada lección con el panel del sintetizador y el teclado.

### Progreso y datos

- Todo **local** (`localStorage`): lecciones, quizzes, retos, mejores puntuaciones, presets, mapeo MIDI y tema.
- Racha de práctica, logros y estadísticas por módulo.
- Exportar / importar progreso (JSON) y reinicio seguro.

### Diseño y accesibilidad

- Tema **claro** (por defecto) y **oscuro** persistente.
- Dirección propia: «cuaderno de laboratorio luminoso» — papel frío, tinta azul-noche, ultramar como señal;
  Bricolage Grotesque + Archivo + JetBrains Mono.
- Navegación por teclado, foco visible, `role="slider"` con ARIA en knobs, teclado virtual accesible,
  `prefers-reduced-motion`, contraste cuidado, responsive hasta 390 px.

### Capturas

| Inicio | Lección |
|---|---|
| ![Inicio](docs/capturas/inicio.png) | ![Lección](docs/capturas/leccion.png) |

| Laboratorio | Réplica superada |
|---|---|
| ![Laboratorio](docs/capturas/laboratorio.png) | ![Réplica](docs/capturas/replica-superada.png) |

También hay versión oscura y móvil en [`docs/capturas/`](docs/capturas/).

---

## Scripts

| Comando | Qué hace |
|---|---|
| `bun run dev` | Servidor de desarrollo (Vite, HMR). |
| `bun run build` | Build de producción en `dist/`. |
| `bun run serve` | Sirve `dist/` en http://127.0.0.1:4173 (Bun). |
| `bun run preview` | Preview de Vite. |
| `bun run check` | `svelte-check`: tipos y plantillas. |
| `bun run test` | Tests unitarios (Vitest). |
| `bun run test:e2e` | E2E con Chrome headless (requiere el servidor en :4173 y Chrome; `CHROME_PATH`/`BASE_URL` configurables). |

---

## Estructura

```
synth-academy/
├─ src/
│  ├─ App.svelte              shell: rail, topbar, enrutado por hash
│  ├─ main.ts                 fuentes + montaje Svelte 5
│  ├─ app.css                 tokens, reset, botones, utilidades
│  ├─ views/                  Inicio, Curso, Lección, Laboratorio, Progreso, Ajustes
│  └─ lib/
│     ├─ audio/               params, engine (voces + FX), fft, análisis, preview
│     ├─ content/             tipos, fuentes, parches, 14 módulos, agregador, goals
│     ├─ components/          Knob, Segmented, visualizadores, Piano, bloques, Toasts…
│     ├─ stores/              synth, progress, presets, settings, nav, midi, ui (runes)
│     ├─ presets.ts           12 presets de fábrica
│     ├─ synth-config.ts      catálogo declarativo de controles
│     ├─ badges.ts            logros
│     └─ markdown.ts          render inline del texto del curso
├─ scripts/
│  ├─ serve-dist.mjs          servidor estático Bun para dist/
│  └─ browser-check.mjs       verificación E2E con playwright-core (Chrome)
├─ docs/                      especificación (00–09) + notas de implementación (10) + capturas
├─ public/favicon.svg
├─ vite.config.ts / vitest.config.ts / svelte.config.js / tsconfig.json
└─ package.json
```

---

## Verificación ejecutada

| Comprobación | Resultado |
|---|---|
| `bun run check` (svelte-check) | **0 errores** · 38 avisos de deprecación de Svelte 5.62 (`class:`, `{@const}`) |
| `bun run test` (Vitest) | **24/24** tests en 3 archivos (params, FFT/características, contenido) |
| `bun run build` | OK · JS 367 KB (gzip ≈ 90 KB) · CSS 56,5 KB (gzip ≈ 13 KB) |
| `bun run test:e2e` (Chrome headless) | **21/21** comprobaciones · 0 errores de consola/página |

Lo que cubre el E2E: fuentes cargadas, 14 módulos listados, audio real al pulsar C4, reto por parámetro en vivo,
quiz, completar + persistir, puntuación de réplica (42 % inicial → **99 %** ajustando el cutoff a 529 Hz),
preset de fábrica, guardar preset propio, knobs por teclado, progreso, tema oscuro persistente,
**las 58 lecciones cargan sin errores** y sin scroll horizontal en móvil.

---

## Documentación

- Especificación: [`docs/00-visión`](docs/00-vision-y-objetivos.md) · [`01-requisitos`](docs/01-requisitos-funcionales.md) ·
  [`02-no funcionales`](docs/02-requisitos-no-funcionales.md) · [`03-arquitectura`](docs/03-arquitectura-tecnica.md) ·
  [`04-plan de estudios`](docs/04-plan-de-estudios.md) · [`05-UX`](docs/05-experiencia-de-usuario-y-diseno.md) ·
  [`06-ejercicios`](docs/06-mecanicas-de-aprendizaje-y-ejercicios.md) · [`07-roadmap`](docs/07-roadmap-y-milestones.md) ·
  [`08-fuentes`](docs/08-referencias-y-fuentes.md) · [`09-glosario`](docs/09-glosario.md)
- Implementación real y desviaciones: [`docs/10-notas-de-implementacion.md`](docs/10-notas-de-implementacion.md)
- Diseño: [`DESIGN.md`](DESIGN.md) · Producto: [`PRODUCT.md`](PRODUCT.md)

---

## Decisiones y límites conocidos

- **Web Audio nativo en lugar de Tone.js**: los efectos propios (delay, reverb por convolución, drive) cubrieron
  la necesidad; el «motor híbrido» de la spec se resolvió como núcleo propio + cadena de efectos propia.
- **AudioWorklet no utilizado**: las voces se construyen con nodos nativos (el render ocurre en el hilo de audio);
  el *scheduling* se hace desde el hilo principal. Funciona con holgura para ≤ 10 voces, pero es la mejora más
  clara de cara al futuro.
- **`localStorage` en vez de IndexedDB** (la spec lo proponía): el volumen de datos es pequeño y se simplifica;
  hay una capa `progress`/`presets`/`midi` fácil de intercambiar.
- **Wavetable y granular** son módulos conceptuales: el laboratorio no tiene motor de granos ni escaneo de tablas
  (el propio curso lo dice).
- Sin PWA/offline, grabación, secuenciador, undo/redo ni diagrama de flujo de señal: están en el roadmap
  ([07-roadmap](docs/07-roadmap-y-milestones.md)) y se quedaron fuera de esta iteración.

Detalle completo en [`docs/10-notas-de-implementacion.md`](docs/10-notas-de-implementacion.md).
