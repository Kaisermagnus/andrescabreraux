// Servidor local para dist/ que aplica public/_headers, para probar con la misma política de seguridad que producción.
// Uso: npm run serve  →  http://localhost:4173
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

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

export async function servidor(dist = join(ROOT, 'dist'), base = (process.env.BASE_PATH ?? '').replace(/\/$/, '')) {
  const reglas = leerHeaders(await readFile(join(dist, '_headers'), 'utf8'));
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
  (await servidor()).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}${process.env.BASE_PATH ?? ''}/`));
}
