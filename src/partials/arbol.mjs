// Árbol de fases: el marco de trabajo en un vistazo (portada / y /en/, y arriba de la página Cómo pienso).
// Se lee sin JavaScript: listas HTML anidadas, no una imagen, para que lo lean el lector de pantalla y el buscador.
// Va de arriba abajo en cualquier pantalla (Andrés, 20 de diciembre de 2026: «en desktop y obvio mobile, vertical»):
// · Capas: Cumplimiento (manda) y Seguridad (atraviesa), arriba de todo.
// · Tronco: 6 fases en orden, en dos tramos con su rótulo, Construir (1–4) y Verificar (5–6).
// · Según el proyecto: Datos, IA y Posicionamiento, en un recuadro punteado aparte (no van en orden).
// Cada fase dice qué hacen sus disciplinas en 30 palabras o menos (desc, en src/marco.mjs) y las nombra en línea.
// El punto relleno y la etiqueta marcan las fases con agente de IA.
// Recorrer una decisión: un <details> nativo (se abre con teclado y anuncia si está abierto) cuenta la decisión del caso
// de Banxico y nombra sus 8 disciplinas; con él abierto, el árbol las resalta con peso, borde y color, no solo color.
import { CAPAS, TRONCO, SEGUN_PROYECTO, FASES, disciplinasDe, CON_AGENTE } from '../marco.mjs';
import { enlace } from '../i18n.mjs';

const lista = (i, xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${i === 'en' ? 'and' : 'y'} ${xs.at(-1)}`);

/**
 * @param {'es'|'en'} i idioma de la página
 * @param {{ enlaces?: boolean, decision?: string }} [op] enlaces: el nombre de cada fase lleva a su sección (solo en la
 *   página Cómo pienso, donde las secciones existen); decision: a dónde lleva «Ver la decisión completa».
 */
export function arbol(i = 'es', { enlaces = false, decision = '/como-pienso/#una-decision' } = {}) {
  const t = (es, en) => (i === 'en' ? en : es);
  const nombre = (f) => (enlaces ? `<a href="#${f.id}">${f[i]}</a>` : f[i]);
  const agente = (f) => (f.agente ? `<span class="tag agente">${t('Agente de IA', 'AI agent')}</span>` : '');
  const tocadas = FASES.flatMap(disciplinasDe).filter((d) => d.d);
  const hoja = (d) => (d.d
    ? `<li class="d">${d[i]}<span class="vh rec-sr">${t(`, una de las ${tocadas.length} de la decisión`, `, one of the decision’s ${tocadas.length}`)}</span></li>`
    : `<li>${d[i]}</li>`);
  const hojas = (ds) => `<ul class="hojas" role="list">${ds.map(hoja).join('')}</ul>`;
  const fasesTocadas = FASES.filter((f) => disciplinasDe(f).some((d) => d.d)).length;
  const verDecision = decision.startsWith('#')
    ? `<a href="${decision}">${t('Ver la decisión completa', 'See the full decision')}</a>`
    : enlace(i, decision, t('Ver la decisión completa', 'See the full decision'));

  // Cabecera, descripción y disciplinas: el mismo nodo para capas, fases y las que dependen del proyecto
  const nodo = (f) => `<div class="nodo-cab"><h3>${nombre(f)}</h3><p class="cuenta">${disciplinasDe(f).length} ${t('disciplinas', 'disciplines')}</p>${agente(f)}</div>
          <p class="nodo-desc">${f.desc[i]}</p>
          ${f.grupos
            ? `<div class="nodo-hojas">${f.grupos.map((g) => `<div class="grupo-h"><p class="grupo">${g[i]}</p>${hojas(g.disciplinas)}</div>`).join('')}</div>`
            : `<div class="nodo-hojas">${hojas(f.disciplinas)}</div>`}`;
  const conAgente = (f) => (f.agente ? ' con-agente' : '');
  const tramo = (nombreTramo, fases, desde) => `<p class="tramo"><span>${nombreTramo}</span></p>
        <ol class="tronco" role="list"${desde > 1 ? ` start="${desde}"` : ''}>
          ${fases.map((f, n) => `<li class="fase${conAgente(f)}"><span class="punto" aria-hidden="true">${desde + n}</span>${nodo(f)}</li>`).join('\n          ')}
        </ol>`;
  const construir = TRONCO.filter((f) => f.tramo === 'construir');
  const verificar = TRONCO.filter((f) => f.tramo === 'verificar');

  return `<details class="arbol-rec">
      <summary>${t('Recorrer una decisión del caso de las Guías de Banxico', 'Walk through one decision from the Banxico Guidelines case study')}</summary>
      <div class="arbol-rec-c">
        <p><b>${t('La decisión:', 'The decision:')}</b> ${t('mostrar el aviso de «nombre no validado» completo solo la primera vez que alguien transfiere a un beneficiario.', 'show the full “name not validated” warning only the first time someone transfers to a recipient.')}</p>
        <p>${t(`La tocaron ${tocadas.length} disciplinas de ${fasesTocadas} fases, marcadas en el árbol:`, `It touched ${tocadas.length} disciplines across ${fasesTocadas} phases, marked in the tree:`)} ${lista(i, tocadas.map((d) => d[i]))}. ${verDecision}</p>
      </div>
    </details>
    <div class="arbol" role="group" aria-label="${t('Árbol de fases', 'Phase tree')}">
      ${CAPAS.map((c) => `<div class="capa ${c.clase}${conAgente(c)}">${nodo(c)}</div>`).join('\n      ')}
      <div class="tronco-w">
        ${tramo(t('Construir', 'Build'), construir, 1)}
        ${tramo(t('Verificar', 'Verify'), verificar, construir.length + 1)}
      </div>
      <div class="opcional">
        <p class="opcional-t"><b>${t('Según el proyecto.', 'Depending on the project.')}</b> ${t('Se suman cuando hay datos, IA o hace falta posicionarse.', 'Added when there is data, AI or a need to be found.')}</p>
        <ul class="opcional-l" role="list">
          ${SEGUN_PROYECTO.map((o) => `<li class="rama${conAgente(o)}"><span class="punto" aria-hidden="true"></span>${nodo(o)}</li>`).join('\n          ')}
        </ul>
      </div>
    </div>
    <p class="arbol-nota">${t('Si dos fases chocan, gana la que va antes. Seguridad, cumplimiento y accesibilidad nunca ceden ante datos, IA ni posicionamiento.', 'When two phases clash, the earlier one wins. Security, compliance and accessibility never yield to data, AI or discoverability.')} <span class="arbol-ley"><span class="punto-ley" aria-hidden="true"></span>${t(`Con agente de IA: ${CON_AGENTE} de ${FASES.length} fases.`, `With an AI agent: ${CON_AGENTE} of ${FASES.length} phases.`)}</span></p>`;
}
