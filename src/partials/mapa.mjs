// Mapa del ecosistema: plataformas que llevé de la investigación al lanzamiento, cruzadas por rieles de pago
// e hilos transversales. Cada riel o hilo dice en qué canal y en qué tipo de institución lo apliqué. Sin JavaScript
// se lee completo (rieles en lista, plataformas y tabla). Con JavaScript, los botones resaltan sus módulos.
// No muestra pantallas ni datos de ningún empleador.
import { esc } from '../components.mjs';
import { enlace } from '../i18n.mjs';

/** Riel de Tap to Pay: tarjeta presente, como lo procesan las redes (decidido por Andrés, 4 de diciembre de 2026). */
const TAP_RIEL = 'tp';

export const HILOS = [
  { id: 'tp', tipo: 'riel', nombre: 'Tarjeta presente' },
  { id: 'cnp', tipo: 'riel', nombre: 'Tarjeta no presente' },
  { id: 'emi', tipo: 'riel', nombre: 'Emisión de tarjetas' },
  { id: 'spei', tipo: 'riel', nombre: 'Cuentas y SPEI' },
  { id: 'id', tipo: 'hilo', nombre: 'Identidad y acceso' },
  { id: 'rech', tipo: 'hilo', nombre: 'Rechazos y disputas' },
  { id: 'qre', tipo: 'hilo', nombre: 'Efectivo y QR' },
  { id: 'datos', tipo: 'hilo', nombre: 'Datos e integración' },
];

const tap = { t: 'Tap to Pay: cobro sin contacto en el celular del comercio', h: [TAP_RIEL] };

export const PLATAFORMAS = [
  {
    id: 'dash', canal: 'web', inst: 'agregador', nombre: 'Dashboard', donde: 'Web, en escritorio y celular. El centro de la operación del comercio.', ancho: true,
    modulos: [
      { t: 'Inicio', h: [] },
      { t: 'Alta de comercios con mesa de control (KYC)', h: ['id'] },
      { t: 'Contracargos y cargos no reconocidos', h: ['rech', 'tp', 'cnp'] },
      { t: 'Gestión de cuentas', h: ['spei'] },
      { t: 'Inversiones', h: [] },
      { t: 'Terminales', h: ['tp'] },
      { t: 'Tarjetas', h: ['emi'] },
      { t: 'API de checkout', h: ['cnp', 'datos'] },
    ],
  },
  {
    id: 'app', canal: 'app', inst: 'agregador', nombre: 'App iOS y Android', donde: 'Las tareas más rápidas del dashboard, en el bolsillo.',
    modulos: [
      { t: 'Inicio de sesión y primer registro', h: ['id'] },
      { t: 'Cuentas y tarjetas', h: ['spei', 'emi'] },
      { t: 'Tarjeta virtual', h: ['emi'] },
      { t: 'Agregar la tarjeta a <span class="nw">Google Wallet</span>', h: ['emi'] },
      { t: 'Transferencias SPEI', h: ['spei'] },
      { t: 'Transferir con QR', h: ['spei', 'qre'] },
      { t: 'Pago de servicios', h: ['spei'] },
      { t: 'Tandas', h: ['spei'] },
      // Andrés, 20 de diciembre de 2026: Tap to Pay cobra desde el celular del comercio, así que va en la app.
      tap,
    ],
  },
  {
    id: 'mpos', canal: 'terminal', inst: 'agregador', nombre: 'Terminal MPOS', donde: 'Tarjeta presente, en el mostrador o en la mesa.',
    modulos: [
      { t: 'Flujo de cobro con tarjeta', h: ['tp'] },
      { t: 'Cobros preautorizados', h: ['tp'] },
      { t: 'Cobros divididos', h: ['tp'] },
      { t: '<span lang="en">Cashless</span>: cobro con saldo prepagado', h: ['tp'] },
      { t: 'Mensajes de rechazo de tarjeta', h: ['tp', 'rech'] },
      { t: 'Cobro en efectivo', h: ['qre'] },
      { t: 'Cobro con QR', h: ['qre'] },
      { t: 'Historial de transacciones', h: ['tp', 'qre', 'datos'] },
      { t: 'Corte X y corte Z: el parcial y el cierre del día', h: ['tp', 'qre'] },
      { t: 'Zonas y meseros con PIN', h: ['id'] },
      { t: 'Roles y permisos', h: ['id'] },
    ],
  },
  {
    id: 'cnp', canal: 'web', inst: 'agregador', nombre: 'Checkout y Link de cobro', donde: 'Tarjeta no presente: la tienda en línea y el cobro a distancia.',
    modulos: [
      { t: 'Flujo de pago del checkout de <span class="nw">e-commerce</span>', h: ['cnp'] },
      { t: 'Diseño visual del checkout', h: ['cnp'] },
      { t: 'Link de cobro', h: ['cnp'] },
      { t: 'Documentación para desarrolladores', h: ['cnp', 'datos'] },
    ],
  },
  {
    id: 'coop', canal: 'app', inst: 'coop', nombre: 'Cooperativa de consumo', donde: 'App para cooperativas: ingresan su dinero y gastan con su tarjeta asignada o en el marketplace.',
    modulos: [
      { t: 'Invitación por QR o código', h: ['id', 'qre'] },
      { t: 'Apertura de cuenta con KYC biométrico', h: ['id', 'spei'] },
      { t: 'Ingreso de dinero en efectivo', h: ['qre', 'spei'] },
      { t: 'Ingreso con tarjeta presente y no presente', h: ['tp', 'cnp'] },
      { t: 'Gasto con tarjeta asignada', h: ['emi'] },
      { t: 'Marketplace', h: [] },
    ],
  },
];

// Andrés, 20 de diciembre de 2026: el mapa muestra su espectro, no un flujo. Las estaciones unidas por una línea hacían
// creer que la Cooperativa era parte del checkout («¿Cooperativa es parte del proceso de checkout y dashboard?»). Ahora
// cada riel o hilo dice en qué canal y en qué tipo de institución lo apliqué, calculado de los módulos para que nunca se
// contradiga. Solo valores con trabajo real: un Banco, una Sofipo o un Cajero vacíos se leerían como huecos.
// Tampoco lleva frase de remate («idea»): «varios usuarios me comentaron que no le encontraron valor a estos textos».
export const CANALES = [['web', 'Web'], ['app', 'App'], ['terminal', 'Terminal']];
export const INSTITUCIONES = [['agregador', 'Agregador de pagos'], ['coop', 'Cooperativa de consumo']];

/** Caso del portfolio donde se ve un riel o hilo, con el mismo rótulo que «Lo que hago». */
const CASOS = {
  spei: ['/portfolio/guias-banxico/', 'Transferencias con las Guías de Banxico'],
};

// ---------- Inglés ----------
// Cada texto del mapa con su traducción, lado a lado. Si un texto en español cambia o se agrega y no tiene par aquí,
// el sitio no se genera: ninguna página en inglés puede quedar con una frase suelta en español.
const EN = new Map([
  // Rieles e hilos
  ['Tarjeta presente', 'Card present'],
  ['Tarjeta no presente', 'Card not present'],
  ['Emisión de tarjetas', 'Card issuing'],
  ['Cuentas y SPEI', 'Accounts and SPEI'],
  ['Identidad y acceso', 'Identity and access'],
  ['Rechazos y disputas', 'Declines and disputes'],
  ['Efectivo y QR', 'Cash and QR'],
  ['Datos e integración', 'Data and integration'],
  // Plataformas
  ['Dashboard', 'Dashboard'],
  ['Web, en escritorio y celular. El centro de la operación del comercio.', 'Web, on desktop and mobile. The hub of the merchant’s operation.'],
  ['App iOS y Android', 'iOS and Android app'],
  ['Las tareas más rápidas del dashboard, en el bolsillo.', 'The dashboard’s quickest tasks, in your pocket.'],
  ['Terminal MPOS', 'MPOS terminal'],
  ['Tarjeta presente, en el mostrador o en la mesa.', 'Card present, at the counter or at the table.'],
  ['Checkout y Link de cobro', 'Checkout and payment links'],
  ['Tarjeta no presente: la tienda en línea y el cobro a distancia.', 'Card not present: the online store and remote payments.'],
  ['Cooperativa de consumo', 'Consumer cooperative'],
  ['App para cooperativas: ingresan su dinero y gastan con su tarjeta asignada o en el marketplace.', 'An app for cooperatives: members add money and spend with their assigned card or in the marketplace.'],
  // Módulos
  ['Inicio', 'Home'],
  ['Alta de comercios con mesa de control (KYC)', 'Merchant onboarding with a review desk (KYC)'],
  ['Contracargos y cargos no reconocidos', 'Chargebacks and unrecognized charges'],
  ['Gestión de cuentas', 'Account management'],
  ['Inversiones', 'Investments'],
  ['Terminales', 'Terminals'],
  ['Tarjetas', 'Cards'],
  ['API de checkout', 'Checkout API'],
  ['Inicio de sesión y primer registro', 'Sign-in and first-time sign-up'],
  ['Cuentas y tarjetas', 'Accounts and cards'],
  ['Tarjeta virtual', 'Virtual card'],
  ['Agregar la tarjeta a <span class="nw">Google Wallet</span>', 'Add the card to <span class="nw">Google Wallet</span>'],
  ['Transferencias SPEI', 'SPEI transfers'],
  ['Transferir con QR', 'Transfer with QR'],
  ['Pago de servicios', 'Bill payments'],
  ['Tandas', '<span lang="es-MX">Tandas</span> (rotating savings groups)'],
  ['Flujo de cobro con tarjeta', 'Card payment flow'],
  ['Cobros preautorizados', 'Pre-authorizations'],
  ['Cobros divididos', 'Split payments'],
  ['<span lang="en">Cashless</span>: cobro con saldo prepagado', 'Cashless: payment with a prepaid balance'],
  ['Mensajes de rechazo de tarjeta', 'Card decline messages'],
  ['Cobro en efectivo', 'Cash payments'],
  ['Cobro con QR', 'QR payments'],
  ['Historial de transacciones', 'Transaction history'],
  ['Corte X y corte Z: el parcial y el cierre del día', 'X and Z reports: the mid-day check and the end-of-day close'],
  ['Zonas y meseros con PIN', 'Zones and servers with PINs'],
  ['Roles y permisos', 'Roles and permissions'],
  ['Tap to Pay: cobro sin contacto en el celular del comercio', 'Tap to Pay: contactless payments on the merchant’s phone'],
  ['Flujo de pago del checkout de <span class="nw">e-commerce</span>', '<span class="nw">E-commerce</span> checkout payment flow'],
  ['Diseño visual del checkout', 'Checkout visual design'],
  ['Link de cobro', 'Payment link'],
  ['Documentación para desarrolladores', 'Developer documentation'],
  ['Invitación por QR o código', 'Invitation by QR or code'],
  ['Apertura de cuenta con KYC biométrico', 'Account opening with biometric KYC'],
  ['Ingreso de dinero en efectivo', 'Cash deposits'],
  ['Ingreso con tarjeta presente y no presente', 'Card-present and card-not-present deposits'],
  ['Gasto con tarjeta asignada', 'Spending with an assigned card'],
  ['Marketplace', 'Marketplace'],
  // Canal, institución y caso de cada riel o hilo
  ['Web', 'Web'],
  ['Terminal', 'Terminal'],
  ['Agregador de pagos', 'Payment aggregator'],
  ['App', 'App'],
  ['Transferencias con las Guías de Banxico', 'Transfers under Banxico’s Guidelines'],
]);

/** El texto en el idioma pedido. En inglés, un texto sin traducción detiene el build. */
export function tr(i, s) {
  if (i !== 'en') return s;
  const t = EN.get(s);
  if (t === undefined) throw new Error(`Mapa del ecosistema: falta la traducción de «${s}» en src/partials/mapa.mjs`);
  return t;
}

const UI = {
  es: {
    titulo: 'Mapa del ecosistema',
    bajada: 'Lo que he llevado en investigación y producto.',
    // Andrés, 20 de diciembre de 2026: el aviso no va en la bajada («es irrelevante ahí»); queda como nota al pie del mapa.
    nota: 'Sin pantallas ni datos de mi empleador.',
    resumen: (p, m, r, h) => `<b>${p} plataformas y ${m} módulos</b>, cruzados por ${r} rieles de pago y ${h} hilos que ningún riel resuelve solo.`,
    rieles: 'Rieles de pago', hilos: 'Hilos que los cruzan', vista: 'Vista', todo: 'Todo el mapa',
    tabla: 'Ver el mapa como tabla', region: 'Canal e institución de cada riel o hilo, desplazable',
    caption: 'En qué canal y en qué tipo de institución apliqué cada riel de pago y cada hilo transversal',
    th: 'Riel o hilo', si: 'Sí', no: 'No',
    canal: 'En qué canal', institucion: 'En qué institución',
    riel: 'Riel de pago', hilo: 'Hilo transversal',
    modulos: (m, p) => `Aparece en ${m} módulos de ${p} plataformas.`,
    caso: 'Míralo en el caso',
  },
  en: {
    titulo: 'Ecosystem map',
    bajada: 'What I’ve led in research and product.',
    nota: 'No screens or data from my employer.',
    resumen: (p, m, r, h) => `<b>${p} platforms and ${m} modules</b>, crossed by ${r} payment rails and ${h} threads no single rail solves alone.`,
    rieles: 'Payment rails', hilos: 'Threads that cross them', vista: 'View', todo: 'Whole map',
    tabla: 'See the map as a table', region: 'Channel and institution for each rail or thread, scrollable',
    caption: 'Which channel and which kind of institution I applied each payment rail and cross-cutting thread in',
    th: 'Rail or thread', si: 'Yes', no: 'No',
    canal: 'Channel', institucion: 'Institution',
    riel: 'Payment rail', hilo: 'Cross-cutting thread',
    modulos: (m, p) => `Shows up in ${m} modules across ${p} platforms.`,
    caso: 'See it in the case study',
  },
};

/** Plataformas, módulos, canales e instituciones donde aparece un riel o hilo. */
function alcance(id) {
  const plataformas = PLATAFORMAS.filter((p) => p.modulos.some((m) => m.h.includes(id)));
  const modulos = PLATAFORMAS.reduce((n, p) => n + p.modulos.filter((m) => m.h.includes(id)).length, 0);
  const canales = CANALES.filter(([c]) => plataformas.some((p) => p.canal === c));
  const instituciones = INSTITUCIONES.filter(([c]) => plataformas.some((p) => p.inst === c));
  return { plataformas, modulos, canales, instituciones };
}

const totalModulos = PLATAFORMAS.reduce((n, p) => n + p.modulos.length, 0);
const rieles = HILOS.filter((h) => h.tipo === 'riel');
const hilos = HILOS.filter((h) => h.tipo === 'hilo');

const boton = (i) => (h) => `<button type="button" data-hilo="${h.id}" aria-pressed="false">${esc(tr(i, h.nombre))}</button>`;

function recorrido(h, i) {
  const a = alcance(h.id);
  const caso = CASOS[h.id];
  const t = UI[i];
  const tipo = h.tipo === 'riel' ? t.riel : t.hilo;
  const fila = (k, lista) => `<div><dt>${k}</dt><dd><ul class="chips">${lista.map(([, v]) => `<li class="chip">${tr(i, v)}</li>`).join('')}</ul></dd></div>`;
  return `
      <article class="recorrido" data-recorrido="${h.id}" aria-labelledby="rec-${h.id}">
        <h3 class="recorrido-t" id="rec-${h.id}"><span class="tag ${h.tipo === 'riel' ? 'norma' : 'mia'}">${tipo}</span> ${esc(tr(i, h.nombre))}</h3>
        <dl class="recorrido-donde">
          ${fila(t.canal, a.canales)}
          ${fila(t.institucion, a.instituciones)}
        </dl>
        <p class="recorrido-n">${t.modulos(a.modulos, a.plataformas.length)}</p>
        ${caso ? `<p class="recorrido-caso"><span class="recorrido-k">${t.caso}</span> ${enlace(i, caso[0], tr(i, caso[1]), ' class="ev"')}</p>` : ''}
      </article>`;
}

function plataforma(p, i) {
  return `
      <li class="plataforma${p.ancho ? ' ancha' : ''}" data-plataforma="${p.id}">
        <h3 class="plataforma-t">${tr(i, p.nombre)}</h3>
        <p class="plataforma-donde">${tr(i, p.donde)}</p>
        <ul class="modulos">
          ${p.modulos.map((m) => `<li data-hilos="${m.h.join(' ')}">${tr(i, m.t)}</li>`).join('\n          ')}
        </ul>
      </li>`;
}

export function mapa(i = 'es') {
  const t = UI[i];
  return `
<section aria-labelledby="h-mapa" class="sec" id="mapa">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-mapa">${t.titulo}</h2><p class="sec-bajada">${t.bajada}</p></hgroup>
  <div class="mapa" data-mapa>
    <p class="mapa-resumen">${t.resumen(PLATAFORMAS.length, totalModulos, rieles.length, hilos.length)}</p>
    <div class="mapa-filtros" data-mapa-filtros hidden>
      <div class="mapa-grupo">
        <span class="mapa-grupo-l" id="mapa-rieles">${t.rieles}</span>
        <div class="seg" role="group" aria-labelledby="mapa-rieles">
          ${rieles.map(boton(i)).join('\n          ')}
        </div>
      </div>
      <div class="mapa-grupo">
        <span class="mapa-grupo-l" id="mapa-hilos">${t.hilos}</span>
        <div class="seg" role="group" aria-labelledby="mapa-hilos">
          ${hilos.map(boton(i)).join('\n          ')}
        </div>
      </div>
      <div class="mapa-grupo">
        <span class="mapa-grupo-l" id="mapa-vista">${t.vista}</span>
        <div class="seg" role="group" aria-labelledby="mapa-vista">
          <button type="button" data-hilo="todo" aria-pressed="true">${t.todo}</button>
        </div>
      </div>
      <p class="vh" aria-live="polite" data-mapa-estado></p>
    </div>
    <div class="recorridos">
      ${HILOS.map((h) => recorrido(h, i)).join('\n')}
    </div>
    <ul class="plataformas">
      ${PLATAFORMAS.map((p) => plataforma(p, i)).join('\n')}
    </ul>
    <details class="mapa-tabla">
      <summary>${t.tabla}</summary>
      <div class="tabla-wrap" role="region" aria-label="${t.region}" tabindex="0">
        <table class="tabla">
          <caption class="vh">${t.caption}</caption>
          <colgroup><col><col span="${CANALES.length}"><col span="${INSTITUCIONES.length}"></colgroup>
          <thead>
            <tr><td></td><th colspan="${CANALES.length}" scope="colgroup">${t.canal}</th><th colspan="${INSTITUCIONES.length}" scope="colgroup">${t.institucion}</th></tr>
            <tr><th scope="col">${t.th}</th>${[...CANALES, ...INSTITUCIONES].map(([, v]) => `<th scope="col">${tr(i, v)}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${HILOS.map((h) => {
              const a = alcance(h.id);
              const celda = (si) => `<td class="${si ? 'si' : 'no'}"><span aria-hidden="true">${si ? '✓' : '—'}</span><span class="vh">${si ? t.si : t.no}</span></td>`;
              return `<tr data-fila="${h.id}"><th scope="row">${esc(tr(i, h.nombre))}</th>${CANALES.map((c) => celda(a.canales.includes(c))).join('')}${INSTITUCIONES.map((c) => celda(a.instituciones.includes(c))).join('')}</tr>`;
            }).join('\n            ')}
          </tbody>
        </table>
      </div>
    </details>
    <p class="mapa-nota">${t.nota}</p>
  </div>
</section>`;
}
