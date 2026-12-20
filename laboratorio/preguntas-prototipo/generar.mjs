// Prototipo de «Preguntas rápidas» para pruebas con usuarios (Andrés, 20 de diciembre de 2026).
// Genera una vista previa del sitio completo con el chat del prototipo en lugar del de la v1. No toca producción:
// la salida va a dist-prototipo/ (ignorada por git) y se publica como artefacto privado.
//
// Uso:  node laboratorio/preguntas-prototipo/generar.mjs
//   1. Compila el sitio en modo vista previa (rutas relativas).
//   2. Lee el mapa de intenciones (intenciones.csv), los sinónimos y las frases ambiguas, y los valida contra el sitio
//      compilado: cada fuente debe existir (página y ancla), cada cifra de una respuesta aprobada debe aparecer en sus
//      fuentes y ninguna ficha se publica mientras su sección tenga una marca de pendiente.
//   3. Escribe proto/datos.es.json y proto/datos.en.json y cambia en cada página el chat de la v1 por el del prototipo.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from '../../src/site.mjs';
import { BANCO, PERFILES, TEXTOS } from '../../src/asistente.mjs';
import { TRAYECTORIA, FUERA, HERRAMIENTAS, FASES } from '../../src/pages/sobre-mi.mjs';
import { RECOMENDACIONES } from '../../src/recomendaciones.mjs';
import { CASOS, nombreTema, trCasos } from '../../src/casos.mjs';
import { leerCsvSimple } from './csv.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..', '..');
const SITIO = process.env.SITE_URL || 'https://kaisermagnus.github.io/andrescabreraux';
const PREVIA = join(RAIZ, 'dist-vista-previa');
const SALIDA = join(RAIZ, 'dist-prototipo');
// Página de reservas de Google Calendar que Andrés compartió para el asistente el 17 de diciembre de 2026.
const AGENDA = 'https://calendar.app.google/KVWdoKKiS7SF3HxdA';

const errores = [];
const avisos = [];

// ---------- CSV ----------
const leerCsv = leerCsvSimple;
const lista = (s) => (s || '').split(' | ').map((x) => x.trim()).filter(Boolean);
const normalizar = (s) => [...String(s)].map((c) => { const n = c.normalize('NFD').charAt(0).toLowerCase(); return /[a-z0-9]/.test(n) ? n : ' '; }).join('').replace(/ +/g, ' ').trim();

// ---------- 1. Sitio en vista previa ----------
if (!process.argv.includes('--sin-compilar')) {
  execFileSync(process.execPath, [join(RAIZ, 'scripts', 'build.mjs'), '--vista-previa'], { cwd: RAIZ, env: { ...process.env, SITE_URL: SITIO }, stdio: 'inherit' });
}
rmSync(SALIDA, { recursive: true, force: true });
cpSync(PREVIA, SALIDA, { recursive: true, filter: (src) => !/(^|\/)(_headers|\.well-known|robots\.txt|sitemap\.xml)$/.test(relative(PREVIA, src)) });

const paginas = new Map(); // ruta del sitio ('/cv/') → HTML
(function recorrer(dir) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) recorrer(p);
    else if (n === 'index.html') paginas.set('/' + relative(SALIDA, dir).split('\\').join('/') + (dir === SALIDA ? '' : '/'), readFileSync(p, 'utf8'));
  }
})(SALIDA);
const marcas = new Set();
for (const h of paginas.values()) for (const m of h.matchAll(/data-pendiente="([^"]+)"/g)) marcas.add(m[1]);
const textoPlano = (h) => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ');
const sinChat = (h) => h.replace(/<dialog class="pr-dialogo"[\s\S]*?<\/dialog>/, ' ');

// ---------- 2. Mapa de intenciones ----------
const TIPOS = new Set(['intencion', 'fuera', 'sobre', 'nopub', 'cortesia', 'demo']);
const VISTAS = new Set(['texto', 'tarjeta', 'tabla', 'diagrama']);
const COMPONENTES = new Set(['', 'cifras', 'casos', 'casos:recientes', 'recomendaciones', 'fuera', 'ventas', 'metodos', 'herramientas', 'proceso', 'trayecto', 'caso:00', 'caso:01', 'caso:02', 'caso:03', 'caso:04', 'caso:05']);
const filas = leerCsv(join(AQUI, 'intenciones.csv'));
const sinonimos = leerCsv(join(AQUI, 'sinonimos.csv'));
const ambiguas = leerCsv(join(AQUI, 'ambiguas.csv'));
const ids = new Set();
const publicoDe = new Map(PERFILES.flatMap((p) => p.temas.map((t) => [t, p.id])));
const temaDe = new Map(BANCO.map((q) => [q.id, q.perfil]));

function fuente(item, i, f) {
  const [t, ruta] = item.split('→').map((s) => s.trim());
  if (!t || !ruta) { errores.push(`${f.id}: fuente «${item}» sin el formato «Texto → /ruta»`); return null; }
  if (ruta === 'linkedin') return { t, x: site.linkedin };
  if (ruta === 'agenda') return { t, x: AGENDA };
  if (/^https:\/\//.test(ruta)) return { t, x: ruta };
  const [pag, ancla] = ruta.split('#');
  const h = paginas.get(pag);
  if (!h) { errores.push(`${f.id}: la página ${pag} de la fuente «${t}» no existe`); return null; }
  if (ancla && !new RegExp(`id="${ancla}"`).test(h)) errores.push(`${f.id}: ${pag} no tiene el ancla #${ancla}`);
  // En la vista previa las páginas se piden por su archivo (index.html), como en el resto del sitio.
  const u = pag.slice(1) + 'index.html' + (ancla ? '#' + ancla : '');
  return { t, u, ...(i === 'en' && !pag.startsWith('/en/') ? { e: 1 } : {}), pag };
}

const intenciones = { es: [], en: [] };
const resumen = { aprobadas: 0, pendientes: [] };
for (const f of filas) {
  if (!f.id) continue;
  if (ids.has(f.id)) errores.push(`id repetido: ${f.id}`);
  ids.add(f.id);
  if (!TIPOS.has(f.tipo)) errores.push(`${f.id}: tipo «${f.tipo}» no existe`);
  if (!VISTAS.has(f.vista)) errores.push(`${f.id}: vista «${f.vista}» no existe (texto, tarjeta, tabla o diagrama)`);
  if (!COMPONENTES.has(f.componente)) errores.push(`${f.id}: componente «${f.componente}» no existe`);
  const bloquea = lista(f.requiere).filter((m) => marcas.has(m));
  const pendiente = f.estado === 'pendiente' || bloquea.length > 0;
  const por = f.estado === 'pendiente' ? (f.nota || 'pendiente de aprobación') : bloquea.length ? `marca de pendiente: ${bloquea.join(', ')}` : '';
  if (pendiente) resumen.pendientes.push(`${f.id} (${por})`); else resumen.aprobadas++;
  for (const i of ['es', 'en']) {
    const r = f[`respuesta_${i}`];
    const ver = lista(f[`fuente_${i}`]).map((x) => fuente(x, i, f)).filter(Boolean);
    if (!pendiente) {
      if (!r) errores.push(`${f.id}: ficha aprobada sin respuesta en ${i}`);
      if (!ver.length && f.tipo === 'intencion') errores.push(`${f.id}: ficha aprobada sin fuente en ${i}`);
      // Ninguna cifra sin respaldo: cada número de la respuesta y de sus puntos aparece en alguna de sus fuentes.
      if (f.tipo !== 'demo') {
        const respaldo = ver.filter((v) => v.pag).map((v) => textoPlano(sinChat(paginas.get(v.pag)))).join(' ');
        const nums = `${r} ${f[`puntos_${i}`]}`.match(/\d+(?:[.,]\d+)?/g) || [];
        for (const n of new Set(nums)) if (!respaldo.includes(n)) errores.push(`${f.id} (${i}): la cifra «${n}» no aparece en sus fuentes`);
      }
    }
    if (!f[`ejemplos_${i}`] && !f[`terminos_${i}`]) errores.push(`${f.id}: sin ejemplos ni términos en ${i}`);
    const tema = temaDe.get(f.id);
    intenciones[i].push({
      id: f.id, t: f.tipo, e: pendiente ? 'pendiente' : 'aprobada', por, pr: f.prioridad || 'general', vista: f.vista, comp: f.componente,
      sec: f.seccion, titulo: f[`titulo_${i}`], r, puntos: lista(f[`puntos_${i}`]), ver: ver.map(({ pag, ...v }) => v),
      ej: lista(f[`ejemplos_${i}`]), ter: lista(f[`terminos_${i}`]),
      exige: (f.exige || '').split(';').map((g) => g.split('|').map((x) => x.trim()).filter(Boolean)).filter((g) => g.length),
      ...(tema && f.origen.startsWith('v1') ? { perfil: publicoDe.get(tema) } : {}),
    });
  }
  // La v1 sigue en producción: si su respuesta cambió, el mapa lo dice para no quedarse atrás.
  const v1 = f.origen.match(/^v1 ([A-Z]\d)$/);
  if (v1) {
    const q = BANCO.find((x) => x.id === v1[1]);
    if (q && q.r !== f.respuesta_es) avisos.push(`${f.id}: la respuesta en español ya no es igual a la de la v1 (src/asistente.mjs)`);
  }
}
for (const a of ambiguas) for (const o of lista(a.opciones)) if (!ids.has(o)) errores.push(`ambiguas.csv: la opción ${o} no existe`);

// ---------- Componentes: datos del propio sitio, sin copiarlos a mano ----------
const anioReco = (r) => Number(r.fecha.slice(0, 4));
const elegirRecos = () => ['contratacion', 'consultoria', 'mentoria'].map((p) => RECOMENDACIONES.find((r) => r.publicos.includes(p) && r.frase)).filter(Boolean);
function componentes(i) {
  const en = i === 'en';
  const a = site.anios;
  const casos = Object.entries(CASOS)
    .sort(([x, cx], [y, cy]) => (cx.retro ? 1 : 0) - (cy.retro ? 1 : 0) || (cx.href ? 0 : 1) - (cy.href ? 0 : 1) || x.localeCompare(y))
    .map(([id, c]) => {
      const href = c.href ? (en ? { '/portfolio/guias-banxico/': '/en/portfolio/banxico-guidelines/', '/portfolio/este-sitio/': '/en/portfolio/this-site/', '/portfolio/credito-personal/': '/en/portfolio/personal-credit/', '/portfolio/checador-de-asistencia/': '/en/portfolio/time-clock/' }[c.href] : c.href) : null;
      return {
        id, tema: nombreTema(id, i), titulo: en ? c.en.titulo : c.titulo, descripcion: en ? c.en.descripcion : c.descripcion,
        plataforma: trCasos(i, c.plataforma), alcance: c.alcance === 'End-to-end' ? 'End-to-end' : trCasos(i, c.alcance),
        estado: c.estado ? trCasos(i, c.estado) : '', retro: c.retro || null, href: href ? href.slice(1) + 'index.html' : null,
        cta: c.href ? (en ? c.en.cta : c.cta) || '' : '',
      };
    });
  return {
    cifras: en
      ? [[a.total + (a.mas ? '+' : ''), 'years in tech'], [String(a.ux), 'in user experience design'], [String(a.growth), 'in Growth Marketing'], [a.fin + '+', 'in financial services']]
      : [[a.total + (a.mas ? '+' : ''), 'años en tecnología'], [String(a.ux), 'en diseño de experiencia de usuario'], [String(a.growth), 'en Growth Marketing'], [a.fin + '+', 'en servicios financieros']],
    trayecto: [...TRAYECTORIA].reverse().map(({ cuando, etapa, donde }) => ({ cuando, etapa, donde })),
    fases: FASES.map((f) => [...f]),
    herramientas: HERRAMIENTAS.map(([t, l]) => [t, l]),
    fuera: FUERA.map(([t, d]) => [t, d]),
    casos,
    recientes: ['00', '01'],
    recomendaciones: {
      total: RECOMENDACIONES.length, desde: Math.min(...RECOMENDACIONES.map(anioReco)), hasta: Math.max(...RECOMENDACIONES.map(anioReco)),
      seleccion: elegirRecos().map((r) => ({ nombre: r.nombre, cargo: r.cargo.includes(r.empresa) || !r.empresa ? r.cargo : `${r.cargo}, ${r.empresa}`, anio: anioReco(r), idioma: r.idioma, frase: r.frase })),
    },
    ventas: { sucursales: ['Centro', 'Providencia', 'Tlaquepaque'], negocio: 'Café Ceiba' },
  };
}

const BIENVENIDA = {
  es: TEXTOS.bienvenida,
  en: 'Fixed answers about Andrés’s experience and how to work with him, taken from this site. Choose your profile or type your question.',
};
mkdirSync(join(SALIDA, 'proto'), { recursive: true });
for (const i of ['es', 'en']) {
  const datos = {
    v: 1, i, generado: new Date().toISOString().slice(0, 10),
    perfiles: PERFILES.map((p) => ({ id: p.id, n: i === 'en' ? p.en : p.nombre }))
      .filter((p) => intenciones[i].some((q) => q.perfil === p.id && q.e === 'aprobada')),
    intenciones: intenciones[i],
    sinonimos: sinonimos.map((s) => ({ c: s.canonico, v: [...lista(s.variantes_es), ...lista(s.variantes_en)].map(normalizar) })),
    ambiguas: ambiguas.map((a) => ({ f: [...lista(a.frases_es), ...lista(a.frases_en)], o: lista(a.opciones) })),
    textos: { bienvenida: BIENVENIDA[i] },
    linkedin: site.linkedin, agenda: AGENDA,
    componentes: componentes(i),
  };
  writeFileSync(join(SALIDA, 'proto', `datos.${i}.json`), JSON.stringify(datos));
}
for (const f of ['motor.js', 'prototipo.js', 'prototipo.css']) cpSync(join(AQUI, f), join(SALIDA, 'proto', f));

// ---------- 3. Cada página: el chat del prototipo en lugar del de la v1 ----------
const BUSCAR = 'Prototipo para pruebas con usuarios de un asistente de preguntas en un portafolio personal de Product Designer: responde con un mapa de intenciones y reglas locales, sin IA, con fichas en texto, tarjeta, tabla o diagrama, una demo de ventas simuladas y avisos de contacto por turno. Parecido a un chatbot de preguntas frecuentes o un buscador por intención.';
let cambiadas = 0;
(function recorrer(dir) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { recorrer(p); continue; }
    if (!n.endsWith('.html')) continue;
    let h = readFileSync(p, 'utf8');
    if (!h.includes('data-preguntas')) continue;
    const rel = relative(dir, SALIDA).split('\\').join('/');
    const base = rel ? rel + '/' : './';
    h = h
      .replace(/data-preguntas-abrir/g, 'data-proto-abrir')
      .replace(/data-preguntas-dialogo/g, 'data-proto-dialogo')
      .replace(/data-preguntas-seccion/g, 'data-proto-seccion')
      .replace(/data-preguntas(?=[\s>])/g, 'data-proto')
      .replace(/(<p class="pr-aviso" id="pd-aviso">)([^<]*)(<\/p>)/, (m, a, t, c) => `${a}${t} ${/<html lang="en/.test(h) ? 'Prototype for user testing.' : 'Prototipo para pruebas con usuarios.'}${c}`)
      .replace('</head>', `<link rel="stylesheet" href="${base}proto/prototipo.css">\n</head>`)
      .replace('</body>', `<script src="${base}proto/motor.js" defer></script>\n<script src="${base}proto/prototipo.js" defer></script>\n</body>`);
    // Solo en la portada de la vista previa: descripción para el buscador de artefactos
    if (p === join(SALIDA, 'index.html')) h = h.replace(/(<\/title>)/, `$1\n<meta name="claude:search" content="${BUSCAR}">`);
    writeFileSync(p, h);
    cambiadas++;
  }
})(SALIDA);

console.log(`Prototipo listo en dist-prototipo/ · ${cambiadas} páginas con el chat del prototipo`);
console.log(`Mapa: ${filas.length} fichas · ${resumen.aprobadas} aprobadas · ${resumen.pendientes.length} pendientes`);
for (const p of resumen.pendientes) console.log(`  ▢ ${p}`);
for (const a of avisos) console.log(`  ≈ ${a}`);
if (errores.length) {
  console.error(`\n✗ ${errores.length} problema(s) en el mapa de intenciones:`);
  for (const e of errores) console.error(`  - ${e}`);
  process.exit(1);
}
