import { tarjetaCaso, filaCaso, leyendaAlcances, anatomiaPrd } from '../casos.mjs';

const body = `
<div class="wrap">
<header class="page-head">
  <h1 class="display">Portfolio</h1>
  <p class="dek">Casos de producto de punta a punta en pagos: de la norma y la investigación al requisito, del requisito a la prueba y de la prueba al código. Cada caso de pagos es una propuesta mía sobre un agregador ficticio con datos simulados: no muestro pantallas del producto de mi empleador. Los casos anteriores cuentan proyectos reales como retrospectiva.</p>
</header>

<section aria-labelledby="h-casos" class="sec" id="casos">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-casos">Casos</h2><p class="sec-bajada">Uno a fondo, uno sobre este mismo sitio y dos en preparación: terminal MPOS y cooperativa de consumo.</p></hgroup>
  <div class="casos-lista">
    ${tarjetaCaso('00')}
    ${tarjetaCaso('01')}
    <div class="proximos">
      <p class="lead-label">Próximos casos</p>
      ${filaCaso('02')}
      ${filaCaso('03')}
    </div>
    ${leyendaAlcances()}
  </div>
</section>

<section aria-labelledby="h-anteriores" class="sec" id="anteriores">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-anteriores">Casos anteriores</h2><p class="sec-bajada">Proyectos reales de otras etapas de mi carrera, contados como retrospectiva: proceso y aprendizaje, sin pantallas, logos ni cifras de los clientes.</p></hgroup>
  <div class="casos-lista">
    ${filaCaso('04')}
  </div>
</section>

<section aria-labelledby="h-prd" class="sec" id="prd">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-prd">Qué incluye mi PRD</h2><p class="sec-bajada">Un documento, seis lectores: cada parte dice a quién le sirve más.</p></hgroup>
  <div>
    <p class="marco-intro">En los casos de pagos, el entregable es un PRD. Empieza en una página para Negocio y termina en tareas que el equipo puede tomar: en medio están el flujo, las historias de usuario, los bocetos, los casos de uso y todas las reglas que Desarrollo necesita para no adivinar.</p>
    ${anatomiaPrd()}
  </div>
</section>

<section aria-labelledby="h-punta" class="sec" id="punta-a-punta">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-punta">De punta a punta</h2><p class="sec-bajada">Qué entrego en cada caso y en qué estado está el Caso 00.</p></hgroup>
  <div>
  <div class="tabla-wrap" role="region" aria-label="Entregables por caso, desplazable" tabindex="0">
    <table class="tabla">
      <thead><tr><th scope="col">Entregable</th><th scope="col">Qué demuestra</th><th scope="col">Caso 00</th></tr></thead>
      <tbody>
        <tr><td>Lectura de la norma</td><td>Requisitos tomados de la fuente oficial, con página y fecha de verificación.</td><td><span class="estado hecho">Hecho</span></td></tr>
        <tr><td>Research</td><td>Preguntas, método y hallazgos, separados de las decisiones.</td><td><span class="estado hecho">Hecho</span></td></tr>
        <tr><td>PRD: resumen ejecutivo</td><td>Cinco preguntas, seis lectores, alcance con MoSCoW y lo que queda fuera.</td><td><span class="estado curso">Muestra</span></td></tr>
        <tr><td>PRD: diagramas de flujo</td><td>Quién actúa, qué decide y qué ve en cada etapa.</td><td><span class="estado curso">Etapa 1</span></td></tr>
        <tr><td>PRD: historias de usuario</td><td>Qué necesita cada persona, con los criterios de aceptación que dicen cuándo queda resuelto.</td><td><span class="estado curso">Muestra</span></td></tr>
        <tr><td>PRD: bocetos</td><td>La pantalla de cada paso, con lo que exige la norma y lo que decidí anotado encima.</td><td><span class="estado curso">Etapa 1</span></td></tr>
        <tr><td>PRD: casos de uso</td><td>Cada forma en que puede terminar el recorrido: la base de los casos de prueba.</td><td><span class="estado curso">Muestra</span></td></tr>
        <tr><td>PRD: reglas de cada campo y del sistema</td><td>Lo que Desarrollo necesita para no adivinar: qué acepta cada campo y qué decide el sistema.</td><td><span class="estado curso">Muestra</span></td></tr>
        <tr><td>PRD: pantallas a Figma, épicas y tareas a Jira</td><td>El PRD convertido en el punto de partida de UI Designer y en trabajo que el equipo puede tomar.</td><td><span class="estado pend-e">Pendiente</span></td></tr>
        <tr><td>Matriz de trazabilidad</td><td>Fuente oficial, requisito, criterio y caso de prueba en una fila.</td><td><span class="estado curso">Muestra</span></td></tr>
        <tr><td>Modelo de datos y simulación</td><td>670 transferencias en 19 meses, reproducibles, con reglas que el sistema verifica.</td><td><span class="estado curso">Falta enlazar</span></td></tr>
        <tr><td>Demo funcional</td><td>El flujo funcionando con base de datos ficticia y pesos mexicanos.</td><td><span class="estado pend-e">Pendiente</span></td></tr>
        <tr><td>Pruebas automáticas</td><td>Los casos de prueba de la matriz corriendo en cada cambio.</td><td><span class="estado pend-e">Pendiente</span></td></tr>
      </tbody>
    </table>
  </div>
  <p class="sim-note">Los casos de pagos son propuestas de autor: ninguno muestra vistas de un producto real, ofrece u opera servicios financieros o usa información de un empleador. Las referencias regulatorias son reales; las instituciones, los clientes y las cifras no. Los casos anteriores son retrospectivas de proyectos reales, sin pantallas, logos ni cifras de clientes.</p>
  </div>
</section>
</div>`;

export default () => ({
  path: '/portfolio/',
  title: 'Portfolio',
  description: 'Casos de producto de punta a punta en pagos y servicios financieros en México, con datos simulados y trazabilidad de la norma a la prueba, y retrospectivas de proyectos anteriores.',
  body,
});
