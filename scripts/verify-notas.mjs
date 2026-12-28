// Verificación de las Notas que redacta el agente de IA (src/notas.mjs, src/partials/nota.mjs, bloque 10 de sitio.js).
// La llama scripts/verify.mjs: una parte sin navegador y otra con él. El formato de cada nota lo revisa el build
// (problemasDe, en src/notas.mjs); aquí se cuida lo que ve quien lee:
//   · que nadie crea que la escribió Andrés: la autoría va antes del primer título, y no hay cobre («Decisión mía»);
//   · que ninguna nota se publique sin su aprobación: en main, una sola con «revisada» en null detiene la publicación;
//   · que diga que no es asesoría legal y enlace a todas sus fuentes oficiales;
//   · que el filtro por industria funcione con teclado, sin JavaScript, y pase de la lista a la nota sin guardar nada.
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { NOTAS, SIN_REVISAR, INDUSTRIAS } from '../src/notas.mjs';
import { site } from '../src/site.mjs';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const LISTA = '/notas/';
const plano = (h) => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
const principal = (h) => (h.match(/<main[\s\S]*<\/main>/) || [h])[0];
/** Publicar es una versión final o un cambio que ya está en main (lo que GitHub Pages va a mostrar). */
const PUBLICA = process.argv.includes('--release') || process.env.GITHUB_REF === 'refs/heads/main';

/** Sin navegador. */
export async function estatico({ DIST, html, falla }) {
  const css = (await readdir(join(DIST, 'assets'))).filter((a) => a.endsWith('.css'));
  const estilos = (await Promise.all(css.map((f) => readFile(join(DIST, 'assets', f), 'utf8')))).join('');
  for (const k of Object.keys(INDUSTRIAS)) {
    if (!new RegExp(`input\\[value="?${k}"?\\]:checked\\) \\[data-para\\]:not\\(\\[data-para~="?${k}"?\\]\\)`).test(estilos)) falla('Notas', `falta la regla del filtro para «${INDUSTRIAS[k]}» en styles/site.css`);
  }

  const lista = principal(html.get(LISTA) ?? '');
  if (!/Las redacta un <a href="#agente">agente de IA<\/a>/.test(lista)) falla(LISTA, 'la lista no dice, arriba, que las notas las redacta un agente de IA');
  for (const n of NOTAS) {
    const h = principal(html.get(n.ruta) ?? '');
    if (!h) { falla(n.ruta, 'la nota no tiene página'); continue; }
    if (!lista.includes(`${n.ruta}"`)) falla(LISTA, `la lista no enlaza a «${n.titulo}»`);
    const antes = plano(h.slice(0, h.indexOf('<h2')));
    if (!antes.includes('Redactada por un agente de IA')) falla(n.ruta, 'la nota no dice que la redactó un agente de IA antes de su primer título');
    if (n.revisada ? !antes.includes(`Revisada por ${site.nombre}`) : !/En revisión/.test(antes)) falla(n.ruta, `la nota no dice ${n.revisada ? 'quién la revisó' : 'que sigue en revisión'}`);
    if (/class="[^"]*\b(tag mia|postura)\b/.test(h)) falla(n.ruta, 'la nota usa la marca de «Decisión mía»: una nota del agente de IA no lleva decisiones de Andrés');
    if (!html.get(n.ruta).includes('Nota redactada por un agente de IA')) falla(n.ruta, 'la vista previa al compartir no dice que la redactó un agente de IA; en LinkedIn se leería como de Andrés');
    if (!h.includes('no es asesoría legal')) falla(n.ruta, 'falta el aviso de que la nota no es asesoría legal');
    for (const f of n.fuentes) if (!h.includes(`href="${f.url}"`)) falla(n.ruta, `la nota no enlaza a su fuente «${f.titulo}»`);
    for (const c of n.comparaciones) if (c.antes.origen === 'ilustrativo' && !/\(ejemplo ilustrativo\)/.test(h)) falla(n.ruta, 'un Antes sin fuente no dice que es un ejemplo ilustrativo');
  }
  for (const ruta of [LISTA, ...NOTAS.map((n) => n.ruta)]) {
    const suelto = plano(principal(html.get(ruta) ?? '')).match(/.{0,30}\bagentes?\b(?! de IA).{0,20}/i);
    if (suelto) falla(ruta, `dice «agente» sin «de IA» («${suelto[0].trim()}»): en banca, un agente es una persona`);
  }

  if (SIN_REVISAR.length) {
    const cuales = SIN_REVISAR.map((n) => `«${n.titulo}»`).join(', ');
    if (PUBLICA) falla('Notas', `${cuales}: ${site.nombre} todavía no ${SIN_REVISAR.length === 1 ? 'la' : 'las'} aprueba. Pon la fecha en «revisada» solo con su visto bueno`);
    else console.log(`Notas en revisión: ${cuales}. No se pueden publicar hasta que «revisada» tenga fecha.`);
  }
}

/** Con navegador: el filtro en la lista y en la nota. */
export async function enNavegador({ browser, base, falla, AxeBuilder }) {
  const D = 'Filtro de Notas';
  const visibles = (p, sel) => p.locator(sel).evaluateAll((els) => els.filter((e) => e.getClientRects().length).length);
  // Una industria que deja fuera alguna nota y cuya primera nota trae filtro (las de una sola industria no lo llevan).
  const k = Object.keys(INDUSTRIAS).find((x) => NOTAS.some((n) => !n.industrias[x]) && Object.keys(NOTAS.find((n) => n.industrias[x])?.industrias ?? {}).length > 1);
  if (!k) return;
  const esperadas = NOTAS.filter((n) => n.industrias[k]);
  for (const conJs of [true, false]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: conJs });
    const p = await ctx.newPage();
    p.setDefaultTimeout(5000);
    const donde = conJs ? D : `${D}, sin JavaScript`;
    try {
      await p.goto(base + LISTA, { waitUntil: 'load' });
      if ((await visibles(p, '.lista>li')) !== NOTAS.length) falla(donde, 'al llegar no se ven todas las notas');
      // Con teclado: foco en la opción elegida y flechas hasta la industria, como cualquier grupo de botones de opción.
      await p.locator('input[name="para"]').first().focus();
      for (let n = 0; n < 10 && !(await p.locator(`input[name="para"][value="${k}"]`).isChecked()); n++) await p.keyboard.press('ArrowRight');
      if (!(await p.locator(`input[name="para"][value="${k}"]`).isChecked())) falla(donde, `con las flechas no se llega a «${INDUSTRIAS[k]}»`);
      if ((await visibles(p, '.lista>li')) !== esperadas.length) falla(donde, `con «${INDUSTRIAS[k]}» se ven ${await visibles(p, '.lista>li')} notas y deben ser ${esperadas.length}`);
      if (!conJs) continue;
      if (new URL(p.url()).search !== `?para=${k}`) falla(donde, `la dirección no lleva la industria elegida: ${p.url()}`);
      const aviso = (await p.textContent('.por-industria [role="status"]')).trim();
      if (!aviso.startsWith(`${esperadas.length} nota`) || !aviso.includes(INDUSTRIAS[k])) falla(donde, `el lector de pantalla oye «${aviso}» y no cuántas notas quedan`);
      await p.locator('.lista>li:visible a').first().click();
      await p.waitForURL(/\/notas\/[^/]+\//);
      if (!(await p.locator(`input[name="para"][value="${k}"]`).isChecked())) falla(donde, 'al abrir una nota se pierde la industria elegida en la lista');
      const nota = NOTAS.find((n) => new URL(p.url()).pathname.endsWith(n.ruta));
      const puntos = nota.revisar.filter((r) => r.industrias.includes(k)).length;
      if ((await visibles(p, '.n-puntos>li')) !== puntos) falla(donde, `en ${nota.ruta} se ven ${await visibles(p, '.n-puntos>li')} puntos y deben ser ${puntos}`);
      const vuelta = await p.locator('.back').getAttribute('href');
      if (!vuelta.endsWith(`?para=${k}`)) falla(donde, '«Volver a notas» pierde la industria elegida');
      for (const f of nota.fuentes) if (!(await p.locator('.fuentes a').evaluateAll((as) => as.map((a) => a.getAttribute('href')))).includes(f.url)) falla(donde, `el filtro cambió la dirección de una fuente oficial: ${f.url}`);
      const guardado = await p.evaluate(() => [Object.keys(localStorage).length, Object.keys(sessionStorage).length, document.cookie.length]);
      if (guardado.some(Boolean)) falla(donde, `el filtro guardó algo en el navegador (${guardado.join(', ')}); el aviso de privacidad dice que no`);
      const axe = await new AxeBuilder({ page: p }).withTags(TAGS).analyze();
      for (const v of axe.violations) falla(donde, `axe con una industria elegida: ${v.id} (${v.nodes.length})`);
    } catch (e) {
      falla(donde, `la prueba se detuvo: ${e.message.split('\n')[0]}`);
    } finally {
      await ctx.close();
    }
  }
}
