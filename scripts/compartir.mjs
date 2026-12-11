// Dibuja las imágenes para compartir (1200 × 630 px) en public/compartir/ con Chromium: `npm run compartir`.
// Una por tarjeta de src/compartir.mjs. El nombre lleva la huella del texto y del diseño: si nada cambió, no se dibuja
// de nuevo; las que ya no usa ninguna página se borran. Después: `npm run build` y `npm run verify`.
// Variable opcional CHROMIUM_PATH para usar un Chromium ya instalado.
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ANCHO, ALTO, CARPETA, plantilla, tarjetasDe } from '../src/compartir.mjs';
import { paginasFijas } from '../src/paginas.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const SALIDA = join(ROOT, 'public', CARPETA);
const TODAS = process.argv.includes('--todas');

// Las tarjetas que usa alguna página (las de /preguntas/ y /buscar/ son la general de su idioma, ya incluida).
const tarjetas = [...new Map([...tarjetasDe(paginasFijas()).values()].map((t) => [t.archivo, t])).values()];

// Tipografías del sitio incrustadas: la página de dibujo no carga nada de fuera.
const fuente = async (familia, peso, archivo) => {
  const b64 = (await readFile(join(ROOT, 'public/fonts', archivo))).toString('base64');
  return `@font-face{font-family:"${familia}";font-weight:${peso};font-style:normal;src:url(data:font/woff2;base64,${b64}) format("woff2")}`;
};
const fuentes = (await Promise.all([
  fuente('Newsreader', 500, 'newsreader-latin-500-normal.woff2'),
  fuente('Archivo', 400, 'archivo-latin-400-normal.woff2'),
  fuente('Archivo', 500, 'archivo-latin-500-normal.woff2'),
  fuente('Archivo', 600, 'archivo-latin-600-normal.woff2'),
])).join('');

await mkdir(SALIDA, { recursive: true });
const pendientes = tarjetas.filter((t) => TODAS || !existsSync(join(SALIDA, t.archivo)));

if (pendientes.length) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const page = await browser.newPage({ viewport: { width: ANCHO, height: ALTO }, deviceScaleFactor: 1 });
  for (const t of pendientes) {
    await page.setContent(plantilla(t).replace('<style>', `<style>${fuentes}`), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    // Nada se sale del lienzo ni se encima con el arte: si un título no cabe, la tarjeta no se publica.
    const problema = await page.evaluate(({ ancho, alto }) => {
      for (const el of document.querySelectorAll('.arriba, .abajo')) {
        const r = el.getBoundingClientRect();
        if (r.left < 0 || r.top < 0 || r.right > ancho || r.bottom > alto) return `${el.className} se sale del lienzo`;
      }
      // Cada papel del arte contra cada renglón de texto, con 16 px de aire.
      const papeles = [...document.querySelectorAll('.arte rect')].map((p) => p.getBoundingClientRect());
      const choca = (a, b) => a.left < b.right + 16 && b.left - 16 < a.right && a.top < b.bottom + 16 && b.top - 16 < a.bottom;
      for (const el of document.querySelectorAll('.arriba > *, .abajo > *')) {
        const rango = document.createRange();
        rango.selectNodeContents(el);
        for (const r of rango.getClientRects()) if (papeles.some((p) => choca(r, p))) return `«${el.textContent.trim().slice(0, 40)}» se encima con el arte`;
      }
      return null;
    }, { ancho: ANCHO, alto: ALTO });
    if (problema) throw new Error(`Compartir ${t.base}: ${problema}`);
    await page.screenshot({ path: join(SALIDA, t.archivo), type: 'png' });
    console.log(`dibujada ${CARPETA}/${t.archivo}`);
  }
  await browser.close();
}

const vigentes = new Set(tarjetas.map((t) => t.archivo));
for (const f of await readdir(SALIDA)) {
  if (f.endsWith('.png') && !vigentes.has(f)) {
    await rm(join(SALIDA, f));
    console.log(`borrada ${CARPETA}/${f} (ya no la usa ninguna página)`);
  }
}
console.log(`Listo: ${tarjetas.length} imágenes para compartir, ${pendientes.length} dibujadas.`);
