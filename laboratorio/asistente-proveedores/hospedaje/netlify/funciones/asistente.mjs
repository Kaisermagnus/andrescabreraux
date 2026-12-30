// El asistente en Netlify Functions. El sitio se queda en GitHub Pages: aquí solo viven las claves y esta función.
import { getStore } from '@netlify/blobs';
import ficha from '../../../../../dist-asistente/ficha.mjs';
import { atender } from '../../../nucleo.mjs';
import { contador } from '../contador.mjs';

export default (peticion, contexto) =>
  atender(peticion, { env: process.env, ficha, contador: contador(getStore({ name: 'asistente', consistency: 'strong' })), ip: contexto.ip });

export const config = {
  path: '/asistente',
  // Corta la ráfaga antes de que llegue al código. Netlify puede tardar hasta 10 segundos en aplicarlo.
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
