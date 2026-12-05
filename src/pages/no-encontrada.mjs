const body = `
<div class="wrap">
<div class="doc">
  <h1 class="display">Esta página no existe</h1>
  <p class="dek">El enlace puede estar mal escrito o la página cambió de lugar. Nada se perdió de tu lado.</p>
  <div class="btn-row">
    <a class="btn" href="/">Ir al inicio</a>
    <a class="btn ghost" href="/buscar/">Buscar en el sitio</a>
    <a class="btn ghost" href="/portfolio/">Ver el portfolio</a>
  </div>
</div>
</div>`;

export default () => ({
  path: '/404.html',
  title: 'Página no encontrada',
  description: 'La página que buscas no existe.',
  body,
  noindex: true,
  file: '404.html',
});
