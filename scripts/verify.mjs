// Verificación del sitio construido en dist/. Corre en cada propuesta de cambio (CI) y antes de publicar.
//   npm run verify            → falla por errores; lista las marcas de borrador sin fallar
//   npm run verify:release    → además falla si queda alguna marca de borrador (data-pendiente o data-confirmar)
//   --sin-navegador           → solo revisiones estáticas
// Variable opcional CHROMIUM_PATH para usar un Chromium ya instalado.
import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from '../src/site.mjs';
import { esExterno } from '../src/enlaces.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const DIST = join(ROOT, 'dist');
const RELEASE = process.argv.includes('--release');
const BASE = (process.env.BASE_PATH ?? '').replace(/\/$/, '');
const { CSP_META } = await import('../src/layout.mjs');
const BROWSER = !process.argv.includes('--sin-navegador');

const errores = [];
const falla = (donde, que) => errores.push(`${donde}: ${que}`);

async function archivos(dir, filtro = () => true) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (['node_modules', '.git', 'dist', 'test-results'].includes(e.name) && dir === ROOT) continue;
      out.push(...(await archivos(p, filtro)));
    } else if (filtro(p)) out.push(p);
  }
  return out;
}

const rutaPublica = (f) => '/' + relative(DIST, f).split(sep).join('/').replace(/index\.html$/, '');
const textoPlano = (html) => html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');

if (!existsSync(DIST)) {
  console.error('No existe dist/. Corre primero: npm run build');
  process.exit(1);
}

// ---------- 1. Revisiones estáticas de cada página ----------
const paginas = await archivos(DIST, (f) => f.endsWith('.html'));
const html = new Map();
for (const f of paginas) html.set(rutaPublica(f), await readFile(f, 'utf8'));

const ids = new Map();
for (const [ruta, h] of html) {
  const lista = [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const vistos = new Set();
  for (const id of lista) {
    if (vistos.has(id)) falla(ruta, `id repetido «${id}»`);
    vistos.add(id);
  }
  ids.set(ruta, vistos);
}

const marcas = [];
for (const [ruta, h] of html) {
  // Política de contenido: nada en línea que el navegador tenga que ejecutar o interpretar como estilo.
  for (const m of h.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    const attrs = m[1];
    if (/type="application\/ld\+json"/.test(attrs)) continue;
    if (!attrs.includes(` src="${BASE}/assets/`) || !/\.js"/.test(attrs) || m[2].trim()) falla(ruta, 'script en línea o de otro origen');
  }
  if (/<[^>]+\sstyle=/i.test(h)) falla(ruta, 'atributo style en línea');
  if (/<style\b/i.test(h)) falla(ruta, 'bloque <style> en línea');
  if (/<[^>]+\son[a-z]+\s*=/i.test(h)) falla(ruta, 'manejador de evento en línea (on…=)');
  if (/javascript:/i.test(h)) falla(ruta, 'enlace javascript:');
  if (/<(link|script|img|iframe)\b[^>]+(src|href)="(https?:)?\/\//i.test(h.replace(/<link rel="canonical"[^>]*>/g, ''))) {
    falla(ruta, 'recurso cargado de otro origen');
  }
  if (!h.includes(`<meta http-equiv="Content-Security-Policy" content="${CSP_META}">`)) falla(ruta, 'falta la política de contenido en <meta>');
  const h1 = (h.match(/<h1\b/g) || []).length;
  if (h1 !== 1) falla(ruta, `debe tener un solo h1 y tiene ${h1}`);

  // Enlaces internos y anclas
  for (const m of h.matchAll(/\shref="([^"]+)"/g)) {
    const href = m[1].replace(/&amp;/g, '&');
    if (/^(https?:|mailto:)/.test(href)) continue;
    let [p, hash] = href.split('#');
    if (BASE && p !== '') {
      if (p !== BASE && !p.startsWith(BASE + '/')) {
        falla(ruta, `enlace interno sin la subruta ${BASE}: «${href}»`);
        continue;
      }
      p = p.slice(BASE.length) || '/';
    }
    const destino = p === '' ? ruta : p;
    if (!destino.startsWith('/')) {
      falla(ruta, `enlace relativo «${href}»: usa rutas que empiecen con /`);
      continue;
    }
    const existe = html.has(destino) || existsSync(join(DIST, destino));
    if (!existe) falla(ruta, `enlace roto «${href}»`);
    else if (hash && html.has(destino) && !ids.get(destino).has(hash)) falla(ruta, `ancla rota «${href}»`);
  }

  // Enlaces que salen del sitio: pestaña nueva, rel seguro y aviso en texto (WCAG G201). Los internos, en la misma pestaña.
  for (const m of h.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
    const href = ((m[1].match(/\shref="([^"]+)"/) || [])[1] || '').replace(/&amp;/g, '&');
    const nueva = /\starget="_blank"/.test(m[1]);
    if (esExterno(href, site.url)) {
      const rel = (m[1].match(/\srel="([^"]*)"/) || [])[1] || '';
      if (!nueva) falla(ruta, `enlace externo sin pestaña nueva: «${href}»`);
      if (!/\bnoopener\b/.test(rel) || !/\bnoreferrer\b/.test(rel)) falla(ruta, `enlace externo sin rel="noopener noreferrer": «${href}»`);
      if (!/class="vh aviso-ext"> \((abre en una pestaña nueva|opens in a new tab)\)/.test(m[2])) falla(ruta, `enlace externo sin aviso de pestaña nueva: «${href}»`);
    } else if (nueva) falla(ruta, `enlace interno que abre otra pestaña: «${href}»`);
  }

  // Marcas de borrador
  for (const m of h.matchAll(/data-(pendiente|confirmar)="([^"]+)"/g)) marcas.push({ ruta, tipo: m[1], id: m[2] });
}

// ---------- 2. Reglas de contenido (lo que se publica) ----------
const publicables = await archivos(DIST, (f) => /\.(html|txt|xml|css|js)$/.test(f) || f.endsWith('_headers'));
for (const f of publicables) {
  const donde = relative(ROOT, f);
  const crudo = await readFile(f, 'utf8');
  const t = f.endsWith('.html') ? textoPlano(crudo) : crudo;
  if (/@gmail\.com/i.test(crudo)) falla(donde, 'correo personal de Gmail: el contacto es por LinkedIn');
  if (/ingenier[oa]s?\b/i.test(t)) falla(donde, '«ingeniero» en español: el titular es «Product Engineer», sin traducir');
  for (const frase of t.split(/(?<=[.!?])\s+/)) {
    if (/espiralapp/i.test(frase) && /fintech/i.test(frase)) falla(donde, `Espiralapp es agregador, no fintech: «${frase.slice(0, 90)}…»`);
  }
  if (/(Especificación|Homologación) de Transferencias/i.test(t)) falla(donde, 'nombre de un documento interno de un empleador');
}

// ---------- 3. Secretos en todo el repositorio ----------
const SECRETOS = /ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|xox[baprs]-[A-Za-z0-9-]{10,}|sk-[A-Za-z0-9]{32,}/;
for (const f of await archivos(ROOT, (p) => !/\.(woff2|png|jpg|ico)$/.test(p))) {
  if (SECRETOS.test(await readFile(f, 'utf8'))) falla(relative(ROOT, f), 'parece contener una credencial');
}

// ---------- 4. Cabeceras y mapa del sitio ----------
const headers = await readFile(join(DIST, '_headers'), 'utf8');
for (const h of ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options', 'frame-ancestors']) {
  if (!headers.includes(h)) falla('_headers', `falta ${h}`);
}
if (/'unsafe-(inline|eval)'/.test(headers)) falla('_headers', 'la política permite código en línea');
const sitemap = await readFile(join(DIST, 'sitemap.xml'), 'utf8');
for (const m of sitemap.matchAll(/<loc>https:\/\/[^/]+(\/[^<]*)<\/loc>/g)) {
  const ruta = BASE && m[1].startsWith(BASE + '/') ? m[1].slice(BASE.length) : m[1];
  if (!html.has(ruta)) falla('sitemap.xml', `apunta a una página que no existe: ${m[1]}`);
}

// ---------- 5. En el navegador: accesibilidad, consola, desbordes y apariencia ----------
let revisadas = 0;
if (BROWSER) {
  const { chromium } = await import('playwright');
  const { default: AxeBuilder } = await import('@axe-core/playwright');
  const { servidor } = await import('./serve.mjs');
  const srv = await servidor(DIST);
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://localhost:${srv.address().port}${BASE}`;
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const RUTAS = [...html.keys()].sort();
  const COMBOS = [
    { nombre: 'escritorio claro', colorScheme: 'light', viewport: { width: 1280, height: 900 } },
    { nombre: 'escritorio oscuro', colorScheme: 'dark', viewport: { width: 1280, height: 900 } },
    { nombre: 'celular claro', colorScheme: 'light', viewport: { width: 390, height: 844 } },
    { nombre: 'celular oscuro', colorScheme: 'dark', viewport: { width: 390, height: 844 } },
  ];
  try {
    // Contraste y estructura se miden con «reducir movimiento»: es el estado final de cada pieza, sin
    // tomar a medio camino un encabezado que entra o una tarjeta que todavía no aparece. El movimiento
    // se revisa aparte, recorriendo cada página (abajo).
    for (const combo of COMBOS) {
      const ctx = await browser.newContext({ colorScheme: combo.colorScheme, viewport: combo.viewport, reducedMotion: 'reduce' });
      for (const ruta of RUTAS) {
        const page = await ctx.newPage();
        const consola = [];
        page.on('console', (m) => { if (m.type() === 'error') consola.push(m.text()); });
        page.on('pageerror', (e) => consola.push(e.message));
        const res = await page.goto(base + ruta, { waitUntil: 'load' });
        const donde = `${ruta} (${combo.nombre})`;
        if (res.status() !== 200) falla(donde, `respuesta ${res.status()}`);
        if (!res.headers()['content-security-policy']) falla(donde, 'sin cabecera Content-Security-Policy');
        const desborde = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (desborde > 1) falla(donde, `desborde horizontal de ${desborde}px`);
        const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        for (const v of axe.violations) {
          falla(donde, `accesibilidad ${v.id} (${v.impact}): ${v.help} · ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
        }
        for (const c of consola) falla(donde, `error en consola: ${c.slice(0, 200)}`);
        revisadas++;
        await page.close();
      }
      await ctx.close();
    }
    // Con movimiento: al recorrer cada página de arriba abajo, todo termina visible, cada cifra llega a su
    // valor real y la página sigue pasando axe en ese estado final.
    for (const combo of [COMBOS[0], COMBOS[3]]) {
      const ctxMov = await browser.newContext({ colorScheme: combo.colorScheme, viewport: combo.viewport, reducedMotion: 'no-preference' });
      for (const ruta of RUTAS) {
        const page = await ctxMov.newPage();
        const consola = [];
        page.on('pageerror', (e) => consola.push(e.message));
        await page.goto(base + ruta, { waitUntil: 'load' });
        const donde = `${ruta} (${combo.nombre}, con movimiento)`;
        await page.evaluate(async () => {
          const espera = (ms) => new Promise((r) => setTimeout(r, ms));
          for (let y = 0; y < document.documentElement.scrollHeight; y += Math.round(innerHeight * 0.6)) { scrollTo(0, y); await espera(40); }
          scrollTo(0, document.documentElement.scrollHeight);
        });
        await page.waitForTimeout(1200); // la cifra que más tarda en contar dura 900 ms
        const pendientes = await page.evaluate(() => {
          const malos = [];
          for (const el of document.querySelectorAll('main *')) {
            if (el.closest('[hidden],[aria-hidden="true"]')) continue;
            const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden' || cs.animationName === 'none') continue;
            if (parseFloat(cs.opacity) < 0.99) malos.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} opacidad ${cs.opacity}`);
          }
          // Lo que se anima al bajar debe seguir el desplazamiento de la página, no el de una caja que recorta
          for (const a of document.getAnimations()) {
            const fuente = a.timeline && 'source' in a.timeline ? a.timeline.source : null;
            if (fuente && fuente !== document.scrollingElement) {
              const el = a.effect?.target;
              malos.push(`${el?.tagName.toLowerCase()}.${[...(el?.classList || [])].join('.')} sigue el desplazamiento de ${fuente.tagName.toLowerCase()}.${[...fuente.classList].join('.')}, que no se mueve`);
            }
          }
          for (const v of document.querySelectorAll('[data-conteo]')) {
            const real = v.previousElementSibling?.textContent;
            if (real !== v.textContent) malos.push(`cifra «${v.textContent}» no llegó a «${real}»`);
          }
          return malos;
        });
        for (const m of pendientes.slice(0, 5)) falla(donde, `al terminar de recorrerla: ${m}`);
        const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        for (const v of axe.violations) {
          falla(donde, `accesibilidad ${v.id} (${v.impact}): ${v.help} · ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
        }
        // Laboratorio del Caso 01: el paso encendido a media pantalla conserva el contraste
        if (await page.locator('.lab-flujo').count()) {
          for (const n of [1, 3, 6]) {
            await page.locator(`.lab-flujo li:nth-child(${n})`).evaluate((li) => li.scrollIntoView({ block: 'center' }));
            await page.waitForTimeout(80);
            const axeLab = await new AxeBuilder({ page }).include('.lab-flujo').withTags(['wcag2aa']).analyze();
            for (const v of axeLab.violations) falla(`${donde}, paso ${n} del laboratorio`, `accesibilidad ${v.id}: ${v.help}`);
          }
        }
        for (const c of consola) falla(donde, `error en consola: ${c.slice(0, 200)}`);
        revisadas++;
        await page.close();
      }
      await ctxMov.close();
    }
    // La página que no existe responde 404
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    const r404 = await page.goto(base + '/no-existe/');
    if (r404.status() !== 404) falla('/no-existe/', `debería responder 404 y respondió ${r404.status()}`);
    // Apariencia: el interruptor cambia el tema y se recuerda
    await page.goto(base + '/');
    await page.getByRole('button', { name: 'Oscuro' }).click();
    await page.reload();
    if ((await page.getAttribute('html', 'data-theme')) !== 'dark') falla('Apariencia', 'el modo oscuro no se aplica o no se recuerda');
    // El cambio se funde en unos 260 ms: se espera a que termine antes de medir
    const temaEs = (t) => page.waitForFunction((t) => document.documentElement.getAttribute('data-theme') === t, t, { timeout: 2000 }).then(() => true, () => false);
    await page.getByRole('button', { name: 'Claro' }).click();
    if (!(await temaEs('light'))) falla('Apariencia', 'el modo claro no se aplica');
    await page.waitForTimeout(400);
    const fondoClaro = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await page.getByRole('button', { name: 'Oscuro' }).click();
    if (!(await temaEs('dark'))) falla('Apariencia', 'el modo oscuro no se aplica al pulsarlo');
    await page.waitForTimeout(400);
    const fondoOscuro = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    if (fondoClaro === fondoOscuro) falla('Apariencia', 'el fondo no cambia entre claro y oscuro');
    // Mapa del ecosistema: se maneja con teclado, anuncia el cambio y sigue accesible con un riel activo
    const riel = page.getByRole('button', { name: 'Tarjeta presente', exact: true });
    await riel.focus();
    await page.keyboard.press('Enter');
    if ((await riel.getAttribute('aria-pressed')) !== 'true') falla('Mapa', 'el botón del riel no queda presionado');
    if ((await page.getAttribute('[data-mapa]', 'data-activo')) !== 'tp') falla('Mapa', 'el mapa no marca el riel activo');
    if (!(await page.textContent('[data-mapa-estado]')).includes('Tarjeta presente')) falla('Mapa', 'el lector de pantalla no recibe el cambio');
    if ((await page.locator('.modulos li.en-hilo').count()) === 0) falla('Mapa', 'no se resalta ningún módulo');
    if (!(await page.locator('[data-recorrido="tp"]').isVisible())) falla('Mapa', 'no se ve el recorrido del riel');
    for (const tema of ['Claro', 'Oscuro']) {
      await page.getByRole('button', { name: tema }).click();
      await page.waitForTimeout(600); // que terminen el fundido y el recorrido animado antes de medir contraste
      const axeMapa = await new AxeBuilder({ page }).include('[data-mapa]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      for (const v of axeMapa.violations) falla(`Mapa con riel activo (${tema})`, `accesibilidad ${v.id}: ${v.help}`);
    }
    await riel.focus();
    await page.keyboard.press('Enter');
    if ((await page.getAttribute('[data-mapa]', 'data-activo')) !== null) falla('Mapa', 'volver a pulsar el riel no regresa a todo el mapa');
    // Índice «En este caso»: lateral en escritorio, plegable en celular; marca la sección en pantalla
    for (const [ancho, alto] of [[1280, 900], [390, 844]]) {
      const ctxIndice = await browser.newContext({ viewport: { width: ancho, height: alto }, reducedMotion: 'reduce' });
      const pi = await ctxIndice.newPage();
      await pi.goto(base + '/portfolio/guias-banxico/');
      const donde = `Índice del Caso 01 (${ancho} px)`;
      const escritorio = ancho >= 1200;
      const [lateral, plegable] = await Promise.all([pi.locator('.indice-lateral').isVisible(), pi.locator('.indice-movil').isVisible()]);
      if (lateral !== escritorio || plegable === escritorio) falla(donde, `se ve el índice equivocado (lateral ${lateral}, plegable ${plegable})`);
      const ir = (id) => pi.evaluate((id) => { scrollTo(0, document.getElementById(id).getBoundingClientRect().top + scrollY + 40); }, id).then(() => pi.waitForTimeout(120));
      const activa = () => pi.evaluate(() => [...document.querySelectorAll('[aria-current="location"]')].filter((a) => a.offsetParent).map((a) => a.getAttribute('data-indice')));
      for (const id of ['laboratorio', 'trazabilidad', 'datos']) {
        await ir(id);
        const a = await activa();
        if (a.length !== 1 || a[0] !== id) falla(donde, `al llegar a #${id} el índice marca «${a.join(', ') || 'nada'}»`);
      }
      const visible = escritorio ? '.indice-lateral' : '.indice-movil';
      const { arriba, cabecera } = await pi.locator(visible).evaluate((n) => ({ arriba: n.getBoundingClientRect().top, cabecera: document.querySelector('.site-head').getBoundingClientRect().bottom }));
      if (arriba < 0 || arriba > cabecera + 40) falla(donde, `el índice no se queda a la vista al bajar (top ${Math.round(arriba)} px)`);
      if (arriba < cabecera - 2) falla(donde, `el encabezado del sitio tapa el índice (índice en ${Math.round(arriba)} px, encabezado hasta ${Math.round(cabecera)} px)`);
      if (!escritorio) {
        if ((await pi.textContent('[data-indice-actual]')) !== 'Lo que dijeron los datos') falla(donde, 'el botón del índice no dice en qué sección estás');
        const resumen = pi.locator('.indice-movil summary');
        await resumen.focus();
        await pi.keyboard.press('Enter');
        if (!(await pi.locator('.indice-movil details').evaluate((d) => d.open))) falla(donde, 'no se abre con el teclado');
        const axeIndice = await new AxeBuilder({ page: pi }).include('.indice-movil').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        for (const v of axeIndice.violations) falla(`${donde}, abierto`, `accesibilidad ${v.id}: ${v.help}`);
        await pi.keyboard.press('Escape');
        const tras = await pi.evaluate(() => ({ abierto: document.querySelector('.indice-movil details').open, foco: document.activeElement.tagName }));
        if (tras.abierto || tras.foco !== 'SUMMARY') falla(donde, 'Escape no lo cierra o no regresa el foco al botón');
        await pi.keyboard.press('Enter');
        const caja = await pi.locator('.indice-movil a[href="#historias"]').boundingBox();
        await pi.mouse.click(caja.x + caja.width / 2, caja.y + caja.height / 2);
        await pi.waitForTimeout(200);
        const llegada = await pi.evaluate(() => ({
          abierto: document.querySelector('.indice-movil details').open,
          titulo: document.getElementById('h-hist').getBoundingClientRect().top,
          barra: document.querySelector('.indice-movil').getBoundingClientRect().bottom,
        }));
        if (llegada.abierto) falla(donde, 'el índice sigue abierto después de elegir una sección');
        if (llegada.titulo < llegada.barra) falla(donde, 'el título de la sección elegida queda debajo de la barra del índice');
      }
      await ctxIndice.close();
    }
    // CV oficial en PDF: el Resume cabe en una página, el CV en tres, y el archivo se guarda con nombre limpio
    await page.getByRole('button', { name: 'Claro' }).click();
    await page.waitForTimeout(400);
    for (const [ruta, maximo, archivo] of [['/cv/resume/', 1, 'Andres-Cabrera-Resume'], ['/cv/', 3, 'Andres-Cabrera-CV']]) {
      await page.goto(base + ruta);
      for (const format of ['Letter', 'A4']) {
        const pdf = await page.pdf({ format, printBackground: true });
        const paginas = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
        if (paginas > maximo) falla(`PDF de ${ruta} (${format})`, `${paginas} páginas; el máximo es ${maximo}`);
      }
      const titulo = await page.title();
      await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
      if ((await page.title()) !== archivo) falla(`PDF de ${ruta}`, `al imprimir, el archivo no se llama «${archivo}»`);
      await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
      if ((await page.title()) !== titulo) falla(`PDF de ${ruta}`, 'después de imprimir no regresa el título de la página');
    }
    await ctx.close();
    // Reducir movimiento (WCAG 2.3.3): el tema cambia al instante y nada se anima
    const ctxQuieto = await browser.newContext({ reducedMotion: 'reduce' });
    const quieto = await ctxQuieto.newPage();
    await quieto.goto(base + '/');
    await quieto.getByRole('button', { name: 'Oscuro' }).click();
    if ((await quieto.getAttribute('html', 'data-theme')) !== 'dark') falla('Reducir movimiento', 'el tema no cambia al instante');
    const movimiento = await quieto.evaluate(() => {
      const t = (sel, prop) => { const el = document.querySelector(sel); return el ? getComputedStyle(el)[prop] : '0s'; };
      return [t('.ruta', 'transitionDuration'), t('.btn', 'transitionDuration'), t('.rc-state svg path', 'animationName')];
    });
    if (movimiento[0] !== '0s' || movimiento[1] !== '0s' || movimiento[2] !== 'none') falla('Reducir movimiento', `todavía hay movimiento: ${movimiento.join(', ')}`);
    // En un caso: nada entra, nada aparece al bajar, sin barra de lectura y las cifras no cuentan
    await quieto.goto(base + '/portfolio/guias-banxico/');
    const caso = await quieto.evaluate(() => {
      const anim = (sel) => { const el = document.querySelector(sel); return el ? getComputedStyle(el).animationName : 'falta ' + sel; };
      return {
        animadas: ['.case-head > *', '.lab-mini', '.lab-flujo li', '.hu-card', '.eslabon'].map((s) => [s, anim(s)]).filter(([, a]) => a !== 'none'),
        progreso: getComputedStyle(document.querySelector('.progreso')).display,
        conteos: document.querySelectorAll('[data-conteo]').length,
      };
    });
    for (const [sel, a] of caso.animadas) falla('Reducir movimiento', `${sel} todavía se anima (${a})`);
    if (caso.progreso !== 'none') falla('Reducir movimiento', 'la barra de lectura se muestra');
    if (caso.conteos) falla('Reducir movimiento', 'las cifras cuentan desde cero');
    await ctxQuieto.close();
  } finally {
    await browser.close();
    srv.close();
  }
}

// ---------- Resumen ----------
const porRuta = Map.groupBy(marcas, (m) => m.ruta);
console.log(`\nPáginas: ${html.size} · revisiones en navegador: ${revisadas}`);
console.log(`Marcas de borrador: ${marcas.length} (${marcas.filter((m) => m.tipo === 'pendiente').length} pendientes, ${marcas.filter((m) => m.tipo === 'confirmar').length} por confirmar)`);
for (const [ruta, ms] of porRuta) console.log(`  ${ruta}: ${ms.map((m) => `${m.tipo === 'pendiente' ? '▢' : '≈'} ${m.id}`).join(', ')}`);
if (RELEASE && marcas.length) falla('publicación', `quedan ${marcas.length} marcas de borrador; resuélvelas antes de publicar`);

if (errores.length) {
  console.error(`\n✗ ${errores.length} ${errores.length === 1 ? 'problema' : 'problemas'}:`);
  for (const e of errores) console.error('  - ' + e);
  process.exit(1);
}
console.log('\n✓ Verificación completa sin problemas.');
