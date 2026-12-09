// Mapa del ecosistema: plataformas que llevé del research al lanzamiento, cruzadas por rieles de pago
// e hilos transversales. Sin JavaScript se lee completo (recorridos en lista, plataformas y tabla).
// Con JavaScript, los botones resaltan por dónde pasa cada riel o hilo. No muestra pantallas ni datos de ningún empleador.
import { esc } from '../components.mjs';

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

/** Plataformas y módulos por los que pasa un riel o hilo. */
function alcance(id) {
  const plataformas = PLATAFORMAS.filter((p) => p.modulos.some((m) => m.h.includes(id)));
  const modulos = PLATAFORMAS.reduce((n, p) => n + p.modulos.filter((m) => m.h.includes(id)).length, 0);
  return { plataformas, modulos };
}

const totalModulos = PLATAFORMAS.reduce((n, p) => n + p.modulos.length, 0);
const rieles = HILOS.filter((h) => h.tipo === 'riel');
const hilos = HILOS.filter((h) => h.tipo === 'hilo');

const boton = (h) => `<button type="button" data-hilo="${h.id}" aria-pressed="false">${esc(h.nombre)}</button>`;

function recorrido(h) {
  const r = RECORRIDOS[h.id];
  const a = alcance(h.id);
  const tipo = h.tipo === 'riel' ? 'Riel de pago' : 'Hilo transversal';
  return `
      <article class="recorrido" data-recorrido="${h.id}" aria-labelledby="rec-${h.id}">
        <h3 class="recorrido-t" id="rec-${h.id}"><span class="tag ${h.tipo === 'riel' ? 'norma' : 'mia'}">${tipo}</span> ${esc(h.nombre)}</h3>
        <p class="recorrido-n">Pasa por ${a.plataformas.length} plataformas y ${a.modulos} módulos.</p>
        <ol class="estaciones">
          ${r.estaciones.map(([donde, que]) => `<li><span class="estacion">${donde}</span><span class="estacion-que">${que}</span></li>`).join('\n          ')}
        </ol>
        <p class="recorrido-idea">${r.idea}${r.enlace ? ` <a href="${r.enlace[0]}">${r.enlace[1]}</a>.` : ''}</p>
      </article>`;
}

function plataforma(p) {
  return `
      <li class="plataforma${p.ancho ? ' ancha' : ''}" data-plataforma="${p.id}">
        <h3 class="plataforma-t">${p.nombre}</h3>
        <p class="plataforma-donde">${p.donde}</p>
        <ul class="modulos">
          ${p.modulos.map((m) => `<li data-hilos="${m.h.join(' ')}"${m.ia ? ' class="modulo-ia"' : ''}>${m.t}</li>`).join('\n          ')}
        </ul>
      </li>`;
}

export function mapa() {
  return `
<section aria-labelledby="h-mapa" class="sec" id="mapa">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-mapa">Mapa del ecosistema</h2><p class="sec-bajada">Lo que he llevado en research y producto. Sin pantallas ni datos de mi empleador.</p></hgroup>
  <div class="mapa" data-mapa>
    <p class="mapa-resumen"><b>${PLATAFORMAS.length} plataformas y ${totalModulos} módulos</b>, cruzados por ${rieles.length} rieles de pago y ${hilos.length} hilos que ningún riel resuelve solo.</p>
    <div class="mapa-filtros" data-mapa-filtros hidden>
      <div class="mapa-grupo">
        <span class="mapa-grupo-l" id="mapa-rieles">Rieles de pago</span>
        <div class="seg" role="group" aria-labelledby="mapa-rieles">
          ${rieles.map(boton).join('\n          ')}
        </div>
      </div>
      <div class="mapa-grupo">
        <span class="mapa-grupo-l" id="mapa-hilos">Hilos que los cruzan</span>
        <div class="seg" role="group" aria-labelledby="mapa-hilos">
          ${hilos.map(boton).join('\n          ')}
        </div>
      </div>
      <div class="mapa-grupo">
        <span class="mapa-grupo-l" id="mapa-vista">Vista</span>
        <div class="seg" role="group" aria-labelledby="mapa-vista">
          <button type="button" data-hilo="todo" aria-pressed="true">Todo el mapa</button>
        </div>
      </div>
      <p class="vh" aria-live="polite" data-mapa-estado></p>
    </div>
    <div class="recorridos">
      ${HILOS.map(recorrido).join('\n')}
    </div>
    <ul class="plataformas">
      ${PLATAFORMAS.map(plataforma).join('\n')}
    </ul>
    <details class="mapa-tabla">
      <summary>Ver el mapa como tabla</summary>
      <div class="tabla-wrap" role="region" aria-label="Rieles e hilos por plataforma, desplazable" tabindex="0">
        <table class="tabla">
          <caption class="vh">Por qué plataformas pasa cada riel de pago y cada hilo transversal</caption>
          <thead><tr><th scope="col">Riel o hilo</th><th scope="col">Pasa por</th><th scope="col">Módulos</th></tr></thead>
          <tbody>
            ${HILOS.map((h) => {
              const a = alcance(h.id);
              return `<tr><th scope="row">${esc(h.nombre)}</th><td>${a.plataformas.map((p) => p.nombre).join(', ')}</td><td>${a.modulos}</td></tr>`;
            }).join('\n            ')}
          </tbody>
        </table>
      </div>
    </details>
  </div>
</section>`;
}
