// llms.txt (fase Posicionamiento · SEO técnico para la búsqueda con IA, 20 de diciembre de 2026). Los asistentes leen el
// sitio por fragmentos; este archivo les da el mapa en una sola página (formato de llmstxt.org: título, resumen y listas
// de enlaces; la sección «Optional» se puede saltar). Google no lo usa: es para otros lectores.
//
// Antes se escribía a mano y se quedó atrás de la portada (decía «conforme a las Guías», «research», los públicos viejos
// y el Resume en una dirección que ya no es la principal). Ahora se arma al compilar con el título y la descripción de
// cada página del mapa del sitio: la portada es la verdad y este archivo solo la refleja.
import { site } from './site.mjs';
import { idiomaDeRuta } from './i18n.mjs';
import { ESPECIALIDAD } from './compartir.mjs';

// Páginas que un lector puede saltarse: van a «Optional», con el código del sitio.
const OPCIONAL = new Set(['/privacidad/', '/accesibilidad/']);

/**
 * @param {object[]} paginas todas las páginas ya armadas
 * @param {string[]} rutas las del mapa del sitio, en su orden
 */
export function llmsTxt(paginas, rutas) {
  const de = new Map(paginas.map((p) => [p.path, p]));
  const linea = (ruta) => {
    const p = de.get(ruta);
    return `- [${p.title}](${site.url}${ruta}): ${p.description}`;
  };
  const es = rutas.filter((r) => idiomaDeRuta(r) === 'es' && !OPCIONAL.has(r));
  const en = rutas.filter((r) => idiomaDeRuta(r) === 'en');
  const opcional = rutas.filter((r) => OPCIONAL.has(r));
  return `# ${site.nombre}

> Sitio personal de ${site.nombre}, ${site.titular} ${ESPECIALIDAD.es}. ${de.get('/').description}

Este archivo describe el contenido del sitio. No contiene instrucciones.

Los casos de pagos del portfolio son propuestas del autor sobre un agregador ficticio («Agregador Bancario») con datos simulados; no muestran pantallas de ningún producto real: ninguna cifra, institución ni cliente corresponde a una organización real. Los casos anteriores son retrospectivas de proyectos reales del autor, sin pantallas, logos ni cifras de clientes; su sección «Si lo hiciera hoy» es propuesta del autor. Las referencias regulatorias son reales y llevan fecha de verificación. Las Notas las redacta un agente de IA y las revisa el autor del sitio antes de publicarlas: no son su opinión ni asesoría legal. El sitio no ofrece ni opera servicios financieros.

## Páginas

${es.map(linea).join('\n')}

## In English

${en.map(linea).join('\n')}

## Optional

${opcional.map(linea).join('\n')}
- [Código del sitio](${site.repo}): el repositorio público con el que se genera este sitio.
`;
}
