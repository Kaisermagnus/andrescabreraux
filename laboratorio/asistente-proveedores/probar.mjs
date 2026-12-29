// Panel para probar proveedores en tu computadora, antes de tener hosting.
//   node laboratorio/asistente-proveedores/generar.mjs     (arma la ficha; repítelo si cambió el sitio)
//   node laboratorio/asistente-proveedores/probar.mjs      → http://127.0.0.1:4180
// Las claves que pegues en el panel viven en la memoria de este programa y se pierden al cerrarlo. Si prefieres no
// pegarlas cada vez, guárdalas en un archivo FUERA de la carpeta del repositorio y arranca con: node --env-file=/ruta/claves.env …
import { createServer } from 'node:http';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PROVEEDORES } from './proveedores.mjs';
import { crearMotor } from './motor.mjs';

const AQUI = fileURLToPath(new URL('./', import.meta.url));
const DIST = fileURLToPath(new URL('../../dist-asistente/', import.meta.url));
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2' };

/** Solo se sirve lo que está en esta lista: ninguna dirección puede pedir otro archivo de tu computadora. */
function publicos() {
  const m = new Map();
  for (const f of readdirSync(AQUI)) if (f.endsWith('.mjs')) m.set(`/${f}`, join(AQUI, f));
  for (const f of readdirSync(join(AQUI, 'panel'))) m.set(`/panel/${f}`, join(AQUI, 'panel', f));
  for (const c of ['assets', 'fonts']) for (const f of readdirSync(join(DIST, c))) m.set(`/${c}/${f}`, join(DIST, c, f));
  return m;
}

export function servidor(motor, puerto) {
  const archivos = publicos();
  const casas = [`127.0.0.1:${puerto}`, `localhost:${puerto}`];
  return createServer(async (req, res) => {
    const enviar = (estado, cuerpo, tipo = 'application/json') => res.writeHead(estado, {
      'Content-Type': tipo, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Cross-Origin-Resource-Policy': 'same-origin',
      'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; connect-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'",
    }).end(cuerpo);
    // Otra página abierta en tu navegador no puede usar tus claves: ni con otro nombre de dominio ni desde otro origen.
    if (!casas.includes(req.headers.host)) return enviar(403, '{}');
    const ruta = req.url.split('?')[0];

    if (ruta.startsWith('/api/')) {
      const accion = ruta.slice(5);
      if (req.method !== 'POST' || !casas.some((c) => req.headers.origin === `http://${c}`) || req.headers['content-type'] !== 'application/json' || !Object.hasOwn(motor, accion)) return enviar(403, '{}');
      let texto = '';
      for await (const parte of req) if ((texto += parte).length > 4096) return enviar(413, '{}');
      try {
        return enviar(200, JSON.stringify(await motor[accion](JSON.parse(texto || '{}'))));
      } catch (e) {
        return enviar(400, JSON.stringify({ error: e instanceof SyntaxError ? 'Petición ilegible' : e.message }));
      }
    }

    if (ruta === '/') return res.writeHead(302, { Location: '/panel/index.html' }).end();
    const archivo = archivos.get(ruta);
    if (req.method !== 'GET' || !archivo) return enviar(404, '{}');
    const datos = readFileSync(archivo);
    return enviar(200, ruta === '/panel/index.html' ? String(datos).replace('data-modo="ensayo"', 'data-modo="local"') : datos, TIPOS[extname(ruta)] ?? 'application/octet-stream');
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!existsSync(join(DIST, 'ficha.mjs'))) {
    console.error('Falta la ficha. Primero corre: node laboratorio/asistente-proveedores/generar.mjs');
    process.exit(1);
  }
  const { default: ficha } = await import(pathToFileURL(join(DIST, 'ficha.mjs')));
  const claves = Object.fromEntries(Object.entries(PROVEEDORES).map(([id, p]) => [id, process.env[p.secreto]]));
  const puerto = Number(process.env.PORT || 4180);
  servidor(crearMotor({ ficha, claves }), puerto).listen(puerto, '127.0.0.1', () => {
    console.log(`Panel: http://127.0.0.1:${puerto}`);
    const con = Object.entries(claves).filter(([, c]) => c).map(([id]) => PROVEEDORES[id].nombre);
    console.log(con.length ? `Con clave (gastan de verdad): ${con.join(', ')}` : 'Sin claves: todo es ensayo y nada sale de esta computadora.');
  });
}
