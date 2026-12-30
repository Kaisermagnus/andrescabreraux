// Piezas reutilizables del sistema «Comprobante» y marcas de borrador.
import { site } from './site.mjs';
import { svgIcono } from './iconos.mjs';
import { destino } from './i18n.mjs';

/** Escapa texto para HTML. */
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Hueco que solo Andrés puede llenar. Se ve punteado (provisional) y `npm run verify:release` falla mientras exista.
 * @param {string} id identificador corto y estable, por ejemplo «cv-anterior»
 * @param {string} html qué falta, en una o dos frases
 */
export function pend(id, html, { lang = 'es' } = {}) {
  const k = lang === 'en' ? 'Pending' : 'Pendiente';
  return `<div class="pend" data-pendiente="${esc(id)}"><p><span class="tag sim">${k}</span>${html}</p></div>`;
}

/** Dato que existe pero hay que confirmar antes de publicar. Se ve subrayado con guiones. */
export const conf = (id, html) => `<span data-confirmar="${esc(id)}">${html}</span>`;

/**
 * Dominio en servicios financieros (Andrés, 8 de diciembre de 2026): una sola lista bajo la cifra, sin cargo actual ni empresa.
 * Junta Especialidad, Productos y sus cuatro áreas sin repetir: las dos primeras áreas (agregación y aceptación de pagos;
 * cuentas, transferencias y emisión) se abren en sus verticales. Tap to Pay va en tarjeta presente. SPEI dice «cuentas CLABE»
 * (Andrés, 9 de diciembre de 2026): «cuentas digitales» sonaba a cuenta bancaria de depósito.
 * Desde el 10 de diciembre de 2026, con las palabras de Andrés: lenguaje para todo público («Cobros presenciales», «Cobros
 * en línea»…), lo técnico (tarjeta presente, BIN sponsor, frontend SPEI) se queda en el Portfolio y en el CV.
 * Cada área lleva un ícono de línea en vez de viñeta (Andrés, 8 de diciembre de 2026): decorativo, sin logos de marcas.
 * Cada área cabe en un renglón en 1366×768 salvo la de cuentas CLABE en español: si otro texto se alarga, la tarjeta
 * pasa de su alto máximo (600 px, verify) y «Ver CV y Resume» baja del pliegue. Por eso en inglés «checkout, payment links» lleva coma y no «and».
 * El perfil del CV y el resumen del Resume nombran las cuatro áreas; el cargo real vive en la experiencia.
 * Andrés, 21 de diciembre de 2026: una línea para la apertura de cuenta con KYC (registro, INE, prueba de vida y
 * validación), con las palabras del Mapa del ecosistema, y en cuentas CLABE también las dispersiones masivas.
 */
export const DOMINIO = [
  ['terminal', 'Cobros presenciales · mPOS y <span class="nw">Tap to Pay</span>', 'In-person payments · mPOS and <span class="nw">Tap to Pay</span>'],
  ['carrito', 'Cobros en línea · checkout y links de cobro', 'Online payments · checkout, payment links'],
  ['tarjeta', 'Tarjetas de crédito · gestión y control', 'Credit cards · management and control'],
  ['identidad', 'Apertura de cuenta · KYC biométrico', 'Account opening · biometric KYC'],
  ['transferencia', 'Cuentas CLABE · consulta, SPEI y <span class="nw">dispersiones masivas</span>', 'CLABE accounts · balances, SPEI and <span class="nw">bulk payouts</span>'],
  ['moneda', 'Crédito personal y micropréstamos', 'Personal credit and microloans'],
  ['cooperativa', 'Cooperativas de consumo', 'Consumer cooperatives'],
];

const A = site.anios;
const RC = {
  es: {
    titulo: 'Trayectoria en resumen', dominio: 'Dominio de productos financieros', form: 'Formación', formD: 'Ingeniería&nbsp;en Computación', cv: 'Ver CV y Resume',
    totalLector: `${A.mas ? 'Más de ' : ''}${A.total}`, total: 'años en tecnología', desglose: 'Desglose de los años en tecnología', anios: 'años', en: 'en', ux: 'Diseño UX', growth: 'Growth Marketing', fin: 'Servicios financieros', finLector: `Más de ${A.fin}`,
  },
  en: {
    titulo: 'Career at a glance', dominio: 'Expertise in financial products', form: 'Education', formD: 'Computer Engineering', cv: 'View CV and Resume',
    totalLector: `${A.mas ? 'More than ' : ''}${A.total}`, total: 'years in tech', desglose: 'Breakdown of the years in tech', anios: 'years', en: 'in', ux: 'UX Design', growth: 'Growth Marketing', fin: 'Financial services', finLector: `More than ${A.fin}`,
  },
};

/**
 * Resumen de trayectoria de la portada, con forma de comprobante de transferencia.
 * Etiquetas en lenguaje llano (decidido por Andrés, 5 de diciembre de 2026): nada de «Monto», «Ordenante», «Clave de rastreo» ni «Folio».
 * Cifras (Andrés, 12 de diciembre de 2026, con una referencia suya): «4+» sola y grande bajo «Trayectoria en resumen» se
 * leía como toda su carrera. Ahora el total va grande, como el monto de un comprobante («17 años en tecnología»), y debajo
 * su desglose en una fila de tres: UX, Growth y servicios financieros. Andrés: «Más de 17 años» → «17+». UX y Growth son disciplinas que suman el total;
 * servicios financieros es un sector que las cruza, por eso va separado por una línea fina y en la lista que sigue.
 * «Servicios financieros», no «finanzas»: «finanzas» se lee como el área de finanzas de una empresa (contabilidad).
 * Las cifras viven en site.anios. La fila «Experiencia» salió: su dato es el total. El lector oye «Más de 4», no «4 más».
 * Andrés, 21 de diciembre de 2026: más peso a las disciplinas. Cada cifra con «años» arriba y debajo su nombre completo,
 * «Diseño UX» y «Growth Marketing» (el anglicismo se queda), igual que «Servicios financieros»; antes «años en servicios
 * financieros» era la etiqueta más larga y se sentía que abarcaba más que las otras dos.
 * Andrés, 23 de diciembre de 2026 (comentario que recibió): un encabezado visible antes de la lista, «Experiencia en
 * productos financieros». Antes era solo un aria-label («Dominio en servicios financieros»); ahora el mismo texto nombra la
 * lista para todos (aria-labelledby).
 * Los 4+ suman el agregador bancario, Coppel y proyectos con clientes financieros en consultoras y agencias (Andrés, 6 de
 * diciembre de 2026). La tarjeta no pasa de 600 px en 1366: cada fila nueva debe caber en un renglón.
 * Andrés, 30 de diciembre de 2026, con su boceto: la tarjeta es 15 % más ancha, el encabezado de la lista dice «Dominio de
 * productos financieros» (eligió «de», la preposición de los ejemplos de la RAE) y el pie va en un solo bloque: la formación a la izquierda (etiqueta arriba, dato abajo) y a la
 * derecha un botón con contorno, «Ver CV y Resume», que lleva a lo mismo que «CV y Resume» del menú.
 */
export function comprobante(i = 'es') {
  const t = RC[i];
  const cv = destino(i, '/cv/');
  return `<aside aria-labelledby="rc-t" class="receipt">
  <div class="rc-head">
    <p class="rc-title" id="rc-t">${t.titulo}</p>
  </div>
  <p class="rc-total">${A.mas ? `<span aria-hidden="true" class="rc-amount num" data-contar="1">${A.total}+</span><span class="vh">${t.totalLector}</span>` : `<span class="rc-amount num" data-contar="1">${A.total}</span>`} <span class="rc-total-t">${t.total}</span></p>
  <ul aria-label="${t.desglose}" class="rc-desglose">
    <li><span class="rc-cifra"><span class="rc-sub num" data-contar="1">${A.ux}</span> ${t.anios}</span> <span class="rc-area"><span class="vh">${t.en} </span>${t.ux}</span></li>
    <li><span class="rc-cifra"><span class="rc-sub num" data-contar="1">${A.growth}</span> ${t.anios}</span> <span class="rc-area"><span class="vh">${t.en} </span>${t.growth}</span></li>
    <li class="rc-sector"><span class="rc-cifra"><span aria-hidden="true" class="rc-sub num" data-contar="1">${A.fin}+</span><span class="vh">${t.finLector}</span> ${t.anios}</span> <span class="rc-area"><span class="vh">${t.en} </span>${t.fin}</span></li>
  </ul>
  <p class="rc-dominio-t" id="rc-dom-t">${t.dominio}</p>
  <ul aria-labelledby="rc-dom-t" class="rc-dominio">
    ${DOMINIO.map(([ico, es, en]) => `<li>${svgIcono(ico, 'rc-ico')}<span>${i === 'en' ? en : es}</span></li>`).join('\n    ')}
  </ul>
  <div aria-hidden="true" class="rc-cut"></div>
  <div class="rc-pie">
    <dl class="rc-rows">
      <div><dt>${t.form}</dt><dd>${t.formD}</dd></div>
    </dl>
    <a class="btn ghost rc-cep" href="${cv.href}"${cv.es ? ' hreflang="es"' : ''}>${t.cv}${cv.es ? ' <span class="en-es">(in Spanish)</span>' : ''}</a>
  </div>
</aside>`;
}

/** Nota de datos simulados, la misma en todo el sitio. */
const AB = '<span lang="es-MX">Agregador Bancario</span>';
export const notaSimulado = (i = 'es') => i === 'en'
  ? `<p class="sim-note"><span class="tag sim">Simulated data</span> Every figure comes from the engine of the ${AB}, a fictional aggregator with 19 months of reproducible operation. Read them as direction, not proof.</p>`
  : `<p class="sim-note"><span class="tag sim">Dato simulado</span> Todas las cifras salen del motor del Agregador Bancario, un agregador ficticio con 19 meses de operación reproducible. Se leen como dirección, no como prueba.</p>`;

/** Aviso de alcance: simulación de portafolio, no un servicio financiero. */
export const avisoSimulacion = (i = 'es') => i === 'en'
  ? `<p class="aviso">The ${AB} is a fictional aggregator created for portfolio purposes, and the screens are my own proposals: they don’t show my employer’s product or any other company’s. I don’t offer or operate financial services: no institution, partner, client or data corresponds to a real organization, and no screen moves money or asks for real data. The regulatory references are real and carry a verification date: regulation changes, and the date is part of the data.</p>`
  : `<p class="aviso">El Agregador Bancario es un agregador ficticio creado con fines de portafolio, y las pantallas son propuestas mías: no muestran el producto de mi empleador ni de ninguna empresa. No ofrezco ni opero servicios financieros: ninguna institución, socio, cliente ni dato corresponde a una organización real, y ninguna pantalla mueve dinero ni pide datos reales. Las referencias normativas sí son reales y llevan fecha de verificación: la regulación cambia, y la fecha es parte del dato.</p>`;

/**
 * Cierre de bloque (Andrés, 9 de diciembre de 2026): un solo estándar para la línea que va debajo de cada bloque y lleva
 * a otra página. Solo texto: sin contenedor (competiría con las tarjetas de contenido) ni botón (los botones son para la
 * acción principal de la vista, regla de Comprobante). Línea fina arriba, una frase de contexto en gris y debajo el
 * enlace con su flecha, siempre en el mismo lugar: el borde izquierdo del bloque.
 * @param {string} contexto qué encuentras al otro lado, en una frase (HTML permitido)
 * @param {[string, string] | string} enlace `[texto, href]`, o el `<a>` ya armado (como `enlacePreguntas()`). El texto dice
 *   a dónde vas: el título de la página destino, o «Todos los…/Todas las…» si es el índice de lo que acabas de ver.
 */
export const cierre = (contexto, enlace) => {
  const a = Array.isArray(enlace) ? `<a href="${esc(enlace[1])}">${enlace[0]}</a>` : enlace;
  return `<p class="cierre"><span class="cierre-ctx">${contexto}</span> ${a}</p>`;
};
