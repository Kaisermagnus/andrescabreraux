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
import { RECOMENDACIONES, textoEn } from '../src/recomendaciones.mjs';
import { GUARDADO } from '../src/pages/privacidad.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const DIST = join(ROOT, 'dist');
const RELEASE = process.argv.includes('--release');
const BASE = (process.env.BASE_PATH ?? '').replace(/\/$/, '');
const { CSP_META } = await import('../src/layout.mjs');
const BROWSER = !process.argv.includes('--sin-navegador');

const errores = [];
const falla = (donde, que) => errores.push(`${donde}: ${que}`);

// Apariencia (desde el 20 de diciembre de 2026): el botón del encabezado abre un menú con Sistema, Claro y Oscuro.
async function elegirTema(page, nombre) {
  await page.locator('.site-head .tema-abrir').click();
  await page.locator('.tema-menu').getByRole('button', { name: nombre, exact: true }).click();
}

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
  // tema.js antes de la etiqueta color-scheme: si va después, con el teléfono en oscuro y el sitio en «Claro» la barra de
  // gestos de Android parpadea en gris oscuro al cambiar de página (src/js/tema.js).
  const iTema = h.search(/<script src="[^"]*\/assets\/tema\.[0-9a-f]+\.js">/);
  const iEsquema = h.indexOf('<meta name="color-scheme"');
  if (iTema < 0 || iEsquema < 0 || iTema > iEsquema) falla(ruta, 'tema.js debe ir antes de <meta name="color-scheme">: si no, la barra de Android parpadea entre claro y gris oscuro');
  // Con la política en <meta>, un script detiene las descargas que van después: estilos y sitio.js se precargan antes.
  for (const [q, re] of [['los estilos', /<link rel="preload" href="[^"]*\/assets\/sitio\.[0-9a-f]+\.css" as="style">/], ['sitio.js', /<link rel="preload" href="[^"]*\/assets\/sitio\.[0-9a-f]+\.js" as="script">/]]) {
    const i = h.search(re);
    if (i < 0 || i > iTema) falla(ruta, `falta precargar ${q} antes de tema.js: llegarían un viaje de red más tarde`);
  }
  if (/<style\b/i.test(h)) falla(ruta, 'bloque <style> en línea');
  if (/<[^>]+\son[a-z]+\s*=/i.test(h)) falla(ruta, 'manejador de evento en línea (on…=)');
  if (/javascript:/i.test(h)) falla(ruta, 'enlace javascript:');
  // canonical y las versiones en otro idioma (hreflang) son direcciones absolutas por norma: no cargan nada.
  if (/<(link|script|img|iframe)\b[^>]+(src|href)="(https?:)?\/\//i.test(h.replace(/<link rel="(canonical|alternate)"[^>]*>/g, ''))) {
    falla(ruta, 'recurso cargado de otro origen');
  }
  const metaCsp = h.indexOf(`<meta http-equiv="Content-Security-Policy" content="${CSP_META}">`);
  if (metaCsp < 0) falla(ruta, 'falta la política de contenido en <meta>');
  else {
    // En GitHub Pages la política en <meta> es la única que llega, y solo cubre lo que viene después de ella: debe ir
    // antes de cualquier hoja de estilo, script o precarga.
    const primerRecurso = h.search(/<(link|script|style)\b/);
    if (primerRecurso >= 0 && metaCsp > primerRecurso) falla(ruta, 'la política de contenido en <meta> va después de un recurso: no lo cubre');
  }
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

// Portada: «¿Qué te trae por aquí?» (Andrés, 12 de diciembre de 2026) son tres públicos, cada uno con su ícono decorativo
// (el texto de al lado dice lo mismo), quiénes son, a dónde ir y sus datos. Sin tiempo de lectura: «es ambiguo». Vale
// igual para la portada en inglés (/en/). Que cada enlace lleve a una página o un ancla que existe lo revisa la pasada de
// enlaces. Estructura de Andrés del 24 de diciembre de 2026: un enlace principal y, si hace falta, uno secundario, bajo
// quiénes son; tres datos con etiqueta, en un <details> nativo que en celular empieza cerrado (sin «open» en el HTML) y
// cuyo resumen dice en texto de qué público son los datos (la flecha sola no dice nada al lector de pantalla).
for (const portada of ['/', '/en/']) {
  const sec = ((html.get(portada) ?? '').match(/<section[^>]*id="rutas"[\s\S]*?<\/section>/) || [])[0] ?? '';
  const publicos = [...sec.matchAll(/<li class="publico">([\s\S]*?)<\/li>/g)].map((m) => m[1]);
  if (publicos.length !== 3) falla(portada, `«¿Qué te trae por aquí?» debe tener 3 públicos y tiene ${publicos.length}`);
  for (const r of publicos) {
    const nombre = textoPlano((r.match(/<h3 class="ruta-nombre">([\s\S]*?)<\/h3>/) || [])[1] ?? '').trim();
    if (!/<h3 class="ruta-nombre"><span class="ruta-ico" aria-hidden="true"><svg [^>]*focusable="false"/.test(r)) falla(portada, `el público «${nombre}» no lleva su ícono decorativo (aria-hidden)`);
    if (!/<p class="ruta-para">[^<]+<\/p>/.test(r)) falla(portada, `el público «${nombre}» no dice quiénes son`);
    // Tres datos, cada uno con su etiqueta y de 12 palabras o menos.
    const datos = [...r.matchAll(/<dt>([\s\S]*?)<\/dt><dd(?: class="ruta-cifra")?>([\s\S]*?)<\/dd>/g)].map((m) => [textoPlano(m[1]).trim(), textoPlano(m[2]).trim()]);
    if (!/<dl class="ruta-ficha">/.test(r) || datos.length !== 3) falla(portada, `el público «${nombre}» debe llevar 3 datos con su etiqueta y lleva ${datos.length}`);
    for (const [k, d] of datos) {
      if (!k) falla(portada, `un dato de «${nombre}» no lleva etiqueta`);
      if (d.split(' ').filter(Boolean).length > 12) falla(portada, `el dato «${d}» de «${nombre}» pasa de 12 palabras`);
    }
    if (/<p class="ruta-que">/.test(r)) falla(portada, `el público «${nombre}» volvió a tener la línea corta (ruta-que), que Andrés pidió quitar`);
    // El despliegue: <details> sin «open» (en celular empieza cerrado) y un resumen que nombra al público.
    const despliegue = r.match(/<details class="ruta-como" data-ruta-datos(\s+open)?><summary><span class="vh">([^<]+)<\/span><svg [^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/svg><\/summary><dl class="ruta-ficha">/);
    if (!despliegue) falla(portada, `los datos de «${nombre}» deben ir en <details class="ruta-como" data-ruta-datos> con un resumen que diga en texto de quién son y la flecha decorativa`);
    else {
      if (despliegue[1]) falla(portada, `los datos de «${nombre}» salen abiertos en el HTML; en celular empiezan cerrados (el script los abre en escritorio)`);
      if (!despliegue[2].includes(nombre)) falla(portada, `el resumen del despliegue de «${nombre}» dice «${despliegue[2]}»: debe nombrar al público`);
    }
    if (!/<div class="ruta-quien">[\s\S]*<p class="ruta-ir">[\s\S]*<\/div><details class="ruta-como"/.test(r)) falla(portada, `los enlaces de «${nombre}» deben ir bajo quiénes son, no bajo los datos`);
    // Un enlace principal (primero, con flecha o con el ícono de «sale del sitio») y como máximo uno secundario.
    const ir = (r.match(/<p class="ruta-ir">([\s\S]*?)<\/p>/) || [])[1] ?? '';
    const clases = [...ir.matchAll(/<a class="([^"]+)"/g)].map((m) => m[1]);
    if (clases[0] !== 'ruta') falla(portada, `el público «${nombre}» no dice a dónde ir: falta su enlace principal (a.ruta)`);
    if (clases.length > 2 || clases.slice(1).some((c) => c !== 'ruta ruta-otra')) falla(portada, `«${nombre}» lleva ${clases.length} enlaces: uno principal y, como máximo, uno secundario (ruta ruta-otra)`);
  }
  if (/data-lectura|ruta-t\b|minutos? de lectura|minute read/.test(sec)) falla(portada, '«¿Qué te trae por aquí?» volvió a mostrar tiempo de lectura (Andrés, 12 de diciembre de 2026: «es ambiguo»)');
}

// Mapa del ecosistema (Andrés, 20 de diciembre de 2026): muestra su espectro, no un flujo. Nada de estaciones unidas por
// una línea (hacían creer que la Cooperativa era parte del checkout) ni frase de remate (los usuarios no la entendían).
// Andrés, 21 de diciembre de 2026: tampoco el bloque que aparecía al elegir un riel (canal, institución, módulos y caso):
// «es mejor que el usuario haga clic en los chips y en las tarjetas se vea lo filtrado». Canal e institución de cada
// capacidad quedan en la tabla, con al menos un canal y una institución por fila.
for (const portada of ['/', '/en/']) {
  const sec = ((html.get(portada) ?? '').match(/<section[^>]*id="mapa"[\s\S]*?<\/section>/) || [])[0] ?? '';
  if (!sec) { falla(portada, 'no se encontró el Mapa del ecosistema'); continue; }
  if (/recorrido-idea/.test(sec)) falla(portada, 'el Mapa volvió a mostrar la frase de remate de cada riel (Andrés, 20 de diciembre de 2026: los usuarios no la entendían)');
  if (/class="estaciones"/.test(sec)) falla(portada, 'el Mapa volvió a dibujar estaciones unidas por una línea: se leen como un flujo (Andrés, 20 de diciembre de 2026)');
  if (/data-recorrido|class="recorridos?"/.test(sec)) falla(portada, 'el Mapa volvió a mostrar un bloque por riel: lo filtrado se ve en las tarjetas de plataforma (Andrés, 21 de diciembre de 2026)');
  if (/class="mapa-resumen"/.test(sec)) falla(portada, 'el Mapa volvió a abrir con el conteo de plataformas y módulos: «eso es irrelevante» (Andrés, 21 de diciembre de 2026)');
  const tabla = (sec.match(/<details class="mapa-tabla">[\s\S]*?<\/details>/) || [])[0] ?? '';
  const cabeza = (tabla.match(/<thead>[\s\S]*?<\/thead>/) || [])[0] ?? '';
  const grupos = [...cabeza.matchAll(/<th colspan="(\d+)" scope="colgroup">/g)].map((m) => Number(m[1]));
  const columnas = [...cabeza.matchAll(/<th scope="col">([^<]+)<\/th>/g)].map((m) => m[1]).slice(1);
  if (grupos.length !== 2 || columnas.length < 4) falla(portada, `la tabla del Mapa debe cruzar cada capacidad con canal e institución y tiene ${columnas.length} columnas`);
  const filas = [...tabla.matchAll(/<tr data-fila="([^"]+)">([\s\S]*?)<\/tr>/g)];
  if (filas.length !== 9) falla(portada, `la tabla del Mapa debe tener 9 capacidades (4 rieles, 4 hilos y crédito personal) y tiene ${filas.length}`);
  for (const [, id, fila] of filas) {
    const si = [...fila.matchAll(/<td class="(si|no)">/g)].map((m) => m[1] === 'si');
    if (!si.slice(0, grupos[0]).some(Boolean) || !si.slice(grupos[0]).some(Boolean)) falla(portada, `la capacidad ${id} del Mapa no dice en qué canal o en qué institución`);
  }
  const botones = [...sec.matchAll(/<button type="button" data-hilo="([^"]+)"/g)].map((m) => m[1]).filter((h) => h !== 'todo');
  if (botones.join(' ') !== filas.map((f) => f[1]).join(' ')) falla(portada, 'los botones del Mapa no son las mismas capacidades que la tabla');
}

// «Lo que hago» (Andrés, 11 y 13 de diciembre de 2026): tres pilares, cada uno con su ícono decorativo, cuándo te sirve,
// lo que hago en 3 bullets, sus métodos y herramientas y el caso donde se ve aplicado (un enlace a una página de caso que existe). Sin siglas que se lean de otra forma
// («PRD» se confunde con un partido político) ni «trazabilidad normativa»: Andrés se apega a las normas, no las interpreta.
for (const portada of ['/', '/en/']) {
  const sec = ((html.get(portada) ?? '').match(/<section[^>]*id="que-hago"[\s\S]*?<\/section>/) || [])[0] ?? '';
  const pilares = [...sec.matchAll(/<article>([\s\S]*?)<\/article>/g)].map((m) => m[1]);
  if (pilares.length !== 3) falla(portada, `«Lo que hago» debe tener 3 pilares y tiene ${pilares.length}`);
  for (const a of pilares) {
    const titulo = textoPlano((a.match(/<h3[^>]*>([\s\S]*?)<\/h3>/) || [])[1] ?? '').trim();
    if (!/<h3 class="h3 hago-t"><span class="hago-ico" aria-hidden="true"><svg [^>]*focusable="false"/.test(a)) falla(portada, `el pilar «${titulo}» no lleva su ícono decorativo (aria-hidden)`);
    if (!/<p class="hago-cuando"><span class="hago-k">[^<]+<\/span> \S/.test(a)) falla(portada, `el pilar «${titulo}» no dice cuándo lo necesitas`);
    if ((a.match(/<li class="chip"/g) || []).length < 5) falla(portada, `el pilar «${titulo}» tiene menos de 5 métodos y herramientas`);
    // Los chips van en dos grupos con nombre (primero Métodos, luego Herramientas): los revisa verify-chips.mjs.
    // Cómo lo hago: 3 pasos en una lista numerada (Andrés, 17 de diciembre de 2026: «que se entienda que es un flujo»),
    // con role="list" porque Safari quita la semántica de lista a un <ol> sin viñetas; y cada paso es una acción, sin cifras.
    if (!/<ol [^>]*class="hago-hacer" role="list">(?:<li>[^<]+<\/li>){3}<\/ol>/.test(a)) falla(portada, `el pilar «${titulo}» no dice cómo lo hago en 3 pasos numerados`);
    // Andrés, 20 de diciembre de 2026: «arriba de cada proceso» un rótulo con el estilo de Métodos y Herramientas, que
    // nombra la lista. El título va primero y fuera de las columnas, para que el rótulo no quede a su lado.
    const como = a.match(/<div class="hago-como">\s*<p class="hago-k" id="([^"]+)">([^<]+)<\/p>\s*<ol aria-labelledby="([^"]+)" class="hago-hacer"/);
    if (!como || como[1] !== como[3]) falla(portada, `el pilar «${titulo}» no lleva el rótulo «${portada === '/' ? 'Cómo lo hago' : 'How I do it'}» arriba de sus pasos, nombrando la lista`);
    if (!/^\s*<h3 /.test(a)) falla(portada, `en el pilar «${titulo}» el título debe ir primero, en su propio renglón`);
    for (const paso of (a.match(/<ol [^>]*class="hago-hacer"[^>]*>([\s\S]*?)<\/ol>/) || [])[1]?.match(/<li>[^<]+/g) ?? []) if (/\d/.test(paso)) falla(portada, `en «${titulo}», el paso «${paso.slice(4)}» lleva una cifra: los pasos son acciones; las cifras van en el CV`);
    if (!/<p class="hago-obtienes"><b>[^<]+<\/b> \S/.test(a)) falla(portada, `el pilar «${titulo}» no cierra con qué obtienes`);
    const caso = (a.match(/<p class="hago-caso"><span class="hago-k">[^<]+<\/span> <a href="([^"]+)"/) || [])[1];
    if (!caso || !/\/portfolio\/[^/]+\/$/.test(caso.replace(BASE, ''))) falla(portada, `el pilar «${titulo}» no enlaza al caso donde se ve aplicado`);
  }
  const sigla = textoPlano(sec).match(/\bPRDs?\b|trazabilidad|traceability/i);
  if (sigla) falla(portada, `«Lo que hago» dice «${sigla[0]}»: en lenguaje llano, «documento de requisitos»`);
}

// Árbol de fases (Andrés, 20 de diciembre de 2026: «verlo como un árbol, como mis skills»). La portada (/ y /en/) y
// Cómo pienso dibujan el mismo árbol desde src/marco.mjs: 11 fases (6 en el tronco, 2 capas y 3 según el proyecto) y
// 50 disciplinas, en listas HTML. Qué fase tiene agente de IA sale de .claude/agents/: cada archivo cuenta, y ninguna
// marca se escribe a mano. El recorrido de la decisión de Banxico marca y nombra las mismas disciplinas que la página.
// Palabras: «agente de IA» (en banca, un agente es una persona) y nunca «vertical» ni «skill».
// Cada fase trae su descripción corta, de 30 palabras o menos (Andrés, 20 de diciembre de 2026), y el tronco va en dos
// tramos rotulados: Construir (fases 1 a 4) y Verificar (5 y 6).
{
  const { FASES, TRONCO, TOTAL_DISCIPLINAS, CON_AGENTE, AGENTES_APARTE, disciplinasDe } = await import('../src/marco.mjs');
  for (const f of FASES) {
    for (const i of ['es', 'en']) {
      const n = (f.desc?.[i] ?? '').trim().split(/\s+/).filter(Boolean).length;
      if (!n) falla('Árbol de fases', `la fase «${f.es}» no tiene descripción corta en ${i === 'en' ? 'inglés' : 'español'}`);
      else if (n > 30) falla('Árbol de fases', `la descripción de «${f.es}» en ${i === 'en' ? 'inglés' : 'español'} tiene ${n} palabras; el máximo es 30`);
    }
  }
  const agentes = (await readdir(join(ROOT, '.claude', 'agents'))).filter((f) => f.endsWith('.md') && !AGENTES_APARTE.has(f));
  if (CON_AGENTE !== agentes.length) falla('Árbol de fases', `hay ${agentes.length} agentes en .claude/agents/ y ${CON_AGENTE} fases marcadas con agente de IA`);
  const marcadas = FASES.flatMap(disciplinasDe).filter((d) => d.d);
  const palabras = (ruta, texto) => {
    if (ruta.startsWith('/en/')) {
      const suelto = texto.match(/.{0,30}(?<!\bAI )\bagents?\b.{0,20}/i);
      if (suelto) falla(ruta, `dice «agent» sin «AI» («${suelto[0].trim()}»)`);
    } else {
      const suelto = texto.match(/.{0,30}\bagentes?\b(?! de IA).{0,20}/i);
      if (suelto) falla(ruta, `dice «agente» sin «de IA» («${suelto[0].trim()}»): en banca, un agente es una persona`);
    }
    const prohibida = texto.match(/.{0,30}\b(verticales?|skills?)\b.{0,20}/i);
    if (prohibida) falla(ruta, `el marco dice «${prohibida[1]}» («${prohibida[0].trim()}»): en el sitio son fases y disciplinas`);
  };
  for (const ruta of ['/', '/en/', '/como-pienso/']) {
    const h = html.get(ruta) ?? '';
    const arbol = (h.match(/<details class="arbol-rec">[\s\S]*?<p class="arbol-nota">[\s\S]*?<\/p>/) || [])[0] ?? '';
    if (!arbol) { falla(ruta, 'no tiene el árbol de fases'); continue; }
    const fases = (arbol.match(/<h3>/g) || []).length;
    if (fases !== FASES.length) falla(ruta, `el árbol tiene ${fases} fases; deben ser ${FASES.length}`);
    if ((arbol.match(/<li class="fase[ "]/g) || []).length !== TRONCO.length || !/<ol class="tronco" role="list"/.test(arbol)) falla(ruta, `el tronco del árbol no es una lista ordenada de ${TRONCO.length} fases`);
    const en = ruta.startsWith('/en/');
    const tramos = [...arbol.matchAll(/<p class="tramo"><span>([^<]+)<\/span><\/p>\s*<ol class="tronco"[^>]*>([\s\S]*?)<\/ol>/g)].map((m) => [m[1], (m[2].match(/<li class="fase[ "]/g) || []).length]);
    const esperados = [[en ? 'Build' : 'Construir', TRONCO.filter((f) => f.tramo === 'construir').length], [en ? 'Verify' : 'Verificar', TRONCO.filter((f) => f.tramo === 'verificar').length]];
    if (JSON.stringify(tramos) !== JSON.stringify(esperados)) falla(ruta, `el tronco no va en sus dos tramos rotulados (${esperados.map(([t, n]) => `${t}: ${n} fases`).join(', ')})`);
    const descs = [...arbol.matchAll(/<p class="nodo-desc">([^<]+)<\/p>/g)].map((m) => m[1]);
    const faltan = FASES.filter((f) => !descs.includes(f.desc[en ? 'en' : 'es'].replace(/&/g, '&amp;')));
    if (descs.length !== FASES.length || faltan.length) falla(ruta, `el árbol no muestra la descripción corta de cada fase (${faltan.map((f) => f.es).join(', ') || `${descs.length} de ${FASES.length}`})`);
    const hojas = (arbol.match(/<li(?: class="d")?>(?!<h3>)/g) || []).length;
    if (hojas !== TOTAL_DISCIPLINAS) falla(ruta, `el árbol tiene ${hojas} disciplinas; deben ser ${TOTAL_DISCIPLINAS}`);
    const conAgente = (arbol.match(/class="(?:fase |rama |capa \S+ )?con-agente"/g) || []).length;
    const etiquetas = (arbol.match(/class="tag agente"/g) || []).length;
    if (conAgente !== CON_AGENTE || etiquetas !== CON_AGENTE) falla(ruta, `el árbol marca ${conAgente} fases con agente de IA (${etiquetas} etiquetas); en .claude/agents/ hay ${CON_AGENTE}`);
    const d = (arbol.match(/<li class="d">/g) || []).length;
    if (d !== marcadas.length) falla(ruta, `el recorrido marca ${d} disciplinas en el árbol; la decisión tocó ${marcadas.length}`);
    const cuenta = textoPlano((arbol.match(/<div class="arbol-rec-c">([\s\S]*?)<\/div>/) || [])[1] ?? '');
    for (const m of marcadas) if (!cuenta.includes(m[ruta.startsWith('/en/') ? 'en' : 'es'])) falla(ruta, `el recorrido no nombra «${m.es}» en su texto: sin él, quien no ve el resaltado no sabe cuáles son`);
    if (!/<details class="arbol-rec">\s*<summary>[^<]+<\/summary>/.test(arbol)) falla(ruta, 'el recorrido no abre con un <summary> nativo');
    palabras(ruta, textoPlano(arbol));
  }
  const cp = html.get('/como-pienso/') ?? '';
  for (const f of FASES) {
    const sec = (cp.match(new RegExp(`<section[^>]*class="sec" id="${f.id}">[\\s\\S]*?</section>`)) || [])[0] ?? '';
    if (!sec) { falla('/como-pienso/', `falta la sección de la fase «${f.es}» (#${f.id})`); continue; }
    const tarjetas = [...sec.matchAll(/<p class="autores"><span class="org">[^<]+<\/span> · ([^<]+)<\/p>\s*<p>[^<]+<\/p>\s*<p class="aplico"><b>La pregunta:<\/b> ¿?[^<]+\?<\/p>/g)];
    if (tarjetas.length !== disciplinasDe(f).length) falla('/como-pienso/', `#${f.id}: ${tarjetas.length} de ${disciplinasDe(f).length} disciplinas traen su organización, sus autores y su pregunta`);
    for (const t of tarjetas) if (t[1].split(', ').length !== 5) falla('/como-pienso/', `#${f.id}: una disciplina no trae cinco autores («${t[1]}»)`);
    const enlaceAgente = (sec.match(new RegExp(`href="${site.repo}/blob/main/\\.claude/agents/([^"]+)"`)) || [])[1];
    if (Boolean(f.agente) !== Boolean(enlaceAgente)) falla('/como-pienso/', `#${f.id}: ${f.agente ? 'falta el enlace a su agente de IA' : 'enlaza a un agente que no existe'}`);
    else if (enlaceAgente && !agentes.includes(enlaceAgente)) falla('/como-pienso/', `#${f.id}: enlaza a .claude/agents/${enlaceAgente}, que no existe`);
  }
  const miradas = ((cp.match(/<ol class="miradas"[^>]*>([\s\S]*?)<\/ol>/) || [])[1]?.match(/<li>/g) || []).length;
  if (miradas !== marcadas.length) falla('/como-pienso/', `la decisión recorrida tiene ${miradas} miradas; el árbol marca ${marcadas.length}`);
  palabras('/como-pienso/', textoPlano((cp.match(/<main[\s\S]*<\/main>/) || [])[0] ?? cp));
}

// Andrés, 20 de diciembre de 2026: «cambia research por investigación en todo el portal en español». Se quedan los
// nombres propios: el método Atomic Research y los cargos tal como se llamaban (UX Researcher, Lead UX Researcher,
// UX & Marketing Researcher). Revisa el texto visible y las descripciones (meta, alt, aria-label, title).
// Las recomendaciones de Sobre mí (y la del inicio) van tal como las escribieron sus autores (Andrés, 20 de diciembre de
// 2026): son palabras de otras personas y no se corrigen, así que no cuentan para esta regla.
for (const [ruta, pagina] of html) {
  if (!/<html lang="es/.test(pagina)) continue;
  const h = pagina.replace(/<figure class="(?:hero-reco-cita|reco)\b[^"]*"[^>]*>[\s\S]*?<\/figure>/g, ' ');
  const atributos = [...h.matchAll(/\s(?:content|alt|aria-label|title)="([^"]*)"/g)].map((m) => m[1]).join(' ');
  const texto = `${textoPlano(h)} ${atributos}`.replace(/&amp;/g, '&').replace(/Atomic Research|(?:Lead )?UX (?:& Marketing )?Researcher/g, '');
  const resto = texto.match(/.{0,30}\bresearch\w*.{0,30}/i);
  if (resto) falla(ruta, `dice «research» en español («${resto[0].trim()}»): usa «investigación»`);
}

// Pie de cada recomendación (Andrés, 21 de diciembre de 2026, viendo el sitio en celular): nombre y, separado por
// .reco-sep, el cargo y la empresa. Así la hoja de estilos puede poner el nombre en su renglón y esconder el punto medio
// en celular. Lo arma pieReco() de src/recomendaciones.mjs en el inicio y Sobre mí.
for (const [ruta, pagina] of html) {
  for (const m of pagina.matchAll(/<figure class="(?:hero-reco-cita|reco)\b[^"]*"[^>]*>[\s\S]*?<figcaption>([\s\S]*?)<\/figcaption>/g)) {
    if (!/^(?:<span lang="[^"]+">)?<b(?: lang="[^"]+")?>[^<]+<\/b>(?:<span class="reco-sep"> · <\/span>|(?:<\/span>)?$)/.test(m[1])) { falla(ruta, `el pie de una recomendación no separa el nombre del cargo con .reco-sep («${textoPlano(m[1]).trim()}»): usa pieReco()`); break; }
  }
}

// «Adaptado a», nunca «conforme a» las Guías (regla del PR #37, aplicada a todo el sitio el 20 de diciembre de 2026):
// «conforme a» se lee como cumplimiento certificado, y el caso es una propuesta de autor con datos simulados.
for (const [ruta, pagina] of html) {
  const dice = textoPlano(pagina).match(/.{0,30}\bconforme a (?:las |sus )?(?:nuevas )?Guías.{0,20}/i);
  if (dice) falla(ruta, `dice «conforme a las Guías» («${dice[0].trim()}»): usa «adaptado a», que no promete cumplimiento certificado`);
}

// Sigla PRD (Andrés, 17 de diciembre de 2026): en cada página, la primera vez va completa, «documento de requisitos de
// producto (PRD)» o «product requirements document (PRD)», y luego basta la sigla: quien no la conoce no la lee como
// partido político, y reclutadores y sistemas de vacantes (ATS) la siguen encontrando (WCAG 3.1.4). La portada no la
// usa, ni en el ejemplo del buscador, que sale en todas las páginas.
for (const [ruta, h] of html) {
  if (/placeholder="[^"]*\bPRD/.test(h)) falla(ruta, 'el ejemplo del buscador dice «PRD»: la portada no usa la sigla');
  const t = textoPlano(h);
  const m = t.match(/\bPRDs?\b/);
  if (!m) continue;
  if (ruta === '/' || ruta === '/en/') falla(ruta, `la portada dice «${m[0]}»: en lenguaje llano, «documento de requisitos»`);
  else if (!/(documento de requisitos de producto|product requirements documents?) \($/i.test(t.slice(0, m.index))) {
    falla(ruta, `la primera «${m[0]}» de la página va sin desarrollar («…${t.slice(Math.max(0, m.index - 50), m.index + 4).trim()}»): escribe antes «documento de requisitos de producto (PRD)» o «product requirements document (PRD)»`);
  }
}

// Aviso de privacidad al día (Andrés, 21 de diciembre de 2026: «si hubo un cambio relevante que haga en mi página, siempre
// actualiza esta sección»). Lo que se puede revisar sin criterio: lo que el sitio guarda en el navegador es exactamente lo
// que el aviso enumera (GUARDADO en src/pages/privacidad.mjs), no hay cookies ni otras bases del navegador, y la política
// de contenido no deja hablar con otro servidor. Si algo de esto cambia, cambia el aviso y su fecha.
{
  const js = (await Promise.all(['sitio.js', 'tema.js'].map((f) => readFile(join(ROOT, 'src', 'js', f), 'utf8')))).join('\n');
  const constantes = new Map([...js.matchAll(/var (KEY\w*) = '([^']+)'/g)].map((m) => [m[1], m[2]]));
  const usadas = new Map();
  for (const m of js.matchAll(/(localStorage|sessionStorage)\.(?:getItem|setItem|removeItem)\(\s*(?:'([^']+)'|(\w+))/g)) {
    const clave = m[2] ?? constantes.get(m[3]);
    if (!clave) { falla('src/js/sitio.js', `no sé qué clave guarda «${m[0]}»: usa una constante var KEY_… = '…' para que el aviso de privacidad la nombre`); continue; }
    usadas.set(clave, m[1] === 'localStorage' ? 'local' : 'sesion');
  }
  const avisadas = new Map(GUARDADO.map((g) => [g.clave, g.donde]));
  for (const [clave, donde] of usadas) {
    if (avisadas.get(clave) !== donde) falla('Aviso de privacidad', `el sitio guarda «${clave}» en el navegador (${donde}) y el aviso no lo dice así: agrégalo a GUARDADO y actualiza site.privacidadActualizado`);
  }
  for (const clave of avisadas.keys()) if (!usadas.has(clave)) falla('Aviso de privacidad', `el aviso dice que se guarda «${clave}» y el sitio ya no lo guarda: quítalo de GUARDADO y actualiza la fecha`);
  if (/document\.cookie|indexedDB|caches\.open/.test(js)) falla('src/js/sitio.js', 'el sitio usa cookies u otra base del navegador: el aviso de privacidad dice que no; actualízalo antes de publicar');
  const csp = ((await readFile(join(ROOT, 'public', '_headers'), 'utf8')).match(/Content-Security-Policy:([^\n]+)/) || [])[1] ?? '';
  const fuera = csp.split(';').map((d) => d.trim()).filter((d) => /\b(https?:|wss?:|\*)/.test(d.replace(/^upgrade-insecure-requests$/, '')));
  if (!csp) falla('public/_headers', 'no encontré la política de contenido');
  for (const d of fuera) falla('Aviso de privacidad', `la política de contenido deja hablar con otro servidor («${d}»): ese tercero recibe datos de la visita; nómbralo en el aviso de privacidad y actualiza la fecha`);
  const aviso = textoPlano(html.get('/privacidad/') ?? '');
  for (const g of GUARDADO) if (!aviso.includes(g.texto)) falla('/privacidad/', `el aviso no menciona «${g.texto}»`);
}

// ---------- 2. Reglas de contenido (lo que se publica) ----------
const publicables = await archivos(DIST, (f) => /\.(html|txt|xml|css|js|json)$/.test(f) || f.endsWith('_headers'));
for (const f of publicables) {
  const donde = relative(ROOT, f);
  const crudo = await readFile(f, 'utf8');
  const t = f.endsWith('.html') ? textoPlano(crudo) : crudo;
  // Correo (Andrés, 15 de diciembre de 2026): el contacto es por LinkedIn. El único correo publicado es site.correoArco,
  // para derechos ARCO, y solo en el aviso de privacidad y en el índice del buscador en español, que copia su texto.
  const avisoOIndice = /[\\/]privacidad[\\/]index\.html$|[\\/]assets[\\/]busqueda\.[0-9a-f]+\.json$/.test(f);
  for (const m of crudo.matchAll(/[\w.+-]+@gmail\.com/gi)) {
    if (m[0].toLowerCase() !== site.correoArco || !avisoOIndice) falla(donde, `correo de Gmail «${m[0]}» fuera del aviso de privacidad: el contacto es por LinkedIn`);
  }
  if (/ingenier[oa]s?\b/i.test(t)) falla(donde, '«ingeniero» en español: el titular va en inglés, sin traducir');
  if (/product engineer/i.test(t)) falla(donde, '«Product Engineer»: el titular es «Product Designer» hasta que los casos muestren producto de punta a punta hecho con IA');
  for (const frase of t.split(/(?<=[.!?])\s+/)) {
    if (/espiralapp/i.test(frase) && /fintech/i.test(frase)) falla(donde, `Espiralapp es agregador, no fintech: «${frase.slice(0, 90)}…»`);
  }
  if (/(Especificación|Homologación) de Transferencias/i.test(t)) falla(donde, 'nombre de un documento interno de un empleador');
  // Años de experiencia (Andrés, 12 de diciembre de 2026): site.anios manda. 17 en tecnología = 7 en UX + 10 en Growth
  // Marketing; más de 4 de esos años en servicios financieros. Fallan las fórmulas anteriores y cualquier total distinto.
  if (/(más de 10|10\+) (años )?(en diseño de experiencia|diseñando experiencias)|10\+ years of UX|10\+ in user experience|16 años en (digital|TI y software|software y web)|16 years in (digital|IT and software|software and web)|\d+ years in technology/i.test(t)) {
    falla(donde, `años de experiencia anteriores: son más de ${site.anios.total} en tecnología (en inglés «years in tech», Andrés, 12 de diciembre de 2026), ${site.anios.ux} en UX y ${site.anios.growth} en Growth Marketing`);
  }
  // Andrés (12 de diciembre de 2026): «Más de 17 años». Con site.anios.mas el total siempre lleva «más de» / «more than»
  // delante o el «+» pegado («17+»), también en meta descripciones y vistas previas.
  for (const m of t.matchAll(/\b(\d+)(\+?) (?:años en tecnología|years in tech)/gi)) {
    if (Number(m[1]) !== site.anios.total) falla(donde, `«${m[0]}»: el total es ${site.anios.total} (site.anios)`);
    else if (site.anios.mas && !m[2] && !/(?:más de|more than) $/i.test(t.slice(Math.max(0, m.index - 10), m.index))) {
      falla(donde, `«${m[0]}»: son más de ${site.anios.total} años («más de ${site.anios.total} años en tecnología», «${site.anios.total}+ years in tech»)`);
    }
  }
  // Años en servicios financieros (12 de diciembre de 2026): «4+ años en servicios financieros» suelto se leía como toda la
  // carrera. Solo vale atado a su total: en la misma frase («más de 4 de sus 17 años…», «4+ de ellos…») o justo después
  // de «17 años en tecnología», como en el desglose de la tarjeta. Se revisa el crudo para alcanzar también las meta
  // descripciones (vista previa al compartir) y los índices del buscador y de Preguntas rápidas.
  const plano = f.endsWith('.html') ? crudo.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') : crudo;
  for (const m of plano.matchAll(/(?:4\+|más de 4|more than 4) (?:años|years) (?:en|in) (?:servicios financieros|financial services|finanzas|finance)/gi)) {
    const antes = plano.slice(Math.max(0, m.index - 160), m.index);
    if (!new RegExp(`${site.anios.total}\\+? (años en tecnología|years in tech)`, 'i').test(antes)) {
      falla(donde, `«${m[0]}» suelto se lee como toda la carrera: átalo a los ${site.anios.total} años en tecnología («4+ de ellos en servicios financieros», «more than 4 of his ${site.anios.total} years…»)`);
    }
  }
  // Fechas de la norma (Andrés, 10 de diciembre de 2026): nada de cuenta regresiva ni futuro, que caduca solo. Se ancla a la
  // fecha («obligatorias el 14 de diciembre de 2026»). La etiqueta «A 28 días de la obligatoriedad» junto a la fecha de
  // publicación de una nota sí vale: dice cuándo se escribió.
  const caduca = t.match(/A \d+ días de que|faltan \d+ días|(?:become|becomes|will be) mandatory/i);
  if (caduca) falla(donde, `texto que caduca con el tiempo («${caduca[0]}»): ancla la fecha, por ejemplo «obligatorias el 14 de diciembre de 2026»`);
  // Casos sin número (Andrés, 12 de diciembre de 2026: «no aporta nada, la gente lo ignora»). Cada caso se nombra por su
  // título o su tema. Se revisa el archivo crudo para cubrir también <title>, metadatos e índices del buscador y del asistente.
  const numerado = crudo.match(/\b(?:Casos?|Cases?|Case stud(?:y|ies)) \d{2}\b/);
  if (numerado) falla(donde, `caso con número («${numerado[0]}»): nómbralo por su título o su tema, por ejemplo «el caso de las Guías de Banxico»`);
  // Casos sin el nombre de donde trabajó (Andrés, 13 de diciembre de 2026: «los casos de estudio en general sin el nombre de
  // donde trabaja»). Las empresas viven en el CV, el Resume y «Sobre mí»; en el Portfolio y en cada caso, el lugar se describe
  // («una agencia digital», «una startup de software de RH y nómina»). «Improving» queda fuera de la lista: es palabra común en inglés.
  if (/(^|[\\/])portfolio[\\/]/.test(donde)) {
    const empresa = t.match(/\b(?:Kubik|Worky|Coppel|Espiralapp|AMCO|Bioma Digital|Estrasol|Grupo Insoft|Inteco|Fairplay|BluePixel|Create for Life|Ganabet)\b/i);
    if (empresa) falla(donde, `un caso nombra dónde trabajé («${empresa[0]}»): descríbelo sin el nombre, como «una agencia digital»`);
  }
}

// Habilidades del CV y Skills del Resume (Andrés, 9 de diciembre de 2026): sin regulación ni trazabilidad normativa, para no
// leerse como experto legal; sin CoDi ni DiMo en pagos. Diseña apegado a la norma, y eso es lo único que dice.
for (const [ruta, id] of [['/cv/', 'cv-hab'], ['/cv/resume/', 'r-skills']]) {
  const sec = textoPlano(((html.get(ruta) ?? '').match(new RegExp(`<section[^>]*aria-labelledby="${id}"[\\s\\S]*?</section>`)) || [])[0] ?? '');
  if (!sec) { falla(ruta, `no se encontró la sección de habilidades (#${id})`); continue; }
  const prohibido = sec.match(/Regulación:|Regulation:|trazabilidad|traceability|\bCoDi\b|\bDiMo\b/i);
  if (prohibido) falla(ruta, `las habilidades mencionan «${prohibido[0]}»`);
}

// ---------- 3. Secretos en todo el repositorio ----------
// Incluye las claves de los proveedores de IA y de Turnstile (laboratorio/asistente-proveedores/): «sk-» de OpenAI, Claude y
// DeepSeek, «AIza» y «AQ.» de Google, «LLM_» de Meta.
const SECRETOS = /\bsk-[A-Za-z0-9_-]{20,}|\bAIza[A-Za-z0-9_-]{30,}|\bAQ\.[A-Za-z0-9_-]{20,}|\bLLM_\d+_[A-Za-z0-9_-]{16,}|\b0x4A[A-Za-z0-9_-]{28,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|xox[baprs]-[A-Za-z0-9-]{10,}/;
for (const f of await archivos(ROOT, (p) => !/\.(woff2|png|jpg|ico)$/.test(p))) {
  if (SECRETOS.test(await readFile(f, 'utf8'))) falla(relative(ROOT, f), 'parece contener una credencial');
}

// ---------- 3b. Cambios de otras personas (Andrés, 21 de diciembre de 2026: se rechazan siempre) ----------
// El aviso que cierra cada propuesta y CONTRIBUTING.md mandan al mismo LinkedIn que el sitio. Ningún flujo usa
// pull_request_target: corre con permisos de escritura ante código ajeno, y GitHub lo bloquea en repositorios públicos.
for (const f of ['.github/workflows/cambios-externos.yml', 'CONTRIBUTING.md']) {
  const enlaces = (await readFile(join(ROOT, f), 'utf8')).match(/https:\/\/www\.linkedin\.com\/[^\s)]*/g) ?? [];
  if (enlaces.length !== 2 || enlaces.some((e) => e !== site.linkedin)) falla(f, 'debe enlazar el LinkedIn del sitio (site.linkedin) una vez en español y otra en inglés');
}
for (const f of await archivos(join(ROOT, '.github', 'workflows'), (p) => /\.ya?ml$/.test(p))) {
  if (/^\s*(?:-\s*)?pull_request_target\b/m.test(await readFile(f, 'utf8'))) falla(relative(ROOT, f), 'usa pull_request_target');
}

// ---------- 4. Cabeceras y mapa del sitio ----------
// public/_headers es la política para el dominio propio (Cloudflare Pages o Netlify). GitHub Pages lo ignora: ahí estas
// revisiones solo dicen que el archivo está listo para migrar, no que esas cabeceras protejan hoy (ver el resumen).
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
// Un índice por idioma: el de español solo con páginas en español y el de inglés solo con páginas bajo /en/.
for (const [idioma, patron, nombre] of [['es', /^busqueda\.[0-9a-f]{12}\.json$/, 'buscador'], ['en', /^busqueda-en\.[0-9a-f]{12}\.json$/, 'buscador en inglés']]) {
const indices = (await readdir(join(DIST, 'assets'))).filter((f) => patron.test(f));
if (indices.length !== 1) falla(nombre, `debe haber un índice en assets/ y hay ${indices.length}`);
else {
  const indice = JSON.parse(await readFile(join(DIST, 'assets', indices[0]), 'utf8'));
  const scripts = (await readdir(join(DIST, 'assets'))).filter((f) => /^sitio\.[0-9a-f]{12}\.js$/.test(f));
  for (const f of scripts) {
    if (!(await readFile(join(DIST, 'assets', f), 'utf8')).includes(`'${indices[0]}'`)) falla(nombre, `${f} no apunta al índice de esta publicación`);
  }
  for (const pag of indice.p) {
    const ruta = '/' + pag.u;
    if (!html.has(ruta)) falla(nombre, `el índice apunta a una página que no existe: ${ruta}`);
    if ((ruta === '/en/' || ruta.startsWith('/en/')) !== (idioma === 'en')) falla(nombre, `el índice incluye una página del otro idioma: ${ruta}`);
    if (/noindex/.test(html.get(ruta) ?? '') && !/<meta name="robots" content="noindex, nofollow">/.test(html.get('/') ?? '')) falla(nombre, `el índice incluye una página que no se indexa: ${ruta}`);
  }
  if (indice.p.some((pag) => ['buscar/', 'en/search/', '404.html'].includes(pag.u))) falla(nombre, 'el índice incluye la página de búsqueda o la de error');
  for (const d of indice.d) {
    const ruta = '/' + indice.p[d.p].u;
    if (d.a && html.has(ruta) && !ids.get(ruta).has(d.a)) falla(nombre, `sección con ancla rota: ${ruta}#${d.a}`);
  }
  const norm = (t) => ' ' + t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  const corpus = indice.d.map((d) => norm([indice.p[d.p].t, d.h, d.s ?? '', d.x].join(' ')));
  for (const sug of indice.s) {
    if (!corpus.some((c) => c.includes(norm(sug.t)))) falla(nombre, `la búsqueda sugerida «${sug.t}» no encuentra nada en el sitio`);
  }
  if (indice.s.filter((sug) => sug.d).length < 4) falla(nombre, 'con el campo vacío deben ofrecerse al menos 4 búsquedas sugeridas');
}
}

// ---------- 4e. Vista previa al compartir: descripción, Open Graph, tarjeta de X e imagen (scripts/verify-compartir.mjs) ----------
const compartir = await import('./verify-compartir.mjs');
compartir.estatico({ html, falla, DIST, SITE: site.url });

// ---------- 4f. Posicionamiento: indexación, mapa del sitio y datos estructurados (scripts/verify-seo.mjs) ----------
const seo = await import('./verify-seo.mjs');
seo.estatico({ html, falla, DIST, SITE: site.url });

// Orden de la portada (Andrés, 20 de diciembre de 2026): Hero · ¿Qué te trae por aquí? · Proyectos destacados · Impacto y
// resultados · Lo que hago · Mapa del ecosistema · Cómo pienso · Notas · Contacto. Las Notas solo existen en español. La
// sección Portfolio salió: sus casos en preparación siguen en /portfolio/. «Recomendaciones profesionales» salió el 27 de
// diciembre de 2026.
const EMPRESAS = /\b(?:Kubik|Worky|Coppel|Espiralapp|AMCO|Bioma Digital|Estrasol|Grupo Insoft|Inteco|Fairplay|BluePixel|Create for Life|Ganabet)\b/i;
for (const portada of ['/', '/en/']) {
  const inicio = html.get(portada) ?? '';
  const orden = [...inicio.matchAll(/<section\b[^>]*class="sec"[^>]*id="([^"]+)"/g)].map((m) => m[1]);
  const esperado = ['rutas', 'proyectos', 'impacto', 'que-hago', 'mapa', 'como-pienso', ...(portada === '/' ? ['notas'] : []), 'contacto'];
  if (orden.join() !== esperado.join()) falla(portada, `las secciones van en otro orden: ${orden.join(' · ')} (se esperaba ${esperado.join(' · ')})`);
  const seccion = (id) => (inicio.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`)) || [])[0] ?? '';

  // Proyectos destacados (Andrés, 27 y 28 de diciembre de 2026: tarjeta simple, detalle en el caso). Cada caso con página
  // lleva su área, título corto, una descripción breve y un enlace con sus propias palabras. Tipo de caso, plataforma,
  // alcance, mi rol y qué entregué no van en la tarjeta: están en la ficha de su página, y aquí se revisa que no se
  // pierdan. Una propuesta simulada lo dice en su descripción, para que nadie la lea como un encargo real ni como un
  // resultado medido. Toda la tarjeta es un solo enlace.
  const proyectos = seccion('proyectos');
  const tarjetas = [...proyectos.matchAll(/<a class="caso-feature proyecto" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>\s*<\/li>/g)];
  if (tarjetas.length !== 4) falla(portada, `«Proyectos destacados» debe tener los 4 casos con página y tiene ${tarjetas.length}`);
  const FICHA = portada === '/' ? ['Tipo de caso', 'Plataforma', 'Alcance', 'Mi rol', 'Qué entregué'] : ['Type of case', 'Platform', 'Scope', 'My role', 'What I delivered'];
  const enlacesP = new Set();
  const reales = [];
  for (const [, href, a] of tarjetas) {
    const parte = (re) => textoPlano((a.match(re) || [])[1] ?? '').trim();
    const titulo = parte(/<h3 class="proyecto-t">([\s\S]*?)<\/h3>/);
    const ruta = href.replace(BASE, '');
    if (!/\/portfolio\/[^/]+\/$/.test(ruta)) falla(portada, `el proyecto «${titulo}» no lleva a la página de su caso`);
    if (!titulo || titulo.length > 40) falla(portada, `el título «${titulo}» del proyecto tiene ${titulo.length} caracteres (de 1 a 40, un renglón en escritorio)`);
    // La ficha de su página: rótulo → dato. De ahí sale qué tipo de caso es, que la tarjeta ya no lleva como etiqueta.
    const ficha = new Map([...((html.get(ruta) ?? '').match(/<dl class="facts">([\s\S]*?)<\/dl>/)?.[1] ?? '').matchAll(/<dt>([^<]+)<\/dt><dd>([\s\S]*?)<\/dd>/g)].map((m) => [m[1], textoPlano(m[2]).trim()]));
    for (const dato of FICHA) if (!ficha.get(dato)) falla(ruta, `la ficha del caso no dice «${dato}», que la portada ya no cuenta`);
    const area = parte(/<p class="caso-n">([\s\S]*?)<\/p>/);
    if (!area || area !== ficha.get(portada === '/' ? 'Tema' : 'Topic')) falla(portada, `el proyecto «${titulo}» no dice su área o no es la de su página («${area}»)`);
    const breve = parte(/<p class="proyecto-d">([\s\S]*?)<\/p>/);
    const tipo = ficha.get(FICHA[0]) ?? '';
    const simula = (t) => /datos simulados|simulated data/i.test(t);
    if (simula(tipo) !== simula(breve)) falla(portada, `la descripción del proyecto «${titulo}» ${simula(tipo) ? 'no dice que usa datos simulados' : 'dice que usa datos simulados'} y su página dice «${tipo}»`);
    // Tres tipos y ninguno más: si una ficha se reescribe con otras palabras, el caso no debe saltarse la regla de reserva.
    const clase = [['simulado', simula(tipo)], ['propio', /proyecto propio|personal project/i.test(tipo)], ['real', /proyecto real|real project/i.test(tipo)]].filter(([, es]) => es).map(([c]) => c);
    if (clase.length !== 1) falla(ruta, `la ficha dice «${tipo}» y debe decir una sola de tres: propuesta con datos simulados, proyecto propio o proyecto real`);
    if (clase.includes('real')) reales.push(ruta);
    if (/^(quise|quería|intenté|el reto:)|^(i wanted|i tried|the challenge:)/i.test(breve)) falla(portada, `la descripción del proyecto «${titulo}» empieza titubeante («${breve.split(/\s+/).slice(0, 3).join(' ')}…»): empieza por el hecho o por lo que hice`);
    const palabras = breve.split(/\s+/).filter(Boolean).length;
    if (!palabras || palabras > 28) falla(portada, `la descripción del proyecto «${titulo}» tiene ${palabras} palabras (de 1 a 28)`);
    if (/<d[ltd]\b|class="chip/.test(a)) falla(portada, `el proyecto «${titulo}» vuelve a llevar datos con rótulo o chips: van en la página del caso`);
    const cta = parte(/<span class="caso-cta">([\s\S]*?)<\/span>/);
    if (!cta || enlacesP.has(cta) || /^((leer|ver) (el caso|m[aá]s)|(read|view|see) (the )?case study|(read|learn|see) more)$/i.test(cta)) falla(portada, `el enlace del proyecto «${titulo}» dice «${cta}»: cada proyecto dice qué se ve adentro, sin repetirse`);
    enlacesP.add(cta);
    if (/<a\b/.test(a)) falla(portada, `el proyecto «${titulo}» tiene un enlace dentro de otro`);
  }
  // Columna izquierda (boceto de Andrés, 27 de diciembre de 2026): título, frase corta y, tras una línea, la nota con candado.
  // La frase dice cuántos casos hay. La nota habla por los casos reales, así que cada uno debe decirlo también en su página:
  // sin pantallas y sin cifras o datos internos, en la misma frase.
  const [, bajadaP = '', notaP = ''] = proyectos.match(/<hgroup class="sec-cab"><h2[\s\S]*?<\/h2><p class="sec-bajada">([^<]+)<\/p><p class="sec-nota"><span class="sec-nota-ico" aria-hidden="true"><svg[\s\S]*?<\/svg><\/span><span>([^<]+)<\/span><\/p><\/hgroup>/) || [];
  if (!bajadaP || !notaP) falla(portada, 'la columna izquierda de «Proyectos destacados» lleva título, frase corta y nota con candado, en ese orden');
  const NUMEROS = { tres: 3, cuatro: 4, cinco: 5, seis: 6, three: 3, four: 4, five: 5, six: 6 };
  const dichos = bajadaP.toLowerCase().split(/[^\p{L}\d]+/u).map((p) => NUMEROS[p] ?? Number(p || NaN)).find((n) => !Number.isNaN(n));
  if (bajadaP && dichos !== tarjetas.length) falla(portada, `la frase de «Proyectos destacados» («${bajadaP}») ${dichos ? `dice ${dichos}` : 'no dice cuántos casos hay'} y hay ${tarjetas.length} tarjetas`);
  const RESERVA = portada === '/' ? /No muestro pantallas[^.]*(?:cifras|datos internos)/ : /I don[’']t show [^.]*screens[^.]*(?:figures|internal data)/;
  for (const ruta of reales) {
    if (!RESERVA.test(textoPlano(html.get(ruta) ?? ''))) falla(ruta, 'la nota de la portada dice que los casos profesionales van sin pantallas ni datos internos, y este caso no lo dice en su página');
  }
  const empresaP = textoPlano(proyectos).match(EMPRESAS);
  if (empresaP) falla(portada, `«Proyectos destacados» nombra dónde trabajé («${empresaP[0]}»): el lugar se describe`);

  // Impacto y resultados: tira de cifras del sistema Comprobante (de 3 a 5, sin relleno), cada una con qué mide, cómo se
  // logró y dónde; el lugar se describe (las empresas viven en el CV) y cada cifra está en el CV, su fuente.
  const impacto = seccion('impacto');
  const cifras = [...impacto.matchAll(/<li><p class="imp-n">([\s\S]*?)<\/p><p class="imp-como">([^<]+)<\/p><p class="imp-donde">([^<]+ · [^<]+)<\/p><\/li>/g)];
  if (cifras.length < 3 || cifras.length > 5) falla(portada, `«Impacto y resultados» debe tener de 3 a 5 cifras, cada una con qué mide, cómo y dónde (tiene ${cifras.length})`);
  const cv = textoPlano(html.get('/cv/') ?? '').replace(/[\u00a0\u202f]/g, ' ');
  for (const [, n, como] of cifras) {
    const numeros = [...textoPlano(n + ' ' + como).matchAll(/\d+(?:\s?%|\+)?/g)].map((m) => m[0].replace(/\s?%/, ' %')).filter((x) => /%|\+/.test(x));
    for (const x of numeros) if (!cv.includes(x) && !cv.includes(x.replace(/^\+/, ''))) falla(portada, `la cifra «${x}» de «Impacto y resultados» no está en el CV, su fuente`);
  }
  const empresaI = textoPlano(impacto).match(EMPRESAS);
  if (empresaI) falla(portada, `«Impacto y resultados» nombra dónde trabajé («${empresaI[0]}»): el lugar se describe y la empresa vive en el CV`);
  if (/mentor/i.test(textoPlano(impacto))) falla(portada, '«Impacto y resultados» lleva cifras de mentoría: en la portada no van (Andrés, 9 de diciembre de 2026)');

  // Las recomendaciones de la portada van solo en el hero (Andrés, 27 de diciembre de 2026: «me comentaron que con el hero,
  // basta»). La sección «Recomendaciones profesionales» salió; las 18 completas viven en Sobre mí.
  if (/<figure class="reco\b/.test(inicio)) falla(portada, 'volvió a mostrar tarjetas de recomendación fuera del hero: en la portada van solo en el hero y las 18 completas, en Sobre mí');
}

// ---------- 4d. Idiomas: lang de cada página, pares hreflang, selector, enlaces a páginas sin traducción ----------
const idiomas = await import('./verify-idiomas.mjs');
idiomas.estatico({ html, falla, BASE, SITE: site.url });

// ---------- 4c. Preguntas rápidas: banco publicado, enlaces y página sin JavaScript (scripts/verify-preguntas.mjs) ----------
const preguntasRapidas = await import('./verify-preguntas.mjs');
await preguntasRapidas.estatico({ DIST, html, ids, falla });

// ---------- 4h. Notas que redacta el agente de IA: autoría, aprobación y filtro por industria (scripts/verify-notas.mjs) ----------
const notas = await import('./verify-notas.mjs');
await notas.estatico({ DIST, html, falla });

// ---------- 4i. Métodos y herramientas de «Lo que hago», plegados en celular (scripts/verify-chips.mjs) ----------
const chips = await import('./verify-chips.mjs');
chips.estatico({ html, falla });

// ---------- 4d. Cierres de bloque: un solo estándar (src/components.mjs, cierre()) ----------
// Andrés, 9 de diciembre de 2026: la línea que va debajo de cada bloque y lleva a otra página tiene una sola forma.
// Contexto en una frase y un solo enlace interno que dice a dónde vas (WCAG 2.4.4, sin «ver más» ni «aquí»).
// En la portada, cada sección termina en su cierre salvo el Mapa (su tabla es otra vista del mismo contenido, no un
// destino) y Contacto (cierra la página con botones: es la acción principal).
const SIN_CIERRE = new Set(['mapa', 'contacto']);
for (const [ruta, h] of html) {
  for (const m of h.matchAll(/<p class="cierre">([\s\S]*?)<\/p>/g)) {
    const ctx = textoPlano((m[1].match(/^<span class="cierre-ctx">([\s\S]*?)<\/span> /) || [])[1] ?? '').trim();
    const enlaces = [...m[1].matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
    const texto = textoPlano(enlaces[0]?.[2] ?? '').trim();
    if (!ctx) falla(ruta, `el cierre «${texto}» no lleva su frase de contexto (span.cierre-ctx) antes del enlace`);
    if (enlaces.length !== 1) falla(ruta, `un cierre de bloque lleva ${enlaces.length} enlaces; debe llevar uno`);
    else {
      const href = (enlaces[0][1].match(/\shref="([^"]+)"/) || [])[1] ?? '';
      if (esExterno(href, site.url)) falla(ruta, `el cierre «${texto}» sale del sitio; los cierres llevan a una página de aquí`);
      if (/^(ver|leer)?\s*(m[aá]s|aqu[ií]|clic.*)$/i.test(texto)) falla(ruta, `el cierre dice «${texto}»: el enlace debe decir a dónde vas`);
    }
  }
}
// La portada en inglés (/en/) sigue el mismo estándar.
for (const portada of ['/', '/en/']) {
  const inicio = html.get(portada) ?? '';
  for (const m of inicio.matchAll(/<section\b[^>]*class="sec"[^>]*id="([^"]+)"[\s\S]*?<\/section>/g)) {
    const [sec, id] = m;
    const cierres = (sec.match(/<p class="cierre">/g) || []).length;
    if (SIN_CIERRE.has(id)) { if (cierres) falla(portada, `#${id} no lleva cierre de bloque`); continue; }
    if (cierres !== 1) falla(portada, `#${id} debe terminar en un cierre de bloque y tiene ${cierres}`);
    else if (!/<p class="cierre">(?:(?!<\/p>)[\s\S])*<\/p>\s*<\/div>\s*<\/section>$/.test(sec)) falla(portada, `el cierre de #${id} no es lo último del bloque`);
  }
  for (const viejo of ['ver-todos', 'rutas-preguntas', 'hago-mas']) if (inicio.includes(`class="${viejo}`) || inicio.includes(` ${viejo}"`)) falla(portada, `la portada todavía usa .${viejo}: los cierres usan cierre()`);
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
  // Idioma del navegador en cada prueba: el de la página que abre. Así el aviso «This page is also in English» no
  // aparece donde no toca y las medidas (pliegue, rótulos, foco) son las de quien lee en su idioma.
  // El aviso se prueba aparte, con { idiomaReal: true } y el idioma que se pide en `locale`.
  const nuevoContexto = browser.newContext.bind(browser);
  browser.newContext = async (opciones = {}) => {
    const { idiomaReal, ...resto } = opciones;
    const ctx = await nuevoContexto(resto);
    if (!idiomaReal) {
      await ctx.addInitScript(() => {
        const l = /\/en\//.test(location.pathname) ? ['en-US', 'en'] : ['es-MX', 'es'];
        Object.defineProperty(Navigator.prototype, 'languages', { get: () => l, configurable: true });
        Object.defineProperty(Navigator.prototype, 'language', { get: () => l[0], configurable: true });
      });
    }
    return ctx;
  };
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
        // Se prueba lo que recibe quien visita: con cabeceras, la CSP llega también como cabecera; en GitHub Pages no llega
        // ninguna, y si el servidor de prueba la mandara, la prueba estaría midiendo algo que producción no tiene.
        if (site.cabeceras && !res.headers()['content-security-policy']) falla(donde, 'sin cabecera Content-Security-Policy');
        if (!site.cabeceras && res.headers()['content-security-policy']) falla(donde, 'el servidor de prueba envía una cabecera CSP que GitHub Pages no envía');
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
        // Mientras cuenta, la cifra se ve igual que al final. En el caso de Banxico el estilo de lo que mide alcanzaba a la
        // copia que cuenta y la cifra salía a 13.5 px y en gris (28 de diciembre de 2026).
        const distintas = await page.evaluate(() => [...document.querySelectorAll('[data-conteo]')].filter((v) => {
          const [a, b] = [getComputedStyle(v), getComputedStyle(v.parentElement)];
          return a.fontSize !== b.fontSize || a.color !== b.color || a.fontFamily !== b.fontFamily;
        }).map((v) => `«${v.dataset.fin}» a ${getComputedStyle(v).fontSize} en vez de ${getComputedStyle(v.parentElement).fontSize}`));
        if (distintas.length) falla(donde, `cifras que no se ven igual mientras cuentan: ${distintas.join(', ')}`);
        await page.evaluate(async () => {
          const espera = (ms) => new Promise((r) => setTimeout(r, ms));
          for (let y = 0; y < document.documentElement.scrollHeight; y += Math.round(innerHeight * 0.6)) { scrollTo(0, y); await espera(40); }
          scrollTo(0, document.documentElement.scrollHeight);
        });
        await page.waitForTimeout(1200); // la cifra que más tarda en contar dura 900 ms
        // Estado final de verdad: lo que se anima por tiempo y una sola vez (el verbo de la portada dura 4.9 s) termina
        // antes de medir. Si axe mide a la mitad del fundido del verbo, marca un contraste que nadie ve quieto; en GitHub
        // Actions pasó el 18 de diciembre de 2026 al sumar alto a la portada. Lo que sigue al desplazamiento («revela»)
        // no tiene fin por tiempo y se deja como está.
        await page.evaluate(() => Promise.race([
          Promise.all(document.getAnimations().filter((a) => a.timeline === document.timeline && Number.isFinite(a.effect?.getComputedTiming().endTime)).map((a) => a.finished.catch(() => {}))),
          new Promise((r) => setTimeout(r, 8000)),
        ]));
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
    await elegirTema(page, 'Oscuro');
    await page.reload();
    if ((await page.getAttribute('html', 'data-theme')) !== 'dark') falla('Apariencia', 'el modo oscuro no se aplica o no se recuerda');
    // El cambio se funde en unos 260 ms: se espera a que termine antes de medir
    const temaEs = (t) => page.waitForFunction((t) => document.documentElement.getAttribute('data-theme') === t, t, { timeout: 2000 }).then(() => true, () => false);
    await elegirTema(page, 'Claro');
    if (!(await temaEs('light'))) falla('Apariencia', 'el modo claro no se aplica');
    await page.waitForTimeout(400);
    const fondoClaro = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await elegirTema(page, 'Oscuro');
    if (!(await temaEs('dark'))) falla('Apariencia', 'el modo oscuro no se aplica al pulsarlo');
    await page.waitForTimeout(400);
    const fondoOscuro = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    if (fondoClaro === fondoOscuro) falla('Apariencia', 'el fondo no cambia entre claro y oscuro');
    // El menú de apariencia del encabezado: el botón muestra el ícono de lo elegido, abre con teclado en la opción
    // elegida, las flechas recorren sin cambiar el tema, Escape cierra y regresa el foco, y tocar fuera también cierra.
    {
      const abrirTema = page.locator('.site-head .tema-abrir');
      const menuTema = page.locator('.tema-menu');
      const iconos = () => page.evaluate(() => [...document.querySelectorAll('.tema-abrir .tema-ico')].filter((x) => getComputedStyle(x).display !== 'none').map((x) => x.dataset.icono).join(', '));
      if ((await iconos()) !== 'oscuro') falla('Apariencia', `el botón del encabezado muestra «${await iconos()}» en lugar del ícono de oscuro`);
      if (await menuTema.isVisible()) falla('Apariencia', 'el menú queda abierto después de elegir');
      await abrirTema.focus();
      await page.keyboard.press('Enter');
      if ((await abrirTema.getAttribute('aria-expanded')) !== 'true' || !(await menuTema.isVisible())) falla('Apariencia', 'el botón del encabezado no abre el menú con Enter');
      const enfocada = () => page.evaluate(() => document.activeElement?.getAttribute('data-valor') ?? document.activeElement?.className);
      if ((await enfocada()) !== 'oscuro') falla('Apariencia', `al abrir, el foco no va a la opción elegida (va a ${await enfocada()})`);
      for (const [tema, nombre] of [['dark', 'oscuro'], ['light', 'claro']]) {
        if (tema === 'light') {
          await page.keyboard.press('Escape');
          await elegirTema(page, 'Claro');
          await temaEs('light');
          await page.waitForTimeout(400);
          await abrirTema.click();
        }
        const axeTema = await new AxeBuilder({ page }).include('.tema').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        for (const v of axeTema.violations) falla(`Apariencia, menú abierto (${nombre})`, `accesibilidad ${v.id}: ${v.help}`);
      }
      await page.keyboard.press('ArrowDown');
      if ((await enfocada()) !== 'oscuro') falla('Apariencia', 'la flecha hacia abajo no pasa a la siguiente opción');
      if (!(await temaEs('light'))) falla('Apariencia', 'recorrer las opciones con flechas no debe cambiar el tema');
      await page.keyboard.press('Escape');
      if (await menuTema.isVisible()) falla('Apariencia', 'Escape no cierra el menú');
      if (!(await abrirTema.evaluate((b) => b === document.activeElement))) falla('Apariencia', 'al cerrar con Escape, el foco no regresa al botón');
      await abrirTema.click();
      await page.mouse.click(5, 400);
      if (await menuTema.isVisible()) falla('Apariencia', 'tocar fuera no cierra el menú');
      await elegirTema(page, 'Oscuro');
      await temaEs('dark');
      await page.waitForTimeout(400);
    }
    // Mapa del ecosistema: se maneja con teclado, anuncia el cambio y sigue accesible con un riel activo
    const riel = page.getByRole('button', { name: 'Tarjeta presente', exact: true });
    await riel.focus();
    await page.keyboard.press('Enter');
    if ((await riel.getAttribute('aria-pressed')) !== 'true') falla('Mapa', 'el botón del riel no queda presionado');
    if ((await page.getAttribute('[data-mapa]', 'data-activo')) !== 'tp') falla('Mapa', 'el mapa no marca el riel activo');
    if (!(await page.textContent('[data-mapa-estado]')).includes('Tarjeta presente')) falla('Mapa', 'el lector de pantalla no recibe el cambio');
    if ((await page.locator('.modulos li.en-hilo').count()) === 0) falla('Mapa', 'no se resalta ningún módulo');
    // Lo filtrado se ve en las tarjetas (Andrés, 21 de diciembre de 2026): las plataformas por las que pasa el riel quedan
    // marcadas y las demás se apagan; ninguna queda en medio.
    const marcadas = await page.$$eval('[data-plataforma]', (ps) => ps.map((p) => (p.classList.contains('en-hilo') ? 1 : 0) + (p.classList.contains('fuera') ? 2 : 0)));
    if (!marcadas.includes(1) || !marcadas.includes(2) || marcadas.some((m) => m !== 1 && m !== 2)) falla('Mapa', 'con un riel elegido, las tarjetas no separan las plataformas por las que pasa de las demás');
    for (const tema of ['Claro', 'Oscuro']) {
      await elegirTema(page, tema);
      await page.waitForTimeout(600); // que termine el fundido de las tarjetas antes de medir contraste
      // Con el equipo cargado, 600 ms no alcanzan y axe mide un color a medio cambio (pasó el 28 de diciembre de 2026 en
      // «Claro»): espera a que terminen las transiciones por tiempo, no solo el reloj.
      await page.evaluate(() => Promise.race([
        Promise.all(document.getAnimations().filter((a) => a.timeline === document.timeline && Number.isFinite(a.effect?.getComputedTiming().endTime)).map((a) => a.finished.catch(() => {}))),
        new Promise((r) => setTimeout(r, 8000)),
      ]));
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
    // Rótulos que te acompañan (9 de diciembre de 2026): el título de cada sección (.sec) se queda a la vista mientras la
    // recorres y el de la siguiente lo reemplaza. En celular, solo el título, en un renglón bajo el encabezado; en
    // escritorio, título y bajada en su columna al margen. Bajo 480 px de alto nada se fija (WCAG 1.4.10). Con el teclado,
    // ningún elemento enfocado queda tapado, ni a medias, por el encabezado o por la franja del rótulo (WCAG 2.4.11).
    const conRotulos = RUTAS.filter((r) => /class="sec"/.test(html.get(r)));
    if (!conRotulos.length) falla('Rótulos', 'ninguna página tiene secciones con rótulo al margen');
    const ALTO_ROTULO = 47;
    const VISTAS_ROTULO = [
      { nombre: 'escritorio', width: 1280, height: 900, fija: 'margen' },
      { nombre: 'celular', width: 390, height: 844, fija: 'franja' },
      { nombre: 'celular chico', width: 360, height: 640, fija: 'franja' },
      { nombre: 'celular de 320 px', width: 320, height: 568, fija: 'franja' },
      { nombre: 'celular acostado', width: 844, height: 390, fija: null },
      { nombre: 'zoom al 400 %', width: 320, height: 256, fija: null },
    ];
    for (const v of VISTAS_ROTULO) {
      const ctxR = await browser.newContext({ viewport: { width: v.width, height: v.height }, reducedMotion: 'reduce' });
      const pr = await ctxR.newPage();
      for (const ruta of conRotulos) {
        await pr.goto(base + ruta);
        const donde = `Rótulos de ${ruta} (${v.nombre}, ${v.width}×${v.height})`;
        const secs = await pr.evaluate(() => [...document.querySelectorAll('.sec')].map((s) => ({
          id: s.id,
          forma: s.children.length === 2 && s.children[0].matches('hgroup.sec-cab') && s.children[0].firstElementChild?.matches('h2.sec-label[id]') && !s.querySelector('.sec-label small'),
          posicion: getComputedStyle(s.querySelector('.sec-label') ?? s).position,
          posicionCab: getComputedStyle(s.querySelector('.sec-cab') ?? s).position,
        })));
        if (v === VISTAS_ROTULO[0]) {
          for (const s of secs.filter((s) => !s.forma)) falla(donde, `#${s.id} debe tener dos partes: <hgroup class="sec-cab"> con su h2.sec-label (y la bajada en <p class="sec-bajada">), y el contenido en un solo bloque`);
        }
        if (await pr.locator('.indice').count()) falla(donde, 'una página de caso no usa rótulos fijos: ya tiene su índice «En este caso»');
        if (!v.fija) {
          if (secs.some((s) => s.posicion === 'sticky' || s.posicionCab === 'sticky')) falla(donde, 'con tan poco alto, ningún rótulo debe quedarse fijo (WCAG 1.4.10)');
          continue;
        }
        // A media sección, su rótulo sigue a la vista; cuando llega la siguiente, el anterior ya no está.
        for (const [i, s] of secs.entries()) {
          // Excepción (Andrés, 24 de diciembre de 2026): en escritorio, la columna del título de «¿Qué te trae por aquí?»
          // también lleva su cierre. Un título fijo lo taparía al bajar, así que ahí no se fija; abajo se revisa que no lo sea
          // y que el cierre quede debajo del título.
          if (v.fija === 'margen' && s.id === 'rutas') {
            if (s.posicionCab === 'sticky') falla(donde, 'el título de #rutas se queda fijo en escritorio y taparía el cierre de su columna');
            continue;
          }
          const m = await pr.evaluate(({ id, sig }) => {
            const sec = document.getElementById(id);
            const cab = document.querySelector('.site-head').getBoundingClientRect().bottom;
            // En celular se fija el título (la cabecera se disuelve con display: contents); en escritorio, la cabecera entera.
            const fijo = getComputedStyle(sec.querySelector('.sec-cab')).display === 'contents' ? sec.querySelector('.sec-label') : sec.querySelector('.sec-cab');
            const alto = sec.getBoundingClientRect().height;
            const recorrido = alto - fijo.getBoundingClientRect().height - 240;
            if (recorrido < 120) return null; // sección corta: no hay nada que recorrer
            scrollTo(0, sec.getBoundingClientRect().top + scrollY - cab + 160);
            const f = fijo.getBoundingClientRect();
            const bajada = sec.querySelector('.sec-bajada');
            // Cerca del final de la página no siempre se puede bajar hasta que la siguiente toque el encabezado: ahí no se mide.
            const fuera = sig ? (() => {
              scrollTo(0, document.getElementById(sig).getBoundingClientRect().top + scrollY - cab);
              if (document.getElementById(sig).getBoundingClientRect().top > cab + 1) return null;
              return fijo.getBoundingClientRect().bottom - cab;
            })() : null;
            return { cab, top: f.top, alto: f.height, bajadaFija: bajada ? getComputedStyle(bajada).position === 'sticky' : false, fuera, alto100: innerHeight };
          }, { id: s.id, sig: secs[i + 1]?.id });
          if (!m) continue;
          const esperado = v.fija === 'margen' ? m.cab + 22 : m.cab;
          if (Math.abs(m.top - esperado) > 1.5) falla(donde, `a media sección #${s.id}, su rótulo no se queda a la vista (top ${Math.round(m.top)} px, esperado ${Math.round(esperado)} px)`);
          if (v.fija === 'franja') {
            if (m.alto > ALTO_ROTULO + 1) falla(donde, `el rótulo de #${s.id} ocupa más de un renglón (${Math.round(m.alto)} px): acórtalo o ajusta --alto-rotulo y el tamaño en celular`);
            if (m.bajadaFija) falla(donde, `en celular la bajada de #${s.id} se queda fija: solo el título debe acompañar`);
            if ((m.cab + m.alto) / m.alto100 > 0.3) falla(donde, `el encabezado y el rótulo fijos ocupan ${Math.round(((m.cab + m.alto) / m.alto100) * 100)} % del alto; el máximo es 30 %`);
          }
          if (m.fuera !== null && m.fuera > 1) falla(donde, `cuando llega la sección siguiente, el rótulo de #${s.id} todavía asoma ${Math.round(m.fuera)} px bajo el encabezado`);
        }
        // Al saltar a una sección (o a su título) desde un enlace o el buscador, su rótulo se ve completo y no asoma el anterior.
        for (const [i, s] of secs.entries()) {
          if (!i) continue;
          for (const ancla of [s.id, await pr.evaluate((id) => document.getElementById(id).querySelector('.sec-label').id, s.id)]) {
            const llegada = await pr.evaluate(async ({ ancla, previa, id }) => {
              location.hash = ancla;
              await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
              const cab = document.querySelector('.site-head').getBoundingClientRect().bottom;
              const sel = (sid) => { const sec = document.getElementById(sid); return getComputedStyle(sec.querySelector('.sec-cab')).display === 'contents' ? sec.querySelector('.sec-label') : sec.querySelector('.sec-cab'); };
              // Si la página ya no puede bajar más (las últimas secciones), la anterior sigue en pantalla con razón.
              const alFondo = scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
              return { cab, alFondo, titulo: document.getElementById(id).querySelector('.sec-label').getBoundingClientRect().top, previo: sel(previa).getBoundingClientRect().bottom };
            }, { ancla, previa: secs[i - 1].id, id: s.id });
            if (llegada.titulo < llegada.cab - 1) falla(donde, `al saltar a #${ancla}, el título de la sección queda bajo el encabezado`);
            if (!llegada.alFondo && llegada.previo > llegada.cab + 1) falla(donde, `al saltar a #${ancla}, asoma el rótulo de la sección anterior (#${secs[i - 1].id})`);
          }
        }
        // Foco: recorre la página con Tab de arriba abajo y con Mayús+Tab de abajo arriba.
        if (v.nombre === 'celular de 320 px') continue; // mismo comportamiento que «celular chico»; ahorra tiempo
        for (const [tecla, desde] of [['Tab', 'inicio'], ['Shift+Tab', 'final']]) {
          const total = await pr.evaluate((desde) => {
            const enfocables = [...document.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])')].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden], dialog:not([open]), [inert]'));
            document.activeElement?.blur();
            if (desde === 'final') { scrollTo(0, document.documentElement.scrollHeight); enfocables.at(-1).focus(); } else scrollTo(0, 0);
            return enfocables.length;
          }, desde);
          const tapados = [];
          for (let n = 0; n < total + 2; n++) {
            await pr.keyboard.press(tecla);
            const t = await pr.evaluate(() => {
              const el = document.activeElement;
              if (!el || el === document.body || el.closest('.site-head, .skip')) return null;
              // Lo que tapa la parte de arriba: el encabezado y, si está pegada debajo de él, la franja de un rótulo.
              let tapa = document.querySelector('.site-head').getBoundingClientRect().bottom;
              for (const rot of document.querySelectorAll('.sec-label')) {
                if (getComputedStyle(rot).position !== 'sticky') continue;
                const rr = rot.getBoundingClientRect();
                if (rr.top <= tapa + 1 && rr.bottom > tapa) tapa = rr.bottom;
              }
              const r = el.getBoundingClientRect();
              if (!r.height || r.top >= tapa - 1) return null;
              // Tapado por completo nunca (2.4.11). A medias, solo si no cabe en lo que queda libre: una tabla o una tarjeta
              // más alta que la pantalla no puede verse entera, y basta con que se vea una parte con su contorno de foco.
              const cabe = r.height <= innerHeight - tapa - 8;
              if (r.bottom > tapa && !cabe) return null;
              const nombre = (el.getAttribute('aria-label') || el.textContent || el.tagName).replace(/\s+/g, ' ').trim().slice(0, 50);
              return `«${nombre}» (${r.bottom <= tapa ? 'tapado por completo' : `tapado ${Math.round(tapa - r.top)} px`})`;
            });
            if (t && !tapados.includes(t)) tapados.push(t);
          }
          for (const t of tapados.slice(0, 4)) falla(`${donde}, foco con ${tecla}`, `${t}: lo fijo de arriba tapa el elemento enfocado (WCAG 2.4.11)`);
        }
      }
      await ctxR.close();
    }
    // Cierres de bloque en la portada: todos se ven igual. Misma letra y color en el contexto y en el enlace, la flecha,
    // la misma distancia entre la línea de arriba y el texto, el enlace alineado al borde izquierdo de su contexto y de
    // al menos 24 px de alto (WCAG 2.5.8). En claro y oscuro, escritorio y celular.
    for (const combo of COMBOS) {
      const ctxC = await browser.newContext({ colorScheme: combo.colorScheme, viewport: combo.viewport, reducedMotion: 'reduce' });
      const pc = await ctxC.newPage();
      await pc.goto(base + '/');
      const cierres = await pc.evaluate(() => [...document.querySelectorAll('.cierre')].map((c) => {
        const ctx = c.querySelector('.cierre-ctx'), a = c.querySelector('a');
        const cs = getComputedStyle(c), cc = getComputedStyle(ctx), ca = getComputedStyle(a), flecha = getComputedStyle(a, '::after').content;
        const rc = c.getBoundingClientRect(), rx = ctx.getBoundingClientRect(), ra = a.getBoundingClientRect();
        // La línea de arriba es la del cierre o, si no tiene, el borde de abajo de lo que va antes (la lista de rutas).
        // Se mide desde el borde de arriba de la línea en los dos casos.
        let linea = parseFloat(cs.borderTopWidth) >= 1 ? rc.top : null;
        if (linea == null) {
          const prev = c.previousElementSibling, ultimo = prev?.lastElementChild ?? prev;
          for (const el of [prev, ultimo]) { const b = el && parseFloat(getComputedStyle(el).borderBottomWidth); if (b >= 1) linea = el.getBoundingClientRect().bottom - b; }
        }
        // En escritorio, el cierre de «¿Qué te trae por aquí?» va en la columna del título, debajo de él y sin línea
        // (estructura de Andrés, 24 de diciembre de 2026): ahí se mide contra el título, no contra una línea.
        const titulo = c.closest('#rutas')?.querySelector('.sec-label'), lista = c.closest('#rutas')?.querySelector('.rutas');
        const margen = titulo && lista && rc.right <= lista.getBoundingClientRect().left ? (() => {
          const rt = titulo.getBoundingClientRect();
          return { bajoTitulo: Math.round(rx.top - rt.bottom), izq: Math.round(rx.left - rt.left) };
        })() : null;
        return {
          margen,
          texto: a.textContent.trim(),
          estilo: [cc.fontSize, cc.color, cc.fontWeight, ca.fontSize, ca.fontWeight, ca.color, ca.textDecorationLine].join(' | '),
          flecha: flecha.includes('→'),
          aire: linea == null ? null : Math.round(rx.top - linea),
          izq: Math.round(ra.left - rx.left),
          alto: ra.height,
          enLinea: ra.top >= rx.bottom - 1,
        };
      }));
      const donde = `Cierres de la portada (${combo.nombre})`;
      if (cierres.length < 5) falla(donde, `se esperaban 5 cierres de bloque y hay ${cierres.length}`);
      const estilos = new Set(cierres.map((c) => c.estilo));
      if (estilos.size > 1) falla(donde, `no todos se ven igual: ${[...estilos].join(' ≠ ')}`);
      const conLinea = cierres.filter((c) => !c.margen);
      const aires = new Set(conLinea.map((c) => c.aire));
      if (aires.size > 1 || aires.has(null)) falla(donde, `la distancia entre la línea y el texto cambia (${conLinea.map((c) => `${c.texto}: ${c.aire ?? 'sin línea'}`).join(', ')})`);
      const deRutas = cierres.find((c) => c.margen);
      if (combo.viewport.width > 860 && !deRutas) falla(donde, 'en escritorio, el cierre de «¿Qué te trae por aquí?» debe ir en la columna del título, a la izquierda de la lista');
      if (deRutas && (deRutas.margen.bajoTitulo < 8 || deRutas.margen.bajoTitulo > 48)) falla(donde, `el cierre «${deRutas.texto}» queda a ${deRutas.margen.bajoTitulo} px del título; debe ir debajo, a entre 8 y 48 px`);
      if (deRutas && deRutas.margen.izq !== 0) falla(donde, `el cierre «${deRutas.texto}» no arranca en el borde izquierdo del título (${deRutas.margen.izq} px)`);
      for (const c of cierres) {
        if (!c.flecha) falla(donde, `«${c.texto}» no lleva su flecha`);
        if (c.izq !== 0) falla(donde, `«${c.texto}» no arranca en el borde izquierdo de su contexto (${c.izq} px)`);
        if (!c.enLinea) falla(donde, `«${c.texto}» no va debajo de su contexto`);
        if (c.alto < 24) falla(donde, `«${c.texto}» mide ${c.alto} px de alto; el mínimo es 24 (WCAG 2.5.8)`);
      }
      await ctxC.close();
    }
    // «¿Qué te trae por aquí?» entre el celular y la laptop ancha: los datos nunca se enciman ni se salen de su columna
    // (con 900 px de ancho, lado a lado, cada columna medía 70 px y las palabras se montaban). Entre 861 y 1199 px van
    // debajo de los enlaces.
    {
      const ctxA = await browser.newContext({ reducedMotion: 'reduce' });
      const pa = await ctxA.newPage();
      for (const inicio of ['/', '/en/']) {
        for (const width of [900, 1024, 1199, 1280, 1440]) {
          await pa.setViewportSize({ width, height: 900 });
          await pa.goto(base + inicio);
          const malos = await pa.evaluate(() => [...document.querySelectorAll('#rutas .ruta-ficha > div')]
            .filter((x) => x.checkVisibility() && (x.scrollWidth > x.clientWidth + 1 || x.getBoundingClientRect().width < 120))
            .map((x) => x.querySelector('dt').textContent.trim()));
          if (malos.length) falla(`«¿Qué te trae por aquí?» de ${inicio} en ${width} px`, `los datos ${malos.join(', ')} no caben en su columna (menos de 120 px o se salen)`);
        }
      }
      await ctxA.close();
    }
    // Impacto y resultados (boceto de Andrés, 28 de diciembre de 2026): el logro se lee primero. La cifra va en verde
    // (--pine), en un solo renglón y al menos al triple del tamaño de lo que mide; lo que mide va en negritas. En cada ancho,
    // las cuatro se acomodan igual: al lado donde la columna da para la más larga (AL_LADO) y debajo en los demás; nada se
    // sale de su columna.
    {
      const ctxI = await browser.newContext({ reducedMotion: 'reduce' });
      const pi = await ctxI.newPage();
      const AL_LADO = new Set([700, 1199, 1280, 1366, 1920]);
      for (const inicio of ['/', '/en/']) {
        for (const width of [320, 375, 430, 700, 768, 1024, 1199, 1280, 1366, 1920]) {
          await pi.setViewportSize({ width, height: 900 });
          await pi.goto(base + inicio);
          const { verde, cifras } = await pi.evaluate(() => {
            const sonda = document.body.appendChild(document.createElement('i'));
            sonda.style.color = 'var(--pine)';
            const verde = getComputedStyle(sonda).color;
            sonda.remove();
            return { verde, cifras: [...document.querySelectorAll('.impacto-l>li')].map((li) => {
              const b = li.querySelector('.imp-n b'), que = li.querySelector('.imp-n>span:not(.vh)');
              const cb = getComputedStyle(b), cq = getComputedStyle(que), rq = que.getBoundingClientRect(), rb = b.getBoundingClientRect();
              const r = document.createRange(); r.selectNodeContents(b);
              return {
                texto: b.textContent, color: cb.color, razon: parseFloat(cb.fontSize) / parseFloat(cq.fontSize), peso: Number(cq.fontWeight),
                renglones: new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size, alLado: rq.left >= rb.left + r.getBoundingClientRect().width,
                unRenglon: rq.height < parseFloat(cq.fontSize) * 2, sale: li.scrollWidth > li.clientWidth + 1 || r.getBoundingClientRect().right > li.getBoundingClientRect().right + 1,
              };
            }) };
          });
          const donde = `Impacto y resultados de ${inicio} en ${width} px`;
          if (cifras.length < 3) falla(donde, `se esperaban de 3 a 5 cifras y se midieron ${cifras.length}`);
          if (cifras.some((c) => c.alLado !== AL_LADO.has(width))) falla(donde, `las cifras deben llevar lo que miden ${AL_LADO.has(width) ? 'al lado' : 'debajo'} (${cifras.map((c) => `${c.texto}: ${c.alLado ? 'al lado' : 'debajo'}`).join(', ')})`);
          for (const c of cifras) {
            if (c.color !== verde) falla(donde, `«${c.texto}» no va en verde (--pine): ${c.color}`);
            if (c.razon < 3) falla(donde, `«${c.texto}» mide ${c.razon.toFixed(1)} veces lo que su rótulo; debe ser al menos el triple para leerse primero`);
            if (c.peso < 700) falla(donde, `lo que mide «${c.texto}» va a peso ${c.peso}, no en negritas`);
            if (c.renglones !== 1 || !c.unRenglon) falla(donde, `«${c.texto}» o lo que mide se parte en dos renglones`);
            if (c.sale) falla(donde, `«${c.texto}» se sale de su columna`);
          }
        }
      }
      await ctxI.close();
      // Con movimiento, las cifras cuentan desde cero al llegar a ellas (Andrés, 28 de diciembre de 2026: la animación del
      // caso, también en la portada). El lector de pantalla tiene el valor final desde el inicio, lo que mide cada cifra no
      // se mueve mientras cuenta, todas terminan en su valor y al copiar la sección cada cifra sale una vez, sin ceros.
      for (const inicio of ['/', '/en/']) {
        for (const viewport of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
          const ctxN = await browser.newContext({ viewport, reducedMotion: 'no-preference' });
          const pn = await ctxN.newPage();
          await pn.goto(base + inicio);
          const donde = `Impacto y resultados de ${inicio} en ${viewport.width} px, con movimiento`;
          // Más de lo que dura el conteo: si contaran sin que nadie llegue a ellas, aquí ya no estarían en cero.
          await pn.waitForTimeout(1000);
          const copiar = () => pn.evaluate(() => { const s = getSelection(); s.selectAllChildren(document.querySelector('.impacto-l')); const t = s.toString().replace(/\s+/g, ''); s.removeAllRanges(); return t; });
          const cuantas = await pn.locator('.impacto-l>li').count();
          const copiaAntes = await copiar();
          const antes = await pn.evaluate(() => [...document.querySelectorAll('.impacto-l [data-conteo]')].map((v) => ({ ahora: v.textContent, fin: v.previousElementSibling.textContent, lector: v.previousElementSibling.className, oculta: v.getAttribute('aria-hidden') })));
          if (antes.length !== cuantas) falla(donde, `cuentan ${antes.length} cifras de ${cuantas}`);
          for (const c of antes) {
            if (/[1-9]/.test(c.ahora) || c.ahora.replace(/[\d.,]+/, '') !== c.fin.replace(/[\d.,]+/, '')) falla(donde, `«${c.fin}» debe empezar en cero y empieza en «${c.ahora}»`);
            if (c.lector !== 'vh' || c.oculta !== 'true') falla(donde, `el lector de pantalla no oye «${c.fin}» desde el inicio`);
          }
          const { brinco, quedaron, saltan } = await pn.evaluate(async () => {
            const cuadro = () => new Promise((r) => requestAnimationFrame(r));
            const lis = [...document.querySelectorAll('.impacto-l>li')];
            const x = () => lis.map((li) => { const q = li.querySelector('.imp-n>span:not(.vh)').getBoundingClientRect(); return [q.left, q.width, li.getBoundingClientRect().height]; }).flat();
            // Al terminar, la cifra vuelve a su texto original y ya no hay [data-conteo].
            const faltan = () => lis.map((li) => li.querySelector('[data-conteo]')).filter(Boolean);
            const inicio = x();
            const vistos = lis.map(() => new Set());
            const mirar = () => lis.forEach((li, i) => vistos[i].add(li.querySelector('[data-conteo]')?.textContent ?? li.querySelector('.imp-n b').textContent));
            mirar();
            let brinco = 0;
            for (const li of lis) {
              li.scrollIntoView({ block: 'center', behavior: 'instant' });
              for (let t = performance.now(); performance.now() - t < 5000 && faltan().some((v) => li.contains(v));) { await cuadro(); mirar(); x().forEach((v, i) => { brinco = Math.max(brinco, Math.abs(v - inicio[i])); }); }
            }
            return { brinco, saltan: lis.filter((li, i) => vistos[i].size < 3).map((li) => li.querySelector('.imp-n b').textContent), quedaron: faltan().map((v) => `${v.textContent} en vez de ${v.previousElementSibling.textContent}`) };
          });
          if (brinco > 0.5) falla(donde, `algo se mueve ${brinco.toFixed(1)} px mientras las cifras cuentan`);
          if (quedaron.length) falla(donde, `cifras que no llegaron a su valor: ${quedaron.join(', ')}`);
          if (saltan.length) falla(donde, `cifras que saltan de cero a su valor sin contar: ${saltan.join(', ')}`);
          const finales = await pn.locator('.impacto-l .imp-n b').allTextContents();
          antes.forEach((c, i) => { if (finales[i] !== c.fin) falla(donde, `«${c.fin}» termina escrita como «${finales[i]}»`); });
          if (await copiar() !== copiaAntes) falla(donde, 'al copiar la sección antes de llegar a ella, las cifras no salen igual que al final');
          await ctxN.close();
        }
      }
      // Los años de «Trayectoria en resumen» corren desde 1 (Andrés, 28 de diciembre de 2026: «del 1 al 17, pero rápido»).
      // En escritorio la tarjeta se ve al abrir: ningún cuadro puede mostrar «17+» antes de que empiece a correr, y todo
      // termina cuando el verbo apenas hace su primer cambio. En su celular (360 px) esperan a que llegues. Se anota lo que
      // hay en cada cuadro, desde el primero.
      for (const inicio of ['/', '/en/']) {
        for (const viewport of [{ width: 1366, height: 768 }, { width: 360, height: 640 }]) {
          const ctxT = await browser.newContext({ viewport, reducedMotion: 'no-preference' });
          const pt = await ctxT.newPage();
          await pt.addInitScript(() => {
            window.cuadros = [];
            const anotar = () => {
              const c = [...document.querySelectorAll('.receipt .rc-amount, .receipt .rc-sub')];
              if (c.length) {
                const cajas = [...document.querySelectorAll('.receipt .rc-total-t, .receipt .rc-cifra, .receipt .rc-area')].flatMap((e) => { const r = e.getBoundingClientRect(), t = document.querySelector('.receipt').getBoundingClientRect(); return [r.left - t.left, r.top - t.top, r.width, r.height]; });
                window.cuadros.push({ quieta: document.readyState === 'complete' && document.fonts.status === 'loaded', textos: c.map((e) => (getComputedStyle(e).visibility === 'hidden' ? '' : (e.querySelector('[data-conteo]') || e).textContent)), cajas });
              }
              requestAnimationFrame(anotar);
            };
            requestAnimationFrame(anotar);
          });
          await pt.goto(base + inicio);
          const donde = `Trayectoria en resumen de ${inicio} en ${viewport.width} px, con movimiento`;
          const A = site.anios, finales = [`${A.total}${A.mas ? '+' : ''}`, `${A.ux}`, `${A.growth}`, `${A.fin}+`];
          await pt.waitForTimeout(1500);
          if (viewport.width === 360) {
            const abajo = await pt.evaluate(() => document.querySelector('.receipt .rc-total').getBoundingClientRect().top >= innerHeight);
            const espera = await pt.evaluate(() => window.cuadros.at(-1).textos);
            if (abajo && espera.some((x) => !/^1\+?$/.test(x))) falla(donde, `las cifras corren antes de que llegues a la tarjeta (${espera.join(', ')})`);
            await pt.evaluate(() => document.querySelector('.receipt .rc-total').scrollIntoView({ block: 'center', behavior: 'instant' }));
            await pt.waitForTimeout(1500);
          }
          const { cuadros, oye } = await pt.evaluate(() => ({ cuadros: window.cuadros, oye: [...document.querySelectorAll('.receipt .rc-total, .receipt .rc-cifra')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('[aria-hidden="true"]').forEach((x) => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); }) }));
          const primeros = finales.map((f, i) => cuadros.find((c) => c.textos[i])?.textos[i]);
          primeros.forEach((p, i) => { if (p !== finales[i].replace(/\d+/, '1')) falla(donde, `«${finales[i]}» se alcanza a ver como «${p}» antes de correr; debe empezar en 1`); });
          if (cuadros.at(-1).textos.join() !== finales.join()) falla(donde, `las cifras terminan en ${cuadros.at(-1).textos.join(', ')} y deben terminar en ${finales.join(', ')}`);
          // Solo el total: «4+» pasa por dos números y una máquina lenta puede no pintarlos.
          if (new Set(cuadros.map((c) => c.textos[0]).filter(Boolean)).size < 3) falla(donde, `«${finales[0]}» salta a su valor sin correr`);
          // Solo cuadros con la página y las tipografías ya cargadas: lo que se acomoda antes no es por las cifras.
          const completos = cuadros.filter((c) => c.quieta);
          const brinco = Math.max(...completos.flatMap((c) => c.cajas.map((v, i) => Math.abs(v - cuadros.at(-1).cajas[i]))));
          if (brinco > 0.5) falla(donde, `algo de la tarjeta se mueve ${brinco.toFixed(1)} px mientras las cifras corren`);
          if (!oye[0].startsWith(inicio === '/' ? `Más de ${A.total}` : `More than ${A.total}`) || !oye[1].startsWith(`${A.ux} `)) falla(donde, `el lector de pantalla oye ${JSON.stringify(oye)}`);
          await ctxT.close();
        }
      }
    }
    // CV oficial en PDF: el Resume cabe en una página, el CV en tres, y el archivo se guarda con nombre limpio
    await elegirTema(page, 'Claro');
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
    // Resumen del CV y del Resume: máximo 3 renglones impresos (Andrés, 9 de diciembre de 2026). Se mide con el ancho útil
    // de la hoja: Carta 710 px y A4 688 px (márgenes de @page de 14 mm a los lados).
    for (const [ancho, formato] of [[710, 'Carta'], [688, 'A4']]) {
      const ctxRes = await browser.newContext({ viewport: { width: ancho, height: 1000 } });
      const pRes = await ctxRes.newPage();
      await pRes.emulateMedia({ media: 'print' });
      for (const [ruta, sel] of [['/cv/', '#cv-perfil + p'], ['/cv/resume/', '#r-sum + p']]) {
        await pRes.goto(base + ruta);
        const renglones = await pRes.evaluate((s) => {
          const el = document.querySelector(s);
          if (!el) return 0;
          const r = document.createRange();
          r.selectNodeContents(el);
          return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size;
        }, sel);
        if (renglones === 0) falla(`Resumen de ${ruta}`, `no se encontró ${sel}`);
        else if (renglones > 3) falla(`Resumen de ${ruta} (${formato})`, `${renglones} renglones impresos; el máximo es 3`);
      }
      await ctxRes.close();
    }
    // Reducir movimiento (WCAG 2.3.3): el tema cambia al instante y nada se anima
    const ctxQuieto = await browser.newContext({ reducedMotion: 'reduce' });
    const quieto = await ctxQuieto.newPage();
    await quieto.goto(base + '/');
    await elegirTema(quieto, 'Oscuro');
    if ((await quieto.getAttribute('html', 'data-theme')) !== 'dark') falla('Reducir movimiento', 'el tema no cambia al instante');
    if (await quieto.locator('[data-conteo]').count()) falla('Reducir movimiento', 'las cifras de la portada («Trayectoria en resumen» o «Impacto y resultados») cuentan');
    const movimiento = await quieto.evaluate(() => {
      const t = (sel, prop) => { const el = document.querySelector(sel); return el ? getComputedStyle(el)[prop] : `falta ${sel}`; };
      return [t('.ruta', 'transitionDuration'), t('.btn', 'transitionDuration'), t('.verbo > span', 'animationName')];
    });
    if (movimiento[0] !== '0s' || movimiento[1] !== '0s' || movimiento[2] !== 'none') falla('Reducir movimiento', `todavía hay movimiento: ${movimiento.join(', ')}`);
    // El verbo de la portada se queda en «Diseño» y el lector de pantalla oye los cinco verbos
    const verbo = await quieto.evaluate(() => ({
      visibles: [...document.querySelectorAll('.verbo > span')].filter((v) => getComputedStyle(v).opacity === '1').map((v) => v.textContent),
      lector: document.querySelector('#h-hero .vh')?.textContent || '',
    }));
    if (verbo.visibles.join() !== 'Diseño') falla('Reducir movimiento', `el verbo de la portada muestra «${verbo.visibles.join(', ')}» en vez de «Diseño»`);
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

    // Primer pliegue de la portada: titular, recomendación y botón se ven sin bajar, también en una laptop con la barra
    // del navegador y en celular. Desde el 20 de diciembre de 2026 el inicio no lleva tarjetas de casos (viven en «Lo que
    // hago» y en Portfolio): lleva frases textuales de recomendaciones que cambian solas, con nombre, cargo y dónde trabaja quien la escribió.
    // La misma regla para la portada en inglés (/en/): su tarjeta lateral lleva al Resume.
    for (const [inicio, nombre, width, height] of ['/', '/en/'].flatMap((r) => [['Mac de 1440×900 con la barra de Chrome', 1440, 780], ['laptop de 1366×768 con la barra del navegador', 1366, 657], ['laptop de 1280×720 con la barra del navegador', 1280, 609], ['celular', 390, 664]].map((v) => [r, ...v]))) {
      const ctxP = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
      const pp = await ctxP.newPage();
      await pp.goto(base + inicio);
      const PORTADA = inicio === '/' ? 'Portada' : 'Portada en inglés';
      const falla = (donde, que) => errores.push(`${donde === 'Portada' ? PORTADA : donde}: ${que}`);
      const hero = await pp.evaluate(() => {
        const caja = (el) => el?.getBoundingClientRect() ?? { top: Infinity, bottom: Infinity, left: Infinity, right: Infinity, width: Infinity };
        const reco = document.querySelector('.hero .hero-reco');
        return {
          boton: caja(document.querySelector('.hero .btn-row')).bottom,
          titular: caja(document.querySelector('.hero .titular')).bottom,
          estrellas: document.querySelectorAll('.hero .estrellas, .hero a.estrella').length,
          reco: reco ? {
            bottom: caja(reco).bottom, right: caja(reco).right,
            citas: [...reco.querySelectorAll('figure.hero-reco-cita')].map((f) => ({ cita: f.querySelector('blockquote')?.textContent.trim(), pie: f.querySelector('figcaption')?.textContent.replace(/\s+/g, ' ').trim(), nombre: f.querySelector('figcaption b')?.textContent.trim(), vista: getComputedStyle(f).display !== 'none' && getComputedStyle(f).visibility !== 'hidden' })),
            enlace: reco.querySelector('.hero-reco-ctl a')?.getAttribute('href'),
            rota: reco.hasAttribute('data-rota'), pausa: !!reco.querySelector('[data-recos-pausa]:not([hidden])'), flechas: !!reco.querySelector('[data-recos-nav]:not([hidden])'),
            // Pie de cada recomendación: el nombre como bloque y el punto medio a la vista, o no.
            pies: [...document.querySelectorAll('.hero-reco figcaption')].map((c) => ({ b: getComputedStyle(c.querySelector('b')).display, sep: c.querySelector('.reco-sep') ? getComputedStyle(c.querySelector('.reco-sep')).display : null })),
          } : null,
          botones: document.querySelectorAll('.hero .btn-row .btn, .hero .btn-row button').length,
          hablemos: (() => { const a = document.querySelector('.hero .btn-row a.hero-hablemos'); return a ? { href: a.getAttribute('href'), bottom: caja(a).bottom } : null; })(),
          contacto: !!document.querySelector('main #contacto'),
          cv: !!document.querySelector('.hero .receipt a[href$="/cv/"], .hero .receipt a[href$="/en/resume/"]'),
          altoTarjeta: caja(document.querySelector('.hero .receipt')).height,
          anchoTarjeta: caja(document.querySelector('.hero .receipt')).width,
          dominio: document.querySelector('.hero .receipt .rc-dominio-t')?.textContent.trim(),
          renglonesTitular: (() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('.hero .titular .frase')); return new Set([...r.getClientRects()].filter((x) => x.width > 1).map((x) => Math.round(x.top))).size; })(),
          // Renglón de perfil: cuántos renglones ocupa y su color frente al del lugar.
          perfil: (() => { const r = document.querySelector('.hero-role'), d = r?.querySelectorAll('.hero-dato') ?? []; if (!r || d.length < 2) return null; const t = [...d].map((x) => Math.round(x.getBoundingClientRect().top)); return { renglones: new Set(t).size, color: getComputedStyle(d[0]).color, colorLugar: getComputedStyle(d[1]).color, peso: Number(getComputedStyle(d[0]).fontWeight), pesoLugar: Number(getComputedStyle(d[1]).fontWeight) }; })(),
          cifras: [...document.querySelectorAll('.hero .receipt .rc-total, .hero .receipt .rc-desglose > li')].map((p) => p.textContent.replace(/\s+/g, ' ').trim()),
          rutas: [...document.querySelectorAll('#rutas a.ruta')].map((a) => ({ dest: a.querySelector('.ruta-dest')?.textContent, alto: caja(a).height })),
          // Datos de cada público: en escritorio, abiertos y sin flecha; en celular, cerrados al llegar, con la flecha de
          // 44 × 44 px a la altura del nombre. checkVisibility() dice si el dato de verdad se ve (no solo si existe).
          despliegues: [...document.querySelectorAll('#rutas details[data-ruta-datos]')].map((d) => {
            const s = d.querySelector('summary'), rs = s.getBoundingClientRect(), n = d.closest('li').querySelector('.ruta-nombre');
            const rn = n.getBoundingClientRect();
            return {
              quien: n.textContent.trim(),
              abierto: d.open,
              flecha: s.checkVisibility() ? { ancho: Math.round(rs.width), alto: Math.round(rs.height), alNombre: rs.top <= rn.bottom && rs.bottom >= rn.top } : null,
              datos: [...d.querySelectorAll('.ruta-ficha > div')].filter((x) => x.checkVisibility()).length,
            };
          }),
          pilares: [...document.querySelectorAll('#que-hago article')].map((a) => {
            const renglones = (el) => { if (!el) return 0; const r = document.createRange(); r.selectNodeContents(el); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size; };
            return {
              titulo: a.querySelector('h3')?.textContent.trim(),
              cuando: renglones(a.querySelector('.hago-cuando-t')),
              bullets: [...a.querySelectorAll('.hago-hacer > li')].map((li) => renglones(li)),
              obtienes: renglones(a.querySelector('.hago-obtienes')),
              // El recuadro de «¿Cuándo lo necesitas?» mide lo que su texto: no se estira al alto de la columna de los pasos.
              sobraCaja: (() => { const b = a.querySelector('.hago-cuando'), r = document.createRange(); r.selectNodeContents(b); const l = [...r.getClientRects()].pop(); return l ? Math.round(b.getBoundingClientRect().bottom - l.bottom) : 0; })(),
              // Rótulo «Cómo lo hago»: abajo del título y a la altura del rótulo «¿Cuándo lo necesitas?».
              rotulo: (() => { const r = a.querySelector('.hago-como > .hago-k'), c = a.querySelector('.hago-cuando .hago-k'), h = a.querySelector('h3'); return r && c && h ? { texto: r.textContent.trim(), bajoTitulo: r.getBoundingClientRect().top - h.getBoundingClientRect().bottom, desfase: r.getBoundingClientRect().top - c.getBoundingClientRect().top } : null; })(),
              grupos: [...a.querySelectorAll('.hago-grupo')].map((g) => ({ nombre: g.querySelector('.hago-k')?.textContent.trim(), filas: new Set([...g.querySelectorAll('.chip')].map((c) => Math.round(c.getBoundingClientRect().top))).size })),
            };
          }),
        };
      });
      const limite = height - 16;
      if (hero.titular > limite) falla('Portada', `en ${nombre} el titular queda abajo del primer pliegue`);
      if (hero.boton > limite) falla('Portada', `en ${nombre} el botón del inicio queda abajo del primer pliegue (${Math.round(hero.boton)} px de ${height})`);
      // Perfil (Andrés, 21 de diciembre de 2026): «Product Designer en pagos y servicios financieros» pesa más que el lugar
      // y, en escritorio, perfil y lugar van en un solo renglón (en dos, el botón sale del pliegue en 1366).
      if (!hero.perfil) falla('Portada', `en ${nombre} falta el renglón de perfil y lugar arriba del titular`);
      else {
        if (width >= 1280 && hero.perfil.renglones !== 1) falla('Portada', `en ${nombre} el perfil y el lugar ocupan ${hero.perfil.renglones} renglones; van en uno`);
        if (hero.perfil.color === hero.perfil.colorLugar || hero.perfil.peso <= hero.perfil.pesoLugar) falla('Portada', `en ${nombre} el perfil no pesa más que el lugar (color o grosor iguales)`);
      }
      // La tarjeta «Trayectoria en resumen» no crece (631 px en 1366 hasta el 30 de diciembre de 2026; desde que el pie va en
      // un bloque, 583 en español y 563 en inglés, donde ningún área se parte). Si un área del dominio se parte en dos renglones o se suma una fila, «Ver CV y Resume» baja y la
      // tarjeta se descuadra del titular.
      const altoMaximo = inicio === '/' ? 600 : 580;
      if (width === 1366 && hero.altoTarjeta > altoMaximo) falla('Portada', `en ${nombre} la tarjeta «Trayectoria en resumen» mide ${Math.round(hero.altoTarjeta)} px de alto; el máximo es ${altoMaximo}`);
      // Andrés, 30 de diciembre de 2026: 15 % más ancha (medía 361 px en 1366 y 360 en 1440), sin que el titular gane renglones
      // (con el verbo, cuatro en español y tres en inglés; en 1280, tres en los dos).
      if (width >= 1280 && Math.abs(hero.anchoTarjeta - 415) > 3) falla('Portada', `en ${nombre} la tarjeta «Trayectoria en resumen» mide ${Math.round(hero.anchoTarjeta)} px de ancho; van 415`);
      const renglonesVan = inicio === '/' && width >= 1366 ? 3 : 2;
      if (width >= 1280 && hero.renglonesTitular !== renglonesVan) falla('Portada', `en ${nombre} el titular ocupa ${hero.renglonesTitular} renglones bajo el verbo; van ${renglonesVan}`);
      if (hero.dominio !== (inicio === '/' ? 'Dominio de productos financieros' : 'Expertise in financial products')) falla('Portada', `la lista de la tarjeta se titula «${hero.dominio}»`);
      // Cifras de la tarjeta (Andrés, 12 de diciembre de 2026): primero el total grande y debajo su desglose en una fila de
      // tres (UX, Growth y servicios financieros), con las cifras de site.anios. Una «4+» sola se leía como toda la carrera.
      {
        const A = site.anios, en = inicio !== '/';
        const esperado = en
          ? [`${A.mas ? `${A.total}+More than ${A.total}` : A.total} years in tech`, `${A.ux} years in UX Design`, `${A.growth} years in Growth Marketing`, `${A.fin}+More than ${A.fin} years in Financial services`]
          : [`${A.mas ? `${A.total}+Más de ${A.total}` : A.total} años en tecnología`, `${A.ux} años en Diseño UX`, `${A.growth} años en Growth Marketing`, `${A.fin}+Más de ${A.fin} años en Servicios financieros`];
        if (JSON.stringify(hero.cifras) !== JSON.stringify(esperado)) falla('Portada', `la tarjeta «Trayectoria en resumen» debe decir ${JSON.stringify(esperado)} y dice ${JSON.stringify(hero.cifras)}`);
      }
      // Andrés, 28 de diciembre de 2026: las tres áreas en dos renglones («Diseño / UX», «Growth / Marketing», «Servicios /
      // financieros») y ninguna fuera del margen de la tarjeta. En celular se mide también en 360 px (su teléfono), donde
      // «financieros» se comía el margen derecho, y en 320 px (WCAG 1.4.10). Al final la página vuelve a su ancho.
      for (const ancho of nombre === 'celular' ? [320, 360, width] : [width]) {
        await pp.setViewportSize({ width: ancho, height });
        const areas = await pp.evaluate(() => {
          const tarjeta = document.querySelector('.hero .receipt');
          if (!tarjeta) return [];
          const tope = tarjeta.getBoundingClientRect().right - parseFloat(getComputedStyle(tarjeta).paddingRight);
          const cajas = (nodo) => { const r = document.createRange(); r.selectNodeContents(nodo); return [...r.getClientRects()]; };
          return [...tarjeta.querySelectorAll('.rc-desglose > li')].map((li) => {
            const texto = li.querySelector('.rc-area').lastChild;
            const renglones = cajas(texto);
            return {
              texto: texto.textContent,
              renglones: new Set(renglones.map((c) => Math.round(c.top))).size,
              seSale: Math.max(...[...renglones, ...cajas(li.querySelector('.rc-cifra'))].map((c) => c.right)) > tope + 0.5,
            };
          });
        });
        for (const x of areas) {
          if (x.renglones !== 2) falla('Portada', `en ${nombre} (${ancho} px) «${x.texto}» ocupa ${x.renglones} renglón(es) en la tarjeta; las tres áreas van en dos`);
          if (x.seSale) falla('Portada', `en ${nombre} (${ancho} px) «${x.texto}» se sale del margen de la tarjeta`);
        }
        // Pie de la tarjeta (boceto de Andrés, 30 de diciembre de 2026): la formación a la izquierda, con la etiqueta arriba
        // del dato, y el botón a la derecha, a su altura y pegado al margen. En 320 px no caben: el botón baja y ocupa el renglón.
        const pie = await pp.evaluate(() => {
          const t = document.querySelector('.hero .receipt'), r = (s) => t.querySelector(s).getBoundingClientRect();
          const c = t.getBoundingClientRect(), cs = getComputedStyle(t);
          return { dt: r('.rc-rows dt'), dd: r('.rc-rows dd'), boton: r('a.rc-cep'), izq: c.left + parseFloat(cs.paddingLeft) + 1, der: c.right - parseFloat(cs.paddingRight) - 1 };
        });
        const enPie = `en ${nombre} (${ancho} px)`;
        if (pie.dt.bottom > pie.dd.top + 1) falla('Portada', `${enPie} «Formación» no va arriba de su dato`);
        if (Math.abs(pie.boton.right - pie.der) > 1) falla('Portada', `${enPie} el botón al CV no llega al margen derecho de la tarjeta`);
        if (pie.boton.height < 44) falla('Portada', `${enPie} el botón al CV mide ${Math.round(pie.boton.height)} px de alto; el mínimo es 44`);
        const alLado = pie.boton.left >= pie.dd.left + 80 && pie.boton.top < pie.dd.bottom && pie.boton.bottom > pie.dt.top;
        const abajo = pie.boton.top >= pie.dd.bottom && Math.abs(pie.boton.left - pie.izq) <= 1;
        if (!(alLado || (ancho < 360 && abajo))) falla('Portada', `${enPie} el botón al CV no queda a la derecha de la formación`);
      }
      if (hero.estrellas) falla('Portada', 'el inicio volvió a mostrar tarjetas de casos (Andrés, 20 de diciembre de 2026: se ven en «Lo que hago» y en Portfolio)');
      if (!hero.reco || !hero.reco.citas.length) falla('Portada', 'el inicio no tiene la recomendación bajo el titular');
      else {
        // Andrés, 21 de diciembre de 2026: «me gustaría que estuvieran cambiando por medio de un desvanecimiento». Varias
        // recomendaciones del idioma de la página, cada una textual (o un fragmento textual) y con dónde trabaja quien la
        // escribió.
        const nombres = hero.reco.citas.map((c) => c.nombre);
        if (nombres.length < 2) falla('Portada', `el inicio debe ir cambiando entre varias recomendaciones y tiene ${nombres.length}`);
        // Cuáles y en qué orden (Andrés, 23 de diciembre de 2026): las que dejó, primero liderazgo o gestión y al final los
        // operativos, y dentro de cada grupo por tipo de recomendación (ver RECO_INICIO). Las demás siguen en Sobre mí.
        const HERO = ['Alejandra Velásquez', 'Carla Gutiérrez', 'Kimberly Tobias', 'Kay Johnson', 'Eri Muñoz', 'Valeria Pérez Meraz', 'Pedro Pérez Islas'];
        if (nombres.join() !== HERO.join()) falla('Portada', `el inicio debe llevar ${HERO.join(', ')}, en ese orden, y lleva ${nombres.join(', ')}`);
        if (new Set(nombres).size !== nombres.length) falla('Portada', `el inicio repite una recomendación (${nombres.join(', ')})`);
        for (const c of hero.reco.citas) {
          const r = RECOMENDACIONES.find((x) => x.nombre === c.nombre);
          const cita = c.cita?.replace(/^[«\u201c]|[»\u201d]$/g, '').replace(/…$/, '');
          if (!r) { falla('Portada', `la recomendación del inicio es de «${c.nombre}», que no está en src/recomendaciones.mjs`); continue; }
          // En el idioma de la página: textual en el original o en su traducción (Andrés, 21 de diciembre de 2026).
          if (!cita || !textoEn(r, inicio === '/' ? 'es' : 'en').join(' ').includes(cita)) falla('Portada', `la recomendación de ${c.nombre} en el inicio no es textual en el idioma de la página: dice «${cita}»`);
          // Andrés, 21 de diciembre de 2026: «debe verse dónde trabajan».
          const empresa = inicio === '/en/' ? r.empresaEn || r.empresa : r.empresa;
          if (empresa && !c.pie.includes(empresa)) falla('Portada', `la recomendación de ${c.nombre} en el inicio no dice dónde trabaja (${empresa})`);
        }
        // Con movimiento reducido no cambian solas: se ve solo la primera y no hace falta el botón de pausa, pero las flechas
        // de anterior y siguiente sí están (Andrés, 23 de diciembre de 2026).
        if (hero.reco.rota || hero.reco.pausa || hero.reco.citas.filter((c) => c.vista).length !== 1) falla('Portada', `con movimiento reducido, en ${nombre}, las recomendaciones del inicio deben quedarse quietas: una sola y sin botón de pausa`);
        if (!hero.reco.flechas) falla('Portada', `con movimiento reducido, en ${nombre}, faltan las flechas de anterior y siguiente en las recomendaciones del inicio`);
        if (!/\/sobre-mi\/#recomendaciones$/.test(hero.reco.enlace || '')) falla('Portada', `la recomendación del inicio debe llevar a las de Sobre mí (lleva a ${hero.reco.enlace})`);
        if (hero.reco.bottom > limite) falla('Portada', `en ${nombre} la recomendación queda abajo del primer pliegue`);
        // Andrés, 21 de diciembre de 2026, en celular: «en vez del puntito en medio… salto de línea y ya, lo que tiene
        // escrito, su posición y de qué empresa». En celular el nombre va en su renglón y sin punto medio; en escritorio,
        // «Nombre · Cargo · Empresa» en un renglón (punto medio entre cargo y empresa desde el 23 de diciembre de 2026).
        const celular = width <= 560;
        const malPie = hero.reco.pies.find((p) => p.sep !== null && (celular ? p.b !== 'block' || p.sep !== 'none' : p.b === 'block' || p.sep === 'none'));
        if (malPie) falla('Portada', `en ${nombre} el pie de las recomendaciones debe ir ${celular ? 'con el nombre en su renglón y sin el punto medio' : 'en un renglón: «Nombre · Cargo · Empresa»'}`);
        if (hero.reco.right > width) falla('Portada', `en ${nombre} la recomendación se sale de la pantalla`);
      }
      if (hero.botones !== 1) falla('Portada', `el inicio debe tener un solo botón (al portfolio) y tiene ${hero.botones}`);
      // Andrés, 10 de diciembre de 2026: una vía de contacto en la primera pantalla, «Hablemos», que lleva a Contacto.
      if (!hero.hablemos) falla('Portada', 'el inicio no tiene el enlace «Hablemos» junto al botón del portfolio');
      else {
        if (hero.hablemos.href !== '#contacto' || !hero.contacto) falla('Portada', `«Hablemos» debe llevar a la sección Contacto de la misma página (lleva a ${hero.hablemos.href})`);
        if (hero.hablemos.bottom > limite) falla('Portada', `en ${nombre} «Hablemos» queda abajo del primer pliegue`);
      }
      if (!hero.cv) falla('Portada', 'la tarjeta «Trayectoria en resumen» ya no lleva al CV: es el único acceso al CV desde el inicio');
      // A dónde ir, en «¿Qué te trae por aquí?»: cada enlace es fácil de tocar (WCAG 2.5.8 pide 24 px; el sitio da 32).
      for (const r of hero.rutas) if (r.alto < 24) falla('Portada', `en ${nombre} el enlace «${r.dest}» mide ${Math.round(r.alto)} px de alto; el mínimo es 24`);
      // Datos de «¿Qué te trae por aquí?» (Andrés, 24 de diciembre de 2026): en escritorio se ven siempre; en celular
      // empiezan cerrados y se abren con la flecha, con el dedo o con el teclado.
      if (hero.despliegues.length !== 3) falla('Portada', `en ${nombre} «¿Qué te trae por aquí?» debe tener 3 despliegues de datos y tiene ${hero.despliegues.length}`);
      for (const d of hero.despliegues) {
        if (width > 860) {
          if (!d.abierto || d.datos !== 3) falla('Portada', `en ${nombre} los datos de «${d.quien}» no se ven (${d.datos} de 3): en escritorio van siempre abiertos`);
          if (d.flecha) falla('Portada', `en ${nombre} se ve la flecha de «${d.quien}»: en escritorio no hay nada que desplegar`);
        } else {
          if (d.abierto || d.datos) falla('Portada', `en ${nombre} los datos de «${d.quien}» salen abiertos: en celular empiezan cerrados`);
          if (!d.flecha) falla('Portada', `en ${nombre} «${d.quien}» no tiene flecha para ver sus datos`);
          else {
            if (d.flecha.ancho < 44 || d.flecha.alto < 44) falla('Portada', `en ${nombre} la flecha de «${d.quien}» mide ${d.flecha.ancho} × ${d.flecha.alto} px; el mínimo es 44 × 44`);
            if (!d.flecha.alNombre) falla('Portada', `en ${nombre} la flecha de «${d.quien}» no está a la altura de su nombre`);
          }
        }
      }
      if (width <= 860 && hero.despliegues.length) {
        const ultimo = pp.locator('#rutas details[data-ruta-datos] > summary').last();
        await ultimo.click();
        const tocado = await pp.evaluate(() => { const d = [...document.querySelectorAll('#rutas details[data-ruta-datos]')].at(-1); return { abierto: d.open, datos: [...d.querySelectorAll('.ruta-ficha > div')].filter((x) => x.checkVisibility()).length }; });
        if (!tocado.abierto || tocado.datos !== 3) falla('Portada', `en ${nombre}, al tocar la flecha de «${hero.despliegues.at(-1).quien}» no se ven sus 3 datos (${tocado.datos})`);
        await ultimo.focus();
        await pp.keyboard.press('Enter');
        if (await pp.evaluate(() => [...document.querySelectorAll('#rutas details[data-ruta-datos]')].at(-1).open)) falla('Portada', `en ${nombre}, con el teclado (Enter) la flecha de «${hero.despliegues.at(-1).quien}» no cierra sus datos`);
      }
      // Andrés, 12, 13 y 17 de diciembre de 2026: en «Lo que hago», en escritorio, cada «¿Cuándo lo necesitas?» ocupa 3
      // renglones, cómo lo hago son 3 pasos de un renglón cada uno, «Qué obtienes» cabe en uno y los métodos y las
      // herramientas ocupan, cada grupo, 3 filas de chips como máximo. Así los tres pilares se leen parejos y ligeros.
      if (width >= 1280) for (const pl of hero.pilares) {
        if (pl.cuando !== 3) falla('Portada', `en ${nombre}, «¿Cuándo lo necesitas?» de «${pl.titulo}» ocupa ${pl.cuando} renglones; deben ser 3`);
        if (pl.bullets.length !== 3) falla('Portada', `«${pl.titulo}» tiene ${pl.bullets.length} pasos de cómo lo hago; deben ser 3`);
        pl.bullets.forEach((n, k) => { if (n !== 1) falla('Portada', `en ${nombre}, el paso ${k + 1} de «${pl.titulo}» ocupa ${n} renglones; debe caber en uno`); });
        if (pl.obtienes !== 1) falla('Portada', `en ${nombre}, «Qué obtienes» de «${pl.titulo}» ocupa ${pl.obtienes} renglones; debe caber en uno`);
        for (const g of pl.grupos) if (g.filas > 3) falla('Portada', `en ${nombre}, ${g.nombre} de «${pl.titulo}» ocupa ${g.filas} filas de chips; el máximo es 3`);
        if (!pl.rotulo) falla('Portada', `en ${nombre}, «${pl.titulo}» no tiene rótulo arriba de sus pasos`);
        else if (Math.abs(pl.rotulo.desfase) > 1) falla('Portada', `en ${nombre}, «${pl.rotulo.texto}» de «${pl.titulo}» queda ${Math.round(pl.rotulo.desfase)} px fuera de la altura de «¿Cuándo lo necesitas?»`);
      }
      // En cualquier ancho, el rótulo de los pasos queda abajo del título, nunca a su lado (Andrés, 20 de diciembre de 2026).
      for (const pl of hero.pilares) if (pl.sobraCaja > 24) falla('Portada', `en ${nombre}, el recuadro «¿Cuándo lo necesitas?» de «${pl.titulo}» se estira ${pl.sobraCaja} px abajo de su texto`);
      for (const pl of hero.pilares) if (pl.rotulo && pl.rotulo.bajoTitulo < 0) falla('Portada', `en ${nombre}, «${pl.rotulo.texto}» de «${pl.titulo}» queda a la altura del título`);
      await ctxP.close();
    }

    // Verbo de la portada (WCAG 2.2.2): lo que se mueve solo y no tiene botón de pausa da una sola vuelta, termina
    // antes de 5 segundos, abre y se queda en «Diseño» (Andrés, 9 de diciembre de 2026).
    // En inglés, la misma vuelta con «I» fijo: design, test, simplify, research, define, design.
    for (const [inicio, PORTADA, esperada] of [['/', 'Portada', ['Diseño', 'Pruebo', 'Simplifico', 'Investigo', 'Defino', 'Diseño']], ['/en/', 'Portada en inglés', ['design', 'test', 'simplify', 'research', 'define', 'design']]]) {
    const falla = (donde, que) => errores.push(`${donde === 'Portada' ? PORTADA : donde}: ${que}`);
    const ctxV = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
    const pv = await ctxV.newPage();
    await pv.goto(base + inicio);
    const animVerbo = await pv.$$eval('.verbo > span', (vs) => vs.map((v) => {
      const cs = getComputedStyle(v);
      return { nombre: cs.animationName, vueltas: cs.animationIterationCount, ms: (parseFloat(cs.animationDelay) + parseFloat(cs.animationDuration)) * 1000 };
    }));
    if (!animVerbo.length || animVerbo.some((a) => a.nombre === 'none')) falla('Portada', 'el verbo del titular no cambia');
    else {
      if (animVerbo.some((a) => a.vueltas !== '1')) falla('Portada', 'el verbo se repite sin botón de pausa: debe detenerse antes de 5 segundos (WCAG 2.2.2)');
      const dura = Math.max(...animVerbo.map((a) => a.ms));
      if (dura >= 5000) falla('Portada', `el verbo se mueve ${Math.round(dura)} ms sin botón de pausa: debe detenerse antes de 5 segundos (WCAG 2.2.2)`);
      if (await pv.locator('.verbo-pausa, [data-verbo-pausa]').count()) falla('Portada', 'quedó un botón de pausa que ya no hace falta');
      await pv.waitForTimeout(Math.min(dura, 5000) + 250);
      const final = await pv.$$eval('.verbo > span', (vs) => vs.filter((v) => getComputedStyle(v).opacity === '1').map((v) => v.textContent).join());
      if (final !== esperada[0]) falla('Portada', `al terminar, el verbo muestra «${final}» en vez de «${esperada[0]}»`);
      // Ya quieto, repasa la vuelta cuadro por cuadro (cada 50 ms) y anota la palabra que se ve completa, sin repetir seguidas
      const vuelta = await pv.evaluate((total) => {
        const spans = [...document.querySelectorAll('.verbo > span')];
        const anims = spans.flatMap((v) => v.getAnimations());
        anims.forEach((a) => a.pause());
        const vistas = [];
        for (let t = 0; t <= total; t += 50) {
          anims.forEach((a) => { a.currentTime = t; });
          const v = spans.filter((s) => getComputedStyle(s).opacity === '1').map((s) => s.textContent).join('+');
          if (v && v !== vistas[vistas.length - 1]) vistas.push(v);
        }
        return vistas;
      }, dura);
      if (vuelta.join() !== esperada.join()) falla('Portada', `la vuelta del verbo es «${vuelta.join(', ')}» y debe ser «${esperada.join(', ')}»`);
    }
    await ctxV.close();
    }

    // Recomendaciones del inicio (Andrés, 21 de diciembre de 2026: «que estuvieran cambiando por medio de un
    // desvanecimiento»). Cambian solas cada 8 segundos (Andrés, 23 de diciembre de 2026; empiezan después de que el verbo se detiene) con un fundido de
    // opacidad, y como se mueven más de 5 segundos llevan botón de pausa (WCAG 2.2.2) cuyo nombre empieza con lo que se
    // lee (WCAG 2.5.3). También se detienen con el cursor encima o con el foco dentro; la que sale queda fuera del lector y
    // del teclado; el bloque no cambia de alto; y al final de la vuelta regresa a la primera. Con el reloj de la página
    // adelantado a mano para no esperar.
    for (const [inicio, PORTADA, pausar, reanudar] of [['/', 'Portada', 'Pausar', 'Reanudar'], ['/en/', 'Portada en inglés', 'Pause', 'Resume']]) {
      const falla = (que) => errores.push(`${PORTADA}: ${que}`);
      const ctxR = await browser.newContext({ viewport: { width: 1366, height: 657 }, reducedMotion: 'no-preference' });
      const pr = await ctxR.newPage();
      await pr.clock.install();
      await pr.goto(base + inicio);
      const estado = () => pr.evaluate(() => {
        const caja = document.querySelector('.hero [data-recos]');
        if (!caja) return null;
        const citas = [...caja.querySelectorAll('.hero-reco-cita')];
        const b = caja.querySelector('[data-recos-pausa]');
        const cs = getComputedStyle(citas[citas.length - 1]);
        return {
          rota: caja.hasAttribute('data-rota'),
          vistas: citas.filter((c) => !c.hidden && c.getAttribute('aria-hidden') !== 'true').map((c) => c.querySelector('figcaption b')?.textContent.trim()),
          fuera: citas.filter((c) => c.getAttribute('aria-hidden') === 'true' && c.inert).length,
          total: citas.length,
          nombres: citas.map((c) => c.querySelector('figcaption b')?.textContent.trim()),
          alto: Math.round(caja.querySelector('.hero-reco-pila').getBoundingClientRect().height),
          // Alto propio de cada frase con su pie (sin el estirado de la pila): el bloque debe medir lo de la más alta desde
          // que carga, para no crecer al empezar a rotar.
          altos: citas.map((c) => Math.round(c.lastElementChild.getBoundingClientRect().bottom - c.firstElementChild.getBoundingClientRect().top)),
          ocultas: citas.filter((c) => c.hidden).length,
          boton: b && !b.hidden ? { nombre: b.textContent.replace(/\s+/g, ' ').trim(), visible: b.querySelector('[data-recos-texto]')?.textContent.trim() } : null,
          fundido: /\b(opacity|all)\b/.test(cs.transitionProperty) && cs.transitionDuration.split(',').some((d) => parseFloat(d) > 0),
        };
      });
      const soltar = async () => { await pr.mouse.move(1350, 5); await pr.evaluate(() => document.activeElement?.blur()); };
      const e0 = await estado();
      if (!e0) falla('el inicio no tiene recomendaciones que cambien');
      else if (!e0.rota || e0.total < 2) falla('las recomendaciones del inicio no cambian solas');
      else {
        const [primera, segunda, tercera] = [0, 1, 2].map((n) => e0.nombres[n % e0.total]);
        if (e0.vistas.join() !== primera) falla(`al cargar debe verse solo la primera recomendación y se ven «${e0.vistas.join(', ')}»`);
        if (e0.fuera !== e0.total - 1) falla('las recomendaciones que no se ven siguen al alcance del lector de pantalla o del teclado (faltan aria-hidden e inert)');
        if (!e0.boton) falla('las recomendaciones cambian solas y no hay botón para pausarlas (WCAG 2.2.2)');
        else if (e0.boton.visible !== pausar || !e0.boton.nombre.startsWith(pausar)) falla(`el botón de pausa debe decir «${pausar}» y su nombre empezar igual (dice «${e0.boton.visible}», nombre «${e0.boton.nombre}»)`);
        // Todas ocupan el mismo lugar desde que carga: el bloque mide lo de la más alta y no crece al empezar a rotar.
        if (e0.ocultas) falla(`${e0.ocultas} recomendaciones del inicio llevan hidden: así no ocupan su lugar al cargar y el bloque crece al empezar a rotar; usa aria-hidden e inert`);
        if (Math.abs(e0.alto - Math.max(...e0.altos)) > 1) falla(`el bloque de recomendaciones mide ${e0.alto} px y la más alta ${Math.max(...e0.altos)} px: debe reservar el alto de la más alta desde que carga`);
        if (!e0.fundido) falla('las recomendaciones cambian de golpe: deben desvanecerse (transición de opacidad)');
        await pr.clock.runFor(7000);
        if ((await estado()).vistas.join() !== primera) falla('las recomendaciones cambian antes de 8 segundos (deben empezar después de que el verbo se detiene)');
        await pr.clock.runFor(1600);
        const e1 = await estado();
        if (e1.vistas.join() !== segunda) falla(`a los 8 segundos debe verse la segunda recomendación y se ve «${e1.vistas.join(', ')}»`);
        if (e1.alto !== e0.alto) falla(`el bloque de recomendaciones cambia de alto al rotar (${e0.alto} → ${e1.alto} px)`);
        // Pausa con el botón: no cambia aunque pase el tiempo, ni con el cursor y el foco fuera.
        if (e0.boton) {
          await pr.locator('.hero [data-recos-pausa]').click();
          await soltar();
          const e2 = await estado();
          if (e2.boton?.visible !== reanudar) falla(`en pausa el botón debe decir «${reanudar}» (dice «${e2.boton?.visible}»)`);
          await pr.clock.runFor(25000);
          if ((await estado()).vistas.join() !== segunda) falla('las recomendaciones siguen cambiando en pausa');
          await pr.locator('.hero [data-recos-pausa]').click();
          await soltar();
          await pr.clock.runFor(8600);
          if ((await estado()).vistas.join() !== tercera) falla(`al reanudar no avanzan a la siguiente recomendación`);
        }
        // Con el cursor encima o el foco dentro, no cambian.
        await pr.hover('.hero .hero-reco-pila');
        await pr.clock.runFor(25000);
        const conCursor = (await estado()).vistas.join();
        await soltar();
        await pr.locator('.hero .hero-reco-ctl a').focus();
        await pr.clock.runFor(25000);
        const conFoco = (await estado()).vistas.join();
        await soltar();
        if (conCursor !== tercera) falla('las recomendaciones cambian con el cursor encima');
        if (conFoco !== tercera) falla('las recomendaciones cambian con el foco dentro');
        await pr.clock.runFor(8600);
        if (e0.total === 3 && (await estado()).vistas.join() !== primera) falla('al terminar la vuelta no regresan a la primera recomendación');
      }
      await ctxR.close();
    }

    // Tres renglones (Andrés, 23 de diciembre de 2026: «que sean tres líneas siempre»): en un celular de 375 y de 390 px cada
    // fragmento del inicio ocupa tres renglones, en español y en inglés. Cuatro empujarían el botón bajo el pliegue y dos
    // dejarían un hueco (el bloque mide lo de la más alta). En 375 px Andrés vio la de Carla Gutiérrez en cuatro.
    for (const [inicio, PORTADA, locale, ancho] of [['/', 'Portada', 'es-MX', 390], ['/en/', 'Portada en inglés', 'en-US', 390], ['/', 'Portada', 'es-MX', 375], ['/en/', 'Portada en inglés', 'en-US', 375]]) {
      const ctx3 = await browser.newContext({ viewport: { width: ancho, height: 664 }, locale, reducedMotion: 'reduce' });
      const p3 = await ctx3.newPage();
      await p3.goto(base + inicio);
      await p3.evaluate(() => document.fonts.ready);
      const renglones = await p3.evaluate(() => [...document.querySelectorAll('.hero-reco-cita')].map((c) => {
        const p = c.querySelector('blockquote p');
        return [c.querySelector('figcaption b')?.textContent.trim(), Math.round(p.getBoundingClientRect().height / parseFloat(getComputedStyle(p).lineHeight))];
      }));
      const fuera = renglones.filter(([, n]) => n !== 3);
      if (fuera.length) errores.push(`${PORTADA}: en celular (${ancho} px) cada recomendación del inicio debe ocupar tres renglones: ${fuera.map(([q, n]) => `${q} ocupa ${n}`).join(', ')}`);
      await ctx3.close();
    }

    // Anterior y siguiente (Andrés, 23 de diciembre de 2026: «que uno pudiera hacer hacia adelante o atrás las
    // recomendaciones del hero»). Con y sin movimiento: flechas con nombre para el lector (WCAG 4.1.2) de al menos 24 px
    // (WCAG 2.5.8), número de la que se ve, vuelta de la última a la primera y al revés, y deslizar con el dedo. Con
    // «reducir movimiento» el cambio es al instante y nunca cambian solas.
    for (const [inicio, PORTADA, ant, sig] of [['/', 'Portada', 'Recomendación anterior', 'Recomendación siguiente'], ['/en/', 'Portada en inglés', 'Previous recommendation', 'Next recommendation']]) {
      for (const movimiento of ['no-preference', 'reduce']) {
        const quieto = movimiento === 'reduce';
        const falla = (que) => errores.push(`${PORTADA}${quieto ? ' (reducir movimiento)' : ''}: ${que}`);
        const ctxF = await browser.newContext({ viewport: { width: 1366, height: 657 }, reducedMotion: movimiento });
        const pf = await ctxF.newPage();
        await pf.clock.install();
        await pf.goto(base + inicio);
        const ver = () => pf.evaluate(() => {
          const caja = document.querySelector('.hero [data-recos]');
          const citas = [...caja.querySelectorAll('.hero-reco-cita')];
          const vistas = citas.filter((c) => !c.hidden && c.getAttribute('aria-hidden') !== 'true' && getComputedStyle(c).visibility !== 'hidden');
          return { n: vistas.length === 1 ? citas.indexOf(vistas[0]) : -1, cuantas: vistas.length, total: citas.length, cuenta: caja.querySelector('[data-recos-n]')?.textContent.trim() };
        });
        // La pausa va en la misma pastilla que las flechas (Andrés, 23 de diciembre de 2026: versión A, «más limpia»).
        const flechas = await pf.$$eval('.hero [data-recos-nav]:not([hidden]) .hero-reco-flecha', (bs) => bs.map((b) => { const r = b.getBoundingClientRect(); return { nombre: b.getAttribute('aria-label'), w: r.width, h: r.height }; }));
        if (flechas.length !== 2) { falla('faltan las flechas de anterior y siguiente en las recomendaciones'); await ctxF.close(); continue; }
        const pausa = await pf.$$eval('.hero [data-recos-nav]:not([hidden]) [data-recos-pausa]:not([hidden])', (bs) => bs.map((b) => { const r = b.getBoundingClientRect(); return { w: r.width, h: r.height }; }));
        if (!quieto && pausa.length !== 1) falla('el botón de pausa debe ir junto a las flechas, en la misma pastilla');
        if (pausa.some((b) => b.w < 24 || b.h < 24)) falla(`el botón de pausa mide menos de 24 px (${pausa.map((b) => `${Math.round(b.w)}×${Math.round(b.h)}`).join(', ')})`);
        if (flechas[0].nombre !== ant || flechas[1].nombre !== sig) falla(`las flechas deben llamarse «${ant}» y «${sig}» (se llaman «${flechas.map((f) => f.nombre).join('», «')}»)`);
        if (flechas.some((f) => f.w < 24 || f.h < 24)) falla(`las flechas miden menos de 24 px (${flechas.map((f) => `${Math.round(f.w)}×${Math.round(f.h)}`).join(', ')})`);
        const tocar = async (sel) => { const bb = await pf.locator(sel).boundingBox(); await pf.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); };
        const asentar = async () => { if (!quieto) await pf.clock.runFor(500); };
        const v0 = await ver();
        if (v0.n !== 0 || v0.cuenta !== `1/${v0.total}`) falla(`al cargar debe verse la primera y decir «1/${v0.total}» (se ve la ${v0.n + 1}, dice «${v0.cuenta}»)`);
        await tocar('.hero [data-recos-sig]');
        if (quieto && (await ver()).n !== 1) falla('con «reducir movimiento» la siguiente no aparece al instante');
        await asentar();
        const v1 = await ver();
        if (v1.n !== 1 || v1.cuenta !== `2/${v1.total}`) falla(`«${sig}» no lleva a la segunda (se ve la ${v1.n + 1}, dice «${v1.cuenta}»)`);
        await tocar('.hero [data-recos-ant]');
        await asentar();
        await tocar('.hero [data-recos-ant]');
        await asentar();
        const v2 = await ver();
        if (v2.n !== v2.total - 1 || v2.cuenta !== `${v2.total}/${v2.total}`) falla(`desde la primera, «${ant}» debe llevar a la última (se ve la ${v2.n + 1}, dice «${v2.cuenta}»)`);
        await tocar('.hero [data-recos-sig]');
        await asentar();
        if ((await ver()).n !== 0) falla(`desde la última, «${sig}» debe regresar a la primera`);
        // Deslizar a la izquierda sobre la frase: la siguiente.
        await pf.evaluate(() => {
          const pila = document.querySelector('.hero .hero-reco-pila'), r = pila.getBoundingClientRect(), y = r.top + r.height / 2;
          const ev = (tipo, x) => pila.dispatchEvent(new PointerEvent(tipo, { bubbles: true, pointerType: 'touch', clientX: x, clientY: y, isPrimary: true }));
          ev('pointerdown', r.left + r.width * 0.7); ev('pointerup', r.left + r.width * 0.2);
        });
        await asentar();
        if ((await ver()).n !== 1) falla('deslizar a la izquierda sobre la recomendación no lleva a la siguiente');
        if (quieto) {
          await pf.mouse.move(1350, 5);
          await pf.evaluate(() => document.activeElement?.blur());
          const antes = (await ver()).n;
          await pf.clock.runFor(30000);
          if ((await ver()).n !== antes) falla('con «reducir movimiento» las recomendaciones cambian solas');
          if (await pf.locator('.hero [data-recos-pausa]:not([hidden])').count()) falla('con «reducir movimiento» sobra el botón de pausa (no se mueven solas)');
        }
        await ctxF.close();
      }
    }

    // Microinteracciones (Andrés, 17 de diciembre de 2026: «microinteracciones en el Home»). Cada enlace que lleva a otro
    // lugar responde igual con el cursor, con el teclado y al presionar; en una pantalla táctil nada se queda pegado
    // después de tocar; y al imprimir, todo sale en su estado final. Todo con su par en inglés.
    {
      const MI = 'Microinteracciones';
      // Las tarjetas y enlaces que responden: [selector, parte que se subraya, flecha que avanza (pseudo o elemento)]
      const PIEZAS = [['.caso-feature', '.caso-cta'], ['.nota-card', 'h3'], ['.rc-cep', null]];
      const estado = (el, sub) => {
        const cs = getComputedStyle(el), s = sub ? getComputedStyle(el.querySelector(sub)) : cs;
        return { borde: cs.borderTopColor, raya: `${s.textDecorationLine} ${s.textDecorationColor}` };
      };
      const enfocar = async (pg, loc) => { await loc.focus(); await pg.keyboard.press('Shift+Tab'); await pg.keyboard.press('Tab'); };

      // 1. Impresión: con movimiento activo y sin haber bajado, nada sigue animado (lo que aparece al bajar saldría en
      //    blanco) y la barra de lectura no se imprime.
      for (const ruta of ['/', '/en/', '/portfolio/guias-banxico/']) {
        const ctxI = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'no-preference' });
        const pi = await ctxI.newPage();
        await pi.goto(base + ruta, { waitUntil: 'load' });
        await pi.emulateMedia({ media: 'print' });
        await pi.waitForTimeout(100);
        const r = await pi.evaluate(() => ({
          animadas: document.getAnimations().map((a) => { const el = a.effect?.target; return `${el?.tagName.toLowerCase()}.${[...(el?.classList || [])].join('.')} (${a.animationName || a.transitionProperty})`; }),
          progreso: document.querySelector('.progreso') ? getComputedStyle(document.querySelector('.progreso')).display : 'none',
        }));
        for (const a of r.animadas.slice(0, 4)) falla(`${MI}, al imprimir ${ruta}`, `${a} sigue animado: el movimiento va solo en pantalla (@media screen)`);
        if (r.progreso !== 'none') falla(`${MI}, al imprimir ${ruta}`, 'se imprime la barra de lectura');
        await ctxI.close();
      }

      // 2. (Hasta el 20 de diciembre de 2026: el carrusel de tarjetas estrella del inicio en celular. Ya no hay tarjetas.)

      // 3. El mismo estado con el cursor y con el teclado, distinto del reposo. Con «reducir movimiento» el estado se queda
      //    (es color y subrayado) y nada se desplaza.
      for (const ruta of ['/', '/en/']) {
        const ctxP = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
        const pp = await ctxP.newPage();
        await pp.goto(base + ruta);
        for (const [sel, sub] of PIEZAS) {
          const loc = pp.locator(sel).first();
          if (!(await loc.count())) { if (ruta === '/' || sel !== '.nota-card') falla(`${MI}, ${ruta}`, `falta ${sel}`); continue; }
          await loc.scrollIntoViewIfNeeded();
          await pp.mouse.move(0, 0);
          const reposo = await loc.evaluate(estado, sub);
          await loc.hover();
          const cursor = await loc.evaluate(estado, sub);
          const mueve = await loc.evaluate((el) => [getComputedStyle(el).transform, getComputedStyle(el).transitionDuration]);
          await pp.mouse.move(0, 0);
          await enfocar(pp, loc);
          const teclado = await loc.evaluate(estado, sub);
          await pp.evaluate(() => document.activeElement.blur());
          const donde = `${MI}, ${sel} en ${ruta}`;
          if (JSON.stringify(cursor) !== JSON.stringify(teclado)) falla(donde, `con el cursor (${JSON.stringify(cursor)}) no se ve igual que con el teclado (${JSON.stringify(teclado)})`);
          if (cursor.borde === reposo.borde && cursor.raya === reposo.raya) falla(donde, 'no cambia al pasar el cursor');
          if (mueve[0] !== 'none') falla(`${donde}, reducir movimiento`, `se desplaza (${mueve[0]})`);
        }
        // Las flechas nuevas no cambian lo que oye el lector de pantalla
        // («Ver CV y Resume» es todo el enlace; «Ver cómo apliqué las Guías» va al final de la tarjeta, que es un solo enlace).
        for (const [nombre, re] of ruta === '/' ? [['Ver CV y Resume', /^Ver CV y Resume$/], ['Ver cómo apliqué las Guías', /Ver cómo apliqué las Guías$/]] : [['View CV and Resume', /^View CV and Resume$/], ['See how I applied the Guidelines', /See how I applied the Guidelines$/]]) {
          if (!(await pp.getByRole('link', { name: re }).count())) falla(`${MI}, ${ruta}`, `ningún enlace se llama o termina en «${nombre}»`);
        }
        if (await pp.getByRole('link', { name: /→/ }).count()) falla(`${MI}, ${ruta}`, 'el lector de pantalla oye una flecha «→» en un enlace');
        const flechas = await pp.evaluate(() => ['.rc-cep', '.caso-cta'].map((s) => [s, getComputedStyle(document.querySelector(s), '::after').content]));
        for (const [s, c] of flechas) if (!c.includes('→') || !c.includes('/ ""')) falla(`${MI}, ${ruta}`, `${s} no lleva su flecha decorativa (content: ${c})`);
        await ctxP.close();
      }
      // «Ver CV y Resume» con su flecha sigue en un renglón y dentro de la tarjeta
      for (const width of [320, 390, 1366]) {
        for (const ruta of ['/', '/en/']) {
          const ctxL = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: 'reduce' });
          const pl = await ctxL.newPage();
          await pl.goto(base + ruta);
          const { renglones, seSale } = await pl.locator('.rc-cep').evaluate((el) => { const r = document.createRange(); r.selectNodeContents(el); return { renglones: new Set([...r.getClientRects()].map((c) => Math.round(c.top))).size, seSale: el.getBoundingClientRect().right > el.closest('.receipt').getBoundingClientRect().right - parseFloat(getComputedStyle(el.closest('.receipt')).paddingRight) }; });
          if (renglones !== 1) falla(`${MI}, ${ruta} en ${width} px`, `«Ver CV y Resume» ocupa ${renglones} renglones`);
          if (seSale) falla(`${MI}, ${ruta} en ${width} px`, '«Ver CV y Resume» se sale del margen de la tarjeta');
          await ctxL.close();
        }
      }

      // 4. Con movimiento, en escritorio: la tarjeta se levanta (sin sombra suelta: la única del sistema es la del papel) y
      //    la flecha avanza igual con el cursor y con el teclado, y el ícono de «sale del sitio» se asoma en diagonal.
      {
        const ctxM = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'no-preference' });
        const pm = await ctxM.newPage();
        await pm.goto(base + '/');
        await pm.waitForTimeout(900);
        const tr = (sel, pseudo) => pm.evaluate(([s, ps]) => getComputedStyle(document.querySelector(s), ps).transform, [sel, pseudo ?? null]);
        const ESPERA = [
          ['.caso-feature', [['.caso-feature', null, 'matrix(1, 0, 0, 1, 0, -3)'], ['.caso-feature .caso-cta', '::after', 'matrix(1, 0, 0, 1, 4, 0)']]],
          ['.rc-cep', [['.rc-cep', '::after', 'matrix(1, 0, 0, 1, 4, 0)']]],
          ['#contacto a.btn', [['#contacto a.btn .ico-ext', null, 'matrix(1, 0, 0, 1, 2, -2)']]],
        ];
        for (const [sel, partes] of ESPERA) {
          const loc = pm.locator(sel).first();
          await loc.scrollIntoViewIfNeeded();
          for (const via of ['cursor', 'teclado']) {
            await pm.mouse.move(0, 0);
            if (via === 'cursor') await loc.hover(); else await enfocar(pm, loc);
            await pm.waitForTimeout(350);
            for (const [s, ps, esperado] of partes) {
              const v = await tr(s, ps);
              if (v !== esperado) falla(`${MI}, ${s}${ps || ''} con ${via === 'cursor' ? 'el cursor' : 'el teclado'}`, `transform ${v}; se esperaba ${esperado}`);
            }
            const sombra = await loc.evaluate((el) => getComputedStyle(el).boxShadow);
            // La sombra transparente de los enlaces no pinta nada: aparta lugar para el tono del toque (styles/site.css)
            if (sombra !== 'none' && !sombra.startsWith('rgba(0, 0, 0, 0)')) falla(`${MI}, ${sel} con ${via === 'cursor' ? 'el cursor' : 'el teclado'}`, `lleva sombra (${sombra}): la única sombra del sistema es la del papel`);
            if (via === 'teclado') {
              const anim = await loc.evaluate((el) => getComputedStyle(el).animationName);
              if (anim !== 'foco') falla(`${MI}, ${sel} con el teclado`, `el anillo de foco no se asienta (animación «${anim}»)`);
              await pm.evaluate(() => document.activeElement.blur());
            }
          }
        }
        await ctxM.close();
      }

      // 5. Pantalla táctil: no hay «pasar el cursor», así que nada se queda pegado al tocar; mientras el dedo presiona sí
      //    responde (:active, que Safari solo aplica si la página escucha «touchstart»).
      {
        const ctxT = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference', hasTouch: true, isMobile: true });
        // LinkedIn abre en pestaña nueva: no sale a la red
        await ctxT.route((u) => u.origin !== new URL(base).origin, (r) => r.abort());
        const pt = await ctxT.newPage();
        await pt.goto(base + '/');
        await pt.waitForTimeout(900);
        const donde = `${MI}, pantalla táctil`;
        // Lo que se mueve al presionar tiene un transform de reposo explícito (styles/site.css, «Respuesta al toque»)
        const enReposo = (t) => t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)';
        const linkedin = pt.locator('#contacto a.btn').first();
        await linkedin.scrollIntoViewIfNeeded();
        await pt.waitForTimeout(300);
        const fondo = await linkedin.evaluate((el) => getComputedStyle(el).backgroundColor);
        const [pestana] = await Promise.all([ctxT.waitForEvent('page', { timeout: 3000 }).catch(() => null), linkedin.tap()]);
        if (pestana) await pestana.close();
        await pt.bringToFront();
        await pt.waitForTimeout(400);
        const tras = await linkedin.evaluate((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el.querySelector('.ico-ext')).transform]);
        if (tras[0] !== fondo) falla(donde, `al volver de LinkedIn el botón se queda con el color de pasar el cursor (${tras[0]})`);
        if (!enReposo(tras[1])) falla(donde, `al volver de LinkedIn el ícono de «sale del sitio» se queda movido (${tras[1]})`);
        await pt.evaluate(() => scrollTo(0, 0));
        await pt.waitForTimeout(300);
        await pt.locator('.hero-hablemos').tap();
        await pt.waitForTimeout(1200);
        const hab = await pt.locator('.hero-hablemos').evaluate((el) => getComputedStyle(el, '::after').transform);
        if (!enReposo(hab)) falla(donde, `después de tocar «Hablemos» su flecha se queda movida (${hab})`);
        const riel = pt.locator('.mapa .seg button').nth(1);
        await riel.scrollIntoViewIfNeeded();
        const rielAntes = await riel.evaluate((el) => getComputedStyle(el).backgroundColor);
        await riel.tap(); await pt.waitForTimeout(250); await riel.tap(); await pt.waitForTimeout(400);
        const rielDespues = await riel.evaluate((el) => getComputedStyle(el).backgroundColor);
        if (rielDespues !== rielAntes) falla(donde, `el filtro del mapa que soltaste se queda gris (${rielDespues})`);
        // Mientras el dedo presiona (se fuerza :active, como lo pinta el navegador): la tarjeta se asienta y se marca,
        // el botón toma su color y la flecha avanza. Forzar :hover no cambia nada.
        const cdp = await ctxT.newCDPSession(pt);
        await cdp.send('DOM.enable');
        await cdp.send('CSS.enable');
        const { root } = await cdp.send('DOM.getDocument');
        const forzar = async (sel, clases) => {
          const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: sel });
          await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: clases });
        };
        const leer = () => pt.evaluate(() => {
          const b = document.querySelector('#contacto a.btn');
          return { flecha: getComputedStyle(document.querySelector('.hero-hablemos'), '::after').transform, boton: getComputedStyle(b).backgroundColor };
        });
        await pt.evaluate(() => scrollTo(0, 0));
        const reposo = await leer();
        for (const [clase, debe] of [['hover', 'igual'], ['active', 'distinto']]) {
          for (const s of ['.hero-hablemos', '#contacto a.btn']) await forzar(s, [clase]);
          await pt.waitForTimeout(350);
          const v = await leer();
          if (debe === 'igual' && JSON.stringify(v) !== JSON.stringify(reposo)) falla(donde, `forzar :hover cambia la flecha o el botón (${JSON.stringify(v)})`);
          if (debe === 'distinto') {
            if (v.flecha !== 'matrix(1, 0, 0, 1, 4, 0)') falla(donde, `al presionar «Hablemos» la flecha no avanza (${v.flecha})`);
            if (v.boton === reposo.boton) falla(donde, 'al presionar LinkedIn el botón no cambia de color');
          }
          for (const s of ['.hero-hablemos', '#contacto a.btn']) await forzar(s, []);
        }
        const { result } = await cdp.send('Runtime.evaluate', { expression: 'document' });
        const { listeners } = await cdp.send('DOMDebugger.getEventListeners', { objectId: result.objectId });
        if (!listeners.some((l) => l.type === 'touchstart' && l.passive)) falla(donde, 'falta el oyente pasivo de «touchstart»: en Safari de iPhone nada respondería al presionar');
        await ctxT.close();
      }
    }

    // Respuesta al toque (Andrés, 28 de diciembre de 2026: al tocar «se ve como un cuadro azul»): sin el resaltado de
    // Chrome, cada tipo de control responde a un toque real, y al primero. Forzar :active no basta: hay estilos que con el
    // cursor se ven y con el dedo no, porque Chrome suelta el :active antes de pintarlos (styles/site.css, «Respuesta al
    // toque»). El cursor se pone antes encima para que el :hover, que también llega con el toque, no cuente como respuesta.
    {
      // «.buscar-abrir» va primero a propósito: se toca mientras corren los años de «Trayectoria en resumen», y una página que
      // se recalcula en ese momento apaga la respuesta (sitio.js, iniciarConteos).
      const TOQUES = {
        '/': ['.buscar-abrir', '.idioma-cambio', '.tema-abrir', '.nav a', '.brand', '[data-recos-sig]', '.btn', '.hero-hablemos', '.rc-cep', '.ruta', '.ruta-como > summary', '[data-chips-mas]', '.hago-caso a', '.caso-feature', '.mapa .seg button:not([aria-pressed="true"])', '.cierre a', '#contacto a.btn', '.site-foot a'],
        '/notas/': ['.para-op:nth-of-type(2)', '.n-autoria a'],
        '/portfolio/guias-banxico/': ['.indice-movil summary', 'details.conv > summary'],
      };
      await Promise.all(Object.entries(TOQUES).map(async ([ruta, sels]) => {
        // Un contexto por página: una pestaña detrás de otra no pinta y su :active no se vería
        const ctxR = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference', hasTouch: true, isMobile: true });
        const p = await ctxR.newPage();
        const dedo = await ctxR.newCDPSession(p);
        await p.goto(base + ruta);
        // Se prueba la respuesta, no a dónde lleva: nada navega
        await p.evaluate(() => window.addEventListener('click', (e) => { window.__clic = !!window.__el?.contains(e.target); e.preventDefault(); e.stopImmediatePropagation(); }, true));
        for (const sel of sels) {
          const el = p.locator(sel).first();
          if (!(await el.count())) { falla('Respuesta al toque', `en ${ruta} ya no existe «${sel}»: actualiza la lista de verify`); continue; }
          let v = { clic: false, visto: false };
          // Se repite solo si el toque no llegó al control (la página se movió); si llegó y no se vio nada, es una falla
          for (let intento = 0; intento < 3 && !v.clic; intento++) {
            const punto = await el.evaluate(async (e) => {
              window.__el = e;
              e.scrollIntoView({ block: 'center', behavior: 'instant' });
              await new Promise((r) => setTimeout(r, 350));
              const c = e.getClientRects()[0];
              return { x: c.left + c.width / 2, y: c.top + c.height / 2 };
            });
            await p.mouse.move(punto.x, punto.y);
            await el.evaluate(async (e) => {
              await new Promise((r) => setTimeout(r, 300));
              const partes = [e.parentElement, e, ...e.querySelectorAll('*')].slice(0, 30);
              const leer = () => partes.map((x) => [null, '::after'].map((ps) => { const s = getComputedStyle(x, ps); return [s.color, s.backgroundColor, s.borderColor, s.boxShadow, s.transform, s.textDecorationColor, s.textDecorationLine].join(); }).join()).join();
              const reposo = leer();
              window.__clic = window.__visto = false;
              const t = performance.now();
              (function mira() {
                if (e.matches(':active') && leer() !== reposo) window.__visto = true;
                if (!window.__visto && performance.now() - t < 1500) requestAnimationFrame(mira);
              })();
            });
            // Un toque de 60 ms, como el de una persona: touchscreen.tap() levanta el dedo en el mismo instante en que lo pone
            await dedo.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [punto] });
            await p.waitForTimeout(60);
            await dedo.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
            await p.waitForFunction(() => window.__visto, null, { timeout: 500 }).catch(() => {});
            v = await p.evaluate(() => ({ clic: window.__clic, visto: window.__visto }));
          }
          if (!v.clic) falla('Respuesta al toque', `en ${ruta}, el toque no llega a «${sel}»: algo lo tapa`);
          else if (!v.visto) falla('Respuesta al toque', `en ${ruta}, «${sel}» no cambia al tocarlo con el dedo`);
          const azul = await el.evaluate((e) => getComputedStyle(e).webkitTapHighlightColor);
          if (azul !== 'rgba(0, 0, 0, 0)') falla('Respuesta al toque', `en ${ruta}, «${sel}» todavía pinta el cuadro de Chrome al tocarlo (${azul})`);
        }
        await ctxR.close();
      }));
    }

    // Apariencia antes de los estilos (Andrés, 28 de diciembre de 2026: la barra de gestos de Android «está parpadeando» al
    // cambiar de página): con el teléfono en oscuro y el sitio en «Claro», la página se declara clara desde la primera
    // etiqueta, sin esperar a los estilos ni a sitio.js. Con «Sistema» queda la etiqueta de siempre.
    for (const [apariencia, primera, tema] of [['claro', 'light', 'light'], ['oscuro', 'dark', 'dark'], [null, 'light dark', null]]) {
      const ctxA = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
      const pa = await ctxA.newPage();
      await pa.goto(base + '/404.html');
      if (apariencia) await pa.evaluate((v) => localStorage.setItem('apariencia', v), apariencia);
      let soltar;
      const espera = new Promise((r) => { soltar = r; });
      await ctxA.route(/\/assets\/sitio\.[0-9a-f]+\.(css|js)$/, async (r) => { await espera; await r.continue(); });
      await pa.goto(base + '/portfolio/', { waitUntil: 'commit' });
      // Sondeo por tiempo (polling): con los estilos detenidos, Chrome no pinta y requestAnimationFrame no volvería a mirar
      const v = await pa.waitForFunction(() => {
        const m = [...document.querySelectorAll('meta[name="color-scheme"]')];
        return m.length && document.querySelector('link[rel="stylesheet"]') ? { primera: m[0].content, tema: document.documentElement.getAttribute('data-theme') } : null;
      }, null, { polling: 50, timeout: 5000 }).then((h) => h.jsonValue(), () => null);
      soltar();
      if (!v || v.primera !== primera || v.tema !== tema) falla('Apariencia antes de los estilos', `con el teléfono en oscuro y el sitio en «${apariencia ?? 'sistema'}», la página arranca con ${JSON.stringify(v)}; debe ser ${JSON.stringify({ primera, tema })}`);
      await ctxA.close();
    }

    // «Buscar» y «Preguntas» abren igual en celular (Andrés, 28 de diciembre de 2026: el fundido «se ve medio raro»): la
    // ventana sube completa desde abajo, nunca transparente, y termina ocupando la pantalla. Con «reducir movimiento», al
    // instante. En escritorio no cambia. Las animaciones se anotan al arrancar (animationstart): leerlas después dependería
    // de qué tan rápido va la máquina. Al girar el teléfono con la ventana abierta, la entrada no se repite.
    for (const reducedMotion of ['no-preference', 'reduce']) {
      const ctxH = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion, hasTouch: true, isMobile: true });
      const ph = await ctxH.newPage();
      await ph.goto(base + '/');
      await ph.evaluate(() => document.addEventListener('animationstart', (e) => {
        if (!e.target.matches('dialog')) return;
        const a = e.target.getAnimations({ subtree: true }).find((x) => x.animationName === e.animationName);
        (window.__entradas ||= []).push({ parte: e.pseudoElement || 'ventana', nombre: e.animationName, dura: a?.effect.getTiming().duration, fundido: !!a?.effect.getKeyframes().some((k) => 'opacity' in k) });
      }, true));
      const formas = [];
      for (const [nombre, abre, D, cierra] of [
        ['Buscar', '.site-head [data-buscar-abrir]', '[data-buscar-dialogo]', '[data-buscar-cerrar]'],
        ['Preguntas', '[data-preguntas-flotante]', '[data-preguntas-dialogo]', '[data-pr-cerrar]'],
      ]) {
        const donde = `Abrir «${nombre}» en celular${reducedMotion === 'reduce' ? ' con «reducir movimiento»' : ''}`;
        try {
          await ph.setViewportSize({ width: 390, height: 844 });
          if (nombre === 'Preguntas') await ph.evaluate(() => scrollTo(0, 400));
          await ph.waitForSelector(abre, { state: 'visible', timeout: 4000 });
          await ph.evaluate(() => { window.__entradas = []; });
          await ph.tap(abre, { timeout: 4000 });
          await ph.waitForFunction((s) => document.querySelector(s).open, D, { timeout: 4000 });
          if (reducedMotion === 'reduce') await ph.waitForTimeout(300);
          else await ph.waitForFunction((s) => window.__entradas.length && !document.querySelector(s).hasAttribute('data-entra'), D, { timeout: 4000 }).catch(() => falla(donde, 'la entrada no arranca o no termina'));
          const a = await ph.evaluate((s) => {
            const r = document.querySelector(s).getBoundingClientRect();
            return { entradas: window.__entradas, caja: [r.left, r.top, r.width, r.height].map(Math.round).join(), pantalla: [0, 0, innerWidth, innerHeight].join() };
          }, D);
          const forma = a.entradas.map((x) => `${x.parte} ${x.nombre} ${x.dura} ms`).sort().join(', ') || 'al instante';
          formas.push(forma);
          if (a.entradas.some((x) => x.fundido)) falla(donde, `aparece con un fundido (${forma})`);
          if (reducedMotion === 'reduce') { if (a.entradas.length) falla(donde, `se anima (${forma})`); }
          else if (!a.entradas.some((x) => x.parte === 'ventana' && x.nombre === 'hoja-sube')) falla(donde, `no sube desde abajo (${forma})`);
          if (a.caja !== a.pantalla) falla(donde, `la ventana no ocupa toda la pantalla (${a.caja} de ${a.pantalla})`);
          await ph.evaluate(() => { window.__entradas = []; });
          for (const vista of [{ width: 844, height: 390 }, { width: 390, height: 844 }]) { await ph.setViewportSize(vista); await ph.waitForTimeout(150); }
          const giro = await ph.evaluate(() => window.__entradas.map((x) => x.nombre).join(', '));
          if (giro) falla(donde, `al girar el teléfono con la ventana abierta se repite la entrada (${giro})`);
          await ph.tap(`${D} ${cierra}`, { timeout: 4000 });
          await ph.waitForFunction((s) => !document.querySelector(s).open, D, { timeout: 2000 }).catch(() => falla(donde, '«Cerrar» no la cierra'));
        } catch (e) {
          falla(donde, `la prueba se detuvo: ${e.message.split('\n')[0]}`);
        }
      }
      if (new Set(formas).size > 1) falla('Abrir en celular', `«Buscar» y «Preguntas» no abren igual: ${formas.join(' / ')}`);
      await ctxH.close();
    }

    // Con zoom al 400 % (320×256) las ventanas no caben completas: al abrir con el teclado, lo que tiene el foco se ve entero
    // y la ventana se puede desplazar hasta «Cerrar» sin teclado (WCAG 2.4.11 y 1.4.10).
    for (const reducedMotion of ['no-preference', 'reduce']) {
      const ctxZ = await browser.newContext({ viewport: { width: 320, height: 256 }, reducedMotion });
      const pz = await ctxZ.newPage();
      for (const [nombre, abre, D, listo] of [
        ['Buscar', '.site-head [data-buscar-abrir]', '[data-buscar-dialogo]', '#bd-lista .op-sug'],
        ['Preguntas', 'footer [data-preguntas-abrir]', '[data-preguntas-dialogo]', '.pr-panel[data-listo]'],
      ]) {
        const donde = `Abrir «${nombre}» con zoom al 400 %${reducedMotion === 'reduce' ? ' y «reducir movimiento»' : ''}`;
        try {
          await pz.goto(base + '/');
          await pz.focus(abre);
          await pz.keyboard.press('Enter');
          await pz.waitForSelector(`${D} ${listo}`, { timeout: 5000 });
          await pz.waitForFunction((s) => { const d = document.querySelector(s); return d.contains(document.activeElement) && !d.getAnimations().length; }, D, { timeout: 5000 });
          const v = await pz.evaluate((s) => {
            const d = document.querySelector(s), r = document.activeElement.getBoundingClientRect();
            const c = d.querySelector('[data-buscar-cerrar],[data-pr-cerrar]');
            const seMueve = getComputedStyle(d).overflowY !== 'hidden' || d.scrollHeight <= d.clientHeight;
            const visible = r.top >= 0 && r.bottom <= innerHeight;
            d.scrollTop = 0;
            const rc = c.getBoundingClientRect();
            return { visible, donde: `${Math.round(r.top)} a ${Math.round(r.bottom)} de ${innerHeight}`, seMueve, cerrar: rc.top >= 0 && rc.bottom <= innerHeight };
          }, D);
          if (!v.visible) falla(donde, `lo que tiene el foco queda fuera de la vista (${v.donde})`);
          if (!v.seMueve || !v.cerrar) falla(donde, 'no se puede desplazar hasta «Cerrar» sin teclado');
        } catch (e) {
          falla(donde, `la prueba se detuvo: ${e.message.split('\n')[0]}`);
        }
      }
      await ctxZ.close();
    }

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
      // En celular con el teclado abierto (Andrés, 21 de diciembre de 2026: «cuesta saber dónde puedo cerrar» y el
      // teclado tapaba el botón): «Cerrar» va arriba a la derecha, a la vista aunque solo quede libre la parte de arriba
      // de la pantalla, y con el campo vacío sugiere 4 búsquedas, no 6. Se simula el teclado con una pantalla de 390×420.
      const ctxBm = await browser.newContext({ viewport: { width: 390, height: 420 }, isMobile: true, hasTouch: true });
      const pm = await ctxBm.newPage();
      await pm.goto(base + '/');
      await pm.tap('[data-buscar-abrir]');
      await pm.waitForSelector('#bd-lista .op-sug', { timeout: 5000 }).catch(() => {});
      const cerrarM = await pm.evaluate(() => {
        document.querySelector('[data-buscar-dialogo]').getAnimations().forEach((x) => x.finish()); // la ventana sube desde abajo: se mide ya en su lugar
        const c = document.querySelector('[data-buscar-dialogo] [data-buscar-cerrar]'), q = document.getElementById('bd-q');
        const r = c.getBoundingClientRect(), rq = q.getBoundingClientRect();
        return { texto: c.textContent.trim(), top: r.top, bottom: r.bottom, right: r.right, alto: r.height, ancho: r.width, arribaDelCampo: r.bottom <= rq.top + 2, sugs: document.querySelectorAll('#bd-lista .op-sug').length };
      });
      if (cerrarM.texto !== 'Cerrar') falla('Buscador en celular', `el botón para cerrar debe decir «Cerrar» (dice «${cerrarM.texto}»)`);
      if (cerrarM.bottom > 120 || !cerrarM.arribaDelCampo || cerrarM.right < 300) falla('Buscador en celular', `«Cerrar» debe ir arriba a la derecha, sobre el campo (está en ${Math.round(cerrarM.right)}, ${Math.round(cerrarM.top)})`);
      if (cerrarM.alto < 40 || cerrarM.ancho < 44) falla('Buscador en celular', `«Cerrar» mide ${Math.round(cerrarM.ancho)}×${Math.round(cerrarM.alto)} px; es poco para tocarlo`);
      if (cerrarM.sugs !== 4) falla('Buscador en celular', `con el campo vacío debe sugerir 4 búsquedas y sugiere ${cerrarM.sugs}`);
      await pm.tap('[data-buscar-dialogo] [data-buscar-cerrar]');
      if (await pm.evaluate(() => !!document.querySelector('[data-buscar-dialogo]')?.open)) falla('Buscador en celular', '«Cerrar» no cierra el buscador');
      await ctxBm.close();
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

    // Árbol de fases: de arriba abajo en cualquier ancho (Andrés, 20 de diciembre de 2026: «en desktop y obvio mobile,
    // vertical»), sin salirse de su caja; en escritorio, la descripción va al lado del nombre de la fase, no debajo. El recorrido se abre con teclado y resalta sus disciplinas con algo más que color (peso y
    // borde); el lector de pantalla oye la marca. Con el recorrido abierto, axe revisa el contraste en claro y oscuro.
    for (const [ruta, sel] of [['/', '#como-pienso'], ['/en/', '#como-pienso'], ['/como-pienso/', '#en-una-vista']]) {
      for (const combo of [{ ancho: 1280, scheme: 'light', lado: true }, { ancho: 1366, scheme: 'dark', lado: true }, { ancho: 390, scheme: 'light', lado: false }, { ancho: 320, scheme: 'dark', lado: false }]) {
        const donde = `Árbol de fases, ${ruta} en ${combo.ancho} px ${combo.scheme === 'dark' ? 'oscuro' : 'claro'}`;
        const ctxA = await browser.newContext({ viewport: { width: combo.ancho, height: 900 }, colorScheme: combo.scheme, reducedMotion: 'reduce' });
        const pa = await ctxA.newPage();
        try {
          await pa.goto(base + ruta);
          const forma = await pa.evaluate((s) => {
            const sec = document.querySelector(s);
            const caja = sec.querySelector('.arbol').getBoundingClientRect();
            const tops = [...sec.querySelectorAll('.tronco > .fase')].map((f) => Math.round(f.getBoundingClientRect().top));
            const fuera = [...sec.querySelectorAll('.arbol *')].filter((e) => e.getBoundingClientRect().right > caja.right + 1).length;
            const alLado = [...sec.querySelectorAll('.arbol .fase, .arbol .capa, .arbol .rama')].every((n) => {
              const c = n.querySelector('.nodo-cab').getBoundingClientRect();
              const d = n.querySelector('.nodo-desc').getBoundingClientRect();
              return d.left >= c.right && Math.abs(d.top - c.top) <= 8;
            });
            const tramos = [...sec.querySelectorAll('.tramo')].map((p) => Math.round(p.getBoundingClientRect().top));
            const primeras = [...sec.querySelectorAll('.tronco > .fase:first-child')].map((f) => Math.round(f.getBoundingClientRect().top));
            return { tops, fuera, alLado, tramosArriba: tramos.length === 2 && tramos.every((t, n) => t < primeras[n]) };
          }, sel);
          const enColumna = forma.tops.length === 6 && forma.tops.every((t, n) => n === 0 || t > forma.tops[n - 1]);
          if (!enColumna) falla(donde, 'el tronco no va de arriba abajo');
          if (!forma.tramosArriba) falla(donde, 'los rótulos Construir y Verificar no quedan arriba de su primera fase');
          if (combo.lado && !forma.alLado) falla(donde, 'en escritorio, la descripción de alguna fase no queda al lado de su nombre');
          if (forma.fuera) falla(donde, `${forma.fuera} elementos se salen de la caja del árbol`);
          await pa.focus(`${sel} .arbol-rec summary`);
          await pa.keyboard.press('Enter');
          const rec = await pa.evaluate((s) => {
            const sec = document.querySelector(s);
            const peso = (e) => Number(getComputedStyle(e).fontWeight);
            const d = [...sec.querySelectorAll('.arbol li.d')];
            const otra = sec.querySelector('.arbol .hojas li:not(.d)');
            return {
              abierto: sec.querySelector('.arbol-rec').open,
              resaltadas: d.filter((e) => peso(e) >= 700 && (getComputedStyle(e).outlineStyle !== 'none' || getComputedStyle(e, '::before').borderTopWidth === '3px' || getComputedStyle(e).backgroundImage !== 'none')).length,
              total: d.length,
              otraIgual: peso(otra) < 700,
              oye: d.every((e) => getComputedStyle(e.querySelector('.rec-sr')).display !== 'none'),
            };
          }, sel);
          if (!rec.abierto) falla(donde, 'el recorrido no se abre con Enter desde el teclado');
          else {
            if (rec.resaltadas !== rec.total) falla(donde, `con el recorrido abierto, ${rec.total - rec.resaltadas} de ${rec.total} disciplinas no se resaltan con peso y borde`);
            if (!rec.otraIgual) falla(donde, 'con el recorrido abierto, también se resaltan disciplinas que no tocó la decisión');
            if (!rec.oye) falla(donde, 'con el recorrido abierto, el lector de pantalla no oye qué disciplinas tocó la decisión');
            if (combo.ancho >= 1280 || combo.ancho === 320) {
              const axeA = await new AxeBuilder({ page: pa }).include(sel).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
              for (const v of axeA.violations) falla(donde, `con el recorrido abierto, axe: ${v.id} (${v.nodes.length})`);
            }
          }
        } catch (e) {
          falla(donde, `la prueba se detuvo: ${e.message.split('\n')[0]}`);
        }
        await ctxA.close();
      }
    }

    // Preguntas rápidas: respaldo de cada respuesta, conversación con teclado, sin JavaScript y en celular
    await preguntasRapidas.enNavegador({ browser, base, falla, AxeBuilder });
    await notas.enNavegador({ browser, base, falla, AxeBuilder });
    await chips.enNavegador({ browser, base, falla, AxeBuilder });
    await idiomas.enNavegador({ browser, base, falla, AxeBuilder });
    await idiomas.posicionAlCambiar({ browser, base, falla });
  } finally {
    await browser.close();
    srv.close();
  }
}

// ---------- Resumen ----------
const porRuta = Map.groupBy(marcas, (m) => m.ruta);
console.log(`\nPáginas: ${html.size} · revisiones en navegador: ${revisadas}`);
console.log(site.cabeceras
  ? 'Hospedaje: con las cabeceras de public/_headers (política de contenido, bloqueo de marcos, HSTS y nosniff).'
  : 'Hospedaje: GitHub Pages, probado sin cabeceras de seguridad, como en producción. Protege la política en <meta>; el bloqueo de marcos, HSTS propio y nosniff de public/_headers llegan con el dominio propio.');
console.log(`Marcas de borrador: ${marcas.length} (${marcas.filter((m) => m.tipo === 'pendiente').length} pendientes, ${marcas.filter((m) => m.tipo === 'confirmar').length} por confirmar)`);
for (const [ruta, ms] of porRuta) console.log(`  ${ruta}: ${ms.map((m) => `${m.tipo === 'pendiente' ? '▢' : '≈'} ${m.id}`).join(', ')}`);
if (RELEASE && marcas.length) falla('publicación', `quedan ${marcas.length} marcas de borrador; resuélvelas antes de publicar`);

if (errores.length) {
  console.error(`\n✗ ${errores.length} ${errores.length === 1 ? 'problema' : 'problemas'}:`);
  for (const e of errores) console.error('  - ' + e);
  process.exit(1);
}
console.log('\n✓ Verificación completa sin problemas.');
