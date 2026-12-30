// Estructura común de todas las páginas: <head>, encabezado y pie.
// Sin aviso de borrador desde el 5 de diciembre de 2026 (decidido por Andrés): mientras queden marcas, el sitio sigue con noindex.
import { site } from './site.mjs';
import { esc } from './components.mjs';
import { IDIOMAS, idiomaDeRuta, otroIdioma, parDe, enlace, destino, fecha } from './i18n.mjs';
import { botonBuscar, dialogoBusqueda } from './busqueda.mjs';
import { dialogoPreguntas, enlacePreguntas, botonPreguntas } from './asistente.mjs';
import { ANCHO, ALTO, ESPECIALIDAD, textoAlterno, tituloParaCompartir, urlImagen } from './compartir.mjs';

// Política de contenido también como <meta>: GitHub Pages no permite cabeceras propias.
// frame-ancestors no vale en <meta> (el navegador la ignora y avisa); en un hosting con cabeceras va en public/_headers.
export const CSP_META = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests";

// Lo que el encabezado y el pie dicen en cada idioma. Las páginas sin traducción se enlazan con enlace(), que avisa
// «(in Spanish)» desde las páginas en inglés.
const NAV = {
  es: [
    { href: '/portfolio/', texto: 'Portfolio' },
    { href: '/notas/', texto: 'Notas' },
    { href: '/cv/', texto: 'CV y Resume' },
  ],
  // Notas no entra al menú en inglés mientras no tenga traducción (va al pie). El par del CV es el Resume.
  // Cada enlace se escribe con su ruta en español y destino() da la de inglés; sin traducción, avisa «(in Spanish)».
  // «CV and Resume», como «CV y Resume» en español (Andrés, 12 de diciembre de 2026: en celular no veía la opción del
  // CV). Con «and» y no «&»: en Archivo, a 14 px, el «&» se confunde con una «S». Lleva al Resume, cuya página ofrece
  // las dos versiones («CV · español» y «Resume · English»). verify-idiomas lo vigila.
  en: [
    { href: '/portfolio/', texto: 'Portfolio' },
    { href: '/cv/', texto: 'CV and Resume' },
  ],
};

const T = {
  es: {
    saltar: 'Ir al contenido',
    secciones: 'Secciones',
    cambiar: 'Idioma',
    grupos: ['Conóceme', 'Contáctame', 'Sobre el sitio'],
    conoceme: [['/sobre-mi/', 'Sobre mí'], ['/como-pienso/', 'Cómo pienso']],
    trabajemos: 'Trabajemos',
    linkedin: 'LinkedIn',
    privacidad: 'Aviso de privacidad',
    accesibilidad: 'Accesibilidad',
    codigo: 'Código del sitio',
    ficticio: 'Los casos usan un agregador bancario ficticio y datos simulados: ninguna institución, socio o dato corresponde a una organización real. Las referencias regulatorias son reales y llevan fecha de verificación.',
    opiniones: 'Opiniones personales. No representan a mi empleador ni a sus socios.',
    // En una nota no hay opiniones de Andrés: las redacta el agente de IA.
    notaAgente: 'Nota redactada por un agente de IA. No es una opinión personal ni representa a mi empleador ni a sus socios.',
    // La fecha es la de esta página (src/fechas.mjs), no la del sitio: «Página actualizada» lo dice sin ambigüedad.
    actualizado: (f) => `Página actualizada el ${f}.`,
    apariencia: 'Apariencia',
    temas: ['Sistema', 'Claro', 'Oscuro'],
    temaNota: 'Sistema sigue la configuración de tu dispositivo.',
  },
  en: {
    saltar: 'Skip to content',
    secciones: 'Sections',
    cambiar: 'Language',
    grupos: ['Get to know me', 'Get in touch', 'About this site'],
    conoceme: [['/sobre-mi/', 'About me'], ['/como-pienso/', 'How I think'], ['/notas/', 'Notes']],
    trabajemos: 'Work with me',
    linkedin: 'LinkedIn',
    privacidad: 'Privacy notice',
    accesibilidad: 'Accessibility',
    codigo: 'Site source code',
    ficticio: 'Case studies use a fictional bank aggregator and simulated data: no institution, partner or data point belongs to a real organization. Regulatory references are real and carry the date they were verified.',
    opiniones: 'Personal views. They do not represent my employer or its partners.',
    actualizado: (f) => `Page updated ${f}.`,
    apariencia: 'Appearance',
    temas: ['System', 'Light', 'Dark'],
    temaNota: 'System follows your device’s setting.',
  },
};

const ICO_IDIOMA = '<svg aria-hidden="true" class="idioma-ico" focusable="false" viewBox="0 0 20 20"><circle cx="10" cy="10" r="7.25"/><path d="M2.75 10h14.5M10 2.75c2 2.1 3 4.5 3 7.25s-1 5.15-3 7.25c-2-2.1-3-4.5-3-7.25s1-5.15 3-7.25z"/></svg>';

// Íconos de apariencia: medio círculo (sigue al sistema), sol (claro) y luna (oscuro). Decorativos: el nombre va en texto.
const ICO_TEMA = {
  sistema: '<svg aria-hidden="true" class="tema-ico" focusable="false" viewBox="0 0 20 20"><circle cx="10" cy="10" r="6.75"/><path class="lleno" d="M10 3.25a6.75 6.75 0 0 1 0 13.5z"/></svg>',
  claro: '<svg aria-hidden="true" class="tema-ico" focusable="false" viewBox="0 0 20 20"><circle cx="10" cy="10" r="3.25"/><path d="M10 2.5v1.75M10 15.75v1.75M2.5 10h1.75M15.75 10h1.75M4.7 4.7l1.24 1.24M14.06 14.06l1.24 1.24M4.7 15.3l1.24-1.24M14.06 5.94l1.24-1.24"/></svg>',
  oscuro: '<svg aria-hidden="true" class="tema-ico" focusable="false" viewBox="0 0 20 20"><path d="M15.9 12.6A6.75 6.75 0 0 1 7.4 4.1a6.75 6.75 0 1 0 8.5 8.5z"/></svg>',
};
const ICO_PALOMA = '<svg aria-hidden="true" class="tema-si" focusable="false" viewBox="0 0 20 20"><path d="M5 10.5l3.2 3.2L15 7"/></svg>';

/**
 * Apariencia en el encabezado (Andrés, 20 de diciembre de 2026: «¿no hay manera de ponerlo en la parte superior pero sin
 * saturar?»). Un solo botón con el ícono de la apariencia actual abre un menú corto con las tres opciones. Sin
 * JavaScript no se muestra: el tema sigue al sistema. En celular va al final del renglón del menú.
 */
function apariencia(i) {
  const t = T[i];
  const valores = ['sistema', 'claro', 'oscuro'];
  return `<div class="tema" data-tema hidden>
      <button type="button" class="tema-abrir" aria-expanded="false" aria-controls="tema-menu" aria-label="${t.apariencia}">${valores.map((v) => ICO_TEMA[v].replace('class="tema-ico"', `class="tema-ico" data-icono="${v}"`)).join('')}</button>
      <div class="tema-menu" id="tema-menu" hidden>
        <p class="tema-t" id="tema-t">${t.apariencia}</p>
        <div class="tema-opciones" role="group" aria-labelledby="tema-t">
          ${valores.map((v, n) => `<button type="button" data-valor="${v}" aria-pressed="${v === 'sistema'}">${ICO_TEMA[v]}<span>${t.temas[n]}</span>${ICO_PALOMA}</button>`).join('\n          ')}
        </div>
        <p class="tema-nota">${t.temaNota}</p>
      </div>
    </div>`;
}

/**
 * Selector de idioma: un enlace al par de la página, con el nombre del otro idioma escrito en ese idioma
 * (sin banderas: una bandera es un país, no un idioma). Sin par, lleva a la portada del otro idioma.
 */
function selector(i, href) {
  const o = IDIOMAS[otroIdioma(i)];
  return `<a class="idioma-cambio" href="${href}" hreflang="${o.hreflang}" lang="${o.lang}" data-idioma-elegir="${otroIdioma(i)}">${ICO_IDIOMA}<span>${o.nombre}</span></a>`;
}

/**
 * Aviso de una línea cuando el navegador prefiere el otro idioma. Está en el HTML de cada página y el CSS lo muestra
 * solo si el script marcó <html data-ofrecer-idioma> antes de pintar: sin salto de contenido y nada sin JavaScript.
 * Se escribe en el idioma que ofrece, para quien no lee el de la página.
 * data-nosnippet (Posicionamiento, 20 de diciembre de 2026): Googlebot renderiza con el navegador en inglés, así que en
 * cada página en español ve «This page is also in English»; sin esto, Google podría usarlo como texto del resultado.
 * Google solo lo lee en div, span y section, y pide que venga en el HTML, no puesto con JavaScript.
 */
function avisoIdioma(i, par) {
  if (i === 'es') {
    const cuerpo = par
      ? `<p>This page is also in English.</p><a class="idioma-si" href="${par}" hreflang="en" data-idioma-elegir="en">Read in English</a><button type="button" class="idioma-no" data-idioma-quedar="es">Stay in Spanish</button>`
      : `<p>This page is only in Spanish.</p><a class="idioma-si" href="/en/" hreflang="en" data-idioma-elegir="en">Go to the English site</a><button type="button" class="idioma-no" data-idioma-quedar="es">Read it in Spanish</button>`;
    return `<aside class="idioma-aviso" lang="en" aria-label="Language"><div class="wrap" data-nosnippet>${cuerpo}</div></aside>`;
  }
  const cuerpo = `<p>Esta página también está en español.</p><a class="idioma-si" href="${par ?? '/'}" hreflang="es" data-idioma-elegir="es">Leer en español</a><button type="button" class="idioma-no" data-idioma-quedar="en">Seguir en inglés</button>`;
  return `<aside class="idioma-aviso" lang="es-MX" aria-label="Idioma"><div class="wrap" data-nosnippet>${cuerpo}</div></aside>`;
}

// Encabezado (Andrés, 21 de diciembre de 2026, viendo el celular): la marca y, a la derecha, idioma, apariencia y la
// lupa al final; abajo en celular, el menú. El mismo orden en escritorio, para que nada cambie de lugar entre tamaños, y
// el mismo en el HTML, para que el teclado y el lector de pantalla los recorran como se ven.
function encabezado(path, i, cambio) {
  const links = NAV[i].map(({ href: rutaEs, texto }) => {
    const d = destino(i, rutaEs);
    const href = d.href;
    const actual = path === href ? ' aria-current="page"' : path.startsWith(href) ? ' aria-current="true"' : '';
    return `<a href="${href}"${actual}${d.es ? ' hreflang="es"' : ''}>${texto}${d.es ? ' <span class="en-es">(in Spanish)</span>' : ''}</a>`;
  }).join('\n      ');
  return `<header class="site-head" lang="${IDIOMAS[i].lang}">
  <div class="wrap">
    <a class="brand" href="${i === 'en' ? '/en/' : '/'}">${site.nombre}</a>
    <nav aria-label="${T[i].secciones}" class="nav">
      ${links}
    </nav>
    ${selector(i, cambio)}
    ${apariencia(i)}
    ${botonBuscar(path, i)}
  </div>
</header>`;
}

/**
 * Pie (Andrés, 20 de diciembre de 2026): sin la frase de Contacto, que repetía la llamada a la acción de arriba, y con
 * los enlaces separados por tipo: conocerme, contactarme y lo que rige el sitio. Debajo, la letra pequeña.
 */
function pie(i, actualizado, agente) {
  const t = T[i];
  const grupo = (n, items) => `<div class="foot-grupo">
        <p class="foot-t" id="pie-${n}">${t.grupos[n]}</p>
        <ul class="foot-links" aria-labelledby="pie-${n}">
          ${items.map((x) => `<li>${x}</li>`).join('\n          ')}
        </ul>
      </div>`;
  return `<footer class="site-foot" lang="${IDIOMAS[i].lang}">
  <div class="wrap">
    <div class="foot-cols">
      <div class="foot-marca">
        <p class="foot-nombre">${site.nombre}</p>
        <p>${site.titular} ${ESPECIALIDAD[i]}.</p>
      </div>
      ${grupo(0, t.conoceme.map(([ruta, texto]) => enlace(i, ruta, texto)))}
      ${grupo(1, [`<a href="${site.linkedin}" rel="me">${t.linkedin}</a>`, enlace(i, '/trabajemos/', t.trabajemos), enlacePreguntas(undefined, i)])}
      ${grupo(2, [enlace(i, '/privacidad/', t.privacidad), enlace(i, '/accesibilidad/', t.accesibilidad), `<a href="${site.repo}">${t.codigo}</a>`])}
    </div>
    <div class="foot-legal">
      <p>${t.ficticio}</p>
      <p>${agente ? t.notaAgente : t.opiniones}</p>
      <p>© 2026 ${site.nombre}. ${t.actualizado(fecha(i, actualizado))}</p>
    </div>
  </div>
</footer>`;
}

/**
 * Título de la pestaña, que Google usa como nombre del resultado. Portada (Andrés, 12 de diciembre de 2026): «Product
 * Designer» y «México» juntos, como se busca, seguidos de su especialidad; el resto, «Título · Andrés Cabrera», con el
 * título corto de la pestaña cuando la página lo trae (casos).
 */
export function tituloPestana({ path, title, pestana }) {
  if (path === '/') return `${site.nombre} · ${site.titular} en México, ${ESPECIALIDAD.es.replace(/^en /, '')}`;
  if (path === '/en/') return `${site.nombre} · ${site.titular} in Mexico, ${ESPECIALIDAD.en.replace(/^in /, '')}`;
  // Los casos traen un título corto para la pestaña (src/casos.mjs, pestana): el largo no cabe en el resultado de Google.
  return `${pestana ?? title} · ${site.nombre}`;
}

/**
 * @param {object} p
 * @param {string} p.path ruta pública con diagonal final, por ejemplo «/cv/». Las que empiezan con /en/ son del sitio en inglés.
 * @param {string} p.title título de la pestaña, sin el nombre del sitio
 * @param {string} p.description descripción para buscadores y vistas previas
 * @param {string} p.body contenido de <main>
 * @param {string} [p.lang] idioma del contenido; por defecto, el del sitio según la ruta (es-MX o en-US)
 * @param {string} [p.canonical] ruta principal si esta página repite otra (por ejemplo, /cv/resume/ → /en/resume/)
 * @param {boolean} [p.agente] la página es una nota que redactó el agente de IA: el pie no habla de «opiniones personales»
 * @param {boolean} [p.bilingue] la página ya habla los dos idiomas (404): sin aviso de idioma
 * @param {object} [p.jsonld] datos estructurados
 * @param {object} [p.imagen] tarjeta para compartir (src/compartir.mjs): la imagen que muestran LinkedIn, WhatsApp, X…
 * @param {object} p.assets rutas con huella de CSS y JS
 * @param {string} p.actualizado fecha de la última actualización de la página (AAAA-MM-DD, src/fechas.mjs)
 */
export function layout({ path, title, pestana, description, body, lang, jsonld, assets, imagen, actualizado, noindex = false, csp = true, lectura = false, canonical: principal, bilingue = false, agente = false }) {
  const i = idiomaDeRuta(path);
  const idioma = IDIOMAS[i];
  lang ??= idioma.lang;
  const inicio = path === '/' || path === '/en/';
  const full = tituloPestana({ path, title, pestana });
  const canonical = site.url + (principal ?? path);
  const par = principal ? null : parDe(path);
  // Selector: al par de la página; si no hay, a la portada del otro idioma (o a la principal, si esta repite otra).
  const cambio = par ?? (principal && idiomaDeRuta(principal) !== i ? principal : otroIdioma(i) === 'en' ? '/en/' : '/');
  // hreflang: cada página traducida se declara a sí misma, a su par y la versión para quien no habla ninguno (inglés).
  const alternas = par
    ? (() => {
        const es = i === 'es' ? path : par;
        const en = i === 'en' ? path : par;
        return [
          `<link rel="alternate" hreflang="es" href="${site.url}${es}">`,
          `<link rel="alternate" hreflang="en" href="${site.url}${en}">`,
          `<link rel="alternate" hreflang="x-default" href="${site.url}${en}">`,
        ].join('\n') + '\n';
      })()
    : '';
  const ogAlterna = par ? `<meta property="og:locale:alternate" content="${IDIOMAS[otroIdioma(i)].og}">\n` : '';
  // Vista previa al compartir (Open Graph, que leen LinkedIn, WhatsApp, Facebook y Slack, y la tarjeta grande de X).
  // Portada: perfil; casos y notas: artículo; lo demás: sitio. La imagen y su texto alternativo salen de src/compartir.mjs.
  const ogTipo = inicio ? 'profile' : lectura ? 'article' : 'website';
  const [nombrePila, ...apellidos] = site.nombre.split(' ');
  const perfil = inicio ? `<meta property="profile:first_name" content="${esc(nombrePila)}">\n<meta property="profile:last_name" content="${esc(apellidos.join(' '))}">\n` : '';
  const alt = imagen ? esc(textoAlterno(imagen)) : '';
  const ogImagen = imagen
    ? `<meta property="og:image" content="${urlImagen(imagen)}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="${ANCHO}">
<meta property="og:image:height" content="${ALTO}">
<meta property="og:image:alt" content="${alt}">
`
    : '';
  // Fechas del artículo para Open Graph (LinkedIn las muestra): las mismas del nodo Article de los datos estructurados.
  const articulo = (jsonld?.['@graph'] ?? []).find((n) => n['@type'] === 'Article' || n['@type'] === 'BlogPosting');
  const ogFechas = ogTipo === 'article' && articulo
    ? `<meta property="article:published_time" content="${articulo.datePublished}">\n<meta property="article:modified_time" content="${articulo.dateModified}">\n`
    : '';
  const twitter = `<meta name="twitter:card" content="${imagen ? 'summary_large_image' : 'summary'}">\n${imagen ? `<meta name="twitter:image:alt" content="${alt}">\n` : ''}`;
  // El orden importa y verify lo revisa: tema.js va antes de <meta name="color-scheme"> (src/js/tema.js explica por qué), y
  // las precargas antes de tema.js. Con la política de contenido en <meta>, Chrome no adelanta descargas mientras espera un
  // script: sin las precargas, los estilos se pedirían hasta que tema.js llegara (un viaje de red más antes de ver algo).
  return `<!doctype html>
<html lang="${lang}" data-sitio="${i}">
<head>
<meta charset="utf-8">
${csp ? `<meta http-equiv="Content-Security-Policy" content="${CSP_META}">\n` : ''}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
<link rel="preload" href="${assets.css}" as="style">
<link rel="preload" href="${assets.js}" as="script">
<link rel="preload" href="/fonts/archivo-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/newsreader-latin-500-normal.woff2" as="font" type="font/woff2" crossorigin>
<script src="${assets.tema}"></script>
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#f0f2f3" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0c1215" media="(prefers-color-scheme: dark)">
<meta name="referrer" content="strict-origin-when-cross-origin">
${inicio && site.googleVerificacion ? `<meta name="google-site-verification" content="${esc(site.googleVerificacion)}">\n` : ''}<meta name="robots" content="${noindex ? 'noindex, nofollow' : 'max-image-preview:large'}">
<link rel="canonical" href="${canonical}">
${alternas}<meta property="og:site_name" content="${esc(site.nombre)}">
<meta property="og:type" content="${ogTipo}">
${perfil}${ogFechas}<meta property="og:title" content="${esc(tituloParaCompartir({ path, title }, imagen))}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="${lang.startsWith('en') ? 'en_US' : 'es_MX'}">
${ogAlterna}${ogImagen}${twitter}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${assets.css}">
<script src="${assets.js}"></script>
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body>
${lectura ? '<div class="progreso" aria-hidden="true"></div>\n' : ''}<a class="skip" href="#contenido" lang="${idioma.lang}">${T[i].saltar}</a>
${bilingue ? '' : avisoIdioma(i, par) + '\n'}${encabezado(path, i, cambio)}
<main id="contenido" tabindex="-1">
${body}
</main>
${pie(i, actualizado, agente)}
${dialogoBusqueda(i)}
${botonPreguntas(i)}
${dialogoPreguntas(i)}
</body>
</html>
`;
}
