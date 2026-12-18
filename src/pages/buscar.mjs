// /buscar/: el buscador a página completa (todos los resultados, con ?q= para compartir la búsqueda)
// y, debajo, todo el sitio por secciones. Sin JavaScript queda el mapa, que se recorre con Ctrl+F.
import { esc } from '../components.mjs';
import { buscador } from '../busqueda.mjs';

const T = {
  es: {
    path: '/buscar/',
    h1: 'Buscar en el sitio',
    dek: 'Casos, notas, CV y la forma en que pienso. Encuentra por tema, por norma o por entregable: «Banxico», «historias de usuario», «MPOS», «accesibilidad». No importan los acentos ni un error de dedo.',
    etiqueta: '¿Qué buscas?',
    todo: 'Todo el sitio',
    title: 'Buscar',
    description: 'Busca en el sitio de Andrés Cabrera: casos de portfolio, notas, CV y Resume, por tema, norma o entregable.',
  },
  en: {
    path: '/en/search/',
    h1: 'Search the site',
    dek: 'Case studies, the resume and how I think. Search by topic, regulation or deliverable: “Banxico”, “user stories”, “MPOS”, “accessibility”. Accents and typos are fine.',
    etiqueta: 'What are you looking for?',
    todo: 'The whole site in English',
    title: 'Search',
    description: 'Search Andrés Cabrera’s site: portfolio case studies and resume, by topic, regulation or deliverable.',
  },
};

/**
 * @param {ReturnType<import('../busqueda.mjs').indiceDeBusqueda>} indice
 * @param {'es'|'en'} [i] idioma: cada idioma tiene su página y su índice
 */
export default (indice, i = 'es') => {
  const t = T[i];
  // Mapa del sitio: cada página con sus secciones. Es el respaldo sin JavaScript y un índice que se recorre de un vistazo.
  const mapa = indice.p
    .map((pag, i) => {
      const secs = indice.d.filter((d) => d.p === i && d.a && !d.o);
      const lista = secs.length ? `<ul>${secs.map((d) => `<li><a href="/${pag.u}#${d.a}">${esc(d.h)}</a></li>`).join('')}</ul>` : '';
      const otro = i === 'es' && pag.l.startsWith('en') ? ' hreflang="en" lang="en"' : '';
      return `      <li><a class="mapa-sitio-p" href="/${pag.u}"${otro}>${esc(pag.t)}</a>${lista}</li>`;
    })
    .join('\n');

  const body = `
<div class="wrap">
<div class="buscar-pagina">
  <h1 class="display">${t.h1}</h1>
  <p class="dek">${t.dek}</p>
  ${buscador('bp', { limite: 0, etiqueta: t.etiqueta, clase: 'en-pagina', i })}
  <section class="todo-el-sitio" aria-labelledby="h-todo">
    <h2 class="sec-label" id="h-todo">${t.todo}</h2>
    <ul class="mapa-sitio">
${mapa}
    </ul>
  </section>
</div>
</div>`;

  return {
    path: t.path,
    title: t.title,
    description: t.description,
    body,
    // Una página de resultados no se indexa: el índice de verdad son las páginas mismas.
    noindex: true,
  };
};
