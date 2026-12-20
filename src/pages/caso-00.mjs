import { readFileSync } from 'node:fs';
import { pend, conf, notaSimulado, avisoSimulacion } from '../components.mjs';
import { CASOS, hechosEtiquetas, encabezadoPagina, indiceCaso, loUsa, trCasos } from '../casos.mjs';
import { destino } from '../i18n.mjs';

// El Caso 00 existe en español (/portfolio/guias-banxico/) y en inglés (/en/portfolio/banxico-guidelines/).
// Cada texto va con su traducción al lado, t(español, inglés); marcado, ids y cifras son los mismos en las dos versiones
// (verify-idiomas compara las cifras sección por sección).
// Reglas del inglés (glosario aprobado por Andrés, 9 de diciembre de 2026): «deberá» = must, «podrá» = may; montos con
// MXN; nombres oficiales en español con su glosa la primera vez; «Transferencias» queda en español porque la norma fija
// ese texto exacto en la app; beneficiario = recipient; Norma / Decisión mía = Rule / My decision.

const carriles = readFileSync(new URL('../partials/carriles.svg', import.meta.url), 'utf8');

// Diagrama de carriles en inglés: cada texto del SVG con su traducción. Un texto sin traducción detiene el build.
const CARRILES_EN = new Map([
  ['Quién actúa y qué decide en una transferencia móvil', 'Who acts and what they decide in a mobile transfer'],
  ['Cuatro carriles: la comerciante, la app del agregador, el SPEI y el participante receptor. La comerciante toca Transferencias, elige al beneficiario, captura monto y concepto, revisa siete datos y autoriza. La app pone la cuenta origen, identifica la institución, valida saldo y límites y envía la orden. Salidas posibles: termina en la búsqueda por celular, cancelada, rechazada, abonada o devuelta.',
    'Four lanes: the merchant, the aggregator’s app, SPEI and the receiving participant. The merchant taps Transferencias (Transfers), chooses the recipient, enters the amount and payment description, reviews seven details and authorizes. The app fills in the source account, identifies the institution, validates balance and limits, and sends the order. Possible exits: it ends at the mobile number lookup, canceled, rejected, credited or returned.'],
  ['Comerciante', 'Merchant'], ['persona física ordenante', 'sole proprietor, sender'],
  ['App del agregador', 'Aggregator’s app'], ['la entidad', 'the Entity'],
  ['SPEI y Administrador', 'SPEI and Administrator'], ['Banco de México', 'Banco de México'],
  ['Participante receptor', 'Receiving participant'], ['banco del beneficiario', 'recipient’s bank'],
  ['Etapa y salida', 'Stage and exit'], ['dónde termina', 'where it ends'],
  ['Etapa 1', 'Stage 1'], ['Inicio', 'Start'],
  ['Etapa 2', 'Stage 2'], ['Ingreso de', 'Information'], ['información', 'entry'],
  ['Etapa 3', 'Stage 3'], ['Consistencia', 'Consistency'], ['e integridad', 'and integrity'],
  ['Etapa 4', 'Stage 4'], ['Notificación', 'Notification'],
  ['corrige sin', 'corrects without'], ['reiniciar', 'restarting'],
  ['No', 'No'], ['Sí', 'Yes'], ['Cancela', 'Cancels'],
  ['Toca «Transferencias»', 'Taps “Transferencias”'], ['en el inicio o al abrir sesión', 'on the main or sign-in screen'],
  ['Pone la cuenta origen', 'Fills in the source account'], ['si es única, sin preguntar', 'if there’s only one, no question'],
  ['Elige al beneficiario', 'Chooses the recipient'], ['Beneficiario', 'Recipient'],
  ['Identifica la institución', 'Identifies the institution'], ['la deriva o la consulta', 'derives it or looks it up'],
  ['Consulta a Dimo', 'Queries Dimo'], ['solo si es celular', 'only for a mobile number'],
  ['¿El celular', 'Is the number'], ['está en Dimo?', 'in Dimo?'],
  ['Captura monto y concepto', 'Enters amount, description'], ['Transferencia', 'Transfer'],
  ['Revisa los siete datos', 'Reviews the seven details'], ['Revisión', 'Review'],
  ['¿Todo', 'Is it all'], ['correcto?', 'correct?'],
  ['Valida saldo y límites', 'Validates balance and limits'], ['seguridad y regulación', 'security and regulation'],
  ['¿Pasa la', 'Does it pass'], ['validación?', 'validation?'],
  ['Autoriza con su factor', 'Authorizes with their factor'], ['si falla, reintenta', 'if it fails, retries'],
  ['Envía la orden', 'Sends the order'], ['Comprobante', 'Receipt'],
  ['Ve el estado', 'Sees the status'], ['folio, clave y CEP', 'number, key and CEP'],
  ['Liquida y emite el CEP', 'Settles and issues the CEP'], ['el CEP puede tardar', 'the CEP may take a while'],
  ['¿Existe la', 'Does the'], ['cuenta?', 'account exist?'],
  ['Reintegra el saldo', 'Restores the balance'], ['y avisa «Devuelta»', 'and reports “Returned”'],
  ['Termina', 'Ends'], ['ofrece CLABE', 'offers CLABE'],
  ['Cancelada', 'Canceled'], ['sin cargo', 'no charge'],
  ['Rechazada', 'Rejected'], ['con folio', 'with its number'],
  ['Abonada', 'Credited'], ['CEP listo o en camino', 'CEP ready or on its way'],
  ['Devuelta', 'Returned'], ['saldo reintegrado', 'balance restored'],
]);

function carrilesEn(svg) {
  const out = svg.replace(/(<(text|tspan|title|desc)\b[^>]*>)([^<]+)(<\/\2>)/g, (_, abre, _tag, texto, cierra) => {
    const en = CARRILES_EN.get(texto.trim());
    if (en === undefined) throw new Error(`Caso 00: falta la traducción del diagrama «${texto.trim()}» en src/pages/caso-00.mjs`);
    return abre + en + cierra;
  });
  // Ningún texto del diagrama se queda sin pasar por el diccionario (por ejemplo, texto mezclado con un tspan).
  const traducidos = new Set(CARRILES_EN.values());
  for (const m of out.matchAll(/>([^<>]*\S[^<>]*)</g)) {
    if (!traducidos.has(m[1].trim())) throw new Error(`Caso 00: el diagrama en inglés conserva «${m[1].trim()}»`);
  }
  return out;
}

// Fragmentos en español dentro del inglés: se marcan con lang para el lector de pantalla (WCAG 3.1.2).
const TRANSF = '“<span lang="es-MX">Transferencias</span>”';
const UNICUENTA = '<span lang="es-MX">Comercio Unicuenta</span>';
const AGREGADOR = '<span lang="es-MX">Agregador Bancario</span>';
const PODRA = '“<span lang="es-MX">podrá</span>”';
const DEBERA = '“<span lang="es-MX">deberá</span>”';
const DOF = '<span lang="es-MX">Diario Oficial de la Federación</span>';
const BDM = '<span lang="es-MX">Banco de México</span>';
const TITULO_GUIAS = '<span lang="es-MX">Guías para la homologación de la experiencia de usuario en transferencias electrónicas de fondos a través de dispositivos móviles</span>';

// Identificadores de la trazabilidad: requisito, criterio de aceptación, caso de prueba e historia de usuario.
const ID = { es: { ca: 'CA', cp: 'CP', hu: 'HU' }, en: { ca: 'AC', cp: 'TC', hu: 'US' } };

// Trazabilidad: fuente → requisito → criterio de aceptación → caso de prueba. Datos de prueba ficticios.
const TRAZA = [
  {
    id: 'R-01', tag: 'norma',
    es: {
      fuente: 'Guías v1.1, Etapa 1 (Inicio)',
      req: 'El acceso dice «Transferencias», está a la vista sin desplazar y siempre en el mismo lugar.',
      ca: 'Dado que abrí la app con sesión iniciada, cuando veo la pantalla principal, entonces «Transferencias» está visible sin desplazar y con ese texto exacto.',
      cp: 'Pantalla de 360 × 640 px. Verificar texto y posición en tres sesiones seguidas del comercio ficticio «Comercio Unicuenta».',
    },
    en: {
      fuente: 'Guidelines v1.1, Stage 1 (Start)',
      req: `The entry point reads ${TRANSF}, is visible without scrolling and is always in the same place.`,
      ca: `Given I opened the app while signed in, when I see the main screen, then ${TRANSF} is visible without scrolling and with that exact text.`,
      cp: `A 360 × 640 px screen. Check the text and position across three consecutive sessions of the fictional merchant “${UNICUENTA}”.`,
    },
  },
  {
    id: 'R-02', tag: 'norma',
    es: {
      fuente: 'Guías v1.1, Etapa 1 (Inicio)',
      req: 'Si «Transferencias» se toca en el inicio de sesión, primero se autentica y luego pasa directo a la captura.',
      ca: 'Dado que no he iniciado sesión, cuando toco «Transferencias», entonces me autentico y llego a la captura sin pasar por la pantalla principal.',
      cp: 'Autenticación válida y autenticación fallida con reintento. Esperado: Etapa 2 en ambos casos, nunca la pantalla principal.',
    },
    en: {
      fuente: 'Guidelines v1.1, Stage 1 (Start)',
      req: `If ${TRANSF} is tapped on the sign-in screen, the app authenticates first and then goes straight to entry.`,
      ca: `Given I haven’t signed in, when I tap ${TRANSF}, then I authenticate and reach the entry screen without going through the main screen.`,
      cp: 'Valid authentication and failed authentication with a retry. Expected: Stage 2 in both cases, never the main screen.',
    },
  },
  {
    id: 'R-03', tag: 'norma',
    es: {
      fuente: 'Guías v1.1, Etapa 3 (Revisión)',
      req: 'La revisión muestra los siete datos con su rótulo y permite corregir sin reiniciar.',
      ca: 'Dado que capturé beneficiario, monto y concepto, cuando corrijo el monto desde la revisión, entonces regreso a la revisión con lo demás intacto.',
      cp: 'Monto de $1,250.00 a $1,520.00. Esperado: beneficiario, cuenta enmascarada •••• 9038 y concepto sin cambio.',
    },
    en: {
      fuente: 'Guidelines v1.1, Stage 3 (Review)',
      req: 'The review shows the seven details with their labels and allows corrections without starting over.',
      ca: 'Given I entered the recipient, amount and payment description, when I correct the amount from the review, then I return to the review with everything else intact.',
      cp: 'Amount from $1,250.00 MXN to $1,520.00 MXN. Expected: recipient, masked account •••• 9038 and payment description unchanged.',
    },
  },
  {
    id: 'R-04', tag: 'norma',
    es: {
      fuente: 'Guías v1.1, Etapa 3 (Revisión)',
      req: 'La revisión tiene un elemento para cancelar.',
      ca: 'Dado que estoy en la revisión, cuando cancelo, entonces regreso al inicio y no sale dinero.',
      cp: 'Saldo de $31,409.11 antes y después. Esperado: sin folio de envío ni movimiento nuevo.',
    },
    en: {
      fuente: 'Guidelines v1.1, Stage 3 (Review)',
      req: 'The review has an element to cancel.',
      ca: 'Given I’m on the review screen, when I cancel, then I return to the start and no money leaves.',
      cp: 'A balance of $31,409.11 MXN before and after. Expected: no transfer confirmation number and no new transaction.',
    },
  },
  {
    id: 'R-05', tag: 'mia',
    es: {
      fuente: 'Guías v1.1, revisión de usuario, p. 25',
      req: 'La norma permite («podrá») señalar que el nombre del beneficiario no es validado por la Entidad. Mostrarlo completo solo con beneficiarios nuevos es decisión mía.',
      ca: 'Dado un beneficiario nuevo con nombre capturado por mí, cuando llego a la revisión, entonces veo el aviso completo; con un beneficiario guardado veo solo una marca discreta.',
      cp: 'Dos casos: beneficiario nuevo (aviso completo) y beneficiario guardado (marca discreta). Nunca un banner en cada revisión.',
    },
    en: {
      fuente: 'Guidelines v1.1, user review, p. 25',
      req: `The regulation allows (${PODRA}, may) indicating that the recipient’s name is not validated by the Entity. Showing it in full only for new recipients is my decision.`,
      ca: 'Given a new recipient whose name I entered myself, when I reach the review, then I see the full warning; with a saved recipient I see only a discreet marker.',
      cp: 'Two cases: new recipient (full warning) and saved recipient (discreet marker). Never a banner on every review.',
    },
  },
  {
    id: 'R-06', tag: 'norma',
    es: {
      fuente: 'Guías v1.1, Etapa 4 (Notificación), p. 28',
      req: 'La notificación muestra el folio en todos los escenarios.',
      ca: 'Dado cualquier resultado, cuando veo la notificación, entonces veo el folio.',
      cp: 'Tres recorridos simulados: enviada, rechazada sin fondos y en validación. Esperado: folio visible en los tres.',
    },
    en: {
      fuente: 'Guidelines v1.1, Stage 4 (Notification), p. 28',
      req: 'The notification shows the confirmation number in every scenario.',
      ca: 'Given any outcome, when I see the notification, then I see the confirmation number.',
      cp: 'Three simulated journeys: sent, rejected for insufficient funds and under validation. Expected: confirmation number visible in all three.',
    },
  },
  {
    id: 'R-07', tag: 'norma',
    es: {
      fuente: 'Guías v1.1, Etapa 4 (Notificación)',
      req: 'En la notificación de envío, el monto es el dato más visible.',
      ca: 'Dado que la transferencia se envió, cuando veo la notificación, entonces el monto es el texto de mayor jerarquía de la pantalla.',
      cp: 'Monto de $1,234.56. Esperado: ningún otro texto de mayor tamaño o peso.',
    },
    en: {
      fuente: 'Guidelines v1.1, Stage 4 (Notification)',
      req: 'In the sent notification, the amount is the most visible detail.',
      ca: 'Given the transfer was sent, when I see the notification, then the amount is the highest-hierarchy text on the screen.',
      cp: 'An amount of $1,234.56 MXN. Expected: no other text is larger or heavier.',
    },
  },
  {
    id: 'R-08', tag: 'mia',
    es: {
      fuente: 'Sin requisito: decisión de diseño',
      req: 'Si el CEP todavía no existe, decirlo en lugar de mostrar un vínculo que falla.',
      ca: 'Dado que el CEP no está listo, cuando veo la notificación, entonces leo cuándo estará disponible y no veo un vínculo roto.',
      cp: 'Recorrido «Comprobante pendiente». Esperado: texto de disponibilidad, sin vínculo activo.',
    },
    en: {
      fuente: 'No requirement: design decision',
      req: 'If the CEP doesn’t exist yet, say so instead of showing a link that fails.',
      ca: 'Given the CEP isn’t ready, when I see the notification, then I read when it will be available and I don’t see a broken link.',
      cp: 'The “Receipt pending” journey. Expected: availability text, no active link.',
    },
  },
  {
    id: 'R-09', tag: 'mia',
    es: {
      fuente: 'Sin requisito: decisión de diseño',
      req: 'Si el celular del beneficiario no está registrado en Dimo, ofrecer CLABE en lugar de terminar el flujo.',
      ca: 'Dado que capturé un celular que no está en Dimo, cuando el sistema responde, entonces puedo seguir con CLABE sin perder monto ni concepto.',
      cp: 'Recorrido «Celular no registrado». Esperado: opción de CLABE con monto y concepto conservados.',
    },
    en: {
      fuente: 'No requirement: design decision',
      req: 'If the recipient’s mobile number isn’t registered with Dimo, offer CLABE instead of ending the flow.',
      ca: 'Given I entered a mobile number that isn’t in Dimo, when the system responds, then I can continue with CLABE without losing the amount or the payment description.',
      cp: 'The “Mobile number not registered” journey. Expected: a CLABE option with the amount and payment description kept.',
    },
  },
];

const tagHtml = (tag, i) => (tag === 'norma'
  ? `<span class="tag norma">${i === 'en' ? 'Rule' : 'Norma'}</span>`
  : `<span class="tag mia">${i === 'en' ? 'My decision' : 'Decisión mía'}</span>`);

/** En cada sección, la parte del PRD que muestra y a quién le sirve. */
const partePrd = (parte, i) => `<p class="parte-prd"><span>${i === 'en' ? 'PRD part' : 'Parte del PRD'}: <b>${trCasos(i, parte)}</b></span>${loUsa(parte, i)}</p>`;

const filasTraza = (i) => TRAZA.map((r) => `<tr id="${r.id.toLowerCase()}">
  <td><span class="ca-id">${r.id}</span>${r[i].fuente}</td>
  <td>${r[i].req} ${tagHtml(r.tag, i)}</td>
  <td><span class="ca-id">${ID[i].ca}-${r.id.slice(2)}</span>${r[i].ca}</td>
  <td><span class="ca-id">${ID[i].cp}-${r.id.slice(2)}</span>${r[i].cp}</td>
</tr>`).join('\n');

// Una historia por necesidad, ligada a su etapa: cada etapa es una épica (estructura de mi plantilla de PRD).
const HISTORIAS = [
  { n: '01', reqs: ['R-01', 'R-02'],
    es: { etapa: '1. Inicio', quiero: 'encontrar «Transferencias» siempre en el mismo lugar', para: 'transferir sin buscar, haya iniciado sesión o no' },
    en: { etapa: '1. Start', quiero: `find ${TRANSF} always in the same place`, para: 'transfer without searching, whether I’m signed in or not' } },
  { n: '02', reqs: ['R-09'],
    es: { etapa: '2. Captura', quiero: 'elegir a quién transferir sin teclear de más', para: 'no perder el monto ni el concepto si un canal no responde' },
    en: { etapa: '2. Entry', quiero: 'choose who to transfer to without extra typing', para: 'keep the amount and payment description if a channel doesn’t respond' } },
  { n: '03', reqs: ['R-03', 'R-04', 'R-05'],
    es: { etapa: '3. Revisión', quiero: 'revisar los datos de mi transferencia antes de autorizarla', para: 'corregir un error sin empezar de nuevo y no mandar dinero a quien no es' },
    en: { etapa: '3. Review', quiero: 'review my transfer details before authorizing it', para: 'fix a mistake without starting over and avoid sending money to the wrong person' } },
  { n: '04', reqs: ['R-06', 'R-07', 'R-08'],
    es: { etapa: '4. Notificación', quiero: 'ver qué pasó con mi dinero, con su folio', para: 'comprobar la transferencia o rastrearla si algo falla' },
    en: { etapa: '4. Notification', quiero: 'see what happened to my money, with its confirmation number', para: 'verify the transfer or trace it if something fails' } },
];

const tarjetasHu = (i) => HISTORIAS.map((h) => {
  const x = h[i];
  const n = h.reqs.length;
  const historia = i === 'en'
    ? `As a <b>merchant</b>, I want to <b>${x.quiero}</b>, so I can <b>${x.para}</b>.`
    : `Como <b>comerciante</b>, quiero <b>${x.quiero}</b>, para <b>${x.para}</b>.`;
  const criterios = i === 'en' ? (n === 1 ? '1 criterion' : `${n} criteria`) : (n === 1 ? '1 criterio' : `${n} criterios`);
  return `<li class="hu-card">
      <p class="hu-k">${ID[i].hu}-${h.n} · ${i === 'en' ? 'Stage' : 'Etapa'} ${x.etapa}</p>
      <p>${historia}</p>
      <p class="hu-ca"><span>${criterios}</span>${h.reqs.map((r) => `<a href="#${r.toLowerCase()}">${ID[i].ca}-${r.slice(2)}</a>`).join('')}</p>
    </li>`;
}).join('\n    ');

// La cadena completa de un requisito, de la norma a la prueba: R-03.
const R3 = TRAZA.find((r) => r.id === 'R-03');
const caConVerbos = (i) => (i === 'en'
  ? R3.en.ca.replace(/^Given /, '<b>Given</b> ').replace(/, when /, ', <b>when</b> ').replace(/, then /, ', <b>then</b> ')
  : R3.es.ca.replace(/^Dado /, '<b>Dado</b> ').replace(/, cuando /, ', <b>cuando</b> ').replace(/, entonces /, ', <b>entonces</b> '));

const cuerpo = (i) => {
  const t = (es, en) => (i === 'en' ? en : es);
  const caso = i === 'en' ? CASOS['00'].en : CASOS['00'];
  const portfolio = destino(i, '/portfolio/');
  const NORMA = tagHtml('norma', i);
  const MIA = tagHtml('mia', i);
  const TOC = [
    ['resumen', t('Resumen ejecutivo', 'Executive summary')],
    ['como-empezo', t('El reto', 'The challenge')],
    ['prd', t('La norma, en un documento de requisitos', 'The regulation, as a requirements document')],
    ['laboratorio', t('Flujo, bocetos y casos de uso', 'Flow, wireframes and use cases'), [
      ['carriles', t('Diagrama de flujo', 'Flow diagram')],
      ['boceto', t('Bocetos', 'Wireframes')],
      ['captura', t('Reglas de cada campo', 'Field rules')],
      ['recorridos', t('Casos de uso', 'Use cases')],
    ]],
    ['historias', t('Historias de usuario', 'User stories'), [
      ['trazabilidad', t('Matriz de trazabilidad', 'Traceability matrix')],
    ]],
    ['datos', t('Lo que dijeron los datos', 'What the data said')],
    ['norma-decision', t('Norma contra decisión mía', 'Regulation versus my decision')],
    ['impacto', t('Impacto y qué haría distinto', 'Impact and what I’d do differently')],
    ['riesgo', t('Riesgo regulatorio', 'Regulatory risk')],
    ['convenciones', t('Convenciones y fuentes', 'Conventions and sources')],
  ];
  return `
<div class="wrap">
<a class="back" href="${portfolio.href}">${t('Volver al portfolio', 'Back to the portfolio')}</a>
<header class="case-head">
  ${encabezadoPagina('00', i)}
  <h1 class="display">${caso.titulo}</h1>
  <p class="dek">${t(
    'Rediseño del flujo de transferencias móviles adaptado a las Guías de Banco de México, obligatorias el 14 de diciembre de 2026. Construido sobre 670 transferencias simuladas, con cada decisión de diseño separada de cada requisito y cada requisito rastreado hasta el caso de prueba que lo verifica.',
    `A redesign of the mobile transfer flow adapted to ${BDM}’s Guidelines, mandatory on December 14, 2026. Built on 670 simulated transfers, with every design decision kept apart from every requirement, and every requirement traced to the test case that verifies it.`)}</p>
  <dl class="facts">
    ${hechosEtiquetas('00', i)}
    <div><dt>${t('Tipo de caso', 'Case type')}</dt><dd>${t('Propuesta de autor con datos simulados', 'Author proposal with simulated data')}</dd></div>
    <div><dt>${t('Norma', 'Regulation')}</dt><dd>${conf('guias-version', t('Guías v1.1 de Banco de México', `${BDM}’s Guidelines v1.1`))}</dd></div>
    <div><dt>${t('Publicadas', 'Published')}</dt><dd>${conf('guias-fecha', t('28 de agosto de 2026', 'August 28, 2026'))}</dd></div>
    <div><dt>${t('Obligatorias', 'Mandatory')}</dt><dd>${t('14 de diciembre de 2026', 'December 14, 2026')}</dd></div>
    <div><dt>${t('Verificadas', 'Verified')}</dt><dd>${conf('guias-verificacion', t('16 de noviembre de 2026', 'November 16, 2026'))}</dd></div>
    <div><dt>${t('Datos', 'Data')}</dt><dd>${t('670 transferencias simuladas en 19 meses', '670 simulated transfers over 19 months')}</dd></div>
    <div><dt>${t('Mi rol', 'My role')}</dt><dd>${t('Investigación, producto, flujo, modelo de datos y prototipo', 'Research, product, flow, data model and prototype')}</dd></div>
  </dl>
  ${t('<p class="en-link" lang="en"><a href="#summary-en">English summary</a></p>\n', '')}</header>

<div class="case-body">
  ${indiceCaso(TOC, i)}
<div class="case-main">

<section class="block" id="resumen" aria-labelledby="h-resumen">
  <h2 class="h2" id="h-resumen">${t('Resumen ejecutivo', 'Executive summary')}</h2>
  <div class="resumen">
    <div><h3>${t('El problema', 'The problem')}</h3><p>${t(
      'Las Guías obligan a los participantes del SPEI, directos e indirectos, a homologar su flujo de transferencias móviles en cuatro etapas. La pregunta no era cómo cumplir: era dónde termina la norma y dónde empieza el diseño.',
      `The Guidelines require SPEI participants (SPEI is Mexico’s interbank payment system, run by ${BDM}), direct and indirect, to standardize their mobile transfer flow in four stages. The question wasn’t how to comply: it was where the regulation ends and design begins.`)}</p></div>
    <div><h3>${t('Lo que hice', 'What I did')}</h3><p>${t(
      'Leí la fuente y no la nota de prensa, la convertí en un documento de requisitos de producto (PRD), probé el flujo con diagramas, bocetos y casos de uso antes de escribir una sola historia y separé en cada pantalla lo que pide la norma de lo que decidí yo.',
      'I read the source, not the press release, and turned it into a product requirements document (PRD). I tested the flow with diagrams, wireframes and use cases before writing a single story, and on every screen I separated what the regulation asks for from what I decided.')}</p></div>
    <div><h3>${t('Lo que encontré', 'What I found')}</h3><p>${t(
      'La pantalla de revisión atrapa errores solo donde hay riesgo: quien teclea la cuenta corrige cuatro veces más que quien usa un guardado. Y el aviso de «nombre no validado», que la norma permite, aparecería en 9 de cada 10 revisiones.',
      'The review screen catches errors only where the risk is: people who type the account correct four times more often than people who use a saved one. And the “name not validated” warning, which the regulation allows, would appear in 9 out of 10 reviews.')}</p></div>
    <div><h3>${t('Lo que decidí', 'What I decided')}</h3><p>${t(
      'Usar ese aviso con medida, ofrecer CLABE cuando Dimo corta el flujo, decir que el CEP todavía no existe en lugar de mostrar un vínculo roto y convertir dos requisitos en reglas que el sistema verifica solo.',
      'To use that warning sparingly, to offer CLABE (the standardized bank account number) when Dimo (the transfer-by-mobile-number lookup) cuts the flow short, to say the CEP (Banxico’s electronic payment receipt) doesn’t exist yet instead of showing a broken link, and to turn two requirements into rules the system checks on its own.')}</p></div>
  </div>
  <div class="cifras" role="list">
    <div role="listitem"><b class="num" data-contar>670</b><span>${t('transferencias instruidas en 19 meses', 'transfers initiated over 19 months')}</span></div>
    <div role="listitem"><b class="num" data-contar>${t('94.6 %', '94.6%')}</b><span>${t('llegan al final del flujo', 'reach the end of the flow')}</span></div>
    <div role="listitem"><b class="num" data-contar>4.3×</b><span>${t('más correcciones al teclear la cuenta que al usar un guardado (15.5 % contra 3.6 %)', 'more corrections when typing the account than when using a saved one (15.5% vs. 3.6%)')}</span></div>
    <div role="listitem"><b class="num" data-contar>${t('91.9 %', '91.9%')}</b><span>${t('de las revisiones mostrarían el aviso de nombre no validado', 'of reviews would show the name-not-validated warning')}</span></div>
    <div role="listitem"><b class="num" data-contar>${t('13.1 %', '13.1%')}</b><span>${t('mostraron el vínculo al CEP antes de que existiera', 'showed the CEP link before the CEP existed')}</span></div>
  </div>
  ${notaSimulado(i)}
  <div class="callout"><p>${t(
    `<b>Regla de honestidad del caso.</b> Lo que lleva la etiqueta ${NORMA} está en el texto de las Guías v1.1. Lo que lleva ${MIA} es interpretación de diseño: la norma no la pide y no la prohíbe. Presentar una decisión propia como requisito legal es la forma más rápida de perder la confianza de un equipo de cumplimiento.`,
    `<b>This case’s honesty rule.</b> Anything labeled ${NORMA} is in the text of the Guidelines v1.1. Anything labeled ${MIA} is design interpretation: the regulation neither requires nor prohibits it. Presenting your own decision as a legal requirement is the fastest way to lose a compliance team’s trust.`)}</p></div>
${t(`  <section aria-labelledby="h-en" class="en-summary" id="summary-en" lang="en" data-sin-par>
    <h3 id="h-en">English summary</h3>
    <p>Banco de México's user experience guidelines for mobile transfers (v1.1) make one four-stage flow mandatory for every SPEI participant on December 14, 2026. I mapped each requirement to a screen, built the flow on 670 simulated transfers from a fictional payment aggregator, and labeled every element as either regulation or my own design decision. Every requirement is traced to an acceptance criterion and a test case. The mandatory review screen catches errors only where the risk is: people who type the account correct four times more often than people who pick a saved payee. An optional “name not validated” warning would appear in 9 of 10 reviews, so I show it in full only for new payees.</p>
  </section>
`, '')}</section>

<section class="block capitulo" id="como-empezo" aria-labelledby="h-empezo">
  <p class="cap-k">${t('El reto', 'The challenge')}</p>
  <h2 class="h2" id="h-empezo">${t('Una fecha, cuatro etapas y ninguna excepción', 'One date, four stages and no exceptions')}</h2>
  <div class="prose cap-prose">
    <p>${t(
      'El 17 de junio de 2026, el Diario Oficial de la Federación publicó dos circulares de Banco de México. Las dos apuntan al mismo documento, las Guías para homologar la experiencia de transferir desde el celular, y le ponen fecha: el 14 de diciembre de 2026, cada participante del SPEI debe ofrecer el mismo flujo de cuatro etapas.',
      `On June 17, 2026, the ${DOF} (DOF, Mexico’s official gazette) published two ${BDM} circulars. Both point to the same document, the Guidelines for standardizing the experience of transferring from a mobile phone (<i>${TITULO_GUIAS}</i>), and set a date: by December 14, 2026, every SPEI participant must offer the same four-stage flow.`)}</p>
    <p>${t(
      'La pregunta fácil era cómo cumplir. La difícil, dónde termina la norma y dónde empieza el diseño. Para responderla no empecé por las pantallas: empecé por un documento que todo el equipo pudiera leer igual.',
      'The easy question was how to comply. The hard one was where the regulation ends and design begins. To answer it I didn’t start with screens: I started with a document the whole team could read the same way.')}</p>
  </div>
  ${pend('caso01-como-empezo', t(
    'Tu versión de cómo empezó: por qué elegiste este caso. Vive en tu caso completo de «UXR Portfolio»; súbelo y lo integro a este capítulo.',
    'Your version of how it started: why you chose this case. It lives in your full case study in “UXR Portfolio”; upload it and I’ll work it into this chapter.'), { lang: i })}
</section>

<section class="block capitulo" id="prd" aria-labelledby="h-prd">
  <p class="cap-k">${t('La norma, en un documento de requisitos', 'The regulation, as a requirements document')}</p>
  <h2 class="h2" id="h-prd">${t('Antes de dibujar una pantalla, un documento que seis personas leen igual', 'Before drawing a screen, a document six people read the same way')}</h2>
  <p class="intro">${t('Convertí las Guías en un PRD con mi plantilla. Empieza con cinco preguntas que cualquiera responde en un minuto.', 'I turned the Guidelines into a PRD with my template. It starts with five questions anyone can answer in a minute.')}</p>
  <dl class="cinco">
    <div><dt>${t('Qué es', 'What it is')}</dt><dd>${t('El flujo para transferir por SPEI desde la app del Agregador Bancario, rediseñado y adaptado a las Guías.', `The flow for transferring via SPEI from the ${AGREGADOR} app, redesigned and adapted to the Guidelines.`)}</dd></div>
    <div><dt>${t('Para quién', 'Who it’s for')}</dt><dd>${t('Comerciantes persona física que transfieren desde su celular, como el ficticio «Comercio Unicuenta».', `Sole-proprietor merchants who transfer from their phones, like the fictional “${UNICUENTA}”.`)}</dd></div>
    <div><dt>${t('Qué problema resuelve', 'What problem it solves')}</dt><dd>${t('Cumplir a tiempo un flujo obligatorio sin sumar pasos que nadie lee ni avisos que se vuelven ruido.', 'Meeting a mandatory flow on time without adding steps nobody reads or warnings that turn into noise.')}</dd></div>
    <div><dt>${t('Cómo funciona', 'How it works')}</dt><dd><ol class="cinco-pasos">${CASOS['00'].etapas.map((e) => `<li>${trCasos(i, e)}</li>`).join('')}</ol></dd></div>
    <div><dt>${t('Qué valor aporta', 'What value it brings')}</dt><dd>${t('A la comerciante, no mandar dinero a quien no es. Al agregador, cumplir con evidencia. Al equipo, una sola fuente de verdad.', 'For the merchant, not sending money to the wrong person. For the aggregator, compliance with evidence. For the team, a single source of truth.')}</dd></div>
  </dl>
  <h3 class="h3b">${t('Un PRD, seis lectores', 'One PRD, six readers')}</h3>
  <p class="cap-p">${t('Cada rol entra por su puerta y encuentra lo que necesita para decidir, construir o probar, sin leer lo de los demás.', 'Each role comes in through its own door and finds what it needs to decide, build or test, without reading everyone else’s part.')}</p>
  <ul class="lectores">
    <li><b>${t('Negocio', 'Business')}</b><span>${t('El resumen ejecutivo: qué es, qué valor aporta y qué falta decidir.', 'The executive summary: what it is, what value it brings and what is still to be decided.')}</span></li>
    <li><b>Product Owner</b><span>${t('Los diagramas de flujo y las épicas: qué hace cada etapa y cuándo está terminada.', 'The flow diagrams and the epics: what each stage does and when it’s done.')}</span></li>
    <li><b>Tech Lead</b><span>${t('Las historias de usuario: qué construye cada equipo y qué falta validar.', 'The user stories: what each team builds and what still needs validating.')}</span></li>
    <li><b>UI Designer</b><span>${t('Los bocetos: cada pantalla, cómo se comporta y qué dice.', 'The wireframes: each screen, how it behaves and what it says.')}</span></li>
    <li><b>${t('Desarrollo', 'Development')}</b><span>${t('Las reglas de cada campo y del sistema: cómo responde cada pantalla en cada caso.', 'The field and system rules: how each screen responds in each case.')}</span></li>
    <li><b>QA</b><span>${t('Los casos de uso: qué probar y cómo saber que pasó.', 'The use cases: what to test and how to know it passed.')}</span></li>
  </ul>
  <h3 class="h3b">${t('Alcance: cada etapa de la norma es una épica', 'Scope: each stage of the regulation is an epic')}</h3>
  <ul class="moscow">
    <li><span class="m must">Must</span><span>${t('Las cuatro etapas con lo que la norma exige: «Transferencias» siempre a la vista, los siete datos en la revisión y el folio en cada resultado.', `The four stages with what the regulation requires: ${TRANSF} always in view, the seven details on the review screen and the confirmation number in every outcome.`)}</span></li>
    <li><span class="m should">Should</span><span>${t('El aviso de nombre no validado, con medida: completo solo con beneficiarios nuevos.', 'The name-not-validated warning, used sparingly: in full only for new recipients.')}</span></li>
    <li><span class="m could">Could</span><span>${t('El nombre validado cuando el canal lo devuelve, como Dimo con celular.', 'The validated name when the channel returns it, as Dimo does with mobile numbers.')}</span></li>
    <li><span class="m wont">Won't</span><span>${t('El flujo del tarjetahabiente: la sección de alcance de las Guías no lo cubre en este movimiento.', 'The cardholder flow: the Guidelines’ scope section doesn’t cover it for this type of transaction.')}</span></li>
  </ul>
</section>

<section class="block capitulo" id="laboratorio" aria-labelledby="h-lab">
  <p class="cap-k">${t('Flujo, bocetos y casos de uso', 'Flow, wireframes and use cases')}</p>
  <h2 class="h2" id="h-lab">${t('Ver el flujo funcionando antes de escribir una sola historia', 'Seeing the flow work before writing a single story')}</h2>
  <p class="intro">${t(
    'Cada etapa del PRD se prueba con tres vistas del mismo recorrido, conectadas: el diagrama de flujo, el boceto y los casos de uso. Al elegir un caso, el flujo marca el camino, el boceto muestra la pantalla de cada paso y el caso dice qué debe pasar. Así se discute sobre algo que funciona, no sobre un párrafo.',
    'Each stage of the PRD is tested with three connected views of the same journey: the flow diagram, the wireframe and the use cases. Pick a case and the flow highlights the path, the wireframe shows the screen for each step and the case says what must happen. That way the discussion is about something that works, not about a paragraph.')}</p>
  <figure class="lab-mini">
    <div class="lab-col">
      <p class="lab-k" id="lab-flujo">${t('Flujo', 'Flow')}</p>
      <ol class="lab-flujo" aria-labelledby="lab-flujo">
        <li>${t('Toca «Transferencias»', `Taps ${TRANSF}`)}</li>
        <li>${t('Elige o captura al beneficiario y el monto', 'Chooses or enters the recipient and the amount')}</li>
        <li class="dec">${t('¿El celular está en Dimo?', 'Is the mobile number in Dimo?')}</li>
        <li>${t('Revisa los siete datos', 'Reviews the seven details')}</li>
        <li class="dec">${t('¿Autoriza con su factor?', 'Do they authorize with their factor?')}</li>
        <li class="fin">${t('Ve el resultado con su folio', 'Sees the outcome with its confirmation number')}</li>
      </ol>
    </div>
    <div class="lab-col lab-centro" aria-hidden="true">
      <p class="lab-k">${t('Boceto', 'Wireframe')}</p>
      <div class="lab-tel"><i class="t"></i><i class="g"></i><i></i><i class="c"></i><b></b><i class="c"></i></div>
    </div>
    <div class="lab-col">
      <p class="lab-k" id="lab-casos">${t('Casos de uso', 'Use cases')}</p>
      <ul class="lab-casos" aria-labelledby="lab-casos">
        <li><span class="k ok" aria-hidden="true"></span><span>${t('Enviada<small>Camino feliz</small>', 'Sent<small>Happy path</small>')}</span></li>
        <li><span class="k err" aria-hidden="true"></span><span>${t('Corrige en la revisión<small>Error recuperable</small>', 'Corrects on the review screen<small>Recoverable error</small>')}</span></li>
        <li><span class="k alt" aria-hidden="true"></span><span>${t('Celular no registrado en Dimo<small>Ruta alterna: sigue con CLABE</small>', 'Mobile number not registered in Dimo<small>Alternate path: continues with CLABE</small>')}</span></li>
        <li><span class="k alt" aria-hidden="true"></span><span>${t('Comprobante pendiente<small>Ruta alterna: dice cuándo estará</small>', 'Receipt pending<small>Alternate path: says when it will be ready</small>')}</span></li>
        <li><span class="k fin" aria-hidden="true"></span><span>${t('Rechazada o cancelada<small>Salida del recorrido</small>', 'Rejected or canceled<small>Exit from the journey</small>')}</span></li>
      </ul>
    </div>
    <figcaption>${t('Una etapa en tres vistas: quién actúa y qué decide, qué ve en cada paso y qué debe pasar en cada camino.', 'One stage in three views: who acts and what they decide, what they see at each step and what must happen on each path.')}</figcaption>
  </figure>

<section class="sub" id="carriles" aria-labelledby="h-carriles">
  <h3 class="h3c" id="h-carriles">${t('Quién actúa y qué decide', 'Who acts and what they decide')}</h3>
  ${partePrd('Diagramas de flujo', i)}
  <p class="intro">${t('Cuatro carriles: la comerciante, la app del agregador, el SPEI y el participante receptor. Cada salida del recorrido termina en un círculo.', 'Four lanes: the merchant, the aggregator’s app, SPEI and the receiving participant. Every exit from the journey ends in a circle.')}</p>
  <ul aria-label="${t('Cómo leer el diagrama', 'How to read the diagram')}" class="legend">
    <li><span class="lg"></span>${t('Paso de una persona', 'A person’s step')}</li>
    <li><span class="lg sys"></span>${t('Paso del sistema', 'A system step')}</li>
    <li><span class="lg cond"></span>${t('Solo en ciertos casos', 'Only in certain cases')}</li>
    <li><span class="lg dec"></span>${t('Decisión', 'Decision')}</li>
    <li><span class="lg exit"></span>${t('Salida del recorrido', 'Exit from the journey')}</li>
    <li><span class="lg chip"></span>${t('Grupo de campos', 'Field group')}</li>
  </ul>
  <div aria-label="${t('Diagrama de carriles, desplazable', 'Swimlane diagram, scrollable')}" class="scroll-x" role="region" tabindex="0">
${t(carriles, carrilesEn(carriles))}
  </div>
  <p class="scroll-hint">${t('Desliza el diagrama hacia los lados para verlo completo.', 'Swipe the diagram sideways to see all of it.')}</p>
  <p class="boceto-foot">${t('Los grupos de campos del diagrama se detallan en <a href="#captura">Qué se captura y quién lo llena</a>.', 'The diagram’s field groups are detailed in <a href="#captura">What gets entered and who fills it in</a>.')}</p>
</section>

<section class="sub" id="boceto" aria-labelledby="h-boceto">
  <h3 class="h3c" id="h-boceto">${t('El boceto de la Etapa 1', 'The Stage 1 wireframe')}</h3>
  ${partePrd('Bocetos', i)}
  <p class="intro">${t('Boceto de baja fidelidad de la Etapa 1. Cada número explica si el elemento lo exige la norma o lo decidí yo.', 'A low-fidelity wireframe of Stage 1. Each number explains whether the regulation requires the element or I decided it.')}</p>
  <div class="stage-area">
    <ol aria-label="${t('Etapas del flujo', 'Stages of the flow')}" class="flowstrip">
      <li><span class="fs-step" aria-current="step"><b>${t('1. Inicio', '1. Start')}</b><span>${t('Toca «Transferencias»', `Taps ${TRANSF}`)}</span></span><p class="fs-sys">${t('Sistema: si viene del inicio de sesión, primero autentica', 'System: if coming from sign-in, it authenticates first')}</p></li>
      <li><span class="fs-step"><b>${t('2. Captura', '2. Entry')}</b><span>${t('Ordenante, beneficiario y transferencia', 'Sender, recipient and transfer')}</span></span><p class="fs-sys">${t('Sistema: pone la cuenta origen y resuelve la institución', 'System: fills in the source account and resolves the institution')}</p></li>
      <li><span class="fs-step"><b>${t('3. Revisión', '3. Review')}</b><span>${t('Siete datos; corrige o cancela', 'Seven details; corrects or cancels')}</span></span><p class="fs-sys">${t('Sistema: valida saldo, límites y seguridad; pide el factor', 'System: validates balance, limits and security; asks for the factor')}</p></li>
      <li><span class="fs-step"><b>${t('4. Notificación', '4. Notification')}</b><span>${t('Estado, folio y comprobante', 'Status, confirmation number and receipt')}</span></span></li>
      <li class="fs-end">${t('Termina en: <b>Abonada</b>', 'Ends in: <b>Credited</b>')}</li>
    </ol>
    <div class="phone" role="img" aria-label="${t('Boceto de la pantalla principal de la app: saldo disponible, botón Transferencias, botón Cobrar con QR y botón Movimientos.', 'Wireframe of the app’s main screen: available balance, the Transferencias (Transfers) button, a Collect with QR button and an Activity button.')}">
      <div class="ph-bar"><span>15:23</span><span>${t('Agregador', 'Aggregator')}</span></div>
      <div class="wf">
        <div class="ph-top"><b>${t('Comercio Unicuenta', UNICUENTA)}</b><span class="ph-step">${t('1 de 4', '1 of 4')}</span></div>
        <div class="wf-box"><span aria-hidden="true" class="pin mia">1</span><span class="wf-k">${t('Saldo disponible', 'Available balance')}</span><span class="wf-big">$31,409.11</span><span class="wf-k mt">${t('Cuenta', 'Account')} •••• 9038</span></div>
        <div class="wf-btn pri"><span aria-hidden="true" class="pin norma">2</span>${t('Transferencias', '<span lang="es-MX">Transferencias</span>')}</div>
        <div class="wf-btn"><span aria-hidden="true" class="pin mia">3</span>${t('Cobrar con QR', 'Collect with QR')}</div>
        <div class="wf-btn">${t('Movimientos', 'Activity')}</div>
        <p class="wf-small"><span aria-hidden="true" class="pin norma">4</span>${t('El acceso no cambia de lugar entre sesiones.', 'The entry point doesn’t move between sessions.')}</p>
      </div>
    </div>
    <div>
      <p class="annots-h" id="annots-h">${t('Qué explica cada número', 'What each number explains')}</p>
      <ol aria-labelledby="annots-h" class="annots">
        <li><span aria-hidden="true" class="an-n mia">1</span><div>${MIA}${t('El saldo va antes del botón: la decisión de transferir empieza en saber cuánto hay. La Guía lo permite; no lo obliga.<small>Control percibido, Ajzen</small>', 'The balance comes before the button: the decision to transfer starts with knowing how much there is. The Guidelines allow it; they don’t require it.<small>Perceived control, Ajzen</small>')}</div></li>
        <li><span aria-hidden="true" class="an-n norma">2</span><div>${NORMA}${t('El acceso dice «Transferencias», está a la vista sin desplazar y siempre en el mismo lugar.<small>Guías v1.1, Etapa 1 y principio de usabilidad</small>', `The entry point reads ${TRANSF} (Transfers), is visible without scrolling and is always in the same place.<small>Guidelines v1.1, Stage 1, and a usability principle</small>`)}</div></li>
        <li><span aria-hidden="true" class="an-n mia">3</span><div>${MIA}${t('Un solo punto de entrada. La Guía permite más; varios caminos son flexibilidad para quien ya sabe y carga para quien no.<small>COGA, W3C</small>', 'A single entry point. The Guidelines allow more; several paths are flexibility for people who already know and a burden for people who don’t.<small>COGA, W3C</small>')}</div></li>
        <li><span aria-hidden="true" class="an-n norma">4</span><div>${NORMA}${t('Si «Transferencias» se toca en la pantalla de inicio de sesión, primero se autentica y luego pasa directo a la captura.<small>Guías v1.1, Etapa 1</small>', `If ${TRANSF} is tapped on the sign-in screen, the app authenticates first and then goes straight to entry.<small>Guidelines v1.1, Stage 1</small>`)}</div></li>
      </ol>
    </div>
  </div>
  ${pend('caso01-etapas-2-4', t(
    'Bocetos de las Etapas 2 a 4 y el controlador de recorridos (siete recorridos posibles). Los tengo como diseño en tu sistema; falta el texto de cada anotación de tu caso completo.',
    'Wireframes for Stages 2 to 4 and the journey controller (seven possible journeys). I have them as designs in your system; the text of each annotation from your full case study is still missing.'), { lang: i })}
</section>

<section class="sub" id="captura" aria-labelledby="h-captura">
  <h3 class="h3c" id="h-captura">${t('Campos y reglas: qué se captura y quién lo llena', 'Fields and rules: what gets entered and who fills it in')}</h3>
  ${partePrd('Reglas de cada campo', i)}
  <p class="intro">${t('Lo que la persona escribe es carga y riesgo de error; lo que el sistema llena solo, no. Lo bloqueado no se puede editar.', 'What the person types is effort and a chance for error; what the system fills in on its own isn’t. Locked fields can’t be edited.')}</p>
  <div class="matriz-wrap" role="region" aria-label="${t('Matriz de captura, desplazable', 'Entry matrix, scrollable')}" tabindex="0">
    <table class="matriz">
      <caption class="vh">${t('Qué datos captura la persona y cuáles llena el sistema, según si son obligatorios', 'Which details the person enters and which the system fills in, by whether they are required')}</caption>
      <thead><tr><th scope="col">${t('Requisito / llenado', 'Requirement / filled in by')}</th><th scope="col">${t('La persona', 'The person')}</th><th scope="col">${t('El sistema, editable', 'The system, editable')}</th><th scope="col">${t('El sistema, bloqueado', 'The system, locked')}</th></tr></thead>
      <tbody>
        <tr><th scope="row">${t('Obligatorio<small>no se envía sin él</small>', 'Required<small>can’t be sent without it</small>')}</th>
          <td><span class="mchip">${t('Identificador del beneficiario', 'Recipient identifier')}</span><span class="mchip">${t('Monto', 'Amount')}</span><span class="mchip">${t('Confirmación en la revisión', 'Confirmation on the review screen')}</span><span class="mchip">${t('Factor de autenticación', 'Authentication factor')}</span></td>
          <td><span class="mchip edit">${t('Cuenta origen: única, se pone sola', 'Source account: only one, filled in automatically')}</span></td>
          <td><span class="mchip lock">${t('Institución con CLABE o celular', 'Institution, with CLABE or mobile number')}</span><span class="mchip lock">${t('Folio', 'Confirmation number')}</span><span class="mchip lock">${t('Clave de rastreo', 'Tracking key')}</span><span class="mchip lock">${t('Estampa de tiempo', 'Timestamp')}</span><span class="mchip lock">${t('Vínculo al CEP', 'CEP link')}</span></td></tr>
        <tr><th scope="row">${t('Según el caso<small>depende del identificador</small>', 'Depends on the case<small>depends on the identifier</small>')}</th>
          <td><span class="mchip">${t('Nombre del beneficiario, al guardar', 'Recipient’s name, when saving')}</span></td>
          <td><span class="mchip edit">${t('Institución con tarjeta', 'Institution, with a card')}</span></td>
          <td><span class="mchip lock">${t('Nombre enmascarado que devuelve Dimo', 'Masked name returned by Dimo')}</span></td></tr>
        <tr><th scope="row">${t('Opcional para la persona<small>la entidad puede completarlo</small>', 'Optional for the person<small>the Entity may fill it in</small>')}</th>
          <td>—</td>
          <td><span class="mchip edit">${t('Concepto del pago', 'Payment description')}</span><span class="mchip edit">${t('Referencia numérica', 'Numeric reference')}</span></td>
          <td>—</td></tr>
      </tbody>
    </table>
  </div>
</section>

<section class="sub" id="recorridos" aria-labelledby="h-recorridos">
  <h3 class="h3c" id="h-recorridos">${t('Casos de uso: cómo puede terminar', 'Use cases: how it can end')}</h3>
  ${partePrd('Casos de uso', i)}
  <p class="intro">${t('Cada salida tiene su pantalla y lo que la norma exige mostrar en ella.', 'Each exit has its own screen and what the regulation requires it to show.')}</p>
  <div class="tabla-wrap" role="region" aria-label="${t('Salidas del recorrido, desplazable', 'Journey exits, scrollable')}" tabindex="0">
    <table class="tabla">
      <thead><tr><th scope="col">${t('Salida', 'Exit')}</th><th scope="col">${t('Cuándo', 'When')}</th><th scope="col">${t('Qué ve la persona', 'What the person sees')}</th><th scope="col">${t('Exige', 'Required')}</th></tr></thead>
      <tbody>
        <tr><td>${t('Enviada', 'Sent')}</td><td>${t('La validación pasa y el factor de autenticación es válido.', 'Validation passes and the authentication factor is valid.')}</td><td>${t('«¡Transferencia enviada!» con el monto como dato más visible.', '“Transfer sent!” with the amount as the most visible detail.')}</td><td>${t('Estampa de tiempo, monto, concepto, cuenta origen con últimos 4 dígitos, cuenta y participante del beneficiario, beneficiario o «No disponible», referencia, clave de rastreo, folio y vínculo al CEP.', 'Timestamp, amount, payment description, source account with its last 4 digits, the recipient’s account and participant, the recipient or “Not available”, reference, tracking key, confirmation number and CEP link.')} ${NORMA}</td></tr>
        <tr><td>${t('En validación', 'Under validation')}</td><td>${t('La entidad necesita verificar algo más antes de enviar.', 'The Entity needs to verify something else before sending.')}</td><td>${t('«Transferencia en validación», con la causa y el tiempo máximo.', '“Transfer under validation”, with the cause and the maximum time.')}</td><td>${t('Folio. Las Guías sugieren decir causa y tiempo máximo.', 'Confirmation number. The Guidelines suggest stating the cause and the maximum time.')} ${NORMA} ${t('No ocurre en el simulador.', 'It doesn’t occur in the simulator.')}</td></tr>
        <tr><td>${t('Rechazada', 'Rejected')}</td><td>${t('La validación no pasa: saldo, límites, seguridad o participante no disponible.', 'Validation fails: balance, limits, security or an unavailable participant.')}</td><td>${t('«Transferencia rechazada» y el motivo, dicho con precisión.', '“Transfer rejected” and the reason, stated precisely.')}</td><td>${t('Folio en todos los escenarios, p. 28.', 'Confirmation number in every scenario, p. 28.')} ${NORMA}</td></tr>
        <tr><td>${t('Cancelada', 'Canceled')}</td><td>${t('La persona cancela en la revisión.', 'The person cancels on the review screen.')}</td><td>${t('Regresa al inicio y no sale dinero.', 'They return to the start and no money leaves.')}</td><td>${t('Un elemento para cancelar en la revisión.', 'An element to cancel on the review screen.')} ${NORMA}</td></tr>
      </tbody>
    </table>
  </div>
</section>
</section>

<section class="block capitulo" id="historias" aria-labelledby="h-hist">
  <p class="cap-k">${t('Historias de usuario', 'User stories')}</p>
  <h2 class="h2" id="h-hist">${t('De cada caso, una historia. De cada historia, sus criterios. De cada criterio, su prueba.', 'From each case, a story. From each story, its criteria. From each criterion, its test.')}</h2>
  ${partePrd('Historias de usuario', i)}
  <p class="intro">${t(
    'Con el flujo, los bocetos y los casos de uso probados, las historias casi se escriben solas: una por necesidad, ligada a su etapa. Cada criterio de aceptación dice qué caso de uso lo demuestra, y si no tiene caso, se prueba aparte. Este es el recorrido completo de un requisito.',
    'With the flow, wireframes and use cases tested, the stories almost write themselves: one per need, tied to its stage. Each acceptance criterion says which use case demonstrates it, and if it has none, it’s tested separately. This is the complete journey of one requirement.')}</p>
  <ol class="cadena" aria-label="${t('Recorrido de un requisito, de la norma a la prueba', 'Journey of a requirement, from regulation to test')}">
    <li class="eslabon"><p class="esl-k">${NORMA} ${R3[i].fuente}</p><p>${R3[i].req}</p></li>
    <li class="eslabon"><p class="esl-k">${t('Historia', 'Story')} · ${ID[i].hu}-03</p><p>${t(
      'Como <b>comerciante persona física</b> que transfiere desde la app del agregador, quiero <b>revisar los datos de mi transferencia antes de autorizarla</b>, para <b>corregir un error sin empezar de nuevo y no mandar dinero a quien no es</b>.',
      'As a <b>sole-proprietor merchant</b> transferring from the aggregator’s app, I want to <b>review my transfer details before authorizing it</b>, so I can <b>fix a mistake without starting over and avoid sending money to the wrong person</b>.')}</p></li>
    <li class="eslabon"><p class="esl-k">${t('Criterio de aceptación', 'Acceptance criterion')} · ${ID[i].ca}-03</p><p>${caConVerbos(i)}</p></li>
    <li class="eslabon"><p class="esl-k">${t('Caso de uso', 'Use case')}</p><p>${t('«Corrige en la revisión»: error recuperable, prioridad', '“Corrects on the review screen”: recoverable error, priority')} <span class="m must">Must</span></p></li>
    <li class="eslabon"><p class="esl-k">${t('Caso de prueba', 'Test case')} · ${ID[i].cp}-03</p><p>${R3[i].cp}</p></li>
  </ol>
  <h3 class="h3b">${t('Una historia por etapa', 'One story per stage')}</h3>
  <p class="cap-p">${t('Cada etapa es una épica. Cada historia enlaza sus criterios con la fila de la matriz donde se prueban.', 'Each stage is an epic. Each story links its criteria to the matrix row where they are tested.')}</p>
  <ul class="hus">
    ${tarjetasHu(i)}
  </ul>

<section class="sub" id="trazabilidad" aria-labelledby="h-traza">
  <h3 class="h3c" id="h-traza">${t('La matriz completa: de la norma a la prueba', 'The full matrix: from regulation to test')}</h3>
  <p class="intro">${t(
    'Así bajo un requisito regulatorio a algo que un equipo puede construir y probar: cada fila va de la fuente oficial al requisito, del requisito a su criterio de aceptación y del criterio al caso de prueba. Los datos de prueba son ficticios, en pesos mexicanos y con la cuenta siempre enmascarada.',
    'This is how I take a regulatory requirement down to something a team can build and test: each row goes from the official source to the requirement, from the requirement to its acceptance criterion and from the criterion to the test case. The test data is fictional, in Mexican pesos (MXN), with the account always masked.')}</p>
  <div class="tabla-wrap" role="region" aria-label="${t('Matriz de trazabilidad, desplazable', 'Traceability matrix, scrollable')}" tabindex="0">
    <table class="tabla traza">
      <caption>${t('Matriz de trazabilidad: fuente, requisito, criterio de aceptación y caso de prueba', 'Traceability matrix: source, requirement, acceptance criterion and test case')}</caption>
      <thead><tr><th scope="col">${t('Fuente oficial', 'Official source')}</th><th scope="col">${t('Requisito', 'Requirement')}</th><th scope="col">${t('Criterio de aceptación', 'Acceptance criterion')}</th><th scope="col">${t('Caso de prueba', 'Test case')}</th></tr></thead>
      <tbody>
${filasTraza(i)}
      </tbody>
    </table>
  </div>
  <p class="sim-note">${t(
    `Páginas verificadas el ${conf('guias-verificacion-2', '16 de noviembre de 2026')} donde se indican. Las filas sin página se verifican contra el texto oficial antes de publicar.`,
    `Page numbers verified on ${conf('guias-verificacion-2', 'November 16, 2026')} where shown. Rows without a page number are checked against the official text before publishing.`)}</p>
  ${pend('caso01-prd', t(
    'El PRD completo como documento propio, con tu plantilla: métricas de éxito, decisiones y validaciones abiertas, y los casos de prueba de HU-01, HU-02 y HU-04. La estructura de este caso ya la sigue.',
    'The full PRD as its own document, with your template: success metrics, open decisions and validations, and the test cases for US-01, US-02 and US-04. This case study already follows its structure.'), { lang: i })}
  ${pend('caso01-condusef-cnbv', t(
    'Mapear las disposiciones de CONDUSEF y de la CNBV que apliquen a este flujo, con artículo exacto y fecha de verificación. No cito artículos que no haya leído en la fuente.',
    'Map the CONDUSEF and CNBV provisions that apply to this flow, with the exact article and verification date. I don’t cite articles I haven’t read in the source.'), { lang: i })}
  ${pend('caso01-demo', t(
    'Demo funcional con base de datos ficticia: beneficiarios precargados, montos en pesos mexicanos y las pruebas automáticas de esta matriz corriendo en cada cambio. No pide ni guarda datos reales.',
    'A working demo with a fictional database: preloaded recipients, amounts in Mexican pesos and this matrix’s automated tests running on every change. It neither asks for nor stores real data.'), { lang: i })}
</section>
</section>

<section class="block capitulo" id="datos" aria-labelledby="h-datos">
  <p class="cap-k">${t('Los datos', 'The data')}</p>
  <h2 class="h2" id="h-datos">${t('Lo que dijeron los datos', 'What the data said')}</h2>
  <div class="hallazgo">
    <h3>${t('La revisión atrapa errores, pero solo donde hay algo que atrapar', 'The review catches errors, but only where there’s something to catch')}</h3>
    <p class="barras-h" id="b1">${t('Corrige algo en la revisión', 'Corrects something on the review screen')}</p>
    <div class="barras" role="list" aria-labelledby="b1">
      <div class="barra" role="listitem"><span>${t('Tecleó la cuenta (110)', 'Typed the account (110)')}</span><span class="track" aria-hidden="true"><span class="fill w-77-5"></span></span><span class="v">${t('15.5 %', '15.5%')}</span></div>
      <div class="barra" role="listitem"><span>${t('Eligió un guardado (560)', 'Chose a saved one (560)')}</span><span class="track" aria-hidden="true"><span class="fill w-18"></span></span><span class="v">${t('3.6 %', '3.6%')}</span></div>
    </div>
    <p class="barras-h" id="b2">${t('Cancela o abandona ahí mismo', 'Cancels or abandons right there')}</p>
    <div class="barras" role="list" aria-labelledby="b2">
      <div class="barra" role="listitem"><span>${t('Tecleó la cuenta', 'Typed the account')}</span><span class="track" aria-hidden="true"><span class="fill warm w-41"></span></span><span class="v">${t('8.2 %', '8.2%')}</span></div>
      <div class="barra" role="listitem"><span>${t('Eligió un guardado', 'Chose a saved one')}</span><span class="track" aria-hidden="true"><span class="fill warm w-10"></span></span><span class="v">${t('2.0 %', '2.0%')}</span></div>
    </div>
    <div class="prose">
      <p>${t(
        'La norma obliga a una pantalla de revisión antes de que el dinero salga. La pregunta no es si existe, sino si alguien la lee. Quien tecleó la cuenta la mira 19 segundos (mediana) y corrige más de cuatro veces más seguido que quien eligió un guardado, que la mira 7. Es un seguro que se activa justo donde está el riesgo.',
        'The regulation requires a review screen before the money leaves. The question isn’t whether it exists, but whether anyone reads it. People who typed the account look at it for 19 seconds (median) and correct more than four times as often as people who chose a saved one, who look at it for 7. It’s insurance that kicks in exactly where the risk is.')}</p>
      <p>${t(
        'El concepto es lo más corregido (15 de 37), luego el monto (14) y luego la cuenta (8). Ocho veces en 19 meses alguien estuvo a un toque de mandar dinero a la cuenta equivocada y lo vio en esa pantalla. Eso es lo que la norma compró.',
        'The payment description is the most corrected field (15 of 37), then the amount (14) and then the account (8). Eight times in 19 months, someone was one tap away from sending money to the wrong account and caught it on that screen. That’s what the regulation bought.')}</p>
      <p><span class="tag sim">${t('Hipótesis modelada', 'Modeled hypothesis')}</span> ${t(
        'El tiempo de lectura lo programé yo en el generador: depende del método de captura y del monto. Sirve para enseñar cómo se haría el análisis, no prueba conducta real.',
        'I programmed the reading time into the generator myself: it depends on the entry method and the amount. It shows how the analysis would be done; it doesn’t prove real behavior.')}</p>
    </div>
  </div>
</section>

<section class="block capitulo" id="norma-decision" aria-labelledby="h-nd">
  <p class="cap-k">${t('La decisión', 'The decision')}</p>
  <h2 class="h2" id="h-nd">${t('Norma contra decisión mía', 'Regulation versus my decision')}</h2>
  <p class="intro">${t('Etapa por etapa, lo que exige el texto y lo que decidí yo.', 'Stage by stage, what the text requires and what I decided.')}</p>
  <div class="tabla-wrap" role="region" aria-label="${t('Norma contra decisión mía, desplazable', 'Regulation versus my decision, scrollable')}" tabindex="0">
    <table class="tabla">
      <thead><tr><th scope="col">${t('Etapa', 'Stage')}</th><th scope="col">${NORMA}</th><th scope="col">${MIA}</th></tr></thead>
      <tbody>
        <tr><td>${t('1. Inicio', '1. Start')}</td><td>${t('«Transferencias» en el inicio de sesión y en la pantalla principal, siempre en el mismo lugar.', `${TRANSF} on the sign-in screen and the main screen, always in the same place.`)}</td><td>${t('Un solo punto de entrada y el saldo antes del botón.', 'A single entry point and the balance before the button.')}</td></tr>
        <tr><td>${t('2. Captura', '2. Entry')}</td><td>${t('Cuatro vías para el beneficiario: teclear, guardados, contactos y QR.', 'Four ways to pick the recipient: typing, saved recipients, contacts and QR.')}</td><td>${t('Ofrecer CLABE si el celular no está en Dimo.', 'Offer CLABE if the mobile number isn’t in Dimo.')}</td></tr>
        <tr><td>${t('3. Revisión', '3. Review')}</td><td>${t('Siete datos con su rótulo literal; corregir sin reiniciar; un elemento para cancelar.', 'Seven details with their literal labels; correcting without starting over; an element to cancel.')}</td><td>${t('El aviso de nombre no validado completo solo con beneficiarios nuevos.', 'The full name-not-validated warning only for new recipients.')}</td></tr>
        <tr><td>${t('4. Notificación', '4. Notification')}</td><td>${t('Folio en todos los estados; el monto como dato más visible.', 'Confirmation number in every status; the amount as the most visible detail.')}</td><td>${t('Decir que el CEP todavía no existe en lugar de mostrar un vínculo roto.', 'Saying the CEP doesn’t exist yet instead of showing a broken link.')}</td></tr>
      </tbody>
    </table>
  </div>
  <h3 class="h3b">${t('Prioridades de la pantalla de revisión', 'Review screen priorities')}</h3>
  <ul class="moscow">
    <li><span class="m must">Must</span><span>${t('Los siete datos de la revisión con su rótulo y la posibilidad de corregir sin reiniciar. Eso sí es «deberá».', `The seven review details with their labels and the ability to correct without starting over. That one is a ${DEBERA} (must).`)}</span></li>
    <li><span class="m should">Should</span><span>${t('Aviso completo la primera vez que se usa un beneficiario y una marca discreta en las siguientes.', 'The full warning the first time a recipient is used, and a discreet marker after that.')}</span></li>
    <li><span class="m could">Could</span><span>${t('Mostrar el nombre validado cuando el canal lo devuelve, como Dimo con celular, y reservar el aviso para lo demás.', 'Show the validated name when the channel returns it, as Dimo does with mobile numbers, and keep the warning for everything else.')}</span></li>
    <li><span class="m wont">Won't</span><span>${t('Un banner rojo en cada revisión «por si acaso».', 'A red banner on every review, “just in case.”')}</span></li>
  </ul>
</section>

<section class="block capitulo" id="impacto" aria-labelledby="h-impacto">
  <p class="cap-k">${t('El impacto', 'The impact')}</p>
  <h2 class="h2" id="h-impacto">${t('Impacto y qué haría distinto', 'Impact and what I’d do differently')}</h2>
  <div class="impacto">
    <div><h3>${t('Lo que el sistema ya verifica', 'What the system already checks')}</h3><p>${t(
      'Dos requisitos se volvieron reglas del motor: toda transferencia entre instituciones lleva clave de rastreo y ninguna sale sin la revisión de la Etapa 3. Corren después de cada día generado; el 23 de septiembre de 2026 pasaron 19 de 19 reglas.',
      'Two requirements became engine rules: every transfer between institutions carries a tracking key, and none leaves without the Stage 3 review. They run after every generated day; on September 23, 2026, 19 of 19 rules passed.')}</p></div>
    <div><h3>${t('El modelo de datos que la pantalla obligó a cambiar', 'The data model the screen forced to change')}</h3><p>${t(
      'La mitad de los campos que la Etapa 4 obliga a mostrar no tenía dónde vivir. El diccionario de eventos pasó a la versión 1.3.0 con cinco eventos y nueve catálogos nuevos. Dos campos salieron de construir la pantalla, no de leer el requisito.',
      'Half of the fields Stage 4 requires showing had nowhere to live. The event dictionary moved to version 1.3.0 with five new events and nine new catalogs. Two fields came from building the screen, not from reading the requirement.')}</p></div>
    <div><h3>${t('Lo que mediría con personas', 'What I’d measure with people')}</h3><p>${t(
      'Una prueba moderada con 5 a 8 comerciantes persona física, con un beneficiario sembrado con error: tasa de detección en la revisión, tiempo frente a la pantalla, abandono y comprensión del aviso.',
      'A moderated test with 5 to 8 sole-proprietor merchants, with one recipient seeded with an error: detection rate on the review screen, time on the screen, abandonment and comprehension of the warning.')}</p></div>
  </div>
  ${pend('repo-motor', t(
    'Enlace al repositorio del motor de simulación y a su diccionario de eventos. Dime su nombre para enlazarlo.',
    'A link to the simulation engine’s repository and its event dictionary. Tell me its name so I can link it.'), { lang: i })}
  <ol class="distinto">
    <li>${t(
      '<b>Leer el alcance antes que los requisitos.</b> Empecé diseñando para el tarjetahabiente y la norma no lo cubre en ese movimiento. La sección de alcance de las Guías me habría ahorrado ese desvío.',
      '<b>Read the scope before the requirements.</b> I started designing for the cardholder, and the regulation doesn’t cover them for this type of transaction. The Guidelines’ scope section would have saved me that detour.')}</li>
    <li>${t(
      '<b>Separar «podrá» de «deberá» desde el primer borrador.</b> Al principio traté el aviso de nombre no validado como obligatorio; la versión 1.1 dice «podrá». La regla de honestidad de este caso es la que me obligó a corregirlo.',
      `<b>Separate “may” (${PODRA}) from “must” (${DEBERA}) from the first draft.</b> At first I treated the name-not-validated warning as mandatory; version 1.1 says ${PODRA} (may). This case’s honesty rule is what forced me to fix it.`)}</li>
    <li>${t(
      '<b>Probar con personas antes que con el generador.</b> El tiempo de lectura salió de un modelo que yo mismo programé. El dato confirma lo que escribí.',
      '<b>Test with people before testing with the generator.</b> The reading time came from a model I programmed myself. The data confirms what I wrote.')}</li>
    <li>${t(
      '<b>Prototipar la Etapa 1 con datos.</b> Decidí auditarla con capturas de pantalla porque es puro requisito de ubicación. Puede ser pereza disfrazada de criterio.',
      '<b>Prototype Stage 1 with data.</b> I chose to audit it with screenshots because it’s purely a placement requirement. That may be laziness dressed up as judgment.')}</li>
  </ol>
</section>

<section class="block capitulo" id="riesgo" aria-labelledby="h-riesgo">
  <p class="cap-k">${t('Apéndice', 'Appendix')}</p>
  <h2 class="h2" id="h-riesgo">${t('Riesgo regulatorio', 'Regulatory risk')}</h2>
  <p class="quote">${t(
    '«podrá señalarse que el nombre no es validado por la Entidad»<small>Guías v1.1, revisión de usuario, p. 25</small>',
    '<span lang="es-MX">«podrá señalarse que el nombre no es validado por la Entidad»</span> (“it may be indicated that the name is not validated by the Entity”)<small>Guidelines v1.1, user review, p. 25</small>')}</p>
  <div class="callout riesgo"><p>${t(
    '<b>⚠ Lo que no verifiqué.</b> No busqué el régimen sancionatorio aplicable a estas Guías ni criterios de supervisión publicados para el 14 de diciembre. Decir «esto se multa» sin haber leído la sanción es exactamente el tipo de afirmación que este caso existe para no hacer. Lo verificable: la obligación existe, tiene fecha y el documento se versiona.',
    '<b>⚠ What I didn’t verify.</b> I didn’t look up the sanctions regime that applies to these Guidelines, or any supervisory criteria published for December 14. Saying “this gets fined” without having read the sanction is exactly the kind of claim this case exists to avoid. What can be verified: the obligation exists, it has a date and the document is versioned.')}</p></div>
  <div class="callout"><p>${t(
    '<b>Por qué es una simulación.</b> Este caso no es un producto financiero ni usa información de ningún empleador. Un flujo de transferencias real exige autorización, socios y controles que un portafolio no tiene. Por eso todo corre sobre un agregador ficticio y datos simulados, y la demo nunca pide una cuenta, una tarjeta o un nombre reales.',
    '<b>Why it’s a simulation.</b> This case isn’t a financial product and doesn’t use any employer’s information. A real transfer flow requires authorization, partners and controls a portfolio doesn’t have. That’s why everything runs on a fictional aggregator and simulated data, and the demo never asks for a real account, card or name.')}</p></div>
</section>

<section class="block capitulo" id="convenciones" aria-labelledby="h-conv">
  <p class="cap-k">${t('Apéndice', 'Appendix')}</p>
  <h2 class="h2" id="h-conv">${t('Convenciones y fuentes', 'Conventions and sources')}</h2>
  <details class="conv">
    <summary>${t('Cómo leer este caso', 'How to read this case study')}</summary>
    <table class="conv-t">
      <caption class="vh">${t('Convenciones del caso', 'Case study conventions')}</caption>
      <tbody>
        <tr><td>${NORMA}</td><td>${t('Está en el texto de las Guías v1.1 de Banco de México. Lleva página cuando la verifiqué.', `It’s in the text of ${BDM}’s Guidelines v1.1. It carries a page number when I verified it.`)}</td></tr>
        <tr><td>${MIA}</td><td>${t('Interpretación de diseño: la norma no la pide y no la prohíbe.', 'Design interpretation: the regulation neither requires nor prohibits it.')}</td></tr>
        <tr><td><span class="tag dato">${t('Dato', 'Data')}</span> <span class="tag sim">${t('Dato simulado', 'Simulated data')}</span></td><td>${t('Sale del motor del Agregador Bancario. Dirección, no prueba.', `It comes from the ${AGREGADOR} engine. Direction, not proof.`)}</td></tr>
        <tr><td><span class="m must">Must</span> <span class="m should">Should</span> <span class="m could">Could</span></td><td>${t('Prioridad MoSCoW para implementar.', 'MoSCoW priority for implementation.')}</td></tr>
        <tr><td>${t('R, CA y CP', 'R, AC and TC')}</td><td>${t('Requisito, criterio de aceptación y caso de prueba. Comparten número: R-03 se verifica con CA-03 y CP-03.', 'Requirement, acceptance criterion and test case. They share a number: R-03 is verified by AC-03 and TC-03.')}</td></tr>
        <tr><td>${t('Rectángulo, rombo, círculo', 'Rectangle, diamond, circle')}</td><td>${t('Paso de una persona, decisión con salidas Sí o No, y salida del recorrido. El borde punteado indica que el paso solo ocurre en ciertos casos.', 'A person’s step, a decision with Yes or No exits, and an exit from the journey. A dotted border means the step only happens in certain cases.')}</td></tr>
        <tr><td>${t('Rectángulo azul', 'Blue rectangle')}</td><td>${t('Paso del sistema, sin intervención de una persona.', 'A system step, with no person involved.')}</td></tr>
        <tr><td>${t('Número sobre el boceto', 'Number on the wireframe')}</td><td>${t('Anotación: verde si es norma, cobre si es decisión mía, azul si es dato.', 'Annotation: green if it’s a rule, copper if it’s my decision, blue if it’s data.')}</td></tr>
        <tr><td>${t('Cifras y fechas', 'Figures and dates')}</td><td>${t('Coma para miles y punto decimal; fechas largas en español. La CLABE siempre aparece enmascarada.', 'A comma for thousands and a decimal point; dates written out in full; amounts in Mexican pesos (MXN). The CLABE always appears masked.')}</td></tr>
      </tbody>
    </table>
  </details>
  <h3 class="h3b">${t('Fuentes', 'Sources')}</h3>
  <ol class="fuentes">
    <li>${t('Banco de México', BDM)}. ${conf('guias-titulo', t(
      '«Guías para la homologación de la experiencia de usuario en transferencias electrónicas de fondos a través de dispositivos móviles», versión 1.1, 28 de agosto de 2026',
      `“${TITULO_GUIAS}” (Guidelines for standardizing the user experience of electronic funds transfers through mobile devices), version 1.1, August 28, 2026`))}. ${t('Obligatorias desde el 14 de diciembre de 2026.', 'Mandatory as of December 14, 2026.')}</li>
    <li>${t(
      'Banco de México. Circular 9/2026, que modifica la Circular 14/2017 (participantes del SPEI). <a href="https://dof.gob.mx/nota_detalle.php?codigo=5790862&amp;fecha=17/06/2026">Diario Oficial de la Federación, 17 de junio de 2026</a>.',
      `${BDM}. Circular 9/2026, amending Circular 14/2017 (SPEI participants). <a href="https://dof.gob.mx/nota_detalle.php?codigo=5790862&amp;fecha=17/06/2026" hreflang="es">${DOF}, June 17, 2026 <span class="en-es">(in Spanish)</span></a>.`)}</li>
    <li>${t(
      'Banco de México. Circular 10/2026, que modifica la Circular 3/2012 (instituciones de crédito). <a href="https://dof.gob.mx/nota_detalle.php?codigo=5790863&amp;fecha=17/06/2026">Diario Oficial de la Federación, 17 de junio de 2026</a>. Ambas definen las Guías y dan hasta el 14 de diciembre de 2026 para cumplirlas; verificado en el DOF el 4 de diciembre de 2026.',
      `${BDM}. Circular 10/2026, amending Circular 3/2012 (credit institutions). <a href="https://dof.gob.mx/nota_detalle.php?codigo=5790863&amp;fecha=17/06/2026" hreflang="es">${DOF}, June 17, 2026 <span class="en-es">(in Spanish)</span></a>. Both define the Guidelines and give until December 14, 2026 to comply; verified in the DOF on December 4, 2026.`)}</li>
    <li>W3C. <a href="https://www.w3.org/TR/coga-usable/">Making Content Usable for People with Cognitive and Learning Disabilities</a> (COGA).</li>
    <li>Ajzen, I. (1991). The theory of planned behavior. <i>Organizational Behavior and Human Decision Processes</i>, 50(2), 179–211.</li>
  </ol>
  ${pend('guias-url', t(
    'Enlace oficial de Banco de México al documento de las Guías v1.1. Lo confirmo contra el sitio de Banxico antes de publicar.',
    `${BDM}’s official link to the Guidelines v1.1 document. I’ll confirm it against Banxico’s site before publishing.`), { lang: i })}
  ${avisoSimulacion(i)}
</section>
</div>
</div>
</div>`;
};

export default (i = 'es') => ({
  path: i === 'en' ? '/en/portfolio/banxico-guidelines/' : '/portfolio/guias-banxico/',
  lectura: true,
  title: i === 'en' ? CASOS['00'].en.titulo : CASOS['00'].titulo,
  pestana: i === 'en' ? CASOS['00'].en.pestana : CASOS['00'].pestana,
  description: i === 'en'
    ? 'A mobile transfer flow adapted to Banxico’s Guidelines, traced from regulation to requirement, acceptance criterion and test. Simulated data.'
    : 'Flujo de transferencias móviles adaptado a las Guías de Banxico, trazado de la norma al requisito, al criterio de aceptación y a la prueba. Datos simulados.',
  body: cuerpo(i),
});
