// Buscador del sitio: el índice se genera al compilar desde el HTML de cada página, y aquí vive su marcado.
// La búsqueda corre en el navegador (src/js/sitio.js) sobre un JSON con huella en /assets/. Sin JavaScript,
// el botón «Buscar» lleva a /buscar/, que lista todo el sitio por secciones.
import { esc } from './components.mjs';

/**
 * Búsquedas sugeridas. Las «destacadas» se ofrecen con el campo vacío; todas aparecen mientras se escribe
 * si el texto empieza como el término o como uno de sus alias (sin acentos ni mayúsculas).
 * `npm run verify` falla si alguna no encuentra nada en el sitio: ninguna sugerencia lleva a un callejón sin salida.
 */
export const SUGERIDAS = [
  { t: 'Banxico', destacada: true, alias: ['banco de mexico', 'guias de banxico', 'circular'] },
  { t: 'PRD', destacada: true, alias: ['documento de requisitos', 'product requirements'] },
  { t: 'MPOS', destacada: true, alias: ['terminal', 'punto de venta', 'tpv'] },
  { t: 'Accesibilidad', destacada: true, alias: ['a11y', 'accessibility', 'wcag', 'coga'] },
  { t: 'Historias de usuario', destacada: true, alias: ['hu', 'user stories'] },
  { t: 'CV', destacada: true, alias: ['curriculum', 'experiencia'] },
  { t: 'Criterios de aceptación', alias: ['acceptance criteria'] },
  { t: 'Casos de prueba', alias: ['pruebas', 'test cases', 'qa'] },
  { t: 'Trazabilidad', alias: ['norma requisito'] },
  { t: 'Transferencias', alias: ['spei', 'envio de dinero'] },
  { t: 'Tap to Pay', alias: ['contactless', 'sin contacto'] },
  { t: 'Google Wallet', alias: ['billetera', 'wallet', 'google pay', 'tokenizacion'] },
  { t: 'Checkout', alias: ['link de cobro', 'comercio electronico', 'e commerce'] },
  { t: 'Cooperativa de consumo', alias: ['cooperativa'] },
  { t: 'Crédito personal', alias: ['credito', 'prestamo', 'microprestamos', 'cat', 'calculadora'] },
  { t: 'CNBV', alias: ['comision nacional bancaria'] },
  { t: 'CONDUSEF', alias: ['usuarios de servicios financieros'] },
  { t: 'Ciberseguridad', alias: ['seguridad', 'nist'] },
  { t: 'Usabilidad', alias: ['usability', 'nielsen'] },
  { t: 'UX Research', alias: ['investigacion', 'entrevistas', 'research'] },
  { t: 'Mentoría', alias: ['mentor', 'laboratoria', 'adplist'] },
  { t: 'Resume', alias: ['english', 'ingles'] },
  { t: 'Cómo pienso', alias: ['marco', 'principios'] },
  { t: 'Sobre mí', alias: ['about', 'quien soy', 'trayectoria', 'acerca de'] },
  { t: 'Herramientas', alias: ['tools', 'figma', 'software'] },
  { t: 'Privacidad', alias: ['aviso de privacidad', 'datos personales', 'arco'] },
];

/** Otras formas de decir una palabra que el sitio escribe de una sola manera (abreviaturas y su versión en inglés). */
export const SINONIMOS = {
  a11y: 'accesibilidad',
  accessibility: 'accesibilidad',
  usability: 'usabilidad',
  tpv: 'mpos',
  curriculum: 'cv',
  hu: 'historias',
  stories: 'historias',
  testing: 'pruebas',
  qa: 'pruebas',
};

/** Grupo de cada página en el mapa de /buscar/ y en el contexto de cada resultado. */
const GRUPOS = [
  ['/portfolio/', 'Portfolio'],
  ['/notas/', 'Notas'],
  ['/cv/', 'CV y Resume'],
  ['/sobre-mi/', 'Sobre mí'],
  ['/como-pienso/', 'Cómo pienso'],
  ['/trabajemos/', 'Trabajemos'],
  ['/preguntas/', 'Preguntas rápidas'],
  ['/', 'Sitio'],
];
const grupoDe = (path) => (path === '/' ? 'Inicio' : GRUPOS.find(([pre]) => path.startsWith(pre))[1]);

/** «Caso 00: Transferencias…» → contexto «Caso 00». Notas → «Nota». El resto, su grupo. */
function contextoDe(path, titulo) {
  const caso = titulo.match(/^(Caso \d+):/);
  if (caso) return caso[1];
  if (path.startsWith('/notas/') && path !== '/notas/') return 'Nota';
  return grupoDe(path);
}

// ---------- Del HTML de una página a sus secciones ----------

const VACIOS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
// Etiquetas que van dentro de una palabra o frase. Las demás (incluidos span y a, que aquí suelen ser bloques
// visuales o tarjetas) separan palabras: «Tap to Pay</span><span>Se cobra» no debe leerse «PaySe».
const EN_LINEA = new Set(['abbr', 'b', 'cite', 'code', 'del', 'dfn', 'em', 'i', 'ins', 'kbd', 'mark', 'q', 's', 'small', 'strong', 'sub', 'sup', 'u', 'var']);
// Lo que no es contenido: dibujos, código, controles e índices (sus textos repiten el contenido) y lo oculto a propósito.
const SALTAR = new Set(['svg', 'script', 'style', 'template', 'noscript', 'button', 'nav']);
const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', hellip: '…', laquo: '«', raquo: '»', times: '×' };

const decodificar = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return ENTIDADES[e.toLowerCase()] ?? m;
  });
const limpiar = (s) => s.replace(/\s+/g, ' ').replace(/ ([.,;:!?)»])/g, '$1').replace(/([(«¿¡]) /g, '$1').trim();

/**
 * Parte el contenido de <main> en secciones: la introducción (lo que va con el h1), cada h2 y cada h3 con id.
 * Los h3 sin id se suman como subtítulos de su sección. Un h3 dentro de algo que el script oculta
 * (por ejemplo, los recorridos del mapa) no se vuelve destino: el enlace llevaría a algo invisible.
 */
export function secciones(html) {
  const out = [];
  let actual = { id: '', h: '', sub: [], x: [] };
  const pila = [];
  let saltando = 0;
  let sinAncla = 0;
  let titulo = null;
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    const [, cierre, tagCrudo, attrs = '', texto] = m;
    if (texto !== undefined) {
      if (!saltando) (titulo ? (titulo.enBajada ? titulo.bajada : titulo.texto) : actual.x).push(decodificar(texto));
      continue;
    }
    if (!tagCrudo) continue; // comentario
    const tag = tagCrudo.toLowerCase();
    if (!cierre) {
      if (VACIOS.has(tag) || attrs.trim().endsWith('/')) {
        if (!saltando && !EN_LINEA.has(tag)) (titulo ? titulo.texto : actual.x).push(' ');
        continue;
      }
      const salta = SALTAR.has(tag) || /\saria-hidden="true"/.test(attrs) || /\sclass="[^"]*\b(aviso-ext|ico-ext|back|pr-preguntar)\b/.test(attrs);
      const oculta = /\s(hidden|data-recorrido)\b/.test(attrs);
      pila.push({ tag, salta, oculta });
      if (salta) saltando++;
      if (oculta) sinAncla++;
      if (saltando) continue;
      if (/^h[1-3]$/.test(tag)) {
        // Un título dentro de un enlace es la tarjeta de otra página: cuenta como subtítulo, no como sección.
        const tarjeta = pila.some((e) => e.tag === 'a');
        titulo = { nivel: Number(tag[1]), id: (attrs.match(/\sid="([^"]+)"/) || [])[1] || '', ancla: !sinAncla, tarjeta, texto: [], bajada: [] };
      } else if (titulo && tag === 'small') {
        // «Mapa del ecosistema <small>Lo que he llevado…</small>»: la bajada no es parte del título.
        titulo.enBajada = true;
      } else if (!EN_LINEA.has(tag) || /\sclass="[^"]*\b(tag|chip|estado)\b/.test(attrs)) (titulo ? titulo.texto : actual.x).push(' ');
      continue;
    }
    // Cierre: se tolera HTML con etiquetas sin cerrar sacando de la pila hasta encontrar la suya.
    let i = pila.length - 1;
    while (i >= 0 && pila[i].tag !== tag) i--;
    if (i < 0) continue;
    const eraSaltado = saltando > 0;
    for (const e of pila.splice(i)) {
      if (e.salta) saltando--;
      if (e.oculta) sinAncla--;
    }
    if (eraSaltado) continue;
    if (titulo && tag === 'small') titulo.enBajada = false;
    else if (titulo && tag === `h${titulo.nivel}`) {
      const t = limpiar(titulo.texto.join(''));
      if (titulo.nivel === 1) actual.h = t;
      else if (!titulo.tarjeta && (titulo.nivel === 2 || (titulo.id && titulo.ancla))) {
        out.push(actual);
        actual = { id: titulo.ancla ? titulo.id : '', h: t, sub: [], x: [] };
      } else {
        // Subtítulo: cuenta como título de su sección y también se queda en el texto, para que el fragmento se lea completo.
        actual.sub.push(t);
        actual.x.push(' ', t, ' ');
      }
      actual.x.push(' ', ...titulo.bajada, ' ');
      titulo = null;
    } else if (!EN_LINEA.has(tag)) (titulo ? titulo.texto : actual.x).push(' ');
  }
  out.push(actual);
  return out.map((s) => ({ id: s.id, h: s.h, sub: s.sub, x: limpiar(s.x.join('')) })).filter((s) => s.h || s.x);
}

/**
 * Índice de búsqueda a partir de las páginas ya armadas (antes del layout). Se omiten las que no se indexan.
 * Las rutas van sin «/» inicial: el navegador las resuelve contra la raíz del sitio (sirve con subruta y en vista previa).
 */
export function indiceDeBusqueda(paginas) {
  const p = [];
  const d = [];
  for (const pag of paginas) {
    if (pag.noindex) continue;
    const i = p.length;
    p.push({ u: pag.path.slice(1), t: pag.title, e: pag.description, c: contextoDe(pag.path, pag.title), g: grupoDe(pag.path), l: pag.lang ?? 'es-MX' });
    secciones(pag.body).forEach((s, n) => {
      const doc = { p: i, h: n === 0 ? pag.title : s.h, x: s.x };
      if (s.id) doc.a = s.id;
      if (s.sub.length) doc.s = s.sub.join(' · ');
      if (n === 0) doc.o = 1;
      d.push(doc);
    });
  }
  return {
    v: 1,
    p,
    d,
    s: SUGERIDAS.map(({ t, destacada, alias }) => (destacada ? { t, a: alias, d: 1 } : { t, a: alias })),
    w: SINONIMOS,
  };
}

// ---------- Marcado ----------

const lupa = '<svg aria-hidden="true" class="lupa" viewBox="0 0 20 20"><circle cx="8.5" cy="8.5" r="5.75" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13 13l4.5 4.5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2"/></svg>';

/** Botón del encabezado. Sin JavaScript es un enlace a /buscar/; con JavaScript abre el buscador. */
export const botonBuscar = (path) =>
  `<a class="buscar-abrir" href="/buscar/" data-buscar-abrir${path === '/buscar/' ? ' aria-current="page"' : ''}>${lupa}<span class="buscar-txt">Buscar</span><kbd class="atajo" aria-hidden="true" data-atajo-pista hidden>/</kbd></a>`;

/**
 * Campo con sugerencias (patrón combobox de ARIA 1.2 con lista y autocompletado «list»).
 * @param {string} pre prefijo de ids, distinto en cada buscador de la misma página
 * @param {object} o
 * @param {number} [o.limite] resultados visibles; 0 = todos (página de búsqueda)
 * @param {string} o.etiqueta texto de la etiqueta visible
 */
export function buscador(pre, { limite = 0, etiqueta, clase = '' }) {
  return `<div class="buscador${clase ? ' ' + clase : ''}" role="search" data-buscador data-limite="${limite}" hidden>
  <label class="buscador-l" id="${pre}-l" for="${pre}-q">${esc(etiqueta)}</label>
  <div class="buscador-campo">
    ${lupa}
    <input id="${pre}-q" type="search" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${pre}-lista" aria-describedby="${pre}-ayuda" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" placeholder="Banxico, PRD, MPOS…">
  </div>
  <p class="buscador-ayuda" id="${pre}-ayuda">Escribe y elige con las flechas. Enter abre; Esc ${limite ? 'cierra' : 'borra'}.</p>
  <p class="buscador-nota" data-buscador-nota hidden></p>
  <div class="buscador-lista" id="${pre}-lista" role="listbox" aria-labelledby="${pre}-l" data-buscador-lista hidden></div>
  <p class="vh" role="status" data-buscador-estado></p>
</div>`;
}

/** Ventana del buscador, la misma en todas las páginas. Se abre con el botón del encabezado o con «/». */
export const dialogoBusqueda = () => `<dialog class="buscar-dialogo" aria-labelledby="bd-l" data-buscar-dialogo lang="es">
<div class="bd-caja">
  ${buscador('bd', { limite: 7, etiqueta: 'Buscar en el sitio' })}
  <div class="bd-pie">
    <label class="bd-atajo"><input type="checkbox" data-atajo checked> Abrir el buscador con la tecla <kbd>/</kbd></label>
    <button type="button" class="bd-cerrar" data-buscar-cerrar>Cerrar</button>
  </div>
</div>
</dialog>`;
