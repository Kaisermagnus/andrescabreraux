import { site } from '../site.mjs';
import { pend, conf } from '../components.mjs';
import { enlace } from '../i18n.mjs';

// Trabajemos existe en español (/trabajemos/) y en inglés (/en/work-with-me/). Cada texto va con su traducción al lado,
// t(español, inglés); marcado, ids y cifras son los mismos (los perfiles de la portada enlazan a #proyectos,
// #consultoria y #mentoria en los dos idiomas).
// La portada es la verdad (Andrés, 10 de diciembre de 2026): la bajada de Proyectos, Consultoría y Mentoría repite la
// descripción de su perfil en «¿Qué te trae por aquí?» (RUTAS en src/pages/inicio.mjs) y el resto la desarrolla sin
// contradecirla. Consultoría: usabilidad, accesibilidad y seguridad; nunca asesoría legal ni de cumplimiento.
// Desde el 12 de diciembre de 2026 la portada agrupa Proyectos y Consultoría en «Consultoría de producto», con
// «Hablar de tu proyecto» hacia #empezar, y Mentoría lleva «Pedir una mentoría» hacia #mentoria, que dice cómo pedirla.

const cuerpo = (i) => {
  const t = (es, en) => (i === 'en' ? en : es);
  return `
<div class="wrap">
<header class="page-head">
  <h1 class="display">${t('Trabajemos', 'Work with me')}</h1>
  <p class="dek">${t(
    `Tres formas de trabajar conmigo. En las tres, cada afirmación trae su evidencia y cada decisión, su porqué: es ${enlace(i, '/como-pienso/', 'cómo pienso y cómo construyo')}.`,
    `Three ways to work with me. In all three, every claim comes with its evidence and every decision with its why: that’s ${enlace(i, '/como-pienso/', 'how I think and how I build')}.`)}</p>
</header>

<section aria-labelledby="h-proyectos" class="sec" id="proyectos">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-proyectos">${t('Proyectos', 'Projects')}</h2><p class="sec-bajada">${t('De la idea al lanzamiento: hablo con tus clientes, diseño la solución y me encargo del resto.', 'From idea to launch: I talk to your customers, design the solution and handle the rest.')}</p></hgroup>
  <div class="oferta">
    <div><h3>${t('Para quién', 'Who it’s for')}</h3><p>${t(
      'Equipos o fundadores con un producto de pagos, banca digital o servicios financieros en México que quieren investigación, diseño y construcción en una sola persona, apegados desde el primer día a la regulación que les aplica.',
      'Teams or founders with a payments, digital banking or financial services product in Mexico who want research, design and building in one person, following the regulation that applies to them from day one.')}</p></div>
    <div><h3>${t('Qué entrego', 'What I deliver')}</h3><ul><li>${t('Hablo con tus clientes para entender qué necesitan', 'I talk to your customers to learn what they need')}</li><li>${t('Un documento que todo el equipo entiende: qué se construye, para quién y cómo saber que funciona', 'One document the whole team understands: what gets built, for whom and how to know it works')}</li><li>${t('El diseño de la solución: flujo, prototipo y pantallas que cualquier persona puede usar', 'The design of the solution: flow, prototype and screens anyone can use')}</li><li>${t('Si es un proyecto web, la construcción, con pruebas, publicación y seguridad', 'If it’s a web project, the build, with tests, launch and security')}</li></ul></div>
    <div><h3>${t('Cómo se ve', 'What it looks like')}</h3><p>${t(
      `Como el ${enlace(i, '/portfolio/guias-banxico/', 'caso de las Guías de Banxico')} y el de ${enlace(i, '/portfolio/este-sitio/', 'este mismo sitio')}: cada fase con su comprobante.`,
      `Like the ${enlace(i, '/portfolio/guias-banxico/', 'Banxico Guidelines case study')} and the one about ${enlace(i, '/portfolio/este-sitio/', 'this very site')}: every phase with its proof.`)}</p></div>
    <div><h3>${t('Qué no incluye', 'What it doesn’t include')}</h3><p>${t(
      'Operar dinero de terceros ni sustituir a tus socios regulados o a tu equipo de cumplimiento.',
      'Handling third parties’ money, or replacing your regulated partners or your compliance team.')}</p></div>
  </div>
</section>

<section aria-labelledby="h-consultoria" class="sec" id="consultoria">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-consultoria">${t('Consultoría', 'Consulting')}</h2><p class="sec-bajada">${t('Audito tu producto y te digo qué arreglar primero: usabilidad, accesibilidad y seguridad.', 'I audit your product and tell you what to fix first: usability, accessibility and security.')}</p></hgroup>
  <div>
    <div class="oferta">
      <div><h3>${t('Qué reviso', 'What I review')}</h3><p>${t(
        'Tu producto o un flujo concreto, como una transferencia, un cobro o el alta de comercios: qué tan fácil es de usar, si cualquier persona puede usarlo (WCAG 2.1 y COGA) y la seguridad que percibe quien lo usa. Con mi experiencia en productos financieros.',
        'Your product or one specific flow, such as a transfer, a payment or merchant onboarding: how easy it is to use, whether anyone can use it (WCAG 2.1 and COGA) and the security its users perceive. With my experience in financial products.')}</p></div>
      <div><h3>${t('Qué entrego', 'What I deliver')}</h3><ul><li>${t('Hallazgos de usabilidad, accesibilidad y seguridad, cada uno con su evidencia', 'Usability, accessibility and security findings, each with its evidence')}</li><li>${t('Prioridades con MoSCoW: qué arreglar primero y qué puede esperar', 'Priorities with MoSCoW: what to fix first and what can wait')}</li><li>${t('Recomendaciones de diseño que tu equipo puede llevar a cabo', 'Design recommendations your team can act on')}</li><li>${t('En semanas, no en meses', 'In weeks, not months')}</li></ul></div>
    </div>
    <div class="callout"><p>${t(
      '<b>No es asesoría legal ni de cumplimiento.</b> Reviso la experiencia de tu producto, no la interpretación de la norma: si un hallazgo toca una norma, lo señalo para que lo valide tu equipo de cumplimiento.',
      '<b>This isn’t legal or compliance advice.</b> I review your product’s experience, not how the regulation is interpreted: if a finding touches a regulation, I flag it for your compliance team to validate.')}</p></div>
  </div>
</section>

<section aria-labelledby="h-mentoria" class="sec" id="mentoria">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-mentoria">${t('Mentoría', 'Mentoring')}</h2><p class="sec-bajada">${t('Te acompaño a crecer en UX, Producto, Growth Marketing e IA.', 'I help you grow in UX, Product, Growth Marketing and AI.')}</p></hgroup>
  <div>
    <p>${t(
      'Para quien empieza o quiere crecer en UX o en Growth Marketing. Mentoreo desde 2018 en Laboratoria y ADPList: más de 150 personas en más de 20 países, y más de 15 ya consiguieron su primer trabajo en UX.',
      'For people starting out or growing in UX or Growth Marketing. I’ve mentored since 2018 at Laboratoria and ADPList: more than 150 people in more than 20 countries, and more than 15 have landed their first UX job.')}</p>
    <ul class="chips" aria-label="${t('Temas e industrias de la mentoría', 'Mentoring topics and industries')}">
      <li class="chip">${t('Investigación y diseño UX', 'UX research and design')}</li><li class="chip">${t('Producto', 'Product')}</li><li class="chip">Growth Marketing</li><li class="chip">${t('IA', 'AI')}</li><li class="chip">${t('Pagos y servicios financieros', 'Payments and financial services')}</li><li class="chip">Retail</li><li class="chip">${t('Educación', 'Education')}</li><li class="chip">${t('Videojuegos', 'Video games')}</li>
    </ul>
    <p>${t(
      `Para pedirla, <a href="${site.linkedin}">escríbeme por LinkedIn</a> con lo que quieres trabajar.`,
      `To request it, <a href="${site.linkedin}">message me on LinkedIn</a> with what you want to work on.`)}</p>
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
      `Qué cambió en la regulación de pagos, el antes y el después, y qué revisar en tu sistema. Las redacta un agente de IA y las reviso antes de publicarlas. ${enlace(i, '/notas/', 'Leer las notas')}`,
      `What changed in Mexico’s payments regulation, before and after, and what to check in your system. An AI agent drafts them and I review them before they go live. ${enlace(i, '/notas/', 'Read the notes')}`)}</p></div>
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
    ? 'Projects from idea to launch, usability, accessibility and security audits, and mentoring in UX and Growth Marketing.'
    : 'Proyectos de la idea al lanzamiento, auditorías de usabilidad, accesibilidad y seguridad, y mentoría en UX y Growth Marketing.',
  body: cuerpo(i),
});
