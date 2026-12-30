import { site, fechaLarga } from '../site.mjs';
import { pend } from '../components.mjs';

// Regla de Andrés (21 de diciembre de 2026): «si hay cuestiones nuevas, actualiza esta sección con todo y fecha». Cada
// componente nuevo que se maneje con teclado, anuncie algo al lector de pantalla o se mueva suma su línea en «Cómo lo
// verifico», y la fecha (site.accesibilidadActualizado) cambia con la declaración.
const body = `
<div class="wrap">
<article class="doc">
  <h1 class="display">Accesibilidad</h1>
  <p class="dek">Quiero que este sitio se pueda leer y usar sin esfuerzo extra, con o sin tecnologías de asistencia, y con poca carga cognitiva.</p>

  <h2>Objetivo</h2>
  <p>Las Pautas de Accesibilidad para el Contenido Web (WCAG) 2.1, nivel AA, y los patrones de accesibilidad cognitiva (COGA) del W3C: una idea por bloque, navegación de tres enlaces siempre en el mismo lugar, nada que se mueva solo sin que lo puedas detener, lenguaje claro y cifras con su contexto.</p>

  <h2>Cómo lo verifico</h2>
  <ul>
    <li>En cada propuesta de cambio, una prueba automática revisa cada página con axe-core contra WCAG 2.1 A y AA, en modo claro y oscuro, a ancho de escritorio y de celular. Si falla, el cambio no se publica.</li>
    <li>Contraste de color calculado para cada par de colores del sistema de diseño en ambos temas.</li>
    <li>Navegación completa con teclado y foco siempre visible.</li>
    <li>Movimiento como respuesta a lo que haces, con tres excepciones en el inicio de la portada. El verbo del titular recorre cinco palabras una sola vez y se queda quieto antes de 5 segundos. Los años de «Trayectoria en resumen» corren de 1 a su cifra una sola vez, en menos de un segundo: al abrir la página si ya están a la vista o, como suele pasar en el celular, cuando llegas a ellos. Las recomendaciones bajo el titular cambian cada 8 segundos con un desvanecimiento, empiezan cuando el verbo ya se detuvo y tienen un botón de pausa, junto a las flechas, que el lector de pantalla nombra «Pausar recomendaciones» (WCAG 2.2.2); también se detienen mientras el cursor está encima o el foco del teclado está dentro, y la que no se ve queda fuera del lector de pantalla y del teclado. Las flechas «Recomendación anterior» y «Recomendación siguiente» llevan a la que quieras, con su número a la vista; con ellas, el lector de pantalla anuncia la que llega. En pantallas táctiles también se cambia deslizando sobre la frase. Las cifras de «${site.tituloCifras.es}» y las del caso de Banxico cuentan desde cero una sola vez, en menos de un segundo, cuando llegas a ellas. En todas estas cifras, el lector de pantalla tiene siempre el valor final. Si tu sistema tiene activado «reducir movimiento», nada se mueve solo: las recomendaciones solo cambian con las flechas y el sitio cambia al instante, también al pasar de claro a oscuro (WCAG 2.3.3).</li>
    <li>El buscador sigue el patrón de cuadro combinado de WAI-ARIA: se usa completo con teclado, anuncia cuántos resultados hay y no le importan los acentos ni un error de dedo. La tecla <kbd>/</kbd> lo abre desde cualquier página y se puede apagar desde el mismo buscador (WCAG 2.1.4). En celular, «Cerrar» está arriba a la derecha, con texto y a la vista aunque el teclado esté abierto. Sin JavaScript, «Buscar» lleva a un mapa con todas las páginas y sus secciones.</li>
    <li>El botón «Preguntas» de la esquina inferior derecha se queda en su lugar, sin animarse. En pantallas anchas se ve desde que llegas, en el margen junto al contenido, sin tapar nada; en las demás aparece en cuanto empiezas a bajar, para no tapar lo que ves al llegar. Mide al menos 44 × 44 px y el lector de pantalla lo anuncia como «Preguntas rápidas». Abre una ventana a pantalla completa con «Cerrar» arriba a la derecha; Escape también la cierra y el foco regresa al botón. Si al moverte con el teclado el botón tapa lo que acabas de enfocar, la página sube lo justo para que se vea (WCAG 2.4.11). No sale al imprimir ni en la página de Preguntas rápidas.</li>
    <li>Los enlaces que salen del sitio abren en una pestaña nueva y lo avisan antes del clic: con un ícono a la vista y con texto para lector de pantalla. La prueba automática falla si un enlace externo no lo cumple.</li>
    <li>El menú de apariencia del encabezado (sistema, claro u oscuro) se maneja con teclado: las flechas, Inicio y Fin recorren las opciones, Escape lo cierra y regresa el foco al botón, y cada opción anuncia si está elegida. Sin JavaScript no aparece y el sitio sigue la configuración de tu dispositivo. En celular se oculta al bajar por la página y vuelve al regresar arriba o cuando el foco del teclado entra al encabezado. Ahí mismo, el cambio de idioma, la apariencia y la lupa miden al menos 44 × 44 px.</li>
    <li>Al cambiar de idioma llegas a la misma sección de la página, con su ancla, para que el lector de pantalla empiece a leer ahí.</li>
    <li>Cada versión del sitio muestra las recomendaciones en su idioma. Un nombre propio en el otro idioma va marcado como tal, para que el lector de pantalla lo pronuncie bien (WCAG 3.1.2).</li>
    <li>En el Mapa del ecosistema, cada botón anuncia si está presionado y el lector de pantalla oye por cuántas plataformas y módulos pasa lo que elegiste. Lo resaltado se marca con peso y borde, no solo con color, y sin JavaScript el mapa y su tabla se leen completos.</li>
    <li>En Cómo pienso, «Recorrer una decisión» es un elemento desplegable nativo: se abre con teclado, anuncia si está abierto y nombra en texto las disciplinas que resalta. Abierto, las marca con peso y borde, no solo con color (WCAG 1.4.1), y el lector de pantalla oye la marca. axe lo revisa abierto en claro y oscuro.</li>
    <li>En la portada, en celular, los datos de cada público de «¿Qué te trae por aquí?» se abren con su flecha: es un elemento desplegable nativo, empieza cerrado, se abre con teclado y el lector de pantalla oye de qué público son y si están abiertos. Funciona sin JavaScript. En escritorio los datos se ven siempre.</li>
    <li>En la portada, en celular, los métodos y las herramientas de «Lo que hago» muestran una fila y los demás se abren con su flecha: es un botón de 44 × 44 px que se usa con teclado, y el lector de pantalla oye qué abre, de qué servicio es y si está abierto. Lo que se abre queda después del botón y la flecha no cambia de lugar. Sin JavaScript, en escritorio y al imprimir se ven todos.</li>
    <li>En las Notas, el filtro «Elige tu industria» es un grupo de botones de opción nativos: se recorre con las flechas del teclado, cada opción mide al menos 44 px de alto y, al elegir, cuántas notas o puntos quedan se ve debajo y lo oye el lector de pantalla. Funciona sin JavaScript. El Antes y el Después se leen uno tras otro, y lo que se quita, cambia, es nuevo o deja de exigirse lo dice un texto, no solo el tachado ni el color (WCAG 1.4.1).</li>
    <li>El CV se imprime en una sola columna, en orden de lectura, para que lo lean los sistemas de seguimiento de candidatos.</li>
  </ul>
  ${pend('accesibilidad-manual', 'Revisión manual con lector de pantalla (VoiceOver y NVDA) y con zoom al 200 %. Las pruebas automáticas encuentran solo una parte de los problemas.')}

  <h2>Limitaciones conocidas</h2>
  <ul>
    <li>El diagrama de carriles del caso de las Guías de Banxico se desplaza hacia los lados en pantallas angostas. Su contenido completo también está en texto en la descripción del diagrama y en las tablas del caso.</li>
    <li>Los bocetos de baja fidelidad del caso de las Guías de Banxico son imágenes con descripción. Lo que explica cada uno está en texto a su lado, y el número y la etiqueta «Norma» o «Decisión mía» dicen lo mismo que el color (WCAG 1.4.1).</li>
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
