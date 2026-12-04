import { etiquetas, leyendaAlcances } from '../casos.mjs';

const body = `
<div class="wrap">
<header class="page-head">
  <h1 class="display">Portfolio</h1>
  <p class="dek">Casos de producto de punta a punta en pagos: de la norma y la investigación al requisito, del requisito a la prueba y de la prueba al código. Cada caso es una propuesta mía sobre un agregador ficticio con datos simulados: no muestro pantallas del producto de mi empleador.</p>
</header>

<section aria-labelledby="h-casos" class="sec" id="casos">
  <h2 class="sec-label" id="h-casos">Casos<small>Uno a fondo, uno sobre este mismo sitio y dos en preparación.</small></h2>
  <div class="casos-lista">
    <a class="caso-feature" href="/portfolio/guias-banxico/">
      <p class="caso-n">Caso 01 · Propuesta de autor con datos simulados</p>
      ${etiquetas('01')}
      <h3 class="caso-t">El flujo que la norma obliga</h3>
      <p class="caso-d">Rediseño del flujo de transferencias móviles conforme a las Guías de Banco de México, obligatorias el 14 de diciembre de 2026. Cada requisito rastreado de su fuente oficial a su criterio de aceptación y a su caso de prueba.</p>
      <ol aria-label="Etapas de la norma" class="etapas"><li>Inicio</li><li>Captura</li><li>Revisión</li><li>Notificación</li></ol>
      <ul class="chips"><li class="chip">Research</li><li class="chip">Flujo y boceto</li><li class="chip">Trazabilidad</li><li class="chip">Cumplimiento</li></ul>
      <span class="caso-cta">Leer el caso</span>
    </a>
    <a class="caso-feature" href="/portfolio/este-sitio/">
      <p class="caso-n">Caso 00 · En curso</p>
      ${etiquetas('00')}
      <h3 class="caso-t">Este sitio, de la entrevista a producción</h3>
      <p class="caso-d">La evidencia técnica de mi titular: research, diseño, código, pruebas, despliegue y seguridad, cada fase con su comprobante público en el repositorio.</p>
      <ul class="chips"><li class="chip">Sistema de diseño</li><li class="chip">Código</li><li class="chip">Pruebas automáticas</li><li class="chip">Seguridad</li></ul>
      <span class="caso-cta">Ver cómo se construye</span>
    </a>
    <div class="proximos">
      <p class="lead-label">En preparación</p>
      <div class="proximo">
        <p class="caso-n">Caso 02</p>
        ${etiquetas('02')}
        <h3>Del «no reconozco este cargo» a la resolución</h3>
        <p>Un cargo no reconocido recorrido por las tres superficies: tarjetahabiente, comercio y operación. Dos relojes, dos cobros provisionales y un agregador cargando el riesgo en medio.</p>
      </div>
      <div class="proximo">
        <p class="caso-n">Caso 03</p>
        ${etiquetas('03')}
        <h3>Por qué el comercio no confía en su depósito</h3>
        <p>Conciliación: explicar un depósito al centavo, con fines de semana, devoluciones y contracargos que llegan después del corte.</p>
      </div>
    </div>
    ${leyendaAlcances()}
  </div>
</section>

<section aria-labelledby="h-punta" class="sec" id="punta-a-punta">
  <h2 class="sec-label" id="h-punta">De punta a punta<small>Qué entrego en cada caso y en qué estado está el Caso 01.</small></h2>
  <div class="tabla-wrap" role="region" aria-label="Entregables por caso, desplazable" tabindex="0">
    <table class="tabla">
      <thead><tr><th scope="col">Entregable</th><th scope="col">Qué demuestra</th><th scope="col">Caso 01</th></tr></thead>
      <tbody>
        <tr><td>Lectura de la norma</td><td>Requisitos tomados de la fuente oficial, con página y fecha de verificación.</td><td><span class="estado hecho">Hecho</span></td></tr>
        <tr><td>Research</td><td>Preguntas, método y hallazgos, separados de las decisiones.</td><td><span class="estado hecho">Hecho</span></td></tr>
        <tr><td>PRD</td><td>Cinco preguntas, seis lectores, alcance con MoSCoW y lo que queda fuera.</td><td><span class="estado curso">Muestra</span></td></tr>
        <tr><td>Laboratorio</td><td>El flujo funcionando antes de escribir historias: quién actúa, qué ve y qué debe pasar en cada caso.</td><td><span class="estado curso">Muestra</span></td></tr>
        <tr><td>Historias de usuario y criterios de aceptación</td><td>Cada requisito convertido en algo que un equipo puede construir.</td><td><span class="estado curso">Muestra</span></td></tr>
        <tr><td>Matriz de trazabilidad</td><td>Fuente oficial, requisito, criterio y caso de prueba en una fila.</td><td><span class="estado curso">Muestra</span></td></tr>
        <tr><td>Flujo, carriles y boceto</td><td>Quién actúa, qué decide y qué ve en cada etapa.</td><td><span class="estado curso">Etapa 1</span></td></tr>
        <tr><td>Modelo de datos y simulación</td><td>670 transferencias en 19 meses, reproducibles, con reglas que el sistema verifica.</td><td><span class="estado curso">Falta enlazar</span></td></tr>
        <tr><td>Demo funcional</td><td>El flujo funcionando con base de datos ficticia y pesos mexicanos.</td><td><span class="estado pend-e">Pendiente</span></td></tr>
        <tr><td>Pruebas automáticas</td><td>Los casos de prueba de la matriz corriendo en cada cambio.</td><td><span class="estado pend-e">Pendiente</span></td></tr>
      </tbody>
    </table>
  </div>
  <p class="sim-note">Los casos son propuestas de autor: ninguno muestra vistas de un producto real, ofrece u opera servicios financieros o usa información de un empleador. Las referencias regulatorias son reales; las instituciones, los clientes y las cifras no.</p>
</section>
</div>`;

export default () => ({
  path: '/portfolio/',
  title: 'Portfolio',
  description: 'Casos de producto de punta a punta en pagos y servicios financieros en México, con datos simulados y trazabilidad de la norma a la prueba.',
  body,
});
