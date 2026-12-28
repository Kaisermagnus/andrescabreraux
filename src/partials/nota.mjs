// Cómo se dibuja una nota (src/notas.mjs): los datos que redacta el agente de IA, en la misma forma siempre. Todo texto
// pasa por esc(): una nota no puede meter HTML. El Antes y el Después reusan el boceto del caso de Banxico (.bo-*).
import { esc } from '../components.mjs';
import { fechaLarga, site } from '../site.mjs';
import { dibujoQR } from '../ilustraciones.mjs';
import { INDUSTRIAS, TIPOS, TOCA, CAMBIOS, FORMAS, ALCANCES, COMUN } from '../notas.mjs';

export const AGENTE = `${site.repo}/blob/main/.claude/agents/notas-regulatorias.md`;

const tag = (tipo) => `<span class="tag ${TIPOS[tipo].clase}">${TIPOS[tipo].nombre}</span>`;

/** Quién la hizo. Va junto a la fecha, antes de leer nada (Andrés: «no quiero que se crean que son notas mías»). */
export const autoria = (n) => `<p class="n-autoria">Redactada por un agente de IA <span aria-hidden="true">·</span> ${n.revisada
  ? `Revisada por ${site.nombre} el <time datetime="${n.revisada}">${fechaLarga(n.revisada)}</time>`
  : `<b data-sin-revisar="${n.slug}">En revisión: ${site.nombre} todavía no la aprueba</b>`}</p>`;

/** Filtro por industria. Son botones de opción y una regla de CSS: funciona sin JavaScript (sitio.js solo recuerda la elección al pasar de la lista a la nota). */
export function filtro(claves, leyenda) {
  const opcion = (v, texto) => `<label class="para-op"><input type="radio" name="para" value="${v}"${v === '' ? ' checked' : ''}><span>${texto}</span></label>`;
  return `<fieldset class="para"><legend>${leyenda}</legend><div class="para-ops">${opcion('', 'Todas')}${claves.map((k) => opcion(k, INDUSTRIAS[k])).join('')}</div></fieldset>`;
}

// ---------- Antes y Después ----------
const donde = (n, x) => (x.cita ? `<span class="ad-donde">${esc(n.citas.find((c) => c.id === x.cita).donde)}</span>` : '');
const marca = (n, x) => (x.cambio === 'igual' ? '' : `<span class="ad-marca"><b class="ad-cambio">${CAMBIOS[x.cambio]}</b>${x.tipo ? tag(x.tipo) : ''}${donde(n, x)}</span>`);
const clase = (x) => ` class="ad-${x.cambio}${x.tipo ? ` de-${TIPOS[x.tipo].clase}` : ''}"`;

const PIEZAS = {
  flujo: (n, ps) => `<ol class="ad-flujo" role="list">${ps.map((x) => `<li${clase(x)}><p class="ad-t">${esc(x.t)}</p>${x.d ? `<p class="ad-d">${esc(x.d)}</p>` : ''}${marca(n, x)}</li>`).join('')}</ol>`,
  datos: (n, ps) => `<ul class="ad-datos" role="list">${ps.map((x) => `<li${clase(x)}><p class="ad-campo"><code>${esc(x.campo)}</code>${x.valor ? ` <span class="ad-valor">${esc(x.valor)}</span>` : ''}</p>${x.d ? `<p class="ad-d">${esc(x.d)}</p>` : ''}${marca(n, x)}</li>`).join('')}</ul>`,
  pantalla: (n, ps) => `<div class="bo-lam"><div class="bo-tel"><span class="bo-isla" aria-hidden="true"></span><ul class="ad-pantalla" role="list">${ps.map((x) => `<li${clase(x)}>${x.boton
    ? `<span class="bo-btn${x.boton === 'principal' ? ' pri' : ''}">${esc(x.v)}</span>`
    : x.qr ? `${dibujoQR()}<span class="ad-v">${esc(x.v)}</span>` : `${x.k ? `<span class="bo-k">${esc(x.k)}</span>` : ''}<span class="${x.grande ? 'bo-monto' : 'ad-v'}">${esc(x.v)}</span>`}${marca(n, x)}</li>`).join('')}</ul></div></div>`,
};

function comparacion(n, c, i) {
  const lado = (k, titulo, sub) => `<div class="ad-lado ad-${k}"><h4>${titulo}</h4><p class="ad-sub">${sub}</p>${PIEZAS[c.forma](n, c[k].piezas)}</div>`;
  const origen = c.antes.origen === 'norma'
    ? `Lo que pedía la norma anterior: ${esc(n.fuentes.find((f) => f.id === c.antes.fuente).titulo)}`
    : `${COMUN[c.forma]} (ejemplo ilustrativo)${c.antes.frase ? `. ${esc(c.antes.frase)}` : ''}`;
  return `<div class="ad" id="cambio-${i + 1}">
      <h3><span class="ad-forma">${FORMAS[c.forma]}</span>${esc(c.titulo)}</h3>
      <div class="ad-lados">
        ${lado('antes', 'Antes', origen)}
        ${lado('despues', 'Después', esc(c.despues.frase))}
      </div>
    </div>`;
}

// ---------- La nota completa ----------
export function cuerpoDeNota(n, { relacionado = null } = {}) {
  const claves = Object.keys(INDUSTRIAS).filter((k) => n.industrias[k]);
  const fuente = (id) => n.fuentes.find((f) => f.id === id);
  const orden = Object.keys(TIPOS);
  const usados = new Set([...n.revisar, ...n.comparaciones.flatMap((c) => c.despues.piezas)].map((x) => x.tipo));
  const puntos = [...n.revisar].sort((a, b) => orden.indexOf(a.tipo) - orden.indexOf(b.tipo));
  return `
<div class="wrap">
<article class="nota">
  <a class="back" href="/notas/">Volver a notas</a>
  <p class="n-meta"><span class="tag norma">Regulación</span><time datetime="${n.redactada}">${fechaLarga(n.redactada)}</time></p>
  <h1 class="display">${esc(n.titulo)}</h1>
  <p class="dek">${esc(n.bajada)}</p>
  ${autoria(n)}

  <dl class="n-resumen">
    <div><dt>Qué cambia</dt><dd>${esc(n.resumen.que)}</dd></div>
    <div><dt>A quién obliga</dt><dd>${esc(n.resumen.quien)}</dd></div>
    <div><dt>Desde cuándo</dt>${n.vigencia.map((v) => `<dd><time datetime="${v.fecha}">${fechaLarga(v.fecha)}</time>: ${esc(v.que)}</dd>`).join('')}</div>
  </dl>

  <section class="n-sec" aria-labelledby="n-dice" id="norma">
    <h2 id="n-dice">Lo que dice la norma</h2>
    ${n.citas.filter((c) => c.destacada).map((c) => `<blockquote class="quote">«${esc(c.texto)}»<small>${esc(c.donde)}. ${esc(fuente(c.fuente).corto ?? fuente(c.fuente).titulo)}</small></blockquote>`).join('\n    ')}
    ${n.explica ? `<p>${esc(n.explica)}</p>` : ''}
  </section>

  <section class="n-sec n-ancha" aria-labelledby="n-antes" id="antes-y-despues">
    <h2 id="n-antes">Antes y después</h2>
    <dl class="n-tipos">${orden.filter((k) => usados.has(k)).map((k) => `<div><dt>${tag(k)}</dt><dd>${TIPOS[k].que}</dd></div>`).join('')}</dl>
    ${n.comparaciones.map((c, i) => comparacion(n, c, i)).join('\n    ')}
  </section>

  <section class="n-sec por-industria" aria-labelledby="n-revisar" id="que-revisar">
    <h2 id="n-revisar">Qué revisar en tu sistema</h2>
    <p class="n-nota">Es una lista para platicarla con tu área de cumplimiento, no una asesoría legal.</p>
    ${claves.length > 1 ? filtro(claves, '¿A qué se dedica tu negocio?') : ''}
    <ul class="n-alcance" role="list">
      ${claves.map((k) => `<li data-para="${k}"><b>${INDUSTRIAS[k]}. ${ALCANCES[n.industrias[k].alcance]}.</b> ${esc(n.industrias[k].porque)}</li>`).join('\n      ')}
    </ul>
    <ul class="n-puntos" role="list">
      ${puntos.map((r) => `<li data-cuenta data-para="${r.industrias.join(' ')}"><p class="n-punto-m">${tag(r.tipo)}<span class="chip">${TOCA[r.toca]}</span>${donde(n, r)}</p><p class="n-punto-t">${esc(r.t)}</p>${claves.length > 1 ? `<p class="n-punto-i">${claves.filter((k) => r.industrias.includes(k)).map((k) => INDUSTRIAS[k]).join(' · ')}</p>` : ''}</li>`).join('\n      ')}
    </ul>
    <p class="vh" role="status" data-para-cuenta="punto que revisar|puntos que revisar"></p>
  </section>

  <section class="n-sec" aria-labelledby="n-fuentes" id="fuentes">
    <h2 id="n-fuentes">Fuentes</h2>
    <ul class="fuentes">
      ${n.fuentes.map((f) => `<li><a href="${esc(f.url)}">${esc(f.titulo)}</a>. Consultada el ${fechaLarga(n.verificada)}.</li>`).join('\n      ')}
    </ul>
    <details class="n-citas">
      <summary>Ver las ${n.citas.length} citas textuales de esta nota</summary>
      <ol>
        ${n.citas.map((c) => `<li>«${esc(c.texto)}» <span class="ad-donde">${esc(c.donde)}. ${esc(fuente(c.fuente).corto ?? fuente(c.fuente).titulo)}</span></li>`).join('\n        ')}
      </ol>
    </details>
    <p class="aviso">Esta nota es informativa y no es asesoría legal. Confirma con tu área de cumplimiento qué le aplica a tu negocio. Si algo no coincide, vale lo que dice el texto oficial.</p>
  </section>

  <p class="tldr" lang="en"><b>In English.</b> ${esc(n.en)}</p>
  <div class="siguiente">
    ${relacionado ? `<a class="btn ghost" href="${relacionado[1]}">${relacionado[0]}</a>` : ''}
    <a class="btn ghost" href="/notas/">Todas las notas</a>
  </div>
</article>
</div>`;
}
