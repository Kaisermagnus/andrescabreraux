// Marco intelectual de Andrés: un pilar (cumplimiento), cinco disciplinas y la ingeniería que las sostiene.
// Redacción propia sobre autores y marcos públicos: no reproduce documentos internos de ningún empleador.

const VISTA = [
  ['¿Lo permite la norma?', 'Cumplimiento regulatorio', 'La norma vigente, leída de su fuente oficial'],
  ['¿Por qué alguien lo adoptaría?', 'Diseño persuasivo', 'Victor Yocco, Icek Ajzen'],
  ['¿Por qué lo creería?', 'Influencia ética', 'Robert Cialdini'],
  ['¿Se entiende sin pensar?', 'Usabilidad y arquitectura de información', 'Don Norman, Jakob Nielsen, Steve Krug, Jesse James Garrett, Lou Rosenfeld'],
  ['¿Qué puede fallar y cómo lo digo?', 'Comunicación de riesgo', 'NIST, Cybersecurity Framework 2.0'],
  ['¿Funciona con la cabeza llena?', 'Accesibilidad cognitiva', 'WCAG 2.1 y COGA del W3C'],
  ['¿Aguanta el siguiente cambio?', 'Ingeniería de software', 'Robert C. Martin'],
];

const PRINCIPIOS = [
  ['La norma manda sobre el benchmark', 'Cuando un referente internacional y la regulación mexicana chocan, gana la regulación, sin debate. Un referente puede operar con una licencia que aquí no aplica.'],
  ['Cada figura, con su nombre oficial', 'Uso la nomenclatura de la norma aunque la audiencia hable de otra forma. «Podrá» no es «deberá», y una figura regulada se llama como la llama su regulador.'],
  ['El benchmark inspira, no se copia', 'De un referente tomo tono, estructura, claridad y jerarquía. Nunca sus promesas, licencias, beneficios ni afirmaciones regulatorias.'],
  ['Seguridad precisa, no absoluta', 'No escribo «garantizado», «infalible» ni «100 % seguro». Digo qué protege cada medida y hasta dónde.'],
];

const NORMAS = ['Banxico: SPEI y Guías de transferencias móviles', 'LTOSF', 'LFPDPPP de 2025', 'LFPIORPI', 'PCI DSS', 'CONDUSEF', 'WCAG 2.1 y COGA'];

const POR_QUE = [
  {
    t: 'Diseño persuasivo',
    a: 'Victor Yocco · Icek Ajzen, Teoría del Comportamiento Planificado',
    idea: 'Adoptar un servicio de pagos no es un impulso: es un cálculo. Pesan la actitud, lo que hacen otros como yo y cuánto control siento sobre el resultado.',
    aplico: 'Diseño para ese cálculo, no para acelerarlo: información a tiempo y control real, nunca urgencia falsa.',
  },
  {
    t: 'Influencia ética',
    a: 'Robert Cialdini',
    idea: 'Reciprocidad, compromiso y coherencia, prueba social, autoridad, simpatía, escasez y unidad funcionan sin engaño.',
    aplico: 'Uso un principio solo cuando es verdad. Escasez fabricada, urgencia falsa y prueba social inventada quedan fuera.',
  },
];

const COMO = [
  {
    t: 'Usabilidad y arquitectura de información',
    a: 'Don Norman · Jakob Nielsen · Steve Krug · Jesse James Garrett · Lou Rosenfeld',
    idea: 'La usabilidad no es solo del producto: es de cada palabra. Modelo mental, heurísticas, «no me hagas pensar», cinco planos alineados de la estrategia a la superficie y un término por concepto.',
    aplico: 'Si un texto necesita explicación, el problema es el texto. Y la microcopia nunca contradice la estrategia.',
  },
  {
    t: 'Comunicación de riesgo',
    a: 'NIST · Cybersecurity Framework 2.0',
    idea: 'Gobernar, identificar, proteger, detectar, responder y recuperar. Comunicar el riesgo no lo crea; ocultarlo, sí.',
    aplico: 'Digo con claridad qué puede fallar y qué hacer si pasa. La versión 2.0, de febrero de 2024, sumó «Gobernar»: justo donde vive el cumplimiento.',
  },
  {
    t: 'Accesibilidad cognitiva',
    a: 'WCAG 2.1 · COGA del W3C',
    idea: 'No es solo para personas con discapacidad: es para cualquiera con la cabeza llena, al revisar un cargo, dudar de una transferencia o resolver un incidente.',
    aplico: 'Lectura fácil, estructura clara y menos interrupciones. Este sitio se verifica en cada cambio, en claro y oscuro, en celular y escritorio.',
    ev: ['/accesibilidad/', 'Cómo verifico la accesibilidad'],
  },
];

const LIBROS = [
  {
    t: 'Clean Code',
    idea: 'El código se lee muchas más veces de las que se escribe. Nombres que dicen lo que son, funciones que hacen una sola cosa y la regla del boy scout: dejar el código más limpio de lo que lo encontré.',
    aplico: 'Es la misma disciplina que la microcopia: un término por concepto, en el código y en la pantalla.',
  },
  {
    t: 'Clean Architecture',
    idea: 'Las reglas del negocio y de la norma van al centro. La pantalla, el framework y la base de datos son detalles: dependen de las reglas, nunca al revés.',
    aplico: '«Beneficiario nuevo» es un dato del sistema, no una suposición de la pantalla.',
    ev: ['/portfolio/guias-banxico/#trazabilidad', 'Ver la regla y su prueba'],
  },
  {
    t: 'Clean Agile',
    idea: 'Entregas pequeñas, pruebas de aceptación como acuerdo entre negocio y desarrollo, y datos para saber pronto, y con honestidad, dónde está el proyecto.',
    aplico: 'Cada requisito llega a un criterio de aceptación y a un caso de prueba. En este sitio, nada se publica sin pasar la verificación automática y sin mi aprobación.',
    ev: ['/portfolio/este-sitio/', 'Ver el caso de este sitio'],
  },
];

const item = ({ t, a, idea, aplico, ev }, titulo = t) => `<li>
        <h3>${titulo}</h3>
        ${a ? `<p class="autores">${a}</p>` : ''}
        <p>${idea}</p>
        <p class="aplico"><b>Cómo lo aplico:</b> ${aplico}</p>
        ${ev ? `<a class="ev" href="${ev[0]}">${ev[1]}</a>` : ''}
      </li>`;

const body = `
<div class="wrap">
<header class="page-head">
  <p class="case-kicker">Marco intelectual</p>
  <h1 class="display">Cómo pienso y cómo construyo</h1>
  <p class="dek">Un pilar, cinco disciplinas y una forma de construir. Es el marco con el que trabajo en cualquier proyecto, del más pequeño al más regulado, y sirve para una cosa: que cada decisión se pueda rastrear hasta su fundamento.</p>
</header>

<section aria-labelledby="h-vista" class="sec" id="en-una-vista">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-vista">En una vista</h2><p class="sec-bajada">Las preguntas que le hago a cada decisión, en orden.</p></hgroup>
  <div>
    <div class="tabla-wrap" role="region" aria-label="Preguntas, disciplinas y fundamentos, desplazable" tabindex="0">
      <table class="tabla">
        <thead><tr><th scope="col">Pregunta</th><th scope="col">Disciplina</th><th scope="col">Fundamento</th></tr></thead>
        <tbody>
          ${VISTA.map(([p, d, f]) => `<tr><td>${p}</td><td>${d}</td><td>${f}</td></tr>`).join('\n          ')}
        </tbody>
      </table>
    </div>
    <p class="marco-nota">El cumplimiento pone el límite. Dos disciplinas explican por qué alguien decide y tres, cómo entiende. La ingeniería sostiene todo en el tiempo.</p>
  </div>
</section>

<section aria-labelledby="h-cumplimiento" class="sec" id="cumplimiento">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-cumplimiento">El pilar: cumplimiento</h2><p class="sec-bajada">En un producto regulado, la norma no limita el diseño: es parte del diseño.</p></hgroup>
  <div>
    <p class="marco-intro">Leo la fuente oficial, no la nota de prensa, y separo en cada pantalla lo que pide la norma de lo que decido yo. Lo que no he verificado queda marcado como pendiente, no como hecho.</p>
    <div class="resumen">
      ${PRINCIPIOS.map(([t, p]) => `<div><h3>${t}</h3><p>${p}</p></div>`).join('\n      ')}
    </div>
    <p class="lead-label marco-normas" id="l-normas">Por ejemplo, lo que reviso en un flujo de pagos en México</p>
    <ul class="chips" aria-labelledby="l-normas">
      ${NORMAS.map((n) => `<li class="chip">${n}</li>`).join('')}
    </ul>
    <p class="marco-ev"><a href="/portfolio/guias-banxico/#norma-decision">Verlo aplicado: norma contra decisión mía en el caso de las Guías de Banxico</a></p>
  </div>
</section>

<section aria-labelledby="h-disciplinas" class="sec" id="disciplinas">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-disciplinas">Cinco disciplinas</h2><p class="sec-bajada">Dos explican por qué alguien decide. Tres, cómo entiende lo que ve.</p></hgroup>
  <div>
    <p class="lead-label" id="g-porque">Por qué alguien decide</p>
    <ul class="marco" aria-labelledby="g-porque">
      ${POR_QUE.map((d) => item(d)).join('\n      ')}
    </ul>
    <p class="lead-label" id="g-como">Cómo entiende lo que ve</p>
    <ul class="marco" aria-labelledby="g-como">
      ${COMO.map((d) => item(d)).join('\n      ')}
    </ul>
  </div>
</section>

<section aria-labelledby="h-ingenieria" class="sec" id="ingenieria">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-ingenieria">Ingeniería de software</h2><p class="sec-bajada">Con la mentalidad de Robert C. Martin: lo que me llevo de tres de sus libros.</p></hgroup>
  <div>
    <ul class="marco tres">
      ${LIBROS.map((l) => item(l, `<cite lang="en">${l.t}</cite>`)).join('\n      ')}
    </ul>
  </div>
</section>

<section aria-labelledby="h-mejoro" class="sec" id="como-mejoro">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-mejoro">Cómo mejoro</h2><p class="sec-bajada">Mejora continua, con evidencia.</p></hgroup>
  <div>
    <p class="marco-intro">Los ejemplos de qué no hacer los saco primero de mi propio trabajo, no del de otros: corregir lo propio enseña más que criticar lo ajeno. Por eso publico mis correcciones con fecha.</p>
    <div class="btn-row">
      <a class="btn" href="/#como-pienso">Ver una decisión con las ocho miradas</a>
      <a class="btn ghost" href="/notas/podra-no-es-debera/">Leer una corrección mía</a>
    </div>
  </div>
</section>
</div>`;

export default () => ({
  path: '/como-pienso/',
  lectura: true,
  title: 'Cómo pienso y cómo construyo',
  description: 'El marco intelectual de Andrés Cabrera: cumplimiento regulatorio como pilar, cinco disciplinas de diseño y comunicación de riesgo, e ingeniería de software con la mentalidad de Robert C. Martin.',
  body,
});
