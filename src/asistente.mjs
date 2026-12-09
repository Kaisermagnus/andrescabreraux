// «Preguntas rápidas»: respuestas fijas sobre el perfil de Andrés, tomadas de lo que el sitio ya publica.
// No es IA (Andrés, 9 de diciembre de 2026: primero reglas fijas; la versión con IA viene después, sobre este mismo banco).
// Reglas de contenido:
//   - Cada respuesta dice solo lo que ya dice la sección que enlaza. `npm run verify` falla si una cifra de la respuesta
//     no aparece en esa sección, o si la sección tiene una marca de pendiente.
//   - Tercera persona («Andrés lleva…»): nadie debe creer que chatea con él. El empleador va como «un agregador de pagos»;
//     su nombre está en el CV enlazado.
//   - Un perfil o una respuesta con `requiere` no se publica mientras exista alguna de esas marcas de pendiente.
//     Consultoría y Mentoría esperan a que se resuelva el contrato y el alta en el SAT (/trabajemos/).
//   - Nada de lo que se escribe sale del navegador: la búsqueda de la regla corre en src/js/sitio.js (bloque 6).
import { esc } from './components.mjs';
import { SINONIMOS } from './busqueda.mjs';
import { site } from './site.mjs';

export const NOMBRE = 'Preguntas rápidas';
export const AVISO = 'Respuestas fijas, tomadas de este sitio. No es IA ni es Andrés en vivo.';

/** Los perfiles de «¿Qué te trae por aquí?», con el mismo nombre que en la portada. */
export const PERFILES = [
  { id: 'reclutador', nombre: 'Reclutas talento' },
  { id: 'manager', nombre: 'Contratas para tu equipo' },
  { id: 'proyectos', nombre: 'Necesitas construir un producto' },
  { id: 'consultoria', nombre: 'Buscas una consultoría', requiere: ['trabajemos-legal'] },
  { id: 'mentoria', nombre: 'Quieres una mentoría', requiere: ['trabajemos-legal', 'mentoria-formato'] },
];

// Secciones que respaldan las respuestas: [texto del enlace, ruta]. El texto dice la sección y dónde vive.
const V = {
  cvPerfil: ['Perfil profesional, en el CV', '/cv/#cv-perfil'],
  cvHab: ['Habilidades, en el CV', '/cv/#cv-hab'],
  cvExp: ['Experiencia profesional, en el CV', '/cv/#cv-exp'],
  cvEdu: ['Educación y certificaciones, en el CV', '/cv/#cv-edu'],
  cvIdiomas: ['Idiomas, en el CV', '/cv/#cv-idiomas'],
  cv: ['CV y Resume', '/cv/'],
  resume: ['Resume en inglés', '/cv/resume/'],
  trayectoria: ['Trayectoria en resumen, en la portada', '/#rc-t'],
  queHago: ['Lo que hago, en la portada', '/#que-hago'],
  proceso: ['Mi proceso, en Sobre mí', '/sobre-mi/#proceso'],
  distinto: ['Lo que hago distinto, en Sobre mí', '/sobre-mi/#lo-que-hago-distinto'],
  caso00: ['Caso 00: transferencias móviles y Guías de Banxico', '/portfolio/guias-banxico/'],
  casoIa: ['Cómo uso la IA, en el Caso 01', '/portfolio/este-sitio/#ia'],
  casoSeg: ['Qué protege la seguridad, en el Caso 01', '/portfolio/este-sitio/#seguridad'],
  portfolio: ['Portfolio', '/portfolio/'],
  prd: ['Qué incluye mi PRD, en Portfolio', '/portfolio/#prd'],
  vista: ['En una vista, en Cómo pienso', '/como-pienso/#en-una-vista'],
  cumplimiento: ['El pilar: cumplimiento, en Cómo pienso', '/como-pienso/#cumplimiento'],
  accesibilidad: ['Accesibilidad', '/accesibilidad/'],
  proyectos: ['Proyectos, en Trabajemos', '/trabajemos/#proyectos'],
  empezar: ['Cómo empezamos, en Trabajemos', '/trabajemos/#empezar'],
  consultoria: ['Consultoría, en Trabajemos', '/trabajemos/#consultoria'],
  mentoria: ['Mentoría, en Trabajemos', '/trabajemos/#mentoria'],
  abierto: ['Lo que comparto abierto, en Trabajemos', '/trabajemos/#abierto'],
  nota: ['«Podrá» no es «deberá», en Notas', '/notas/podra-no-es-debera/'],
  privacidad: ['Aviso de privacidad', '/privacidad/'],
  linkedin: ['Escribir en LinkedIn', site.linkedin],
};

/**
 * El banco. `claves`: basta una (frase o palabra distintiva). `apoyo`: hacen falta dos.
 * Una frase de varias palabras pesa más que una palabra suelta, así gana la respuesta más específica.
 * Las tres primeras de cada perfil se ofrecen como botones.
 */
export const BANCO = [
  // Perfil 1 · Reclutas talento
  { id: 'R1', perfil: 'reclutador', p: '¿Qué rol busca?', r: 'Roles de Product Designer y UX Research en pagos, banca digital y fintech, híbridos o remotos.', ver: [V.cvPerfil],
    claves: ['busca', 'buscando', 'vacante', 'disponible', 'remoto', 'híbrido', 'modalidad', 'home office', 'tipo de rol'], apoyo: ['rol', 'trabajo', 'empleo', 'oportunidad'] },
  { id: 'R2', perfil: 'reclutador', p: '¿Cuántos años de experiencia tiene?', r: '16 años en digital, más de 10 en diseño de experiencia de usuario y más de 4 en servicios financieros.', ver: [V.trayectoria],
    claves: ['años', 'años de experiencia', 'cuántos años', 'trayectoria', 'seniority', 'senior'], apoyo: ['experiencia', 'tiempo', 'carrera'] },
  { id: 'R3', perfil: 'reclutador', p: '¿Habla inglés?', r: 'Español nativo e inglés nivel B2. Su Resume en inglés ocupa una página.', ver: [V.cvIdiomas, V.resume],
    claves: ['inglés', 'english', 'idioma', 'idiomas', 'bilingüe'], apoyo: ['nivel', 'habla'] },
  { id: 'R4', perfil: 'reclutador', p: '¿Cuál es su cargo actual?', r: 'Lead UX Researcher en un agregador de pagos en Zapopan, Jalisco, desde enero de 2025. Lidera el research y la estrategia de usabilidad de sus cuatro verticales.', ver: [V.cvExp],
    claves: ['cargo', 'puesto', 'dónde trabaja', 'en qué empresa', 'empresa actual', 'trabaja actualmente', 'trabajo actual', 'empleo actual'], apoyo: ['actual', 'actualmente', 'empresa', 'trabaja'] },
  { id: 'R5', perfil: 'reclutador', p: '¿Tiene CV para ATS o en PDF?', r: 'Sí. El CV en español y el Resume en inglés van en una columna, legibles por ATS, y se guardan en PDF con «Imprimir o guardar PDF».', ver: [V.cv],
    claves: ['cv', 'pdf', 'ats', 'descargar', 'currículum', 'resume', 'imprimir', 'hoja de vida'], apoyo: ['documento', 'archivo'] },
  { id: 'R6', perfil: 'reclutador', p: '¿Qué volumen de research tiene?', r: 'Más de 600 entrevistas y pruebas de usabilidad. En pagos: 70+ entrevistas, 100+ pruebas de usabilidad, 30+ estudios de card sorting y 10+ de tree testing.', ver: [V.cvPerfil, V.cvExp],
    claves: ['entrevistas', 'pruebas de usabilidad', 'volumen', 'cuántas pruebas', 'card sorting', 'tree testing'], apoyo: ['pruebas', 'research', 'cuántas', 'estudios'] },
  { id: 'R7', perfil: 'reclutador', p: '¿En qué productos de pagos ha trabajado?', r: 'Tarjeta presente (MPOS y Tap to Pay), tarjeta no presente (checkout y link de cobro), emisión BIN sponsor, frontend SPEI, crédito personal y micropréstamos, y cooperativas de consumo.', ver: [V.trayectoria],
    claves: ['productos de pagos', 'experiencia en pagos', 'mpos', 'tap to pay', 'checkout', 'spei', 'link de cobro', 'bin sponsor', 'tarjeta presente', 'tarjeta no presente', 'micropréstamos', 'cooperativas'], apoyo: ['pagos', 'productos', 'tarjetas', 'verticales'] },
  { id: 'R8', perfil: 'reclutador', p: '¿Qué estudió?', r: 'Ingeniería en Computación en la Universidad de Guadalajara, certificación Scrum Master (SMAC) y Python para análisis de datos (DataCamp y freeCodeCamp, 2024).', ver: [V.cvEdu],
    claves: ['estudios', 'estudió', 'universidad', 'título', 'certificación', 'certificaciones', 'educación', 'formación'], apoyo: ['carrera', 'scrum', 'python'] },

  // Perfil 2 · Contratas para tu equipo
  { id: 'M1', perfil: 'manager', p: '¿Cómo trabaja con un equipo?', r: 'Adapta el proceso de research de Nielsen Norman Group (descubrir, explorar, probar y escuchar) a Scrum o Shape Up. El research va un ciclo adelante de desarrollo.', ver: [V.proceso],
    claves: ['cómo trabaja', 'equipo', 'proceso', 'scrum', 'shape up', 'ágil', 'agile', 'metodología'], apoyo: ['trabajar', 'colabora', 'desarrollo'] },
  { id: 'M2', perfil: 'manager', p: '¿Tiene un caso que pueda revisar a fondo?', r: 'El Caso 00: transferencias móviles adaptadas a las Guías de Banxico, obligatorias el 14 de diciembre de 2026. Cada requisito se rastrea hasta su caso de prueba, sobre 670 transferencias simuladas.', ver: [V.caso00],
    claves: ['caso', 'casos', 'portfolio', 'portafolio', 'banxico', 'caso a fondo'], apoyo: ['ejemplo', 'revisar', 'evidencia'] },
  { id: 'M3', perfil: 'manager', p: '¿Cómo toma decisiones de diseño?', r: 'Primero pregunta si la norma lo permite. Luego pasa la decisión por cinco disciplinas: diseño persuasivo, influencia ética, usabilidad, comunicación de riesgo y accesibilidad cognitiva.', ver: [V.vista],
    claves: ['decisiones', 'toma decisiones', 'criterio', 'marco', 'cómo piensa', 'principios', 'framework'], apoyo: ['decide', 'diseño'] },
  { id: 'M4', perfil: 'manager', p: '¿Qué entrega en un PRD?', r: 'Nueve partes, cada una para el rol al que más le sirve: resumen ejecutivo, diagramas de flujo, historias de usuario, bocetos, casos de uso, reglas de cada campo y del sistema, pantallas a Figma, y épicas y tareas a Jira.', ver: [V.prd],
    claves: ['prd', 'documento de requisitos', 'requisitos', 'historias de usuario', 'criterios de aceptación', 'documentación'], apoyo: ['entrega', 'documento'] },
  { id: 'M5', perfil: 'manager', p: '¿Tiene experiencia con IA?', r: 'Llevó y evaluó el asistente IA de un dashboard de pagos: intención, exactitud, claridad y casos límite. En un empleo anterior lideró la iteración de prompts de apps basadas en OpenAI: la mitad del tiempo de desarrollo y 94 % de satisfacción.', ver: [V.queHago],
    claves: ['ia', 'inteligencia artificial', 'llm', 'chatbot', 'prompts', 'prompt', 'openai', 'asistente ia', 'gpt'], apoyo: ['asistente', 'experiencia'] },
  { id: 'M6', perfil: 'manager', p: '¿Sabe de accesibilidad?', r: 'Diseña con WCAG 2.1 AA y COGA del W3C, y fue Sr Usability & Accessibility Analyst en Coppel. Este sitio se revisa con axe-core en cada cambio.', ver: [V.accesibilidad, V.cvExp],
    claves: ['accesibilidad', 'wcag', 'coga', 'lector de pantalla', 'accesible', 'discapacidad'], apoyo: ['inclusivo', 'contraste'] },
  { id: 'M7', perfil: 'manager', p: '¿Programa?', r: 'Prototipa en código: HTML, CSS, JavaScript, React y Python. Este sitio lo llevó del research al despliegue con IA como copiloto, y él revisa y aprueba cada cambio.', ver: [V.cvHab, V.casoIa],
    claves: ['programa', 'programar', 'código', 'html', 'css', 'javascript', 'react', 'python', 'frontend', 'desarrollador', 'developer'], apoyo: ['desarrollo', 'git'] },
  { id: 'M8', perfil: 'manager', p: '¿Qué hace distinto?', r: 'Suma a Desarrollo y QA desde la primera sesión, prueba cada sesión con el equipo interno, entrega un reporte para toda la empresa y negocia el tiempo antes de recortar un método.', ver: [V.distinto],
    claves: ['distinto', 'diferente', 'diferencia', 'diferenciador', 'por qué contratarlo', 'qué lo hace'], apoyo: ['especial', 'único'] },

  // Perfil 3 · Necesitas construir un producto
  { id: 'P1', perfil: 'proyectos', p: '¿Qué incluye un proyecto?', r: 'Research con personas usuarias y lectura de la norma; PRD con historias, criterios de aceptación y casos de prueba; flujo, prototipo y diseño accesible; y código con pruebas, despliegue y seguridad.', ver: [V.proyectos],
    claves: ['proyecto', 'proyectos', 'construir', 'mvp', 'producto completo', 'entregables'], apoyo: ['incluye', 'desarrollar', 'app', 'aplicación'] },
  { id: 'P2', perfil: 'proyectos', p: '¿Cómo empezamos?', r: 'Le escribes por LinkedIn qué necesitas y para cuándo. Hablan 30 minutos y te manda una propuesta con alcance, entregables y fechas, o te recomienda a alguien mejor.', ver: [V.empezar], requiere: ['trabajemos-legal'],
    claves: ['cómo empezamos', 'cómo empezar', 'empezar', 'contratar', 'contratarlo', 'contratarte', 'propuesta', 'cotizar', 'cotización', 'trabajar juntos'], apoyo: ['iniciar', 'arrancar'] },
  { id: 'P3', perfil: 'proyectos', p: '¿Cómo se ve un proyecto terminado?', r: 'Como el Caso 00 y como este mismo sitio, el Caso 01: cada fase con su comprobante.', ver: [V.proyectos],
    claves: ['proyecto terminado', 'cómo se ve', 'resultado final', 'ejemplos de proyectos'], apoyo: ['terminado', 'resultado', 'ejemplo'] },
  { id: 'P4', perfil: 'proyectos', p: '¿Para qué productos?', r: 'Pagos, banca digital o servicios financieros en México que necesitan research, producto y construcción en una sola persona, con la regulación a la vista desde el primer día.', ver: [V.proyectos],
    claves: ['para qué productos', 'qué tipo de productos', 'tipo de producto', 'para quién', 'startup', 'banca digital', 'fundadores'], apoyo: ['tipo', 'industria', 'sector'] },
  { id: 'P5', perfil: 'proyectos', p: '¿Qué no incluye?', r: 'No opera dinero de terceros ni sustituye a tus socios regulados o a tu equipo de cumplimiento. Tampoco da asesoría legal ni toma proyectos que compitan con su empleador.', ver: [V.proyectos, V.empezar], requiere: ['trabajemos-legal'],
    claves: ['qué no incluye', 'no incluye', 'límites', 'operar dinero', 'no hace'], apoyo: ['excluye'] },
  { id: 'P6', perfil: 'proyectos', p: '¿Cómo cuida la seguridad?', r: 'Dice qué protege cada medida y hasta dónde, nunca «100 % seguro». En este sitio protege contra código inyectado por terceros y contra cambios publicados sin revisión, y no hay formularios ni cookies.', ver: [V.cumplimiento, V.casoSeg],
    claves: ['seguridad', 'ciberseguridad', 'seguro', 'protección', 'csp'], apoyo: ['proteger', 'riesgo'] },
  { id: 'P7', perfil: 'proyectos', p: '¿Usa IA para construir?', r: 'Sí, como copiloto: la IA escribe borradores de código y de texto y propone pruebas; él define qué se construye y aprueba cada cambio. Nada se publica sin pasar la verificación.', ver: [V.casoIa],
    claves: ['usa ia para construir', 'construye con ia', 'copiloto', 'con ia', 'ia para programar', 'vibe coding'], apoyo: ['ia', 'construir', 'herramientas'] },

  // Perfil 4 · Buscas una consultoría (en espera: ver PERFILES)
  { id: 'C1', perfil: 'consultoria', p: '¿Qué revisa?', r: 'Un flujo concreto, como una transferencia, un cobro o el alta de comercios, contra la norma que le aplica, WCAG 2.1 y COGA, y la seguridad que percibe quien lo usa.', ver: [V.consultoria],
    claves: ['consultoría', 'consultor', 'auditoría', 'qué revisa', 'revisar mi flujo'], apoyo: ['revisar', 'revisión', 'evaluar'] },
  { id: 'C2', perfil: 'consultoria', p: '¿Qué entrega?', r: 'Una matriz de trazabilidad (norma, requisito, criterio de aceptación y caso de prueba), hallazgos priorizados con MoSCoW y riesgos regulatorios señalados con su fuente.', ver: [V.consultoria],
    claves: ['qué entrega', 'matriz de trazabilidad', 'reporte', 'hallazgos'], apoyo: ['entrega', 'matriz'] },
  { id: 'C3', perfil: 'consultoria', p: '¿Es asesoría legal?', r: 'No. Separa lo que dice la norma de lo que propone como diseño y cita documento y página. La interpretación jurídica final es de tu equipo de cumplimiento.', ver: [V.consultoria],
    claves: ['asesoría legal', 'legal', 'abogado', 'dictamen', 'jurídico'], apoyo: ['ley'] },
  { id: 'C4', perfil: 'consultoria', p: '¿Cuánto tarda?', r: 'En semanas y no en meses. El alcance y las fechas van en la propuesta, después de una llamada de 30 minutos.', ver: [V.consultoria, V.empezar],
    claves: ['cuánto tarda', 'duración', 'cuánto tiempo', 'semanas', 'plazo'], apoyo: ['tiempo', 'tarda', 'cuándo'] },
  { id: 'C5', perfil: 'consultoria', p: '¿Qué normas revisa?', r: 'En un flujo de pagos en México: Banxico (SPEI y Guías de transferencias móviles), LTOSF, LFPDPPP de 2025, LFPIORPI, PCI DSS, CONDUSEF y WCAG 2.1 con COGA.', ver: [V.cumplimiento],
    claves: ['qué normas', 'normas', 'regulación', 'normativa', 'ltosf', 'pci', 'lfpdppp', 'lfpiorpi', 'condusef'], apoyo: ['ley', 'leyes', 'reglas', 'cumplimiento'] },
  { id: 'C6', perfil: 'consultoria', p: '¿Tiene un ejemplo de su método?', r: 'La nota «Podrá no es deberá»: una sola palabra de las Guías de Banxico decide si la pantalla de revisión advierte o hace ruido.', ver: [V.nota],
    claves: ['su método', 'ejemplo de revisión', 'podrá no es deberá', 'nota'], apoyo: ['ejemplo', 'método'] },

  // Perfil 5 · Quieres una mentoría (en espera: ver PERFILES)
  { id: 'X1', perfil: 'mentoria', p: '¿Da mentoría?', r: 'Sí, desde 2018 en Laboratoria y ADPList: más de 150 personas en más de 20 países, y más de 15 consiguieron su primer trabajo en UX.', ver: [V.mentoria],
    claves: ['mentoría', 'mentorías', 'mentor', 'mentora', 'mentoring', 'laboratoria', 'adplist'], apoyo: ['enseña', 'guía', 'aprender'] },
  { id: 'X2', perfil: 'mentoria', p: '¿Sobre qué temas?', r: 'Research en industrias reguladas, portafolio que se puede auditar, IA en el proceso de diseño, de research a producto y carrera en pagos.', ver: [V.mentoria],
    claves: ['temas', 'qué temas', 'sobre qué', 'qué enseña'], apoyo: ['portafolio', 'carrera', 'aprender'] },
  { id: 'X3', perfil: 'mentoria', p: '¿Para quién es?', r: 'Para quien empieza en research o en producto, o llega a pagos desde otra industria.', ver: [V.mentoria],
    claves: ['para quién es', 'junior', 'empiezo', 'empezando', 'cambio de carrera', 'transición', 'principiante'], apoyo: ['empezar', 'nuevo'] },
  { id: 'X4', perfil: 'mentoria', p: '¿Cómo la pido?', r: 'Escríbele por LinkedIn con lo que quieres trabajar.', ver: [V.linkedin],
    claves: ['cómo la pido', 'cómo pedir', 'agendar', 'agenda', 'sesión', 'cita', 'reservar'], apoyo: ['pido', 'solicitar'] },
  { id: 'X5', perfil: 'mentoria', p: '¿Cuánto cuesta y cuánto dura?', r: 'Todavía no está publicado. Escríbele por LinkedIn y te cuenta.', ver: [V.linkedin],
    claves: ['cuánto dura', 'formato'], apoyo: ['cuesta', 'dura'] },
  { id: 'X6', perfil: 'mentoria', p: '¿Qué comparte sin costo?', r: 'Notas sobre regulación, usabilidad, ciberseguridad y accesibilidad en pagos, y el código de este sitio con sus pruebas. Sin costo y sin registro.', ver: [V.abierto],
    claves: ['gratis', 'gratuito', 'sin costo', 'recursos', 'qué comparte', 'código abierto', 'open source'], apoyo: ['compartir', 'aprender'] },
];

/**
 * Respuestas que no dependen del perfil, en el orden en que se revisan: lo que está fuera de alcance y lo que
 * pregunta por el propio asistente va antes del banco; la cortesía, después. Basta una clave.
 */
export const REGLAS = [
  { id: 'dinero', tipo: 'fuera', r: 'Este es el sitio personal de Andrés, no un banco ni un servicio financiero: no abre cuentas ni opera dinero. Para una aclaración, contacta a tu banco o institución; si no te resuelve, a la CONDUSEF.',
    claves: ['mi transferencia', 'no me llegó', 'no llegó mi', 'abrir una cuenta', 'abrir cuenta', 'abro una cuenta', 'me cobraron', 'cobro no reconocido', 'mi tarjeta', 'mi dinero', 'mi cuenta', 'mi pago', 'aclaración', 'reembolso', 'hacer una transferencia', 'enviar dinero', 'depositar'] },
  { id: 'empleador', tipo: 'fuera', r: 'Los casos usan un agregador ficticio y datos simulados: no comparte pantallas, clientes ni cifras de su empleador. Lo que sí puede mostrar está en el portfolio.', ver: [V.portfolio],
    claves: ['clientes del agregador', 'cuánto factura', 'facturación', 'ingresos de la empresa', 'cuántos comercios', 'volumen de transacciones', 'pantallas reales', 'datos reales', 'datos de la empresa', 'nda', 'confidencial', 'información interna'] },
  { id: 'legal', tipo: 'fuera', r: 'No da asesoría legal. Separa lo que dice la norma de lo que propone como diseño y cita documento y página. La interpretación jurídica final es de tu equipo de cumplimiento.', ver: [V.consultoria],
    claves: ['asesoría legal', 'asesor legal', 'abogado', 'dictamen', 'jurídico', 'jurídica'] },
  { id: 'asistente', tipo: 'sobre', r: 'No es IA ni es Andrés en vivo: son respuestas fijas que él aprobó, tomadas de este sitio. Para hablar con él, escríbele por LinkedIn.', ver: [V.linkedin],
    claves: ['eres ia', 'eres una ia', 'eres un bot', 'eres bot', 'eres un robot', 'eres humano', 'eres una persona', 'eres andrés', 'eres real', 'eres inteligencia artificial', 'hablo con andrés', 'estoy hablando con', 'es un bot', 'es una ia'] },
  { id: 'privacidad', tipo: 'sobre', r: 'Lo que escribes se queda en tu navegador: no se envía ni se guarda.', ver: [V.privacidad],
    claves: ['guardas', 'guardan', 'guarda lo que', 'privacidad', 'mis datos', 'rastreas', 'rastrean', 'cookies', 'registras', 'graban'] },
  { id: 'contacto', tipo: 'sobre', r: 'El único canal es LinkedIn: el sitio no publica correo ni teléfono.', ver: [V.linkedin],
    claves: ['correo', 'email', 'e mail', 'mail', 'teléfono', 'whatsapp', 'contacto', 'contactar', 'contactarlo', 'linkedin', 'escribirle', 'cómo lo contacto'] },
  { id: 'no-publicado', tipo: 'nopub', r: 'Eso no está publicado en el sitio. Escríbele por LinkedIn y te responde él.', ver: [V.linkedin],
    claves: ['salario', 'sueldo', 'pretensiones', 'expectativa salarial', 'expectativas salariales', 'cuánto cobra', 'cuánto cobras', 'tarifa', 'tarifas', 'precio', 'precios', 'costo', 'costos', 'cuánto cuesta', 'disponibilidad', 'cuándo puede empezar', 'cuándo empieza', 'fecha de inicio', 'reubicación', 'reubicarse', 'mudarse', 'relocation', 'visa', 'referencias', 'edad'] },
  { id: 'gracias', tipo: 'cortesia', r: 'De nada. Si te queda una duda, escríbele por LinkedIn.', ver: [V.linkedin],
    claves: ['gracias', 'muchas gracias', 'te agradezco', 'thanks'] },
  { id: 'saludo', tipo: 'cortesia', r: 'Hola. Elige tu perfil o escribe tu pregunta.',
    claves: ['hola', 'buenas', 'buen día', 'buenos días', 'buenas tardes', 'buenas noches', 'qué tal', 'hey', 'saludos'] },
];

export const TEXTOS = {
  bienvenida: 'Respuestas fijas sobre la experiencia de Andrés y cómo trabajar con él, tomadas de este sitio. Elige tu perfil o escribe tu pregunta.',
  noEntendi: 'No tengo una respuesta fija para eso. Quizá esté en estas secciones:',
  aLinkedin: 'Esa pregunta merece una respuesta de Andrés. Escríbele por LinkedIn.',
};

/** Igual que normalizar() de src/js/sitio.js: sin acentos ni mayúsculas, todo lo que no es letra o número es espacio. */
export const normalizar = (s) =>
  [...s].map((c) => { const n = c.normalize('NFD').charAt(0).toLowerCase(); return /[a-z0-9]/.test(n) ? n : ' '; }).join('').replace(/ +/g, ' ').trim();

const esInterno = (href) => href.startsWith('/');

/** Perfiles y preguntas que se publican: sin los que esperan una marca de pendiente que sigue en el sitio. */
export function bancoPublicado(pendientes) {
  const espera = (o) => (o.requiere ?? []).some((id) => pendientes.has(id));
  const perfiles = PERFILES.filter((p) => !espera(p));
  const visibles = new Set(perfiles.map((p) => p.id));
  const preguntas = BANCO.filter((q) => visibles.has(q.perfil) && !espera(q));
  return { perfiles, preguntas };
}

/** JSON que lee el navegador. Las rutas internas van sin «/» inicial: se resuelven contra la raíz del sitio. */
export function datosDelAsistente({ perfiles, preguntas }) {
  const ver = (vs = []) => vs.map(([t, href]) => (esInterno(href) ? { t, u: href.slice(1) } : { t, x: href }));
  const claves = (o) => [...new Set([...(o.p ? [o.p] : []), ...o.claves].map(normalizar))];
  return {
    v: 1,
    perfiles: perfiles.map((p) => ({ id: p.id, n: p.nombre })),
    preguntas: preguntas.map((q) => ({ id: q.id, f: q.perfil, p: q.p, r: q.r, ver: ver(q.ver), c: claves(q), a: q.apoyo.map(normalizar) })),
    reglas: REGLAS.map((g) => ({ id: g.id, t: g.tipo, r: g.r, ver: ver(g.ver), c: claves(g) })),
    textos: TEXTOS,
    linkedin: site.linkedin,
    w: SINONIMOS,
  };
}

// ---------- Marcado ----------

/**
 * El panel: conversación, opciones y campo. El mismo en la ventana y en /preguntas/.
 * Sin JavaScript no se ve: /preguntas/ muestra todas las respuestas en una lista.
 * @param {string} pre prefijo de ids, distinto en cada panel de la misma página
 */
export function panelPreguntas(pre, { enPagina = false } = {}) {
  return `<div class="pr-panel${enPagina ? ' en-pagina' : ''}" data-preguntas hidden>
  <div class="pr-log" id="${pre}-log" role="log" aria-label="Conversación" tabindex="0" data-pr-log></div>
  <div class="pr-opciones" role="group" aria-labelledby="${pre}-op-l" data-pr-opciones>
    <p class="pr-op-l" id="${pre}-op-l" data-pr-op-l>¿Qué te trae por aquí?</p>
    <div class="pr-ops" data-pr-ops></div>
  </div>
  <form class="pr-form" data-pr-form>
    <label class="pr-l" for="${pre}-q">Escribe tu pregunta</label>
    <div class="pr-campo">
      <input id="${pre}-q" type="text" maxlength="160" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="Por ejemplo: ¿habla inglés?" data-pr-q>
      <button type="submit" class="pr-enviar">Preguntar</button>
    </div>
  </form>
</div>`;
}

/** Ventana de «Preguntas rápidas», la misma en todas las páginas. La abren los enlaces con data-preguntas-abrir. */
export const dialogoPreguntas = () => `<dialog class="pr-dialogo" aria-labelledby="pd-t" aria-describedby="pd-aviso" data-preguntas-dialogo lang="es">
<div class="pr-caja">
  <div class="pr-cab">
    <h2 class="pr-t" id="pd-t">${NOMBRE}</h2>
    <p class="pr-aviso" id="pd-aviso">${esc(AVISO)}</p>
  </div>
  ${panelPreguntas('pd')}
  <div class="pr-pie">
    <a href="/preguntas/">Ver todas las preguntas</a>
    <button type="button" class="bd-cerrar" data-pr-cerrar>Cerrar</button>
  </div>
</div>
</dialog>`;

/**
 * Enlace que abre la ventana. Sin JavaScript lleva a /preguntas/.
 * En las páginas en inglés aún no hay ventana (el banco está en español): lleva a /preguntas/ y lo avisa.
 */
export const enlacePreguntas = (texto = NOMBRE, i = 'es') =>
  i === 'en'
    ? `<a href="/preguntas/" hreflang="es">Quick questions <span class="en-es">(in Spanish)</span></a>`
    : `<a href="/preguntas/" data-preguntas-abrir>${texto}</a>`;

/** Lista de respuestas para /preguntas/ (la versión sin JavaScript). */
export function enlacesDe(ver) {
  return ver.map(([t, href]) => `<a href="${esc(href)}">${esc(t)}</a>`).join(' · ');
}
