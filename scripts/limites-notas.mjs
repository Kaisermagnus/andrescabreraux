// Límites del agente de IA de las Notas (.claude/agents/notas-regulatorias.md lo corre antes de cada Write, Edit y WebFetch).
// Lee la web abierta, así que una página puede traer instrucciones escondidas. Aquí no importa si las sigue: solo escribe
// src/notas/<slug>.json y solo abre sitios oficiales. Salida 2 = Claude Code no hace la acción.
// Claude Code se salta estos ganchos si la carpeta no es de confianza: por eso, además, quien lo llama revisa que solo haya
// cambiado src/notas/ antes de guardar (README, «Notas»).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esOficial } from '../src/oficiales.mjs';

const NOTAS = fileURLToPath(new URL('../src/notas/', import.meta.url));
const esNota = (ruta) => ruta.startsWith(NOTAS) && /^[a-z0-9-]+\.json$/.test(ruta.slice(NOTAS.length));
/** Cómo quedaría el archivo: la aprobación solo la pone `npm run aprobar`, nunca una escritura del agente de IA. */
function sinAprobar({ content, old_string: viejo, new_string: nuevo, replace_all: todas }, ruta) {
  const queda = content ?? readFileSync(ruta, 'utf8')[todas ? 'replaceAll' : 'replace'](viejo, () => nuevo);
  const nota = JSON.parse(queda);
  return nota.revisada === null && !('huella' in nota);
}

let pasa = false; // si algo no se entiende, se bloquea
try {
  const { tool_name: herramienta, tool_input: pide, cwd } = JSON.parse(readFileSync(0, 'utf8'));
  if (herramienta === 'WebFetch') pasa = esOficial(pide.url);
  else { const ruta = resolve(cwd, pide.file_path); pasa = esNota(ruta) && sinAprobar(pide, ruta); }
} catch { /* se queda bloqueado */ }
if (!pasa) {
  console.error('Bloqueado: este agente de IA solo escribe src/notas/<slug>.json (JSON válido, con «revisada» en null y sin «huella») y solo abre sitios oficiales (src/oficiales.mjs).');
  process.exit(2);
}
