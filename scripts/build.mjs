// Genera el sitio estático en dist/. Sin dependencias: solo Node 22.
//   SITE_URL   URL pública completa (por defecto https://andrescabreraux.com)
//   BASE_PATH  subruta, por ejemplo «/andrescabreraux» en GitHub Pages de proyecto
//   --vista-previa  enlaces relativos y sin política en <meta>, para abrir el sitio fuera de un servidor web
//   --release  sin noindex (la verificación de publicación exige cero marcas); sin marcas, el build normal tampoco lo pone.
//              En *.github.io siempre hay noindex: el sitio entra a Google con su dominio propio
//   --fechas  pone hoy como fecha de actualización de las páginas cuyo texto cambió (src/fechas.json); es `npm run fechas`
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { layout, tituloPestana } from '../src/layout.mjs';
import { site } from '../src/site.mjs';
import { marcarExternos } from '../src/enlaces.mjs';
import { indiceDeBusqueda } from '../src/busqueda.mjs';
import { IDIOMAS, PARES, idiomaDeRuta } from '../src/i18n.mjs';
import { bancoPublicado, datosDelAsistente } from '../src/asistente.mjs';
import { rellenarLecturas } from '../src/lectura.mjs';
import { paginasFijas } from '../src/paginas.mjs';
import { tarjetasDe } from '../src/compartir.mjs';
import { grafoDe } from '../src/datos.mjs';
import { fechasDe } from '../src/fechas.mjs';
import { llmsTxt } from '../src/llms.mjs';
import buscar from '../src/pages/buscar.mjs';
import preguntas from '../src/pages/preguntas.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const VISTA_PREVIA = process.argv.includes('--vista-previa');
const FECHAS = process.argv.includes('--fechas');
const DIST = join(ROOT, VISTA_PREVIA ? 'dist-vista-previa' : 'dist');
const CSS = ['styles/fonts.css', 'styles/tokens.css', 'styles/comprobante.css', 'styles/site.css'];
const DOMINIO = 'https://andrescabreraux.com';

const huella = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 12);

/** Antepone la subruta a todo enlace interno que empiece con «/». */
const conBase = (html) => (site.base ? html.replace(/(href|src)="\/(?!\/)/g, `$1="${site.base}/`) : html);

/** Vuelve relativos los enlaces internos según la profundidad del archivo, con index.html explícito. */
function relativizar(html, archivo) {
  const prof = relative(DIST, dirname(archivo)).split(sep).filter(Boolean).length;
  const pre = prof ? '../'.repeat(prof) : './';
  return html.replace(/(href|src)="\/(?!\/)([^"#]*)(#[^"]*)?"/g, (_, attr, p, hash = '') => {
    const destino = p === '' || p.endsWith('/') ? `${p}index.html` : p;
    return `${attr}="${pre}${destino}${hash}"`;
  });
}

async function asset(nombre, ext, contenido) {
  const ruta = `/assets/${nombre}.${huella(contenido)}.${ext}`;
  await writeFile(join(DIST, ruta), contenido);
  return ruta;
}

await rm(DIST, { recursive: true, force: true });
await mkdir(join(DIST, 'assets'), { recursive: true });
await cp(join(ROOT, 'public'), DIST, { recursive: true });

// Archivos de texto públicos: el dominio se reemplaza por la URL real de esta publicación.
for (const f of ['robots.txt', '.well-known/security.txt']) {
  const ruta = join(DIST, f);
  await writeFile(ruta, (await readFile(ruta, 'utf8')).replaceAll(DOMINIO, site.url));
}

let css = (await Promise.all(CSS.map((f) => readFile(join(ROOT, f), 'utf8')))).join('\n');
css = css.replaceAll('url(/fonts/', VISTA_PREVIA ? 'url(../fonts/' : `url(${site.base}/fonts/`);
// Índice del buscador: se arma con el contenido de las páginas y se publica como JSON con huella.
// El script lo pide la primera vez que alguien abre el buscador; su nombre se escribe en el script.
const paginas = paginasFijas();
// Tiempos de lectura («¿Qué te trae por aquí?»): se miden sobre el contenido ya generado de cada página destino,
// en el idioma de la página que enlaza (la portada en inglés mide el Resume, no el CV).
rellenarLecturas(paginas);
// «Preguntas rápidas»: un perfil o una respuesta que espera una marca de pendiente no se publica mientras la marca siga.
const pendientes = new Set(paginas.flatMap((p) => [...p.body.matchAll(/data-pendiente="([^"]+)"/g)].map((m) => m[1])));
const banco = bancoPublicado(pendientes);
const bancoEn = bancoPublicado(pendientes, 'en');
paginas.push(preguntas(banco), preguntas(bancoEn));
// Con todas las páginas ya armadas (también /preguntas/ y /en/questions/): cada par de idiomas existe de los dos lados
// y cada página en inglés tiene su par: el selector nunca lleva a un 404.
{
  const rutas = new Set(paginas.map((p) => p.path));
  for (const [es, en] of PARES) {
    if (!rutas.has(es) || !rutas.has(en)) throw new Error(`Par de idiomas incompleto: ${es} ↔ ${en}`);
    if (idiomaDeRuta(es) !== 'es' || idiomaDeRuta(en) !== 'en') throw new Error(`Par de idiomas al revés: ${es} ↔ ${en}`);
  }
  const conPar = new Set(PARES.map(([, en]) => en));
  for (const p of paginas) if (idiomaDeRuta(p.path) === 'en' && !conPar.has(p.path) && !p.noindex) throw new Error(`Página en inglés sin par en PARES: ${p.path}`);
}
const rutaPreguntas = await asset('preguntas', 'json', JSON.stringify(datosDelAsistente(banco)));
const rutaPreguntasEn = await asset('preguntas-en', 'json', JSON.stringify(datosDelAsistente(bancoEn)));
// Un índice por idioma: el buscador de una página en inglés solo encuentra páginas en inglés, y al revés.
const indiceEs = indiceDeBusqueda(paginas.filter((p) => idiomaDeRuta(p.path) === 'es'), 'es');
const indiceEn = indiceDeBusqueda(paginas.filter((p) => idiomaDeRuta(p.path) === 'en'), 'en');
const rutaIndice = await asset('busqueda', 'json', JSON.stringify(indiceEs));
const rutaIndiceEn = await asset('busqueda-en', 'json', JSON.stringify(indiceEn));
paginas.push(buscar(indiceEs, 'es'), buscar(indiceEn, 'en'));
// Fecha real de cada página (src/fechas.mjs): la del pie, la del mapa del sitio y la de los datos estructurados. Si el
// texto de una página cambió y su fecha no, el build se detiene y pide `npm run fechas`. La búsqueda y la página de error
// nunca se indexan: no llevan fecha propia y su pie dice la más reciente del sitio.
const { fechas, cambiadas } = fechasDe(paginas.filter((p) => !p.noindex), { actualizar: FECHAS, tolerar: VISTA_PREVIA });
const masReciente = [...fechas.values()].sort().at(-1);
const fechaDe = (p) => fechas.get(p.path) ?? masReciente;
const js = (await readFile(join(ROOT, 'src/js/sitio.js'), 'utf8'))
  .replace('__INDICE_BUSQUEDA__', rutaIndice.split('/').pop())
  .replace('__INDICE_BUSQUEDA_EN__', rutaIndiceEn.split('/').pop())
  .replace('__PREGUNTAS__', rutaPreguntas.split('/').pop())
  .replace('__PREGUNTAS_EN__', rutaPreguntasEn.split('/').pop());
const tema = await readFile(join(ROOT, 'src/js/tema.js'), 'utf8');
const assets = { css: await asset('sitio', 'css', css), tema: await asset('tema', 'js', tema), js: await asset('sitio', 'js', js) };

// Indexación (Andrés, 12 de diciembre de 2026, eligió «Esperar a cerrar las marcas»): mientras alguna página tenga una
// marca de borrador, nadie indexa el sitio. Al cerrar la última, el sitio entra a Google solo, sin otro cambio.
// Con --release no se acepta ninguna marca (verify:release).
const conMarcas = (p) => /data-(pendiente|confirmar)="/.test(p.body);
// Dominio propio primero (Andrés eligió «Esperar al dominio» en tarjeta, 20 de diciembre de 2026): Google da
// nombre de sitio y favicon por dominio o subdominio, nunca a una subcarpeta como kaisermagnus.github.io/andrescabreraux,
// y abrir ahí obligaría a mudar después direcciones ya indexadas. En *.github.io el sitio no se indexa, con o sin marcas.
const enGithubIo = new URL(site.url).hostname.endsWith('.github.io');
const borrador = enGithubIo || (!process.argv.includes('--release') && paginas.some(conMarcas));
// Los lectores de vista previa (LinkedIn, Facebook y WhatsApp, X, Slack) sí entran: leen la página solo para armar la
// tarjeta cuando alguien comparte un enlace, no la indexan. Sin esto, en un dominio propio el enlace se vería sin imagen.
if (borrador) {
  await writeFile(join(DIST, 'robots.txt'), `# Borrador en revisión: no indexar.
# Vista previa al compartir: estos lectores solo arman la tarjeta del enlace.
User-agent: LinkedInBot
User-agent: facebookexternalhit
User-agent: Twitterbot
User-agent: Slackbot-LinkExpanding
Allow: /

User-agent: *
Disallow: /
`);
}

// Imagen para compartir de cada página (src/compartir.mjs). Los PNG ya dibujados viven en public/compartir/.
const tarjetas = tarjetasDe(paginas);
// Datos estructurados (src/datos.mjs): las migas de pan nombran cada nivel con el título de su página.
const titulos = new Map(paginas.map((p) => [p.path, p.title]));

const urls = [];
for (const p of paginas) {
  const imagen = tarjetas.get(p.path);
  const actualizado = fechaDe(p);
  const jsonld = grafoDe(p, { imagen, titulos, titulo: tituloPestana(p), actualizado });
  let html = layout({ ...p, assets, imagen, jsonld, actualizado, noindex: p.noindex || borrador, csp: !VISTA_PREVIA });
  html = marcarExternos(html, { sitio: site.url, lang: p.lang ?? IDIOMAS[idiomaDeRuta(p.path)].lang });
  const out = join(DIST, p.file ?? join(p.path, 'index.html'));
  html = VISTA_PREVIA ? relativizar(html, out) : conBase(html);
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, html);
  // El mapa del sitio lista lo que Google podrá guardar al publicar: sin noindex propio y sin canónica a otra página.
  if (!p.noindex && !p.canonical) urls.push(p.path);
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${site.url}${u}</loc><lastmod>${fechas.get(u)}</lastmod></url>`).join('\n')}
</urlset>
`;
await writeFile(join(DIST, 'sitemap.xml'), sitemap);
// llms.txt se arma con el título y la descripción de las mismas páginas del mapa del sitio (src/llms.mjs).
await writeFile(join(DIST, 'llms.txt'), llmsTxt(paginas, urls));

const total = (await readdir(DIST, { recursive: true })).length;
if (FECHAS) console.log(cambiadas.length ? `Fecha de hoy para: ${cambiadas.join(', ')}` : 'Ninguna página cambió de texto: src/fechas.json queda igual.');
console.log(`Listo: ${paginas.length} páginas, ${total} archivos en ${relative(ROOT, DIST)}/ · ${site.url}${borrador ? ` · borrador (noindex: ${[enGithubIo && 'sin dominio propio', `${paginas.filter(conMarcas).length} páginas con marcas`].filter(Boolean).join(', ')})` : ''}`);
