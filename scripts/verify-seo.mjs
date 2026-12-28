// Posicionamiento en Google (Andrés, 12 de diciembre de 2026). Revisa en el sitio construido:
//   · indexación (Andrés eligió «Esperar a cerrar las marcas» y, el 20 de diciembre de 2026, «Esperar al dominio»): mientras
//     el sitio viva en *.github.io o alguna página tenga una marca de borrador, todas
//     llevan noindex y robots.txt bloquea a los buscadores (no a los lectores de vista previa); sin marcas, ninguna lleva
//     noindex salvo la búsqueda y la página de error, y robots.txt no bloquea nada;
//   · mapa del sitio: exactamente las páginas que Google podrá guardar al publicar (sin noindex propio y con canónica propia);
//   · datos estructurados (JSON-LD): válidos; la portada declara ProfilePage con la persona (titular de la portada) y el
//     WebSite; cada caso, su Article con autor, y cada nota, su BlogPosting con editor (la redacta un agente de IA), con imagen y fechas; las demás, sus migas de pan; toda
//     dirección es del sitio; y tampoco dicen «Product Engineer», «ingeniero», «fintech», un correo ni «Lead UX Researcher»;
//   · el título de la portada dice «Product Designer» y «México», como se busca;
//   · fechas (src/fechas.mjs): el mapa del sitio, el pie y los datos estructurados dicen la misma fecha de cada página;
//   · llms.txt (src/llms.mjs): lista exactamente las páginas del mapa del sitio, más el código del sitio;
//   · marcar solo lo visible (Schema.org): cada dato de la persona (oficio, temas, escuela, ciudad) se lee en esa página,
//     y sameAs solo lleva perfiles que la identifican (no el repositorio);
//   · texto de interfaz fuera de los resultados de Google: el aviso de idioma (Googlebot lo ve en inglés en cada página
//     en español) y las ventanas del buscador y de Preguntas rápidas llevan data-nosnippet en un div, desde el HTML.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { site } from '../src/site.mjs';
import { fecha, idiomaDeRuta } from '../src/i18n.mjs';

const NUNCA = new Set(['/buscar/', '/en/search/', '/404.html']);
const FECHA = /^\d{4}-\d{2}-\d{2}$/;

/** Todos los nodos de un JSON-LD, también los anidados (mainEntity, author…). */
function nodos(x, out = []) {
  if (Array.isArray(x)) x.forEach((y) => nodos(y, out));
  else if (x && typeof x === 'object') {
    if (x['@type']) out.push(x);
    Object.values(x).forEach((y) => nodos(y, out));
  }
  return out;
}
const textos = (x) => (typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(textos) : x && typeof x === 'object' ? Object.values(x).flatMap(textos) : []);

export function estatico({ html, falla, DIST, SITE }) {
  const robots = readFileSync(join(DIST, 'robots.txt'), 'utf8');
  const hayMarcas = [...html.values()].some((h) => /data-(pendiente|confirmar)="/.test(h));
  // Sin dominio propio (*.github.io) el sitio tampoco se indexa: Google no da nombre de sitio ni favicon a una subcarpeta.
  const sinDominio = new URL(SITE).hostname.endsWith('.github.io');
  const enBorrador = /<meta name="robots" content="noindex, nofollow">/.test(html.get('/') ?? '');
  if (hayMarcas && !enBorrador) falla('/', 'quedan marcas de borrador y la portada no dice noindex: el sitio entraría a Google antes de tiempo');
  if (sinDominio && !enBorrador) falla('/', 'el sitio vive en github.io y la portada no dice noindex: entra a Google con su dominio propio, no antes');
  if (!hayMarcas && !sinDominio && enBorrador) falla('/', 'ya no quedan marcas de borrador, el sitio tiene dominio propio y sigue con noindex: Google no lo vería');
  const bloquea = /^User-agent: \*\s*\nDisallow:\s*\/\s*$/m.test(robots);
  if (enBorrador !== bloquea) falla('robots.txt', enBorrador ? 'en borrador debe bloquear a los buscadores (User-agent: * / Disallow: /)' : 'bloquea el sitio y ya no está en borrador');
  if (enBorrador && !/User-agent: LinkedInBot[\s\S]*?Allow: \//.test(robots)) falla('robots.txt', 'en borrador debe dejar entrar a los lectores de vista previa (LinkedIn, Facebook y WhatsApp, X, Slack)');
  if (!enBorrador && !robots.includes(`Sitemap: ${SITE}/sitemap.xml`)) falla('robots.txt', 'debe apuntar al mapa del sitio');

  const xml = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
  const sitemap = new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].slice(SITE.length)));
  const lastmod = new Map([...xml.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].map((m) => [m[1].slice(SITE.length), m[2]]));
  const llms = readFileSync(join(DIST, 'llms.txt'), 'utf8');
  const enLlms = new Set([...llms.matchAll(/^- \[[^\]]+\]\(([^)]+)\)/gm)].map((m) => m[1]));
  for (const u of enLlms) if (u !== site.repo && !sitemap.has(u.slice(SITE.length))) falla('llms.txt', `enlaza ${u}, que no está en el mapa del sitio`);
  for (const r of sitemap) if (!enLlms.has(SITE + r)) falla('llms.txt', `falta ${r}, que sí está en el mapa del sitio`);
  const titulosVistos = new Map();
  for (const [ruta, h] of html) {
    const cabeza = h.slice(0, h.indexOf('</head>'));
    const robotsMeta = (cabeza.match(/<meta name="robots" content="([^"]+)">/) || [])[1] ?? '';
    const canonica = ((cabeza.match(/<link rel="canonical" href="([^"]+)">/) || [])[1] ?? '').slice(SITE.length);
    if (NUNCA.has(ruta) || enBorrador) { if (robotsMeta !== 'noindex, nofollow') falla(ruta, enBorrador ? 'el sitio está en borrador: toda página lleva «noindex, nofollow»' : 'la búsqueda y la página de error nunca se indexan: «noindex, nofollow»'); }
    else if (robotsMeta !== 'max-image-preview:large') falla(ruta, `dice «${robotsMeta}» y debe decir «max-image-preview:large» (se indexa y Google puede mostrar su imagen en grande)`);
    const indexable = !NUNCA.has(ruta) && canonica === ruta;
    if (indexable !== sitemap.has(ruta)) falla(ruta, indexable ? 'se podrá indexar y no está en el mapa del sitio' : 'está en el mapa del sitio y no se podrá indexar');
    // Título de la pestaña: Google lo corta al ancho de la pantalla (~60 caracteres en celular) y es lo primero que se lee
    // en el resultado. La portada conserva el título que eligió Andrés el 12 de diciembre de 2026.
    const tituloPestana = ((cabeza.match(/<title>([^<]+)<\/title>/) || [])[1] ?? '').replace(/&amp;/g, '&');
    if (indexable) {
      if (!/^\/(en\/)?$/.test(ruta) && tituloPestana.length > 60) falla(ruta, `título de ${tituloPestana.length} caracteres (máximo 60; Google lo cortaría): «${tituloPestana}». Dale un «pestana» corto a la página`);
      const clave = `${idiomaDeRuta(ruta)} ${tituloPestana}`; // «Portfolio» se escribe igual en los dos idiomas
      if (titulosVistos.has(clave)) falla(ruta, `mismo título que ${titulosVistos.get(clave)}: «${tituloPestana}»`);
      titulosVistos.set(clave, ruta);
    }
    const f = lastmod.get(ruta);
    if (sitemap.has(ruta)) {
      if (!FECHA.test(f ?? '')) falla(ruta, 'el mapa del sitio debe dar su fecha de actualización (<lastmod> AAAA-MM-DD)');
      else {
        const pie = idiomaDeRuta(ruta) === 'en' ? `Page updated ${fecha('en', f)}.` : `Página actualizada el ${fecha('es', f)}.`;
        if (!h.includes(pie)) falla(ruta, `el pie no dice la fecha del mapa del sitio: «${pie}»`);
      }
    }

    for (const [nombre, abre] of [['el aviso de idioma', '<aside class="idioma-aviso"[^>]*><div class="wrap"'], ['la ventana del buscador', '<div class="bd-caja"'], ['la ventana de Preguntas rápidas', '<div class="pr-caja"']]) {
      const m = h.match(new RegExp(`${abre}([^>]*)>`));
      if (m && !/\sdata-nosnippet\b/.test(m[1])) falla(ruta, `${nombre} debe llevar data-nosnippet en su div (Google podría usar su texto como resultado)`);
    }

    // Datos estructurados
    const bloques = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    if (NUNCA.has(ruta)) continue;
    if (bloques.length !== 1) { falla(ruta, `debe llevar un solo bloque de datos estructurados y lleva ${bloques.length}`); continue; }
    let ld;
    try { ld = JSON.parse(bloques[0]); } catch (e) { falla(ruta, `datos estructurados que no son JSON válido: ${e.message}`); continue; }
    if (ld['@context'] !== 'https://schema.org') falla(ruta, 'los datos estructurados deben usar @context https://schema.org');
    const todos = nodos(ld);
    const de = (tipo) => todos.filter((n) => [].concat(n['@type']).includes(tipo));
    for (const t of textos(ld)) {
      if (/^https?:\/\//.test(t) && !t.startsWith(SITE) && t !== site.linkedin && t !== site.repo && t !== 'https://schema.org') falla(ruta, `dirección ajena al sitio en los datos estructurados: ${t}`);
      const prohibido = t.match(/product engineer|ingenier[oa]s?\b|fintech|@gmail\.com|Lead UX Researcher/i);
      if (prohibido) falla(ruta, `los datos estructurados dicen «${prohibido[0]}»`);
    }
    const visible = h.slice(h.indexOf('<body')).replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').toLowerCase();
    for (const persona of de('Person')) {
      const hechos = [...[].concat(persona.knowsAbout ?? []), persona.jobTitle, persona.alumniOf?.name, persona.address?.addressLocality].filter(Boolean);
      for (const x of hechos) if (!visible.includes(String(x).toLowerCase())) falla(ruta, `los datos estructurados dicen «${x}» de la persona y la página no lo muestra`);
      if ([].concat(persona.sameAs ?? []).includes(site.repo)) falla(ruta, 'sameAs es para perfiles que identifican a la persona, no para el repositorio del sitio');
    }
    if (f) {
      for (const n of todos.filter((x) => x.dateModified)) {
        const esperada = n.datePublished && n.datePublished > f ? n.datePublished : f;
        if (n.dateModified !== esperada) falla(ruta, `dateModified de ${n['@type']} dice ${n.dateModified} y la página cambió el ${esperada} (mapa del sitio)`);
      }
    }
    const portada = ruta === '/' || ruta === '/en/';
    if (portada) {
      const perfil = de('ProfilePage')[0];
      const persona = perfil?.mainEntity;
      if (!perfil || persona?.['@type'] !== 'Person') falla(ruta, 'la portada debe declarar ProfilePage con la persona como mainEntity');
      else {
        if (persona.name !== site.nombre) falla(ruta, `la persona se llama «${persona.name}», no «${site.nombre}»`);
        if (persona.jobTitle !== site.titular) falla(ruta, `jobTitle debe ser el titular de la portada («${site.titular}»)`);
        if (!persona.sameAs?.includes(site.linkedin)) falla(ruta, 'la persona debe enlazar su LinkedIn en sameAs');
      }
      if (!de('WebSite').some((w) => w.name === site.nombre && w.url === `${SITE}/`)) falla(ruta, 'la portada debe declarar el WebSite con nombre y dirección de inicio');
      const titulo = (h.match(/<title>([^<]+)<\/title>/) || [])[1] ?? '';
      if (!/Product Designer/.test(titulo) || !/M[eé]xico/.test(titulo)) falla(ruta, `el título de la portada debe decir «Product Designer» y «México»: «${titulo}»`);
    } else {
      const migas = de('BreadcrumbList')[0]?.itemListElement ?? [];
      if (migas.length < 2) falla(ruta, 'faltan las migas de pan (BreadcrumbList) con la portada y la página');
      else {
        const inicio = ruta.startsWith('/en/') || ruta === '/cv/resume/' ? null : `${SITE}/`;
        if (inicio && migas[0].item !== inicio) falla(ruta, 'las migas de pan deben empezar en la portada');
        if (migas.at(-1).item !== SITE + ruta) falla(ruta, 'la última miga de pan debe ser la propia página');
        if (migas.some((m, n) => m.position !== n + 1 || !m.name)) falla(ruta, 'cada miga lleva su posición en orden y su nombre');
      }
    }
    const esCaso = /^\/(en\/)?portfolio\/[^/]+\/$/.test(ruta);
    const esNota = /^\/notas\/[^/]+\/$/.test(ruta);
    if (esCaso || esNota) {
      const a = de(esNota ? 'BlogPosting' : 'Article')[0];
      if (!a) { falla(ruta, `un ${esNota ? 'nota' : 'caso'} debe declarar ${esNota ? 'BlogPosting' : 'Article'}`); continue; }
      if (!a.headline || a.headline.length > 110) falla(ruta, 'el titular del artículo falta o pasa de 110 caracteres');
      if (!a.image?.length) falla(ruta, 'el artículo debe llevar su imagen');
      // Las Notas las redacta el agente de IA (src/notas.mjs): Andrés va como editor, nunca como autor.
      if (esNota) {
        if (a.author) falla(ruta, 'la nota la redactó un agente de IA: no puede declarar autor a una persona');
        if (a.editor?.name !== site.nombre || !/agente de IA/.test(a.creditText ?? '')) falla(ruta, 'la nota debe declarar a su editor y decir en creditText que la redactó un agente de IA');
      } else if (a.author?.name !== site.nombre) falla(ruta, 'el autor del artículo debe ser la persona del sitio');
      if (!FECHA.test(a.datePublished ?? '') || !FECHA.test(a.dateModified ?? '') || a.dateModified < a.datePublished) falla(ruta, 'fechas del artículo: datePublished y dateModified en AAAA-MM-DD, y la de cambio no antes de la de publicación');
      for (const [prop, valor] of [['article:published_time', a.datePublished], ['article:modified_time', a.dateModified]]) {
        const og = (cabeza.match(new RegExp(`<meta property="${prop}" content="([^"]+)">`)) || [])[1];
        if (og !== valor) falla(ruta, `${prop} de Open Graph dice «${og ?? 'nada'}» y los datos estructurados dicen ${valor}`);
      }
    }
  }
}
