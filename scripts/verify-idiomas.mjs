// Verificación del sitio en dos idiomas (src/i18n.mjs, layout y bloque 7 de src/js/sitio.js).
// La llama scripts/verify.mjs: una parte sin navegador y otra con él. Lo que cuida:
//   · que cada página declare su idioma y marque cada fragmento en el otro (WCAG 3.1.1 y 3.1.2),
//   · que cada par se declare en las dos direcciones (hreflang) y el selector lleve a su par,
//   · que nadie llegue a una página en español desde una en inglés sin aviso «(in Spanish)»,
//   · que no quede español suelto en una página en inglés y que las cifras de cada par coincidan,
//   · que el aviso de idioma solo se ofrezca, no redirija por suposición, y respete la elección guardada.
import { PARES, IDIOMAS, idiomaDeRuta } from '../src/i18n.mjs';

const D = 'Idiomas';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const VACIOS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr', 'path', 'circle', 'rect']);

/** Texto visible del HTML, sin lo que va dentro de un elemento marcado en español (lang="es…"). */
function textoSinEspanol(html) {
  const out = [];
  const pila = [];
  let saltando = 0;
  for (const m of html.matchAll(/<!--[\s\S]*?-->|<(script|style|svg)\b[\s\S]*?<\/\1>|<(\/?)([a-zA-Z][\w-]*)\b([^>]*?)(\/?)>|([^<]+)/g)) {
    const [, bloque, cierre, nombre, attrs = '', auto, texto] = m;
    if (bloque) continue;
    if (texto !== undefined) {
      if (!saltando) out.push(texto);
      continue;
    }
    if (!nombre) continue;
    const tag = nombre.toLowerCase();
    if (cierre) {
      const i = pila.map((e) => e.tag).lastIndexOf(tag);
      if (i >= 0) for (const e of pila.splice(i)) if (e.salta) saltando--;
      out.push(' ');
      continue;
    }
    if (auto || VACIOS.has(tag)) continue;
    const salta = /\slang="es/.test(attrs) || /\sclass="[^"]*\b(vh aviso-ext)\b/.test(attrs);
    pila.push({ tag, salta });
    if (salta) saltando++;
    out.push(' ');
  }
  return out.join('').replace(/&nbsp;/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ');
}

/** Cifras de un texto: «4+», «91.9 %», «1,234.56» → «4», «91.9», «1,234.56». */
const cifras = (t) => new Set((t.match(/\d[\d,.]*\d|\d/g) || []).map((n) => n.replace(/[.,]$/, '')));

/** Secciones de una página por su id (o el id de su título): para comparar las cifras de cada par sección por sección. */
function secciones(html) {
  const out = new Map();
  for (const m of html.matchAll(/<section\b([^>]*)>([\s\S]*?)<\/section>/g)) {
    const id = (m[1].match(/\sid="([^"]+)"/) || m[1].match(/\saria-labelledby="([^"]+)"/) || [])[1];
    if (id) out.set(id, m[2]);
  }
  return out;
}

// Espejo (Andrés, 10 de diciembre de 2026: «cada cambio tienes que verificar que esté en su contraparte en inglés»):
// cada par tiene las mismas secciones y, en cada una, los mismos bloques (títulos, párrafos, elementos de lista,
// preguntas, filas, imágenes). Un párrafo o una viñeta que se agrega en un idioma y no en el otro detiene la verificación.
// Secciones que a propósito solo existen en español:
const SOLO_ES = { '/': ['notas'] }; // Notas no se traduce (Won't, 9 de diciembre de 2026)
const BLOQUES = ['h2', 'h3', 'h4', 'p', 'li', 'details', 'tr', 'img', 'figure'];
const forma = (html) => BLOQUES.map((t) => `${t} ${(html.match(new RegExp(`<${t}\\b`, 'g')) || []).length}`).join(' · ');

// Palabras que solo existen en español. Fuera de un fragmento marcado con lang="es", en una página en inglés, son un olvido.
const ESPANOL = /\b(que|para|los|las|una|cómo|también|está|más|pero|desde|cada|del|con|sus|según|aquí|ningún|ninguna)\b/i;

/** Sin navegador: lang, pares, selector, enlaces a páginas en español, español suelto y cifras de cada par. */
export function estatico({ html, falla, BASE, SITE }) {
  const sinBase = (href) => {
    let p = href.replace(/&amp;/g, '&');
    if (p.startsWith(SITE)) p = p.slice(SITE.length) || '/';
    else if (BASE && p.startsWith(BASE + '/')) p = p.slice(BASE.length);
    return p;
  };
  const parDe = new Map([...PARES, ...PARES.map(([es, en]) => [en, es])]);

  for (const [es, en] of PARES) {
    if (!html.has(es)) falla(D, `el par ${es} ↔ ${en} apunta a una página en español que no existe`);
    if (!html.has(en)) falla(D, `el par ${es} ↔ ${en} apunta a una página en inglés que no existe`);
  }

  for (const [ruta, h] of html) {
    if (ruta === '/404.html') {
      if (!/<div lang="en">/.test(h) || !/<span lang="en">/.test(h)) falla(ruta, 'la página de error debe hablar los dos idiomas, cada uno con su lang');
      continue;
    }
    const i = idiomaDeRuta(ruta);
    const lang = (h.match(/<html lang="([^"]+)"/) || [])[1];
    const sitio = (h.match(/<html[^>]*\sdata-sitio="([^"]+)"/) || [])[1];
    const esperado = /\/resume\/$/.test(ruta) ? 'en-US' : IDIOMAS[i].lang;
    if (lang !== esperado) falla(ruta, `<html lang="${lang}"> debe ser «${esperado}» (WCAG 3.1.1)`);
    if (sitio !== i) falla(ruta, `data-sitio debe ser «${i}»`);
    if (!new RegExp(`<header class="site-head" lang="${IDIOMAS[i].lang}">`).test(h)) falla(ruta, `el encabezado no está en ${IDIOMAS[i].lang}`);
    if (!new RegExp(`<footer class="site-foot" lang="${IDIOMAS[i].lang}">`).test(h)) falla(ruta, `el pie no está en ${IDIOMAS[i].lang}`);

    // Selector: enlace al otro idioma, con el nombre del idioma en ese idioma, a una página que existe.
    const otro = i === 'en' ? 'es' : 'en';
    const sel = h.match(/<a class="idioma-cambio" href="([^"]+)" hreflang="([^"]+)" lang="([^"]+)" data-idioma-elegir="([^"]+)">[\s\S]*?<span>([^<]+)<\/span><\/a>/);
    const par = parDe.get(ruta);
    if (!sel) falla(ruta, 'falta el selector de idioma en el encabezado');
    else {
      const [, href, hl, l, elegir, nombre] = sel;
      if (hl !== otro || !l.startsWith(otro) || elegir !== otro) falla(ruta, `el selector debe llevar hreflang, lang y data-idioma-elegir de «${otro}»`);
      if (nombre !== IDIOMAS[otro].nombre) falla(ruta, `el selector debe decir «${IDIOMAS[otro].nombre}» y dice «${nombre}»`);
      const destino = sinBase(href);
      if (!html.has(destino)) falla(ruta, `el selector lleva a una página que no existe: ${destino}`);
      if (par && destino !== par) falla(ruta, `el selector debe llevar al par de la página (${par}) y lleva a ${destino}`);
      if (idiomaDeRuta(destino) === i) falla(ruta, 'el selector lleva a una página del mismo idioma');
    }

    // hreflang: cada página con par se declara a sí misma, a su par y la versión x-default (inglés); el par responde igual.
    const alt = new Map([...h.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => [m[1], sinBase(m[2])]));
    if (par) {
      const yo = i === 'es' ? { es: ruta, en: par } : { es: par, en: ruta };
      if (alt.get('es') !== yo.es || alt.get('en') !== yo.en) falla(ruta, `hreflang es/en debe ser ${yo.es} y ${yo.en}`);
      if (alt.get('x-default') !== yo.en) falla(ruta, 'hreflang x-default debe ser la versión en inglés');
      const otra = html.get(par) ?? '';
      if (!otra.includes(`hreflang="${i}" href="${SITE}${ruta}"`)) falla(ruta, `su par ${par} no la declara de vuelta (hreflang de ida y vuelta)`);
      if (/<link rel="canonical" href="([^"]+)">/.test(h) && sinBase(h.match(/<link rel="canonical" href="([^"]+)">/)[1]) !== ruta) falla(ruta, 'una página con par no puede apuntar su canonical a otra');
    } else if (alt.size) falla(ruta, 'declara hreflang pero no tiene par en PARES (src/i18n.mjs)');

    if (i !== 'en') continue;

    // Desde una página en inglés, todo enlace a una página en español lo dice: hreflang="es" y «(in Spanish)»
    // (o el enlace mismo está en español, como «CV · español»).
    // El aviso y el selector de idioma ya se revisan arriba: llevan al español a propósito y lo dicen en español.
    for (const m of h.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
      if (/\sclass="(idioma-si|idioma-cambio)"/.test(m[1])) continue;
      const href = (m[1].match(/\shref="([^"]+)"/) || [])[1];
      if (!href || /^(https?:|mailto:|#)/.test(href.replace(SITE, ''))) continue;
      const destino = sinBase(href).split('#')[0];
      if (!destino || /^\/(assets|fonts)\//.test(destino) || idiomaDeRuta(destino) === 'en') continue;
      if (!/\shreflang="es"/.test(m[1])) falla(ruta, `enlace a una página en español sin hreflang="es": ${destino}`);
      else if (!/\(in Spanish\)/.test(m[2]) && !/\slang="es/.test(m[1])) falla(ruta, `enlace a una página en español sin el aviso «(in Spanish)»: ${destino}`);
    }

    // Español suelto: fuera de un fragmento marcado lang="es", ninguna palabra ni letra que solo use el español.
    const visible = textoSinEspanol(h.slice(h.indexOf('<body'))).replace(/Andrés/g, '');
    const palabra = visible.match(ESPANOL);
    if (palabra) falla(ruta, `texto en español sin lang="es" en una página en inglés: «…${visible.slice(Math.max(0, palabra.index - 40), palabra.index + 40).trim()}…»`);
    const letra = visible.match(/[áéíóúñ¿¡]/i);
    if (letra) falla(ruta, `letra del español sin lang="es" en una página en inglés: «…${visible.slice(Math.max(0, letra.index - 40), letra.index + 20).trim()}…»`);

    // Cifras: cada cifra de una sección en español aparece en la misma sección de su par. Así las versiones no se desalinean.
    // El CV y el Resume no son traducción uno del otro: no se comparan. Tampoco los tiempos de lectura (.ruta-t): cada
    // versión mide lo que abre su propio enlace (la portada en español mide el CV; la de inglés, el Resume).
    if (par && par !== '/cv/') {
      const sinTiempos = (x) => x.replace(/<span class="ruta-t">[^<]*<\/span>/g, '');
      // Un fragmento que ya está en inglés dentro de la página en español (el «English summary» del Caso 00) no es
      // parte de lo que se traduce: sus cifras no se exigen en el par.
      const sinIngles = (x) => x.replace(/<(section|div|p|span)\b[^>]*\slang="en[^"]*"[^>]*>[\s\S]*?<\/\1>/g, '');
      const secEs = secciones(sinIngles(sinTiempos(html.get(par) ?? '')));
      const secEn = secciones(sinTiempos(h));
      const soloEs = SOLO_ES[par] ?? [];
      for (const id of secEs.keys()) if (!secEn.has(id) && !soloEs.includes(id)) falla(ruta, `falta la sección #${id}, que sí está en español (${par})`);
      for (const id of secEn.keys()) if (!secEs.has(id)) falla(ruta, `la sección #${id} no existe en español (${par})`);
      for (const [id, cuerpo] of secEs) {
        if (!secEn.has(id)) continue;
        if (forma(cuerpo) !== forma(secEn.get(id))) falla(ruta, `la sección #${id} no tiene los mismos bloques que en español: ${forma(secEn.get(id))} ≠ ${forma(cuerpo)}`);
        const faltan = [...cifras(textoSinEspanol(cuerpo))].filter((n) => !cifras(textoSinEspanol(secEn.get(id))).has(n));
        if (faltan.length) falla(ruta, `la sección #${id} no tiene las mismas cifras que en español: faltan ${faltan.join(', ')}`);
      }
    }
  }

  // Menú del encabezado (Andrés, 12 de diciembre de 2026: en inglés no veía «CV y Resume»). Cada idioma tiene un solo
  // menú, igual en todas sus páginas; el de inglés lleva a los pares de los mismos destinos que el de español, menos
  // Notas (Won't mientras no tenga traducción), y la opción del CV nombra las dos versiones: «CV y Resume» / «CV and Resume».
  const menu = (h) => {
    const nav = (h.match(/<nav aria-label="[^"]+" class="nav">([\s\S]*?)<\/nav>/) || [])[1];
    if (nav == null) return null;
    return [...nav.matchAll(/<a\b[^>]*\shref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
      .map((m) => ({ href: sinBase(m[1]), texto: m[2].replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim() }));
  };
  const firma = (m) => m.map((a) => `${a.href} «${a.texto}»`).join(' · ');
  const MENU_SOLO_ES = new Set(['/notas/']);
  const OPCION_CV = { es: { href: '/cv/', texto: 'CV y Resume' }, en: { href: '/en/resume/', texto: 'CV and Resume' } };
  const base = { es: menu(html.get('/') ?? ''), en: menu(html.get('/en/') ?? '') };
  for (const i of ['es', 'en']) {
    if (!base[i]?.length) { falla(D, `no se encontró el menú del encabezado en ${i === 'es' ? '/' : '/en/'}`); continue; }
    const cv = base[i].find((a) => a.href === OPCION_CV[i].href);
    if (!cv) falla(D, `el menú en ${i === 'es' ? 'español' : 'inglés'} no lleva a ${OPCION_CV[i].href}`);
    else if (cv.texto !== OPCION_CV[i].texto) falla(D, `en el menú en ${i === 'es' ? 'español' : 'inglés'} la opción del CV dice «${cv.texto}»; debe decir «${OPCION_CV[i].texto}»`);
  }
  if (base.es?.length && base.en?.length) {
    const esperados = base.es.filter((a) => !MENU_SOLO_ES.has(a.href)).map((a) => parDe.get(a.href) ?? a.href);
    const reales = base.en.map((a) => a.href);
    if (esperados.join(' ') !== reales.join(' ')) falla(D, `el menú en inglés debe llevar, en el mismo orden, a ${esperados.join(', ')} y lleva a ${reales.join(', ')}`);
  }
  for (const [ruta, h] of html) {
    if (ruta === '/404.html' || ruta === '/' || ruta === '/en/') continue;
    const m = menu(h);
    const b = base[idiomaDeRuta(ruta)];
    if (m && b && firma(m) !== firma(b)) falla(ruta, `el menú no es el mismo que en su portada: ${firma(m)}`);
  }
}

/** Con navegador: el aviso se ofrece sin mover nada, se va al elegir, la elección se respeta y nadie queda encerrado. */
export async function enNavegador({ browser, base, falla, AxeBuilder }) {
  const estado = (p) => p.evaluate(() => {
    const a = document.querySelector('.idioma-aviso');
    const b = a?.getBoundingClientRect();
    let guardado = null;
    try { guardado = localStorage.getItem('idioma'); } catch (e) { /* sin almacenamiento */ }
    return {
      ruta: location.pathname,
      ofrece: document.documentElement.getAttribute('data-ofrecer-idioma'),
      visible: !!a && getComputedStyle(a).display !== 'none',
      arriba: b ? b.top : null,
      alto: b ? b.height : 0,
      lang: a?.getAttribute('lang'),
      guardado,
      foco: document.activeElement?.id || document.activeElement?.tagName,
    };
  });

  // 1. Navegador en inglés, página en español con par: el aviso aparece arriba, en inglés, accesible.
  {
    const ctx = await browser.newContext({ idiomaReal: true, locale: 'en-US', viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    await p.goto(base + '/');
    let e = await estado(p);
    if (e.ruta !== base.replace(/^https?:\/\/[^/]+/, '') + '/') falla(D, `la portada redirigió sin que nadie eligiera (llegó a ${e.ruta}): solo se ofrece`);
    if (e.ofrece !== 'en' || !e.visible) falla(D, 'con el navegador en inglés, la portada en español no ofrece el inglés');
    else {
      if (e.arriba > 2 || e.alto > 80) falla(D, `el aviso de idioma debe ir arriba y en un renglón en escritorio (top ${Math.round(e.arriba)} px, alto ${Math.round(e.alto)} px)`);
      if (!/^en/.test(e.lang || '')) falla(D, 'el aviso que ofrece el inglés debe estar en inglés (lang="en")');
      const ax = await new AxeBuilder({ page: p }).include('.idioma-aviso').withTags(TAGS).analyze();
      for (const v of ax.violations) falla(D, `axe en el aviso de idioma: ${v.id} (${v.nodes.length})`);
      await p.click('.idioma-aviso [data-idioma-quedar]');
      e = await estado(p);
      if (e.visible) falla(D, '«Stay in Spanish» no cierra el aviso');
      if (e.guardado !== 'es') falla(D, '«Stay in Spanish» no guarda la elección');
      if (e.foco !== 'contenido') falla(D, 'al cerrar el aviso, el foco debe pasar al contenido');
      await p.reload();
      e = await estado(p);
      if (e.visible) falla(D, 'después de elegir español, el aviso vuelve a aparecer');
    }
    await ctx.close();
  }

  // 2. Navegador en español: sin aviso en español; en inglés, el aviso ofrece el español, en español.
  {
    const ctx = await browser.newContext({ idiomaReal: true, locale: 'es-MX', viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    await p.goto(base + '/');
    let e = await estado(p);
    if (e.visible) falla(D, 'con el navegador en español, la portada en español no debe mostrar el aviso');
    await p.goto(base + '/en/');
    e = await estado(p);
    if (!e.visible || e.ofrece !== 'es') falla(D, 'con el navegador en español, la portada en inglés no ofrece el español');
    else if (!/^es/.test(e.lang || '')) falla(D, 'el aviso que ofrece el español debe estar en español (lang="es")');
    const sobra = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (sobra > 0) falla(D, `con el aviso de idioma, la página en celular se desborda ${sobra} px`);
    await ctx.close();
  }

  // 3. Elegir inglés en el aviso: lleva al par y se guarda. Al volver a entrar desde fuera, abre en inglés.
  //    Dentro del sitio mandan los enlaces: el selector «Español» lleva al español y ya no regresa al inglés.
  {
    const ctx = await browser.newContext({ idiomaReal: true, locale: 'en-US', viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    await p.goto(base + '/');
    await Promise.all([p.waitForURL(/\/en\/$/), p.click('.idioma-aviso [data-idioma-elegir="en"]')]);
    let e = await estado(p);
    if (e.guardado !== 'en') falla(D, '«Read in English» no guarda la elección');
    const p2 = await ctx.newPage();
    await p2.goto(base + '/');
    await p2.waitForLoadState('load');
    e = await estado(p2);
    if (!/\/en\/$/.test(e.ruta)) falla(D, `con el inglés elegido, entrar a la portada en español debe abrir /en/ (abrió ${e.ruta})`);
    await Promise.all([p2.waitForURL((u) => !/\/en\//.test(u.pathname)), p2.click('.site-head .idioma-cambio')]);
    await p2.waitForTimeout(150);
    e = await estado(p2);
    if (/\/en\//.test(e.ruta)) falla(D, 'el selector «Español» regresó al inglés: la persona quedó encerrada en un idioma');
    if (e.guardado !== 'es') falla(D, 'el selector no guarda el idioma elegido');
    await ctx.close();
  }

  // 4. Página sin traducción con el navegador en inglés: lo dice y lleva al sitio en inglés.
  {
    const ctx = await browser.newContext({ idiomaReal: true, locale: 'en-US', viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    await p.goto(base + '/sobre-mi/');
    const e = await estado(p);
    const texto = await p.locator('.idioma-aviso').innerText().catch(() => '');
    if (!e.visible || !/only in Spanish/.test(texto)) falla(D, 'una página sin traducción no avisa «This page is only in Spanish» al navegador en inglés');
    await ctx.close();
  }

  // 5. Sin JavaScript: sin aviso ni redirección; el selector sigue ahí como enlace.
  {
    const ctx = await browser.newContext({ idiomaReal: true, locale: 'en-US', javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto(base + '/');
    const r = await p.evaluate(() => ({ aviso: getComputedStyle(document.querySelector('.idioma-aviso')).display, selector: !!document.querySelector('.idioma-cambio') }));
    if (r.aviso !== 'none') falla(D, 'sin JavaScript el aviso de idioma no debe verse (sus botones no funcionarían)');
    if (!r.selector) falla(D, 'sin JavaScript falta el selector de idioma');
    await ctx.close();
  }

  // 6. Menú en celular (Andrés, 12 de diciembre de 2026): en 320 y 390 px, en los dos idiomas, claro y oscuro, con y sin
  //    el aviso de idioma arriba y después de bajar por la página, cada opción del menú se ve entera, dentro de la
  //    pantalla y sin nada encima. Incluye la del CV («CV y Resume» / «CV and Resume»).
  for (const [ancho, alto] of [[320, 640], [390, 844]]) {
    for (const colorScheme of ['light', 'dark']) {
      for (const [ruta, locale] of [['/', 'es-MX'], ['/en/', 'en-US'], ['/en/', 'es-MX'], ['/cv/', 'es-MX'], ['/en/resume/', 'en-US'], ['/en/portfolio/', 'en-US']]) {
        const ctx = await browser.newContext({ idiomaReal: true, locale, colorScheme, viewport: { width: ancho, height: alto }, reducedMotion: 'reduce' });
        const p = await ctx.newPage();
        await p.goto(base + ruta);
        const donde = `${ruta} (${ancho} px, ${colorScheme === 'dark' ? 'oscuro' : 'claro'}, navegador ${locale})`;
        for (const y of [0, 1200]) {
          await p.evaluate((y) => window.scrollTo(0, y), y);
          await p.waitForTimeout(80);
          const malas = await p.evaluate(() => [...document.querySelectorAll('.site-head .nav a')].map((a) => {
            const r = a.getBoundingClientRect();
            const cs = getComputedStyle(a);
            const texto = a.textContent.trim();
            if (cs.display === 'none' || cs.visibility === 'hidden' || r.width < 1 || r.height < 1) return `«${texto}» no se ve`;
            if (r.left < 0 || r.right > window.innerWidth + 0.5 || r.top < 0) return `«${texto}» se sale de la pantalla`;
            if (a.scrollWidth > a.clientWidth + 1) return `«${texto}» se corta`;
            const encima = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            if (!encima || !(encima === a || a.contains(encima))) return `«${texto}» queda tapada por ${encima ? encima.tagName.toLowerCase() + (encima.className ? '.' + String(encima.className).split(' ')[0] : '') : 'nada'}`;
            return null;
          }).filter(Boolean));
          const total = await p.locator('.site-head .nav a').count();
          if (!total) falla(D, `${donde}: no hay menú en el encabezado`);
          for (const m of malas) falla(D, `${donde}${y ? ', tras bajar' : ''}: en el menú, ${m}`);
        }
        await ctx.close();
      }
    }
  }
}
