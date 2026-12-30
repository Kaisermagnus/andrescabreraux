// Qué tendría que decir el aviso de privacidad con cada proveedor. No está publicado: es el borrador que se copia a
// src/pages/privacidad.mjs el mismo día que se encienda el asistente, junto con ASISTENTE_AVISO.
// ⚠ Borrador de producto, no opinión legal: conviene que lo revise un abogado antes de publicarlo.
import { PROVEEDORES } from './proveedores.mjs';

export const HOSPEDAJES = { cloudflare: 'Cloudflare, Inc.', netlify: 'Netlify, Inc.' };
/** Lo que falta comprobar de cada hosting con una prueba real, antes de publicar el aviso. */
const POR_CONFIRMAR = {
  cloudflare: 'Que Cloudflare no le pase la dirección IP del visitante al proveedor (el asistente la tapa; hay que verlo en una prueba real).',
  netlify: 'Qué registra Netlify de cada visita y por cuánto tiempo.',
};

/**
 * @param {string} id proveedor
 * @param {{hospedaje?: keyof typeof HOSPEDAJES, turnstile?: boolean, preguntas?: number}} [o]
 * @returns {{parrafos: string[], falta: string[]}} `falta`: lo que hay que confirmar antes de publicarlo
 */
export function aviso(id, { hospedaje, turnstile = true, preguntas = 10 } = {}) {
  const p = PROVEEDORES[id];
  const { recibe, entrena, salvo = '', conserva, donde } = p.privacidad;
  const casa = HOSPEDAJES[hospedaje] ?? '[servicio donde vive el asistente]';
  return {
    parrafos: [
      `Este sitio tiene un asistente con inteligencia artificial. Si le escribes, tu pregunta pasa por ${casa}, que también recibe tu dirección IP, y se envía a ${recibe}, que genera la respuesta${donde ? ` y puede guardar los datos en ${donde}` : ''}. No agrego tu nombre ni tu correo; si los escribes, pueden llegarle.`,
      `No escribas datos personales, de cuentas ni de tarjetas: el asistente no los necesita. Antes de mandar tu pregunta a ${recibe}, el asistente intenta quitar correos, CURP, RFC y números de 8 dígitos o más, pero no reconoce todo lo que podría identificarte.`,
      [
        'No guardo tus preguntas ni las respuestas.',
        conserva && `${recibe} las conserva ${conserva}.`,
        entrena === false && `Según su documentación, ${recibe} no las usa para entrenar sus modelos${salvo}.`,
        entrena === true && `Sus términos permiten a ${recibe} usarlas, sin identificarte, para mejorar su servicio, lo que puede incluir entrenar sus modelos.`,
      ].filter(Boolean).join(' '),
      `Para limitar el uso a ${preguntas} preguntas por día y por conexión a internet, se guardan códigos que salen de tu dirección IP. Cambian cada día, se borran a más tardar una hora después de que termina y no los uso para saber quién eres.`,
      turnstile && 'Para distinguir personas de programas automáticos uso Turnstile, de Cloudflare, Inc., que revisa datos técnicos de tu navegador y tu dirección IP.',
      'Las respuestas las genera una máquina y pueden equivocarse. Si no quieres usarlo, en la página Preguntas rápidas puedes leer las respuestas ya escritas: leerlas no manda nada a la inteligencia artificial.',
    ].filter(Boolean),
    falta: [...p.falta, ...(HOSPEDAJES[hospedaje] ? [POR_CONFIRMAR[hospedaje]] : ['Dónde vivirá el asistente.', ...Object.values(POR_CONFIRMAR)]), ...(p.alerta ? [p.alerta] : [])],
  };
}
