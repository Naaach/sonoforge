# Promoción — textos listos y orden de lanzamiento

Enlace: https://sonoforge.nachodiaz.es · Imagen social: `/og.png` · Mide con Umami (ver `11-eventos-umami.md`).
Añade `?utm_source=…` solo si Umami lo recoge; si no, usa el referrer.

## Orden
1. Desplegar este commit y comprobar la vista previa en https://www.opengraph.xyz y en WhatsApp/Discord.
2. Dar de alta el sitio en Google Search Console y Bing Webmaster (sitemap: `/sitemap.xml`).
3. Show HN (martes–jueves, ~15:00 UTC) → responder comentarios las primeras 2 h.
4. Product Hunt (martes–jueves, 00:01 PT).
5. Reddit y Discord (leer normas antes; un solo sitio por día).
6. Vídeos cortos con la app (guiones abajo).

## Show HN (EN)
**Título:** Show HN: Sonoforge – learn sound synthesis in the browser (Web Audio + Web MIDI)

Hi HN. I built Sonoforge to learn synthesis by playing, not reading: 15 modules, 63 lessons, 53 challenges validated live, and "match this sound" exercises that compare your patch with the target using real spectral analysis.
There's also a 4-track × 16-step sequencer where each track uses a patch from your synth, and patterns are shared via the URL fragment (no server, no accounts).
It's all native Web Audio, runs client-side, and auto-maps knobs on MIDI keyboards (Akai MPK Mini out of the box; unknown keyboards get the first 8 CCs you move). Works without MIDI with the on-screen keyboard. Spanish/English. Cookieless analytics (Umami).
Feedback welcome, especially on the lesson order and the sequencer.
https://sonoforge.nachodiaz.es

## Product Hunt
**Tagline (≤60):** Aprende síntesis tocando: lecciones, retos y MIDI
**Descripción:** Laboratorio de síntesis en el navegador. 15 módulos, retos con validación en vivo, "replica el sonido" con análisis espectral y un secuenciador de 4 pistas. Gratis, sin cuentas. Con teclado MIDI o sin él.
**Primer comentario:** Lo hice porque aprender síntesis con vídeos no se te queda: aquí mueves el knob y ves/escuchas qué cambia. Cuéntame qué módulo echas en falta.

## Reddit (solo donde lo permitan; no pegar enlace sin contexto)
Enfoque: aportar valor y mencionar la herramienta al final o en el hilo semanal de promoción.
- r/synthesizers, r/edmproduction (sin autopromo en el feed: usar hilos permitidos), r/WeAreTheMusicMakers (hilo semanal), r/webaudio, r/musicprogramming, r/SideProject, r/spain y r/musicaelectronica si procede.
**Título ejemplo:** Hice una herramienta gratis para aprender síntesis tocando (Web Audio, sin cuentas) — busco feedback
**Cuerpo:** (versión corta del Show HN + 1 captura del secuenciador)

## Discord / foros en español
> Hola 👋 hice Sonoforge, un laboratorio gratis para aprender síntesis en el navegador: lecciones, retos y un secuenciador de 4 pistas. Funciona con teclado MIDI o sin él. Si lo probáis, me ayuda mucho cualquier feedback: https://sonoforge.nachodiaz.es

(Servidores objetivo: Laro Community y otros de producción musical; respetar su canal de proyectos/feedback.)

## Guiones de vídeo corto (30–45 s)
1. **«Replica este sonido en 1 minuto»** — abrir un reto de «replica el sonido», mover cutoff/ADSR, ver la puntuación subir. Cierre: «gratis en sonoforge.nachodiaz.es».
2. **«Haz un loop de dembow sin DAW»** — plantilla Dembow, cambiar escala, compartir por enlace.
3. **«Qué hace cada knob de tu MPK Mini»** — conectar MIDI, autoasignación de los 8 knobs.
Hashtags: #synthesis #sintetizador #produccionmusical #webaudio #akaimpkmini

## Backlinks y directorios (gratis)
Awesome-lists de Web Audio / music-tech en GitHub (PR), alternativeTo, Product Hunt, Indie Hackers, dev.to / Hashnode (post técnico: «Reloj de audio con lookahead desde un Worker»), Medium/Substack en español, Wikipedia-style listados de recursos educativos de música.
Añadir en GitHub: description, website y topics (`web-audio`, `synthesizer`, `music-education`, `midi`, `svelte`).
