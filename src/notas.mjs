// Las Notas (Andrés, 27 de diciembre de 2026): las redacta un agente de IA (.claude/agents/notas-regulatorias.md) y las
// revisa Andrés. «No quiero que se crean que son notas mías»: cada nota dice quién la redactó y quién la revisó, y no
// lleva opinión en primera persona.
//
// El agente escribe datos, no código: un archivo JSON por nota en src/notas/. Aquí se leen y se validan al compilar. Si
// una nota no cumple, el build se detiene y dice por qué. Así, lo que el agente no puede hacer no depende de que siga
// sus instrucciones:
//   · toda cita viene de una fuente oficial (OFICIALES) y trae su artículo o página;
//   · un punto es «Obligatorio» solo si su cita dice «deberá», «no podrá» o equivalente; con «podrá» es «Permitido»; lo
//     demás es «Recomendado». Es la lección de «Podrá» no es «deberá», convertida en regla;
//   · el Antes sin fuente se llama «Flujo común (ejemplo ilustrativo)» (o pantalla, o estructura): nadie midió qué usa la industria en promedio;
//   · «revisada» es la fecha en que Andrés la aprobó. Sin ella la nota dice «En revisión» y no se puede publicar
//     (scripts/verify.mjs lo detiene en main).
// Todo texto se escapa al dibujarlo: una nota no puede meter HTML ni enlaces fuera de sus fuentes.
import { readdirSync, readFileSync } from 'node:fs';
import { ILUSTRACIONES } from './ilustraciones.mjs';

/** Industrias del filtro, en el orden en que se muestran. Cada una tiene su regla en styles/site.css (verify lo revisa). */
export const INDUSTRIAS = {
  bancos: 'Bancos',
  agregadores: 'Agregadores y adquirentes',
  comercios: 'Comercios',
  ifpe: 'Fondos de pago electrónico',
  sofipos: 'Sofipos y cooperativas de ahorro',
};

/** Qué tan firme es un punto. El color sigue la procedencia del sistema: verde si lo exige la norma, azul si lo propone el agente. */
export const TIPOS = {
  obligatorio: { nombre: 'Obligatorio', clase: 'norma', que: 'La norma lo exige: dice «deberá», «no podrá» o equivalente, como «solo podrá».' },
  permitido: { nombre: 'Permitido', clase: 'sim', que: 'La norma dice «podrá», sin exigirlo: lo decide tu negocio.' },
  recomendado: { nombre: 'Recomendado', clase: 'agente', que: 'Lo propone el agente de IA; la norma no lo pide.' },
};
export const TOCA = { flujo: 'Flujo', pantalla: 'Pantalla', datos: 'Datos', proceso: 'Proceso interno', contrato: 'Contrato' };
export const CAMBIOS = { igual: '', nuevo: 'Nuevo', cambia: 'Cambia', quita: 'Se quita' };
export const FORMAS = { flujo: 'Flujo', pantalla: 'Pantalla', datos: 'Estructura de datos' };
export const ALCANCES = { directo: 'Obligación directa', indirecto: 'Te toca de forma indirecta' };
/** Cómo se llama el Antes sin fuente. «Ejemplo ilustrativo» siempre a la vista. */
export const COMUN = { flujo: 'Flujo común', pantalla: 'Pantalla común', datos: 'Estructura común' };

/** Sitios oficiales de donde puede salir una cita. */
const OFICIALES = ['dof.gob.mx', 'sidof.segob.gob.mx', 'banxico.org.mx', 'cnbv.gob.mx', 'condusef.gob.mx', 'diputados.gob.mx', 'sat.gob.mx', 'gob.mx'];
const esOficial = (url) => { const { protocol, hostname } = new URL(url); return protocol === 'https:' && OFICIALES.some((d) => hostname === d || hostname.endsWith(`.${d}`)); };

// «Solo … podrá» y «podrán …, exclusivamente,» son un límite, no un permiso. «No será necesario» es un permiso.
// (\b no sirve en español: para JavaScript la «á» no es letra. palabra() mira de verdad si empieza y termina ahí.)
const palabra = (re) => new RegExp(`(?<!\\p{L})(?:${re})(?!\\p{L})`, 'iu');
const LIMITE = palabra('(?:solo|sólo|únicamente|exclusivamente)(?!\\p{L})[^.;]*(?<!\\p{L})podrán?|podrán?(?!\\p{L})[^.;]*(?<!\\p{L})(?:únicamente|exclusivamente)');
const DEBER = palabra('(?<!no )(?:deberán?|deben?)|no podrán?|no se permite|est(?:ar)?án? obligad[oa]s?|queda(?:n|rán?)? prohibid[oa]s?|se prohíbe|a más tardar');
const PODER = palabra('(?<!no )podrán?|no será necesari[oa]');
const obliga = (t) => DEBER.test(t) || LIMITE.test(t);
const permite = (t) => PODER.test(t) && !LIMITE.test(t);
const PRIMERA = palabra('yo|mi|mis|mío|haría|creo|opino|nuestr[oa]s?');
const FECHA = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** Todos los textos de una nota, con su camino, para revisarlos parejo. */
function* textos(x, camino = '') {
  if (typeof x === 'string') yield [camino, x];
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) yield* textos(v, camino ? `${camino}.${k}` : k);
}

/** @returns {string[]} lo que la nota no cumple */
export function problemasDe(n) {
  const p = [];
  const si = (ok, que) => { if (!ok) p.push(que); };
  for (const k of ['slug', 'titulo', 'bajada', 'descripcion', 'redactada', 'verificada', 'ilustracion', 'norma', 'vigencia', 'resumen', 'citas', 'comparaciones', 'industrias', 'revisar', 'fuentes', 'en']) si(n[k] !== undefined, `falta «${k}»`);
  if (p.length) return p;
  si('revisada' in n, 'falta «revisada»: null hasta que Andrés la apruebe');

  si(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(n.slug), 'el slug va en minúsculas, sin acentos y con guiones');
  si(n.titulo.length <= 43, `el título tiene ${n.titulo.length} caracteres; el máximo es 43, para que quepa en Google con el nombre del sitio`);
  si(n.descripcion.length <= 160, `la descripción tiene ${n.descripcion.length} caracteres; el máximo es 160`);
  for (const k of ['redactada', 'verificada', ...(n.revisada === null ? [] : ['revisada'])]) si(FECHA.test(n[k]), `«${k}» no es una fecha AAAA-MM-DD`);
  si(n.revisada === null || n.revisada >= n.verificada, 'Andrés no puede haberla revisado antes de que se verificaran sus fuentes');
  si(ILUSTRACIONES.includes(n.ilustracion), `la ilustración «${n.ilustracion}» no existe en src/ilustraciones.mjs`);
  si(n.vigencia.length && n.vigencia.every((v) => FECHA.test(v.fecha) && v.que), 'cada fecha de «vigencia» lleva su día y qué pasa ese día');

  const fuentes = new Map(n.fuentes.map((f) => [f.id, f]));
  si(fuentes.size === n.fuentes.length && fuentes.size > 0, 'las fuentes necesitan un id único');
  for (const f of n.fuentes) si(esOficial(f.url), `la fuente «${f.titulo}» no está en un sitio oficial (${f.url})`);
  const citas = new Map(n.citas.map((c) => [c.id, c]));
  si(citas.size === n.citas.length && citas.size > 0, 'las citas necesitan un id único');
  for (const c of n.citas) {
    si(fuentes.has(c.fuente), `la cita ${c.id} no dice de qué fuente sale`);
    si(c.donde, `la cita ${c.id} no dice en qué artículo o página está`);
    si(c.texto && c.texto.length <= 320, `la cita ${c.id} falta o pasa de 320 caracteres`);
  }

  // Lo que se afirma y lo que lo respalda
  const respaldo = (x, donde) => {
    si(TIPOS[x.tipo], `${donde}: «${x.tipo}» no es obligatorio, permitido ni recomendado`);
    const c = x.cita ? citas.get(x.cita) : null;
    if (x.cita) si(c, `${donde}: la cita «${x.cita}» no existe`);
    if (x.tipo === 'obligatorio') si(c && obliga(c.texto), `${donde}: dice «Obligatorio» y su cita no dice «deberá», «no podrá» ni equivalente`);
    if (x.tipo === 'permitido') si(c && permite(c.texto), `${donde}: dice «Permitido» y su cita no dice «podrá» ni «no será necesario»`);
    if (x.tipo === 'recomendado') si(!x.cita, `${donde}: una recomendación del agente no lleva cita, porque la norma no la pide`);
  };
  si(n.comparaciones.length >= 1 && n.comparaciones.length <= 3, 'lleva de una a tres comparaciones de Antes y Después');
  n.comparaciones.forEach((c, i) => {
    const d = `comparación ${i + 1}`;
    si(FORMAS[c.forma], `${d}: la forma es flujo, pantalla o datos`);
    si(c.antes.origen === 'ilustrativo' || (c.antes.origen === 'norma' && fuentes.has(c.antes.fuente)), `${d}: el Antes es «ilustrativo», o «norma» con su fuente`);
    for (const lado of ['antes', 'despues']) c[lado].piezas.forEach((x, j) => {
      const dd = `${d}, ${lado}, pieza ${j + 1}`;
      if (x.k === 'CLABE' || x.campo === 'clabe') si(!/^[\d ]+$/.test(x.v ?? '') || x.v.replace(/ /g, '').length === 18, `${dd}: la CLABE de ejemplo no tiene 18 dígitos`);
      si(CAMBIOS[x.cambio] !== undefined, `${dd}: «${x.cambio}» no es igual, nuevo, cambia ni quita`);
      if (lado === 'antes') si(['igual', 'quita'].includes(x.cambio) && !x.tipo, `${dd}: el Antes solo marca lo que se quita`);
      else if (x.cambio === 'igual') si(!x.tipo, `${dd}: lo que no cambia no lleva etiqueta`);
      else respaldo(x, dd);
    });
    si(c.despues.piezas.some((x) => x.cambio !== 'igual'), `${d}: el Después no marca ningún cambio`);
  });

  const ind = Object.keys(n.industrias);
  si(ind.length && ind.every((k) => INDUSTRIAS[k]), `industrias desconocidas: ${ind.filter((k) => !INDUSTRIAS[k]).join(', ')}`);
  for (const k of ind) si(ALCANCES[n.industrias[k].alcance] && n.industrias[k].porque, `${k}: falta si le toca de forma directa o indirecta, y por qué`);
  n.revisar.forEach((r, i) => {
    const d = `punto ${i + 1} de «revisar»`;
    si(TOCA[r.toca], `${d}: «${r.toca}» no es flujo, pantalla, datos, proceso ni contrato`);
    si(r.industrias?.length && r.industrias.every((k) => ind.includes(k)), `${d}: sus industrias deben estar en «industrias»`);
    respaldo(r, d);
  });
  for (const k of ind) si(n.revisar.some((r) => r.industrias.includes(k)), `${k}: no tiene ningún punto que revisar`);

  // Palabras
  for (const [donde, t] of textos(n)) {
    if (/^(citas\.\d+\.texto|fuentes\.\d+\.(titulo|url)|en$|slug)/.test(donde)) continue;
    si(!PRIMERA.test(t), `${donde}: está en primera persona («${t.match(PRIMERA)?.[0]}»); la nota no es de Andrés`);
    si(!/debes cambiar|promedio de la industria|lo que usa la industria/i.test(t), `${donde}: di «qué revisar», y no afirmes qué usa la industria`);
    si(!/espiralapp/i.test(t), `${donde}: nombra al empleador de Andrés`);
    si(!/<\/?[a-z]/i.test(t), `${donde}: trae HTML`);
  }
  return p;
}

const DIR = new URL('./notas/', import.meta.url);
/** Todas las notas, de la más reciente a la más antigua. */
export const NOTAS = readdirSync(DIR).filter((f) => f.endsWith('.json')).map((archivo) => {
  const nota = JSON.parse(readFileSync(new URL(archivo, DIR), 'utf8'));
  const problemas = problemasDe(nota);
  if (`${nota.slug}.json` !== archivo) problemas.push(`el archivo debe llamarse ${nota.slug}.json`);
  if (problemas.length) throw new Error(`src/notas/${archivo}:\n  · ${problemas.join('\n  · ')}`);
  return { ...nota, ruta: `/notas/${nota.slug}/` };
}).sort((a, b) => b.redactada.localeCompare(a.redactada) || a.slug.localeCompare(b.slug));

/** Notas que Andrés no ha aprobado: se ven en la vista previa y no se pueden publicar. */
export const SIN_REVISAR = NOTAS.filter((n) => !n.revisada);
