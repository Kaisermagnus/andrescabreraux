// Casos del portfolio: una sola fuente para la portada, el portfolio y la ficha de cada caso.
// El caso de las Guías de Banxico es la cara del portfolio; después la marca personal y los demás (decidido por Andrés,
// 5 de diciembre de 2026). La clave de cada caso ('00', '01'…) es interna y solo fija el orden: el visitante no ve
// números (Andrés, 12 de diciembre de 2026: «no aporta nada, la gente lo ignora»). Cada caso se nombra por su título
// o su tema, y verify falla si «Caso 00», «Case 01»… vuelve a publicarse.
// Cada tarjeta del portfolio se lee en el mismo orden; la de la portada es más simple, ver tarjetaProyecto (decidido por Andrés, 4 de diciembre de 2026):
//   ícono y tema → título que dice qué es → descripción de 30 palabras o menos → plataforma, alcance y estado.
// Tema: el riel de pago o el hilo del Mapa del ecosistema; si el caso es un producto completo, el producto.
// Los casos de pagos ('00' a '03') cuentan experiencia propia como propuesta de autor con datos simulados: lo que sé hacer,
// sin pantallas, datos ni cifras de ningún empleador.
// Los casos anteriores (desde el '04', decidido por Andrés el 9 de diciembre de 2026) son retrospectivas de proyectos reales:
// proceso y aprendizaje sin pantallas, logos ni cifras de clientes, y cierran con «Si lo hiciera hoy», una propuesta propia.
// Su tema es la industria, porque el Mapa del ecosistema solo tiene rieles de pago; `retro` es el año del proyecto.
// Ningún caso nombra dónde trabajó Andrés (13 de diciembre de 2026): el lugar se describe y las empresas viven en el CV.
import { HILOS, PLATAFORMAS, tr as trMapa } from './partials/mapa.mjs';
import { ICONOS, svgIcono } from './iconos.mjs';
import { destino, enlace } from './i18n.mjs';
import { ilustracion, ILUSTRACIONES } from './ilustraciones.mjs';

export const ALCANCES = [
  ['Módulo', 'Una función dentro de un producto.'],
  ['Flujo', 'Un recorrido completo que cruza varias pantallas o módulos.'],
  ['Producto', 'Un producto completo, de la investigación al diseño, sin llegar a producción.'],
  ['End-to-end', 'Un producto completo, de la investigación al lanzamiento en producción.'],
];

/** Temas: los del Mapa del ecosistema, más los productos completos que no son un riel. */
const TEMAS = new Map([
  ...HILOS.map((h) => [h.id, h.nombre]),
  ...PLATAFORMAS.filter((p) => p.id === 'coop').map((p) => [p.id, p.nombre]),
  ['marca', 'Marca personal'],
  ['credito', 'Crédito personal'],
  ['rh', 'Recursos humanos'],
]);

/**
 * Las partes del PRD, en el orden en que se lee, con quién las usa. El primer rol es a quien más le sirve.
 * Roles con el nombre que usa un equipo de producto (decidido por Andrés, 5 de diciembre de 2026).
 */
export const PARTES_PRD = [
  ['Resumen ejecutivo', 'Qué es, qué valor aporta y qué falta decidir.', ['Negocio', 'Product Owner']],
  ['Diagramas de flujo', 'Quién actúa, qué decide y qué ve en cada etapa.', ['Product Owner', 'UI Designer']],
  ['Historias de usuario', 'Qué necesita cada persona y cuándo queda resuelto: cada historia con sus criterios de aceptación.', ['Tech Lead', 'Product Owner']],
  ['Bocetos', 'La pantalla de cada paso, con lo que exige la norma y lo que decidí anotado encima.', ['UI Designer']],
  ['Casos de uso', 'Cada forma en que puede terminar el recorrido y qué debe pasar en cada una: de ahí salen los casos de prueba.', ['QA']],
  ['Reglas de cada campo', 'Qué acepta, qué rechaza y qué dice cada campo.', ['Desarrollo', 'UI Designer']],
  ['Reglas del sistema', 'Lo que el sistema decide y guarda, para que no dependa de la pantalla.', ['Desarrollo', 'Tech Lead']],
  ['Pantallas a Figma', 'Los bocetos de cada etapa, exportados como punto de partida del diseño visual.', ['UI Designer']],
  ['Épicas y tareas a Jira', 'Cada etapa como épica, con sus tareas listas para el equipo.', ['Product Owner', 'Tech Lead']],
];

const PARTES_SITIO = ['Sistema de diseño', 'Código', 'Pruebas automáticas', 'Despliegue', 'Seguridad'];

/**
 * Participación en cada caso (Andrés, 10 de diciembre de 2026): en vez de chips de habilidades, que se leían ambiguos,
 * un texto corto que dice qué hizo él. Solo lo que el caso respalda, sin inflar el alcance. Máximo 45 caracteres: va en un
 * renglón de la imagen para compartir. En la portada, «Proyectos destacados» ya la cuenta dentro de su descripción breve.
 */
const MAX_PARTICIPACION = 45;

/**
 * «Proyectos destacados» de la portada (Andrés, 27 de diciembre de 2026, con comentarios que le hicieron): la tarjeta se
 * lee de un vistazo y el detalle vive en la página del caso. Cada caso con página lleva:
 *   corto     el título de la tarjeta: qué es, sin el complemento (el título completo es el de la página). El mismo
 *             nombre con que «Lo que hago» cita el caso en la portada. Máximo 40 caracteres: un renglón en escritorio.
 *   breve     el reto y mi participación en una sola descripción, en ese orden. Máximo 28 palabras. Cuenta qué había que
 *             resolver y qué hice; nunca un hallazgo: los del caso de Banxico salen de datos simulados y en la portada se
 *             leerían como medidos.
 *   cta       a dónde lleva, con sus propias palabras. No se repite entre casos y promete solo lo que su página muestra.
 *   entregue  lo que entregué: ya no va en la tarjeta, es la fila «Qué entregué» de la ficha de su página. Máximo 16 palabras.
 * Plataforma y alcance tampoco van en la tarjeta: abren la ficha de cada caso (hechosEtiquetas).
 */
const MAX_CORTO = 40;
const MAX_BREVE = 28;
const MAX_ENTREGUE = 16;

// pestana (Posicionamiento · etiquetas SEO, 20 de diciembre de 2026): el título corto de la pestaña y del resultado en
// Google. Google corta el título al ancho del dispositivo y pide títulos concisos; con «· Andrés Cabrera» al final,
// cada caso cabe en 60 caracteres y el nombre no se pierde. El título largo sigue en el h1, la
// tarjeta del portfolio y al compartir; la tarjeta de la portada usa `corto`.

export const CASOS = {
  '00': {
    href: '/portfolio/guias-banxico/', tema: 'spei', icono: 'transferencia',
    titulo: 'Transferencias móviles adaptadas a las nuevas Guías de Banxico',
    corto: 'Transferencias con las Guías de Banxico',
    pestana: 'Guías de Banxico: transferencias móviles',
    descripcion: 'Son obligatorias desde el 14 de diciembre de 2026. Las convertí en un documento de requisitos, probé el flujo antes de escribir historias y rastreé cada requisito hasta su prueba.',
    plataforma: 'App móvil', alcance: 'Flujo',
    ilustracion: 'transferencias',
    etapas: ['Inicio', 'Captura', 'Revisión', 'Notificación'],
    entregable: ['Documento de requisitos', ['Resumen ejecutivo', 'Diagramas de flujo', 'Historias de usuario', 'Bocetos', 'Casos de uso', 'Reglas de cada campo', 'Reglas del sistema']],
    participacion: 'Investigación UX y definición de requisitos',
    breve: 'El reto: adaptar el flujo a una norma obligatoria sin llenarlo de pasos y avisos que nadie lee. Hice la investigación UX y definí los requisitos.',
    entregue: 'Documento de requisitos: flujos, historias, bocetos, casos de uso y reglas de cada campo',
    cta: 'Ver cómo apliqué las Guías',
    en: {
      titulo: 'Mobile transfers adapted to Banxico’s new Guidelines',
      corto: 'Transfers under Banxico’s Guidelines',
      pestana: 'Banxico Guidelines: mobile transfers',
      descripcion: 'They’re mandatory as of December 14, 2026. I turned them into a requirements document, tested the flow before writing stories and traced every requirement to its test.',
      participacion: 'UX research and requirements definition',
      breve: 'The challenge: adapt the flow to a mandatory regulation without filling it with steps and warnings nobody reads. I did the UX research and defined the requirements.',
      entregue: 'Requirements document: flows, stories, wireframes, use cases and field rules',
      cta: 'See how I applied the Guidelines',
    },
  },
  '01': {
    href: '/portfolio/este-sitio/', tema: 'marca', icono: 'sitio', codigoPublico: true,
    titulo: 'Este sitio, diseñado y programado de punta a punta con IA',
    corto: 'Este sitio, de punta a punta',
    pestana: 'Este sitio, diseñado y programado con IA',
    descripcion: 'Lo llevé de la investigación al despliegue con IA como copiloto: diseño, código, pruebas y seguridad, cada fase con su comprobante público en el repositorio.',
    plataforma: 'Sitio web', alcance: 'End-to-end',
    ilustracion: 'sitio',
    entregable: ['El sitio en producción', ['Sistema de diseño', 'Código', 'Pruebas automáticas', 'Seguridad']],
    participacion: 'Diseño accesible y desarrollo asistido por IA',
    breve: 'Quise demostrar con un sitio real lo que digo que sé hacer. Lo diseñé accesible y lo programé con IA como copiloto.',
    entregue: 'Sistema de diseño, código, pruebas automáticas de accesibilidad y seguridad, en un repositorio público',
    cta: 'Ver cómo se construye',
    en: {
      titulo: 'This site, designed and coded end to end with AI',
      corto: 'This site, end to end',
      pestana: 'This site, designed and coded with AI',
      descripcion: 'I took it from research to deployment with AI as a copilot: design, code, testing and security, each phase with its public proof in the repository.',
      participacion: 'Accessible design and AI-assisted development',
      breve: 'I wanted a real site to show what I say I can do. I designed it to be accessible and coded it with AI as a copilot.',
      entregue: 'Design system, code, automated accessibility tests and security, in a public repository',
      cta: 'See how it’s built',
    },
  },
  '02': {
    tema: 'tp', icono: 'terminal', estado: 'En preparación',
    titulo: 'Cobro en restaurantes: zonas y meseros con PIN en la terminal',
    descripcion: 'Operar la terminal MPOS por zonas y que cada mesero cobre con su PIN, para saber quién cobró qué y dónde.',
    plataforma: 'Terminal MPOS', alcance: 'Módulo',
    ilustracion: 'mpos',
    en: {
      titulo: 'Restaurant payments: zones and servers with PINs on the terminal',
      descripcion: 'Run the MPOS terminal by zones and let each server charge with their own PIN, so you know who charged what, and where.',
    },
  },
  '03': {
    tema: 'coop', icono: 'cooperativa', estado: 'En preparación',
    titulo: 'De la invitación al primer gasto: la app de una cooperativa de consumo',
    descripcion: 'Las personas socias entran por invitación, abren su cuenta con biométricos, ingresan dinero en efectivo o con tarjeta y gastan con su tarjeta o en el marketplace.',
    plataforma: 'App móvil', alcance: 'End-to-end',
    ilustracion: 'cooperativa',
    en: {
      titulo: 'From invitation to first purchase: a consumer cooperative’s app',
      descripcion: 'Members join by invitation, open their account with biometrics, add money in cash or by card, and spend with their card or in the marketplace.',
    },
  },
  '04': {
    href: '/portfolio/credito-personal/', tema: 'credito', icono: 'moneda', retro: 2018,
    titulo: 'Crédito personal en línea: la solicitud empieza en la calculadora',
    corto: 'Crédito personal en línea',
    pestana: 'Crédito personal en línea',
    descripcion: 'Investigué qué necesita quien pide un préstamo en línea, ordené el sitio alrededor de la calculadora y lo probé en tres rondas cortas con el equipo de desarrollo.',
    plataforma: 'Sitio web', alcance: 'End-to-end',
    ilustracion: 'credito',
    participacion: 'Investigación, flujo de registro y prototipos',
    breve: 'La gente se iba sin saber cuánto podía pedir ni en cuánto tiempo pagar. Investigué qué necesitaba, puse la calculadora al inicio y diseñé el registro.',
    entregue: 'La calculadora como puerta de entrada, probada en tres rondas, y un registro en cuatro pasos',
    cta: 'Ver por qué la calculadora va primero',
    en: {
      titulo: 'Online personal loans: the application starts at the calculator',
      corto: 'Online personal loans',
      pestana: 'Online personal loans',
      descripcion: 'I researched what people need when they apply for a loan online, built the site around the calculator and tested it in three short rounds with the development team.',
      participacion: 'Research, sign-up flow and prototypes',
      breve: 'People left without knowing how much they could borrow or for how long. I researched what they needed, put the calculator first and designed the sign-up flow.',
      entregue: 'The calculator as the front door, tested in three rounds, and a four-step sign-up',
      cta: 'See why the calculator comes first',
    },
  },
  // Retrospectiva de 2022 bajo acuerdo de confidencialidad (Andrés, 12 de diciembre de 2026): sin cifras, pantallas
  // ni datos internos.
  '05': {
    href: '/portfolio/checador-de-asistencia/', tema: 'rh', icono: 'reloj', retro: 2022,
    titulo: 'Checador de asistencia: escuchar a quien registra y a quien revisa',
    corto: 'Checador de asistencia',
    pestana: 'Checador de asistencia: empleados y RH',
    descripcion: 'Investigué por qué el checador de una plataforma de RH frustraba a empleados y a RH, prioricé sus fricciones y convertí la investigación en decisiones para Producto, Ventas y Marketing.',
    plataforma: 'App móvil y web', alcance: 'Módulo',
    ilustracion: 'checador',
    participacion: 'Investigación UX y priorización de fricciones',
    breve: 'El checador les fallaba a los empleados y a RH, y nadie sabía qué arreglar primero. Escuché a los dos lados y ordené las fricciones por urgencia.',
    entregue: 'Una tabla de fricciones priorizadas por urgencia y un entregable para cada área',
    cta: 'Ver qué necesitaba cada lado',
    en: {
      titulo: 'Time clock: listening to those who clock in and those who review',
      corto: 'Employee time clock',
      pestana: 'Time clock: employees and HR',
      descripcion: 'I researched why an HR platform’s time clock frustrated employees and HR, prioritized their pain points and turned the research into decisions for Product, Sales and Marketing.',
      participacion: 'UX research and pain point prioritization',
      breve: 'The time clock was failing both employees and HR, and nobody knew what to fix first. I listened to both sides and ranked the pain points by urgency.',
      entregue: 'A table of pain points prioritized by urgency and a deliverable for each team',
      cta: 'See what each side needed',
    },
  },
};

// El vocabulario es cerrado: si un caso usa un tema, alcance, parte o ícono que no existe, el sitio no se genera.
const PARTES = new Set([...PARTES_PRD.map(([p]) => p), ...PARTES_SITIO]);
for (const [id, c] of Object.entries(CASOS)) {
  const mal = [
    ...(TEMAS.has(c.tema) ? [] : [`tema «${c.tema}»`]),
    ...(ALCANCES.some(([a]) => a === c.alcance) ? [] : [`alcance «${c.alcance}»`]),
    ...(c.entregable ? c.entregable[1].filter((p) => !PARTES.has(p)).map((p) => `parte «${p}»`) : []),
    ...(ICONOS[c.icono] ? [] : [`ícono «${c.icono}»`]),
    ...(c.ilustracion && !ILUSTRACIONES.includes(c.ilustracion) ? [`ilustración «${c.ilustracion}»`] : []),
    ...[c.participacion, c.en?.participacion].filter((t) => t && t.length > MAX_PARTICIPACION).map((t) => `participación «${t}» de más de ${MAX_PARTICIPACION} caracteres`),
    ...(c.descripcion.split(/\s+/).length > 30 ? ['descripción de más de 30 palabras'] : []),
    ...(c.en ? [] : ['sin textos en inglés (en)']),
    ...(c.en && c.en.descripcion.split(/\s+/).length > 30 ? ['descripción en inglés de más de 30 palabras'] : []),
    ...(c.href ? ['corto', 'breve', 'cta', 'participacion', 'entregue'].flatMap((k) => [
      ...(c[k] ? [] : [`caso con página sin «${k}» (Proyectos destacados y ficha del caso)`]),
      ...(c.en?.[k] ? [] : [`caso con página sin «${k}» en inglés`]),
    ]) : []),
    ...[c.corto, c.en?.corto].filter((t) => t && t.length > MAX_CORTO).map((t) => `título corto «${t}» de más de ${MAX_CORTO} caracteres`),
    ...[c.breve, c.en?.breve].filter((t) => t && t.split(/\s+/).length > MAX_BREVE).map((t) => `descripción breve «${t}» de más de ${MAX_BREVE} palabras`),
    ...[c.entregue, c.en?.entregue].filter((t) => t && t.split(/\s+/).length > MAX_ENTREGUE).map((t) => `entregable «${t}» de más de ${MAX_ENTREGUE} palabras`),
    ...(c.retro !== undefined && !/^(19|20)\d\d$/.test(String(c.retro)) ? [`año de retrospectiva «${c.retro}»`] : []),
  ];
  if (mal.length) throw new Error(`Caso ${id}: ${mal.join(', ')} no cumple el vocabulario de src/casos.mjs`);
}
// Cada caso dice a dónde lleva con sus propias palabras: dos enlaces iguales no ayudan a elegir.
for (const [idioma, ctas] of [['español', Object.values(CASOS).map((c) => c.cta)], ['inglés', Object.values(CASOS).map((c) => c.en?.cta)]]) {
  const repetido = ctas.filter(Boolean).find((t, n, todos) => todos.indexOf(t) !== n);
  if (repetido) throw new Error(`Casos: el enlace «${repetido}» se repite en ${idioma}; cada caso lleva el suyo`);
}

// ---------- Inglés ----------
// El vocabulario cerrado, término por término. Un término sin par aquí detiene el build en las páginas en inglés.
const EN = new Map([
  // Alcances y su explicación
  ['Módulo', 'Module'], ['Flujo', 'Flow'], ['Producto', 'Product'], ['End-to-end', 'End-to-end'],
  ['Una función dentro de un producto.', 'One feature inside a product.'],
  ['Un recorrido completo que cruza varias pantallas o módulos.', 'A complete journey across several screens or modules.'],
  ['Un producto completo, de la investigación al diseño, sin llegar a producción.', 'A complete product, from research to design, without reaching production.'],
  ['Un producto completo, de la investigación al lanzamiento en producción.', 'A complete product, from research to launch in production.'],
  // Partes del PRD y del sitio
  ['Resumen ejecutivo', 'Executive summary'], ['Diagramas de flujo', 'Flow diagrams'], ['Historias de usuario', 'User stories'],
  ['Bocetos', 'Wireframes'], ['Casos de uso', 'Use cases'], ['Reglas de cada campo', 'Field rules'], ['Reglas del sistema', 'System rules'],
  ['Pantallas a Figma', 'Screens to Figma'], ['Épicas y tareas a Jira', 'Epics and tasks to Jira'],
  ['Sistema de diseño', 'Design system'], ['Código', 'Code'], ['Pruebas automáticas', 'Automated tests'], ['Despliegue', 'Deployment'], ['Seguridad', 'Security'],
  ['Documento de requisitos', 'Requirements document'], ['El sitio en producción', 'The site in production'],
  // Plataformas, estados, etapas de la norma y temas
  ['App móvil', 'Mobile app'], ['Sitio web', 'Website'], ['Terminal MPOS', 'MPOS terminal'],
  ['En preparación', 'Coming soon'],
  ['Inicio', 'Start'], ['Captura', 'Entry'], ['Revisión', 'Review'], ['Notificación', 'Notification'],
  ['Marca personal', 'Personal brand'], ['Crédito personal', 'Personal credit'], ['Recursos humanos', 'Human resources'],
  ['App móvil y web', 'Mobile app and web'],
  // Partes del PRD: qué es cada una y quién la usa (roles de un equipo de producto)
  ['Qué es, qué valor aporta y qué falta decidir.', 'What it is, what value it brings and what is still to be decided.'],
  ['Quién actúa, qué decide y qué ve en cada etapa.', 'Who acts, what they decide and what they see at each stage.'],
  ['Qué necesita cada persona y cuándo queda resuelto: cada historia con sus criterios de aceptación.', 'What each person needs and when it counts as solved: every story with its acceptance criteria.'],
  ['La pantalla de cada paso, con lo que exige la norma y lo que decidí anotado encima.', 'The screen for each step, annotated with what the regulation requires and what I decided.'],
  ['Cada forma en que puede terminar el recorrido y qué debe pasar en cada una: de ahí salen los casos de prueba.', 'Every way the journey can end and what must happen in each one: that is where the test cases come from.'],
  ['Qué acepta, qué rechaza y qué dice cada campo.', 'What each field accepts, what it rejects and what it says.'],
  ['Lo que el sistema decide y guarda, para que no dependa de la pantalla.', 'What the system decides and stores, so it doesn’t depend on the screen.'],
  ['Los bocetos de cada etapa, exportados como punto de partida del diseño visual.', 'The wireframes for each stage, exported as the starting point for visual design.'],
  ['Cada etapa como épica, con sus tareas listas para el equipo.', 'Each stage as an epic, with its tasks ready for the team.'],
  ['Negocio', 'Business'], ['Product Owner', 'Product Owner'], ['UI Designer', 'UI Designer'], ['Tech Lead', 'Tech Lead'], ['QA', 'QA'],
  ['Desarrollo', 'Development'],
]);
const tr = (i, s) => {
  if (i !== 'en') return s;
  const t = EN.get(s) ?? (() => { try { return trMapa(i, s); } catch { return undefined; } })();
  if (t === undefined) throw new Error(`Casos: falta la traducción de «${s}» en src/casos.mjs`);
  return t;
};
/** Término del vocabulario cerrado en el idioma de la página (partes del PRD, roles, etapas…). */
export const trCasos = (i, s) => tr(i, s);
/** Texto de un caso en el idioma: el español vive en el caso y el inglés en su campo `en`. */
const texto = (id, campo, i) => (i === 'en' ? CASOS[id].en[campo] : CASOS[id][campo]);
const L = {
  es: { plataforma: 'Plataforma', alcance: 'Alcance', estado: 'Estado', retro: 'Retrospectiva', tema: 'Tema', etapas: (n) => `Las ${n} etapas que fija la norma`, entregable: 'Entregable',
    entregue: 'Qué entregué',
    tipo: { simulado: ['Propuesta de autor', 'Datos simulados'], propio: ['Proyecto propio', 'Código público'], real: ['Proyecto real', (a) => `Retrospectiva de ${a}`] } },
  en: { plataforma: 'Platform', alcance: 'Scope', estado: 'Status', retro: 'Retrospective', tema: 'Topic', etapas: (n) => `The ${n} stages the regulation sets`, entregable: 'Deliverable',
    entregue: 'What I delivered',
    tipo: { simulado: ['Author proposal', 'Simulated data'], propio: ['Personal project', 'Public code'], real: ['Real project', (a) => `${a} retrospective`] } },
};

/** «End-to-end» se marca en inglés para que el lector de pantalla lo pronuncie bien (WCAG 3.1.2). */
export const nombreAlcance = (alcance, i = 'es') => (alcance === 'End-to-end' ? (i === 'en' ? 'End-to-end' : '<span lang="en">End-to-end</span>') : tr(i, alcance));

export const nombreTema = (id, i = 'es') => tr(i, TEMAS.get(CASOS[id].tema));

export const icono = (id) => `<span class="caso-ico" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${ICONOS[CASOS[id].icono]}</svg></span>`;

/** Encabezado de una tarjeta: ícono y tema, sin número. */
const encabezado = (id, i = 'es') => `<div class="caso-top">${icono(id)}<p class="caso-n">${nombreTema(id, i)}</p></div>`;

/** Encabezado de la página de un caso: el mismo ícono y el mismo tema que su tarjeta. */
export const encabezadoPagina = (id, i = 'es') => `<div class="caso-top caso-top-pagina">${icono(id)}<p class="case-kicker">${nombreTema(id, i)}</p></div>`;

/**
 * Índice «En este caso»: lateral y fijo en escritorio, plegable y fijo arriba en celular.
 * Se generan dos menús con los mismos enlaces y el CSS muestra solo uno según el ancho, así nunca hay dos a la vez.
 * Sin JavaScript los dos funcionan como enlaces; con JavaScript marcan la sección que está en pantalla.
 * @param {Array<[string, string, Array<[string, string]>?]>} items [id de la sección, texto, subsecciones]
 */
export function indiceCaso(items, i = 'es') {
  const titulo = i === 'en' ? 'In this case study' : 'En este caso';
  const lista = items.map(([id, t, subs]) => `<li><a href="#${id}" data-indice="${id}">${t}</a>${subs ? `<ol>${subs.map(([s, st]) => `<li><a href="#${s}" data-indice="${s}">${st}</a></li>`).join('')}</ol>` : ''}</li>`).join('\n      ');
  return `<nav aria-label="${titulo}" class="indice indice-lateral">
    <p class="indice-t">${titulo}</p>
    <ol class="indice-l">
      ${lista}
    </ol>
  </nav>
  <nav aria-label="${titulo}" class="indice indice-movil">
    <details>
      <summary><span class="indice-t">${titulo}</span><span class="indice-actual" data-indice-actual></span><span class="indice-flecha" aria-hidden="true"></span></summary>
      <ol class="indice-l">
      ${lista}
      </ol>
    </details>
  </nav>`;
}

/** Etiquetas después de la descripción, siempre en el mismo orden: plataforma, alcance, año si es retrospectiva y, si no está listo, estado. */
export function etiquetas(id, i = 'es') {
  const { plataforma, alcance, estado, retro } = CASOS[id];
  const l = L[i];
  return `<dl class="etiquetas">
        <div><dt>${l.plataforma}</dt><dd>${tr(i, plataforma)}</dd></div>
        <div><dt>${l.alcance}</dt><dd>${nombreAlcance(alcance, i)}</dd></div>
        ${retro ? `<div><dt>${l.retro}</dt><dd>${retro}</dd></div>` : ''}
        ${estado ? `<div class="estado-caso"><dt>${l.estado}</dt><dd>${tr(i, estado)}</dd></div>` : ''}
      </dl>`;
}

/** Las mismas etiquetas como filas de la ficha (dl.facts) en la página de cada caso. Un tema de retrospectiva no está en el Mapa: va sin enlace. */
export function hechosEtiquetas(id, i = 'es') {
  const { plataforma, alcance, retro } = CASOS[id];
  const l = L[i];
  const tema = retro ? nombreTema(id, i) : enlace(i, '/#mapa', nombreTema(id, i));
  return `<div><dt>${l.tema}</dt><dd>${tema}</dd></div>
    <div><dt>${l.plataforma}</dt><dd>${tr(i, plataforma)}</dd></div>
    <div><dt>${l.alcance}</dt><dd>${enlace(i, '/portfolio/#etiquetas', nombreAlcance(alcance, i))}</dd></div>`;
}

/** Tarjeta grande: el caso que se puede leer completo. */
/** «(in Spanish)» dentro de una tarjeta que es un enlace a una página aún sin traducción. */
const enEspanol = (d) => (d.es ? ' <span class="en-es">(in Spanish)</span>' : '');
const hreflang = (d) => (d.es ? ' hreflang="es"' : '');

export function tarjetaCaso(id, i = 'es') {
  const c = CASOS[id];
  const l = L[i];
  const [nombre, partes] = c.entregable;
  const d = destino(i, c.href);
  return `<a class="caso-feature" href="${d.href}"${hreflang(d)}>
      ${c.ilustracion ? ilustracion(c.ilustracion) : ''}
      ${encabezado(id, i)}
      <h3 class="caso-t">${texto(id, 'titulo', i)}</h3>
      <p class="caso-d">${texto(id, 'descripcion', i)}</p>
      ${etiquetas(id, i)}
      ${c.etapas ? `<p class="etapas-l" id="etapas-${id}">${l.etapas(c.etapas.length)}</p>
      <ol class="etapas" aria-labelledby="etapas-${id}">${c.etapas.map((e) => `<li>${tr(i, e)}</li>`).join('')}</ol>` : ''}
      <div class="entregable">
        <p class="etapas-l" id="entregable-${id}">${l.entregable}: <b>${tr(i, nombre)}</b></p>
        <ul class="chips" aria-labelledby="entregable-${id}">${partes.map((p) => `<li class="chip">${tr(i, p)}</li>`).join('')}</ul>
      </div>
      <span class="caso-cta">${texto(id, 'cta', i)}${enEspanol(d)}</span>
    </a>`;
}


/**
 * Procedencia: de dónde sale el caso, dicho en la tarjeta para que nadie lea una simulación como un resultado medido. Los
 * de pagos son propuestas de autor con datos simulados; este sitio, un proyecto propio con su código a la vista; los
 * anteriores, proyectos reales contados en retrospectiva, con su año. Va destacada (Andrés, 27 de diciembre de 2026) con
 * la forma de las etiquetas de procedencia de «Comprobante»: qué es, en negritas, y con qué se cuenta. El ícono y las
 * palabras la distinguen; el color solo acompaña.
 */
const PROCEDENCIA = { simulado: 'lapiz', propio: 'codigo', real: 'maletin' };
function procedencia(id, i = 'es') {
  const c = CASOS[id];
  const clase = c.retro ? 'real' : c.codigoPublico ? 'propio' : 'simulado';
  const [que, detalle] = L[i].tipo[clase];
  return `<p class="procedencia ${clase}">${svgIcono(PROCEDENCIA[clase], 'proc-ico')}<span><b>${que}</b> · <span class="proc-con">${typeof detalle === 'function' ? detalle(c.retro) : detalle}</span></span></p>`;
}

/** Fila «Qué entregué» de la ficha (dl.facts) en la página de cada caso. */
export const hechoEntregado = (id, i = 'es') => `<div><dt>${L[i].entregue}</dt><dd>${texto(id, 'entregue', i)}</dd></div>`;

/**
 * Tarjeta de «Proyectos destacados» (portada): como la del portfolio, toda la tarjeta es un solo enlace a la página del
 * caso, sin enlaces dentro, y lleva la clase .caso-feature para responder igual al cursor, al teclado y al dedo.
 * Orden de lectura: portada ilustrada → ícono y tema → título corto → procedencia → descripción breve (el reto y mi
 * participación) → a dónde lleva. Plataforma, alcance y entregables están en la ficha de la página del caso.
 */
export function tarjetaProyecto(id, i = 'es') {
  const c = CASOS[id];
  if (!c.href) throw new Error(`Caso ${id}: un proyecto destacado necesita página propia`);
  const d = destino(i, c.href);
  return `<a class="caso-feature proyecto" href="${d.href}"${hreflang(d)}>
        ${c.ilustracion ? ilustracion(c.ilustracion) : ''}
        ${encabezado(id, i)}
        <h3 class="proyecto-t">${texto(id, 'corto', i)}</h3>
        ${procedencia(id, i)}
        <p class="proyecto-d">${texto(id, 'breve', i)}</p>
        <span class="caso-cta">${texto(id, 'cta', i)}${enEspanol(d)}</span>
      </a>`;
}

/** Fila compacta: el caso enlazado si ya se puede leer, o anunciado si está en preparación, con su portada ilustrada. */
export function filaCaso(id, i = 'es') {
  const c = CASOS[id];
  const t = texto(id, 'titulo', i);
  const titulo = c.href ? enlace(i, c.href, t) : t;
  if (!c.ilustracion) return `<div class="proximo">
        ${encabezado(id, i)}
        <h3>${titulo}</h3>
        <p>${texto(id, 'descripcion', i)}</p>
        ${etiquetas(id, i)}
      </div>`;
  // Con portada: a un lado del texto si la fila es ancha y arriba si es angosta (columna de la portada, celular).
  return `<div class="proximo con-ilu"><div class="proximo-in">
        ${ilustracion(c.ilustracion)}
        <div>
        ${encabezado(id, i)}
        <h3>${titulo}</h3>
        <p>${texto(id, 'descripcion', i)}</p>
        ${etiquetas(id, i)}
        </div>
      </div></div>`;
}

/** Leyenda del portfolio: qué significa cada etiqueta. */
export function leyendaAlcances(i = 'es') {
  const mapa = enlace(i, '/#mapa', i === 'en' ? 'Ecosystem map' : 'Mapa del ecosistema');
  const intro = i === 'en'
    ? `Next to the icon is the <b>topic</b>: the payment rail or the thread of the ${mapa} it covers, or the product, if the case is a complete product. Below the description, the <b>platform</b> says where it lives and the <b>scope</b> says how far it goes, from smallest to largest:`
    : `Junto al ícono va el <b>tema</b>: el riel de pago o el hilo del ${mapa} que recorre, o el producto, si el caso es un producto completo. Debajo de la descripción, la <b>plataforma</b> dice dónde vive y el <b>alcance</b>, hasta dónde llega, de menor a mayor:`;
  return `<div class="leyenda" id="etiquetas">
      <p class="lead-label">${i === 'en' ? 'How to read each case' : 'Cómo leer cada caso'}</p>
      <p>${intro}</p>
      <ol class="alcances">
        ${ALCANCES.map(([a, d]) => `<li><b>${nombreAlcance(a, i)}</b><span>${tr(i, d)}</span></li>`).join('\n        ')}
      </ol>
    </div>`;
}

/** Quién usa una parte del PRD: el primer rol, destacado, es a quien más le sirve. */
export function loUsa(parte, i = 'es') {
  const fila = PARTES_PRD.find(([p]) => p === parte);
  if (!fila) throw new Error(`Parte del PRD desconocida: «${parte}»`);
  const [principal, ...otros] = fila[2].map((q) => tr(i, q));
  const [sobreTodo, tambien] = i === 'en' ? ['Most useful to: ', '. Also to: '] : ['Le sirve sobre todo a: ', '. También a: '];
  return `<span class="lo-usa"><span class="vh">${sobreTodo}</span><span class="chip principal">${principal}</span>${otros.length ? `<span class="vh">${tambien}</span>${otros.map((q) => `<span class="chip">${q}</span>`).join(' ')}` : ''}</span>`;
}

/** Anatomía del PRD: cada parte, en orden de lectura, con quién la usa. */
export function anatomiaPrd(i = 'es') {
  return `<ol class="anatomia">
      ${PARTES_PRD.map(([p, d]) => `<li><b>${tr(i, p)}</b><span>${tr(i, d)}</span>${loUsa(p, i)}</li>`).join('\n      ')}
    </ol>`;
}
