import { conf } from '../components.mjs';
import { CASOS, hechosEtiquetas, hechoEntregado, encabezadoPagina, indiceCaso } from '../casos.mjs';
import { destino } from '../i18n.mjs';

// Retrospectiva de 2022: el checador de asistencia de una startup de software de RH y nómina (bloque «Casos anteriores»).
// Existe en español (/portfolio/checador-de-asistencia/) y en inglés (/en/portfolio/time-clock/); el español manda
// y el inglés lo sigue (Andrés, 10 de diciembre de 2026). Cada texto va con su traducción al lado, t(español, inglés);
// marcado, ids y cifras son los mismos en las dos (verify-idiomas compara las cifras sección por sección).
// Andrés tiene un acuerdo de confidencialidad con la empresa (12 de diciembre de 2026): el caso va sin cifras de resultados,
// sin conteo de fricciones, sin errores concretos de la app, sin pantallas, sin motivos de negocio y sin el nombre de la empresa
// (ningún caso dice dónde trabajó, 13 de diciembre de 2026). Entrevistas: 15 entre RH y personas empleadas (confirmado por él).
// El registro por WhatsApp va como propuesta del estudio: Andrés dice que «depende del estudio», no que saliera al público.
// Fuente: su portafolio de 2024 («UXR Portfolio for Walmart»), sección del checador. Borrador revisado en el Doc
// https://claude.ai/artifact/3GsqSKTP9UsAjbfhYSon96

/** Nombre oficial en español dentro de la página en inglés (WCAG 3.1.2). */
const es = (s) => `<span lang="es-MX">${s}</span>`;

const cuerpo = (i) => {
  const t = (txtEs, txtEn) => (i === 'en' ? txtEn : txtEs);
  const caso = i === 'en' ? CASOS['05'].en : CASOS['05'];
  const portfolio = destino(i, '/portfolio/');
  const LFT = t('Ley Federal del Trabajo', `${es('Ley Federal del Trabajo')} (Federal Labor Law)`);

  const SEMANAS = [
    t('Estrategia de investigación con el equipo y los stakeholders.', 'Research strategy with the team and stakeholders.'),
    t('Reclutamiento de personas empleadas y de RH, de empresas con problemas recientes en el checador.', 'Recruiting employees and HR staff from companies with recent time clock problems.'),
    t('Entrevistas y envío de encuestas.', 'Interviews and surveys sent out.'),
    t('Hallazgos ordenados en un diagrama de afinidad.', 'Findings organized in an affinity diagram.'),
    t('Publicación del reporte.', 'Report published.'),
    t('Respuestas a las preguntas de otras áreas.', 'Answers to other teams’ questions.'),
  ];

  const REPORTE = [
    [t('Tabla de fricciones priorizadas, con la sugerencia de cada usuario', 'A prioritized table of pain points, with each user’s suggestion'), t('Producto', 'Product'), t('Qué arreglar primero', 'What to fix first')],
    [t('Dolores por cliente', 'Pain points by client'), 'Key Account Management', t('Qué le duele a cada cliente y qué espera del módulo', 'What hurts each client and what they expect from the module')],
    [t('Persona con su forma de decidir', 'A persona and how they make decisions'), t('Marketing y Ventas', 'Marketing and Sales'), t('Cómo decide este usuario y qué lo frena', 'How this user decides and what holds them back')],
  ];

  const HOY = [
    [t('Un mapa del recorrido con cada fricción en su momento y componente, con su nivel de dificultad.', 'A journey map with each pain point placed at its moment and component, with its level of difficulty.'),
      t('Es lo que me faltó para saber dónde duele.', 'It’s what I was missing to know where it hurts.'),
      t('Mi reflexión de 2022', 'My 2022 reflection')],
    [t('Un tablero de fricciones abiertas y resueltas desde el primer día, con una medida acordada, como registros fallidos o incidencias abiertas en RH.', 'A board of open and resolved pain points from day one, with an agreed measure, such as failed clock-ins or open HR incidents.'),
      t('Medir sin depender del recuerdo de cada área.', 'Measuring without relying on each team’s memory.'),
      t('Mi reflexión de 2022', 'My 2022 reflection')],
    [t('Que la persona vea y confirme su propio registro de entrada y salida.', 'Letting each person see and confirm their own clock-in and clock-out record.'),
      t('El registro acordado entre patrón y trabajador vale como prueba plena.', 'A record agreed between employer and worker counts as full evidence.'),
      t('Reforma a la Ley Federal del Trabajo', `Amendment to the ${es('Ley Federal del Trabajo')}`)],
    [t('Checar en un solo paso, con errores que digan cómo resolverse y sin límite de tiempo.', 'Clocking in in a single step, with errors that say how to fix them and no time limit.'),
      t('Pensado para quien tiene un teléfono básico o poca experiencia digital.', 'Designed for people with a basic phone or little digital experience.'),
      t('WCAG 2.1, criterios 3.3.1, 3.3.3 y 2.2.1; COGA del W3C', 'WCAG 2.1, success criteria 3.3.1, 3.3.3 and 2.2.1; W3C COGA')],
    [t('Un aviso de privacidad que diga qué se registra, para qué y por qué canal.', 'A privacy notice that says what gets recorded, why and through which channel.'),
      t('La hora de entrada, y la ubicación si se usa, son datos personales.', 'Clock-in times, and location if it’s used, are personal data.'),
      t('LFPDPPP de 2025', `${es('LFPDPPP')} of 2025`)],
  ];

  const TOC = [
    ['resumen', t('Resumen', 'Summary')],
    ['reto', t('El reto', 'The challenge')],
    ['investigacion', t('Cómo investigué', 'How I researched')],
    ['hallazgos', t('Qué encontré', 'What I found')],
    ['aprendi', t('Qué aprendí', 'What I learned')],
    ['hoy', t('Si lo hiciera hoy', 'If I did it today')],
    ['fuentes', t('Fuentes', 'Sources')],
  ];

  return `
<div class="wrap">
<a class="back" href="${portfolio.href}">${t('Volver al portfolio', 'Back to the portfolio')}</a>
<header class="case-head">
  ${encabezadoPagina('05', i)}
  <h1 class="display">${caso.titulo}</h1>
  <p class="dek">${t(
    'Retrospectiva de 2022. El checador de una plataforma de RH y nómina frustraba a dos tipos de usuario a la vez. En un ciclo de seis semanas escuché a los dos, ordené sus fricciones por urgencia y entregué un reporte que usaron Producto, Ventas y Marketing.',
    'A 2022 retrospective. An HR and payroll platform’s time clock frustrated two kinds of users at once. In a six-week cycle I listened to both, sorted their pain points by urgency and delivered a report that Product, Sales and Marketing put to use.')}</p>
  <dl class="facts">
    ${hechosEtiquetas('05', i)}
    <div><dt>${t('Tipo de caso', 'Type of case')}</dt><dd>${t('Retrospectiva de un proyecto real', 'Retrospective of a real project')}</dd></div>
    <div><dt>${t('Año', 'Year')}</dt><dd>2022</dd></div>
    <div><dt>${t('Dónde', 'Where')}</dt><dd>${t('Una startup de software de RH y nómina, como UX Researcher', 'An HR and payroll software startup, as a UX Researcher')}</dd></div>
    <div><dt>${t('Equipo', 'Team')}</dt><dd>${t('UX Researcher (yo), UI Designer, desarrollo front y back, QA y Product Manager', 'UX Researcher (me), UI Designer, front-end and back-end development, QA and Product Manager')}</dd></div>
    <div><dt>${t('Mi rol', 'My role')}</dt><dd>${t('Estrategia de investigación, entrevistas, encuestas, análisis y reportes', 'Research strategy, interviews, surveys, analysis and reports')}</dd></div>
    ${hechoEntregado('05', i)}
  </dl>
</header>

<div class="case-body">
  ${indiceCaso(TOC, i)}
<div class="case-main">

<section class="block" id="resumen" aria-labelledby="h-resumen">
  <h2 class="h2" id="h-resumen">${t('Resumen', 'Summary')}</h2>
  <div class="resumen">
    <div><h3>${t('El problema', 'The problem')}</h3><p>${t(
      'El módulo para registrar entrada y salida generaba quejas constantes. Las personas empleadas no siempre podían checar, y RH no veía con claridad las incidencias. Nadie tenía una lista común de qué fallaba ni qué arreglar primero.',
      'The module for clocking in and out drew constant complaints. Employees couldn’t always clock in, and HR couldn’t see incidents clearly. Nobody had a shared list of what was failing or what to fix first.')}</p></div>
    <div><h3>${t('Lo que hice', 'What I did')}</h3><p>${t(
      'Adapté la investigación a un ciclo de Shape Up de seis semanas. Entrevisté a personas empleadas y de RH, envié encuestas y sumé a Desarrollo, QA y Producto como observadores de las sesiones.',
      'I fit the research into a six-week Shape Up cycle. I interviewed employees and HR staff, sent out surveys and brought Development, QA and Product into the sessions as observers.')}</p></div>
    <div><h3>${t('Lo que encontré', 'What I found')}</h3><p>${t(
      'Los dos usuarios sufrían el mismo módulo por razones distintas. Parte del problema no era la interfaz: era el hábito de registrar y el teléfono o la experiencia digital de cada persona.',
      'Both users struggled with the same module for different reasons. Part of the problem wasn’t the interface: it was the habit of clocking in, and each person’s phone or digital experience.')}</p></div>
    <div><h3>${t('Lo que decidí', 'What I decided')}</h3><p>${t(
      'Una tabla de fricciones priorizadas por urgencia, con la sugerencia de cada usuario, y un entregable para cada área que lo iba a usar.',
      'A table of pain points prioritized by urgency, with each user’s suggestion, and a deliverable for each team that would use it.')}</p></div>
  </div>
  <div class="callout"><p>${t(
    '<b>Regla de esta retrospectiva.</b> Cuento el proceso y lo que aprendí. No muestro pantallas, cifras ni datos internos de la empresa. La última sección, «Si lo hiciera hoy», es una propuesta mía, no lo que se hizo entonces.',
    '<b>The rule for this retrospective.</b> I share the process and what I learned. I don’t show the company’s screens, figures or internal data. The last section, “If I did it today,” is my own proposal, not what was done back then.')}</p></div>
</section>

<section class="block" id="reto" aria-labelledby="h-reto">
  <h2 class="h2" id="h-reto">${t('Un checador que fallaba para los dos lados', 'A time clock that failed both sides')}</h2>
  <div class="prose">
    <p>${t(
      'El checador es el módulo con el que una persona registra su entrada y salida, y con el que RH revisa asistencias e incidencias. Las quejas llegaban de los dos lados y cada área tenía su propia versión del problema. Había que responder cuatro preguntas:',
      'The time clock is the module people use to clock in and out, and the one HR uses to review attendance and incidents. Complaints came from both sides, and each team had its own version of the problem. There were four questions to answer:')}</p>
    <ul>
      <li>${t('¿Qué fricciones comparten los clientes que usan el checador todos los días?', 'Which pain points do the clients who use the time clock every day share?')}</li>
      <li>${t('¿Cómo lo viven RH y las personas empleadas, cada quien desde su lado?', 'How do HR and employees experience it, each from their own side?')}</li>
      <li>${t('¿Qué buenas experiencias traen de otros sistemas?', 'What good experiences do they bring from other systems?')}</li>
      <li>${t('¿Han buscado otra opción para este módulo?', 'Have they looked for an alternative to this module?')}</li>
    </ul>
  </div>
</section>

<section class="block" id="investigacion" aria-labelledby="h-inv">
  <h2 class="h2" id="h-inv">${t('La investigación como primera fase del ciclo', 'Research as the first phase of the cycle')}</h2>
  <div class="prose">
    <p>${t(
      'Adapté la investigación a Shape Up, el método de ciclos de seis semanas que usaba el equipo, para que investigar fuera la fase previa de cada ciclo y no un extra. Antes de empezar alineé a todos con un Lean UX Canvas.',
      'I fit the research into Shape Up, the six-week cycle method the team used, so that research would be the phase before each cycle and not an extra. Before starting, I aligned everyone with a Lean UX Canvas.')}</p>
    <ol>
      ${SEMANAS.map((s, n) => `<li><b>${t('Semana', 'Week')} ${n + 1}.</b> ${s}</li>`).join('\n      ')}
    </ol>
    <p>${t(
      'En cada entrevista pregunté primero por el contexto: cuánto tiempo llevaba la persona en su trabajo, si había usado otro checador y cómo era su experiencia actual. Después, qué buenas prácticas conocía y qué problema urgía resolver.',
      'In each interview I first asked about context: how long the person had been in their job, whether they had used another time clock and what their current experience was like. Then, which good practices they knew and which problem was most urgent.')}
      ${t('Hablé con 15 personas, entre empleadas y responsables de RH.', 'I spoke with 15 people, both employees and HR managers.')}
      ${t('Desarrollo, QA y el Product Manager entraron como observadores.', 'Development, QA and the Product Manager joined as observers.')}</p>
  </div>
</section>

<section class="block" id="hallazgos" aria-labelledby="h-hall">
  <h2 class="h2" id="h-hall">${t('Dos usuarios, dos dolores', 'Two users, two kinds of pain')}</h2>
  <div class="prose">
    <ol>
      <li>${t('<b>Cada lado necesitaba algo distinto.</b> La persona empleada quería checar rápido y sin fallas. RH quería ver las incidencias con claridad y aplicar sus políticas, como vacaciones o turnos rotativos, sin que chocaran entre sí.', '<b>Each side needed something different.</b> Employees wanted to clock in quickly and without failures. HR wanted to see incidents clearly and apply its policies, such as vacations or rotating shifts, without them clashing.')}</li>
      <li>${t('<b>No todo era la interfaz.</b> Olvidar el registro es un hábito, no un botón. Y quien tiene un teléfono básico o poca experiencia digital necesita registrarse por un medio que ya conoce.', '<b>Not everything was the interface.</b> Forgetting to clock in is a habit, not a button. And people with a basic phone or little digital experience need to clock in through a channel they already know.')}</li>
      <li>${t('<b>Los cambios llegaban sin aviso.</b> Cuando el módulo cambiaba algo importante, las personas no se enteraban a tiempo.', '<b>Changes arrived without notice.</b> When the module changed something important, people didn’t find out in time.')}</li>
    </ol>
  </div>
  <h3 class="h3b">${t('El reporte: un entregable para cada área', 'The report: a deliverable for each team')}</h3>
  <p class="intro">${t('El reporte no fue solo para Producto. Lo armé para que cada área encontrara la parte que le servía.', 'The report wasn’t just for Product. I built it so each team could find the part that served it.')}</p>
  <div class="tabla-wrap" role="region" aria-label="${t('Entregables del reporte, desplazable', 'Report deliverables, scrollable')}" tabindex="0">
    <table class="tabla">
      <thead><tr><th scope="col">${t('Entregable', 'Deliverable')}</th><th scope="col">${t('Para quién', 'For whom')}</th><th scope="col">${t('Qué responde', 'What it answers')}</th></tr></thead>
      <tbody>
        ${REPORTE.map(([e, q, r]) => `<tr><td>${e}</td><td>${q}</td><td>${r}</td></tr>`).join('\n        ')}
      </tbody>
    </table>
  </div>
  <h3 class="h3b">${t('Qué cambió', 'What changed')}</h3>
  <div class="prose">
    <ul>
      <li>${t('<b>Corto plazo:</b> se resolvieron los problemas constantes al checar entrada y salida.', '<b>Short term:</b> the constant problems clocking in and out were solved.')}</li>
      <li>${t('<b>Mediano plazo:</b> RH pudo manejar las políticas del checador sin choques con incidencias como las vacaciones.', '<b>Medium term:</b> HR could manage time clock policies without clashes with incidents such as vacations.')}</li>
      <li>${t('<b>Largo plazo:</b> el estudio propuso registrar entrada y salida por WhatsApp, una app que quien tiene un teléfono básico ya usa todos los días.', '<b>Long term:</b> the study proposed clocking in and out through WhatsApp, an app that people with a basic phone already use every day.')}</li>
    </ul>
  </div>
</section>

<section class="block" id="aprendi" aria-labelledby="h-apr">
  <h2 class="h2" id="h-apr">${t('Quien observa una sesión se compromete con la solución', 'Whoever watches a session commits to the solution')}</h2>
  <div class="prose">
    <ul>
      <li>${t('<b>Quien observa, se compromete.</b> Desarrollo y QA vieron las entrevistas y las pruebas como observadores. Entendieron mejor a los usuarios, dieron su opinión técnica a tiempo y los acuerdos costaron menos, porque el proceso era transparente.', '<b>Whoever watches, commits.</b> Development and QA watched the interviews and tests as observers. They understood users better, gave their technical input on time, and agreements came easier because the process was transparent.')}</li>
      <li>${t('<b>La investigación es de todas las áreas.</b> Cada ciclo debería empezar con su fase de investigación, y el reporte se lee entre todas las áreas para que cada una decida pensando en el usuario.', '<b>Research belongs to every team.</b> Each cycle should start with its research phase, and every team should read the report so each one decides with the user in mind.')}</li>
      <li>${t('<b>Primero un piloto en casa.</b> Antes de probar con clientes reales, una sesión piloto con personal interno.', '<b>Pilot at home first.</b> Before testing with real clients, a pilot session with internal staff.')}</li>
      <li>${t('<b>Me faltaron un mapa del recorrido y una medición más precisa.</b> Sin un journey map no quedaba claro en qué momento ocurría cada fricción. Sin un tablero, costaba comparar cuáles ya estaban resueltas.', '<b>I was missing a journey map and more precise measurement.</b> Without a journey map, it wasn’t clear at which moment each pain point happened. Without a board, it was hard to compare which ones were already solved.')}</li>
    </ul>
  </div>
</section>

<section class="block" id="hoy" aria-labelledby="h-hoy">
  <h2 class="h2" id="h-hoy">${t('Si lo hiciera hoy: el checador también es evidencia', 'If I did it today: the time clock is also evidence')}</h2>
  <p class="intro">${t(
    'Propuesta mía, no lo que se hizo en 2022.',
    'My own proposal, not what was done in 2022.')}
    ${conf('caso05-reforma', t(
      'Desde el 1 de enero de 2027 los patrones en México deberán registrar electrónicamente la jornada de cada persona, así que un checador ya no solo es comodidad: es el registro que se le entrega a la autoridad.',
      'Starting January 1, 2027, employers in Mexico must record each person’s working hours electronically, so a time clock is no longer just a convenience: it’s the record handed over to the authorities.'))}</p>
  <div class="tabla-wrap" role="region" aria-label="${t('Decisiones que tomaría hoy, desplazable', 'Decisions I’d make today, scrollable')}" tabindex="0">
    <table class="tabla">
      <thead><tr><th scope="col">${t('Decisión', 'Decision')}</th><th scope="col">${t('Por qué', 'Why')}</th><th scope="col">${t('Fuente', 'Source')}</th></tr></thead>
      <tbody>
        ${HOY.map(([d, p, f]) => `<tr><td>${d}</td><td>${p}</td><td>${f}</td></tr>`).join('\n        ')}
      </tbody>
    </table>
  </div>
</section>

<section class="block" id="fuentes" aria-labelledby="h-fuentes">
  <h2 class="h2" id="h-fuentes">${t('Fuentes', 'Sources')}</h2>
  <ol class="fuentes">
    <li>${conf('caso05-reforma-fuente', t(
      `Decreto que reforma la ${LFT} en materia de reducción de la jornada laboral. Diario Oficial de la Federación, 1 de mayo de 2026. Registro electrónico de la jornada: artículo 132, fracción XXXIV; multa de 250 a 5,000 UMA: artículo 994, fracción IV Bis. Resumido por <a href="https://www.gtlaw.com/es/insights/2026/5/reforma-a-la-ley-federal-del-trabajo---reduccion">GT Law</a> y <a href="https://www.ey.com/es_mx/technical/tax/boletines-fiscales/ey-law-flash-reduccion-jornada-laboral">EY</a>.`,
      `Decree amending the ${LFT} to reduce the working week. ${es('Diario Oficial de la Federación')}, May 1, 2026. Electronic recording of working hours: article 132, section XXXIV; fines of 250 to 5,000 UMA: article 994, section IV Bis. Summarized by <a href="https://www.gtlaw.com/es/insights/2026/5/reforma-a-la-ley-federal-del-trabajo---reduccion">GT Law</a> and <a href="https://www.ey.com/es_mx/technical/tax/boletines-fiscales/ey-law-flash-reduccion-jornada-laboral">EY</a> (both in Spanish).`))}</li>
    <li>W3C. <a href="https://www.w3.org/TR/WCAG21/">Web Content Accessibility Guidelines (WCAG) 2.1</a>, ${t('criterios 2.2.1, 3.3.1 y 3.3.3', 'success criteria 2.2.1, 3.3.1 and 3.3.3')}.</li>
    <li>W3C. <a href="https://www.w3.org/TR/coga-usable/">Making Content Usable for People with Cognitive and Learning Disabilities</a> (COGA).</li>
    <li>${t(
      '<a href="https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf">Ley Federal de Protección de Datos Personales en Posesión de los Particulares</a>, Cámara de Diputados.',
      `<a href="https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf">${es('Ley Federal de Protección de Datos Personales en Posesión de los Particulares')}</a> (${es('LFPDPPP')}), ${es('Cámara de Diputados')}.`)}</li>
  </ol>
</section>
</div>
</div>
</div>`;
};

export default (i = 'es') => ({
  path: i === 'en' ? '/en/portfolio/time-clock/' : '/portfolio/checador-de-asistencia/',
  lectura: true,
  title: i === 'en' ? CASOS['05'].en.titulo : CASOS['05'].titulo,
  pestana: i === 'en' ? CASOS['05'].en.pestana : CASOS['05'].pestana,
  description: i === 'en'
    ? 'A 2022 retrospective: time clock research with employees and HR, pain points ranked by urgency, and what I’d do today now that hours must be recorded.'
    : 'Retrospectiva de 2022: investigación del checador con personas empleadas y de RH, fricciones por urgencia y qué haría hoy con el registro electrónico.',
  body: cuerpo(i),
});
