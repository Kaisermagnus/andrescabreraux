// Datos del sitio en un solo lugar. Cambiar aquí, no en cada página.
const URL_SITIO = (process.env.SITE_URL ?? 'https://andrescabreraux.com').replace(/\/$/, '');

export const site = {
  // URL pública completa, con la subruta si la hay. Por ahora GitHub Pages; después, el dominio propio.
  url: URL_SITIO,
  // Cómo se lee la dirección impresa en el CV: la que de verdad funciona hoy.
  urlTexto: URL_SITIO.replace(/^https?:\/\//, ''),
  // Subruta donde vive el sitio (GitHub Pages de proyecto: «/andrescabreraux»). Vacía en un dominio propio.
  base: (process.env.BASE_PATH ?? '').replace(/\/$/, ''),
  // ¿El hosting envía las cabeceras de public/_headers? GitHub Pages no: ignora ese archivo y solo vale la política
  // en <meta> (sin bloqueo de marcos, HSTS propio ni nosniff). El servidor de prueba y verify siguen este valor para
  // probar lo mismo que recibe quien visita, no lo que el archivo promete.
  cabeceras: !new URL(URL_SITIO).hostname.endsWith('.github.io'),
  nombre: 'Andrés Cabrera',
  // Nombre del archivo al guardar el CV como PDF (sin acentos: algunos portales de empleo los rechazan).
  archivoPdf: 'Andres-Cabrera',
  // Siempre en inglés y sin traducir. «Product Engineer» queda para cuando los casos muestren producto de punta a punta
  // hecho con IA (decisión de Andrés, 6 de diciembre de 2026); verify falla si reaparece antes.
  titular: 'Product Designer',
  cargo: 'Lead UX Researcher',
  ciudad: 'Guadalajara, Jalisco, México',
  // Domicilio del responsable en el aviso de privacidad (Andrés, 28 de diciembre de 2026). Va aparte de `ciudad`, que es la
  // de la portada y el CV: cambiar uno no cambia el otro.
  domicilioAviso: 'Zapopan, Jalisco, México',
  linkedin: 'https://www.linkedin.com/in/andrescabrerauxr',
  linkedinTexto: 'linkedin.com/in/andrescabrerauxr',
  // Correo para derechos ARCO (Andrés, 15 de diciembre de 2026: «de momento pongamos este correo»). Solo vive en el aviso
  // de privacidad: el contacto sigue siendo LinkedIn y verify falla si este u otro correo de Gmail aparece en otra página.
  correoArco: 'andrescabrerauxr@gmail.com',
  repo: 'https://github.com/Kaisermagnus/andrescabreraux',
  // Código de verificación de Google Search Console (método «Etiqueta HTML»): solo el valor de content. No es secreto.
  // Vacío: no se publica la etiqueta.
  googleVerificacion: '',
  // Fecha de la declaración de accesibilidad: cambia solo cuando cambia la declaración. La fecha de cada página (pie,
  // mapa del sitio y datos estructurados) ya no vive aquí: sale de src/fechas.json (src/fechas.mjs).
  accesibilidadActualizado: '2026-12-30',
  // Fecha del CV y el Resume: cambia solo cuando cambia su contenido (no mueve la del aviso de privacidad).
  cvActualizado: '2026-12-13',
  // Fecha del aviso de privacidad: cambia solo cuando cambia el aviso (el aviso promete publicar cada cambio con su fecha).
  privacidadActualizado: '2026-12-29',
  // Años de experiencia (Andrés, 12 de diciembre de 2026): más de 17 en tecnología («17+», «más de 17»), 7 en UX y 10 en
  // Growth Marketing, y más de 4 de esos años en servicios financieros. Una sola fuente para la tarjeta de la portada, el
  // CV, el Resume, Sobre mí y Preguntas rápidas: si cambia una cifra, cambia aquí y verify revisa que todas las páginas
  // digan lo mismo. `mas` pone el «+» y el «más de» del total.
  anios: { total: 17, mas: true, ux: 7, growth: 10, fin: 4 },
  // Título de la franja de cifras de la portada (#impacto): lo usan la portada, el buscador y la declaración de
  // accesibilidad. No dice que las cifras sean reales ni comprobadas: eso se da por hecho (Andrés, 30 de diciembre de 2026).
  tituloCifras: { es: 'Mi trabajo en cifras', en: 'My work in numbers' },
};

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** 2026-12-04 → «4 de diciembre de 2026» */
export function fechaLarga(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  return `${d} de ${MESES[m - 1]} de ${a}`;
}

/** 2026-12-04 → «December 4, 2026» */
export function longDate(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}, ${a}`;
}
