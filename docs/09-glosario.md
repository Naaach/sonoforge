# 09 — Glosario (ES ↔ EN)

Términos de síntesis, audio y MIDI usados a lo largo de la aplicación. El equivalente en inglés se
indica para facilitar la consulta de fuentes y manuales.

---

## A

- **ADSR** — Envolvente con cuatro fases: *Attack*, *Decay*, *Sustain*, *Release*.
- **Afinación / Pitch** — Altura tonal de una nota, determinada por su frecuencia fundamental.
- **Amplitud (Amplitude)** — Magnitud de la oscilación de una onda; se percibe como volumen.
- **Analizador de espectro (Spectrum analyzer)** — Representación de la amplitud en función de la frecuencia.
- **Armónico (Harmonic)** — Componente de frecuencia múltiplo entero de la fundamental.
- **Attack** — Fase inicial de una envolvente (subida del sonido).
- **AudioWorklet** — Nodo de la Web Audio API que ejecuta procesado de audio en un hilo dedicado.
- **Auto-oscilación** — Cuando un filtro resonante se realimenta y oscila por sí solo.

## B

- **Band-pass** — Filtro que deja pasar una banda de frecuencias y atenúa el resto.
- **Band-stop / Notch** — Filtro que elimina una banda estrecha.
- **Biquad** — Filtro de segundo orden (base de los filtros de la Web Audio API).
- **Brillo (Brightness)** — Percepción de predominio de frecuencias agudas.

## C

- **CC (Control Change)** — Mensaje MIDI de control continuo (0–127), p. ej. un knob.
- **Centroide espectral (Spectral centroid)** — Frecuencia media ponderada del espectro; mide "brillo".
- **Chorus** — Efecto que duplica la señal con pequeñas variaciones de tiempo/afinación.
- **Corte / Cutoff** — Frecuencia a partir de la cual un filtro empieza a atenuar.
- **Cuadrada (Square wave)** — Onda con armónicos impares, timbre "hueco".

## D

- **dB (decibelio)** — Unidad logarítmica de relación de nivel/intensidad.
- **Decay** — Fase de una envolvente que cae desde el pico hasta el nivel de sustain.
- **Delay** — Efecto de eco (repetición retardada de la señal).
- **Detune** — Desviación fina de afinación entre voces/oscs (para unison/chorus).
- **Distorsión (Distortion)** — Saturación que añade armónicos y comprime la dinámica.

## E

- **Envolvente (Envelope)** — Variación de un parámetro a lo largo del tiempo (p. ej. ADSR).
- **Espectro (Spectrum)** — Descomposición de un sonido en sus frecuencias componentes.

## F

- **Fase (Phase)** — Posición de una onda dentro de su ciclo.
- **Filtro (Filter)** — Procesador que atenúa o realza determinadas frecuencias.
- **FM (Frequency Modulation)** — Síntesis que modula la frecuencia de un oscilador con otro.
- **Frecuencia (Frequency)** — Número de ciclos por segundo (Hz); determina el tono.
- **Fundamental** — La frecuencia más baja de un sonido armónico (define la nota).
- **FFT** — Transformada rápida de Fourier; algoritmo que calcula el espectro.

## G

- **Ganancia (Gain)** — Factor de amplificación de una señal.
- **Glide / Portamento** — Deslizamiento continuo de afinación entre notas.
- **Granular** — Síntesis que ensambla sonido a partir de fragmentos muy cortos ("granos").

## H

- **Hz (hercio)** — Ciclos por segundo; unidad de frecuencia.

## I

- **Inarmónico (Inharmonic)** — Parcial que no es múltiplo entero de la fundamental (timbre "metálico").
- **Índice de modulación (FM)** — Cantidad de desviación de frecuencia en síntesis FM.

## L

- **Latencia (Latency)** — Retardo entre una acción (tecla MIDI) y la respuesta audible.
- **Lead** — Sonido melódico protagonista, normalmente monofónico.
- **Legato** — Tocar notas conectadas sin re-trigger de la envolvente.
- **LFO (Low Frequency Oscillator)** — Oscilador lento usado para modular parámetros.

## M

- **Matriz de modulación (Mod matrix)** — Sistema que enruta fuentes de modulación a destinos.
- **MIDI** — Protocolo de comunicación entre instrumentos/controladores musicales.
- **Mod wheel** — Rueda de modulación (CC 1) que añade expresión (vibrato, etc.).
- **Monofónico / Polifónico** — Una nota a la vez / varias notas simultáneas.

## N

- **Nota (MIDI note)** — Valor 0–127 que representa una nota (60 = Do central, C4).
- **Notch** — Ver Band-stop.

## O

- **Oscilador (Oscillator)** — Generador de una forma de onda periódica.
- **Osciloscopio (Oscilloscope)** — Representación de la forma de onda en el dominio del tiempo.

## P

- **Pad** — Sonido sostenido y atmosférico, con ataque lento.
- **Parcial (Partial)** — Cualquier componente de frecuencia de un sonido (armónico o no).
- **Pitch bend** — Mensaje MIDI que desplaza la afinación de forma continua.
- **Pluck** — Sonido con ataque rápido y caída rápida (punteado).
- **Polifonía (Polyphony)** — Capacidad de sonar varias voces a la vez.
- **Preset / Patch** — Conjunto guardado de parámetros que define un sonido.
- **PWM (Pulse Width Modulation)** — Variación del ancho de pulso de una onda cuadrada.

## Q

- **Q / Resonancia (Resonance)** — Realce de la banda alrededor del cutoff de un filtro.

## R

- **Rampa (Ramp)** — Transición suave de un parámetro de audio para evitar artefactos.
- **Ratio (FM)** — Relación entre frecuencias de operadores en síntesis FM.
- **Release** — Fase final de una envolvente (caída tras soltar la nota).
- **Resonancia** — Ver Q.
- **Reverb** — Efecto que simula la reverberación de un espacio.
- **Ruido blanco / rosa (White/Pink noise)** — Señal aleatoria de espectro plano / caída de -3 dB/oct.

## S

- **Sample & Hold (S&H)** — Muestreo y retención de un valor (efecto "robot"/aleatorio escalonado).
- **Sierra (Sawtooth)** — Onda con todos los armónicos; timbre brillante.
- **Seno (Sine)** — Onda con un único armónico; timbre puro.
- **Slope / Pendiente** — Caída del filtro en dB por octava (12/24 dB/oct).
- **Sub-oscilador (Sub oscillator)** — Oscilador una octava por debajo para reforzar graves.
- **Sustain** — Nivel sostenido de una envolvente mientras se mantiene la nota.
- **Sustractiva (Subtractive synthesis)** — Síntesis que parte de un timbre rico y le resta con filtros.

## T

- **Timbre** — "Color" de un sonido, determinado por su espectro y dinámica.
- **Transposición (Transpose)** — Desplazamiento global de afinación en octavas/semitonos.
- **Triángulo (Triangle wave)** — Onda con armónicos impares suaves.

## U

- **Unison** — Varias voces tocando la misma nota con detune (engrosa el sonido).

## V

- **Velocidad (Velocity)** — Fuerza con la que se pulsa una tecla (0–127); suele mapearse a volumen/brillo.
- **Vibrato** — Modulación periódica de la afinación.
- **Voz (Voice)** — Una instancia de sonido del sintetizador (una nota activa).

## W

- **Wavetable** — Tabla de formas de onda que se pueden recorrer/morfar en el tiempo.
- **Web Audio API** — API del navegador para generar/procesar audio.
- **Web MIDI API** — API del navegador para comunicarse con dispositivos MIDI.
