// Único JavaScript del sitio. Se carga como archivo propio (la política de contenido prohíbe scripts en línea).
// 1. Apariencia: Sistema, Claro u Oscuro. Se aplica antes de pintar para evitar el destello.
// 2. Botón de imprimir o guardar como PDF en la página del CV.
// Sin JavaScript el sitio funciona completo: el tema sigue al sistema y los botones no aparecen.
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

  document.addEventListener('DOMContentLoaded', function () {
    var caja = document.querySelector('[data-apariencia]');
    if (caja) {
      var actual = leer();
      var botones = caja.querySelectorAll('button[data-valor]');
      Array.prototype.forEach.call(botones, function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-valor') === actual));
        b.addEventListener('click', function () {
          var v = b.getAttribute('data-valor');
          if (!VALORES[v]) return;
          aplicar(v);
          guardar(v);
          Array.prototype.forEach.call(botones, function (x) {
            x.setAttribute('aria-pressed', String(x === b));
          });
        });
      });
      caja.hidden = false;
    }
    var imprimir = document.querySelector('[data-imprimir]');
    if (imprimir) {
      imprimir.addEventListener('click', function () { window.print(); });
      imprimir.hidden = false;
    }
  });
})();
