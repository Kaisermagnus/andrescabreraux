import { site, fechaLarga } from '../site.mjs';
import { pend } from '../components.mjs';

// Hospedaje (15 de diciembre de 2026): GitHub Pages, verificado en la documentación de GitHub. Al migrar al dominio
// propio, este párrafo cambia junto con SITE_URL: nombra al hosting nuevo y lo que registra de cada visita.
const body = `
<div class="wrap">
<article class="doc">
  <h1 class="display">Aviso de privacidad</h1>
  <p class="dek">Versión corta: este sitio no tiene formularios, cuentas, cookies, analítica ni rastreadores, y yo no recabo tus datos al visitarlo. GitHub, que lo hospeda, registra tu dirección IP por seguridad.</p>
  ${pend('privacidad-revision', 'Borrador en revisión legal. Falta el domicilio para oír y recibir notificaciones.')}

  <h2>Quién es responsable</h2>
  <p>${site.nombre}, persona física, con domicilio en ${site.ciudad}. Este aviso sigue la Ley Federal de Protección de Datos Personales en Posesión de los Particulares publicada en el Diario Oficial de la Federación el 20 de marzo de 2025, con su última reforma del 14 de noviembre de 2025.</p>

  <h2>Qué datos trato</h2>
  <p>Al navegar el sitio no te pido datos y no instalo cookies ni herramientas de medición. Si las eliges, tu navegador guarda solo en tu equipo tres preferencias: la apariencia (sistema, claro u oscuro), el idioma (español o inglés) y si apagas el atajo «/» del buscador. No salen de tu equipo y puedes borrarlas desde tu navegador.</p>
  <p>El sitio se hospeda en GitHub Pages, un servicio de GitHub, Inc. Según <a href="https://docs.github.com/es/pages/getting-started-with-github-pages/what-is-github-pages">su documentación</a>, GitHub registra y guarda la dirección IP de cada visita por seguridad, tengas o no cuenta en GitHub. Ese registro lo hace GitHub bajo su <a href="https://docs.github.com/es/site-policy/privacy-policies/github-general-privacy-statement">Declaración de privacidad</a>, y no me lo comparte. Si el sitio cambia de hospedaje, lo actualizo aquí.</p>

  <h2>Si me escribes</h2>
  <p>Si me contactas por LinkedIn o por correo, uso tu nombre, tus datos de contacto y lo que me cuentes solo para responderte y dar seguimiento a la conversación. No los vendo ni los transfiero a terceros, y los borro cuando dejan de ser necesarios para ese fin. Los mensajes por LinkedIn quedan en LinkedIn y los correos, en Gmail, un servicio de Google.</p>

  <h2>Tus derechos</h2>
  <p>Puedes acceder a tus datos, rectificarlos, cancelarlos u oponerte a su tratamiento (derechos ARCO), y revocar tu consentimiento, con un mensaje por LinkedIn o un correo a <a href="mailto:${site.correoArco}">${site.correoArco}</a>. Respondo en los plazos que marca la ley.</p>
  <p>Si consideras que tus derechos no fueron atendidos, puedes acudir a la autoridad en materia de protección de datos personales en posesión de particulares, la Secretaría Anticorrupción y Buen Gobierno.</p>

  <h2>Cambios a este aviso</h2>
  <p>Cualquier cambio se publica en esta página con su fecha. Última actualización: ${fechaLarga(site.privacidadActualizado)}.</p>
</article>
</div>`;

export default () => ({
  path: '/privacidad/',
  title: 'Aviso de privacidad',
  description: 'Aviso de privacidad del sitio de Andrés Cabrera: sin formularios, cookies, analítica ni rastreadores.',
  body,
});
