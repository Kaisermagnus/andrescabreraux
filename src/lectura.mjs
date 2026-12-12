// Tiempo de lectura de lo que abre un enlace: una página o una sección de ella (/trabajemos/#mentoria).
// La usaba «¿Qué te trae por aquí?» en la portada (Andrés, 9 de diciembre de 2026: el tiempo iba debajo de cada enlace).
// Sin uso desde el 12 de diciembre de 2026: Andrés quitó el tiempo de lectura de la portada («es ambiguo»). Se retira en
// una limpieza aparte, para no chocar con los cambios abiertos en scripts/build.mjs.
// El número se calcula al compilar con las palabras de la página destino, así no queda viejo cuando cambia su contenido.
//
// Velocidad: 200 palabras por minuto. Es conservadora a propósito, para no prometer menos tiempo del real:
// - Brysbaert (2019), metaanálisis de 190 estudios: 238 palabras por minuto en inglés, lectura en silencio de no ficción.
// - Trauzettel-Klosinski et al. (2012), textos IReST en 17 idiomas: 184 ± 29 palabras por minuto en promedio.
// Se cuenta solo lo que se ve: fuera scripts, íconos, texto solo para lector de pantalla (.vh) y marcas de pendiente.

import { idiomaDeRuta } from './i18n.mjs';

export const PALABRAS_POR_MINUTO = 200;

/** Palabras visibles de un fragmento de HTML. Una palabra es todo lo que va entre espacios y tiene una letra o un número. */
export function palabras(html) {
  const texto = html
    .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, ' ')
    .replace(/<div class="pend"[\s\S]*?<\/div>/g, ' ')
    .replace(/<(\w+)\b[^>]*\sclass="vh(?: [^"]*)?"[^>]*>[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&[a-z]+;|&#\d+;/g, '');
  return texto.split(/\s+/).filter((t) => /[\p{L}\p{N}]/u.test(t)).length;
}

/** Minutos de lectura, redondeados al minuto más cercano y nunca menos de uno. */
export const minutos = (n) => Math.max(1, Math.round(n / PALABRAS_POR_MINUTO));

/** «5 minutos de lectura» / «5-minute read». Sin abreviar: «min» se lee distinto en cada lector de pantalla. */
export const textoLectura = (m, i = 'es') =>
  i === 'en' ? `${m}-minute read` : `${m} ${m === 1 ? 'minuto' : 'minutos'} de lectura`;

/** El elemento con ese id y todo lo que contiene, o '' si no existe. */
export function fragmento(html, id) {
  const ini = html.search(new RegExp(`<\\w+\\b[^>]*\\sid="${id}"`));
  if (ini < 0) return '';
  const tag = html.slice(ini + 1).match(/^\w+/)[0];
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'g');
  re.lastIndex = ini;
  let nivel = 0;
  for (let m; (m = re.exec(html)); ) {
    nivel += m[1] ? -1 : 1;
    if (!nivel) return html.slice(ini, re.lastIndex);
  }
  return html.slice(ini);
}

/** Lo que abre un enlace interno: la página entera o, si lleva #ancla, solo esa sección. */
export function destino(paginasPorRuta, href) {
  const [ruta, ancla] = href.split('#');
  const html = paginasPorRuta.get(ruta);
  if (html == null) throw new Error(`Tiempo de lectura: no existe la página «${ruta}» (enlace «${href}»)`);
  const parte = ancla ? fragmento(html, ancla) : html;
  if (!parte) throw new Error(`Tiempo de lectura: «${ruta}» no tiene la sección «#${ancla}»`);
  return parte;
}

/** Marca vacía que la compilación llena con el tiempo de lectura del destino. */
export const lectura = (href, clase = 'ruta-t') => `<span class="${clase}" data-lectura="${href}"></span>`;

/**
 * Llena cada marca de lectura con el tiempo de su destino, medido sobre el contenido de las páginas ya generadas.
 * El texto va en el idioma de la página que enlaza; el tiempo, el de lo que abre el enlace (en inglés puede ser una
 * página en español mientras no tenga traducción).
 */
export function rellenarLecturas(paginas) {
  const porRuta = new Map(paginas.map((p) => [p.path, p.body]));
  for (const p of paginas) {
    const i = idiomaDeRuta(p.path);
    p.body = p.body.replace(/<span class="([^"]+)" data-lectura="([^"]+)"><\/span>/g, (_, clase, href) =>
      `<span class="${clase}">${textoLectura(minutos(palabras(destino(porRuta, href))), i)}</span>`);
  }
}
