import { site } from '../site.mjs';
import { pend } from '../components.mjs';
import { CASOS, hechosEtiquetas, hechoEntregado, encabezadoPagina, indiceCaso } from '../casos.mjs';
import { fecha, destino } from '../i18n.mjs';

// El Caso 01 existe en español (/portfolio/este-sitio/) y en inglés (/en/portfolio/this-site/).
// Cada texto va con su traducción al lado, t(español, inglés); marcado, ids y cifras son los mismos en las dos.

/** [fase, qué se hace, comprobante público, clase del estado, estado] en el idioma de la página. */
const fases = (t) => [
  [t('Investigación', 'Research'), t('Entrevistas cortas a reclutadores y hiring managers de pagos: qué buscan en 30 segundos.', 'Short interviews with recruiters and hiring managers in payments: what they look for in 30 seconds.'),
    t('Guía de entrevista y hallazgos', 'Interview guide and findings'), 'pend-e', t('Pendiente', 'Pending')],
  [t('Diseño', 'Design'), t('Sistema «Comprobante»: tokens, 27 componentes, modo claro, oscuro y papel, guías de voz y de ATS.', 'The “<span lang="es-MX">Comprobante</span>” system (receipt): tokens, 27 components, light, dark and paper modes, voice and ATS guidelines.'),
    t('design/tokens.json en el repositorio', 'design/tokens.json in the repository'), 'hecho', t('Hecho', 'Done')],
  [t('Desarrollo', 'Development'), t('Sitio estático generado con Node, sin dependencias en tiempo de ejecución y con tipografías propias: ningún tercero carga código o fuentes en tu navegador.', 'A static site generated with Node, with no runtime dependencies and self-hosted fonts: no third party loads code or fonts in your browser.'),
    t('Historial de cambios en el repositorio', 'Change history in the repository'), 'curso', t('En curso', 'In progress')],
  [t('Pruebas', 'Testing'), t('Accesibilidad automática (WCAG 2.1 AA) en cada página en modo claro y oscuro, a ancho de escritorio y de celular, enlaces internos, reglas de contenido, y el CV y el Resume impresos en PDF en Carta y A4.', 'Automated accessibility checks (WCAG 2.1 AA) on every page in light and dark mode, at desktop and mobile widths, internal links, content rules, and the CV and Resume printed to PDF in Letter and A4.'),
    t('Resultado de la verificación en cada propuesta de cambio', 'Verification result on every pull request'), 'curso', t('En curso', 'In progress')],
  [t('Despliegue', 'Deployment'), t('Publicación en GitHub Pages solo desde la rama principal, después de pasar la verificación automática y con mi aprobación en cada cambio.', 'Published to GitHub Pages only from the main branch, after passing automated verification and with my approval on every change.'),
    t('Historial de despliegues en el repositorio', 'Deployment history in the repository'), 'hecho', t('Hecho', 'Done')],
  [t('Seguridad', 'Security'), t('Política de seguridad de contenido sin scripts en línea, acciones fijadas por versión exacta, actualizaciones vigiladas y security.txt. Las demás cabeceras de seguridad llegan con el dominio propio: GitHub Pages no las envía.', 'A content security policy with no inline scripts, actions pinned to exact versions, monitored updates and security.txt. The other security headers come with my own domain: GitHub Pages doesn’t send them.'),
    t('Cabeceras públicas y archivo .well-known/security.txt', 'Public headers and the .well-known/security.txt file'), 'curso', t('En curso', 'In progress')],
];

const cuerpo = (i) => {
  const t = (es, en) => (i === 'en' ? en : es);
  const caso = i === 'en' ? CASOS['01'].en : CASOS['01'];
  const portfolio = destino(i, '/portfolio/');
  const TOC = [
    ['fases', t('Fase por fase', 'Phase by phase')],
    ['ia', t('Cómo uso la IA', 'How I use AI')],
    ['seguridad', t('Qué protege la seguridad', 'What security protects')],
    ['sigue', t('Lo que sigue', 'What’s next')],
  ];
  return `
<div class="wrap">
<a class="back" href="${portfolio.href}">${t('Volver al portfolio', 'Back to the portfolio')}</a>
<header class="case-head">
  ${encabezadoPagina('01', i)}
  <h1 class="display">${caso.titulo}</h1>
  <p class="dek">${t(
    'Un diseño se pone a prueba cuando llega a producción. Este sitio lo llevé de la investigación al despliegue con IA como copiloto, y cada fase deja un comprobante público en su repositorio.',
    'A design is put to the test when it reaches production. I took this site from research to deployment with AI as a copilot, and every phase leaves public proof in its repository.')}</p>
  <dl class="facts">
    ${hechosEtiquetas('01', i)}
    <div><dt>${t('Tipo de caso', 'Type of case')}</dt><dd>${t('Proyecto propio con código público', 'Personal project with public code')}</dd></div>
    <div><dt>${t('Inicio', 'Started')}</dt><dd>${fecha(i, '2026-12-03')}</dd></div>
    <div><dt>${t('Código', 'Code')}</dt><dd><a href="${site.repo}">${t('Repositorio público', 'Public repository')}</a></dd></div>
    <div><dt>${t('Cómo se hace', 'How it’s made')}</dt><dd>${t('Con IA como copiloto; yo decido, reviso y apruebo', 'With AI as a copilot; I decide, review and approve')}</dd></div>
    <div><dt>${t('Accesibilidad', 'Accessibility')}</dt><dd>${t('WCAG 2.1 AA y COGA del W3C', 'WCAG 2.1 AA and W3C COGA')}</dd></div>
    <div><dt>${t('Sistema de diseño', 'Design system')}</dt><dd>${t('«Comprobante», propio', '“<span lang="es-MX">Comprobante</span>”, my own')}</dd></div>
    <div><dt>${t('El reto', 'The challenge')}</dt><dd>${t('Demostrar con un sitio real lo que digo que sé hacer, con cada fase revisable en público', 'Showing with a real site what I say I can do, with every phase open to public review')}</dd></div>
    <div><dt>${t('Mi rol', 'My role')}</dt><dd>${caso.participacion}</dd></div>
    ${hechoEntregado('01', i)}
  </dl>
</header>

<div class="case-body">
  ${indiceCaso(TOC, i)}
<div class="case-main">
<section class="block" id="fases" aria-labelledby="h-fases">
  <h2 class="h2" id="h-fases">${t('Fase por fase', 'Phase by phase')}</h2>
  <div class="tabla-wrap" role="region" aria-label="${t('Fases del proyecto, desplazable', 'Project phases, scrollable')}" tabindex="0">
    <table class="tabla">
      <thead><tr><th scope="col">${t('Fase', 'Phase')}</th><th scope="col">${t('Qué se hace', 'What’s done')}</th><th scope="col">${t('Comprobante público', 'Public proof')}</th><th scope="col">${t('Estado', 'Status')}</th></tr></thead>
      <tbody>
        ${fases(t).map(([f, q, c, e, s]) => `<tr><td>${f}</td><td>${q}</td><td>${c}</td><td><span class="estado ${e}">${s}</span></td></tr>`).join('\n        ')}
      </tbody>
    </table>
  </div>
</section>

<section class="block" id="ia" aria-labelledby="h-ia">
  <h2 class="h2" id="h-ia">${t('Cómo uso la IA', 'How I use AI')}</h2>
  <div class="prose">
    <p>${t(
      'La IA escribe borradores de código y de texto, propone pruebas y revisa lo que se le escapa a una sola persona. Yo defino qué se construye, separo lo que exige la norma de lo que decido, reviso cada cambio y lo apruebo.',
      'AI writes first drafts of code and copy, suggests tests and catches what one person alone would miss. I define what gets built, separate what the regulation requires from what I decide, and review and approve every change.')}</p>
    <p>${t(
      'Nada llega a producción sin una propuesta de cambio que yo apruebe y sin pasar la verificación automática. El historial queda en el repositorio: quien quiera auditar cómo se hizo, puede.',
      'Nothing reaches production without a pull request I approve and without passing automated verification. The history stays in the repository: anyone who wants to audit how it was made can.')}</p>
  </div>
</section>

<section class="block" id="seguridad" aria-labelledby="h-seg">
  <h2 class="h2" id="h-seg">${t('Qué protege la seguridad y qué no', 'What security protects, and what it doesn’t')}</h2>
  <p class="intro">${t('Seguridad dicha con precisión: con qué y hasta dónde.', 'Security stated precisely: with what, and how far.')}</p>
  <div class="impacto">
    <div><h3>${t('Lo que protege', 'What it protects')}</h3><p>${t(
      'Que un tercero inyecte código en las páginas, que una dependencia o una acción de GitHub cambie sin que yo lo vea, y que un cambio se publique sin revisión.',
      'A third party injecting code into the pages, a dependency or a GitHub action changing without me seeing it, and a change being published without review.')}</p></div>
    <div><h3>${t('Lo que no protege', 'What it doesn’t protect')}</h3><p>${t(
      'Una cuenta de GitHub, de hosting o de dominio sin doble factor. Por eso esas cuentas son parte del plan, no un detalle. Y mientras el sitio viva en GitHub Pages, que otro sitio lo muestre dentro de un marco para engañar: Pages no deja enviar la cabecera que lo impide, y llega con el dominio propio.',
      'A GitHub, hosting or domain account without two-factor authentication. That’s why those accounts are part of the plan, not a detail. And while the site lives on GitHub Pages, another site showing it inside a frame to deceive people: Pages doesn’t let me send the header that prevents it, and it comes with my own domain.')}</p></div>
    <div><h3>${t('Lo que no hay que proteger', 'What doesn’t need protecting')}</h3><p>${t(
      'El sitio no tiene formularios, cuentas de usuario, cookies ni analítica: no guarda datos de nadie.',
      'The site has no forms, user accounts, cookies or analytics: it stores no one’s data.')}</p></div>
  </div>
  ${pend('caso00-cuentas', t(
    'Ya activos: rama principal protegida y reporte privado de vulnerabilidades. Falta en tus cuentas: doble factor en GitHub, hosting y registrador, y DNSSEC cuando migres al dominio.',
    'Already active: protected main branch and private vulnerability reporting. Still missing in your accounts: two-factor authentication on GitHub, hosting and registrar, and DNSSEC when you move to the domain.'), { lang: i })}
</section>

<section class="block" id="sigue" aria-labelledby="h-sigue">
  <h2 class="h2" id="h-sigue">${t('Lo que sigue', 'What’s next')}</h2>
  <ul class="moscow">
    <li><span class="m must">Must</span><span>${t('Migrar a mi dominio propio, con la misma regla: publicación solo desde la rama principal.', 'Move to my own domain, with the same rule: publishing only from the main branch.')}</span></li>
    <li><span class="m should">Should</span><span>${t('Entrevistas a reclutadores y hiring managers de pagos para validar la portada.', 'Interviews with recruiters and hiring managers in payments to validate the home page.')}</span></li>
    <li><span class="m could">Could</span><span>${t('Calificación pública de cabeceras de seguridad enlazada desde aquí.', 'A public security-headers grade, linked from here.')}</span></li>
  </ul>
</section>
</div>
</div>
</div>`;
};

export default (i = 'es') => ({
  path: i === 'en' ? '/en/portfolio/this-site/' : '/portfolio/este-sitio/',
  lectura: true,
  title: i === 'en' ? CASOS['01'].en.titulo : CASOS['01'].titulo,
  pestana: i === 'en' ? CASOS['01'].en.pestana : CASOS['01'].pestana,
  description: i === 'en'
    ? 'How this site is built end to end with AI as a copilot: research, design, code, automated tests, deployment and security.'
    : 'Cómo se construye este sitio de punta a punta con IA como copiloto: investigación, diseño, código, pruebas automáticas, despliegue y seguridad.',
  body: cuerpo(i),
});
