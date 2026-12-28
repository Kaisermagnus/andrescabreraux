// npm run aprobar -- <slug>@<versión> [<slug>@<versión>…]: anota en cada nota la fecha de hoy («revisada») y su huella.
// La versión es la que dice «En revisión» en la página que Andrés leyó: si el texto cambió desde entonces, no se aprueba.
// Se corre solo con su visto bueno escrito. Si la nota cambia después, aunque sea una coma, el build se detiene
// (src/notas.mjs) hasta que la vuelva a leer. Al agente de IA que las redacta se lo impide scripts/limites-notas.mjs.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { huellaDeNota, problemasDe } from '../src/notas.mjs';
import { hoy } from '../src/fechas.mjs';

const pedidas = process.argv.slice(2).map((a) => a.split('@'));
const slugs = pedidas.map(([s]) => s);
const archivo = (slug) => new URL(`../src/notas/${slug}.json`, import.meta.url);
const falta = slugs.find((s) => !existsSync(archivo(s)));
if (!slugs.length || falta) {
  console.error(falta ? `No existe src/notas/${falta}.json` : 'Di qué nota y qué versión leyó: npm run aprobar -- qr-para-recibir@4afb9efcb60b');
  process.exit(1);
}
for (const [slug, leida] of pedidas) {
  const texto = readFileSync(archivo(slug), 'utf8');
  const deHoy = huellaDeNota({ ...JSON.parse(texto), revisada: null });
  if (leida !== deHoy) {
    console.error(`${slug}: no se aprobó. Andrés leyó la versión ${leida ?? '(falta decir cuál)'} y la de ahora es ${deHoy}: tiene que leer la de ahora.`);
    process.exit(1);
  }
  const nota = { ...JSON.parse(texto), revisada: hoy() };
  nota.huella = huellaDeNota(nota);
  const nuevo = texto.replace(/"revisada"\s*:\s*(?:null|"[^"]*")(?:\s*,\s*"huella"\s*:\s*"[^"]*")?/, `"revisada": "${nota.revisada}",\n  "huella": "${nota.huella}"`);
  const quedo = JSON.parse(nuevo);
  const problemas = quedo.huella === nota.huella ? problemasDe(quedo) : ['no encontré «revisada» para ponerle la fecha'];
  if (problemas.length) {
    console.error(`${slug}: NO quedó aprobada y no se escribió nada.\n  · ${problemas.join('\n  · ')}`);
    process.exit(1);
  }
  writeFileSync(archivo(slug), nuevo);
  console.log(`${slug}: aprobada el ${nota.revisada} (${nota.huella})`);
}
