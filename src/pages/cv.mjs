import { site, fechaLarga } from '../site.mjs';

const BARRA = {
  es: { lang: 'es', nav: 'Versión del documento', hint: 'Una columna, lista para sistemas de seguimiento de candidatos (ATS).', imprimir: 'Imprimir o guardar PDF', resume: '/cv/resume/' },
  en: { lang: 'en-US', nav: 'Document version', hint: 'One column, ready for applicant tracking systems (ATS).', imprimir: 'Print or save as PDF', resume: '/en/resume/' },
};

/**
 * Datos estructurados del CV y el Resume (Posicionamiento, 20 de diciembre de 2026): la escuela se declara aquí y no en la
 * portada, porque aquí se lee. Es la misma persona de la portada (src/datos.mjs le pone su @id).
 * @param {'es'|'en'} i idioma del documento
 */
export const personaDelCv = (i) => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: `${i === 'en' ? 'Resume' : 'CV'} · ${site.nombre}`,
  url: `${site.url}${i === 'en' ? '/en/resume/' : '/cv/'}`,
  inLanguage: i === 'en' ? 'en-US' : 'es-MX',
  mainEntity: {
    '@type': 'Person',
    name: site.nombre,
    jobTitle: site.titular,
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Universidad de Guadalajara' },
  },
});

/**
 * Barra del CV y el Resume.
 * @param {'es'|'en'} actual documento que se muestra
 * @param {'es'|'en'} [i] idioma del sitio: en /en/resume/ la barra habla inglés y el Resume vive en /en/resume/
 */
export function barraCv(actual, i = 'es') {
  const b = BARRA[i];
  const es = actual === 'es' ? ' aria-current="page"' : '';
  const en = actual === 'en' ? ' aria-current="page"' : '';
  const hl = (l) => (l.slice(0, 2) !== b.lang.slice(0, 2) ? ` hreflang="${l}"` : '');
  return `<div class="cv-bar" lang="${b.lang}">
  <nav class="lang" aria-label="${b.nav}">
    <a href="/cv/"${es} lang="es"${hl('es')}>CV · español</a>
    <a href="${b.resume}"${en} lang="en"${hl('en')}>Resume · English</a>
  </nav>
  <span class="grow"></span>
  <p class="hint">${b.hint}</p>
  <button class="btn ghost" type="button" data-imprimir hidden><svg class="ico" aria-hidden="true" viewBox="0 0 16 16"><path d="M8 2.5v8m0 0L4.8 7.3M8 10.5l3.2-3.2M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>${b.imprimir}</button>
</div>`;
}

const body = `
<div class="wrap">
<h1 class="vh">CV de ${site.nombre}</h1>
${barraCv('es')}
<div class="sheet-wrap">
<article class="sheet" aria-label="CV en español" data-titulo-pdf="${site.archivoPdf}-CV">
  <header class="cv-head">
    <p class="cv-name">${site.nombre}</p>
    <p class="cv-role">${site.titular} en pagos y servicios financieros</p>
    <ul class="cv-contact">
      <li>${site.ciudad} · remoto o híbrido</li>
      <li><a href="${site.linkedin}">${site.linkedinTexto}</a></li>
      <li><a href="${site.url}/">${site.urlTexto}</a></li>
    </ul>
  </header>

  <section class="cv-sec" aria-labelledby="cv-perfil">
    <h2 id="cv-perfil" data-ancla-par="r-sum">Perfil profesional</h2>
    <p>${site.titular} guiado por la investigación, con 600+ entrevistas y pruebas de usabilidad y ${site.anios.mas ? 'más de ' : ''}${site.anios.total} años en tecnología: ${site.anios.ux} en UX y ${site.anios.growth} en Growth Marketing. En servicios financieros: agregación y aceptación de pagos; cuentas CLABE y emisión de tarjetas; crédito personal y micropréstamos, y cooperativas de consumo.</p>
  </section>

  <section class="cv-sec" aria-labelledby="cv-hab">
    <h2 id="cv-hab" data-ancla-par="r-skills">Habilidades</h2>
    <dl class="skills">
      <div><dt>Pagos:</dt> <dd>adquirencia y emisión, tarjeta presente (TPV, MPOS y Tap to Pay) y no presente (pasarela de pagos, checkout y links de cobro), SPEI, contracargos y cargos no reconocidos, conciliación y liquidación, alta de comercios y KYC con mesa de control, tokenización de tarjetas en billeteras móviles como Google Wallet, roles y permisos.</dd></div>
      <div><dt>Investigación:</dt> <dd>entrevistas en profundidad, usabilidad moderada y no moderada, pruebas de guerrilla, card sorting, tree testing, evaluación heurística, encuestas, A/B testing, mapas de calor, mapas de empatía, benchmarking de usabilidad, Atomic Research y priorización MoSCoW.</dd></div>
      <div><dt>Producto:</dt> <dd>documento de requisitos de producto (PRD), historias de usuario con criterios de aceptación, casos de prueba, especificación funcional y diseño apegado a la normativa aplicable.</dd></div>
      <div><dt>Prototipado y datos:</dt> <dd>Figma, Miro, Adobe XD, HTML, CSS y JavaScript, React, Python y bibliotecas de OpenAI en Google Colab, diccionarios de eventos, Looker Studio, Google Analytics, Hotjar, UXCam, Maze y Optimal Workshop.</dd></div>
      <div><dt>Métodos y marcos:</dt> <dd>Design Thinking, Design Sprint, Lean UX, Dual Track Agile, Scrum, Kanban y Shape Up.</dd></div>
      <div><dt>Construcción y entrega:</dt> <dd>Git y GitHub, integración continua, pruebas automáticas de accesibilidad, cabeceras de seguridad y despliegue de sitios estáticos.</dd></div>
      <div><dt>Experiencias con IA:</dt> <dd>diseño e iteración de prompts en apps basadas en OpenAI y desarrollo asistido por IA con OpenAI Codex, Claude Code y Google Antigravity.</dd></div>
    </dl>
  </section>

  <section class="cv-sec" aria-labelledby="cv-exp">
    <h2 id="cv-exp" data-ancla-par="r-exp">Experiencia profesional</h2>
    <article class="job">
      <h3 class="job-co" id="job-espiralapp">Espiralapp<small>, agregador bancario en Zapopan, Jalisco (híbrido)</small></h3>
      <ul class="job-titles">
        <li><b>Lead UX Researcher</b>, <span class="when">enero de 2025 – actualidad</span></li>
        <li><b>UX Researcher</b>, <span class="when">noviembre de 2024 – enero de 2025</span></li>
      </ul>
      <ul class="bul">
        <li>Lidero la investigación y la estrategia de usabilidad de las cuatro verticales: terminales MPOS, checkout <span class="nw">e-commerce</span>, tarjetas emitidas bajo esquema BIN sponsor y frontend SPEI para cuentas y transferencias; 20+ iniciativas en app, dashboard, MPOS, checkout y operación interna.</li>
        <li><b>Dashboard web, en escritorio y celular:</b> llevé de la investigación al lanzamiento los módulos de inicio, cuentas, tarjetas, terminales, inversiones y contracargos, además del alta de comercios para la mesa de control y la API de checkout.</li>
        <li><b>App iOS y Android:</b> las tareas más rápidas del dashboard. Llevé de la investigación al lanzamiento tandas, transferencias SPEI y con QR, pago de servicios, cuentas y tarjetas; rediseñé el inicio de sesión, el primer registro y la tarjeta virtual, y definí el flujo para agregar la tarjeta a Google Wallet.</li>
        <li><b>Terminal MPOS:</b> llevé el proceso de producto completo, de la investigación al lanzamiento, de cobros preautorizados, cobros divididos, cobros en efectivo y con QR, y la operación por zonas y meseros con PIN; también mejoré el flujo de cobro, los mensajes de rechazo de tarjeta y los roles y permisos.</li>
        <li><b>Checkout de <span class="nw">e-commerce</span> y link de cobro:</b> definí el flujo de pago, el diseño visual y la documentación para desarrolladores.</li>
        <li><b>Cooperativa de consumo:</b> app donde las personas socias ingresan su dinero y gastan con su tarjeta asignada o en el marketplace. Llevé de la investigación al lanzamiento la invitación por QR o código, la apertura de cuenta con KYC biométrico, el ingreso de dinero en efectivo y con tarjeta presente y no presente, y el marketplace.</li>
        <li>Documento especificaciones funcionales de herramientas internas: flujos, reglas de campos y bocetos por etapa para Diseño UI.</li>
        <li>Empecé con una auditoría de las verticales enfocada en la terminal: 25 pruebas de usabilidad y un recorrido heurístico, priorizados con MoSCoW en accesibilidad, usabilidad y ciberseguridad.</li>
      </ul>
      <p class="fig">70+ entrevistas (50+ con usuarios y 20+ con stakeholders), 100+ pruebas de usabilidad, 30+ estudios de card sorting y 10+ de tree testing.</p>
    </article>
    <article class="job">
      <h3 class="job-co" id="job-amco">AMCO<small>, Guadalajara, Jalisco (híbrido)</small></h3>
      <ul class="job-titles"><li><b>UX Researcher</b>, <span class="when">octubre de 2023 – septiembre de 2024</span></li></ul>
      <ul class="bul">
        <li><b>Iteración de IA:</b> lideré a un equipo multidisciplinario para optimizar la iteración de prompts en apps basadas en OpenAI; el tiempo de desarrollo bajó 50 %, de dos semanas a una, y la satisfacción de las personas usuarias llegó a 94 %.</li>
        <li><b>Colaboración multidisciplinaria:</b> guié tres proyectos de punta a punta con diseño UI, desarrollo y pruebas, con Scrum y Dual Track Agile, y Atomic Research con entrevistas, pruebas de usabilidad, tree testing y benchmarking, para decidir con datos alineados al negocio y a las personas usuarias.</li>
        <li><b>Embudo de conversión:</b> construí un customer journey con métricas AARRR para ubicar en cada etapa la fricción, el esfuerzo, el sentimiento y el promedio de microconversiones, con una métrica North Star por etapa que enfocó las mejoras del equipo y de stakeholders.</li>
      </ul>
      <p class="fig">75+ entrevistas y 90+ pruebas de usabilidad.</p>
    </article>
    <article class="job">
      <h3 class="job-co" id="job-consultoria" data-ancla-par="job-otros">Consultoría UX<small>, Guadalajara</small></h3>
      <ul class="job-titles">
        <li><b>UX Researcher</b>, Fairplay, <span class="when">agosto – octubre de 2023</span></li>
        <li><b>UX Strategist</b>, BluePixel, <span class="when">julio de 2023</span></li>
      </ul>
      <ul class="bul">
        <li><b>Investigación dentro del proceso ágil:</b> entrevisté a líderes y equipos, mapeé cómo entraba el UX en su flujo de producto y propuse planes de investigación para evaluar la viabilidad de cada proyecto y prácticas para integrar investigación y diseño en sus ciclos.</li>
      </ul>
      <p class="fig">20+ entrevistas con líderes y equipos.</p>
    </article>
    <article class="job">
      <h3 class="job-co" id="job-worky">Worky<small>, remoto desde Guadalajara</small></h3>
      <ul class="job-titles"><li><b>UX Researcher</b>, <span class="when">mayo de 2022 – febrero de 2023</span></li></ul>
      <ul class="bul">
        <li><b>Psicología aplicada al diseño:</b> con pruebas de usabilidad y entrevistas analicé el comportamiento planificado de las personas al decidir y alineé los módulos del sistema con lo que esperaban; la cancelación de clientes bajó 5 %.</li>
        <li><b>Reportes estratégicos:</b> reportes ejecutivos para Producto, Ventas y Marketing que convirtieron la investigación en decisiones entre áreas, documentados en Confluence con personas, fricciones priorizadas y soluciones propuestas por clientes.</li>
        <li><b>Madurez UX:</b> integré el proceso de investigación de Nielsen Norman Group en Shape Up y sumé a Desarrollo y QA a las pruebas de usabilidad con Dual Track Agile, lo que elevó la empatía, el compromiso y la madurez UX del equipo.</li>
      </ul>
      <p class="fig">50+ entrevistas y 20+ pruebas de usabilidad.</p>
    </article>
    <article class="job">
      <h3 class="job-co" id="job-coppel">Coppel<small>, remoto desde Guadalajara</small></h3>
      <ul class="job-titles">
        <li><b>Sr Usability &amp; Accessibility Analyst</b>, <span class="when">marzo – mayo de 2022</span></li>
        <li><b>UX Researcher</b>, <span class="when">octubre de 2020 – marzo de 2022</span></li>
      </ul>
      <ul class="bul">
        <li><b>Usabilidad y accesibilidad:</b> evalué la usabilidad y la accesibilidad de cada canal digital y prioricé con los Product Owners las fricciones que impedían completar una tarea.</li>
        <li><b>Filtros y categorías:</b> guié a cuatro especialistas UX, con Lean UX y métodos mixtos, en el rediseño de filtros y páginas de las categorías que suman el 80 % de las ventas; el ciclo de entrega bajó de dos meses a tres semanas y la microconversión de búsqueda y selección de producto subió 6 %.</li>
        <li><b>Priorización y entrega:</b> prioricé fricciones de usabilidad con Atomic Research en flujos y customer journeys; el equipo cumplió 80 % de sus compromisos trimestrales y quedó entre los squads de <span class="nw">e-commerce</span> más constantes en entrega.</li>
      </ul>
      <p class="fig">100+ entrevistas y 50+ pruebas de usabilidad.</p>
    </article>
    <article class="job">
      <h3 class="job-co">Improving<small>, remoto desde Guadalajara</small></h3>
      <ul class="job-titles"><li><b>SEO UX Specialist</b>, <span class="when">noviembre de 2019 – octubre de 2020</span></li></ul>
      <ul class="bul">
        <li><b>Generación de prospectos:</b> reestructuré el sitio corporativo con entrevistas a stakeholders y usuarios y con card sorting, según lo que busca quien contrata servicios de TI; la calidad de los prospectos subió 15 % y la cantidad, 20 %.</li>
        <li><b>SEO y tasa de clics:</b> posicioné cerca de 30 palabras clave de servicios de TI nearshore en el top 3 de Google en Estados Unidos con SEO, UX writing y pruebas A/B; el tráfico orgánico creció 45 %.</li>
      </ul>
      <p class="fig">5+ entrevistas con stakeholders y 3 con usuarios.</p>
    </article>
    <article class="job">
      <h3 class="job-co">Create for Life Studio<small>, Guadalajara (híbrido)</small></h3>
      <ul class="job-titles"><li><b>UX &amp; Marketing Researcher</b>, <span class="when">febrero – agosto de 2019</span></li></ul>
      <ul class="bul">
        <li><b>Diseño de personajes:</b> con entrevistas y pruebas de cinco segundos le di al equipo de ilustración hallazgos para crear personajes de una app de juego que conectaran con centennials y millennials.</li>
        <li><b>Retención:</b> reportes de fricción para el equipo de diseño de videojuegos, a partir de pruebas de usabilidad, para retener a más jugadores y mejorar la experiencia de juego.</li>
      </ul>
      <p class="fig">25+ entrevistas y 25+ pruebas de usabilidad.</p>
    </article>
    <article class="job">
      <h3 class="job-co">Marketing digital, estrategia UX y TI<small>, Guadalajara</small></h3>
      <ul class="job-titles">
        <li><b>SEO SEM Specialist, Lead Digital Strategist y UX-Web Project Manager</b>, Kubik Interactive, <span class="when">mayo de 2017 – abril de 2019</span></li>
        <li><b>Growth Marketing Specialist</b>, Bioma Digital, <span class="when">junio de 2015 – mayo de 2017</span></li>
        <li><b>SEO SEM Specialist y Digital Strategist</b>, Estrasol, <span class="when">mayo de 2012 – mayo de 2015</span></li>
        <li><b>Soporte técnico, desarrollo web y SEO SEM</b>, Grupo Insoft, <span class="when">enero de 2011 – abril de 2012</span></li>
        <li><b>Technical Support Engineer</b>, Inteco Mi Gente de Sistemas, <span class="when">julio – diciembre de 2010</span></li>
      </ul>
      <ul class="bul">
        <li><b>Crédito personal y micropréstamos:</b> en Kubik Interactive diseñé el diagrama de flujo del registro en el sitio web y la calculadora de pagos según la frecuencia elegida, como semanal o quincenal; hice los wireframes y prototipos, y optimicé los embudos de solicitud con SEO, SEM y pruebas A/B.</li>
        <li><b>Embudos de conversión:</b> en equipos Scrum optimicé embudos en canales digitales con Design Thinking y pruebas A/B, alineando el producto con los modelos mentales de las personas; la generación de prospectos creció 60 %.</li>
        <li><b>Investigación y arquitectura de información:</b> pruebas de usabilidad, card sorting y tree testing para guiar el desarrollo web; la conversión subió 35 % y mejoró la calidad de los prospectos.</li>
        <li><b>SEO y contenido:</b> estrategias de SEO y contenido para varios sitios, con videos que superaron 200,000 reproducciones.</li>
      </ul>
      <p class="fig">80+ entrevistas y 35+ pruebas de usabilidad.</p>
    </article>
  </section>

  <section class="cv-sec" aria-labelledby="cv-edu">
    <h2 id="cv-edu" data-ancla-par="r-edu">Educación y certificaciones</h2>
    <ul class="cv-list">
      <li><b>Ingeniería en Computación</b>, Universidad de Guadalajara</li>
      <li><b>Scrum Master Accredited Certification (SMAC)</b></li>
      <li><b>Python for Data Analysis</b>, DataCamp, 2024</li>
      <li><b>Data Analysis with Python</b>, freeCodeCamp, 2024</li>
      <li><b>Introduction to Python</b>, Codedex, 2023</li>
      <li><b>Fundamentos para el diseño de interacción y experiencia de usuario</b>, Sperientia, 2020</li>
    </ul>
  </section>

  <section class="cv-sec" aria-labelledby="cv-idiomas">
    <h2 id="cv-idiomas" data-sin-par>Idiomas</h2>
    <p>Español, lengua materna. Inglés, nivel B2+.</p>
  </section>

  <section class="cv-sec" aria-labelledby="cv-mentoria">
    <h2 id="cv-mentoria" data-sin-par>Comunidad y mentoría</h2>
    <article class="job">
      <h3 class="job-co">Laboratoria y ADPList</h3>
      <ul class="job-titles"><li><b>Mentor UX</b>, <span class="when">2018 – actualidad</span></li></ul>
      <ul class="bul">
        <li>150+ personas mentoradas en 20+ países.</li>
        <li>15+ consiguieron su primer trabajo en UX.</li>
      </ul>
    </article>
  </section>

  <p class="cv-foot">Actualizado el ${fechaLarga(site.cvActualizado)} · ${site.urlTexto}/cv/</p>
</article>
</div>
</div>`;

export default () => ({
  path: '/cv/',
  title: 'CV',
  description: 'CV en español de Andrés Cabrera, Product Designer en pagos y servicios financieros. Una columna, legible por ATS.',
  body,
  jsonld: personaDelCv('es'),
});
