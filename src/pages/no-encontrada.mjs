// Página no encontrada. GitHub Pages sirve un solo 404.html para cualquier ruta, en español o en inglés,
// así que la página habla los dos idiomas: cada mitad con su atributo lang (WCAG 3.1.2).
const body = `
<div class="wrap">
<div class="doc no-encontrada">
  <h1 class="display">Esta página no existe <span class="sep" aria-hidden="true">·</span> <span lang="en">This page doesn’t exist</span></h1>
  <p class="dek">El enlace puede estar mal escrito o la página cambió de lugar. Nada se perdió de tu lado.</p>
  <div class="btn-row">
    <a class="btn" href="/">Ir al inicio</a>
    <a class="btn ghost" href="/buscar/">Buscar en el sitio</a>
    <a class="btn ghost" href="/portfolio/">Ver el portfolio</a>
  </div>
  <div lang="en">
    <p class="dek">The link may be mistyped or the page may have moved. Nothing is lost on your side.</p>
    <div class="btn-row">
      <a class="btn" href="/en/" hreflang="en">Go to the English home</a>
      <a class="btn ghost" href="/en/search/" hreflang="en">Search the site</a>
    </div>
  </div>
</div>
</div>`;

export default () => ({
  path: '/404.html',
  title: 'Página no encontrada · Page not found',
  description: 'La página que buscas no existe. The page you are looking for does not exist.',
  body,
  noindex: true,
  bilingue: true,
  file: '404.html',
});
