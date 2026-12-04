import { site } from '../site.mjs';
import { comprobante, conf } from '../components.mjs';

const body = `
<section class="hero" aria-labelledby="h-hero">
  <div class="wrap hero-grid">
    <div>
      <p class="hero-role">${site.titular} · pagos y servicios financieros</p>
      <h1 class="display" id="h-hero">Investigo cómo se cobra, se paga y se transfiere dinero. Y lo construyo de punta a punta, con IA.</h1>
      <p class="dek">Research, producto, diseño, código, pruebas, despliegue y seguridad para web y móvil, con la regulación mexicana a la vista.</p>
      <div class="btn-row">
        <a class="btn" href="/portfolio/guias-banxico/">Leer el caso de las Guías de Banxico</a>
        <a class="btn ghost" href="/cv/">Ver CV y Resume</a>
      </div>
      <p class="hero-where small mute">${site.ciudad} · ${site.cargo} en un agregador de pagos</p>
    </div>
    ${comprobante()}
  </div>
</section>

<div class="wrap">
<section aria-labelledby="h-hago" class="sec" id="que-hago">
  <h2 class="sec-label" id="h-hago">Lo que hago<small>Un titular y tres maneras de llegar a la evidencia.</small></h2>
  <div class="hago">
    <article>
      <h3 class="h3">Research que decide</h3>
      <p>Entrevistas, pruebas de usabilidad, card sorting, tree testing, evaluación heurística, encuestas y A/B testing. En pagos: ${conf('cifras-pagos', '70+ entrevistas y 100+ pruebas de usabilidad')} con comercios, usuarios finales y equipos de operación, priorizadas con MoSCoW.</p>
      <ul aria-label="Métodos" class="chips">
        <li class="chip">Usabilidad</li><li class="chip">Entrevistas</li><li class="chip">Card sorting</li><li class="chip">Tree testing</li><li class="chip">Atomic Research</li><li class="chip">Research Ops</li>
      </ul>
    </article>
    <article>
      <h3 class="h3">Producto de punta a punta</h3>
      <p>De la norma al código: PRD, historias de usuario con criterios de aceptación, casos de prueba, prototipo con datos simulados en pesos mexicanos, despliegue y seguridad. Cada requisito se puede rastrear hasta su fuente oficial y hasta la prueba que lo verifica.</p>
      <ul aria-label="Entregables de producto" class="chips">
        <li class="chip">PRD</li><li class="chip">Historias y criterios</li><li class="chip">Casos de prueba</li><li class="chip">HTML, CSS, JS</li><li class="chip">Pruebas automáticas</li><li class="chip">Trazabilidad normativa</li>
      </ul>
    </article>
    <article>
      <h3 class="h3">Experiencias con IA</h3>
      <p>Evalúo asistentes conversacionales y de datos: intención, exactitud, claridad y casos límite. Y uso la IA para construir: este sitio está hecho con IA como copiloto, con cada cambio revisado y aprobado por mí antes de publicarse.</p>
      <ul aria-label="IA" class="chips">
        <li class="chip">IA conversacional</li><li class="chip">Asistentes de datos</li><li class="chip">Evaluación de LLM</li><li class="chip">Diseño de prompts</li>
      </ul>
    </article>
  </div>
</section>

<section aria-labelledby="h-rieles" class="sec" id="rieles">
  <h2 class="sec-label" id="h-rieles">Dónde se mueve el dinero<small>Las superficies en las que hago research.</small></h2>
  <div>
    <div class="rails">
      <div class="rail">
        <h3 class="rail-name">Tarjeta presente</h3>
        <p class="rail-what">Terminal MPOS: flujo completo de cobro, mensajes de rechazo y roles y permisos. Tap to Pay: cobro sin contacto en el celular del comercio.</p>
        <ul class="chips"><li class="chip">Terminal MPOS</li><li class="chip">App móvil</li><li class="chip">Dashboard</li></ul>
      </div>
      <div class="rail">
        <h3 class="rail-name">Tarjeta no presente</h3>
        <p class="rail-what">Checkout para comercio electrónico y links de cobro: flujo de pago, diseño visual y documentación para desarrolladores y administradores.</p>
        <ul class="chips"><li class="chip">Web</li><li class="chip">Checkout</li><li class="chip">Dashboard</li></ul>
      </div>
      <div class="rail">
        <h3 class="rail-name">Emisión de tarjetas<small>BIN sponsor</small></h3>
        <p class="rail-what">Tarjeta de crédito con depósito en garantía, física y virtual: tarjeta virtual, compras en tienda y en línea, retiro en cajero automático y alta en billeteras móviles.</p>
        <ul class="chips"><li class="chip">App móvil</li><li class="chip">Dashboard</li></ul>
      </div>
      <div class="rail">
        <h3 class="rail-name">Cuentas y SPEI</h3>
        <p class="rail-what">Cuentas para transferir y pagar servicios: registro, inicio de sesión, transferencias, pago de servicios, cuentas y centro de ayuda.</p>
        <ul class="chips"><li class="chip">App móvil</li><li class="chip">Web</li></ul>
      </div>
      <div class="rail">
        <h3 class="rail-name">Operación del agregador</h3>
        <p class="rail-what">Alta de comercios con mesa de control (KYC), contracargos del lado del comercio, cargos no reconocidos del lado del tarjetahabiente y centro de ayuda.</p>
        <ul class="chips"><li class="chip">Dashboard</li><li class="chip">Mesa de control</li></ul>
      </div>
    </div>
  </div>
</section>

<section aria-labelledby="h-casos" class="sec" id="casos">
  <h2 class="sec-label" id="h-casos">Portfolio<small>Un caso a fondo, con la norma separada de mis decisiones.</small></h2>
  <div class="casos">
    <a class="caso-feature" href="/portfolio/guias-banxico/">
      <p class="caso-n">Caso 01 · Simulación con datos ficticios</p>
      <h3 class="caso-t">El flujo que la norma obliga</h3>
      <p class="caso-d">Rediseño del flujo de transferencias móviles conforme a las Guías de Banxico, obligatorias el 14 de diciembre de 2026. Construido sobre 670 transferencias simuladas, con cada decisión de diseño separada de cada requisito y cada requisito rastreado hasta su prueba.</p>
      <ol aria-label="Etapas de la norma" class="etapas"><li>Inicio</li><li>Captura</li><li>Revisión</li><li>Notificación</li></ol>
      <ul class="chips"><li class="chip">Research</li><li class="chip">Flujo y boceto</li><li class="chip">Trazabilidad</li><li class="chip">Cumplimiento</li></ul>
      <span class="caso-cta">Leer el caso</span>
    </a>
    <div class="proximos">
      <p class="lead-label">También en el portfolio</p>
      <div class="proximo">
        <p class="caso-n">Caso 00 · En curso</p>
        <h3><a href="/portfolio/este-sitio/">Este sitio, de la entrevista a producción</a></h3>
        <p>Research, diseño, código, pruebas, despliegue y seguridad, cada fase con su comprobante público en el repositorio.</p>
      </div>
      <div class="proximo">
        <p class="caso-n">Caso 02 · En preparación</p>
        <h3>Del «no reconozco este cargo» a la resolución</h3>
        <p>Un cargo no reconocido recorrido por tarjetahabiente, comercio y operación.</p>
      </div>
      <div class="proximo">
        <p class="caso-n">Caso 03 · En preparación</p>
        <h3>Por qué el comercio no confía en su depósito</h3>
        <p>Conciliación al centavo, con fines de semana, devoluciones y contracargos.</p>
      </div>
    </div>
  </div>
</section>

<section aria-labelledby="h-notas" class="sec" id="notas">
  <h2 class="sec-label" id="h-notas">Notas<small>Regulación, usabilidad, ciberseguridad y accesibilidad. Cada quince días.</small></h2>
  <div>
    <a class="nota-card" href="/notas/podra-no-es-debera/">
      <p class="nota-meta"><span class="tag norma">Regulación</span><time datetime="2026-11-16">16 de noviembre de 2026</time></p>
      <h3>«Podrá» no es «deberá»</h3>
      <p>A 28 días de que las Guías de Banxico sean obligatorias, una sola palabra decide si tu pantalla de revisión advierte o hace ruido.</p>
    </a>
    <p><a href="/notas/">Todas las notas</a></p>
  </div>
</section>

<section aria-labelledby="h-contacto" class="sec" id="contacto">
  <h2 class="sec-label" id="h-contacto">Contacto</h2>
  <div>
    <p class="contacto-q">¿Tu producto cobra, paga o transfiere dinero? Hablemos.</p>
    <div class="btn-row">
      <a class="btn" href="${site.linkedin}" rel="me">Escríbeme en LinkedIn</a>
      <a class="btn ghost" href="/cv/">Ver CV y Resume</a>
    </div>
  </div>
</section>
</div>`;

export default () => ({
  path: '/',
  title: 'Inicio',
  description: 'Andrés Cabrera, Product Engineer en pagos y servicios financieros en México: research, producto, diseño, código, pruebas, despliegue y seguridad, con la regulación a la vista.',
  body,
  jsonld: {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.nombre,
    jobTitle: site.cargo,
    description: `${site.titular} · pagos y servicios financieros`,
    url: site.url + '/',
    sameAs: [site.linkedin, site.repo],
    address: { '@type': 'PostalAddress', addressLocality: 'Guadalajara', addressRegion: 'Jalisco', addressCountry: 'MX' },
    knowsAbout: ['UX Research', 'Pagos', 'SPEI', 'Banca digital', 'Accesibilidad web', 'Product management', 'Experiencias con IA'],
    knowsLanguage: ['es-MX', 'en'],
  },
});
