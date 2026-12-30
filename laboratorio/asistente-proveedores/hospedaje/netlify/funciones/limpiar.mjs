// Cada hora borra los conteos de días anteriores: el aviso de privacidad lo promete.
import { getStore } from '@netlify/blobs';
import { hoy } from '../../../candados.mjs';

export async function limpiar(almacen) {
  const dia = hoy();
  const { blobs } = await almacen.list();
  await Promise.all(blobs.filter((b) => !b.key.startsWith(`${dia}/`)).map((b) => almacen.delete(b.key)));
}

export default () => limpiar(getStore({ name: 'asistente', consistency: 'strong' }));

export const config = { schedule: '@hourly' };
