import { site, fechaLarga } from '../site.mjs';
import { pend } from '../components.mjs';

const body = `
<div class="wrap">
<article class="doc">
  <h1 class="display">Accesibilidad</h1>
  <p class="dek">Quiero que este sitio se pueda leer y usar sin esfuerzo extra, con o sin tecnologías de asistencia, y con poca carga cognitiva.</p>

  <h2>Objetivo</h2>
  <p>Las Pautas de Accesibilidad para el Contenido Web (WCAG) 2.1, nivel AA, y los patrones de accesibilidad cognitiva (COGA) del W3C: una idea por bloque, navegación de tres enlaces siempre en el mismo lugar, nada que se mueva solo, lenguaje claro y cifras con su contexto.</p>

  <h2>Cómo lo verifico</h2>
  <ul>
    <li>En cada propuesta de cambio, una prueba automática revisa cada página con axe-core contra WCAG 2.1 A y AA, en modo claro y oscuro, a ancho de escritorio y de celular. Si falla, el cambio no se publica.</li>
    <li>Contraste de color calculado para cada par de colores del sistema de diseño en ambos temas.</li>
    <li>Navegación completa con teclado y foco siempre visible.</li>
    <li>Movimiento como respuesta a lo que haces. La única excepción es el verbo del titular de la portada: al abrirla recorre cinco palabras una sola vez y se queda quieto antes de 5 segundos (WCAG 2.2.2). Si tu sistema tiene activado «reducir movimiento», nada se mueve solo y el sitio cambia al instante, también al pasar de claro a oscuro (WCAG 2.3.3).</li>
    <li>El buscador sigue el patrón de cuadro combinado de WAI-ARIA: se usa completo con teclado, anuncia cuántos resultados hay y no le importan los acentos ni un error de dedo. La tecla <kbd>/</kbd> lo abre desde cualquier página y se puede apagar desde el mismo buscador (WCAG 2.1.4). Sin JavaScript, «Buscar» lleva a un mapa con todas las páginas y sus secciones.</li>
    <li>Los enlaces que salen del sitio abren en una pestaña nueva y lo avisan antes del clic: con un ícono a la vista y con texto para lector de pantalla. La prueba automática falla si un enlace externo no lo cumple.</li>
    <li>El CV se imprime en una sola columna, en orden de lectura, para que lo lean los sistemas de seguimiento de candidatos.</li>
  </ul>
  ${pend('accesibilidad-manual', 'Revisión manual con lector de pantalla (VoiceOver y NVDA) y con zoom al 200 %. Las pruebas automáticas encuentran solo una parte de los problemas.')}

  <h2>Limitaciones conocidas</h2>
  <ul>
    <li>El diagrama de carriles del caso de las Guías de Banxico se desplaza hacia los lados en pantallas angostas. Su contenido completo también está en texto en la descripción del diagrama y en las tablas del caso.</li>
    <li>El boceto de baja fidelidad es una imagen con descripción; sus anotaciones están en una lista numerada junto a él.</li>
  </ul>

  <h2>Si algo no funciona para ti</h2>
  <p>Escríbeme por <a href="${site.linkedin}">LinkedIn</a> y dime en qué página y con qué herramienta. Lo corrijo y te aviso.</p>
  <p class="small mute">Declaración actualizada el ${fechaLarga(site.accesibilidadActualizado)}.</p>
</article>
</div>`;

export default () => ({
  path: '/accesibilidad/',
  title: 'Accesibilidad',
  description: 'Declaración de accesibilidad: WCAG 2.1 AA y COGA del W3C, cómo se verifica y limitaciones conocidas.',
  body,
});
