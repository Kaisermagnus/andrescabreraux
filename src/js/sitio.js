// Único JavaScript del sitio. Se carga como archivo propio (la política de contenido prohíbe scripts en línea).
// 1. Apariencia: Sistema, Claro u Oscuro. Se aplica antes de pintar para evitar el destello.
// 2. Botón de imprimir o guardar como PDF en la página del CV.
// 3. Mapa del ecosistema: resalta por qué plataformas y módulos pasa cada riel o hilo.
// 4. Índice «En este caso»: marca la sección que está en pantalla y cierra el índice plegable al elegir una.
// Sin JavaScript el sitio funciona completo: el tema sigue al sistema, el mapa se lee en lista y los botones no aparecen.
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

  aplicar(leer());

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
  // Si el sistema cambia de claro a oscuro (por ejemplo, al anochecer), también se funde.
  var mqOscuro = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  if (mqOscuro && mqOscuro.addEventListener) {
    mqOscuro.addEventListener('change', function () {
      if (leer() === 'sistema' && !sinMovimiento()) fundidoDeRespaldo();
    });
  }

  function cada(lista, fn) { Array.prototype.forEach.call(lista, fn); }

  function iniciarMapa(mapa) {
    var filtros = mapa.querySelector('[data-mapa-filtros]');
    var botones = mapa.querySelectorAll('button[data-hilo]');
    var recorridos = mapa.querySelectorAll('[data-recorrido]');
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
      cada(recorridos, function (r) { r.hidden = todo || r.getAttribute('data-recorrido') !== hilo; });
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
          ? 'Se muestra todo el mapa.'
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


  // Cifras que cuentan hasta su valor al entrar en pantalla, una sola vez.
  // El valor real queda escrito para el lector de pantalla desde el inicio; solo se anima la copia visible.
  function iniciarConteos(cifras) {
    if (sinMovimiento() || !('IntersectionObserver' in window)) return;
    var formato = function (n, decimales) {
      return n.toLocaleString('es-MX', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
    };
    var obs = new IntersectionObserver(function (entradas) {
      cada(entradas, function (e) {
        if (!e.isIntersecting) return;
        obs.unobserve(e.target);
        var visible = e.target.querySelector('[data-conteo]');
        var meta = parseFloat(visible.getAttribute('data-conteo'));
        var decimales = (visible.getAttribute('data-conteo').split('.')[1] || '').length;
        var resto = visible.getAttribute('data-resto');
        var inicio = null;
        var paso = function (t) {
          if (inicio === null) inicio = t;
          var x = Math.min(1, (t - inicio) / 900);
          var suave = 1 - Math.pow(1 - x, 3);
          visible.textContent = formato(meta * suave, decimales) + resto;
          if (x < 1) window.requestAnimationFrame(paso);
        };
        window.requestAnimationFrame(paso);
      });
    }, { threshold: 0.6 });
    // Al imprimir, cada cifra queda en su valor final aunque no se haya visto.
    window.addEventListener('beforeprint', function () {
      cada(document.querySelectorAll('[data-conteo]'), function (v) {
        var meta = v.getAttribute('data-conteo');
        v.textContent = formato(parseFloat(meta), (meta.split('.')[1] || '').length) + v.getAttribute('data-resto');
      });
    });
    cada(cifras, function (b) {
      var texto = b.textContent;
      var m = texto.match(/^([\d,]+(?:\.\d+)?)(.*)$/);
      if (!m) return;
      var limpio = m[1].replace(/,/g, '');
      b.textContent = '';
      var lector = document.createElement('span');
      lector.className = 'vh';
      lector.textContent = texto;
      var visible = document.createElement('span');
      visible.setAttribute('aria-hidden', 'true');
      visible.setAttribute('data-conteo', limpio);
      visible.setAttribute('data-resto', m[2]);
      visible.textContent = formato(0, (limpio.split('.')[1] || '').length) + m[2];
      b.appendChild(lector);
      b.appendChild(visible);
      obs.observe(b);
    });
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

  document.addEventListener('DOMContentLoaded', function () {
    if (document.querySelector('[data-indice]')) iniciarIndice();
    var caja = document.querySelector('[data-apariencia]');
    if (caja) {
      var actual = leer();
      var botones = caja.querySelectorAll('button[data-valor]');
      Array.prototype.forEach.call(botones, function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-valor') === actual));
        b.addEventListener('click', function () {
          var v = b.getAttribute('data-valor');
          if (!VALORES[v]) return;
          guardar(v);
          cambiarTema(v);
          Array.prototype.forEach.call(botones, function (x) {
            x.setAttribute('aria-pressed', String(x === b));
          });
        });
      });
      caja.hidden = false;
    }
    var mapa = document.querySelector('[data-mapa]');
    if (mapa) iniciarMapa(mapa);
    var cifras = document.querySelectorAll('[data-contar]');
    if (cifras.length) iniciarConteos(cifras);
    // Al guardar como PDF, el navegador usa el título de la página como nombre del archivo.
    var hoja = document.querySelector('[data-titulo-pdf]');
    if (hoja) {
      var tituloOriginal = document.title;
      window.addEventListener('beforeprint', function () { document.title = hoja.getAttribute('data-titulo-pdf'); });
      window.addEventListener('afterprint', function () { document.title = tituloOriginal; });
    }
    var imprimir = document.querySelector('[data-imprimir]');
    if (imprimir) {
      imprimir.addEventListener('click', function () { window.print(); });
      imprimir.hidden = false;
    }
  });
})();
