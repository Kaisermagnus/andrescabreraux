// Datos estructurados (JSON-LD) para Google, pedido de Andrés el 12 de diciembre de 2026: que Google entienda quién es,
// qué hace y qué es cada página. Un solo grafo por página, armado al compilar con todas las páginas a la vista:
//   · portada (/ y /en/): ProfilePage con la persona como entidad principal y el WebSite. La persona vive en
//     src/pages/inicio.mjs (la portada es la verdad); aquí solo se le pone su @id para que las demás páginas la citen;
//   · casos y notas: Article (BlogPosting en notas) con autor, imagen para compartir, fechas e idioma. Las notas que redacta
//     el agente de IA (p.agente) no llevan a Andrés como autor: él es el editor, y creditText dice quién hizo qué. Google
//     pide no declarar una autoría que engañe;
//   · toda página menos la portada: migas de pan (Inicio › Portfolio › Caso);
//   · la página que ya trae sus datos (Sobre mí: AboutPage; CV y Resume: WebPage) los conserva, con su dateModified.
// Solo se declara lo que la página muestra: Google pide que los datos estructurados coincidan con el contenido visible.
import { site } from './site.mjs';
import { PARES, idiomaDeRuta } from './i18n.mjs';
import { CASOS } from './casos.mjs';
import { urlImagen } from './compartir.mjs';

export const ID_PERSONA = `${site.url}/#persona`;
export const ID_SITIO = `${site.url}/#sitio`;

// Fecha en que se publicó cada caso con página (primer commit de su archivo). Un caso nuevo sin fecha detiene el build.
const PUBLICADO = { '00': '2026-12-04', '01': '2026-12-04', '04': '2026-12-09', '05': '2026-12-13' };
// Cuándo se publicó cada portada (merge de los PR #1 y #27, hora de la Ciudad de México): dateCreated del ProfilePage.
const CREADA = { '/': '2026-12-03T23:49:59-06:00', '/en/': '2026-12-09T17:38:49-06:00' };
// Caso de cada ruta, en los dos idiomas (la de inglés es el par de la de español).
const CASO_DE_RUTA = new Map();
for (const [id, c] of Object.entries(CASOS)) {
  if (!c.href) continue;
  CASO_DE_RUTA.set(c.href, id);
  const par = PARES.find(([es]) => es === c.href);
  if (par) CASO_DE_RUTA.set(par[1], id);
}

const autor = (i) => ({ '@type': 'Person', '@id': ID_PERSONA, name: site.nombre, url: `${site.url}${i === 'en' ? '/en/' : '/'}` });
const sitio = { '@type': 'WebSite', '@id': ID_SITIO, name: site.nombre, url: `${site.url}/` };

/** Ruta de cada nivel de las migas: «/portfolio/guias-banxico/» → ['/', '/portfolio/', '/portfolio/guias-banxico/']. */
function niveles(path) {
  const en = idiomaDeRuta(path) === 'en';
  const partes = path.replace(/^\/(en\/)?/, '').split('/').filter(Boolean);
  const raiz = en ? '/en/' : '/';
  return [raiz, ...partes.map((_, n) => `${raiz}${partes.slice(0, n + 1).join('/')}/`)];
}

/**
 * @param {object} p página ya armada (path, title, description, body, lang, lectura, jsonld, noindex, canonical)
 * @param {object} ctx
 * @param {object} ctx.imagen tarjeta para compartir de la página (src/compartir.mjs)
 * @param {Map<string,string>} ctx.titulos ruta → título de cada página del sitio
 * @param {string} ctx.titulo título completo de la pestaña (lo que ve Google como nombre de la página)
 * @param {string} ctx.actualizado fecha del último cambio de texto de la página (src/fechas.mjs)
 */
export function grafoDe(p, { imagen, titulos, titulo, actualizado }) {
  if (p.noindex || p.path === '/404.html') return p.jsonld ?? null;
  const i = idiomaDeRuta(p.path);
  const lang = p.lang ?? (i === 'en' ? 'en-US' : 'es-MX');
  const url = site.url + (p.canonical ?? p.path);
  const grafo = [];
  const portada = p.path === '/' || p.path === '/en/';

  if (portada) {
    if (p.jsonld?.['@type'] !== 'Person') throw new Error(`Datos estructurados: la portada ${p.path} debe declarar la persona (jsonld @type Person)`);
    const { '@context': _c, ...persona } = p.jsonld;
    grafo.push({
      '@type': 'ProfilePage', '@id': `${url}#pagina`, url, name: titulo, description: p.description, inLanguage: lang,
      dateCreated: CREADA[p.path], dateModified: actualizado, isPartOf: { '@id': ID_SITIO },
      mainEntity: { ...persona, '@id': ID_PERSONA },
    });
    grafo.push({ ...sitio, inLanguage: ['es-MX', 'en-US'], author: { '@id': ID_PERSONA } });
  } else if (p.jsonld) {
    const { '@context': _c, ...propio } = p.jsonld;
    if (propio.mainEntity?.['@type'] === 'Person') propio.mainEntity = { ...propio.mainEntity, '@id': ID_PERSONA };
    // Sobre mí (AboutPage), CV y Resume (WebPage): la fecha de su último cambio de texto, la misma del pie y del mapa del sitio.
    grafo.push({ ...propio, ...(/Page$/.test(propio['@type']) ? { dateModified: actualizado } : {}), isPartOf: sitio });
  }

  const nota = /^\/notas\/[^/]+\/$/.test(p.path);
  if (nota || CASO_DE_RUTA.has(p.path)) {
    const publicado = nota ? (p.body.match(/<time datetime="(\d{4}-\d{2}-\d{2})">/) || [])[1] : PUBLICADO[CASO_DE_RUTA.get(p.path)];
    if (!publicado) throw new Error(`Datos estructurados: ${p.path} no tiene fecha de publicación (PUBLICADO en src/datos.mjs o <time datetime> en la nota)`);
    grafo.push({
      '@type': nota ? 'BlogPosting' : 'Article', '@id': `${url}#articulo`, mainEntityOfPage: url,
      headline: p.title.length <= 110 ? p.title : p.title.slice(0, 109) + '…', description: p.description,
      ...(imagen ? { image: [urlImagen(imagen)] } : {}),
      ...(p.agente ? { editor: autor(i), creditText: `Redactada por un agente de IA y revisada por ${site.nombre}` } : { author: autor(i) }), publisher: autor(i), datePublished: publicado, dateModified: actualizado > publicado ? actualizado : publicado,
      inLanguage: lang, isPartOf: sitio,
    });
  }

  if (!portada) {
    const rutas = niveles(p.canonical && idiomaDeRuta(p.canonical) === i ? p.canonical : p.path).filter((r) => titulos.has(r));
    grafo.push({
      '@type': 'BreadcrumbList',
      itemListElement: rutas.map((r, n) => ({ '@type': 'ListItem', position: n + 1, name: titulos.get(r), item: site.url + r })),
    });
  }
  return grafo.length ? { '@context': 'https://schema.org', '@graph': grafo } : null;
}
