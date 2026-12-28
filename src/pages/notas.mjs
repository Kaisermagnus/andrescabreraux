// Lista de Notas: sale sola de src/notas/*.json (las redacta el agente de IA; ver src/notas.mjs). Una nota nueva no toca este
// archivo.
import { ilustracion } from '../ilustraciones.mjs';
import { esc } from '../components.mjs';
import { fechaLarga } from '../site.mjs';
import { NOTAS, INDUSTRIAS } from '../notas.mjs';
import { AGENTE, filtro } from '../partials/nota.mjs';

// Solo las industrias que tienen al menos una nota: ninguna opción del filtro deja la lista vacía.
const claves = Object.keys(INDUSTRIAS).filter((k) => NOTAS.some((n) => n.industrias[k]));
const paraQuien = (n) => claves.filter((k) => n.industrias[k]).map((k) => INDUSTRIAS[k]).join(' · ');

const PASOS = [
  ['Busca', 'Cada quince días revisa el Diario Oficial de la Federación y lo que publican Banco de México, la CNBV y la CONDUSEF. Si ningún cambio lo amerita, no hay nota.'],
  ['Lee', 'Va al texto oficial, no a la noticia, y separa «deberá» de «podrá».'],
  ['Compara', 'Dibuja el antes y el después en un flujo, una pantalla o una estructura de datos.'],
  ['Verifica', 'Vuelve a la fuente y trata de refutar cada cita. La que no se confirma no se usa.'],
  ['Reviso yo', 'Leo la nota y decido si se publica. Sin mi aprobación, el sitio no la deja salir.'],
];

const body = `
<div class="wrap">
<div class="notas-wrap por-industria">
  <h1 class="display">Notas</h1>
  <p class="dek">Qué cambió en la regulación de pagos y servicios financieros en México, cómo se ve en un flujo, una pantalla o un dato, y qué revisar en tu sistema.</p>
  <p class="n-autoria">Las redacta un <a href="#agente">agente de IA</a> que diseñé, y las reviso antes de publicarlas.</p>
  ${filtro(claves, '¿A qué se dedica tu negocio?')}
  <ol class="lista" reversed>
    ${NOTAS.map((n) => `<li data-cuenta data-para="${Object.keys(n.industrias).join(' ')}"><a class="con-ilu" href="${n.ruta}">
      ${ilustracion(n.ilustracion)}
      <div class="f"><time datetime="${n.redactada}">${fechaLarga(n.redactada)}</time><br><span class="tag norma">Regulación</span></div>
      <div><h2>${esc(n.titulo)}</h2><p>${esc(n.bajada)}</p><p class="n-para">Para: ${paraQuien(n)}</p></div>
    </a></li>`).join('\n    ')}
  </ol>
  <p class="vh" role="status" data-para-cuenta="nota|notas"></p>

  <section class="n-agente" id="agente" aria-labelledby="h-agente">
    <h2 class="h2" id="h-agente">Cómo trabaja el agente de IA</h2>
    <ol class="n-pasos" role="list">
      ${PASOS.map(([t, p]) => `<li><h3>${t}</h3><p>${p}</p></li>`).join('\n      ')}
    </ol>
    <p>No opina, no da asesoría legal y no publica. Lo que propone y la norma no pide va marcado como «Recomendado».</p>
    <p><a href="${AGENTE}">Ver las instrucciones del agente de IA en GitHub</a></p>
  </section>
  <p class="en" lang="en">Notes are written in Spanish by an AI agent and reviewed by Andrés Cabrera. Each one ends with a short summary in English.</p>
</div>
</div>`;

export default () => ({
  path: '/notas/',
  title: 'Notas',
  description: 'Qué cambió en la regulación de pagos en México, el antes y el después, y qué revisar en tu sistema. Las redacta un agente de IA y las revisa Andrés Cabrera.',
  body,
});
