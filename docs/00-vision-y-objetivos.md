# 00 — Visión y objetivos

## 1. Resumen ejecutivo

**Timbre** es una aplicación web que enseña **síntesis de sonido** de forma práctica, visual y
progresiva, desde cero hasta un nivel avanzado ("0 to hero"). El usuario conecta su **Akai MPK
Mini MK3** por USB MIDI, manipula un sintetizador real que se ejecuta en el navegador (Web Audio
API) y **ve** —en tiempo real— el resultado de cada acción sobre el sonido: forma de onda,
espectro, curva del filtro, envolventes y flujo de señal.

La propuesta se apoya en tres pilares: **hacer** (manipular parámetros con el instrumento),
**ver** (visualizaciones que explican el porqué) y **contrastar** (contenido respaldado por
fuentes primarias de audio y síntesis).

## 2. Problema y oportunidad

- Aprender síntesis suele ser **abstracto**: se memorizan nombres de parámetros sin *oír* ni *ver*
  su efecto real.
- Muchos recursos son **pasivos** (vídeos o artículos) y no permiten experimentar con tu propio
  controlador MIDI.
- La información disponible en internet es **dispersa, desigual en calidad y a menudo sin fuentes**.
- Quien tiene un teclado MIDI pequeño como el MPK Mini MK3 rara vez encuentra un camino guiado que
  lo use como herramienta de aprendizaje, no solo como "teclado para tocar".

**Oportunidad:** una experiencia **guiada, interactiva, visual y con fuentes citadas** que convierta
el MPK Mini MK3 en un laboratorio de sonido.

## 3. Visión

> Que cualquier persona con curiosidad por el sonido y un teclado MIDI pueda pasar de "no sé qué
> es un oscilador" a **diseñar sus propios sonidos de forma intencionada**, entendiendo en cada
> momento *qué* está pasando y *por qué*.

## 4. Misión

Proporcionar un itinerario de aprendizaje **autónomo, práctico y basado en evidencia** que combine
teoría rigurosa, ejercicios con validación automática y visualización gráfica, usando el hardware
del usuario como instrumento principal.

## 5. Público objetivo (personas)

| Persona | Descripción | Necesidad clave |
|---|---|---|
| **Novato curioso** | No sabe nada de audio ni de síntesis; tiene un MPK Mini MK3 "porque venía con el software". | Empezar sin sentirse perdido; ver resultados rápido. |
| **Músico productor** | Sabe tocar y producir, pero "usa presets" y no entiende cómo crear un sonido desde cero. | Diseñar sonidos propios de forma intencionada. |
| **Estudiante de audio** | Cursa o quiere cursar producción/sonido; busca base teórica sólida y contrastada. | Rigor conceptual + práctica estructurada. |
| **Aficionado a la electrónica/DIY** | Interés técnico por osciladores, filtros, señal. | Entender el "motor" físico-matemático del sonido. |

## 6. Propuesta de valor

1. **Un sintetizador real en el navegador** que se controla con el MPK Mini MK3 (sin instalar nada).
2. **Visualización total:** osciloscopio, espectro, curvas de filtro/envolvente y diagrama de señal
   sincronizados con cada gesto.
3. **Itinerario 0→héroe** estructurado en módulos progresivos con ejercicios de dificultad creciente.
4. **Validación automática** de ejercicios (¿tu sonido se parece al objetivo?) con feedback formativo.
5. **Información contrastada:** cada lección cita sus fuentes (libros, artículos, especificaciones).
6. **Privacidad por diseño:** todo el progreso y los datos quedan en el dispositivo del usuario.

## 7. Objetivos (SMART)

| Objetivo | Métrica objetivo |
|---|---|
| Un usuario novel completa el **Módulo 0 (Fundamentos)** y es capaz de explicar frecuencia/amplitud/timbre | ≥ 80 % de quienes lo empiezan lo terminan en ≤ 45 min |
| Un usuario es capaz de **replicar un sonido de referencia** (bajo, lead, pad) sin ayuda | ≥ 70 % de acierto en los ejercicios de "replica el sonido" |
| El usuario **conecta y toca** con el MPK Mini MK3 en el primer minuto | Tiempo hasta primera nota con MIDI < 60 s |
| La latencia percibida al tocar es imperceptible | Audio de ida y vuelta ≤ 12 ms (objetivo); ≤ 20 ms aceptable |
| El contenido es **contrastado** | 100 % de las lecciones con al menos una fuente primaria citada |
| El diseño se percibe **claro, moderno y refinado** | Test de usabilidad con ≥ 90 % de satisfacción en una escala 1–5 (≥ 4) |

## 8. Alcance

### 8.1 Dentro del alcance (in scope)

- Sintetizador didáctico polifónico con: osciladores, filtros, envolventes ADSR, LFO, matriz de
  modulación y efectos básicos.
- Conexión MIDI vía Web MIDI API (teclas, velocity, pitch bend, mod wheel, knobs CC, pads, sustain).
- Teclado virtual y control por ratón/táctil como alternativa sin MIDI.
- Visualizaciones en tiempo real (osciloscopio, espectro/analizador, curvas, diagrama de señal).
- Plan de estudios completo de síntesis general (sustractiva, aditiva, FM, wavetable, granular).
- Ejercicios prácticos con validación automática y feedback.
- Progreso persistente local (IndexedDB/localStorage).
- Presets de sonido y de ejercicios.
- Referencias y fuentes por lección.

### 8.2 Fuera del alcance (out of scope, v1)

- Cuentas de usuario, backend y sincronización en la nube (evaluable en v2).
- Edición de audio multipista / DAW completo.
- Síntesis por muestreo (sampling) profundo o carga de samples del usuario (solo presets embebidos).
- Exportación de plugins (VST/AU/CLAP).
- App móvil nativa (la web será responsive, pero el foco es escritorio).
- Streaming o funciones multijugador.

## 9. Criterios de éxito (KPIs)

- **Activación:** % de usuarios que conectan MIDI y tocan su primera nota.
- **Engagement:** lecciones completadas, racha de días, tiempo por sesión.
- **Aprendizaje:** tasa de acierto en ejercicios "replica el sonido", progresión entre módulos.
- **Retención:** % de usuarios que vuelven al día siguiente / que terminan un módulo.
- **Calidad percibida:** satisfacción en encuesta, tasa de abandono por módulo.

## 10. Riesgos y supuestos

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Web MIDI solo disponible en Chrome/Edge (no Safari/Firefox) | Alto (compatibilidad) | Teclado virtual + ratón como vía alternativa; detección y guía clara |
| Latencia de audio en algunos sistemas | Medio | Tamaño de buffer configurable; medidor de latencia; guías de optimización |
| Complejidad pedagógica (mucho contenido) | Medio | MVP con módulos 0–3, ampliación incremental |
| Mantener el "rigor contrastado" es costoso | Medio | Catálogo de fuentes reutilizable; revisión por lección |
| Diferentes configuraciones del MPK (CCs personalizados) | Bajo | MIDI Learn universal + mapeo por defecto documentado |

## 11. Nombre y marca (provisional)

- **Nombre:** *Timbre* (el término musical que define el "color" de un sonido).
- Alternativas: *Resonancia*, *Patchwork*, *Síntesis*.
- **Tono de marca:** didáctico, cercano, preciso; sin infantilizar.
- **Identidad visual:** limpia, moderna, refinada (ver [05 — UX y diseño](05-experiencia-de-usuario-y-diseno.md)).
