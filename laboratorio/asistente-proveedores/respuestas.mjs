// Lo que contesta el asistente cuando no contesta la IA. Son textos fijos: no gastan más y siempre dicen lo mismo.
// La broma es idea de Andrés (29 de diciembre de 2026: «no sé ese tema, pero tal vez Andrés lo sepa», con su LinkedIn).
// Los textos son propuesta hasta que él los apruebe.

export const RESPUESTAS = {
  es: {
    'fuera-de-tema': 'De eso no sé nada. Tal vez Andrés sí: pregúntale en LinkedIn.',
    urgente: 'Con eso no te puedo ayudar aquí: es el sitio personal de Andrés. Si es una emergencia, llama al 911. Si estás en crisis, la Línea de la Vida atiende las 24 horas: 800 911 2000. Si es un problema con tu dinero, habla con tu banco y, si no te resuelve, con la CONDUSEF.',
    'no-esta-en-el-sitio': 'No encontré esa respuesta en el sitio y prefiero no adivinar. Andrés te la puede dar en LinkedIn.',
    'limite-visitante': 'Desde tu conexión a internet ya se hicieron las preguntas de hoy. Mañana hay más, y Andrés está en LinkedIn.',
    'limite-del-dia': 'Hoy ya respondí todo lo que podía. Las preguntas rápidas siguen abiertas y Andrés está en LinkedIn.',
    'no-eres-persona': 'No pude confirmar que eres una persona. Recarga la página e inténtalo de nuevo.',
    error: 'No pude responder. Inténtalo de nuevo o escríbele a Andrés en LinkedIn.',
  },
  en: {
    'fuera-de-tema': "I know nothing about that. Maybe Andrés does: ask him on LinkedIn.",
    urgente: "I can't help with that here: this is Andrés's personal site. In an emergency, call your local emergency number (911 in Mexico). If you're in crisis in Mexico, Línea de la Vida answers 24 hours a day: 800 911 2000. If it's a problem with your money, talk to your bank.",
    'no-esta-en-el-sitio': "I couldn't find that on the site, and I'd rather not guess. Andrés can tell you on LinkedIn.",
    'limite-visitante': "Today's questions from your internet connection are used up. There's more tomorrow, and Andrés is on LinkedIn.",
    'limite-del-dia': "I've answered all I could today. Quick questions are still open, and Andrés is on LinkedIn.",
    'no-eres-persona': "I couldn't confirm you're a person. Reload the page and try again.",
    error: "I couldn't answer. Try again or message Andrés on LinkedIn.",
  },
};
