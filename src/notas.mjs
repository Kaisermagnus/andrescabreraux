// Las Notas (Andrés, 27 de diciembre de 2026): las redacta un agente de IA (.claude/agents/notas-regulatorias.md) y las
// revisa Andrés. «No quiero que se crean que son notas mías»: cada nota dice quién la redactó y quién la revisó, y no
// lleva opinión en primera persona.
//
// El agente de IA escribe datos, no código: un archivo JSON por nota en src/notas/ (scripts/limites-notas.mjs le cierra lo
// demás). Aquí se leen y se validan al compilar. Si una nota no cumple, el build se detiene y dice por qué. Así, lo que el
// agente de IA no puede hacer no depende de que siga sus instrucciones:
//   · toda cita viene de un sitio oficial (src/oficiales.mjs) y trae su artículo o página;
//   · un punto es «Obligatorio» solo si su cita dice «deberá», «no podrá» o equivalente; con «podrá» es «Permitido»; lo
//     demás es «Recomendado». Es la lección de «Podrá» no es «deberá», convertida en regla;
//   · todo punto «Obligatorio» dice desde cuándo o hasta cuándo, o admite que la fecha está por confirmar;
//   · el Antes sin fuente se llama «Flujo común (ejemplo ilustrativo)» (o pantalla, o estructura): nadie midió qué usa la industria en promedio;
//   · «revisada» es la fecha en que Andrés la aprobó y «huella», lo que leyó. Sin ellas la nota dice «En revisión» y la
//     verificación automática no la deja publicar; si el texto cambia después, el build se detiene.
// Todo texto se escapa al dibujarlo: una nota no puede meter HTML ni enlaces fuera de sus fuentes.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { ILUSTRACIONES_NOTA } from './ilustraciones.mjs';
import { esOficial } from './oficiales.mjs';

/** Industrias del filtro, en el orden en que se muestran. Cada una tiene su regla en styles/site.css (verify lo revisa). */
export const INDUSTRIAS = {
  bancos: 'Bancos',
  agregadores: 'Agregadores y adquirentes',
  comercios: 'Comercios',
  ifpe: 'Fondos de pago electrónico',
  sofipos: 'Sofipos y cooperativas de ahorro',
};

/** Qué tan firme es un punto. El color sigue la procedencia del sistema: verde si lo exige la norma, azul si lo propone el agente de IA. */
export const TIPOS = {
  obligatorio: { nombre: 'Obligatorio', clase: 'norma', que: 'La norma lo exige: dice «deberá», «no podrá» o equivalente, como «solo podrá».' },
  permitido: { nombre: 'Permitido', clase: 'sim', que: 'La norma dice «podrá», sin exigirlo: lo decide tu negocio.' },
  recomendado: { nombre: 'Recomendado', clase: 'agente', que: 'Lo propone el agente de IA; la norma no lo pide.' },
};
export const TOCA = { flujo: 'Flujo', pantalla: 'Pantalla', datos: 'Datos', proceso: 'Proceso interno', contrato: 'Contrato' };
/** «Se quita» es solo lo que la norma prohíbe; «Deja de exigirse», lo que dejó de pedir. Lo que el agente de IA quitaría no se tacha: se explica en el Después. */
export const CAMBIOS = { igual: '', nuevo: 'Nuevo', cambia: 'Cambia', quita: 'Se quita', omite: 'Deja de exigirse' };
export const FORMAS = { flujo: 'Flujo', pantalla: 'Pantalla', datos: 'Estructura de datos' };
export const ALCANCES = { directo: 'Obligación directa', indirecto: 'Te toca de forma indirecta' };
/** Cómo se llama el Antes sin fuente. «Ejemplo ilustrativo» siempre a la vista. */
export const COMUN = { flujo: 'Flujo común', pantalla: 'Pantalla común', datos: 'Estructura común' };

// «Solo … podrá» y «podrán …, exclusivamente,» son un límite, no un permiso. «No será necesario» es un permiso.
// (\b no sirve en español: para JavaScript la «á» no es letra. palabra() mira de verdad si empieza y termina ahí.)
const palabra = (re) => new RegExp(`(?<!\\p{L})(?:${re})(?!\\p{L})`, 'iu');
const PUEDE = '(?:podrán?|pueden?)';
const LIMITE = palabra(`(?:solo|sólo|únicamente|exclusivamente)(?!\\p{L})[^.;]*(?<!\\p{L})${PUEDE}`);
// Con el adverbio después caben las dos lecturas: «podrán ser abiertas, exclusivamente, por personas físicas» limita y
// «podrán requerir únicamente el Factor 2» (CNBV, DOF 24 de agosto de 2026) da permiso. Se aceptan las dos etiquetas.
const DUDOSA = palabra(`${PUEDE}(?!\\p{L})[^.;]*(?<!\\p{L})(?:únicamente|exclusivamente)`);
// Una negación da la vuelta a la frase: «no deberá» y «en ningún caso podrá» prohíben; «no estará obligado» permite.
const NO_PODRA = `(?:no|tampoco|nunca)(?: (?:se|les?|los?|las?))* ${PUEDE}|(?:en ning[uú]n[oa]? \\p{L}+)(?!\\p{L})[^.;]*?(?<!\\p{L})${PUEDE}|ning[uú]n[oa]?(?!\\p{L})[^.,;]*?(?<!\\p{L})${PUEDE}`;
const DEBER = palabra(`deberán?|deben?|${NO_PODRA}|no se permit(?:en?|irán?)|(?<!(?:no|ni|tampoco) )(?:est(?:ar)?|qued(?:ar)?)án? (?:obligad|prohibid)[oa]s?|queda(?:n|rán?)? prohibid[oa]s?|se prohíben?|se abstendrán?|(?<!no (?:se )?)requerirán?|tendrán? (?:hasta|que|la obligación)`);
const PODER = palabra(`${PUEDE}|no (?:es|son|será|serán) (?:necesari|obligatori)[oa]s?|(?:no|ni|tampoco) est(?:ar)?án? obligad[oa]s?|no (?:se )?requerirán?`);
const PLAZO = palabra('a más tardar');
const sinNegar = (t) => t.replace(new RegExp(palabra(NO_PODRA), 'giu'), ' ');
export const permite = (t) => PODER.test(sinNegar(t)) && !LIMITE.test(t);
export const obliga = (t) => DEBER.test(t) || LIMITE.test(t) || DUDOSA.test(t) || (PLAZO.test(t) && !permite(t));
const PRIMERA = palabra('yo|mi|mis|mío|creo|opino|pienso|considero|recomiendo|sugiero|propongo|nuestr[oa]s?');
// Los rótulos de la pantalla dibujada hablan como la app: «Mis cuentas» no es Andrés.
const ROTULO = /^comparaciones\.\d+\.(antes|despues)\.piezas\.\d+\.[kv]$/;
// Un día que existe: «2027-06-31» tiene la forma correcta y no es una fecha.
const FECHA = { test: (s) => /^20\d\d-\d\d-\d\d$/.test(s) && !Number.isNaN(Date.parse(`${s}T12:00:00Z`)) && new Date(`${s}T12:00:00Z`).toISOString().startsWith(s) };

/** Cuándo se exige un punto obligatorio: un día, un mes («2028-01») o «por confirmar» cuando el texto oficial no lo deja claro. */
export const POR_CONFIRMAR = 'por confirmar';
const esPlazo = (s) => s === POR_CONFIRMAR || FECHA.test(/^\d{4}-\d{2}$/.test(s) ? `${s}-01` : s);
// Una recomendación dice qué revisar; «Guarda…» o «Muestra…» suena más tajante que lo que la norma sí exige.
const ORDEN = palabra('(?:guarda|muestra|pon|decide|deja|agrega|cambia|quita|crea|usa|haz)');

const lleno = (v) => typeof v === 'string' && v.trim() !== '';
/** El campo que se ve en cada pieza, según la forma. Sin él, la página diría «undefined». */
const TEXTO_DE = { flujo: 't', datos: 'campo', pantalla: 'v' };

/** Todos los textos de una nota, con su camino, para revisarlos parejo. */
function* textos(x, camino = '') {
  if (typeof x === 'string') yield [camino, x];
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) yield* textos(v, camino ? `${camino}.${k}` : k);
}

/** Huella de lo que Andrés leyó y del día en que lo aprobó. La escribe `npm run aprobar`. */
export const huellaDeNota = ({ huella, ...leido }) => createHash('sha256').update(JSON.stringify(leido)).digest('hex').slice(0, 12);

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
  if (n.revisada) si(n.huella === huellaDeNota(n), 'cambió después de que Andrés la aprobó: regresa «revisada» a null y pídele que la lea otra vez');
  si(n.revisada === null || n.revisada >= n.verificada, 'Andrés no puede haberla revisado antes de que se verificaran sus fuentes');
  si(ILUSTRACIONES_NOTA.includes(n.ilustracion), `la ilustración «${n.ilustracion}» no existe o lleva cobre («Decisión mía»): elige una de ${ILUSTRACIONES_NOTA.join(', ')}`);
  si(lleno(n.resumen.que) && lleno(n.resumen.quien), 'el «resumen» lleva «que» y «quien»');
  si(n.citas.some((c) => c.destacada), 'ninguna cita es «destacada»: «Lo que dice la norma» saldría vacía');
  if (n.relacionado !== undefined) si(lleno(n.relacionado?.texto) && /^\/(?:[a-z0-9-]+\/)+(?:#[a-z0-9-]+)?$/.test(n.relacionado?.ruta ?? ''), '«relacionado» lleva su texto y una página de este sitio, como /portfolio/guias-banxico/');
  si(n.vigencia.length && n.vigencia.every((v) => FECHA.test(v.fecha) && v.que), 'cada fecha de «vigencia» lleva su día y qué pasa ese día');

  const fuentes = new Map(n.fuentes.map((f) => [f.id, f]));
  si(fuentes.size === n.fuentes.length && fuentes.size > 0, 'las fuentes necesitan un id único');
  for (const f of n.fuentes) si(lleno(f.titulo), `la fuente ${f.id} no tiene título`);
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
    if (x.tipo === 'recomendado') si(!x.cita, `${donde}: una recomendación del agente de IA no lleva cita, porque la norma no la pide`);
  };
  si(n.comparaciones.length >= 1 && n.comparaciones.length <= 3, 'lleva de una a tres comparaciones de Antes y Después');
  n.comparaciones.forEach((c, i) => {
    const d = `comparación ${i + 1}`;
    si(FORMAS[c.forma], `${d}: la forma es flujo, pantalla o datos`);
    si(lleno(c.titulo) && lleno(c.despues.frase), `${d}: falta su «titulo» o la «frase» del Después`);
    si(c.antes.origen === 'ilustrativo' || (c.antes.origen === 'norma' && fuentes.has(c.antes.fuente)), `${d}: el Antes es «ilustrativo», o «norma» con su fuente`);
    for (const lado of ['antes', 'despues']) c[lado].piezas.forEach((x, j) => {
      const dd = `${d}, ${lado}, pieza ${j + 1}`;
      si(lleno(x[TEXTO_DE[c.forma]]), `${dd}: falta «${TEXTO_DE[c.forma]}», el texto que se ve`);
      const clabe = x.k === 'CLABE' ? x.v : x.campo === 'clabe' ? x.valor : '';
      si(!/^[\d ]+$/.test(clabe ?? '') || clabe.replace(/ /g, '').length === 18, `${dd}: la CLABE de ejemplo no tiene 18 dígitos`);
      const caben = lado === 'antes' ? ['igual', 'quita', 'omite'] : ['igual', 'nuevo', 'cambia'];
      if (!caben.includes(x.cambio)) { si(false, `${dd}: «${x.cambio}» no es ${caben.join(', ')}`); return; }
      if (x.cambio === 'igual') si(!x.tipo && !x.cita, `${dd}: lo que no cambia no lleva etiqueta ni cita`);
      else if (x.cambio === 'omite') si(!x.tipo && citas.has(x.cita), `${dd}: «Deja de exigirse» lleva la cita que lo prueba y ninguna etiqueta`);
      else respaldo(x, dd);
      if (x.cambio === 'quita') si(x.tipo === 'obligatorio', `${dd}: «Se quita» es solo para lo que la norma prohíbe; si lo propones tú, va como «igual» y se explica en el Después`);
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
    si(lleno(r.t), `${d}: falta «t», el texto del punto`);
    if (r.tipo === 'obligatorio') si(r.industrias?.every((k) => n.industrias[k]?.alcance === 'directo'), `${d}: dice «Obligatorio» a una industria a la que la norma le toca de forma indirecta; dale su propio punto recomendado`);
    if (r.tipo === 'obligatorio') si([r.desde, r.hasta].filter(Boolean).length === 1 && esPlazo(r.desde ?? r.hasta), `${d}: di «desde» o «hasta» cuándo se exige (AAAA-MM-DD, AAAA-MM o «${POR_CONFIRMAR}»)`);
    else si(!r.desde && !r.hasta, `${d}: solo lo obligatorio lleva fecha`);
    if (r.tipo === 'recomendado') si(!new RegExp(`^${ORDEN.source}`, 'iu').test(r.t ?? ''), `${d}: di qué revisar, no qué cambiar`);
    respaldo(r, d);
  });
  for (const k of ind) si(n.revisar.some((r) => r.industrias.includes(k)), `${k}: no tiene ningún punto que revisar`);

  // Palabras
  for (const [donde, t] of textos(n)) {
    si(!/espiralapp/i.test(t), `${donde}: nombra al empleador de Andrés`);
    if (/^(citas\.\d+\.texto|fuentes\.\d+\.(titulo|url)|en$|slug)/.test(donde)) continue;
    si(ROTULO.test(donde) || !PRIMERA.test(t), `${donde}: está en primera persona («${t.match(PRIMERA)?.[0]}»); la nota no es de Andrés`);
    si(!/debes cambiar|promedio de la industria|lo que usa la industria/i.test(t), `${donde}: di «qué revisar», y no afirmes qué usa la industria`);
    si(!/<\/?[a-z]/i.test(t), `${donde}: trae HTML`);
  }
  return p;
}

const DIR = new URL('./notas/', import.meta.url);
/** Todas las notas, de la más reciente a la más antigua. */
export const NOTAS = readdirSync(DIR).filter((f) => f.endsWith('.json')).map((archivo) => {
  let nota, problemas;
  try { nota = JSON.parse(readFileSync(new URL(archivo, DIR), 'utf8')); problemas = problemasDe(nota); }
  catch (e) { throw new Error(`src/notas/${archivo}: ${e.message}`, { cause: e }); }
  if (`${nota.slug}.json` !== archivo) problemas.push(`el archivo debe llamarse ${nota.slug}.json`);
  if (problemas.length) throw new Error(`src/notas/${archivo}:\n  · ${problemas.join('\n  · ')}`);
  return { ...nota, ruta: `/notas/${nota.slug}/`, version: huellaDeNota({ ...nota, revisada: null }) };
}).sort((a, b) => b.redactada.localeCompare(a.redactada) || a.slug.localeCompare(b.slug));

/** Notas que Andrés no ha aprobado: se ven en la vista previa y no se pueden publicar. */
export const SIN_REVISAR = NOTAS.filter((n) => !n.revisada);
