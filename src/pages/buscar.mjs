// /buscar/: el buscador a página completa (todos los resultados, con ?q= para compartir la búsqueda)
// y, debajo, todo el sitio por secciones. Sin JavaScript queda el mapa, que se recorre con Ctrl+F.
import { esc } from '../components.mjs';
import { buscador } from '../busqueda.mjs';

/** @param {ReturnType<import('../busqueda.mjs').indiceDeBusqueda>} indice */
export default (indice) => {
  // Mapa del sitio: cada página con sus secciones. Es el respaldo sin JavaScript y un índice que se recorre de un vistazo.
  const mapa = indice.p
    .map((pag, i) => {
      const secs = indice.d.filter((d) => d.p === i && d.a && !d.o);
      const lista = secs.length ? `<ul>${secs.map((d) => `<li><a href="/${pag.u}#${d.a}">${esc(d.h)}</a></li>`).join('')}</ul>` : '';
      return `      <li><a class="mapa-sitio-p" href="/${pag.u}"${pag.l.startsWith('en') ? ' hreflang="en" lang="en"' : ''}>${esc(pag.t)}</a>${lista}</li>`;
    })
    .join('\n');

  const body = `
<div class="wrap">
<div class="buscar-pagina">
  <h1 class="display">Buscar en el sitio</h1>
  <p class="dek">Casos, notas, CV y la forma en que pienso. Encuentra por tema, por norma o por entregable: «Banxico», «PRD», «MPOS», «accesibilidad». No importan los acentos ni un error de dedo.</p>
  ${buscador('bp', { limite: 0, etiqueta: '¿Qué buscas?', clase: 'en-pagina' })}
  <section class="todo-el-sitio" aria-labelledby="h-todo">
    <h2 class="sec-label" id="h-todo">Todo el sitio</h2>
    <ul class="mapa-sitio">
${mapa}
    </ul>
  </section>
</div>
</div>`;

  return {
    path: '/buscar/',
    title: 'Buscar',
    description: 'Busca en el sitio de Andrés Cabrera: casos de portfolio, notas, CV y Resume, por tema, norma o entregable.',
    body,
    // Una página de resultados no se indexa: el índice de verdad son las páginas mismas.
    noindex: true,
  };
};
