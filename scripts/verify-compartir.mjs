// Vista previa al compartir (src/compartir.mjs): lo que ven LinkedIn, WhatsApp, X, Slack o Facebook al pegar un enlace.
// Revisa en cada página del sitio construido:
//   · descripción de 160 caracteres o menos (Google corta cerca de ahí) y la misma en og:description;
//   · título para compartir de 75 caracteres o menos; og:url igual a la canónica; nombre del sitio, tipo e idioma;
//   · imagen: existe, es PNG de 1200 × 630 px, pesa menos de 300 KB (WhatsApp no muestra imágenes pesadas) y trae texto
//     alternativo; tarjeta grande de X;
//   · la portada: su título para compartir dice lo mismo que el hero (la portada es la verdad);
//   · en los metadatos tampoco: «Product Engineer», «ingeniero» ni «fintech».
// Y que no quede en public/compartir/ ninguna imagen que no use ninguna página.
import { existsSync, statSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ANCHO, ALTO, CARPETA } from '../src/compartir.mjs';

const MAX_DESCRIPCION = 160;
const MAX_TITULO = 75;
const MAX_KB = 300;

const sinEntidades = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const meta = (h, attr, nombre) => {
  const m = h.match(new RegExp(`<meta ${attr}="${nombre.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}" content="([^"]*)">`));
  return m ? sinEntidades(m[1]) : null;
};

/** Ancho y alto de un PNG, leídos de su cabecera IHDR. */
function medidasPng(ruta) {
  const b = readFileSync(ruta);
  if (b.toString('ascii', 1, 4) !== 'PNG') return null;
  return { ancho: b.readUInt32BE(16), alto: b.readUInt32BE(20) };
}

export function estatico({ html, falla, DIST, SITE }) {
  const usadas = new Set();
  for (const [ruta, h] of html) {
    const cabeza = h.slice(0, h.indexOf('</head>'));
    const d = meta(cabeza, 'name', 'description');
    if (!d) falla(ruta, 'falta la descripción (meta description)');
    else if (d.length > MAX_DESCRIPCION) falla(ruta, `la descripción tiene ${d.length} caracteres; máximo ${MAX_DESCRIPCION}`);
    if (meta(cabeza, 'property', 'og:description') !== d) falla(ruta, 'og:description debe ser igual a la descripción');
    const titulo = meta(cabeza, 'property', 'og:title');
    if (!titulo) falla(ruta, 'falta og:title');
    else if (titulo.length > MAX_TITULO) falla(ruta, `og:title tiene ${titulo.length} caracteres; máximo ${MAX_TITULO}`);
    const canonica = (cabeza.match(/<link rel="canonical" href="([^"]+)">/) || [])[1];
    if (meta(cabeza, 'property', 'og:url') !== canonica) falla(ruta, 'og:url debe ser igual a la canónica');
    for (const p of ['og:site_name', 'og:type', 'og:locale', 'og:image:alt']) if (!meta(cabeza, 'property', p)) falla(ruta, `falta ${p}`);
    if (meta(cabeza, 'name', 'twitter:card') !== 'summary_large_image') falla(ruta, 'twitter:card debe ser summary_large_image');
    if (meta(cabeza, 'name', 'twitter:image:alt') !== meta(cabeza, 'property', 'og:image:alt')) falla(ruta, 'twitter:image:alt debe ser igual a og:image:alt');

    const imagen = meta(cabeza, 'property', 'og:image');
    if (!imagen) falla(ruta, 'falta og:image');
    else if (!imagen.startsWith(`${SITE}/${CARPETA}/`)) falla(ruta, `og:image debe ser una dirección completa dentro de ${SITE}/${CARPETA}/`);
    else {
      const archivo = imagen.slice(`${SITE}/${CARPETA}/`.length);
      usadas.add(archivo);
      const enDisco = join(DIST, CARPETA, archivo);
      if (!existsSync(enDisco)) falla(ruta, `la imagen para compartir ${archivo} no existe: corre «npm run compartir» (cambió el texto o el diseño de su tarjeta)`);
      else {
        const m = medidasPng(enDisco);
        if (!m || m.ancho !== ANCHO || m.alto !== ALTO) falla(ruta, `${archivo} debe ser PNG de ${ANCHO} × ${ALTO} px`);
        const kb = statSync(enDisco).size / 1024;
        if (kb > MAX_KB) falla(ruta, `${archivo} pesa ${Math.round(kb)} KB; máximo ${MAX_KB} KB`);
      }
      if (meta(cabeza, 'property', 'og:image:width') !== String(ANCHO) || meta(cabeza, 'property', 'og:image:height') !== String(ALTO)) falla(ruta, `og:image:width y og:image:height deben decir ${ANCHO} y ${ALTO}`);
    }

    // Lo que dicen los metadatos también sigue las reglas de contenido (textoPlano de verify no ve los atributos).
    const dichos = [...cabeza.matchAll(/<meta (?:name|property)="(?:description|og:[a-z:_]+|twitter:[a-z:]+)" content="([^"]*)">/g)].map((m) => sinEntidades(m[1])).join(' · ');
    const prohibido = dichos.match(/product engineer|ingenier[oa]s?\b|fintech|@gmail\.com/i);
    if (prohibido) falla(ruta, `los metadatos dicen «${prohibido[0]}»`);
  }

  // La portada es la verdad: «Andrés Cabrera · <lo que dice el hero>».
  for (const portada of ['/', '/en/']) {
    const h = html.get(portada) ?? '';
    const hero = ((h.match(/<p class="hero-role">\s*<span class="hero-dato"><svg[\s\S]*?<\/svg><span>([\s\S]*?)<\/span><\/span>/) || [])[1] ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    const titulo = meta(h, 'property', 'og:title') ?? '';
    if (!hero) falla(portada, 'no se encontró el titular del hero para compararlo con el título para compartir');
    else if (!titulo.endsWith(` · ${hero}`)) falla(portada, `el título para compartir («${titulo}») no dice lo mismo que el hero («${hero}»)`);
  }

  const carpeta = join(DIST, CARPETA);
  for (const f of existsSync(carpeta) ? readdirSync(carpeta) : []) {
    if (f.endsWith('.png') && !usadas.has(f)) falla(`${CARPETA}/${f}`, 'imagen para compartir que no usa ninguna página: corre «npm run compartir» para limpiar');
  }
}
