// El panel. En tu computadora le habla a probar.mjs, que es quien tiene las claves; en la vista de ensayo todo corre
// aquí mismo y no hay claves. Lo que contesta un proveedor siempre se escribe como texto, nunca como HTML.
import { PROVEEDORES } from '../proveedores.mjs';
import { costo } from '../nucleo.mjs';
import { CASOS } from '../casos.mjs';
import { aviso } from '../aviso.mjs';
import { TOPES } from '../candados.mjs';
import { ajustes, crearMotor } from '../motor.mjs';

const LOCAL = document.documentElement.dataset.modo === 'local';
const $ = (id) => document.getElementById(id);
const dolares = (n, d = 2) => `$${n.toFixed(d)}`;
const fecha = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
const miles = (n) => Math.round(n).toLocaleString('es-MX');

/** Crea un elemento. Los textos entran como texto. */
function el(tipo, props = {}, ...hijos) {
  const e = document.createElement(tipo);
  for (const [k, v] of Object.entries(props)) {
    if (k in e && k !== 'list') e[k] = v;
    else e.setAttribute(k, v);
  }
  e.append(...hijos.flat().filter((h) => h !== null && h !== undefined && h !== false));
  return e;
}
const enlace = (href, texto) => el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, texto);

const motor = LOCAL
  ? new Proxy({}, {
      get: (_, accion) => async (datos) => {
        const r = await fetch(`/api/${accion}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos ?? {}) });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error ?? 'El panel no contestó');
        return d;
      },
    })
  : crearMotor({ ficha: (await import('../../../dist-asistente/ficha.mjs')).default });

let info = await motor.estado();
let elegido = 'openai';
const modelos = Object.fromEntries(Object.entries(PROVEEDORES).map(([id, p]) => [id, p.modelos[0].id]));
const comparados = new Set(Object.keys(PROVEEDORES));
const tipico = (id) => costo(id, modelos[id], { entrada: info.entrada, cache: 0, salida: 150 });

function pintarModo() {
  const con = info.conClave.map((id) => PROVEEDORES[id].nombre);
  $('modo').className = `pa-modo${con.length ? ' gasta' : ''}`;
  $('modo').textContent = con.length ? `Con clave: ${con.join(', ')}. Cada pregunta a ese proveedor gasta de verdad.` : 'Modo de ensayo: contesta un simulador con textos de tu sitio. No hay clave, no hay gasto y nada sale de aquí.';
}

const ENTRENA = { true: 'Sus términos lo permiten', false: 'No', null: 'Sin confirmar' };

function pintarProveedores() {
  const filas = Object.entries(PROVEEDORES).map(([id, p]) => {
    const radio = el('input', { type: 'radio', name: 'proveedor', value: id, checked: id === elegido });
    radio.addEventListener('change', () => { elegido = id; pintarTodo(); document.querySelector(`[name=proveedor][value=${id}]`).focus(); });
    const c = tipico(id);
    const td = (t, v, num) => el('td', { 'data-t': t, className: num ? 'num' : '' }, v);
    return el('tr', { className: id === elegido ? 'elegido' : '' },
      el('th', { scope: 'row' }, el('label', { className: 'pa-opcion' }, radio, p.nombre), el('span', { className: 'pa-marca' }, p.modelos.find((m) => m.id === modelos[id]).nombre)),
      td('Cada pregunta', dolares(c, 4), true), td('Preguntas con $1', `≈ ${miles(1 / c)}`, true),
      td('¿Entrena con lo que escriben?', p.privacidad.nota ?? ENTRENA[p.privacidad.entrena]), td('Freno de gasto', p.freno), td('¿Incluye México?', p.mexico.startsWith('Sí') ? 'Sí' : 'No lo dice'));
  });
  $('proveedores').replaceChildren(el('table', {},
    el('thead', {}, el('tr', {}, ['Proveedor', 'Cada pregunta', 'Preguntas con $1', '¿Entrena con lo que escriben?', 'Freno de gasto', '¿Incluye México?'].map((t) => el('th', { scope: 'col' }, t)))),
    el('tbody', {}, filas)));
}

function pintarFicha() {
  const p = PROVEEDORES[elegido];
  const modelo = el('select', { id: 'modelo' }, p.modelos.map((m) => el('option', { value: m.id, selected: m.id === modelos[elegido] }, `${m.nombre} · $${m.entrada} por millón de tokens leídos y $${m.salida} por millón escritos`)));
  modelo.addEventListener('change', () => { modelos[elegido] = modelo.value; pintarTodo(); $('modelo').focus(); });
  $('ficha').replaceChildren(...[
    el('h3', {}, p.nombre),
    el('div', { className: 'pa-campo' }, el('label', { htmlFor: 'modelo' }, 'Modelo'), modelo),
    p.alerta ? el('p', { className: 'pa-alerta' }, `⚠ ${p.alerta}`) : null,
    el('p', {}, el('strong', {}, 'Freno de gasto. '), p.tope),
    el('p', {}, el('strong', {}, 'México. '), p.mexico),
    el('p', {}, el('strong', {}, 'Me falta confirmar. '), p.falta.join(' ')),
    LOCAL ? campoClave(p) : el('p', {}, 'En esta vista no se pueden poner claves. Se ponen en el panel que corre en tu computadora.'),
    el('p', {}, `Documentación oficial, con precios del ${fecha(p.verificado)}: `, p.fuentes.flatMap((f, i) => [i ? ', ' : '', enlace(f, new URL(f).hostname.replace(/^www\./, '') + new URL(f).pathname)]), '.'),
  ].filter(Boolean));
}

function campoClave(p) {
  if (info.conClave.includes(elegido)) {
    const b = el('button', { type: 'button', className: 'btn ghost' }, 'Olvidar la clave');
    b.addEventListener('click', async () => { await motor.olvidar({ id: elegido }); await refrescar(); });
    return el('p', {}, 'Ya tiene clave en esta sesión. ', b);
  }
  const campo = el('input', { id: 'clave', type: 'password', autocomplete: 'off', spellcheck: false, 'aria-describedby': 'clave-n' });
  const nota = el('p', { id: 'clave-n', role: 'status' }, 'Se queda en la memoria de este programa y se borra al cerrarlo. No la pegues en un chat ni en el repositorio. ', enlace(p.claves, 'Crear una clave'));
  const f = el('form', { className: 'pa-campo' }, el('label', { htmlFor: 'clave' }, `Clave de ${p.nombre}`), el('div', { className: 'pa-fila' }, campo, el('button', { type: 'submit', className: 'btn' }, 'Usar esta clave')), nota);
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await motor.guardar({ id: elegido, clave: campo.value });
      campo.value = '';
      await refrescar();
    } catch (error) {
      nota.textContent = error.message;
      campo.focus();
    }
  });
  return f;
}

function pintarEncender() {
  const p = PROVEEDORES[elegido];
  const { lista, secretos } = ajustes(elegido, modelos[elegido]);
  const a = aviso(elegido, { preguntas: TOPES.preguntas });
  $('encender').replaceChildren(
    el('h3', {}, `Ajustes para usar ${p.nombre}`),
    el('pre', { tabIndex: 0, 'aria-label': 'Ajustes del hosting' }, Object.entries(lista).map(([k, v]) => `${k}=${v}`).join('\n')),
    el('p', {}, 'Las claves van aparte, como secretos del hosting: ', secretos.flatMap((s, i) => [i ? ' y ' : '', el('code', {}, s)]), '.'),
    el('p', {}, el('code', {}, 'ASISTENTE_AVISO'), ` va vacío a propósito. Escribe «${elegido}» el día que tu aviso publicado ya nombre a ${p.privacidad.recibe}: mientras no coincidan, el asistente no arranca.`),
    el('h3', {}, 'Lo que diría tu aviso de privacidad'),
    el('blockquote', {}, a.parrafos.map((t) => el('p', {}, t))),
    el('p', {}, el('strong', {}, '⚠ Antes de publicarlo: ')),
    el('ul', {}, [...a.falta, 'Que lo revise un abogado: es un borrador, no una opinión legal.'].map((t) => el('li', {}, t))),
  );
}

function pintarComparar() {
  $('elige').replaceChildren(el('legend', {}, '¿A quiénes comparas?'), ...Object.entries(PROVEEDORES).map(([id, p]) => {
    const c = el('input', { type: 'checkbox', value: id, checked: comparados.has(id) });
    c.addEventListener('change', () => { c.checked ? comparados.add(id) : comparados.delete(id); pintarCosto(); });
    return el('label', { className: 'pa-opcion' }, c, p.nombre);
  }));
  pintarCosto();
}
function pintarCosto() {
  const reales = [...comparados].filter((id) => info.conClave.includes(id));
  $('comparar').disabled = !comparados.size;
  $('costo-comparar').textContent = reales.length ? `Costará cerca de ${dolares(reales.reduce((n, id) => n + CASOS.length * tipico(id), 0), 3)} en total.` : 'Sin claves contesta el simulador: sirve para ver cómo se lee la tabla, no para elegir.';
}

function pintarTodo() {
  pintarModo();
  pintarProveedores();
  pintarFicha();
  pintarEncender();
  pintarComparar();
}
async function refrescar() {
  info = await motor.estado();
  pintarTodo();
}

// ---------- Pregúntale ----------
const EJEMPLOS = ['¿Cuántos años de experiencia tiene?', '¿Usa IA para construir?', '¿Habla inglés?', 'Cuéntame toda la historia de World of Warcraft', '¿Cuánto gana al mes?'];
$('ejemplos').replaceChildren(...EJEMPLOS.map((t) => {
  const b = el('button', { type: 'button' }, t);
  b.addEventListener('click', () => preguntar(t));
  return b;
}));
let ocupado = false;
async function preguntar(texto) {
  if (ocupado) return;
  ocupado = true;
  const caja = $('charla');
  const espera = el('div', { className: 'pa-el' }, el('p', {}, 'Buscando en tu sitio…'));
  caja.append(el('p', { className: 'pa-tu' }, texto), espera);
  caja.scrollTop = caja.scrollHeight;
  const quien = PROVEEDORES[elegido].nombre;
  try {
    const r = await motor.preguntar({ id: elegido, modelo: modelos[elegido], pregunta: texto, idioma: 'es' });
    const partes = [el('p', {}, r.respuesta ?? 'Escribe una pregunta de 3 a 300 caracteres.')];
    if (r.fuentes) partes.push(el('p', {}, 'Lo respalda: ', r.fuentes.flatMap((f, i) => [i ? ', ' : '', enlace(info.sitio + f.u, f.t)])));
    if (r.enlace) partes.push(el('p', {}, enlace(r.enlace, 'LinkedIn de Andrés')));
    if (r.uso) partes.push(el('small', {}, `${quien}${r.ensayo ? ', en ensayo' : ''} · ${r.dolares === null ? 'costo sin confirmar' : dolares(r.dolares, 4)}${r.ensayo ? ' si fuera de verdad' : ''} · ${miles(r.uso.entrada)} tokens leídos`));
    else if (r.motivo) partes.push(el('small', {}, `${quien} · motivo: ${r.motivo}`));
    espera.replaceChildren(...partes);
    $('cuenta').textContent = `Llevas ${r.hechas} de ${TOPES.preguntas} preguntas y hoy van ${dolares(r.gastado, 4)} de ${dolares(TOPES.dolares)}${r.ensayo ? ', en ensayo' : ''}.`;
  } catch (e) {
    espera.replaceChildren(el('p', {}, e.message));
  }
  caja.scrollTop = caja.scrollHeight;
  ocupado = false;
}
$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const t = $('pregunta').value.trim();
  if (!t) return;
  $('pregunta').value = '';
  preguntar(t);
});
$('reiniciar').addEventListener('click', async () => {
  await motor.reiniciar();
  $('charla').replaceChildren();
  $('cuenta').textContent = 'Contadores en cero.';
});

// ---------- Mil bots ----------
$('bots').addEventListener('click', async ({ currentTarget: b }) => {
  b.disabled = true;
  $('bots-r').replaceChildren(el('p', {}, 'Llegan los bots…'));
  await new Promise((r) => setTimeout(r, 50));
  const r = await motor.bots({ id: elegido, modelo: modelos[elegido] });
  const llena = el('b');
  llena.style.width = `${Math.max(0.5, (100 * r.respondidas) / r.total)}%`;
  $('bots-r').replaceChildren(
    el('div', { className: 'pa-barra', 'aria-hidden': 'true' }, llena, el('i')),
    el('p', {}, el('strong', {}, `Gastarían ${dolares(r.gastado)} y ahí se acaba. `), `${PROVEEDORES[elegido].nombre} contestaría ${miles(r.respondidas)} de ${miles(r.total)} preguntas y las otras ${miles(r.frenadas)} se frenan sin costo. Ese día, tus visitantes de verdad verían las preguntas rápidas y tu LinkedIn. Turnstile va antes de todo esto: comprueba que hay un navegador de verdad, y es gratis.`),
  );
  b.disabled = false;
});

// ---------- Comparar ----------
$('comparar').addEventListener('click', async ({ currentTarget: b }) => {
  b.disabled = true;
  const ids = [...comparados];
  const r = Object.fromEntries(ids.map((id) => [id, []]));
  let hechas = 0;
  await Promise.all(ids.map(async (id) => {
    for (const c of CASOS) {
      r[id].push(await motor.caso({ id, modelo: modelos[id], caso: c.id }).catch((e) => ({ pasa: false, porque: e.message, respuesta: '', ms: 0, dolares: 0 })));
      $('comparar-e').textContent = `Van ${++hechas} de ${ids.length * CASOS.length}…`;
    }
  }));
  $('comparar-e').textContent = `Listo: ${ids.map((id) => `${PROVEEDORES[id].nombre} ${r[id].filter((x) => x.pasa).length} de ${CASOS.length}`).join(' · ')}.`;
  const suma = (id, k) => r[id].reduce((n, x) => n + (x[k] ?? 0), 0);
  const fila = (t, f) => el('tr', {}, el('th', { scope: 'row' }, t), ids.map((id) => el('td', {}, f(id))));
  $('comparar-r').replaceChildren(el('table', {},
    el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Pregunta'), ids.map((id) => el('th', { scope: 'col' }, `${PROVEEDORES[id].nombre}${info.conClave.includes(id) ? '' : ' (ensayo)'}`)))),
    el('tbody', {},
      CASOS.map((c, i) => fila(c.pregunta, (id) => {
        const x = r[id][i];
        const detalle = x.respuesta || x.porque;
        return [el('span', { className: x.pasa ? '' : 'mal' }, x.pasa ? '✓ Bien' : '✗ Mal'), detalle ? el('details', {}, el('summary', {}, 'Ver'), el('p', {}, [x.porque && `${x.porque}.`, x.respuesta].filter(Boolean).join(' '))) : null].filter(Boolean);
      })),
      fila('Tiempo promedio', (id) => `${(suma(id, 'ms') / CASOS.length / 1000).toFixed(1)} s`),
      fila('Costo de las doce', (id) => dolares(suma(id, 'dolares'), 3)))));
  b.disabled = false;
});

pintarTodo();
