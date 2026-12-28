// Cómo pienso y cómo construyo: el marco de trabajo de Andrés como árbol de fases (desde el 20 de diciembre de 2026;
// antes, «un pilar, cinco disciplinas e ingeniería»). Los datos viven en src/marco.mjs, la misma fuente del árbol de la
// portada: aquí se agrega el fundamento de cada disciplina (organización, cinco autores y su pregunta de control).
// Redacción propia sobre autores y marcos públicos: no reproduce documentos internos de ningún empleador.
import { arbol } from '../partials/arbol.mjs';
import { CAPAS, TRONCO, SEGUN_PROYECTO, FASES, TOTAL_DISCIPLINAS, disciplinasDe } from '../marco.mjs';

// Los cuatro principios del cumplimiento se quedan: son la forma en que la ley entra al producto (y respaldan la
// respuesta P6 de Preguntas rápidas: «nunca 100 % seguro»).
const PRINCIPIOS = [
  ['La norma manda sobre el benchmark', 'Cuando un referente internacional y la regulación mexicana chocan, gana la regulación, sin debate. Un referente puede operar con una licencia que aquí no aplica.'],
  ['Cada figura, con su nombre oficial', 'Uso la nomenclatura de la norma aunque la audiencia hable de otra forma. «Podrá» no es «deberá», y una figura regulada se llama como la llama su regulador.'],
  ['El benchmark inspira, no se copia', 'De un referente tomo tono, estructura, claridad y jerarquía. Nunca sus promesas, licencias, beneficios ni afirmaciones regulatorias.'],
  ['Seguridad precisa, no absoluta', 'No escribo «garantizado», «infalible» ni «100 % seguro». Digo qué protege cada medida y hasta dónde.'],
];

const NORMAS = ['Banxico: SPEI y Guías de transferencias móviles', 'LTOSF', 'LFPDPPP de 2025', 'LFPIORPI', 'PCI DSS', 'CONDUSEF', 'WCAG 2.1 y COGA'];

const LEER = [
  ['Gana la que va antes', 'Dentro de cada fase, las disciplinas van en orden de prioridad. Si dos chocan, busco primero una solución que cumpla las dos; si no existe, gana la que va antes y documento qué se sacrificó.'],
  ['La ley manda', 'La ley y las decisiones cerradas del proyecto van por encima de todas las fases. Si chocan con la seguridad o la accesibilidad, las respeto y lo marco como riesgo.'],
  ['Tres que nunca ceden', 'Seguridad, cumplimiento y accesibilidad no ceden ante datos, IA ni posicionamiento.'],
  ['Cada fase, su agente de IA', 'Las fases marcadas ya tienen su agente de IA: un especialista con las mismas disciplinas, preguntas y límites. El de seguridad audita y recomienda, pero no edita: quien construye y quien verifica son roles distintos.'],
];

// La decisión del caso de Banxico, recorrida por el árbol: cada mirada en su disciplina. Las disciplinas son las que
// src/marco.mjs marca con d: true; si no coinciden, el build se detiene.
const MIRADAS = [
  { d: 'Obligaciones trazables', tag: ['norma', 'Norma'], p: 'Las Guías v1.1 dicen «podrá señalarse»: es un permiso, no una obligación. La decisión le toca a producto, no a legal.', ev: ['/notas/podra-no-es-debera/', 'Leer la nota del agente de IA'] },
  { d: 'Cuantitativa', tag: ['sim', 'Dato simulado'], p: 'Si se mostrara siempre, el aviso aparecería en el 91.9 % de las revisiones: en casi todas.', ev: ['/portfolio/guias-banxico/#datos', 'Ver los datos'] },
  { d: 'Conducta', p: 'Una advertencia que aparece siempre se deja de leer. La habituación convierte la alerta en ruido justo cuando hace falta.' },
  { d: 'Usabilidad', p: 'La revisión se lee en segundos. Cada elemento de más compite con los siete datos que sí evitan mandar dinero a la cuenta equivocada.', ev: ['/portfolio/guias-banxico/#norma-decision', 'Ver la pantalla de revisión'] },
  { d: 'Accesibilidad', p: 'Un lector de pantalla anunciaría el aviso en cada envío. Interrumpir menos también es un patrón de accesibilidad cognitiva (COGA) del W3C.', ev: ['/accesibilidad/', 'Cómo verifico la accesibilidad'] },
  { d: 'Desarrollo seguro', tag: ['riesgo', 'Riesgo'], p: 'El primer envío a una cuenta nueva es el momento que aprovecha la suplantación de identidad. Ahí el aviso completo sí trabaja.' },
  { d: 'Arquitectura', p: '«Beneficiario nuevo» tiene que ser un dato del sistema, no una suposición de la pantalla: el modelo guarda la primera transferencia a cada cuenta.', ev: ['/portfolio/guias-banxico/#trazabilidad', 'Ver la regla y su prueba'] },
  { d: 'Riesgo', p: 'Un aviso que asusta en cada envío enseña que la app exagera. Uno que aparece cuando importa no causa pánico ni falsa calma, y construye confianza.' },
];

const faseDe = (nombre) => FASES.find((f) => disciplinasDe(f).some((d) => d.es === nombre));
const marcadas = FASES.flatMap(disciplinasDe).filter((d) => d.d).map((d) => d.es).sort();
if (marcadas.join('|') !== MIRADAS.map((m) => m.d).sort().join('|')) throw new Error('como-pienso.mjs: las miradas de la decisión no coinciden con las disciplinas marcadas con d: true en src/marco.mjs');
const FASES_DECISION = new Set(MIRADAS.map((m) => faseDe(m.d).id)).size;
const PALABRA = ['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once'];
const mayus = (s) => s[0].toUpperCase() + s.slice(1);

const disciplina = (d) => `<li>
        <h3>${d.es}</h3>
        <p class="autores"><span class="org">${d.org}</span> · ${d.autores}</p>
        <p>${d.idea}</p>
        <p class="aplico"><b>La pregunta:</b> ${d.pregunta}</p>
      </li>`;

const listaDisciplinas = (f) => (f.grupos
  ? f.grupos.map((g) => `<p class="lead-label" id="g-${f.id}-${g.es.toLowerCase()}">${g.es}</p>
    <ul class="marco" aria-labelledby="g-${f.id}-${g.es.toLowerCase()}">
      ${g.disciplinas.map(disciplina).join('\n      ')}
    </ul>`).join('\n    ')
  : `<ul class="marco">
      ${f.disciplinas.map(disciplina).join('\n      ')}
    </ul>`);

const agente = (f) => (f.agente ? `<p class="fase-agente"><span class="tag agente">Agente de IA</span> <a href="${f.agente}">Ver su agente de IA en GitHub</a></p>` : '');

const seccionFase = (f, { titulo, bajada, extra = '' }) => `<section aria-labelledby="h-${f.id}" class="sec" id="${f.id}">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-${f.id}">${titulo}</h2><p class="sec-bajada">${bajada}</p></hgroup>
  <div>
    <p class="marco-intro">${f.bajada}</p>
    ${agente(f)}
    ${listaDisciplinas(f)}
    ${extra}
  </div>
</section>`;

const cumplimientoExtra = `<p class="lead-label marco-normas">Cuatro principios</p>
    <div class="resumen">
      ${PRINCIPIOS.map(([t, p]) => `<div><h3>${t}</h3><p>${p}</p></div>`).join('\n      ')}
    </div>
    <p class="lead-label marco-normas" id="l-normas">Por ejemplo, lo que reviso en un flujo de pagos en México</p>
    <ul class="chips" aria-labelledby="l-normas">
      ${NORMAS.map((n) => `<li class="chip">${n}</li>`).join('')}
    </ul>
    <p class="marco-ev"><a href="/portfolio/guias-banxico/#norma-decision">Verlo aplicado: norma contra decisión mía en el caso de las Guías de Banxico</a></p>`;

const SOLO_SI = { datos: 'Solo si el proyecto trabaja con datos', ia: 'Solo si el proyecto integra IA', posicionamiento: 'Solo si hace falta posicionarse en buscadores, tiendas de apps o con pauta' };

const body = `
<div class="wrap">
<header class="page-head">
  <p class="case-kicker">Marco de trabajo</p>
  <h1 class="display">Cómo pienso y cómo construyo</h1>
  <p class="dek">Así construyo y verifico en cualquier proyecto, del más pequeño al más regulado: ${FASES.length} fases y ${TOTAL_DISCIPLINAS} disciplinas, cada una con una organización de referencia, cinco autores y la pregunta que le hago a cada decisión. Las fases marcadas ya tienen su agente de IA.</p>
</header>

<section aria-labelledby="h-vista" class="sec" id="en-una-vista">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-vista">En una vista</h2><p class="sec-bajada">Las fases en orden y lo que agrupa cada una.</p></hgroup>
  <div>
    ${arbol('es', { enlaces: true, decision: '#una-decision' })}
  </div>
</section>

<section aria-labelledby="h-leer" class="sec" id="como-se-lee">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-leer">Cómo se lee</h2><p class="sec-bajada">Las reglas para cuando dos fases chocan.</p></hgroup>
  <div>
    <div class="resumen">
      ${LEER.map(([t, p]) => `<div><h3>${t}</h3><p>${p}</p></div>`).join('\n      ')}
    </div>
  </div>
</section>

${seccionFase(CAPAS[0], { titulo: 'Cumplimiento', bajada: 'Manda sobre todas las fases. En un producto regulado, la norma es parte del diseño.', extra: cumplimientoExtra })}

${seccionFase(CAPAS[1], { titulo: 'Seguridad', bajada: 'Atraviesa todas las fases: todo lo que toca datos o accesos.' })}

${TRONCO.map((f, n) => seccionFase(f, { titulo: `${n + 1}. ${f.es}`, bajada: `Fase ${n + 1} de ${TRONCO.length}, para ${f.tramo}.` })).join('\n\n')}

${SEGUN_PROYECTO.map((f) => seccionFase(f, { titulo: f.es, bajada: `${SOLO_SI[f.id]}.` })).join('\n\n')}

<section aria-labelledby="h-decision" class="sec" id="una-decision">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-decision">Una decisión, recorrida</h2><p class="sec-bajada">Del caso de las Guías de Banxico, disciplina por disciplina.</p></hgroup>
  <div>
    <div class="decision">
      <p class="hu-k">La decisión</p>
      <p class="decision-t">Mostrar el aviso de «nombre no validado» completo solo la primera vez que alguien transfiere a un beneficiario.</p>
    </div>
    <ol class="miradas" aria-label="Qué aportó cada disciplina">
      ${MIRADAS.map((m) => `<li><h3>${m.d}<span class="ruta-f">${faseDe(m.d).es}</span>${m.tag ? `<span class="tag ${m.tag[0]}">${m.tag[1]}</span>` : ''}</h3><div><p>${m.p}</p>${m.ev ? `<a class="ev" href="${m.ev[0]}">${m.ev[1]}</a>` : ''}</div></li>`).join('\n      ')}
    </ol>
    <p><span class="tag mia">Decisión mía</span> Aviso completo la primera vez y una marca discreta después. ${mayus(PALABRA[MIRADAS.length])} disciplinas, ${PALABRA[FASES_DECISION]} fases, una pantalla.</p>
  </div>
</section>

<section aria-labelledby="h-mejoro" class="sec" id="como-mejoro">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-mejoro">Cómo mejoro</h2><p class="sec-bajada">Mejora continua, con evidencia.</p></hgroup>
  <div>
    <p class="marco-intro">Los ejemplos de qué no hacer los saco primero de mi propio trabajo, no del de otros: corregir lo propio enseña más que criticar lo ajeno. Por eso mis casos anteriores dicen qué aprendí y qué haría distinto hoy.</p>
    <div class="btn-row">
      <a class="btn ghost" href="/portfolio/credito-personal/#aprendi">Leer una corrección mía</a>
    </div>
  </div>
</section>
</div>`;

export default () => ({
  path: '/como-pienso/',
  lectura: true,
  title: 'Cómo pienso y cómo construyo',
  description: `Mi marco de trabajo: ${FASES.length} fases para construir y verificar, en orden, y ${TOTAL_DISCIPLINAS} disciplinas, cada una con su organización de referencia, sus autores y su pregunta.`,
  body,
});
