// Posicionamiento en Google (Andrés, 12 de diciembre de 2026). Revisa en el sitio construido:
//   · indexación: una página con marcas de borrador lleva «noindex, follow»; una sin marcas no lleva noindex (salvo la
//     búsqueda y la página de error, que nunca se indexan); robots.txt no bloquea el sitio;
//   · mapa del sitio: exactamente las páginas que Google puede guardar (sin noindex y con canónica propia);
//   · datos estructurados (JSON-LD): válidos; la portada declara ProfilePage con la persona (titular de la portada) y el
//     WebSite; cada caso y nota, su Article o BlogPosting con autor, imagen y fechas; las demás, sus migas de pan; toda
//     dirección es del sitio; y tampoco dicen «Product Engineer», «ingeniero», «fintech» ni un correo.
//   · el título de la portada dice «Product Designer» y «México», como se busca.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { site } from '../src/site.mjs';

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
  if (/^Disallow:\s*\/\s*$/m.test(robots)) falla('robots.txt', 'bloquea todo el sitio: Google no podría leer ni las páginas sin pendientes');
  if (!robots.includes(`Sitemap: ${SITE}/sitemap.xml`)) falla('robots.txt', 'debe apuntar al mapa del sitio');

  const sitemap = new Set([...readFileSync(join(DIST, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].slice(SITE.length)));
  for (const [ruta, h] of html) {
    const cabeza = h.slice(0, h.indexOf('</head>'));
    const robotsMeta = (cabeza.match(/<meta name="robots" content="([^"]+)">/) || [])[1] ?? '';
    const marcas = /data-(pendiente|confirmar)="/.test(h);
    const canonica = ((cabeza.match(/<link rel="canonical" href="([^"]+)">/) || [])[1] ?? '').slice(SITE.length);
    if (NUNCA.has(ruta)) { if (robotsMeta !== 'noindex, nofollow') falla(ruta, 'la búsqueda y la página de error nunca se indexan: «noindex, nofollow»'); }
    else if (marcas && robotsMeta !== 'noindex, follow') falla(ruta, 'tiene marcas de borrador: debe llevar «noindex, follow» hasta resolverlas');
    else if (!marcas && robotsMeta) falla(ruta, `no tiene marcas de borrador y aun así dice «${robotsMeta}»: Google no la vería`);
    const indexable = !robotsMeta && canonica === ruta;
    if (indexable !== sitemap.has(ruta)) falla(ruta, indexable ? 'se puede indexar y no está en el mapa del sitio' : 'está en el mapa del sitio y no se puede indexar');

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
      if (a.author?.name !== site.nombre) falla(ruta, 'el autor del artículo debe ser la persona del sitio');
      if (!FECHA.test(a.datePublished ?? '') || !FECHA.test(a.dateModified ?? '') || a.dateModified < a.datePublished) falla(ruta, 'fechas del artículo: datePublished y dateModified en AAAA-MM-DD, y la de cambio no antes de la de publicación');
    }
  }
}
