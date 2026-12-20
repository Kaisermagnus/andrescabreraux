// Datos del sitio en un solo lugar. Cambiar aquí, no en cada página.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/**
 * Fecha del último cambio del sitio (Andrés, 20 de diciembre de 2026: «hemos hecho cambios… esto debe verse
 * actualizado»). Sale del último commit al compilar, en hora de la Ciudad de México, así se mueve sola con cada cambio
 * que se publica. Sin historial de git (por ejemplo, un archivo comprimido del código) queda la fecha escrita aquí.
 */
function ultimoCambio(respaldo) {
  try {
    const segundos = Number(execFileSync('git', ['log', '-1', '--format=%ct'], {
      cwd: fileURLToPath(new URL('../', import.meta.url)), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'],
    }).trim());
    if (!segundos) return respaldo;
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit' })
      .format(new Date(segundos * 1000));
  } catch {
    return respaldo;
  }
}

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
  linkedin: 'https://www.linkedin.com/in/andrescabrerauxr',
  linkedinTexto: 'linkedin.com/in/andrescabrerauxr',
  // Correo para derechos ARCO (Andrés, 15 de diciembre de 2026: «de momento pongamos este correo»). Solo vive en el aviso
  // de privacidad: el contacto sigue siendo LinkedIn y verify falla si este u otro correo de Gmail aparece en otra página.
  correoArco: 'andrescabrerauxr@gmail.com',
  repo: 'https://github.com/Kaisermagnus/andrescabreraux',
  // Código de verificación de Google Search Console (método «Etiqueta HTML»): solo el valor de content. No es secreto.
  // Vacío: no se publica la etiqueta.
  googleVerificacion: '',
  // Último cambio del sitio: pie de cada página, mapa del sitio y datos estructurados. Se calcula; no se escribe a mano.
  actualizado: ultimoCambio('2026-12-20'),
  // Fecha de la declaración de accesibilidad: cambia solo cuando cambia la declaración.
  accesibilidadActualizado: '2026-12-09',
  // Fecha del CV y el Resume: cambia solo cuando cambia su contenido (no mueve la del aviso de privacidad).
  cvActualizado: '2026-12-13',
  // Fecha del aviso de privacidad: cambia solo cuando cambia el aviso (el aviso promete publicar cada cambio con su fecha).
  privacidadActualizado: '2026-12-15',
  // Años de experiencia (Andrés, 12 de diciembre de 2026): más de 17 en tecnología («17+», «más de 17»), 7 en UX y 10 en
  // Growth Marketing, y más de 4 de esos años en servicios financieros. Una sola fuente para la tarjeta de la portada, el
  // CV, el Resume, Sobre mí y Preguntas rápidas: si cambia una cifra, cambia aquí y verify revisa que todas las páginas
  // digan lo mismo. `mas` pone el «+» y el «más de» del total.
  anios: { total: 17, mas: true, ux: 7, growth: 10, fin: 4 },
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
