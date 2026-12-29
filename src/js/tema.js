// La apariencia que eligió la persona, antes que cualquier otra cosa de la página (Andrés, 28 de diciembre de 2026: al
// pasar de una página a otra, la barra de gestos de Android parpadeaba entre claro y gris oscuro).
// Por qué va aparte y antes del <meta name="color-scheme">: Chrome lee esa etiqueta en cuanto aparece y, con el teléfono
// en oscuro, pinta su lienzo (y la barra de abajo) de gris oscuro mientras llegan los estilos. Si la persona eligió
// «Claro», ese aviso es falso y se corrige un instante después: ese ir y venir es el parpadeo. Vale la primera etiqueta
// de la página: la que se escribe aquí manda sobre la de abajo.
// Con «Sistema» no hace nada, y sin JavaScript queda la etiqueta de siempre. Todo lo demás vive en sitio.js.
(function () {
  'use strict';
  var KEY = 'apariencia'; // la misma de sitio.js
  var v = null;
  try { v = window.localStorage.getItem(KEY); } catch (e) { /* almacenamiento bloqueado: manda el sistema */ }
  var tema = v === 'claro' ? 'light' : v === 'oscuro' ? 'dark' : null;
  if (!tema) return;
  document.documentElement.setAttribute('data-theme', tema);
  var meta = document.createElement('meta');
  meta.name = 'color-scheme';
  meta.content = tema;
  document.head.appendChild(meta);
})();
