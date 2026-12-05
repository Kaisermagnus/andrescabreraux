import { readFileSync } from 'node:fs';
import { pend, conf, notaSimulado, avisoSimulacion } from '../components.mjs';
import { CASOS, hechosEtiquetas, encabezadoPagina, indiceCaso, loUsa } from '../casos.mjs';

const carriles = readFileSync(new URL('../partials/carriles.svg', import.meta.url), 'utf8');

const TOC = [
  ['resumen', 'Resumen ejecutivo'],
  ['como-empezo', 'El reto'],
  ['prd', 'La norma, en un PRD'],
  ['laboratorio', 'Flujo, bocetos y casos de uso', [
    ['carriles', 'Diagrama de flujo'],
    ['boceto', 'Bocetos'],
    ['captura', 'Reglas de cada campo'],
    ['recorridos', 'Casos de uso'],
  ]],
  ['historias', 'Historias de usuario', [
    ['trazabilidad', 'Matriz de trazabilidad'],
  ]],
  ['datos', 'Lo que dijeron los datos'],
  ['norma-decision', 'Norma contra decisión mía'],
  ['impacto', 'Impacto y qué haría distinto'],
  ['riesgo', 'Riesgo regulatorio'],
  ['convenciones', 'Convenciones y fuentes'],
];

// Trazabilidad: fuente → requisito → criterio de aceptación → caso de prueba. Datos de prueba ficticios.
const TRAZA = [
  {
    id: 'R-01', fuente: 'Guías v1.1, Etapa 1 (Inicio)', tag: 'norma',
    req: 'El acceso dice «Transferencias», está a la vista sin desplazar y siempre en el mismo lugar.',
    ca: 'Dado que abrí la app con sesión iniciada, cuando veo la pantalla principal, entonces «Transferencias» está visible sin desplazar y con ese texto exacto.',
    cp: 'Pantalla de 360 × 640 px. Verificar texto y posición en tres sesiones seguidas del comercio ficticio «Comercio Unicuenta».',
  },
  {
    id: 'R-02', fuente: 'Guías v1.1, Etapa 1 (Inicio)', tag: 'norma',
    req: 'Si «Transferencias» se toca en el inicio de sesión, primero se autentica y luego pasa directo a la captura.',
    ca: 'Dado que no he iniciado sesión, cuando toco «Transferencias», entonces me autentico y llego a la captura sin pasar por la pantalla principal.',
    cp: 'Autenticación válida y autenticación fallida con reintento. Esperado: Etapa 2 en ambos casos, nunca la pantalla principal.',
  },
  {
    id: 'R-03', fuente: 'Guías v1.1, Etapa 3 (Revisión)', tag: 'norma',
    req: 'La revisión muestra los siete datos con su rótulo y permite corregir sin reiniciar.',
    ca: 'Dado que capturé beneficiario, monto y concepto, cuando corrijo el monto desde la revisión, entonces regreso a la revisión con lo demás intacto.',
    cp: 'Monto de $1,250.00 a $1,520.00. Esperado: beneficiario, cuenta enmascarada •••• 9038 y concepto sin cambio.',
  },
  {
    id: 'R-04', fuente: 'Guías v1.1, Etapa 3 (Revisión)', tag: 'norma',
    req: 'La revisión tiene un elemento para cancelar.',
    ca: 'Dado que estoy en la revisión, cuando cancelo, entonces regreso al inicio y no sale dinero.',
    cp: 'Saldo de $31,409.11 antes y después. Esperado: sin folio de envío ni movimiento nuevo.',
  },
  {
    id: 'R-05', fuente: 'Guías v1.1, revisión de usuario, p. 25', tag: 'mia',
    req: 'La norma permite («podrá») señalar que el nombre del beneficiario no es validado por la Entidad. Mostrarlo completo solo con beneficiarios nuevos es decisión mía.',
    ca: 'Dado un beneficiario nuevo con nombre capturado por mí, cuando llego a la revisión, entonces veo el aviso completo; con un beneficiario guardado veo solo una marca discreta.',
    cp: 'Dos casos: beneficiario nuevo (aviso completo) y beneficiario guardado (marca discreta). Nunca un banner en cada revisión.',
  },
  {
    id: 'R-06', fuente: 'Guías v1.1, Etapa 4 (Notificación), p. 28', tag: 'norma',
    req: 'La notificación muestra el folio en todos los escenarios.',
    ca: 'Dado cualquier resultado, cuando veo la notificación, entonces veo el folio.',
    cp: 'Tres recorridos simulados: enviada, rechazada sin fondos y en validación. Esperado: folio visible en los tres.',
  },
  {
    id: 'R-07', fuente: 'Guías v1.1, Etapa 4 (Notificación)', tag: 'norma',
    req: 'En la notificación de envío, el monto es el dato más visible.',
    ca: 'Dado que la transferencia se envió, cuando veo la notificación, entonces el monto es el texto de mayor jerarquía de la pantalla.',
    cp: 'Monto de $1,234.56. Esperado: ningún otro texto de mayor tamaño o peso.',
  },
  {
    id: 'R-08', fuente: 'Sin requisito: decisión de diseño', tag: 'mia',
    req: 'Si el CEP todavía no existe, decirlo en lugar de mostrar un vínculo que falla.',
    ca: 'Dado que el CEP no está listo, cuando veo la notificación, entonces leo cuándo estará disponible y no veo un vínculo roto.',
    cp: 'Recorrido «Comprobante pendiente». Esperado: texto de disponibilidad, sin vínculo activo.',
  },
  {
    id: 'R-09', fuente: 'Sin requisito: decisión de diseño', tag: 'mia',
    req: 'Si el celular del beneficiario no está registrado en Dimo, ofrecer CLABE en lugar de terminar el flujo.',
    ca: 'Dado que capturé un celular que no está en Dimo, cuando el sistema responde, entonces puedo seguir con CLABE sin perder monto ni concepto.',
    cp: 'Recorrido «Celular no registrado». Esperado: opción de CLABE con monto y concepto conservados.',
  },
];

/** En cada sección, la parte del PRD que muestra y a quién le sirve. */
const partePrd = (parte) => `<p class="parte-prd"><span>Parte del PRD: <b>${parte}</b></span>${loUsa(parte)}</p>`;

const tagHtml = (t) => (t === 'norma' ? '<span class="tag norma">Norma</span>' : '<span class="tag mia">Decisión mía</span>');

const filasTraza = TRAZA.map((r) => `<tr id="${r.id.toLowerCase()}">
  <td><span class="ca-id">${r.id}</span>${r.fuente}</td>
  <td>${r.req} ${tagHtml(r.tag)}</td>
  <td><span class="ca-id">CA-${r.id.slice(2)}</span>${r.ca}</td>
  <td><span class="ca-id">CP-${r.id.slice(2)}</span>${r.cp}</td>
</tr>`).join('\n');

// Una historia por necesidad, ligada a su etapa: cada etapa es una épica (estructura de mi plantilla de PRD).
const HISTORIAS = [
  { id: 'HU-01', etapa: '1. Inicio', quiero: 'encontrar «Transferencias» siempre en el mismo lugar', para: 'transferir sin buscar, haya iniciado sesión o no', reqs: ['R-01', 'R-02'] },
  { id: 'HU-02', etapa: '2. Captura', quiero: 'elegir a quién transferir sin teclear de más', para: 'no perder el monto ni el concepto si un canal no responde', reqs: ['R-09'] },
  { id: 'HU-03', etapa: '3. Revisión', quiero: 'revisar los datos de mi transferencia antes de autorizarla', para: 'corregir un error sin empezar de nuevo y no mandar dinero a quien no es', reqs: ['R-03', 'R-04', 'R-05'] },
  { id: 'HU-04', etapa: '4. Notificación', quiero: 'ver qué pasó con mi dinero, con su folio', para: 'comprobar la transferencia o rastrearla si algo falla', reqs: ['R-06', 'R-07', 'R-08'] },
];

const tarjetasHu = HISTORIAS.map((h) => `<li class="hu-card">
      <p class="hu-k">${h.id} · Etapa ${h.etapa}</p>
      <p>Como <b>comerciante</b>, quiero <b>${h.quiero}</b>, para <b>${h.para}</b>.</p>
      <p class="hu-ca"><span>${h.reqs.length === 1 ? '1 criterio' : `${h.reqs.length} criterios`}</span>${h.reqs.map((r) => `<a href="#${r.toLowerCase()}">CA-${r.slice(2)}</a>`).join('')}</p>
    </li>`).join("\n    ");

// La cadena completa de un requisito, de la norma a la prueba: R-03.
const R3 = TRAZA.find((r) => r.id === 'R-03');
const caConVerbos = R3.ca.replace(/^Dado /, '<b>Dado</b> ').replace(/, cuando /, ', <b>cuando</b> ').replace(/, entonces /, ', <b>entonces</b> ');

const body = `
<div class="wrap">
<a class="back" href="/portfolio/">Volver al portfolio</a>
<header class="case-head">
  ${encabezadoPagina('00')}
  <h1 class="display">${CASOS['00'].titulo}</h1>
  <p class="dek">Rediseño del flujo de transferencias móviles conforme a las Guías de Banco de México, obligatorias el 14 de diciembre de 2026. Construido sobre 670 transferencias simuladas, con cada decisión de diseño separada de cada requisito y cada requisito rastreado hasta el caso de prueba que lo verifica.</p>
  <dl class="facts">
    ${hechosEtiquetas('00')}
    <div><dt>Tipo de caso</dt><dd>Propuesta de autor con datos simulados</dd></div>
    <div><dt>Norma</dt><dd>${conf('guias-version', 'Guías v1.1 de Banco de México')}</dd></div>
    <div><dt>Publicadas</dt><dd>${conf('guias-fecha', '28 de agosto de 2026')}</dd></div>
    <div><dt>Obligatorias</dt><dd>14 de diciembre de 2026</dd></div>
    <div><dt>Verificadas</dt><dd>${conf('guias-verificacion', '16 de noviembre de 2026')}</dd></div>
    <div><dt>Datos</dt><dd>670 transferencias simuladas en 19 meses</dd></div>
    <div><dt>Mi rol</dt><dd>Research, producto, flujo, modelo de datos y prototipo</dd></div>
  </dl>
  <p class="en-link" lang="en"><a href="#summary-en">English summary</a></p>
</header>

<div class="case-body">
  ${indiceCaso(TOC)}
<div class="case-main">

<section class="block" id="resumen" aria-labelledby="h-resumen">
  <h2 class="h2" id="h-resumen">Resumen ejecutivo</h2>
  <div class="resumen">
    <div><h3>El problema</h3><p>Las Guías obligan a los participantes del SPEI, directos e indirectos, a homologar su flujo de transferencias móviles en cuatro etapas. La pregunta no era cómo cumplir: era dónde termina la norma y dónde empieza el diseño.</p></div>
    <div><h3>Lo que hice</h3><p>Leí la fuente y no la nota de prensa, la convertí en un PRD, probé el flujo con diagramas, bocetos y casos de uso antes de escribir una sola historia y separé en cada pantalla lo que pide la norma de lo que decidí yo.</p></div>
    <div><h3>Lo que encontré</h3><p>La pantalla de revisión atrapa errores solo donde hay riesgo: quien teclea la cuenta corrige cuatro veces más que quien usa un guardado. Y el aviso de «nombre no validado», que la norma permite, aparecería en 9 de cada 10 revisiones.</p></div>
    <div><h3>Lo que decidí</h3><p>Usar ese aviso con medida, ofrecer CLABE cuando Dimo corta el flujo, decir que el CEP todavía no existe en lugar de mostrar un vínculo roto y convertir dos requisitos en reglas que el sistema verifica solo.</p></div>
  </div>
  <div class="cifras" role="list">
    <div role="listitem"><b class="num" data-contar>670</b><span>transferencias instruidas en 19 meses</span></div>
    <div role="listitem"><b class="num" data-contar>94.6 %</b><span>llegan al final del flujo</span></div>
    <div role="listitem"><b class="num" data-contar>4.3×</b><span>más correcciones al teclear la cuenta que al usar un guardado (15.5 % contra 3.6 %)</span></div>
    <div role="listitem"><b class="num" data-contar>91.9 %</b><span>de las revisiones mostrarían el aviso de nombre no validado</span></div>
    <div role="listitem"><b class="num" data-contar>13.1 %</b><span>mostraron el vínculo al CEP antes de que existiera</span></div>
  </div>
  ${notaSimulado}
  <div class="callout"><p><b>Regla de honestidad del caso.</b> Lo que lleva la etiqueta <span class="tag norma">Norma</span> está en el texto de las Guías v1.1. Lo que lleva <span class="tag mia">Decisión mía</span> es interpretación de diseño: la norma no la pide y no la prohíbe. Presentar una decisión propia como requisito legal es la forma más rápida de perder la confianza de un equipo de cumplimiento.</p></div>
  <section aria-labelledby="h-en" class="en-summary" id="summary-en" lang="en">
    <h3 id="h-en">English summary</h3>
    <p>Banco de México's user experience guidelines for mobile transfers (v1.1) make one four-stage flow mandatory for every SPEI participant on December 14, 2026. I mapped each requirement to a screen, built the flow on 670 simulated transfers from a fictional payment aggregator, and labeled every element as either regulation or my own design decision. Every requirement is traced to an acceptance criterion and a test case. The mandatory review screen catches errors only where the risk is: people who type the account correct four times more often than people who pick a saved payee. An optional “name not validated” warning would appear in 9 of 10 reviews, so I show it in full only for new payees.</p>
  </section>
</section>

<section class="block capitulo" id="como-empezo" aria-labelledby="h-empezo">
  <p class="cap-k">El reto</p>
  <h2 class="h2" id="h-empezo">Una fecha, cuatro etapas y ninguna excepción</h2>
  <div class="prose cap-prose">
    <p>El 17 de junio de 2026, el Diario Oficial de la Federación publicó dos circulares de Banco de México. Las dos apuntan al mismo documento, las Guías para homologar la experiencia de transferir desde el celular, y le ponen fecha: el 14 de diciembre de 2026, cada participante del SPEI debe ofrecer el mismo flujo de cuatro etapas.</p>
    <p>La pregunta fácil era cómo cumplir. La difícil, dónde termina la norma y dónde empieza el diseño. Para responderla no empecé por las pantallas: empecé por un documento que todo el equipo pudiera leer igual.</p>
  </div>
  ${pend('caso01-como-empezo', 'Tu versión de cómo empezó: por qué elegiste este caso. Vive en tu caso completo de «UXR Portfolio»; súbelo y lo integro a este capítulo.')}
</section>

<section class="block capitulo" id="prd" aria-labelledby="h-prd">
  <p class="cap-k">La norma, en un PRD</p>
  <h2 class="h2" id="h-prd">Antes de dibujar una pantalla, un documento que seis personas leen igual</h2>
  <p class="intro">Convertí las Guías en un PRD con mi plantilla. Empieza con cinco preguntas que cualquiera responde en un minuto.</p>
  <dl class="cinco">
    <div><dt>Qué es</dt><dd>El flujo para transferir por SPEI desde la app del Agregador Bancario, rediseñado conforme a las Guías.</dd></div>
    <div><dt>Para quién</dt><dd>Comerciantes persona física que transfieren desde su celular, como el ficticio «Comercio Unicuenta».</dd></div>
    <div><dt>Qué problema resuelve</dt><dd>Cumplir a tiempo un flujo obligatorio sin sumar pasos que nadie lee ni avisos que se vuelven ruido.</dd></div>
    <div><dt>Cómo funciona</dt><dd><ol class="cinco-pasos"><li>Inicio</li><li>Captura</li><li>Revisión</li><li>Notificación</li></ol></dd></div>
    <div><dt>Qué valor aporta</dt><dd>A la comerciante, no mandar dinero a quien no es. Al agregador, cumplir con evidencia. Al equipo, una sola fuente de verdad.</dd></div>
  </dl>
  <h3 class="h3b">Un PRD, seis lectores</h3>
  <p class="cap-p">Cada rol entra por su puerta y encuentra lo que necesita para decidir, construir o probar, sin leer lo de los demás.</p>
  <ul class="lectores">
    <li><b>Negocio</b><span>El resumen ejecutivo: qué es, qué valor aporta y qué falta decidir.</span></li>
    <li><b>Product Owner</b><span>Los diagramas de flujo y las épicas: qué hace cada etapa y cuándo está terminada.</span></li>
    <li><b>Tech Lead</b><span>Las historias de usuario: qué construye cada equipo y qué falta validar.</span></li>
    <li><b>UI Designer</b><span>Los bocetos: cada pantalla, cómo se comporta y qué dice.</span></li>
    <li><b>Desarrollo</b><span>Las reglas de cada campo y del sistema: cómo responde cada pantalla en cada caso.</span></li>
    <li><b>QA</b><span>Los casos de uso: qué probar y cómo saber que pasó.</span></li>
  </ul>
  <h3 class="h3b">Alcance: cada etapa de la norma es una épica</h3>
  <ul class="moscow">
    <li><span class="m must">Must</span><span>Las cuatro etapas con lo que la norma exige: «Transferencias» siempre a la vista, los siete datos en la revisión y el folio en cada resultado.</span></li>
    <li><span class="m should">Should</span><span>El aviso de nombre no validado, con medida: completo solo con beneficiarios nuevos.</span></li>
    <li><span class="m could">Could</span><span>El nombre validado cuando el canal lo devuelve, como Dimo con celular.</span></li>
    <li><span class="m wont">Won't</span><span>El flujo del tarjetahabiente: la sección de alcance de las Guías no lo cubre en este movimiento.</span></li>
  </ul>
</section>

<section class="block capitulo" id="laboratorio" aria-labelledby="h-lab">
  <p class="cap-k">Flujo, bocetos y casos de uso</p>
  <h2 class="h2" id="h-lab">Ver el flujo funcionando antes de escribir una sola historia</h2>
  <p class="intro">Cada etapa del PRD se prueba con tres vistas del mismo recorrido, conectadas: el diagrama de flujo, el boceto y los casos de uso. Al elegir un caso, el flujo marca el camino, el boceto muestra la pantalla de cada paso y el caso dice qué debe pasar. Así se discute sobre algo que funciona, no sobre un párrafo.</p>
  <figure class="lab-mini">
    <div class="lab-col">
      <p class="lab-k" id="lab-flujo">Flujo</p>
      <ol class="lab-flujo" aria-labelledby="lab-flujo">
        <li>Toca «Transferencias»</li>
        <li>Elige o captura al beneficiario y el monto</li>
        <li class="dec">¿El celular está en Dimo?</li>
        <li>Revisa los siete datos</li>
        <li class="dec">¿Autoriza con su factor?</li>
        <li class="fin">Ve el resultado con su folio</li>
      </ol>
    </div>
    <div class="lab-col lab-centro" aria-hidden="true">
      <p class="lab-k">Boceto</p>
      <div class="lab-tel"><i class="t"></i><i class="g"></i><i></i><i class="c"></i><b></b><i class="c"></i></div>
    </div>
    <div class="lab-col">
      <p class="lab-k" id="lab-casos">Casos de uso</p>
      <ul class="lab-casos" aria-labelledby="lab-casos">
        <li><span class="k ok" aria-hidden="true"></span><span>Enviada<small>Camino feliz</small></span></li>
        <li><span class="k err" aria-hidden="true"></span><span>Corrige en la revisión<small>Error recuperable</small></span></li>
        <li><span class="k alt" aria-hidden="true"></span><span>Celular no registrado en Dimo<small>Ruta alterna: sigue con CLABE</small></span></li>
        <li><span class="k alt" aria-hidden="true"></span><span>Comprobante pendiente<small>Ruta alterna: dice cuándo estará</small></span></li>
        <li><span class="k fin" aria-hidden="true"></span><span>Rechazada o cancelada<small>Salida del recorrido</small></span></li>
      </ul>
    </div>
    <figcaption>Una etapa en tres vistas: quién actúa y qué decide, qué ve en cada paso y qué debe pasar en cada camino.</figcaption>
  </figure>

<section class="sub" id="carriles" aria-labelledby="h-carriles">
  <h3 class="h3c" id="h-carriles">Quién actúa y qué decide</h3>
  ${partePrd('Diagramas de flujo')}
  <p class="intro">Cuatro carriles: la comerciante, la app del agregador, el SPEI y el participante receptor. Cada salida del recorrido termina en un círculo.</p>
  <ul aria-label="Cómo leer el diagrama" class="legend">
    <li><span class="lg"></span>Paso de una persona</li>
    <li><span class="lg sys"></span>Paso del sistema</li>
    <li><span class="lg cond"></span>Solo en ciertos casos</li>
    <li><span class="lg dec"></span>Decisión</li>
    <li><span class="lg exit"></span>Salida del recorrido</li>
    <li><span class="lg chip"></span>Grupo de campos</li>
  </ul>
  <div aria-label="Diagrama de carriles, desplazable" class="scroll-x" role="region" tabindex="0">
${carriles}
  </div>
  <p class="scroll-hint">Desliza el diagrama hacia los lados para verlo completo.</p>
  <p class="boceto-foot">Los grupos de campos del diagrama se detallan en <a href="#captura">Qué se captura y quién lo llena</a>.</p>
</section>

<section class="sub" id="boceto" aria-labelledby="h-boceto">
  <h3 class="h3c" id="h-boceto">El boceto de la Etapa 1</h3>
  ${partePrd('Bocetos')}
  <p class="intro">Boceto de baja fidelidad de la Etapa 1. Cada número explica si el elemento lo exige la norma o lo decidí yo.</p>
  <div class="stage-area">
    <ol aria-label="Etapas del flujo" class="flowstrip">
      <li><span class="fs-step" aria-current="step"><b>1. Inicio</b><span>Toca «Transferencias»</span></span><p class="fs-sys">Sistema: si viene del inicio de sesión, primero autentica</p></li>
      <li><span class="fs-step"><b>2. Captura</b><span>Ordenante, beneficiario y transferencia</span></span><p class="fs-sys">Sistema: pone la cuenta origen y resuelve la institución</p></li>
      <li><span class="fs-step"><b>3. Revisión</b><span>Siete datos; corrige o cancela</span></span><p class="fs-sys">Sistema: valida saldo, límites y seguridad; pide el factor</p></li>
      <li><span class="fs-step"><b>4. Notificación</b><span>Estado, folio y comprobante</span></span></li>
      <li class="fs-end">Termina en: <b>Abonada</b></li>
    </ol>
    <div class="phone" role="img" aria-label="Boceto de la pantalla principal de la app: saldo disponible, botón Transferencias, botón Cobrar con QR y botón Movimientos.">
      <div class="ph-bar"><span>15:23</span><span>Agregador</span></div>
      <div class="wf">
        <div class="ph-top"><b>Comercio Unicuenta</b><span class="ph-step">1 de 4</span></div>
        <div class="wf-box"><span aria-hidden="true" class="pin mia">1</span><span class="wf-k">Saldo disponible</span><span class="wf-big">$31,409.11</span><span class="wf-k mt">Cuenta •••• 9038</span></div>
        <div class="wf-btn pri"><span aria-hidden="true" class="pin norma">2</span>Transferencias</div>
        <div class="wf-btn"><span aria-hidden="true" class="pin mia">3</span>Cobrar con QR</div>
        <div class="wf-btn">Movimientos</div>
        <p class="wf-small"><span aria-hidden="true" class="pin norma">4</span>El acceso no cambia de lugar entre sesiones.</p>
      </div>
    </div>
    <div>
      <p class="annots-h" id="annots-h">Qué explica cada número</p>
      <ol aria-labelledby="annots-h" class="annots">
        <li><span aria-hidden="true" class="an-n mia">1</span><div><span class="tag mia">Decisión mía</span>El saldo va antes del botón: la decisión de transferir empieza en saber cuánto hay. La Guía lo permite; no lo obliga.<small>Control percibido, Ajzen</small></div></li>
        <li><span aria-hidden="true" class="an-n norma">2</span><div><span class="tag norma">Norma</span>El acceso dice «Transferencias», está a la vista sin desplazar y siempre en el mismo lugar.<small>Guías v1.1, Etapa 1 y principio de usabilidad</small></div></li>
        <li><span aria-hidden="true" class="an-n mia">3</span><div><span class="tag mia">Decisión mía</span>Un solo punto de entrada. La Guía permite más; varios caminos son flexibilidad para quien ya sabe y carga para quien no.<small>COGA, W3C</small></div></li>
        <li><span aria-hidden="true" class="an-n norma">4</span><div><span class="tag norma">Norma</span>Si «Transferencias» se toca en la pantalla de inicio de sesión, primero se autentica y luego pasa directo a la captura.<small>Guías v1.1, Etapa 1</small></div></li>
      </ol>
    </div>
  </div>
  ${pend('caso01-etapas-2-4', 'Bocetos de las Etapas 2 a 4 y el controlador de recorridos (siete recorridos posibles). Los tengo como diseño en tu sistema; falta el texto de cada anotación de tu caso completo.')}
</section>

<section class="sub" id="captura" aria-labelledby="h-captura">
  <h3 class="h3c" id="h-captura">Campos y reglas: qué se captura y quién lo llena</h3>
  ${partePrd('Reglas de cada campo')}
  <p class="intro">Lo que la persona escribe es carga y riesgo de error; lo que el sistema llena solo, no. Lo bloqueado no se puede editar.</p>
  <div class="matriz-wrap" role="region" aria-label="Matriz de captura, desplazable" tabindex="0">
    <table class="matriz">
      <caption class="vh">Qué datos captura la persona y cuáles llena el sistema, según si son obligatorios</caption>
      <thead><tr><th scope="col">Requisito / llenado</th><th scope="col">La persona</th><th scope="col">El sistema, editable</th><th scope="col">El sistema, bloqueado</th></tr></thead>
      <tbody>
        <tr><th scope="row">Obligatorio<small>no se envía sin él</small></th>
          <td><span class="mchip">Identificador del beneficiario</span><span class="mchip">Monto</span><span class="mchip">Confirmación en la revisión</span><span class="mchip">Factor de autenticación</span></td>
          <td><span class="mchip edit">Cuenta origen: única, se pone sola</span></td>
          <td><span class="mchip lock">Institución con CLABE o celular</span><span class="mchip lock">Folio</span><span class="mchip lock">Clave de rastreo</span><span class="mchip lock">Estampa de tiempo</span><span class="mchip lock">Vínculo al CEP</span></td></tr>
        <tr><th scope="row">Según el caso<small>depende del identificador</small></th>
          <td><span class="mchip">Nombre del beneficiario, al guardar</span></td>
          <td><span class="mchip edit">Institución con tarjeta</span></td>
          <td><span class="mchip lock">Nombre enmascarado que devuelve Dimo</span></td></tr>
        <tr><th scope="row">Opcional para la persona<small>la entidad puede completarlo</small></th>
          <td>—</td>
          <td><span class="mchip edit">Concepto del pago</span><span class="mchip edit">Referencia numérica</span></td>
          <td>—</td></tr>
      </tbody>
    </table>
  </div>
</section>

<section class="sub" id="recorridos" aria-labelledby="h-recorridos">
  <h3 class="h3c" id="h-recorridos">Casos de uso: cómo puede terminar</h3>
  ${partePrd('Casos de uso')}
  <p class="intro">Cada salida tiene su pantalla y lo que la norma exige mostrar en ella.</p>
  <div class="tabla-wrap" role="region" aria-label="Salidas del recorrido, desplazable" tabindex="0">
    <table class="tabla">
      <thead><tr><th scope="col">Salida</th><th scope="col">Cuándo</th><th scope="col">Qué ve la persona</th><th scope="col">Exige</th></tr></thead>
      <tbody>
        <tr><td>Enviada</td><td>La validación pasa y el factor de autenticación es válido.</td><td>«¡Transferencia enviada!» con el monto como dato más visible.</td><td>Estampa de tiempo, monto, concepto, cuenta origen con últimos 4 dígitos, cuenta y participante del beneficiario, beneficiario o «No disponible», referencia, clave de rastreo, folio y vínculo al CEP. <span class="tag norma">Norma</span></td></tr>
        <tr><td>En validación</td><td>La entidad necesita verificar algo más antes de enviar.</td><td>«Transferencia en validación», con la causa y el tiempo máximo.</td><td>Folio. Las Guías sugieren decir causa y tiempo máximo. <span class="tag norma">Norma</span> No ocurre en el simulador.</td></tr>
        <tr><td>Rechazada</td><td>La validación no pasa: saldo, límites, seguridad o participante no disponible.</td><td>«Transferencia rechazada» y el motivo, dicho con precisión.</td><td>Folio en todos los escenarios, p. 28. <span class="tag norma">Norma</span></td></tr>
        <tr><td>Cancelada</td><td>La persona cancela en la revisión.</td><td>Regresa al inicio y no sale dinero.</td><td>Un elemento para cancelar en la revisión. <span class="tag norma">Norma</span></td></tr>
      </tbody>
    </table>
  </div>
</section>
</section>

<section class="block capitulo" id="historias" aria-labelledby="h-hist">
  <p class="cap-k">Historias de usuario</p>
  <h2 class="h2" id="h-hist">De cada caso, una historia. De cada historia, sus criterios. De cada criterio, su prueba.</h2>
  ${partePrd('Historias de usuario')}
  <p class="intro">Con el flujo, los bocetos y los casos de uso probados, las historias casi se escriben solas: una por necesidad, ligada a su etapa. Cada criterio de aceptación dice qué caso de uso lo demuestra, y si no tiene caso, se prueba aparte. Este es el recorrido completo de un requisito.</p>
  <ol class="cadena" aria-label="Recorrido de un requisito, de la norma a la prueba">
    <li class="eslabon"><p class="esl-k"><span class="tag norma">Norma</span> ${R3.fuente}</p><p>${R3.req}</p></li>
    <li class="eslabon"><p class="esl-k">Historia · HU-03</p><p>Como <b>comerciante persona física</b> que transfiere desde la app del agregador, quiero <b>revisar los datos de mi transferencia antes de autorizarla</b>, para <b>corregir un error sin empezar de nuevo y no mandar dinero a quien no es</b>.</p></li>
    <li class="eslabon"><p class="esl-k">Criterio de aceptación · CA-03</p><p>${caConVerbos}</p></li>
    <li class="eslabon"><p class="esl-k">Caso de uso</p><p>«Corrige en la revisión»: error recuperable, prioridad <span class="m must">Must</span></p></li>
    <li class="eslabon"><p class="esl-k">Caso de prueba · CP-03</p><p>${R3.cp}</p></li>
  </ol>
  <h3 class="h3b">Una historia por etapa</h3>
  <p class="cap-p">Cada etapa es una épica. Cada historia enlaza sus criterios con la fila de la matriz donde se prueban.</p>
  <ul class="hus">
    ${tarjetasHu}
  </ul>

<section class="sub" id="trazabilidad" aria-labelledby="h-traza">
  <h3 class="h3c" id="h-traza">La matriz completa: de la norma a la prueba</h3>
  <p class="intro">Así bajo un requisito regulatorio a algo que un equipo puede construir y probar: cada fila va de la fuente oficial al requisito, del requisito a su criterio de aceptación y del criterio al caso de prueba. Los datos de prueba son ficticios, en pesos mexicanos y con la cuenta siempre enmascarada.</p>
  <div class="tabla-wrap" role="region" aria-label="Matriz de trazabilidad, desplazable" tabindex="0">
    <table class="tabla traza">
      <caption>Matriz de trazabilidad: fuente, requisito, criterio de aceptación y caso de prueba</caption>
      <thead><tr><th scope="col">Fuente oficial</th><th scope="col">Requisito</th><th scope="col">Criterio de aceptación</th><th scope="col">Caso de prueba</th></tr></thead>
      <tbody>
${filasTraza}
      </tbody>
    </table>
  </div>
  <p class="sim-note">Páginas verificadas el ${conf('guias-verificacion-2', '16 de noviembre de 2026')} donde se indican. Las filas sin página se verifican contra el texto oficial antes de publicar.</p>
  ${pend('caso01-prd', 'El PRD completo como documento propio, con tu plantilla: métricas de éxito, decisiones y validaciones abiertas, y los casos de prueba de HU-01, HU-02 y HU-04. La estructura de este caso ya la sigue.')}
  ${pend('caso01-condusef-cnbv', 'Mapear las disposiciones de CONDUSEF y de la CNBV que apliquen a este flujo, con artículo exacto y fecha de verificación. No cito artículos que no haya leído en la fuente.')}
  ${pend('caso01-demo', 'Demo funcional con base de datos ficticia: beneficiarios precargados, montos en pesos mexicanos y las pruebas automáticas de esta matriz corriendo en cada cambio. No pide ni guarda datos reales.')}
</section>
</section>

<section class="block capitulo" id="datos" aria-labelledby="h-datos">
  <p class="cap-k">Los datos</p>
  <h2 class="h2" id="h-datos">Lo que dijeron los datos</h2>
  <div class="hallazgo">
    <h3>La revisión atrapa errores, pero solo donde hay algo que atrapar</h3>
    <p class="barras-h" id="b1">Corrige algo en la revisión</p>
    <div class="barras" role="list" aria-labelledby="b1">
      <div class="barra" role="listitem"><span>Tecleó la cuenta (110)</span><span class="track" aria-hidden="true"><span class="fill w-77-5"></span></span><span class="v">15.5 %</span></div>
      <div class="barra" role="listitem"><span>Eligió un guardado (560)</span><span class="track" aria-hidden="true"><span class="fill w-18"></span></span><span class="v">3.6 %</span></div>
    </div>
    <p class="barras-h" id="b2">Cancela o abandona ahí mismo</p>
    <div class="barras" role="list" aria-labelledby="b2">
      <div class="barra" role="listitem"><span>Tecleó la cuenta</span><span class="track" aria-hidden="true"><span class="fill warm w-41"></span></span><span class="v">8.2 %</span></div>
      <div class="barra" role="listitem"><span>Eligió un guardado</span><span class="track" aria-hidden="true"><span class="fill warm w-10"></span></span><span class="v">2.0 %</span></div>
    </div>
    <div class="prose">
      <p>La norma obliga a una pantalla de revisión antes de que el dinero salga. La pregunta no es si existe, sino si alguien la lee. Quien tecleó la cuenta la mira 19 segundos (mediana) y corrige más de cuatro veces más seguido que quien eligió un guardado, que la mira 7. Es un seguro que se activa justo donde está el riesgo.</p>
      <p>El concepto es lo más corregido (15 de 37), luego el monto (14) y luego la cuenta (8). Ocho veces en 19 meses alguien estuvo a un toque de mandar dinero a la cuenta equivocada y lo vio en esa pantalla. Eso es lo que la norma compró.</p>
      <p><span class="tag sim">Hipótesis modelada</span> El tiempo de lectura lo programé yo en el generador: depende del método de captura y del monto. Sirve para enseñar cómo se haría el análisis, no prueba conducta real.</p>
    </div>
  </div>
</section>

<section class="block capitulo" id="norma-decision" aria-labelledby="h-nd">
  <p class="cap-k">La decisión</p>
  <h2 class="h2" id="h-nd">Norma contra decisión mía</h2>
  <p class="intro">Etapa por etapa, lo que exige el texto y lo que decidí yo.</p>
  <div class="tabla-wrap" role="region" aria-label="Norma contra decisión mía, desplazable" tabindex="0">
    <table class="tabla">
      <thead><tr><th scope="col">Etapa</th><th scope="col"><span class="tag norma">Norma</span></th><th scope="col"><span class="tag mia">Decisión mía</span></th></tr></thead>
      <tbody>
        <tr><td>1. Inicio</td><td>«Transferencias» en el inicio de sesión y en la pantalla principal, siempre en el mismo lugar.</td><td>Un solo punto de entrada y el saldo antes del botón.</td></tr>
        <tr><td>2. Captura</td><td>Cuatro vías para el beneficiario: teclear, guardados, contactos y QR.</td><td>Ofrecer CLABE si el celular no está en Dimo.</td></tr>
        <tr><td>3. Revisión</td><td>Siete datos con su rótulo literal; corregir sin reiniciar; un elemento para cancelar.</td><td>El aviso de nombre no validado completo solo con beneficiarios nuevos.</td></tr>
        <tr><td>4. Notificación</td><td>Folio en todos los estados; el monto como dato más visible.</td><td>Decir que el CEP todavía no existe en lugar de mostrar un vínculo roto.</td></tr>
      </tbody>
    </table>
  </div>
  <h3 class="h3b">Prioridades de la pantalla de revisión</h3>
  <ul class="moscow">
    <li><span class="m must">Must</span><span>Los siete datos de la revisión con su rótulo y la posibilidad de corregir sin reiniciar. Eso sí es «deberá».</span></li>
    <li><span class="m should">Should</span><span>Aviso completo la primera vez que se usa un beneficiario y una marca discreta en las siguientes.</span></li>
    <li><span class="m could">Could</span><span>Mostrar el nombre validado cuando el canal lo devuelve, como Dimo con celular, y reservar el aviso para lo demás.</span></li>
    <li><span class="m wont">Won't</span><span>Un banner rojo en cada revisión «por si acaso».</span></li>
  </ul>
</section>

<section class="block capitulo" id="impacto" aria-labelledby="h-impacto">
  <p class="cap-k">El impacto</p>
  <h2 class="h2" id="h-impacto">Impacto y qué haría distinto</h2>
  <div class="impacto">
    <div><h3>Lo que el sistema ya verifica</h3><p>Dos requisitos se volvieron reglas del motor: toda transferencia entre instituciones lleva clave de rastreo y ninguna sale sin la revisión de la Etapa 3. Corren después de cada día generado; el 23 de septiembre de 2026 pasaron 19 de 19 reglas.</p></div>
    <div><h3>El modelo de datos que la pantalla obligó a cambiar</h3><p>La mitad de los campos que la Etapa 4 obliga a mostrar no tenía dónde vivir. El diccionario de eventos pasó a la versión 1.3.0 con cinco eventos y nueve catálogos nuevos. Dos campos salieron de construir la pantalla, no de leer el requisito.</p></div>
    <div><h3>Lo que mediría con personas</h3><p>Una prueba moderada con 5 a 8 comerciantes persona física, con un beneficiario sembrado con error: tasa de detección en la revisión, tiempo frente a la pantalla, abandono y comprensión del aviso.</p></div>
  </div>
  ${pend('repo-motor', 'Enlace al repositorio del motor de simulación y a su diccionario de eventos. Dime su nombre para enlazarlo.')}
  <ol class="distinto">
    <li><b>Leer el alcance antes que los requisitos.</b> Empecé diseñando para el tarjetahabiente y la norma no lo cubre en ese movimiento. La sección de alcance de las Guías me habría ahorrado ese desvío.</li>
    <li><b>Separar «podrá» de «deberá» desde el primer borrador.</b> Al principio traté el aviso de nombre no validado como obligatorio; la versión 1.1 dice «podrá». La regla de honestidad de este caso es la que me obligó a corregirlo.</li>
    <li><b>Probar con personas antes que con el generador.</b> El tiempo de lectura salió de un modelo que yo mismo programé. El dato confirma lo que escribí.</li>
    <li><b>Prototipar la Etapa 1 con datos.</b> Decidí auditarla con capturas de pantalla porque es puro requisito de ubicación. Puede ser pereza disfrazada de criterio.</li>
  </ol>
</section>

<section class="block capitulo" id="riesgo" aria-labelledby="h-riesgo">
  <p class="cap-k">Apéndice</p>
  <h2 class="h2" id="h-riesgo">Riesgo regulatorio</h2>
  <p class="quote">«podrá señalarse que el nombre no es validado por la Entidad»<small>Guías v1.1, revisión de usuario, p. 25</small></p>
  <div class="callout riesgo"><p><b>⚠ Lo que no verifiqué.</b> No busqué el régimen sancionatorio aplicable a estas Guías ni criterios de supervisión publicados para el 14 de diciembre. Decir «esto se multa» sin haber leído la sanción es exactamente el tipo de afirmación que este caso existe para no hacer. Lo verificable: la obligación existe, tiene fecha y el documento se versiona.</p></div>
  <div class="callout"><p><b>Por qué es una simulación.</b> Este caso no es un producto financiero ni usa información de ningún empleador. Un flujo de transferencias real exige autorización, socios y controles que un portafolio no tiene. Por eso todo corre sobre un agregador ficticio y datos simulados, y la demo nunca pide una cuenta, una tarjeta o un nombre reales.</p></div>
</section>

<section class="block capitulo" id="convenciones" aria-labelledby="h-conv">
  <p class="cap-k">Apéndice</p>
  <h2 class="h2" id="h-conv">Convenciones y fuentes</h2>
  <details class="conv">
    <summary>Cómo leer este caso</summary>
    <table class="conv-t">
      <caption class="vh">Convenciones del caso</caption>
      <tbody>
        <tr><td><span class="tag norma">Norma</span></td><td>Está en el texto de las Guías v1.1 de Banco de México. Lleva página cuando la verifiqué.</td></tr>
        <tr><td><span class="tag mia">Decisión mía</span></td><td>Interpretación de diseño: la norma no la pide y no la prohíbe.</td></tr>
        <tr><td><span class="tag dato">Dato</span> <span class="tag sim">Dato simulado</span></td><td>Sale del motor del Agregador Bancario. Dirección, no prueba.</td></tr>
        <tr><td><span class="m must">Must</span> <span class="m should">Should</span> <span class="m could">Could</span></td><td>Prioridad MoSCoW para implementar.</td></tr>
        <tr><td>R, CA y CP</td><td>Requisito, criterio de aceptación y caso de prueba. Comparten número: R-03 se verifica con CA-03 y CP-03.</td></tr>
        <tr><td>Rectángulo, rombo, círculo</td><td>Paso de una persona, decisión con salidas Sí o No, y salida del recorrido. El borde punteado indica que el paso solo ocurre en ciertos casos.</td></tr>
        <tr><td>Rectángulo azul</td><td>Paso del sistema, sin intervención de una persona.</td></tr>
        <tr><td>Número sobre el boceto</td><td>Anotación: verde si es norma, cobre si es decisión mía, azul si es dato.</td></tr>
        <tr><td>Cifras y fechas</td><td>Coma para miles y punto decimal; fechas largas en español. La CLABE siempre aparece enmascarada.</td></tr>
      </tbody>
    </table>
  </details>
  <h3 class="h3b">Fuentes</h3>
  <ol class="fuentes">
    <li>Banco de México. ${conf('guias-titulo', '«Guías para la homologación de la experiencia de usuario en transferencias electrónicas de fondos a través de dispositivos móviles», versión 1.1, 28 de agosto de 2026')}. Obligatorias desde el 14 de diciembre de 2026.</li>
    <li>Banco de México. Circular 9/2026, que modifica la Circular 14/2017 (participantes del SPEI). <a href="https://dof.gob.mx/nota_detalle.php?codigo=5790862&amp;fecha=17/06/2026">Diario Oficial de la Federación, 17 de junio de 2026</a>.</li>
    <li>Banco de México. Circular 10/2026, que modifica la Circular 3/2012 (instituciones de crédito). <a href="https://dof.gob.mx/nota_detalle.php?codigo=5790863&amp;fecha=17/06/2026">Diario Oficial de la Federación, 17 de junio de 2026</a>. Ambas definen las Guías y dan hasta el 14 de diciembre de 2026 para cumplirlas; verificado en el DOF el 4 de diciembre de 2026.</li>
    <li>W3C. <a href="https://www.w3.org/TR/coga-usable/">Making Content Usable for People with Cognitive and Learning Disabilities</a> (COGA).</li>
    <li>Ajzen, I. (1991). The theory of planned behavior. <i>Organizational Behavior and Human Decision Processes</i>, 50(2), 179–211.</li>
  </ol>
  ${pend('guias-url', 'Enlace oficial de Banco de México al documento de las Guías v1.1. Lo confirmo contra el sitio de Banxico antes de publicar.')}
  ${avisoSimulacion}
</section>
</div>
</div>
</div>`;

export default () => ({
  path: '/portfolio/guias-banxico/',
  lectura: true,
  title: `Caso 00: ${CASOS['00'].titulo}`,
  description: 'Caso de portafolio con datos simulados: flujo de transferencias móviles conforme a las Guías de Banco de México, con trazabilidad de la norma al requisito, al criterio de aceptación y al caso de prueba.',
  body,
});
