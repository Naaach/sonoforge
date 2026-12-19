# 06 — Mecánicas de aprendizaje y ejercicios

> Este documento define **cómo se aprende**: los tipos de ejercicio, cómo se validan objetivamente,
> el feedback, la gamificación y la dificultad adaptativa.

---

## 1. Tipos de ejercicio

| Tipo | Descripción | Validación | Uso típico |
|---|---|---|---|
| **Escucha A/B** | El usuario oye dos sonidos y responde una comparación (¿cuál es más brillante? ¿cuál tiene más release?). | Comparación con la respuesta correcta (determinista) | Fundamentos, filtros |
| **Quiz conceptual** | Pregunta de opción múltiple o verdadero/falso con justificación citada. | Respuesta única correcta | Teoría |
| **Explora** | Tarea libre con objetivo de exploración: "mueve el cutoff y observa". Se valida al interactuar con el parámetro. | Detección de interacción + confirmación | Introducción de conceptos |
| **Replica el sonido** | El usuario ajusta el synth para acercarse a un sonido de referencia. | Análisis automático del audio vs. objetivo | Módulos 7 y 12 |
| **Construcción guiada** | El usuario sigue pasos para construir un sonido concreto (con checks intermedios). | Checks por paso (estado de parámetros o audio) | Sustractiva, FM |
| **Reto abierto** | Objetivo creativo sin única solución ("crea una atmósfera con movimiento"). | Criterios amplios + autoevaluación guiada | Módulos avanzados |
| **De oído (entrenamiento)** | Identificar parámetro/forma/filtro solo escuchando. | Respuesta correcta | Refuerzo auditivo |

---

## 2. Validación automática — "Replica el sonido"

El ejercicio estrella compara el **audio producido por el usuario** con un **sonido objetivo** usando
características objetivas extraídas de la señal.

### 2.1 Características (features) comparadas

| Feature | Qué mide | Peso típico |
|---|---|---|
| **Centroide espectral** | "Brillo" general (Hz) | Alto |
| **Envolvente espectral (pendiente/roll-off)** | Distribución agudos vs. graves | Alto |
| **Contenido armónico (parciales dominantes)** | Forma de onda subyacente | Medio |
| **Envolvente de amplitud (A/D/S/R estimados)** | Dinámica temporal | Alto |
| **Frecuencia fundamental y pitch** | Nota/afinación | Medio |
| **Rugosidad/inarmonicidad** | Timbre "metálico"/ruido | Bajo |
| **Duración y cola (release)** | Comportamiento temporal | Medio |

### 2.2 Proceso de validación

1. Se reproduce el sonido objetivo y se captura un **análisis de referencia** (features).
2. El usuario toca/ajusta y dispara su sonido; se capturan sus features.
3. Se calcula una **distancia ponderada** entre ambos (normalizada 0–100 %).
4. Se aplica un **umbral de aprobado** (p. ej. ≥ 85 % de similitud) con **tolerancias** por feature.
5. El resultado alimenta un **feedback específico por feature** (qué está lejos y cómo acercarlo).

### 2.3 Robustez

- Comparación invariante a **volumen global** (normalización) y a la **nota exacta** (se compara
  timbre, no pitch absoluto, salvo que el ejercicio pida afinación).
- Varias **tomas** por análisis para reducir varianza del ruido.
- Los umbrales se **calibran manualmente** por ejercicio (no hay "una talla única").

---

## 3. Sistema de feedback

Principios: **inmediato, formativo, específico y sin juicio**.

| Nivel | Ejemplo |
|---|---|
| **Correcto** | "¡Exacto! Has clavado el brillo y la cola." |
| **Cerca** | "El filtro va bien; falta un poco de resonancia (Q)." |
| **Lejos** | "El sonido es aún muy brillante: prueba a bajar el cutoff hacia 800 Hz." |
| **Atascado** | Ofrece **"Me lo enseñas"**: solución guiada paso a paso. |

Reglas:
- Nunca bloquear al usuario: puede **repetir, pedir pista o ver la solución**.
- Una **pista por intento**, progresivamente más concreta.
- El feedback se vincula a la **visualización** (resalta la feature desviada en el espectro/curva).

---

## 4. Gamificación (discreta)

Objetivo: motivar sin infantilizar.

| Elemento | Descripción |
|---|---|
| **Progreso visual** | Barra de módulo/curso, checkmarks por lección. |
| **Puntuación** | 0–100 % por ejercicio; media por módulo. |
| **Racha (streak)** | Días consecutivos de práctica (solo local). |
| **Insignias** | Logros significativos ("Primera nota MIDI", "Replica tu primer bajo", "Módulo de filtros dominado"). |
| **Estadísticas** | Tiempo practicado, ejercicios superados, precisión media. |

Sin tablas de clasificación, sin "vidas" ni penalizaciones, sin presiones de tiempo (salvo ejercicios
de ritmo opcionales).

---

## 5. Dificultad adaptativa

- Cada ejercicio tiene **niveles de dificultad** (fácil/medio/difícil) que varían: número de
  parámetros a ajustar, tolerancia del umbral y complejidad del sonido objetivo.
- El sistema **ajusta el nivel** según el rendimiento reciente (sube si acierta rápido, baja si se
  atasca) manteniendo el desafío en la "zona de desarrollo próximo".
- El usuario puede **fijar la dificultad** manualmente.

---

## 6. Errores comunes y cómo se enseñan

| Error común | Estrategia didáctica |
|---|---|
| Confundir **volumen** con **brillo** | Ejercicios A/B específicos + visualización de espectro vs. amplitud |
| Subir **resonancia** sin bajar cutoff (silbido) | Lección específica + aviso visual cuando Q es excesiva |
| Envolvente con **release infinito** que "ensucia" | Visualización de la cola + ejercicio de recorte |
| **Unison** excesivo que desafina | Demo auditiva de detune y guía de cantidades razonables |
| Pensar que "más módulos = mejor sonido" | Módulo 7 enseña a lograr mucho con pocas piezas |

---

## 7. Métricas de aprendizaje (para evaluar la app)

- **Tasa de acierto** por tipo de ejercicio y por módulo.
- **Intentos hasta aprobar** (distribución).
- **Tiempo hasta completar** cada lección (para detectar fricciones).
- **Abandono por paso** (dónde se pierde el usuario).
- **Precisión en "replica el sonido"** a lo largo del curso (progresión real).

Estas métricas, de forma **anónima y local**, guían el rediseño del contenido.
