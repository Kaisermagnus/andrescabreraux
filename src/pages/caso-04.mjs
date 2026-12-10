import { conf } from '../components.mjs';
import { CASOS, hechosEtiquetas, encabezadoPagina, indiceCaso } from '../casos.mjs';
import { destino } from '../i18n.mjs';

// Caso 04: primera retrospectiva del bloque «Casos anteriores» (Andrés, 9 de diciembre de 2026).
// Existe en español (/portfolio/credito-personal/) y en inglés (/en/portfolio/personal-credit/); el español manda
// y el inglés lo sigue (Andrés, 10 de diciembre de 2026). Cada texto va con su traducción al lado, t(español, inglés);
// marcado, ids y cifras son los mismos en las dos (verify-idiomas compara las cifras sección por sección).
// Fuentes: sus portafolios «UXR Portfolio» y «UR Portfolio», y su CV (Kubik Interactive, calculadora por frecuencia).
// La financiera va sin nombre, sin logos, sin pantallas y sin sus cifras de conversión ni de aprobación.

/** Nombre oficial en español dentro de la página en inglés (WCAG 3.1.2). */
const es = (s) => `<span lang="es-MX">${s}</span>`;

const cuerpo = (i) => {
  const t = (txtEs, txtEn) => (i === 'en' ? txtEn : txtEs);
  const caso = i === 'en' ? CASOS['04'].en : CASOS['04'];
  const portfolio = destino(i, '/portfolio/');
  const CAT = t('CAT', `${es('CAT')} (total annual cost)`);

  const METODOS = [
    ['Benchmark', t('Competencia directa', 'Direct competitors'),
      t('Qué compara la gente antes de pedir un préstamo en línea, para entender sus respuestas en las entrevistas.', 'What people compare before applying for a loan online, to understand their answers in the interviews.')],
    ['Scope Canvas', t('Equipo de nueve perfiles: desarrollo, SEO y anuncios, diseño, contenido, comunidad y cuentas clave', 'A team of nine roles: development, SEO and ads, design, content, community and key accounts'),
      t('Que todos persiguieran la misma meta: solicitudes completadas.', 'That everyone chased the same goal: completed applications.')],
    [t('Entrevistas', 'Interviews'), t('Personas que ya habían pedido un préstamo en línea', 'People who had already applied for a loan online'),
      t('Qué revisan primero, qué necesitan y qué les da miedo al pedir un crédito.', 'What they check first, what they need and what worries them when they apply for credit.')],
    ['Card sorting', t('15 personas', '15 people'),
      t('Qué contenido esperan ver, en qué orden y qué se resuelve en preguntas frecuentes.', 'What content they expect to see, in what order, and what can go in the FAQ.')],
    ['Wireframes', t('Primero en papel, luego escritorio y celular', 'First on paper, then desktop and mobile'),
      t('Llevar el orden del card sorting a una pantalla, con el diagrama de flujo del registro.', 'Bringing the card sorting order to a screen, along with the sign-up flow diagram.')],
    [t('Pruebas de usabilidad', 'Usability testing'), t('3 rondas de 5 personas', '3 rounds of 5 people'),
      t('Dónde harían clic para empezar la solicitud o buscar otra cosa.', 'Where they would click to start the application or look for something else.')],
  ];

  const HOY = [
    [t('El CAT junto a cada monto y plazo de la calculadora, no al pie.', `The ${es('CAT')} next to every amount and term in the calculator, not in the footer.`),
      t('La publicidad de un crédito al que aplica el CAT debe incluirlo, resaltado de forma clara, notoria e indubitable, en los términos de las disposiciones de CONDUSEF.',
        `Advertising for a loan the ${es('CAT')} applies to must include it, highlighted clearly, conspicuously and unambiguously, under ${es('CONDUSEF')}’s rules.`),
      t('LTOSF, art. 15', `${es('LTOSF')}, art. 15`)],
    [t('El pago calculado se anuncia al lector de pantalla cada vez que cambia.', 'The calculated payment is announced to screen readers every time it changes.'),
      t('Quien no ve la pantalla también necesita hacer la cuenta.', 'People who can’t see the screen need to run the numbers too.'),
      t('WCAG 2.1, criterio 4.1.3', 'WCAG 2.1, success criterion 4.1.3')],
    [t('Etiqueta y ayuda visibles en cada campo, sin depender del texto de ejemplo.', 'A visible label and help text on every field, without relying on placeholder text.'),
      t('El texto de ejemplo desaparece en cuanto la persona escribe.', 'Placeholder text disappears as soon as the person types.'),
      t('WCAG 2.1, criterio 3.3.2', 'WCAG 2.1, success criterion 3.3.2')],
    [t('Un paso por pantalla, el avance guardado y cuánto falta.', 'One step per screen, saved progress and how much is left.'),
      t('Proteger el avance de la persona pase lo que pase.', 'Protect the person’s progress no matter what.'),
      t('COGA del W3C', 'W3C COGA')],
    [t('Antes de pedir documentos, decir qué se valida y para qué.', 'Before asking for documents, say what gets verified and why.'),
      t('Da percepción de control. Se habla de validar identidad e ingresos, sin prometer cumplimiento de PLD.', 'It gives a sense of control. It talks about verifying identity and income, without promising anti–money laundering compliance.'),
      t('Criterio propio', 'My own criterion')],
    [t('Aviso de privacidad antes del primer dato personal, y solo los datos necesarios.', 'A privacy notice before the first piece of personal data, and only the data that’s needed.'),
      t('Ingresos e identidad son datos que la persona cuida.', 'Income and identity are data people guard closely.'),
      t('LFPDPPP de 2025', `${es('LFPDPPP')} of 2025`)],
    [t('El embudo medido paso a paso.', 'The funnel measured step by step.'),
      t('Saber en qué paso se pierde la gente y por qué, no solo cuántos terminan.', 'Knowing at which step people drop off and why, not just how many finish.'),
      t('Criterio propio', 'My own criterion')],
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
  ${encabezadoPagina('04', i)}
  <h1 class="display">${caso.titulo}</h1>
  <p class="dek">${t(
    'Retrospectiva de 2018. El sitio de una financiera de crédito personal no era el camino para pedir un préstamo. Lo investigué, lo ordené alrededor de la calculadora y lo probé en tres rondas cortas con el equipo de desarrollo.',
    'A 2018 retrospective. A personal loan lender’s website wasn’t the way people applied for a loan. I researched it, built it around the calculator and tested it in three short rounds with the development team.')}</p>
  <dl class="facts">
    ${hechosEtiquetas('04', i)}
    <div><dt>${t('Tipo de caso', 'Type of case')}</dt><dd>${t('Retrospectiva de un proyecto real', 'Retrospective of a real project')}</dd></div>
    <div><dt>${t('Año', 'Year')}</dt><dd>2018</dd></div>
    <div><dt>${t('Dónde', 'Where')}</dt><dd>${t('Kubik Interactive, como agencia', 'Kubik Interactive, as an agency')}</dd></div>
    <div><dt>${t('Cliente', 'Client')}</dt><dd>${t('Una financiera de crédito personal en Guadalajara', 'A personal loan lender in Guadalajara')}</dd></div>
    <div><dt>${t('Mi rol', 'My role')}</dt><dd>${t('Research, arquitectura de información, flujo de registro y wireframes', 'Research, information architecture, sign-up flow and wireframes')}</dd></div>
  </dl>
</header>

<div class="case-body">
  ${indiceCaso(TOC, i)}
<div class="case-main">

<section class="block" id="resumen" aria-labelledby="h-resumen">
  <h2 class="h2" id="h-resumen">${t('Resumen', 'Summary')}</h2>
  <div class="resumen">
    <div><h3>${t('El problema', 'The problem')}</h3><p>${t(
      'La financiera quería que su sitio fuera la vía principal para pedir un préstamo. Las personas no encontraban los requisitos, no sabían cuánto podían pedir ni en cuánto tiempo pagar, y se iban antes de empezar.',
      'The lender wanted its website to be the main way to apply for a loan. People couldn’t find the requirements, didn’t know how much they could borrow or how long they had to pay it back, and left before they started.')}</p></div>
    <div><h3>${t('Lo que hice', 'What I did')}</h3><p>${t(
      'Alineé a un equipo de nueve perfiles con un Scope Canvas, investigué con benchmark, entrevistas y card sorting, diseñé el flujo de registro y probé los wireframes de escritorio y celular en tres rondas de cinco personas.',
      'I aligned a team of nine roles with a Scope Canvas, researched with a benchmark, interviews and card sorting, designed the sign-up flow and tested the desktop and mobile wireframes in three rounds of five people.')}</p></div>
    <div><h3>${t('Lo que encontré', 'What I found')}</h3><p>${t(
      'Quien llega quiere saber cuánto le prestan y cuánto va a pagar antes de leer cualquier otra cosa. Casi todas las solicitudes llegaban desde el celular, y la mayoría de las personas iba directo a la calculadora.',
      'People want to know how much they can borrow and how much they’ll pay before they read anything else. Almost every application came from a phone, and most people went straight to the calculator.')}</p></div>
    <div><h3>${t('Lo que decidí', 'What I decided')}</h3><p>${t(
      'La calculadora arriba, el formulario junto a ella y los requisitos como apoyo, no como barrera. En la segunda versión, un registro en cuatro pasos con el estado de la solicitud a la vista y validaciones para frenar solicitudes que no se podían aprobar.',
      'The calculator at the top, the form right next to it, and the requirements as support, not as a barrier. In the second version, a four-step sign-up with the application status in plain view and checks to stop applications that couldn’t be approved.')}</p></div>
  </div>
  <div class="callout"><p>${t(
    '<b>Regla de esta retrospectiva.</b> Cuento el proceso y lo que aprendí. No muestro pantallas, logos ni cifras de la financiera. La última sección, «Si lo hiciera hoy», es una propuesta mía, no lo que se hizo entonces.',
    '<b>The rule for this retrospective.</b> I share the process and what I learned. I don’t show the lender’s screens, logos or figures. The last section, “If I did it today,” is my own proposal, not what was done back then.')}</p></div>
</section>

<section class="block" id="reto" aria-labelledby="h-reto">
  <h2 class="h2" id="h-reto">${t('Un sitio que no era el camino para pedir un préstamo', 'A website that wasn’t the way to apply for a loan')}</h2>
  <div class="prose">
    <p>${t(
      'En el verano de 2018, el sitio de la financiera no generaba solicitudes: la gente llegaba y no encontraba lo que buscaba. Había tres problemas claros.',
      'In the summer of 2018, the lender’s website wasn’t generating applications: people arrived and couldn’t find what they were looking for. There were three clear problems.')}</p>
    <ul>
      <li>${t('No encontraban los requisitos ni el proceso para pedir el crédito.', 'They couldn’t find the requirements or the process to apply.')}</li>
      <li>${t('No sabían cuánto podían pedir ni en cuántos plazos pagarían.', 'They didn’t know how much they could borrow or over how many payments.')}</li>
      <li>${t('El sitio no era la vía principal de solicitudes, aunque el negocio lo necesitaba así.', 'The website wasn’t the main application channel, even though the business needed it to be.')}</li>
    </ul>
    <p>${t(
      'El público eran personas adultas sin historial crediticio que necesitaban montos pequeños, muchas para empezar un negocio. El indicador que mandó sobre los demás fue uno: solicitudes completadas.',
      'The audience was adults with no credit history who needed small amounts, many of them to start a business. One metric outweighed all the others: completed applications.')}</p>
  </div>
</section>

<section class="block" id="investigacion" aria-labelledby="h-inv">
  <h2 class="h2" id="h-inv">${t('Primero el mercado, luego las personas, luego la prueba', 'First the market, then the people, then the test')}</h2>
  <p class="intro">${t('Cada método contestó una pregunta distinta y alimentó al siguiente.', 'Each method answered a different question and fed the next one.')}</p>
  <div class="tabla-wrap" role="region" aria-label="${t('Métodos del caso, desplazable', 'Methods in this case, scrollable')}" tabindex="0">
    <table class="tabla">
      <thead><tr><th scope="col">${t('Método', 'Method')}</th><th scope="col">${t('Con quién', 'With whom')}</th><th scope="col">${t('Qué quería saber', 'What I wanted to learn')}</th></tr></thead>
      <tbody>
        ${METODOS.map(([m, q, p]) => `<tr><td>${m}</td><td>${q}</td><td>${p}</td></tr>`).join('\n        ')}
      </tbody>
    </table>
  </div>
  <div class="prose">
    <p>${t(
      '<b>Por qué tres rondas de cinco y no una de quince.</b> Cinco personas encuentran la mayoría de los problemas de una interfaz, y rinde más repartir las sesiones en varias rondas pequeñas que gastarlas en una grande (Nielsen, 2000). Cada ronda dejaba tareas en el backlog del siguiente sprint; desarrollo las corregía y la ronda siguiente probaba la versión nueva.',
      '<b>Why three rounds of five instead of one of fifteen.</b> Five people find most of an interface’s problems, and spreading sessions over several small rounds pays off more than spending them on one big round (Nielsen, 2000). Each round left tasks in the next sprint’s backlog; development fixed them and the following round tested the new version.')}</p>
  </div>
</section>

<section class="block" id="hallazgos" aria-labelledby="h-hall">
  <h2 class="h2" id="h-hall">${t('La calculadora es la puerta de entrada', 'The calculator is the front door')}</h2>
  <p class="intro">${t('Tres hallazgos ordenaron todo el sitio. Ninguno necesita una cifra del cliente para entenderse.', 'Three findings shaped the whole site. None of them needs a client figure to make sense.')}</p>
  <div class="prose">
    <ol>
      <li>${t('<b>La primera pregunta es cuánto me prestan y cuánto pago.</b> Antes que los requisitos, la gente quiere hacer la cuenta.', '<b>The first question is how much can I borrow and how much will I pay.</b> Before the requirements, people want to run the numbers.')}</li>
      <li>${t('<b>El celular manda.</b> Casi todas las visitas y solicitudes llegaban desde el celular, así que el diseño empezó por ahí.', '<b>Mobile rules.</b> Almost all visits and applications came from a phone, so the design started there.')}</li>
      <li>${t('<b>Los requisitos importan, pero después.</b> La mayoría iba directo a la calculadora y al formulario; quien bajaba a leer el proceso volvía a subir para llenar la solicitud.', '<b>Requirements matter, but later.</b> Most people went straight to the calculator and the form; those who scrolled down to read the process came back up to fill in the application.')}</li>
    </ol>
  </div>
  <h3 class="h3b">${t('Primera versión: el sitio', 'First version: the website')}</h3>
  <div class="prose">
    <p>${t(
      'La calculadora quedó arriba, con el pago según la frecuencia que elige la persona, semanal o quincenal, y el formulario junto a ella. Los requisitos y el proceso bajaron como apoyo, en el orden que eligieron las personas en el card sorting, y lo que no era decisivo pasó a preguntas frecuentes. Junto a la calculadora ya se mostraban la tasa y el CAT promedio.',
      `The calculator went to the top, showing the payment for the frequency each person picks, weekly or biweekly, with the form right next to it. The requirements and the process moved below as support, in the order people chose in the card sort, and anything that wasn’t decisive moved to the FAQ. The rate and the average ${CAT} were already shown next to the calculator.`)}</p>
    <p>${t('Después del lanzamiento ajusté el embudo de solicitud con SEO, SEM y pruebas A/B.', 'After launch, I tuned the application funnel with SEO, SEM and A/B testing.')} ${conf('caso04-google', t('El sitio llegó a los primeros 10 resultados de Google con varias palabras clave.', 'The site reached Google’s top 10 results for several keywords.'))}</p>
  </div>
  <h3 class="h3b">${t('Segunda versión: la línea de crédito', 'Second version: the credit line')}</h3>
  <div class="prose">
    <p>${t(
      'Con lo aprendido en el sitio diseñamos el producto siguiente, una línea de crédito con tarjeta. Entonces llegó un gerente de ventas con experiencia en crédito personal y cambió la conversación: además de facilitar, había que filtrar.',
      'With what we learned on the website, we designed the next product: a credit line with a card. Then a sales manager with personal lending experience joined and changed the conversation: besides making it easy, we had to screen.')}</p>
    <ul>
      <li>${t('Registro con correo y contraseña, y el resto de los datos en cuatro pasos de 5 a 10 minutos.', 'Sign-up with email and password, and the rest of the data in four steps of 5 to 10 minutes.')}</li>
      <li>${t('El estado de la solicitud, a la vista al terminar.', 'The application status, in plain view at the end.')}</li>
      <li>${t('Validaciones que redujeron las solicitudes de quien no podía comprobar ingresos, daba datos falsos o pedía varias veces al mismo tiempo.', 'Checks that cut applications from people who couldn’t prove their income, gave false information or applied several times at once.')}</li>
    </ul>
  </div>
</section>

<section class="block" id="aprendi" aria-labelledby="h-apr">
  <h2 class="h2" id="h-apr">${t('Una solicitud fácil no siempre es una buena solicitud', 'An easy application isn’t always a good application')}</h2>
  <div class="prose">
    <ul>
      <li>${conf('caso04-aprendizaje-friccion', t(
        '<b>En crédito, la fricción correcta protege a las dos partes.</b> Una solicitud que no se puede aprobar le cuesta tiempo a la persona y dinero a la financiera. Facilitar y filtrar son parte del mismo diseño.',
        '<b>In lending, the right friction protects both sides.</b> An application that can’t be approved costs the person time and the lender money. Making it easy and screening are part of the same design.'))}</li>
      <li>${conf('caso04-aprendizaje-riesgo', t(
        '<b>El conocimiento de riesgo llegó tarde.</b> Hoy invitaría a riesgo y cobranza al Scope Canvas desde el primer día, no después de la primera versión.',
        '<b>Risk knowledge arrived late.</b> Today I’d bring risk and collections into the Scope Canvas from day one, not after the first version.'))}</li>
      <li>${conf('caso04-aprendizaje-2018', t(
        '<b>Lo que ya pensaba en 2018 sigue en pie.</b> En aquel portafolio escribí dos principios: dar a las personas la sensación de control y proteger su avance pase lo que pase. Hoy son la base de cómo diseño flujos de pago.',
        '<b>What I already believed in 2018 still holds.</b> In that portfolio I wrote two principles: give people a sense of control and protect their progress no matter what. Today they’re the foundation of how I design payment flows.'))}</li>
    </ul>
  </div>
</section>

<section class="block" id="hoy" aria-labelledby="h-hoy">
  <h2 class="h2" id="h-hoy">${t('Si lo hiciera hoy: la misma calculadora, con la norma vigente encima', 'If I did it today: the same calculator, with current regulation on top')}</h2>
  <p class="intro">${t(
    'Propuesta mía, no lo que se hizo en 2018. Si se vuelve demo, usará una financiera ficticia, montos en pesos mexicanos y un CAT de ejemplo, todo con la etiqueta «Simulación».',
    `My own proposal, not what was done in 2018. If it becomes a demo, it will use a fictional lender, amounts in Mexican pesos and a sample ${es('CAT')}, all labeled “Simulation.”`)}</p>
  <div class="tabla-wrap" role="region" aria-label="${t('Decisiones que tomaría hoy, desplazable', 'Decisions I’d make today, scrollable')}" tabindex="0">
    <table class="tabla">
      <thead><tr><th scope="col">${t('Decisión', 'Decision')}</th><th scope="col">${t('Por qué', 'Why')}</th><th scope="col">${t('Fuente', 'Source')}</th></tr></thead>
      <tbody>
        ${HOY.map(([d, p, f]) => `<tr><td>${d}</td><td>${p}</td><td>${f}</td></tr>`).join('\n        ')}
      </tbody>
    </table>
  </div>
  <p class="sim-note">${t(
    'A la financiera la llamo así, financiera de crédito personal, y no «fintech»: es el nombre que corresponde a lo que hace.',
    'I call it a personal loan lender, not a “fintech”: that’s the name that matches what it does.')}</p>
</section>

<section class="block" id="fuentes" aria-labelledby="h-fuentes">
  <h2 class="h2" id="h-fuentes">${t('Fuentes', 'Sources')}</h2>
  <ol class="fuentes">
    <li>Nielsen, J. <a href="https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/">Why You Only Need to Test with 5 Users</a>. Nielsen Norman Group, ${t('18 de marzo de 2000', 'March 18, 2000')}.</li>
    <li>${t(
      'Ley para la Transparencia y Ordenamiento de los Servicios Financieros, artículos 8 y 15. <a href="https://www.diputados.gob.mx/LeyesBiblio/pdf/LTOSF.pdf">Texto vigente en la Cámara de Diputados</a>, última reforma publicada en el Diario Oficial de la Federación el 14 de noviembre de 2025; verificado el 9 de diciembre de 2026.',
      `${es('Ley para la Transparencia y Ordenamiento de los Servicios Financieros')} (${es('LTOSF')}), articles 8 and 15. <a href="https://www.diputados.gob.mx/LeyesBiblio/pdf/LTOSF.pdf">Current text at the ${es('Cámara de Diputados')}</a>, last amended in the ${es('Diario Oficial de la Federación')} on November 14, 2025; verified on December 9, 2026.`)}</li>
    <li>W3C. <a href="https://www.w3.org/TR/WCAG21/">Web Content Accessibility Guidelines (WCAG) 2.1</a>, ${t('criterios 3.3.2 y 4.1.3', 'success criteria 3.3.2 and 4.1.3')}.</li>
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
  path: i === 'en' ? '/en/portfolio/personal-credit/' : '/portfolio/credito-personal/',
  lectura: true,
  title: i === 'en' ? `Case 04: ${CASOS['04'].en.titulo}` : `Caso 04: ${CASOS['04'].titulo}`,
  description: i === 'en'
    ? 'A 2018 retrospective: research, information architecture and usability testing for a personal loan lender’s website, and what I’d do today under current Mexican regulation.'
    : 'Retrospectiva de 2018: research, arquitectura de información y pruebas de usabilidad para el sitio de una financiera de crédito personal, y lo que haría hoy con la norma vigente.',
  body: cuerpo(i),
});
