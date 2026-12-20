# PRODUCT — Sonoforge

## Qué es

**Sonoforge** es un laboratorio de síntesis de sonido en el navegador para aprender **de 0 a héroe**, usando el
**Akai MPK Mini MK3** (o el teclado virtual) como instrumento. Escuchas, tocas, ves y compruebas.

- **Nombre:** Sonoforge.
- **Tagline:** «El sonido se entiende cuando lo ves.»
- **Idioma:** español.
- **Estado:** v0.1 funcional (spec en `docs/`, notas de implementación en `docs/10-*`).

## Para quién

- **Novato curioso** con un MPK Mini MK3: quiere empezar sin perderse.
- **Músico/productor** que usa presets y quiere aprender a construirlos.
- **Estudiante de audio** que busca base conceptual rigurosa y práctica.
- **Aficionado técnico** interesado en osciladores, filtros, espectro.

## Trabajo a realizar (jobs)

1. Entender qué es el sonido y cómo leerlo (onda, espectro, amplitud).
2. Aprender cada bloque de la síntesis manipulándolo con un instrumento real.
3. Practicar con retos que validen lo aprendido y con réplicas de sonidos.
4. Diseñar un kit propio de sonidos y guardarlo.

## Principios de producto

- **Todo lo que se escucha se ve.** Cada cambio tiene representación gráfica simultánea.
- **Aprender haciendo.** Teoría breve → interacción → comprobación.
- **Información contrastada.** Cada lección cita fuentes (Roads, Puckette, Smith, Reid/SOS, Ableton, Chowning, W3C…).
- **Privacidad por diseño.** 100 % local, sin cuentas ni servidores ni rastreadores.
- **Tu instrumento manda.** El MPK Mini MK3 está integrado por USB MIDI desde el primer minuto.

## Qué incluye hoy (resumen factual)

- Sintetizador Web Audio de 10 voces: 2 osc + sub + ruido + FM; filtro LP/HP/BP/Notch (Q, 12/24 dB);
  ADSR de amplitud y de filtro; LFO a afinación/filtro/amplitud; glide; velocity→volumen/filtro; pitch bend;
  mod wheel (vibrato); sustain; delay, reverb por convolución y drive; limitador.
- MIDI: Web MIDI, mapeo por defecto del MPK (knobs CC 70–77 → Cutoff, Resonancia, Attack, Release,
  Env→filtro, LFO rate, LFO depth, Volumen), MIDI Learn, mapeo persistente.
- Visualización: osciloscopio, espectro logarítmico, curva de filtro real, envolvente ADSR (amp/filtro),
  teclado iluminado por notas.
- Curso: 15 módulos, 63 lecciones (284 min), 65 quizzes, 53 retos, 3 réplicas con análisis espectral,
  12 presets de fábrica.
- Progreso local: lecciones, quizzes, retos, mejores puntuaciones, racha, 11 logros, export/import,
  presets propios, tema claro/oscuro.

## No-objetivos (v0.1)

- DAW, grabación de audio/MIDI o más de 4 pistas × 16 pasos (el secuenciador por pasos sí existe: [docs/12](docs/12-secuenciador.md)).
- Edición de samples / motor granular / wavetable (módulo 10 conceptual).
- Cuentas, backend, sincronización, multijugador.
- Plugins VST/AU; app móvil nativa (la web es responsive).
- PWA offline.

## Restricciones y verdad operativa

- Requiere navegador Chromium (Chrome/Edge) para Web MIDI; Safari/Firefox tienen teclado virtual y el resto.
- El audio exige un gesto del usuario para arrancar (política del navegador).
- Todo dato vive en `localStorage` del navegador; exportar/importar es la única copia.
- Sin afirmaciones de marcas externas; las fuentes se citan y enlazan.
- Los datos numéricos mostrados son reales del motor (no maquetas).

## Voz y tono

Castellano directo y cercano, sin infantilizar ni exagerar. Segunda persona motivadora pero precisa:
«Baja el Cutoff a 500 Hz y toca», «Mira cómo se llena el espectro». Sin promesas vacías en la interfaz.
Los errores dicen qué pasó y cómo seguir.

## Éxito

- Un usuario novel conecta su teclado, toca una nota y ve el osciloscopio en menos de un minuto.
- Completa el módulo 0 y sabe explicar frecuencia/amplitud/timbre.
- Supera una réplica de sonido (p. ej. baja el cutoff a ~529 Hz → 99 % de similitud con el objetivo).
- Vuelve y ve su progreso al recargar; puede exportarlo.
