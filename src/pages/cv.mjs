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
<article class="sheet" aria-label="CV en español">
  <header class="cv-head">
    <p class="cv-name">${site.nombre}</p>
    <p class="cv-role">${site.titular} · ${site.cargo} en pagos y servicios financieros</p>
    <ul class="cv-contact">
      <li>${site.ciudad}</li>
      <li><span data-pendiente="cv-correo">Correo del dominio: pendiente</span></li>
      <li><a href="${site.linkedin}">${site.linkedinTexto}</a></li>
      <li><a href="/">andrescabreraux.com</a></li>
    </ul>
  </header>

  <section class="cv-sec" aria-labelledby="cv-perfil">
    <h2 id="cv-perfil">Perfil profesional</h2>
    <p>${site.cargo} con ${conf('cv-anios', 'más de 10 años de investigación cualitativa y cuantitativa y más de 600 entrevistas y pruebas de usabilidad')}. ${conf('cv-fechas-perfil', 'Desde noviembre de 2024 hago el research de un agregador de pagos mexicano, y lo lidero desde enero de 2025,')} en sus cuatro verticales: tarjeta presente (terminales MPOS y Tap to Pay), tarjeta no presente (checkout y links de cobro), emisión de tarjetas bajo esquema BIN sponsor y frontend SPEI. Diseño con evidencia y con la regulación a la vista, prototipo en código sobre datos simulados y evalúo experiencias con IA. Llevo un producto de punta a punta: research, PRD, historias con criterios de aceptación, casos de prueba, código, despliegue y seguridad. ${conf('cv-busco', 'Busco roles de Product Engineer y UX Research en pagos, banca digital y fintech, híbridos o remotos.')}</p>
  </section>

  <section class="cv-sec" aria-labelledby="cv-hab">
    <h2 id="cv-hab">Habilidades</h2>
    <dl class="skills">
      <div><dt>Pagos:</dt> <dd>adquirencia y emisión, tarjeta presente (TPV, MPOS y Tap to Pay) y no presente (pasarela de pagos, checkout y links de cobro), SPEI, CoDi y DiMo, contracargos y cargos no reconocidos, conciliación y liquidación, alta de comercios y KYC con mesa de control, tokenización en billeteras móviles, roles y permisos.</dd></div>
      <div><dt>Research:</dt> <dd>entrevistas en profundidad, usabilidad moderada y no moderada, card sorting, tree testing, evaluación heurística, encuestas, A/B testing, benchmarking, Atomic Research y priorización MoSCoW.</dd></div>
      <div><dt>Producto:</dt> <dd>${conf('cv-producto', 'PRD, historias de usuario con criterios de aceptación, casos de prueba, matrices de trazabilidad normativa y especificación funcional.')}</dd></div>
      <div><dt>Prototipado y datos:</dt> <dd>Figma, HTML, CSS y JavaScript, React, Python (pandas, NumPy, Matplotlib), diccionarios de eventos, Looker Studio, Google Analytics, Hotjar, Maze y Optimal Workshop.</dd></div>
      <div><dt>Construcción y entrega:</dt> <dd>${conf('cv-construccion', 'Git y GitHub, integración continua, pruebas automáticas de accesibilidad, cabeceras de seguridad y despliegue de sitios estáticos.')}</dd></div>
      <div><dt>Experiencias con IA:</dt> <dd>evaluación de asistentes conversacionales y de datos basados en LLM, diseño e iteración de prompts, desarrollo asistido por IA y visualización orientada a decisiones.</dd></div>
      <div><dt>Regulación:</dt> <dd>Guías de Banxico para transferencias móviles (${conf('cv-circulares', 'Circulares 9/2026 y 10/2026')}), LTOSF, LFPDPPP de 2025, LFPIORPI, PCI DSS, WCAG 2.1 y COGA.</dd></div>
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
        <li><b>Dashboard web, en escritorio y celular:</b> llevé del research al lanzamiento contracargos, alta de comercios para la mesa de control y la gestión de cuentas, terminales, tarjetas y API de checkout. ${conf('cv-asistente-ia', 'También el Asistente IA, un módulo que responde preguntas en lenguaje natural y muestra el resultado en tabla, como «aprobados con Mastercard en los últimos 30 días».')}</li>
        <li><b>App iOS y Android:</b> las tareas más rápidas del dashboard. Llevé del research al lanzamiento tandas, transferencias SPEI y con QR, pago de servicios, cuentas y tarjetas; rediseñé el inicio de sesión, el primer registro y la tarjeta virtual.</li>
        <li><b>Terminal MPOS:</b> llevé el proceso de producto completo, del research al lanzamiento, de cobros preautorizados, cobros divididos, cobros en efectivo y con QR, y la operación por zonas y meseros con PIN; también mejoré el flujo de cobro, los mensajes de rechazo de tarjeta y los roles y permisos.</li>
        <li><b>Checkout de <span class="nw">e-commerce</span> y link de cobro:</b> definí el flujo de pago, el diseño visual y la documentación para desarrolladores.</li>
        <li><b>Cooperativa de consumo:</b> app donde las personas socias ingresan su dinero y gastan con su tarjeta asignada o en el marketplace. Llevé del research al lanzamiento la invitación por QR o código, la apertura de cuenta con biométricos, el ingreso de dinero en efectivo y con tarjeta presente y no presente, y el marketplace.</li>
        <li>${conf('cv-bullet-ia', 'Evalué experiencias conversacionales con IA, de base de conocimiento y de análisis de datos: intención, exactitud, claridad y casos límite.')}</li>
        <li>${conf('cv-bullet-specs', 'Documento especificaciones funcionales de herramientas internas: flujos, reglas de campos y bocetos por etapa para Diseño UI.')}</li>
        <li>Empecé con una auditoría de las verticales enfocada en la terminal: 25 pruebas de usabilidad y un recorrido heurístico, priorizados con MoSCoW en accesibilidad, usabilidad y ciberseguridad.</li>
      </ul>
      <p class="fig">70+ entrevistas (50+ con usuarios y 20+ con stakeholders), 100+ pruebas de usabilidad, 30+ estudios de card sorting y 10+ de tree testing.</p>
    </article>
    ${pend('cv-anterior', 'Experiencia anterior, de 2010 a octubre de 2024: empresas, cargos, fechas y logros. No estaba en lo que rescaté de «UXR Portfolio».')}
  </section>

  <section class="cv-sec" aria-labelledby="cv-edu">
    <h2 id="cv-edu">Educación y certificaciones</h2>
    ${pend('cv-educacion', 'Educación, certificaciones y cursos, con institución y año.')}
  </section>

  <section class="cv-sec" aria-labelledby="cv-idiomas">
    <h2 id="cv-idiomas">Idiomas</h2>
    ${pend('cv-idiomas', 'Idiomas y nivel de cada uno.')}
  </section>

  <p class="cv-foot">Actualizado el ${fechaLarga(site.actualizado)} · andrescabreraux.com/cv</p>
</article>
</div>
</div>`;

export default () => ({
  path: '/cv/',
  title: 'CV',
  description: 'CV en español de Andrés Cabrera, Product Engineer y Lead UX Researcher en pagos y servicios financieros. Una columna, legible por ATS.',
  body,
});
