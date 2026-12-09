// Piezas reutilizables del sistema «Comprobante» y marcas de borrador.
import { site } from './site.mjs';
import { svgIcono } from './iconos.mjs';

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
 * cuentas digitales, transferencias y emisión) se abren en sus verticales. Tap to Pay va en tarjeta presente.
 * Cada área lleva un ícono de línea en vez de viñeta (Andrés, 8 de diciembre de 2026): decorativo, sin logos de marcas.
 * Cada área cabe en un renglón en 1366×768 salvo SPEI: si un texto se alarga, la tarjeta crece y «Ver el CV completo» sale del pliegue.
 * El perfil del CV y el resumen del Resume nombran las cuatro áreas; el cargo real vive en la experiencia.
 */
export const DOMINIO = [
  ['terminal', 'Tarjeta presente: MPOS y <span class="nw">Tap to Pay</span>'],
  ['carrito', 'Tarjeta no presente: checkout y link de cobro'],
  ['tarjeta', 'Emisión BIN sponsor: tarjetas de crédito'],
  ['transferencia', 'Frontend SPEI: cuentas digitales y transferencias'],
  ['moneda', 'Crédito personal y micropréstamos'],
  ['cooperativa', 'Cooperativas de consumo'],
];

/**
 * Resumen de trayectoria de la portada, con forma de comprobante de transferencia: la cifra que más importa va primero.
 * Etiquetas en lenguaje llano (decidido por Andrés, 5 de diciembre de 2026): nada de «Monto», «Ordenante», «Clave de rastreo» ni «Folio».
 * Cifra principal: años en servicios financieros (Andrés, 6 de diciembre de 2026). Suma el agregador de pagos, Coppel y proyectos
 * con clientes financieros en consultoras y agencias. Sin nota explicativa al pie: la forma se explica sola.
 */
export function comprobante() {
  return `<aside aria-labelledby="rc-t" class="receipt">
  <div class="rc-head">
    <p class="rc-title" id="rc-t">Trayectoria en resumen</p>
  </div>
  <p class="rc-amount num">4+</p>
  <p class="rc-amount-sub">años en servicios financieros</p>
  <ul aria-label="Dominio en servicios financieros" class="rc-dominio">
    ${DOMINIO.map(([ico, t]) => `<li>${svgIcono(ico, 'rc-ico')}<span>${t}</span></li>`).join('\n    ')}
  </ul>
  <div aria-hidden="true" class="rc-cut"></div>
  <dl class="rc-rows">
    <div><dt>Experiencia</dt><dd>16 años en TI y software<span class="rc-dd-sub">6 en UX · 10 en Growth Marketing, en paralelo</span></dd></div>
    <div><dt>Mentoría</dt><dd>150+ personas desde 2018</dd></div>
  </dl>
  <a class="rc-cep" href="/cv/">Ver el CV completo</a>
</aside>`;
}

/** Nota de datos simulados, la misma en todo el sitio. */
export const notaSimulado = `<p class="sim-note"><span class="tag sim">Dato simulado</span> Todas las cifras salen del motor del Agregador Bancario, un agregador ficticio con 19 meses de operación reproducible. Se leen como dirección, no como prueba.</p>`;

/** Aviso de alcance: simulación de portafolio, no un servicio financiero. */
export const avisoSimulacion = `<p class="aviso">El Agregador Bancario es un agregador ficticio creado con fines de portafolio, y las pantallas son propuestas mías: no muestran el producto de mi empleador ni de ninguna empresa. No ofrezco ni opero servicios financieros: ninguna institución, socio, cliente ni dato corresponde a una organización real, y ninguna pantalla mueve dinero ni pide datos reales. Las referencias normativas sí son reales y llevan fecha de verificación: la regulación cambia, y la fecha es parte del dato.</p>`;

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
