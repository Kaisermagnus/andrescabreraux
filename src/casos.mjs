// Etiquetas de los casos del portfolio: una sola fuente para la portada, el portfolio y cada caso.
//   Plataforma: dónde vive el caso.
//   Alcance: escala de menor a mayor; «End-to-end» exige producto completo y llegar a producción.

export const ALCANCES = [
  ['Módulo', 'Una función dentro de un producto.'],
  ['Flujo', 'Un recorrido completo que cruza varias pantallas o módulos.'],
  ['Producto', 'Un producto completo, de la investigación al diseño.'],
  ['End-to-end', 'Un producto completo, de la investigación a producción: código, pruebas, despliegue y seguridad.'],
];

export const CASOS = {
  '00': { plataforma: 'Sitio web', alcance: 'End-to-end' },
  '01': { plataforma: 'App móvil', alcance: 'Flujo' },
  '02': { plataforma: 'App móvil y dashboard web', alcance: 'Flujo' },
  '03': { plataforma: 'Dashboard web', alcance: 'Módulo' },
};

const nivel = (alcance) => ALCANCES.findIndex(([a]) => a === alcance) + 1;

/** «End-to-end» se marca en inglés para que el lector de pantalla lo pronuncie bien (WCAG 3.1.2). */
export const nombreAlcance = (alcance) => (alcance === 'End-to-end' ? '<span lang="en">End-to-end</span>' : alcance);

/** Cuatro puntos: los llenos dicen hasta dónde llega el caso. Decorativo: el texto ya lo dice. */
export function escala(alcance, { conTexto = true } = {}) {
  const n = nivel(alcance);
  const puntos = `<span class="escala" aria-hidden="true">${ALCANCES.map((_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span>`;
  return conTexto ? `${puntos}<span class="vh">, ${n} de ${ALCANCES.length}</span>` : puntos;
}

/** Etiquetas de un caso, para tarjetas y listas. */
export function etiquetas(id) {
  const { plataforma, alcance } = CASOS[id];
  return `<dl class="etiquetas">
        <div><dt>Plataforma</dt><dd>${plataforma}</dd></div>
        <div><dt>Alcance</dt><dd>${nombreAlcance(alcance)}${escala(alcance)}</dd></div>
      </dl>`;
}

/** Las mismas etiquetas como filas de la ficha (dl.facts) en la página de cada caso. */
export function hechosEtiquetas(id) {
  const { plataforma, alcance } = CASOS[id];
  return `<div><dt>Plataforma</dt><dd>${plataforma}</dd></div>
    <div><dt>Alcance</dt><dd><a href="/portfolio/#etiquetas">${nombreAlcance(alcance)}</a>${escala(alcance)}</dd></div>`;
}

/** Leyenda del portfolio: qué significa cada nivel de alcance. */
export function leyendaAlcances() {
  return `<div class="leyenda" id="etiquetas">
      <p class="lead-label">Cómo leer las etiquetas</p>
      <p><b>Plataforma</b> dice dónde vive el caso: sitio web, app móvil, dashboard web, terminal MPOS o checkout. <b>Alcance</b> dice hasta dónde llega, de menor a mayor:</p>
      <ol class="alcances">
        ${ALCANCES.map(([a, d]) => `<li>${escala(a, { conTexto: false })}<b>${nombreAlcance(a)}</b><span>${d}</span></li>`).join('\n        ')}
      </ol>
    </div>`;
}
