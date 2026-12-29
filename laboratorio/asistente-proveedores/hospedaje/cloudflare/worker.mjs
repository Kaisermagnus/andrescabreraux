// El asistente en Cloudflare Workers. El sitio se queda en GitHub Pages: aquí solo viven las claves y esta función.
import { DurableObject } from 'cloudflare:workers';
import ficha from '../../../../dist-asistente/ficha.mjs';
import { atender } from '../../nucleo.mjs';
import { TURNSTILE, hoy } from '../../candados.mjs';

/** Un solo contador para todo el asistente: procesa las sumas de una en una y nunca se pierde ninguna. */
export class Contador extends DurableObject {
  async sumar(llave, cuanto) {
    const total = ((await this.ctx.storage.get(llave)) ?? 0) + cuanto;
    await this.ctx.storage.put(llave, total);
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now() + 3600_000);
    return total;
  }

  /** Cada hora, mientras quede algo guardado, borra los conteos de días anteriores. */
  async alarm() {
    const dia = hoy();
    const llaves = [...(await this.ctx.storage.list()).keys()];
    const viejas = llaves.filter((k) => !k.startsWith(`${dia}/`));
    for (let i = 0; i < viejas.length; i += 128) await this.ctx.storage.delete(viejas.slice(i, i + 128));
    if (viejas.length < llaves.length) await this.ctx.storage.setAlarm(Date.now() + 3600_000);
  }
}

/**
 * Cloudflare puede agregar la dirección IP del visitante cuando un Worker llama a un servidor que no pasa por Cloudflare.
 * Se puede escribir otra encima (developers.cloudflare.com/fundamentals/reference/http-headers/): aquí va la que
 * Cloudflare usa para los Workers. Antes de encender el asistente hay que verlo en una prueba real.
 */
const SIN_IP = '2a06:98c0:3600::103';
const pedir = (url, o) => {
  const cabeceras = new Headers(o.headers);
  if (url !== TURNSTILE) cabeceras.set('CF-Connecting-IP', SIN_IP);
  return fetch(url, { ...o, headers: cabeceras });
};

export default {
  fetch: (peticion, env) =>
    atender(peticion, { env, ficha, contador: env.CONTADOR?.getByName('asistente'), ip: peticion.headers.get('CF-Connecting-IP'), pedir }),
};
