// Simulación del asistente con IA (v2 de «Preguntas rápidas»), pedida por Andrés el 17 de diciembre de 2026:
// probar en local cómo respondería un asistente que primero usa las respuestas aprobadas y solo llama a la IA
// cuando no hay una. Aquí la IA está simulada: no hay llave, no hay servidor y nada sale del navegador.
//
// Uso:  node laboratorio/asistente-ia/generar.mjs   →   dist-simulacion/ (se abre con un servidor estático o se
// publica como artefacto). Toma los datos del propio sitio para no copiar nada a mano:
//   · el banco y las reglas de la v1 (el mismo JSON que usa /preguntas/),
//   · el índice del buscador (para armar el borrador de la «IA»),
//   · la trayectoria, las herramientas y «Fuera del trabajo» de Sobre mí, y las cifras de site.anios.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from '../../src/site.mjs';
import { TRAYECTORIA, FUERA, HERRAMIENTAS } from '../../src/pages/sobre-mi.mjs';
import { RECOMENDACIONES } from '../../src/recomendaciones.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..', '..');
const SITIO = process.env.SITE_URL || 'https://kaisermagnus.github.io/andrescabreraux';
const PREVIA = join(RAIZ, 'dist-vista-previa');
const SALIDA = join(RAIZ, 'dist-simulacion');

// 1. El sitio en modo vista previa: rutas relativas, así la hoja de estilos encuentra sus tipografías.
execFileSync(process.execPath, [join(RAIZ, 'scripts', 'build.mjs'), '--vista-previa'], { cwd: RAIZ, env: { ...process.env, SITE_URL: SITIO }, stdio: 'inherit' });

rmSync(SALIDA, { recursive: true, force: true });
mkdirSync(join(SALIDA, 'assets'), { recursive: true });
mkdirSync(join(SALIDA, 'datos'), { recursive: true });
const assets = readdirSync(join(PREVIA, 'assets'));
const uno = (re) => {
  const f = assets.find((n) => re.test(n));
  if (!f) throw new Error(`No encontré ${re} en dist-vista-previa/assets`);
  return join(PREVIA, 'assets', f);
};
cpSync(uno(/^sitio\.[0-9a-f]+\.css$/), join(SALIDA, 'assets', 'sitio.css'));
cpSync(join(PREVIA, 'fonts'), join(SALIDA, 'fonts'), { recursive: true });
cpSync(uno(/^preguntas\.[0-9a-f]+\.json$/), join(SALIDA, 'datos', 'preguntas.json'));
cpSync(uno(/^busqueda\.[0-9a-f]+\.json$/), join(SALIDA, 'datos', 'busqueda.json'));
for (const f of ['index.html', 'sim.css', 'sim.js']) cpSync(join(AQUI, f), join(SALIDA, f));

// 2. La «ficha» que recibiría el modelo: el texto de las páginas que respaldan las respuestas. Se estima en tokens
//    (~3.2 caracteres por token en español); con llave se mide exacto con count_tokens.
const texto = (ruta) => readFileSync(join(PREVIA, ruta), 'utf8')
  .replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ')
  .replace(/<header[\s\S]*?<\/header>/, ' ').replace(/<footer[\s\S]*?<\/footer>/, ' ')
  .replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
const FICHA = ['index.html', 'cv/index.html', 'sobre-mi/index.html', 'trabajemos/index.html', 'preguntas/index.html', 'portfolio/index.html'];
const caracteres = FICHA.reduce((n, r) => n + texto(r).length, 0) + readFileSync(join(PREVIA, 'llms.txt'), 'utf8').length;
const SISTEMA = 1200; // instrucciones fijas: voz, reglas de respaldo, fuera de alcance y formato de salida

// 3. Precios de Claude Haiku 5.5 (USD por millón de tokens, prompts de hasta 100 mil tokens), verificados el
//    17 de diciembre de 2026 en https://platform.claude.com/docs/en/about-claude/pricing
const precios = {
  modelo: 'Claude Haiku 5.5', verificado: '2026-12-17', fuente: 'https://platform.claude.com/docs/en/about-claude/pricing',
  entrada: 0.10, salida: 0.50, cacheEscritura5m: 0.125, cacheLectura: 0.01, umbral: 100000,
};

// 4. Página de reservas de Google Calendar de Andrés (cuenta gratis: una sola página), 17 de diciembre de 2026.
//    Cuando llegue al sitio real, va en la configuración del sitio junto a site.linkedin.
const AGENDA = 'https://calendar.app.google/KVWdoKKiS7SF3HxdA';

// 5. Las recomendaciones de LinkedIn que publica Sobre mí (las 18, decisión de Andrés del 20 de diciembre de 2026).
const anioReco = (r) => Number(r.fecha.slice(0, 4));
const recomendaciones = {
  total: RECOMENDACIONES.length,
  desde: Math.min(...RECOMENDACIONES.map(anioReco)),
  hasta: Math.max(...RECOMENDACIONES.map(anioReco)),
  seleccion: RECOMENDACIONES.map((r) => ({ nombre: r.nombre, cargo: r.cargo, empresa: r.empresa, anio: anioReco(r), idioma: r.idioma, publicos: r.publicos, frase: r.frase || r.texto.join(' '), texto: r.texto.join(' ') })),
};

writeFileSync(join(SALIDA, 'datos', 'sim.json'), JSON.stringify({
  v: 1,
  sitio: SITIO + '/',
  linkedin: site.linkedin,
  agenda: AGENDA,
  recomendaciones,
  anios: site.anios,
  trayectoria: TRAYECTORIA.map(({ cuando, etapa, donde, hice, aprendi }) => ({ cuando, etapa, donde, hice, aprendi })),
  fuera: FUERA.map(([t, d]) => ({ t, d })),
  herramientas: HERRAMIENTAS.map(([t, lista]) => ({ t, lista })),
  ficha: { paginas: FICHA.map((r) => '/' + r.replace(/index\.html$/, '')), caracteres, tokens: Math.round(caracteres / 3.2) + SISTEMA },
  precios,
}, null, 1));

console.log(`Simulación lista en dist-simulacion/ · ficha ≈ ${Math.round(caracteres / 3.2) + SISTEMA} tokens`);
