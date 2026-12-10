// /preguntas/ (y /en/questions/): «Preguntas rápidas» a página completa. Con JavaScript, arriba va el panel para
// preguntar; debajo, todas las respuestas por perfil, que también son la versión sin JavaScript.
import { site } from '../site.mjs';
import { esc } from '../components.mjs';
import { enlace } from '../i18n.mjs';
import { NOMBRE, NOMBRE_EN, RUTA_PREGUNTAS, enlacesDe, panelPreguntas } from '../asistente.mjs';

const T = {
  es: {
    nombre: NOMBRE,
    respalda: 'Lo respalda: ',
    y: ' y ',
    dek: 'Respuestas fijas sobre la experiencia de Andrés y cómo trabajar con él, tomadas de lo que ya está publicado en este sitio. No es IA ni es Andrés en vivo: cada respuesta enlaza a la sección que la respalda.',
    preguntar: 'Pregunta',
    otra: 'Si tu pregunta no está',
    otraTexto: 'Salario, disponibilidad, precios y cualquier otra duda que no esté aquí no se publican: escríbele directo.',
    linkedin: 'Escribir en LinkedIn',
    privado: 'Lo que escribes en el panel se queda en tu navegador: no se envía ni se guarda.',
    privacidad: 'Aviso de privacidad',
    description: 'Respuestas fijas sobre la experiencia de Andrés Cabrera y cómo trabajar con él, por perfil, tomadas de lo que ya publica su sitio.',
  },
  en: {
    nombre: NOMBRE_EN,
    respalda: 'Backed by: ',
    y: ' and ',
    dek: 'Fixed answers about Andrés’s experience and how to work with him, taken from what this site already publishes. It isn’t AI, and it isn’t Andrés live: every answer links to the section that backs it.',
    preguntar: 'Ask',
    otra: 'If your question isn’t here',
    otraTexto: 'Salary, availability, pricing and anything else not covered here isn’t published: message him directly.',
    linkedin: 'Message Andrés on LinkedIn',
    privado: 'What you type in the panel stays in your browser: it isn’t sent or stored.',
    privacidad: 'Privacy notice',
    description: 'Fixed answers about Andrés Cabrera’s experience and how to work with him, by profile, taken from what his site already publishes.',
  },
};

const fuentes = (ver, x) => {
  const internas = ver.filter(([, href]) => href.startsWith('/'));
  const externas = ver.filter(([, href]) => !href.startsWith('/'));
  return (internas.length ? `<p class="pr-fuente">${x.respalda}${enlacesDe(internas, x.y)}</p>` : '') +
    (externas.length ? `<p class="pr-fuente">${enlacesDe(externas, x.y)}</p>` : '');
};

/** @param {ReturnType<import('../asistente.mjs').bancoPublicado>} banco */
export default ({ perfiles, preguntas, i = 'es' }) => {
  const x = T[i];
  const secciones = perfiles
    .map((perfil) => {
      const qs = preguntas.filter((q) => q.perfil === perfil.id);
      return `<section class="pr-seccion" id="${perfil.id}" aria-labelledby="h-${perfil.id}">
    <h2 class="pr-seccion-t" id="h-${perfil.id}">${esc(perfil.nombre)}</h2>
    <div class="pr-faq">
${qs.map((q) => `      <details><summary>${esc(q.p)}</summary><div class="pr-faq-r"><p>${esc(q.r)}</p>${fuentes(q.ver, x)}</div></details>`).join('\n')}
    </div>
  </section>`;
    })
    .join('\n  ');

  const body = `
<div class="wrap">
<div class="preguntas-pagina">
  <h1 class="display">${x.nombre}</h1>
  <p class="dek">${x.dek}</p>
  <section class="pr-preguntar" aria-labelledby="h-preguntar" data-preguntas-seccion hidden>
    <h2 class="pr-seccion-t" id="h-preguntar">${x.preguntar}</h2>
    ${panelPreguntas('pp', { enPagina: true, i })}
  </section>
  ${secciones}
  <section class="pr-seccion" id="otra" aria-labelledby="h-otra">
    <h2 class="pr-seccion-t" id="h-otra">${x.otra}</h2>
    <p>${x.otraTexto}</p>
    <div class="btn-row"><a class="btn" href="${site.linkedin}">${x.linkedin}</a></div>
    <p class="pr-privado">${x.privado} ${enlace(i, '/privacidad/', x.privacidad)}</p>
  </section>
</div>
</div>`;

  return {
    path: RUTA_PREGUNTAS[i],
    title: x.nombre,
    description: x.description,
    body,
  };
};
