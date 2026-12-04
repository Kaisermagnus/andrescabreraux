// Genera styles/tokens.css a partir de design/tokens.json (sistema «Comprobante»).
// El JSON es la fuente de verdad: no edites tokens.css a mano.
import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const t = JSON.parse(await readFile(new URL('design/tokens.json', root), 'utf8'));

const light = [];
const dark = [];
for (const tok of t.color.tokens) {
  light.push(`  --${tok.name}: ${tok.value.light};`);
  if (tok.value.dark) dark.push(`  --${tok.name}: ${tok.value.dark};`);
}
const fam = t.type.families;
const fonts = [
  `  --font-serif: ${fam.serif};`,
  `  --font-sans: ${fam.sans};`,
  `  --font-mono: ${fam.mono};`,
];
const flat = (group) => group.tokens.map((x) => `  --${x.name}: ${x.value};`);
const shadow = t.shadow.tokens[0];
light.push(`  --${shadow.name}: ${shadow.value.light};`);
dark.push(`  --${shadow.name}: ${shadow.value.dark};`);

const css = `/* Generado por scripts/tokens.mjs desde design/tokens.json. No editar a mano. */
:root {
  color-scheme: light;
${fonts.join('\n')}
${flat(t.spacing).join('\n')}
${flat(t.radius).join('\n')}
${flat(t.layout).join('\n')}
${light.join('\n')}
}
/* Oscuro: sigue al sistema salvo que la persona elija «Claro» en Apariencia. */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    color-scheme: dark;
${dark.map((l) => '  ' + l).join('\n')}
  }
}
:root[data-theme="dark"] {
  color-scheme: dark;
${dark.join('\n')}
}
`;
await writeFile(new URL('styles/tokens.css', root), css);
console.log('styles/tokens.css actualizado');
