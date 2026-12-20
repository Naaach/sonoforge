/**
 * Verificación end-to-end del build con Chrome headless (playwright-core).
 * Uso: node scripts/browser-check.mjs   (requiere el servidor en BASE_URL)
 */
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4173';
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '..', '.impeccable', 'review');
mkdirSync(outDir, { recursive: true });

const results = [];
const consoleErrors = [];
function ok(name, detail = '') {
  results.push({ name, status: 'ok', detail });
  console.log(`OK   ${name}${detail ? ' — ' + detail : ''}`);
}
function fail(name, detail = '') {
  results.push({ name, status: 'fail', detail });
  console.log(`FAIL ${name}${detail ? ' — ' + detail : ''}`);
}
async function step(name, fn) {
  try {
    const detail = await fn();
    ok(name, detail ?? '');
  } catch (err) {
    fail(name, err instanceof Error ? err.message : String(err));
  }
}

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox', '--disable-gpu']
});

const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
  locale: 'es-ES'
});
const page = await ctx.newPage();
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push('console: ' + msg.text());
});
page.on('pageerror', (err) => consoleErrors.push('pageerror: ' + err.message));

async function go(hash) {
  await page.evaluate((h) => {
    window.location.hash = h;
  }, hash);
  await page.waitForTimeout(450);
}
async function shot(name) {
  await page.screenshot({ path: join(outDir, name), fullPage: true });
}

// ---------------------------------------------------------------------------
// 1. Home
// ---------------------------------------------------------------------------
await page.goto(BASE + '/', { waitUntil: 'load' });
await page.waitForTimeout(900);

await step('home: título y hero', async () => {
  const title = await page.title();
  const h1 = (await page.locator('h1').first().textContent())?.trim() ?? '';
  if (!title.includes('Sonoforge')) throw new Error('title inesperado: ' + title);
  if (!h1.includes('El sonido se entiende')) throw new Error('h1 inesperado: ' + h1);
  return title;
});
await step('home: 15 módulos listados', async () => {
  const n = await page.locator('.module-row').count();
  if (n !== 15) throw new Error('module-row = ' + n);
  return `${n} módulos`;
});
await step('home: fuentes cargadas', async () => {
  const fonts = await page.evaluate(() =>
    document.fonts.check("20px 'Bricolage Grotesque Variable'") &&
    document.fonts.check("16px 'Archivo Variable'")
  );
  if (!fonts) throw new Error('fuentes no disponibles');
  return 'Bricolage + Archivo';
});
await shot('home.png');

await step('audio: pulsar C4 activa el sintetizador', async () => {
  const key = page.locator('button[aria-label="Tocar C4"]').first();
  const box = await key.boundingBox();
  if (!box) throw new Error('sin tecla C4 visible');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(600);
  const chip = await page.locator('.audio-chip').isVisible().catch(() => false);
  await page.screenshot({ path: join(outDir, 'home-audio.png'), fullPage: true });
  await page.mouse.up();
  await page.waitForTimeout(250);
  if (!chip) throw new Error('no apareció «Audio activo»');
  const prog = await page.evaluate(() => JSON.parse(localStorage.getItem('timbre.progress.v1') || '{}'));
  if (!prog.notesPlayed || prog.notesPlayed < 1) throw new Error('notesPlayed no aumentó');
  return `notesPlayed=${prog.notesPlayed}`;
});

// ---------------------------------------------------------------------------
// 2. Lección: reto, quiz, completar
// ---------------------------------------------------------------------------
await go('#/curso/m03-l1');
await page.waitForTimeout(700);

await step('lección: se carga el título y el laboratorio', async () => {
  const h1 = (await page.locator('h1').first().textContent())?.trim() ?? '';
  if (!h1.includes('¿Qué hace un filtro?')) throw new Error('h1 inesperado: ' + h1);
  const canvas = await page.locator('.lab-panel canvas').count();
  if (canvas < 1) throw new Error('sin canvas del osciloscopio');
  return `h1="${h1}", canvas=${canvas}`;
});

await step('reto: bajar Cutoff dispara «Conseguido»', async () => {
  const slider = page.getByRole('slider', { name: 'Cutoff' }).first();
  await slider.focus();
  await slider.press('Home');
  await page.waitForSelector('.challenge.met', { timeout: 3000 });
  const txt = await page.locator('.challenge.met').first().textContent();
  if (!txt?.includes('Conseguido')) throw new Error('sin texto Conseguido');
  return 'cutoff al mínimo → reto superado';
});
await shot('lesson.png');

await step('quiz: responder correctamente', async () => {
  const quiz = page.locator('.quiz').first();
  await quiz.locator('.quiz-opt').nth(1).click();
  await page.waitForSelector('.quiz.solved', { timeout: 2000 });
  return 'premisa resuelta';
});

await step('completar lección y persistir progreso', async () => {
  await page.getByRole('button', { name: 'Completar lección' }).click();
  await page.waitForTimeout(300);
  const prog = await page.evaluate(() => JSON.parse(localStorage.getItem('timbre.progress.v1') || '{}'));
  if (!prog.completed?.includes('m03-l1')) throw new Error('no se guardó completed');
  const chip = await page.locator('.chip-ok', { hasText: 'Lección completada' }).count();
  if (chip < 1) throw new Error('no se ve el chip de completada');
  return `completed=${prog.completed.length}`;
});

// ---------------------------------------------------------------------------
// 3. Réplica de sonido (OfflineAudioContext)
// ---------------------------------------------------------------------------
await go('#/curso/m03-l6');
await page.waitForTimeout(1400);

await step('réplica: evaluación espectral automática', async () => {
  await page.waitForSelector('.match .score-num', { timeout: 4000 });
  const scoreText = (await page.locator('.match .score-num').first().textContent()) ?? '';
  const n = Number(scoreText.replace(/[^0-9]/g, ''));
  if (!Number.isFinite(n) || n <= 0) throw new Error('puntuación no numérica: ' + scoreText);
  const items = await page.locator('.match .item').count();
  if (items !== 4) throw new Error('items = ' + items);
  return `score inicial ${n}% · ${items} features`;
});
await shot('lesson-match.png');

await step('réplica: botón «Escuchar objetivo» no lanza errores', async () => {
  await page.getByRole('button', { name: /Escuchar objetivo/ }).click();
  await page.waitForTimeout(600);
  const card = (await page.locator('.match-error').count()) > 0;
  if (card) throw new Error('aparió .match-error');
  return 'reproduciendo muestra offline';
});

await step('réplica: se supera ajustando el Cutoff (≥ umbral 86 %)', async () => {
  const slider = page.getByRole('slider', { name: 'Cutoff' }).first();
  await slider.focus();
  await slider.press('Home');
  for (let i = 0; i < 21; i++) await slider.press('ArrowUp');
  const cutoff = await slider.getAttribute('aria-valuenow');
  await page.waitForTimeout(1300);
  const scoreText = (await page.locator('.match .score-num').first().textContent()) ?? '';
  const n = Number(scoreText.replace(/[^0-9]/g, ''));
  if (n < 86) throw new Error(`score ${n}% con cutoff=${cutoff} Hz (umbral 86)`);
  const passed = await page.locator('.match.passed').count();
  if (passed < 1) throw new Error('la tarjeta no se marcó como superada');
  const prog = await page.evaluate(() => JSON.parse(localStorage.getItem('timbre.progress.v1') || '{}'));
  if ((prog.matches?.['match-3-1'] ?? 0) < 86) throw new Error('no se guardó el mejor score');
  await page.screenshot({ path: join(outDir, 'lesson-match-passed.png'), fullPage: true });
  return `cutoff=${cutoff} Hz · score ${n}%`;
});

// ---------------------------------------------------------------------------
// 4. Laboratorio
// ---------------------------------------------------------------------------
await go('#/laboratorio');
await page.waitForTimeout(600);

await step('laboratorio: 4 módulos, espectro y todos los controles', async () => {
  const modules = await page.locator('.module-card').count();
  const sides = await page.locator('.side-card').count();
  const sections = await page.locator('.workbench .synth-section').count();
  if (modules !== 4) throw new Error('module-card = ' + modules);
  if (sides !== 2) throw new Error('side-card = ' + sides);
  if (sections !== 9) throw new Error('synth-section = ' + sections);
  return `módulos=${modules}, paneles=${sides}, secciones=${sections}`;
});
await shot('sandbox.png');

await step('laboratorio: cargar preset «Bajo redondo»', async () => {
  await page.locator('.sb-select').selectOption('bajo-redondo');
  await page.waitForTimeout(300);
  const txt = (await page.locator('.workbench').textContent()) ?? '';
  if (!txt.includes('420 Hz')) throw new Error('no aparece 420 Hz (cutoff del bajo)');
  return 'cutoff = 420 Hz';
});

await step('espectro interactivo: arrastrar mueve el cutoff', async () => {
  const plot = page.locator('.side-plot canvas').first();
  const box = await plot.boundingBox();
  if (!box) throw new Error('sin canvas de espectro');
  const readCutoff = async () =>
    Number(await page.getByRole('slider', { name: 'Cutoff' }).first().getAttribute('aria-valuenow'));
  await page.mouse.click(box.x + box.width * 0.25, box.y + box.height * 0.5);
  await page.waitForTimeout(150);
  const low = await readCutoff();
  await page.mouse.click(box.x + box.width * 0.75, box.y + box.height * 0.5);
  await page.waitForTimeout(150);
  const high = await readCutoff();
  if (!(high > low)) throw new Error(`el cutoff no subió al arrastrar: ${low} → ${high}`);
  return `cutoff ${Math.round(low)} → ${Math.round(high)} Hz`;
});

await step('envolvente interactiva: el teclado ajusta el ataque', async () => {
  const handle = page.locator('svg.env [role="slider"][aria-label="Attack"]').first();
  await handle.focus();
  const before = Number(await handle.getAttribute('aria-valuenow'));
  await handle.press('ArrowRight');
  await page.waitForTimeout(120);
  const after = Number(await handle.getAttribute('aria-valuenow'));
  if (!(after > before)) throw new Error(`el ataque no subió: ${before} → ${after}`);
  return `attack ${before.toFixed(3)} → ${after.toFixed(3)} s`;
});

await step('laboratorio: guardar preset propio', async () => {
  await page.getByRole('button', { name: 'Guardar' }).first().click();
  const input = page.locator('#preset-name');
  await input.fill('Preset de prueba e2e');
  await page.getByRole('button', { name: 'Guardar preset' }).click();
  await page.waitForTimeout(400);
  const opts = await page.locator('.sb-select option').allTextContents();
  if (!opts.includes('Preset de prueba e2e')) throw new Error('preset no aparece en el selector');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('timbre.presets.v1') || '[]'));
  if (saved.length < 1) throw new Error('no se persistió en localStorage');
  return `presets=${saved.length}`;
});

await step('laboratorio: knobs accesibles por teclado', async () => {
  const slider = page.getByRole('slider', { name: 'Resonancia (Q)' }).first();
  await slider.scrollIntoViewIfNeeded();
  const before = await slider.getAttribute('aria-valuenow');
  await slider.focus();
  await slider.press('ArrowUp');
  const after = await slider.getAttribute('aria-valuenow');
  if (before === after) throw new Error('el valor no cambió con ArrowUp');
  return `${before} → ${after}`;
});

// ---------------------------------------------------------------------------
// 5. Progreso y ajustes
// ---------------------------------------------------------------------------
await go('#/progreso');
await page.waitForTimeout(400);
await shot('progress.png');
await step('progreso: refleja la actividad', async () => {
  const txt = (await page.locator('.pv-stats').textContent()) ?? '';
  if (!txt.includes('notas tocadas')) throw new Error('sin estadísticas');
  if (txt.includes('0 notas tocadas')) throw new Error('notas a 0');
  return txt.replace(/\s+/g, ' ').slice(0, 90);
});

await go('#/ajustes');
await page.waitForTimeout(300);
await shot('settings.png');
await step('ajustes: cambio a tema oscuro', async () => {
  await page.locator('button[aria-label="Cambiar a tema oscuro"]').click();
  await page.waitForTimeout(250);
  const theme = await page.evaluate(() => document.documentElement.dataset.theme);
  if (theme !== 'dark') throw new Error('theme=' + theme);
  return 'data-theme=dark';
});
await go('#/');
await page.waitForTimeout(500);
await shot('home-dark.png');
await step('tema oscuro: persiste al recargar', async () => {
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(500);
  const theme = await page.evaluate(() => document.documentElement.dataset.theme);
  if (theme !== 'dark') throw new Error('theme tras reload = ' + theme);
  return 'ok';
});
// volver a claro
await page.locator('button[aria-label="Cambiar a tema claro"]').click();

// ---------------------------------------------------------------------------
// 6. Todas las lecciones cargan sin errores
// ---------------------------------------------------------------------------
await step('las 63 lecciones cargan sin lanzar errores', async () => {
  const ids = await page.evaluate(async () => {
    return window.__TIMBRE_LESSON_IDS__ ?? null;
  });
  // No dependemos de globals: leemos los hrefs del mapa del curso.
  await go('#/curso');
  await page.waitForTimeout(300);
  const hrefs = await page.locator('.cm-lesson').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  // Algunos módulos están colapsados: abrimos todos los toggles.
  const toggles = page.locator('.cm-toggle');
  const n = await toggles.count();
  for (let i = 0; i < n; i++) {
    const btn = toggles.nth(i);
    const expanded = await btn.getAttribute('aria-expanded');
    if (expanded !== 'true') {
      await btn.click();
      await page.waitForTimeout(30);
    }
  }
  const all = await page.locator('.cm-lesson').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  if (all.length !== 63) throw new Error('lecciones enlazadas = ' + all.length);
  let count = 0;
  for (const href of all) {
    await go(href);
    await page.waitForSelector('h1', { timeout: 2500 });
    count++;
  }
  return `${count} lecciones cargadas`;
});

// ---------------------------------------------------------------------------
// 6b. Secuenciador (docs/12 §9)
// ---------------------------------------------------------------------------
await go('#/laboratorio/secuenciador');
await page.waitForTimeout(500);

await step('secuenciador: ▶ arranca y el paso actual avanza', async () => {
  await page.getByRole('button', { name: 'Reproducir' }).click();
  await page.waitForSelector('.cell.now', { timeout: 3000 });
  const a = await page.evaluate(() => [...document.querySelectorAll('#seq-0-0, .cell')].findIndex((c) => c.classList.contains('now')));
  await page.waitForTimeout(700);
  const b = await page.evaluate(() => [...document.querySelectorAll('.cell')].findIndex((c) => c.classList.contains('now')));
  if (a === b) throw new Error('el indicador no se mueve');
  await page.getByRole('button', { name: 'Parar' }).click();
  return `paso ${a} → ${b}`;
});

await step('secuenciador: un paso encendido sobrevive a recargar', async () => {
  const cell = page.locator('#seq-1-0');
  const before = await cell.getAttribute('aria-pressed');
  await cell.click();
  await page.waitForTimeout(500); // debounce de 300 ms
  await page.reload({ waitUntil: 'load' });
  await page.waitForSelector('#seq-1-0');
  const after = await page.locator('#seq-1-0').getAttribute('aria-pressed');
  if (before === after) throw new Error('no persistió');
});

await step('secuenciador: editar el sonido de una pista y volver', async () => {
  await page.getByRole('button', { name: 'Editar el sonido de la pista' }).click();
  await page.waitForSelector('.workbench');
  await page.getByRole('button', { name: 'Dejar de editar' }).click();
  await page.waitForTimeout(200);
  if (await page.locator('.workbench').count()) throw new Error('el rack sigue visible');
});

await step('secuenciador: enlace compartido → banner y ▶', async () => {
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  await page.getByRole('button', { name: 'Compartir' }).click();
  await page.waitForTimeout(300);
  const url = await page.evaluate(() => navigator.clipboard.readText());
  if (!url.includes('?p=v1')) throw new Error('enlace inesperado: ' + url.slice(0, 80));
  const p2 = await ctx.newPage();
  await p2.goto(url, { waitUntil: 'load' });
  await p2.waitForSelector('text=Guardar copia', { timeout: 5000 });
  await p2.getByRole('button', { name: 'Escuchar' }).click();
  await p2.waitForSelector('.cell.now', { timeout: 3000 });
  if (p2.url().includes('?p=')) throw new Error('la query sigue en la barra');
  await p2.close();
});

await step('secuenciador: el Laboratorio sigue igual', async () => {
  await go('#/laboratorio');
  await page.waitForSelector('.workbench');
});

// ---------------------------------------------------------------------------
// 7. Móvil
// ---------------------------------------------------------------------------
const mctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  locale: 'es-ES',
  isMobile: true,
  hasTouch: true
});
const mpage = await mctx.newPage();
mpage.on('pageerror', (err) => consoleErrors.push('mobile pageerror: ' + err.message));
await mpage.goto(BASE + '/', { waitUntil: 'load' });
await mpage.waitForTimeout(800);
await mpage.screenshot({ path: join(outDir, 'mobile-home.png'), fullPage: true });
const overflowHome = await mpage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
if (overflowHome > 1) fail('móvil home: sin scroll horizontal', 'overflow=' + overflowHome);
else ok('móvil home: sin scroll horizontal');

await mpage.evaluate(() => { window.location.hash = '#/laboratorio/secuenciador'; });
await mpage.waitForTimeout(600);
await mpage.screenshot({ path: join(outDir, 'mobile-seq.png'), fullPage: true });
const overflowSeq = await mpage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
if (overflowSeq > 1) fail('móvil secuenciador: sin scroll horizontal', 'overflow=' + overflowSeq);
else ok('móvil secuenciador: sin scroll horizontal');

await mpage.evaluate(() => { window.location.hash = '#/curso/m03-l4'; });
await mpage.waitForTimeout(600);
await mpage.screenshot({ path: join(outDir, 'mobile-lesson.png'), fullPage: true });
const overflowLesson = await mpage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
if (overflowLesson > 1) fail('móvil lección: sin scroll horizontal', 'overflow=' + overflowLesson);
else ok('móvil lección: sin scroll horizontal');

// ---------------------------------------------------------------------------
await browser.close();

writeFileSync(
  join(outDir, 'report.json'),
  JSON.stringify({ base: BASE, results, consoleErrors }, null, 2)
);

console.log('\n=== ERRORES DE CONSOLA/PÁGINA ===');
console.log(consoleErrors.length === 0 ? '(ninguno)' : consoleErrors.join('\n'));
const fails = results.filter((r) => r.status === 'fail');
console.log(`\nRESUMEN: ${results.filter((r) => r.status === 'ok').length} OK, ${fails.length} FAIL, ${consoleErrors.length} errores de consola`);
if (fails.length || consoleErrors.length) process.exitCode = 1;
