// Piezas reutilizables del sistema «Comprobante» y marcas de borrador.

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

/** Palomita del estado del comprobante. */
const palomita = '<svg aria-hidden="true" viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg>';

/** El Comprobante de trayectoria de la portada. */
export function comprobante() {
  return `<aside aria-labelledby="rc-t" class="receipt">
  <div class="rc-head">
    <p class="rc-title" id="rc-t">Comprobante de trayectoria</p>
    <p class="rc-state">${palomita}En curso</p>
  </div>
  <p class="rc-k">Monto</p>
  <p class="rc-amount num">${conf('monto-600', '600+')}</p>
  <p class="rc-amount-sub">entrevistas y pruebas de usabilidad</p>
  <div aria-hidden="true" class="rc-cut"></div>
  <dl class="rc-rows">
    <div><dt>Concepto</dt><dd>UX Research en pagos</dd></div>
    <div><dt>Ordenante</dt><dd>Andrés Cabrera</dd></div>
    <div><dt>Institución</dt><dd>Agregador de pagos, México</dd></div>
    <div><dt>Superficies</dt><dd>MPOS, app, checkout, web y dashboard</dd></div>
    <div><dt>Trayectoria</dt><dd>${conf('trayectoria', '16 años en digital, 10+ en research')}</dd></div>
    <div><dt>Clave de rastreo</dt><dd class="mono">${conf('clave-rastreo', 'UXR2010GDL2026')}</dd></div>
    <div><dt>Folio</dt><dd class="mono">00000600</dd></div>
  </dl>
  <a class="rc-cep" href="/cv/">Ver el CV completo</a>
  <p class="rc-note">Armado con las reglas de la Etapa 4 de las Guías de Banxico: el monto va primero y es lo más visible.</p>
</aside>`;
}

/** Nota de datos simulados, la misma en todo el sitio. */
export const notaSimulado = `<p class="sim-note"><span class="tag sim">Dato simulado</span> Todas las cifras salen del motor del Agregador Bancario, un agregador ficticio con 19 meses de operación reproducible. Se leen como dirección, no como prueba.</p>`;

/** Aviso de alcance: simulación de portafolio, no un servicio financiero. */
export const avisoSimulacion = `<p class="aviso">El Agregador Bancario es un agregador ficticio creado con fines de portafolio, y las pantallas son propuestas mías: no muestran el producto de mi empleador ni de ninguna empresa. No ofrezco ni opero servicios financieros: ninguna institución, socio, cliente ni dato corresponde a una organización real, y ninguna pantalla mueve dinero ni pide datos reales. Las referencias normativas sí son reales y llevan fecha de verificación: la regulación cambia, y la fecha es parte del dato.</p>`;
