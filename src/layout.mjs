// Estructura común de todas las páginas: <head>, encabezado, aviso de borrador y pie.
import { site, fechaLarga } from './site.mjs';
import { esc } from './components.mjs';
import { botonBuscar, dialogoBusqueda } from './busqueda.mjs';

// Política de contenido también como <meta>: GitHub Pages no permite cabeceras propias.
// frame-ancestors no vale en <meta> (el navegador la ignora y avisa); en un hosting con cabeceras va en public/_headers.
export const CSP_META = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests";

const NAV = [
  { href: '/portfolio/', texto: 'Portfolio' },
  { href: '/notas/', texto: 'Notas' },
  { href: '/cv/', texto: 'CV y Resume' },
];

function encabezado(path) {
  const links = NAV.map(({ href, texto }) => {
    const actual = path === href ? ' aria-current="page"' : path.startsWith(href) ? ' aria-current="true"' : '';
    return `<a href="${href}"${actual}>${texto}</a>`;
  }).join('\n      ');
  return `<header class="site-head" lang="es">
  <div class="wrap">
    <a class="brand" href="/">${site.nombre}</a>
    <nav aria-label="Secciones" class="nav">
      ${links}
    </nav>
    ${botonBuscar(path)}
  </div>
</header>`;
}

function pie() {
  return `<footer class="site-foot" lang="es">
  <div class="wrap">
    <p class="foot-contact">¿Tu producto cobra, paga o transfiere dinero? Hablemos.</p>
    <ul class="foot-links">
      <li><a href="/como-pienso/">Cómo pienso</a></li>
      <li><a href="/trabajemos/">Trabajemos</a></li>
      <li><a href="${site.linkedin}" rel="me">LinkedIn</a></li>
      <li><a href="/privacidad/">Aviso de privacidad</a></li>
      <li><a href="/accesibilidad/">Accesibilidad</a></li>
      <li><a href="${site.repo}">Código del sitio</a></li>
    </ul>
    <p>Los casos usan un agregador bancario ficticio y datos simulados: ninguna institución, socio o dato corresponde a una organización real. Las referencias regulatorias son reales y llevan fecha de verificación.</p>
    <p>Opiniones personales. No representan a mi empleador ni a sus socios.</p>
    <p>© 2026 ${site.nombre}. Actualizado el ${fechaLarga(site.actualizado)}.</p>
    <div class="apariencia" data-apariencia hidden>
      <span class="apariencia-l" id="apariencia-l">Apariencia</span>
      <div class="toggle" role="group" aria-labelledby="apariencia-l">
        <button type="button" data-valor="sistema" aria-pressed="true">Sistema</button>
        <button type="button" data-valor="claro" aria-pressed="false">Claro</button>
        <button type="button" data-valor="oscuro" aria-pressed="false">Oscuro</button>
      </div>
    </div>
  </div>
</footer>`;
}

function borrador(body) {
  const n = (body.match(/data-(pendiente|confirmar)=/g) || []).length;
  if (!n) return '';
  return `<div class="borrador" role="note" lang="es">
  <div class="wrap"><p><b>Borrador en revisión.</b> Lo que va en recuadro punteado falta por subir y lo subrayado con guiones está por confirmar. Esta página tiene ${n} ${n === 1 ? 'marca' : 'marcas'}.</p></div>
</div>`;
}

/**
 * @param {object} p
 * @param {string} p.path ruta pública con diagonal final, por ejemplo «/cv/»
 * @param {string} p.title título de la pestaña, sin el nombre del sitio
 * @param {string} p.description descripción para buscadores y vistas previas
 * @param {string} p.body contenido de <main>
 * @param {string} [p.lang] «es-MX» por defecto
 * @param {object} [p.jsonld] datos estructurados
 * @param {object} p.assets rutas con huella de CSS y JS
 */
export function layout({ path, title, description, body, lang = 'es-MX', jsonld, assets, noindex = false, csp = true, lectura = false }) {
  const full = path === '/' ? `${site.nombre} · ${site.titular}` : `${title} · ${site.nombre}`;
  const canonical = site.url + path;
  const skip = lang.startsWith('en') ? 'Skip to content' : 'Ir al contenido';
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
${csp ? `<meta http-equiv="Content-Security-Policy" content="${CSP_META}">\n` : ''}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#f0f2f3" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0c1215" media="(prefers-color-scheme: dark)">
<meta name="referrer" content="strict-origin-when-cross-origin">
${noindex ? '<meta name="robots" content="noindex, nofollow">\n' : ''}<link rel="canonical" href="${canonical}">
<meta property="og:type" content="${path === '/' ? 'profile' : 'article'}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="${lang.replace('-', '_')}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/archivo-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/newsreader-latin-500-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${assets.css}">
<script src="${assets.js}"></script>
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body>
${lectura ? '<div class="progreso" aria-hidden="true"></div>\n' : ''}<a class="skip" href="#contenido">${skip}</a>
${encabezado(path)}
${borrador(body)}
<main id="contenido" tabindex="-1">
${body}
</main>
${pie()}
${dialogoBusqueda()}
</body>
</html>
`;
}
