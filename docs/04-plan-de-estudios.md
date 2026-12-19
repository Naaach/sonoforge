# 04 — Plan de estudios (0 → héroe)

> El itinerario sigue una pedagogía de **andamiaje**: cada módulo se apoya en el anterior y
> alterna **teoría breve → interacción → visualización → ejercicio**. Ver [06 — Mecánicas](06-mecanicas-de-aprendizaje-y-ejercicios.md)
> para el detalle de los ejercicios y la validación.

---

## 1. Principios pedagógicos

1. **Primero el oído, luego el nombre.** Se escucha y se ve el fenómeno antes de etiquetarlo.
2. **Una idea por lección.** Lecciones cortas (3–7 min) con un único objetivo medible.
3. **Manipular, no solo leer.** Cada concepto se mueve con un control físico o virtual.
4. **Ver la causa y el efecto.** Parámetro ↔ sonido ↔ gráfica, siempre enlazados.
5. **Contraste.** Cada afirmación técnica cita una fuente primaria (ver [08 — Referencias](08-referencias-y-fuentes.md)).
6. **Espaciamiento.** Recordatorios de repaso en hitos clave (spaced repetition ligera).

## 2. Estructura jerárquica

```
Curso
 └─ Módulo (13)
     └─ Lección (3–7 por módulo)
         └─ Pasos (teoría / interacción / visualización)
             └─ Ejercicio (validación automática)
```

**Niveles de dificultad:** 🔰 Iniciación → 🟢 Básico → 🔵 Intermedio → 🟣 Avanzado → ⚫ Experto.

---

## 3. Mapa de módulos

| # | Módulo | Nivel | Contenido clave |
|---|---|---|---|
| 0 | **Fundamentos del sonido** | 🔰 | Ondas, frecuencia, amplitud, timbre, dB, espectro |
| 1 | **Osciladores y formas de onda** | 🟢 | Sine, triángulo, sierra, cuadrada/PWM, ruido |
| 2 | **Armónicos y espectro** | 🟢 | Parciales, fundamentales, series armónicas |
| 3 | **Filtros** | 🟢 | Low/high/band/notch, cutoff, resonancia (Q), slope |
| 4 | **Envolventes y amplitud** | 🟢 | ADSR, curvas, volumen en el tiempo |
| 5 | **LFO y modulación** | 🔵 | Frecuencia de modulación, profundidad, destinos |
| 6 | **Matriz de modulación** | 🔵 | Orígenes/destinos, velocity, mod wheel, aftertouch |
| 7 | **Síntesis sustractiva completa** | 🔵 | Bajo, lead, pad, pluck, kick |
| 8 | **Síntesis aditiva** | 🟣 | Construir timbre sumando parciales |
| 9 | **Síntesis FM** | 🟣 | Operadores, ratios, índices de modulación |
| 10 | **Wavetable y granular** | 🟣 | Morfado de tablas, grains |
| 11 | **Efectos** | 🔵 | Delay, reverb, chorus, distorsión |
| 12 | **Diseño de sonido aplicado** | ⚫ | Kick, snare, riser, fx, texturas |
| 13 | **Proyecto final** | ⚫ | Diseñar un "kit" de sonidos propio |

---

## 4. Detalle por módulo

### Módulo 0 — Fundamentos del sonido 🔰

**Objetivo:** entender qué es el sonido como fenómeno físico y saber leer las tres representaciones
básicas: onda (tiempo), espectro (frecuencia) e intensidad (amplitud).

| Lección | Contenido | Ejercicio |
|---|---|---|
| 0.1 ¿Qué es el sonido? | Vibración, propagación, presión del aire | Quiz conceptual |
| 0.2 Frecuencia y tono | Hz, grave/agudo, relación con las notas | Sube/baja la frecuencia y oye+ve el cambio |
| 0.3 Amplitud y volumen | Amplitud, dB, envolvente de nivel | Ajusta la amplitud; compara dB |
| 0.4 Timbre | Por qué dos instrumentos suenan distinto | Escucha A/B de timbres |
| 0.5 Lectura de visualizaciones | Osciloscopio vs. espectro | Identifica qué gráfica corresponde a qué sonido |

**Fuentes clave:** Roads, *The Computer Music Tutorial*; Puckette, *Theory and Technique of Electronic Music* (cap. ondas).

### Módulo 1 — Osciladores y formas de onda 🟢

**Objetivo:** reconocer auditiva y visualmente las formas de onda básicas y su "carácter".

| Lección | Contenido | Ejercicio |
|---|---|---|
| 1.1 Sine pura | Un solo armónico; sonido "limpio" | Escucha y ve el seno |
| 1.2 Triángulo | Armónicos impares suaves | Compara seno vs. triángulo |
| 1.3 Sierra | Todos los armónicos; timbre "brillante" | Compara espectro rico |
| 1.4 Cuadrada y PWM | Armónicos impares; ancho de pulso | Mueve el PWM y ve el espectro |
| 1.5 Ruido | Sin tono; espectro plano | Escucha ruido blanco/rosa |

### Módulo 2 — Armónicos y espectro 🟢

**Objetivo:** entender parciales, fundamental y serie armónica; por qué las formas de onda suenan
como suenan.

| Lección | Contenido | Ejercicio |
|---|---|---|
| 2.1 Fundamental y parciales | La nota base y sus múltiplos | Identifica parciales en el espectro |
| 2.2 Serie armónica | Relación con intervalos musicales | Explora la serie sobre una nota |
| 2.3 Espectro de cada forma | Comparación visual de armónicos | "¿Qué forma es esta?" a partir del espectro |
| 2.4 Amplitud de parciales = timbre | Por qué el timbre es "quién" está presente | Sube/baja armónicos y escucha |

**Fuente clave:** Smith, *Mathematics of the Discrete Fourier Transform* (CCRMA); Roads (cap. espectro).

### Módulo 3 — Filtros 🟢

**Objetivo:** dominar cutoff y resonancia; entender los tipos de filtro y su efecto sobre el espectro.

| Lección | Contenido | Ejercicio |
|---|---|---|
| 3.1 ¿Qué hace un filtro? | Quitar frecuencias; escultura del sonido | Barre el cutoff y ve el espectro |
| 3.2 Low-pass y high-pass | Pasar graves/agudos | Identifica filtro por su efecto |
| 3.3 Band-pass y notch | Pasar/eliminar una banda | Compara los cuatro tipos |
| 3.4 Resonancia (Q) | Pico en el cutoff; silbido | Sube Q hasta la auto-oscilación |
| 3.5 Slope (12/24 dB) | Pendiente del corte | Escucha la diferencia |

### Módulo 4 — Envolventes y amplitud 🟢

**Objetivo:** dar forma al sonido en el tiempo con ADSR.

| Lección | Contenido | Ejercicio |
|---|---|---|
| 4.1 Volumen en el tiempo | De un clic a una nota "viva" | Observa la envolvente de una nota |
| 4.2 Attack | El inicio del sonido | Haz un pad suave vs. un pluck rápido |
| 4.3 Decay y Sustain | La caída y el nivel sostenido | Ajusta D/S y compara |
| 4.4 Release | El final | Haz colas largas/cortas |
| 4.5 ADSR completa | Las cuatro fases juntas | Replica una envolvente objetivo |

### Módulo 5 — LFO y modulación 🔵

**Objetivo:** añadir movimiento con osciladores de baja frecuencia.

| Lección | Contenido | Ejercicio |
|---|---|---|
| 5.1 ¿Qué es un LFO? | Un oscilador lento que "mueve" un parámetro | Mueve pitch con un LFO (vibrato) |
| 5.2 Rate y profundidad | Velocidad e intensidad del movimiento | Ajusta vibrato rápido/lento |
| 5.3 LFO → amplitud | Tremolo | Haz un tremolo claro |
| 5.4 LFO → cutoff | "Wobble"/barrido rítmico | Crea un barrido de filtro rítmico |
| 5.5 Formas de LFO y S&H | Sine, square, sample&hold | Aplica S&H al pitch (efecto "robot") |

### Módulo 6 — Matriz de modulación 🔵

**Objetivo:** enrutar fuentes de modulación a destinos de forma flexible.

| Lección | Contenido | Ejercicio |
|---|---|---|
| 6.1 Orígenes y destinos | Qué puede modular qué | Conecta velocity → cutoff |
| 6.2 Velocity y aftertouch | Expresión de la interpretación | Haz sonidos sensibles a la fuerza |
| 6.3 Mod wheel y CC | Knobs del MPK como modulación | Asigna un knob a un parámetro |
| 6.4 Envolvente → pitch/filtro | Modulación por envolvente | Crea un "blip" con env → pitch |
| 6.5 Ruteo creativo | Varias rutas simultáneas | Combina LFO + env sobre cutoff |

### Módulo 7 — Síntesis sustractiva completa 🔵

**Objetivo:** combinar todo para diseñar sonidos musicales reales (el corazón de la síntesis clásica).

| Lección | Contenido | Ejercicio (replica el sonido) |
|---|---|---|
| 7.1 Anatomía de un bajo | Osc + filtro + env | **Replica un bajo** |
| 7.2 Anatomía de un lead | Osc + detune + glide | **Replica un lead** |
| 7.3 Anatomía de un pad | Osc + filtro lento + chorus | **Replica un pad** |
| 7.4 Anatomía de un pluck | Envolvente rápida + filtro | **Replica un pluck** |
| 7.5 Kick de sintetizador | Pitch drop + env | **Replica un kick** |

**Fuente clave:** Gordon Reid, serie *Synth Secrets* (Sound On Sound).

### Módulo 8 — Síntesis aditiva 🟣

**Objetivo:** construir timbres sumando ondas seno (parciales).

| Lección | Contenido | Ejercicio |
|---|---|---|
| 8.1 Sumar senos | Dos senos = nuevo timbre | Construye un timbre con 2–3 parciales |
| 8.2 Amplitud por parcial | Diseñar el espectro | Replica un timbre "campana" |
| 8.3 Evolución temporal | Parciales que cambian con el tiempo | Haz un timbre que evoluciona |

### Módulo 9 — Síntesis FM 🟣

**Objetivo:** entender modulación de frecuencia entre osciladores (operadores).

| Lección | Contenido | Ejercicio |
|---|---|---|
| 9.1 Un oscilador modula a otro | Frecuencia + índice | Escucha el cambio de timbre |
| 9.2 Ratios armónicos e inarmónicos | Ratio modulador/portadora | Timbre "campana" vs. "metálico" |
| 9.3 Envolvente del índice | Brillantez que cambia | Haz un piano eléctrico básico |

**Fuente clave:** Chowning, *The Synthesis of Complex Audio Spectra by Means of Frequency Modulation*.

### Módulo 10 — Wavetable y granular 🟣

**Objetivo:** introducir morfado entre tablas de onda y síntesis granular.

| Lección | Contenido | Ejercicio |
|---|---|---|
| 10.1 ¿Qué es una wavetable? | Tablas de onda y posición | Morfa entre formas |
| 10.2 Granular básico | Granos, densidad, tamaño | Crea una textura granular |

### Módulo 11 — Efectos 🔵

**Objetivo:** dar espacio y carácter con efectos de tiempo y dinámica.

| Lección | Contenido | Ejercicio |
|---|---|---|
| 11.1 Delay | Eco, tiempo, feedback | Añade delay a un pluck |
| 11.2 Reverb | Espacio, decay, mezcla | De un pluck "seco" a un espacio grande |
| 11.3 Chorus/flanger | Duplicación y modulación | Engrosa un pad |
| 11.4 Distorsión | Saturación/armónicos nuevos | Calienta un bajo |

### Módulo 12 — Diseño de sonido aplicado ⚫

**Objetivo:** crear sonidos de percusión, FX y texturas desde cero.

| Lección | Contenido | Ejercicio |
|---|---|---|
| 12.1 Kick y snare sintéticos | Percusión desde osciladores/ruido | **Replica un kick y una snare** |
| 12.2 Riser | Barrido ascendente | **Crea un riser** |
| 12.3 Impacto y downlifter | Caídas y golpes | **Crea un impacto** |
| 12.4 Texturas y atmósferas | Capas + efectos | Crea una atmósfera |

### Módulo 13 — Proyecto final ⚫

**Objetivo:** aplicar todo para entregar un "kit" de sonidos propios.

| Entregable | Requisito |
|---|---|
| Un **bajo**, un **lead**, un **pad**, un **pluck**, un **kick** y un **FX** | Diseñados desde Init, guardados como presets |
| Un breve **texto de intención** | Qué buscaba cada sonido y cómo lo logró (refuerza metacognición) |

---

## 5. Fuentes contrastadas por módulo (resumen)

| Módulos | Fuentes primarias principales |
|---|---|
| 0–2 | Roads (*Computer Music Tutorial*), Puckette, Smith (CCRMA) |
| 3–7 | Reid (*Synth Secrets*, Sound On Sound), Ableton *Learning Synths*, manuales de sintetizadores |
| 8–10 | Roads (aditiva), Chowning (FM), literatura de wavetable/granular |
| 11–12 | *Synth Secrets*, Sound On Sound, manuales de efectos |

Ver el catálogo completo y los enlaces en [08 — Referencias y fuentes](08-referencias-y-fuentes.md).
