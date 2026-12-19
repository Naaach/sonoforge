# 07 — Roadmap y milestones

> Plan de ejecución por fases. Las estimaciones son **relativas** (tallas de camiseta: S/M/L/XL),
> no compromisos de fecha, hasta que se haga un desglose fino con el equipo/recursos reales.

---

## 1. Visión general de fases

| Fase | Objetivo | Salida |
|---|---|---|
| **Fase 0 — Especificación** | Definir y validar el producto | Este paquete de documentos ✅ |
| **Fase 1 — MVP técnico** | Probar que suena y se ve | Sintetizador + MIDI + visualizaciones mínimas |
| **Fase 2 — MVP de aprendizaje** | Probar que se aprende | Módulos 0–3 + ejercicios + validación |
| **Fase 3 — Beta** | Contenido completo + pulido | Módulos 0–7, presets, progreso, UX refinada |
| **Fase 4 — v1.0** | Lanzamiento | Curso completo (0–13), efectos, proyecto final |
| **Fase 5 — v2+** | Expansión | FM/wavetable/granular profundos, PWA, backend opcional |

---

## 2. Fase 0 — Especificación (actual)

- [x] Visión, objetivos, alcance
- [x] Requisitos funcionales y no funcionales
- [x] Arquitectura técnica
- [x] Plan de estudios, mecánicas, diseño, roadmap, referencias, glosario
- [ ] **Validación del usuario** (revisión de este paquete)
- **Criterio de salida:** el usuario aprueba la especificación y decide el alcance del MVP.

---

## 3. Fase 1 — MVP técnico (spike de viabilidad)

**Objetivo:** demostrar los riesgos técnicos resueltos antes de invertir en contenido.

| Hito | Entregable | Talla | Criterio de salida |
|---|---|---|---|
| 1.1 Proyecto base | Bun + Svelte 5 + TS + Vite arrancando | S | `bun run dev` levanta la app |
| 1.2 Motor de audio | 1 osc + filtro + ADSR + polifonía en AudioWorklet | L | Tocar notas por teclado virtual suena sin clicks |
| 1.3 MIDI | Detección de dispositivos + note on/off + velocity | M | MPK Mini MK3 toca y suena |
| 1.4 Visualización | Osciloscopio + espectro en tiempo real | M | Se ve la señal a 60 fps |
| 1.5 Latencia | Medición y ajuste de buffer | M | Latencia ≤ 20 ms medible |

**Criterio de salida de fase:** una demo de 60 s donde conectas el MPK, tocas, y ves osciloscopio +
espectro en vivo.

---

## 4. Fase 2 — MVP de aprendizaje

**Objetivo:** cerrar el bucle pedagógico con contenido real y validación automática.

| Hito | Entregable | Talla | Criterio de salida |
|---|---|---|---|
| 2.1 Contenido declarativo | Esquema de lecciones + módulos 0–3 en datos | M | Las lecciones se cargan desde datos |
| 2.2 Motor de ejercicios | Quiz, explora y "replica el sonido" | L | Validación automática funciona de forma reproducible |
| 2.3 Feedback | Pistas, puntuación, "me lo enseñas" | M | Feedback accionable por feature |
| 2.4 Progreso | Persistencia local + desbloqueo | M | El progreso sobrevive a recargar |
| 2.5 UX inicial | Panel synth + layout de lección + onboarding | L | Un usuario completa el Módulo 0 sin ayuda |

**Criterio de salida de fase:** un usuario nuevo conecta su teclado, completa los módulos 0–3 y
supera al menos un "replica el sonido" de bajo.

---

## 5. Fase 3 — Beta

| Hito | Entregable | Talla |
|---|---|---|
| 3.1 Contenido | Módulos 4–7 (filtros→sustractiva completa) | XL |
| 3.2 Presets | Librería de fábrica + guardar/cargar | M |
| 3.3 Efectos | Delay, reverb, chorus | L |
| 3.4 MIDI completo | Knobs CC, pitch bend, mod wheel, sustain, MIDI Learn | L |
| 3.5 Pulido UX | Sistema de diseño completo, modo claro/oscuro, accesibilidad AA | L |
| 3.6 Beta cerrada | Prueba con usuarios reales | M |

**Criterio de salida de fase:** beta privada con ≥ 5 usuarios, feedback incorporado y tasa de
abandono del Módulo 3 < 30 %.

---

## 6. Fase 4 — v1.0

| Hito | Entregable | Talla |
|---|---|---|
| 4.1 Contenido completo | Módulos 8–13 (aditiva, FM, wavetable, granular, efectos, diseño, proyecto) | XL |
| 4.2 Ejercicios avanzados | Réplicas de kick/snare/riser, proyecto final | L |
| 4.3 Offline/PWA | Carga sin conexión | M |
| 4.4 QA | E2E, accesibilidad, rendimiento | L |
| 4.5 Lanzamiento | Despliegue + documentación de usuario | M |

**Criterio de salida:** v1.0 público con el curso completo, accesible y con un usuario capaz de
completar el proyecto final (kit de sonidos propio).

---

## 7. Fase 5 — v2+ (backlog)

- Profundización FM/wavetable/granular con visualización dedicada.
- Secuenciador por pasos y grabación MIDI.
- Exportación WAV y exportación de presets estándar.
- Backend opcional (cuentas, sincronización, compartir presets).
- Empaquetado de escritorio (Tauri) y móvil.

---

## 8. Riesgos del plan y dependencias

| Riesgo | Mitigación |
|---|---|
| La validación automática de "replica el sonido" no es fiable | Spike temprano en Fase 2.2; calibrar con umbrales conservadores |
| El contenido es mucho trabajo (módulos 0–13) | Priorizar 0–7 para beta; ampliar después |
| Latencia variable entre sistemas | Medidor + guías + ajuste de buffer desde Fase 1 |
| Web MIDI limitado a Chromium | Teclado virtual como vía alternativa garantizada |
