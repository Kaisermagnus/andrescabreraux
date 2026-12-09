import { conf } from '../components.mjs';
import { CASOS, hechosEtiquetas, encabezadoPagina, indiceCaso } from '../casos.mjs';

// Caso 04: primera retrospectiva del bloque «Casos anteriores» (Andrés, 9 de diciembre de 2026).
// Fuentes: sus portafolios «UXR Portfolio» y «UR Portfolio», y su CV (Kubik Interactive, calculadora por frecuencia).
// La financiera va sin nombre, sin logos, sin pantallas y sin sus cifras de conversión ni de aprobación.

const METODOS = [
  ['Benchmark', 'Competencia directa', 'Qué compara la gente antes de pedir un préstamo en línea, para entender sus respuestas en las entrevistas.'],
  ['Scope Canvas', 'Equipo de nueve perfiles: desarrollo, SEO y anuncios, diseño, contenido, comunidad y cuentas clave', 'Que todos persiguieran la misma meta: solicitudes completadas.'],
  ['Entrevistas', 'Personas que ya habían pedido un préstamo en línea', 'Qué revisan primero, qué necesitan y qué les da miedo al pedir un crédito.'],
  ['Card sorting', '15 personas', 'Qué contenido esperan ver, en qué orden y qué se resuelve en preguntas frecuentes.'],
  ['Wireframes', 'Primero en papel, luego escritorio y celular', 'Llevar el orden del card sorting a una pantalla, con el diagrama de flujo del registro.'],
  ['Pruebas de usabilidad', '3 rondas de 5 personas', 'Dónde harían clic para empezar la solicitud o buscar otra cosa.'],
];

const HOY = [
  ['El CAT junto a cada monto y plazo de la calculadora, no al pie.', 'La publicidad de un crédito al que aplica el CAT debe incluirlo, resaltado de forma clara, notoria e indubitable, en los términos de las disposiciones de CONDUSEF.', 'LTOSF, art. 15'],
  ['El pago calculado se anuncia al lector de pantalla cada vez que cambia.', 'Quien no ve la pantalla también necesita hacer la cuenta.', 'WCAG 2.1, criterio 4.1.3'],
  ['Etiqueta y ayuda visibles en cada campo, sin depender del texto de ejemplo.', 'El texto de ejemplo desaparece en cuanto la persona escribe.', 'WCAG 2.1, criterio 3.3.2'],
  ['Un paso por pantalla, el avance guardado y cuánto falta.', 'Proteger el avance de la persona pase lo que pase.', 'COGA del W3C'],
  ['Antes de pedir documentos, decir qué se valida y para qué.', 'Da percepción de control. Se habla de validar identidad e ingresos, sin prometer cumplimiento de PLD.', 'Criterio propio'],
  ['Aviso de privacidad antes del primer dato personal, y solo los datos necesarios.', 'Ingresos e identidad son datos que la persona cuida.', 'LFPDPPP de 2025'],
  ['El embudo medido paso a paso.', 'Saber en qué paso se pierde la gente y por qué, no solo cuántos terminan.', 'Criterio propio'],
];

const TOC = [
  ['resumen', 'Resumen'],
  ['reto', 'El reto'],
  ['investigacion', 'Cómo investigué'],
  ['hallazgos', 'Qué encontré'],
  ['aprendi', 'Qué aprendí'],
  ['hoy', 'Si lo hiciera hoy'],
  ['fuentes', 'Fuentes'],
];

const body = `
<div class="wrap">
<a class="back" href="/portfolio/">Volver al portfolio</a>
<header class="case-head">
  ${encabezadoPagina('04')}
  <h1 class="display">${CASOS['04'].titulo}</h1>
  <p class="dek">Retrospectiva de 2018. El sitio de una financiera de crédito personal no era el camino para pedir un préstamo. Lo investigué, lo ordené alrededor de la calculadora y lo probé en tres rondas cortas con el equipo de desarrollo.</p>
  <dl class="facts">
    ${hechosEtiquetas('04')}
    <div><dt>Tipo de caso</dt><dd>Retrospectiva de un proyecto real</dd></div>
    <div><dt>Año</dt><dd>2018</dd></div>
    <div><dt>Dónde</dt><dd>Kubik Interactive, como agencia</dd></div>
    <div><dt>Cliente</dt><dd>Una financiera de crédito personal en Guadalajara</dd></div>
    <div><dt>Mi rol</dt><dd>Research, arquitectura de información, flujo de registro y wireframes</dd></div>
  </dl>
</header>

<div class="case-body">
  ${indiceCaso(TOC)}
<div class="case-main">

<section class="block" id="resumen" aria-labelledby="h-resumen">
  <h2 class="h2" id="h-resumen">Resumen</h2>
  <div class="resumen">
    <div><h3>El problema</h3><p>La financiera quería que su sitio fuera la vía principal para pedir un préstamo. Las personas no encontraban los requisitos, no sabían cuánto podían pedir ni en cuánto tiempo pagar, y se iban antes de empezar.</p></div>
    <div><h3>Lo que hice</h3><p>Alineé a un equipo de nueve perfiles con un Scope Canvas, investigué con benchmark, entrevistas y card sorting, diseñé el flujo de registro y probé los wireframes de escritorio y celular en tres rondas de cinco personas.</p></div>
    <div><h3>Lo que encontré</h3><p>Quien llega quiere saber cuánto le prestan y cuánto va a pagar antes de leer cualquier otra cosa. Casi todas las solicitudes llegaban desde el celular, y la mayoría de las personas iba directo a la calculadora.</p></div>
    <div><h3>Lo que decidí</h3><p>La calculadora arriba, el formulario junto a ella y los requisitos como apoyo, no como barrera. En la segunda versión, un registro en cuatro pasos con el estado de la solicitud a la vista y validaciones para frenar solicitudes que no se podían aprobar.</p></div>
  </div>
  <div class="callout"><p><b>Regla de esta retrospectiva.</b> Cuento el proceso y lo que aprendí. No muestro pantallas, logos ni cifras de la financiera. La última sección, «Si lo hiciera hoy», es una propuesta mía, no lo que se hizo entonces.</p></div>
</section>

<section class="block" id="reto" aria-labelledby="h-reto">
  <h2 class="h2" id="h-reto">Un sitio que no era el camino para pedir un préstamo</h2>
  <div class="prose">
    <p>En el verano de 2018, el sitio de la financiera no generaba solicitudes: la gente llegaba y no encontraba lo que buscaba. Había tres problemas claros.</p>
    <ul>
      <li>No encontraban los requisitos ni el proceso para pedir el crédito.</li>
      <li>No sabían cuánto podían pedir ni en cuántos plazos pagarían.</li>
      <li>El sitio no era la vía principal de solicitudes, aunque el negocio lo necesitaba así.</li>
    </ul>
    <p>El público eran personas adultas sin historial crediticio que necesitaban montos pequeños, muchas para empezar un negocio. El indicador que mandó sobre los demás fue uno: solicitudes completadas.</p>
  </div>
</section>

<section class="block" id="investigacion" aria-labelledby="h-inv">
  <h2 class="h2" id="h-inv">Primero el mercado, luego las personas, luego la prueba</h2>
  <p class="intro">Cada método contestó una pregunta distinta y alimentó al siguiente.</p>
  <div class="tabla-wrap" role="region" aria-label="Métodos del caso, desplazable" tabindex="0">
    <table class="tabla">
      <thead><tr><th scope="col">Método</th><th scope="col">Con quién</th><th scope="col">Qué quería saber</th></tr></thead>
      <tbody>
        ${METODOS.map(([m, q, p]) => `<tr><td>${m}</td><td>${q}</td><td>${p}</td></tr>`).join('\n        ')}
      </tbody>
    </table>
  </div>
  <div class="prose">
    <p><b>Por qué tres rondas de cinco y no una de quince.</b> Cinco personas encuentran la mayoría de los problemas de una interfaz, y rinde más repartir las sesiones en varias rondas pequeñas que gastarlas en una grande (Nielsen, 2000). Cada ronda dejaba tareas en el backlog del siguiente sprint; desarrollo las corregía y la ronda siguiente probaba la versión nueva.</p>
  </div>
</section>

<section class="block" id="hallazgos" aria-labelledby="h-hall">
  <h2 class="h2" id="h-hall">La calculadora es la puerta de entrada</h2>
  <p class="intro">Tres hallazgos ordenaron todo el sitio. Ninguno necesita una cifra del cliente para entenderse.</p>
  <div class="prose">
    <ol>
      <li><b>La primera pregunta es cuánto me prestan y cuánto pago.</b> Antes que los requisitos, la gente quiere hacer la cuenta.</li>
      <li><b>El celular manda.</b> Casi todas las visitas y solicitudes llegaban desde el celular, así que el diseño empezó por ahí.</li>
      <li><b>Los requisitos importan, pero después.</b> La mayoría iba directo a la calculadora y al formulario; quien bajaba a leer el proceso volvía a subir para llenar la solicitud.</li>
    </ol>
  </div>
  <h3 class="h3b">Primera versión: el sitio</h3>
  <div class="prose">
    <p>La calculadora quedó arriba, con el pago según la frecuencia que elige la persona, semanal o quincenal, y el formulario junto a ella. Los requisitos y el proceso bajaron como apoyo, en el orden que eligieron las personas en el card sorting, y lo que no era decisivo pasó a preguntas frecuentes. Junto a la calculadora ya se mostraban la tasa y el CAT promedio.</p>
    <p>Después del lanzamiento ajusté el embudo de solicitud con SEO, SEM y pruebas A/B. ${conf('caso04-google', 'El sitio llegó a los primeros 10 resultados de Google con varias palabras clave.')}</p>
  </div>
  <h3 class="h3b">Segunda versión: la línea de crédito</h3>
  <div class="prose">
    <p>Con lo aprendido en el sitio diseñamos el producto siguiente, una línea de crédito con tarjeta. Entonces llegó un gerente de ventas con experiencia en crédito personal y cambió la conversación: además de facilitar, había que filtrar.</p>
    <ul>
      <li>Registro con correo y contraseña, y el resto de los datos en cuatro pasos de 5 a 10 minutos.</li>
      <li>El estado de la solicitud, a la vista al terminar.</li>
      <li>Validaciones que redujeron las solicitudes de quien no podía comprobar ingresos, daba datos falsos o pedía varias veces al mismo tiempo.</li>
    </ul>
  </div>
</section>

<section class="block" id="aprendi" aria-labelledby="h-apr">
  <h2 class="h2" id="h-apr">Una solicitud fácil no siempre es una buena solicitud</h2>
  <div class="prose">
    <ul>
      <li>${conf('caso04-aprendizaje-friccion', '<b>En crédito, la fricción correcta protege a las dos partes.</b> Una solicitud que no se puede aprobar le cuesta tiempo a la persona y dinero a la financiera. Facilitar y filtrar son parte del mismo diseño.')}</li>
      <li>${conf('caso04-aprendizaje-riesgo', '<b>El conocimiento de riesgo llegó tarde.</b> Hoy invitaría a riesgo y cobranza al Scope Canvas desde el primer día, no después de la primera versión.')}</li>
      <li>${conf('caso04-aprendizaje-2018', '<b>Lo que ya pensaba en 2018 sigue en pie.</b> En aquel portafolio escribí dos principios: dar a las personas la sensación de control y proteger su avance pase lo que pase. Hoy son la base de cómo diseño flujos de pago.')}</li>
    </ul>
  </div>
</section>

<section class="block" id="hoy" aria-labelledby="h-hoy">
  <h2 class="h2" id="h-hoy">Si lo hiciera hoy: la misma calculadora, con la norma vigente encima</h2>
  <p class="intro">Propuesta mía, no lo que se hizo en 2018. Si se vuelve demo, usará una financiera ficticia, montos en pesos mexicanos y un CAT de ejemplo, todo con la etiqueta «Simulación».</p>
  <div class="tabla-wrap" role="region" aria-label="Decisiones que tomaría hoy, desplazable" tabindex="0">
    <table class="tabla">
      <thead><tr><th scope="col">Decisión</th><th scope="col">Por qué</th><th scope="col">Fuente</th></tr></thead>
      <tbody>
        ${HOY.map(([d, p, f]) => `<tr><td>${d}</td><td>${p}</td><td>${f}</td></tr>`).join('\n        ')}
      </tbody>
    </table>
  </div>
  <p class="sim-note">A la financiera la llamo así, financiera de crédito personal, y no «fintech»: es el nombre que corresponde a lo que hace.</p>
</section>

<section class="block" id="fuentes" aria-labelledby="h-fuentes">
  <h2 class="h2" id="h-fuentes">Fuentes</h2>
  <ol class="fuentes">
    <li>Nielsen, J. <a href="https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/">Why You Only Need to Test with 5 Users</a>. Nielsen Norman Group, 18 de marzo de 2000.</li>
    <li>Ley para la Transparencia y Ordenamiento de los Servicios Financieros, artículos 8 y 15. <a href="https://www.diputados.gob.mx/LeyesBiblio/pdf/LTOSF.pdf">Texto vigente en la Cámara de Diputados</a>, última reforma publicada en el Diario Oficial de la Federación el 14 de noviembre de 2025; verificado el 9 de diciembre de 2026.</li>
    <li>W3C. <a href="https://www.w3.org/TR/WCAG21/">Web Content Accessibility Guidelines (WCAG) 2.1</a>, criterios 3.3.2 y 4.1.3.</li>
    <li>W3C. <a href="https://www.w3.org/TR/coga-usable/">Making Content Usable for People with Cognitive and Learning Disabilities</a> (COGA).</li>
    <li><a href="https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf">Ley Federal de Protección de Datos Personales en Posesión de los Particulares</a>, Cámara de Diputados.</li>
  </ol>
</section>
</div>
</div>
</div>`;

export default () => ({
  path: '/portfolio/credito-personal/',
  lectura: true,
  title: `Caso 04: ${CASOS['04'].titulo}`,
  description: 'Retrospectiva de 2018: research, arquitectura de información y pruebas de usabilidad para el sitio de una financiera de crédito personal, y lo que haría hoy con la norma vigente.',
  body,
});
