// Idiomas del sitio (pedido de Andrés, 9 de diciembre de 2026): el español vive en las rutas de siempre y el inglés
// bajo /en/. Cada página traducida declara su par; el selector del encabezado lleva al par, nunca solo a la portada.
// Detección: el sitio lee el idioma del navegador y OFRECE el otro idioma en una línea; no redirige por suposición
// (Google lo desaconseja y Googlebot rastrea sin idioma desde Estados Unidos). Solo después de que la persona elige,
// cada entrada al sitio abre en su idioma (src/js/sitio.js, bloque 0).
import { fechaLarga, longDate } from './site.mjs';

export const IDIOMAS = {
  es: { lang: 'es-MX', hreflang: 'es', nombre: 'Español', og: 'es_MX' },
  en: { lang: 'en-US', hreflang: 'en', nombre: 'English', og: 'en_US' },
};

/** Idioma del sitio (encabezado, pie, buscador, selector) según la ruta: /en/… es inglés; lo demás, español. */
export const idiomaDeRuta = (path) => (path === '/en/' || path.startsWith('/en/') ? 'en' : 'es');
export const otroIdioma = (i) => (i === 'en' ? 'es' : 'en');

/**
 * Pares de páginas: [español, inglés]. Solo las que ya tienen traducción publicada.
 * El build falla si un par apunta a una página que no existe o si las dos no se declaran entre sí.
 * El par del CV es el Resume: quien lee en inglés necesita la hoja de una página, no tres traducidas.
 */
export const PARES = [
  ['/', '/en/'],
  ['/portfolio/', '/en/portfolio/'],
  ['/portfolio/guias-banxico/', '/en/portfolio/banxico-guidelines/'],
  ['/portfolio/este-sitio/', '/en/portfolio/this-site/'],
  ['/portfolio/credito-personal/', '/en/portfolio/personal-credit/'],
  ['/portfolio/checador-de-asistencia/', '/en/portfolio/time-clock/'],
  ['/trabajemos/', '/en/work-with-me/'],
  ['/preguntas/', '/en/questions/'],
  ['/cv/', '/en/resume/'],
];

const A_INGLES = new Map(PARES);
const A_ESPANOL = new Map(PARES.map(([es, en]) => [en, es]));

/** Ruta del par en el otro idioma, o null si la página aún no tiene traducción. */
export function parDe(path) {
  const ruta = path.split('#')[0];
  return idiomaDeRuta(ruta) === 'en' ? A_ESPANOL.get(ruta) ?? null : A_INGLES.get(ruta) ?? null;
}

/**
 * Enlace interno en el idioma de la página. Desde una página en inglés, si el destino aún no tiene traducción,
 * lleva a la versión en español y lo dice en el texto del enlace: nadie cambia de idioma sin aviso.
 * @param {'es'|'en'} i idioma de la página que enlaza
 * @param {string} rutaEs ruta en español, con ancla opcional («/portfolio/#prd»)
 * @param {string} texto texto del enlace, ya en el idioma de la página
 * @param {string} [attrs] atributos extra (« class="btn"»)
 */
export function enlace(i, rutaEs, texto, attrs = '') {
  if (i === 'es') return `<a href="${rutaEs}"${attrs}>${texto}</a>`;
  const [ruta, ancla] = rutaEs.split('#');
  const en = A_INGLES.get(ruta);
  if (en) return `<a href="${en}${ancla ? '#' + ancla : ''}"${attrs}>${texto}</a>`;
  return `<a href="${rutaEs}" hreflang="es"${attrs}>${texto} <span class="en-es">(in Spanish)</span></a>`;
}

/**
 * Destino de un enlace interno en el idioma de la página: { href, es } donde `es` dice si cae en una página en español
 * desde una página en inglés (para marcarla con hreflang y «(in Spanish)» donde enlace() no sirve, como una tarjeta).
 */
export function destino(i, rutaEs) {
  if (i === 'es') return { href: rutaEs, es: false };
  const [ruta, ancla] = rutaEs.split('#');
  const en = A_INGLES.get(ruta);
  return en ? { href: en + (ancla ? '#' + ancla : ''), es: false } : { href: rutaEs, es: true };
}

/** Fecha larga en el idioma: «9 de diciembre de 2026» · «December 9, 2026». */
export const fecha = (i, iso) => (i === 'en' ? longDate(iso) : fechaLarga(iso));
