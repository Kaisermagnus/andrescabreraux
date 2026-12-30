// Los candados contra el abuso (Andrés, 28 de diciembre de 2026: «10 preguntas por usuario», «evitar que alguien envíe
// muchos bots», «que al día nomás gaste como $1»). Van del que frena a una persona al que frena a todos:
//
//   1. Tope por visitante: 10 preguntas al día. Sin cuentas de usuario, «visitante» quiere decir «conexión a internet».
//   2. Antibots: Cloudflare Turnstile, gratis, comprueba que del otro lado hay un navegador de verdad.
//   3. Tope del día en dinero: 1 dólar entre todos. Mil bots con 10 preguntas cada uno chocan con este.
//   4. Fuera de aquí: saldo prepagado sin recarga automática en el proveedor, y el límite de solicitudes del hosting.
//
// El tope en dinero aparta el costo máximo de la pregunta ANTES de hacerla y devuelve lo que sobró después. Así, aunque
// lleguen cien preguntas al mismo tiempo, el gasto registrado no pasa del tope.

export const TOPES = {
  preguntas: 10, // por visitante y día (ASISTENTE_PREGUNTAS)
  dolares: 1, // por día, entre todos (ASISTENTE_DOLARES)
};
/** Hasta dónde se pueden subir los topes desde el hosting: un cero de más no debe costar mil dólares. */
export const MAXIMOS = { preguntas: 50, dolares: 5 };

export const TURNSTILE = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** El día en la Ciudad de México. Con hora UTC, «vuelve mañana» sería falso desde las 6 de la tarde. */
export const hoy = (ahora = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(ahora);

/**
 * La conexión del visitante. En IPv6 una sola casa tiene millones de direcciones y un bot puede estrenar una en cada
 * pregunta: se cuenta el bloque de su casa (los primeros 64 bits), no la dirección.
 */
export function conexion(ip) {
  const v4 = ip.match(/^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/i);
  if (v4) return v4[1];
  if (!ip.includes(':')) return ip;
  const [antes, despues] = ip.toLowerCase().split('%')[0].split('::');
  const a = antes ? antes.split(':') : [];
  const b = despues ? despues.split(':') : [];
  const grupos = despues === undefined ? a : [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b];
  return `${grupos.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, '')).join(':')}::/64`;
}

/**
 * Qué se cuenta de cada visitante y cuántas veces el tope. Quien renta un servidor recibe miles de bloques de 64 bits,
 * todos dentro de uno de 48: ese también se cuenta, con cinco veces el tope para no dejar fuera a sus vecinos.
 */
function bloques(ip) {
  const casa = conexion(ip);
  return casa.endsWith('::/64') ? [[casa, 1], [`${casa.split(':').slice(0, 3).join(':')}::/48`, 5]] : [[casa, 1]];
}

/**
 * Con qué nombre se cuenta un bloque. La dirección IP no se guarda: se guarda un código que sale de ella, cambia
 * cada día y no se puede recalcular sin la clave. Aun así se trata como dato personal: el aviso lo menciona.
 */
async function codigoDe(bloque, dia, clave) {
  const enc = new TextEncoder();
  const llave = await crypto.subtle.importKey('raw', enc.encode(clave), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const firma = await crypto.subtle.sign('HMAC', llave, enc.encode(`asistente|${dia}|${bloque}`));
  return [...new Uint8Array(firma)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Pide permiso para una pregunta que costará, como mucho, `maximo` dólares.
 * @param {{sumar: (llave: string, cuanto: number) => Promise<number>}} contador suma y devuelve el total, sin que dos
 *   peticiones simultáneas se pisen. El hosting borra los conteos al cambiar el día
 * @returns {Promise<{motivo: string} | {cerrar: (costo: number) => Promise<void>}>} `cerrar` registra el costo real
 */
export async function apartar({ contador, ip, clave, maximo, topes }) {
  const dia = hoy();
  // Primero el visitante: quien ya se pasó no gasta el cupo de los demás.
  for (const [bloque, veces] of bloques(ip)) {
    if ((await contador.sumar(`${dia}/${await codigoDe(bloque, dia, clave)}`, 1)) > veces * topes.preguntas) return { motivo: 'limite-visitante' };
  }
  const micro = (dolares) => Math.ceil(dolares * 1e6); // millonésimas de dólar, para sumar enteros
  const apartado = micro(maximo);
  const gasto = `${dia}/gasto`;
  if ((await contador.sumar(gasto, apartado)) > micro(topes.dolares)) {
    await contador.sumar(gasto, -apartado);
    return { motivo: 'limite-del-dia' };
  }
  return { cerrar: async (costo) => void (await contador.sumar(gasto, micro(costo) - apartado)) };
}

/** ¿Es un navegador de verdad? Pregunta a Turnstile por la ficha que dejó la página. Si Turnstile no contesta, es no. */
export async function esPersona({ ficha, clave, origen, pedir = fetch }) {
  if (typeof ficha !== 'string' || !ficha || ficha.length > 2048) return false;
  try {
    const res = await pedir(TURNSTILE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: clave, response: ficha }), // sin la IP: es opcional y no hace falta mandarla
      redirect: 'manual',
      signal: AbortSignal.timeout(5000),
    });
    const r = await res.json();
    return r.success === true && r.hostname === new URL(origen).hostname; // una ficha ganada en otro sitio no vale aquí
  } catch {
    return false;
  }
}
