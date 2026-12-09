// /preguntas/: «Preguntas rápidas» a página completa. Con JavaScript, arriba va el panel para preguntar;
// debajo, todas las respuestas por perfil, que también son la versión sin JavaScript.
import { site } from '../site.mjs';
import { esc } from '../components.mjs';
import { NOMBRE, panelPreguntas } from '../asistente.mjs';

const fuentes = (ver) => {
  const internas = ver.filter(([, href]) => href.startsWith('/'));
  const externas = ver.filter(([, href]) => !href.startsWith('/'));
  const enlaces = (vs) => vs.map(([t, href]) => `<a href="${esc(href)}">${esc(t)}</a>`).join(' y ');
  return (internas.length ? `<p class="pr-fuente">Lo respalda: ${enlaces(internas)}</p>` : '') +
    (externas.length ? `<p class="pr-fuente">${enlaces(externas)}</p>` : '');
};

/** @param {ReturnType<import('../asistente.mjs').bancoPublicado>} banco */
export default ({ perfiles, preguntas }) => {
  const secciones = perfiles
    .map((perfil) => {
      const qs = preguntas.filter((q) => q.perfil === perfil.id);
      return `<section class="pr-seccion" id="${perfil.id}" aria-labelledby="h-${perfil.id}">
    <h2 class="pr-seccion-t" id="h-${perfil.id}">${esc(perfil.nombre)}</h2>
    <div class="pr-faq">
${qs.map((q) => `      <details><summary>${esc(q.p)}</summary><div class="pr-faq-r"><p>${esc(q.r)}</p>${fuentes(q.ver)}</div></details>`).join('\n')}
    </div>
  </section>`;
    })
    .join('\n  ');

  const body = `
<div class="wrap">
<div class="preguntas-pagina">
  <h1 class="display">${NOMBRE}</h1>
  <p class="dek">Respuestas fijas sobre la experiencia de Andrés y cómo trabajar con él, tomadas de lo que ya está publicado en este sitio. No es IA ni es Andrés en vivo: cada respuesta enlaza a la sección que la respalda.</p>
  <section class="pr-preguntar" aria-labelledby="h-preguntar" data-preguntas-seccion hidden>
    <h2 class="pr-seccion-t" id="h-preguntar">Pregunta</h2>
    ${panelPreguntas('pp', { enPagina: true })}
  </section>
  ${secciones}
  <section class="pr-seccion" id="otra" aria-labelledby="h-otra">
    <h2 class="pr-seccion-t" id="h-otra">Si tu pregunta no está</h2>
    <p>Salario, disponibilidad, precios y cualquier otra duda que no esté aquí no se publican: escríbele directo.</p>
    <div class="btn-row"><a class="btn" href="${site.linkedin}">Escribir en LinkedIn</a></div>
    <p class="pr-privado">Lo que escribes en el panel se queda en tu navegador: no se envía ni se guarda. <a href="/privacidad/">Aviso de privacidad</a></p>
  </section>
</div>
</div>`;

  return {
    path: '/preguntas/',
    title: NOMBRE,
    description: 'Respuestas fijas sobre la experiencia de Andrés Cabrera y cómo trabajar con él, por perfil, tomadas de lo que ya publica su sitio.',
    body,
  };
};
