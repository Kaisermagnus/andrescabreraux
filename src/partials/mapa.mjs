// Mapa del ecosistema: plataformas que llevé del research al lanzamiento, cruzadas por rieles de pago
// e hilos transversales. Sin JavaScript se lee completo (recorridos en lista, plataformas y tabla).
// Con JavaScript, los botones resaltan por dónde pasa cada riel o hilo. No muestra pantallas ni datos de ningún empleador.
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
  { id: 'datos', tipo: 'hilo', nombre: 'Datos e IA' },
];

const tap = { t: 'Tap to Pay: cobro sin contacto en el celular del comercio', h: [TAP_RIEL] };

export const PLATAFORMAS = [
  {
    id: 'dash', nombre: 'Dashboard', donde: 'Web, en escritorio y celular. El centro de la operación del comercio.', ancho: true,
    modulos: [
      { t: 'Inicio', h: [] },
      { t: 'Alta de comercios con mesa de control (KYC)', h: ['id'] },
      { t: 'Contracargos y cargos no reconocidos', h: ['rech', 'tp', 'cnp'] },
      { t: 'Gestión de cuentas', h: ['spei'] },
      { t: 'Inversiones', h: [] },
      { t: 'Terminales', h: ['tp'] },
      { t: 'Tarjetas', h: ['emi'] },
      { t: 'API de checkout', h: ['cnp', 'datos'] },
      { t: 'Asistente IA: preguntas en lenguaje natural, respuestas en tabla', h: ['datos', 'tp', 'cnp'], ia: true },
    ],
  },
  {
    id: 'app', nombre: 'App iOS y Android', donde: 'Las tareas más rápidas del dashboard, en el bolsillo.',
    modulos: [
      { t: 'Inicio de sesión y primer registro', h: ['id'] },
      { t: 'Cuentas y tarjetas', h: ['spei', 'emi'] },
      { t: 'Tarjeta virtual', h: ['emi'] },
      { t: 'Agregar la tarjeta a <span class="nw">Google Wallet</span>', h: ['emi'] },
      { t: 'Transferencias SPEI', h: ['spei'] },
      { t: 'Transferir con QR', h: ['spei', 'qre'] },
      { t: 'Pago de servicios', h: ['spei'] },
      { t: 'Tandas', h: ['spei'] },
    ],
  },
  {
    id: 'mpos', nombre: TAP_RIEL === 'tp' ? 'Terminal MPOS y Tap to Pay' : 'Terminal MPOS', donde: 'Tarjeta presente, en el mostrador o en la mesa.',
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
      ...(TAP_RIEL === 'tp' ? [tap] : []),
    ],
  },
  {
    id: 'cnp', nombre: TAP_RIEL === 'tp' ? 'Checkout y Link de cobro' : 'Checkout, Link de cobro y Tap to Pay', donde: 'Tarjeta no presente: la tienda en línea y el cobro a distancia.',
    modulos: [
      { t: 'Flujo de pago del checkout de <span class="nw">e-commerce</span>', h: ['cnp'] },
      { t: 'Diseño visual del checkout', h: ['cnp'] },
      { t: 'Link de cobro', h: ['cnp'] },
      { t: 'Documentación para desarrolladores', h: ['cnp', 'datos'] },
      ...(TAP_RIEL === 'cnp' ? [tap] : []),
    ],
  },
  {
    id: 'coop', nombre: 'Cooperativa de consumo', donde: 'App para cooperativas: ingresan su dinero y gastan con su tarjeta asignada o en el marketplace.',
    modulos: [
      { t: 'Invitación por QR o código', h: ['id', 'qre'] },
      { t: 'Apertura de cuenta con biométricos', h: ['id', 'spei'] },
      { t: 'Ingreso de dinero en efectivo', h: ['qre', 'spei'] },
      { t: 'Ingreso con tarjeta presente y no presente', h: ['tp', 'cnp'] },
      { t: 'Gasto con tarjeta asignada', h: ['emi'] },
      { t: 'Marketplace', h: [] },
    ],
  },
];

const RECORRIDOS = {
  tp: {
    estaciones: [
      [TAP_RIEL === 'tp' ? 'Terminal MPOS y Tap to Pay' : 'Terminal MPOS', 'Se cobra completo, preautorizado o dividido, y el día cierra con el corte Z.'],
      ['Dashboard', 'Se ven las terminales y se atienden los contracargos.'],
      ['Asistente IA', 'Se pregunta: «aprobados con Mastercard en los últimos 30 días».'],
    ],
    idea: 'Un cobro dividido mal explicado en la terminal regresa como aclaración en el dashboard.',
  },
  cnp: {
    estaciones: [
      ['Checkout y Link de cobro', 'Se cobra a distancia: en la tienda en línea o con un enlace.'],
      ['Dashboard', 'Se integra con la API de checkout y se atienden los contracargos.'],
      ['Cooperativa', 'Se ingresa dinero con tarjeta no presente.'],
    ],
    idea: 'A distancia nadie está para explicar: la pantalla lo hace sola, y la documentación deja que el desarrollador integre sin llamar a soporte.',
  },
  emi: {
    estaciones: [
      ['App', 'Cuentas, tarjetas y tarjeta virtual; la tarjeta se agrega a Google Wallet.'],
      ['Dashboard', 'Gestión de tarjetas.'],
      ['Cooperativa', 'Cada persona gasta con su tarjeta asignada.'],
    ],
    idea: 'Si por ley la tarjeta es de crédito, la interfaz no puede hablar como si fuera de débito: el lenguaje sigue a la figura legal.',
  },
  spei: {
    estaciones: [
      ['Cooperativa', 'Se abre la cuenta con biométricos y se ingresa efectivo.'],
      ['App', 'Se transfiere por SPEI o con QR, se pagan servicios y tandas.'],
      ['Dashboard', 'Se gestionan las cuentas.'],
    ],
    idea: 'Abrir la cuenta es la promesa; la primera transferencia es la prueba.',
    enlace: ['/portfolio/guias-banxico/', 'Por eso el Caso 00 empieza ahí'],
  },
  id: {
    estaciones: [
      ['App', 'Inicio de sesión y primer registro.'],
      ['Cooperativa', 'Invitación y apertura con biométricos.'],
      ['Terminal MPOS', 'Meseros con PIN, roles y permisos.'],
      ['Dashboard', 'Alta de comercios con mesa de control.'],
    ],
    idea: 'La seguridad que estorba se rodea; la que acompaña se usa. Un PIN por mesero da control sin frenar la fila.',
  },
  rech: {
    estaciones: [
      ['Terminal MPOS', 'El rechazo se explica en el momento.'],
      ['Dashboard', 'El cargo que no se reconoce llega como contracargo.'],
    ],
    idea: 'Cada rechazo mal explicado es una llamada a soporte; cada cargo que no se reconoce, un contracargo.',
  },
  qre: {
    estaciones: [
      ['Terminal MPOS', 'Cobro en efectivo y con QR, y el efectivo cuadrado en cada corte.'],
      ['App', 'Transferir con QR.'],
      ['Cooperativa', 'Invitar con QR e ingresar efectivo.'],
    ],
    idea: 'Llegan a quien no usa tarjeta. El QR tiene que decir qué va a pasar antes de escanearlo, y el efectivo, dejar el comprobante que el billete no da.',
  },
  datos: {
    estaciones: [
      ['Terminal MPOS', 'Historial de transacciones.'],
      ['Checkout', 'Documentación para desarrolladores.'],
      ['Dashboard', 'API de checkout, terminales y tarjetas.'],
      ['Asistente IA', 'Preguntas en lenguaje natural, respuestas en tabla.'],
    ],
    idea: '«Aprobados con Mastercard en los últimos 30 días» solo se responde bien si cada módulo nombró igual sus datos. La arquitectura de información también es infraestructura para la IA.',
  },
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
  ['Datos e IA', 'Data and AI'],
  // Plataformas
  ['Dashboard', 'Dashboard'],
  ['Web, en escritorio y celular. El centro de la operación del comercio.', 'Web, on desktop and mobile. The hub of the merchant’s operation.'],
  ['App iOS y Android', 'iOS and Android app'],
  ['Las tareas más rápidas del dashboard, en el bolsillo.', 'The dashboard’s quickest tasks, in your pocket.'],
  ['Terminal MPOS y Tap to Pay', 'MPOS terminal and Tap to Pay'],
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
  ['Asistente IA: preguntas en lenguaje natural, respuestas en tabla', 'AI assistant: plain-language questions, answers in tables'],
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
  ['Apertura de cuenta con biométricos', 'Account opening with biometrics'],
  ['Ingreso de dinero en efectivo', 'Cash deposits'],
  ['Ingreso con tarjeta presente y no presente', 'Card-present and card-not-present deposits'],
  ['Gasto con tarjeta asignada', 'Spending with an assigned card'],
  ['Marketplace', 'Marketplace'],
  // Estaciones de cada recorrido
  ['Asistente IA', 'AI assistant'],
  ['Cooperativa', 'Cooperative'],
  ['App', 'App'],
  ['Checkout', 'Checkout'],
  ['Se cobra completo, preautorizado o dividido, y el día cierra con el corte Z.', 'Payments in full, pre-authorized or split, and the day closes with the Z report.'],
  ['Se ven las terminales y se atienden los contracargos.', 'Terminals are monitored and chargebacks are handled.'],
  ['Se pregunta: «aprobados con Mastercard en los últimos 30 días».', 'Someone asks: “approved Mastercard payments in the last 30 days.”'],
  ['Un cobro dividido mal explicado en la terminal regresa como aclaración en el dashboard.', 'A split payment that the terminal explains poorly comes back as a customer claim in the dashboard.'],
  ['Se cobra a distancia: en la tienda en línea o con un enlace.', 'Remote payments: in the online store or through a link.'],
  ['Se integra con la API de checkout y se atienden los contracargos.', 'Integration through the checkout API, and chargebacks are handled.'],
  ['Se ingresa dinero con tarjeta no presente.', 'Money comes in by card not present.'],
  ['A distancia nadie está para explicar: la pantalla lo hace sola, y la documentación deja que el desarrollador integre sin llamar a soporte.', 'Remotely, nobody is there to explain: the screen has to do it alone, and the documentation lets developers integrate without calling support.'],
  ['Cuentas, tarjetas y tarjeta virtual; la tarjeta se agrega a Google Wallet.', 'Accounts, cards and a virtual card; the card goes into Google Wallet.'],
  ['Gestión de tarjetas.', 'Card management.'],
  ['Cada persona gasta con su tarjeta asignada.', 'Each member spends with their assigned card.'],
  ['Si por ley la tarjeta es de crédito, la interfaz no puede hablar como si fuera de débito: el lenguaje sigue a la figura legal.', 'If the law says the card is a credit card, the interface can’t talk as if it were debit: the wording follows the legal classification.'],
  ['Se abre la cuenta con biométricos y se ingresa efectivo.', 'The account opens with biometrics and cash comes in.'],
  ['Se transfiere por SPEI o con QR, se pagan servicios y tandas.', 'Transfers by SPEI or QR, bill payments and <span lang="es-MX">tandas</span>.'],
  ['Se gestionan las cuentas.', 'Accounts are managed.'],
  ['Abrir la cuenta es la promesa; la primera transferencia es la prueba.', 'Opening the account is the promise; the first transfer is the proof.'],
  ['Por eso el Caso 00 empieza ahí', 'That’s why Case 00 starts there'],
  ['Inicio de sesión y primer registro.', 'Sign-in and first-time sign-up.'],
  ['Invitación y apertura con biométricos.', 'Invitation and account opening with biometrics.'],
  ['Meseros con PIN, roles y permisos.', 'Servers with PINs, roles and permissions.'],
  ['Alta de comercios con mesa de control.', 'Merchant onboarding with a review desk.'],
  ['La seguridad que estorba se rodea; la que acompaña se usa. Un PIN por mesero da control sin frenar la fila.', 'Security that gets in the way gets worked around; security that walks alongside gets used. One PIN per server gives control without slowing the line.'],
  ['El rechazo se explica en el momento.', 'The decline is explained on the spot.'],
  ['El cargo que no se reconoce llega como contracargo.', 'A charge the cardholder doesn’t recognize arrives as a chargeback.'],
  ['Cada rechazo mal explicado es una llamada a soporte; cada cargo que no se reconoce, un contracargo.', 'Every poorly explained decline is a support call; every unrecognized charge, a chargeback.'],
  ['Cobro en efectivo y con QR, y el efectivo cuadrado en cada corte.', 'Cash and QR payments, with cash reconciled at every report.'],
  ['Transferir con QR.', 'Transfer with QR.'],
  ['Invitar con QR e ingresar efectivo.', 'Invite with QR and deposit cash.'],
  ['Llegan a quien no usa tarjeta. El QR tiene que decir qué va a pasar antes de escanearlo, y el efectivo, dejar el comprobante que el billete no da.', 'They reach people who don’t use cards. A QR code has to say what will happen before it’s scanned, and cash has to leave the receipt a banknote can’t.'],
  ['Historial de transacciones.', 'Transaction history.'],
  ['Documentación para desarrolladores.', 'Developer documentation.'],
  ['API de checkout, terminales y tarjetas.', 'Checkout API, terminals and cards.'],
  ['Preguntas en lenguaje natural, respuestas en tabla.', 'Plain-language questions, answers in tables.'],
  ['«Aprobados con Mastercard en los últimos 30 días» solo se responde bien si cada módulo nombró igual sus datos. La arquitectura de información también es infraestructura para la IA.', '“Approved Mastercard payments in the last 30 days” only gets a good answer if every module named its data the same way. Information architecture is also infrastructure for AI.'],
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
    bajada: 'Lo que he llevado en research y producto. Sin pantallas ni datos de mi empleador.',
    resumen: (p, m, r, h) => `<b>${p} plataformas y ${m} módulos</b>, cruzados por ${r} rieles de pago y ${h} hilos que ningún riel resuelve solo.`,
    rieles: 'Rieles de pago', hilos: 'Hilos que los cruzan', vista: 'Vista', todo: 'Todo el mapa',
    tabla: 'Ver el mapa como tabla', region: 'Rieles e hilos por plataforma, desplazable',
    caption: 'Por qué plataformas pasa cada riel de pago y cada hilo transversal',
    th: ['Riel o hilo', 'Pasa por', 'Módulos'],
    riel: 'Riel de pago', hilo: 'Hilo transversal',
    pasa: (p, m) => `Pasa por ${p} plataformas y ${m} módulos.`,
  },
  en: {
    titulo: 'Ecosystem map',
    bajada: 'What I’ve led in research and product. No screens or data from my employer.',
    resumen: (p, m, r, h) => `<b>${p} platforms and ${m} modules</b>, crossed by ${r} payment rails and ${h} threads no single rail solves alone.`,
    rieles: 'Payment rails', hilos: 'Threads that cross them', vista: 'View', todo: 'Whole map',
    tabla: 'See the map as a table', region: 'Rails and threads by platform, scrollable',
    caption: 'Which platforms each payment rail and cross-cutting thread runs through',
    th: ['Rail or thread', 'Runs through', 'Modules'],
    riel: 'Payment rail', hilo: 'Cross-cutting thread',
    pasa: (p, m) => `Runs through ${p} platforms and ${m} modules.`,
  },
};

/** Plataformas y módulos por los que pasa un riel o hilo. */
function alcance(id) {
  const plataformas = PLATAFORMAS.filter((p) => p.modulos.some((m) => m.h.includes(id)));
  const modulos = PLATAFORMAS.reduce((n, p) => n + p.modulos.filter((m) => m.h.includes(id)).length, 0);
  return { plataformas, modulos };
}

const totalModulos = PLATAFORMAS.reduce((n, p) => n + p.modulos.length, 0);
const rieles = HILOS.filter((h) => h.tipo === 'riel');
const hilos = HILOS.filter((h) => h.tipo === 'hilo');

const boton = (i) => (h) => `<button type="button" data-hilo="${h.id}" aria-pressed="false">${esc(tr(i, h.nombre))}</button>`;

function recorrido(h, i) {
  const r = RECORRIDOS[h.id];
  const a = alcance(h.id);
  const t = UI[i];
  const tipo = h.tipo === 'riel' ? t.riel : t.hilo;
  return `
      <article class="recorrido" data-recorrido="${h.id}" aria-labelledby="rec-${h.id}">
        <h3 class="recorrido-t" id="rec-${h.id}"><span class="tag ${h.tipo === 'riel' ? 'norma' : 'mia'}">${tipo}</span> ${esc(tr(i, h.nombre))}</h3>
        <p class="recorrido-n">${t.pasa(a.plataformas.length, a.modulos)}</p>
        <ol class="estaciones">
          ${r.estaciones.map(([donde, que]) => `<li><span class="estacion">${tr(i, donde)}</span><span class="estacion-que">${tr(i, que)}</span></li>`).join('\n          ')}
        </ol>
        <p class="recorrido-idea">${tr(i, r.idea)}${r.enlace ? ` ${enlace(i, r.enlace[0], tr(i, r.enlace[1]))}.` : ''}</p>
      </article>`;
}

function plataforma(p, i) {
  return `
      <li class="plataforma${p.ancho ? ' ancha' : ''}" data-plataforma="${p.id}">
        <h3 class="plataforma-t">${tr(i, p.nombre)}</h3>
        <p class="plataforma-donde">${tr(i, p.donde)}</p>
        <ul class="modulos">
          ${p.modulos.map((m) => `<li data-hilos="${m.h.join(' ')}"${m.ia ? ' class="modulo-ia"' : ''}>${tr(i, m.t)}</li>`).join('\n          ')}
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
          <thead><tr><th scope="col">${t.th[0]}</th><th scope="col">${t.th[1]}</th><th scope="col">${t.th[2]}</th></tr></thead>
          <tbody>
            ${HILOS.map((h) => {
              const a = alcance(h.id);
              return `<tr><th scope="row">${esc(tr(i, h.nombre))}</th><td>${a.plataformas.map((p) => tr(i, p.nombre)).join(', ')}</td><td>${a.modulos}</td></tr>`;
            }).join('\n            ')}
          </tbody>
        </table>
      </div>
    </details>
  </div>
</section>`;
}
