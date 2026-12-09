import { site, fechaLarga } from '../site.mjs';
import { pend, conf } from '../components.mjs';

const body = `
<div class="wrap">
<article class="doc">
  <h1 class="display">Aviso de privacidad</h1>
  <p class="dek">Versión corta: este sitio no tiene formularios, cuentas, cookies, analítica ni rastreadores. No recabo tus datos al visitarlo.</p>
  ${pend('privacidad-revision', 'Borrador para revisión legal antes de publicar. Falta el domicilio para oír y recibir notificaciones, y confirmar que LinkedIn basta como medio para las solicitudes ARCO.')}

  <h2>Quién es responsable</h2>
  <p>${site.nombre}, persona física, con domicilio en ${site.ciudad}. ${conf('privacidad-ley', 'Este aviso sigue la Ley Federal de Protección de Datos Personales en Posesión de los Particulares publicada en el Diario Oficial de la Federación el 20 de marzo de 2025.')}</p>

  <h2>Qué datos trato</h2>
  <p>Al navegar el sitio no te pido datos y no instalo cookies ni herramientas de medición. Si las eliges, tu navegador guarda solo en tu equipo tres preferencias: la apariencia (sistema, claro u oscuro), el idioma (español o inglés) y si apagas el atajo «/» del buscador. No salen de tu equipo y puedes borrarlas desde tu navegador.</p>
  <p>El proveedor de hospedaje puede registrar de forma automática datos técnicos de cada visita, como dirección IP, fecha y navegador, para operar y proteger el servicio. ${conf('privacidad-hosting', 'El proveedor y sus condiciones se indicarán aquí cuando el sitio se publique.')}</p>

  <h2>Si me escribes</h2>
  <p>Si me contactas por LinkedIn, uso tu nombre, tus datos de contacto y lo que me cuentes solo para responderte y dar seguimiento a la conversación. No los vendo ni los transfiero a terceros, y los borro cuando dejan de ser necesarios para ese fin.</p>

  <h2>Tus derechos</h2>
  <p>Puedes acceder a tus datos, rectificarlos, cancelarlos u oponerte a su tratamiento (derechos ARCO), y revocar tu consentimiento, con un mensaje por LinkedIn. Respondo en los plazos que marca la ley.</p>
  <p>Si consideras que tus derechos no fueron atendidos, puedes acudir a la autoridad en materia de protección de datos personales en posesión de particulares, ${conf('privacidad-autoridad', 'la Secretaría Anticorrupción y Buen Gobierno')}.</p>

  <h2>Cambios a este aviso</h2>
  <p>Cualquier cambio se publica en esta página con su fecha. Última actualización: ${fechaLarga(site.actualizado)}.</p>
</article>
</div>`;

export default () => ({
  path: '/privacidad/',
  title: 'Aviso de privacidad',
  description: 'Aviso de privacidad del sitio de Andrés Cabrera: sin formularios, cookies, analítica ni rastreadores.',
  body,
});
