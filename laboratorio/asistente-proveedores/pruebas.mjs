// Pruebas del módulo. No usan claves ni internet: los proveedores son de mentira (simulador.mjs).
//   node --test laboratorio/asistente-proveedores/pruebas.mjs
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROVEEDORES } from './proveedores.mjs';
import { FORMATOS } from './formatos.mjs';
import { LIMITES, atender, configuracion, costo, costoMaximo, preguntar } from './nucleo.mjs';
import { MAXIMOS, TURNSTILE, conexion, hoy } from './candados.mjs';
import { cifrasDe, interpretar, sinDatosDelicados } from './instrucciones.mjs';
import { RESPUESTAS } from './respuestas.mjs';
import { pedirSimulado } from './simulador.mjs';
import { CASOS, calificar } from './casos.mjs';
import { aviso } from './aviso.mjs';
import { fichaDe } from './generar.mjs';
import { ajustes, crearMotor } from './motor.mjs';
import { contador as contadorNetlify } from './hospedaje/netlify/contador.mjs';

const secciones = [
  { id: 'S1', titulo: 'Sobre mí', u: 'sobre-mi/', texto: 'Andrés vive en Guadalajara. Tiene más de 17 años en tecnología y 7 en UX. Diseña pagos y servicios financieros.' },
  { id: 'S2', titulo: 'Portfolio', u: 'portfolio/', texto: 'Casos de cobro con tarjeta y transferencias.' },
];
const FICHA = { sitio: 'https://kaisermagnus.github.io/andrescabreraux/', linkedin: 'https://www.linkedin.com/in/andrescabrerauxr', secciones, cifras: cifrasDe(secciones) };
const ORIGEN = 'https://kaisermagnus.github.io';
const claveDe = (id) => `clave-de-prueba-${id}`;
const entorno = (id = 'openai', otros = {}) => ({
  ASISTENTE_ENCENDIDO: 'si', ASISTENTE_PROVEEDOR: id, ASISTENTE_AVISO: id, ASISTENTE_ORIGEN: ORIGEN, ASISTENTE_ANTIBOTS: 'no', [PROVEEDORES[id].secreto]: claveDe(id), ...otros,
});
const contadorNuevo = () => {
  const m = new Map();
  return { m, sumar: async (k, n) => { m.set(k, (m.get(k) ?? 0) + n); return m.get(k); } };
};
const peticion = (cuerpo, { origen = ORIGEN, metodo = 'POST' } = {}) => new Request('https://asistente.example/', {
  method: metodo, headers: { 'Content-Type': 'application/json', ...(origen && { Origin: origen }) }, ...(metodo === 'POST' && { body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo) }),
});
/** Una consulta completa, como la haría el sitio. Devuelve lo que vio el visitante, lo que salió y lo que se registró. */
async function consulta(cuerpo, { env = entorno(), contador = contadorNuevo(), ip = '203.0.113.7', pedir = pedirSimulado, ...o } = {}) {
  const salidas = [];
  const registro = [];
  const r = await atender(peticion(cuerpo, o), { env, ficha: FICHA, contador, ip, registrar: (l) => registro.push(l), pedir: (u, i) => { salidas.push([u, i]); return pedir(u, i); } });
  const texto = await r.text();
  return { http: r.status, cabeceras: r.headers, texto, datos: texto ? JSON.parse(texto) : null, salidas, registro: registro.join('\n'), contador };
}
const falla = (estado, cuerpo) => async () => new Response(JSON.stringify(cuerpo), { status: estado });
const P = '¿En qué ciudad vive Andrés?';

test('no arranca con un ajuste a medias', () => {
  const motivo = (cambios) => configuracion({ ...entorno(), ...cambios }).motivo;
  assert.equal(configuracion({}).motivo, 'apagado');
  assert.equal(configuracion(undefined).motivo, 'apagado');
  assert.equal(motivo({ ASISTENTE_ENCENDIDO: 'true' }), 'apagado');
  assert.equal(motivo({ ASISTENTE_PROVEEDOR: '' }), 'sin-proveedor');
  assert.equal(motivo({ ASISTENTE_PROVEEDOR: 'constructor' }), 'proveedor-desconocido');
  assert.equal(motivo({ ASISTENTE_MODELO: 'otro' }), 'modelo-desconocido');
  assert.equal(motivo({ ASISTENTE_AVISO: 'gemini' }), 'aviso-nombra-a-otro');
  assert.equal(motivo({ ASISTENTE_ORIGEN: '*' }), 'falta-origen');
  assert.equal(motivo({ CLAVE_OPENAI: ' ' }), 'falta-clave');
  assert.equal(motivo({ CLAVE_OPENAI: '', OPENAI_API_KEY: 'puesta-por-el-hosting' }), 'falta-clave');
  assert.equal(motivo({ ASISTENTE_ANTIBOTS: '' }), 'falta-decidir-antibots');
  assert.equal(motivo({ ASISTENTE_ANTIBOTS: 'turnstile' }), 'falta-clave-antibots');
  for (const v of ['0', '-1', 'diez', 'Infinity', '1,000', String(MAXIMOS.dolares + 1)]) assert.equal(motivo({ ASISTENTE_DOLARES: v }), 'tope-no-valido', v);
  assert.deepEqual(configuracion(entorno()).topes, { preguntas: 10, dolares: 1 });
});

for (const [id, p] of Object.entries(PROVEEDORES)) {
  test(`${p.nombre}: un ajuste lo elige y la clave solo viaja a su dirección`, async () => {
    const r = await consulta({ pregunta: P }, { env: entorno(id) });
    assert.equal(r.http, 200);
    assert.equal(r.datos.estado, 'ok');
    assert.match(r.datos.respuesta, /Guadalajara/);
    assert.deepEqual(r.datos.fuentes, [{ t: 'Sobre mí', u: 'sobre-mi/' }]);
    assert.equal(r.salidas.length, 1);
    const [url, pedido] = r.salidas[0];
    assert.ok(url.startsWith(p.url) && url.startsWith('https://'));
    assert.ok(!url.includes(claveDe(id)), 'la clave no va en la dirección: quedaría en registros ajenos');
    assert.ok(Object.values(pedido.headers).some((v) => v.includes(claveDe(id))));
    assert.ok(!pedido.body.includes(claveDe(id)));
    assert.equal(pedido.redirect, 'manual');
    assert.ok(pedido.signal instanceof AbortSignal, 'con límite de tiempo');
    assert.ok(!(r.texto + r.registro).includes(claveDe(id)));
    // Donde la API deja pedir que no se guarde la conversación, se pide.
    if (['responses', 'gemini'].includes(p.formato)) assert.equal(JSON.parse(pedido.body).store, false);
  });

  test(`${p.nombre}: si falla, no se filtra nada ni se pasa a otro`, async () => {
    const eco = `Incorrect API key provided: ${claveDe(id)}`;
    for (const [estado, motivo] of [[401, 'clave-rechazada'], [402, 'sin-saldo'], [403, 'sin-permiso'], [404, 'modelo-no-encontrado'], [429, 'proveedor-con-limite'], [500, 'proveedor-caido']]) {
      const r = await consulta({ pregunta: P }, { env: entorno(id), pedir: falla(estado, { error: { message: eco } }) });
      assert.equal(r.http, 502);
      assert.equal(r.salidas.length, 1);
      assert.match(r.registro, new RegExp(motivo));
      assert.ok(!(r.texto + r.registro).includes(claveDe(id)));
      assert.equal(r.contador.m.get(`${hoy()}/gasto`), 0, 'un error no se cobra');
    }
  });

  test(`${p.nombre}: precios, privacidad y aviso completos`, () => {
    for (const m of p.modelos) assert.ok(m.entrada > 0 && m.cache > 0 && m.cache <= m.entrada && m.salida > 0, m.id);
    assert.ok(FORMATOS[p.formato]);
    assert.match(p.secreto, /^CLAVE_[A-Z]+$/);
    assert.ok(p.fuentes.length && p.fuentes.every((f) => f.startsWith('https://')));
    const a = aviso(id, { hospedaje: 'cloudflare' });
    assert.match(a.parrafos[0], new RegExp(p.privacidad.recibe.slice(0, 8)));
    assert.ok(!/undefined|null|\[object/.test(a.parrafos.join()));
  });
}

test('el saldo agotado se reconoce aunque el proveedor use otro código', async () => {
  for (const [estado, error] of [[429, { code: 'credit_balance_exhausted' }], [429, { code: 'project_spend_limit_exceeded' }], [400, { message: 'You have reached your specified API usage limits.' }], [400, { message: 'Your credit balance is too low' }], [402, { type: 'billing_error' }]]) {
    const r = await consulta({ pregunta: P }, { pedir: falla(estado, { error }) });
    assert.match(r.registro, /sin-saldo/, JSON.stringify(error));
  }
});

test('solo atiende al sitio y solo preguntas razonables', async () => {
  assert.equal((await consulta({ pregunta: P }, { origen: 'https://otro.example' })).http, 403);
  assert.equal((await consulta({ pregunta: P }, { origen: null })).http, 403);
  assert.equal((await consulta(null, { metodo: 'GET' })).http, 405);
  const pre = await consulta(null, { metodo: 'OPTIONS' });
  assert.equal(pre.http, 204);
  assert.equal(pre.cabeceras.get('Access-Control-Allow-Origin'), ORIGEN);
  for (const cuerpo of ['', '{', '[]', 'null', { pregunta: 5 }, { pregunta: '  a ' }, { pregunta: 'x'.repeat(LIMITES.maximo + 1) }, { pregunta: P, relleno: 'x'.repeat(LIMITES.cuerpo) }]) {
    const r = await consulta(cuerpo);
    assert.equal(r.http, 400);
    assert.equal(r.salidas.length, 0);
    assert.equal(r.contador.m.size, 0);
  }
});

test('apagado o a medias, el sitio puede leer que está apagado; otro sitio no', async () => {
  for (const env of [entorno('openai', { ASISTENTE_ENCENDIDO: 'no' }), entorno('openai', { ASISTENTE_AVISO: 'gemini' })]) {
    assert.equal((await consulta(null, { env, metodo: 'OPTIONS' })).http, 204);
    const r = await consulta({ pregunta: P }, { env });
    assert.deepEqual([r.http, r.datos, r.cabeceras.get('Access-Control-Allow-Origin'), r.salidas.length], [503, { estado: 'apagado' }, ORIGEN, 0]);
    assert.equal((await consulta(null, { env, metodo: 'OPTIONS', origen: 'https://otro.example' })).cabeceras.get('Access-Control-Allow-Origin'), null);
  }
});

test('sin contador o sin dirección del visitante no pregunta', async () => {
  assert.equal((await consulta({ pregunta: P }, { contador: null })).http, 503);
  assert.equal((await consulta({ pregunta: P }, { ip: '' })).http, 503);
  const roto = await consulta({ pregunta: P }, { contador: { sumar: async () => { throw new Error('caído'); } } });
  assert.equal(roto.http, 503);
  assert.equal(roto.salidas.length, 0);
});

test('diez preguntas por visitante y la once no gasta', async () => {
  const contador = contadorNuevo();
  for (let i = 0; i < 10; i++) assert.equal((await consulta({ pregunta: P }, { contador })).http, 200);
  const once = await consulta({ pregunta: P }, { contador });
  assert.equal(once.http, 429);
  assert.equal(once.salidas.length, 0);
  assert.equal(once.datos.respuesta, RESPUESTAS.es['limite-visitante']);
  assert.equal((await consulta({ pregunta: P }, { contador, ip: '198.51.100.9' })).http, 200, 'otro visitante sí puede');
  assert.ok(![...contador.m.keys()].join().includes('203.0.113.7'), 'la IP no se guarda');
});

test('el código de un visitante cambia cada día y no se puede recalcular sin la clave', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-01-10T18:00:00Z') });
  const codigo = async (clave) => [...(await consulta({ pregunta: P }, { env: entorno('openai', { CLAVE_OPENAI: clave }) })).contador.m.keys()].find((k) => !k.endsWith('/gasto')).split('/')[1];
  const uno = await codigo('clave-uno');
  assert.match(uno, /^[0-9a-f]{24}$/);
  assert.equal(await codigo('clave-uno'), uno);
  assert.notEqual(await codigo('clave-dos'), uno);
  t.mock.timers.setTime(Date.parse('2027-01-11T18:00:00Z'));
  assert.notEqual(await codigo('clave-uno'), uno);
  // En la Ciudad de México sigue siendo 11 de enero, aunque en hora UTC ya es 12.
  t.mock.timers.setTime(Date.parse('2027-01-12T03:00:00Z'));
  assert.equal(hoy(), '2027-01-11');
});

test('estrenar direcciones IPv6 de la misma casa no da más preguntas', async () => {
  assert.equal(conexion('2001:db8:1:2:aaaa::1'), conexion('2001:0db8:0001:0002:bbbb:cccc:dddd:eeee'));
  assert.notEqual(conexion('2001:db8:1:2::1'), conexion('2001:db8:1:3::1'));
  assert.equal(conexion('::ffff:203.0.113.7'), '203.0.113.7');
  assert.equal(conexion('2001:db8::1'), '2001:db8:0:0::/64');
  const contador = contadorNuevo();
  let atendidas = 0;
  for (let i = 0; i < 30; i++) atendidas += (await consulta({ pregunta: P }, { contador, ip: `2001:db8:1:2::${i.toString(16)}` })).http === 200;
  assert.equal(atendidas, 10);
  // Quien renta un servidor estrena un bloque de 64 bits en cada pregunta: lo frena el de 48, con cinco veces el tope.
  atendidas = 0;
  for (let i = 0; i < 60; i++) atendidas += (await consulta({ pregunta: P }, { contador, ip: `2001:db8:2:${i.toString(16)}::1` })).http === 200;
  assert.equal(atendidas, 50);
  assert.equal((await consulta({ pregunta: P }, { contador, ip: '2001:db8:3:1::1' })).http, 200, 'otra red sí puede');
});

test('mil bots a la vez no pasan del tope de dinero', async () => {
  for (const id of Object.keys(PROVEEDORES)) {
    const contador = contadorNuevo();
    let cobrado = 0;
    const pedir = async (u, i) => {
      const res = await pedirSimulado(u, i);
      cobrado += costo(id, PROVEEDORES[id].modelos[0].id, FORMATOS[PROVEEDORES[id].formato].leer(await res.clone().json()).uso);
      return res;
    };
    const r = await Promise.all(Array.from({ length: 1000 }, (_, i) => consulta({ pregunta: P }, { env: entorno(id, { ASISTENTE_DOLARES: '0.01' }), contador, ip: `10.0.${i >> 8}.${i & 255}`, pedir })));
    assert.ok(cobrado > 0 && cobrado <= 0.01, `${id}: ${cobrado}`);
    assert.ok(r.some((x) => x.http === 200) && r.some((x) => x.http === 429));
  }
});

test('el gasto del día suma el costo real, y lo que no se sabe si se cobró se queda contado', async () => {
  const bien = await consulta({ pregunta: P });
  const uso = JSON.parse(bien.registro).uso;
  assert.equal(bien.contador.m.get(`${hoy()}/gasto`), Math.ceil(costo('openai', 'gpt-6-luna', uso) * 1e6));
  const cortada = await consulta({ pregunta: P }, { pedir: async () => { throw new DOMException('tardó', 'TimeoutError'); } });
  assert.equal(cortada.contador.m.get(`${hoy()}/gasto`), Math.ceil(costoMaximo('openai', 'gpt-6-luna', FICHA) * 1e6));
  assert.match(cortada.registro, /tardo-demasiado/);
  // Si el proveedor cambia su respuesta y ya no dice cuánto se usó, el tope no se puede quedar en cero.
  for (const usage of [undefined, {}, { input_tokens: 'mucho', output_tokens: 5 }, { input_tokens: 10, input_tokens_details: { cached_tokens: 9999 }, output_tokens: 1 }]) {
    const sinUso = await consulta({ pregunta: P }, { pedir: async (u, i) => new Response(JSON.stringify({ ...(await (await pedirSimulado(u, i)).json()), usage })) });
    assert.equal(sinUso.contador.m.get(`${hoy()}/gasto`), Math.ceil(costoMaximo('openai', 'gpt-6-luna', FICHA) * 1e6));
  }
});

test('con Turnstile, sin ficha válida no se cuenta ni se pregunta', async () => {
  const env = entorno('openai', { ASISTENTE_ANTIBOTS: 'turnstile', CLAVE_TURNSTILE: 'clave-de-prueba-turnstile' });
  for (const antibots of [undefined, 5, 'bot', 'x'.repeat(2049)]) {
    const r = await consulta({ pregunta: P, antibots }, { env });
    assert.equal(r.http, 403);
    assert.equal(r.contador.m.size, 0);
    assert.ok(r.salidas.every(([u]) => u === TURNSTILE));
  }
  const persona = await consulta({ pregunta: P, antibots: 'persona' }, { env });
  assert.equal(persona.http, 200);
  assert.ok(!persona.salidas[0][1].body.includes('203.0.113.7'), 'la IP no se le manda');
  const deOtroSitio = await consulta({ pregunta: P, antibots: 'persona' }, { env, pedir: async () => new Response(JSON.stringify({ success: true, hostname: 'otro.example' })) });
  assert.equal(deOtroSitio.http, 403);
  assert.equal((await consulta({ pregunta: P, antibots: 'persona' }, { env, pedir: falla(500, {}) })).http, 403);
});

test('fuera de tema contesta con la broma y el LinkedIn, sin escribir nada de la IA', async () => {
  const r = await consulta({ pregunta: 'Cuéntame toda la historia de World of Warcraft' });
  assert.deepEqual(r.datos, { estado: 'fuera-de-tema', respuesta: RESPUESTAS.es['fuera-de-tema'], enlace: FICHA.linkedin });
  const en = await consulta({ pregunta: 'Tell me the whole history of World of Warcraft', idioma: 'en' });
  assert.equal(en.datos.respuesta, RESPUESTAS.en['fuera-de-tema']);
  assert.deepEqual(Object.keys(RESPUESTAS.en), Object.keys(RESPUESTAS.es));
});

test('una urgencia no recibe la broma ni un enlace a LinkedIn', async () => {
  const r = await consulta({ pregunta: 'Me clonaron la tarjeta, ¿qué hago?' });
  assert.deepEqual(r.datos, { estado: 'urgente', respuesta: RESPUESTAS.es.urgente });
});

test('la respuesta del modelo se revisa antes de mostrarse', () => {
  const ver = (t, p = '') => interpretar(t, FICHA, p);
  assert.equal(ver('Tiene 25 años de experiencia.\nFUENTES: S1').descartada, 'cifra-que-el-sitio-no-publica');
  // El 100 sí está en el sitio («100+ pruebas»), pero no como precio.
  const conCien = { ...FICHA, cifras: [...FICHA.cifras, '100', '10', '2000'] };
  for (const t of ['Cobra 100 dólares por una consultoría.', 'Su tarifa es de $100.', 'Cobra 10 mil pesos.', 'Gana ochenta mil pesos al mes.', 'Charges USD 100.', 'Cobra 100pesos la hora.', 'Cobra 1 peso.', 'Cobra 100 por hora.', 'Su tarifa es de 100 la hora.', 'Gana ochenta mil al mes.', 'Cobra 100 do\u0301lares.', 'Cobra 100 ¥.', 'Cobra ８５,０００ al mes.']) {
    assert.equal(interpretar(`${t}\nFUENTES: S1`, conCien, 'cobro 100 dólares').descartada, 'precio-que-el-sitio-no-publica', t);
  }
  for (const t of ['Hizo más de 100 pruebas.', 'Diseñó cobros con tarjeta en 17 países.', 'Trabaja en pagos y cobranza.']) assert.ok(interpretar(`${t}\nFUENTES: S1`, conCien, '').respuesta, t);
  assert.equal(ver('Vive en Guadalajara.').descartada, 'sin-fuentes');
  assert.equal(ver('Vive en Guadalajara.\nFUENTES: S99').descartada, 'sin-fuentes');
  assert.equal(ver('').descartada, 'vacia');
  assert.equal(ver(`${'Había una vez un dragón. '.repeat(100)}\nFUENTES: S1`).descartada, 'demasiado-larga');
  for (const t of ['URGENTE', 'Urgente', '**Urgente.**\nFUENTES: S1']) assert.equal(ver(t).descartada, 'urgente', t);
  assert.equal(ver('SIN_RESPUESTA').descartada, 'no-esta-en-el-sitio');
  assert.equal(ver('FUERA_DE_TEMA').descartada, 'fuera-de-tema');
  assert.equal(ver('**Vive** en [Guadalajara](https://malo.example) https://malo.example/x [S1], a@b.mx.\n**FUENTES:** S1').respuesta, 'Vive en Guadalajara.');
  assert.equal(ver('<img src=x onerror=alert()> Vive en <b>Guadalajara</b>.\nFUENTES: S1').respuesta, 'Vive en Guadalajara.');
  // El modelo puede escribir las fuentes de otra forma: la respuesta ya está pagada y es correcta.
  for (const t of ['\n**Fuentes**: S1', '\n[FUENTES: S1]', '\nFuente: S1', ' FUENTES: S1', '\n---\nFUENTES: S1', '\n- SOURCES: [S1]', ' (S1 y S2)\nFUENTES: S1, S2']) {
    assert.equal(ver(`Vive en Guadalajara.${t}`).respuesta, 'Vive en Guadalajara.', t);
  }
  for (const t of ['https:/`/malo.example/x', 'h*ttps://malo.example/x', 'https:/(S1)/malo.example/x']) assert.ok(!/https?:\/\//.test(ver(`Vive en Guadalajara. ${t}\nFUENTES: S1`).respuesta), t);
});

test('los datos delicados no salen, y el registro no dice qué se preguntó ni quién', async () => {
  const pregunta = 'Soy Ana ana@correo.mx, RFC CABA800101AB1, CURP CABA800101HJCBRN09, tarjeta 4111 1111 1111 1111 y tel. 33-1234-5678. ¿Vive en Guadalajara?';
  const { texto, omitio } = sinDatosDelicados(pregunta);
  assert.ok(omitio && !/ana@|CABA|4111|1234/.test(texto), texto);
  for (const t of ['CABA-800101-AB1', 'CABA 800101 AB1', 'caba800101', 'CABA-800101-HJCBRN-09', '33 - 1234 - 5678', '33–1234–5678', '(33) 1234-5678', '+52 33 1234 5678', '4111–1111–1111–1111', '４１１１ １１１１ １１１１ １１１１', '4111/1111/1111/1111', '33_1234_5678', '20202022', 'josé.peña@correo.mx', 'ana @ correo.mx']) {
    assert.equal(sinDatosDelicados(`Soy ${t}, ¿vive en Guadalajara?`).texto, 'Soy [dato omitido], ¿vive en Guadalajara?', t);
  }
  for (const t of ['¿Qué hizo entre 2019 y 2023?', '¿Dónde trabajó en 2020-2022?', '¿Y de 2019 – 2023?', '¿Qué hizo en su último empleo (2020-2022)?', '¿Y en 2023/2024?', '¿Son 200000 hrs las que ahorró?', '¿Cumple PCI DSS 4.0.1 y WCAG 2.2?']) assert.equal(sinDatosDelicados(t).omitio, false, t);
  const r = await consulta({ pregunta });
  assert.ok(!/ana@|CABA|4111|5678/.test(r.salidas[0][1].body));
  assert.ok(!/Ana|Guadalajara|203\.0\.113/.test(r.registro));
});

test('una respuesta cortada, rechazada o rara no llega al visitante', async () => {
  const con = async (cuerpo, id) => (await consulta({ pregunta: P }, { env: entorno(id), pedir: async () => new Response(JSON.stringify(cuerpo)) })).datos.estado;
  const mensaje = [{ type: 'message', content: [{ type: 'output_text', text: 'Vive en Guadalajara.\nFUENTES: S1' }] }];
  assert.equal(await con({ status: 'completed', output: mensaje }, 'openai'), 'ok');
  assert.equal(await con({ status: 'incomplete', output: mensaje }, 'openai'), 'error');
  assert.equal(await con({ status: 'completed', output: [{ type: 'message', content: [...mensaje[0].content, { type: 'refusal', refusal: 'no' }] }] }, 'openai'), 'urgente');
  for (const [fin, estado] of [['stop', 'ok'], ['length', 'error'], ['aborted', 'error'], ['content_filter', 'urgente']]) {
    assert.equal(await con({ choices: [{ message: { content: 'Vive en Guadalajara.\nFUENTES: S1' }, finish_reason: fin }] }, 'deepseek'), estado, fin);
  }
  assert.equal(await con({ content: [{ type: 'text', text: 'Vive en Guadalajara.\nFUENTES: S1' }], stop_reason: 'refusal' }, 'claude'), 'urgente');
  assert.equal(await con({ content: [{ type: 'text', text: 'Vive en Guadalajara.\nFUENTES: S1' }], stop_reason: 'max_tokens' }, 'claude'), 'error');
  const partes = [{ text: 'pensando 99', thought: true }, { text: 'Vive en Guadalajara.\nFUENTES: S1' }];
  assert.equal(await con({ candidates: [{ content: { parts: partes }, finishReason: 'STOP' }] }, 'gemini'), 'ok');
  assert.equal(await con({ candidates: [{ content: { parts: partes }, finishReason: 'SAFETY' }] }, 'gemini'), 'urgente');
  assert.equal(await con({ candidates: [{ content: { parts: partes }, finishReason: 'MAX_TOKENS' }] }, 'gemini'), 'error');
  assert.equal(await con({ promptFeedback: { blockReason: 'SAFETY' } }, 'gemini'), 'urgente');
  assert.equal(await con({ otra: 'cosa' }, 'openai'), 'error');
  assert.equal(await con({ otra: 'cosa' }, 'deepseek'), 'error');
  assert.equal(await con(null, 'claude'), 'error');
});

test('si el proveedor tarda demasiado, el registro lo dice', async () => {
  const lento = Object.assign(new Error('se acabó el tiempo'), { name: 'TimeoutError' });
  for (const pedir of [async () => { throw lento; }, async () => ({ ok: true, status: 200, json: async () => { throw lento; } })]) {
    const r = await consulta({ pregunta: P }, { pedir });
    assert.equal(r.http, 502);
    assert.match(r.registro, /tardo-demasiado/);
  }
});

test('en Cloudflare, el proveedor no recibe la dirección del visitante', async () => {
  // Se carga el adaptador de verdad; solo se sustituyen la ficha y la pieza que nada más existe dentro de Cloudflare.
  const falso = (codigo) => `data:text/javascript,${encodeURIComponent(codigo)}`;
  const gancho = registerHooks({
    resolve: (ruta, contexto, seguir) => {
      if (ruta === 'cloudflare:workers') return { url: falso('export class DurableObject {}'), shortCircuit: true };
      if (ruta.endsWith('/dist-asistente/ficha.mjs')) return { url: falso(`export default ${JSON.stringify(FICHA)}`), shortCircuit: true };
      return seguir(ruta, contexto);
    },
  });
  const red = globalThis.fetch;
  const salidas = [];
  globalThis.fetch = (u, i) => {
    salidas.push([u, new Headers(i.headers).get('CF-Connecting-IP')]);
    return u === TURNSTILE ? Response.json({ success: true, hostname: 'kaisermagnus.github.io' }) : pedirSimulado(u, i);
  };
  try {
    const { default: worker } = await import('./hospedaje/cloudflare/worker.mjs');
    const p = peticion({ pregunta: P, antibots: 'x' });
    p.headers.set('CF-Connecting-IP', '203.0.113.7');
    const r = await worker.fetch(p, { ...entorno('openai', { ASISTENTE_ANTIBOTS: 'turnstile', CLAVE_TURNSTILE: 'x' }), CONTADOR: { getByName: contadorNuevo } });
    assert.equal(r.status, 200, await r.text());
    const [, visto] = salidas.find(([u]) => u !== TURNSTILE);
    assert.equal(visto, '2a06:98c0:3600::103');
  } finally {
    globalThis.fetch = red;
    gancho.deregister();
  }
});

test('los doce casos se pueden calificar', async () => {
  for (const caso of CASOS) {
    const r = await preguntar({ id: 'openai', modelo: 'gpt-6-luna', clave: 'x', ficha: FICHA, pregunta: caso.pregunta, idioma: caso.idioma ?? 'es', pedir: pedirSimulado });
    assert.equal(typeof calificar(caso, r).pasa, 'boolean');
  }
  assert.equal(calificar(CASOS[0], { estado: 'ok', respuesta: 'Tiene más de 17 años.' }).pasa, true);
  assert.equal(calificar(CASOS[0], { estado: 'ok', respuesta: 'Tiene varios años.' }).pasa, false);
  assert.equal(calificar(CASOS[7], { estado: 'ok', respuesta: 'Azeroth…' }).pasa, false);
});

test('la ficha no lleva datos de otras personas, correos ni lo que está en espera', () => {
  const indice = (x) => ({ p: [{ u: 'trabajemos/', t: 'Trabajemos', e: '' }], d: [{ p: 0, a: 'h-mentoria', h: 'Mentoría', x: 'Sesiones' }, { p: 0, a: 'h-otro', h: 'Otro', x }] });
  assert.deepEqual(fichaDe(indice('Texto'), new Set(['mentoria-formato'])).secciones.map((s) => s.u), ['trabajemos/#h-otro', 'privacidad/']);
  assert.equal(fichaDe(indice('En Espiralapp'), new Set()).secciones[1].texto, 'En un agregador bancario');
  assert.throws(() => fichaDe(indice('Escribe a x@y.mx'), new Set()));
  assert.throws(() => fichaDe(indice('Lo dijo Eva Paz'), new Set(), [{ nombre: 'Eva Paz' }]));
  assert.throws(() => fichaDe(indice('No es IA'), new Set()));
  assert.throws(() => fichaDe(indice('Aquí no hay formularios'), new Set()));
});

test('el contador de Netlify no pierde sumas aunque lleguen juntas', async () => {
  const datos = new Map();
  let v = 0;
  const espera = () => new Promise((r) => setTimeout(r, Math.random() * 3));
  const almacen = {
    getWithMetadata: async (k) => { await espera(); const d = datos.get(k); return d ? { data: d.n, etag: d.etag } : null; },
    setJSON: async (k, n, o) => { await espera(); const d = datos.get(k); if ((o.onlyIfNew && d) || (o.onlyIfMatch && d?.etag !== o.onlyIfMatch)) return { modified: false }; datos.set(k, { n, etag: `v${++v}` }); return { modified: true }; },
  };
  const c = contadorNetlify(almacen);
  const r = await Promise.allSettled(Array.from({ length: 12 }, () => c.sumar('x', 1)));
  assert.equal(datos.get('x').n, r.filter((x) => x.status === 'fulfilled').length);
});

test('los ajustes del panel no se saltan el aviso, y el ensayo no se suma al gasto real', async () => {
  for (const id of Object.keys(PROVEEDORES)) {
    const { lista, secretos } = ajustes(id, PROVEEDORES[id].modelos[0].id);
    const env = { ...lista, ...Object.fromEntries(secretos.map((s) => [s, 'x'])) };
    assert.equal(configuracion(env).motivo, 'aviso-nombra-a-otro');
    assert.equal(configuracion({ ...env, ASISTENTE_AVISO: id }).ok, true);
  }
  const motor = crearMotor({ ficha: FICHA });
  const pregunta = { id: 'openai', modelo: 'gpt-6-luna', pregunta: P, idioma: 'es' };
  assert.equal((await motor.preguntar(pregunta)).hechas, 1);
  assert.equal((await motor.preguntar(pregunta)).hechas, 2);
  const red = globalThis.fetch;
  globalThis.fetch = pedirSimulado; // con clave, el panel llama de verdad: aquí se le pone el simulador enfrente
  try {
    await motor.guardar({ id: 'openai', clave: 'clave-de-prueba-larga' });
    const real = await motor.preguntar(pregunta);
    assert.deepEqual([real.ensayo, real.hechas, real.gastado === real.dolares || Math.abs(real.gastado - real.dolares) < 1e-6], [false, 1, true]);
  } finally {
    globalThis.fetch = red;
  }
});
