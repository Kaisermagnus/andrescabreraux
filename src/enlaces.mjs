// Regla de Andrés (4 de diciembre de 2026): todo enlace que sale del sitio abre en una pestaña nueva,
// y lo avisa antes del clic con un ícono y con texto para lector de pantalla (WCAG, técnica G201).
// Se aplica al generar cada página, así ninguna página puede olvidarlo; la verificación lo comprueba.

export const AVISO = {
  es: 'abre en una pestaña nueva',
  en: 'opens in a new tab',
};

const ICONO = '<svg class="ico-ext" aria-hidden="true" focusable="false" viewBox="0 0 12 12"><path d="M5 2.5H2.5v7h7V7M7 2h3v3M10 2 5.5 6.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** ¿El enlace sale del sitio? Externo = http(s) absoluto que no empieza con la URL del sitio. */
export function esExterno(href, sitio) {
  if (!/^https?:\/\//i.test(href)) return false;
  return !(href === sitio || href.startsWith(sitio + '/') || href.startsWith(sitio + '#') || href.startsWith(sitio + '?'));
}

/**
 * Marca los enlaces externos: target="_blank", rel="noopener noreferrer" (conserva rel="me"),
 * ícono decorativo y aviso en texto oculto, en el idioma del enlace.
 */
export function marcarExternos(html, { sitio, lang = 'es' }) {
  const idiomas = idiomaDeCadaEnlace(html, lang);
  return html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/g, (todo, attrs, contenido, pos) => {
    const href = (attrs.match(/\shref="([^"]+)"/) || [])[1];
    if (!href || !esExterno(href.replace(/&amp;/g, '&'), sitio)) return todo;
    let a = attrs.replace(/\starget="[^"]*"/, '');
    const rel = new Set(((a.match(/\srel="([^"]*)"/) || [])[1] || '').split(/\s+/).filter(Boolean));
    rel.add('noopener'); rel.add('noreferrer');
    a = a.replace(/\srel="[^"]*"/, '') + ` target="_blank" rel="${[...rel].join(' ')}"`;
    return `<a${a}>${contenido}${ICONO}<span class="vh aviso-ext"> (${AVISO[idiomas.get(pos)]})</span></a>`;
  });
}

const VACIOS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const corto = (l) => (l.startsWith('en') ? 'en' : 'es');

/** Recorre las etiquetas con una pila para saber el idioma heredado en el inicio de cada <a>. */
function idiomaDeCadaEnlace(html, lang) {
  const pila = [];
  const mapa = new Map();
  const actual = () => (pila.length ? pila[pila.length - 1].lang : corto(lang));
  for (const m of html.matchAll(/<(\/?)([a-zA-Z][\w-]*)\b([^>]*?)(\/?)>/g)) {
    const [, cierre, nombre, attrs, auto] = m;
    const tag = nombre.toLowerCase();
    if (cierre) {
      const i = pila.map((e) => e.tag).lastIndexOf(tag);
      if (i >= 0) pila.length = i;
      continue;
    }
    const propio = (attrs.match(/\slang="([^"]+)"/) || [])[1];
    if (tag === 'a') mapa.set(m.index, propio ? corto(propio) : actual());
    if (auto || VACIOS.has(tag)) continue;
    pila.push({ tag, lang: propio ? corto(propio) : actual() });
  }
  return mapa;
}
