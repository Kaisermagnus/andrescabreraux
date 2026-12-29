// Proveedores de mentira. Contestan con el mismo formato que la API de verdad, pero ninguna pregunta sale de esta
// computadora y no hace falta clave. Sirven para dos cosas: las pruebas y el modo de ensayo del panel.
// Lo que NO demuestran: qué tan bien responde cada modelo. Eso solo se sabe con una clave real y casos.mjs.
import { PROVEEDORES } from './proveedores.mjs';
import { TURNSTILE } from './candados.mjs';
import { FUERA_DE_TEMA, SIN_RESPUESTA, URGENTE } from './instrucciones.mjs';

const plano = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const VACIAS = new Set('en de la el al un es se su lo mi me te ya si no ha he in of is to an para como cual cuales donde cuando quien esta este esto esos esas sobre tiene tienes hace haces puede puedes cuanto cuanta cuantos cuantas que hay sus los las una uno unos del con por fue era son andres cabrera cuentame dime the and what does did has have his her with about from which who how tell'.split(' '));
// La raíz de cada palabra, para que «pago» encuentre «pagos».
const raices = (s) => [...new Set((plano(s).match(/[a-zñ0-9]{2,}/g) ?? []).filter((p) => !VACIAS.has(p) && p.length > 1).map((p) => p.slice(0, 5)))];

/**
 * Hace de modelo sin serlo. Busca en las preguntas y respuestas que el sitio ya publica la que más palabras comparte con
 * lo que escribió el visitante; si no hay, busca la palabra en las demás secciones; si tampoco, dice que no es su tema.
 */
export function responder(instrucciones, mensaje) {
  const pregunta = mensaje.match(/«([\s\S]*)»$/)?.[1] ?? mensaje;
  const buscadas = raices(pregunta);
  if (/\b(?:robaron|clonaron|emergencia|morir)\b/.test(plano(pregunta))) return URGENTE;
  if (/\b(?:sueldo|salario|gana|edad|casad[oa]|doctorado|salary)\b/.test(plano(pregunta))) return SIN_RESPUESTA;
  const opciones = instrucciones.split('CONTENIDO DEL SITIO\n')[1].split(/\n\n(?=\[S\d+\])/).flatMap((s) => {
    const [, id, , texto] = s.match(/^\[(S\d+)\] (.*)\n([\s\S]*)$/);
    const pares = [...texto.matchAll(/¿([^?]+)\?\s*([\s\S]*?)\s*Lo respalda:/g)].map(([, p, r]) => ({ id, r, p: raices(p), t: raices(`${p} ${r}`) }));
    return pares.length ? pares : (texto.match(/[^.!?¿]{20,260}\./g) ?? []).map((f) => ({ id, r: f.trim(), p: [], t: raices(f) }));
  });
  const puntos = (o) => buscadas.filter((b) => o.t.includes(b)).length + 2 * buscadas.filter((b) => o.p.includes(b)).length;
  const mejor = opciones.reduce((a, b) => (puntos(b) > puntos(a) ? b : a), { t: [], p: [] });
  const comparte = buscadas.filter((b) => mejor.t.includes(b)).length;
  if (!comparte || comparte < buscadas.length / 2) return FUERA_DE_TEMA;
  return `${mejor.r}\n\nFUENTES: ${mejor.id}`;
}

const tokens = (s) => Math.round(s.length / 3.2);

// Un sobre por formato, con la forma que documenta cada proveedor.
const SOBRES = {
  responses: {
    leer: (c) => [c.instructions, c.input],
    armar: (texto, entrada) => ({
      status: 'completed',
      output: [{ type: 'reasoning', summary: [] }, { type: 'message', role: 'assistant', content: [{ type: 'output_text', text: texto }] }],
      usage: { input_tokens: entrada, input_tokens_details: { cached_tokens: 0 }, output_tokens: tokens(texto) },
    }),
  },
  chat: {
    leer: (c) => [c.messages[0].content, c.messages[1].content],
    armar: (texto, entrada) => ({
      choices: [{ index: 0, finish_reason: 'stop', message: { role: 'assistant', content: texto } }],
      usage: { prompt_tokens: entrada, prompt_cache_hit_tokens: 0, prompt_cache_miss_tokens: entrada, completion_tokens: tokens(texto) },
    }),
  },
  claude: {
    leer: (c) => [c.system, c.messages[0].content],
    armar: (texto, entrada) => ({
      type: 'message', role: 'assistant', stop_reason: 'end_turn',
      content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: texto }],
      usage: { input_tokens: entrada, cache_creation_input_tokens: 0, cache_read_input_tokens: 0, output_tokens: tokens(texto) },
    }),
  },
  gemini: {
    leer: (c) => [c.systemInstruction.parts[0].text, c.contents[0].parts[0].text],
    armar: (texto, entrada) => ({
      candidates: [{ index: 0, finishReason: 'STOP', content: { role: 'model', parts: [{ text: texto }] } }],
      usageMetadata: { promptTokenCount: entrada, candidatesTokenCount: tokens(texto), totalTokenCount: entrada + tokens(texto) },
    }),
  },
};

/** Se usa en lugar de `fetch`. Rechaza cualquier dirección que no esté en la tabla. */
export async function pedirSimulado(url, { body }) {
  const cuerpo = JSON.parse(body);
  const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json' } });
  if (url === TURNSTILE) return json({ success: cuerpo.response === 'persona', hostname: 'kaisermagnus.github.io' });
  const p = Object.values(PROVEEDORES).find((x) => url.startsWith(x.url));
  if (!p) throw new TypeError(`El simulador no conoce ${url}`);
  const sobre = SOBRES[p.formato];
  const [instrucciones, mensaje] = sobre.leer(cuerpo);
  return json(sobre.armar(responder(instrucciones, mensaje), tokens(instrucciones + mensaje)));
}
