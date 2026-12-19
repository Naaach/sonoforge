<script lang="ts">
  import Ico from '../lib/components/Ico.svelte';
  import { modulesFor, lessonRefsFor, TOTAL_LESSONS, findLessonIn } from '../lib/content/course';
  import { locale } from '../lib/stores/locale.svelte';
  import { LOGO } from '../lib/ascii-logo';
  import { tr, trf } from '../lib/i18n';
  import { LEVEL_LABELS } from '../lib/content/types';
  import { progress } from '../lib/stores/progress.svelte';
  import { midi } from '../lib/stores/midi.svelte';
  import { synth } from '../lib/stores/synth.svelte';
  import { ASSIGNABLE_KNOBS } from '../lib/stores/midi.svelte';
  import Oscilloscope from '../lib/components/Oscilloscope.svelte';
  import Piano from '../lib/components/Piano.svelte';

  const MODULES = $derived(modulesFor(locale.locale));
  const LESSON_REFS = $derived(lessonRefsFor(locale.locale));
  const completedCount = $derived(progress.completed.length);
  const pct = $derived(TOTAL_LESSONS > 0 ? Math.round((completedCount / TOTAL_LESSONS) * 100) : 0);
  const firstTime = $derived(progress.completed.length === 0);

  const continueLesson = $derived.by(() => {
    if (progress.lastLessonId) {
      const ref = findLessonIn(locale.locale, progress.lastLessonId);
      if (ref && !progress.completed.includes(ref.lesson.id)) return ref;
    }
    return LESSON_REFS.find((r) => !progress.completed.includes(r.lesson.id)) ?? LESSON_REFS[0];
  });

  const KNOB_ROWS = $derived(
    Object.entries(midi.bindings)
      .map(([key, path]) => {
        const knob = ASSIGNABLE_KNOBS.find((k) => k.path === path);
        return { label: midi.labelForKey(key), cc: key.split(':')[1], target: tr(knob?.label ?? path) };
      })
      .sort((a, b) => Number(a.cc) - Number(b.cc))
  );

  async function connectMidi(): Promise<void> {
    await midi.enable();
  }
</script>

<div class="home">
  <section class="hero">
    <div class="hero-copy">
      <pre class="ascii-logo" aria-hidden="true">{LOGO}</pre>
      <h1 class="hero-title">{tr('El sonido se entiende cuando lo ves.')}</h1>
      <p class="hero-sub">
        {tr('Un laboratorio de síntesis en tu navegador. Conecta tu teclado MIDI y aprende construyendo: del primer oscilador a tu propio kit de sonidos.')}
      </p>
      <div class="hero-cta">
        <a
          class="btn btn-primary btn-lg"
          href={`#/curso/${continueLesson.lesson.id}`}
          data-ev="navegacion"
          data-ev-origen="portada"
          data-ev-destino="curso"
        >
          {completedCount > 0 ? tr('Seguir aprendiendo') : tr('Empezar el curso')}
          <Ico n="right" size={17} />
        </a>
        <a
          class="btn btn-secondary btn-lg"
          href="#/laboratorio"
          data-ev="navegacion"
          data-ev-origen="portada"
          data-ev-destino="laboratorio"
        >{tr('Abrir laboratorio')}</a>
      </div>
      <p class="hero-meta">
        {#if completedCount > 0}
          {trf('{done} de {total} lecciones completadas · {pct} %', { done: completedCount, total: TOTAL_LESSONS, pct })}
        {:else}
          {trf('{n} módulos · {total} lecciones · ejercicios con validación en vivo', { n: MODULES.length, total: TOTAL_LESSONS })}
        {/if}
      </p>
    </div>

    <div class="instrument" aria-label={tr('Sintetizador en vivo')}>
      <div class="inst-head">
        <span class="live-dot" class:on={synth.audioReady}></span>
        <span class="inst-title">{tr('Sintetizador en vivo')}</span>
        <span class="inst-meta mono">OSC → FILTRO → AMP</span>
      </div>
      <div class="inst-screen">
        <Oscilloscope height={138} />
      </div>
      <div class="inst-keys">
        <Piano start={60} count={13} height={86} />
      </div>
      <p class="inst-cap">{tr('Toca una tecla y mira la onda que genera el oscilador.')}</p>
    </div>
  </section>

  {#if firstTime}
    <section class="onboard" aria-label={tr('Primeros pasos')}>
      <div class="onboard-step">
        <span class="on-num mono">1</span>
        <div class="on-text">
          <strong>{tr('Conecta tu teclado')}</strong>
          <p>{tr('Por USB. La app lo detecta solo.')}</p>
        </div>
        {#if midi.connected}
          <span class="chip chip-ok"><Ico n="check" size={13} /> {tr('Listo')}</span>
        {:else}
          <button class="btn btn-secondary btn-sm" onclick={connectMidi} disabled={midi.status === 'requesting' || midi.status === 'unsupported'}>
            {midi.status === 'requesting' ? tr('Pidiendo permiso…') : tr('Conectar')}
          </button>
        {/if}
      </div>
      <div class="onboard-step">
        <span class="on-num mono" class:done={progress.notesPlayed > 0}>
          {#if progress.notesPlayed > 0}<Ico n="check" size={14} />{:else}2{/if}
        </span>
        <div class="on-text">
          <strong>{tr('Toca una nota')}</strong>
          <p>{tr('Con tu teclado MIDI o con el de arriba.')}</p>
        </div>
      </div>
      <div class="onboard-step">
        <span class="on-num mono">3</span>
        <div class="on-text">
          <strong>{tr('Empieza por los fundamentos')}</strong>
          <p>{tr('El módulo 0 te enseña a leer el sonido.')}</p>
        </div>
        <a class="btn btn-secondary btn-sm" href="#/curso/m00-l1">{tr('Ir')} <Ico n="right" size={14} /></a>
      </div>
    </section>
  {/if}

  <section class="path">
    <div class="section-head">
      <div>
        <h2>{tr('De cero a diseñar sonidos')}</h2>
        <p>{tr('Un recorrido de catorce módulos. Primero entiendes, luego tocas, luego compruebas.')}</p>
      </div>
      <a class="head-link" href="#/curso">{tr('Ver el curso completo')} <Ico n="right" size={15} /></a>
    </div>

    <div class="modules">
      {#each MODULES as mod (mod.id)}
        {@const done = mod.lessons.filter((l) => progress.completed.includes(l.id)).length}
        {@const target = (mod.lessons.find((l) => !progress.completed.includes(l.id)) ?? mod.lessons[0]).id}
        <a class="module-row" href={`#/curso/${target}`}>
          <span class="mod-num mono">{String(mod.n).padStart(2, '0')}</span>
          <span class="mod-main">
            <span class="mod-title">{mod.title}</span>
            <span class="mod-tag">{mod.tagline}</span>
          </span>
          <span class="mod-meta">
            <span class="chip chip-line">{tr(LEVEL_LABELS[mod.level])}</span>
            <span class="mod-count mono">{done}/{mod.lessons.length}</span>
          </span>
          <span class="mod-arrow"><Ico n="right" size={16} /></span>
        </a>
      {/each}
    </div>
  </section>

  <section class="method">
    <div class="method-head">
      <h2>{tr('Todo lo que escuchas, lo ves.')}</h2>
      <p>{tr('Ningún parámetro cambia a ciegas: cada gesto mueve una gráfica en tiempo real.')}</p>
    </div>
    <div class="method-grid">
      <div class="method-item">
        <span class="mnum mono">01</span>
        <h3>{tr('Toca')}</h3>
        <p>
          {tr('Con tu teclado por USB MIDI —velocidad, pitch bend, mod wheel, sustain y ocho knobs— o con el teclado virtual.')}
        </p>
      </div>
      <div class="method-item">
        <span class="mnum mono">02</span>
        <h3>{tr('Modela')}</h3>
        <p>
          {tr('Osciladores, filtro, envolventes, LFO, FM y efectos. Cada módulo añade una pieza y te explica qué hace.')}
        </p>
      </div>
      <div class="method-item">
        <span class="mnum mono">03</span>
        <h3>{tr('Comprueba')}</h3>
        <p>
          {tr('Retos con validación en vivo y ejercicios de «replica el sonido» que comparan tu timbre con el objetivo.')}
        </p>
      </div>
    </div>
  </section>

  <section class="akai">
    <div class="akai-copy">
      <h2>{tr('Hecho para tu teclado MIDI')}</h2>
      <p>
        {tr('Los ocho knobs llegan mapeados a los parámetros que más vas a usar. El joystick maneja el pitch bend y el vibrato; el sustain, el pedal. Funciona sin configurar con el Akai MPK Mini MK3 y el Novation Launchkey Mini; con cualquier otro teclado asignas los controles con MIDI Learn.')}
      </p>
      <div class="akai-actions">
        {#if midi.connected}
          <span class="chip chip-ok"><Ico n="check" size={13} /> {midi.deviceName}</span>
          <a class="btn btn-secondary btn-sm" href="#/ajustes">{tr('Configurar MIDI')}</a>
        {:else}
          <button class="btn btn-primary" onclick={connectMidi} disabled={midi.status === 'requesting' || midi.status === 'unsupported'}>
            <Ico n="usb" size={15} />
            {midi.status === 'requesting'
              ? tr('Pidiendo permiso…')
              : midi.status === 'denied'
                ? tr('Reintentar conexión')
                : tr('Conectar mi teclado')}
          </button>
          {#if midi.status === 'unsupported'}
            <span class="akai-warn">
              {tr('Tu navegador no tiene Web MIDI. Usa Chrome o Edge; mientras tanto, el teclado virtual funciona igual.')}
            </span>
          {/if}
        {/if}
      </div>
    </div>

    <div class="mapping card">
      {#each KNOB_ROWS as row (row.label)}
        <div class="map-row">
          <span class="map-ctl"><span class="mono map-cc">CC {row.cc}</span> {row.label}</span>
          <span class="map-arrow">→</span>
          <span class="map-dst">{row.target}</span>
        </div>
      {/each}
      {#if KNOB_ROWS.length === 0}
        <div class="map-row"><span class="map-ctl dim">{tr('Sin controles asignados todavía.')}</span></div>
      {/if}
      <div class="map-row map-extra">
        <span class="map-ctl">Joystick</span>
        <span class="map-arrow">→</span>
        <span class="map-dst">{tr('Pitch bend · Mod wheel (vibrato)')}</span>
      </div>
      <div class="map-row map-extra">
        <span class="map-ctl">{tr('Sustain pedal')}</span>
        <span class="map-arrow">→</span>
        <span class="map-dst">{tr('Sostenido (CC 64)')}</span>
      </div>
    </div>
  </section>

  <footer class="home-foot">
    {tr('Sonoforge · un laboratorio para aprender síntesis · fuentes citadas en cada lección')}
  </footer>
</div>

<style>
  .home {
    max-width: var(--content-max);
    margin: 0 auto;
    padding: 36px 32px 70px;
  }

  /* Hero ------------------------------------------------------------------ */

  .hero {
    display: grid;
    grid-template-columns: 1.05fr 0.95fr;
    gap: 48px;
    align-items: center;
    padding: 20px 0 44px;
  }

  .hero-title {
    font-size: clamp(34px, 4.4vw, 60px);
    line-height: 0.96;
    letter-spacing: -0.035em;
    font-weight: 600;
    max-width: 14ch;
  }

  .hero-sub {
    margin-top: 22px;
    font-size: 18px;
    line-height: 1.6;
    color: var(--ink-2);
    max-width: 46ch;
  }

  .hero-cta {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 28px;
  }

  .hero-cta a {
    text-decoration: none;
  }

  .hero-meta {
    margin-top: 20px;
    font-size: 12.5px;
    color: var(--ink-3);
    font-variant-numeric: tabular-nums;
  }

  .instrument {
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: 22px;
    padding: 16px 16px 14px;
    box-shadow: var(--shadow-2);
  }

  .inst-head {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
  }

  .live-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--line-strong);
    flex: none;
  }

  .live-dot.on {
    background: var(--ok);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--ok) 20%, transparent);
  }

  .inst-title {
    font-size: 13px;
    font-weight: 600;
  }

  .inst-meta {
    margin-left: auto;
    font-size: 10.5px;
    color: var(--ink-3);
    letter-spacing: 0.02em;
  }

  .inst-screen {
    background: var(--surface-2);
    border-radius: 14px;
    padding: 6px 6px 2px;
    overflow: hidden;
  }

  .inst-keys {
    margin-top: 12px;
  }

  .inst-cap {
    margin-top: 10px;
    font-size: 12px;
    color: var(--ink-3);
    text-align: center;
  }

  /* Onboarding ------------------------------------------------------------ */

  .onboard {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
    margin-bottom: 38px;
    padding: 12px;
    border: 1px solid var(--line);
    border-radius: 18px;
    background: var(--surface);
  }

  .onboard-step {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    min-width: 0;
  }

  .on-num {
    flex: none;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--surface-2);
    font-size: 12px;
    font-weight: 600;
    color: var(--ink-2);
  }

  .on-num.done {
    background: var(--ok-soft);
    color: var(--ok);
  }

  .on-text {
    flex: 1;
    min-width: 0;
  }

  .on-text strong {
    display: block;
    font-size: 13px;
    font-weight: 600;
    line-height: 1.3;
  }

  .on-text p {
    font-size: 11.5px;
    color: var(--ink-3);
    line-height: 1.4;
  }

  .onboard-step .btn {
    flex: none;
  }

  /* Módulos --------------------------------------------------------------- */

  .section-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 24px;
    flex-wrap: wrap;
    margin-bottom: 18px;
  }

  .section-head h2 {
    font-size: clamp(30px, 3.2vw, 42px);
    letter-spacing: -0.03em;
  }

  .section-head p {
    margin-top: 8px;
    font-size: 15.5px;
    color: var(--ink-2);
    max-width: 52ch;
    line-height: 1.5;
  }

  .head-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 13.5px;
    font-weight: 600;
    color: var(--accent);
    text-decoration: none;
    padding-bottom: 4px;
    white-space: nowrap;
  }

  .head-link:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .modules {
    display: flex;
    flex-direction: column;
    border-top: 1px solid var(--line);
  }

  .module-row {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr) auto 22px;
    gap: 10px 16px;
    align-items: center;
    padding: 14px 10px 14px 4px;
    border-bottom: 1px solid var(--line);
    text-decoration: none;
    color: inherit;
    border-radius: 4px;
    transition: background-color 0.14s ease;
  }

  .module-row:hover {
    background: var(--surface);
  }

  .mod-num {
    font-size: 13px;
    color: var(--ink-3);
    font-variant-numeric: tabular-nums;
  }

  .mod-main {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .mod-title {
    font-family: var(--font-display);
    font-size: 19px;
    font-weight: 600;
    letter-spacing: -0.015em;
    line-height: 1.2;
  }

  .mod-tag {
    font-size: 13px;
    color: var(--ink-2);
    line-height: 1.4;
  }

  .mod-meta {
    display: inline-flex;
    align-items: center;
    gap: 10px;
  }

  .mod-count {
    font-size: 12px;
    color: var(--ink-3);
    font-variant-numeric: tabular-nums;
    min-width: 34px;
    text-align: right;
  }

  .mod-arrow {
    color: var(--ink-3);
    display: inline-flex;
    transition: transform 0.16s ease;
  }

  .module-row:hover .mod-arrow {
    color: var(--accent);
    transform: translateX(2px);
  }

  /* Método ---------------------------------------------------------------- */

  .method {
    margin-top: 54px;
    padding: 40px 42px 42px;
    border-radius: 26px;
    background: var(--ink);
    color: var(--bg);
  }

  .method-head h2 {
    font-size: clamp(30px, 3.4vw, 46px);
    letter-spacing: -0.03em;
  }

  .method-head p {
    margin-top: 10px;
    font-size: 15.5px;
    line-height: 1.55;
    opacity: 0.72;
    max-width: 54ch;
  }

  .method-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 30px;
    margin-top: 34px;
  }

  .mnum {
    font-size: 11.5px;
    opacity: 0.55;
    letter-spacing: 0.04em;
  }

  .method-item h3 {
    font-size: 23px;
    margin-top: 8px;
    margin-bottom: 7px;
  }

  .method-item p {
    font-size: 14px;
    line-height: 1.6;
    opacity: 0.76;
  }

  /* Akai ------------------------------------------------------------------ */

  .akai {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 44px;
    align-items: start;
    margin-top: 54px;
  }

  .akai-copy h2 {
    font-size: clamp(28px, 3vw, 38px);
    letter-spacing: -0.03em;
  }

  .akai-copy p {
    margin-top: 12px;
    font-size: 15.5px;
    line-height: 1.62;
    color: var(--ink-2);
    max-width: 50ch;
  }

  .akai-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-top: 20px;
  }

  .akai-warn {
    flex-basis: 100%;
    font-size: 12.5px;
    color: var(--warn);
    line-height: 1.45;
  }

  .mapping {
    padding: 10px 18px;
    font-size: 13px;
  }

  .map-row {
    display: grid;
    grid-template-columns: 1fr 18px 1fr;
    gap: 8px;
    align-items: center;
    padding: 9px 0;
    border-bottom: 1px solid var(--line);
  }

  .map-row:last-child {
    border-bottom: 0;
  }

  .map-ctl {
    font-weight: 600;
    color: var(--ink);
    display: inline-flex;
    align-items: center;
    gap: 7px;
  }

  .map-cc {
    font-size: 10px;
    font-weight: 500;
    color: var(--ink-3);
    background: var(--surface-2);
    border-radius: 5px;
    padding: 1px 4px;
  }

  .map-arrow {
    color: var(--ink-3);
    text-align: center;
  }

  .map-dst {
    color: var(--ink-2);
  }

  .map-extra .map-ctl {
    color: var(--ink-2);
    font-weight: 500;
  }

  .home-foot {
    margin-top: 54px;
    padding-top: 20px;
    border-top: 1px solid var(--line);
    font-size: 12.5px;
    color: var(--ink-3);
  }

  /* Responsive ------------------------------------------------------------ */

  @media (max-width: 1080px) {
    .hero {
      gap: 32px;
    }
  }

  @media (max-width: 940px) {
    .hero {
      grid-template-columns: 1fr;
      gap: 32px;
      padding-top: 8px;
    }

    .hero-title {
      max-width: 16ch;
    }

    .onboard {
      grid-template-columns: 1fr;
    }

    .method-grid {
      grid-template-columns: 1fr;
      gap: 22px;
    }

    .akai {
      grid-template-columns: 1fr;
      gap: 26px;
    }
  }

  @media (max-width: 640px) {
    .home {
      padding: 22px 16px 56px;
    }

    .module-row {
      grid-template-columns: 32px minmax(0, 1fr) auto;
    }

    .mod-arrow {
      display: none;
    }

    .mod-meta .chip {
      display: none;
    }

    .method {
      padding: 28px 22px 30px;
      border-radius: 20px;
    }
  }
</style>
