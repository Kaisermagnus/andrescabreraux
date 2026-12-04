import { site } from '../site.mjs';
import { comprobante, conf, pend } from '../components.mjs';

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
<section aria-labelledby="h-rutas" class="sec" id="rutas">
  <h2 class="sec-label" id="h-rutas">¿Qué te trae por aquí?<small>Cinco caminos, según lo que necesitas y el tiempo que tienes.</small></h2>
  <ul class="rutas">
    <li><a class="ruta" href="/cv/"><span class="ruta-quien">Reclutas talento</span><span class="ruta-que">Cargo, cifras y trayectoria en una hoja, en español o en inglés, legible por ATS.</span><span class="ruta-ir"><span class="ruta-t">30 segundos</span>CV y Resume</span></a></li>
    <li><a class="ruta" href="/portfolio/"><span class="ruta-quien">Contratas para tu equipo</span><span class="ruta-que">Cómo pienso y cómo construyo: un caso regulado a fondo y el código público de este sitio.</span><span class="ruta-ir"><span class="ruta-t">10 minutos</span>Portfolio</span></a></li>
    <li><a class="ruta" href="/trabajemos/#proyectos"><span class="ruta-quien">Necesitas construir un producto</span><span class="ruta-que">De la investigación al despliegue: research, PRD, diseño, código, pruebas y seguridad.</span><span class="ruta-ir"><span class="ruta-t">5 minutos</span>Proyectos</span></a></li>
    <li><a class="ruta" href="/trabajemos/#consultoria"><span class="ruta-quien">Buscas una consultoría</span><span class="ruta-que">Una revisión con fuentes de un flujo de pagos: norma, usabilidad, accesibilidad y seguridad.</span><span class="ruta-ir"><span class="ruta-t">5 minutos</span>Consultoría</span></a></li>
    <li><a class="ruta" href="/trabajemos/#mentoria"><span class="ruta-quien">Quieres una mentoría</span><span class="ruta-que">Research, producto y carrera en pagos, para quien empieza o llega de otra industria.</span><span class="ruta-ir"><span class="ruta-t">3 minutos</span>Mentoría</span></a></li>
  </ul>
</section>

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

<section aria-labelledby="h-sistema" class="sec" id="como-pienso">
  <h2 class="sec-label" id="h-sistema">Cómo pienso<small>No trabajo por especialidad: trabajo por decisión. Esta es una del Caso 01, vista desde todo lo que sé.</small></h2>
  <div>
    <div class="decision">
      <p class="hu-k">La decisión</p>
      <p class="decision-t">Mostrar el aviso de «nombre no validado» completo solo la primera vez que alguien transfiere a un beneficiario.</p>
    </div>
    <ol class="miradas" aria-label="Qué aportó cada disciplina">
      <li><h3>Regulación<span class="tag norma">Norma</span></h3><div><p>Las Guías v1.1 dicen «podrá señalarse»: es un permiso, no una obligación. La decisión le toca a producto, no a legal.</p><a class="ev" href="/notas/podra-no-es-debera/">Leer la nota</a></div></li>
      <li><h3>Research<span class="tag sim">Dato simulado</span></h3><div><p>Si se mostrara siempre, el aviso aparecería en el 91.9 % de las revisiones: en casi todas.</p><a class="ev" href="/portfolio/guias-banxico/#datos">Ver los datos</a></div></li>
      <li><h3>Psicología cognitiva</h3><div><p>Una advertencia que aparece siempre se deja de leer. La habituación convierte la alerta en ruido justo cuando hace falta.</p></div></li>
      <li><h3>Usabilidad</h3><div><p>La revisión se lee en segundos. Cada elemento de más compite con los siete datos que sí evitan mandar dinero a la cuenta equivocada.</p><a class="ev" href="/portfolio/guias-banxico/#norma-decision">Ver la pantalla de revisión</a></div></li>
      <li><h3>Accesibilidad</h3><div><p>Un lector de pantalla anunciaría el aviso en cada envío. Interrumpir menos también es un patrón de accesibilidad cognitiva (COGA) del W3C.</p><a class="ev" href="/accesibilidad/">Cómo verifico la accesibilidad</a></div></li>
      <li><h3>Ciberseguridad<span class="tag riesgo">Riesgo</span></h3><div><p>El primer envío a una cuenta nueva es el momento que aprovecha la suplantación de identidad. Ahí el aviso completo sí trabaja.</p></div></li>
      <li><h3>Ingeniería de software</h3><div><p>«Beneficiario nuevo» tiene que ser un dato del sistema, no una suposición de la pantalla: el modelo guarda la primera transferencia a cada cuenta.</p><a class="ev" href="/portfolio/guias-banxico/#trazabilidad">Ver la regla y su prueba</a></div></li>
      <li><h3>Marketing y confianza</h3><div><p>Un aviso que asusta en cada envío enseña que la app exagera. Uno que aparece cuando importa construye confianza en la marca.</p></div></li>
    </ol>
    <p><span class="tag mia">Decisión mía</span> Aviso completo la primera vez y una marca discreta después. Ocho miradas, una pantalla.</p>
  </div>
</section>

<section aria-labelledby="h-rieles" class="sec" id="rieles">
  <h2 class="sec-label" id="h-rieles">Dónde se mueve el dinero<small>Las superficies en las que hago research.</small></h2>
  <div>
    <div class="rails">
      <div class="rail">
        <h3 class="rail-name">Tarjeta presente</h3>
        <p class="rail-what">Terminal MPOS: flujo completo de cobro, mensajes de rechazo y roles y permisos, cobros preautorizados, divididos, en efectivo y con QR, y operación por zonas y meseros con PIN. Tap to Pay: cobro sin contacto en el celular del comercio.</p>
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
        <p class="rail-what">Cuentas para transferir y pagar servicios: registro, inicio de sesión, transferencias SPEI y con QR, tandas, pago de servicios, cuentas, tarjetas y centro de ayuda.</p>
        <ul class="chips"><li class="chip">App móvil</li><li class="chip">Web</li></ul>
      </div>
      <div class="rail">
        <h3 class="rail-name">Operación del agregador</h3>
        <p class="rail-what">Alta de comercios con mesa de control (KYC), contracargos del lado del comercio, cargos no reconocidos del lado del tarjetahabiente, gestión de cuentas, terminales y tarjetas, y API de checkout y centro de ayuda.</p>
        <ul class="chips"><li class="chip">Dashboard</li><li class="chip">Mesa de control</li></ul>
      </div>
    </div>
  </div>
</section>

<section aria-labelledby="h-casos" class="sec" id="casos">
  <h2 class="sec-label" id="h-casos">Portfolio<small>Un caso a fondo, con la norma separada de mis decisiones.</small></h2>
  <div class="casos">
    <a class="caso-feature" href="/portfolio/guias-banxico/">
      <p class="caso-n">Caso 01 · Propuesta de autor con datos simulados</p>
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

<section aria-labelledby="h-bitacora" class="sec" id="bitacora">
  <h2 class="sec-label" id="h-bitacora">Bitácora<small>Lo que estoy aprendiendo, con fecha. Si no tiene fecha, no pasó.</small></h2>
  <div>
    <ol class="bitacora" reversed>
      <li><time datetime="2026-12-04">4 de diciembre de 2026</time><p>Construí este sitio de punta a punta con IA como copiloto: política de seguridad de contenido sin código en línea, y pruebas de accesibilidad automáticas en modo claro y oscuro, en celular y escritorio. <a href="/portfolio/este-sitio/">Caso 00</a></p></li>
      <li><time datetime="2026-11-16">16 de noviembre de 2026</time><p>Separé «podrá» de «deberá» en las Guías de Banxico, y corregí una decisión que había tratado como obligatoria. <a href="/notas/podra-no-es-debera/">La nota</a></p></li>
    </ol>
    ${pend('bitacora-mes', 'Lo que estás estudiando o leyendo este mes, con fecha y una línea de lo que aprendiste. Una entrada al mes basta para que se note el ritmo.')}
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
      <a class="btn ghost" href="/trabajemos/">Formas de trabajar juntos</a>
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
