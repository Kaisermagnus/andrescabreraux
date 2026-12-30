// Arma la ficha del asistente: lo único que el modelo puede leer. Queda en dist-asistente/, que no se sube al repositorio.
//   node laboratorio/asistente-proveedores/generar.mjs
// La ficha sale del índice del buscador, que el sitio arma al compilar. Nada se copia a mano: si cambia el sitio, se
// vuelve a generar y cambia la ficha.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RECOMENDACIONES } from '../../src/recomendaciones.mjs';
import { site } from '../../src/site.mjs';
import { cifrasDe, instrucciones } from './instrucciones.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..', '..');
const SITIO = process.env.SITE_URL || 'https://kaisermagnus.github.io/andrescabreraux';
export const SALIDA = join(RAIZ, 'dist-asistente');

// Páginas que se leen completas. De los casos solo va la introducción: el detalle triplicaría el costo de cada pregunta.
const COMPLETAS = ['', 'portfolio/', 'sobre-mi/', 'trabajemos/', 'cv/', 'preguntas/'];
const SOLO_INICIO = /^(portfolio|notas)\/.+\/$|^como-pienso\/$/;
// Lo que no se manda al proveedor aunque el sitio lo publique:
//   · las recomendaciones: son datos de otras personas y el asistente no los necesita para hablar de Andrés;
//   · la entrada y el cierre de Preguntas rápidas: dicen «no es IA» y «nada se envía», y aquí las dos cosas serían falsas;
//   · Consultoría, Mentoría y Cómo empezamos mientras exista su marca de pendiente (la misma regla que Preguntas rápidas).
const NUNCA = new Set(['sobre-mi/#h-recomendaciones', 'preguntas/', 'preguntas/#h-otra']);
const EN_ESPERA = {
  'trabajemos/#h-consultoria': ['trabajemos-legal'],
  'trabajemos/#h-mentoria': ['trabajemos-legal', 'mentoria-formato'],
  'trabajemos/#h-empezar': ['trabajemos-legal'],
};

/** Convierte el índice del buscador en secciones numeradas. */
export function fichaDe(indice, pendientes, recomendaciones = RECOMENDACIONES) {
  const secciones = [];
  for (const d of indice.d) {
    const pag = indice.p[d.p];
    if (!COMPLETAS.includes(pag.u) && !(SOLO_INICIO.test(pag.u) && d.o)) continue;
    const u = pag.u + (d.a ? `#${d.a}` : '');
    if (NUNCA.has(u) || EN_ESPERA[u]?.some((m) => pendientes.has(m)) || !d.x) continue;
    // La portada abre con una recomendación: se quita la cita con el nombre de quien la escribió.
    const texto = (d.o && pag.u === '' ? d.x.replace(/«[^»]*»[^«»]*?Ver las \d+ recomendaciones/, '') : d.x)
      .replace(/\bEspiralapp\b/g, 'un agregador bancario') // en el asistente, el empleador va sin nombre (está en el CV)
      .replace(/, y no hay formularios ni cookies/g, ''); // con el asistente encendido, lo de los formularios sería falso
    const titulo = d.o || d.h === pag.t ? pag.t : `${d.h.replace(/\bEspiralapp\b/g, 'Agregador bancario')}, en ${pag.t}`;
    secciones.push({ id: `S${secciones.length + 1}`, titulo, u, texto: (d.o && !COMPLETAS.includes(pag.u) ? pag.e : texto).trim() });
  }
  // Lo que el asistente dice de sí mismo. El sitio publicado no lo dice porque hoy no hay IA.
  secciones.push({
    id: `S${secciones.length + 1}`, titulo: 'Aviso de privacidad', u: 'privacidad/',
    texto: 'Este asistente es una inteligencia artificial, no una persona ni Andrés. Lo que escribes se envía a un proveedor de inteligencia artificial para generar la respuesta. A quién se envía y qué se guarda está en el Aviso de privacidad.',
  });
  const todo = secciones.map((s) => `${s.titulo} ${s.texto}`).join('\n');
  const ajeno = recomendaciones.find((r) => todo.includes(r.nombre));
  if (ajeno) throw new Error(`La ficha nombra a quien escribió una recomendación (${ajeno.nombre}): son datos de otra persona`);
  const falso = todo.match(/no es IA|no se envía ni se guarda|no hay formularios/i);
  if (falso) throw new Error(`La ficha trae una frase que solo vale para las respuestas fijas: «${falso[0]}»`);
  const dato = todo.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+|\bEspiralapp\b/);
  if (dato) throw new Error(`La ficha trae un dato que no debe salir del sitio: ${dato[0]}`);
  return { sitio: `${SITIO}/`, linkedin: site.linkedin, secciones, cifras: cifrasDe(secciones) };
}

export function generar() {
  execFileSync(process.execPath, [join(RAIZ, 'scripts', 'build.mjs'), '--vista-previa'], { cwd: RAIZ, env: { ...process.env, SITE_URL: SITIO }, stdio: 'ignore' });
  const previa = join(RAIZ, 'dist-vista-previa');
  const assets = readdirSync(join(previa, 'assets'));
  const indice = JSON.parse(readFileSync(join(previa, 'assets', assets.find((n) => /^busqueda\.[0-9a-f]+\.json$/.test(n))), 'utf8'));
  const pendientes = new Set([...readFileSync(join(previa, 'trabajemos', 'index.html'), 'utf8').matchAll(/data-pendiente="([^"]+)"/g)].map((m) => m[1]));
  const ficha = fichaDe(indice, pendientes);

  rmSync(SALIDA, { recursive: true, force: true });
  mkdirSync(join(SALIDA, 'assets'), { recursive: true });
  writeFileSync(join(SALIDA, 'ficha.mjs'), `// Generado por laboratorio/asistente-proveedores/generar.mjs. No se edita a mano.\nexport default ${JSON.stringify(ficha)};\n`);
  // El panel usa los colores y las tipografías del sitio.
  cpSync(join(previa, 'assets', assets.find((n) => /^sitio\.[0-9a-f]+\.css$/.test(n))), join(SALIDA, 'assets', 'sitio.css'));
  cpSync(join(previa, 'fonts'), join(SALIDA, 'fonts'), { recursive: true });
  return ficha;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const ficha = generar();
  const tokens = Math.round(instrucciones(ficha).length / 3.2);
  console.log(`Listo en dist-asistente/ · ficha con ${ficha.secciones.length} secciones, ≈ ${tokens.toLocaleString('en-US')} tokens`);
}
