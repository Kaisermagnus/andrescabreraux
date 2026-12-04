// Casos del portfolio: una sola fuente para la portada, el portfolio y la ficha de cada caso.
// Cada tarjeta tiene la misma anatomía: ícono, número y estado, título, descripción corta y tres etiquetas
// con vocabulario fijo:
//   Tema: el riel de pago o el hilo del Mapa del ecosistema que recorre el caso (src/partials/mapa.mjs).
//   Plataforma: dónde vive el caso.
//   Alcance: hasta dónde llega, de menor a mayor; «End-to-end» exige producto completo y llegar a producción.
// Las tarjetas destacadas suman sus entregables, con el mismo vocabulario que la tabla «De punta a punta».
import { HILOS } from './partials/mapa.mjs';

export const ALCANCES = [
  ['Módulo', 'Una función dentro de un producto.'],
  ['Flujo', 'Un recorrido completo que cruza varias pantallas o módulos.'],
  ['Producto', 'Un producto completo, de la investigación al diseño.'],
  ['End-to-end', 'Un producto completo, de la investigación a producción: código, pruebas, despliegue y seguridad.'],
];

export const ENTREGABLES = [
  'Lectura de la norma', 'Research', 'PRD', 'Laboratorio', 'Historias y criterios', 'Matriz de trazabilidad',
  'Sistema de diseño', 'Código', 'Pruebas automáticas', 'Despliegue', 'Seguridad',
];

/** Íconos de línea, 24 × 24, decorativos: el título ya dice de qué trata cada caso. */
const ICONOS = {
  sitio: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8.5h18M10 12.5l-2 2 2 2M14 12.5l2 2-2 2"/>',
  transferencia: '<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',
  disputa: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 9h19M11 13.2a1.8 1.8 0 1 1 2.6 1.6c-.5.3-.8.6-.8 1.1M12.8 17.6v.01"/>',
  conciliacion: '<path d="M12 4v16M7.5 20h9M4.5 7.5h15M4.5 7.5 2 13.5M4.5 7.5 7 13.5M19.5 7.5 17 13.5M19.5 7.5l2.5 6M2 13.5a2.5 2.5 0 0 0 5 0M17 13.5a2.5 2.5 0 0 0 5 0"/>',
};

export const CASOS = {
  '01': {
    href: '/portfolio/guias-banxico/', estado: 'Propuesta de autor con datos simulados', icono: 'transferencia',
    titulo: 'Transferencias móviles adaptadas a las nuevas Guías de Banxico',
    descripcion: 'Son obligatorias a partir del 14 de diciembre de 2026. Las convertí en un PRD, probé el flujo antes de escribir historias y rastreé cada requisito hasta su prueba.',
    temas: ['spei'], plataforma: 'App móvil', alcance: 'Flujo',
    etapas: ['Inicio', 'Captura', 'Revisión', 'Notificación'],
    entregables: ['PRD', 'Laboratorio', 'Historias y criterios', 'Matriz de trazabilidad'],
    cta: 'Leer el caso',
  },
  '00': {
    href: '/portfolio/este-sitio/', estado: 'En curso', icono: 'sitio',
    titulo: 'Este sitio, de la entrevista a producción',
    descripcion: 'La evidencia técnica de mi titular: research, diseño, código, pruebas, despliegue y seguridad, cada fase con su comprobante público en el repositorio.',
    temas: [], plataforma: 'Sitio web', alcance: 'End-to-end',
    entregables: ['Sistema de diseño', 'Código', 'Pruebas automáticas', 'Seguridad'],
    cta: 'Ver cómo se construye',
  },
  '02': {
    estado: 'En preparación', icono: 'disputa',
    titulo: 'Del «no reconozco este cargo» a la resolución',
    descripcion: 'Un cargo no reconocido, recorrido por tarjetahabiente, comercio y operación: dos relojes, dos cobros provisionales y el agregador cargando el riesgo en medio.',
    temas: ['rech'], plataforma: 'App móvil y dashboard web', alcance: 'Flujo',
  },
  '03': {
    estado: 'En preparación', icono: 'conciliacion',
    titulo: 'Por qué el comercio no confía en su depósito',
    descripcion: 'Conciliación: explicar un depósito al centavo, con fines de semana, devoluciones y contracargos que llegan después del corte.',
    temas: ['tp', 'cnp'], plataforma: 'Dashboard web', alcance: 'Módulo',
  },
};

// El vocabulario es cerrado: si un caso usa un tema, alcance o entregable que no existe, el sitio no se genera.
const TEMAS = new Map(HILOS.map((h) => [h.id, h.nombre]));
for (const [id, c] of Object.entries(CASOS)) {
  const mal = [
    ...c.temas.filter((t) => !TEMAS.has(t)).map((t) => `tema «${t}»`),
    ...(ALCANCES.some(([a]) => a === c.alcance) ? [] : [`alcance «${c.alcance}»`]),
    ...(c.entregables || []).filter((e) => !ENTREGABLES.includes(e)).map((e) => `entregable «${e}»`),
    ...(ICONOS[c.icono] ? [] : [`ícono «${c.icono}»`]),
  ];
  if (mal.length) throw new Error(`Caso ${id}: ${mal.join(', ')} no está en el vocabulario de src/casos.mjs`);
}

/** «End-to-end» se marca en inglés para que el lector de pantalla lo pronuncie bien (WCAG 3.1.2). */
export const nombreAlcance = (alcance) => (alcance === 'End-to-end' ? '<span lang="en">End-to-end</span>' : alcance);

/** «Tarjeta presente y tarjeta no presente»: los temas en una frase, con el nombre que usa el mapa. */
const nombreTemas = (temas) => temas.map((t, i) => (i ? TEMAS.get(t).replace(/^\p{Lu}/u, (l) => l.toLowerCase()) : TEMAS.get(t))).join(' y ');

export const icono = (id) => `<span class="caso-ico" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${ICONOS[CASOS[id].icono]}</svg></span>`;

/** Etiquetas de un caso, siempre en el mismo orden: tema, plataforma y alcance. */
export function etiquetas(id) {
  const { temas, plataforma, alcance } = CASOS[id];
  return `<dl class="etiquetas">
        ${temas.length ? `<div><dt>Tema</dt><dd>${nombreTemas(temas)}</dd></div>` : ''}
        <div><dt>Plataforma</dt><dd>${plataforma}</dd></div>
        <div><dt>Alcance</dt><dd>${nombreAlcance(alcance)}</dd></div>
      </dl>`;
}

/** Las mismas etiquetas como filas de la ficha (dl.facts) en la página de cada caso. */
export function hechosEtiquetas(id) {
  const { temas, plataforma, alcance } = CASOS[id];
  return `${temas.length ? `<div><dt>Tema</dt><dd><a href="/#mapa">${nombreTemas(temas)}</a></dd></div>\n    ` : ''}<div><dt>Plataforma</dt><dd>${plataforma}</dd></div>
    <div><dt>Alcance</dt><dd><a href="/portfolio/#etiquetas">${nombreAlcance(alcance)}</a></dd></div>`;
}

/** Tarjeta grande: el caso que se puede leer completo. */
export function tarjetaCaso(id) {
  const c = CASOS[id];
  return `<a class="caso-feature" href="${c.href}">
      <div class="caso-top">${icono(id)}<p class="caso-n">Caso ${id} · ${c.estado}</p></div>
      <h3 class="caso-t">${c.titulo}</h3>
      <p class="caso-d">${c.descripcion}</p>
      ${etiquetas(id)}
      ${c.etapas ? `<p class="etapas-l" id="etapas-${id}">Las ${c.etapas.length} etapas que fija la norma</p>
      <ol class="etapas" aria-labelledby="etapas-${id}">${c.etapas.map((e) => `<li>${e}</li>`).join('')}</ol>` : ''}
      <p class="etapas-l" id="entregables-${id}">Entregables</p>
      <ul class="chips" aria-labelledby="entregables-${id}">${c.entregables.map((e) => `<li class="chip">${e}</li>`).join('')}</ul>
      <span class="caso-cta">${c.cta}</span>
    </a>`;
}

/** Fila compacta: el caso enlazado si ya se puede leer, o anunciado si está en preparación. */
export function filaCaso(id) {
  const c = CASOS[id];
  const titulo = c.href ? `<a href="${c.href}">${c.titulo}</a>` : c.titulo;
  return `<div class="proximo">
        <div class="caso-top">${icono(id)}<p class="caso-n">Caso ${id} · ${c.estado}</p></div>
        <h3>${titulo}</h3>
        <p>${c.descripcion}</p>
        ${etiquetas(id)}
      </div>`;
}

/** Leyenda del portfolio: qué significa cada etiqueta. */
export function leyendaAlcances() {
  return `<div class="leyenda" id="etiquetas">
      <p class="lead-label">Cómo leer las etiquetas</p>
      <p><b>Tema</b> dice qué riel de pago o qué hilo del <a href="/#mapa">Mapa del ecosistema</a> recorre el caso. <b>Plataforma</b> dice dónde vive: sitio web, app móvil, dashboard web, terminal MPOS o checkout. <b>Alcance</b> dice hasta dónde llega, de menor a mayor:</p>
      <ol class="alcances">
        ${ALCANCES.map(([a, d]) => `<li><b>${nombreAlcance(a)}</b><span>${d}</span></li>`).join('\n        ')}
      </ol>
    </div>`;
}
