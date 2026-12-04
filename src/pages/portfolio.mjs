import { tarjetaCaso, filaCaso, leyendaAlcances } from '../casos.mjs';

const body = `
<div class="wrap">
<header class="page-head">
  <h1 class="display">Portfolio</h1>
  <p class="dek">Casos de producto de punta a punta en pagos: de la norma y la investigación al requisito, del requisito a la prueba y de la prueba al código. Cada caso es una propuesta mía sobre un agregador ficticio con datos simulados: no muestro pantallas del producto de mi empleador.</p>
</header>

<section aria-labelledby="h-casos" class="sec" id="casos">
  <h2 class="sec-label" id="h-casos">Casos<small>Uno a fondo, uno sobre este mismo sitio y dos en preparación.</small></h2>
  <div class="casos-lista">
    ${tarjetaCaso('01')}
    ${tarjetaCaso('00')}
    <div class="proximos">
      <p class="lead-label">Próximos casos</p>
      ${filaCaso('02')}
      ${filaCaso('03')}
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
