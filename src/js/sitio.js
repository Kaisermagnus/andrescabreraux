// El JavaScript del sitio. Se carga como archivo propio (la política de contenido prohíbe scripts en línea).
// 1. Apariencia: Sistema, Claro u Oscuro. La elección guardada la aplica src/js/tema.js, que va antes que todo.
// 2. Botón de imprimir o guardar como PDF en la página del CV.
// 3. Mapa del ecosistema: resalta por qué plataformas y módulos pasa cada riel o hilo.
// 4. Índice «En este caso»: marca la sección que está en pantalla y cierra el índice plegable al elegir una.
// 5. Buscador con sugerencias (botón del encabezado o tecla «/») y la página /buscar/.
// 6. Preguntas rápidas: respuestas fijas por perfil, tomadas del sitio (pie, portada y /preguntas/). No es IA.
// 7. Idioma: ofrece el otro idioma si el navegador lo prefiere y recuerda lo que la persona elige (antes de pintar).
// 8. Al cambiar de idioma, la página nueva abre en la misma sección y el mismo punto de lectura, no arriba.
// 9. «¿Qué te trae por aquí?»: en escritorio, los datos de cada público se ven siempre; en celular empiezan cerrados.
// 10. Notas: el filtro por industria es CSS y funciona solo; aquí la elección pasa de la lista a la nota por la dirección
//     (#para=bancos, que el navegador no manda al servidor), sin guardar nada, y dice cuántos resultados quedan.
// 11. «Lo que hago»: en celular, cada grupo de métodos y herramientas muestra una fila y su flecha despliega los demás.
// Sin JavaScript el sitio funciona completo: el tema sigue al sistema, el mapa se lee en lista, los botones no aparecen
// y «Buscar» lleva al mapa del sitio en /buscar/; «Preguntas rápidas», a todas las respuestas en /preguntas/.
// Sin JavaScript, cambiar de idioma abre la otra página arriba, como cualquier enlace.
(function () {
  'use strict';
  var KEY = 'apariencia';
  var VALORES = { sistema: true, claro: true, oscuro: true };
  var root = document.documentElement;

  function leer() {
    try {
      var v = window.localStorage.getItem(KEY);
      return VALORES[v] ? v : 'sistema';
    } catch (e) {
      return 'sistema';
    }
  }
  function guardar(v) {
    try {
      if (v === 'sistema') window.localStorage.removeItem(KEY);
      else window.localStorage.setItem(KEY, v);
    } catch (e) { /* almacenamiento bloqueado: el cambio vale solo para esta visita */ }
  }
  function aplicar(v) {
    if (v === 'claro') root.setAttribute('data-theme', 'light');
    else if (v === 'oscuro') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
  }

  aplicar(leer()); // tema.js ya lo hizo; esto cubre el caso de que ese archivo no haya llegado

  // Movimiento: con «reducir movimiento» activo en el sistema, todo cambia al instante.
  var mqReducir = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function sinMovimiento() { return !!(mqReducir && mqReducir.matches); }
  var reloj = null;
  function fundidoDeRespaldo() {
    root.classList.add('tema-en-transicion');
    window.clearTimeout(reloj);
    reloj = window.setTimeout(function () { root.classList.remove('tema-en-transicion'); }, 320);
  }
  // Cambia de apariencia con un fundido corto (unos 260 ms) en lugar de un golpe de luz.
  function cambiarTema(v) {
    if (sinMovimiento()) { aplicar(v); return; }
    if (document.startViewTransition) {
      document.startViewTransition(function () { aplicar(v); });
      return;
    }
    fundidoDeRespaldo();
    aplicar(v);
  }
  // Al presionar con el dedo: Safari en iPhone y iPad solo aplica :active (la tarjeta que se asienta, el botón que cambia
  // de color, la flecha que avanza) si la página escucha «touchstart». El oyente no hace nada y es pasivo: no retrasa el
  // desplazamiento. Sin JavaScript queda el resaltado nativo del toque.
  document.addEventListener('touchstart', function () {}, { passive: true });

  // Si el sistema cambia de claro a oscuro (por ejemplo, al anochecer), también se funde.
  var mqOscuro = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  if (mqOscuro && mqOscuro.addEventListener) {
    mqOscuro.addEventListener('change', function () {
      if (leer() === 'sistema' && !sinMovimiento()) fundidoDeRespaldo();
    });
  }

  // 7. Idioma (antes de pintar). El español vive en las rutas de siempre y el inglés bajo /en/; cada página traducida
  //    declara su par con <link rel="alternate" hreflang>, que está en el <head> antes de este script.
  //    - Sin elección guardada: si el navegador prefiere el otro idioma, se marca <html data-ofrecer-idioma> y el CSS
  //      muestra una línea que lo ofrece. No se redirige por suposición: Google lo desaconseja y Googlebot rastrea sin idioma.
  //    - Con elección guardada (aviso o selector): al ENTRAR al sitio desde fuera, la página abre en ese idioma.
  //      Dentro del sitio mandan los enlaces, así nadie queda encerrado en un idioma (el selector siempre funciona).
  //    Sin JavaScript no hay aviso ni memoria; el selector es un enlace normal.
  var KEY_IDIOMA = 'idioma';
  var SITIO = root.getAttribute('data-sitio') === 'en' ? 'en' : 'es';
  var EN = SITIO === 'en';
  function idiomaGuardado() {
    try {
      var v = window.localStorage.getItem(KEY_IDIOMA);
      return v === 'es' || v === 'en' ? v : null;
    } catch (e) { return null; }
  }
  function guardarIdioma(v) {
    try { window.localStorage.setItem(KEY_IDIOMA, v); } catch (e) { /* almacenamiento bloqueado: vale solo esta visita */ }
  }
  // El primer idioma de la lista del navegador que sea español o inglés; si no aparece ninguno, inglés (el puente).
  function idiomaDelNavegador() {
    var lista = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < lista.length; i++) {
      var base = String(lista[i]).toLowerCase().split('-')[0];
      if (base === 'es' || base === 'en') return base;
    }
    return 'en';
  }
  function vieneDeFuera() {
    try { return !document.referrer || new URL(document.referrer).origin !== window.location.origin; } catch (e) { return true; }
  }
  (function () {
    var guardado = idiomaGuardado();
    var par = document.querySelector('link[rel="alternate"][hreflang="' + (EN ? 'es' : 'en') + '"]');
    if (guardado && guardado !== SITIO && par && vieneDeFuera()) {
      // Solo la ruta del par, en este mismo origen (sirve también en la vista previa y en pruebas locales).
      // Conserva la búsqueda y el ancla: los ids de sección son los mismos en los dos idiomas.
      var destino = new URL(new URL(par.getAttribute('href'), window.location.href).pathname, window.location.href);
      destino.search = window.location.search;
      destino.hash = window.location.hash;
      window.location.replace(destino.href);
      return;
    }
    if (!guardado && idiomaDelNavegador() !== SITIO) root.setAttribute('data-ofrecer-idioma', EN ? 'es' : 'en');
  })();
  function iniciarIdioma() {
    // Elegir un idioma (aviso o selector) lo guarda antes de seguir el enlace; también con clic medio o Ctrl+clic.
    function alElegir(e) {
      var a = e.target.closest ? e.target.closest('[data-idioma-elegir]') : null;
      if (a) guardarIdioma(a.getAttribute('data-idioma-elegir'));
    }
    document.addEventListener('click', alElegir);
    document.addEventListener('auxclick', alElegir);
    var aviso = document.querySelector('.idioma-aviso');
    if (!aviso) return;
    var quedar = aviso.querySelector('[data-idioma-quedar]');
    if (quedar) {
      quedar.addEventListener('click', function () {
        guardarIdioma(quedar.getAttribute('data-idioma-quedar'));
        root.removeAttribute('data-ofrecer-idioma');
        // El botón desaparece: el foco pasa al contenido, no al inicio de la página.
        var main = document.getElementById('contenido');
        if (main) main.focus();
      });
    }
  }

  // 8. Posición al cambiar de idioma (pedido de Andrés, 12 de diciembre de 2026: «debería estar donde se quedó el
  //    usuario, no llevarlo hasta arriba»). Las dos versiones de una página tienen las mismas secciones con los mismos
  //    ids, pero no el mismo largo: el inglés suele ser más corto. Por eso no se copia el desplazamiento en píxeles;
  //    se guarda QUÉ sección está en la línea de lectura (justo bajo el encabezado) y QUÉ TANTO de ella ya se leyó.
  //    - El enlace del selector (y el del aviso) lleva el ancla de esa sección (#casos). Así funciona también en una
  //      pestaña nueva y sin almacenamiento, y el lector de pantalla empieza a leer ahí: es la navegación normal a un
  //      ancla, la que las tecnologías de apoyo ya conocen. Arriba de todo no se agrega ancla: la página abre arriba.
  //    - La fracción leída viaja unos segundos en sessionStorage; la página nueva la aplica de golpe, sin animación
  //      (con o sin «reducir movimiento»: llegar ya en su lugar no es un movimiento que la persona tenga que seguir).
  //    - Una sección que solo existe en un idioma lleva data-sin-par (cuenta como parte de la anterior); si su id cambia
  //      (CV ↔ Resume), data-ancla-par dice el del otro idioma. scripts/verify-idiomas.mjs revisa los dos lados.
  var KEY_POSICION = 'idioma-posicion';
  var VIGENCIA_POSICION = 15000; // ms: suficiente para una red lenta; después, nadie espera que la página «recuerde»

  // Línea de lectura: lo que el encabezado fijo (y la barra «En este caso») deja libre arriba. Es el mismo margen
  // que usa el navegador al saltar a un ancla, así el salto nativo y el ajuste fino coinciden.
  function lineaDeLectura() {
    var p = parseFloat(window.getComputedStyle(root).scrollPaddingTop);
    return isNaN(p) ? 0 : p;
  }
  function altoDocumento() { return Math.max(root.scrollHeight, document.body ? document.body.scrollHeight : 0); }
  function maximoScroll() { return Math.max(0, altoDocumento() - window.innerHeight); }
  // Un título fijo al hacer scroll (rótulo de sección) dice dónde está la pantalla, no dónde está en la página.
  function flota(el, tope) {
    for (var n = el; n && n !== tope; n = n.parentElement) {
      var pos = window.getComputedStyle(n).position;
      if (pos === 'sticky' || pos === 'fixed') return true;
    }
    return false;
  }
  // Secciones y títulos con id del contenido, visibles, en orden de la página, con su altura en el documento.
  function anclasDePosicion() {
    var main = document.getElementById('contenido');
    if (!main) return [];
    var y = window.scrollY;
    var lista = [];
    cada(main.querySelectorAll('section[id],article[id],h2[id],h3[id]'), function (el) {
      if (el.closest('[data-sin-par]') || !el.getClientRects().length || flota(el, main)) return;
      lista.push({ el: el, top: el.getBoundingClientRect().top + y });
    });
    lista.sort(function (a, b) { return a.top - b.top; });
    return lista;
  }
  // Tramo de la sección i: de su inicio al inicio de la siguiente (o al final de la página).
  function tramo(lista, i) {
    for (var j = i + 1; j < lista.length; j++) {
      if (lista[j].top > lista[i].top + 1) return { top: lista[i].top, fin: lista[j].top };
    }
    return { top: lista[i].top, fin: altoDocumento() };
  }
  function entre(v, min, max) { return Math.min(max, Math.max(min, v)); }
  // Dentro de una sección larga (la lista de casos en celular mide varias pantallas) se afina bloque por bloque: las dos
  // versiones tienen los mismos títulos, párrafos, viñetas y filas en el mismo orden, porque verify-idiomas lo exige
  // (espejo por sección). Se usa el bloque que está en la línea de lectura: el k-ésimo de n, y qué tanto de él se leyó.
  // Los chips no cuentan: en celular se pliegan, y la página nueva abre con todos los grupos cerrados.
  var BLOQUES = 'h2,h3,h4,p,li:not(.chip),details,tr,img,figure';
  function bloquesDe(seccion, main) {
    var y = window.scrollY;
    var out = [];
    cada(seccion.querySelectorAll(BLOQUES), function (b) {
      if (b.getClientRects().length && !flota(b, main)) out.push(b.getBoundingClientRect().top + y);
    });
    return out;
  }
  // En columnas, el bloque «siguiente» es el que empieza más cerca debajo, no el siguiente en el código.
  function finDeBloque(tops, k, fin) {
    var f = fin;
    for (var j = 0; j < tops.length; j++) if (tops[j] > tops[k] + 1 && tops[j] < f) f = tops[j];
    return f;
  }

  // Dónde va la persona: null (arriba), { fin } (al final), { inicio } (antes de la primera sección)
  // o { id, f } (sección del otro idioma y fracción leída), con { n, k, fb } (bloque k de n y fracción leída de él)
  // si la sección es un contenedor. r es el respaldo proporcional de toda la página.
  function posicionActual() {
    var y = window.scrollY;
    var max = maximoScroll();
    if (y < 2 || max < 2) return null;
    if (y >= max - 2) return { fin: true };
    var linea = lineaDeLectura();
    var lista = anclasDePosicion();
    var p = { r: y / max };
    if (!lista.length || lista[0].top > y + linea + 1) {
      p.inicio = entre(y / Math.max(1, (lista.length ? lista[0].top : altoDocumento()) - linea), 0, 1);
      return p;
    }
    for (var i = lista.length - 1; i >= 0; i--) {
      if (lista[i].top <= y + linea + 1) {
        var t = tramo(lista, i);
        var el = lista[i].el;
        p.id = el.getAttribute('data-ancla-par') || el.id;
        p.f = entre((y + linea - t.top) / Math.max(1, t.fin - t.top), 0, 1);
        if (/^(SECTION|ARTICLE)$/.test(el.tagName) && !el.hasAttribute('data-ancla-par')) {
          var tops = bloquesDe(el, document.getElementById('contenido'));
          var k = -1;
          for (var j = 0; j < tops.length; j++) if (tops[j] <= y + linea + 1 && (k < 0 || tops[j] >= tops[k])) k = j;
          if (k >= 0) {
            var fb = finDeBloque(tops, k, t.fin);
            p.n = tops.length;
            p.k = k;
            p.fb = entre((y + linea - tops[k]) / Math.max(1, fb - tops[k]), 0, 1);
          }
        }
        break;
      }
    }
    return p;
  }

  // Dónde debe quedar la página para mostrar la posición guardada: { y } y, si es una sección, { el, leido } (los
  // píxeles ya leídos de ella en esta versión). La sección siempre se respeta; el bloque, cuando los dos lados cuadran.
  function destinoDePosicion(p) {
    var max = maximoScroll();
    var linea = lineaDeLectura();
    var lista = anclasDePosicion();
    var d = { y: null, el: null };
    if (p.fin) d.y = max;
    else if (typeof p.inicio === 'number') d.y = p.inicio * ((lista.length ? lista[0].top : altoDocumento()) - linea);
    else if (p.id) {
      var el = document.getElementById(p.id);
      for (var i = 0; i < lista.length; i++) {
        if (lista[i].el !== el) continue;
        var t = tramo(lista, i);
        d.el = el;
        d.y = t.top + p.f * (t.fin - t.top) - linea;
        if (typeof p.k === 'number') {
          var tops = bloquesDe(el, document.getElementById('contenido'));
          // Mismo número de bloques visibles: se llega al mismo bloque. Si no (algo abierto o cerrado distinto), basta la sección.
          if (tops.length === p.n) d.y = tops[p.k] + p.fb * (finDeBloque(tops, p.k, t.fin) - tops[p.k]) - linea;
        }
        d.leido = d.y + linea - t.top;
        break;
      }
    }
    if (d.y === null) d.y = (p.r || 0) * max;
    d.y = Math.round(entre(d.y, 0, max));
    return d;
  }
  // Desplaza de golpe, aunque el sitio use desplazamiento suave.
  function saltarA(y) {
    root.classList.add('salto-directo');
    window.scrollTo(0, y);
    root.classList.remove('salto-directo');
  }

  // El selector y el aviso llevan al par de la página solo si la página tiene par (si no, a la portada del otro idioma,
  // que abre arriba). El ancla se pone justo antes de seguir el enlace: clic, clic medio, menú contextual o teclado.
  function hayPar() { return !!document.querySelector('link[rel="alternate"][hreflang="' + (EN ? 'es' : 'en') + '"]'); }
  function enlaceDeCambio(e) {
    var a = e.target.closest ? e.target.closest('a.idioma-cambio[href], a.idioma-si[href]') : null;
    return a && hayPar() ? a : null;
  }
  function anclarEnlace(a) {
    var p = posicionActual();
    var u = new URL(a.href, window.location.href);
    u.hash = p && p.id ? p.id : '';
    a.href = u.href;
    return { p: p, u: u };
  }
  function iniciarPosicionIdioma() {
    function preparar(e) {
      var a = enlaceDeCambio(e);
      if (a) anclarEnlace(a);
    }
    document.addEventListener('pointerdown', preparar, true);
    document.addEventListener('contextmenu', preparar, true);
    document.addEventListener('click', function (e) {
      var a = enlaceDeCambio(e);
      if (!a) return;
      var r = anclarEnlace(a);
      // Solo cuando el enlace se abre en esta misma pestaña; una pestaña nueva se queda con el ancla.
      if (!r.p || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      try {
        window.sessionStorage.setItem(KEY_POSICION, JSON.stringify({ a: r.u.pathname, h: r.u.hash, t: Date.now(), p: r.p }));
      } catch (err) { /* sin almacenamiento: el ancla basta para llegar a la sección */ }
    }, true);
  }
  function restaurarPosicion() {
    var s = null;
    try {
      s = JSON.parse(window.sessionStorage.getItem(KEY_POSICION) || 'null');
      window.sessionStorage.removeItem(KEY_POSICION);
    } catch (e) { return; }
    if (!s || !s.p || s.a !== window.location.pathname || s.h !== window.location.hash) return;
    if (!(Date.now() - s.t >= 0 && Date.now() - s.t < VIGENCIA_POSICION)) return;
    var d = destinoDePosicion(s.p);
    // Con ancla, el navegador salta a la sección y la sostiene en su lugar mientras termina de cargar (imágenes,
    // fuentes). Para que ese salto nativo llegue al mismo punto de lectura y no al título, la sección lleva, solo
    // durante la carga, un margen de desplazamiento negativo igual a lo ya leído de ella.
    if (d.el) d.el.style.scrollMarginTop = -Math.round(d.leido) + 'px';
    saltarA(d.y);
    // Al terminar de cargar: se quita el margen (los saltos dentro de la página vuelven a ser los de siempre) y, si
    // nadie ha movido la página y algo cambió de alto, se reacomoda una vez. Si la persona ya movió la página, manda ella.
    var movio = false;
    var EVENTOS = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    function alMover() { movio = true; }
    EVENTOS.forEach(function (ev) { window.addEventListener(ev, alMover, { passive: true, capture: true }); });
    window.addEventListener('load', function () {
      window.setTimeout(function () {
        EVENTOS.forEach(function (ev) { window.removeEventListener(ev, alMover, { capture: true }); });
        var y = window.scrollY;
        if (d.el) {
          d.el.style.scrollMarginTop = '';
          if (!d.el.getAttribute('style')) d.el.removeAttribute('style');
        }
        if (movio) return;
        // Volver a fijar la posición (aunque sea la misma) también le dice al navegador que ya no sostenga el ancla.
        var otra = destinoDePosicion(s.p);
        saltarA(Math.abs(otra.y - y) > 2 ? otra.y : y);
      }, 0);
    });
  }

  function cada(lista, fn) { Array.prototype.forEach.call(lista, fn); }

  function iniciarMapa(mapa) {
    var filtros = mapa.querySelector('[data-mapa-filtros]');
    var botones = mapa.querySelectorAll('button[data-hilo]');
    var modulos = mapa.querySelectorAll('[data-hilos]');
    var plataformas = mapa.querySelectorAll('[data-plataforma]');
    var estado = mapa.querySelector('[data-mapa-estado]');
    if (!filtros) return;

    function elegir(hilo, anunciar) {
      var todo = hilo === 'todo';
      var nombre = '';
      if (todo) mapa.removeAttribute('data-activo');
      else mapa.setAttribute('data-activo', hilo);
      cada(botones, function (b) {
        var si = b.getAttribute('data-hilo') === hilo;
        b.setAttribute('aria-pressed', String(si));
        if (si) nombre = b.textContent;
      });
      var nModulos = 0;
      cada(modulos, function (m) {
        var si = !todo && (' ' + m.getAttribute('data-hilos') + ' ').indexOf(' ' + hilo + ' ') !== -1;
        m.classList.toggle('en-hilo', si);
        if (si) nModulos++;
      });
      var nPlataformas = 0;
      cada(plataformas, function (p) {
        var si = !todo && p.querySelector('.en-hilo') !== null;
        p.classList.toggle('en-hilo', si);
        p.classList.toggle('fuera', !todo && !si);
        if (si) nPlataformas++;
      });
      if (anunciar && estado) {
        estado.textContent = todo
          ? (EN ? 'Showing the whole map.' : 'Se muestra todo el mapa.')
          : EN
            ? nombre + ': runs through ' + nPlataformas + ' platforms and ' + nModulos + ' modules, highlighted on the map.'
            : nombre + ': pasa por ' + nPlataformas + ' plataformas y ' + nModulos + ' módulos, resaltados en el mapa.';
      }
    }

    cada(botones, function (b) {
      b.addEventListener('click', function () {
        var hilo = b.getAttribute('data-hilo');
        // Volver a pulsar el riel o hilo activo regresa a todo el mapa.
        elegir(hilo !== 'todo' && b.getAttribute('aria-pressed') === 'true' ? 'todo' : hilo, true);
      });
    });
    elegir('todo', false);
    filtros.hidden = false;
  }


  // Recomendaciones del inicio (Andrés, 21 de diciembre de 2026: «me gustarían que estuvieran cambiando por medio de un
  // desvanecimiento»). Se turnan cada 8 segundos (Andrés, 23 de diciembre de 2026; antes 10) con un fundido: primero se
  // va una y luego llega la otra.
  // - WCAG 2.2.2: se mueven más de 5 segundos, así que llevan botón de pausa. También esperan mientras el cursor está
  //   encima o el foco dentro, fuera de la pantalla y con la pestaña oculta. La primera vuelta llega a los 8 segundos,
  //   cuando el verbo del titular (menos de 5) ya se detuvo: las dos cosas nunca se mueven a la vez.
  // - Con «reducir movimiento» no cambian solas ni aparece el botón de pausa; las flechas sí, y el cambio es al instante.
  // - La que no se ve queda aria-hidden e inert: el lector de pantalla lee solo la que está a la vista, y no se anuncia
  //   cada cambio automático (un anuncio cada 8 segundos interrumpiría lo que la persona esté leyendo).
  // - Tocar en un celular no cuenta como «cursor encima»: si no, nunca volverían a moverse.
  var RECOS_CADA = 8000;
  var RECOS_FUNDIDO = 450;
  // «¿Qué te trae por aquí?» (Andrés, 24 de diciembre de 2026): los datos de cada público van en un <details> nativo.
  // En escritorio se ven siempre (abierto, y el CSS esconde la flecha); en celular empiezan cerrados y cada quien los
  // abre con su flecha. Si la ventana cruza el ancho (tableta que gira), vuelven al estado de ese ancho. Sin script, el
  // <details> se abre y cierra solo y el CSS muestra los datos en escritorio.
  function iniciarDatosRutas(lista) {
    var mq = window.matchMedia ? window.matchMedia('(min-width: 861px)') : null;
    function ajustar() {
      var ancho = !mq || mq.matches;
      cada(lista, function (d) { d.open = ancho; });
    }
    ajustar();
    if (mq && mq.addEventListener) mq.addEventListener('change', ajustar);
    else if (mq && mq.addListener) mq.addListener(ajustar);
  }

  // «Lo que hago» (Andrés, 28 de diciembre de 2026): en celular cada grupo de chips muestra una fila y la flecha despliega
  // los demás. Aquí solo se guarda si está plegado; el CSS decide en qué ancho cuenta, así que en escritorio y al imprimir
  // se ven todos. Sin script no se pliega nada y la flecha no aparece. A #h-hago solo llega quien viene del buscador: ahí
  // se abren todos, porque la palabra que buscó puede estar en un chip plegado.
  function iniciarChips(botones) {
    function plegar(b, si) {
      if (si) b.parentNode.setAttribute('data-plegado', '');
      else b.parentNode.removeAttribute('data-plegado');
      b.setAttribute('aria-expanded', String(!si));
    }
    function desdeElBuscador() {
      if (window.location.hash === '#h-hago') cada(botones, function (b) { plegar(b, false); });
    }
    cada(botones, function (b) {
      plegar(b, true);
      b.hidden = false;
      b.addEventListener('click', function () { plegar(b, b.getAttribute('aria-expanded') === 'true'); });
    });
    if (!botones.length) return;
    desdeElBuscador();
    window.addEventListener('hashchange', desdeElBuscador);
  }

  function iniciarRecos(caja) {
    var citas = caja.querySelectorAll('.hero-reco-cita');
    var pila = caja.querySelector('.hero-reco-pila');
    var boton = caja.querySelector('[data-recos-pausa]');
    var texto = caja.querySelector('[data-recos-texto]');
    var nav = caja.querySelector('[data-recos-nav]');
    var cuenta = caja.querySelector('[data-recos-n]');
    if (citas.length < 2 || !pila || !boton || !texto || !nav) return;
    // Con «reducir movimiento» no cambian solas ni se desvanecen, pero las flechas siguen (el cambio es al instante).
    var rota = !sinMovimiento();
    var actual = 0, pausado = false, encima = false, foco = false, visible = true, reloj = null, llegada = null;
    cada(citas, function (c, n) {
      if (n) { c.setAttribute('aria-hidden', 'true'); c.inert = true; }
    });
    caja.setAttribute('data-recos-listo', '');
    if (rota) caja.setAttribute('data-rota', '');
    function detenido() { return !rota || pausado || encima || foco || !visible || document.hidden || sinMovimiento(); }
    function programar() {
      window.clearTimeout(reloj);
      // Mientras cambian solas, el lector de pantalla no las anuncia; detenidas, anuncia la que llega (patrón de
      // carrusel de WAI-ARIA).
      pila.setAttribute('aria-live', detenido() ? 'polite' : 'off');
      reloj = detenido() ? null : window.setTimeout(function () { if (!detenido()) mostrar(actual + 1); }, RECOS_CADA);
    }
    function mostrar(n) {
      var destino = (n + citas.length) % citas.length;
      if (destino === actual) return;
      var entra = citas[destino];
      actual = destino;
      window.clearTimeout(llegada);
      cada(citas, function (c) { if (c !== entra) { c.setAttribute('aria-hidden', 'true'); c.inert = true; } });
      if (cuenta) cuenta.textContent = (actual + 1) + '/' + citas.length;
      function llega() { entra.removeAttribute('aria-hidden'); entra.inert = false; }
      if (sinMovimiento()) llega();
      else llegada = window.setTimeout(llega, RECOS_FUNDIDO);
      programar();
    }
    caja.querySelector('[data-recos-ant]').addEventListener('click', function () { mostrar(actual - 1); });
    caja.querySelector('[data-recos-sig]').addEventListener('click', function () { mostrar(actual + 1); });
    // Deslizar con el dedo (o la pluma) sobre la frase: a la izquierda la siguiente, a la derecha la anterior. Solo si el
    // gesto es claramente horizontal, para no estorbar al desplazamiento de la página.
    var x0 = null, y0 = 0;
    pila.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; } });
    pila.addEventListener('pointercancel', function () { x0 = null; });
    pila.addEventListener('pointerup', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0, dy = e.clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) mostrar(actual + (dx < 0 ? 1 : -1));
    });
    boton.addEventListener('click', function () {
      pausado = !pausado;
      if (pausado) caja.setAttribute('data-pausado', '');
      else caja.removeAttribute('data-pausado');
      texto.textContent = caja.getAttribute(pausado ? 'data-reanudar' : 'data-pausar');
      programar();
    });
    caja.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { encima = true; programar(); } });
    caja.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { encima = false; programar(); } });
    caja.addEventListener('focusin', function () { foco = true; programar(); });
    caja.addEventListener('focusout', function (e) {
      if (caja.contains(e.relatedTarget)) return;
      foco = false;
      programar();
    });
    document.addEventListener('visibilitychange', programar);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entradas) {
        visible = entradas[entradas.length - 1].isIntersecting;
        programar();
      }).observe(caja);
    }
    boton.hidden = !rota;
    nav.hidden = false;
    programar();
  }

  // Cifras que cuentan hasta su valor al entrar en pantalla, una sola vez.
  // El valor real queda escrito para el lector de pantalla desde el inicio; solo se anima la copia visible.
  // data-fin guarda ese valor: en la portada, site.css lo usa para apartar su ancho y que el texto de al lado no se mueva.
  // Empieza en cero, o en lo que diga data-contar: los años de experiencia corren desde 1 (Andrés, 28 de diciembre de 2026:
  // «del 1 al 17, pero rápido»), así la tarjeta nunca dice «0 años».
  // Al terminar vuelve el texto original: si quedaran las dos copias, quien copie la sección pegaría «50 %50 %».
  // En escritorio la tarjeta de la portada se ve al abrir la página, antes de que termine de cargar. Para que no se alcance a
  // ver «17+» y luego 1, .por-contar (site.css) deja las cifras ocultas, en su lugar, hasta que están listas para contar.
  function iniciarConteos() {
    if (sinMovimiento() || !('IntersectionObserver' in window)) return;
    var formato = function (n, decimales) {
      return n.toLocaleString(EN ? 'en-US' : 'es-MX', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
    };
    // Escribe la cifra con su avance (de 0 a 1) y lo que la rodea: el signo antes («+6 %») y el resto después.
    var escribir = function (v, avance) {
      var meta = v.getAttribute('data-conteo');
      var desde = parseFloat(v.getAttribute('data-desde'));
      v.textContent = v.getAttribute('data-antes') + formato(desde + (parseFloat(meta) - desde) * avance, (meta.split('.')[1] || '').length) + v.getAttribute('data-resto');
    };
    var terminar = function (v) { if (v.parentNode) v.parentNode.textContent = v.getAttribute('data-fin'); };
    // Mientras tocas la pantalla, la cuenta espera y sigue donde iba. Cada cifra nueva recalcula la página y Chrome apaga
    // el :active de lo que estás tocando: sin esta pausa, durante el primer segundo ningún botón respondería al dedo.
    // Si el dedo se desliza para bajar (pointercancel), la cuenta no se detiene.
    var espera = 0;
    var esperar = function (ms) { espera = window.performance.now() + ms; };
    document.addEventListener('touchstart', function () { esperar(600); }, { passive: true });
    document.addEventListener('touchend', function () { if (espera) esperar(250); }, { passive: true });
    document.addEventListener('pointercancel', function () { espera = 0; });
    var obs = new IntersectionObserver(function (entradas) {
      cada(entradas, function (e) {
        if (!e.isIntersecting) return;
        obs.unobserve(e.target);
        var visible = e.target.querySelector('[data-conteo]');
        if (!visible) return;
        var inicio = null;
        var previo = null;
        var paso = function (t) {
          if (inicio === null) inicio = t;
          else if (t < espera) inicio += t - previo;
          previo = t;
          var x = Math.min(1, (t - inicio) / 900);
          if (x === 1 || sinMovimiento()) { terminar(visible); return; }
          if (t >= espera) escribir(visible, 1 - Math.pow(1 - x, 3));
          window.requestAnimationFrame(paso);
        };
        window.requestAnimationFrame(paso);
      });
    }, { threshold: 0.6 });
    // Al imprimir, cada cifra queda en su valor final aunque no se haya visto.
    window.addEventListener('beforeprint', function () {
      cada(document.querySelectorAll('[data-conteo]'), terminar);
    });
    var preparar = function (b) {
      var desde = parseFloat(b.getAttribute('data-contar')) || 0;
      var texto = b.textContent;
      var m = texto.match(/^(\+?)([\d,]+(?:\.\d+)?)(.*)$/);
      if (!m) return;
      b.textContent = '';
      var lector = document.createElement('span');
      lector.className = 'vh';
      lector.textContent = texto;
      var visible = document.createElement('span');
      visible.setAttribute('aria-hidden', 'true');
      visible.setAttribute('data-conteo', m[2].replace(/,/g, ''));
      visible.setAttribute('data-desde', desde);
      visible.setAttribute('data-antes', m[1]);
      visible.setAttribute('data-resto', m[3]);
      visible.setAttribute('data-fin', texto);
      escribir(visible, 0);
      b.appendChild(lector);
      b.appendChild(visible);
      obs.observe(b);
    };
    root.classList.add('por-contar');
    document.addEventListener('DOMContentLoaded', function () {
      root.classList.remove('por-contar');
      cada(document.querySelectorAll('[data-contar]'), preparar);
    });
  }
  iniciarConteos();

  // 5. Buscador con sugerencias. El índice (un JSON con huella que se arma al compilar) se pide la primera vez
  //    que alguien abre el buscador. No le importan acentos ni mayúsculas, y tolera un error de dedo.
  //    Patrón combobox de ARIA 1.2: el foco se queda en el campo y las flechas recorren las opciones.
  var INDICE = EN ? '__INDICE_BUSQUEDA_EN__' : '__INDICE_BUSQUEDA__';
  var scriptPropio = document.currentScript;
  var KEY_ATAJO = 'atajo-buscar';
  var VACIAS = {};
  ('a al ante con como de del e el en es esa ese eso esta este esto la las lo los mi mis o para pero por que se si sin ' +
    'su sus sobre un una uno y the of and to in for on with an or is are by at from as').split(' ').forEach(function (w) { VACIAS[w] = true; });

  var motor = null;
  var carga = null;
  function urlIndice() {
    return new URL(INDICE, scriptPropio && scriptPropio.src ? scriptPropio.src : window.location.href);
  }
  function cargarIndice() {
    if (!carga) {
      carga = window.fetch(urlIndice().href)
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then(function (datos) {
          motor = preparar(datos);
          return motor;
        });
      carga.catch(function () { carga = null; }); // la próxima vez se vuelve a intentar
    }
    return carga;
  }

  // Normaliza letra por letra («Guías» → «guias»): el texto normalizado mide lo mismo que el original,
  // así una coincidencia encontrada sin acentos se marca en el texto con acentos.
  var cacheLetra = {};
  function normalizar(s) {
    var o = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      var n = cacheLetra[c];
      if (n === undefined) {
        n = c.normalize('NFD').charAt(0).toLowerCase();
        if (!/[a-z0-9]/.test(n)) n = ' ';
        cacheLetra[c] = n;
      }
      o += n;
    }
    return o;
  }
  function palabras(n) { return n.split(' ').filter(Boolean); }
  function contar(n) {
    var m = Object.create(null);
    palabras(n).forEach(function (w) { m[w] = (m[w] || 0) + 1; });
    return m;
  }

  function preparar(datos) {
    var vocab = Object.create(null);
    var docs = datos.d.map(function (d) {
      var pag = datos.p[d.p];
      var doc = { pag: pag, a: d.a || '', o: !!d.o, h: d.h, x: d.x || '' };
      var sub = d.s || '';
      doc.tn = normalizar(doc.h);
      doc.xn = normalizar(doc.x);
      var sn = normalizar(sub);
      doc.T = contar(doc.tn);
      doc.S = contar(sn);
      doc.C = doc.o ? Object.create(null) : contar(normalizar(pag.t));
      doc.B = contar(doc.xn);
      doc.tc = doc.tn.replace(/ +/g, ' ');
      doc.xc = doc.xn.replace(/ +/g, ' ');
      var visto = Object.create(null);
      [[doc.h, doc.tn, true], [sub, sn, true], [doc.x, doc.xn, false]].forEach(function (f) {
        var re = /[a-z0-9]+/g;
        var m;
        while ((m = re.exec(f[1]))) {
          var w = m[0];
          var v = vocab[w] || (vocab[w] = { df: 0, formas: Object.create(null), titulo: false });
          var forma = f[0].substr(m.index, w.length);
          v.formas[forma] = (v.formas[forma] || 0) + 1;
          if (f[2]) v.titulo = true;
          if (!visto[w]) { visto[w] = true; v.df++; }
        }
      });
      return doc;
    });
    var idf = Object.create(null);
    var lista = Object.keys(vocab);
    lista.forEach(function (w) { idf[w] = 1 + Math.log(docs.length / vocab[w].df); });
    var formas = Object.create(null);
    function forma(w) {
      if (formas[w]) return formas[w];
      var v = vocab[w];
      if (!v) return w;
      var mejor = w;
      var n = -1;
      for (var f in v.formas) {
        var c = v.formas[f];
        if (c > n || (c === n && f === f.toLowerCase())) { mejor = f; n = c; }
      }
      return (formas[w] = mejor);
    }
    var sug = datos.s.map(function (s) {
      return { t: s.t, d: !!s.d, n: normalizar(s.t).replace(/ +/g, ' ').trim(), a: (s.a || []).map(function (a) { return normalizar(a).replace(/ +/g, ' ').trim(); }) };
    });
    return { docs: docs, vocab: vocab, lista: lista, idf: idf, forma: forma, sug: sug, sin: datos.w || {} };
  }

  // Distancia de edición con transposición («bnaxico» está a 1 de «banxico»). Se rinde al pasar de max.
  function distancia(a, b, max) {
    var la = a.length;
    var lb = b.length;
    if (Math.abs(la - lb) > max) return max + 1;
    var antes2 = null;
    var antes = [];
    var j;
    for (j = 0; j <= lb; j++) antes[j] = j;
    for (var i = 1; i <= la; i++) {
      var fila = [i];
      var menor = i;
      for (j = 1; j <= lb; j++) {
        var v = Math.min(antes[j] + 1, fila[j - 1] + 1, antes[j - 1] + (a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1));
        if (i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) v = Math.min(v, antes2[j - 2] + 1);
        fila[j] = v;
        if (v < menor) menor = v;
      }
      if (menor > max) return max + 1;
      antes2 = antes;
      antes = fila;
    }
    return antes[lb];
  }

  // Palabras del sitio que cuentan como lo que se escribió: igual, sinónimo, empieza igual o se parece.
  function variantes(M, q, abierta) {
    var res = Object.create(null);
    function sumar(w, peso, tipo) {
      if (!res[w] || res[w].peso < peso) res[w] = { w: w, peso: peso, tipo: tipo };
    }
    var exacta = !!M.vocab[q];
    if (exacta) sumar(q, 1, 'exacta');
    if (M.sin[q]) palabras(M.sin[q]).forEach(function (w) { if (M.vocab[w]) sumar(w, 0.95, 'sinonimo'); });
    var prefijo = abierta ? q.length >= 2 : q.length >= 4;
    var parecida = q.length >= 4 && !exacta;
    var max = q.length >= 8 ? 2 : 1;
    for (var i = 0; i < M.lista.length; i++) {
      var w = M.lista[i];
      if (w === q) continue;
      if (prefijo && w.lastIndexOf(q, 0) === 0) { sumar(w, abierta ? 0.9 : 0.75, 'prefijo'); continue; }
      if (!parecida) continue;
      var d = distancia(q, w, max);
      if (d <= max) sumar(w, d === 1 ? 0.6 : 0.45, 'parecida');
      else if (abierta && w.length > q.length && distancia(q, w.slice(0, q.length), 1) <= 1) sumar(w, 0.5, 'parecida');
    }
    return Object.keys(res).map(function (k) { return res[k]; });
  }

  function buscar(M, consulta) {
    var crudas = palabras(normalizar(consulta));
    var clave = crudas.filter(function (w) { return !VACIAS[w] && w.length > 1; });
    if (!clave.length) clave = crudas;
    var vacio = { lista: [], parcial: false, correccion: '' };
    if (!clave.length || (clave.length === 1 && clave[0].length < 2)) return vacio;
    var abierta = !/\s$/.test(consulta); // la última palabra puede ir a medias
    var terminos = clave.map(function (w, i) { return variantes(M, w, abierta && i === clave.length - 1); });
    var frase = crudas.join(' ');
    var res = [];
    M.docs.forEach(function (d) {
      var total = 0;
      var hallados = 0;
      var usadas = [];
      terminos.forEach(function (vs) {
        var mejor = 0;
        var cual = null;
        vs.forEach(function (e) {
          var w = e.w;
          var campo = d.T[w] ? 8 : d.S[w] ? 4 : d.C[w] ? 2.5 : d.B[w] ? 1 + Math.min(d.B[w], 6) * 0.15 : 0;
          var p = campo * e.peso * M.idf[w];
          if (p > mejor) { mejor = p; cual = e; }
        });
        usadas.push(cual);
        if (cual) { total += mejor; hallados++; }
      });
      if (!hallados) return;
      if (crudas.length > 1) {
        if (d.tc.indexOf(frase) !== -1) total += 12;
        else if (d.xc.indexOf(frase) !== -1) total += 5;
      }
      if (d.o) total *= 1.2;
      res.push({ d: d, puntos: total, hallados: hallados, usadas: usadas });
    });
    var completos = res.filter(function (r) { return r.hallados === terminos.length; });
    var parcial = !completos.length && terminos.length > 1;
    var lista = (parcial ? res : completos).sort(function (a, b) { return b.hallados - a.hallados || b.puntos - a.puntos; });
    // Si una palabra solo se encontró por parecido, se dice qué se buscó en su lugar.
    var correccion = '';
    if (lista.length) {
      var corregida = false;
      var partes = clave.map(function (w, i) {
        var algunaFiel = lista.some(function (r) { return r.usadas[i] && r.usadas[i].tipo !== 'parecida'; });
        var e = lista[0].usadas[i];
        if (!algunaFiel && e) { corregida = true; return M.forma(e.w); }
        return M.vocab[w] ? M.forma(w) : w;
      });
      if (corregida) correccion = partes.join(' ');
    }
    return { lista: lista, parcial: parcial, correccion: correccion };
  }

  // Búsquedas sugeridas según lo escrito: primero las curadas (por término o alias), luego completar la
  // última palabra con el vocabulario del sitio. Solo se sugiere lo que lleva al menos a un resultado.
  function sugerir(M, consulta) {
    var limpio = normalizar(consulta).replace(/ +/g, ' ').trim();
    var out = [];
    var vistos = Object.create(null);
    function sumar(t) {
      var k = normalizar(t).replace(/ +/g, ' ').trim();
      if (vistos[k] || k === limpio) return;
      // Sin variantes de lo mismo: «historias» sobra si ya está «Historias de usuario», e «historia» si ya está «historias».
      for (var v in vistos) {
        if (v.lastIndexOf(k + ' ', 0) === 0 || v === k + 's' || v === k + 'es' || k === v + 's' || k === v + 'es') return;
      }
      vistos[k] = true;
      out.push(t);
    }
    if (!limpio) {
      M.sug.forEach(function (s) { if (s.d) sumar(s.t); });
      return out;
    }
    M.sug.forEach(function (s) {
      var claves = [s.n].concat(s.a);
      for (var i = 0; i < claves.length; i++) {
        var k = claves[i];
        var cerca = limpio.length >= 4 && Math.min(distancia(limpio, k, 1), distancia(limpio, k.slice(0, limpio.length + 1), 1)) <= 1;
        if (k.lastIndexOf(limpio, 0) === 0 || (limpio.length >= 3 && (' ' + k).indexOf(' ' + limpio) !== -1) || cerca) {
          sumar(s.t);
          break;
        }
      }
    });
    var partes = limpio.split(' ');
    var ultima = partes[partes.length - 1];
    if (!/\s$/.test(consulta) && ultima.length >= 2) {
      var previo = consulta.replace(/\s*\S+$/, '');
      var candidatas = [];
      M.lista.forEach(function (w) {
        if (w === ultima || w.lastIndexOf(ultima, 0) !== 0 || VACIAS[w] || /^\d+$/.test(w)) return;
        var f = M.forma(w);
        if (w.length < 4 && f !== f.toUpperCase()) return;
        var v = M.vocab[w];
        candidatas.push({ t: (previo ? previo + ' ' : '') + f, p: v.df * (v.titulo ? 3 : 1) });
      });
      candidatas.sort(function (a, b) { return b.p - a.p; }).slice(0, 8).forEach(function (c) { sumar(c.t); });
    }
    return out.filter(function (t) { return buscar(M, t + ' ').lista.length > 0; }).slice(0, 4);
  }

  function destacadas(M) { return M.sug.filter(function (s) { return s.d; }).map(function (s) { return s.t; }); }

  // Pinta el texto con <mark> en las palabras encontradas (comparando sin acentos).
  function marcar(el, texto, ws) {
    el.textContent = '';
    var set = Object.create(null);
    ws.forEach(function (w) { set[w] = true; });
    var n = normalizar(texto);
    var re = /[a-z0-9]+/g;
    var m;
    var desde = 0;
    while ((m = re.exec(n))) {
      if (!set[m[0]]) continue;
      if (m.index > desde) el.appendChild(document.createTextNode(texto.slice(desde, m.index)));
      var mk = document.createElement('mark');
      mk.textContent = texto.substr(m.index, m[0].length);
      el.appendChild(mk);
      desde = m.index + m[0].length;
    }
    if (desde < texto.length) el.appendChild(document.createTextNode(texto.slice(desde)));
  }

  // Un pedazo del texto alrededor de la primera coincidencia; si la coincidencia está en el título, el inicio.
  function fragmento(d, ws) {
    var x = d.x;
    if (!x) return '';
    var pos = -1;
    var largo = 0;
    ws.forEach(function (w) {
      var m = new RegExp('(^| )' + w + '( |$)').exec(d.xn);
      if (m) {
        var p = m.index + m[1].length;
        if (pos < 0 || p < pos) { pos = p; largo = w.length; }
      }
    });
    if (pos < 0) {
      // La coincidencia está en el título: en una página, su descripción; en una sección, cómo empieza.
      if (d.o && d.pag.e) x = d.pag.e;
      return x.length > 150 ? x.slice(0, x.lastIndexOf(' ', 150)) + '…' : x;
    }
    var ini = Math.max(0, pos - 45);
    var fin = Math.min(x.length, pos + largo + 100);
    if (ini > 0) {
      var a = x.indexOf(' ', ini);
      if (a !== -1 && a < pos) ini = a + 1;
    }
    if (fin < x.length) {
      var b = x.lastIndexOf(' ', fin);
      if (b > pos + largo) fin = b;
    }
    return (ini > 0 ? '…' : '') + x.slice(ini, fin) + (fin < x.length ? '…' : '');
  }

  // En el buscador de la ventana: hasta 3 secciones por página, para que quepan varias páginas.
  function recortar(lista, limite) {
    var porPagina = {};
    var out = [];
    for (var i = 0; i < lista.length && out.length < limite; i++) {
      var u = lista[i].d.pag.u;
      porPagina[u] = (porPagina[u] || 0) + 1;
      if (porPagina[u] <= 3) out.push(lista[i]);
    }
    return out;
  }

  // Rutas: el índice vive en /assets/, así que la raíz del sitio está un nivel arriba (sirve con subruta).
  function urlPagina(u) {
    if (/\/index\.html$/.test(window.location.pathname) && (u === '' || /\/$/.test(u))) u += 'index.html'; // vista previa
    return new URL(u, new URL('../', urlIndice()));
  }
  function urlDe(d) {
    var url = urlPagina(d.pag.u);
    if (d.a) url.hash = d.a;
    return url;
  }
  function urlBusqueda(q) {
    var url = urlPagina(EN ? 'en/search/' : 'buscar/');
    url.search = '?q=' + encodeURIComponent(q.trim());
    return url;
  }

  function plural(n, uno, varios) { return n.toLocaleString(EN ? 'en-US' : 'es-MX') + ' ' + (n === 1 ? uno : varios); }
  // Textos del buscador en el idioma de la página.
  var TB = EN ? {
    sugeridas: 'Suggested searches', prueba: 'Try', parciales: 'Partial matches', resultados: 'Results',
    verLos: function (n) { return 'See all ' + n + ' results'; },
    sug: ['suggested search', 'suggested searches'], res: ['result', 'results'],
    flechas: 'Use the arrow keys to browse them.',
    sinRes: function (c) { return 'No results for ' + c + '.'; },
    correccion: function (c, k) { return 'No matches for ' + c + '. Showing results for “' + k + '”.'; },
    correccionCorta: function (c, t, k) { return 'No matches for ' + c + '. ' + t + ' for “' + k + '”.'; },
    parcialAviso: 'No result has every word. Showing the ones that have some.',
    parcial: function (t, c) { return t + ' with some of the words in ' + c + '.'; },
    para: function (t, c) { return t + ' for ' + c + '.'; },
    cargando: 'Loading the site index…', fallo: 'Search could not load.', mapa: 'Open the site map',
    pagina: 'Page', sitio: 'Site', abre: '“', cierra: '”'
  } : {
    sugeridas: 'Búsquedas sugeridas', prueba: 'Prueba con', parciales: 'Coincidencias parciales', resultados: 'Resultados',
    verLos: function (n) { return 'Ver los ' + n + ' resultados'; },
    sug: ['búsqueda sugerida', 'búsquedas sugeridas'], res: ['resultado', 'resultados'],
    flechas: 'Usa las flechas para recorrerlas.',
    sinRes: function (c) { return 'Sin resultados para ' + c + '.'; },
    correccion: function (c, k) { return 'Sin coincidencias para ' + c + '. Te muestro resultados para «' + k + '».'; },
    correccionCorta: function (c, t, k) { return 'Sin coincidencias para ' + c + '. ' + t + ' para «' + k + '».'; },
    parcialAviso: 'Ningún resultado tiene todas las palabras. Te muestro los que tienen alguna.',
    parcial: function (t, c) { return t + ' con alguna de las palabras de ' + c + '.'; },
    para: function (t, c) { return t + ' para ' + c + '.'; },
    cargando: 'Cargando el índice del sitio…', fallo: 'No pude cargar el buscador.', mapa: 'Abre el mapa del sitio',
    pagina: 'Página', sitio: 'Sitio', abre: '«', cierra: '»'
  };

  function iniciarBuscador(raiz, alCerrar) {
    var input = raiz.querySelector('input[role="combobox"]');
    var lista = raiz.querySelector('[data-buscador-lista]');
    var estado = raiz.querySelector('[data-buscador-estado]');
    var nota = raiz.querySelector('[data-buscador-nota]');
    var limite = parseInt(raiz.getAttribute('data-limite'), 10) || 0;
    var enPagina = !limite;
    var pre = input.id.replace(/-q$/, '');
    var ops = [];
    var activa = -1;
    var reloj = null;

    function expandida(si) {
      lista.hidden = !si;
      input.setAttribute('aria-expanded', String(si));
    }
    function avisar(texto, enlace) {
      nota.textContent = texto;
      if (enlace) {
        var a = document.createElement('a');
        a.href = urlPagina(EN ? 'en/search/' : 'buscar/').href;
        a.textContent = enlace;
        nota.appendChild(document.createTextNode(' '));
        nota.appendChild(a);
      }
      nota.hidden = !texto;
    }
    function anunciar(texto) {
      window.clearTimeout(reloj);
      reloj = window.setTimeout(function () { estado.textContent = texto; }, 650);
    }
    function activar(i) {
      if (activa >= 0 && ops[activa]) ops[activa].el.setAttribute('aria-selected', 'false');
      activa = i;
      if (i < 0) { input.removeAttribute('aria-activedescendant'); return; }
      ops[i].el.setAttribute('aria-selected', 'true');
      input.setAttribute('aria-activedescendant', ops[i].el.id);
      ops[i].el.scrollIntoView({ block: 'nearest' });
    }
    function mover(paso) {
      if (!ops.length) return;
      activar(activa < 0 ? (paso > 0 ? 0 : ops.length - 1) : (activa + paso + ops.length) % ops.length);
    }
    function grupo(titulo) {
      var cab = document.createElement('div');
      cab.className = 'op-grupo';
      cab.id = pre + '-g' + lista.children.length;
      cab.setAttribute('aria-hidden', 'true');
      cab.textContent = titulo;
      var g = document.createElement('div');
      g.setAttribute('role', 'group');
      g.setAttribute('aria-labelledby', cab.id);
      lista.appendChild(cab);
      lista.appendChild(g);
      return g;
    }
    function opcion(g, clase, accion) {
      var el = document.createElement('div');
      el.setAttribute('role', 'option');
      el.setAttribute('aria-selected', 'false');
      el.id = pre + '-o' + ops.length;
      el.className = 'op ' + clase;
      ops.push({ el: el, accion: accion });
      g.appendChild(el);
      return el;
    }
    function span(clase, texto) {
      var s = document.createElement('span');
      s.className = clase;
      if (texto) s.textContent = texto;
      return s;
    }
    function sugerencia(g, t, q) {
      var el = opcion(g, 'op-sug', function () { usar(t); });
      el.innerHTML = LUPA;
      var txt = span('op-t');
      // Lo que ya se escribió va normal y lo que completa la sugerencia, en negritas.
      var escrito = normalizar(q).replace(/\s+$/, '');
      if (escrito && normalizar(t).lastIndexOf(escrito, 0) === 0 && t.length > escrito.length) {
        txt.appendChild(document.createTextNode(t.slice(0, escrito.length)));
        txt.appendChild(span('op-completa', t.slice(escrito.length)));
      } else txt.textContent = t;
      el.appendChild(txt);
    }
    function resultado(g, r) {
      var d = r.d;
      var pag = d.pag;
      var el = opcion(g, 'op-res', function () { ir(urlDe(d)); });
      if (pag.l.indexOf('en') === 0) el.setAttribute('lang', 'en');
      var ws = r.usadas.filter(Boolean).map(function (e) { return e.w; });
      var t = span('op-t');
      marcar(t, d.h, ws);
      var donde = d.o ? (pag.g === d.h || pag.g === TB.sitio ? TB.pagina : pag.g) : pag.c === pag.g ? pag.t : pag.c + ' · ' + pag.t;
      el.appendChild(t);
      el.appendChild(span('op-c', donde));
      var frag = fragmento(d, ws);
      if (frag) {
        var x = span('op-x');
        x.setAttribute('aria-hidden', 'true'); // el lector de pantalla oye título y lugar; el fragmento es apoyo visual
        marcar(x, frag, ws);
        el.appendChild(x);
      }
    }
    function usar(t) {
      input.value = t;
      pintar();
      input.focus();
      input.setSelectionRange(t.length, t.length);
    }
    function ir(url) {
      var aqui = window.location;
      if (url.pathname === aqui.pathname && url.hash) {
        // Misma página: se cierra el buscador y el foco va a la sección elegida.
        if (alCerrar) alCerrar(false);
        var destino = document.getElementById(url.hash.slice(1));
        if (aqui.hash === url.hash && destino) destino.scrollIntoView();
        else aqui.hash = url.hash;
        if (destino) {
          if (!destino.hasAttribute('tabindex')) destino.setAttribute('tabindex', '-1');
          destino.focus({ preventScroll: true });
        }
        return;
      }
      aqui.assign(url.href);
    }

    function pintar() {
      lista.textContent = '';
      ops = [];
      activa = -1;
      input.removeAttribute('aria-activedescendant');
      if (!motor) return;
      var q = input.value;
      var hay = q.trim().length > 0;
      var r = buscar(motor, q);
      var sugs = sugerir(motor, q);
      var mensaje;
      var tituloSug = TB.sugeridas;
      if (hay && !r.lista.length && !sugs.length) {
        sugs = destacadas(motor);
        tituloSug = TB.prueba;
      }
      // En la ventana, en celular, 4 sugerencias y no 6: caben arriba del teclado (Andrés, 21 de diciembre de 2026).
      if (limite && sugs.length > 4 && window.matchMedia && window.matchMedia('(max-width: 560px)').matches) sugs = sugs.slice(0, 4);
      if (sugs.length) {
        var gs = grupo(tituloSug);
        sugs.forEach(function (t) { sugerencia(gs, t, q); });
      }
      if (r.lista.length) {
        var visibles = limite ? recortar(r.lista, limite) : r.lista;
        var gr = grupo(r.parcial ? TB.parciales : TB.resultados);
        visibles.forEach(function (x) { resultado(gr, x); });
        if (visibles.length < r.lista.length) {
          var todos = opcion(gr, 'op-todos', function () { ir(urlBusqueda(input.value)); });
          todos.textContent = TB.verLos(r.lista.length.toLocaleString(EN ? 'en-US' : 'es-MX'));
        }
      }
      expandida(ops.length > 0);
      var cita = TB.abre + q.trim() + TB.cierra;
      if (!hay) {
        avisar('');
        mensaje = plural(sugs.length, TB.sug[0], TB.sug[1]) + '. ' + TB.flechas;
      } else if (!r.lista.length) {
        avisar(q.trim().length < 2 ? '' : TB.sinRes(cita));
        mensaje = (q.trim().length < 2 ? '' : TB.sinRes(cita) + ' ') + plural(sugs.length, TB.sug[0], TB.sug[1]) + '.';
      } else {
        var total = plural(r.lista.length, TB.res[0], TB.res[1]);
        if (r.correccion) {
          avisar(TB.correccion(cita, r.correccion));
          mensaje = TB.correccionCorta(cita, total, r.correccion);
        } else if (r.parcial) {
          avisar(TB.parcialAviso);
          mensaje = TB.parcial(total, cita);
        } else {
          avisar('');
          mensaje = TB.para(total, cita);
        }
        if (sugs.length) mensaje += ' ' + plural(sugs.length, TB.sug[0], TB.sug[1]) + '.';
      }
      anunciar(mensaje);
      if (enPagina) {
        var url = q.trim() ? '?q=' + encodeURIComponent(q.trim()) : window.location.pathname;
        try { window.history.replaceState(null, '', url); } catch (e) { /* vista previa en un marco */ }
      }
    }

    function preparar() {
      if (motor) { pintar(); return; }
      avisar(TB.cargando);
      cargarIndice().then(function () {
        avisar('');
        pintar();
        raiz.setAttribute('data-listo', '');
      }, function () {
        expandida(false);
        avisar(TB.fallo, enPagina ? '' : TB.mapa);
        anunciar(TB.fallo);
      });
    }

    input.addEventListener('input', function () { if (motor) pintar(); });
    input.addEventListener('focus', function () { if (lista.hidden) preparar(); });
    input.addEventListener('keydown', function (e) {
      if (e.isComposing) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (lista.hidden) pintar();
        mover(e.key === 'ArrowDown' ? 1 : -1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (activa >= 0) ops[activa].accion();
        else if (!input.value.trim()) return;
        else if (!enPagina) { if (motor && buscar(motor, input.value).lista.length) ir(urlBusqueda(input.value)); }
        else {
          // En la página de búsqueda los resultados ya están a la vista: Enter lleva al primero.
          for (var i = 0; i < ops.length; i++) if (ops[i].el.className.indexOf('op-res') !== -1) { activar(i); break; }
        }
      } else if (e.key === 'Escape') {
        e.preventDefault(); // también evita que el campo de búsqueda se borre solo
        if (alCerrar) alCerrar(true);
        else if (activa >= 0) activar(-1);
        else if (input.value) { input.value = ''; pintar(); }
      }
    });
    // El foco se queda en el campo al usar el ratón; el clic elige la opción.
    lista.addEventListener('mousedown', function (e) { e.preventDefault(); });
    lista.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('[role="option"]') : null;
      if (!el) return;
      for (var i = 0; i < ops.length; i++) {
        if (ops[i].el === el) { activar(i); ops[i].accion(); return; }
      }
    });
    raiz.hidden = false;
    return { input: input, preparar: preparar, pintar: pintar };
  }

  var LUPA = '<svg aria-hidden="true" class="lupa" viewBox="0 0 20 20"><circle cx="8.5" cy="8.5" r="5.75" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13 13l4.5 4.5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2"/></svg>';

  function atajoActivo() {
    try { return window.localStorage.getItem(KEY_ATAJO) !== 'no'; } catch (e) { return true; }
  }

  // «Buscar» y «Preguntas» entran igual: en celular, la ventana sube desde abajo (styles/site.css, «hoja»). La entrada se
  // marca con data-entra cuando el foco ya está puesto: si el campo recibiera el foco con la ventana todavía fuera de la
  // pantalla, el teléfono intentaría desplazarse para alcanzarlo. La marca se quita al terminar; si se quedara, girar el
  // teléfono con la ventana abierta repetiría la entrada.
  function prepararEntrada(dialogo) {
    function lista() { dialogo.removeAttribute('data-entra'); }
    dialogo.addEventListener('animationend', function (e) { if (e.target === dialogo && !e.pseudoElement) lista(); });
    dialogo.addEventListener('close', lista);
  }
  function entrar(dialogo) { dialogo.setAttribute('data-entra', ''); }

  function iniciarBusqueda() {
    var abridores = document.querySelectorAll('[data-buscar-abrir]');
    var dialogo = document.querySelector('[data-buscar-dialogo]');
    var raizPagina = document.querySelector('.buscador.en-pagina[data-buscador]');
    var enDialogo = null;
    var abridor = null;
    var devolverFoco = true;

    function cerrar(devolver) {
      devolverFoco = devolver !== false;
      if (dialogo && dialogo.open) dialogo.close();
    }
    if (dialogo && dialogo.showModal) {
      enDialogo = iniciarBuscador(dialogo.querySelector('[data-buscador]'), cerrar);
      prepararEntrada(dialogo);
      dialogo.addEventListener('close', function () {
        if (devolverFoco && abridor && abridor.focus) abridor.focus();
        devolverFoco = true;
      });
      // Clic fuera de la caja (en el fondo oscurecido) cierra.
      dialogo.addEventListener('click', function (e) { if (e.target === dialogo) cerrar(); });
      dialogo.querySelector('[data-buscar-cerrar]').addEventListener('click', function () { cerrar(); });
    }
    var enLaPagina = raizPagina ? iniciarBuscador(raizPagina, null) : null;
    if (enLaPagina) {
      var q = new URLSearchParams(window.location.search).get('q');
      if (q) enLaPagina.input.value = q.slice(0, 120);
      enLaPagina.preparar();
    }

    function abrir(desde) {
      if (enLaPagina) {
        enLaPagina.input.focus();
        enLaPagina.input.select();
        return;
      }
      if (!enDialogo) return false;
      abridor = desde || document.activeElement;
      if (!dialogo.open) dialogo.showModal();
      enDialogo.input.focus({ preventScroll: true });
      enDialogo.input.select();
      entrar(dialogo);
      enDialogo.preparar();
      return true;
    }

    // Atajo «/» (WCAG 2.1.4): una sola tecla, así que se puede apagar y no actúa mientras se escribe.
    var casilla = dialogo ? dialogo.querySelector('[data-atajo]') : null;
    function reflejarAtajo() {
      var si = atajoActivo();
      if (casilla) casilla.checked = si;
      cada(abridores, function (a) {
        if (si) a.setAttribute('aria-keyshortcuts', '/');
        else a.removeAttribute('aria-keyshortcuts');
        var pista = a.querySelector('[data-atajo-pista]');
        if (pista) pista.hidden = !si;
      });
    }
    if (casilla) {
      casilla.addEventListener('change', function () {
        try {
          if (casilla.checked) window.localStorage.removeItem(KEY_ATAJO);
          else window.localStorage.setItem(KEY_ATAJO, 'no');
        } catch (e) { /* sin almacenamiento: vale para esta visita */ }
        reflejarAtajo();
      });
    }
    reflejarAtajo();
    document.addEventListener('keydown', function (e) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || e.isComposing) return;
      if (casilla ? !casilla.checked : !atajoActivo()) return;
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (dialogo && dialogo.open) return;
      e.preventDefault();
      abrir(null);
    });

    cada(abridores, function (a) {
      if (!enLaPagina) {
        a.setAttribute('role', 'button');
        a.setAttribute('aria-haspopup', 'dialog');
      }
      a.addEventListener('click', function (e) {
        if (!enLaPagina && !enDialogo) return; // navegador sin <dialog>: el enlace lleva a /buscar/
        e.preventDefault();
        abrir(a);
      });
      a.addEventListener('keydown', function (e) {
        if (e.key === ' ' && !enLaPagina && enDialogo) { e.preventDefault(); abrir(a); }
      });
      // El índice se pide en cuanto hay intención de buscar, para que ya esté al abrir.
      a.addEventListener('pointerenter', function () { cargarIndice().catch(function () {}); });
      a.addEventListener('focus', function () { cargarIndice().catch(function () {}); });
    });
  }

  // 6. Preguntas rápidas: respuestas fijas sobre el perfil de Andrés, tomadas del sitio. No es IA: una cascada de
  //    reglas que corre aquí, en el navegador; lo que se escribe no se envía ni se guarda. El banco (un JSON con
  //    huella, ver src/asistente.mjs) se pide la primera vez que alguien abre el panel.
  //    Cascada: fuera de alcance → sobre el asistente → no publicado → preguntas del banco (las del público elegido
  //    suman 2 puntos) → cortesía → secciones del buscador → LinkedIn. La primera que coincide responde.
  //    En inglés el banco es otro archivo (mismas preguntas, traducidas) y la interfaz habla inglés.
  var ARCHIVO_PREGUNTAS = EN ? '__PREGUNTAS_EN__' : '__PREGUNTAS__';
  var TP = EN ? {
    tu: 'Your question: ',
    resp: 'Answer: ',
    respalda: 'Backed by: ',
    y: ' and ',
    linkedin: 'Message Andrés on LinkedIn',
    perfiles: 'What brings you here?',
    frecuentes: function (n) { return n + ': common questions'; },
    vistas: function (n) { return 'You’ve seen all the questions for “' + n + '.”'; },
    mas: 'More questions',
    cambiar: 'Change profile',
    nueva: ' (opens in a new tab)',
    en: ', in '
  } : {
    tu: 'Tu pregunta: ',
    resp: 'Respuesta: ',
    respalda: 'Lo respalda: ',
    y: ' y ',
    linkedin: 'Escribir en LinkedIn',
    perfiles: '¿Qué te trae por aquí?',
    frecuentes: function (n) { return n + ': preguntas frecuentes'; },
    vistas: function (n) { return 'Ya viste todas las preguntas de «' + n + '».'; },
    mas: 'Más preguntas',
    cambiar: 'Cambiar de perfil',
    nueva: ' (abre en una pestaña nueva)',
    en: ', en '
  };
  var PAGINA_PREGUNTAS = EN ? 'en/questions/' : 'preguntas/';
  var banco = null;
  var cargaBanco = null;
  function cargarBanco() {
    if (!cargaBanco) {
      cargaBanco = window.fetch(new URL(ARCHIVO_PREGUNTAS, scriptPropio && scriptPropio.src ? scriptPropio.src : window.location.href).href)
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then(function (d) { banco = d; return d; });
      cargaBanco.catch(function () { cargaBanco = null; });
    }
    return cargaBanco;
  }
  var ICO_EXT = '<svg class="ico-ext" aria-hidden="true" focusable="false" viewBox="0 0 12 12"><path d="M5 2.5H2.5v7h7V7M7 2h3v3M10 2 5.5 6.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function limpio(s) { return normalizar(s).replace(/ +/g, ' ').trim(); }
  // Una palabra coincide igual, o con un error de dedo si es larga (en palabras cortas, «busco» y «busca» confunden).
  function hay(ws, w) {
    for (var i = 0; i < ws.length; i++) {
      if (ws[i] === w) return true;
      if (w.length >= 6 && ws[i].length >= 5 && distancia(ws[i], w, 1) <= 1) return true;
    }
    return false;
  }
  // Clave de una palabra: 2 puntos; frase: 1 + sus palabras (gana la más específica). Apoyo: 1 punto. Responde desde 2.
  function puntaje(q, ws, o) {
    var p = 0;
    (o.c || []).forEach(function (c) {
      if (c.indexOf(' ') >= 0) { if (q.indexOf(' ' + c + ' ') >= 0) p += 1 + c.split(' ').length; }
      else if (hay(ws, c)) p += 2;
    });
    (o.a || []).forEach(function (a) { if (hay(ws, a)) p += 1; });
    return p;
  }
  function responder(texto, perfil) {
    var q = ' ' + limpio(texto) + ' ';
    var ws = palabras(q.trim());
    ws.slice().forEach(function (w) { if (banco.w && banco.w[w]) ws = ws.concat(palabras(banco.w[w])); });
    // Responde desde 2 puntos; `extra` suma después de ese umbral.
    function mejor(lista, filtro, extra) {
      var m = null;
      var mp = 1;
      lista.forEach(function (o) {
        if (!filtro(o)) return;
        var p = puntaje(q, ws, o);
        if (p < 2) return;
        if (extra) p += extra(o);
        if (p > mp) { m = o; mp = p; }
      });
      return m;
    }
    function regla(tipo) { return mejor(banco.reglas, function (g) { return g.t === tipo; }); }
    var g = regla('fuera') || regla('sobre') || regla('nopub');
    if (g) return g;
    // El público elegido desempata y suma 2 puntos, pero no tapa una respuesta claramente mejor de otro público: desde el
    // 12 de diciembre de 2026 cada público junta varios temas, y «¿Usa IA para construir?» (Proyectos) no debe perder
    // contra «¿Tiene experiencia con IA?» solo porque esta es de Contratación.
    var o = mejor(banco.preguntas, function () { return true; }, function (x) { return perfil && x.f === perfil ? 2 : 0; });
    return o || regla('cortesia');
  }

  function iniciarPreguntas(raiz) {
    var log = raiz.querySelector('[data-pr-log]');
    var etiqueta = raiz.querySelector('[data-pr-op-l]');
    var ops = raiz.querySelector('[data-pr-ops]');
    var form = raiz.querySelector('[data-pr-form]');
    var input = raiz.querySelector('[data-pr-q]');
    var perfil = null;
    var vistas = {};
    var todas = false;
    var fallos = 0;
    var listo = false;

    function el(tag, clase, texto) {
      var e = document.createElement(tag);
      if (clase) e.className = clase;
      if (texto) e.textContent = texto;
      return e;
    }
    function enlace(v) {
      var a = document.createElement('a');
      a.textContent = v.t;
      if (v.x) {
        a.href = v.x;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.insertAdjacentHTML('beforeend', ICO_EXT);
        a.appendChild(el('span', 'vh aviso-ext', TP.nueva));
      } else {
        var partes = v.u.split('#');
        var url = urlPagina(partes[0]);
        if (partes[1]) url.hash = partes[1];
        a.href = url.href;
        // Desde inglés, una sección que aún no tiene traducción: lo dice antes de llevar al español.
        if (v.e) {
          a.hreflang = 'es';
          a.appendChild(document.createTextNode(' '));
          a.appendChild(el('span', 'en-es', '(in Spanish)'));
        }
      }
      return a;
    }
    function bajar() { log.scrollTop = log.scrollHeight; }
    function yo(texto) {
      var p = el('p', 'pr-msg pr-yo');
      p.appendChild(el('span', 'vh', TP.tu));
      p.appendChild(document.createTextNode(texto));
      log.appendChild(p);
    }
    // Respuesta: el texto, las secciones que la respaldan y, si sale del sitio, el enlace aparte.
    function respuesta(texto, ver, extra) {
      var d = el('div', 'pr-msg pr-resp');
      var p = el('p');
      p.appendChild(el('span', 'vh', TP.resp));
      p.appendChild(document.createTextNode(texto));
      d.appendChild(p);
      var internas = (ver || []).filter(function (v) { return !v.x; });
      var externas = (ver || []).filter(function (v) { return !!v.x; });
      if (internas.length) {
        var f = el('p', 'pr-fuente', TP.respalda);
        internas.forEach(function (v, i) {
          if (i) f.appendChild(document.createTextNode(TP.y));
          f.appendChild(enlace(v));
        });
        d.appendChild(f);
      }
      if (extra) d.appendChild(extra);
      externas.forEach(function (v) {
        var s = el('p', 'pr-salida');
        s.appendChild(enlace(v));
        d.appendChild(s);
      });
      log.appendChild(d);
      bajar();
    }
    function aLinkedin() {
      respuesta(banco.textos.aLinkedin, [{ t: TP.linkedin, x: banco.linkedin }]);
    }
    function nombreDe(id) {
      for (var i = 0; i < banco.perfiles.length; i++) if (banco.perfiles[i].id === id) return banco.perfiles[i].n;
      return '';
    }
    function boton(texto, clase, accion) {
      var b = el('button', 'pr-op' + (clase ? ' ' + clase : ''), texto);
      b.type = 'button';
      b.addEventListener('click', accion);
      ops.appendChild(b);
      return b;
    }
    function opciones(enfocar) {
      ops.textContent = '';
      if (!perfil) {
        etiqueta.textContent = TP.perfiles;
        banco.perfiles.forEach(function (p) {
          boton(p.n, '', function () {
            perfil = p.id;
            todas = false;
            opciones(true);
          });
        });
      } else {
        var pendientes = banco.preguntas.filter(function (q) { return q.f === perfil && !vistas[q.id]; });
        var muestra = todas ? pendientes : pendientes.slice(0, 3);
        etiqueta.textContent = pendientes.length ? TP.frecuentes(nombreDe(perfil)) : TP.vistas(nombreDe(perfil));
        muestra.forEach(function (q) { boton(q.p, '', function () { elegir(q); }); });
        if (muestra.length < pendientes.length) boton(TP.mas, 'pr-op-2', function () { todas = true; opciones(true); });
        boton(TP.cambiar, 'pr-op-2', function () { perfil = null; opciones(true); });
      }
      if (enfocar && ops.firstChild) ops.firstChild.focus();
    }
    function contestar(o) {
      vistas[o.id] = true;
      fallos = 0;
      respuesta(o.r, o.ver);
    }
    function elegir(q) {
      yo(q.p);
      contestar(q);
      opciones(true);
    }
    function preguntar(texto) {
      yo(texto);
      var o = responder(texto, perfil);
      if (o) {
        if (o.f) {
          if (!perfil) perfil = o.f; // la pregunta dice el perfil: se ofrecen las de al lado
          contestar(o);
        } else {
          fallos = 0;
          respuesta(o.r, o.ver);
        }
        opciones(false);
        return;
      }
      fallos++;
      if (fallos >= 2) { aLinkedin(); return; }
      // Primera vez sin respuesta fija: hasta tres secciones del sitio que hablan de eso.
      cargarIndice().then(function (M) {
        var vistos = {};
        var secciones = buscar(M, texto + ' ').lista.filter(function (r) {
          var k = r.d.pag.u + '#' + r.d.a;
          if (r.d.pag.u === PAGINA_PREGUNTAS || vistos[k]) return false;
          vistos[k] = true;
          return true;
        }).slice(0, 3);
        if (!secciones.length) { aLinkedin(); return; }
        var lista = el('ul', 'pr-secciones');
        secciones.forEach(function (r) {
          var li = el('li');
          li.appendChild(enlace({ t: r.d.o ? r.d.pag.t : r.d.h + TP.en + r.d.pag.t, u: r.d.pag.u + (r.d.a ? '#' + r.d.a : '') }));
          lista.appendChild(li);
        });
        respuesta(banco.textos.noEntendi, null, lista);
      }, aLinkedin);
    }

    // Un enlace de la conversación lleva a otra parte: la ventana se cierra para que se vea a dónde llegó.
    log.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a') : null;
      var dlg = raiz.closest('dialog');
      if (a && dlg && dlg.open && a.target !== '_blank') dlg.close();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var texto = input.value.trim().slice(0, 160);
      if (!texto || !listo) return;
      input.value = '';
      preguntar(texto);
    });

    function preparar() {
      return cargarBanco().then(function () {
        if (!listo) {
          listo = true;
          respuesta(banco.textos.bienvenida, null);
          opciones(false);
          raiz.setAttribute('data-listo', '');
        }
      });
    }
    return { preparar: preparar, primero: function () { return ops.firstChild; } };
  }

  function iniciarAsistente() {
    var abridores = document.querySelectorAll('[data-preguntas-abrir]');
    var dialogo = document.querySelector('[data-preguntas-dialogo]');
    var seccionPagina = document.querySelector('[data-preguntas-seccion]');
    var enPagina = null;
    var enDialogo = null;
    var abridor = null;
    var devolver = true;
    if (seccionPagina) {
      var rp = seccionPagina.querySelector('[data-preguntas]');
      enPagina = iniciarPreguntas(rp);
      rp.hidden = false;
      seccionPagina.hidden = false;
      enPagina.preparar().catch(function () { seccionPagina.hidden = true; });
    }
    if (dialogo && dialogo.showModal) {
      var rd = dialogo.querySelector('[data-preguntas]');
      enDialogo = iniciarPreguntas(rd);
      rd.hidden = false;
      prepararEntrada(dialogo);
      dialogo.addEventListener('close', function () {
        if (devolver && abridor && abridor.focus) abridor.focus();
        devolver = true;
      });
      dialogo.addEventListener('click', function (e) { if (e.target === dialogo) dialogo.close(); });
      dialogo.querySelector('[data-pr-cerrar]').addEventListener('click', function () { dialogo.close(); });
      // Un enlace de la ventana lleva a otra parte: el foco no regresa al botón que la abrió.
      dialogo.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('a') : null;
        if (a && a.target !== '_blank') devolver = false;
      }, true);
    }
    function abrir(desde) {
      if (enPagina) {
        var b = enPagina.primero();
        seccionPagina.scrollIntoView();
        if (b) b.focus();
        return;
      }
      abridor = desde;
      dialogo.showModal();
      entrar(dialogo);
      enDialogo.preparar().then(function () {
        var b = enDialogo.primero();
        if (!b || !dialogo.open) return;
        b.focus({ preventScroll: true });
        // Con zoom alto la ventana no cabe completa: acerca la opción que tiene el foco moviendo solo la ventana, no la página
        var falta = b.getBoundingClientRect().bottom - dialogo.getBoundingClientRect().bottom;
        if (falta > 0) dialogo.scrollTop += falta + 8;
      }, function () {
        dialogo.close();
        window.location.assign(desde.href); // sin banco, la página /preguntas/ tiene todas las respuestas
      });
    }
    cada(abridores, function (a) {
      if (!enPagina && !enDialogo) return; // navegador sin <dialog>: el enlace lleva a /preguntas/
      if (!enPagina) {
        a.setAttribute('role', 'button');
        a.setAttribute('aria-haspopup', 'dialog');
        a.addEventListener('keydown', function (e) {
          if (e.key === ' ') { e.preventDefault(); abrir(a); }
        });
      }
      a.addEventListener('click', function (e) {
        e.preventDefault();
        abrir(a);
      });
      a.addEventListener('pointerenter', function () { cargarBanco().catch(function () {}); });
      a.addEventListener('focus', function () { cargarBanco().catch(function () {}); });
    });
    iniciarFlotante(enDialogo && !enPagina);
  }

  // Botón flotante «Preguntas» (src/asistente.mjs, botonPreguntas). Andrés, 24 de diciembre de 2026: que se vea desde
  // el inicio. Donde cabe en el margen, a un lado de la columna de contenido (pantallas anchas), sale desde que llegas
  // y nunca tapa nada. Donde no cabe, sale en cuanto empiezas a bajar: al llegar taparía el pie de «Trayectoria»
  // (1280 × 720), un caso del Portfolio o «Pausar recomendaciones» (360 × 640); ya en movimiento, nada queda tapado
  // quieto. En páginas cortas sale desde el inicio. Aparece y se va sin animación. Solo donde la ventana funciona: en
  // /preguntas/ el panel ya está en la página.
  function iniciarFlotante(funciona) {
    var fl = document.querySelector('[data-preguntas-flotante]');
    if (!fl || !funciona) return;
    var raiz = document.documentElement;
    var columna = document.querySelector('.site-head .wrap');
    var AL_BAJAR = 80; // px: el primer movimiento, no un rebote
    var pendiente = false;
    var alLado = false;
    // ¿Cabe el botón entero a la derecha del contenido, con 16 px de aire? Se mide sin pintarlo (mismo cuadro).
    function medir() {
      if (!columna) { alLado = false; return; }
      var estaba = fl.hidden;
      fl.hidden = false;
      var b = fl.getBoundingClientRect();
      fl.hidden = estaba;
      var c = columna.getBoundingClientRect();
      var fin = c.right - (parseFloat(window.getComputedStyle(columna).paddingRight) || 0);
      alLado = b.width > 0 && b.left - 16 >= fin;
    }
    function decidir() {
      pendiente = false;
      var corta = raiz.scrollHeight <= window.innerHeight * 1.6;
      var ver = alLado || corta || window.scrollY > AL_BAJAR;
      if (fl.hidden === ver) fl.hidden = !ver;
    }
    window.addEventListener('scroll', function () {
      if (pendiente) return;
      pendiente = true;
      window.requestAnimationFrame(decidir);
    }, { passive: true });
    window.addEventListener('resize', function () { medir(); decidir(); });
    // Con teclado, si el botón tapa algo pequeño recién enfocado, la página sube lo justo para dejarlo a la vista
    // (WCAG 2.4.11). No usa scroll-padding-bottom: las tarjetas altas de la portada ya no cabrían bajo el encabezado.
    document.addEventListener('focusin', function (e) {
      var t = e.target;
      if (fl.hidden || t === fl || !t.getBoundingClientRect) return;
      try { if (!t.matches(':focus-visible')) return; } catch (err) { return; }
      var a = t.getBoundingClientRect();
      var b = fl.getBoundingClientRect();
      if (a.height > window.innerHeight / 3) return; // lo alto nunca queda tapado del todo
      if (a.bottom > b.top - 8 && a.top < b.bottom && a.right > b.left && a.left < b.right) window.scrollBy(0, a.bottom - b.top + 16);
    });
    raiz.classList.add('con-flotante'); // deja aire al final de la página para que el botón no tape el pie
    medir();
    decidir();
  }

  // Índice de cada caso. La sección activa es la última cuyo inicio ya pasó la línea de lectura.
  // Cambia al instante, sin movimiento, y no se anuncia: el lector de pantalla la oye al llegar al índice.
  function iniciarIndice() {
    var enlaces = document.querySelectorAll('[data-indice]');
    var lateral = document.querySelector('.indice-lateral');
    var plegable = document.querySelector('.indice-movil details');
    var actual = document.querySelector('[data-indice-actual]');
    var ids = [];
    cada(enlaces, function (a) {
      var id = a.getAttribute('data-indice');
      if (ids.indexOf(id) < 0) ids.push(id);
    });
    var secciones = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (!secciones.length) return;
    var activo;
    var pendiente = false;

    function marcar() {
      pendiente = false;
      var linea = Math.max(160, window.innerHeight * 0.3);
      var nueva = null;
      for (var i = 0; i < secciones.length; i++) {
        if (secciones[i].getBoundingClientRect().top <= linea) nueva = secciones[i];
      }
      // Al llegar al final, la última sección cuenta aunque su inicio no alcance la línea.
      var raiz = document.documentElement;
      if (nueva && window.innerHeight + window.scrollY >= raiz.scrollHeight - 2) nueva = secciones[secciones.length - 1];
      var id = nueva ? nueva.id : '';
      if (id === activo) return;
      activo = id;
      var texto = '';
      cada(enlaces, function (a) {
        if (a.getAttribute('data-indice') === id) {
          a.setAttribute('aria-current', 'location');
          texto = a.textContent;
        } else {
          a.removeAttribute('aria-current');
        }
      });
      if (actual) actual.textContent = texto;
      // En el índice lateral, el enlace activo siempre queda a la vista, sin mover la página.
      var enLateral = lateral && id ? lateral.querySelector('[data-indice="' + id + '"]') : null;
      if (enLateral && lateral.scrollHeight > lateral.clientHeight) {
        var arriba = enLateral.offsetTop;
        var abajo = arriba + enLateral.offsetHeight;
        if (arriba < lateral.scrollTop || abajo > lateral.scrollTop + lateral.clientHeight) {
          lateral.scrollTop = Math.max(0, arriba - lateral.clientHeight / 3);
        }
      }
    }
    function pedir() {
      if (pendiente) return;
      pendiente = true;
      window.requestAnimationFrame(marcar);
    }
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    marcar();

    if (!plegable) return;
    var resumen = plegable.querySelector('summary');
    // Al elegir una sección, el índice se cierra para dejar ver el contenido.
    plegable.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) plegable.open = false;
    });
    // Escape lo cierra y regresa el foco al botón que lo abrió.
    plegable.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && plegable.open) {
        plegable.open = false;
        resumen.focus();
      }
    });
    // Tocar fuera también lo cierra.
    document.addEventListener('click', function (e) {
      if (plegable.open && !plegable.contains(e.target)) plegable.open = false;
    });
  }

  // Apariencia en el encabezado: un botón con el ícono de la apariencia actual abre un menú con Sistema, Claro y Oscuro.
  // Al abrir, el foco va a la opción elegida; las flechas recorren las opciones; Escape, tocar fuera o salir con Tab lo
  // cierran, y al elegir se cierra y el foco regresa al botón.
  var DESPLAZADO = 120;
  function iniciarApariencia(caja) {
    var abrir = caja.querySelector('.tema-abrir');
    var menu = caja.querySelector('.tema-menu');
    var opciones = Array.prototype.slice.call(caja.querySelectorAll('button[data-valor]'));
    if (!abrir || !menu || !opciones.length) return;
    // En celular, ya bajando por la página, la apariencia se recoge del encabezado (Andrés, 21 de diciembre de 2026:
    // «cuando ya estás scrolleando, ya no es tan relevante cambiar de oscuro a claro»). Aquí solo se marca
    // <html data-desplazado>; la hoja de estilos decide qué se recoge y en qué pantallas.
    var raiz = document.documentElement;
    var pendienteD = false;
    function desplazado() {
      pendienteD = false;
      var abajo = (window.scrollY || window.pageYOffset || 0) > DESPLAZADO;
      if (abajo !== raiz.hasAttribute('data-desplazado')) {
        if (abajo) raiz.setAttribute('data-desplazado', '');
        else raiz.removeAttribute('data-desplazado');
      }
    }
    window.addEventListener('scroll', function () {
      if (pendienteD) return;
      pendienteD = true;
      window.requestAnimationFrame(desplazado);
    }, { passive: true });
    desplazado();
    function marcar(v) {
      opciones.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-valor') === v)); });
      caja.setAttribute('data-actual', v);
    }
    function cerrar(devolverFoco) {
      if (menu.hidden) return;
      menu.hidden = true;
      abrir.setAttribute('aria-expanded', 'false');
      if (devolverFoco) abrir.focus();
    }
    function mostrar() {
      menu.hidden = false;
      abrir.setAttribute('aria-expanded', 'true');
      var elegida = caja.querySelector('button[data-valor][aria-pressed="true"]') || opciones[0];
      elegida.focus();
    }
    marcar(leer());
    abrir.addEventListener('click', function () {
      if (menu.hidden) mostrar();
      else cerrar(false);
    });
    opciones.forEach(function (b, n) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-valor');
        if (!VALORES[v]) return;
        guardar(v);
        cambiarTema(v);
        marcar(v);
        cerrar(true);
      });
      b.addEventListener('keydown', function (e) {
        var paso = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
        if (e.key === 'Home') { e.preventDefault(); opciones[0].focus(); return; }
        if (e.key === 'End') { e.preventDefault(); opciones[opciones.length - 1].focus(); return; }
        if (!paso) return;
        e.preventDefault();
        opciones[(n + paso + opciones.length) % opciones.length].focus();
      });
    });
    caja.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) {
        e.preventDefault();
        cerrar(true);
      }
    });
    caja.addEventListener('focusout', function (e) {
      if (e.relatedTarget && !caja.contains(e.relatedTarget)) cerrar(false);
    });
    document.addEventListener('click', function (e) {
      if (!caja.contains(e.target)) cerrar(false);
    });
    caja.hidden = false;
  }

  // ---------- 10. Notas: filtro por industria ----------
  function iniciarPara(raiz) {
    var opciones = raiz.querySelectorAll('input[name="para"]');
    var cuenta = raiz.querySelector('[data-para-cuenta]');
    // Solo los del sitio: las direcciones del DOF (sidof…/notas/…) también dicen «/notas/» y no se tocan. Tampoco los que ya
    // llevan a una sección ni «Todas las notas», que debe mostrarlas todas.
    var enlaces = [].filter.call(document.querySelectorAll('main a[href*="/notas/"]'), function (a) {
      return a.origin === window.location.origin && !a.hash && !a.closest('.siguiente');
    });
    function enDireccion() { return (/^#para=([a-z]+)$/.exec(window.location.hash) || [])[1] || ''; }
    var pedida = enDireccion();
    function elegida() {
      for (var n = 0; n < opciones.length; n++) if (opciones[n].checked) return opciones[n];
      return null;
    }
    function llevar() {
      // Una nota de una sola industria no trae filtro: solo conserva lo elegido para el regreso a la lista.
      var v = elegida() ? elegida().value : pedida;
      var ancla = v ? '#para=' + v : '';
      enlaces.forEach(function (a) { a.hash = ancla; });
      return ancla;
    }
    function contar() {
      var total = 0;
      raiz.querySelectorAll('[data-para][data-cuenta]').forEach(function (li) { if (li.getClientRects().length) total++; });
      var nombres = cuenta.getAttribute('data-para-cuenta').split('|');
      var para = elegida().value ? ' para ' + elegida().parentNode.textContent.trim() : ' en total';
      cuenta.textContent = total + ' ' + nombres[total === 1 ? 0 : 1] + para;
    }
    // Sin #para= se respeta lo que el navegador haya restaurado al recargar o volver (por ejemplo, en #que-revisar).
    function leer() {
      pedida = enDireccion() || pedida;
      if (pedida) opciones.forEach(function (o) { if (o.value === pedida) o.checked = true; });
      llevar();
      if (elegida() && elegida().value) contar();
    }
    leer();
    // Con «#», abrir la misma página con otra industria no la recarga.
    window.addEventListener('hashchange', function () { if (enDireccion()) leer(); });
    raiz.addEventListener('change', function (e) {
      if (e.target.name !== 'para') return;
      var ancla = llevar();
      // La dirección se puede compartir con la industria elegida. Donde el navegador no deja cambiarla, el filtro sigue igual.
      try { window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search + ancla); } catch (err) { /* sin historial */ }
      contar();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (document.querySelector('[data-indice]')) iniciarIndice();
    var tema = document.querySelector('[data-tema]');
    if (tema) iniciarApariencia(tema);
    var mapa = document.querySelector('[data-mapa]');
    if (mapa) iniciarMapa(mapa);
    var para = document.querySelector('.por-industria');
    if (para) iniciarPara(para);
    var recos = document.querySelector('[data-recos]');
    if (recos) iniciarRecos(recos);
    var datosRutas = document.querySelectorAll('[data-ruta-datos]');
    if (datosRutas.length) iniciarDatosRutas(datosRutas);
    iniciarChips(document.querySelectorAll('[data-chips-mas]'));
    // Al guardar como PDF, el navegador usa el título de la página como nombre del archivo.
    var hoja = document.querySelector('[data-titulo-pdf]');
    if (hoja) {
      var tituloOriginal = document.title;
      window.addEventListener('beforeprint', function () { document.title = hoja.getAttribute('data-titulo-pdf'); });
      window.addEventListener('afterprint', function () { document.title = tituloOriginal; });
    }
    iniciarIdioma();
    iniciarPosicionIdioma();
    iniciarBusqueda();
    iniciarAsistente();
    var imprimir = document.querySelector('[data-imprimir]');
    if (imprimir) {
      imprimir.addEventListener('click', function () { window.print(); });
      imprimir.hidden = false;
    }
    // Al final, con la página ya armada (mapa, botones, índice): si se llegó desde el otro idioma, al mismo punto.
    restaurarPosicion();
  });
})();
