/*
 * «Preguntas rápidas» como prototipo para pruebas con usuarios (pedido de Andrés, 20 de diciembre de 2026).
 * Reutiliza el chat del sitio tal cual (la misma ventana, el mismo panel y sus clases de src/js/sitio.js, bloque 6) y
 * cambia solo lo que decide la respuesta y cómo se muestra:
 *   · el motor local (motor.js) elige la ficha del mapa de intenciones (intenciones.csv);
 *   · cada ficha se muestra como texto, tarjeta, tabla o diagrama, con sus fuentes del portafolio;
 *   · la escalera de contacto acordada: 3.ª respuesta → LinkedIn, 6.ª → agendar, 10.ª → límite de la visita.
 *     El aviso va debajo de la respuesta, nunca en su lugar. Al llegar al límite quedan abiertos los casos y la demo;
 *   · nada sale del navegador ni se guarda: el conteo vive en la página y se pierde al cambiar de página.
 * Modo moderador (para las sesiones): Alt+Mayús+M, o #moderar en la dirección. Muestra la ficha elegida, su puntaje
 * y la segunda opción, y deja descargar el registro de la sesión en CSV, sin enviarlo a ningún lado.
 */
(function () {
  'use strict';
  const SCRIPT = document.currentScript;
  if (!SCRIPT || !window.MotorPR) return;
  const RAIZ = new URL('../', SCRIPT.src);
  const LANG = /^en/.test(document.documentElement.lang || '') ? 'en' : 'es';
  const DATOS = new URL('datos.' + LANG + '.json', SCRIPT.src);
  const ESCALERA = { 3: 'linkedin', 6: 'agenda', 10: 'limite' };
  const LIMITE = 10;
  const ICO_EXT = '<svg class="ico-ext" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const T = {
    es: {
      tu: 'Tu pregunta: ', resp: 'Respuesta: ', respalda: 'Lo respalda: ', y: ' y ', nueva: ' (abre en una pestaña nueva)',
      perfiles: '¿Qué te trae por aquí?', frecuentes: function (n) { return n + ': preguntas frecuentes'; },
      vistas: function (n) { return 'Ya viste todas las preguntas de «' + n + '».'; }, mas: 'Más preguntas', cambiar: 'Cambiar de perfil',
      demo: 'Demo: últimas 10 ventas de una sucursal', casos: 'Ver los casos publicados', despues: 'Mientras, puedes ver:',
      sin: 'No encontré eso en el portafolio. Puedes explorar la experiencia de Andrés en pagos o abrir una demo.',
      sinPagos: 'Experiencia en pagos', sinDemo: 'Abrir la demo',
      ambigua: 'Tu pregunta puede leerse de dos formas. ¿Cuál buscas?',
      linkedinT: '¿Te está sirviendo? Andrés responde por LinkedIn, y ahí también ves sus recomendaciones y certificaciones.',
      linkedinB: 'Escribir en LinkedIn',
      agendaT: '¿Prefieres hablarlo? Agenda 30 minutos con Andrés en su calendario.', agendaB: 'Ver horarios disponibles',
      limiteT: 'Llegaste a las ' + LIMITE + ' preguntas de esta visita. Para seguir, escríbele a Andrés por LinkedIn o agenda 30 minutos con él. Mientras, explora estas respuestas que él preparó: no cuentan como preguntas.',
      limiteOtra: 'Ya llegaste a las ' + LIMITE + ' preguntas de esta visita. Para seguir, escríbele a Andrés por LinkedIn o agenda 30 minutos con él. Los casos y la demo siguen abiertos.',
      simulado: 'Datos simulados', ficticios: 'Datos simulados de «Café Ceiba», un café inventado: no son de ningún comercio real ni del empleador de Andrés.',
      sucursal: 'Sucursal', noSucursal: 'Esa sucursal no está en los datos simulados. Te muestro ', cols: ['Fecha y hora', 'Tarjeta', 'Monto', 'Estado'],
      aprobada: 'Aprobada', rechazada: 'Rechazada', aprobado: 'aprobado en estas ventas', ticket: 'ticket promedio', pctAprob: 'aprobadas',
      tablaVentas: function (s) { return 'Las ventas más recientes de la sucursal ' + s; }, mostrando: function (s) { return 'Mostrando la sucursal ' + s + '.'; },
      leer: 'Leer el caso', plataforma: 'Plataforma', alcance: 'Alcance', estado: 'Estado', retro: 'Retrospectiva', enPrep: 'En preparación',
      recoVer: 'Ver las 18 en Sobre mí', mod: 'Moderación', modPreg: function (n) { return n + (n === 1 ? ' pregunta' : ' preguntas'); },
      modCsv: 'Descargar registro (CSV)', modReiniciar: 'Reiniciar conversación', modAyuda: 'Alt+Mayús+M oculta este modo.',
      modSin: 'sin coincidencia', modPend: 'ficha pendiente', modAmb: 'dos lecturas', modResp: 'respuesta',
      fases: ['Fase', 'Qué responde', 'Métodos'], herr: ['Para qué', 'Herramientas'], trayecto: 'Trayectoria, de la etapa más antigua a hoy',
      proceso: 'Proceso de investigación en cuatro fases', aprendi: 'Aprendió ',
    },
    en: {
      tu: 'Your question: ', resp: 'Answer: ', respalda: 'Source: ', y: ' and ', nueva: ' (opens in a new tab)',
      perfiles: 'What brings you here?', frecuentes: function (n) { return n + ': common questions'; },
      vistas: function (n) { return 'You’ve seen all the questions for “' + n + '.”'; }, mas: 'More questions', cambiar: 'Change profile',
      demo: 'Demo: a branch’s last 10 sales', casos: 'See the published case studies', despues: 'Meanwhile, you can see:',
      sin: 'I couldn’t find that in the portfolio. You can explore Andrés’s payments experience or open a demo.',
      sinPagos: 'Payments experience', sinDemo: 'Open the demo',
      ambigua: 'Your question can be read two ways. Which one do you mean?',
      linkedinT: 'Is this helping? Andrés answers on LinkedIn, where you can also see his recommendations and certifications.',
      linkedinB: 'Message him on LinkedIn',
      agendaT: 'Rather talk it through? Book 30 minutes with Andrés on his calendar.', agendaB: 'See available times',
      limiteT: 'You’ve reached the ' + LIMITE + ' questions for this visit. To keep going, message Andrés on LinkedIn or book 30 minutes with him. Meanwhile, explore these answers he prepared: they don’t count as questions.',
      limiteOtra: 'You’ve reached the ' + LIMITE + ' questions for this visit. To keep going, message Andrés on LinkedIn or book 30 minutes with him. The case studies and the demo are still open.',
      simulado: 'Simulated data', ficticios: 'Simulated data from “Café Ceiba,” a made-up café: not from any real business or from Andrés’s employer.',
      sucursal: 'Branch', noSucursal: 'That branch isn’t in the simulated data. Showing ', cols: ['Date and time', 'Card', 'Amount', 'Status'],
      aprobada: 'Approved', rechazada: 'Declined', aprobado: 'approved in these sales', ticket: 'average ticket', pctAprob: 'approved',
      tablaVentas: function (s) { return 'Most recent sales at the ' + s + ' branch'; }, mostrando: function (s) { return 'Showing the ' + s + ' branch.'; },
      leer: 'Read the case study', plataforma: 'Platform', alcance: 'Scope', estado: 'Status', retro: 'Retrospective', enPrep: 'In the works',
      recoVer: 'See all 18 in About me (in Spanish)', mod: 'Moderation', modPreg: function (n) { return n + (n === 1 ? ' question' : ' questions'); },
      modCsv: 'Download log (CSV)', modReiniciar: 'Restart conversation', modAyuda: 'Alt+Shift+M hides this mode.',
      modSin: 'no match', modPend: 'pending answer', modAmb: 'two readings', modResp: 'answer',
      fases: ['Phase', 'What it answers', 'Methods'], herr: ['For', 'Tools'], trayecto: 'Career, from the earliest stage to today',
      proceso: 'Four-phase research process', aprendi: 'He learned ',
    },
  }[LANG];

  let datos = null;
  let carga = null;
  let motor = null;
  let moderar = /moderar/.test(location.hash + location.search);
  const paneles = [];

  function cargar() {
    if (!carga) {
      carga = fetch(DATOS.href, { credentials: 'same-origin' })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (d) { datos = d; motor = window.MotorPR.crear(d); return d; });
      carga.catch(function () { carga = null; });
    }
    return carga;
  }

  function el(tag, clase, texto) {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto != null && texto !== '') e.textContent = texto;
    return e;
  }
  function enlace(v) {
    const a = el('a', '', v.t);
    if (v.x) {
      a.href = v.x;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.insertAdjacentHTML('beforeend', ICO_EXT);
      a.appendChild(el('span', 'vh', T.nueva));
    } else {
      const partes = v.u.split('#');
      const url = new URL(partes[0], RAIZ);
      if (partes[1]) url.hash = partes[1];
      a.href = url.href;
      if (v.e) {
        a.hreflang = 'es';
        a.appendChild(document.createTextNode(' '));
        a.appendChild(el('span', 'en-es', '(in Spanish)'));
      }
    }
    return a;
  }
  function mxn(n) { return n.toLocaleString(LANG === 'en' ? 'en-US' : 'es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }); }

  // ---------- Vistas ----------
  function tabla(cab, filas, titulo, opts) {
    opts = opts || {};
    const caja = el('div', 'pp-tabla-caja');
    const t = el('table', 'pp-tabla' + (cab && cab.length > 2 ? ' pp-apilable' : ''));
    t.appendChild(el('caption', 'vh', titulo));
    if (cab) {
      const th = el('thead');
      const tr = el('tr');
      cab.forEach(function (c, i) { const x = el('th', (opts.nums || []).indexOf(i) >= 0 ? 'num' : '', c); x.scope = 'col'; tr.appendChild(x); });
      th.appendChild(tr);
      t.appendChild(th);
    }
    const tb = el('tbody');
    filas.forEach(function (f) {
      const r = el('tr');
      f.forEach(function (v, i) {
        const filaCab = !cab && i === 0;
        const td = el(filaCab ? 'th' : 'td', (opts.nums || []).indexOf(i) >= 0 ? 'num' : '', v);
        if (filaCab) td.scope = 'row';
        if (cab) td.setAttribute('data-l', cab[i]);
        if (opts.estado && i === opts.estado) td.classList.add(v === T.aprobada ? 'pp-ok' : 'pp-no');
        r.appendChild(td);
      });
      tb.appendChild(r);
    });
    t.appendChild(tb);
    caja.appendChild(t);
    return caja;
  }
  // Puntos del CSV: «A :: B» es un par; «# A :: B», el encabezado de una tabla; «A + B + C», un grupo en un diagrama.
  function pares(puntos) {
    const cab = puntos[0] && puntos[0].charAt(0) === '#' ? puntos[0].slice(1).split('::').map(function (s) { return s.trim(); }) : null;
    const filas = (cab ? puntos.slice(1) : puntos).map(function (p) { return p.split('::').map(function (s) { return s.trim(); }); });
    return { cab: cab, filas: filas };
  }
  function listaPuntos(puntos) {
    const p = pares(puntos);
    if (p.filas.some(function (f) { return f.length > 1; })) {
      const dl = el('dl', 'pp-pares');
      p.filas.forEach(function (f) {
        const d = el('div');
        d.appendChild(el('dt', '', f[0]));
        if (f[1]) d.appendChild(el('dd', '', f[1]));
        dl.appendChild(d);
      });
      return dl;
    }
    const ul = el('ul', 'pp-puntos');
    p.filas.forEach(function (f) { ul.appendChild(el('li', '', f[0])); });
    return ul;
  }
  function cifras() {
    const ul = el('ul', 'pp-cifras');
    datos.componentes.cifras.forEach(function (c) {
      const li = el('li');
      li.appendChild(el('b', '', c[0]));
      li.appendChild(el('span', '', c[1]));
      ul.appendChild(li);
    });
    return ul;
  }
  function caso(c) {
    const art = el('div', 'pp-caso' + (c.href ? '' : ' pp-caso-prep'));
    art.appendChild(el('p', 'pp-caso-tema', c.tema));
    art.appendChild(el('p', 'pp-caso-t', c.titulo));
    art.appendChild(el('p', 'pp-caso-d', c.descripcion));
    const dl = el('dl', 'pp-caso-meta');
    [[T.plataforma, c.plataforma], [T.alcance, c.alcance], c.retro ? [T.retro, String(c.retro)] : [T.estado, c.estado]].forEach(function (m) {
      if (!m[1]) return;
      const d = el('div');
      d.appendChild(el('dt', '', m[0]));
      d.appendChild(el('dd', '', m[1]));
      dl.appendChild(d);
    });
    art.appendChild(dl);
    if (c.href) {
      const p = el('p', 'pp-caso-cta');
      p.appendChild(enlace({ t: c.cta || T.leer, u: c.href, e: c.e }));
      art.appendChild(p);
    }
    return art;
  }
  function casos(ids) {
    const ul = el('ul', 'pp-casos');
    datos.componentes.casos.filter(function (c) { return !ids || ids.indexOf(c.id) >= 0; }).forEach(function (c) {
      const li = el('li');
      li.appendChild(caso(c));
      ul.appendChild(li);
    });
    return ul;
  }
  function recos() {
    const R = datos.componentes.recomendaciones;
    const caja = el('div');
    const ul = el('ul', 'pp-recos');
    R.seleccion.forEach(function (x) {
      const li = el('li');
      const f = el('figure', 'pp-reco');
      const bq = el('blockquote');
      bq.lang = x.idioma === 'en' ? 'en' : 'es-MX';
      bq.appendChild(el('p', '', '«' + x.frase + '»'));
      f.appendChild(bq);
      const cap = el('figcaption');
      cap.appendChild(el('b', '', x.nombre));
      cap.appendChild(document.createTextNode(' · ' + x.cargo + ' · ' + x.anio));
      f.appendChild(cap);
      li.appendChild(f);
      ul.appendChild(li);
    });
    caja.appendChild(ul);
    return caja;
  }
  function fuera() {
    const dl = el('dl', 'pp-pares');
    dl.lang = 'es';
    datos.componentes.fuera.forEach(function (x) {
      const d = el('div');
      d.appendChild(el('dt', '', x[0]));
      d.appendChild(el('dd', '', x[1]));
      dl.appendChild(d);
    });
    return dl;
  }
  function flujo(pasos, titulo) {
    const ol = el('ol', 'pp-flujo');
    ol.setAttribute('aria-label', titulo);
    pasos.forEach(function (p) {
      const li = el('li', p.grupo ? 'pp-grupo' : '');
      if (p.grupo) {
        const ul = el('ul');
        p.grupo.forEach(function (g) { ul.appendChild(el('li', '', g)); });
        li.appendChild(ul);
      } else {
        li.appendChild(el('b', '', p.t));
        if (p.d) li.appendChild(el('span', '', p.d));
      }
      ol.appendChild(li);
    });
    return ol;
  }
  function trayecto() {
    const ol = el('ol', 'pp-linea');
    ol.setAttribute('aria-label', T.trayecto);
    ol.lang = 'es';
    datos.componentes.trayecto.forEach(function (e) {
      const li = el('li');
      li.appendChild(el('span', 'pp-cuando', e.cuando));
      li.appendChild(el('b', '', e.etapa));
      li.appendChild(el('span', 'pp-donde', e.donde));
      ol.appendChild(li);
    });
    return ol;
  }

  // Demo «Últimas 10 ventas de una sucursal»: un café inventado, generado siempre igual en el navegador.
  let VENTAS = null;
  function ventas() {
    if (VENTAS) return VENTAS;
    const S = datos.componentes.ventas.sucursales;
    let s = 20261217;
    const azar = function () { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const inicio = new Date(2026, 10, 1).getTime();
    VENTAS = [];
    for (let i = 0; i < 300; i++) {
      const r = azar();
      const f = new Date(inicio + Math.floor(azar() * 45) * 864e5);
      f.setHours(8 + Math.floor(azar() * 13), Math.floor(azar() * 60));
      VENTAS.push({ fecha: f, sucursal: S[Math.floor(azar() * S.length)], red: r < 0.5 ? 'Visa' : r < 0.85 ? 'Mastercard' : 'American Express', monto: Math.round(45 + azar() * 380), aprobada: azar() > 0.06 });
    }
    VENTAS.sort(function (a, b) { return b.fecha - a.fecha; });
    return VENTAS;
  }
  function pedidoVentas(texto) {
    const n = window.MotorPR.normalizar(texto || '');
    const S = datos.componentes.ventas.sucursales;
    const suc = S.find(function (x) { return (' ' + n + ' ').indexOf(' ' + window.MotorPR.normalizar(x) + ' ') >= 0; }) || null;
    const otra = !suc && /\b(sucursal|branch)\b \w+/.test(n);
    const red = /\b(amex|american express)\b/.test(n) ? 'American Express' : /\bvisa\b/.test(n) ? 'Visa' : /\b(mastercard|master card)\b/.test(n) ? 'Mastercard' : null;
    const m = n.match(/\b(\d{1,2})\b/);
    return { sucursal: suc || S[0], otra: otra, red: red, limite: Math.min(20, Math.max(1, m ? Number(m[1]) : 10)) };
  }
  function demoVentas(pedido) {
    const S = datos.componentes.ventas.sucursales;
    const caja = el('div', 'pp-demo');
    caja.appendChild(el('p', 'pp-sello', T.simulado));
    if (pedido.otra) caja.appendChild(el('p', 'pp-nota', T.noSucursal + pedido.sucursal + '.'));
    const grupo = el('div', 'pp-selector');
    grupo.setAttribute('role', 'group');
    grupo.setAttribute('aria-label', T.sucursal);
    const vivo = el('p', 'vh');
    vivo.setAttribute('aria-live', 'polite');
    const cuerpo = el('div');
    function pintar(sucursal, anunciar) {
      const filas = ventas().filter(function (v) { return v.sucursal === sucursal && (!pedido.red || v.red === pedido.red); }).slice(0, pedido.limite);
      const ok = filas.filter(function (v) { return v.aprobada; });
      const total = ok.reduce(function (a, v) { return a + v.monto; }, 0);
      cuerpo.textContent = '';
      const ul = el('ul', 'pp-cifras pp-cifras-3');
      [[mxn(total), T.aprobado], [mxn(ok.length ? Math.round(total / ok.length) : 0), T.ticket], [Math.round(filas.length ? ok.length / filas.length * 100 : 0) + ' %', T.pctAprob]].forEach(function (c) {
        const li = el('li');
        li.appendChild(el('b', '', c[0]));
        li.appendChild(el('span', '', c[1]));
        ul.appendChild(li);
      });
      cuerpo.appendChild(ul);
      const fmt = { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' };
      cuerpo.appendChild(tabla(T.cols, filas.map(function (v) {
        return [v.fecha.toLocaleString(LANG === 'en' ? 'en-US' : 'es-MX', fmt), v.red, mxn(v.monto), v.aprobada ? T.aprobada : T.rechazada];
      }), T.tablaVentas(sucursal), { nums: [2], estado: 3 }));
      grupo.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === sucursal)); });
      if (anunciar) vivo.textContent = T.mostrando(sucursal);
    }
    S.forEach(function (x) {
      const b = el('button', 'pr-op pp-suc', x);
      b.type = 'button';
      b.addEventListener('click', function () { pintar(x, true); });
      grupo.appendChild(b);
    });
    caja.appendChild(grupo);
    caja.appendChild(vivo);
    caja.appendChild(cuerpo);
    caja.appendChild(el('p', 'pp-nota', T.ficticios));
    pintar(pedido.sucursal, false);
    return caja;
  }

  function vista(f, texto) {
    const c = f.comp || '';
    if (c === 'cifras') return cifras();
    if (c.indexOf('caso:') === 0) return caso(datos.componentes.casos.find(function (x) { return x.id === c.slice(5); }));
    if (c === 'casos') return casos();
    if (c === 'casos:recientes') return casos(datos.componentes.recientes);
    if (c === 'recomendaciones') return recos();
    if (c === 'fuera') return fuera();
    if (c === 'ventas') return demoVentas(pedidoVentas(texto));
    if (c === 'metodos') return tabla(T.fases, datos.componentes.fases, T.fases.join(', '));
    if (c === 'herramientas') return tabla(T.herr, datos.componentes.herramientas.map(function (h) { return [h[0], h[1].join(', ')]; }), T.herr.join(', '));
    if (c === 'proceso') return flujo(datos.componentes.fases.map(function (x) { return { t: x[0], d: x[1] }; }), T.proceso);
    if (c === 'trayecto') return trayecto();
    if (!f.puntos || !f.puntos.length) return null;
    if (f.vista === 'tabla') { const p = pares(f.puntos); return tabla(p.cab, p.filas, f.titulo, { nums: p.cab ? [] : [] }); }
    if (f.vista === 'diagrama') return flujo(f.puntos.map(function (p) { return p.indexOf(' + ') > 0 ? { grupo: p.split(' + ') } : { t: p }; }), f.titulo);
    return listaPuntos(f.puntos);
  }

  // ---------- Panel ----------
  function iniciarPanel(raiz, contenedor) {
    const log = raiz.querySelector('[data-pr-log]');
    const etiqueta = raiz.querySelector('[data-pr-op-l]');
    const ops = raiz.querySelector('[data-pr-ops]');
    const form = raiz.querySelector('[data-pr-form]');
    const input = raiz.querySelector('[data-pr-q]');
    const est = { n: 0, perfil: null, todas: false, vistas: {}, registro: [], listo: false };
    let barra = null;

    function bajar(nodo) { log.scrollTop = nodo ? Math.max(0, nodo.offsetTop - 12) : log.scrollHeight; }
    function yo(texto) {
      const p = el('p', 'pr-msg pr-yo');
      p.appendChild(el('span', 'vh', T.tu));
      p.appendChild(document.createTextNode(texto));
      log.appendChild(p);
    }
    function burbuja(clase) { const d = el('div', 'pr-msg pr-resp' + (clase ? ' ' + clase : '')); return d; }
    function texto(d, t) {
      const p = el('p');
      p.appendChild(el('span', 'vh', T.resp));
      p.appendChild(document.createTextNode(t));
      d.appendChild(p);
    }
    function fuentes(d, ver) {
      const internas = (ver || []).filter(function (v) { return !v.x; });
      const externas = (ver || []).filter(function (v) { return !!v.x; });
      if (internas.length) {
        const f = el('p', 'pr-fuente', T.respalda);
        internas.forEach(function (v, i) { if (i) f.appendChild(document.createTextNode(T.y)); f.appendChild(enlace(v)); });
        d.appendChild(f);
      }
      externas.forEach(function (v) { const s = el('p', 'pr-salida'); s.appendChild(enlace(v)); d.appendChild(s); });
    }
    function botones(d, lista) {
      const g = el('div', 'pr-ops pp-ops');
      lista.forEach(function (b) {
        const x = el('button', 'pr-op' + (b.clase ? ' ' + b.clase : ''), b.t);
        x.type = 'button';
        x.addEventListener('click', b.f);
        g.appendChild(x);
      });
      d.appendChild(g);
      return g;
    }
    function nota(d, r) {
      if (!moderar) return;
      const f = r.id ? motor.ficha(r.id) : null;
      const partes = [];
      if (r.tipo === 'respuesta') partes.push(T.modResp + ': ' + r.id + (r.puntaje != null ? ' (' + r.puntaje + ')' : ' (' + (r.origen || '') + ')'));
      if (r.tipo === 'ambigua') partes.push(T.modAmb + ': ' + r.opciones.join(' / ') + ' · ' + r.origen);
      if (r.tipo === 'sin-coincidencia') partes.push(r.motivo === 'pendiente' ? T.modPend + ': ' + r.pendiente + ' · ' + (motor.ficha(r.pendiente).por || '') : T.modSin);
      const otras = (r.top || []).filter(function (x) { return x.id !== r.id; }).slice(0, 2).map(function (x) { return x.id + ' ' + x.puntaje + (x.estado !== 'aprobada' ? '*' : ''); });
      if (otras.length) partes.push('2.ª: ' + otras.join(', '));
      if (r.analisis && r.analisis.correcciones.length) partes.push('erratas: ' + r.analisis.correcciones.join(', '));
      if (f && f.sec) partes.push(f.sec);
      d.appendChild(el('p', 'pp-mod', partes.join(' · ')));
    }

    function mostrarFicha(id, preguntaTexto, r) {
      const f = motor.ficha(id);
      est.vistas[id] = true;
      const d = burbuja(f.vista !== 'texto' ? 'pp-ancha' : '');
      texto(d, f.r);
      const v = vista(f, preguntaTexto);
      if (v) d.appendChild(v);
      fuentes(d, f.ver);
      if (r) nota(d, r);
      log.appendChild(d);
      return d;
    }
    function sinCoincidencia(r) {
      const d = burbuja();
      texto(d, T.sin);
      botones(d, [
        { t: T.sinPagos, f: function () { elegir(motor.ficha('R7'), true); } },
        { t: T.sinDemo, f: function () { demo(); } },
      ]);
      nota(d, r);
      log.appendChild(d);
      return d;
    }
    function ambigua(r, preguntaTexto) {
      const d = burbuja();
      texto(d, T.ambigua);
      botones(d, r.opciones.map(function (id) {
        const f = motor.ficha(id);
        return { t: f.titulo, f: function () { yo(f.titulo); const x = mostrarFicha(id, preguntaTexto, null); bajar(x); opciones(true); } };
      }));
      nota(d, r);
      log.appendChild(d);
      return d;
    }
    function aviso(tipo, repetido) {
      const L = { t: T.linkedinB, x: datos.linkedin };
      const A = { t: T.agendaB, x: datos.agenda };
      const d = burbuja('pp-aviso');
      d.setAttribute('data-aviso', tipo);
      if (tipo === 'linkedin') { texto(d, T.linkedinT); fuentes(d, [L]); }
      else if (tipo === 'agenda') { texto(d, T.agendaT); fuentes(d, [A]); }
      else {
        texto(d, repetido ? T.limiteOtra : T.limiteT);
        fuentes(d, [L, A]);
        botones(d, [{ t: T.casos, f: function () { verCasos(); } }, { t: T.demo, f: function () { demo(); } }]);
      }
      log.appendChild(d);
      return d;
    }
    function registrar(pregunta, r, avisoTipo, cuenta) {
      est.registro.push({
        n: est.registro.length + 1, hora: new Date().toLocaleTimeString(LANG === 'en' ? 'en-US' : 'es-MX'), pregunta: pregunta,
        resultado: r ? r.tipo : 'demo', ficha: r ? (r.id || (r.opciones || []).join(' / ') || r.pendiente || '') : 'DEMO-VENTAS',
        estado: r && r.id ? motor.ficha(r.id).e : (r && r.pendiente ? 'pendiente' : ''), puntaje: r && r.puntaje != null ? r.puntaje : '',
        segunda: r && r.top ? (r.top.filter(function (x) { return x.id !== r.id; })[0] || {}).id || '' : '', aviso: avisoTipo || '', cuenta: cuenta ? est.n : '',
      });
      pintarBarra();
    }

    function contar(cortesia) {
      if (cortesia) return null;
      est.n++;
      return ESCALERA[est.n] || null;
    }
    function preguntar(textoP) {
      yo(textoP);
      if (est.n >= LIMITE) {
        const d = aviso('limite', true);
        registrar(textoP, null, 'limite-repetido', false);
        opciones(false);
        bajar(d);
        return;
      }
      const r = motor.responder(textoP, { perfil: est.perfil });
      const f = r.id ? motor.ficha(r.id) : null;
      const cortesia = !!(f && f.t === 'cortesia');
      const escalon = contar(cortesia);
      let d;
      if (r.tipo === 'respuesta') {
        d = mostrarFicha(r.id, textoP, r);
        if (f.perfil && !est.perfil) est.perfil = f.perfil; // la pregunta dice el perfil: se ofrecen las de al lado
      } else if (r.tipo === 'ambigua') d = ambigua(r, textoP);
      else d = sinCoincidencia(r);
      if (escalon) aviso(escalon, false);
      registrar(textoP, r, escalon, !cortesia);
      opciones(false);
      bajar(d);
    }
    // Una pregunta sugerida (botón): cuenta igual que una escrita.
    function elegir(f, desdeBoton) {
      yo(f.titulo);
      if (est.n >= LIMITE) { const x = aviso('limite', true); registrar(f.titulo, null, 'limite-repetido', false); opciones(true); bajar(x); return; }
      const escalon = contar(false);
      const r = { tipo: 'respuesta', id: f.id, puntaje: null, origen: desdeBoton ? 'botón' : 'sugerida', top: [] };
      const d = mostrarFicha(f.id, f.titulo, r);
      if (escalon) aviso(escalon, false);
      registrar(f.titulo, r, escalon, true);
      opciones(true);
      bajar(d);
    }
    // Lo que Andrés preparó para seguir explorando: no cuenta como pregunta.
    function demo() {
      yo(T.demo);
      const d = mostrarFicha('DEMO-VENTAS', '', null);
      registrar(T.demo, null, '', false);
      opciones(true);
      bajar(d);
    }
    function verCasos() {
      yo(T.casos);
      const d = mostrarFicha('CASOS-LISTA', '', null);
      registrar(T.casos, { tipo: 'respuesta', id: 'CASOS-LISTA', top: [] }, '', false);
      opciones(true);
      bajar(d);
    }

    function nombreDe(id) { const p = datos.perfiles.find(function (x) { return x.id === id; }); return p ? p.n : ''; }
    function boton(t, clase, f) {
      const b = el('button', 'pr-op' + (clase ? ' ' + clase : ''), t);
      b.type = 'button';
      b.addEventListener('click', f);
      ops.appendChild(b);
    }
    function opciones(enfocar) {
      ops.textContent = '';
      if (est.n >= LIMITE) {
        etiqueta.textContent = T.despues;
        boton(T.casos, '', verCasos);
        boton(T.demo, '', demo);
      } else if (!est.perfil) {
        etiqueta.textContent = T.perfiles;
        datos.perfiles.forEach(function (p) { boton(p.n, '', function () { est.perfil = p.id; est.todas = false; opciones(true); }); });
        boton(T.demo, 'pr-op-2', demo);
      } else {
        const pendientes = datos.intenciones.filter(function (q) { return q.perfil === est.perfil && q.e === 'aprobada' && q.titulo && !est.vistas[q.id]; });
        const muestra = est.todas ? pendientes : pendientes.slice(0, 3);
        etiqueta.textContent = pendientes.length ? T.frecuentes(nombreDe(est.perfil)) : T.vistas(nombreDe(est.perfil));
        muestra.forEach(function (q) { boton(q.titulo, '', function () { elegir(q, false); }); });
        if (muestra.length < pendientes.length) boton(T.mas, 'pr-op-2', function () { est.todas = true; opciones(true); });
        boton(T.cambiar, 'pr-op-2', function () { est.perfil = null; opciones(true); });
        boton(T.demo, 'pr-op-2', demo);
      }
      if (enfocar && ops.firstChild) ops.firstChild.focus();
    }

    // Barra de moderación: solo con el modo moderador encendido.
    function pintarBarra() {
      if (!barra) return;
      barra.hidden = !moderar;
      barra.querySelector('[data-pp-n]').textContent = T.modPreg(est.n) + ' · ' + est.registro.length + ' filas';
    }
    function csv() {
      const col = ['n', 'hora', 'pregunta', 'resultado', 'ficha', 'estado', 'puntaje', 'segunda', 'aviso', 'cuenta'];
      const q = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
      return '\uFEFF' + [col.map(q).join(',')].concat(est.registro.map(function (r) { return col.map(function (c) { return q(r[c]); }).join(','); })).join('\r\n');
    }
    function reiniciar() {
      est.n = 0; est.perfil = null; est.todas = false; est.vistas = {}; est.registro = [];
      log.textContent = '';
      const d = burbuja();
      texto(d, datos.textos.bienvenida);
      log.appendChild(d);
      opciones(false);
      pintarBarra();
    }
    function crearBarra() {
      barra = el('div', 'pp-moderacion');
      barra.hidden = true;
      barra.appendChild(el('b', '', T.mod));
      barra.appendChild(el('span', '', '')).setAttribute('data-pp-n', '');
      const b1 = el('button', 'pp-mod-b', T.modCsv);
      b1.type = 'button';
      b1.addEventListener('click', function () {
        const url = URL.createObjectURL(new Blob([csv()], { type: 'text/csv;charset=utf-8' }));
        const a = el('a');
        a.href = url;
        a.download = 'sesion-preguntas-rapidas.csv';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1000);
      });
      const b2 = el('button', 'pp-mod-b', T.modReiniciar);
      b2.type = 'button';
      b2.addEventListener('click', reiniciar);
      barra.appendChild(b1);
      barra.appendChild(b2);
      barra.appendChild(el('span', 'pp-mod-ayuda', T.modAyuda));
      contenedor.appendChild(barra);
    }

    log.addEventListener('click', function (e) {
      const a = e.target.closest ? e.target.closest('a') : null;
      const dlg = raiz.closest('dialog');
      if (a && dlg && dlg.open && a.target !== '_blank') dlg.close();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const t = input.value.trim().slice(0, 160);
      if (!t || !est.listo) return;
      input.value = '';
      preguntar(t);
    });

    function preparar() {
      return cargar().then(function () {
        if (est.listo) return;
        est.listo = true;
        crearBarra();
        const d = burbuja();
        texto(d, datos.textos.bienvenida);
        log.appendChild(d);
        opciones(false);
        raiz.setAttribute('data-listo', '');
        pintarBarra();
      });
    }
    const api = { preparar: preparar, primero: function () { return ops.firstChild; }, pintarBarra: pintarBarra, preguntar: function (t) { if (est.listo) preguntar(t); } };
    paneles.push(api);
    return api;
  }

  // ---------- Ventana y página, igual que en el sitio ----------
  function iniciar() {
    const abridores = document.querySelectorAll('[data-proto-abrir]');
    const dialogo = document.querySelector('[data-proto-dialogo]');
    const seccion = document.querySelector('[data-proto-seccion]');
    let enPagina = null;
    let enDialogo = null;
    let abridor = null;
    let devolver = true;
    if (seccion) {
      const rp = seccion.querySelector('[data-proto]');
      enPagina = iniciarPanel(rp, rp.parentNode);
      rp.hidden = false;
      seccion.hidden = false;
      enPagina.preparar().catch(function () { seccion.hidden = true; });
    }
    if (dialogo && dialogo.showModal) {
      const rd = dialogo.querySelector('[data-proto]');
      enDialogo = iniciarPanel(rd, dialogo.querySelector('.pr-caja'));
      rd.hidden = false;
      dialogo.addEventListener('close', function () { if (devolver && abridor && abridor.focus) abridor.focus(); devolver = true; });
      dialogo.addEventListener('click', function (e) { if (e.target === dialogo) dialogo.close(); });
      dialogo.querySelector('[data-pr-cerrar]').addEventListener('click', function () { dialogo.close(); });
      dialogo.addEventListener('click', function (e) {
        const a = e.target.closest ? e.target.closest('a') : null;
        if (a && a.target !== '_blank') devolver = false;
      }, true);
    }
    function abrir(desde) {
      if (enPagina) { const b = enPagina.primero(); seccion.scrollIntoView(); if (b) b.focus(); return; }
      abridor = desde;
      dialogo.showModal();
      enDialogo.preparar().then(function () { const b = enDialogo.primero(); if (b && dialogo.open) b.focus(); }, function () { dialogo.close(); });
    }
    abridores.forEach(function (a) {
      if (!enPagina && !enDialogo) return;
      if (!enPagina) {
        a.setAttribute('role', 'button');
        a.setAttribute('aria-haspopup', 'dialog');
        a.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); abrir(a); } });
      }
      a.addEventListener('click', function (e) { e.preventDefault(); abrir(a); });
      a.addEventListener('pointerenter', function () { cargar().catch(function () {}); });
      a.addEventListener('focus', function () { cargar().catch(function () {}); });
    });
    // Botón flotante (propuesta del 20 de diciembre de 2026). Solo con JS y donde hay ventana: sin JS sigue el enlace
    // del pie a /preguntas/, y en /preguntas/ no sale porque el panel ya está en la página.
    if (enDialogo && !enPagina) {
      const fl = document.createElement('button');
      fl.type = 'button';
      fl.className = 'pp-flotante';
      fl.setAttribute('aria-haspopup', 'dialog');
      fl.setAttribute('aria-label', LANG === 'en' ? 'Quick questions' : 'Preguntas rápidas');
      fl.innerHTML = '<svg aria-hidden="true" viewBox="0 0 20 20"><path d="M4 3.5h12a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H9.5L5.5 17.5v-3H4A1.5 1.5 0 0 1 2.5 13V5A1.5 1.5 0 0 1 4 3.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.3 7.4a1.8 1.8 0 1 1 2.6 1.6c-.6.3-.9.7-.9 1.3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="12.2" r="1" fill="currentColor"/></svg>'
        + '<span>' + (LANG === 'en' ? 'Questions' : 'Preguntas') + '</span>';
      fl.addEventListener('click', function () { abrir(fl); });
      fl.addEventListener('pointerenter', function () { cargar().catch(function () {}); });
      fl.addEventListener('focus', function () { cargar().catch(function () {}); });
      // Aparece al pasar la primera pantalla (sin animación), para no tapar lo que se ve al llegar. En páginas cortas, siempre.
      let pendienteFl = false;
      function mostrarFl() {
        pendienteFl = false;
        const corta = document.documentElement.scrollHeight <= window.innerHeight * 1.6;
        const ver = corta || window.scrollY > window.innerHeight * 0.6;
        if (fl.hidden === ver) fl.hidden = !ver;
      }
      window.addEventListener('scroll', function () { if (!pendienteFl) { pendienteFl = true; requestAnimationFrame(mostrarFl); } }, { passive: true });
      window.addEventListener('resize', mostrarFl);
      fl.hidden = true;
      document.body.appendChild(fl);
      mostrarFl();
      document.documentElement.classList.add('pp-con-flotante');
    }
    document.addEventListener('keydown', function (e) {
      if (e.altKey && e.shiftKey && (e.key === 'M' || e.key === 'm' || e.code === 'KeyM')) {
        e.preventDefault();
        moderar = !moderar;
        paneles.forEach(function (p) { p.pintarBarra(); });
      }
    });
    // Para las pruebas automáticas: abre la ventana sin buscar el enlace.
    window.__prototipoPR = { abrir: function () { const a = abridores[0]; if (a) abrir(a); }, paneles: paneles, moderar: function (v) { moderar = v; paneles.forEach(function (p) { p.pintarBarra(); }); } };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
