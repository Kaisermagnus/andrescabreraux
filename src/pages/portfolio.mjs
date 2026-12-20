import { tarjetaCaso, filaCaso, leyendaAlcances, anatomiaPrd } from '../casos.mjs';

// El Portfolio existe en español (/portfolio/) y en inglés (/en/portfolio/). Cada texto va con su traducción al lado,
// t(español, inglés); las dos versiones comparten marcado, ids y cifras (verify-idiomas compara las cifras).

/** Una fila de la tabla «De punta a punta»: entregable, qué demuestra y su estado en el caso de las Guías de Banxico. */
const fila = (entregable, demuestra, [clase, estado]) =>
  `<tr><td>${entregable}</td><td>${demuestra}</td><td><span class="estado ${clase}">${estado}</span></td></tr>`;

const cuerpo = (i) => {
  const t = (es, en) => (i === 'en' ? en : es);
  const HECHO = ['hecho', t('Hecho', 'Done')];
  const MUESTRA = ['curso', t('Muestra', 'Sample')];
  const ETAPA_1 = ['curso', t('Etapa 1', 'Stage 1')];
  const PENDIENTE = ['pend-e', t('Pendiente', 'Pending')];
  return `
<div class="wrap">
<header class="page-head">
  <h1 class="display">Portfolio</h1>
  <p class="dek">${t(
    'Casos de producto de punta a punta en pagos: de la norma y la investigación al requisito, del requisito a la prueba y de la prueba al código. Cada caso de pagos es una propuesta mía sobre un agregador ficticio con datos simulados: no muestro pantallas del producto de mi empleador. Los casos anteriores cuentan proyectos reales como retrospectiva.',
    'End-to-end product case studies in payments: from regulation and research to requirement, from requirement to test, and from test to code. Each payments case is my own proposal for a fictional aggregator with simulated data: I don’t show screens from my employer’s product. The past case studies tell real projects as retrospectives.')}</p>
</header>

<section aria-labelledby="h-casos" class="sec" id="casos">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-casos">${t('Casos', 'Case studies')}</h2><p class="sec-bajada">${t(
    'Uno a fondo, uno sobre este mismo sitio y dos en preparación: terminal MPOS y cooperativa de consumo.',
    'One in depth, one about this very site and two in the works: an MPOS terminal and a consumer cooperative.')}</p></hgroup>
  <div class="casos-lista">
    ${tarjetaCaso('00', i)}
    ${tarjetaCaso('01', i)}
    <div class="proximos">
      <p class="lead-label">${t('Próximos casos', 'Upcoming case studies')}</p>
      ${filaCaso('02', i)}
      ${filaCaso('03', i)}
    </div>
    ${leyendaAlcances(i)}
  </div>
</section>

<section aria-labelledby="h-anteriores" class="sec" id="anteriores">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-anteriores">${t('Casos anteriores', 'Past case studies')}</h2><p class="sec-bajada">${t(
    'Proyectos reales de otras etapas de mi carrera, contados como retrospectiva: proceso y aprendizaje, sin pantallas, logos ni cifras de los clientes.',
    'Real projects from earlier stages of my career, told as retrospectives: process and lessons, with no screens, logos or client figures.')}</p></hgroup>
  <div class="casos-lista">
    ${filaCaso('04', i)}
    ${filaCaso('05', i)}
  </div>
</section>

<section aria-labelledby="h-prd" class="sec" id="prd">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-prd">${t('Documento de requisitos', 'Requirements document')}</h2><p class="sec-bajada">${t(
    'Un documento, seis lectores: cada parte dice a quién le sirve más.',
    'One document, six readers: each part says who it serves most.')}</p></hgroup>
  <div>
    <p class="marco-intro">${t(
      'En los casos de pagos, el entregable es un documento de requisitos de producto (PRD). Empieza en una página para Negocio y termina en tareas que el equipo puede tomar: en medio están el flujo, las historias de usuario, los bocetos, los casos de uso y todas las reglas que Desarrollo necesita para no adivinar.',
      'In the payments cases, the deliverable is a product requirements document (PRD). It starts with one page for Business and ends in tasks the team can pick up: in between come the flow, the user stories, the wireframes, the use cases and every rule Development needs so nobody has to guess.')}</p>
    ${anatomiaPrd(i)}
  </div>
</section>

<section aria-labelledby="h-punta" class="sec" id="punta-a-punta">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-punta">${t('De punta a punta', 'End to end')}</h2><p class="sec-bajada">${t(
    'Qué entrego en cada caso y en qué estado está el de las Guías de Banxico.',
    'What I deliver in each case and where the Banxico Guidelines case study stands.')}</p></hgroup>
  <div>
  <div class="tabla-wrap" role="region" aria-label="${t('Entregables por caso, desplazable', 'Deliverables by case, scrollable')}" tabindex="0">
    <table class="tabla">
      <thead><tr><th scope="col">${t('Entregable', 'Deliverable')}</th><th scope="col">${t('Qué demuestra', 'What it shows')}</th><th scope="col">${t('Guías de Banxico', 'Banxico Guidelines')}</th></tr></thead>
      <tbody>
        ${fila(t('Lectura de la norma', 'Reading the regulation'), t('Requisitos tomados de la fuente oficial, con página y fecha de verificación.', 'Requirements taken from the official source, with page number and verification date.'), HECHO)}
        ${fila(t('Investigación', 'Research'), t('Preguntas, método y hallazgos, separados de las decisiones.', 'Questions, method and findings, kept separate from decisions.'), HECHO)}
        ${fila(t('PRD: resumen ejecutivo', 'PRD: executive summary'), t('Cinco preguntas, seis lectores, alcance con MoSCoW y lo que queda fuera.', 'Five questions, six readers, scope with MoSCoW and what’s left out.'), MUESTRA)}
        ${fila(t('PRD: diagramas de flujo', 'PRD: flow diagrams'), t('Quién actúa, qué decide y qué ve en cada etapa.', 'Who acts, what they decide and what they see at each stage.'), ETAPA_1)}
        ${fila(t('PRD: historias de usuario', 'PRD: user stories'), t('Qué necesita cada persona, con los criterios de aceptación que dicen cuándo queda resuelto.', 'What each person needs, with the acceptance criteria that say when it counts as solved.'), MUESTRA)}
        ${fila(t('PRD: bocetos', 'PRD: wireframes'), t('La pantalla de cada paso, con lo que exige la norma y lo que decidí anotado encima.', 'The screen for each step, annotated with what the regulation requires and what I decided.'), ETAPA_1)}
        ${fila(t('PRD: casos de uso', 'PRD: use cases'), t('Cada forma en que puede terminar el recorrido: la base de los casos de prueba.', 'Every way the journey can end: the basis for the test cases.'), MUESTRA)}
        ${fila(t('PRD: reglas de cada campo y del sistema', 'PRD: field and system rules'), t('Lo que Desarrollo necesita para no adivinar: qué acepta cada campo y qué decide el sistema.', 'What Development needs so nobody has to guess: what each field accepts and what the system decides.'), MUESTRA)}
        ${fila(t('PRD: pantallas a Figma, épicas y tareas a Jira', 'PRD: screens to Figma, epics and tasks to Jira'), t('El PRD convertido en el punto de partida de UI Designer y en trabajo que el equipo puede tomar.', 'The PRD turned into the UI Designer’s starting point and into work the team can pick up.'), PENDIENTE)}
        ${fila(t('Matriz de trazabilidad', 'Traceability matrix'), t('Fuente oficial, requisito, criterio y caso de prueba en una fila.', 'Official source, requirement, criterion and test case in one row.'), MUESTRA)}
        ${fila(t('Modelo de datos y simulación', 'Data model and simulation'), t('670 transferencias en 19 meses, reproducibles, con reglas que el sistema verifica.', '670 transfers over 19 months, reproducible, with rules the system verifies.'), ['curso', t('Falta enlazar', 'Link pending')])}
        ${fila(t('Demo funcional', 'Working demo'), t('El flujo funcionando con base de datos ficticia y pesos mexicanos.', 'The flow running on a fictional database, in Mexican pesos.'), PENDIENTE)}
        ${fila(t('Pruebas automáticas', 'Automated tests'), t('Los casos de prueba de la matriz corriendo en cada cambio.', 'The matrix’s test cases running on every change.'), PENDIENTE)}
      </tbody>
    </table>
  </div>
  <p class="sim-note">${t(
    'Los casos de pagos son propuestas de autor: ninguno muestra vistas de un producto real, ofrece u opera servicios financieros o usa información de un empleador. Las referencias regulatorias son reales; las instituciones, los clientes y las cifras no. Los casos anteriores son retrospectivas de proyectos reales, sin pantallas, logos ni cifras de clientes.',
    'The payments case studies are author proposals: none shows views of a real product, offers or operates financial services, or uses an employer’s information. The regulatory references are real; the institutions, clients and figures are not. The past case studies are retrospectives of real projects, with no screens, logos or client figures.')}</p>
  </div>
</section>
</div>`;
};

export default (i = 'es') => ({
  path: i === 'en' ? '/en/portfolio/' : '/portfolio/',
  title: 'Portfolio',
  description: i === 'en'
    ? 'Every decision, why I made it and the evidence behind it: payments and financial services case studies in Mexico with simulated data, plus retrospectives.'
    : 'Cada decisión, su porqué y la evidencia que la sostiene: casos de pagos y servicios financieros en México con datos simulados, y retrospectivas.',
  body: cuerpo(i),
});
