# 12 — Secuenciador por pasos (4 pistas × 16 pasos)

> **Estado:** fases 1 y 2 casi completas y fase 3 parcial (bloque `seq`, objetivos `seq-*` y m14); ver «Pendiente» al final. Desarrolla **RF-SBX-3** de
> [01-requisitos-funcionales](01-requisitos-funcionales.md) y la línea «Secuenciador por pasos» de la fase 5 del
> [roadmap](07-roadmap-y-milestones.md). Está escrita sobre el código real de la v0.1 (`main` @ `355d79a`).
>
> Prioridades con la misma convención **MoSCoW** que el doc 01. Identificadores `RF-SEQ-<n>` y `RNF-SEQ-<n>`.

---

## 0. En una frase

Un secuenciador de **4 pistas × 16 pasos** dentro del **Laboratorio**, donde cada pista suena con un preset del
propio sintetizador (de fábrica o tuyo) y el rack que ya existe sirve para editar el sonido de la pista mientras el
loop suena. Sirve para jugar, para hacer canciones de prueba y, sobre todo, para **usar lo aprendido en el curso
en algo que suena a música**.

### Por qué

- Hoy el curso termina en «guarda tres presets» (m13). Falta el paso de **sonido suelto → canción**: ahí es donde
  se nota si un bajo tapa al kick, si un pad con release largo emborrona el ritmo o si un acento abre el filtro.
- Es divertido en 10 segundos: pulsas ▶ y ya suena un loop. Eso engancha más que una lección.
- El motor ya lo permite casi todo: `buildVoice()` recibe el **parámetro de tiempo** (`startTime`) y los
  **parámetros del sonido**, y `releaseVoice()` recibe **cuándo** soltar. Se pueden programar notas por adelantado
  con precisión de muestra sin tocar el sonido.

---

## 1. Objetivos y no-objetivos

### Objetivos

1. Que alguien sin experiencia haga sonar un loop propio en **menos de 60 s** desde que abre la pestaña.
2. Que cada pista use **sus propios parámetros** y que editar una no afecte a las demás ni al sintetizador del
   Laboratorio.
3. Que el rack (Generador, Filtro, Envolvente, Modulación) y los knobs del MPK **editen la pista seleccionada en
   directo**, con el loop sonando.
4. Que el curso pueda **proponer retos sobre el patrón** (ritmo, mezcla, envolventes, efectos) y comprobarlos solo.
5. Que un patrón se pueda **guardar** en el navegador y **compartir por enlace** sin backend.

### No-objetivos (en esta propuesta)

- DAW, piano roll libre, automatización por paso, grabación de audio o MIDI en tiempo real.
- Más de 4 pistas o más de 16 pasos (la cadena de patrones queda en la fase 3 como *Could*).
- Samples: todo suena con el sintetizador (coherente con el producto: aprender síntesis).
- Sincronía MIDI Clock de entrada/salida.

---

## 2. Experiencia de uso

### 2.1 Dónde vive

- **Laboratorio** gana dos pestañas arriba (componente `Segmented`): **Sintetizador** · **Secuenciador**.
- Rutas: `#/laboratorio` (igual que hoy, sin cambios) y `#/laboratorio/secuenciador` (nueva, enlazable).
- El Laboratorio actual **no cambia** si no entras en la pestaña nueva: los E2E actuales siguen valiendo.

### 2.2 Primer contacto (objetivo: sonar en < 10 s)

1. Entras en *Secuenciador*. Ya hay un patrón de ejemplo cargado (**«Primer loop»**, ver §5.4).
2. Pulsas **▶**. Ese clic es también el gesto que arranca el audio (`synth.ensureAudio()`).
3. Suena el loop; una columna resaltada recorre los pasos; el **espectro** de la derecha muestra la mezcla.
4. Pulsas una casilla vacía de la pista de caja: se enciende y en la siguiente vuelta ya suena.

### 2.3 Escritorio (≥ 900 px)

```
┌ Secuenciador ──────────────────────────────────────────────────────────────────┐
│ [▶]  [■]   112 BPM  [−][+]   Swing 0 %   Escala  La · Pentatónica menor  ▾       │
│ Plantilla ▾     Guardar     Compartir                                           │
├────────────────────┬───────────────────────────────────────────┬────────────────┤
│ 1  Kick sintético ▾│ ■ · · ·  ■ · · ·  ■ · · ·  ■ · · ·        │ M  S  ◔ vol    │
│ 2  Caja de ruido  ▾│ · · · ·  ■ · · ·  · · · ·  ■ · · ·        │ M  S  ◔ vol    │
│ 3  Bajo redondo   ▾│ · · A2·  · · A2·  · · C3·  · · G2·        │ M  S  ◔ vol    │
│ 4  Pluck cristal. ▾│ A4· · D5 · · C5·  · · A4·  · · · ·        │ M  S  ◔ vol    │
└────────────────────┴───────────────────────────────────────────┴────────────────┘
 Editando: Pista 3 · Bajo redondo (editado)   [Guardar como preset]  [Dejar de editar]

 ┌ Generador ┐ ┌ Filtro ┐ ┌ Envolvente ┐ ┌ Modulación… ┐        │ Espectro │ Teclado │
 (el rack de siempre, ahora editando la pista 3)
```

- Los 16 pasos se agrupan **de 4 en 4** (un tiempo de negra) con un hueco mayor entre grupos.
- En las pistas melódicas cada paso activo muestra su nota en mono (`A2`, `C3`…).
- Debajo de la rejilla va el **rack completo** reutilizado (`SynthSections`, `Oscilloscope`, `FilterCurve`,
  `EnvelopeView`) editando la pista seleccionada. A la derecha, igual que hoy, espectro y teclado.

### 2.4 Móvil (< 640 px)

Dieciséis columnas no caben en 390 px y el E2E exige **cero scroll horizontal**. En móvil:

```
[▶]  112 BPM  ⋯
[ Kick ][ Caja ][ Bajo ][ Pluck ]      ← pista seleccionada
pasos 1–8    ■ · · ·  ■ · · ·
pasos 9–16   ■ · · ·  ■ · · ·
resumen      ▪▫▫▫▪▫▫▫▪▫▫▫▪▫▫▫  (las 4 pistas en puntos, solo lectura)
nota del paso  [A] [C] [D] [E] [G]   [oct −] [oct +]
```

Casillas de **≥ 36 px** (8 × 36 + huecos caben en 358 px útiles).

### 2.5 Interacciones

| Gesto | Efecto |
|---|---|
| Clic / toque en un paso | Ciclo **apagado → encendido → acento → apagado** (como una 909). Si el loop está parado, suena el paso al encenderlo. |
| Rueda o arrastre vertical sobre un paso melódico activo | Sube o baja **un grado de la escala** (Shift: octava). |
| Seleccionar paso melódico + tocar el teclado virtual o el MPK | Asigna esa nota al paso (ajustada a la escala) y la hace sonar. |
| Clic en el nombre de una pista | La selecciona y el rack pasa a editar **su** sonido. |
| Selector ▾ de la pista | Cambia el sonido: presets de fábrica, «Mis presets» o «Sonido actual del Laboratorio». |
| `M` / `S` | Silenciar / solo. |
| Knob `vol` | Nivel de la pista en la mezcla. |
| Teclado: flechas | Moverse por la rejilla (foco itinerante). |
| Teclado: `Enter`/`Espacio` en un paso | Ciclo del paso. |
| Teclado: `Espacio` fuera de la rejilla | ▶ / ■. |
| Teclado: `↑`/`↓` en paso melódico | Grado arriba/abajo (`Shift`: octava). |

### 2.6 Textos (voz del producto: directa, segunda persona)

- Vacío: «Pulsa ▶ y escucha. Luego enciende pasos: cada fila es un sonido, cada casilla una semicorchea.»
- Editando: «Estás editando el sonido de la pista 3. Lo que muevas en el rack (o en los knobs del MPK) se oye en el loop.»
- Delay: «En el secuenciador el delay va a tempo: aquí solo cuenta la mezcla del preset.»
- Dispositivo justo: «Tu dispositivo va justo con tantas voces: baja el BPM o silencia una pista.»
- Enlace: «Enlace copiado. Quien lo abra oirá tu patrón con tus sonidos; no se guarda en ningún servidor.»

---

## 3. Requisitos funcionales

### 3.1 Transporte y tiempo

| ID | Prioridad | Requisito |
|---|---|---|
| RF-SEQ-1 | M | Reproducir / parar un patrón de 16 pasos en bucle (compás de 4/4 en semicorcheas). |
| RF-SEQ-2 | M | Tempo de **60 a 180 BPM** (por defecto 112), editable mientras suena y sin saltos. |
| RF-SEQ-3 | M | Indicador del paso actual sincronizado con lo que se oye (compensando la latencia de salida). |
| RF-SEQ-4 | S | **Swing** 0–50 % sobre los pasos pares (2, 4, 6…); ~33 % equivale a tresillo. |
| RF-SEQ-5 | M | El transporte se para al salir de la vista que lo inició (Laboratorio o lección). |

### 3.2 Pistas y sonidos

| ID | Prioridad | Requisito |
|---|---|---|
| RF-SEQ-10 | M | **4 pistas**; cada una con su propio `SynthParams` completo. |
| RF-SEQ-11 | M | Elegir el sonido de una pista entre los **presets de fábrica** y los **presets propios**. |
| RF-SEQ-12 | M | Tipo de pista: **percusión** (una nota fija) o **melódica** (nota por paso). |
| RF-SEQ-13 | M | Volumen, **mute** y **solo** por pista. |
| RF-SEQ-14 | S | **Gate** por pista (10–100 % de la duración del paso): cuánto dura la nota antes del release. |
| RF-SEQ-15 | S | **Choke** por pista: una nota nueva corta la anterior de la misma pista (por defecto en percusión y bajo). |
| RF-SEQ-16 | S | Efectos por pista a partir del preset: **drive**, envío a **delay a tempo** y envío a **reverb**. |
| RF-SEQ-17 | C | Nuevo preset de fábrica **«Hi-hat de ruido»** (familia Percusión) para completar el kit. |

### 3.3 Pasos y notas

| ID | Prioridad | Requisito |
|---|---|---|
| RF-SEQ-20 | M | Cada paso: apagado / encendido / **acento** (velocity 0,72 / 1,0). |
| RF-SEQ-21 | M | Notas **ajustadas a una escala** global (tónica + modo); cambiar la escala transpone el patrón entero. |
| RF-SEQ-22 | M | Escalas: pentatónica menor (por defecto), pentatónica mayor, menor natural, mayor y cromática. |
| RF-SEQ-23 | M | Octava base por pista melódica. |
| RF-SEQ-24 | M | **Plantillas**: Primer loop, Four on the floor, Boom bap, Dembow, Vacío. |
| RF-SEQ-25 | S | Acciones de patrón: limpiar pista, desplazar pista ±1 paso, duplicar pasos 1–8 en 9–16. |

### 3.4 Editar el sonido de una pista (el puente con el curso)

| ID | Prioridad | Requisito |
|---|---|---|
| RF-SEQ-30 | M | Seleccionar una pista pone el **rack del Laboratorio** a editar su sonido, con el loop sonando. |
| RF-SEQ-31 | M | Los cambios se aplican **en caliente** a las voces de esa pista y a las notas siguientes. |
| RF-SEQ-32 | M | Al dejar de editar se **restaura** el sonido que tenía el Laboratorio antes. |
| RF-SEQ-33 | S | «Guardar como preset» desde la pista (usa `presets.save`; cuenta para el reto de m13). |
| RF-SEQ-34 | S | Los visualizadores (osciloscopio, curva de filtro, envolvente) muestran el sonido de la pista editada; el espectro muestra la mezcla. |

### 3.5 MIDI (Akai MPK Mini MK3 y otros)

| ID | Prioridad | Requisito |
|---|---|---|
| RF-SEQ-40 | M | Los knobs mapeados (CC 70–77 en el MPK) editan la pista seleccionada en directo (sale gratis con RF-SEQ-30). |
| RF-SEQ-41 | S | **Grabación por pasos**: con un paso melódico seleccionado, una tecla escribe la nota (ajustada a la escala) y avanza. |
| RF-SEQ-42 | C | **Pads → pasos**: «Aprender pads» (pulsar los 16 pads en orden) y luego cada pad enciende su paso en la pista seleccionada; velocity alta = acento. Los números de nota y el canal se aprenden, no se suponen. |

### 3.6 Guardar y compartir

| ID | Prioridad | Requisito |
|---|---|---|
| RF-SEQ-50 | M | El patrón actual persiste en `localStorage` y vuelve al recargar. |
| RF-SEQ-51 | S | Guardar / cargar / borrar **patrones con nombre** (máx. 24). |
| RF-SEQ-52 | S | **Compartir por enlace**: patrón + sonidos codificados en el fragmento `#`; sin servidor. |
| RF-SEQ-53 | S | Al abrir un enlace compartido no se pisa el patrón propio: banner «Escuchar · Guardar copia · Descartar». |
| RF-SEQ-54 | C | Incluir los patrones en exportar/importar progreso (sección opcional `sequencer`). |
| RF-SEQ-55 | C | Exportar el loop a **WAV** (render offline, N vueltas). |

### 3.7 Curso

| ID | Prioridad | Requisito |
|---|---|---|
| RF-SEQ-60 | S | Nuevo bloque de lección `seq`: rejilla incrustada con un patrón inicial propio de la lección. |
| RF-SEQ-61 | S | Nuevos objetivos de reto sobre el patrón (§7.2), evaluados en vivo como los de parámetro. |
| RF-SEQ-62 | S | Nuevo módulo **m14 · Del sonido a la canción** (§7.3), en español e inglés. |
| RF-SEQ-63 | C | Bloque **«Replica el ritmo»**: suena un patrón objetivo y hay que reconstruirlo; puntuación por pasos acertados. |
| RF-SEQ-64 | C | **Modo canción**: hasta 4 patrones (A–D) y una cadena (p. ej. A A B A). |

---

## 4. Requisitos no funcionales

| ID | Requisito | Cómo se comprueba |
|---|---|---|
| RNF-SEQ-1 | **Timing exacto**: las notas se programan en el reloj de audio, nunca con `setTimeout` directo. | Test del planificador con reloj falso; escucha a 180 BPM. |
| RNF-SEQ-2 | Cada paso se programa **exactamente una vez**, con ticks irregulares (10–80 ms). | Test unitario (§9). |
| RNF-SEQ-3 | Si el planificador va con retraso, **descarta** pasos atrasados > 20 ms en vez de ametrallarlos. | Test unitario. |
| RNF-SEQ-4 | El tic del reloj viene de un **Worker** para no frenarse con la pestaña en segundo plano (comprobar en Safari y Firefox). | Manual. |
| RNF-SEQ-5 | Rendimiento: 4 pistas a 140 BPM con el kit por defecto sin cortes en un portátil medio; 120 BPM en un móvil de gama media. | Manual + panel Performance. |
| RNF-SEQ-6 | **Sin regresiones**: los 24 tests unitarios y las 21 comprobaciones E2E actuales siguen en verde; `svelte-check` con 0 errores. | CI local. |
| RNF-SEQ-7 | Sin dependencias nuevas; +25 KB de JS como máximo (≈ 8 KB gzip). | `bun run build`. |
| RNF-SEQ-8 | Todo dato cargado de un enlace o de `localStorage` se **sanea** (rangos, enums, longitud del nombre, sin NaN/Inf), igual que RNF-FIA-5. | Test unitario. |
| RNF-SEQ-9 | **Privacidad**: el patrón compartido nunca llega a Umami (ver §6.8). | Revisión + prueba en producción. |
| RNF-SEQ-10 | Accesible: rejilla operable con teclado, `aria-pressed`, etiquetas con pista/paso/nota, no solo color, `prefers-reduced-motion`. | Revisión + E2E. |

---

## 5. Modelo de datos

### 5.1 Tipos (`src/lib/sequencer/model.ts`)

```ts
import type { SynthParams } from '../audio/params';

export type ScaleId = 'penta-menor' | 'penta-mayor' | 'menor' | 'mayor' | 'cromatica';
export type StepState = 0 | 1 | 2; // apagado · encendido · acento

export interface SeqStep {
  state: StepState;
  /** Grado de la escala relativo a la tónica de la octava base (puede ser negativo). Ignorado en percusión. */
  degree: number;
}

export type TrackSoundSource =
  | { kind: 'factory'; presetId: string }
  | { kind: 'user'; presetId: string }
  | { kind: 'custom'; basedOn?: string }; // editado en el rack

export interface SeqTrack {
  name: string;               // nombre visible (por defecto, el del preset)
  kind: 'drum' | 'melodic';
  source: TrackSoundSource;   // de dónde vino el sonido (solo para la etiqueta)
  params: SynthParams;        // copia completa: el patrón no depende de que el preset siga existiendo
  drumNote: number;           // MIDI, solo percusión (por defecto `preset.note ?? 48`)
  octave: number;             // solo melódica: 2 = bajo, 4 = melodía
  steps: SeqStep[];           // siempre 16
  volume: number;             // 0..1, multiplica a `params.volume`
  mute: boolean;
  solo: boolean;
  gate: number;               // 0.1..1 de la duración del paso
  choke: boolean;
}

export interface SeqPattern {
  v: 1;
  name: string;               // máx. 40 caracteres
  bpm: number;                // 60..180
  swing: number;              // 0..0.5
  root: number;               // 0..11 (0 = Do, 9 = La)
  scale: ScaleId;
  tracks: [SeqTrack, SeqTrack, SeqTrack, SeqTrack];
}
```

### 5.2 Escalas y notas

```ts
export const SCALES: Record<ScaleId, number[]> = {
  'penta-menor': [0, 3, 5, 7, 10],
  'penta-mayor': [0, 2, 4, 7, 9],
  menor: [0, 2, 3, 5, 7, 8, 10],
  mayor: [0, 2, 4, 5, 7, 9, 11],
  cromatica: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
};

/** C4 = 60 → octava 4. */
export function degreeToMidi(degree: number, octave: number, root: number, scale: ScaleId): number {
  const s = SCALES[scale];
  const oct = Math.floor(degree / s.length);
  const idx = ((degree % s.length) + s.length) % s.length;
  return 12 * (octave + 1) + root + 12 * oct + s[idx];
}
```

Guardar **grados** y no notas MIDI hace que cambiar de escala transponga el patrón entero de forma musical:
pasar de La menor a La mayor es una lección en sí misma.

### 5.3 Tiempo

```
duración del paso  d = 60 / bpm / 4
instante del paso  t(n) = t_siguiente + (n impar ? swing · d : 0)      (n = 0..15)
fin de la nota     t(n) + gate · d
```

`t_siguiente` avanza **d** en cada paso (incremental). Así, cambiar el BPM con el loop sonando afecta a los pasos
siguientes sin saltos.

Velocity: paso normal **0,72** y acento **1,0**. 0,72 es el punto neutro de `buildVoice`
(`velCutoffScale = 1 + velToCutoff · (vel − 0,72)`): un paso normal suena como el preset y el acento abre el filtro
si el sonido tiene `velToCutoff` > 0. Eso conecta con el módulo de expresión.

### 5.4 Plantillas (pasos numerados 1–16)

| Plantilla | BPM | Kick | Caja | Bajo (grados) | Pista 4 |
|---|---|---|---|---|---|
| **Primer loop** (por defecto) | 112 | 1 5 9 13 | 5 13 | 3:0 · 7:0 · 11:1 · 15:−1 (La2 La2 Do3 Sol2) | Pluck: 1:0 · 4:2 · 7:1 · 11:0 (La4 Re5 Do5 La4) |
| Four on the floor | 124 | 1 5 9 13 | 5 13 | contratiempos 3 7 11 15 en grado 0 | vacía |
| Boom bap | 90 | 1 8 11 | 5 13 | vacío | vacía |
| Dembow | 98 | 1 5 9 13 | 4 7 12 15 | vacío | vacía |
| Vacío | 112 | — | — | — | — |

Kit por defecto: **Kick sintético**, **Caja de ruido**, **Bajo redondo** (octava 2) y **Pluck cristalino**
(octava 4). Escala: La · pentatónica menor.

### 5.5 Persistencia

Clave `timbre.sequencer.v1` (mismo prefijo que `timbre.presets.v1` y `timbre.progress.v1`):

```ts
interface PersistedSequencer {
  current: SeqPattern;                     // lo que hay en el Laboratorio
  saved: { id: string; createdAt: number; pattern: SeqPattern }[];   // máx. 24
  lessons: Record<string, SeqPattern>;     // patrón de cada bloque `seq` de lección, por id de bloque
  loops: Record<string, number>;           // vueltas completas escuchadas por espacio ('lab' o id de bloque)
}
```

Escritura con *debounce* de 300 ms. Lectura con saneado (RNF-SEQ-8).

### 5.6 Formato de enlace compartido

```
#/laboratorio/secuenciador?p=v1.<base64url(deflate-raw(json))>
```

- En el JSON, `params` de cada pista va como **diferencia** respecto a `DEFAULT_PARAMS` (igual que los `patch`
  de los presets). El patrón por defecto queda por debajo de ~1,5 KB de URL.
- Compresión con `CompressionStream('deflate-raw')`; si no existe, base64url sin comprimir (`v1u.`).
- Límite de 8 KB al decodificar; versión desconocida → aviso y no se carga nada.
- El fragmento `#` no viaja al servidor en las peticiones HTTP: sigue siendo 100 % local.

---

## 6. Arquitectura técnica

### 6.1 Grafo de audio

```
                    ┌──────────── SynthEngine (sin cambios de comportamiento) ───────────┐
 teclado/MIDI ──► voces del Lab ─► drive ─► dry/delay/reverb ─► master ─┐                │
                                                                        ▼                │
                                                    externalIn (nuevo) ─► limitador ─► analyser ─► salida
                                                        ▲                                │
                    └───────────────────────────────────┼────────────────────────────────┘
                                                        │
 SequencerEngine                                        │
   pista i: voces ─► drive(i) ─► fader(i) ─┬─► seqMaster ┘
                                          ├─► envío delay(i) ─► delay a tempo ─► seqMaster
                                          └─► envío reverb(i) ─► reverb propia ─► seqMaster
```

- El secuenciador entra **después** del master del Laboratorio y **antes** del limitador: el volumen general del
  rack no baja el loop, el limitador protege la suma y el **analyser ve la mezcla** (el espectro funciona solo).
- Tiene su **propio delay** (sincronizado: 3/16 = 0,75 tiempos, realimentación 0,35) y su **propia reverb**
  (segundo `ConvolverNode` con `makeImpulse`). Así los ajustes de FX del Laboratorio no cambian el loop y viceversa.
- `params.fx.drive`, `delayMix` y `reverbMix` del preset de cada pista se usan como drive y envíos de esa pista.
  `delayTime` y `delayFeedback` del preset se ignoran en el secuenciador (lo dice la interfaz).

### 6.2 Cambios en `src/lib/audio/engine.ts` (pequeños y sin cambiar el comportamiento actual)

1. `buildGraph()`: crear `externalIn` (`GainNode`) conectado al `limiter` y exponerlo con un getter.
2. Exportar `makeImpulse()` y `makeDriveCurve()`.
3. Extraer el bucle de actualización en caliente de `setParams()` a una función exportada
   `applyLiveParams(v: VoiceHandle, p: SynthParams, now: number, bendCents = 0)`. `setParams()` la llama igual que
   hoy (sigue saltándose las voces liberadas; el secuenciador decide por su cuenta).
4. `BuildVoiceOptions.skipSilent?: boolean`: si es `true`, no crea osciladores con nivel < 0,0001 (osc 2 o sub a
   cero son habituales en los presets) y omite la FM si el oscilador 1 no existe. Solo lo usa el secuenciador;
   las voces del Laboratorio siguen creando los tres osciladores para poder subir su nivel con la nota pulsada.

Nada más: `SynthEngine.noteOn/noteOff`, la polifonía de 10 voces y los renders offline no cambian.

### 6.3 `SequencerEngine` (`src/lib/audio/sequencer.ts`, sin Svelte)

```ts
export class SequencerEngine {
  constructor(opts: {
    engine: SynthEngine;
    getPattern: () => SeqPattern;
    onStep: (step: number, when: number) => void;   // para la UI
    onLoop: () => void;                              // vuelta completa
    onLate?: () => void;                             // va con retraso (aviso «dispositivo justo»)
  });
  start(): Promise<void>;
  stop(): void;
  get playing(): boolean;
  applyTrackParams(i: number, p: SynthParams): void; // edición en directo de la pista i
  setMix(i: number, mix: { volume: number; mute: boolean; solo: boolean }): void;
  audition(i: number, step: number): void;           // sonar un paso suelto
  dispose(): void;
}
```

**Reloj (lookahead clásico, «A Tale of Two Clocks»):**

- Un Worker (creado desde un `Blob`, sin archivo extra) envía un tic cada **25 ms**; si no se puede crear,
  `setInterval`.
- En cada tic se programan todos los pasos con `t < ctx.currentTime + 0,12 s`.
- Arranque: `t_siguiente = ctx.currentTime + 0,06`.
- Los cambios en la rejilla se oyen en el siguiente paso aún no programado (≤ 120 ms).
- Si un paso queda más de 20 ms atrás, se descarta y se avisa con `onLate` (máx. un aviso cada 10 s).

**Programar un paso (por cada pista audible):**

1. Nota: `drumNote` en percusión; `degreeToMidi(...)` en melódica.
2. Si `choke`, release rápido (`releaseVoice(v, t, true)`) de las voces de la pista que sigan sonando.
3. Máximo **4 voces por pista** y **16 en total**: si se pasa, release rápido de la más antigua.
4. `buildVoice(ctx, track.params, { note, velocity, startTime: t, destination: canal(i).input,
   prevFreq: glide > 0 ? canal(i).lastFreq : null, skipSilent: true })`. El glide funciona entre pasos (líneas
   *acid*).
5. `releaseVoice(v, t + gate · d)`.
6. Limpieza con el `onended` de la primera fuente → `disconnect` de sus nodos (sin `setTimeout`).

**Indicador del paso:** cola `{step, when}`; un `requestAnimationFrame` saca los pasos con
`when ≤ ctx.currentTime − (ctx.outputLatency ?? ctx.baseLatency ?? 0)` y llama a `onStep`.

**Edición en directo:** `applyTrackParams(i, p)` actualiza el `params` de la pista y llama a `applyLiveParams` en sus
voces con `stopAt > now`, aunque estén en release (cambiar el cutoff de una cola es inocuo y suena natural).

### 6.4 Store (`src/lib/stores/sequencer.svelte.ts`)

Estado con runes, como los demás stores:

```ts
class SequencerStore {
  pattern = $state<SeqPattern>(...);
  slot = $state<'lab' | string>('lab');   // 'lab' o id de bloque de lección
  playing = $state(false);
  step = $state(-1);                       // paso que suena (UI)
  selectedTrack = $state(0);
  selectedStep = $state<number | null>(null);
  editing = $state(false);                 // el rack edita la pista seleccionada
  saved = $state<SavedPattern[]>([]);
  incoming = $state<SeqPattern | null>(null); // patrón de un enlace compartido, sin aplicar
  // acciones: play/stop, cycleStep, setDegree, setBpm, setSwing, setScale, loadTemplate,
  // setTrackSound, editTrack, stopEditing, saveAs, load, remove, shareLink, openShared, useSlot
}
```

Al cambiar de espacio (`useSlot`) se guarda el patrón actual en su espacio y se carga el otro. Así un bloque de
lección no pisa el patrón del Laboratorio.

### 6.5 Integración con el sintetizador (`synth.svelte.ts`)

- Nuevo `editTarget = $state<null | { track: number }>(null)` y una copia `labBackup` de los parámetros.
- `sequencer.editTrack(i)`: guarda `labBackup = cloneParams(synth.params)`, carga `track.params` en el synth y fija
  `editTarget`.
- `synth.setParam()` (y por tanto knobs, gráficas y MIDI Learn) sigue igual y además avisa al secuenciador
  (`onParamsChange`) si hay `editTarget`. El secuenciador copia los parámetros en la pista (`source → custom`) y
  llama a `applyTrackParams`.
- `stopEditing()`: `synth.setAll(labBackup)`.
- Con `editTarget` activo, la cabecera del Laboratorio cambia el select de presets por la barra «Editando: pista N ·
  nombre» con **Guardar como preset** y **Dejar de editar**, para no mezclar los dos conceptos.
- Tocar el teclado mientras editas suena con el sonido de la pista (porque es el del synth): sirve para probarlo.

### 6.6 MIDI (`midi.svelte.ts`)

- Nuevo gancho `noteInterceptor?: (note, velocity, channel) => boolean`. `handleMessage` lo consulta antes de
  `synth.noteOn`; si devuelve `true`, la nota no toca el sintetizador. Hoy el canal se descarta (`data[0] & 0xf0`):
  hay que leerlo (`data[0] & 0x0f`) para los pads.
- Grabación por pasos (RF-SEQ-41): solo con la pestaña Secuenciador abierta y un paso melódico seleccionado.
- Pads (RF-SEQ-42): «Aprender pads» guarda 16 pares `(canal, nota)` en el mismo almacenamiento del mapeo MIDI. No se
  dan por supuestos los números de nota de ningún controlador.
- Los CC no cambian: los knobs editan la pista vía `synth.setParam`.

### 6.7 Navegación (`nav.svelte.ts`)

- `#/laboratorio/secuenciador` → `view = 'sandbox'`, `sandboxTab = 'seq'`.
- El parser descarta `?…` antes de partir por `/` y expone `query` para el `?p=` de los enlaces.

### 6.8 Analítica (Umami)

Eventos nuevos (sin texto escrito por la persona: ni nombres de patrón ni de preset propio):

| Evento | Cuándo | Propiedades |
|---|---|---|
| `secuenciador-play` | Primer ▶ de la visita (`unaVez`) | — |
| `secuenciador-plantilla` | Carga una plantilla | `plantilla` (id) |
| `secuenciador-sonido` | Cambia el sonido de una pista (`unaVez` por valor) | `preset` (id de fábrica, `propio` o `editado`) |
| `secuenciador-editar` | Primera vez que edita una pista en la visita (`unaVez`) | — |
| `secuenciador-patron-guardado` | Guarda un patrón con nombre | — |
| `secuenciador-compartido` | Copia un enlace | — |
| `secuenciador-compartido-abierto` | Abre un enlace compartido | — |
| `secuenciador-midi` | Primera grabación por pasos o pad de la visita (`unaVez`) | `modo` (`teclas`, `pads`) |

Embudo nuevo: Página `/#/laboratorio/secuenciador` → `secuenciador-play` → `secuenciador-editar` →
`secuenciador-patron-guardado` → `secuenciador-compartido`.

**Privacidad del enlace compartido:** `pagina()` en `analytics.ts` manda una página vista en cada `hashchange`.
Con un enlace `?p=…` eso podría mandar el patrón (incluido el nombre que escribió la persona) a Umami. Hay que:

1. En `pagina()`, mandar la URL **sin la query del fragmento** (`umami.track(props => ({ ...props, url: … }))`).
2. Comprobar en producción que la página vista inicial que manda el propio script tampoco incluye el fragmento.
3. Documentarlo en [11-eventos-umami](11-eventos-umami.md).

### 6.9 i18n

Todos los textos con `tr()` / `trf()` y su entrada en `EN` (`i18n.ts`). El módulo m14 tiene su versión en
`content/en/m14.ts`, como los demás.

---

## 7. Curso: aplicar lo aprendido

### 7.1 Bloque `seq`

```ts
export interface SeqBlock {
  t: 'seq';
  id: string;                         // espacio de patrón propio de la lección
  pattern: SeqPatternInit;            // patrón inicial (parcial; se completa con valores por defecto)
  tracks?: number[];                  // pistas visibles (p. ej. solo kick y caja en la primera lección)
  lockSounds?: boolean;               // sin selector de sonido (la lección decide)
}
```

Renderiza la misma rejilla (`SeqGrid`) en la columna de la lección, con su transporte. El `LabPanel` lateral sigue
igual y edita la pista seleccionada del bloque.

### 7.2 Objetivos nuevos (`Goal` en `content/types.ts`, evaluados en `content/goals.ts`)

```ts
| { kind: 'seq-steps';  block: string; track: number; on?: number[]; off?: number[]; min?: number; max?: number; label: string }
| { kind: 'seq-avoid';  block: string; track: number; other: number; min: number; label: string } // ≥ min pasos de `track` donde `other` calla
| { kind: 'seq-param';  block: string; track: number; path: string; op: 'gte' | 'lte' | 'between' | 'eq'; value?: number | string; min?: number; max?: number; label: string }
| { kind: 'seq-tempo';  block: string; min: number; max: number; label: string }
| { kind: 'seq-loops';  block: string; min: number; label: string }                            // vueltas escuchadas
| { kind: 'seq-own';    block: string; min: number; label: string }                            // pistas con sonido propio o editado
```

- `block` es el id del bloque `seq` de la lección, o `'lab'` para el patrón del Laboratorio (proyecto final).
- `GoalContext` gana `seqPattern(slot)` y `seqLoops(slot)`. `ChallengeBlock` no cambia: ya re-evalúa en vivo.
- `seq-param` reutiliza la lógica de `param` sobre `track.params`.
- Regla de contenido (como hoy): `content.test.ts` comprueba que **ningún objetivo se cumple con el patrón inicial**
  de su bloque.

### 7.3 Módulo m14 · Del sonido a la canción (propuesta)

| Lección | Qué aplica | Bloque `seq` inicial | Retos |
|---|---|---|---|
| **m14-l1 · El pulso** | Tiempo, compás, semicorcheas | Kick y caja vacíos, 90 BPM | Kick en 1 5 9 13 (`seq-steps on`) · Tempo entre 110 y 130 (`seq-tempo`) |
| **m14-l2 · Un hueco para cada sonido** | Filtros (m03), espectro (m02) | Kick + bajo en los mismos pasos; pluck con graves | Bajo en ≥ 3 pasos sin kick (`seq-avoid`) · Pluck con high-pass ≥ 200 Hz (`seq-param filter.type` + `filter.cutoff`, dos retos) mirando el espectro |
| **m14-l3 · La envolvente marca el groove** | Envolventes (m04), expresión (m06) | Bajo con sustain alto y release largo | Bajo *staccato*: `ampEnv.sustain` ≤ 0,2 · Acentos que abren el filtro: `velToCutoff` ≥ 0,5 en el bajo (y ponerle acentos) |
| **m14-l4 · Espacio y movimiento** | LFO (m05), efectos (m11) | Pluck seco, bajo sin glide | Delay a tempo en el pluck: `fx.delayMix` ≥ 0,25 · Glide en el bajo: `glide` ≥ 0,05 (línea *acid*) |
| **m14-l5 · Tu canción** | Todo, y el kit de m13 | Patrón del Laboratorio (`'lab'`) | ≥ 2 pistas con sonido propio o editado (`seq-own`) · Escucharla 4 vueltas (`seq-loops`) |

Cada lección lleva teoría breve, un quiz (p. ej. «¿Cuántas semicorcheas tiene un compás de 4/4?») y fuentes del
catálogo (`sources.ts`); las que falten se añaden al catálogo antes de citarlas (el test lo valida).

Añadir m14 cambia cifras que hoy están escritas a mano: «14 módulos / 58 lecciones / 60 quizzes / 43 retos» en
README, PRODUCT, doc 10 y el E2E («home: 14 módulos listados», «las 58 lecciones cargan»). Inicio no hace falta
tocarlo: calcula los totales con `MODULES.length` y `TOTAL_LESSONS`. Hay que actualizarlas en el mismo cambio.

### 7.4 «Replica el ritmo» (Could)

Bloque `seq-match`: suena un patrón objetivo de 1–2 pistas (sin mostrarlo); la persona lo reconstruye en la rejilla.
Puntuación = % de pasos acertados (encendido/apagado y acento). Umbral por defecto 85 %. Entrenamiento auditivo
con el mismo espíritu que las réplicas de sonido.

---

## 8. Fases y estimación

| Fase | Contenido | Requisitos | Tamaño aprox. | Tiempo |
|---|---|---|---|---|
| **1 · Núcleo jugable** | Cambios en `engine.ts`, modelo, `SequencerEngine`, store, rejilla escritorio + móvil, transporte, 4 pistas con presets de fábrica, escala, acentos, mute/solo/volumen, plantillas, persistencia del patrón actual, i18n, `secuenciador-play`, tests | RF-SEQ-1–3, 5, 10–13, 20–24, 50 · RNF-SEQ-1–3, 5–8, 10 | ~900 líneas | 1–2 días |
| **2 · Aplicar lo aprendido** | Editar pista con el rack, presets propios en pistas, guardar como preset, gate, choke, FX por pista, swing, patrones guardados, compartir por enlace (con el arreglo de privacidad), grabación por pasos, resto de eventos | RF-SEQ-4, 14–16, 25, 30–34, 40–41, 51–53 · RNF-SEQ-4, 9 | ~500 líneas | 1–2 días |
| **3 · Curso y extras** | Bloque `seq`, objetivos nuevos, m14 (ES + EN), tests de contenido; *Could*: pads, hi-hat, replica el ritmo, WAV, modo canción, export en progreso | RF-SEQ-17, 42, 54–55, 60–64 | ~400 líneas + contenido | 1–2 días + redacción |

### Criterios de terminado

- **Fase 1:** desde `#/laboratorio/secuenciador`, ▶ suena «Primer loop» en < 10 s; cambiar BPM sonando no da saltos;
  recargar conserva el patrón; móvil sin scroll horizontal; tests y E2E en verde.
- **Fase 2:** girar el knob de cutoff del MPK con la pista de bajo seleccionada abre el bajo del loop en directo y
  nada más; «Dejar de editar» devuelve el sonido anterior del Laboratorio; un enlace abierto en otra ventana suena
  igual y no pisa el patrón propio; en Umami no aparece ningún `?p=`.
- **Fase 3:** las 5 lecciones de m14 cargan sin errores; cada reto se cumple tocando la rejilla o el rack y ninguno
  se cumple al abrir la lección.

---

## 9. Pruebas

### Unitarias (Vitest)

- `model.test.ts`: `degreeToMidi` en las 5 escalas (incluidos grados negativos y > longitud); saneado de patrones
  corruptos (NaN, Infinity, BPM fuera de rango, escala desconocida, 15 o 17 pasos, nombre de 500 caracteres);
  ida y vuelta del códec de enlace (igualdad profunda) y tamaño del patrón por defecto.
- `sequencer.test.ts` con reloj falso y `schedule` simulado: a 120 BPM los pasos caen cada 0,125 s; swing 33 % retrasa
  0,04125 s los pasos 2, 4, 6… (n impar en base 0); con ticks irregulares de 10–80 ms durante 3 vueltas cada paso se programa **una vez**;
  cambiar el BPM a mitad no repite ni salta pasos; pasos con más de 20 ms de retraso se descartan.
- `goals.test.ts`: casos verdadero/falso de cada objetivo `seq-*`.
- `content.test.ts`: ningún objetivo `seq-*` se cumple con el patrón inicial de su bloque; todo `block` referido existe.

### E2E (`scripts/browser-check.mjs`)

1. `#/laboratorio/secuenciador` carga sin errores de consola.
2. ▶ → tras 1 s el analyser tiene señal (mismo método que la comprobación de «audio real al pulsar C4»).
3. Encender un paso → recargar → sigue encendido.
4. Móvil 390 px: sin scroll horizontal en el secuenciador.
5. Enlace compartido: generar, abrir en una página nueva, aparece el banner y ▶ suena.
6. `#/laboratorio` sigue igual (las comprobaciones actuales del Laboratorio pasan sin tocarlas).
7. Fase 3: en m14-l1, encender el kick en 1 5 9 13 marca el reto como superado.

---

## 10. Riesgos

| Riesgo | Mitigación |
|---|---|
| CPU en móvil: cada voz crea varios osciladores, filtros y ganancias | `skipSilent`, choke, máx. 4 voces por pista y 16 en total, aviso `onLate` con consejo concreto. |
| Editar la pista y el Laboratorio se pisan | Copia `labBackup`, barra «Editando…» en lugar del select de presets, restauración explícita. |
| El patrón compartido acaba en la analítica | Sanear la URL de las páginas vistas y comprobarlo en producción (§6.8). |
| Temporizadores frenados en segundo plano | Tic desde un Worker; si aun así va tarde, se descartan pasos en lugar de amontonarlos. |
| Safari / iOS | El audio solo arranca con gesto (▶ lo es); `CompressionStream` con alternativa sin comprimir; probar el Worker. |
| Retos que dependen de un estado global | Un espacio de patrón por bloque de lección (`slot`); el Laboratorio tiene el suyo. |
| PRODUCT.md dice que el secuenciador es un no-objetivo | Actualizar PRODUCT, README y doc 10 en la fase 1. |

---

## 11. Decisiones abiertas

1. **¿Pestaña dentro del Laboratorio (propuesta) o vista propia (`#/estudio`)?** La pestaña reutiliza el rack y el
   espectro sin duplicar nada.
2. **¿Módulo nuevo m14 (propuesta) o ampliar m13?** m14 deja limpio el proyecto final actual pero obliga a actualizar
   las cifras del curso.
3. **¿Añadir el preset «Hi-hat de ruido»?** Propuesta: sí (ruido, high-pass ~7 kHz, decay ~50 ms). Pasaríamos a 13
   presets de fábrica.
4. **¿Patrones en exportar/importar progreso?** Propuesta: sí, como sección opcional `sequencer`; `importJson`
   hoy solo lee `progress` e ignora el resto, así que los archivos antiguos y los nuevos siguen siendo compatibles.
5. **¿El loop sigue sonando al cambiar de vista?** Propuesta: no (RF-SEQ-5); evita audio sorpresa dentro de una
   lección.
6. **¿Delay a tempo fijo (3/16) o seleccionable?** Propuesta: fijo en la fase 1; selector 1/8 · 3/16 · 1/4 en la 2.

---

## 12. Archivos afectados

**Nuevos**

- `src/lib/sequencer/model.ts` — tipos, escalas, plantillas, saneado, códec de enlace.
- `src/lib/audio/sequencer.ts` — `SequencerEngine` (reloj, canales, FX, voces).
- `src/lib/stores/sequencer.svelte.ts` — estado, persistencia, slots, compartir.
- `src/lib/components/SeqGrid.svelte`, `SeqTransport.svelte`, `SeqTrackHeader.svelte`, `SeqNoteStrip.svelte`,
  `SeqBlock.svelte` (bloque de lección).
- `src/lib/content/modules/m14.ts`, `src/lib/content/en/m14.ts`.
- Tests: `src/lib/sequencer/model.test.ts`, `src/lib/audio/sequencer.test.ts`, `src/lib/content/goals.test.ts`.

**Modificados**

- `src/lib/audio/engine.ts` — §6.2.
- `src/lib/stores/synth.svelte.ts` — `editTarget`, `labBackup`, aviso de cambios.
- `src/lib/stores/midi.svelte.ts` — canal, `noteInterceptor`, pads.
- `src/lib/stores/nav.svelte.ts` — subruta y query.
- `src/views/Sandbox.svelte` — pestañas y barra «Editando…».
- `src/lib/content/types.ts`, `goals.ts`, `course.ts`, `content.test.ts` — bloque `seq`, objetivos, m14.
- `src/lib/components/BlockView.svelte`, `ChallengeBlock.svelte` — renderizar `seq` y pasar el contexto.
- `src/lib/analytics.ts` — URL saneada en `pagina()`.
- `src/lib/i18n.ts` — textos EN.
- `src/lib/presets.ts` — «Hi-hat de ruido» (si se decide).
- `src/lib/stores/progress.svelte.ts` — sección `sequencer` en export/import (si se decide).
- `scripts/browser-check.mjs` — §9.
- Docs: `README.md`, `PRODUCT.md`, `docs/01` (RF-SBX-3 → este doc), `docs/10`, `docs/11`.

---

## 13. Pendiente respecto a esta propuesta

- **Hecho:** fase 1 completa; fase 2 sin FX por pista, patrones con nombre, grabación por pasos, MIDI de pads y acciones de patrón; fase 3 con bloque `seq`, objetivos `seq-*`, m14 (ES + EN) y tests.
- **Falta:** FX por pista y selector de delay (RF-SEQ-16), patrones con nombre (RF-SEQ-51), grabación por pasos y pads (RF-SEQ-41/42), acciones de patrón (RF-SEQ-25), hi-hat (RF-SEQ-17), WAV, modo canción, «Replica el ritmo», `tracks`/`lockSounds` del bloque `seq`, y exportar patrones con el progreso.
- **Añadido fuera de la spec:** aviso sutil del último control MIDI movido (`MidiHud`).
- El nombre de la lección m14-l2 asume que las gráficas del espectro del rack están visibles; no se ha revisado la redacción con una persona real.
