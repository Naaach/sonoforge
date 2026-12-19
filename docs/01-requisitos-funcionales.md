# 01 — Requisitos funcionales

> Convención de prioridades **MoSCoW**:
> - **M (Must)** — imprescindible para el MVP.
> - **S (Should)** — importante, pero el MVP puede esperar.
> - **C (Could)** — deseable si sobra tiempo.
> - **W (Won't)** — explícitamente fuera de esta versión.

Cada requisito lleva un identificador `RF-<módulo>-<n>` para trazabilidad.

---

## 1. Onboarding y primer uso

| ID | Prioridad | Requisito |
|---|---|---|
| RF-ONB-1 | M | Al abrir la app por primera vez, mostrar una bienvenida que explique en ≤ 3 pasos qué es la síntesis y qué hará el usuario. |
| RF-ONB-2 | M | Ofrecer un **recorrido guiado de 2–3 minutos** que: (a) detecta MIDI, (b) hace tocar la primera nota, (c) muestra la primera visualización. |
| RF-ONB-3 | M | Permitir **saltar el onboarding** y entrar en modo libre. |
| RF-ONB-4 | S | Detectar el dispositivo concreto ("Akai MPK Mini MK3") y precargar su mapeo por defecto. |
| RF-ONB-5 | M | Funcionar correctamente **sin MIDI**: activar el teclado virtual y permitir usar el ratón/táctil para todos los controles. |

## 2. Conexión y gestión MIDI

### 2.1 Detección y estado

| ID | Prioridad | Requisito |
|---|---|---|
| RF-MID-1 | M | Listar los dispositivos MIDI de entrada disponibles vía **Web MIDI API** (tras permiso del navegador). |
| RF-MID-2 | M | Mostrar estado de conexión en tiempo real: conectado / desconectado / sin permiso / no soportado. |
| RF-MID-3 | M | Detectar **conexión y desconexión en caliente** y adaptar la UI sin recargar. |
| RF-MID-4 | M | Permitir seleccionar **uno o varios** dispositivos de entrada simultáneamente. |
| RF-MID-5 | M | Mostrar un **panel de estado MIDI** con el último mensaje recibido (nota, CC, pitch bend) y un "monitor" de actividad. |

### 2.2 Mensajes MIDI soportados

| ID | Prioridad | Requisito | Detalle |
|---|---|---|---|
| RF-MID-10 | M | **Note On / Note Off** | Generar voces del sintetizador con la nota y la velocidad (velocity). |
| RF-MID-11 | M | **Velocity** | Mapear velocity a amplitud y, opcionalmente, a brillo/cutoff (configurable). |
| RF-MID-12 | M | **Pitch bend** | Desplazamiento continuo de afinación (rango configurable, ±2 semitonos por defecto). |
| RF-MID-13 | M | **Mod wheel (CC 1)** | Mapeable a cualquier parámetro (vibrato/brillo por defecto). |
| RF-MID-14 | M | **Sustain pedal (CC 64)** | Comportamiento de sostenido estándar. |
| RF-MID-15 | M | **CC genéricos** | Cualquier CC (knobs, pads en modo CC) asignable a cualquier parámetro del synth. |
| RF-MID-16 | S | **Aftertouch / presión de pads** | Sensibilidad a la presión como fuente de modulación (si el mensaje llega). |
| RF-MID-17 | S | **Arpeggiator/Note Repeat del MPK** | Respetar las notas repetidas que genere el propio hardware (no interferir). |
| RF-MID-18 | C | **Program Change** | Cambiar presets del sintetizador desde el dispositivo (si aplica). |

### 2.3 Mapeo y MIDI Learn

| ID | Prioridad | Requisito |
|---|---|---|
| RF-MID-20 | M | Proporcionar **MIDI Learn universal**: el usuario pulsa un parámetro en pantalla y mueve un knob/pad/tecla para asignarlo. |
| RF-MID-21 | M | Permitir **re-asignar y desasignar** cualquier control. |
| RF-MID-22 | M | Guardar el mapeo personalizado localmente y restaurarlo en sesiones futuras. |
| RF-MID-23 | M | Ofrecer un **mapeo por defecto para el MPK Mini MK3** (ver tabla en §6). |
| RF-MID-24 | S | Detección automática del tipo de control (potenciómetro absoluto vs. encoder relativo) si el dispositivo lo expone. |

### 2.4 Calibración y latencia

| ID | Prioridad | Requisito |
|---|---|---|
| RF-MID-30 | M | Mostrar un **medidor de latencia** estimada (MIDI → audio). |
| RF-MID-31 | M | Permitir ajustar el **tamaño de buffer** del contexto de audio dentro de lo que permita el navegador. |
| RF-MID-32 | S | Proporcionar un **test de latencia** interactivo (pulsar y oír) y guías para reducirla. |

## 3. Motor de sonido (sintetizador didáctico)

### 3.1 Arquitectura de la voz

| ID | Prioridad | Requisito |
|---|---|---|
| RF-SYN-1 | M | Sintetizador **polifónico** (≥ 8 voces simultáneas) con asignación de voces y robo de voz con prioridad. |
| RF-SYN-2 | M | Modos **monofónico / legato / polifónico** con portamento/glide configurable. |
| RF-SYN-3 | M | **Unison** con número de voces y detune (spread). |

### 3.2 Módulos de síntesis

| ID | Prioridad | Requisito | Detalle |
|---|---|---|---|
| RF-SYN-10 | M | **Osciladores** | Sine, triangle, saw, square/pulse (con PWM), noise. ≥ 2 osciladores por voz + sub-oscilador. |
| RF-SYN-11 | M | **Filtros** | Low-pass, high-pass, band-pass, notch; cutoff + resonancia (Q) + slope (12/24 dB/oct). |
| RF-SYN-12 | M | **Envolventes** | ADSR para amplitud; ADSR (o ADS) para filtro; curvas ajustables. |
| RF-SYN-13 | M | **LFO** | ≥ 2 LFO con formas (sine, triangle, saw, square, S&H) y destino asignable. |
| RF-SYN-14 | M | **Matriz de modulación** | Al menos 4 rutas: origen (LFO, env, velocity, mod wheel, aftertouch) → destino (pitch, cutoff, amp, pan, PW…). |
| RF-SYN-15 | M | **Amplificador + pan** | Etapa de salida con ganancia y panorámica por voz. |
| RF-SYN-16 | S | **Efectos** | Delay, reverb, chorus, distorsión (como envíos/inserción). |
| RF-SYN-17 | S | **Ruido y capas** | Mezcla de ruido por voz para percusión/efectos. |
| RF-SYN-18 | C | **FM básica** | Modulación de frecuencia entre osciladores (para el módulo de FM). |
| RF-SYN-19 | C | **Wavetable** | Selección/morfado entre tablas de onda (para el módulo de wavetable). |

### 3.3 Presets

| ID | Prioridad | Requisito |
|---|---|---|
| RF-SYN-30 | M | Cargar/guardar **presets** (nombre + parámetros). |
| RF-SYN-31 | M | Incluir una **librería de presets de fábrica** organizada por tipo (bajos, leads, pads, plucks, percusión, FX). |
| RF-SYN-32 | M | **Deshacer/rehacer** cambios de parámetros (historial de ≥ 20 pasos). |
| RF-SYN-33 | M | Botón **"Init"** (inicializar a un parche neutro) y **"Random"** (aleatorizar, opcional). |
| RF-SYN-34 | S | **Comparar A/B** entre el estado actual y un snapshot guardado. |

## 4. Panel del sintetizador (UI de control)

| ID | Prioridad | Requisito |
|---|---|---|
| RF-UI-1 | M | Todos los parámetros del synth tienen un **control gráfico** (knob, slider, toggle, etc.) con valor numérico visible. |
| RF-UI-2 | M | Cada control muestra su **unidad** (Hz, %, ms, s, dB, semitonos) y una ayuda contextual (tooltip). |
| RF-UI-3 | M | Los knobs responden a **arrastre vertical/horizontal, rueda del ratón y escritura directa**. |
| RF-UI-4 | M | Los controles **reflejan en tiempo real** los cambios que llegan por MIDI (movimiento visual al girar un knob físico). |
| RF-UI-5 | M | **Resaltado visual** del parámetro que está siendo modulado (por LFO, env o MIDI). |
| RF-UI-6 | S | **Curvas de respuesta** configurables para knobs (lineal/log) donde tenga sentido. |
| RF-UI-7 | S | **Ajuste fino** (Shift + arrastre) para precisión. |

## 5. Visualización gráfica

> Principio rector: *todo lo que se escucha se ve*. Ver [05 — UX y diseño](05-experiencia-de-usuario-y-diseno.md) para el detalle visual.

| ID | Prioridad | Requisito | Detalle |
|---|---|---|---|
| RF-VIS-1 | M | **Osciloscopio** en tiempo real | Forma de onda de la señal de salida (dominio temporal). |
| RF-VIS-2 | M | **Espectro/analizador** en tiempo real | Frecuencia vs. amplitud (FFT), con escala logarítmica y etiquetas. |
| RF-VIS-3 | M | **Curva de filtro** | Respuesta en frecuencia del filtro (cutoff/resonancia) actualizable al moverlo. |
| RF-VIS-4 | M | **Curvas de envolvente** | Representación ADSR animada que muestra la fase actual (attack/decay/sustain/release). |
| RF-VIS-5 | M | **Forma de onda del LFO** y su efecto sobre el destino. |
| RF-VIS-6 | M | **Diagrama de flujo de señal** | Gráfico del recorrido Osc → Filter → Amp → FX, con animación de la señal y los puntos de modulación. |
| RF-VIS-7 | M | **Overlay didáctico** | Superponer visualizaciones sobre el diagrama (p. ej., ver el espectro antes/después del filtro). |
| RF-VIS-8 | M | **Visualización de notas MIDI** | Teclado virtual iluminado según las notas recibidas/tocadas (con velocity). |
| RF-VIS-9 | S | **Espectrograma / waterfall** | Historial del espectro en el tiempo. |
| RF-VIS-10 | S | **Vectroscopio / gonio** | Visualización estéreo (L/R). |
| RF-VIS-11 | S | **Modo "congelar" (freeze)** | Pausar la visualización para inspeccionar un instante. |

## 6. Mapeo por defecto — Akai MPK Mini MK3

> Basado en la documentación oficial y mapas de referencia del fabricante (ver [08 — Referencias](08-referencias-y-fuentes.md)).
> El dispositivo es **USB MIDI class-compliant** (no requiere drivers) y sus asignaciones son
> configurables desde el *MPK Mini MK3 Program Editor* de Akai. La app ofrecerá además MIDI Learn.

| Control físico | Mensaje MIDI por defecto | Destino por defecto en la app |
|---|---|---|
| Teclas (25, con velocidad) | Note On/Off + Velocity (canal 1) | Notas del sintetizador |
| Joystick (eje X) | Pitch Bend | Pitch bend (±2 st) |
| Joystick (eje Y) | Mod Wheel (CC 1) | Vibrato (LFO → pitch) |
| Knob 1 | CC 70 | Cutoff del filtro |
| Knob 2 | CC 71 | Resonancia |
| Knob 3 | CC 72 | Attack (amp env) |
| Knob 4 | CC 73 | Release (amp env) |
| Knob 5 | CC 74 | Envelope amount → filtro |
| Knob 6 | CC 75 | LFO rate |
| Knob 7 | CC 76 | LFO amount → pitch |
| Knob 8 | CC 77 | Nivel de salida (master) |
| Pads (8, velocidad+presión, 2 bancos) | Note On/Off (o CC/PC según modo) | Percusión / notas (configurable) |
| Sustain pedal (6,35 mm) | CC 64 | Sostenido |

Notas sobre el hardware (para precisión del documento):
- **25 teclas mini** con sensibilidad a velocidad; transposición de ±4 octavas (rango de 10 octavas).
- **8 knobs** asignables (360°, endless encoders).
- **8 pads** retroiluminados, sensibles a velocidad y presión, en **2 bancos** (A/B).
- **Full Level** (los pads envían siempre velocidad 127) y **Note Repeat**/arpegiador integrado.
- **Joystick de 4 vías** para pitch bend + modulación.

## 7. Plan de estudios y lecciones

| ID | Prioridad | Requisito |
|---|---|---|
| RF-CUR-1 | M | Estructura jerárquica: **Módulo → Lección → Pasos → Ejercicios** (ver [04 — Plan de estudios](04-plan-de-estudios.md)). |
| RF-CUR-2 | M | Cada lección combina **teoría breve + interacción + visualización + ejercicio**. |
| RF-CUR-3 | M | Navegación lineal con **desbloqueo progresivo** y opción de salto libre. |
| RF-CUR-4 | M | Cada lección muestra su **fuente citada** (autor, obra, enlace) cuando hace afirmaciones técnicas. |
| RF-CUR-5 | M | El contenido es **estático/determinista** (no generado por IA en runtime) para garantizar contraste y revisión. |

## 8. Ejercicios prácticos

| ID | Prioridad | Requisito |
|---|---|---|
| RF-EJE-1 | M | Tipos de ejercicio: escucha A/B, "replica el sonido", quiz conceptual, construcción guiada, reto abierto. |
| RF-EJE-2 | M | **Validación automática** basada en análisis del audio producido vs. objetivo (con tolerancias). |
| RF-EJE-3 | M | **Feedback formativo** inmediato: qué acertaste, qué falta, y una pista concreta. |
| RF-EJE-4 | M | Permitir **repetir** cualquier ejercicio sin penalización. |
| RF-EJE-5 | S | **Modo "me lo enseñas"** (solución guiada paso a paso) tras varios intentos fallidos. |
| RF-EJE-6 | S | Dificultad **adaptativa** según el rendimiento (ver [06 — Mecánicas](06-mecanicas-de-aprendizaje-y-ejercicios.md)). |

## 9. Progreso y persistencia local

| ID | Prioridad | Requisito |
|---|---|---|
| RF-PRO-1 | M | Guardar localmente: lecciones completadas, puntuaciones, rachas, presets y mapeo MIDI. |
| RF-PRO-2 | M | Almacenamiento en **IndexedDB** (datos estructurados) + **localStorage** (preferencias ligeras). |
| RF-PRO-3 | M | **Sin envío de datos a servidor**: 100 % local (privacidad por diseño). |
| RF-PRO-4 | M | Permitir **exportar/importar** el progreso y los presets (JSON) para copias de seguridad. |
| RF-PRO-5 | M | Botón **"Reiniciar progreso"** con confirmación. |

## 10. Práctica libre (Sandbox)

| ID | Prioridad | Requisito |
|---|---|---|
| RF-SBX-1 | M | Modo libre con el sintetizador completo + todas las visualizaciones, sin restricciones de lección. |
| RF-SBX-2 | S | **Grabar** una interpretación MIDI corta y reproducirla (loop). |
| RF-SBX-3 | C | **Secuenciador por pasos** simple para componer patrones rítmicos. |
| RF-SBX-4 | C | Exportar el audio resultante a WAV. |

## 11. Ajustes y accesibilidad

| ID | Prioridad | Requisito |
|---|---|---|
| RF-AJU-1 | M | Ajustes de audio (buffer, volumen master, salida estéreo/mono). |
| RF-AJU-2 | M | **Modo claro / oscuro** y tamaño de fuente. |
| RF-AJU-3 | M | Soporte de navegación por teclado en toda la UI. |
| RF-AJU-4 | S | **Reducir animaciones** (prefers-reduced-motion). |
| RF-AJU-5 | S | Contraste y daltonismo: las visualizaciones no dependen solo del color (formas/texturas). |
| RF-AJU-6 | S | Localización preparada (i18n) aunque v1 sea solo en español. |

---

## Casos de uso principales

**CU-1 — Primera conexión del MPK Mini MK3**
1. El usuario abre la app → bienvenida → pulsa "Conectar mi teclado".
2. El navegador pide permiso MIDI; se concede.
3. Se listan los dispositivos; el usuario selecciona "MPK Mini MK3".
4. Se aplica el mapeo por defecto (knobs CC 70–77, joystick, sustain).
5. El usuario toca una tecla → suena una nota y se ilumina el teclado virtual + osciloscopio.
6. **Criterio de aceptación:** primera nota audible y visible en < 60 s desde el inicio.

**CU-2 — Lección "El filtro paso bajo"**
1. El usuario abre la lección; se carga un preset inicial y el diagrama de señal.
2. La lección explica cutoff/resonancia (con cita de fuente) y muestra la curva del filtro.
3. El usuario gira el knob del filtro (físico o virtual) → la curva y el espectro se actualizan en vivo.
4. Ejercicio: "haz que el sonido suene oscuro/mate" → la app valida el espectro resultante.
5. **Criterio de aceptación:** el usuario percibe y visualiza la relación parámetro ↔ sonido ↔ gráfica.

**CU-3 — Ejercicio "replica el sonido"**
1. La app reproduce un sonido objetivo (referencia).
2. El usuario ajusta los parámetros del synth intentando acercarse.
3. La app compara (análisis espectral + características) y da feedback con una puntuación.
4. El usuario itera hasta superar el umbral (o pide la solución guiada).
5. **Criterio de aceptación:** validación objetiva, reproducible y con feedback accionable.
