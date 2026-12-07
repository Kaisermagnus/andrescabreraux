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
const publicables = await archivos(DIST, (f) => /\.(html|txt|xml|css|js|json)$/.test(f) || f.endsWith('_headers'));
for (const f of publicables) {
  const donde = relative(ROOT, f);
  const crudo = await readFile(f, 'utf8');
  const t = f.endsWith('.html') ? textoPlano(crudo) : crudo;
  if (/@gmail\.com/i.test(crudo)) falla(donde, 'correo personal de Gmail: el contacto es por LinkedIn');
  if (/ingenier[oa]s?\b/i.test(t)) falla(donde, '«ingeniero» en español: el titular va en inglés, sin traducir');
  if (/product engineer/i.test(t)) falla(donde, '«Product Engineer»: el titular es «Product Designer» hasta que los casos muestren producto de punta a punta hecho con IA');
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

// ---------- 4b. Buscador: el índice apunta a páginas y secciones reales, y ninguna sugerencia lleva a la nada ----------
const indices = (await readdir(join(DIST, 'assets'))).filter((f) => /^busqueda\.[0-9a-f]{12}\.json$/.test(f));
if (indices.length !== 1) falla('buscador', `debe haber un índice en assets/ y hay ${indices.length}`);
else {
  const indice = JSON.parse(await readFile(join(DIST, 'assets', indices[0]), 'utf8'));
  const scripts = (await readdir(join(DIST, 'assets'))).filter((f) => /^sitio\.[0-9a-f]{12}\.js$/.test(f));
  for (const f of scripts) {
    if (!(await readFile(join(DIST, 'assets', f), 'utf8')).includes(`'${indices[0]}'`)) falla('buscador', `${f} no apunta al índice de esta publicación`);
  }
  for (const pag of indice.p) {
    const ruta = '/' + pag.u;
    if (!html.has(ruta)) falla('buscador', `el índice apunta a una página que no existe: ${ruta}`);
    if (/noindex/.test(html.get(ruta) ?? '') && !/<meta name="robots" content="noindex, nofollow">/.test(html.get('/') ?? '')) falla('buscador', `el índice incluye una página que no se indexa: ${ruta}`);
  }
  if (indice.p.some((pag) => ['buscar/', '404.html'].includes(pag.u))) falla('buscador', 'el índice incluye la página de búsqueda o la de error');
  for (const d of indice.d) {
    const ruta = '/' + indice.p[d.p].u;
    if (d.a && html.has(ruta) && !ids.get(ruta).has(d.a)) falla('buscador', `sección con ancla rota: ${ruta}#${d.a}`);
  }
  const norm = (t) => ' ' + t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  const corpus = indice.d.map((d) => norm([indice.p[d.p].t, d.h, d.s ?? '', d.x].join(' ')));
  for (const sug of indice.s) {
    if (!corpus.some((c) => c.includes(norm(sug.t)))) falla('buscador', `la búsqueda sugerida «${sug.t}» no encuentra nada en el sitio`);
  }
  if (indice.s.filter((sug) => sug.d).length < 4) falla('buscador', 'con el campo vacío deben ofrecerse al menos 4 búsquedas sugeridas');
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
        if (await page.locator('.buscador.en-pagina').count()) {
          await page.waitForSelector('.buscador.en-pagina[data-listo]', { timeout: 5000 }).catch(() => falla(donde, 'el buscador de la página no cargó su índice'));
        }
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
        // Laboratorio del Caso 00: el paso encendido a media pantalla conserva el contraste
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
      const donde = `Índice del Caso 00 (${ancho} px)`;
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
      const t = (sel, prop) => { const el = document.querySelector(sel); return el ? getComputedStyle(el)[prop] : `falta ${sel}`; };
      return [t('.ruta', 'transitionDuration'), t('.btn', 'transitionDuration'), t('.verbo > span', 'animationName')];
    });
    if (movimiento[0] !== '0s' || movimiento[1] !== '0s' || movimiento[2] !== 'none') falla('Reducir movimiento', `todavía hay movimiento: ${movimiento.join(', ')}`);
    // El verbo de la portada se queda en «Investigo», sin botón de pausa, y el lector de pantalla oye los cinco verbos
    const verbo = await quieto.evaluate(() => ({
      visibles: [...document.querySelectorAll('.verbo > span')].filter((v) => getComputedStyle(v).opacity === '1').map((v) => v.textContent),
      lector: document.querySelector('#h-hero .vh')?.textContent || '',
      boton: !!document.querySelector('.verbo-pausa')?.checkVisibility(),
    }));
    if (verbo.visibles.join() !== 'Investigo') falla('Reducir movimiento', `el verbo de la portada muestra «${verbo.visibles.join(', ')}» en vez de «Investigo»`);
    if (verbo.boton) falla('Reducir movimiento', 'se muestra el botón de pausa aunque el verbo no se mueve');
    if (!/^Investigo, defino, diseño, pruebo y simplifico /.test(verbo.lector)) falla('Portada', 'el lector de pantalla no oye los cinco verbos del titular');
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

    // Primer pliegue de la portada: titular, chips y botones se ven sin bajar, también en una laptop con la barra del
    // navegador y en celular.
    for (const [nombre, width, height] of [['Mac de 1440×900 con la barra de Chrome', 1440, 780], ['laptop de 1366×768 con la barra del navegador', 1366, 657], ['celular', 390, 664]]) {
      const ctxP = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
      const pp = await ctxP.newPage();
      await pp.goto(base + '/');
      const fondo = await pp.evaluate(() => document.querySelector('.hero .btn-row')?.getBoundingClientRect().bottom ?? Infinity);
      if (fondo > height - 16) falla('Portada', `en ${nombre} los botones del inicio quedan abajo del primer pliegue (${Math.round(fondo)} px de ${height})`);
      await ctxP.close();
    }

    // Verbo en ciclo (WCAG 2.2.2): lo que se mueve más de 5 segundos se puede detener. Botón visible junto al titular
    // que dice qué pausa; al pulsarlo nada se mueve y dice «Reanudar»; también se pausa al pasar el cursor.
    const ctxV = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
    const pv = await ctxV.newPage();
    await pv.goto(base + '/');
    const pausa = pv.getByRole('button', { name: 'Pausar los verbos del titular', exact: true });
    const estados = () => pv.$$eval('.verbo > span', (vs) => vs.flatMap((v) => v.getAnimations().map((a) => a.playState)).join());
    if (!(await pausa.isVisible())) falla('Portada', 'el verbo cambia en ciclo y no hay botón visible para pausarlo (WCAG 2.2.2)');
    else {
      if (!/running/.test(await estados())) falla('Portada', 'el verbo del titular no cambia');
      const choca = await pv.evaluate(() => {
        const b = document.querySelector('.verbo-pausa').getBoundingClientRect();
        return Math.max(...[...document.querySelectorAll('.verbo > span')].map((v) => v.getBoundingClientRect().right)) > b.left;
      });
      if (choca) falla('Portada', 'el botón de pausa tapa el verbo más largo');
      await pv.hover('#h-hero .frase');
      if (/running/.test(await estados())) falla('Portada', 'el verbo no se pausa al pasar el cursor por el titular');
      await pv.mouse.move(2, 2);
      await pausa.focus();
      await pv.keyboard.press('Enter');
      if (/running/.test(await estados())) falla('Portada', 'el botón no pausa el verbo');
      const reanudar = pv.getByRole('button', { name: 'Reanudar los verbos del titular', exact: true });
      if (!(await reanudar.isVisible())) falla('Portada', 'en pausa, el botón no dice «Reanudar»');
      await pv.keyboard.press('Enter');
      if (!/running/.test(await estados())) falla('Portada', 'el botón no reanuda el verbo');
    }
    await ctxV.close();
    // Sin JavaScript el verbo no se mueve y no hay botón
    const ctxSinJs = await browser.newContext({ javaScriptEnabled: false, reducedMotion: 'no-preference' });
    const ps = await ctxSinJs.newPage();
    await ps.goto(base + '/');
    if (await ps.locator('.verbo-pausa').isVisible()) falla('Portada sin JavaScript', 'se muestra el botón de pausa sin nada que pausar');
    const animSinJs = await ps.locator('.verbo > span').evaluateAll((vs) => vs.filter((v) => v.getAnimations().length).length);
    if (animSinJs) falla('Portada sin JavaScript', 'el verbo se mueve y no hay botón para pausarlo');
    await ctxSinJs.close();

    // Buscador: «/» lo abre, sugiere con el campo vacío, tolera acentos y errores, se maneja con teclado,
    // anuncia los resultados y es accesible con una opción activa en claro y oscuro.
    const ctxB = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const pb = await ctxB.newPage();
    pb.setDefaultTimeout(5000);
    const errB = [];
    pb.on('pageerror', (e) => errB.push(e.message));
    pb.on('console', (m) => { if (m.type() === 'error') errB.push(m.text()); });
    try {
      const abierto = () => pb.evaluate(() => !!document.querySelector('[data-buscar-dialogo]')?.open);
      const opciones = () => pb.$$eval('#bd-lista [role="option"]', (os) => os.map((o) => ({ id: o.id, clase: o.className, texto: o.textContent })));
      const escribir = async (q) => {
        await pb.fill('#bd-q', q, { timeout: 3000 }).catch(() => falla('Buscador', `no se pudo escribir «${q}»: el campo no está a la vista`));
        await pb.waitForTimeout(120);
      };
      await pb.goto(base + '/portfolio/');
      await pb.keyboard.press('/');
      if (!(await abierto())) {
        falla('Buscador', 'la tecla «/» no abre el buscador');
        await pb.click('[data-buscar-abrir]'); // para seguir revisando lo demás
      }
      if (!(await pb.evaluate(() => document.activeElement?.id === 'bd-q'))) falla('Buscador', 'al abrir, el foco no queda en el campo');
      const conSugerencias = await pb.waitForSelector('#bd-lista .op-sug', { timeout: 5000 }).then(() => true, () => false);
      if (!conSugerencias) falla('Buscador', 'con el campo vacío no ofrece búsquedas sugeridas');
      if ((await pb.getAttribute('#bd-q', 'aria-expanded')) !== 'true') falla('Buscador', 'aria-expanded no dice que la lista está abierta');
      // Una búsqueda sugerida se elige con flechas y Enter, llena el campo y trae resultados
      await pb.keyboard.press('ArrowDown');
      const marcada = await pb.evaluate(() => {
        const el = document.getElementById(document.getElementById('bd-q').getAttribute('aria-activedescendant') || '-');
        return !!el && el.getAttribute('role') === 'option' && el.getAttribute('aria-selected') === 'true';
      });
      if (!marcada) falla('Buscador', 'la flecha abajo no marca la opción activa (aria-activedescendant y aria-selected)');
      await pb.keyboard.press('Enter');
      if (!(await pb.inputValue('#bd-q')).trim()) falla('Buscador', 'elegir una búsqueda sugerida no la escribe en el campo');
      if (!(await opciones()).some((o) => o.clase.includes('op-res'))) falla('Buscador', 'una búsqueda sugerida no trae resultados');
      // Sugerencias que dependen de lo escrito
      await escribir('histo');
      if (!(await opciones()).some((o) => o.clase.includes('op-sug') && /Historias de usuario/.test(o.texto))) falla('Buscador', '«histo» no sugiere «Historias de usuario»');
      // Sin acentos y con un error de dedo
      await escribir('guias');
      if (!(await opciones()).some((o) => o.clase.includes('op-res') && o.texto.includes('Guías'))) falla('Buscador', '«guias» sin acento no encuentra «Guías»');
      await escribir('banxco');
      if (!(await opciones()).some((o) => o.clase.includes('op-res') && o.texto.includes('Banxico'))) falla('Buscador', '«banxco» no encuentra «Banxico»');
      if (!(await pb.textContent('[data-buscar-dialogo] [data-buscador-nota]')).includes('Banxico')) falla('Buscador', 'no dice que buscó «Banxico» en lugar de «banxco»');
      await pb.waitForTimeout(900);
      if (!/resultado/.test(await pb.textContent('[data-buscar-dialogo] [role="status"]'))) falla('Buscador', 'el lector de pantalla no recibe cuántos resultados hay');
      // En la ventana, a lo más 7 resultados y una opción para ver todos
      await escribir('banxico');
      const enVentana = await opciones();
      if (enVentana.filter((o) => o.clase.includes('op-res')).length > 7) falla('Buscador', 'la ventana muestra más de 7 resultados');
      if (!enVentana.some((o) => o.clase.includes('op-todos'))) falla('Buscador', 'falta la opción «Ver los N resultados»');
      for (const tema of ['light', 'dark']) {
        await pb.emulateMedia({ colorScheme: tema, reducedMotion: 'reduce' });
        await escribir('banxico');
        await pb.keyboard.press('ArrowDown');
        await pb.keyboard.press('ArrowDown');
        await pb.waitForTimeout(100);
        const axeB = await new AxeBuilder({ page: pb }).include('[data-buscar-dialogo]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        for (const v of axeB.violations) falla(`Buscador abierto (${tema})`, `accesibilidad ${v.id}: ${v.help} · ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
      }
      await pb.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
      // Elegir un resultado con el teclado lleva a su sección
      await escribir('matriz completa');
      const destino = (await opciones()).findIndex((o) => o.clase.includes('op-res'));
      for (let i = 0; i <= destino; i++) await pb.keyboard.press('ArrowDown');
      await Promise.all([pb.waitForURL(/\/portfolio\/guias-banxico\/#h-traza$/, { timeout: 5000 }).catch(() => falla('Buscador', 'Enter en un resultado no lleva a su sección')), pb.keyboard.press('Enter')]);
      // Esc cierra y el foco vuelve al botón que lo abrió
      await pb.waitForLoadState('load');
      await pb.click('[data-buscar-abrir]');
      if (!(await abierto())) falla('Buscador', 'el botón «Buscar» no abre el buscador');
      await pb.keyboard.press('Escape');
      if (await abierto()) falla('Buscador', 'Esc no cierra el buscador');
      if (!(await pb.evaluate(() => document.activeElement?.matches('[data-buscar-abrir]')))) falla('Buscador', 'al cerrar, el foco no vuelve al botón «Buscar»');
      // El atajo se puede apagar (WCAG 2.1.4) y la preferencia se recuerda
      await pb.click('[data-buscar-abrir]');
      await pb.uncheck('[data-atajo]', { timeout: 3000 }).catch(() => falla('Buscador', 'no se encontró la casilla para apagar el atajo'));
      await pb.click('[data-buscar-cerrar]', { timeout: 3000 }).catch(() => falla('Buscador', 'no se encontró el botón «Cerrar»'));
      await pb.reload();
      await pb.keyboard.press('/');
      if (await abierto()) falla('Buscador', 'con el atajo apagado, «/» todavía abre el buscador');
      if (await pb.getAttribute('[data-buscar-abrir]', 'aria-keyshortcuts')) falla('Buscador', 'con el atajo apagado, el botón todavía anuncia el atajo');
      await pb.evaluate(() => localStorage.removeItem('atajo-buscar'));
      // Página de búsqueda: lee ?q=, muestra todos los resultados y «/» se escribe en el campo sin abrir nada
      await pb.goto(base + '/buscar/?q=prd');
      await pb.waitForSelector('.buscador.en-pagina[data-listo]', { timeout: 5000 }).catch(() => {});
      if ((await pb.inputValue('#bp-q')) !== 'prd') falla('Buscar', 'la página no toma la búsqueda de la dirección (?q=)');
      if ((await pb.locator('#bp-lista .op-res').count()) < 4) falla('Buscar', 'la página no muestra los resultados de «prd»');
      await pb.focus('#bp-q');
      await pb.keyboard.press('End');
      await pb.keyboard.type('/');
      if ((await pb.inputValue('#bp-q')) !== 'prd/' || (await abierto())) falla('Buscar', '«/» dentro del campo debe escribirse, no abrir el buscador');
    } catch (e) {
      falla('Buscador', `la prueba se detuvo: ${e.message.split('\n')[0]}`);
    }
    for (const e of errB) falla('Buscador', `error en consola: ${e.slice(0, 200)}`);
    await ctxB.close();
    // Con «reducir movimiento», la ventana aparece sin animación
    const ctxBQ = await browser.newContext({ reducedMotion: 'reduce' });
    const pq = await ctxBQ.newPage();
    await pq.goto(base + '/');
    await pq.click('[data-buscar-abrir]');
    if ((await pq.evaluate(() => getComputedStyle(document.querySelector('[data-buscar-dialogo]')).animationName)) !== 'none') falla('Reducir movimiento', 'la ventana del buscador se anima');
    await ctxBQ.close();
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
