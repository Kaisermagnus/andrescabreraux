import { pend } from '../components.mjs';

const body = `
<div class="wrap">
<article class="nota">
  <a class="back" href="/notas/">Volver a notas</a>
  <p class="n-meta"><span class="tag norma">Regulación</span><time datetime="2026-11-16">16 de noviembre de 2026</time><span class="n-count">A 28 días de la obligatoriedad</span></p>
  <h1 class="display">«Podrá» no es «deberá»</h1>
  <p class="dek">En las Guías de Banxico, obligatorias el 14 de diciembre de 2026, una sola palabra decide si tu pantalla de revisión advierte o hace ruido.</p>

  <section class="n-sec" aria-labelledby="n-dice">
    <h2 id="n-dice">Lo que dice la norma</h2>
    <p class="quote">«podrá señalarse que el nombre no es validado por la Entidad»<small>Guías v1.1, revisión de usuario, p. 25</small></p>
    ${pend('nota-podra-texto', 'El texto completo de la nota vive en «UXR Portfolio». Súbelo para traerlo tal cual.')}
  </section>

  <section class="n-sec" aria-labelledby="n-prio">
    <h2 id="n-prio">Qué haría con la pantalla de revisión</h2>
    <ul class="moscow">
      <li><span class="m must">Must</span><span>Los siete datos de la revisión con su rótulo y la posibilidad de corregir sin reiniciar. Eso sí es «deberá».</span></li>
      <li><span class="m should">Should</span><span>Aviso completo la primera vez que se usa un beneficiario y una marca discreta en las siguientes.</span></li>
      <li><span class="m could">Could</span><span>Mostrar el nombre validado cuando el canal lo devuelve, como Dimo con celular, y reservar el aviso para lo demás.</span></li>
      <li><span class="m wont">Won't</span><span>Un banner rojo en cada revisión «por si acaso».</span></li>
    </ul>
  </section>

  <section class="n-sec" aria-labelledby="n-postura">
    <h2 id="n-postura">Mi postura</h2>
    <div class="postura"><p>Leer la norma con lupa no es tarea solo de legal: «podrá» le devuelve una decisión a producto. Yo la tomaría con cumplimiento en la sala y con datos de cómo se lee esa pantalla, y la documentaría como decisión propia, nunca como requisito.</p></div>
  </section>

  <section class="n-sec" aria-labelledby="n-fuentes">
    <h2 id="n-fuentes">Fuentes</h2>
    ${pend('nota-podra-fuentes', 'Fuentes de la nota con enlace oficial y fecha de verificación.')}
  </section>

  <p class="tldr" lang="en"><b>In English.</b> Banco de México's mobile transfer guidelines are mandatory as of December 14, 2026. On the review screen they say a user-entered payee name “may” be flagged as not validated: permission, not obligation. Flag it on every review and it turns into noise; I show it in full only for new payees.</p>
  <div class="siguiente">
    <a class="btn ghost" href="/portfolio/guias-banxico/">Leer el caso de las Guías de Banxico</a>
    <a class="btn ghost" href="/notas/">Todas las notas</a>
  </div>
</article>
</div>`;

export default () => ({
  path: '/notas/podra-no-es-debera/',
  lectura: true,
  title: '«Podrá» no es «deberá»',
  description: 'Las Guías de Banxico permiten, no obligan, avisar que el nombre del beneficiario no está validado. Qué significa para tu pantalla de revisión.',
  body,
});
