// Verificación de las Notas que redacta el agente de IA (src/notas.mjs, src/partials/nota.mjs, bloque 10 de sitio.js).
// La llama scripts/verify.mjs: una parte sin navegador y otra con él. El formato de cada nota lo revisa el build
// (problemasDe, en src/notas.mjs); aquí se cuida lo que ve quien lee:
//   · que nadie crea que la escribió Andrés: la autoría va arriba del título, y no hay cobre («Decisión mía»);
//   · que ninguna nota se publique sin su aprobación: en GitHub, una sola con «revisada» en null deja la verificación en
//     rojo, también en la propuesta de cambio, y así no se puede unir por accidente. En tu computadora solo avisa;
//   · que diga que no es asesoría legal y enlace a todas sus fuentes oficiales;
//   · que el filtro por industria funcione con teclado, sin JavaScript, y pase de la lista a la nota sin guardar nada.
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { NOTAS, SIN_REVISAR, INDUSTRIAS, obliga, permite } from '../src/notas.mjs';
import { site } from '../src/site.mjs';
import { esc } from '../src/components.mjs';
import { conFiltro } from '../src/partials/nota.mjs';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const LISTA = '/notas/';
const plano = (h) => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
const principal = (h) => (h.match(/<main[\s\S]*<\/main>/) || [h])[0];
/** Sin las citas textuales ni el título oficial de cada fuente: ahí manda la norma («Agente Relacionado»), no nuestra regla. */
const sinCitas = (h) => h.replace(/<blockquote[\s\S]*?<\/blockquote>|<ul class="fuentes">[\s\S]*?<\/ul>|<details class="n-citas">[\s\S]*?<\/details>/g, ' ');
/** Publicar es una versión final o cualquier corrida en GitHub (que siempre define CI). */
const PUBLICA = ['--release', '--publicar'].some((x) => process.argv.includes(x)) || Boolean(process.env.CI);

/** Sin navegador. */
export async function estatico({ DIST, html, falla }) {
  // La regla de «podrá» y «deberá», con sus negaciones: [frase, obliga, permite].
  for (const [t, o, p] of [
    ['deberán informar', 1, 0], ['no deberán cobrar', 1, 0], ['no podrán cobrar', 1, 0], ['no se podrá condicionar', 1, 0],
    ['en ningún caso las Entidades podrán cobrar', 1, 0], ['solo el equivalente a tres mil UDIS podrá corresponder', 1, 0],
    ['podrán informar', 0, 1], ['podrán pedir una prórroga a más tardar el 30 de junio', 0, 1],
    ['no estarán obligadas a recabar', 0, 1], ['no será necesario que soliciten', 0, 1],
    ['podrán requerir únicamente el Factor de Autenticación Categoría 2', 1, 1], ['el texto puede ser «Transferencia en validación»', 0, 1],
    ['requerirá al menos dos Factores de Autenticación', 1, 0], ['tendrán hasta el 14 de diciembre de 2026 para dar cumplimiento', 1, 0],
  ]) if (obliga(t) !== !!o || permite(t) !== !!p) falla('Notas', `la regla de «podrá» y «deberá» lee mal «${t}»`);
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
    const antes = plano(h.slice(0, h.indexOf('<h1')));
    if (!antes.includes('Redactada por un agente de IA')) falla(n.ruta, 'la nota no dice arriba del título que la redactó un agente de IA');
    if (/Opiniones personales/.test(html.get(n.ruta))) falla(n.ruta, 'el pie dice «Opiniones personales» en una nota que no escribió Andrés');
    if (n.revisada ? !antes.includes(`Revisada por ${site.nombre}`) : !/En revisión/.test(antes)) falla(n.ruta, `la nota no dice ${n.revisada ? 'quién la revisó' : 'que sigue en revisión'}`);
    if (/class="[^"]*\b(tag mia|postura)\b/.test(h)) falla(n.ruta, 'la nota usa la marca de «Decisión mía»: una nota del agente de IA no lleva decisiones de Andrés');
    if (!html.get(n.ruta).includes('Nota redactada por un agente de IA')) falla(n.ruta, 'la vista previa al compartir no dice que la redactó un agente de IA; en LinkedIn se leería como de Andrés');
    if (!h.includes('no es asesoría legal')) falla(n.ruta, 'falta el aviso de que la nota no es asesoría legal');
    for (const f of n.fuentes) if (!h.includes(`href="${esc(f.url)}"`)) falla(n.ruta, `la nota no enlaza a su fuente «${f.titulo}»`);
    for (const c of n.comparaciones) if (c.antes.origen === 'ilustrativo' && !/\(ejemplo ilustrativo\)/.test(h)) falla(n.ruta, 'un Antes sin fuente no dice que es un ejemplo ilustrativo');
  }
  for (const ruta of [LISTA, ...NOTAS.map((n) => n.ruta)]) {
    const suelto = plano(sinCitas(principal(html.get(ruta) ?? ''))).match(/.{0,30}\bagentes?\b(?! de IA).{0,20}/i);
    if (suelto) falla(ruta, `dice «agente» sin «de IA» («${suelto[0].trim()}»): en banca, un agente es una persona`);
  }

  if (SIN_REVISAR.length) {
    const cuales = SIN_REVISAR.map((n) => n.slug).join(', ');
    if (PUBLICA) falla('Notas', `${cuales}: ${site.nombre} todavía no ${SIN_REVISAR.length === 1 ? 'la' : 'las'} aprueba. Con su visto bueno: npm run aprobar -- <slug>@<versión>, con la versión que dice «En revisión» en la página que leyó`);
    else console.log(`Notas en revisión: ${cuales}. No se pueden publicar hasta que las apruebe.`);
  }
}

/** Con navegador: el filtro en la lista y en la nota. */
export async function enNavegador({ browser, base, falla, AxeBuilder }) {
  const D = 'Filtro de Notas';
  const visibles = (p, sel) => p.locator(sel).evaluateAll((els) => els.filter((e) => e.getClientRects().length).length);
  // Una industria que deja fuera alguna nota y cuya primera nota trae filtro (si sus puntos no cambian según la industria, no lo lleva).
  const k = Object.keys(INDUSTRIAS).find((x) => { const suyas = NOTAS.filter((n) => n.industrias[x]); return suyas.length && suyas.length < NOTAS.length && conFiltro(suyas[0]); });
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
      if (new URL(p.url()).hash !== `#para=${k}`) falla(donde, `la dirección no lleva la industria elegida: ${p.url()}`);
      const aviso = (await p.innerText('.por-industria [role="status"]')).trim();
      if (!aviso.startsWith(`${esperadas.length} nota`) || !aviso.includes(INDUSTRIAS[k])) falla(donde, `debajo del filtro dice «${aviso}» y no cuántas notas quedan`);
      await p.locator('.lista>li:visible a').first().click();
      await p.waitForURL(/\/notas\/[^/]+\//);
      if (!(await p.locator(`input[name="para"][value="${k}"]`).isChecked())) falla(donde, 'al abrir una nota se pierde la industria elegida en la lista');
      const nota = NOTAS.find((n) => new URL(p.url()).pathname.endsWith(n.ruta));
      const puntos = nota.revisar.filter((r) => r.industrias.includes(k)).length;
      if ((await visibles(p, '.n-puntos>li')) !== puntos) falla(donde, `en ${nota.ruta} se ven ${await visibles(p, '.n-puntos>li')} puntos y deben ser ${puntos}`);
      const vuelta = await p.locator('.back').getAttribute('href');
      if (!vuelta.endsWith(`#para=${k}`)) falla(donde, '«Volver a notas» pierde la industria elegida');
      if ((await p.locator('.siguiente a').last().getAttribute('href')).includes('para=')) falla(donde, '«Todas las notas» abre la lista filtrada');
      if (!(await p.locator('.n-autoria a').getAttribute('href')).endsWith('/notas/#agente')) falla(donde, 'el filtro cambió el enlace a cómo trabaja el agente de IA');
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
