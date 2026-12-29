// Los cinco proveedores, uno por entrada. Es la única tabla que se edita para cambiar un modelo, un precio o sumar otro.
// Aquí nunca va una clave: `secreto` es solo el nombre con el que la clave se guarda en el hosting.
//
// Los nombres empiezan con CLAVE_ a propósito. Netlify llena por su cuenta OPENAI_API_KEY, ANTHROPIC_API_KEY y
// GEMINI_API_KEY con claves suyas y cobra ese uso a tu cuenta de Netlify (docs.netlify.com/build/ai-gateway/overview):
// con nombres propios, el asistente nunca toma una clave que tú no pusiste.
//
// Precios en dólares por millón de tokens, leídos en la documentación oficial en la fecha de `verificado`. `cache` es lo
// que cuesta un token de entrada repetido. El primer modelo de cada lista es el que se usa si no eliges otro.
// `privacidad` alimenta el aviso (aviso.mjs): solo dice lo que se leyó en una página oficial; lo demás va en `falta`.

export const PROVEEDORES = {
  openai: {
    nombre: 'OpenAI',
    formato: 'responses',
    url: 'https://api.openai.com/v1/responses',
    secreto: 'CLAVE_OPENAI',
    modelos: [
      { id: 'gpt-6-luna', nombre: 'GPT-6 Luna', entrada: 0.1, cache: 0.01, salida: 0.5 },
      { id: 'gpt-6.1-terra', nombre: 'GPT-6.1 Terra', entrada: 1, cache: 0.05, salida: 5 },
    ],
    // Sin puntos de caché no se cobra por guardar el texto repetido (cuesta 25 % más y solo conviene con mucho tráfico).
    extra: { reasoning: { effort: 'none' }, prompt_cache_options: { mode: 'explicit' } },
    claves: 'https://platform.openai.com/api-keys',
    freno: 'Saldo y tope por clave',
    tope: 'Saldo prepagado desde $5 y tope de gasto por clave. La recarga automática viene encendida: apágala.',
    mexico: 'Sí, en su lista oficial de países.',
    privacidad: { recibe: 'OpenAI', entrena: false, conserva: 'hasta 30 días, para detectar abuso', donde: null },
    falta: ['Dónde guarda los datos.', 'La entidad que firma con un cliente en México.'],
    verificado: '2026-12-23',
    fuentes: ['https://developers.openai.com/api/docs/pricing', 'https://developers.openai.com/api/docs/guides/your-data.md', 'https://developers.openai.com/api/docs/guides/spend-limits.md', 'https://help.openai.com/en/articles/8264778'],
  },

  gemini: {
    nombre: 'Gemini',
    formato: 'gemini',
    url: 'https://generativelanguage.googleapis.com/v1beta/models',
    secreto: 'CLAVE_GEMINI',
    modelos: [
      { id: 'gemini-3.5-flash-lite', nombre: 'Gemini 3.5 Flash-Lite', entrada: 0.3, cache: 0.03, salida: 2.5 },
      { id: 'gemini-helium', nombre: 'Gemini Helium', entrada: 1.5, cache: 0.075, salida: 7.5 },
    ],
    extra: { thinkingConfig: { thinkingLevel: 'minimal' } },
    claves: 'https://aistudio.google.com/apikey',
    freno: 'Saldo y tope por proyecto',
    tope: 'Saldo prepagado desde $5; la recarga automática es opcional. El tope por proyecto es experimental y tarda unos 10 minutos.',
    mexico: 'Sí, en su lista oficial de países.',
    privacidad: { recibe: 'Google', entrena: false, nota: 'No, si pagas', salvo: ', salvo los que usa para hacer cumplir sus políticas', conserva: '55 días, para detectar abuso', donde: null },
    alerta: 'Solo con facturación activa. En el plan gratis, Google usa lo que escriben para mejorar sus productos y personas pueden leerlo. En AI Studio, apaga también los registros: vienen encendidos y duran 55 días.',
    falta: ['Dónde guarda los datos.', 'Cómo nombrarlo: con facturación en México firma Google Cloud México, S. de R.L. de C.V.', 'Sus términos piden uso profesional y no dirigirlo a menores de 18 años.', 'Los precios: la copia oficial que leí es de octubre.'],
    verificado: '2026-10-28',
    fuentes: ['https://aistudio.google.com/docs/pricing', 'https://aistudio.google.com/docs/choosing-a-model', 'https://ai.google.dev/gemini-api/terms', 'https://ai.google.dev/gemini-api/docs/usage-policies', 'https://ai.google.dev/gemini-api/docs/logs-policy', 'https://aistudio.google.com/docs/billing', 'https://ai.google.dev/gemini-api/docs/available-regions'],
  },

  claude: {
    nombre: 'Claude',
    formato: 'claude',
    url: 'https://api.anthropic.com/v1/messages',
    secreto: 'CLAVE_CLAUDE',
    modelos: [
      { id: 'claude-haiku-5-5', nombre: 'Claude Haiku 5.5', entrada: 0.1, cache: 0.01, salida: 0.5 },
      { id: 'claude-sonnet-5-6', nombre: 'Claude Sonnet 5.6', entrada: 2, cache: 0.1, salida: 10 },
    ],
    extra: { output_config: { effort: 'medium' } },
    claves: 'https://platform.claude.com/keys/api-keys',
    freno: 'Saldo y tope mensual',
    tope: 'Saldo prepagado desde $5 y tope mensual por espacio de trabajo. Sin saldo, se corta.',
    mexico: 'Sí, en su lista oficial de países.',
    privacidad: { recibe: 'Anthropic', entrena: false, conserva: 'hasta 30 días; si sus sistemas las marcan por posible abuso, hasta 2 años, o lo que pida la ley', donde: null },
    falta: ['Dónde guarda los datos.', 'La entidad que firma con un cliente en México.'],
    verificado: '2026-12-29',
    fuentes: ['https://platform.claude.com/docs/en/about-claude/pricing', 'https://platform.claude.com/docs/en/manage-claude/api-and-data-retention', 'https://platform.claude.com/docs/en/api/supported-regions'],
  },

  meta: {
    // «Muse» es la familia de modelos y «Meta Model API» el servicio que los atiende: una sola API y una sola clave.
    // La suscripción «Muse Code» es otra cosa: no sirve para esto, y su modo «Contributor» sí entrena con lo que recibe.
    nombre: 'Meta (Muse)',
    formato: 'responses',
    url: 'https://api.meta.ai/v1/responses',
    secreto: 'CLAVE_META',
    modelos: [
      { id: 'muse-ember-1.1', nombre: 'Muse Ember 1.1', entrada: 0.07, cache: 0.002, salida: 0.35 },
      { id: 'muse-spark-1.3', nombre: 'Muse Spark 1.3', entrada: 1.25, cache: 0.15, salida: 4.25 },
    ],
    extra: { reasoning: { effort: 'minimal' } }, // no se puede apagar: «none» da error y sin este ajuste usa el máximo
    claves: 'https://dev.meta.ai/',
    freno: 'Ninguno',
    tope: 'Sin tope: cobra a la tarjeta y solo avisa por correo. El único freno es el del asistente.',
    mexico: 'No lo dice por nombre. México tampoco está en su lista de territorios restringidos.',
    privacidad: { recibe: 'Meta Platforms, Inc.', entrena: false, conserva: 'el tiempo que considere necesario, sin decir cuántos días', donde: null },
    falta: ['Dónde guarda los datos.'],
    verificado: '2026-12-28',
    fuentes: ['https://dev.meta.ai/docs/models.md', 'https://dev.meta.ai/docs/pricing-rate-limits.md', 'https://dev.meta.ai/help/billing/spend-limit-alert', 'https://dev.meta.ai/legal/geographic-use-policy', 'https://dev.meta.ai/legal/commitments', 'https://dev.meta.ai/legal/terms-of-service'],
  },

  deepseek: {
    nombre: 'DeepSeek',
    formato: 'chat',
    url: 'https://api.deepseek.com/chat/completions',
    secreto: 'CLAVE_DEEPSEEK',
    modelos: [
      // Precio de hora pico (de 1 a 4 y de 6 a 10, hora UTC, de lunes a viernes); fuera de ella cuesta la mitad.
      { id: 'deepseek-flash', nombre: 'DeepSeek Flash', entrada: 0.3, cache: 0.006, salida: 1.2 },
      { id: 'deepseek-v4-pro', nombre: 'DeepSeek V4 Pro', entrada: 1.32, cache: 0.044, salida: 3.96 },
    ],
    extra: { thinking: { type: 'disabled' } },
    claves: 'https://platform.deepseek.com/api_keys',
    freno: 'Solo el saldo',
    tope: 'Saldo prepagado. Sin saldo, se corta.',
    mexico: 'No lo menciona.',
    privacidad: { recibe: 'Hangzhou DeepSeek Artificial Intelligence Co., Ltd.', entrena: true, conserva: null, donde: 'China' },
    alerta: 'Guarda los datos en China y sus términos le permiten usar lo escrito, sin identificar a nadie, para mejorar su servicio.',
    falta: ['El plazo de conservación.', 'Un contrato de tratamiento de datos (DPA).'],
    verificado: '2026-12-28',
    fuentes: ['https://api-docs.deepseek.com/quick_start/pricing', 'https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html', 'https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html'],
  },
};
