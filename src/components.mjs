// Piezas reutilizables del sistema «Comprobante» y marcas de borrador.
import { site } from './site.mjs';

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
  <div aria-hidden="true" class="rc-cut"></div>
  <dl class="rc-rows">
    <div><dt>Cargo actual</dt><dd>${site.cargo}</dd></div>
    <div><dt>Empresa</dt><dd>Agregador de pagos en México</dd></div>
    <div><dt>Especialidad</dt><dd>UX Research en pagos</dd></div>
    <div><dt>Productos</dt><dd>Terminal MPOS, app, checkout, web y dashboard</dd></div>
    <div><dt>Experiencia</dt><dd>16 años en digital, 10+ en research</dd></div>
    <div><dt>Mentoría</dt><dd>150+ personas desde 2018</dd></div>
  </dl>
  <a class="rc-cep" href="/cv/">Ver el CV completo</a>
</aside>`;
}

/** Nota de datos simulados, la misma en todo el sitio. */
export const notaSimulado = `<p class="sim-note"><span class="tag sim">Dato simulado</span> Todas las cifras salen del motor del Agregador Bancario, un agregador ficticio con 19 meses de operación reproducible. Se leen como dirección, no como prueba.</p>`;

/** Aviso de alcance: simulación de portafolio, no un servicio financiero. */
export const avisoSimulacion = `<p class="aviso">El Agregador Bancario es un agregador ficticio creado con fines de portafolio, y las pantallas son propuestas mías: no muestran el producto de mi empleador ni de ninguna empresa. No ofrezco ni opero servicios financieros: ninguna institución, socio, cliente ni dato corresponde a una organización real, y ninguna pantalla mueve dinero ni pide datos reales. Las referencias normativas sí son reales y llevan fecha de verificación: la regulación cambia, y la fecha es parte del dato.</p>`;
