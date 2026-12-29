// Verificación de los métodos y las herramientas de «Lo que hago» (src/pages/inicio.mjs, bloque 11 de sitio.js).
// La llama scripts/verify.mjs: una parte sin navegador y otra con él. Andrés, 28 de diciembre de 2026: en celular cada
// grupo muestra una fila con los chips que él eligió y una flecha que despliega los demás. Se cuida:
//   · que la flecha diga qué abre, anuncie su estado, mida 44 × 44 px y no cambie de lugar al abrir;
//   · que se vean 2 o más chips, en su orden, sin cortar ninguno a la mitad ni pasar de una fila, también con el texto
//     agrandado o más espaciado (WCAG 1.4.4 y 1.4.12);
//   · que el buscador del sitio lleve a la sección con los grupos abiertos, y que cambiar de idioma con uno abierto llegue
//     al mismo punto;
//   · que en escritorio, al imprimir y sin JavaScript se vean todos y no haya flecha.
import { PILARES } from '../src/pages/inicio.mjs';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const PORTADAS = [['/', 'es'], ['/en/', 'en']];
const NOMBRES = {
  es: { metodos: ['Métodos', 'Más métodos'], herramientas: ['Herramientas', 'Más herramientas'] },
  en: { metodos: ['Methods', 'More methods'], herramientas: ['Tools', 'More tools'] },
};

/** Los grupos que debe mostrar la portada, en orden: sus chips y los que Andrés eligió para celular. */
const esperados = (i) => PILARES.flatMap((p) => ['metodos', 'herramientas'].map((k) => {
  const [rotulo, mas] = NOMBRES[i][k];
  return { pilar: p[i].titulo, rotulo, chips: p[i][k], elegidos: p.celular[k].map((n) => p[i][k][p.es[k].indexOf(n)]), flecha: `${mas}: ${p[i].titulo}` };
}));

/** Sin navegador. */
export function estatico({ html, falla }) {
  for (const [ruta, i] of PORTADAS) {
    const sec = ((html.get(ruta) ?? '').match(/<section[^>]*id="que-hago"[\s\S]*?<\/section>/) || [])[0] ?? '';
    const grupos = [...sec.matchAll(/<div class="hago-grupo"><p class="hago-k" id="([^"]+)">([^<]+)<\/p>([\s\S]*?)<\/ul>(?:<\/div>)?<\/div>/g)];
    const debe = esperados(i);
    if (grupos.length !== debe.length) falla(ruta, `«Lo que hago» debe tener ${debe.length} grupos de chips y tiene ${grupos.length}`);
    grupos.forEach(([, id, rotulo, resto], n) => {
      const e = debe[n];
      if (!e) return;
      const donde = `${ruta} · ${e.pilar} · ${rotulo}`;
      if (rotulo !== e.rotulo) falla(donde, `el grupo debe llamarse «${e.rotulo}»`);
      if (!resto.includes(`<ul aria-labelledby="${id}" class="chips"`)) falla(donde, 'la lista no se nombra con su rótulo visible');
      const boton = resto.match(/<button ([^>]*)>/);
      if (!boton) { falla(donde, 'no lleva la flecha que despliega los demás en celular'); return; }
      for (const a of ['aria-expanded="false"', 'type="button"', `aria-controls="${id}-lista"`]) if (!boton[1].includes(a)) falla(donde, `a la flecha le falta ${a}`);
      if (!/\shidden\b/.test(boton[1])) falla(donde, 'la flecha debe empezar con hidden: sin JavaScript no hace nada');
      if (!resto.includes(` id="${id}-lista"`)) falla(donde, 'la flecha no señala a su lista (aria-controls)');
      if (resto.indexOf('<button') > resto.indexOf('<ul')) falla(donde, 'la flecha va antes de la lista en el código: lo que despliega debe quedar después');
    });
  }
}

/** Lo que se ve de cada grupo: chips a la vista (enteros o cortados), filas y la flecha. */
const medir = () => [...document.querySelectorAll('#que-hago .hago-grupo')].map((g) => {
  const ul = g.querySelector('ul'), caja = ul.getBoundingClientRect();
  const recorta = getComputedStyle(ul).overflowY !== 'visible';
  const m = g.querySelector('.chips-mas'), se = m?.checkVisibility(), r = se ? m.getBoundingClientRect() : null, f = se ? m.querySelector('path').getBoundingClientRect() : null;
  const giro = se ? getComputedStyle(m.querySelector('svg')).transform !== 'none' : false;
  const chips = [...ul.children].filter((c) => c.checkVisibility()).map((c) => ({ t: c.textContent, r: c.getBoundingClientRect() })).filter((c) => !recorta || c.r.top < caja.bottom - 0.5)
    .sort((a, b) => a.r.top - b.r.top || a.r.left - b.r.left);
  return {
    chips: chips.map((c) => c.t),
    cortados: chips.filter((c) => recorta && c.r.bottom > caja.bottom + 0.5).map((c) => c.t),
    filas: new Set(chips.map((c) => Math.round(c.r.top))).size,
    flecha: r && { giro, enFila: Math.abs((f.top + f.bottom) / 2 - (chips[0].r.top + chips[0].r.bottom) / 2) <= 2, ancho: r.width, alto: r.height, nombre: m.textContent.trim(), abierta: m.getAttribute('aria-expanded'), encima: chips.some((c) => c.r.top < f.bottom && c.r.bottom > f.top && c.r.right > f.left - 2) },
  };
});

/** Con navegador. */
export async function enNavegador({ browser, base, falla, AxeBuilder }) {
  const abrir = async (ruta, width, opciones = {}) => {
    const ctx = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: 'reduce', ...(width < 800 ? { hasTouch: true, isMobile: true } : {}), ...opciones });
    const p = await ctx.newPage();
    p.setDefaultTimeout(5000);
    await p.goto(base + ruta, { waitUntil: 'load' });
    if (opciones.javaScriptEnabled !== false) await p.evaluate(() => document.fonts.ready.then(() => true));
    return { ctx, p };
  };
  await Promise.all(PORTADAS.map(async ([ruta, i]) => {
    const debe = esperados(i);
    const todos = (g, n, donde, cuando) => {
      if (g.chips.length !== debe[n].chips.length) falla(donde, `${debe[n].pilar} · ${debe[n].rotulo}: ${cuando} se ven ${g.chips.length} de ${debe[n].chips.length} chips`);
      if (g.flecha) falla(donde, `${debe[n].pilar} · ${debe[n].rotulo}: ${cuando} sobra la flecha`);
    };
    for (const width of [320, 360, 390, 430]) {
      const donde = `${ruta} «Lo que hago» a ${width} px`;
      const { ctx, p } = await abrir(ruta, width);
      try {
        const cerrado = await p.evaluate(medir);
        cerrado.forEach((g, n) => {
          const e = debe[n], cual = `${e.pilar} · ${e.rotulo}`;
          if (g.filas !== 1) falla(donde, `${cual} ocupa ${g.filas} filas; al llegar debe ser una`);
          if (g.cortados.length) falla(donde, `${cual} muestra chips cortados: ${g.cortados.join(', ')}`);
          if (g.chips.join('|') !== e.elegidos.slice(0, g.chips.length).join('|')) falla(donde, `${cual} muestra «${g.chips.join(', ')}» y no los elegidos en su orden («${e.elegidos.join(', ')}»)`);
          if (g.chips.length < (width >= 360 ? 2 : 1)) falla(donde, `${cual} muestra ${g.chips.length} chips; deben verse 2 o más`);
          if (!g.flecha) { falla(donde, `${cual} no muestra su flecha`); return; }
          if (g.flecha.ancho < 44 || g.flecha.alto < 44) falla(donde, `la flecha de ${cual} mide ${g.flecha.ancho} × ${g.flecha.alto} px; el mínimo es 44 × 44`);
          if (g.flecha.nombre !== e.flecha) falla(donde, `la flecha de ${cual} se llama «${g.flecha.nombre}» y debe decir «${e.flecha}»`);
          if (g.flecha.abierta !== 'false') falla(donde, `la flecha de ${cual} no anuncia que está cerrada`);
          if (g.flecha.encima) falla(donde, `la flecha de ${cual} se encima en un chip o queda antes de él`);
          if (!g.flecha.enFila) falla(donde, `la flecha de ${cual} no está a la altura de su fila de chips`);
          if (g.flecha.giro) falla(donde, `la flecha de ${cual} apunta hacia arriba y el grupo está cerrado`);
        });
        if (width === 390) {
          // Texto más grande o más espaciado, como lo piden algunas personas o el navegador dentro de una app: la fila crece.
          for (const [como, poner] of [
            ['con el texto al 130 %', () => { document.documentElement.style.webkitTextSizeAdjust = '130%'; }],
            ['con el texto al 200 %', () => { document.documentElement.style.webkitTextSizeAdjust = '200%'; }],
            ['con el espaciado de WCAG 1.4.12', () => {
              document.documentElement.style.webkitTextSizeAdjust = '';
              for (const e of document.querySelectorAll('#que-hago *')) { e.style.lineHeight = '1.5'; e.style.letterSpacing = '.12em'; e.style.wordSpacing = '.16em'; }
            }],
          ]) {
            await p.evaluate(poner);
            (await p.evaluate(medir)).forEach((g, n) => {
              if (g.cortados.length || g.filas !== 1) falla(donde, `${como}, ${debe[n].pilar} · ${debe[n].rotulo} corta sus chips (${g.cortados.join(', ')})`);
            });
          }
          await p.reload({ waitUntil: 'load' });
          await p.evaluate(() => document.fonts.ready.then(() => true));
        }
        const flechas = p.locator('#que-hago .chips-mas');
        for (let n = 0; n < (await flechas.count()); n++) {
          const antes = await flechas.nth(n).evaluate((b) => b.getBoundingClientRect().top + scrollY);
          await flechas.nth(n).tap();
          const despues = await flechas.nth(n).evaluate((b) => b.getBoundingClientRect().top + scrollY);
          if (Math.abs(antes - despues) > 1) falla(donde, `al abrir, la flecha ${n + 1} se mueve ${Math.round(despues - antes)} px`);
        }
        (await p.evaluate(medir)).forEach((g, n) => {
          if (g.chips.length !== debe[n].chips.length) falla(donde, `${debe[n].pilar} · ${debe[n].rotulo}: abierto se ven ${g.chips.length} de ${debe[n].chips.length} chips`);
          if (g.flecha && g.flecha.abierta !== 'true') falla(donde, `la flecha de ${debe[n].pilar} · ${debe[n].rotulo} no anuncia que está abierta`);
          if (g.flecha && !g.flecha.giro) falla(donde, `abierta, la flecha de ${debe[n].pilar} · ${debe[n].rotulo} no gira hacia arriba`);
          if (g.flecha?.encima) falla(donde, `abierta, la flecha de ${debe[n].pilar} · ${debe[n].rotulo} se encima en un chip`);
        });
        if (width === 390) {
          const axe = await new AxeBuilder({ page: p }).include('#que-hago').withTags(TAGS).analyze();
          for (const v of axe.violations) falla(donde, `axe con los grupos abiertos: ${v.id} (${v.nodes.length})`);
          await flechas.first().focus();
          await p.keyboard.press('Enter');
          if ((await p.evaluate(medir))[0].flecha.abierta !== 'false') falla(donde, 'con el teclado (Enter) la flecha no cierra');
          await p.emulateMedia({ media: 'print' });
          (await p.evaluate(medir)).forEach((g, n) => todos(g, n, donde, 'al imprimir'));
        }
      } catch (e) {
        falla(donde, `la prueba se detuvo: ${e.message.split('\n')[0]}`);
      } finally {
        await ctx.close();
      }
    }
    for (const [width, cuando, opciones] of [[1366, 'en escritorio', {}], [1024, 'en una laptop angosta', {}], [561, 'arriba de 560 px', {}], [390, 'sin JavaScript', { javaScriptEnabled: false }]]) {
      const { ctx, p } = await abrir(ruta, width, opciones);
      (await p.evaluate(medir)).forEach((g, n) => todos(g, n, `${ruta} «Lo que hago»`, cuando));
      await ctx.close();
    }
    // Del buscador del sitio (#h-hago), con los grupos abiertos: la palabra que se buscó puede estar en un chip plegado.
    {
      const { ctx, p } = await abrir(`${ruta}#h-hago`, 390);
      (await p.evaluate(medir)).forEach((g, n) => { if (g.chips.length !== debe[n].chips.length) falla(`${ruta} desde el buscador`, `${debe[n].pilar} · ${debe[n].rotulo} llega plegado: la palabra buscada puede no verse`); });
      await ctx.close();
    }
    // Cambiar de idioma con dos grupos abiertos: el segundo pilar, que se estaba leyendo, queda a la misma altura.
    {
      const { ctx, p } = await abrir(ruta, 390);
      const donde = `${ruta} «Lo que hago», cambio de idioma`;
      try {
        for (const n of [0, 1]) await p.locator('#que-hago .chips-mas').nth(n).tap();
        const alto = () => p.evaluate(() => Math.round(document.querySelectorAll('#que-hago h3')[1].getBoundingClientRect().top));
        await p.evaluate(() => { const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0; scrollTo(0, document.querySelectorAll('#que-hago h3')[1].getBoundingClientRect().top + scrollY - pad); });
        const antes = await alto();
        await p.evaluate(() => document.querySelector('.site-head .idioma-cambio').click());
        await p.waitForURL((u) => u.pathname.includes('/en/') === (i === 'es'), { waitUntil: 'load' });
        await p.evaluate(() => document.fonts.ready.then(() => true));
        const despues = await alto();
        if (Math.abs(antes - despues) > 8) falla(donde, `con dos grupos abiertos, el pilar que se leía queda ${despues - antes} px fuera de su lugar`);
      } catch (e) {
        falla(donde, `la prueba se detuvo: ${e.message.split('\n')[0]}`);
      } finally {
        await ctx.close();
      }
    }
  }));
}
