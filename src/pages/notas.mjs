import { ilustracion } from '../ilustraciones.mjs';

const body = `
<div class="wrap">
<div class="notas-wrap">
  <h1 class="display">Notas</h1>
  <p class="dek">Regulación, usabilidad, ciberseguridad y accesibilidad en pagos y servicios financieros. Cada nota trae su fuente primaria y la fecha en que la verifiqué. Una cada quince días.</p>
  <ul class="formato chips" aria-label="Temas">
    <li class="chip">Regulación: Banxico, CNBV, CONDUSEF</li><li class="chip">Usabilidad</li><li class="chip">Ciberseguridad</li><li class="chip">Accesibilidad</li>
  </ul>
  <ol class="lista" reversed>
    <!-- NUEVA NOTA: copia este <li>, ponlo hasta arriba y cambia enlace, ilustración (src/ilustraciones.mjs), fecha, etiqueta, título y bajada. -->
    <li><a class="con-ilu" href="/notas/podra-no-es-debera/">
      ${ilustracion('podra')}
      <div class="f"><time datetime="2026-11-16">16 de noviembre de 2026</time><br><span class="tag norma">Regulación</span></div>
      <div><h2>«Podrá» no es «deberá»</h2><p>En las Guías de Banxico, obligatorias el 14 de diciembre de 2026, una sola palabra decide si tu pantalla de revisión advierte o hace ruido.</p></div>
    </a></li>
  </ol>
  <p class="en" lang="en">Notes are written in Spanish. Each one ends with a short summary in English.</p>
</div>
</div>`;

export default () => ({
  path: '/notas/',
  title: 'Notas',
  description: 'Notas sobre regulación de Banxico, CNBV y CONDUSEF, usabilidad, ciberseguridad y accesibilidad en pagos, con fuente primaria y fecha de verificación.',
  body,
});
