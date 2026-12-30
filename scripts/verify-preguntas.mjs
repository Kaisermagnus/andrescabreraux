// Verificación de «Preguntas rápidas» (src/asistente.mjs, bloque 6 de src/js/sitio.js y /preguntas/).
// La llama scripts/verify.mjs: una parte sin navegador y otra con él. Lo que cuida:
//   · que ninguna respuesta diga algo que el sitio no diga (cada cifra aparece en la sección que la respalda),
//   · que ninguna respuesta se apoye en algo pendiente o por confirmar, ni salga de un perfil bloqueado,
//   · que la conversación se maneje con teclado, sea accesible y no envíe nada a ningún lado,
//   · que la versión en inglés (/en/questions/) sea el mismo banco, con sus propias secciones de respaldo.
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { site } from '../src/site.mjs';
import { idiomaDeRuta } from '../src/i18n.mjs';
import { BANCO, PERFILES, TEMAS, AVISO, NOMBRE, AVISO_EN, NOMBRE_EN, RUTA_PREGUNTAS } from '../src/asistente.mjs';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const DONDE = 'Preguntas rápidas';
const AVISOS = { es: AVISO, en: AVISO_EN };
/** El banco publicado de cada idioma: { es, en }. */
let datos = null;
let todos = null;

const textoDe = (h) => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

/** Sin navegador: el banco publicado, sus enlaces y la página /preguntas/. */
export async function estatico({ DIST, html, ids, falla }) {
  const assets = await readdir(join(DIST, 'assets'));
  const js = await Promise.all(assets.filter((a) => /^sitio\.[0-9a-f]{12}\.js$/.test(a)).map((f) => readFile(join(DIST, 'assets', f), 'utf8')));
  const cargados = {};
  for (const [i, nombre] of [['es', 'preguntas'], ['en', 'preguntas-en']]) {
    const bancos = assets.filter((f) => new RegExp(`^${nombre}\\.[0-9a-f]{12}\\.json$`).test(f));
    if (bancos.length !== 1) return falla(DONDE, `debe haber un banco ${nombre} en assets/ y hay ${bancos.length}`);
    if (!js.length || js.some((t) => !t.includes(`'${bancos[0]}'`))) falla(DONDE, `el script no apunta al banco ${nombre} de esta publicación`);
    cargados[i] = JSON.parse(await readFile(join(DIST, 'assets', bancos[0]), 'utf8'));
    if (cargados[i].i !== i) falla(DONDE, `el banco ${nombre} no dice que está en ${i}`);
  }
  todos = cargados;
  for (const i of ['es', 'en']) {
    datos = todos[i];
    revisarBanco({ html, ids, falla, i });
  }
  datos = todos.es;

  // El banco en inglés es el mismo: mismos perfiles, mismas preguntas en el mismo orden.
  const idsDe = (d) => [...d.perfiles.map((p) => p.id), '|', ...d.preguntas.map((q) => q.id), '|', ...d.reglas.map((g) => g.id)].join(' ');
  if (idsDe(todos.es) !== idsDe(todos.en)) falla(DONDE, `el banco en inglés no es el mismo que en español: ${idsDe(todos.en)} ≠ ${idsDe(todos.es)}`);
  if (/\bAI\b/.test(NOMBRE_EN)) falla(DONDE, 'el nombre en inglés no puede decir «AI» mientras sean reglas fijas');

  // Cada página trae la ventana de su idioma con su aviso, y el acceso del pie lleva a la página de su idioma.
  for (const [ruta, h] of html) {
    if (ruta === '/404.html') continue;
    const i = idiomaDeRuta(ruta);
    if (!h.includes('data-preguntas-dialogo')) falla(ruta, 'falta la ventana de Preguntas rápidas');
    else if (!textoDe(h).includes(AVISOS[i])) falla(ruta, `la ventana de Preguntas rápidas no dice «${AVISOS[i]}»`);
    else if (!new RegExp(`<dialog class="pr-dialogo"[^>]*lang="${i === 'en' ? 'en-US' : 'es'}"`).test(h)) falla(ruta, 'la ventana de Preguntas rápidas no está en el idioma de la página');
    if (!new RegExp(`<footer[\\s\\S]*<a href="[^"]*${RUTA_PREGUNTAS[i]}" data-preguntas-abrir>[\\s\\S]*</footer>`).test(h)) falla(ruta, `el pie no lleva a Preguntas rápidas (${RUTA_PREGUNTAS[i]})`);    // Botón flotante: escondido de inicio (el script lo muestra), lleva a la página de su idioma sin JavaScript,
    // nombre completo para el lector de pantalla con el texto visible dentro, y nunca «IA».
    const fl = (h.match(/<a [^>]*data-preguntas-flotante[^>]*>[\s\S]*?<\/a>/) || [])[0];
    if (!fl) falla(ruta, 'falta el botón flotante «Preguntas»');
    else {
      if (!/\shidden[\s>]/.test(fl.slice(0, fl.indexOf('>') + 1))) falla(ruta, 'el botón flotante debe salir escondido (hidden); lo muestra el script al bajar');
      if (!new RegExp(`href="[^"]*${RUTA_PREGUNTAS[i]}"`).test(fl)) falla(ruta, `el botón flotante no lleva a ${RUTA_PREGUNTAS[i]}`);
      const nombre = (fl.match(/aria-label="([^"]*)"/) || [])[1] ?? '';
      const visible = textoDe(fl);
      if (nombre !== (i === 'en' ? NOMBRE_EN : NOMBRE)) falla(ruta, `el botón flotante debe llamarse «${i === 'en' ? NOMBRE_EN : NOMBRE}» para el lector de pantalla`);
      if (!visible || !nombre.toLowerCase().includes(visible.toLowerCase())) falla(ruta, `el texto visible del botón flotante («${visible}») no está dentro de su nombre («${nombre}»)`);
      if (/\b(IA|AI)\b/.test(visible + ' ' + nombre)) falla(ruta, 'el botón flotante no puede decir «IA» mientras sean reglas fijas');
    }
  }
  // El acceso bajo los perfiles es el cierre de bloque de «¿Qué te trae por aquí?» (src/components.mjs, cierre()), en los dos idiomas.
  for (const portada of ['/', '/en/']) {
    const rutasSec = ((html.get(portada) ?? '').match(/<section[^>]*id="rutas"[\s\S]*?<\/section>/) || [])[0] ?? '';
    if (!/<p class="cierre">(?:(?!<\/p>)[\s\S])*data-preguntas-abrir/.test(rutasSec)) falla(`Portada ${portada}`, '«¿Qué te trae por aquí?» no lleva a Preguntas rápidas en su cierre de bloque');
    // La portada es la verdad (Andrés, 10 y 12 de diciembre de 2026): los públicos del asistente son los de la portada,
    // con el mismo nombre y en el mismo orden (los que esperan una marca de pendiente no salen en el asistente).
    const i = idiomaDeRuta(portada);
    const enPortada = [...rutasSec.matchAll(/<h3 class="ruta-nombre">([\s\S]*?)<\/h3>/g)].map((m) => textoDe(m[1]).trim());
    const enAsistente = PERFILES.map((p) => (i === 'en' ? p.en : p.nombre));
    if (JSON.stringify(enPortada) !== JSON.stringify(enAsistente)) falla(`Portada ${portada}`, `los públicos de «¿Qué te trae por aquí?» (${enPortada.join(' · ')}) no son los de Preguntas rápidas (${enAsistente.join(' · ')})`);
  }
}

/** Un banco publicado (el de `datos`) contra su definición, sus enlaces y su página sin JavaScript. */
function revisarBanco({ html, ids, falla, i }) {
  const D = `${DONDE} (${i})`;
  const pagina = RUTA_PREGUNTAS[i];

  // Perfiles y respuestas bloqueados mientras su página tenga pendientes (contrato, SAT, formato de mentoría…)
  const pendientes = new Set([...html.values()].flatMap((h) => [...h.matchAll(/data-pendiente="([^"]+)"/g)].map((m) => m[1])));
  const bloqueado = (requiere = []) => requiere.find((id) => pendientes.has(id));
  for (const p of datos.perfiles) {
    const def = PERFILES.find((x) => x.id === p.id);
    if (!def) falla(D, `perfil desconocido «${p.id}»`);
    else if (bloqueado(def.requiere)) falla(D, `el perfil «${p.n}» se publicó con «${bloqueado(def.requiere)}» pendiente`);
    else if (p.n !== (i === 'en' ? def.en : def.nombre)) falla(D, `el perfil «${p.n}» no se llama como en la portada`);
  }
  for (const q of datos.preguntas) {
    const def = BANCO.find((x) => x.id === q.id);
    if (!def) { falla(D, `pregunta desconocida ${q.id}`); continue; }
    if (bloqueado(def.requiere)) falla(D, `${q.id} se publicó con «${bloqueado(def.requiere)}» pendiente`);
    if (!datos.perfiles.some((p) => p.id === q.f)) falla(D, `${q.id} pertenece a un perfil que no se publica`);
    if (bloqueado(TEMAS[def.perfil]?.requiere)) falla(D, `${q.id} se publicó con su tema «${def.perfil}» en espera de «${bloqueado(TEMAS[def.perfil].requiere)}»`);
    const publico = PERFILES.find((p) => p.temas.includes(def.perfil))?.id;
    if (q.f !== publico) falla(D, `${q.id} (tema «${def.perfil}») salió en el público «${q.f}» y no en «${publico}»`);
    if (!q.ver.some((v) => v.u !== undefined)) falla(D, `${q.id} no enlaza a ninguna sección del sitio que la respalde`);
  }
  for (const def of BANCO) {
    if (!bloqueado(def.requiere) && !bloqueado(TEMAS[def.perfil]?.requiere) && !datos.preguntas.some((q) => q.id === def.id)) falla(D, `${def.id} no tiene nada pendiente y no se publicó`);
  }

  // Enlaces: internos a páginas y anclas que existen; el único externo es LinkedIn.
  // Desde inglés, un enlace a una página en español lo marca (e: 1, que se vuelve «(in Spanish)»), y solo ese.
  for (const o of [...datos.preguntas, ...datos.reglas]) {
    for (const v of o.ver) {
      if (v.x !== undefined) {
        if (v.x !== site.linkedin) falla(D, `${o.id} enlaza fuera del sitio a algo que no es LinkedIn: ${v.x}`);
        continue;
      }
      const [pag, ancla] = v.u.split('#');
      const ruta = '/' + pag;
      if (!html.has(ruta)) falla(D, `${o.id} enlaza a una página que no existe: ${ruta}`);
      else if (ancla && !ids.get(ruta).has(ancla)) falla(D, `${o.id} enlaza a un ancla que no existe: ${ruta}#${ancla}`);
      const enEspanol = idiomaDeRuta(ruta) === 'es';
      if (i === 'es' && (!enEspanol || v.e)) falla(D, `${o.id} enlaza a ${ruta}, que no es una página en español`);
      if (i === 'en' && enEspanol !== !!v.e) falla(D, `${o.id} enlaza a ${ruta} ${enEspanol ? 'sin avisar «(in Spanish)»' : 'con el aviso «(in Spanish)», y está en inglés'}`);
    }
  }
  if (datos.linkedin !== site.linkedin) falla(D, 'el enlace de LinkedIn del banco no es el del sitio');

  // Lo que dice: sin nombre del empleador, sin datos de contacto y sin llamarse IA
  for (const o of [...datos.preguntas, ...datos.reglas, ...Object.values(datos.textos).map((r) => ({ id: 'textos', r }))]) {
    const t = o.r + ' ' + (o.p ?? '');
    if (/espiral/i.test(t)) falla(D, `${o.id} nombra al empleador; en el asistente es «un agregador bancario»`);
    if (/@|\b\d{2}[\s-]?\d{4}[\s-]?\d{4}\b/.test(t)) falla(D, `${o.id} trae algo que parece correo o teléfono`);
    if (/\b(chatbot|asistente (de|con) ia|inteligencia artificial que|ai assistant|ai-powered|powered by ai)\b/i.test(t)) falla(D, `${o.id} se presenta como IA; son respuestas fijas`);
    if (i === 'en' && /fintech|engineer\b/i.test(t)) falla(D, `${o.id} dice «fintech» o «Engineer»`);
  }
  if (/\bIA\b/.test(NOMBRE)) falla(D, 'el nombre no puede decir «IA» mientras sean reglas fijas');

  // La página sin JavaScript tiene exactamente las mismas preguntas y respuestas que el panel
  const h = html.get(pagina);
  if (!h) return falla(D, `no existe la página ${pagina}`);
  const enPagina = [...h.matchAll(/<details><summary>([\s\S]*?)<\/summary><div class="pr-faq-r"><p>([\s\S]*?)<\/p>/g)].map((m) => [textoDe(m[1]), textoDe(m[2])]);
  if (enPagina.length !== datos.preguntas.length) falla(pagina, `muestra ${enPagina.length} preguntas y el panel tiene ${datos.preguntas.length}`);
  for (const q of datos.preguntas) {
    const par = enPagina.find(([p]) => p === q.p);
    if (!par) falla(pagina, `falta «${q.p}» (${q.id})`);
    else if (par[1] !== q.r) falla(pagina, `la respuesta de «${q.p}» no es la misma que en el panel`);
  }
  if (!/data-preguntas-seccion hidden/.test(h)) falla(pagina, 'sin JavaScript, el panel debe estar oculto (no funcionaría)');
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
    // En los dos idiomas: la respuesta en inglés se apoya en la sección en inglés (o en la de español, si aún no hay).
    for (const [i, d] of Object.entries(todos)) {
      for (const q of d.preguntas) {
        const internas = q.ver.filter((v) => v.u !== undefined);
        let texto = '';
        for (const v of internas) {
          const s = await seccion(v.u);
          if (!s) { falla(DONDE, `${q.id} (${i}): no se encontró la sección ${v.u}`); continue; }
          if (s.pendiente) falla(DONDE, `${q.id} (${i}) se apoya en una sección pendiente (/${v.u}); bloquéala con «requiere» hasta resolverla`);
          texto += ' ' + s.texto;
        }
        for (const n of new Set(q.r.match(/\d+(?:[.,]\d+)*/g) ?? [])) {
          if (!new RegExp(`(^|[^\\d.,])${n.replace(/[.]/g, '\\.')}($|[^\\d])`).test(texto)) falla(DONDE, `${q.id} (${i}) dice «${n}» y eso no aparece en la sección que la respalda, fuera de lo pendiente (${internas.map((v) => '/' + v.u).join(', ')})`);
        }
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
    return r ? { texto: r.querySelector('p').textContent.replace(/^(Respuesta|Answer): /, ''), enlaces: [...r.querySelectorAll('a')].map((a) => ({ href: a.href, target: a.target, rel: a.rel, hreflang: a.hreflang, aviso: !!a.querySelector('.aviso-ext'), texto: a.textContent })), secciones: r.querySelectorAll('.pr-secciones li').length } : null;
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

  // 2b. La misma conversación en inglés: su banco, su interfaz, sus secciones y el aviso «(in Spanish)» donde toca.
  const DE = `${DONDE} (en)`;
  const RE = (id) => [...todos.en.preguntas, ...todos.en.reglas].find((o) => o.id === id).r;
  const deEn = (id) => todos.en.preguntas.find((q) => q.id === id);
  try {
    await p.goto(base + '/en/portfolio/');
    await p.click('footer [data-preguntas-abrir]');
    await p.waitForSelector(D + ' .pr-panel[data-listo]');
    if (!(await p.textContent(D + ' .pr-resp')).includes(todos.en.textos.bienvenida)) falla(DE, 'falta la bienvenida en inglés');
    if ((await p.evaluate(() => document.activeElement?.textContent)) !== todos.en.perfiles[0].n) falla(DE, 'al abrir, el foco no queda en el primer perfil');
    await p.keyboard.press('Enter');
    const ops = await p.$$eval(D + ' [data-pr-ops] button', (bs) => bs.map((b) => b.textContent));
    if (!ops.includes('Change profile')) falla(DE, 'falta «Change profile»');
    if (!(await p.textContent(D + ' [data-pr-op-l]')).endsWith(': common questions')) falla(DE, 'la etiqueta de las preguntas del perfil no está en inglés');
    await p.click(`${D} [data-pr-ops] button:text-is("${deEn('R3').p}")`);
    const ingles = await ultima();
    if (ingles?.texto !== RE('R3')) falla(DE, `«${deEn('R3').p}» no da su respuesta`);
    else if (!ingles.enlaces.some((a) => a.href === `${base}/en/resume/#r-edu`)) falla(DE, `«${deEn('R3').p}» no enlaza al Resume`);
    if (await p.locator(D + ' .pr-resp .vh').filter({ hasText: 'Respuesta' }).count()) falla(DE, 'la conversación en inglés anuncia «Respuesta:» en español');

    for (const [texto, id] of [
      ['What are his salary expectations?', 'no-publicado'],
      ['my transfer didn’t arrive', 'dinero'],
      ['does he have experience with AI?', 'M5'],
      ['a11y', 'M6'],
      ['accesibility', 'M6'],
      ['are you a bot?', 'asistente'],
      ['does he speak english', 'R3'],
      ['how many interviews has he done', 'R6'],
      ['Does he use AI to build?', 'P7'],
    ]) {
      const r = await preguntar(texto);
      if (r?.texto !== RE(id)) falla(DE, `«${texto}» debía responder ${id} y respondió «${(r?.texto ?? 'nada').slice(0, 70)}…»`);
    }
    // Sección aún en español: el enlace lo dice antes de llevar ahí
    const equipo = await preguntar('how does he work with a team?');
    const es = equipo?.enlaces.find((a) => a.href.includes('/sobre-mi/'));
    if (equipo?.texto !== RE('M1')) falla(DE, '«how does he work with a team?» no responde M1');
    else if (!es || !/\(in Spanish\)$/.test(es.texto) || es.hreflang !== 'es') falla(DE, 'el enlace a una sección en español no avisa «(in Spanish)» con hreflang="es"');
    const contacto = await preguntar('can I get his email?');
    const li = contacto?.enlaces.find((a) => a.href.startsWith(site.linkedin));
    if (!li) falla(DE, 'pedir el correo no lleva a LinkedIn');
    else if (!/opens in a new tab/.test(li.texto)) falla(DE, 'el enlace a LinkedIn no avisa en inglés que abre otra pestaña');
    const fallo1 = await preguntar('ecosystem map');
    if (fallo1?.texto !== todos.en.textos.noEntendi || !fallo1.secciones) falla(DE, `sin respuesta fija, la primera vez debe sugerir secciones del sitio (respondió «${(fallo1?.texto ?? 'nada').slice(0, 60)}»)`);
    else if (fallo1.enlaces.some((a) => !a.href.startsWith(base + '/en/') || a.href.includes('/en/questions/'))) falla(DE, 'las secciones sugeridas deben ser del sitio en inglés y no de la propia página de preguntas');
    const fallo2 = await preguntar('zxqv wplk');
    if (fallo2?.texto !== todos.en.textos.aLinkedin) falla(DE, 'el segundo intento sin respuesta debe llevar a LinkedIn');
    for (const tema of ['light', 'dark']) {
      await p.emulateMedia({ colorScheme: tema, reducedMotion: 'reduce' });
      await p.waitForTimeout(100);
      const axe = await new AxeBuilder({ page: p }).include(D).withTags(TAGS).analyze();
      for (const v of axe.violations) falla(`${DE} abierto (${tema})`, `accesibilidad ${v.id}: ${v.help} · ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
    }
    await p.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
    await p.keyboard.press('Escape');

    // Desde «What brings you here?» se abre la ventana, y un enlace de respaldo lleva a su sección en inglés
    await p.goto(base + '/en/');
    await p.click('#rutas .cierre [data-preguntas-abrir]');
    if (!(await abierto())) falla('Portada /en/', '«Quick questions» bajo los perfiles no abre la ventana');
    await p.waitForSelector(D + ' .pr-panel[data-listo]');
    await preguntar(deEn('R6').p);
    await Promise.all([
      p.waitForURL(/\/en\/resume\/#r-sum$/).catch(() => falla(DE, 'el enlace «Backed by» no lleva a su sección del Resume')),
      p.click(`${D} .pr-resp:last-child .pr-fuente a`),
    ]);

    // /en/questions/: el panel va en la página
    await p.goto(base + '/en/questions/');
    await p.waitForSelector('[data-preguntas-seccion] .pr-panel[data-listo]').catch(() => falla('/en/questions/', 'con JavaScript, el panel de la página no aparece'));
    await p.fill('#pp-q', 'does he code?');
    await p.press('#pp-q', 'Enter');
    await p.waitForFunction(() => document.querySelectorAll('#pp-log .pr-resp').length > 1).catch(() => {});
    if (!(await p.textContent('#pp-log')).includes(RE('M7'))) falla('/en/questions/', 'el panel de la página no responde');
  } catch (e) {
    falla(DE, `la prueba se detuvo: ${e.message.split('\n')[0]}`);
  }
  for (const e of errores) falla(DONDE, `error en consola: ${e.slice(0, 200)}`);
  await ctx.close();

  // 2c. Botón flotante y ventana a pantalla completa (Andrés, 23 de diciembre de 2026), en escritorio y celular.
  //     Donde no cabe en el margen sale al empezar a bajar, abre la ventana con teclado, la ventana ocupa toda la
  //     pantalla con «Cerrar» arriba, Esc regresa el foco al botón, no tapa el pie al final, no se imprime y no sale en
  //     /preguntas/.
  for (const [nombre, vista] of [['escritorio', { width: 1280, height: 900 }], ['celular', { width: 360, height: 640 }]]) {
    const cf = await browser.newContext({ viewport: vista, reducedMotion: 'reduce' });
    const pf = await cf.newPage();
    pf.setDefaultTimeout(5000);
    const donde = `Botón flotante en ${nombre}`;
    try {
      await pf.goto(base + '/portfolio/');
      const F = '[data-preguntas-flotante]';
      if (await pf.isVisible(F)) falla(donde, 'se ve al llegar aunque no cabe en el margen; debe salir al empezar a bajar');
      await pf.evaluate(() => window.scrollTo(0, 120));
      await pf.waitForSelector(F, { state: 'visible' }).catch(() => falla(donde, 'no aparece al bajar'));
      const caja = await pf.locator(F).boundingBox();
      if (!caja || caja.width < 44 || caja.height < 44) falla(donde, 'mide menos de 44 × 44 px');
      else if (caja.x + caja.width > vista.width + 0.5) falla(donde, 'se sale de la pantalla');
      if ((await pf.getAttribute(F, 'role')) !== 'button' || (await pf.getAttribute(F, 'aria-haspopup')) !== 'dialog') falla(donde, 'no anuncia que abre una ventana (role="button", aria-haspopup="dialog")');
      const ax = await new AxeBuilder({ page: pf }).include(F).withTags([...TAGS, 'wcag22aa']).analyze();
      for (const v of ax.violations) falla(donde, `axe: ${v.id} (${v.help})`);
      await pf.focus(F);
      await pf.keyboard.press('Enter');
      await pf.waitForSelector(D + ' .pr-panel[data-listo]').catch(() => falla(donde, 'Enter no abre la ventana'));
      const v = await pf.evaluate((s) => {
        const d = document.querySelector(s).getBoundingClientRect();
        const c = document.querySelector(s + ' .pr-cab [data-pr-cerrar]');
        const r = c && c.getBoundingClientRect();
        return { ancho: d.width, alto: d.height, cerrar: !!r && r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth };
      }, D);
      if (Math.abs(v.ancho - vista.width) > 1 || Math.abs(v.alto - vista.height) > 1) falla(donde, `la ventana no ocupa la pantalla (${Math.round(v.ancho)} × ${Math.round(v.alto)})`);
      if (!v.cerrar) falla(donde, '«Cerrar» no está arriba y a la vista');
      await pf.keyboard.press('Escape');
      if (!(await pf.evaluate(() => document.activeElement?.matches('[data-preguntas-flotante]')))) falla(donde, 'al cerrar, el foco no vuelve al botón');
      // Al final de la página no tapa ningún enlace del pie
      await pf.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await pf.waitForTimeout(100);
      const tapa = await pf.evaluate((f) => {
        const b = document.querySelector(f).getBoundingClientRect();
        return [...document.querySelectorAll('footer a, footer button')].filter((a) => {
          const r = a.getBoundingClientRect();
          return r.width && r.right > b.left && r.left < b.right && r.bottom > b.top && r.top < b.bottom;
        }).map((a) => a.textContent.trim());
      }, F);
      if (tapa.length) falla(donde, `al final de la página tapa «${tapa[0]}»`);
      await pf.emulateMedia({ media: 'print' });
      if (await pf.isVisible(F)) falla(donde, 'sale al imprimir');
      await pf.emulateMedia({ media: 'screen' });
      await pf.goto(base + '/preguntas/');
      await pf.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await pf.waitForTimeout(100);
      if (await pf.isVisible(F)) falla(`${donde}, /preguntas/`, 'sale en /preguntas/, donde el panel ya está en la página');
    } catch (e) {
      falla(donde, `la prueba se detuvo: ${e.message.split('\n')[0]}`);
    }
    await cf.close();
  }

  // 2d. Desde el inicio donde cabe en el margen (Andrés, 24 de diciembre de 2026). En pantallas anchas se ve al llegar
  //     y no tapa nada del contenido en ningún punto de la página. En 1280 × 720 no sale al llegar, porque taparía
  //     el pie de la tarjeta «Trayectoria en resumen», donde está «Ver CV y Resume».
  for (const vista of [{ width: 1440, height: 900 }, { width: 2508, height: 1243 }]) {
    const ca = await browser.newContext({ viewport: vista, reducedMotion: 'reduce' });
    const pa = await ca.newPage();
    pa.setDefaultTimeout(5000);
    for (const ruta of ['/', '/portfolio/', '/portfolio/guias-banxico/', '/cv/', '/sobre-mi/', '/en/']) {
      const donde = `Botón flotante en ${vista.width} × ${vista.height}, ${ruta}`;
      try {
        await pa.goto(base + ruta);
        if (!(await pa.isVisible('[data-preguntas-flotante]'))) { falla(donde, 'no se ve al llegar, aunque cabe en el margen'); continue; }
        for (const donde2 of [0, 0.5, 1]) {
          await pa.evaluate((f) => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * f), donde2);
          await pa.waitForTimeout(80);
          const tapa = await pa.evaluate(() => {
            const b = document.querySelector('[data-preguntas-flotante]').getBoundingClientRect();
            // Lo que se ve de cada elemento: un diagrama que se desplaza de lado se recorta en el borde de su caja
            const visible = (e) => {
              const k = e.getBoundingClientRect();
              const r = { l: k.left, r: k.right, t: k.top, b: k.bottom };
              for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
                const cs = getComputedStyle(a);
                if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
                const c = a.getBoundingClientRect();
                r.l = Math.max(r.l, c.left); r.r = Math.min(r.r, c.right); r.t = Math.max(r.t, c.top); r.b = Math.min(r.b, c.bottom);
              }
              return r;
            };
            return [...document.querySelectorAll('main a, main button, main input, main summary, main p, main li, main h1, main h2, main h3, main img, main svg, main table, main blockquote, footer a')].filter((e) => {
              const r = visible(e);
              return r.r > r.l && r.b > r.t && r.r > b.left - 8 && r.l < b.right && r.b > b.top && r.t < b.bottom;
            }).map((e) => (e.textContent || e.getAttribute('alt') || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 40));
          });
          if (tapa.length) { falla(donde, `tapa «${tapa[0]}»`); break; }
        }
      } catch (e) {
        falla(donde, `la prueba se detuvo: ${e.message.split('\n')[0]}`);
      }
    }
    await ca.close();
  }
  {
    const cn = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
    const pn = await cn.newPage();
    pn.setDefaultTimeout(5000);
    try {
      await pn.goto(base + '/');
      if (await pn.isVisible('[data-preguntas-flotante]')) falla('Botón flotante en 1280 × 720, /', 'se ve al llegar y tapa el pie de la tarjeta «Trayectoria en resumen»; debe salir al empezar a bajar');
    } catch (e) {
      falla('Botón flotante en 1280 × 720, /', `la prueba se detuvo: ${e.message.split('\n')[0]}`);
    }
    await cn.close();
  }

  // 3. Sin JavaScript: la página muestra todas las respuestas y esconde el panel, que no funcionaría
  const ctxSin = await browser.newContext({ javaScriptEnabled: false });
  const ps = await ctxSin.newPage();
  for (const i of ['es', 'en']) {
    const ruta = RUTA_PREGUNTAS[i];
    await ps.goto(base + ruta);
    if (await ps.isVisible('[data-preguntas-seccion]')) falla(ruta, 'sin JavaScript se ve el panel para preguntar, que no funcionaría');
    if ((await ps.locator('.pr-faq details').count()) !== todos[i].preguntas.length) falla(ruta, 'sin JavaScript no están todas las preguntas');
  }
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
