// Datos del sitio en un solo lugar. Cambiar aquí, no en cada página.
const URL_SITIO = (process.env.SITE_URL ?? 'https://andrescabreraux.com').replace(/\/$/, '');

export const site = {
  // URL pública completa, con la subruta si la hay. Por ahora GitHub Pages; después, el dominio propio.
  url: URL_SITIO,
  // Cómo se lee la dirección impresa en el CV: la que de verdad funciona hoy.
  urlTexto: URL_SITIO.replace(/^https?:\/\//, ''),
  // Subruta donde vive el sitio (GitHub Pages de proyecto: «/andrescabreraux»). Vacía en un dominio propio.
  base: (process.env.BASE_PATH ?? '').replace(/\/$/, ''),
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
  repo: 'https://github.com/Kaisermagnus/andrescabreraux',
  // Código de verificación de Google Search Console (método «Etiqueta HTML»): solo el valor de content. No es secreto.
  // Vacío: no se publica la etiqueta.
  googleVerificacion: '',
  actualizado: '2026-12-09',
  // Fecha del CV y el Resume: cambia solo cuando cambia su contenido (no mueve la del aviso de privacidad).
  cvActualizado: '2026-12-09',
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
