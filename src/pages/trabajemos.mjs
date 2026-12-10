import { site } from '../site.mjs';
import { pend, conf } from '../components.mjs';
import { enlace } from '../i18n.mjs';

// Trabajemos existe en español (/trabajemos/) y en inglés (/en/work-with-me/). Cada texto va con su traducción al lado,
// t(español, inglés); marcado, ids y cifras son los mismos (los perfiles de la portada enlazan a #proyectos,
// #consultoria y #mentoria en los dos idiomas).

const cuerpo = (i) => {
  const t = (es, en) => (i === 'en' ? en : es);
  return `
<div class="wrap">
<header class="page-head">
  <h1 class="display">${t('Trabajemos', 'Work with me')}</h1>
  <p class="dek">${t(
    `Tres formas de trabajar conmigo en productos que cobran, pagan o transfieren dinero. En las tres, cada afirmación trae su fuente y cada decisión dice si la pide la norma o la propongo yo: es ${enlace(i, '/como-pienso/', 'cómo pienso y cómo construyo')}.`,
    `Three ways to work with me on products that collect, pay or move money. In all three, every claim comes with its source and every decision says whether the regulation requires it or I propose it: that’s ${enlace(i, '/como-pienso/', 'how I think and how I build')}.`)}</p>
</header>

<section aria-labelledby="h-proyectos" class="sec" id="proyectos">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-proyectos">${t('Proyectos', 'Projects')}</h2><p class="sec-bajada">${t('Para equipos o fundadores que necesitan llevar una idea a producción.', 'For teams or founders who need to take an idea to production.')}</p></hgroup>
  <div class="oferta">
    <div><h3>${t('Para quién', 'Who it’s for')}</h3><p>${t(
      'Productos de pagos, banca digital o servicios financieros en México que necesitan research, producto y construcción en una sola persona, con la regulación a la vista desde el primer día.',
      'Payments, digital banking or financial services products in Mexico that need research, product and building in one person, with regulation in view from day one.')}</p></div>
    <div><h3>${t('Qué entrego', 'What I deliver')}</h3><ul><li>${t('Research con personas usuarias y lectura de la norma aplicable', 'Research with users and a reading of the applicable regulation')}</li><li>${t('PRD con historias de usuario, criterios de aceptación y casos de prueba', 'A PRD with user stories, acceptance criteria and test cases')}</li><li>${t('Flujo, prototipo y diseño accesible (WCAG 2.1 AA)', 'Flow, prototype and accessible design (WCAG 2.1 AA)')}</li><li>${t('Código con pruebas automáticas, despliegue y seguridad', 'Code with automated tests, deployment and security')}</li></ul></div>
    <div><h3>${t('Cómo se ve', 'What it looks like')}</h3><p>${t(
      `Como el ${enlace(i, '/portfolio/guias-banxico/', 'Caso 00')} y este mismo sitio, el ${enlace(i, '/portfolio/este-sitio/', 'Caso 01')}: cada fase con su comprobante.`,
      `Like ${enlace(i, '/portfolio/guias-banxico/', 'Case 00')} and this very site, ${enlace(i, '/portfolio/este-sitio/', 'Case 01')}: every phase with its proof.`)}</p></div>
    <div><h3>${t('Qué no incluye', 'What it doesn’t include')}</h3><p>${t(
      'Operar dinero de terceros ni sustituir a tus socios regulados o a tu equipo de cumplimiento.',
      'Handling third parties’ money, or replacing your regulated partners or your compliance team.')}</p></div>
  </div>
</section>

<section aria-labelledby="h-consultoria" class="sec" id="consultoria">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-consultoria">${t('Consultoría', 'Consulting')}</h2><p class="sec-bajada">${t('Una revisión con fuentes, en semanas y no en meses.', 'A sourced review, in weeks, not months.')}</p></hgroup>
  <div>
    <div class="oferta">
      <div><h3>${t('Qué reviso', 'What I review')}</h3><p>${t(
        'Un flujo concreto, como una transferencia, un cobro o el alta de comercios, contra la norma que le aplica, WCAG 2.1 y COGA, y la seguridad que percibe quien lo usa.',
        'One specific flow, such as a transfer, a payment or merchant onboarding, against the regulation that applies to it, WCAG 2.1 and COGA, and the security its users perceive.')}</p></div>
      <div><h3>${t('Qué entrego', 'What I deliver')}</h3><ul><li>${t('Matriz de trazabilidad: norma, requisito, criterio de aceptación y caso de prueba', 'A traceability matrix: regulation, requirement, acceptance criterion and test case')}</li><li>${t('Hallazgos priorizados con MoSCoW', 'Findings prioritized with MoSCoW')}</li><li>${t('Riesgos regulatorios señalados con su fuente', 'Regulatory risks flagged with their source')}</li></ul></div>
    </div>
    <div class="callout"><p>${t(
      '<b>No es asesoría legal.</b> Separo lo que dice la norma de lo que propongo como diseño, y cito documento y página. La interpretación jurídica final es de tu equipo de cumplimiento.',
      '<b>This isn’t legal advice.</b> I separate what the regulation says from what I propose as design, and I cite the document and page. The final legal interpretation belongs to your compliance team.')}</p></div>
  </div>
</section>

<section aria-labelledby="h-mentoria" class="sec" id="mentoria">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-mentoria">${t('Mentoría', 'Mentoring')}</h2><p class="sec-bajada">${t('Para quien empieza en research o en producto, o llega a pagos desde otra industria.', 'For people starting out in research or product, or coming to payments from another industry.')}</p></hgroup>
  <div>
    <p>${t(
      'Mentoreo desde 2018 en Laboratoria y ADPList: más de 150 personas en más de 20 países, y más de 15 ya consiguieron su primer trabajo en UX.',
      'I’ve mentored since 2018 at Laboratoria and ADPList: more than 150 people in more than 20 countries, and more than 15 have landed their first UX job.')}</p>
    <ul class="chips" aria-label="${t('Temas de mentoría', 'Mentoring topics')}">
      <li class="chip">${t('Research en industrias reguladas', 'Research in regulated industries')}</li><li class="chip">${t('Portafolio que se puede auditar', 'A portfolio that can be audited')}</li><li class="chip">${t('IA en el proceso de diseño', 'AI in the design process')}</li><li class="chip">${t('De research a producto', 'From research to product')}</li><li class="chip">${t('Carrera en pagos', 'A career in payments')}</li>
    </ul>
    ${pend('mentoria-formato', t(
      'Formato, duración y costo de la mentoría, y si quieres ofrecer un cupo sin costo al mes. Es tu decisión; yo solo lo propongo.',
      'Format, length and price of the mentoring, and whether you want to offer one free slot a month. It’s your decision; I’m only proposing it.'), { lang: i })}
  </div>
</section>

<section aria-labelledby="h-empezar" class="sec" id="empezar">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-empezar">${t('Cómo empezamos', 'How we start')}</h2></hgroup>
  <div>
    <ol class="pasos">
      <li>${t('<b>Escríbeme por LinkedIn</b> con qué necesitas y para cuándo.', '<b>Message me on LinkedIn</b> with what you need and by when.')}</li>
      <li>${t(`<b>Hablamos ${conf('primera-llamada', '30 minutos')}</b> para entender el problema y ver si soy la persona indicada.`, `<b>We talk for ${conf('primera-llamada', '30 minutes')}</b> to understand the problem and see whether I’m the right person.`)}</li>
      <li>${t('<b>Te mando una propuesta</b> con alcance, entregables y fechas, o te recomiendo a alguien mejor para lo que necesitas.', '<b>I send you a proposal</b> with scope, deliverables and dates, or I recommend someone better suited to what you need.')}</li>
    </ol>
    <h3 class="h3b">${t('Lo que no hago', 'What I don’t do')}</h3>
    <ul class="moscow">
      <li><span class="m wont">Won't</span><span>${t('Asesoría legal ni dictámenes de cumplimiento.', 'Legal advice or compliance opinions.')}</span></li>
      <li><span class="m wont">Won't</span><span>${conf('no-competencia', t('Proyectos que compitan con mi empleador actual.', 'Projects that compete with my current employer.'))}</span></li>
      <li><span class="m wont">Won't</span><span>${t('Prometer seguridad absoluta: digo qué protege cada medida y hasta dónde.', 'Promising absolute security: I say what each measure protects and how far.')}</span></li>
    </ul>
    ${pend('trabajemos-legal', t(
      'Antes de publicar esta página: revisa en tu contrato laboral las cláusulas de exclusividad, no competencia y confidencialidad, y confirma tu alta ante el SAT para facturar servicios profesionales.',
      'Before publishing this page: check your employment contract for exclusivity, non-compete and confidentiality clauses, and confirm your registration with the SAT (Mexico’s tax authority) to invoice professional services.'), { lang: i })}
    <div class="btn-row">
      <a class="btn" href="${site.linkedin}" rel="me">${t('Escríbeme en LinkedIn', 'Message me on LinkedIn')}</a>
      ${enlace(i, '/cv/', t('Ver CV y Resume', 'See my resume'), ' class="btn ghost"')}
    </div>
  </div>
</section>

<section aria-labelledby="h-abierto" class="sec" id="abierto">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-abierto">${t('Lo que comparto abierto', 'What I share openly')}</h2><p class="sec-bajada">${t('Sin costo y sin registro.', 'Free, with no sign-up.')}</p></hgroup>
  <div class="oferta">
    <div><h3>${t('Notas', 'Notes')}</h3><p>${t(
      `Regulación, usabilidad, ciberseguridad y accesibilidad en pagos, cada quince días y con fuente primaria. ${enlace(i, '/notas/', 'Leer las notas')}`,
      `Regulation, usability, cybersecurity and accessibility in payments, every two weeks and with a primary source. ${enlace(i, '/notas/', 'Read the notes')}`)}</p></div>
    <div><h3>${t('El código de este sitio', 'This site’s code')}</h3><p>${t(
      'Público, con sus pruebas de accesibilidad y seguridad, para que lo revises o lo uses de referencia.',
      'Public, with its accessibility and security tests, for you to review or use as a reference.')} <a href="${site.repo}">${t('Ver el repositorio', 'See the repository')}</a></p></div>
  </div>
</section>
</div>`;
};

export default (i = 'es') => ({
  path: i === 'en' ? '/en/work-with-me/' : '/trabajemos/',
  title: i === 'en' ? 'Work with me' : 'Trabajemos',
  description: i === 'en'
    ? 'End-to-end projects, consulting and mentoring for payments and financial services products in Mexico, with regulation in view.'
    : 'Proyectos de punta a punta, consultoría y mentoría en productos de pagos y servicios financieros en México, con la regulación a la vista.',
  body: cuerpo(i),
});
