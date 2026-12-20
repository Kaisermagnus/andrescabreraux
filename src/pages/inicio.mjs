import { site } from '../site.mjs';
import { comprobante, cierre } from '../components.mjs';
import { mapa } from '../partials/mapa.mjs';
import { enlacePreguntas } from '../asistente.mjs';
import { tarjetaCaso, filaCaso, tarjetaEstrella } from '../casos.mjs';
import { svgIcono } from '../iconos.mjs';
import { destino, enlace } from '../i18n.mjs';

// La portada existe en español (/) y en inglés (/en/). Cada texto va con su traducción al lado, t(español, inglés):
// quien cambie uno ve en el mismo lugar el otro. Las dos versiones comparten marcado, ids y cifras.

// Titular de la portada. El verbo recorre el proceso de un Product Designer, todos leen bien con el resto de la frase.
// Sin botón de pausa (decisión de Andrés, 6 de diciembre de 2026): el recorrido da una sola vuelta y se detiene antes
// de 5 segundos (WCAG 2.2.2 no pide control para lo que dura menos de 5 s).
// «Diseño» es el verbo por defecto (Andrés, 9 de diciembre de 2026): la vuelta abre y cierra en «Diseño» y sigue el
// ciclo del proceso desde ahí (Diseño, Pruebo, Simplifico, Investigo, Defino, Diseño). El primero de la lista es el que
// se ve sin animación: con «reducir movimiento», al imprimir y si no carga el CSS de movimiento.
// El lector de pantalla oye la frase completa con los cinco verbos, en el orden del proceso.
// «Prototipo» se descartó: al inicio de la frase se lee como sustantivo; «Pruebo» no se presta a dos lecturas.
const VERBOS = ['Diseño', 'Pruebo', 'Simplifico', 'Investigo', 'Defino'];
const VERBOS_LECTOR = 'Investigo, defino, diseño, pruebo y simplifico';
const FRASE = 'cómo se cobra, se paga y se transfiere dinero en México.';
// En inglés el verbo no puede ir solo al inicio: «I» queda fijo y el verbo gira a su lado, en el mismo orden y tiempos.
const VERBS = ['design', 'test', 'simplify', 'research', 'define'];
const VERBS_READER = 'I research, define, design, test and simplify';
const PHRASE = 'how money is collected, paid and transferred in Mexico.';
// En pantalla, «se» nunca queda al final de un renglón separado de su verbo.
const FRASE_VISIBLE = FRASE.replace(/\bse /g, 'se&nbsp;');
// Casos estrella del inicio (Andrés, 8 de diciembre de 2026): en vez de una fila de habilidades sueltas, los casos que
// las demuestran, cada uno con su participación al pie (desde el 10 de diciembre de 2026; antes, chips de habilidades).
// Dos, porque son los que tienen página y porque con tres el botón sale del primer pliegue en una laptop de 1366×768
// (verify lo mide). Junto al botón, «Hablemos» lleva a Contacto (Andrés, 10 de diciembre de 2026: en la primera pantalla
// no había acceso a una conversación). Es un enlace, no un segundo botón, y lleva a LinkedIn vía Contacto: sin correo
// ni teléfono, como el resto del sitio.
const ESTRELLAS = ['00', '01'];
// «¿Qué te trae por aquí?» (Andrés, 12 de diciembre de 2026): tres públicos en vez de cinco perfiles, para que quien
// llega sepa de un vistazo cuál es el suyo. Cada uno lleva, en este orden:
// · su ícono y su nombre; debajo, quiénes son;
// · cómo puedo ayudarte, en 20 palabras o menos y en dos renglones como máximo en escritorio (verify lo cuenta y lo mide
//   en 1366 y 1440, en español y en inglés);
// · a dónde ir: el texto dice lo que pasa al dar clic. «Pedir», no «Agendar»: no hay calendario, todo se pide por
//   LinkedIn, sin correo ni teléfono.
// Sin tiempo de lectura (Andrés, 12 de diciembre de 2026: «es ambiguo»).
// La portada es la verdad: «Preguntas rápidas» usa estos mismos tres nombres (PERFILES en src/asistente.mjs) y la bajada
// de Mentoría en Trabajemos repite su mensaje. Consultoría: usabilidad, accesibilidad y seguridad, nunca asesoría legal ni
// de cumplimiento. «Investigo y diseño», no «construyo»: construye de punta a punta solo si es un proyecto web.
const RUTAS = [
  { icono: 'maletin',
    es: { quien: 'Contratación y oportunidades', para: 'Reclutadores y líderes de equipo',
      que: 'Te ayudo a decidir rápido: cargos, logros con cifras, nivel de inglés, modalidad y casos con evidencia.' },
    en: { quien: 'Hiring and opportunities', para: 'Recruiters and hiring managers',
      que: 'I help you decide fast: roles, results with numbers, English level, work model and case studies with evidence.' },
    ir: [{ href: '/portfolio/', es: 'Ver el portfolio', en: 'See the portfolio' },
      { href: '/cv/', es: 'Ver el CV y Resume', en: 'See the resume' }] },
  { icono: 'edificio',
    es: { quien: 'Consultoría de producto', para: 'Empresas, startups y fundadores',
      que: 'Investigo y diseño tu producto de la idea al lanzamiento, o audito su usabilidad, accesibilidad y seguridad.' },
    en: { quien: 'Product consulting', para: 'Companies, startups and founders',
      que: 'I research and design your product from idea to launch, or audit its usability, accessibility and security.' },
    ir: [{ href: '/trabajemos/#empezar', es: 'Hablar de tu proyecto', en: 'Discuss your project' }] },
  { icono: 'brujula',
    es: { quien: 'Mentoría', para: 'Profesionales que buscan crecer',
      que: 'Te acompaño a crecer en UX y Growth Marketing: pagos, retail, educación y videojuegos.' },
    en: { quien: 'Mentoring', para: 'Professionals looking to grow',
      que: 'I help you grow in UX and Growth Marketing: payments, retail, education and video games.' },
    ir: [{ href: '/trabajemos/#mentoria', es: 'Pedir una mentoría', en: 'Request mentoring' }] },
];
const ICO_ROL = '<svg aria-hidden="true" class="hero-ico" focusable="false" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18"/></svg>';
const ICO_LUGAR = '<svg aria-hidden="true" class="hero-ico" focusable="false" viewBox="0 0 24 24"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>';

// «Lo que hago» (Andrés, 11, 12, 13 y 17 de diciembre de 2026): tres formas de ayudar, no un catálogo. Cada pilar lleva,
// en este orden, su ícono, cuándo lo necesitas, cómo lo hago en 3 pasos numerados, qué obtienes, los métodos y
// herramientas en chips y el caso donde se ve aplicado.
// · «¿Cuándo lo necesitas?» (antes «Cuándo te sirve») nombra un dolor que quien visita reconoce como suyo, en lenguaje
//   de todos los días.
// · Cómo lo hago (13 de diciembre: el párrafo «se sentía pesado»; 17 de diciembre: «que se entienda que es un flujo
//   resumido»): 3 pasos cortos y numerados, cada uno en un renglón, que se leen como historia (primero hablo con ellos,
//   luego analizo, luego pruebo). Solo acciones: una cifra o un resultado («600+ entrevistas», «94 % de satisfacción»)
//   rompe el flujo; esas cifras viven en el CV, el Resume y Preguntas rápidas.
// · Rótulo «Cómo lo hago» arriba de los pasos (20 de diciembre: «arriba de cada proceso… con el estilo de métodos y
//   herramientas… que no invada al título»): el título ocupa su propio renglón y el rótulo queda a la altura de
//   «¿Cuándo lo necesitas?», no del título. Dice «Cómo lo hago» y no «Mi proceso»: repite la bajada de la sección y no
//   choca con el cierre («Cómo llegué aquí, mi proceso y mis herramientas», que lleva a Sobre mí).
// · El caso, en la columna izquierda bajo «¿Cuándo lo necesitas?» (20 de diciembre: «aquí mejor poner los casos de
//   estudio»): llena el hueco junto a los pasos y pone la prueba junto al dolor. En celular sigue al final del pilar.
// · Dolores en lenguaje universal (20 de diciembre): Investigación ya no nombra registro ni pago y conserva «abandonan»,
//   que es lo que responde «Qué obtienes»; IA dice lo que pasa en general: no saber por dónde empezar ni si responde bien.
// · IA (20 de diciembre): construir es de Producto; los pasos de IA terminan en comprobar sus respuestas con personas.
//   Herramientas: sin pandas, NumPy ni Matplotlib («estoy desactualizado») y con las versiones para programar.
// · Qué obtienes (17 de diciembre: la bajada debe cerrar con lo que obtiene quien visita): una frase que responde al
//   dolor de «¿Cuándo lo necesitas?». Es una promesa de servicio, no un resultado medido: nada de cifras inventadas.
// · Chips (17 de diciembre: «¿esto cómo se clasifica?»): en dos grupos con su nombre, Métodos (métodos, metodologías,
//   prácticas y estándares) y Herramientas (herramientas, plataformas, lenguajes y bibliotecas); los pasos van arriba.
// · Producto (17 de diciembre): «construir» se leía como código. Se aterriza la idea con base en los hallazgos y se arma
//   un MVP para probarla; ya no dice «solo si es web»: el alcance se define al negociar («no me quiero limitar»).
// · Medidas en escritorio (verify las revisa en 1366 y 1440, en español y en inglés): «¿Cuándo lo necesitas?» en 3
//   renglones, 3 pasos de un renglón, «Qué obtienes» en un renglón y cada grupo de chips en 3 filas como máximo (el orden de los chips lo ajusta). Si cambias un texto o un chip, ajusta para que no se salga.
// · Métodos y herramientas: todos respaldados por el CV, Sobre mí o sus portafolios anteriores; nada inventado.
// · Sin anglicismos en los títulos en español («Investigación», no «Research») ni siglas que se lean de otra forma:
//   «documento de requisitos», no «PRD» (hay quien lo lee como un partido político).
// · «Míralo en el caso», no «caso de éxito»: el de las Guías de Banxico es una propuesta con datos simulados y el de
//   crédito personal publica el proceso, no las cifras del cliente. Sin «Caso NN»: la numeración no se muestra (PR #41).
//   Sin «trazabilidad normativa»: Andrés se apega a las normas, no las interpreta.
// · Producto: documento de requisitos completo para cualquier tipo de producto (Andrés, 12 de diciembre de 2026). Desde
//   el 17 de diciembre la portada no limita a web (ver arriba); Trabajemos y Preguntas rápidas aún precisan «si es web».
const PILARES = [
  { icono: 'lupa', caso: '/portfolio/credito-personal/',
    es: { titulo: 'Investigación para decidir',
      cuando: 'Tus clientes abandonan a la mitad del proceso, nadie sabe por qué y cada quien tiene su propia teoría.',
      hacer: ['Hablo con tus clientes para entender qué necesitan.', 'Analizo lo que dicen y hacen para decidir qué construir.', 'Pruebo la solución con ellos antes de construirla.'],
      obtienes: 'Sabes por qué abandonan y qué cambiar primero.',
      metodos: ['Entrevistas', 'Encuestas', 'Pruebas de usabilidad', 'Pruebas de guerrilla', 'Evaluación heurística', 'Card sorting', 'Tree testing', 'Pruebas A/B', 'Mapa de empatía', 'Journey mapping', 'Atomic Research', 'MoSCoW'],
      herramientas: ['Maze', 'Optimal Workshop', 'Hotjar', 'Google Analytics'],
      ejemplo: 'Crédito personal en línea' },
    en: { titulo: 'Research that drives decisions',
      cuando: 'Customers quit halfway through, nobody knows why and everyone has their own theory.',
      hacer: ['I talk to your customers to learn what they need.', 'I analyze what they say and do to decide what to build.', 'I test the solution with them before it gets built.'],
      obtienes: 'You know why they quit and what to fix first.',
      metodos: ['Interviews', 'Surveys', 'Usability testing', 'Guerrilla testing', 'Heuristic evaluation', 'Card sorting', 'Tree testing', 'A/B testing', 'Empathy mapping', 'Journey mapping', 'Atomic Research', 'MoSCoW'],
      herramientas: ['Maze', 'Optimal Workshop', 'Hotjar', 'Google Analytics'],
      ejemplo: 'Online personal loans' } },
  { icono: 'ruta', caso: '/portfolio/guias-banxico/',
    es: { titulo: 'Producto de punta a punta',
      cuando: 'Tienes una idea, pero no está claro para quién es, qué debe resolver ni cómo saber si funciona.',
      hacer: ['Aterrizo la idea con base en los hallazgos.', 'Defino flujos, historias, criterios y casos de prueba.', 'Armo un MVP para probar la idea y saber qué mejorar.'],
      obtienes: 'Un MVP funcional que resuelve lo esencial.',
      metodos: ['Scrum', 'Kanban', 'Shape Up', 'Dual Track Agile', 'Lean UX', 'Design Sprint', 'Design Thinking', 'Integración continua', 'Pruebas automáticas'],
      herramientas: ['Figma', 'Miro', 'Adobe XD', 'Jira', 'Confluence', 'HTML', 'CSS', 'JavaScript', 'React', 'Git y GitHub'],
      ejemplo: 'Transferencias con las Guías de Banxico' },
    en: { titulo: 'End-to-end product',
      cuando: 'You have an idea, but it’s unclear who it’s for, what it should solve or how to know it works.',
      hacer: ['I shape the idea based on the research findings.', 'I define flows, stories, criteria and test cases.', 'I scope an MVP to test the idea and see what to improve.'],
      obtienes: 'A working MVP that solves the essentials.',
      metodos: ['Scrum', 'Kanban', 'Shape Up', 'Dual Track Agile', 'Lean UX', 'Design Sprint', 'Design Thinking', 'Continuous integration', 'Automated tests'],
      herramientas: ['Figma', 'Miro', 'Adobe XD', 'Jira', 'Confluence', 'HTML', 'CSS', 'JavaScript', 'React', 'Git and GitHub'],
      ejemplo: 'Transfers under Banxico’s Guidelines' } },
  { icono: 'destello', caso: '/portfolio/este-sitio/',
    es: { titulo: 'Experiencias con IA',
      cuando: 'Quieres sumar IA a tu producto, pero no sabes por dónde empezar ni cómo saber si responde bien.',
      hacer: ['Defino dónde suma la IA y cómo preguntará tu cliente.', 'Diseño los prompts y qué debe responder en cada caso.', 'Pruebo sus respuestas con personas y corrijo lo que falle.'],
      obtienes: 'Sabes por dónde empezar y que responde bien.',
      metodos: ['Diseño de prompts', 'Pruebas de contenido', 'Evaluación con especialistas', 'Journey mapping', 'Atomic Research', 'Desarrollo asistido por IA'],
      herramientas: ['API de OpenAI', 'Python', 'Google Colab', 'OpenAI Codex', 'Claude Code', 'Google Antigravity'],
      ejemplo: 'Este sitio' },
    en: { titulo: 'AI experiences',
      cuando: 'You want to add AI to your product, but don’t know where to start or how to tell if it answers well.',
      hacer: ['I find where AI fits and how your customers will ask.', 'I design the prompts and what it should answer in each case.', 'I test its answers with people and fix what fails.'],
      obtienes: 'You know where to start and that it answers well.',
      metodos: ['Prompt design', 'Content testing', 'Expert evaluation', 'Journey mapping', 'Atomic Research', 'AI-assisted development'],
      herramientas: ['OpenAI API', 'Python', 'Google Colab', 'OpenAI Codex', 'Claude Code', 'Google Antigravity'],
      ejemplo: 'This site' } },
];

/** Un pilar de «Lo que hago»: ícono y título (renglón propio), cuándo lo necesitas, cómo lo hago en pasos, qué obtienes,
 *  métodos y herramientas, y el caso donde se ve. Cada lista se nombra con su rótulo visible (aria-labelledby).
 *  role="list": Safari quita la semántica de lista a un <ol> sin viñetas. */
function pilar(i, p) {
  const t = (es, en) => (i === 'en' ? en : es);
  const { titulo, cuando, hacer, obtienes, metodos, herramientas, ejemplo } = p[i];
  const grupo = (k, nombre, lista) => `<div class="hago-grupo"><p class="hago-k" id="${k}">${nombre}</p><ul aria-labelledby="${k}" class="chips">${lista.map((m) => `<li class="chip">${m}</li>`).join('')}</ul></div>`;
  const id = `${i}-${p.icono}`;
  return `<article>
      <h3 class="h3 hago-t">${svgIcono(p.icono, 'hago-ico')}${titulo}</h3>
      <p class="hago-cuando"><span class="hago-k">${t('¿Cuándo lo necesitas?', 'When do you need it?')}</span> <span class="hago-cuando-t">${cuando}</span></p>
      <div class="hago-como">
        <p class="hago-k" id="como-${id}">${t('Cómo lo hago', 'How I do it')}</p>
        <ol aria-labelledby="como-${id}" class="hago-hacer" role="list">${hacer.map((h) => `<li>${h}</li>`).join('')}</ol>
        <p class="hago-obtienes"><b>${t('Qué obtienes:', 'What you get:')}</b> ${obtienes}</p>
        ${grupo(`metodos-${id}`, t('Métodos', 'Methods'), metodos)}
        ${grupo(`herramientas-${id}`, t('Herramientas', 'Tools'), herramientas)}
      </div>
      <p class="hago-caso"><span class="hago-k">${t('Míralo en el caso', 'See it in the case study')}</span> ${enlace(i, p.caso, ejemplo, ' class="ev"')}</p>
    </article>`;
}

/** Un público de «¿Qué te trae por aquí?»: quién eres a la izquierda; cómo puedo ayudarte y a dónde ir, a la derecha. */
function ruta(i, r) {
  const { quien, para, que } = r[i];
  const ir = r.ir.map((x) => {
    const d = destino(i, x.href);
    return `<a class="ruta" href="${d.href}"${d.es ? ' hreflang="es"' : ''}><span class="ruta-dest">${x[i]}</span>${d.es ? ' <span class="en-es">(in Spanish)</span>' : ''}</a>`;
  });
  return `<li class="publico"><div class="ruta-quien"><h3 class="ruta-nombre">${svgIcono(r.icono, 'ruta-ico')}${quien}</h3><p class="ruta-para">${para}</p></div><div class="ruta-como"><p class="ruta-que">${que}</p><p class="ruta-ir">${ir.join(' ')}</p></div></li>`;
}

const cuerpo = (i) => {
  const t = (es, en) => (i === 'en' ? en : es);
  const verbos = t(VERBOS, VERBS);
  const titular = t(
    `<span class="vh">${VERBOS_LECTOR} ${FRASE}</span><span aria-hidden="true"><span class="verbo">${VERBOS.map((v) => `<span>${v}</span>`).join('')}</span> <span class="frase">${FRASE_VISIBLE}</span></span>`,
    `<span class="vh">${VERBS_READER} ${PHRASE}</span><span aria-hidden="true"><span class="verbo-fila"><span>I</span> <span class="verbo">${verbos.map((v) => `<span>${v}</span>`).join('')}</span></span> <span class="frase">${PHRASE}</span></span>`,
  );
  const portfolio = destino(i, '/portfolio/');
  return `
<section class="hero" aria-labelledby="h-hero">
  <div class="wrap hero-grid">
    <div>
      <p class="hero-role">
        <span class="hero-dato">${ICO_ROL}<span><b>${site.titular}</b> ${t('en pagos y servicios financieros', 'in payments and financial services')}</span></span>
        <span class="hero-dato">${ICO_LUGAR}<span>${t(site.ciudad, 'Guadalajara, Jalisco, Mexico')}</span></span>
      </p>
      <div class="titular">
        <h1 class="display" id="h-hero">${titular}</h1>
      </div>
      <ul aria-label="${t('Casos estrella', 'Featured case studies')}" class="estrellas">
        ${ESTRELLAS.map((id) => `<li>${tarjetaEstrella(id, i)}</li>`).join('\n        ')}
      </ul>
      <div class="btn-row">
        <a class="btn" href="${portfolio.href}"${portfolio.es ? ' hreflang="es"' : ''}>${t('Ver todo el portfolio', 'See the full portfolio')}${portfolio.es ? ' <span class="en-es">(in Spanish)</span>' : ''}</a>
        <a class="hero-hablemos" href="#contacto">${t('Hablemos', 'Let’s talk')}</a>
      </div>
    </div>
    ${comprobante(i)}
  </div>
</section>

<div class="wrap">
<section aria-labelledby="h-rutas" class="sec" id="rutas">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-rutas">${t('¿Qué te trae por aquí?', 'What brings you here?')}</h2><p class="sec-bajada">${t('Tres caminos, según lo que buscas.', 'Three paths, depending on what you’re looking for.')}</p></hgroup>
  <div>
  <ul class="rutas">
    ${RUTAS.map((r) => ruta(i, r)).join('\n    ')}
  </ul>
  ${cierre(t('¿Tienes una pregunta concreta? Respuestas fijas por perfil, tomadas de este sitio.', 'Have a specific question? Fixed answers by profile, taken from this site.'), enlacePreguntas(undefined, i))}
  </div>
</section>

<section aria-labelledby="h-hago" class="sec" id="que-hago">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-hago">${t('Lo que hago', 'What I do')}</h2><p class="sec-bajada">${t('En qué puedo ayudarte, cómo lo hago y qué obtienes.', 'What I can help with, how I do it and what you get.')}</p></hgroup>
  <div>
  <div class="hago">
    ${PILARES.map((p) => pilar(i, p)).join('\n    ')}
  </div>
  ${cierre(t('Cómo llegué aquí, mi proceso y mis herramientas.', 'How I got here, my process and my tools.'), enlace(i, '/sobre-mi/', t('Sobre mí', 'About me')))}
  </div>
</section>

${mapa(i)}

<section aria-labelledby="h-sistema" class="sec" id="como-pienso">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-sistema">${t('Cómo pienso', 'How I think')}</h2><p class="sec-bajada">${t('No trabajo por especialidad: trabajo por decisión. Esta es una del caso de las Guías de Banxico, vista desde todo lo que sé.', 'I don’t work by specialty; I work by decision. Here’s one from the Banxico Guidelines case study, seen through everything I know.')}</p></hgroup>
  <div>
    <div class="decision">
      <p class="hu-k">${t('La decisión', 'The decision')}</p>
      <p class="decision-t">${t('Mostrar el aviso de «nombre no validado» completo solo la primera vez que alguien transfiere a un beneficiario.', 'Show the full “name not validated” warning only the first time someone transfers to a recipient.')}</p>
    </div>
    <ol class="miradas" aria-label="${t('Qué aportó cada disciplina', 'What each discipline contributed')}">
      <li><h3>${t('Regulación', 'Regulation')}<span class="tag norma">${t('Norma', 'Rule')}</span></h3><div><p>${t('Las Guías v1.1 dicen «podrá señalarse»: es un permiso, no una obligación. La decisión le toca a producto, no a legal.', 'Guidelines v1.1 say “<span lang="es-MX">podrá señalarse</span>” (may be indicated): it’s a permission, not an obligation. The decision belongs to product, not legal.')}</p>${enlace(i, '/notas/podra-no-es-debera/', t('Leer la nota', 'Read the note'), ' class="ev"')}</div></li>
      <li><h3>${t('Investigación', 'Research')}<span class="tag sim">${t('Dato simulado', 'Simulated data')}</span></h3><div><p>${t('Si se mostrara siempre, el aviso aparecería en el 91.9 % de las revisiones: en casi todas.', 'If it were always shown, the warning would appear in 91.9% of reviews: almost all of them.')}</p>${enlace(i, '/portfolio/guias-banxico/#datos', t('Ver los datos', 'See the data'), ' class="ev"')}</div></li>
      <li><h3>${t('Psicología cognitiva', 'Cognitive psychology')}</h3><div><p>${t('Una advertencia que aparece siempre se deja de leer. La habituación convierte la alerta en ruido justo cuando hace falta.', 'A warning that always appears stops being read. Habituation turns the alert into noise right when it’s needed.')}</p></div></li>
      <li><h3>${t('Usabilidad', 'Usability')}</h3><div><p>${t('La revisión se lee en segundos. Cada elemento de más compite con los siete datos que sí evitan mandar dinero a la cuenta equivocada.', 'The review screen is read in seconds. Every extra element competes with the seven details that actually prevent sending money to the wrong account.')}</p>${enlace(i, '/portfolio/guias-banxico/#norma-decision', t('Ver la pantalla de revisión', 'See the review screen'), ' class="ev"')}</div></li>
      <li><h3>${t('Accesibilidad', 'Accessibility')}</h3><div><p>${t('Un lector de pantalla anunciaría el aviso en cada envío. Interrumpir menos también es un patrón de accesibilidad cognitiva (COGA) del W3C.', 'A screen reader would announce the warning on every transfer. Interrupting less is also a W3C cognitive accessibility (COGA) pattern.')}</p>${enlace(i, '/accesibilidad/', t('Cómo verifico la accesibilidad', 'How I verify accessibility'), ' class="ev"')}</div></li>
      <li><h3>${t('Ciberseguridad', 'Cybersecurity')}<span class="tag riesgo">${t('Riesgo', 'Risk')}</span></h3><div><p>${t('El primer envío a una cuenta nueva es el momento que aprovecha la suplantación de identidad. Ahí el aviso completo sí trabaja.', 'The first transfer to a new account is the moment impersonation fraud exploits. That’s where the full warning earns its place.')}</p></div></li>
      <li><h3>${t('Ingeniería de software', 'Software engineering')}</h3><div><p>${t('«Beneficiario nuevo» tiene que ser un dato del sistema, no una suposición de la pantalla: el modelo guarda la primera transferencia a cada cuenta.', '“New recipient” has to be system data, not a guess made by the screen: the model stores the first transfer to each account.')}</p>${enlace(i, '/portfolio/guias-banxico/#trazabilidad', t('Ver la regla y su prueba', 'See the rule and its test'), ' class="ev"')}</div></li>
      <li><h3>${t('Marketing y confianza', 'Marketing and trust')}</h3><div><p>${t('Un aviso que asusta en cada envío enseña que la app exagera. Uno que aparece cuando importa construye confianza en la marca.', 'A warning that alarms on every transfer teaches people the app overreacts. One that appears when it matters builds trust in the brand.')}</p></div></li>
    </ol>
    <p><span class="tag mia">${t('Decisión mía', 'My decision')}</span> ${t('Aviso completo la primera vez y una marca discreta después. Ocho miradas, una pantalla.', 'The full warning the first time, and a discreet marker after that. Eight lenses, one screen.')}</p>
    ${cierre(t('El marco detrás de estas miradas: cumplimiento, cinco disciplinas e ingeniería de software.', 'The framework behind these lenses: compliance, five disciplines and software engineering.'), enlace(i, '/como-pienso/', t('Cómo pienso y cómo construyo', 'How I think and how I build')))}
  </div>
</section>


<section aria-labelledby="h-casos" class="sec" id="casos">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-casos">Portfolio</h2><p class="sec-bajada">${t('Lo que sé hacer, contado como propuesta de autor con datos simulados: sin pantallas ni datos de ningún empleador.', 'What I can do, told as my own proposals with simulated data: no screens or data from any employer.')}</p></hgroup>
  <div>
    <div class="casos">
      ${tarjetaCaso('00', i)}
      <div class="proximos">
        <p class="lead-label">${t('También en el portfolio', 'Also in the portfolio')}</p>
        ${filaCaso('01', i)}
        ${filaCaso('02', i)}
        ${filaCaso('03', i)}
      </div>
    </div>
    ${cierre(t('Cada caso con su alcance, qué incluye mi documento de requisitos y qué entrego de punta a punta.', 'Each case study with its scope, what my requirements document includes and what I deliver end to end.'), enlace(i, '/portfolio/', t('Todos los casos', 'All case studies')))}
  </div>
</section>
${t(`
<section aria-labelledby="h-notas" class="sec" id="notas" data-sin-par>
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-notas">Notas</h2><p class="sec-bajada">Regulación, usabilidad, ciberseguridad y accesibilidad. Cada quince días.</p></hgroup>
  <div>
    <a class="nota-card" href="/notas/podra-no-es-debera/">
      <p class="nota-meta"><span class="tag norma">Regulación</span><time datetime="2026-11-16">16 de noviembre de 2026</time></p>
      <h3>«Podrá» no es «deberá»</h3>
      <p>En las Guías de Banxico, obligatorias el 14 de diciembre de 2026, una sola palabra decide si tu pantalla de revisión advierte o hace ruido.</p>
    </a>
    ${cierre('Cada nota trae su fuente primaria y la fecha en que la verifiqué.', ['Todas las notas', '/notas/'])}
  </div>
</section>
`, '')}
<section aria-labelledby="h-contacto" class="sec" id="contacto">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-contacto">${t('Contacto', 'Contact')}</h2></hgroup>
  <div>
    <p class="contacto-q">${t('¿Tu producto cobra, paga o transfiere dinero? Hablemos.', 'Does your product collect, pay or move money? Let’s talk.')}</p>
    <div class="btn-row">
      <a class="btn" href="${site.linkedin}" rel="me">${t('Escríbeme en LinkedIn', 'Message me on LinkedIn')}</a>
      ${enlace(i, '/trabajemos/', t('Formas de trabajar juntos', 'Ways to work together'), ' class="btn ghost"')}
    </div>
  </div>
</section>
</div>`;
};

// Las Notas no tienen versión en inglés (juegan con verbos de la norma en español): la portada en inglés no las lista.
export default (i = 'es') => {
  const t = (es, en) => (i === 'en' ? en : es);
  return {
    path: t('/', '/en/'),
    title: t('Inicio', 'Home'),
    // Descripción y vista previa al compartir (Andrés, 11 de diciembre de 2026): abren con la frase del hero, con su verbo
    // por defecto, y siguen con las cifras de la tarjeta «Trayectoria en resumen»: más de 17 años en tecnología (Andrés,
    // 12 de diciembre de 2026: «Más de 17 años»; en inglés «17+ years in tech») y los 4+ en servicios financieros siempre
    // atados a ese total (sueltos se leían como toda la carrera). La portada es la verdad: si cambia el hero, cambian
    // solas. El título para compartir y la imagen salen de src/compartir.mjs.
    // Las cifras salen de site.anios, como la tarjeta.
    description: t(`${VERBOS[0]} ${FRASE} ${site.anios.mas ? 'Más de ' : ''}${site.anios.total} años en tecnología, ${site.anios.fin}+ de ellos en servicios financieros, desde Guadalajara.`,
      `I ${VERBS[0]} ${PHRASE} ${site.anios.total}${site.anios.mas ? '+' : ''} years in tech, ${site.anios.fin}+ of them in financial services, based in Guadalajara.`),
    compartir: { frase: t(`${VERBOS[0]} ${FRASE}`, `I ${VERBS[0]} ${PHRASE}`) },
    body: cuerpo(i),
    jsonld: {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: site.nombre,
      // El titular, no el cargo: «Lead UX Researcher» vive solo en la Experiencia del CV (Andrés, 8 de diciembre de 2026).
      jobTitle: site.titular,
      description: `${site.titular} ${t('en pagos y servicios financieros', 'in payments and financial services')}`,
      url: site.url + t('/', '/en/'),
      // sameAs solo lleva perfiles que identifican a la persona: el repositorio del sitio es una obra suya, no él
      // (Posicionamiento, 20 de diciembre de 2026). Su enlace sigue en el pie como «Código del sitio».
      sameAs: [site.linkedin],
      address: { '@type': 'PostalAddress', addressLocality: 'Guadalajara', addressRegion: 'Jalisco', addressCountry: 'MX' },
      // Datos enriquecidos (12 de diciembre de 2026): solo lo que esta página muestra (Schema.org y Google: marcar solo
      // lo visible). La escuela vive en los datos del CV y del Resume, donde sí se lee; verify-seo revisa que cada
      // término de aquí aparezca en el texto de la portada.
      hasOccupation: { '@type': 'Occupation', name: site.titular, occupationLocation: { '@type': 'Country', name: t('México', 'Mexico') } },
      // «Desarrollo asistido por IA», como su participación en el Caso 01; nunca «experiencias con IA» (el asistente del
      // dashboard no se lanzó). Los demás términos son los que dicen «Lo que hago» y los casos estrella.
      knowsAbout: t(
        ['Investigación UX', 'Usabilidad', 'Accesibilidad', 'Pagos', 'SPEI', 'Servicios financieros', 'Desarrollo asistido por IA'],
        ['UX research', 'Usability', 'Accessibility', 'Payments', 'SPEI', 'Financial services', 'AI-assisted development'],
      ),
      knowsLanguage: ['es-MX', 'en'],
    },
  };
};
