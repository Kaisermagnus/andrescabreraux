// Vista previa al compartir (Andrés, 11 de diciembre de 2026): lo que ven LinkedIn, WhatsApp, X, Slack o Facebook cuando
// alguien pega un enlace del sitio. Cada página lleva su imagen de 1200 × 630 px hecha con el sistema «Comprobante»:
//   · la portada y las páginas sin tarjeta propia usan la tarjeta general de su idioma (nombre, titular y la frase del hero);
//   · cada caso con página y cada nota llevan la suya, con su título, para que quien recibe el enlace sepa qué abre.
// Las imágenes se dibujan con `npm run compartir` (Chromium) y se guardan en public/compartir/ con una huella del texto y
// del diseño en el nombre: si cambia un título, cambia la huella, la página apunta a un archivo que aún no existe y
// verify falla hasta dibujarla de nuevo. El nombre nuevo también obliga a LinkedIn y WhatsApp a pedir la imagen otra vez
// (guardan la anterior por días).
// La portada es la verdad: la tarjeta general toma la frase de src/pages/inicio.mjs y verify compara el titular con el hero.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { site } from './site.mjs';
import { esc } from './components.mjs';
import { CASOS, nombreTema } from './casos.mjs';
import { ICONOS } from './iconos.mjs';
import { PARES, idiomaDeRuta } from './i18n.mjs';

export const ANCHO = 1200;
export const ALTO = 630;
export const CARPETA = 'compartir';

/** Lo que sigue a «Product Designer» en el hero de la portada. verify revisa que diga lo mismo que el hero. */
export const ESPECIALIDAD = { es: 'en pagos y servicios financieros', en: 'in payments and financial services' };
const CIUDAD = { es: site.ciudad, en: 'Guadalajara, Jalisco, Mexico' };
const L = {
  es: { nota: 'Nota redactada por un agente de IA', participacion: 'Mi participación', simulado: 'Datos simulados', retro: 'Retrospectiva', codigo: 'Código público' },
  en: { nota: 'Note drafted by an AI agent', participacion: 'My role', simulado: 'Simulated data', retro: 'Retrospective', codigo: 'Public code' },
};

/**
 * Título para compartir. La portada dice quién y qué. Un caso, solo su título: sin «Caso 00», que fuera del sitio no
 * aporta (lo mismo decidió Andrés para las tarjetas estrella, 10 de diciembre de 2026), y sin el nombre, que ya va en la
 * imagen. Las demás, su título con el nombre si cabe en 70 caracteres (WhatsApp muestra dos renglones y LinkedIn corta).
 */
export function tituloParaCompartir({ path, title }, imagen) {
  const i = idiomaDeRuta(path);
  if (path === '/' || path === '/en/') return `${site.nombre} · ${site.titular} ${ESPECIALIDAD[i]}`;
  if (imagen?.caso) return imagen.titulo;
  const completo = `${title} · ${site.nombre}`;
  return completo.length <= 70 ? completo : title;
}

// Colores del tema claro de «Comprobante»: una imagen para compartir no cambia con el tema de quien la ve.
const TOKENS = JSON.parse(readFileSync(new URL('../design/tokens.json', import.meta.url), 'utf8'));
const C = Object.fromEntries(TOKENS.color.tokens.map((t) => [t.name, t.value.light]));

/**
 * Arte de la Portada (Cover) del sistema: papeles con la línea de corte y las muescas del comprobante.
 * Es la única pieza donde pine, copper, rust y slate no dicen procedencia: es el sello visual del sistema.
 * Mismo dibujo que migracion/comprobante/components/Cover, a 1.3× y pegado a la orilla derecha.
 */
const ARTE = `<svg class="arte" viewBox="0 0 480 288" width="624" height="374" aria-hidden="true">
<rect fill="${C.slate}" x="16" y="-24" width="176" height="264" rx="16"/>
<line class="corte" x1="27" y1="168" x2="181" y2="168"/>
<circle class="muesca" cx="16" cy="168" r="11"/><circle class="muesca" cx="192" cy="168" r="11"/>
<rect fill="${C['line-strong']}" x="208" y="-16" width="120" height="88" rx="16"/>
<rect fill="${C.pine}" x="208" y="88" width="120" height="152" rx="16"/>
<line class="corte" x1="219" y1="184" x2="317" y2="184"/>
<circle class="muesca" cx="208" cy="184" r="11"/><circle class="muesca" cx="328" cy="184" r="11"/>
<rect fill="${C.ink}" x="344" y="-16" width="152" height="136" rx="16"/>
<rect fill="${C.copper}" x="344" y="136" width="104" height="104" rx="16"/>
<line class="corte" x1="355" y1="200" x2="437" y2="200"/>
<circle class="muesca" cx="344" cy="200" r="11"/><circle class="muesca" cx="448" cy="200" r="11"/>
<rect fill="${C.rust}" x="208" y="256" width="40" height="16" rx="4"/>
</svg>`;

const ICO_ROL = '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18"/>';
const ICO_LUGAR = '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>';
const ico = (trazo, clase = 'ico') => `<svg class="${clase}" viewBox="0 0 24 24" aria-hidden="true">${trazo}</svg>`;

const CSS = `
*{box-sizing:border-box;margin:0}
html,body{width:${ANCHO}px;height:${ALTO}px;overflow:hidden}
body{position:relative;background:${C.paper};color:${C.ink};font:400 24px/1.35 "Archivo",sans-serif;-webkit-font-smoothing:antialiased}
.arte{position:absolute;top:0;right:0;display:block}
.corte{stroke:${C.paper};stroke-width:1.5;stroke-dasharray:6 5;fill:none}
.muesca{fill:${C.paper}}
.arriba{position:absolute;left:64px;top:64px;width:480px}
.abajo{position:absolute;left:64px;right:64px;bottom:60px}
.ico{flex:none;width:30px;height:30px;fill:none;stroke:${C.slate};stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.dato{display:flex;gap:14px;align-items:flex-start;font-size:27px;line-height:1.3;color:${C['ink-soft']}}
.dato .ico{margin-top:2px}
.dato b{display:block;font-weight:600;color:${C.ink}}
.dato+.dato{margin-top:22px}
.nombre{font:500 118px/.95 "Newsreader",serif;letter-spacing:-.015em}
.frase{margin-top:22px;font-size:31px;line-height:1.3;color:${C['ink-soft']}}
.firma{font:500 44px/1 "Newsreader",serif;letter-spacing:-.01em}
.rol{margin-top:14px;font-size:24px;line-height:1.35;color:${C['ink-soft']}}
.kicker{display:flex;align-items:center;gap:14px;font:600 24px/1 "Archivo",sans-serif;color:${C['ink-soft']}}
.kicker .ico{width:32px;height:32px;stroke:${C['ink-soft']}}
.etiqueta{font:600 20px/1 "Archivo",sans-serif;padding:7px 11px;border-radius:4px;background:${C['surface-2']};color:${C['ink-soft']}}
.titulo{margin-top:18px;font:500 58px/1.06 "Newsreader",serif;letter-spacing:-.01em;max-width:1072px}
.bajada{margin-top:18px;font-size:25px;line-height:1.35;color:${C['ink-soft']}}
.bajada b{font-weight:600;color:${C.ink}}
`;

/** HTML de la tarjeta, sin las tipografías: el script las agrega al dibujar para que la huella no dependa de la máquina. */
export function plantilla(t) {
  const cuerpo = t.tipo === 'general'
    ? `<div class="arriba">
  <p class="dato">${ico(ICO_ROL)}<span><b>${esc(site.titular)}</b>${esc(ESPECIALIDAD[t.i])}</span></p>
  <p class="dato">${ico(ICO_LUGAR)}<span>${esc(CIUDAD[t.i])}</span></p>
</div>
<div class="abajo">
  <p class="nombre">${esc(site.nombre)}</p>
  <p class="frase">${esc(t.frase)}</p>
</div>`
    : `<div class="arriba">
  <p class="firma">${esc(site.nombre)}</p>
  <p class="rol">${esc(site.titular)}<br>${esc(ESPECIALIDAD[t.i])}</p>
</div>
<div class="abajo">
  <p class="kicker">${t.icono ? ico(ICONOS[t.icono]) : ''}<span>${esc(t.kicker)}</span>${t.etiqueta ? `<span class="etiqueta">${esc(t.etiqueta)}</span>` : ''}</p>
  <p class="titulo">${esc(t.titulo)}</p>
  ${t.bajada ? `<p class="bajada">${t.bajada.etiqueta ? `<b>${esc(t.bajada.etiqueta)}:</b> ` : ''}${esc(t.bajada.texto)}</p>` : ''}
</div>`;
  return `<!doctype html>
<html lang="${t.i === 'en' ? 'en-US' : 'es-MX'}">
<head><meta charset="utf-8"><style>${CSS}</style></head>
<body>
${ARTE}
${cuerpo}
</body>
</html>
`;
}

/** Texto alternativo de la imagen (og:image:alt, twitter:image:alt): lo mismo que dice la tarjeta, en orden de lectura. */
export function textoAlterno(t) {
  if (t.tipo === 'general') {
    const cita = t.i === 'en' ? `“${t.frase}”` : `«${t.frase}»`;
    return `${site.nombre}, ${site.titular} ${ESPECIALIDAD[t.i]}, ${CIUDAD[t.i]}. ${cita}`;
  }
  const partes = [`${t.kicker}${t.etiqueta ? ` (${t.etiqueta})` : ''}: ${t.titulo}.`];
  if (t.bajada) partes.push(`${t.bajada.etiqueta ? t.bajada.etiqueta + ': ' : ''}${t.bajada.texto}.`);
  partes.push(`${site.nombre}, ${site.titular} ${ESPECIALIDAD[t.i]}.`);
  return partes.join(' ');
}

const conHuella = (t, base) => {
  const huella = createHash('sha256').update(plantilla(t)).digest('hex').slice(0, 10);
  return { ...t, base, huella, archivo: `${base}.${huella}.png` };
};

/** Tarjeta de un caso con página: «Portfolio · Tema», su etiqueta (simulado, código público o retrospectiva), título y participación.
 *  Sin estado (Andrés, 20 de diciembre de 2026: «todavía no publico el sitio web en mi dominio personal»). */
function tarjetaDeCaso(id, i) {
  const c = CASOS[id];
  const etiqueta = c.retro ? `${L[i].retro} · ${c.retro}` : c.codigoPublico ? L[i].codigo : L[i].simulado;
  const participacion = i === 'en' ? c.en.participacion : c.participacion;
  return {
    i, tipo: 'pagina', caso: id, icono: c.icono,
    kicker: `Portfolio · ${nombreTema(id, i)}`,
    etiqueta,
    titulo: i === 'en' ? c.en.titulo : c.titulo,
    ...(participacion ? { bajada: { etiqueta: L[i].participacion, texto: participacion } } : {}),
  };
}

// Rutas de cada caso con página, en los dos idiomas.
const RUTAS_CASO = new Map();
for (const [id, c] of Object.entries(CASOS)) {
  if (!c.href) continue;
  RUTAS_CASO.set(c.href, [id, 'es']);
  const par = PARES.find(([es]) => es === c.href);
  if (par) RUTAS_CASO.set(par[1], [id, 'en']);
}

const nombreBase = (path) => path.replace(/^\/|\/$/g, '').replace(/\//g, '-');

/**
 * Tarjeta para cada página: Map(ruta → tarjeta con `archivo`). Recibe las páginas ya armadas (las mismas que el build).
 * La portada de cada idioma declara `compartir.frase` (verbo y frase del hero).
 */
export function tarjetasDe(paginas) {
  const general = {};
  for (const i of ['es', 'en']) {
    const portada = paginas.find((p) => p.path === (i === 'en' ? '/en/' : '/'));
    if (!portada?.compartir?.frase) throw new Error(`Compartir: la portada ${i === 'en' ? '/en/' : '/'} no declara compartir.frase`);
    general[i] = conHuella({ i, tipo: 'general', frase: portada.compartir.frase }, `general-${i}`);
  }
  const mapa = new Map();
  for (const p of paginas) {
    const i = (p.lang ?? (idiomaDeRuta(p.path) === 'en' ? 'en-US' : 'es-MX')).startsWith('en') ? 'en' : 'es';
    let t = general[i];
    if (RUTAS_CASO.has(p.path)) {
      const [id, idioma] = RUTAS_CASO.get(p.path);
      t = conHuella(tarjetaDeCaso(id, idioma), nombreBase(p.path));
    } else if (/^\/notas\/[^/]+\/$/.test(p.path)) {
      // Una nota: quién la redactó (arriba va el nombre de Andrés y en LinkedIn se leería como suya), su título y la
      // primera frase de su descripción, que dice de qué trata.
      const bajada = p.description.split(/(?<=\.)\s/)[0].replace(/\.$/, '');
      t = conHuella({ i, tipo: 'pagina', kicker: L[i].nota, titulo: p.title, bajada: { texto: bajada } }, nombreBase(p.path));
    }
    mapa.set(p.path, t);
  }
  return mapa;
}

/** Ruta pública de la imagen (con la subruta del sitio ya incluida en site.url). */
export const urlImagen = (t) => `${site.url}/${CARPETA}/${t.archivo}`;
