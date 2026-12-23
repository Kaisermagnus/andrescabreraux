// «Sobre mí»: quién es Andrés, cómo llegó aquí, cómo trabaja y con qué. Fuente: su portafolio de mayo de 2024 (en inglés),
// reescrito en español con su voz, más el CV del sitio. Sin cifras, pantallas ni datos de clientes o empleadores:
// el detalle con cargos y cifras vive en el CV, y esta página enlaza ahí en vez de repetirlo.
import { site } from '../site.mjs';
import { esc } from '../components.mjs';
import { RECOMENDACIONES, pieReco, textoEn, fraseEn } from '../recomendaciones.mjs';

const PARA_QUE = [
  ['Menos rediseño', 'Investigo antes de diseñar: corregir una idea cuesta menos que corregir un producto ya construido.'],
  ['Decisiones con menos riesgo', 'Cada decisión llega con evidencia de personas reales, para que el negocio no apueste a ciegas.'],
  ['Validar antes de construir', 'Pruebo la solución con quien la va a usar, y el equipo deja de gastar en lo que no funciona.'],
  ['Más retorno en cada paso', 'Optimizo las microconversiones: los pasos pequeños de un flujo que, sumados, mueven el resultado del negocio.'],
];

// De la etapa más reciente a la más antigua. Mismos hechos que el CV, sin cifras: aquí cuenta qué aprendió en cada una.
export const TRAYECTORIA = [
  {
    cuando: '2024 – actualidad',
    etapa: 'Pagos y servicios financieros',
    donde: 'Un agregador bancario en México',
    hice: 'Llevo módulos de la investigación al lanzamiento en terminal MPOS, app, dashboard, checkout y emisión de tarjetas.',
    aprendi: 'que, en un producto regulado, la norma es parte del diseño.',
  },
  {
    cuando: '2023 – 2024',
    etapa: 'Educación con IA y consultoría UX',
    donde: 'AMCO, Fairplay y BluePixel',
    hice: 'Iteré prompts de apps basadas en OpenAI con lectores expertos y personas usuarias, y ayudé a otros equipos a meter la investigación en su proceso ágil.',
    aprendi: 'a evaluar la IA como cualquier otra experiencia: con personas, no con intuición.',
  },
  {
    cuando: '2020 – 2023',
    etapa: 'Comercio minorista, comercio electrónico y recursos humanos',
    donde: 'Coppel y Worky',
    hice: 'Evalué la usabilidad y la accesibilidad de canales digitales, guié a especialistas UX y llevé la investigación a Shape Up, con desarrollo y QA como observadores.',
    aprendi: 'a priorizar las fricciones junto con producto, no después.',
  },
  {
    cuando: '2019 – 2020',
    etapa: 'Videojuegos y servicios de TI',
    donde: 'Create for Life Studio e Improving',
    hice: 'Investigué qué conecta con quien juega para diseñar personajes, y reestructuré un sitio corporativo según lo que busca quien contrata servicios de TI.',
    aprendi: 'que la investigación también sirve para atraer, no solo para corregir.',
  },
  {
    cuando: '2010 – 2019',
    etapa: 'Marketing digital, web y estrategia UX',
    donde: 'Kubik Interactive, Bioma Digital, Estrasol, Grupo Insoft e Inteco',
    hice: 'Optimicé embudos de conversión con pruebas A/B, card sorting y tree testing. En Kubik Interactive trabajé con clientes de micropréstamos y bienes raíces, y diseñé el flujo de registro y la calculadora de pagos según la frecuencia elegida.',
    aprendi: 'a medir antes de opinar.',
  },
];

// Fases del proceso de research de Nielsen Norman Group.
export const FASES = [
  ['Descubrir', '¿Qué necesita la gente y por qué?', 'Entrevistas con personas usuarias y con stakeholders, grupos focales y benchmarking de usabilidad'],
  ['Explorar', '¿Cómo lo resolvemos bien?', 'Card sorting, tree testing, journey mapping y personas'],
  ['Probar', '¿Funciona antes de construirlo?', 'Pruebas de usabilidad moderadas y no moderadas, evaluación heurística y A/B testing'],
  ['Escuchar', '¿Qué pasa cuando ya está en uso?', 'Encuestas, revisión de analítica y mapas de calor'],
];

const LECCIONES = [
  ['Desarrollo y QA, desde la primera sesión', 'Como observadores entienden a quien usa el producto, y su mirada técnica llega cuando todavía es barato cambiar.'],
  ['Un piloto antes de los clientes', 'Pruebo cada sesión con el equipo interno antes de citar a personas usuarias reales.'],
  ['Un reporte para toda la empresa', 'Producto, ventas, marketing y atención a clientes deciden con la misma investigación, cada área con lo que le sirve.'],
  ['Si un método no cabe, lo negocio', 'Una vez recorté un journey map por falta de tiempo y perdí precisión sobre en qué momento aparecía cada fricción. Ahora negocio el tiempo o pido ayuda antes de recortar, y ordeno las fricciones por componente y por dificultad.'],
];

// Las mismas herramientas que el CV, agrupadas por lo que resuelven.
export const HERRAMIENTAS = [
  ['Investigación y analítica', ['Maze', 'Optimal Workshop', 'Hotjar', 'UXCam', 'Google Analytics', 'Looker Studio']],
  ['Diseño y prototipado', ['Figma', 'Miro', 'Adobe XD']],
  ['Datos', ['Python', 'Google Colab', 'Diccionarios de eventos']],
  ['Construcción', ['HTML, CSS y JavaScript', 'React', 'Git y GitHub', 'Integración continua y pruebas automáticas']],
];
const HERRAMIENTAS_EXTRA = [
  ['IA', ['OpenAI Codex, Claude Code y Google Antigravity para programar', 'Bibliotecas de OpenAI para iterar prompts']],
  ['Documentación y seguimiento', ['Confluence', 'Jira']],
  ['Métodos y marcos', ['Design Thinking y Design Sprint', 'Lean UX y Lean UX Canvas', 'Scrum, Kanban y Shape Up', 'Dual Track Agile']],
];

export const FUERA = [
  ['Mentoría', 'Desde 2018 comparto lo que sé en ADPList, Laboratoria y comunidades de TI.', ['/trabajemos/#mentoria', 'Cómo es la mentoría']],
  ['Videojuegos', 'Juego MMO, donde personalizo y equipo a mi personaje con datos para ser más competitivo.'],
  ['Ajustar lo que uso', 'Mejoro mi estación de trabajo, mi equipo de juego, mi bici y cualquier cosa que pueda seguir ajustando.'],
];

// Recomendaciones de LinkedIn (src/recomendaciones.mjs), todas en español: las que se escribieron en inglés van
// traducidas, fieles al original y sin marca (Andrés, 21 de diciembre de 2026). Si el texto es corto va completo; si es
// largo, se destaca una frase textual y la completa queda en «Leer la recomendación completa». Las de 2021 en adelante se
// ven; las anteriores, en un desplegable, como los cargos antiguos del CV. Agrupadas por año, con el año como título y no
// en cada tarjeta (Andrés, 23 de diciembre de 2026: «se ve muy feo… dice 2023, luego otra vez tal año; prefiero que se
// separe»).
const CORTA = 320;
const anio = (r) => Number(r.fecha.slice(0, 4));
const reco = (r) => {
  const texto = textoEn(r, 'es');
  const frase = fraseEn(r, 'es');
  const completa = texto.join(' ');
  const cita = completa.length <= CORTA || !frase ? texto : [frase + (/[.!?]$/.test(frase) ? '' : '…')];
  return `<li><figure class="reco">
        <blockquote lang="es-MX">${cita.map((p, i, a) => `<p>${i === 0 ? '«' : ''}${esc(p)}${i === a.length - 1 ? '»' : ''}</p>`).join('')}</blockquote>
        <figcaption>${pieReco(r)}</figcaption>${cita === texto ? '' : `
        <details class="reco-mas"><summary>Leer la recomendación completa<span class="vh"> de ${esc(r.nombre)}</span></summary><div lang="es-MX">${texto.map((p) => `<p>${esc(p)}</p>`).join('')}</div></details>`}
      </figure></li>`;
};
const RECIENTES = RECOMENDACIONES.filter((r) => anio(r) >= 2021);
const ANTERIORES = RECOMENDACIONES.filter((r) => anio(r) < 2021);
const DESDE = Math.min(...RECOMENDACIONES.map(anio));
const HASTA = Math.max(...RECOMENDACIONES.map(anio));
// Un título por año, del más reciente al más antiguo; dentro de cada año, en el orden de src/recomendaciones.mjs.
const porAnio = (lista) => [...new Set(lista.map(anio))].sort((a, b) => b - a).map((a) => `<h3 class="recos-anio num">${a}</h3>
    <ul class="recos">
      ${lista.filter((r) => anio(r) === a).map(reco).join('\n      ')}
    </ul>`).join('\n    ');

const grupo = ([t, items]) => `<div><h3>${t}</h3><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul></div>`;

const body = `
<div class="wrap">
<header class="page-head">
  <p class="case-kicker">Sobre mí</p>
  <h1 class="display">Convierto lo que la gente necesita en decisiones de producto</h1>
  <p class="dek">Soy ${site.nombre}, ${site.titular} guiado por la investigación, en Guadalajara. Llevo ${site.anios.mas ? 'más de ' : ''}${site.anios.total} años en tecnología: ${site.anios.ux} en diseño de experiencia de usuario y ${site.anios.growth} en Growth Marketing. Más de ${site.anios.fin} de esos años han sido en servicios financieros. Hoy me dedico a cómo se cobra, se paga y se transfiere dinero en México.</p>
</header>

<section aria-labelledby="h-para-que" class="sec" id="para-que">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-para-que">Para qué investigo</h2><p class="sec-bajada">Cuatro resultados que busco en cada proyecto.</p></hgroup>
  <div class="resumen">
    ${PARA_QUE.map(([t, p]) => `<div><h3>${t}</h3><p>${p}</p></div>`).join('\n    ')}
  </div>
</section>

<section aria-labelledby="h-trayectoria" class="sec" id="trayectoria">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-trayectoria">Cómo llegué aquí</h2><p class="sec-bajada">De medir embudos a diseñar con la norma a la vista. Cargos, fechas y cifras, en el CV.</p></hgroup>
  <div>
    ${TRAYECTORIA.map((r) => `<div class="rol">
      <p class="rol-when">${r.cuando}</p>
      <div>
        <h3 class="rol-co">${r.etapa}</h3>
        <p class="rol-kind">${r.donde}</p>
        <p class="logros">${r.hice}</p>
        <p class="rol-aprendi"><b>Aprendí</b> ${r.aprendi}</p>
      </div>
    </div>`).join('\n    ')}
    <p class="ver-todos"><a href="/cv/">Ver el CV completo</a></p>
  </div>
</section>

<section aria-labelledby="h-proceso" class="sec" id="proceso">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-proceso">Mi proceso</h2><p class="sec-bajada">El plan y la realidad.</p></hgroup>
  <div>
    <div class="oferta">
      <div><h3>En el plan</h3><p>Adapto el proceso de investigación de Nielsen Norman Group a Scrum o a Shape Up: descubrir, explorar, probar y escuchar. La investigación va un ciclo adelante, y así desarrollo construye lo que ya se validó mientras investigo lo siguiente.</p></div>
      <div><h3>En la realidad</h3><p>El producto cambia por metas del negocio o por lo que aprende de quien lo usa, y el proceso deja de ser lineal: a veces vuelvo a descubrir a mitad del desarrollo. Lo que no cambia es saber en qué fase estoy y qué pregunta estoy respondiendo.</p></div>
    </div>
    <p class="lead-label sm-fases" id="l-fases">Métodos por fase</p>
    <div class="tabla-wrap" role="region" aria-labelledby="l-fases" tabindex="0">
      <table class="tabla">
        <thead><tr><th scope="col">Fase</th><th scope="col">Qué responde</th><th scope="col">Métodos</th></tr></thead>
        <tbody>
          ${FASES.map(([f, q, m]) => `<tr><td>${f}</td><td>${q}</td><td>${m}</td></tr>`).join('\n          ')}
        </tbody>
      </table>
    </div>
    <p class="marco-nota">Elijo el método por los objetivos del proyecto (OKR y KPI), la pregunta que hay que responder, lo que aportan los stakeholders y el presupuesto y el tiempo disponibles. Ordeno los hallazgos con Atomic Research, de experimento a hecho, insight y conclusión, para que cada decisión se pueda rastrear hasta su evidencia.</p>
  </div>
</section>

<section aria-labelledby="h-distinto" class="sec" id="lo-que-hago-distinto">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-distinto">Lo que hago distinto</h2><p class="sec-bajada">Lecciones de proyectos reales, incluida una que me salió mal.</p></hgroup>
  <div>
    <ul class="marco">
      ${LECCIONES.map(([t, p]) => `<li><h3>${t}</h3><p>${p}</p></li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section aria-labelledby="h-herramientas" class="sec" id="herramientas">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-herramientas">Herramientas</h2><p class="sec-bajada">Las que uso, por lo que resuelven. La herramienta cambia; la pregunta, no.</p></hgroup>
  <div>
    <div class="tools">
      ${HERRAMIENTAS.map(grupo).join('\n      ')}
    </div>
    <div class="extra">
      ${HERRAMIENTAS_EXTRA.map(grupo).join('\n      ')}
    </div>
  </div>
</section>

<section aria-labelledby="h-fuera" class="sec" id="fuera-del-trabajo">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-fuera">Fuera del trabajo</h2><p class="sec-bajada">El mismo hábito: ajustar con datos hasta que funcione mejor.</p></hgroup>
  <div>
    <ul class="marco tres">
      ${FUERA.map(([t, p, ev]) => `<li><h3>${t}</h3><p>${p}</p>${ev ? `<a class="ev" href="${ev[0]}">${ev[1]}</a>` : ''}</li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section aria-labelledby="h-recomendaciones" class="sec" id="recomendaciones">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-recomendaciones">Lo que dicen de mí</h2><p class="sec-bajada">${RECOMENDACIONES.length} recomendaciones de LinkedIn, de ${DESDE} a ${HASTA}.</p></hgroup>
  <div>
    ${porAnio(RECIENTES)}
    <details class="antes recos-antes"><summary>Ver ${ANTERIORES.length} más, de ${DESDE} a ${Math.max(...ANTERIORES.map(anio))}</summary>
    ${porAnio(ANTERIORES)}
    </details>
    <p class="ver-todos"><a href="${site.linkedin}">Verlas en LinkedIn</a></p>
  </div>
</section>

<section aria-labelledby="h-siguiente" class="sec" id="siguiente">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-siguiente">Siguiente paso</h2></hgroup>
  <div>
    <p class="contacto-q">¿Tu producto cobra, paga o transfiere dinero? Hablemos.</p>
    <div class="btn-row">
      <a class="btn" href="${site.linkedin}" rel="me">Escríbeme en LinkedIn</a>
      <a class="btn ghost" href="/cv/">Ver CV y Resume</a>
      <a class="btn ghost" href="/como-pienso/">Ver cómo pienso</a>
    </div>
  </div>
</section>
</div>`;

export default () => ({
  path: '/sobre-mi/',
  title: 'Sobre mí',
  description: 'Quién es Andrés Cabrera, Product Designer guiado por la investigación en pagos y servicios financieros: trayectoria, proceso, herramientas y recomendaciones.',
  body,
  jsonld: {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: `Sobre mí · ${site.nombre}`,
    url: `${site.url}/sobre-mi/`,
    inLanguage: 'es-MX',
    mainEntity: {
      '@type': 'Person',
      name: site.nombre,
      jobTitle: site.titular,
      url: site.url + '/',
      sameAs: [site.linkedin],
    },
  },
});
