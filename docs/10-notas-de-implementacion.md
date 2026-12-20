# 10 — Notas de implementación (v0.1)

Este documento traduce la especificación (docs 00–09) a lo que realmente existe en el código:
qué está implementado, qué se desvió y qué queda para después.

## 1. Resumen

| Dato | Valor |
|---|---|
| Estado | **Aplicación funcional** (v0.1), build de producción verificado |
| Stack real | Bun 1.4 · Svelte 5.62 · Vite 6.4 · TypeScript 5.9 · Vitest 3.2 · playwright-core |
| Curso | 15 módulos · 63 lecciones · 284 min · **65 quizzes** · **53 retos** · **3 réplicas** |
| Presets de fábrica | 12 |
| Motor | Web Audio API, 10 voces, 2 osc + sub + ruido + FM + filtro + 2 ADSR + LFO + 3 FX |
| MIDI | Web MIDI API, mapeo MPK Mini MK3 + MIDI Learn |
| Datos | 100 % locales (`localStorage`) |
| Tests | 24 unitarios · 21 comprobaciones E2E · `svelte-check` 0 errores |

Retos: 42 se comprueban por parámetro del sintetizador en vivo y 1 por presets propios guardados
(proyecto final). Las 3 réplicas se evalúan por análisis de audio offline.

## 2. Arquitectura real

```
src/lib/audio/params.ts     tipos, DEFAULT_PARAMS, merge/get/set por ruta, MIDI→Hz, notas
src/lib/audio/engine.ts     buildVoice/releaseVoice, SynthEngine (grafo maestro + FX), render offline
src/lib/audio/fft.ts        FFT radix-2 propia, extractFeatures, compareFeatures
src/lib/audio/preview.ts    reproducción de muestras renderizadas offline
src/lib/content/            tipos, fuentes, parches, módulos m00…m13, goals, agregador
src/lib/stores/*.svelte.ts  estado con runes: synth, progress, presets, settings, nav, midi, ui
src/lib/components/         Knob, Segmented, SynthSections, SynthTabs, osciloscopio, espectro,
                            FilterCurve, EnvelopeView, Piano, QuizBlock, ChallengeBlock,
                            MatchBlock, TryBlock, BlockView, LabPanel, Toasts, Md
src/views/                  Home, CourseMap, LessonView, Learn, Sandbox, ProgressView, SettingsView
```

### Motor de audio

- Cada nota crea una **voz** con nodos nativos de Web Audio: oscilador 1, oscilador 2, sub (seno, octava abajo),
  ruido (buffer con semilla fija), modulador FM (seno → frecuencia del osc 1), filtro biquad (1 nodo a 12 dB/oct,
  2 en cascada a 24 dB/oct), LFO (afinación / cutoff / amplitud), vibrato (mod wheel) y envolvente ADSR de amplitud.
- La **envolvente de filtro** se implementa con `ConstantSource → Gain → filter.frequency` (se suma al cutoff base),
  de modo que el cutoff base puede actualizarse en caliente.
- Las envolventes usan rampas exponenciales y `cancelAndHoldAtTime` (con fallback) para el release.
- Cambios en caliente (`setParams`): volumen, cutoff/Q/tipo de filtro, niveles/detune/onda de osciladores y FX
  se aplican a las voces activas.
- Polifonía: máximo 10 voces; robo de la más antigua. Sustain (CC 64) con cola de notas sostenidas.
- Grafo maestro: voces → WaveShaper (drive) → dry / delay con feedback / convolver de reverberación →
  suma → master (volumen) → limitador (DynamicsCompressor) → AnalyserNode → destino.
- **Renders offline** (`OfflineAudioContext`) para las réplicas: misma `buildVoice`, sin FX, nota fija (por defecto A3).

### Análisis de las réplicas

`featuresOf()` renderiza la nota y `extractFeatures()` obtiene: **centroide espectral**, **energía > 2 kHz**,
**tiempo de ataque** (hasta el 80 % del pico) y **release** (hasta el 5 % tras el note-off).
`compareFeatures()` puntúa cada rasgo (closeness logarítmico o absoluto) con pesos 0.35 / 0.25 / 0.20 / 0.20
y devuelve una puntuación 0–100 + una pista concreta por rasgo. La nota del ejercicio es configurable
(`MatchBlock.note`), el umbral también (por defecto 85; 86 en m03, 82 en m04, 75 en m07).

## 3. Requisitos: implementado vs. pendiente

### Implementado (resumen)

- MIDI: detección, estado, reconexión en caliente, notas/velocity, pitch bend, mod wheel, sustain, CC,
  MIDI Learn, mapeo por defecto 70–77, monitor de mensajes, persistencia.
- Motor: osciladores (seno, triángulo, sierra, cuadrada), octava/detune/nivel, sub, ruido, FM (cantidad+ratio),
  filtro LP/HP/BP/Notch con Q y 12/24 dB, ADSR amp, ADSR filtro con cantidad, LFO (3 destinos),
  glide, velocity→volumen/filtro, bendRange, mod wheel, sustain, delay/reverb/drive, limitador.
- UI: knobs arrastrables + rueda + teclado + ARIA; selectores segmentados; piano virtual (teclado real y
  puntero); panel por pestañas en lección; rack completo en Laboratorio.
- Visualización: osciloscopio, espectro logarítmico, curva de filtro real, envolvente ADSR (amp + filtro).
- Contenido: 15 módulos, 63 lecciones, 65 quizzes, 53 retos, 3 réplicas, fuentes por lección, glosario.
- Progreso: lecciones, quizzes, retos, mejores puntuaciones, notas tocadas, racha, logros, export/import,
  reset. Presets propios y mapeo MIDI persistentes.
- Ajustes: tema claro/oscuro persistente, estado de audio (sample rate/estado del contexto), MIDI Learn,
  gestor de datos.
- Responsive; `prefers-reduced-motion`; foco visible; skip-link.

### No implementado (de la spec) / simplificado

| Área | Spec | Estado real |
|---|---|---|
| AudioWorklet | RNF-PER-6 / ADR-1 | **No**. Voces con nodos nativos (render en hilo de audio) y scheduling desde el hilo principal. |
| Tone.js | motor híbrido | **No**. Efectos propios con Web Audio (delay, convolver, waveshaper). |
| Persistencia | IndexedDB + localStorage | Solo `localStorage` (una capa por dominio, fácil de sustituir). |
| PWA / offline | RNF-COM-6 | No. |
| Aftertouch / presión | RF-MID-16 | Solo se muestra en el monitor; no modula. |
| Program Change | RF-MID-18 | No. |
| Medidor/ajuste de latencia | RF-MID-30/31/32 | No. |
| Detección absoluto/relativo | RF-MID-24 | No (todos los CC tratados como absolutos 0–127). |
| Random / A-B compare / undo | RF-SYN-32/33/34 | No. |
| Spectrograma, vectroscopio, freeze | RF-VIS-9/10/11 | No. |
| Osciloscopio | RF-VIS-1 | Representa la **onda del generador** (suma de osc1 + osc2 + sub, pre-filtro), calculada analíticamente y **fija** (sincronizada a la nota), en lugar del buffer de salida en crudo; evita el barrido/aliasing mareante. |
| Diagrama de flujo de señal | RF-VIS-6 | No. |
| Grabación, export WAV | RF-SBX-2/4 | No. |
| Secuenciador 4 × 16 | RF-SBX-3 | Fase 1 de [12-secuenciador](12-secuenciador.md): transporte, 4 pistas con presets, escala, acentos, plantillas, persistencia. |
| i18n | RNF-ESC-3 | No; textos en español. |
| Wavetable / granular | RF-SYN-19, módulo 10 | Módulo **conceptual**; sin motor de tablas/granos (el curso lo dice). |
| Chorus / distorsión «clásica» | RF-SYN-16 | Hay delay, reverb y drive (saturación); no chorus/flanger. |
| Unison explícito | RF-SYN-3 | Se logra con osc2 + detune + octava; no hay modo unison con N voces. |
| Ajuste de buffer | RF-MID-31 | No. |

### Cobertura de los requisitos Must (resumen)

La mayoría de los requisitos `Must` de [01-requisitos-funcionales](01-requisitos-funcionales.md) están cubiertos.
Quedan **parciales o sin cubrir**, con carácter honesto, los siguientes:

- **Onboarding**: RF-ONB-2 (recorrido guiado de 2–3 min) no existe; hay una franja de 3 pasos en Inicio.
- **MIDI**: RF-MID-4 (seleccionar dispositivos: se escuchan *todos* los inputs, sin selector); RF-MID-13 (mod wheel
  fijo a vibrato, no mapeable a otro destino); RF-MID-30/31 (medidor de latencia y tamaño de buffer).
- **Motor**: RF-SYN-2 (modos mono/legato), RF-SYN-3 (unison), RF-SYN-15 (pan por voz) y RF-SYN-32 (undo/redo)
  no están. RF-SYN-10 (PWM), RF-SYN-12 (curvas ajustables), RF-SYN-13 (≥2 LFO + S&H) y RF-SYN-33 (Random)
  son parciales. RF-SYN-14 se resuelve con rutas fijas (velocity→amp/filtro, mod wheel→vibrato, env→filtro,
  LFO→pitch/cutoff/amp) sin matriz en pantalla.
- **UI**: RF-UI-2 (tooltip por control) y RF-UI-3 (escritura directa del valor) parciales; RF-UI-5 (resaltar el
  parámetro modulado) no está.
- **Visualización**: RF-VIS-4 (envolvente sin animación de fase), RF-VIS-5 (forma del LFO), RF-VIS-6 (diagrama de
  señal) y RF-VIS-7 (overlay) no están; RF-VIS-1/2/3/8 sí.
- **Curso**: RF-CUR-3 (desbloqueo progresivo) parcial: se puede navegar libremente, sin bloqueo.
- **Ejercicios**: RF-EJE-1 parcial (quiz, reto por parámetro, réplica y «prueba»; no hay A/B ni construcción
  guiada como tipos propios). RF-EJE-5 (solución guiada) y RF-EJE-6 (dificultad adaptativa) no están.
- **Ajustes**: RF-AJU-1 parcial (hay volumen, no buffer ni mono/estéreo); RF-AJU-2 parcial (tema sí, tamaño de
  fuente no). RF-AJU-4/5 sí.

> Los 38 avisos de `svelte-check` corresponden a deprecaciones de Svelte 5.62 (`class:` y `{@const}` en modo
> runes) y a 3 capturas iniciales de estado (`$state` desde un derivado). No son errores; se dejaron para no
> tocar decenas de plantillas antes de la primera verificación funcional.

## 4. Decisiones de diseño de contenido

- Los retos usan **objetivos de parámetro** (deterministas) y el test `content.test.ts` verifica que ninguno
  se cumple ya con el parche inicial de su lección.
- Las réplicas comparan **features de audio**, no parámetros: el alumno puede llegar por caminos distintos.
- El curso es declarativo (`src/lib/content/modules/mNN.ts`): añadir una lección = añadir datos.
- Las fuentes se muestran solo al pie de la lección y se validan contra el catálogo (test).
- La progresión se puede seguir en cualquier orden; se recomienda la secuencia.

## 5. Verificación (evidencia)

- `bun run check` → **0 errores**, 38 avisos.
- `bun run test` → **24/24** (params 7, fft 7, contenido 10).
- `bun run build` → OK (JS 367 KB / gzip ≈ 90 KB; CSS 56,5 KB / gzip ≈ 13 KB).
- `node scripts/browser-check.mjs` (Chrome headless, 1440×900 + 390×844) → **21/21**, 0 errores de consola.
  Incluye: audio real (notesPlayed≥1), reto en vivo, quiz, completar, réplica 42 %→99 % con cutoff 529 Hz,
  preset de fábrica/guardado, knobs con teclado, progreso, tema oscuro persistente, 63 lecciones sin errores,
  sin overflow horizontal en móvil.
- Capturas en `docs/capturas/` (inicio, lección, laboratorio, réplica superada, oscuro, móvil).

## 6. Próximos pasos sugeridos

1. Migrar los avisos de deprecación de Svelte 5.62 y añadir E2E al CI.
2. AudioWorklet para el motor (latencias más bajas y scheduling sample-accurate).
3. Diagrama de flujo de señal + spectrograma; undo/redo y comparación A/B.
4. Reproducción/grabación MIDI sencilla y export WAV.
5. PWA offline y (opcional) backend de sincronización.
