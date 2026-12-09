import { site } from '../site.mjs';
import { comprobante, cierre } from '../components.mjs';
import { mapa } from '../partials/mapa.mjs';
import { enlacePreguntas } from '../asistente.mjs';
import { tarjetaCaso, filaCaso, tarjetaEstrella } from '../casos.mjs';
import { svgIcono } from '../iconos.mjs';
import { lectura } from '../lectura.mjs';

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
// En pantalla, «se» nunca queda al final de un renglón separado de su verbo.
const FRASE_VISIBLE = FRASE.replace(/\bse /g, 'se&nbsp;');
// Casos estrella del inicio (Andrés, 8 de diciembre de 2026): en vez de una fila de habilidades sueltas, los casos que
// las demuestran, cada uno con sus habilidades dentro. Dos, porque son los que tienen página y porque con tres el botón
// sale del primer pliegue en una laptop de 1366×768 (verify lo mide).
const ESTRELLAS = ['00', '01'];
// «¿Qué te trae por aquí?» (Andrés, 9 de diciembre de 2026): cada descripción corta tiene 17 palabras, dice lo que de
// verdad le importa a ese perfil y le habla en su idioma (a quien quiere construir un producto, sin siglas como PRD).
// Consultoría: auditar y guiar en usabilidad, accesibilidad y seguridad; nunca asesoría legal ni de cumplimiento.
// El tiempo estimado va debajo del enlace y no se escribe a mano: la compilación lo mide con las palabras de la página o
// sección destino (src/lectura.mjs). verify revisa las 17 palabras y el tiempo.
const RUTAS = [
  { icono: 'reclutar', quien: 'Reclutas talento', href: '/cv/', dest: 'CV y Resume',
    que: 'Cargos, empresas, logros con cifras, habilidades, nivel de inglés y modalidad: lo que revisas antes de llamar.' },
  { icono: 'equipo', quien: 'Contratas para tu equipo', href: '/portfolio/', dest: 'Portfolio',
    que: 'Cómo pienso y cómo construyo: el proceso, las decisiones y su porqué, de la investigación al producto.' },
  { icono: 'capas', quien: 'Necesitas construir un producto', href: '/trabajemos/#proyectos', dest: 'Proyectos',
    que: 'De la idea al lanzamiento: hablo con tus clientes, diseño la solución y me encargo del resto.' },
  { icono: 'revision', quien: 'Buscas una consultoría', href: '/trabajemos/#consultoria', dest: 'Consultoría',
    que: 'Audito tu producto y te guío en usabilidad, accesibilidad y seguridad, con mi experiencia en productos financieros.' },
  { icono: 'brujula', quien: 'Quieres una mentoría', href: '/trabajemos/#mentoria', dest: 'Mentoría',
    que: 'Te acompaño en diseño de experiencia de usuario y Growth Marketing: productos financieros, retail, educación y videojuegos.' },
];
const ICO_ROL = '<svg aria-hidden="true" class="hero-ico" focusable="false" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18"/></svg>';
const ICO_LUGAR = '<svg aria-hidden="true" class="hero-ico" focusable="false" viewBox="0 0 24 24"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>';

const body = `
<section class="hero" aria-labelledby="h-hero">
  <div class="wrap hero-grid">
    <div>
      <p class="hero-role">
        <span class="hero-dato">${ICO_ROL}<span><b>${site.titular}</b> en pagos y servicios financieros</span></span>
        <span class="hero-dato">${ICO_LUGAR}<span>${site.ciudad}</span></span>
      </p>
      <div class="titular">
        <h1 class="display" id="h-hero"><span class="vh">${VERBOS_LECTOR} ${FRASE}</span><span aria-hidden="true"><span class="verbo">${VERBOS.map((v) => `<span>${v}</span>`).join('')}</span> <span class="frase">${FRASE_VISIBLE}</span></span></h1>
      </div>
      <ul aria-label="Casos estrella" class="estrellas">
        ${ESTRELLAS.map((id) => `<li>${tarjetaEstrella(id)}</li>`).join('\n        ')}
      </ul>
      <div class="btn-row">
        <a class="btn" href="/portfolio/">Ver todo el portfolio</a>
      </div>
    </div>
    ${comprobante()}
  </div>
</section>

<div class="wrap">
<section aria-labelledby="h-rutas" class="sec" id="rutas">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-rutas">¿Qué te trae por aquí?</h2><p class="sec-bajada">Cinco caminos, según lo que necesitas y el tiempo que tienes.</p></hgroup>
  <div>
  <ul class="rutas">
    ${RUTAS.map((r) => `<li><a class="ruta" href="${r.href}"><span class="ruta-quien">${svgIcono(r.icono, 'ruta-ico')}${r.quien}</span><span class="ruta-que">${r.que}</span><span class="ruta-ir"><span class="ruta-dest">${r.dest}</span>${lectura(r.href)}</span></a></li>`).join('\n    ')}
  </ul>
  ${cierre('¿Tienes una pregunta concreta? Respuestas fijas por perfil, tomadas de este sitio.', enlacePreguntas())}
  </div>
</section>

<section aria-labelledby="h-hago" class="sec" id="que-hago">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-hago">Lo que hago</h2><p class="sec-bajada">Un titular y tres maneras de llegar a la evidencia.</p></hgroup>
  <div>
  <div class="hago">
    <article>
      <h3 class="h3">Research que decide</h3>
      <p>Entrevistas, pruebas de usabilidad, card sorting, tree testing, evaluación heurística, encuestas y A/B testing. En pagos: 70+ entrevistas y 100+ pruebas de usabilidad con comercios, usuarios finales y equipos de operación, priorizadas con MoSCoW.</p>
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
      <p>Llevé y evalué el asistente IA de un dashboard de pagos, que responde preguntas con tablas: intención, exactitud, claridad y casos límite. En una empresa anterior lideré la iteración de prompts de apps basadas en OpenAI: la mitad del tiempo de desarrollo y 94 % de satisfacción. Y uso la IA para construir: este sitio está hecho con IA como copiloto, con cada cambio revisado y aprobado por mí antes de publicarse.</p>
      <ul aria-label="IA" class="chips">
        <li class="chip">IA conversacional</li><li class="chip">Asistentes de datos</li><li class="chip">Evaluación de LLM</li><li class="chip">Diseño de prompts</li>
      </ul>
    </article>
  </div>
  ${cierre('Cómo llegué aquí, mi proceso y mis herramientas.', ['Sobre mí', '/sobre-mi/'])}
  </div>
</section>

${mapa()}

<section aria-labelledby="h-sistema" class="sec" id="como-pienso">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-sistema">Cómo pienso</h2><p class="sec-bajada">No trabajo por especialidad: trabajo por decisión. Esta es una del Caso 00, vista desde todo lo que sé.</p></hgroup>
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
    ${cierre('El marco detrás de estas miradas: cumplimiento, cinco disciplinas e ingeniería de software.', ['Cómo pienso y cómo construyo', '/como-pienso/'])}
  </div>
</section>


<section aria-labelledby="h-casos" class="sec" id="casos">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-casos">Portfolio</h2><p class="sec-bajada">Lo que sé hacer, contado como propuesta de autor con datos simulados: sin pantallas ni datos de ningún empleador.</p></hgroup>
  <div>
    <div class="casos">
      ${tarjetaCaso('00')}
      <div class="proximos">
        <p class="lead-label">También en el portfolio</p>
        ${filaCaso('01')}
        ${filaCaso('02')}
        ${filaCaso('03')}
      </div>
    </div>
    ${cierre('Cada caso con su alcance, qué incluye mi PRD y qué entrego de punta a punta.', ['Todos los casos', '/portfolio/'])}
  </div>
</section>

<section aria-labelledby="h-notas" class="sec" id="notas">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-notas">Notas</h2><p class="sec-bajada">Regulación, usabilidad, ciberseguridad y accesibilidad. Cada quince días.</p></hgroup>
  <div>
    <a class="nota-card" href="/notas/podra-no-es-debera/">
      <p class="nota-meta"><span class="tag norma">Regulación</span><time datetime="2026-11-16">16 de noviembre de 2026</time></p>
      <h3>«Podrá» no es «deberá»</h3>
      <p>A 28 días de que las Guías de Banxico sean obligatorias, una sola palabra decide si tu pantalla de revisión advierte o hace ruido.</p>
    </a>
    ${cierre('Cada nota trae su fuente primaria y la fecha en que la verifiqué.', ['Todas las notas', '/notas/'])}
  </div>
</section>

<section aria-labelledby="h-contacto" class="sec" id="contacto">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-contacto">Contacto</h2></hgroup>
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
  description: 'Andrés Cabrera, Product Designer en pagos y servicios financieros en México: UX research, estrategia de producto, PRD, prototipado, diseño de interacción y accesibilidad, con la regulación a la vista.',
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
    knowsAbout: ['UX Research', 'Diseño de producto', 'Estrategia de producto', 'Prototipado', 'Pagos', 'SPEI', 'Banca digital', 'Accesibilidad web', 'Experiencias con IA'],
    knowsLanguage: ['es-MX', 'en'],
  },
});
