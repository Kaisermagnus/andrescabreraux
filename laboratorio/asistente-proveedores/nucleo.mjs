// El asistente visto desde el servidor: recibe una pregunta, decide si la atiende, la manda al proveedor elegido y
// revisa la respuesta. No sabe en qué hosting corre: recibe un Request, devuelve un Response (estándares de la web) y
// el hosting le pasa sus ajustes, la dirección del visitante y un contador (ver hospedaje/).
//
// Reglas que no dependen de nadie:
//   1. Apagado mientras ASISTENTE_ENCENDIDO no diga «si», y no arranca con un ajuste a medias.
//   2. No arranca si ASISTENTE_AVISO, que se escribe a mano al publicar el aviso de privacidad, nombra a otro proveedor.
//   3. La clave viaja solo a la dirección escrita en proveedores.mjs. No aparece en respuestas, errores ni registros.
//   4. Esconder la clave no basta: quien encuentre la dirección del asistente puede gastar el saldo sin robarla. Por eso
//      cada pregunta pasa por los topes de candados.mjs, y si el contador falla, no se pregunta.
//   5. Si el proveedor falla, el asistente lo dice. Nunca pasa la pregunta a otro por su cuenta: el visitante aceptó un
//      aviso que nombra a uno.
import { PROVEEDORES } from './proveedores.mjs';
import { FORMATOS } from './formatos.mjs';
import { instrucciones, interpretar, mensaje, sinDatosDelicados } from './instrucciones.mjs';
import { MAXIMOS, TOPES, apartar, esPersona } from './candados.mjs';
import { RESPUESTAS } from './respuestas.mjs';

export const LIMITES = {
  minimo: 3, // caracteres de la pregunta
  maximo: 300,
  cuerpo: 4096, // bytes de la petición, con la ficha de Turnstile incluida
  salida: 2048, // tokens de la respuesta, con el razonamiento del modelo incluido
  espera: 20000, // milisegundos
};

/** Lee los ajustes del hosting. Devuelve la configuración lista o el motivo por el que el asistente no arranca. */
export function configuracion(env) {
  const leer = (k) => String(env?.[k] ?? '').trim();
  const no = (motivo) => ({ ok: false, motivo, origen: leer('ASISTENTE_ORIGEN') });
  if (leer('ASISTENTE_ENCENDIDO').toLowerCase() !== 'si') return no('apagado');
  const id = leer('ASISTENTE_PROVEEDOR').toLowerCase();
  if (!id) return no('sin-proveedor');
  if (!Object.hasOwn(PROVEEDORES, id)) return no('proveedor-desconocido');
  const proveedor = PROVEEDORES[id];
  const modelo = leer('ASISTENTE_MODELO') || proveedor.modelos[0].id;
  if (!proveedor.modelos.some((m) => m.id === modelo)) return no('modelo-desconocido');
  if (leer('ASISTENTE_AVISO').toLowerCase() !== id) return no('aviso-nombra-a-otro');
  const origen = leer('ASISTENTE_ORIGEN');
  if (!/^https:\/\/[a-z0-9.-]+$/.test(origen)) return no('falta-origen');
  const clave = leer(proveedor.secreto);
  if (!clave) return no('falta-clave');
  // Sin valor vale el tope de candados.mjs; un valor que no se entiende detiene el arranque, no quita el tope.
  const topes = {};
  for (const [tope, ajuste] of [['preguntas', 'ASISTENTE_PREGUNTAS'], ['dolares', 'ASISTENTE_DOLARES']]) {
    topes[tope] = leer(ajuste) ? Number(leer(ajuste)) : TOPES[tope];
    if (!(topes[tope] > 0 && topes[tope] <= MAXIMOS[tope])) return no('tope-no-valido');
  }
  // Seguir sin antibots se puede, pero se decide: no pasa por olvido.
  const antibots = leer('ASISTENTE_ANTIBOTS').toLowerCase();
  if (antibots !== 'turnstile' && antibots !== 'no') return no('falta-decidir-antibots');
  const claveAntibots = antibots === 'turnstile' ? leer('CLAVE_TURNSTILE') : null;
  if (claveAntibots === '') return no('falta-clave-antibots');
  return { ok: true, id, modelo, clave, origen, topes, claveAntibots };
}

/**
 * Lo que ve el visitante según el resultado de `preguntar`: ok, error o el nombre de un texto fijo de respuestas.mjs.
 * Si el proveedor se niega a contestar puede ser una crisis: recibe el texto de urgencias, no la invitación a LinkedIn.
 */
export function estadoVisible({ estado, motivo }) {
  if (estado !== 'sin-respuesta') return estado;
  if (motivo === 'rechazada') return 'urgente';
  return ['fuera-de-tema', 'urgente'].includes(motivo) ? motivo : 'no-esta-en-el-sitio';
}

/** Traduce el error del proveedor a uno propio. El texto original se descarta: algunos repiten parte de la clave. */
function motivoDeError(estado, cuerpo) {
  const e = cuerpo?.error ?? {};
  const pista = [e.code, e.type, e.status, e.details?.error_code, e.message].filter((x) => typeof x === 'string').join(' ');
  if (estado === 402 || /billing|insufficient_quota|credit.balance|spend.limit|API usage limits/i.test(pista)) return 'sin-saldo';
  if (estado === 401 || /API_KEY_INVALID|API key not valid/i.test(pista)) return 'clave-rechazada';
  if (estado === 403) return 'sin-permiso';
  if (estado === 404) return 'modelo-no-encontrado';
  if (estado === 429) return 'proveedor-con-limite';
  if (estado >= 500) return 'proveedor-caido';
  return 'peticion-rechazada';
}

/**
 * Una pregunta a un proveedor.
 * @param {object} o
 * @param {string} o.id proveedor
 * @param {string} o.modelo
 * @param {string} o.clave
 * @param {object} o.ficha
 * @param {string} o.pregunta
 * @param {'es'|'en'} o.idioma
 * @param {typeof fetch} [o.pedir] para las pruebas y el modo simulado
 */
export async function preguntar({ id, modelo, clave, ficha, pregunta, idioma, pedir = fetch }) {
  const proveedor = PROVEEDORES[id];
  const formato = FORMATOS[proveedor.formato];
  const { texto, omitio } = sinDatosDelicados(pregunta);
  const { ruta = '', cabeceras, cuerpo } = formato.armar({ modelo, clave, instrucciones: instrucciones(ficha), mensaje: mensaje(texto, idioma), salida: LIMITES.salida, extra: proveedor.extra });
  const inicio = Date.now();
  const fin = (r) => ({ proveedor: id, modelo, omitio, ms: Date.now() - inicio, ...r });
  let res;
  let datos;
  try {
    res = await pedir(proveedor.url + ruta, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...cabeceras },
      body: JSON.stringify(cuerpo),
      redirect: 'manual', // una redirección se llevaría la clave a otra dirección
      signal: AbortSignal.timeout(LIMITES.espera),
    });
    datos = await res.json().catch((e) => {
      if (e?.name === 'TimeoutError' || e?.name === 'AbortError') throw e;
      return null;
    });
  } catch (e) {
    return fin({ estado: 'error', motivo: e?.name === 'TimeoutError' || e?.name === 'AbortError' ? 'tardo-demasiado' : 'sin-conexion' });
  }
  if (!res.ok) return fin({ estado: 'error', motivo: motivoDeError(res.status, Array.isArray(datos) ? datos[0] : datos), http: res.status });
  const leido = datos && formato.leer(datos);
  if (!leido) return fin({ estado: 'error', motivo: 'respuesta-ilegible' });
  const uso = leido.uso;
  // Una respuesta a medias es una falla, no un «el sitio no lo dice».
  if (leido.fin !== 'completa') return fin({ estado: leido.fin === 'rechazada' ? 'sin-respuesta' : 'error', motivo: leido.fin, uso });
  const r = interpretar(leido.texto, ficha, texto);
  return r.descartada ? fin({ estado: 'sin-respuesta', motivo: r.descartada, uso }) : fin({ estado: 'ok', ...r, uso });
}

/** Costo de una consulta en dólares, con los precios de proveedores.mjs. */
export function costo(id, modelo, uso) {
  const m = PROVEEDORES[id].modelos.find((x) => x.id === modelo);
  return ((uso.entrada - uso.cache) * m.entrada + uso.cache * m.cache + uso.salida * m.salida) / 1e6;
}

/** El costo que informa el proveedor, o null si no se puede creer: sin esto, un cambio en su respuesta quitaría el tope. */
function costoReal(id, modelo, uso) {
  const n = costo(id, modelo, uso);
  return uso.entrada > 0 && uso.cache <= uso.entrada && Number.isFinite(n) && n > 0 ? n : null;
}

/** Lo más que puede costar una pregunta. Cuenta un token por cada 2 caracteres; en español son cerca de 3. */
export const costoMaximo = (id, modelo, ficha) =>
  costo(id, modelo, { entrada: Math.ceil((instrucciones(ficha).length + 2 * LIMITES.maximo) / 2), cache: 0, salida: LIMITES.salida });

/** Lee el cuerpo sin pasarse del límite, aunque la cabecera Content-Length mienta o no venga. */
async function leerCuerpo(peticion) {
  const lector = peticion.body?.getReader();
  if (!lector) return null;
  const partes = [];
  let total = 0;
  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    total += value.length;
    if (total > LIMITES.cuerpo) {
      await lector.cancel();
      return null;
    }
    partes.push(value);
  }
  const junto = new Uint8Array(total);
  let i = 0;
  for (const p of partes) {
    junto.set(p, i);
    i += p.length;
  }
  try {
    return JSON.parse(new TextDecoder().decode(junto));
  } catch {
    return null;
  }
}

/**
 * Atiende una petición del sitio.
 * @param {Request} peticion
 * @param {object} o
 * @param {object} o.env ajustes y secretos del hosting
 * @param {object} o.ficha contenido del sitio (dist-asistente/ficha.mjs)
 * @param {object} o.contador ver `apartar` en candados.mjs
 * @param {string} o.ip dirección del visitante según el hosting, nunca según una cabecera que él pueda escribir
 * @param {typeof fetch} [o.pedir]
 * @param {(linea: string) => void} [o.registrar]
 */
export async function atender(peticion, { env, ficha, contador, ip, pedir, registrar = console.log }) {
  const cfg = configuracion(env);
  const delSitio = Boolean(cfg.origen) && peticion.headers.get('Origin') === cfg.origen;
  const responder = (estado, cuerpo) => new Response(cuerpo ? JSON.stringify(cuerpo) : null, {
    status: estado,
    headers: {
      ...(cuerpo && { 'Content-Type': 'application/json; charset=utf-8' }),
      ...(delSitio && { 'Access-Control-Allow-Origin': cfg.origen }),
      Vary: 'Origin',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
  // El registro dice qué pasó y cuánto costó. Nunca qué se preguntó, qué se respondió ni quién.
  const anotar = (asistente, datos) => registrar(JSON.stringify({ asistente, ...datos }));

  // El permiso del navegador se contesta aunque esté apagado: sin él, el sitio no podría leer que está apagado.
  if (delSitio && peticion.method === 'OPTIONS') {
    const r = responder(204);
    r.headers.set('Access-Control-Allow-Methods', 'POST');
    r.headers.set('Access-Control-Allow-Headers', 'Content-Type');
    r.headers.set('Access-Control-Max-Age', '86400');
    return r;
  }
  if (!cfg.ok || !contador || !ip) {
    if (cfg.motivo !== 'apagado') anotar('no-arranca', { motivo: cfg.motivo ?? 'sin-contador' });
    return responder(503, { estado: 'apagado' });
  }
  if (!delSitio) return responder(403, { estado: 'no-permitido' });
  if (peticion.method !== 'POST') return responder(405, { estado: 'no-permitido' });

  const cuerpo = await leerCuerpo(peticion);
  const pregunta = typeof cuerpo?.pregunta === 'string' ? cuerpo.pregunta.replace(/\s+/g, ' ').trim() : '';
  if (pregunta.length < LIMITES.minimo || pregunta.length > LIMITES.maximo) return responder(400, { estado: 'pregunta-no-valida' });
  const idioma = cuerpo.idioma === 'en' ? 'en' : 'es';
  /** Una respuesta fija, con el LinkedIn de Andrés, salvo ante una urgencia: ahí solo estorba. */
  const fija = (http, estado) => responder(http, { estado, respuesta: RESPUESTAS[idioma][estado], ...(estado !== 'urgente' && { enlace: ficha.linkedin }) });

  if (cfg.claveAntibots && !(await esPersona({ ficha: cuerpo.antibots, clave: cfg.claveAntibots, origen: cfg.origen, pedir }))) return fija(403, 'no-eres-persona');
  let permiso;
  try {
    permiso = await apartar({ contador, ip, clave: cfg.clave, maximo: costoMaximo(cfg.id, cfg.modelo, ficha), topes: cfg.topes });
  } catch {
    anotar('error', { motivo: 'contador-caido' });
    return fija(503, 'error');
  }
  if (permiso.motivo) {
    anotar('tope', { motivo: permiso.motivo });
    return fija(429, permiso.motivo);
  }

  const r = await preguntar({ id: cfg.id, modelo: cfg.modelo, clave: cfg.clave, ficha, pregunta, idioma, pedir });
  const gasto = r.uso ? costoReal(cfg.id, cfg.modelo, r.uso) : null;
  // Con un error del proveedor no hubo cobro y se devuelve lo apartado. Si se cortó a medias, o la respuesta no dice
  // cuánto se usó, no se sabe: se queda apartado.
  if (gasto !== null || r.http) await permiso.cerrar(gasto ?? 0).catch(() => anotar('error', { motivo: 'contador-caido' }));
  anotar(r.estado, { motivo: r.motivo, http: r.http, proveedor: r.proveedor, modelo: r.modelo, ms: r.ms, uso: r.uso, dolares: gasto });
  if (r.estado === 'ok') return responder(200, { estado: 'ok', respuesta: r.respuesta, fuentes: r.fuentes });
  if (r.estado === 'error') return fija(502, 'error');
  return fija(200, estadoVisible(r));
}
