// Verificación de «Preguntas rápidas» (src/asistente.mjs, bloque 6 de src/js/sitio.js y /preguntas/).
// La llama scripts/verify.mjs: una parte sin navegador y otra con él. Lo que cuida:
//   · que ninguna respuesta diga algo que el sitio no diga (cada cifra aparece en la sección que la respalda),
//   · que ninguna respuesta se apoye en algo pendiente o por confirmar, ni salga de un perfil bloqueado,
//   · que la conversación se maneje con teclado, sea accesible y no envíe nada a ningún lado.
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { site } from '../src/site.mjs';
import { BANCO, PERFILES, AVISO, NOMBRE } from '../src/asistente.mjs';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const DONDE = 'Preguntas rápidas';
let datos = null;

const textoDe = (h) => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

/** Sin navegador: el banco publicado, sus enlaces y la página /preguntas/. */
export async function estatico({ DIST, html, ids, falla }) {
  const assets = await readdir(join(DIST, 'assets'));
  const bancos = assets.filter((f) => /^preguntas\.[0-9a-f]{12}\.json$/.test(f));
  if (bancos.length !== 1) return falla(DONDE, `debe haber un banco en assets/ y hay ${bancos.length}`);
  for (const f of assets.filter((a) => /^sitio\.[0-9a-f]{12}\.js$/.test(a))) {
    if (!(await readFile(join(DIST, 'assets', f), 'utf8')).includes(`'${bancos[0]}'`)) falla(DONDE, `${f} no apunta al banco de esta publicación`);
  }
  datos = JSON.parse(await readFile(join(DIST, 'assets', bancos[0]), 'utf8'));

  // Perfiles y respuestas bloqueados mientras su página tenga pendientes (contrato, SAT, formato de mentoría…)
  const pendientes = new Set([...html.values()].flatMap((h) => [...h.matchAll(/data-pendiente="([^"]+)"/g)].map((m) => m[1])));
  const bloqueado = (requiere = []) => requiere.find((id) => pendientes.has(id));
  for (const p of datos.perfiles) {
    const def = PERFILES.find((x) => x.id === p.id);
    if (!def) falla(DONDE, `perfil desconocido «${p.id}»`);
    else if (bloqueado(def.requiere)) falla(DONDE, `el perfil «${p.n}» se publicó con «${bloqueado(def.requiere)}» pendiente`);
  }
  for (const q of datos.preguntas) {
    const def = BANCO.find((x) => x.id === q.id);
    if (!def) { falla(DONDE, `pregunta desconocida ${q.id}`); continue; }
    if (bloqueado(def.requiere)) falla(DONDE, `${q.id} se publicó con «${bloqueado(def.requiere)}» pendiente`);
    if (!datos.perfiles.some((p) => p.id === q.f)) falla(DONDE, `${q.id} pertenece a un perfil que no se publica`);
    if (!q.ver.some((v) => v.u !== undefined)) falla(DONDE, `${q.id} no enlaza a ninguna sección del sitio que la respalde`);
  }
  for (const def of BANCO) {
    if (!bloqueado(def.requiere) && !bloqueado(PERFILES.find((p) => p.id === def.perfil)?.requiere) && !datos.preguntas.some((q) => q.id === def.id)) falla(DONDE, `${def.id} no tiene nada pendiente y no se publicó`);
  }

  // Enlaces: internos a páginas y anclas que existen; el único externo es LinkedIn
  for (const o of [...datos.preguntas, ...datos.reglas]) {
    for (const v of o.ver) {
      if (v.x !== undefined) {
        if (v.x !== site.linkedin) falla(DONDE, `${o.id} enlaza fuera del sitio a algo que no es LinkedIn: ${v.x}`);
        continue;
      }
      const [pag, ancla] = v.u.split('#');
      const ruta = '/' + pag;
      if (!html.has(ruta)) falla(DONDE, `${o.id} enlaza a una página que no existe: ${ruta}`);
      else if (ancla && !ids.get(ruta).has(ancla)) falla(DONDE, `${o.id} enlaza a un ancla que no existe: ${ruta}#${ancla}`);
    }
  }
  if (datos.linkedin !== site.linkedin) falla(DONDE, 'el enlace de LinkedIn del banco no es el del sitio');

  // Lo que dice: sin nombre del empleador, sin datos de contacto y sin llamarse IA
  for (const o of [...datos.preguntas, ...datos.reglas, ...Object.values(datos.textos).map((r) => ({ id: 'textos', r }))]) {
    const t = o.r + ' ' + (o.p ?? '');
    if (/espiral/i.test(t)) falla(DONDE, `${o.id} nombra al empleador; en el asistente es «un agregador de pagos»`);
    if (/@|\b\d{2}[\s-]?\d{4}[\s-]?\d{4}\b/.test(t)) falla(DONDE, `${o.id} trae algo que parece correo o teléfono`);
    if (/\b(chatbot|asistente (de|con) ia|inteligencia artificial que)\b/i.test(t)) falla(DONDE, `${o.id} se presenta como IA; son respuestas fijas`);
  }
  if (/\bIA\b/.test(NOMBRE)) falla(DONDE, 'el nombre no puede decir «IA» mientras sean reglas fijas');

  // Cada página trae la ventana con su aviso y el acceso del pie
  // En inglés aún no hay ventana (el banco está en español): el pie lleva a /preguntas/ y lo avisa con «(in Spanish)».
  for (const [ruta, h] of html) {
    if (ruta === '/404.html') continue;
    if (ruta.startsWith('/en/')) {
      if (h.includes('data-preguntas-dialogo')) falla(ruta, 'la ventana de Preguntas rápidas en español no va en una página en inglés');
      if (!/<footer[\s\S]*<a href="[^"]*\/preguntas\/" hreflang="es">Quick questions <span class="en-es">\(in Spanish\)<\/span><\/a>[\s\S]*<\/footer>/.test(h)) falla(ruta, 'el pie no lleva a Preguntas rápidas con el aviso «(in Spanish)»');
      continue;
    }
    if (!h.includes('data-preguntas-dialogo')) falla(ruta, 'falta la ventana de Preguntas rápidas');
    else if (!textoDe(h).includes(AVISO)) falla(ruta, `la ventana de Preguntas rápidas no dice «${AVISO}»`);
    if (!/<footer[\s\S]*data-preguntas-abrir[\s\S]*<\/footer>/.test(h)) falla(ruta, 'el pie no lleva a Preguntas rápidas');
  }
  // El acceso bajo los perfiles es el cierre de bloque de «¿Qué te trae por aquí?» (src/components.mjs, cierre()).
  const rutasSec = ((html.get('/') ?? '').match(/<section[^>]*id="rutas"[\s\S]*?<\/section>/) || [])[0] ?? '';
  if (!/<p class="cierre">(?:(?!<\/p>)[\s\S])*data-preguntas-abrir/.test(rutasSec)) falla('Portada', '«¿Qué te trae por aquí?» no lleva a Preguntas rápidas en su cierre de bloque');

  // /preguntas/ sin JavaScript tiene exactamente las mismas preguntas y respuestas que el panel
  const pagina = html.get('/preguntas/');
  if (!pagina) return falla(DONDE, 'no existe la página /preguntas/');
  const enPagina = [...pagina.matchAll(/<details><summary>([\s\S]*?)<\/summary><div class="pr-faq-r"><p>([\s\S]*?)<\/p>/g)].map((m) => [textoDe(m[1]), textoDe(m[2])]);
  if (enPagina.length !== datos.preguntas.length) falla('/preguntas/', `muestra ${enPagina.length} preguntas y el panel tiene ${datos.preguntas.length}`);
  for (const q of datos.preguntas) {
    const par = enPagina.find(([p]) => p === q.p);
    if (!par) falla('/preguntas/', `falta «${q.p}» (${q.id})`);
    else if (par[1] !== q.r) falla('/preguntas/', `la respuesta de «${q.p}» no es la misma que en el panel`);
  }
  if (!/data-preguntas-seccion hidden/.test(pagina)) falla('/preguntas/', 'sin JavaScript, el panel debe estar oculto (no funcionaría)');
}

/** Con navegador: respaldo de cada respuesta, la conversación completa y su accesibilidad. */
export async function enNavegador({ browser, base, falla, AxeBuilder }) {
  if (!datos) return;
  const origen = new URL(base).origin;

  // 1. Respaldo: cada cifra de una respuesta aparece en su sección, fuera de lo pendiente o por confirmar.
  //    Sección = el elemento del ancla si es section/article/aside; un encabezado con lo que le sigue hasta el
  //    siguiente del mismo nivel; un párrafo, su tarjeta; sin ancla, el <main> de la página. Una sección puede
  //    traer una nota «Pendiente» (la verá quien llegue), pero la respuesta no puede apoyarse en ella, y una
  //    sección que toda está pendiente no respalda nada: su perfil o su respuesta se bloquean con «requiere».
  const ctxR = await browser.newContext({ reducedMotion: 'reduce' });
  const pr = await ctxR.newPage();
  const secciones = new Map();
  const seccion = async (u) => {
    if (secciones.has(u)) return secciones.get(u);
    const [pag, ancla] = u.split('#');
    if (pr.url() !== base + '/' + pag) await pr.goto(base + '/' + pag);
    const s = await pr.evaluate((id) => {
      const el = id ? document.getElementById(id) : document.querySelector('main');
      if (!el) return null;
      let nodos = [el];
      if (/^H[1-6]$/.test(el.tagName)) {
        const nivel = +el.tagName[1];
        const cab = el.closest('hgroup, header') && el.closest('hgroup, header').parentElement !== document.body ? el.closest('hgroup, header') : el;
        for (let n = cab.nextElementSibling; n; n = n.nextElementSibling) {
          const h = /^H[1-6]$/.test(n.tagName) ? n : n.querySelector(':scope > h1, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6');
          if (h && n === h && +h.tagName[1] <= nivel) break;
          nodos.push(n);
        }
        if (cab !== el) nodos.push(cab);
      } else if (!/^(SECTION|ARTICLE|ASIDE|MAIN)$/.test(el.tagName)) {
        nodos = [el.closest('section, article, aside') || el];
      }
      const BORRADOR = '[data-pendiente], [data-confirmar]';
      let texto = '';
      for (const n of nodos) {
        const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
        for (let t = w.nextNode(); t; t = w.nextNode()) if (!t.parentElement.closest(BORRADOR)) texto += t.data + ' ';
      }
      return { texto: texto.replace(/\s+/g, ' '), pendiente: !!el.closest(BORRADOR) };
    }, ancla ?? null);
    secciones.set(u, s);
    return s;
  };
  try {
    for (const q of datos.preguntas) {
      const internas = q.ver.filter((v) => v.u !== undefined);
      let texto = '';
      for (const v of internas) {
        const s = await seccion(v.u);
        if (!s) { falla(DONDE, `${q.id}: no se encontró la sección ${v.u}`); continue; }
        if (s.pendiente) falla(DONDE, `${q.id} se apoya en una sección pendiente (/${v.u}); bloquéala con «requiere» hasta resolverla`);
        texto += ' ' + s.texto;
      }
      for (const n of new Set(q.r.match(/\d+(?:[.,]\d+)*/g) ?? [])) {
        if (!new RegExp(`(^|[^\\d.,])${n.replace(/[.]/g, '\\.')}($|[^\\d])`).test(texto)) falla(DONDE, `${q.id} dice «${n}» y eso no aparece en la sección que la respalda, fuera de lo pendiente (${internas.map((v) => '/' + v.u).join(', ')})`);
      }
    }
  } catch (e) {
    falla(DONDE, `la revisión del respaldo se detuvo: ${e.message.split('\n')[0]}`);
  }
  await ctxR.close();

  // 2. La conversación en la ventana: teclado, cascada de reglas, enlaces, accesibilidad y nada enviado.
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  p.setDefaultTimeout(5000);
  const errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  p.on('request', (r) => {
    if (r.method() !== 'GET') falla(DONDE, `se envió algo (${r.method()} ${r.url()}); lo que se escribe no sale del navegador`);
    else if (new URL(r.url()).origin !== origen) falla(DONDE, `se pidió algo fuera del sitio: ${r.url()}`);
  });
  const D = '[data-preguntas-dialogo]';
  const abierto = () => p.evaluate((s) => !!document.querySelector(s)?.open, D);
  const ultima = () => p.evaluate((s) => {
    const r = [...document.querySelectorAll(s + ' .pr-resp')].pop();
    return r ? { texto: r.querySelector('p').textContent.replace(/^Respuesta: /, ''), enlaces: [...r.querySelectorAll('a')].map((a) => ({ href: a.href, target: a.target, rel: a.rel, aviso: !!a.querySelector('.aviso-ext'), texto: a.textContent })), secciones: r.querySelectorAll('.pr-secciones li').length } : null;
  }, D);
  const preguntar = async (texto) => {
    const antes = await p.locator(D + ' .pr-resp').count();
    await p.fill('#pd-q', texto);
    await p.press('#pd-q', 'Enter');
    await p.waitForFunction(([s, n]) => document.querySelectorAll(s + ' .pr-resp').length > n, [D, antes]).catch(() => {});
    return ultima();
  };
  const R = (id) => [...datos.preguntas, ...datos.reglas].find((o) => o.id === id).r;
  try {
    await p.goto(base + '/portfolio/');
    const pie = p.locator('footer [data-preguntas-abrir]');
    if ((await pie.getAttribute('role')) !== 'button' || (await pie.getAttribute('aria-haspopup')) !== 'dialog') falla(DONDE, 'el acceso del pie no anuncia que abre una ventana (role="button", aria-haspopup="dialog")');
    await pie.focus();
    await p.keyboard.press('Space');
    if (!(await abierto())) {
      falla(DONDE, 'la barra espaciadora no abre la ventana desde el pie');
      await pie.click();
    }
    await p.waitForSelector(D + ' .pr-panel[data-listo]');
    const foco = await p.evaluate(() => ({ clase: document.activeElement?.className, texto: document.activeElement?.textContent }));
    if (!/\bpr-op\b/.test(foco.clase ?? '') || foco.texto !== datos.perfiles[0].n) falla(DONDE, `al abrir, el foco no queda en el primer perfil sino en «${foco.texto}»`);
    if ((await p.getAttribute(D + ' [data-pr-log]', 'role')) !== 'log') falla(DONDE, 'la conversación no es una región role="log"; el lector de pantalla no oiría las respuestas');
    if (!(await p.textContent(D + ' .pr-resp')).includes(datos.textos.bienvenida)) falla(DONDE, 'falta la bienvenida');

    // Elegir perfil con Enter: aparecen sus preguntas y el foco va a la primera
    await p.keyboard.press('Enter');
    const ops = await p.$$eval(D + ' [data-pr-ops] button', (bs) => bs.map((b) => b.textContent));
    const delPerfil = datos.preguntas.filter((q) => q.f === datos.perfiles[0].id).map((q) => q.p);
    if (ops.filter((o) => delPerfil.includes(o)).length !== Math.min(3, delPerfil.length)) falla(DONDE, 'al elegir perfil no aparecen sus 3 primeras preguntas');
    if (!ops.includes('Cambiar de perfil')) falla(DONDE, 'falta «Cambiar de perfil»');
    if (delPerfil.length > 3 && !ops.includes('Más preguntas')) falla(DONDE, 'falta «Más preguntas»');
    if ((await p.evaluate(() => document.activeElement?.textContent)) !== ops[0]) falla(DONDE, 'al elegir perfil, el foco no pasa a la primera pregunta');
    await p.click(`${D} [data-pr-ops] button:text-is("¿Habla inglés?")`);
    const ingles = await ultima();
    if (ingles?.texto !== R('R3')) falla(DONDE, '«¿Habla inglés?» no da su respuesta');
    else if (!ingles.enlaces.some((a) => a.href === `${base}/cv/#cv-idiomas`)) falla(DONDE, '«¿Habla inglés?» no enlaza a Idiomas, en el CV');
    if ((await p.$$eval(D + ' [data-pr-ops] button', (bs) => bs.map((b) => b.textContent))).includes('¿Habla inglés?')) falla(DONDE, 'una pregunta ya respondida se sigue ofreciendo');

    // Preguntas escritas: la cascada responde con la regla o la respuesta correcta
    for (const [texto, id] of [
      ['¿Cuáles son sus pretensiones salariales?', 'no-publicado'],
      ['no me llegó mi transferencia', 'dinero'],
      ['¿tiene experiencia con IA?', 'M5'],
      ['trabajo con inteligencia artificial', 'M5'],
      ['a11y', 'M6'],
      ['¿eres un bot?', 'asistente'],
      ['¿Habla ingles?', 'R3'],
      ['accesibilidd', 'M6'],
    ]) {
      const r = await preguntar(texto);
      if (r?.texto !== R(id)) falla(DONDE, `«${texto}» debía responder ${id} y respondió «${(r?.texto ?? 'nada').slice(0, 70)}…»`);
    }
    const contacto = await preguntar('¿me pasas su correo?');
    const li = contacto?.enlaces.find((a) => a.href.startsWith(site.linkedin));
    if (!li) falla(DONDE, 'pedir el correo no lleva a LinkedIn');
    else if (li.target !== '_blank' || !/noopener/.test(li.rel) || !/noreferrer/.test(li.rel) || !li.aviso) falla(DONDE, 'el enlace a LinkedIn no avisa que abre otra pestaña o le falta rel="noopener noreferrer"');

    // Sin respuesta fija: la primera vez, secciones del sitio; la segunda seguida, LinkedIn
    const fallo1 = await preguntar('mapa del ecosistema');
    if (fallo1?.texto !== datos.textos.noEntendi || !fallo1.secciones) falla(DONDE, `sin respuesta fija, la primera vez debe sugerir secciones del sitio (respondió «${(fallo1?.texto ?? 'nada').slice(0, 60)}»)`);
    else if (fallo1.enlaces.some((a) => a.href.includes('/preguntas/'))) falla(DONDE, 'las secciones sugeridas no deben llevar a la propia página de preguntas');
    const fallo2 = await preguntar('zxqv wplk');
    if (fallo2?.texto !== datos.textos.aLinkedin) falla(DONDE, 'el segundo intento sin respuesta debe llevar a LinkedIn');

    // Claro y oscuro, con la conversación llena
    for (const tema of ['light', 'dark']) {
      await p.emulateMedia({ colorScheme: tema, reducedMotion: 'reduce' });
      await p.waitForTimeout(100);
      const axe = await new AxeBuilder({ page: p }).include(D).withTags(TAGS).analyze();
      for (const v of axe.violations) falla(`${DONDE} abierto (${tema})`, `accesibilidad ${v.id}: ${v.help} · ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
    }
    await p.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });

    // Esc cierra y el foco vuelve al pie
    await p.keyboard.press('Escape');
    if (await abierto()) falla(DONDE, 'Esc no cierra la ventana');
    if (!(await p.evaluate(() => document.activeElement?.matches('footer [data-preguntas-abrir]')))) falla(DONDE, 'al cerrar, el foco no vuelve al enlace que abrió la ventana');

    // Un enlace de la respuesta lleva a su sección y cierra la ventana
    await p.goto(base + '/');
    await p.click('#rutas .cierre [data-preguntas-abrir]');
    if (!(await abierto())) falla('Portada', '«Preguntas rápidas» bajo los perfiles no abre la ventana');
    await p.waitForSelector(D + ' .pr-panel[data-listo]');
    await preguntar('¿qué estudió?');
    await Promise.all([
      p.waitForURL(/\/cv\/#cv-edu$/).catch(() => falla(DONDE, 'el enlace «Lo respalda» no lleva a su sección')),
      p.click(`${D} .pr-resp:last-child .pr-fuente a`),
    ]);

    // /preguntas/: el panel va en la página y el acceso del pie lleva a él en vez de abrir la ventana
    await p.goto(base + '/preguntas/');
    await p.waitForSelector('[data-preguntas-seccion] .pr-panel[data-listo]').catch(() => falla('/preguntas/', 'con JavaScript, el panel de la página no aparece'));
    await p.click('footer [data-preguntas-abrir]');
    if (await abierto()) falla('/preguntas/', 'el acceso del pie abre la ventana; en esta página debe llevar al panel');
    if (!(await p.evaluate(() => !!document.activeElement?.closest('[data-preguntas-seccion]')))) falla('/preguntas/', 'el acceso del pie no lleva el foco al panel de la página');
    await p.fill('#pp-q', '¿programa?');
    await p.press('#pp-q', 'Enter');
    await p.waitForFunction(() => document.querySelectorAll('#pp-log .pr-resp').length > 1).catch(() => {});
    if (!(await p.textContent('#pp-log')).includes(R('M7'))) falla('/preguntas/', 'el panel de la página no responde');
  } catch (e) {
    falla(DONDE, `la prueba se detuvo: ${e.message.split('\n')[0]}`);
  }
  for (const e of errores) falla(DONDE, `error en consola: ${e.slice(0, 200)}`);
  await ctx.close();

  // 3. Sin JavaScript: la página muestra todas las respuestas y esconde el panel, que no funcionaría
  const ctxSin = await browser.newContext({ javaScriptEnabled: false });
  const ps = await ctxSin.newPage();
  await ps.goto(base + '/preguntas/');
  if (await ps.isVisible('[data-preguntas-seccion]')) falla('/preguntas/', 'sin JavaScript se ve el panel para preguntar, que no funcionaría');
  if ((await ps.locator('.pr-faq details').count()) !== datos.preguntas.length) falla('/preguntas/', 'sin JavaScript no están todas las preguntas');
  await ctxSin.close();

  // 4. Celular: la ventana cabe a lo ancho y el campo se ve. Reducir movimiento: aparece sin animación.
  const ctxM = await browser.newContext({ viewport: { width: 360, height: 640 }, reducedMotion: 'reduce' });
  const pm = await ctxM.newPage();
  await pm.goto(base + '/sobre-mi/');
  await pm.click('footer [data-preguntas-abrir]');
  await pm.waitForSelector(D + ' .pr-panel[data-listo]').catch(() => {});
  const m = await pm.evaluate((s) => {
    const d = document.querySelector(s).getBoundingClientRect();
    const q = document.querySelector('#pd-q').getBoundingClientRect();
    return { ancho: d.width, derecha: d.right, campo: q.bottom <= innerHeight && q.top >= 0, anim: getComputedStyle(document.querySelector(s)).animationName };
  }, D);
  if (m.derecha > 360 + 0.5) falla(`${DONDE} en celular`, `la ventana mide ${Math.round(m.ancho)} px y se sale de la pantalla`);
  if (!m.campo) falla(`${DONDE} en celular`, 'el campo para escribir queda fuera de la pantalla');
  if (m.anim !== 'none') falla('Reducir movimiento', 'la ventana de Preguntas rápidas se anima');
  await ctxM.close();
}
