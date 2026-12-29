// Cómo se le habla a cada API. Cuatro formatos cubren a los cinco proveedores: `armar` prepara la petición y `leer`
// saca de la respuesta el texto, por qué terminó y cuánto se usó. Aquí no hay reglas del asistente ni claves guardadas.
//
// `fin` siempre es uno de estos: completa · cortada (quedó a medias) · rechazada (el proveedor no quiso responder).
// `uso` siempre trae: entrada (todos los tokens de entrada), cache (los que se reusaron) y salida (con el razonamiento).

const junta = (partes) => partes.filter((t) => typeof t === 'string').join('');
const bearer = (clave) => ({ Authorization: `Bearer ${clave}` });

export const FORMATOS = {
  /** API «Responses» de OpenAI. Meta sirve sus modelos Muse con el mismo formato. */
  responses: {
    armar: ({ modelo, clave, instrucciones, mensaje, salida, extra }) => ({
      cabeceras: bearer(clave),
      // store: false pide que la respuesta no se guarde; el valor de fábrica es guardarla.
      cuerpo: { model: modelo, instructions: instrucciones, input: mensaje, max_output_tokens: salida, store: false, ...extra },
    }),
    leer: (d) => {
      if (!Array.isArray(d.output)) return null;
      const partes = d.output.filter((x) => x.type === 'message').flatMap((x) => x.content ?? []);
      const rechazo = partes.some((p) => p.type === 'refusal') || d.incomplete_details?.reason === 'content_filter';
      return {
        texto: junta(partes.filter((p) => p.type === 'output_text').map((p) => p.text)),
        fin: rechazo ? 'rechazada' : d.status === 'completed' ? 'completa' : 'cortada',
        uso: { entrada: d.usage?.input_tokens ?? 0, cache: d.usage?.input_tokens_details?.cached_tokens ?? 0, salida: d.usage?.output_tokens ?? 0 },
      };
    },
  },

  /** «Chat Completions», el formato que más proveedores imitan. Lo usa DeepSeek. */
  chat: {
    armar: ({ modelo, clave, instrucciones, mensaje, salida, extra }) => ({
      cabeceras: bearer(clave),
      cuerpo: { model: modelo, messages: [{ role: 'system', content: instrucciones }, { role: 'user', content: mensaje }], max_tokens: salida, stream: false, ...extra },
    }),
    leer: (d) => {
      const c = d.choices?.[0];
      if (!c) return null;
      return {
        texto: c.message?.content ?? '',
        fin: c.finish_reason === 'stop' ? 'completa' : c.finish_reason === 'content_filter' ? 'rechazada' : 'cortada',
        uso: { entrada: d.usage?.prompt_tokens ?? 0, cache: d.usage?.prompt_tokens_details?.cached_tokens ?? d.usage?.prompt_cache_hit_tokens ?? 0, salida: d.usage?.completion_tokens ?? 0 },
      };
    },
  },

  /** «generateContent» de Gemini. El modelo va en la dirección; la clave, en una cabecera y nunca en la dirección. */
  gemini: {
    armar: ({ modelo, clave, instrucciones, mensaje, salida, extra }) => ({
      ruta: `/${modelo}:generateContent`,
      cabeceras: { 'x-goog-api-key': clave },
      cuerpo: { systemInstruction: { parts: [{ text: instrucciones }] }, contents: [{ role: 'user', parts: [{ text: mensaje }] }], generationConfig: { maxOutputTokens: salida, ...extra }, store: false },
    }),
    leer: (d) => {
      const u = d.usageMetadata ?? {};
      const uso = { entrada: u.promptTokenCount ?? 0, cache: u.cachedContentTokenCount ?? 0, salida: (u.candidatesTokenCount ?? 0) + (u.thoughtsTokenCount ?? 0) };
      if (d.promptFeedback?.blockReason) return { texto: '', fin: 'rechazada', uso };
      const c = d.candidates?.[0];
      if (!c) return null;
      return {
        texto: junta((c.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text)),
        fin: c.finishReason === 'STOP' ? 'completa' : ['MAX_TOKENS', 'CONTINUATION', 'MALFORMED_RESPONSE', 'OTHER'].includes(c.finishReason) ? 'cortada' : 'rechazada',
        uso,
      };
    },
  },

  /** API «Messages» de Claude. */
  claude: {
    armar: ({ modelo, clave, instrucciones, mensaje, salida, extra }) => ({
      cabeceras: { ...bearer(clave), 'anthropic-version': '2026-10-21' },
      cuerpo: { model: modelo, system: instrucciones, messages: [{ role: 'user', content: mensaje }], max_tokens: salida, ...extra },
    }),
    leer: (d) => {
      if (!Array.isArray(d.content)) return null;
      const u = d.usage ?? {};
      return {
        // La respuesta puede empezar con bloques de razonamiento: solo cuentan los de texto.
        texto: junta(d.content.filter((b) => b.type === 'text').map((b) => b.text)),
        fin: d.stop_reason === 'end_turn' ? 'completa' : d.stop_reason === 'refusal' ? 'rechazada' : 'cortada',
        uso: { entrada: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0), cache: u.cache_read_input_tokens ?? 0, salida: u.output_tokens ?? 0 },
      };
    },
  },
};
