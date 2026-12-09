// Casos del portfolio: una sola fuente para la portada, el portfolio y la ficha de cada caso.
// El Caso 00 es la cara del portfolio: Banxico; después la marca personal y los demás (decidido por Andrés, 5 de diciembre de 2026).
// Cada tarjeta se lee en el mismo orden (decidido por Andrés, 4 de diciembre de 2026):
//   «Caso NN · Tema» → título que dice qué es → descripción de 30 palabras o menos → plataforma, alcance y estado.
// Tema: el riel de pago o el hilo del Mapa del ecosistema; si el caso es un producto completo, el producto.
// Los casos de pagos (00 a 03) cuentan experiencia propia como propuesta de autor con datos simulados: lo que sé hacer,
// sin pantallas, datos ni cifras de ningún empleador.
// Los casos anteriores (desde el 04, decidido por Andrés el 9 de diciembre de 2026) son retrospectivas de proyectos reales:
// proceso y aprendizaje sin pantallas, logos ni cifras de clientes, y cierran con «Si lo hiciera hoy» con datos simulados.
// Su tema es la industria, porque el Mapa del ecosistema solo tiene rieles de pago; `retro` es el año del proyecto.
import { HILOS, PLATAFORMAS } from './partials/mapa.mjs';
import { ICONOS } from './iconos.mjs';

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
 * Habilidades de la portada. Ya no van sueltas en una fila: cada caso estrella muestra las que demuestra
 * (Andrés, 8 de diciembre de 2026). Vocabulario cerrado: una habilidad que no esté aquí no genera el sitio.
 * Caben en una fila de la tarjeta: tres cortas o dos largas, o el botón sale del primer pliegue en 1366×768.
 */
export const HABILIDADES = ['UX Research', 'Estrategia de producto', 'PRD', 'Prototipado', 'Diseño de interacción', 'Accesibilidad', 'Pagos', 'Regulación mexicana'];

export const CASOS = {
  '00': {
    href: '/portfolio/guias-banxico/', tema: 'spei', icono: 'transferencia',
    titulo: 'Transferencias móviles adaptadas a las nuevas Guías de Banxico',
    descripcion: 'Son obligatorias a partir del 14 de diciembre de 2026. Las convertí en un PRD, probé el flujo antes de escribir historias y rastreé cada requisito hasta su prueba.',
    plataforma: 'App móvil', alcance: 'Flujo',
    etapas: ['Inicio', 'Captura', 'Revisión', 'Notificación'],
    entregable: ['PRD', ['Resumen ejecutivo', 'Diagramas de flujo', 'Historias de usuario', 'Bocetos', 'Casos de uso', 'Reglas de cada campo', 'Reglas del sistema']],
    habilidades: ['UX Research', 'PRD', 'Regulación mexicana'],
    cta: 'Leer el caso',
  },
  '01': {
    href: '/portfolio/este-sitio/', tema: 'marca', icono: 'sitio', estado: 'En curso',
    titulo: 'Este sitio, diseñado y programado de punta a punta con IA',
    descripcion: 'Lo llevé del research al despliegue con IA como copiloto: diseño, código, pruebas y seguridad, cada fase con su comprobante público en el repositorio.',
    plataforma: 'Sitio web', alcance: 'End-to-end',
    entregable: ['El sitio en producción', ['Sistema de diseño', 'Código', 'Pruebas automáticas', 'Seguridad']],
    habilidades: ['Diseño de interacción', 'Accesibilidad'],
    cta: 'Ver cómo se construye',
  },
  '02': {
    tema: 'tp', icono: 'terminal', estado: 'En preparación',
    titulo: 'Cobro en restaurantes: zonas y meseros con PIN en la terminal',
    descripcion: 'Operar la terminal MPOS por zonas y que cada mesero cobre con su PIN, para saber quién cobró qué y dónde.',
    plataforma: 'Terminal MPOS', alcance: 'Módulo',
  },
  '03': {
    tema: 'coop', icono: 'cooperativa', estado: 'En preparación',
    titulo: 'De la invitación al primer gasto: la app de una cooperativa de consumo',
    descripcion: 'Las personas socias entran por invitación, abren su cuenta con biométricos, ingresan dinero en efectivo o con tarjeta y gastan con su tarjeta o en el marketplace.',
    plataforma: 'App móvil', alcance: 'End-to-end',
  },
  '04': {
    href: '/portfolio/credito-personal/', tema: 'credito', icono: 'moneda', retro: 2018,
    titulo: 'Crédito personal en línea: la solicitud empieza en la calculadora',
    descripcion: 'Investigué qué necesita quien pide un préstamo en línea, ordené el sitio alrededor de la calculadora y lo probé en tres rondas cortas con el equipo de desarrollo.',
    plataforma: 'Sitio web', alcance: 'End-to-end',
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
    ...(c.habilidades || []).filter((h) => !HABILIDADES.includes(h)).map((h) => `habilidad «${h}»`),
    ...(c.descripcion.split(/\s+/).length > 30 ? ['descripción de más de 30 palabras'] : []),
    ...(c.retro !== undefined && !/^(19|20)\d\d$/.test(String(c.retro)) ? [`año de retrospectiva «${c.retro}»`] : []),
  ];
  if (mal.length) throw new Error(`Caso ${id}: ${mal.join(', ')} no cumple el vocabulario de src/casos.mjs`);
}

/** «End-to-end» se marca en inglés para que el lector de pantalla lo pronuncie bien (WCAG 3.1.2). */
export const nombreAlcance = (alcance) => (alcance === 'End-to-end' ? '<span lang="en">End-to-end</span>' : alcance);

export const nombreTema = (id) => TEMAS.get(CASOS[id].tema);

export const icono = (id) => `<span class="caso-ico" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${ICONOS[CASOS[id].icono]}</svg></span>`;

const encabezado = (id) => `<div class="caso-top">${icono(id)}<p class="caso-n">Caso ${id} · ${nombreTema(id)}</p></div>`;

/** Encabezado de la página de un caso: el mismo ícono y la misma línea «Caso NN · Tema» que su tarjeta. */
export const encabezadoPagina = (id) => `<div class="caso-top caso-top-pagina">${icono(id)}<p class="case-kicker">Caso ${id} · ${nombreTema(id)}</p></div>`;

/**
 * Índice «En este caso»: lateral y fijo en escritorio, plegable y fijo arriba en celular.
 * Se generan dos menús con los mismos enlaces y el CSS muestra solo uno según el ancho, así nunca hay dos a la vez.
 * Sin JavaScript los dos funcionan como enlaces; con JavaScript marcan la sección que está en pantalla.
 * @param {Array<[string, string, Array<[string, string]>?]>} items [id de la sección, texto, subsecciones]
 */
export function indiceCaso(items) {
  const lista = items.map(([id, t, subs]) => `<li><a href="#${id}" data-indice="${id}">${t}</a>${subs ? `<ol>${subs.map(([s, st]) => `<li><a href="#${s}" data-indice="${s}">${st}</a></li>`).join('')}</ol>` : ''}</li>`).join('\n      ');
  return `<nav aria-label="En este caso" class="indice indice-lateral">
    <p class="indice-t">En este caso</p>
    <ol class="indice-l">
      ${lista}
    </ol>
  </nav>
  <nav aria-label="En este caso" class="indice indice-movil">
    <details>
      <summary><span class="indice-t">En este caso</span><span class="indice-actual" data-indice-actual></span><span class="indice-flecha" aria-hidden="true"></span></summary>
      <ol class="indice-l">
      ${lista}
      </ol>
    </details>
  </nav>`;
}

/** Etiquetas después de la descripción, siempre en el mismo orden: plataforma, alcance, año si es retrospectiva y, si no está listo, estado. */
export function etiquetas(id) {
  const { plataforma, alcance, estado, retro } = CASOS[id];
  return `<dl class="etiquetas">
        <div><dt>Plataforma</dt><dd>${plataforma}</dd></div>
        <div><dt>Alcance</dt><dd>${nombreAlcance(alcance)}</dd></div>
        ${retro ? `<div><dt>Retrospectiva</dt><dd>${retro}</dd></div>` : ''}
        ${estado ? `<div class="estado-caso"><dt>Estado</dt><dd>${estado}</dd></div>` : ''}
      </dl>`;
}

/** Las mismas etiquetas como filas de la ficha (dl.facts) en la página de cada caso. Un tema de retrospectiva no está en el Mapa: va sin enlace. */
export function hechosEtiquetas(id) {
  const { plataforma, alcance, retro } = CASOS[id];
  const tema = retro ? nombreTema(id) : `<a href="/#mapa">${nombreTema(id)}</a>`;
  return `<div><dt>Tema</dt><dd>${tema}</dd></div>
    <div><dt>Plataforma</dt><dd>${plataforma}</dd></div>
    <div><dt>Alcance</dt><dd><a href="/portfolio/#etiquetas">${nombreAlcance(alcance)}</a></dd></div>`;
}

/** Tarjeta grande: el caso que se puede leer completo. */
export function tarjetaCaso(id) {
  const c = CASOS[id];
  const [nombre, partes] = c.entregable;
  return `<a class="caso-feature" href="${c.href}">
      ${encabezado(id)}
      <h3 class="caso-t">${c.titulo}</h3>
      <p class="caso-d">${c.descripcion}</p>
      ${etiquetas(id)}
      ${c.etapas ? `<p class="etapas-l" id="etapas-${id}">Las ${c.etapas.length} etapas que fija la norma</p>
      <ol class="etapas" aria-labelledby="etapas-${id}">${c.etapas.map((e) => `<li>${e}</li>`).join('')}</ol>` : ''}
      <div class="entregable">
        <p class="etapas-l" id="entregable-${id}">Entregable: <b>${nombre}</b></p>
        <ul class="chips" aria-labelledby="entregable-${id}">${partes.map((p) => `<li class="chip">${p}</li>`).join('')}</ul>
      </div>
      <span class="caso-cta">${c.cta}</span>
    </a>`;
}

const FLECHA = '<svg viewBox="0 0 24 24" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

/**
 * Tarjeta estrella del inicio de la portada: toda la tarjeta es un solo enlace a la página del caso, sin enlaces dentro.
 * Lleva el mismo ícono, la misma línea «Caso NN · Tema» y el mismo título que la tarjeta del portfolio, y en vez de la
 * descripción, las habilidades que ese caso demuestra. Solo un caso con página puede ser estrella.
 */
export function tarjetaEstrella(id) {
  const c = CASOS[id];
  if (!c.href || !c.habilidades?.length) throw new Error(`Caso ${id}: una tarjeta estrella necesita página propia y habilidades`);
  return `<a class="estrella" href="${c.href}">
          <div class="caso-top">${icono(id)}<p class="caso-n">Caso ${id} · ${nombreTema(id)}${c.estado ? `<span class="vh">. Estado: </span><span class="estrella-estado">${c.estado}</span>` : ''}</p><span class="estrella-ir" aria-hidden="true">${FLECHA}</span></div>
          <h2 class="estrella-t">${c.titulo}</h2>
          <ul class="chips" aria-label="Lo que demuestra">${c.habilidades.map((h) => `<li class="chip">${h}</li>`).join('')}</ul>
        </a>`;
}

/** Fila compacta: el caso enlazado si ya se puede leer, o anunciado si está en preparación. */
export function filaCaso(id) {
  const c = CASOS[id];
  const titulo = c.href ? `<a href="${c.href}">${c.titulo}</a>` : c.titulo;
  return `<div class="proximo">
        ${encabezado(id)}
        <h3>${titulo}</h3>
        <p>${c.descripcion}</p>
        ${etiquetas(id)}
      </div>`;
}

/** Leyenda del portfolio: qué significa cada etiqueta. */
export function leyendaAlcances() {
  return `<div class="leyenda" id="etiquetas">
      <p class="lead-label">Cómo leer cada caso</p>
      <p>Junto al número va el <b>tema</b>: el riel de pago o el hilo del <a href="/#mapa">Mapa del ecosistema</a> que recorre, o el producto, si el caso es un producto completo. Debajo de la descripción, la <b>plataforma</b> dice dónde vive y el <b>alcance</b>, hasta dónde llega, de menor a mayor:</p>
      <ol class="alcances">
        ${ALCANCES.map(([a, d]) => `<li><b>${nombreAlcance(a)}</b><span>${d}</span></li>`).join('\n        ')}
      </ol>
    </div>`;
}

/** Quién usa una parte del PRD: el primer rol, destacado, es a quien más le sirve. */
export function loUsa(parte) {
  const fila = PARTES_PRD.find(([p]) => p === parte);
  if (!fila) throw new Error(`Parte del PRD desconocida: «${parte}»`);
  const [principal, ...otros] = fila[2];
  return `<span class="lo-usa"><span class="vh">Le sirve sobre todo a: </span><span class="chip principal">${principal}</span>${otros.length ? `<span class="vh">. También a: </span>${otros.map((q) => `<span class="chip">${q}</span>`).join(' ')}` : ''}</span>`;
}

/** Anatomía del PRD: cada parte, en orden de lectura, con quién la usa. */
export function anatomiaPrd() {
  return `<ol class="anatomia">
      ${PARTES_PRD.map(([p, d]) => `<li><b>${p}</b><span>${d}</span>${loUsa(p)}</li>`).join('\n      ')}
    </ol>`;
}
