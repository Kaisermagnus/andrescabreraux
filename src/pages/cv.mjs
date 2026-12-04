import { site, fechaLarga } from '../site.mjs';
import { pend, conf } from '../components.mjs';

export function barraCv(actual) {
  const es = actual === 'es' ? ' aria-current="page"' : '';
  const en = actual === 'en' ? ' aria-current="page"' : '';
  return `<div class="cv-bar" lang="es">
  <nav class="lang" aria-label="Versión del documento">
    <a href="/cv/"${es} lang="es">CV · español</a>
    <a href="/cv/resume/"${en} lang="en">Resume · English</a>
  </nav>
  <span class="grow"></span>
  <p class="hint">Una columna, lista para sistemas de seguimiento de candidatos (ATS).</p>
  <button class="btn ghost" type="button" data-imprimir hidden>Imprimir o guardar PDF</button>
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
    <p class="cv-role">${site.titular} · ${site.cargo} en pagos y servicios financieros</p>
    <ul class="cv-contact">
      <li>${site.ciudad}</li>
      <li><span data-pendiente="cv-correo">Correo del dominio: pendiente</span></li>
      <li><a href="${site.linkedin}">${site.linkedinTexto}</a></li>
      <li><a href="${site.url}/">${site.urlTexto}</a></li>
    </ul>
  </header>

  <section class="cv-sec" aria-labelledby="cv-perfil">
    <h2 id="cv-perfil">Perfil profesional</h2>
    <p>${site.cargo} con más de 10 años de investigación cualitativa y cuantitativa en pagos, IA y comercio electrónico, y más de 600 entrevistas y pruebas de usabilidad. Desde noviembre de 2024 hago el research de un agregador de pagos mexicano, y lo lidero desde enero de 2025, en sus cuatro verticales: tarjeta presente (terminales MPOS y Tap to Pay), tarjeta no presente (checkout y links de cobro), emisión de tarjetas bajo esquema BIN sponsor y frontend SPEI. Diseño con evidencia y con la regulación a la vista, prototipo en código sobre datos simulados y evalúo experiencias con IA. Llevo un producto de punta a punta: research, PRD, historias con criterios de aceptación, casos de prueba, código, despliegue y seguridad. ${conf('cv-busco', 'Busco roles de Product Engineer y UX Research en pagos, banca digital y fintech, híbridos o remotos.')}</p>
  </section>

  <section class="cv-sec" aria-labelledby="cv-hab">
    <h2 id="cv-hab">Habilidades</h2>
    <dl class="skills">
      <div><dt>Pagos:</dt> <dd>adquirencia y emisión, tarjeta presente (TPV, MPOS y Tap to Pay) y no presente (pasarela de pagos, checkout y links de cobro), SPEI, CoDi y DiMo, contracargos y cargos no reconocidos, conciliación y liquidación, alta de comercios y KYC con mesa de control, tokenización en billeteras móviles, roles y permisos.</dd></div>
      <div><dt>Research:</dt> <dd>entrevistas en profundidad, usabilidad moderada y no moderada, card sorting, tree testing, evaluación heurística, encuestas, A/B testing, mapas de calor, benchmarking de usabilidad, Atomic Research y priorización MoSCoW.</dd></div>
      <div><dt>Producto:</dt> <dd>${conf('cv-producto', 'PRD, historias de usuario con criterios de aceptación, casos de prueba, matrices de trazabilidad normativa y especificación funcional.')}</dd></div>
      <div><dt>Prototipado y datos:</dt> <dd>Figma, Miro, Adobe XD, HTML, CSS y JavaScript, React, Python con pandas, NumPy, Matplotlib y bibliotecas de OpenAI en Google Colab, diccionarios de eventos, Looker Studio, Google Analytics, Hotjar, UXCam, Maze y Optimal Workshop.</dd></div>
      <div><dt>Métodos y marcos:</dt> <dd>Design Thinking, Design Sprint, Lean UX, Dual Track Agile, Scrum, Kanban y Shape Up.</dd></div>
      <div><dt>Construcción y entrega:</dt> <dd>${conf('cv-construccion', 'Git y GitHub, integración continua, pruebas automáticas de accesibilidad, cabeceras de seguridad y despliegue de sitios estáticos.')}</dd></div>
      <div><dt>Experiencias con IA:</dt> <dd>evaluación de asistentes conversacionales y de datos basados en LLM, diseño e iteración de prompts, desarrollo asistido por IA y visualización orientada a decisiones.</dd></div>
      <div><dt>Regulación:</dt> <dd>Guías de Banxico para transferencias móviles (Circulares 9/2026 y 10/2026), LTOSF, LFPDPPP de 2025, LFPIORPI, PCI DSS, WCAG 2.1 y COGA.</dd></div>
    </dl>
  </section>

  <section class="cv-sec" aria-labelledby="cv-exp">
    <h2 id="cv-exp">Experiencia profesional</h2>
    <article class="job">
      <h3 class="job-co">Espiralapp<small>, agregador de pagos en Zapopan, Jalisco (híbrido)</small></h3>
      <ul class="job-titles">
        <li><b>Lead UX Researcher</b>, <span class="when">enero de 2025 – actualidad</span></li>
        <li><b>UX Researcher</b>, <span class="when">noviembre de 2024 – enero de 2025</span></li>
      </ul>
      <ul class="bul">
        <li>Lidero el research y la estrategia de usabilidad de las cuatro verticales: terminales MPOS, checkout <span class="nw">e-commerce</span>, tarjetas emitidas bajo esquema BIN sponsor y frontend SPEI para cuentas y transferencias; 20+ iniciativas en app, dashboard, MPOS, checkout y operación interna.</li>
        <li><b>Dashboard web, en escritorio y celular:</b> llevé del research al lanzamiento los módulos de inicio, cuentas, tarjetas, terminales, inversiones y contracargos, además del alta de comercios para la mesa de control y la API de checkout.</li>
        <li><b>Asistente IA del dashboard:</b> llevé el módulo y evalué un chatbot de base de conocimiento y un asistente analítico que interpreta preguntas en lenguaje natural, consulta los datos, los muestra en tablas y gráficas para decidir, como «aprobados con Mastercard en los últimos 30 días», y enlaza al dashboard ya filtrado. Probé reconocimiento de intención, exactitud, claridad y casos límite.</li>
        <li><b>App iOS y Android:</b> las tareas más rápidas del dashboard. Llevé del research al lanzamiento tandas, transferencias SPEI y con QR, pago de servicios, cuentas y tarjetas; rediseñé el inicio de sesión, el primer registro y la tarjeta virtual.</li>
        <li><b>Terminal MPOS:</b> llevé el proceso de producto completo, del research al lanzamiento, de cobros preautorizados, cobros divididos, cobros en efectivo y con QR, y la operación por zonas y meseros con PIN; también mejoré el flujo de cobro, los mensajes de rechazo de tarjeta y los roles y permisos.</li>
        <li><b>Checkout de <span class="nw">e-commerce</span> y link de cobro:</b> definí el flujo de pago, el diseño visual y la documentación para desarrolladores.</li>
        <li><b>Cooperativa de consumo:</b> app donde las personas socias ingresan su dinero y gastan con su tarjeta asignada o en el marketplace. Llevé del research al lanzamiento la invitación por QR o código, la apertura de cuenta con biométricos, el ingreso de dinero en efectivo y con tarjeta presente y no presente, y el marketplace.</li>
        <li>${conf('cv-bullet-specs', 'Documento especificaciones funcionales de herramientas internas: flujos, reglas de campos y bocetos por etapa para Diseño UI.')}</li>
        <li>Empecé con una auditoría de las verticales enfocada en la terminal: 25 pruebas de usabilidad y un recorrido heurístico, priorizados con MoSCoW en accesibilidad, usabilidad y ciberseguridad.</li>
      </ul>
      <p class="fig">70+ entrevistas (50+ con usuarios y 20+ con stakeholders), 100+ pruebas de usabilidad, 30+ estudios de card sorting y 10+ de tree testing.</p>
    </article>
    <article class="job">
      <h3 class="job-co">AMCO<small>, Guadalajara, Jalisco (híbrido)</small></h3>
      <ul class="job-titles"><li><b>UX Researcher</b>, <span class="when">octubre de 2023 – septiembre de 2024</span></li></ul>
      <ul class="bul">
        <li><b>Iteración de IA:</b> lideré a un equipo multidisciplinario para optimizar la iteración de prompts en apps basadas en OpenAI; el tiempo de desarrollo bajó 50 %, de dos semanas a una, y la satisfacción de las personas usuarias llegó a 94 %.</li>
        <li><b>Colaboración multidisciplinaria:</b> guié tres proyectos de punta a punta con diseño UI, desarrollo y pruebas, con Scrum y Dual Track Agile, y Atomic Research con entrevistas, pruebas de usabilidad, tree testing y benchmarking, para decidir con datos alineados al negocio y a las personas usuarias.</li>
        <li><b>Embudo de conversión:</b> construí un customer journey con métricas AARRR para ubicar en cada etapa la fricción, el esfuerzo, el sentimiento y el promedio de microconversiones, con una métrica North Star por etapa que enfocó las mejoras del equipo y de stakeholders.</li>
      </ul>
      <p class="fig">75+ entrevistas y 90+ pruebas de usabilidad.</p>
    </article>
    <article class="job">
      <h3 class="job-co">Worky<small>, remoto desde Guadalajara</small></h3>
      <ul class="job-titles"><li><b>UX Researcher</b>, <span class="when">mayo de 2022 – febrero de 2023</span></li></ul>
      <ul class="bul">
        <li><b>Psicología aplicada al diseño:</b> con pruebas de usabilidad y entrevistas analicé el comportamiento planificado de las personas al decidir y alineé los módulos del sistema con lo que esperaban; la cancelación de clientes bajó 5 %.</li>
        <li><b>Reportes estratégicos:</b> reportes ejecutivos para Producto, Ventas y Marketing que convirtieron el research en decisiones entre áreas, documentados en Confluence con personas, fricciones priorizadas y soluciones propuestas por clientes.</li>
        <li><b>Madurez UX:</b> integré el research de Nielsen Norman Group en Shape Up y sumé a Desarrollo y QA a las pruebas de usabilidad con Dual Track Agile, lo que elevó la empatía, el compromiso y la madurez UX del equipo.</li>
      </ul>
      <p class="fig">50+ entrevistas y 20+ pruebas de usabilidad.</p>
    </article>
    <article class="job">
      <h3 class="job-co">Coppel<small>, remoto desde Guadalajara</small></h3>
      <ul class="job-titles"><li><b>UX Researcher</b>, <span class="when">octubre de 2020 – mayo de 2022</span></li></ul>
      <ul class="bul">
        <li><b>Filtros y categorías:</b> guié a cuatro especialistas UX en el rediseño de filtros y páginas de categoría, con 80 % de impacto en ventas, con Lean UX y métodos mixtos; el ciclo de entrega bajó de dos meses a tres semanas y la microconversión de búsqueda y selección de producto subió 6 %.</li>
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
      <h3 class="job-co">Experiencia previa<small>, Guadalajara</small></h3>
      <ul class="job-titles"><li><b>Growth marketing y estrategia UX</b>, <span class="when">julio de 2010 – abril de 2019</span></li></ul>
      <ul class="bul">
        <li><b>Embudos de conversión:</b> en equipos Scrum optimicé embudos en canales digitales con Design Thinking y pruebas A/B, alineando el producto con los modelos mentales de las personas; la generación de prospectos creció 60 %.</li>
        <li><b>Research y arquitectura de información:</b> pruebas de usabilidad, card sorting y tree testing para guiar el desarrollo web; la conversión subió 35 % y mejoró la calidad de los prospectos.</li>
        <li><b>SEO y contenido:</b> estrategias de SEO y contenido para varios sitios, con videos que superaron 200,000 reproducciones.</li>
      </ul>
      <p class="fig">80+ entrevistas y 35+ pruebas de usabilidad.</p>
    </article>
  </section>

  <section class="cv-sec" aria-labelledby="cv-edu">
    <h2 id="cv-edu">Educación y certificaciones</h2>
    <ul class="cv-list">
      <li><b>Ingeniería en Computación</b>, Universidad de Guadalajara</li>
      <li><b>Python for Data Analysis</b>, DataCamp, 2024</li>
      <li><b>Introduction to Python</b>, Codedex, 2023</li>
      <li><b>Fundamentos para el diseño de interacción y experiencia de usuario</b>, Sperientia, 2020</li>
    </ul>
  </section>

  <section class="cv-sec" aria-labelledby="cv-idiomas">
    <h2 id="cv-idiomas">Idiomas</h2>
    <p>Español, lengua materna. Inglés, nivel B2.</p>
  </section>

  <section class="cv-sec" aria-labelledby="cv-mentoria">
    <h2 id="cv-mentoria">Comunidad y mentoría</h2>
    <article class="job">
      <h3 class="job-co">Laboratoria y ADPList</h3>
      <ul class="job-titles"><li><b>Mentor UX</b>, <span class="when">2018 – actualidad</span></li></ul>
      <ul class="bul">
        <li>150+ personas mentoradas en 20+ países.</li>
        <li>15+ consiguieron su primer trabajo en UX.</li>
      </ul>
    </article>
  </section>

  <p class="cv-foot">Actualizado el ${fechaLarga(site.actualizado)} · ${site.urlTexto}/cv/</p>
</article>
</div>
</div>`;

export default () => ({
  path: '/cv/',
  title: 'CV',
  description: 'CV en español de Andrés Cabrera, Product Engineer y Lead UX Researcher en pagos y servicios financieros. Una columna, legible por ATS.',
  body,
});
