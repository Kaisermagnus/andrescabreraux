// Genera el sitio estático en dist/. Sin dependencias: solo Node 22.
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { layout } from '../src/layout.mjs';
import { site } from '../src/site.mjs';

import inicio from '../src/pages/inicio.mjs';
import portfolio from '../src/pages/portfolio.mjs';
import caso01 from '../src/pages/caso-01.mjs';
import caso00 from '../src/pages/caso-00.mjs';
import notas from '../src/pages/notas.mjs';
import notaPodra from '../src/pages/nota-podra.mjs';
import cv from '../src/pages/cv.mjs';
import resume from '../src/pages/resume.mjs';
import privacidad from '../src/pages/privacidad.mjs';
import accesibilidad from '../src/pages/accesibilidad.mjs';
import noEncontrada from '../src/pages/no-encontrada.mjs';

const PAGES = [inicio, portfolio, caso01, caso00, notas, notaPodra, cv, resume, privacidad, accesibilidad, noEncontrada];
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const DIST = join(ROOT, 'dist');
const CSS = ['styles/fonts.css', 'styles/tokens.css', 'styles/comprobante.css', 'styles/site.css'];

const huella = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 12);

async function asset(nombre, ext, contenido) {
  const ruta = `/assets/${nombre}.${huella(contenido)}.${ext}`;
  await writeFile(join(DIST, ruta), contenido);
  return ruta;
}

await rm(DIST, { recursive: true, force: true });
await mkdir(join(DIST, 'assets'), { recursive: true });
await cp(join(ROOT, 'public'), DIST, { recursive: true });

const css = (await Promise.all(CSS.map((f) => readFile(join(ROOT, f), 'utf8')))).join('\n');
const js = await readFile(join(ROOT, 'src/js/sitio.js'), 'utf8');
const assets = { css: await asset('sitio', 'css', css), js: await asset('sitio', 'js', js) };

const urls = [];
for (const page of PAGES) {
  const p = page();
  const html = layout({ ...p, assets });
  const file = p.file ?? join(p.path, 'index.html');
  const out = join(DIST, file);
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, html);
  if (!p.noindex) urls.push(p.path);
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${site.url}${u}</loc><lastmod>${site.actualizado}</lastmod></url>`).join('\n')}
</urlset>
`;
await writeFile(join(DIST, 'sitemap.xml'), sitemap);
console.log(`Listo: ${PAGES.length} páginas en dist/ · ${assets.css} · ${assets.js}`);
