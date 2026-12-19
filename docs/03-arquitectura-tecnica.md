# 03 — Arquitectura técnica

> Stack decidido: **Bun + Svelte 5 + TypeScript + Vite**. Motor de sonido **híbrido**
> (núcleo didáctico propio con Web Audio + Tone.js donde acelera). Persistencia local.

---

## 1. Stack y justificación

| Capa | Tecnología | Justificación |
|---|---|---|
| Runtime / gestor | **Bun** | Instalación y scripts ultrarrápidos; `bun install`, `bun run dev`, `bunx`. |
| Bundler / dev server | **Vite** | Servidor de desarrollo rápido, HMR, build optimizado para producción. |
| UI | **Svelte 5** | Reactividad fina, menos boilerplate, excelente rendimiento para visualizaciones en tiempo real. |
| Tipado | **TypeScript** | Seguridad de tipos en el motor de audio y en el contenido. |
| Framework opcional | **SvelteKit** (adapter-static, modo SPA) | Enrutado, SSG y estructura. Alternativa: Svelte + Vite vanilla con un router ligero. |
| Motor de audio (núcleo) | **Web Audio API** (AudioWorklet) | Control total del sintetizador didáctico; ejecución en hilo dedicado. |
| Motor de audio (acelerador) | **Tone.js** | Efectos, transporte/reloj, presets, utilidades donde no aporta valor "reinventar". |
| MIDI | **Web MIDI API** | Acceso a dispositivos de entrada sin drivers. |
| Visualización | **Canvas 2D / WebGL** | Rendimiento para osciloscopio/espectro a 60 fps. |
| Persistencia | **IndexedDB + localStorage** | Datos locales estructurados + preferencias ligeras. |
| Testing | **Vitest + Playwright** | Tests unitarios (lógica de audio/análisis) y E2E (UI). |

### Decisión sobre el motor híbrido

- **Núcleo didáctico propio (Web Audio / AudioWorklet):** osciladores, filtros, envolventes, LFO,
  matriz de modulación y la cadena de voz. Esto es lo que el usuario aprende; por eso se construye
  a mano y es transparente (cada módulo es inspeccionable y visualizable).
- **Tone.js como acelerador:** efectos de mayor nivel (reverb, delay, chorus), reloj/transporte,
  análisis auxiliar y utilidades. No oculta el aprendizaje; evita reimplementar lo accesorio.

---

## 2. Diagrama de componentes (alto nivel)

```
┌─────────────────────────────────────────────────────────────────────┐
│                          Aplicación (Svelte 5)                        │
│                                                                       │
│  ┌────────────┐  ┌───────────────┐  ┌──────────────┐  ┌───────────┐ │
│  │  UI /       │  │  Contenido    │  │  Progreso     │  │  Ajustes  │ │
│  │  Paneles    │  │  (lecciones)  │  │  (persist.)   │  │           │ │
│  └─────┬──────┘  └──────┬────────┘  └──────┬───────┘  └───────────┘ │
│        │                │                  │                          │
│  ┌─────▼────────────────▼──────────────────▼───────────────────────┐ │
│  │                    Stores (estado reactivo)                       │ │
│  │   synthStore │ midiStore │ courseStore │ progressStore │ uiStore  │ │
│  └─────┬───────────────────────────────────────┬──────────────────┘ │
│        │                                        │                     │
└────────┼────────────────────────────────────────┼─────────────────────┘
         │                                        │
   ┌─────▼──────────────┐              ┌──────────▼────────────┐
   │  MIDI Service       │              │  Audio Engine          │
   │  (Web MIDI API)     │              │  ┌──────────────────┐ │
   │  - dispositivos     │              │  │ AudioWorklet      │ │
   │  - mensajes         │              │  │  - voces/polif.   │ │
   │  - mapeo/MIDI Learn │              │  │  - osc/filter/env │ │
   └─────┬──────────────┘              │  │  - LFO/mod matrix │ │
         │  eventos                     │  └────────┬─────────┘ │
         │                              │  Tone.js  │ (efectos) │
         │                              └───────────┼───────────┘
         │                                          │ AnalyserNode
         │                                          ▼
         │                              ┌───────────────────────┐
         └──────────────────────────────►  Visualización (Canvas) │
                                        └───────────────────────┘
```

---

## 3. Estructura de directorios propuesta

```
synth-academy/
├─ package.json
├─ bun.lockb
├─ vite.config.ts
├─ svelte.config.js
├─ tsconfig.json
├─ index.html
├─ src/
│  ├─ lib/
│  │  ├─ audio/
│  │  │  ├─ engine/          # núcleo didáctico (AudioWorklet)
│  │  │  │  ├─ audio-engine.ts
│  │  │  │  ├─ voice.ts
│  │  │  │  ├─ oscillator.ts
│  │  │  │  ├─ filter.ts
│  │  │  │  ├─ envelope.ts
│  │  │  │  ├─ lfo.ts
│  │  │  │  └─ mod-matrix.ts
│  │  │  ├─ effects/         # Tone.js / efectos
│  │  │  ├─ analysis/        # AnalyserNode, FFT, features
│  │  │  └─ worklet/         # audio-worklet.ts (procesador)
│  │  ├─ midi/
│  │  │  ├─ midi-service.ts
│  │  │  ├─ device.ts
│  │  │  ├─ message-parser.ts
│  │  │  └─ mapping.ts       # mapeo por defecto + MIDI Learn
│  │  ├─ content/
│  │  │  ├─ courses/         # datos declarativos de lecciones
│  │  │  │  └─ mod-00-fundamentos/
│  │  │  ├─ types.ts
│  │  │  └─ schema.ts        # validación del contenido
│  │  ├─ exercises/
│  │  │  ├─ validators/      # comparación audio objetivo
│  │  │  └─ feedback.ts
│  │  ├─ persistence/
│  │  │  ├─ db.ts            # IndexedDB
│  │  │  └─ prefs.ts         # localStorage
│  │  ├─ viz/
│  │  │  ├─ oscilloscope.ts
│  │  │  ├─ spectrum.ts
│  │  │  ├─ filter-curve.ts
│  │  │  ├─ envelope-view.ts
│  │  │  └─ signal-flow.ts
│  │  └─ stores/
│  │     ├─ synth.ts
│  │     ├─ midi.ts
│  │     ├─ course.ts
│  │     └─ progress.ts
│  ├─ routes/                # (si SvelteKit) o pages/ (si SPA vanilla)
│  └─ components/
│     ├─ synth/              # knobs, sliders, panel
│     ├─ viz/                # componentes de visualización
│     ├─ course/             # lección, paso, ejercicio
│     └─ ui/                 # primitivas (diseño)
└─ content/                  # contenido en datos (alternativa a src/lib/content)
```

---

## 4. Motor de audio — diseño del núcleo didáctico

### 4.1 Cadena de voz (por voz)

```
NoteEvent ─► Oscillator(s) ─► Mixer/OscMix ─► Filter (biquad) ─► AmpEnv/Gain ─► Pan ─► Bus
                  ▲                  ▲                ▲                ▲
                  │                  │                │                │
            (pitch mod:        (filter mod:     (amp mod:         (velocity)
             LFO, env, bend)    env, LFO, vel)   velocity)
```

### 4.2 Voces y polifonía

- `PolyphonyManager` asigna notas a `Voice` disponibles (≥ 8), con robo de voz por prioridad
  (la más antigua o la más silenciosa, según release).
- Modos: **poly / mono / legato**, con **glide** (portamento) por semitono o por tiempo.
- **Unison:** N voces por nota con `detune` (spread) configurable.

### 4.3 Parámetros normalizados

- Todos los parámetros se expresan en **unidades del mundo real** (Hz, ms, dB, semitonos, %).
- Una capa de conversión mapea a los parámetros nativos de Web Audio (tiempos exponenciales para
  frecuencia/cutoff, etc.).
- Rampas con `setTargetAtTime` / `linearRampToValueAtTime` para evitar artefactos (clicks).

### 4.4 AudioWorklet

- El procesado de audio corre en un `AudioWorkletProcessor` (hilo de audio), aislado de la UI.
- La UI envía mensajes de parámetros al worklet mediante `port.postMessage` (con rate-limiting
  y coalescing para no saturar la cola).

---

## 5. MIDI — diseño del servicio

- `MidiService` gestiona `navigator.requestMIDIAccess()`, mantiene el mapa de entradas y expone
  observables de eventos (noteOn, noteOff, cc, pitchBend, sustain).
- `MessageParser` convierte los `Uint8Array` en eventos tipados.
- `Mapping` traduce `(dispositivo, mensaje)` → acción sobre el synth (con mapeo por defecto del MPK
  Mini MK3 y sobreescritura por MIDI Learn).
- Cada evento MIDI alimenta: (a) el motor de audio y (b) las visualizaciones (teclado iluminado,
  actividad del knob físico, etc.).

---

## 6. Visualización

- **Osciloscopio:** muestras de la señal (AnalyserNode `getFloatTimeDomainData`) dibujadas en Canvas.
- **Espectro:** FFT (`getFloatFrequencyData`) en Canvas, escala de frecuencia logarítmica.
- **Curva de filtro:** se calcula la respuesta teórica del biquad (magnitud vs. frecuencia) a partir
  de los coeficientes actuales; se redibuja al cambiar cutoff/resonancia.
- **Envolventes:** se dibujan las fases ADSR y se anima el "cursor" según la fase activa.
- **Diagrama de señal:** SVG que refleja el patch actual y anima la señal/modulación.
- Todas se coordinan con `requestAnimationFrame` y solo se redibujan cuando hay datos nuevos.

---

## 7. Modelo de datos (resumen)

```ts
// Contenido (declarativo, validado con zod)
type Course = { id; title; modules: Module[] }
type Module = { id; title; summary; lessons: Lesson[] }
type Lesson = { id; title; steps: Step[]; sources: Source[] }
type Step  = { kind: 'theory'|'interact'|'exercise'|'quiz'; ... }
type Source = { title; author; year; url; note? }

// Preset del sintetizador
type SynthPreset = { name; params: SynthParams; meta? }

// Progreso
type Progress = {
  completedLessons: string[];
  scores: Record<string, number>;
  streak: number;
  lastActive: string; // ISO
}

// Mapeo MIDI
type MidiMapping = { device: string; bindings: Binding[] }
type Binding = { source: 'cc'|'note'|'pitchbend'|'sustain'; value: number; target: ParamId }
```

---

## 8. Persistencia

- **IndexedDB** (vía una capa ligera propia o `idb`): presets, progreso, mapeo MIDI, historial.
- **localStorage**: preferencias (tema, tamaño de fuente, ajustes de audio, última lección).
- **Abstracción `Storage`:** interfaz única que permita, en el futuro, sustituir por una API remota
  sin tocar la lógica de negocio.

---

## 9. Decisiones técnicas registradas (ADR)

| ADR | Decisión | Alternativas descartadas |
|---|---|---|
| ADR-1 | AudioWorklet para el motor | Procesar audio en el hilo principal (riesgo de jank) |
| ADR-2 | Motor híbrido (núcleo propio + Tone.js) | 100 % Tone.js (oculta detalle) o 100 % propio (lento) |
| ADR-3 | Contenido como datos declarativos | Lecciones hardcodeadas en componentes |
| ADR-4 | Canvas 2D/WebGL para visualización | SVG (menor rendimiento para FFT) |
| ADR-5 | Persistencia 100 % local | Backend inmediato (innecesario en v1) |

---

## 10. Testing y calidad

- **Unit (Vitest):** parser MIDI, conversión de parámetros, lógica de asignación de voces, FFT/features
  del validador de ejercicios, curvas de filtro, des/undo.
- **Component (Svelte Testing Library):** knobs, paneles, estados de conexión MIDI.
- **E2E (Playwright):** onboarding completo, conectar MIDI simulado (webmidi mock), completar una
  lección y un ejercicio "replica el sonido".
- **Perf:** benchmark de latencia y de FPS de visualización.

## 11. Futuras extensiones (no v1)

- Backend Bun (API de progreso/presets en la nube).
- Exportación WAV y exportación de presets en formatos estándar.
- Integración de tablas wavetable y carga de muestras.
- Empaquetado como app de escritorio (Tauri) reutilizando el mismo frontend.
