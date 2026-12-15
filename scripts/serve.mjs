// Servidor local para dist/ que se porta como el hosting real. Con un hosting que lee public/_headers (dominio propio),
// envía esas cabeceras; con GitHub Pages (site.cabeceras = false) no envía ninguna de seguridad, porque Pages ignora ese
// archivo y quien visita solo recibe la política en <meta>. Así la prueba ve lo mismo que producción, no lo que el
// archivo promete.
// Uso: npm run serve  →  http://localhost:4173
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from '../src/site.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.json': 'application/json',
};

/** Lee el formato _headers de Cloudflare Pages y Netlify: una ruta por línea y sus cabeceras con sangría. */
export function leerHeaders(texto) {
  const reglas = [];
  let actual = null;
  for (const linea of texto.split('\n')) {
    if (!linea.trim() || linea.trim().startsWith('#')) continue;
    if (/^\s/.test(linea)) {
      const i = linea.indexOf(':');
      if (actual && i > 0) actual.headers.push([linea.slice(0, i).trim(), linea.slice(i + 1).trim()]);
    } else {
      const patron = linea.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
      actual = { re: new RegExp(`^${patron}$`), headers: [] };
      reglas.push(actual);
    }
  }
  return reglas;
}

// Lo único que GitHub Pages manda de esto es su caché de 10 minutos para todo (Cache-Control: max-age=600, según
// github.com/orgs/community/discussions/11884). Sin ella, el navegador volvería a pedir tipografías y estilos en cada
// página y la prueba vería brincos al cambiar de idioma que en producción no pasan.
const COMO_GITHUB_PAGES = [{ re: /^/, headers: [['Cache-Control', 'max-age=600']] }];

export async function servidor(dist = join(ROOT, 'dist'), base = (process.env.BASE_PATH ?? '').replace(/\/$/, ''), { cabeceras = site.cabeceras } = {}) {
  const reglas = cabeceras ? leerHeaders(await readFile(join(dist, '_headers'), 'utf8')) : COMO_GITHUB_PAGES;
  return createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    let ruta;
    try {
      ruta = decodeURIComponent(url.pathname);
    } catch {
      res.writeHead(400).end();
      return;
    }
    // Con subruta (GitHub Pages de proyecto), todo vive bajo /<base>/ como en producción.
    if (base) ruta = ruta === base || ruta.startsWith(base + '/') ? ruta.slice(base.length) || '/' : '/__fuera_de_base__';
    const aplicar = (r) => reglas.filter((x) => x.re.test(ruta)).forEach((x) => x.headers.forEach(([k, v]) => r.setHeader(k, v)));
    let archivo = normalize(join(dist, ruta));
    if (!archivo.startsWith(dist + sep) && archivo !== dist) {
      res.writeHead(403).end();
      return;
    }
    try {
      if ((await stat(archivo)).isDirectory()) archivo = join(archivo, 'index.html');
      const cuerpo = await readFile(archivo);
      aplicar(res);
      res.writeHead(200, { 'Content-Type': TIPOS[extname(archivo)] ?? 'application/octet-stream' });
      res.end(cuerpo);
    } catch {
      const cuerpo = await readFile(join(dist, '404.html'));
      aplicar(res);
      res.writeHead(404, { 'Content-Type': TIPOS['.html'] });
      res.end(cuerpo);
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 4173);
  const modo = site.cabeceras ? 'con las cabeceras de public/_headers' : 'sin cabeceras de seguridad, como GitHub Pages';
  (await servidor()).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}${process.env.BASE_PATH ?? ''}/ (${modo})`));
}
