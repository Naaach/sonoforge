# 08 — Referencias y fuentes contrastadas

> La app se compromete a que el contenido didáctico esté **contrastado**: cada afirmación técnica
> de una lección cita una fuente. Este documento define el catálogo de fuentes y la política de
> citación.

---

## 1. Política de "información contrastada"

1. **Prioridad a fuentes primarias:** especificaciones oficiales, libros académicos y artículos
   revisados, manuales del fabricante.
2. **Fuentes secundarias aceptadas** solo para divulgación acreditada (p. ej. *Sound On Sound*),
   siempre identificadas como tales.
3. Cada **lección** incluye un campo `sources[]` con: autor, título, año, URL (si aplica) y una nota
   de qué afirma exactamente esa fuente.
4. Las URLs se **verifican en el momento de la build** (check de enlaces) y se muestran como enlaces,
   no como contenido incrustado.
5. No se usa contenido generado por IA en runtime como fuente de verdad.

### Categorías

| Categoría | Confianza | Uso |
|---|---|---|
| **Primaria** | Especificaciones W3C, papers académicos, manuales oficiales | Afirmaciones técnicas de fondo |
| **Secundaria acreditada** | Libros de referencia, artículos de revistas especializadas | Explicaciones y contexto |
| **Didáctica** | Recursos interactivos reconocidos | Inspiración pedagógica y ejercicios |
| **Confirmatoria** | Mapas de mapeo MIDI de proyectos open source | Verificación del mapeo del MPK |

---

## 2. Libros y textos académicos

| # | Fuente | Detalle | Uso principal |
|---|---|---|---|
| 1 | Curtis Roads, *The Computer Music Tutorial*, MIT Press, 1996 | Tratado de referencia sobre síntesis, DSP y música por ordenador | Fundamentos, espectro, síntesis (todos los módulos) |
| 2 | Miller Puckette, *The Theory and Technique of Electronic Music*, World Scientific, 2007 | Texto libre y riguroso sobre teoría de señales y síntesis | Fundamentos, osciladores, modulación — [msp.ucsd.edu/techniques.htm](http://msp.ucsd.edu/techniques.htm) |
| 3 | Julius O. Smith III, *Mathematics of the Discrete Fourier Transform* y *Physical Audio Signal Processing*, CCRMA, Stanford | DSP aplicado al audio y análisis espectral | Espectro/FFT, filtros — [ccrma.stanford.edu/~jos](https://ccrma.stanford.edu/~jos/) |
| 4 | John Chowning, *The Synthesis of Complex Audio Spectra by Means of Frequency Modulation*, JAES 21(7), 1973 | Paper fundacional de la síntesis FM | Módulo 9 (FM) |

## 3. Artículos y series especializadas

| # | Fuente | Detalle | Uso principal |
|---|---|---|---|
| 5 | Gordon Reid, *Synth Secrets*, serie en Sound On Sound | 60+ artículos sobre síntesis y diseño de sonido con ejemplos prácticos | Módulos 3–7, 11–12 — [soundonsound.com — Synth Secrets](https://www.soundonsound.com/techniques/synth-secrets) *(verificar URL de la serie)* |
| 6 | Sound On Sound (artículos de técnica) | Revista de producción musical con artículos técnicos revisados | Efectos, diseño de sonido |

## 4. Recursos interactivos (referencia pedagógica)

| # | Fuente | Detalle | Uso |
|---|---|---|---|
| 7 | Ableton, *Learning Synths* | Curso interactivo de síntesis en el navegador | Inspiración de ejercicios y visualizaciones — [learningsynths.ableton.com](https://learningsynths.ableton.com) |
| 8 | Ableton, *Learning Music* | Fundamentos de música y ritmo | Referencia de base musical — [learningmusic.ableton.com](https://learningmusic.ableton.com) |

## 5. Especificaciones técnicas (Web)

| # | Fuente | Detalle | Uso |
|---|---|---|---|
| 9 | W3C, *Web Audio API* | Especificación del motor de audio del navegador | Motor de audio — [w3.org/TR/webaudio](https://www.w3.org/TR/webaudio/) |
| 10 | W3C, *Web MIDI API* | Especificación de acceso a dispositivos MIDI | Gestión MIDI — [w3.org/TR/webmidi](https://www.w3.org/TR/webmidi/) |
| 11 | MDN, *Web Audio API* y *Web MIDI API* | Documentación de referencia y compatibilidad | Implementación — [developer.mozilla.org](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) |

## 6. Hardware — Akai MPK Mini MK3

| # | Fuente | Detalle | Uso |
|---|---|---|---|
| 12 | Akai Professional, *MPK Mini MK3 — Manual y especificaciones* | Documentación oficial del fabricante | Mapeo y capacidades del dispositivo — [akaipro.com](https://www.akaipro.com/) |
| 13 | Akai Pro, *MPK Mini MK3 FAQ* | Preguntas frecuentes oficiales (Full Level, modo CC, etc.) | Detalle de comportamiento de pads/knobs — [support.akaipro.com](https://support.akaipro.com/en/support/solutions/articles/69000798861-akai-pro-mpk-mini-mk3-frequently-asked-questions) |
| 14 | *MPK Mini MK3 Program Editor* (Akai) | Herramienta oficial para reasignar CCs y pads | Explicar configuración del dispositivo |

**Datos del MPK confirmados para la spec (resumen):**
- 25 teclas mini con velocidad; transposición ±4 octavas.
- 8 knobs asignables (360°, endless). Por defecto **CC 70–77** (knob 1→CC 70 … knob 8→CC 77), canal 1.
- Joystick de 4 vías: **pitch bend + mod wheel (CC 1)**.
- 8 pads retroiluminados, sensibles a velocidad y presión, **2 bancos (A/B)**; modos Note/CC/PC.
- **Full Level** (pads a velocidad 127) y **Note Repeat**/arpegiador integrados.
- Entrada **sustain pedal** (6,35 mm TS) → CC 64.
- USB **class-compliant** (sin drivers).

> El mapeo por defecto (CC 70–77) está corroborado por mapas de referencia de terceros
> (Ardour `AKAI_MPKmini_mk3.map`, definiciones de VirtualDJ) y por la guía de hardware de Omnisphere.
> Se citan como **confirmación**; la fuente primaria es el manual/editor de Akai.

---

## 7. Cómo se citan las fuentes dentro de la app

Cada lección muestra, al final o en el panel lateral, una tarjeta compacta por fuente:

```
📚 Curtis Roads — The Computer Music Tutorial (1996)
   "Describe la relación entre parciales y timbre."  [enlace]
```

- El dato `note` explica **exactamente qué** respalda esa fuente en ese paso.
- Se evita la sobrecarga visual: las fuentes se muestran solo cuando la lección hace una
  afirmación técnica, no en cada párrafo.

---

## 8. Verificación y mantenimiento

- **Check de enlaces** automático en CI (detección de URLs rotas).
- **Revisión periódica** del catálogo (al menos por versión mayor).
- Cualquier afirmación sin fuente primaria se marca como **"pendiente de contraste"** y no se
  publica como hecho.
