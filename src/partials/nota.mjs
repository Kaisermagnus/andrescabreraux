// Cómo se dibuja una nota (src/notas.mjs): los datos que redacta el agente de IA, en la misma forma siempre. Todo texto
// pasa por esc(): una nota no puede meter HTML. El Antes y el Después reusan el boceto del caso de Banxico (.bo-*).
import { esc, cierre } from '../components.mjs';
import { fechaLarga, site } from '../site.mjs';
import { dibujoQR } from '../ilustraciones.mjs';
import { INDUSTRIAS, TIPOS, TOCA, CAMBIOS, FORMAS, ALCANCES, COMUN, POR_CONFIRMAR } from '../notas.mjs';

export const AGENTE = `${site.repo}/blob/main/.claude/agents/notas-regulatorias.md`;

const tag = (tipo) => `<span class="tag ${TIPOS[tipo].clase}">${TIPOS[tipo].nombre}</span>`;

/** Quién la hizo. Va arriba del título, antes de leer nada (Andrés: «no quiero que se crean que son notas mías»). */
export const autoria = (n) => `<p class="n-autoria"><b>Redactada por un <a href="/notas/#agente">agente de IA</a></b> <span aria-hidden="true">·</span> ${n.revisada
  ? `Revisada por ${site.nombre} el <time datetime="${n.revisada}">${fechaLarga(n.revisada)}</time>`
  : `<b data-sin-revisar="${n.slug}">En revisión: ${site.nombre} todavía no la aprueba</b> (versión ${n.version})`}</p>`;

/** Filtro por industria. Son botones de opción y una regla de CSS: funciona sin JavaScript (sitio.js solo lleva la elección de la lista a la nota y escribe cuántos quedan). «cuenta» es su singular y su plural, «nota|notas». */
export function filtro(claves, cuenta) {
  const opcion = (v, texto) => `<label class="para-op"><input type="radio" name="para" value="${v}"${v === '' ? ' checked' : ''}><span>${texto}</span></label>`;
  return `<fieldset class="para"><legend>Elige tu industria</legend><div class="para-ops">${opcion('', 'Todas')}${claves.map((k) => opcion(k, INDUSTRIAS[k])).join('')}</div></fieldset>
    <p class="para-cuenta" role="status" data-para-cuenta="${cuenta}"></p>`;
}

// ---------- Antes y Después ----------
const donde = (n, x) => (x.cita ? `<span class="ad-donde">${esc(n.citas.find((c) => c.id === x.cita).donde)}</span>` : '');
// Lo que se quita es lo que la norma prohíbe: «Obligatorio» junto a algo tachado se leería al revés.
const etiqueta = (x) => (x.cambio === 'quita' ? `<span class="tag ${TIPOS[x.tipo].clase}">Prohibido</span>` : x.tipo ? tag(x.tipo) : '');
const marca = (n, x) => (x.cambio === 'igual' ? '' : `<span class="ad-marca"><b class="ad-cambio">${CAMBIOS[x.cambio]}</b>${etiqueta(x)}${donde(n, x)}</span>`);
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

// ---------- Desde cuándo se exige ----------
const plazo = (r) => (r.tipo === 'obligatorio' ? [r.desde ? 'desde' : 'hasta', r.desde ?? r.hasta] : null);
/** «desde el 3 de diciembre de 2026», «a más tardar el 30 de marzo de 2027», «desde enero de 2028» o «fecha por confirmar». */
function cuando([sentido, fecha]) {
  if (fecha === POR_CONFIRMAR) return 'fecha por confirmar';
  const mes = fecha.length === 7;
  const texto = mes ? fechaLarga(`${fecha}-01`).replace(/^1 de /, '') : fechaLarga(fecha);
  return `${sentido === 'desde' ? 'desde' : 'a más tardar'} ${mes && sentido === 'desde' ? '' : mes ? 'en ' : 'el '}<time datetime="${fecha}">${texto}</time>`;
}
/** «a, b y c»; con coma antes de la «y» si el último ya trae una («sofipos y cooperativas»). */
const enLista = (xs) => xs.join(', ').replace(/, ([^,]*)$/, (_, x) => `${/ y /.test(x) ? ',' : ''} y ${x}`);

/** El filtro solo sirve si los puntos cambian según la industria. verify-notas lo usa para saber qué nota lo lleva. */
export const conFiltro = (n) => new Set(n.revisar.map((r) => [...r.industrias].sort().join())).size > 1;

// ---------- La nota completa ----------
export function cuerpoDeNota(n, { relacionado = null } = {}) {
  const claves = Object.keys(INDUSTRIAS).filter((k) => n.industrias[k]);
  const fuente = (id) => n.fuentes.find((f) => f.id === id);
  const orden = Object.keys(TIPOS);
  const usados = new Set([...n.revisar, ...n.comparaciones.flatMap((c) => c.despues.piezas)].map((x) => x.tipo));
  // Primero lo obligatorio y, dentro, lo que se exige antes; «por confirmar» va al final.
  const llave = (r) => plazo(r)?.[1] ?? '';
  const puntos = [...n.revisar].sort((a, b) => orden.indexOf(a.tipo) - orden.indexOf(b.tipo) || llave(a).localeCompare(llave(b)));
  // Si todo lo obligatorio tiene la misma fecha, se dice una vez; si no, cada punto lleva la suya.
  const plazos = [...new Set(puntos.map(plazo).filter(Boolean).map(cuando))];
  const difieren = conFiltro(n);
  const avisos = [];
  if (plazos.length === 1) avisos.push(plazos[0] === 'fecha por confirmar' ? 'La fecha en que se exige lo obligatorio está por confirmar.' : `Todo lo obligatorio se exige ${plazos[0]}.`);
  if (!difieren && claves.length > 1) avisos.push(`${n.revisar.length === 1 ? 'El punto aplica' : `Los ${n.revisar.length} puntos aplican`} igual a ${enLista(claves.map((k) => INDUSTRIAS[k].toLowerCase()))}.`);
  return `
<div class="wrap">
<article class="nota">
  <a class="back" href="/notas/">Volver a notas</a>
  <p class="n-meta"><span class="tag norma">Regulación</span><time datetime="${n.redactada}">${fechaLarga(n.redactada)}</time></p>
  ${autoria(n)}
  <h1 class="display">${esc(n.titulo)}</h1>
  <p class="dek">${esc(n.bajada)}</p>

  <dl class="n-resumen">
    <div><dt>Qué cambia</dt><dd>${esc(n.resumen.que)}</dd></div>
    <div><dt>A quién obliga</dt><dd>${esc(n.resumen.quien)}</dd></div>
    <div><dt>Desde cuándo</dt>${n.vigencia.map((v) => `<dd><time datetime="${v.fecha}">${fechaLarga(v.fecha)}</time>: ${esc(v.que)}</dd>`).join('')}</div>
  </dl>
  <p class="n-ir"><a href="#que-revisar">Ir a qué revisar en tu sistema</a></p>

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
    ${avisos.length ? `<p class="n-nota">${avisos.join(' ')}</p>` : ''}
    ${difieren ? filtro(claves, 'punto|puntos') : ''}
    <ul class="n-alcance" role="list">
      ${claves.map((k) => `<li data-para="${k}"><b>${INDUSTRIAS[k]}. ${ALCANCES[n.industrias[k].alcance]}.</b> ${esc(n.industrias[k].porque)}</li>`).join('\n      ')}
    </ul>
    <ul class="n-puntos" role="list">
      ${puntos.map((r) => `<li data-cuenta data-para="${r.industrias.join(' ')}"><p class="n-punto-m">${tag(r.tipo)}${plazos.length > 1 && plazo(r) ? `<span class="n-cuando">${cuando(plazo(r)).replace(/^./, (c) => c.toUpperCase())}</span>` : ''}<span class="chip">${TOCA[r.toca]}</span>${donde(n, r)}</p><p class="n-punto-t">${esc(r.t)}</p>${difieren ? `<p class="n-punto-i">${claves.filter((k) => r.industrias.includes(k)).map((k) => INDUSTRIAS[k]).join(' · ')}</p>` : ''}</li>`).join('\n      ')}
    </ul>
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

  ${cierre(`${site.nombre} diseñó el agente de IA que redacta las Notas y aprueba cada una antes de publicarla.`, ['Cómo trabaja el agente de IA', '/notas/#agente'])}
  <p class="tldr" lang="en"><b>In English.</b> ${esc(n.en)}</p>
  <div class="siguiente">
    ${relacionado ? `<a class="btn ghost" href="${esc(relacionado[1])}">${esc(relacionado[0])}</a>` : ''}
    <a class="btn ghost" href="/notas/">Todas las notas</a>
  </div>
</article>
</div>`;
}
