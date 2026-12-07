import { site } from '../site.mjs';
import { pend } from '../components.mjs';
import { CASOS, hechosEtiquetas, encabezadoPagina, indiceCaso } from '../casos.mjs';

const FASES = [
  ['Research', 'Entrevistas cortas a reclutadores y hiring managers de pagos: qué buscan en 30 segundos.', 'Guía de entrevista y hallazgos', 'pend-e', 'Pendiente'],
  ['Diseño', 'Sistema «Comprobante»: tokens, 27 componentes, modo claro, oscuro y papel, guías de voz y de ATS.', 'design/tokens.json en el repositorio', 'hecho', 'Hecho'],
  ['Desarrollo', 'Sitio estático generado con Node, sin dependencias en tiempo de ejecución y con tipografías propias: ningún tercero carga código o fuentes en tu navegador.', 'Historial de cambios en el repositorio', 'curso', 'En curso'],
  ['Pruebas', 'Accesibilidad automática (WCAG 2.1 AA) en cada página en modo claro y oscuro, a ancho de escritorio y de celular, enlaces internos, reglas de contenido, y el CV y el Resume impresos en PDF en Carta y A4.', 'Resultado de la verificación en cada propuesta de cambio', 'curso', 'En curso'],
  ['Despliegue', 'Publicación en GitHub Pages solo desde la rama principal, después de pasar la verificación automática y con mi aprobación en cada cambio.', 'Historial de despliegues en el repositorio', 'hecho', 'Hecho'],
  ['Seguridad', 'Política de seguridad de contenido sin scripts en línea, cabeceras de seguridad, acciones fijadas por versión exacta, actualizaciones vigiladas y security.txt.', 'Cabeceras públicas y archivo .well-known/security.txt', 'curso', 'En curso'],
];

const TOC = [
  ['fases', 'Fase por fase'],
  ['ia', 'Cómo uso la IA'],
  ['seguridad', 'Qué protege la seguridad'],
  ['sigue', 'Lo que sigue'],
];

const body = `
<div class="wrap">
<a class="back" href="/portfolio/">Volver al portfolio</a>
<header class="case-head">
  ${encabezadoPagina('01')}
  <h1 class="display">${CASOS['01'].titulo}</h1>
  <p class="dek">Un diseño se pone a prueba cuando llega a producción. Este sitio lo llevé del research al despliegue con IA como copiloto, y cada fase deja un comprobante público en su repositorio.</p>
  <dl class="facts">
    ${hechosEtiquetas('01')}
    <div><dt>Inicio</dt><dd>3 de diciembre de 2026</dd></div>
    <div><dt>Estado</dt><dd>En curso</dd></div>
    <div><dt>Código</dt><dd><a href="${site.repo}">Repositorio público</a></dd></div>
    <div><dt>Cómo se hace</dt><dd>Con IA como copiloto; yo decido, reviso y apruebo</dd></div>
    <div><dt>Accesibilidad</dt><dd>WCAG 2.1 AA y COGA del W3C</dd></div>
    <div><dt>Sistema de diseño</dt><dd>«Comprobante», propio</dd></div>
  </dl>
</header>

<div class="case-body">
  ${indiceCaso(TOC)}
<div class="case-main">
<section class="block" id="fases" aria-labelledby="h-fases">
  <h2 class="h2" id="h-fases">Fase por fase</h2>
  <div class="tabla-wrap" role="region" aria-label="Fases del proyecto, desplazable" tabindex="0">
    <table class="tabla">
      <thead><tr><th scope="col">Fase</th><th scope="col">Qué se hace</th><th scope="col">Comprobante público</th><th scope="col">Estado</th></tr></thead>
      <tbody>
        ${FASES.map(([f, q, c, e, t]) => `<tr><td>${f}</td><td>${q}</td><td>${c}</td><td><span class="estado ${e}">${t}</span></td></tr>`).join('\n        ')}
      </tbody>
    </table>
  </div>
</section>

<section class="block" id="ia" aria-labelledby="h-ia">
  <h2 class="h2" id="h-ia">Cómo uso la IA</h2>
  <div class="prose">
    <p>La IA escribe borradores de código y de texto, propone pruebas y revisa lo que se le escapa a una sola persona. Yo defino qué se construye, separo lo que exige la norma de lo que decido, reviso cada cambio y lo apruebo.</p>
    <p>Nada llega a producción sin una propuesta de cambio que yo apruebe y sin pasar la verificación automática. El historial queda en el repositorio: quien quiera auditar cómo se hizo, puede.</p>
  </div>
</section>

<section class="block" id="seguridad" aria-labelledby="h-seg">
  <h2 class="h2" id="h-seg">Qué protege la seguridad y qué no</h2>
  <p class="intro">Seguridad dicha con precisión: con qué y hasta dónde.</p>
  <div class="impacto">
    <div><h3>Lo que protege</h3><p>Que un tercero inyecte código en las páginas, que el sitio se muestre dentro de otro para engañar, que una dependencia o una acción de GitHub cambie sin que yo lo vea, y que un cambio se publique sin revisión.</p></div>
    <div><h3>Lo que no protege</h3><p>Una cuenta de GitHub, de hosting o de dominio sin doble factor. Por eso esas cuentas son parte del plan, no un detalle.</p></div>
    <div><h3>Lo que no hay que proteger</h3><p>El sitio no tiene formularios, cuentas de usuario, cookies ni analítica: no guarda datos de nadie.</p></div>
  </div>
  ${pend('caso00-cuentas', 'Ya activos: rama principal protegida y reporte privado de vulnerabilidades. Falta en tus cuentas: doble factor en GitHub, hosting y registrador, y DNSSEC cuando migres al dominio.')}
</section>

<section class="block" id="sigue" aria-labelledby="h-sigue">
  <h2 class="h2" id="h-sigue">Lo que sigue</h2>
  <ul class="moscow">
    <li><span class="m must">Must</span><span>Migrar a mi dominio propio, con la misma regla: publicación solo desde la rama principal.</span></li>
    <li><span class="m should">Should</span><span>Entrevistas a reclutadores y hiring managers de pagos para validar la portada.</span></li>
    <li><span class="m could">Could</span><span>Calificación pública de cabeceras de seguridad enlazada desde aquí.</span></li>
  </ul>
</section>
</div>
</div>
</div>`;

export default () => ({
  path: '/portfolio/este-sitio/',
  lectura: true,
  title: `Caso 01: ${CASOS['01'].titulo}`,
  description: 'Cómo se construye este sitio de punta a punta con IA como copiloto: research, diseño, código, pruebas automáticas, despliegue y seguridad.',
  body,
});
