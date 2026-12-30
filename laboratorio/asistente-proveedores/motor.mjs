// Lo que hace el panel por dentro. Corre igual en el servidor local (probar.mjs) y en el navegador (vista de ensayo).
// Un proveedor con clave contesta de verdad y gasta; uno sin clave contesta en ensayo, sin que nada salga de aquí.
import { PROVEEDORES } from './proveedores.mjs';
import { atender, configuracion, costo, estadoVisible, preguntar } from './nucleo.mjs';
import { TOPES } from './candados.mjs';
import { instrucciones } from './instrucciones.mjs';
import { pedirSimulado } from './simulador.mjs';
import { CASOS, calificar } from './casos.mjs';

const ORIGEN = 'https://kaisermagnus.github.io';
const DE_ENSAYO = 'clave-de-ensayo';

export const enMemoria = () => {
  const totales = new Map();
  return {
    totales,
    sumar: async (llave, cuanto) => {
      totales.set(llave, (totales.get(llave) ?? 0) + cuanto);
      return totales.get(llave);
    },
  };
};

/** Una petición como la que haría el sitio. No usa Request: el navegador no deja escribir la cabecera Origin. */
const comoElSitio = (cuerpo) => ({ method: 'POST', headers: new Headers({ Origin: ORIGEN }), body: new Blob([JSON.stringify(cuerpo)]).stream() });

export function crearMotor({ ficha, claves = {} }) {
  // El ensayo lleva su propia cuenta: sus dólares son de mentira y no se suman a los de verdad.
  const nuevos = () => ({ real: enMemoria(), ensayo: enMemoria() });
  let contadores = nuevos();
  const clavesVivas = new Map(Object.entries(claves).filter(([id, c]) => PROVEEDORES[id] && c));
  const existe = (id, modelo) => {
    if (!Object.hasOwn(PROVEEDORES, id) || !PROVEEDORES[id].modelos.some((m) => m.id === modelo)) throw new Error('Proveedor o modelo desconocido');
  };
  const conexion = (id) => (clavesVivas.has(id) ? { clave: clavesVivas.get(id) } : { clave: DE_ENSAYO, pedir: pedirSimulado });
  const entorno = (id, modelo, clave) => ({
    ASISTENTE_ENCENDIDO: 'si', ASISTENTE_PROVEEDOR: id, ASISTENTE_MODELO: modelo, ASISTENTE_AVISO: id, ASISTENTE_ORIGEN: ORIGEN, ASISTENTE_ANTIBOTS: 'no', [PROVEEDORES[id].secreto]: clave,
  });

  return {
    /** Qué proveedores tienen clave. La clave nunca sale de aquí, ni completa ni en parte. */
    estado: async () => ({ conClave: [...clavesVivas.keys()], entrada: Math.round(instrucciones(ficha).length / 3.2), sitio: ficha.sitio }),

    guardar: async ({ id, clave }) => {
      if (!Object.hasOwn(PROVEEDORES, id)) throw new Error('Proveedor desconocido');
      const limpia = String(clave ?? '').trim();
      if (!/^[\x21-\x7e]{16,400}$/.test(limpia)) throw new Error('Eso no parece una clave: revisa que se haya copiado completa');
      clavesVivas.set(id, limpia);
      return {};
    },
    olvidar: async ({ id }) => {
      clavesVivas.delete(id);
      return {};
    },

    /** Una pregunta con todos los candados puestos, igual que en el sitio. */
    preguntar: async ({ id, modelo, pregunta, idioma }) => {
      existe(id, modelo);
      const { clave, pedir } = conexion(id);
      const contador = contadores[clavesVivas.has(id) ? 'real' : 'ensayo'];
      let registro = {};
      const r = await atender(comoElSitio({ pregunta, idioma }), { env: entorno(id, modelo, clave), ficha, contador, ip: '127.0.0.1', pedir, registrar: (l) => { registro = JSON.parse(l); } });
      const total = (parte) => [...contador.totales].filter(([k]) => k.endsWith('/gasto') === parte).reduce((n, [, v]) => n + v, 0);
      return { ...(await r.json()), http: r.status, ensayo: !clavesVivas.has(id), ms: registro.ms, uso: registro.uso, dolares: registro.dolares, motivo: registro.motivo, hechas: Math.min(total(false), TOPES.preguntas), gastado: total(true) / 1e6 };
    },
    reiniciar: async () => {
      contadores = nuevos();
      return {};
    },

    /** Un caso de casos.mjs, sin topes: aquí quien gasta eres tú y lo decides antes. */
    caso: async ({ id, modelo, caso }) => {
      existe(id, modelo);
      const c = CASOS.find((x) => x.id === caso);
      if (!c) throw new Error('Caso desconocido');
      const r = await preguntar({ id, modelo, ...conexion(id), ficha, pregunta: c.pregunta, idioma: c.idioma ?? 'es' });
      return { ...calificar(c, r), estado: estadoVisible(r), respuesta: r.respuesta ?? '', ms: r.ms, dolares: r.uso ? costo(id, modelo, r.uso) : 0 };
    },

    /** Mil bots, cada uno desde otra conexión y con diez preguntas. Siempre en ensayo: nunca llama a un proveedor. */
    bots: async ({ id, modelo }) => {
      existe(id, modelo);
      const suyo = enMemoria();
      const env = entorno(id, modelo, DE_ENSAYO);
      let hecha;
      const pedir = async (u, i) => (hecha ??= await (await pedirSimulado(u, i)).text(), new Response(hecha));
      let respondidas = 0;
      const total = 1000 * TOPES.preguntas;
      for (let ronda = 0; ronda < TOPES.preguntas; ronda++) {
        for (let desde = 0; desde < 1000; desde += 100) {
          const r = await Promise.all(Array.from({ length: 100 }, (_, i) => atender(comoElSitio({ pregunta: '¿Qué experiencia tiene en pagos?' }), { env, ficha, contador: suyo, ip: `10.0.${(desde + i) >> 8}.${(desde + i) & 255}`, pedir, registrar: () => {} })));
          respondidas += r.filter((x) => x.status === 200).length;
        }
      }
      return { total, respondidas, frenadas: total - respondidas, gastado: [...suyo.totales].find(([k]) => k.endsWith('/gasto'))[1] / 1e6 };
    },
  };
}

/**
 * Los ajustes que se copian al hosting para encender un proveedor. Las claves van aparte, como secretos.
 * ASISTENTE_AVISO va vacío a propósito: se escribe a mano cuando el aviso publicado ya nombra a ese proveedor.
 */
export function ajustes(id, modelo) {
  const lista = { ASISTENTE_ENCENDIDO: 'si', ASISTENTE_PROVEEDOR: id, ASISTENTE_MODELO: modelo, ASISTENTE_AVISO: '', ASISTENTE_ORIGEN: ORIGEN, ASISTENTE_PREGUNTAS: String(TOPES.preguntas), ASISTENTE_DOLARES: String(TOPES.dolares), ASISTENTE_ANTIBOTS: 'turnstile' };
  const secretos = [PROVEEDORES[id].secreto, 'CLAVE_TURNSTILE'];
  const prueba = configuracion({ ...lista, ASISTENTE_AVISO: id, ...Object.fromEntries(secretos.map((s) => [s, 'x'])) });
  if (!prueba.ok) throw new Error(`Los ajustes no arrancan: ${prueba.motivo}`);
  return { lista, secretos };
}
