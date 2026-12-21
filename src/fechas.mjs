// Fecha de cada página (fase Posicionamiento · SEO técnico, pedido de Andrés el 20 de diciembre de 2026).
// Google usa el <lastmod> del mapa del sitio solo si es «consistently and verifiably accurate» (Search Central, «Build and
// submit a sitemap»), y el dateModified de los datos estructurados debe ser el último cambio importante de la página.
// Antes todo el sitio decía una sola fecha fija (site.actualizado) que nadie movía: Google la ignora y el pie no decía la fecha real.
//
// Cómo funciona: src/fechas.json guarda, por página, la huella de su texto visible (título y contenido, sin etiquetas ni
// la dirección del sitio) y la fecha en que esa huella cambió por última vez. Al compilar, si el texto de una página
// cambió y su fecha no, el build se detiene y pide `npm run fechas`, que pone hoy (hora de la Ciudad de México) solo a
// las páginas que cambiaron. Un cambio de diseño o de atributos no mueve la fecha; un cambio de texto, sí.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { site } from './site.mjs';

const ARCHIVO = new URL('./fechas.json', import.meta.url);

/** Hoy en Guadalajara (AAAA-MM-DD): la fecha que ve Andrés, no la del servidor. */
export const hoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(new Date());

/** Huella del texto visible de una página: igual en GitHub Pages, en el dominio propio y en la vista previa. */
export function huellaDe(p) {
  const texto = `${p.title}\n${p.body}`
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replaceAll(site.url, '')
    .replaceAll(site.urlTexto, '')
    .replace(/\s+/g, ' ')
    .trim();
  return createHash('sha256').update(texto).digest('hex').slice(0, 12);
}

/**
 * Fecha de última actualización de cada página.
 * @param {object[]} paginas páginas ya armadas (con path, title y body)
 * @param {object} [op]
 * @param {boolean} [op.actualizar] `npm run fechas`: pone hoy a las páginas que cambiaron y reescribe src/fechas.json
 * @param {boolean} [op.tolerar] vista previa: usa hoy para las que cambiaron, sin detener el build ni escribir nada
 * @returns {{ fechas: Map<string,string>, cambiadas: string[] }}
 */
export function fechasDe(paginas, { actualizar = false, tolerar = false } = {}) {
  const libro = JSON.parse(readFileSync(ARCHIVO, 'utf8'));
  const fechas = new Map();
  const cambiadas = [];
  const nuevo = {};
  for (const p of paginas) {
    const huella = huellaDe(p);
    const r = libro[p.path];
    if (r?.huella === huella) {
      fechas.set(p.path, r.fecha);
      nuevo[p.path] = r;
      continue;
    }
    cambiadas.push(p.path);
    const fecha = hoy();
    fechas.set(p.path, fecha);
    nuevo[p.path] = { huella, fecha };
  }
  const sobran = Object.keys(libro).filter((ruta) => !fechas.has(ruta));
  if (actualizar) {
    const orden = Object.fromEntries(Object.entries(nuevo).sort(([a], [b]) => a.localeCompare(b)));
    writeFileSync(ARCHIVO, JSON.stringify(orden, null, 2) + '\n');
  } else if ((cambiadas.length || sobran.length) && !tolerar) {
    throw new Error(
      `Fechas de página desactualizadas (src/fechas.json). ${cambiadas.length ? `Cambió el texto de: ${cambiadas.join(', ')}. ` : ''}` +
        `${sobran.length ? `Ya no existen: ${sobran.join(', ')}. ` : ''}Corre «npm run fechas» y sube src/fechas.json con el cambio.`,
    );
  }
  return { fechas, cambiadas };
}
