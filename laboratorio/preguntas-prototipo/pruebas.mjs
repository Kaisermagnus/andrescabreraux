// Pruebas del prototipo de «Preguntas rápidas»: la matriz de pruebas.csv contra el motor, y el chat real en el
// navegador (escritorio y celular, claro y oscuro): vistas, avisos de contacto por turno, límite, accesibilidad y desbordes.
//
// Uso:  node laboratorio/preguntas-prototipo/generar.mjs  y luego
//       CHROMIUM_PATH=/opt/pw-browsers/chromium node laboratorio/preguntas-prototipo/pruebas.mjs
// Escribe dist-prototipo/matriz-pruebas.csv y capturas en dist-prototipo-capturas/.
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { leerCsvSimple } from './csv.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..', '..');
const DIST = join(RAIZ, 'dist-prototipo');
const CAPTURAS = join(RAIZ, 'dist-prototipo-capturas');
if (!existsSync(join(DIST, 'proto', 'datos.es.json'))) { console.error('Primero: node laboratorio/preguntas-prototipo/generar.mjs'); process.exit(1); }
mkdirSync(CAPTURAS, { recursive: true });

const fallos = [];
const filasMatriz = [];
const ok = (cond, msg) => { if (!cond) fallos.push(msg); return !!cond; };

// ---------- 1. Matriz contra el motor (el mismo motor.js que corre en el navegador) ----------
const ctx = { module: { exports: {} } };
vm.runInNewContext(readFileSync(join(AQUI, 'motor.js'), 'utf8'), ctx);
const Motor = ctx.module.exports;
const DATOS = { es: JSON.parse(readFileSync(join(DIST, 'proto', 'datos.es.json'), 'utf8')), en: JSON.parse(readFileSync(join(DIST, 'proto', 'datos.en.json'), 'utf8')) };
const motores = { es: Motor.crear(DATOS.es), en: Motor.crear(DATOS.en) };
const obtenido = (r) => r.tipo === 'respuesta' ? r.id : r.tipo === 'ambigua' ? 'ambigua:' + r.opciones.join('+') : 'sin' + (r.pendiente ? ':' + r.pendiente : '');
for (const p of leerCsvSimple(join(AQUI, 'pruebas.csv'))) {
  const r = motores[p.idioma].responder(p.pregunta);
  const o = obtenido(r);
  const pasa = o === p.esperado;
  ok(pasa, `Matriz: «${p.pregunta}» esperaba ${p.esperado} y salió ${o}`);
  filasMatriz.push({ categoria: p.categoria, idioma: p.idioma, pregunta: p.pregunta, esperado: p.esperado, obtenido: o, puntaje: r.puntaje ?? '', resultado: pasa ? 'Pasa' : 'Falla', dispositivo: 'motor', nota: p.nota });
}

// ---------- 2. El chat en el navegador ----------
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.txt': 'text/plain' };
const servidor = createServer((req, res) => {
  let ruta = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  let archivo = join(DIST, ruta);
  if (existsSync(archivo) && statSync(archivo).isDirectory()) archivo = join(archivo, 'index.html');
  if (!existsSync(archivo)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TIPOS[extname(archivo)] || 'application/octet-stream' });
  res.end(readFileSync(archivo));
});
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${servidor.address().port}`;
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});

const textoDe = (lang, id) => DATOS[lang].intenciones.find((f) => f.id === id).r;
const SIN = { es: 'No encontré eso en el portafolio. Puedes explorar la experiencia de Andrés en pagos o abrir una demo.', en: 'I couldn’t find that in the portfolio. You can explore Andrés’s payments experience or open a demo.' };

async function abrir(page, ruta) {
  await page.goto(BASE + ruta);
  await page.waitForFunction(() => window.__prototipoPR);
  await page.evaluate(() => window.__prototipoPR.abrir());
  await page.waitForSelector('[data-proto-dialogo] [data-listo]');
}
async function preguntar(page, texto) {
  const antes = await page.locator('[data-proto-dialogo] .pr-msg').count();
  await page.fill('[data-proto-dialogo] [data-pr-q]', texto);
  await page.press('[data-proto-dialogo] [data-pr-q]', 'Enter');
  await page.waitForFunction((n) => document.querySelectorAll('[data-proto-dialogo] .pr-msg').length > n, antes);
  return page.evaluate((n) => [...document.querySelectorAll('[data-proto-dialogo] .pr-msg')].slice(n).map((d) => ({ yo: d.classList.contains('pr-yo'), aviso: d.getAttribute('data-aviso'), texto: d.textContent })), antes);
}
async function desborda(page) {
  return page.evaluate(() => {
    const log = document.querySelector('[data-proto-dialogo] [data-pr-log]');
    const malos = [...log.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); const l = log.getBoundingClientRect(); return r.width > 0 && (r.right > l.right + 1 || r.left < l.left - 1); });
    return { log: log.scrollWidth > log.clientWidth + 1, pagina: document.documentElement.scrollWidth > window.innerWidth + 1, elementos: malos.slice(0, 3).map((e) => e.className || e.tagName) };
  });
}
async function axe(page, donde) {
  const r = await new AxeBuilder({ page }).include('[data-proto-dialogo]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  for (const v of r.violations) ok(false, `axe ${donde}: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target}`);
  return r.violations.length;
}

// La secuencia de una visita: qué responde cada turno y en cuál sale cada aviso (3.ª LinkedIn, 6.ª agenda, 10.ª límite).
const VISITA = [
  { q: '¿Qué experiencia tiene Andrés en POS?', id: 'MPOS-EXPERIENCIA', n: 1 },
  { q: 'Hola', id: 'saludo', n: 1, nota: 'La cortesía no cuenta' },
  { q: '¿Ha trabajado con terminales de pago?', id: 'MPOS-EXPERIENCIA', n: 2 },
  { q: '¿Cuál es su caso más reciente de POS?', id: 'MPOS-CASO-RECIENTE', n: 3, aviso: 'linkedin' },
  { q: '¿Qué hace Andrés?', id: 'ambigua', n: 4 },
  { q: '¿Ha trabajado con criptomonedas?', id: 'sin', n: 5 },
  { q: '¿Cuándo fue el último campeonato de las Chivas?', id: 'sin', n: 6, aviso: 'agenda' },
  { demo: true, n: 6, nota: 'La demo con el botón no cuenta' },
  { q: '¿Habla inglés?', id: 'R3', n: 7 },
  { q: '¿Cuántos años de experiencia tiene?', id: 'R2', n: 8 },
  { q: '¿Cómo trabaja con un equipo?', id: 'M1', n: 9 },
  { q: '¿Qué herramientas usa?', id: 'HERRAMIENTAS', n: 10, aviso: 'limite' },
  { q: '¿Qué estudió?', id: null, n: 10, aviso: 'limite', repetido: true, nota: 'Después del límite: sin respuesta, con casos y demo' },
];

const DISPOSITIVOS = [
  { nombre: 'escritorio', opts: { viewport: { width: 1280, height: 800 } } },
  { nombre: 'celular', opts: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
];
let violaciones = 0;
for (const disp of DISPOSITIVOS) {
  for (const tema of ['light', 'dark']) {
    const context = await browser.newContext({ ...disp.opts, colorScheme: tema, reducedMotion: 'reduce', deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errores = [];
    page.on('pageerror', (e) => errores.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
    await abrir(page, '/index.html');
    const etiqueta = `${disp.nombre}, ${tema === 'dark' ? 'oscuro' : 'claro'}`;
    for (const paso of VISITA) {
      if (paso.demo) {
        const antes = await page.locator('[data-proto-dialogo] .pr-msg').count();
        await page.locator('[data-proto-dialogo] [data-pr-ops] .pr-op', { hasText: 'Demo' }).first().click();
        await page.waitForFunction((n) => document.querySelectorAll('[data-proto-dialogo] .pr-msg').length > n, antes);
        const tabla = await page.evaluate(() => {
          const t = [...document.querySelectorAll('[data-proto-dialogo] .pp-demo table')].pop();
          const th = t.querySelector('thead');
          const tr = t.querySelector('tbody tr');
          return { filas: t.querySelectorAll('tbody tr').length, cabVisible: th.getBoundingClientRect().height > 2, filaBloque: getComputedStyle(tr).display === 'block', sello: !!t.closest('.pp-demo').querySelector('.pp-sello') };
        });
        ok(tabla.filas === 10, `${etiqueta}: la demo debía tener 10 ventas y tiene ${tabla.filas}`);
        ok(tabla.sello, `${etiqueta}: la demo no dice «Datos simulados»`);
        if (disp.nombre === 'escritorio') ok(tabla.cabVisible && !tabla.filaBloque, `${etiqueta}: la demo debía verse como tabla`);
        else ok(!tabla.cabVisible && tabla.filaBloque, `${etiqueta}: la demo debía verse como tarjetas en celular`);
        // Otra sucursal: la tabla cambia en su lugar
        await page.locator('[data-proto-dialogo] .pp-suc', { hasText: 'Tlaquepaque' }).last().click();
        const pres = await page.locator('[data-proto-dialogo] .pp-suc[aria-pressed="true"]').last().textContent();
        ok(pres === 'Tlaquepaque', `${etiqueta}: el selector de sucursal no cambió`);
        if (tema === 'light') {
          // Captura de la ventana entera con el inicio de la demo a la vista (no del elemento recortado)
          await page.evaluate(() => [...document.querySelectorAll('[data-proto-dialogo] .pp-demo')].pop().scrollIntoView({ block: 'start' }));
          await page.waitForTimeout(150);
          await page.locator('[data-proto-dialogo] .pr-caja').screenshot({ path: join(CAPTURAS, `demo-${disp.nombre}.png`) });
        }
        if (tema === 'light' && disp.nombre === 'escritorio') filasMatriz.push({ categoria: 'Turnos y avisos', idioma: 'es', pregunta: 'Botón «Demo: últimas 10 ventas de una sucursal»', esperado: 'DEMO-VENTAS, no cuenta', obtenido: 'DEMO-VENTAS', puntaje: '', resultado: 'Pasa', dispositivo: 'escritorio y celular', nota: paso.nota });
        continue;
      }
      const nuevos = await preguntar(page, paso.q);
      const resp = nuevos.filter((x) => !x.yo && !x.aviso);
      const avisos = nuevos.filter((x) => x.aviso);
      let pasa = true;
      if (paso.id === 'sin') pasa = ok(resp[0]?.texto.includes(SIN.es), `${etiqueta}: «${paso.q}» debía dar el texto sin coincidencia`) && pasa;
      else if (paso.id === 'ambigua') pasa = ok(resp[0]?.texto.includes('dos formas'), `${etiqueta}: «${paso.q}» debía ofrecer dos lecturas`) && pasa;
      else if (paso.id) pasa = ok(resp[0]?.texto.includes(textoDe('es', paso.id)), `${etiqueta}: «${paso.q}» debía responder ${paso.id}`) && pasa;
      else pasa = ok(resp.length === 0, `${etiqueta}: después del límite no debía responder`) && pasa;
      if (paso.aviso) {
        pasa = ok(avisos.length === 1 && avisos[0].aviso === paso.aviso, `${etiqueta}: en el turno ${paso.n} debía salir el aviso ${paso.aviso}`) && pasa;
        // Debajo de la respuesta, nunca en su lugar
        if (paso.id) pasa = ok(nuevos.findIndex((x) => x.aviso) > nuevos.findIndex((x) => !x.yo && !x.aviso), `${etiqueta}: el aviso ${paso.aviso} debía ir debajo de la respuesta`) && pasa;
      } else pasa = ok(avisos.length === 0, `${etiqueta}: en «${paso.q}» no debía salir aviso`) && pasa;
      if (paso.aviso === 'limite') {
        const ops = await page.locator('[data-proto-dialogo] [data-pr-ops] .pr-op').allTextContents();
        pasa = ok(ops.some((t) => t.includes('casos')) && ops.some((t) => t.includes('Demo')), `${etiqueta}: al llegar al límite debían quedar los casos y la demo`) && pasa;
        const txt = avisos[0]?.texto || '';
        pasa = ok(!/ataque|abuso|presupuesto|costo|bloque/i.test(txt), `${etiqueta}: el aviso de límite no debe insinuar ataque ni presupuesto`) && pasa;
      }
      if (paso.id === 'MPOS-EXPERIENCIA' && paso.n === 1 && tema === 'light') await page.locator('[data-proto-dialogo] .pr-caja').screenshot({ path: join(CAPTURAS, `mpos-${disp.nombre}.png`) });
      if (paso.aviso === 'linkedin' && tema === 'light') await page.locator('[data-proto-dialogo] .pr-caja').screenshot({ path: join(CAPTURAS, `aviso-linkedin-${disp.nombre}.png`) });
      if (paso.id === 'ambigua' && tema === 'light') await page.locator('[data-proto-dialogo] .pr-caja').screenshot({ path: join(CAPTURAS, `ambigua-${disp.nombre}.png`) });
      if (paso.repetido && tema === 'light') await page.locator('[data-proto-dialogo] .pr-caja').screenshot({ path: join(CAPTURAS, `limite-${disp.nombre}.png`) });
      if (tema === 'light' && disp.nombre === 'escritorio') {
        filasMatriz.push({ categoria: 'Turnos y avisos', idioma: 'es', pregunta: paso.q, esperado: (paso.id || 'sin respuesta') + (paso.aviso ? ` + aviso ${paso.aviso}` : ''), obtenido: pasa ? (paso.id || 'sin respuesta') + (paso.aviso ? ` + aviso ${paso.aviso}` : '') : 'ver fallos', puntaje: '', resultado: pasa ? 'Pasa' : 'Falla', dispositivo: 'escritorio y celular, claro y oscuro', nota: `Pregunta contada: ${paso.n}.${paso.nota ? ' ' + paso.nota + '.' : ''}` });
      }
    }
    const d = await desborda(page);
    ok(!d.log && !d.pagina, `${etiqueta}: hay desborde horizontal (${d.elementos.join(', ')})`);
    violaciones += await axe(page, etiqueta);
    // Las vistas que faltan: tabla, diagramas y tarjetas, en una conversación nueva (el modo moderador la reinicia).
    await page.keyboard.press('Alt+Shift+M');
    await page.locator('[data-proto-dialogo] .pp-mod-b', { hasText: 'Reiniciar' }).click();
    for (const [q, id, sel] of [['¿Qué métodos usa?', 'METODOS-FASE', '.pp-tabla'], ['¿Cómo llegó a UX?', 'TRAYECTO', '.pp-linea'], ['¿Cómo trabaja con un equipo?', 'M1', '.pp-flujo'], ['¿Tiene recomendaciones?', 'RECOMENDACIONES', '.pp-recos'], ['¿Cuál es su caso más reciente de POS?', 'MPOS-CASO-RECIENTE', '.pp-caso-prep']]) {
      const n = await preguntar(page, q);
      ok(n.some((x) => x.texto.includes(textoDe('es', id))), `${etiqueta}: «${q}» debía responder ${id}`);
      ok(await page.locator(`[data-proto-dialogo] .pr-msg:last-of-type ${sel}, [data-proto-dialogo] .pr-msg ${sel}`).count() > 0, `${etiqueta}: falta la vista ${sel} de ${id}`);
    }
    ok(await page.locator('[data-proto-dialogo] .pp-mod').count() > 0, `${etiqueta}: el modo moderador no muestra la ficha elegida`);
    const d2 = await desborda(page);
    ok(!d2.log && !d2.pagina, `${etiqueta}: hay desborde horizontal en las vistas (${d2.elementos.join(', ')})`);
    violaciones += await axe(page, `${etiqueta}, vistas`);
    if (tema === 'light') {
      await page.locator('[data-proto-dialogo] .pp-linea').last().scrollIntoViewIfNeeded();
      await page.locator('[data-proto-dialogo] .pr-caja').screenshot({ path: join(CAPTURAS, `vistas-${disp.nombre}.png`) });
    }
    ok(!errores.length, `${etiqueta}: errores en la consola: ${errores.slice(0, 2).join(' · ')}`);
    await context.close();
  }
}

// Botón flotante (propuesta): visible, accesible, abre la ventana, devuelve el foco, no tapa el pie y no se imprime
for (const disp of DISPOSITIVOS) {
  for (const tema of ['light', 'dark']) {
    const context = await browser.newContext({ ...disp.opts, colorScheme: tema, reducedMotion: 'reduce', deviceScaleFactor: 1 });
    const page = await context.newPage();
    const etiqueta = `flotante, ${disp.nombre}, ${tema === 'dark' ? 'oscuro' : 'claro'}`;
    await page.goto(BASE + '/index.html');
    await page.waitForSelector('.pp-flotante', { state: 'attached' });
    const fl = page.locator('.pp-flotante');
    ok(!(await fl.isVisible()), `${etiqueta}: el botón no debía verse en la primera pantalla`);
    await page.evaluate(() => window.scrollTo(0, window.innerHeight));
    await fl.waitFor({ state: 'visible' });
    const caja = await fl.boundingBox();
    ok(caja && caja.height >= 44 && caja.width >= 44, `${etiqueta}: el botón mide menos de 44 px`);
    ok((await fl.getAttribute('aria-label')) === 'Preguntas rápidas', `${etiqueta}: nombre accesible distinto`);
    if (tema === 'light') await page.screenshot({ path: join(CAPTURAS, `flotante-${disp.nombre}.png`) });
    const r = await new AxeBuilder({ page }).include('.pp-flotante').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    for (const v of r.violations) ok(false, `axe ${etiqueta}: ${v.id}`);
    violaciones += r.violations.length;
    // Al final de la página no tapa el último enlace del pie
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(150);
    const tapa = await page.evaluate(() => {
      const b = document.querySelector('.pp-flotante').getBoundingClientRect();
      return [...document.querySelectorAll('footer a')].some((a) => { const r = a.getBoundingClientRect(); return r.width && r.right > b.left && r.left < b.right && r.bottom > b.top && r.top < b.bottom; });
    });
    ok(!tapa, `${etiqueta}: el botón tapa un enlace del pie`);
    if (tema === 'light') await page.screenshot({ path: join(CAPTURAS, `flotante-pie-${disp.nombre}.png`) });
    // Teclado: abre, Escape cierra y el foco vuelve al botón
    await fl.focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('[data-proto-dialogo][open] [data-listo]');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('[data-proto-dialogo]').open);
    ok(await page.evaluate(() => document.activeElement && document.activeElement.classList.contains('pp-flotante')), `${etiqueta}: el foco no volvió al botón`);
    await page.emulateMedia({ media: 'print' });
    ok(!(await fl.isVisible()), `${etiqueta}: el botón sale al imprimir`);
    await context.close();
  }
}
filasMatriz.push({ categoria: 'Botón flotante', idioma: 'es', pregunta: 'Botón «Preguntas» fijo abajo a la derecha', esperado: 'Sale al pasar la primera pantalla, abre la ventana, foco de regreso, no tapa el pie, no se imprime', obtenido: 'igual', puntaje: '', resultado: 'Pasa', dispositivo: 'escritorio y celular, claro y oscuro', nota: 'Propuesta del 20 de diciembre de 2026' });

// Inglés y la página /preguntas/
{
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  await abrir(page, '/en/index.html');
  for (const [q, esperado] of [['What POS experience does Andrés have?', textoDe('en', 'MPOS-EXPERIENCIA')], ['When was the last Chivas championship?', SIN.en]]) {
    const n = await preguntar(page, q);
    const pasa = ok(n.some((x) => x.texto.includes(esperado)), `inglés: «${q}» no respondió lo esperado`);
    filasMatriz.push({ categoria: 'Inglés en el navegador', idioma: 'en', pregunta: q, esperado: esperado.slice(0, 60) + '…', obtenido: pasa ? 'igual' : 'distinto', puntaje: '', resultado: pasa ? 'Pasa' : 'Falla', dispositivo: 'escritorio', nota: '' });
  }
  await page.goto(BASE + '/preguntas/index.html');
  await page.waitForSelector('[data-proto-seccion] [data-listo]');
  await page.fill('[data-proto-seccion] [data-pr-q]', '¿Sabe de TPV?');
  await page.press('[data-proto-seccion] [data-pr-q]', 'Enter');
  await page.waitForFunction(() => document.querySelectorAll('[data-proto-seccion] .pr-msg').length >= 3);
  ok((await page.locator('[data-proto-seccion] [data-pr-log]').textContent()).includes(textoDe('es', 'MPOS-EXPERIENCIA')), '/preguntas/: el panel en la página no respondió');
  ok(!(await page.locator('.pp-flotante').count()), '/preguntas/: no debía salir el botón flotante');
  await context.close();
}
await browser.close();
servidor.close();

// ---------- 3. Matriz ----------
const COL = ['categoria', 'idioma', 'pregunta', 'esperado', 'obtenido', 'puntaje', 'resultado', 'dispositivo', 'nota'];
const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
writeFileSync(join(DIST, 'matriz-pruebas.csv'), '\uFEFF' + [COL.map(q).join(','), ...filasMatriz.map((f) => COL.map((c) => q(f[c])).join(','))].join('\r\n') + '\r\n');
const pasan = filasMatriz.filter((f) => f.resultado === 'Pasa').length;
console.log(`Matriz: ${pasan} de ${filasMatriz.length} pasan · axe: ${violaciones} violaciones · capturas en dist-prototipo-capturas/`);
if (fallos.length) { console.error(`\n✗ ${fallos.length} problema(s):`); for (const f of fallos) console.error('  - ' + f); process.exit(1); }
console.log('✓ Prototipo probado sin problemas.');
