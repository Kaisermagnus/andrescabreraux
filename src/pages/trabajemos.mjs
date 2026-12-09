import { site } from '../site.mjs';
import { pend, conf } from '../components.mjs';

const body = `
<div class="wrap">
<header class="page-head">
  <h1 class="display">Trabajemos</h1>
  <p class="dek">Tres formas de trabajar conmigo en productos que cobran, pagan o transfieren dinero. En las tres, cada afirmación trae su fuente y cada decisión dice si la pide la norma o la propongo yo: es <a href="/como-pienso/">cómo pienso y cómo construyo</a>.</p>
</header>

<section aria-labelledby="h-proyectos" class="sec" id="proyectos">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-proyectos">Proyectos</h2><p class="sec-bajada">Para equipos o fundadores que necesitan llevar una idea a producción.</p></hgroup>
  <div class="oferta">
    <div><h3>Para quién</h3><p>Productos de pagos, banca digital o servicios financieros en México que necesitan research, producto y construcción en una sola persona, con la regulación a la vista desde el primer día.</p></div>
    <div><h3>Qué entrego</h3><ul><li>Research con personas usuarias y lectura de la norma aplicable</li><li>PRD con historias de usuario, criterios de aceptación y casos de prueba</li><li>Flujo, prototipo y diseño accesible (WCAG 2.1 AA)</li><li>Código con pruebas automáticas, despliegue y seguridad</li></ul></div>
    <div><h3>Cómo se ve</h3><p>Como el <a href="/portfolio/guias-banxico/">Caso 00</a> y este mismo sitio, el <a href="/portfolio/este-sitio/">Caso 01</a>: cada fase con su comprobante.</p></div>
    <div><h3>Qué no incluye</h3><p>Operar dinero de terceros ni sustituir a tus socios regulados o a tu equipo de cumplimiento.</p></div>
  </div>
</section>

<section aria-labelledby="h-consultoria" class="sec" id="consultoria">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-consultoria">Consultoría</h2><p class="sec-bajada">Una revisión con fuentes, en semanas y no en meses.</p></hgroup>
  <div>
    <div class="oferta">
      <div><h3>Qué reviso</h3><p>Un flujo concreto, como una transferencia, un cobro o el alta de comercios, contra la norma que le aplica, WCAG 2.1 y COGA, y la seguridad que percibe quien lo usa.</p></div>
      <div><h3>Qué entrego</h3><ul><li>Matriz de trazabilidad: norma, requisito, criterio de aceptación y caso de prueba</li><li>Hallazgos priorizados con MoSCoW</li><li>Riesgos regulatorios señalados con su fuente</li></ul></div>
    </div>
    <div class="callout"><p><b>No es asesoría legal.</b> Separo lo que dice la norma de lo que propongo como diseño, y cito documento y página. La interpretación jurídica final es de tu equipo de cumplimiento.</p></div>
  </div>
</section>

<section aria-labelledby="h-mentoria" class="sec" id="mentoria">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-mentoria">Mentoría</h2><p class="sec-bajada">Para quien empieza en research o en producto, o llega a pagos desde otra industria.</p></hgroup>
  <div>
    <p>Mentoreo desde 2018 en Laboratoria y ADPList: más de 150 personas en más de 20 países, y más de 15 ya consiguieron su primer trabajo en UX.</p>
    <ul class="chips" aria-label="Temas de mentoría">
      <li class="chip">Research en industrias reguladas</li><li class="chip">Portafolio que se puede auditar</li><li class="chip">IA en el proceso de diseño</li><li class="chip">De research a producto</li><li class="chip">Carrera en pagos</li>
    </ul>
    ${pend('mentoria-formato', 'Formato, duración y costo de la mentoría, y si quieres ofrecer un cupo sin costo al mes. Es tu decisión; yo solo lo propongo.')}
  </div>
</section>

<section aria-labelledby="h-empezar" class="sec" id="empezar">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-empezar">Cómo empezamos</h2></hgroup>
  <div>
    <ol class="pasos">
      <li><b>Escríbeme por LinkedIn</b> con qué necesitas y para cuándo.</li>
      <li><b>Hablamos ${conf('primera-llamada', '30 minutos')}</b> para entender el problema y ver si soy la persona indicada.</li>
      <li><b>Te mando una propuesta</b> con alcance, entregables y fechas, o te recomiendo a alguien mejor para lo que necesitas.</li>
    </ol>
    <h3 class="h3b">Lo que no hago</h3>
    <ul class="moscow">
      <li><span class="m wont">Won't</span><span>Asesoría legal ni dictámenes de cumplimiento.</span></li>
      <li><span class="m wont">Won't</span><span>${conf('no-competencia', 'Proyectos que compitan con mi empleador actual.')}</span></li>
      <li><span class="m wont">Won't</span><span>Prometer seguridad absoluta: digo qué protege cada medida y hasta dónde.</span></li>
    </ul>
    ${pend('trabajemos-legal', 'Antes de publicar esta página: revisa en tu contrato laboral las cláusulas de exclusividad, no competencia y confidencialidad, y confirma tu alta ante el SAT para facturar servicios profesionales.')}
    <div class="btn-row">
      <a class="btn" href="${site.linkedin}" rel="me">Escríbeme en LinkedIn</a>
      <a class="btn ghost" href="/cv/">Ver CV y Resume</a>
    </div>
  </div>
</section>

<section aria-labelledby="h-abierto" class="sec" id="abierto">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-abierto">Lo que comparto abierto</h2><p class="sec-bajada">Sin costo y sin registro.</p></hgroup>
  <div class="oferta">
    <div><h3>Notas</h3><p>Regulación, usabilidad, ciberseguridad y accesibilidad en pagos, cada quince días y con fuente primaria. <a href="/notas/">Leer las notas</a></p></div>
    <div><h3>El código de este sitio</h3><p>Público, con sus pruebas de accesibilidad y seguridad, para que lo revises o lo uses de referencia. <a href="${site.repo}">Ver el repositorio</a></p></div>
  </div>
</section>
</div>`;

export default () => ({
  path: '/trabajemos/',
  title: 'Trabajemos',
  description: 'Proyectos de punta a punta, consultoría y mentoría en productos de pagos y servicios financieros en México, con la regulación a la vista.',
  body,
});
