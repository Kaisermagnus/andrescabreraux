// «Preguntas rápidas»: respuestas fijas sobre el perfil de Andrés, tomadas de lo que el sitio ya publica.
// No es IA (Andrés, 9 de diciembre de 2026: primero reglas fijas; la versión con IA viene después, sobre este mismo banco).
// Reglas de contenido:
//   - Cada respuesta dice solo lo que ya dice la sección que enlaza. `npm run verify` falla si una cifra de la respuesta
//     no aparece en esa sección, o si la sección tiene una marca de pendiente.
//   - Tercera persona («Andrés lleva…»): nadie debe creer que chatea con él. El empleador va como «un agregador bancario»;
//     su nombre está en el CV enlazado.
//   - Un tema o una respuesta con `requiere` no se publica mientras exista alguna de esas marcas de pendiente, y un
//     público sin preguntas publicadas no aparece. Consultoría y Mentoría esperan a que se resuelva el contrato y el
//     alta en el SAT (/trabajemos/).
//   - Nada de lo que se escribe sale del navegador: la búsqueda de la regla corre en src/js/sitio.js (bloque 6).
//   - En inglés (/en/questions/, desde el 10 de diciembre de 2026) es el mismo banco: mismo id, perfil y `requiere`.
//     BANCO_EN, REGLAS_EN y V_EN traen solo el texto; el build falla si a una pregunta o regla le falta su traducción.
import { esc } from './components.mjs';
import { SINONIMOS, SINONIMOS_EN } from './busqueda.mjs';
import { site } from './site.mjs';
import { destino } from './i18n.mjs';

export const NOMBRE = 'Preguntas rápidas';
export const AVISO = 'Respuestas fijas, tomadas de este sitio. No es IA ni es Andrés en vivo.';
export const NOMBRE_EN = 'Quick questions';
export const AVISO_EN = 'Fixed answers, taken from this site. Not AI, and not Andrés live.';
const NOMBRES = { es: NOMBRE, en: NOMBRE_EN };
const AVISOS = { es: AVISO, en: AVISO_EN };
/** Ruta de la página con todas las respuestas, en cada idioma. */
export const RUTA_PREGUNTAS = { es: '/preguntas/', en: '/en/questions/' };

/**
 * Temas del banco: cada pregunta lleva el suyo en `perfil` (los cinco perfiles que tuvo la portada hasta el 12 de
 * diciembre de 2026). Un tema con `requiere` no se publica mientras exista alguna de esas marcas de pendiente.
 */
export const TEMAS = {
  reclutador: {},
  manager: {},
  proyectos: {},
  consultoria: { requiere: ['trabajemos-legal'] },
  mentoria: { requiere: ['trabajemos-legal', 'mentoria-formato'] },
};

/**
 * Los públicos de «¿Qué te trae por aquí?», con el mismo nombre que en la portada (Andrés, 12 de diciembre de 2026:
 * tres públicos en vez de cinco perfiles). Cada uno junta las preguntas de sus temas, en el orden del banco.
 */
export const PERFILES = [
  { id: 'contratacion', nombre: 'Contratación', en: 'Hiring', temas: ['reclutador', 'manager'] },
  { id: 'consultoria-de-producto', nombre: 'Consultoría de producto', en: 'Product consulting', temas: ['proyectos', 'consultoria'] },
  { id: 'mentoria', nombre: 'Mentoría', en: 'Mentoring', temas: ['mentoria'] },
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
  caso00: ['El caso de las Guías de Banxico', '/portfolio/guias-banxico/'],
  casoIa: ['Cómo uso la IA, en el caso de este sitio', '/portfolio/este-sitio/#ia'],
  casoSeg: ['Qué protege la seguridad, en el caso de este sitio', '/portfolio/este-sitio/#seguridad'],
  portfolio: ['Portfolio', '/portfolio/'],
  prd: ['Documento de requisitos, en Portfolio', '/portfolio/#prd'],
  vista: ['El árbol de fases, en Cómo pienso', '/como-pienso/#en-una-vista'],
  cumplimiento: ['Cumplimiento y sus principios, en Cómo pienso', '/como-pienso/#cumplimiento'],
  accesibilidad: ['Accesibilidad', '/accesibilidad/'],
  proyectos: ['Proyectos, en Trabajemos', '/trabajemos/#proyectos'],
  empezar: ['Cómo empezamos, en Trabajemos', '/trabajemos/#empezar'],
  consultoria: ['Consultoría, en Trabajemos', '/trabajemos/#consultoria'],
  mentoria: ['Mentoría, en Trabajemos', '/trabajemos/#mentoria'],
  abierto: ['Lo que comparto abierto, en Trabajemos', '/trabajemos/#abierto'],
  notas: ['Notas', '/notas/'],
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
  { id: 'R1', perfil: 'reclutador', p: '¿Qué rol busca?', r: 'Roles de Product Designer y de investigación UX en pagos y servicios financieros, remotos o híbridos.', ver: [V.cv],
    claves: ['busca', 'buscando', 'vacante', 'disponible', 'remoto', 'híbrido', 'modalidad', 'home office', 'tipo de rol'], apoyo: ['rol', 'trabajo', 'empleo', 'oportunidad'] },
  { id: 'R2', perfil: 'reclutador', p: '¿Cuántos años de experiencia tiene?', r: `${site.anios.mas ? 'Más de ' : ''}${site.anios.total} años en tecnología: ${site.anios.ux} en diseño de experiencia de usuario y ${site.anios.growth} en Growth Marketing. Más de ${site.anios.fin} de esos años, en servicios financieros.`, ver: [V.trayectoria],
    claves: ['años', 'años de experiencia', 'cuántos años', 'trayectoria', 'seniority', 'senior'], apoyo: ['experiencia', 'tiempo', 'carrera'] },
  { id: 'R3', perfil: 'reclutador', p: '¿Habla inglés?', r: 'Español nativo e inglés nivel B2+. Su Resume en inglés ocupa una página.', ver: [V.cvIdiomas, V.resume],
    claves: ['inglés', 'english', 'idioma', 'idiomas', 'bilingüe'], apoyo: ['nivel', 'habla'] },
  { id: 'R4', perfil: 'reclutador', p: '¿Cuál es su cargo actual?', r: 'Lead UX Researcher en un agregador bancario en Zapopan, Jalisco, desde enero de 2025. Lidera la investigación y la estrategia de usabilidad de sus cuatro verticales.', ver: [V.cvExp],
    claves: ['cargo', 'puesto', 'dónde trabaja', 'en qué empresa', 'empresa actual', 'trabaja actualmente', 'trabajo actual', 'empleo actual'], apoyo: ['actual', 'actualmente', 'empresa', 'trabaja'] },
  { id: 'R5', perfil: 'reclutador', p: '¿Tiene CV para ATS o en PDF?', r: 'Sí. El CV en español y el Resume en inglés van en una columna, legibles por ATS, y se guardan en PDF con «Imprimir o guardar PDF».', ver: [V.cv],
    claves: ['cv', 'pdf', 'ats', 'descargar', 'currículum', 'resume', 'imprimir', 'hoja de vida'], apoyo: ['documento', 'archivo'] },
  { id: 'R6', perfil: 'reclutador', p: '¿Qué volumen de investigación tiene?', r: 'Más de 600 entrevistas y pruebas de usabilidad. En pagos: 70+ entrevistas, 100+ pruebas de usabilidad, 30+ estudios de card sorting y 10+ de tree testing.', ver: [V.cvPerfil, V.cvExp],
    claves: ['entrevistas', 'pruebas de usabilidad', 'volumen', 'cuántas pruebas', 'card sorting', 'tree testing'], apoyo: ['pruebas', 'research', 'cuántas', 'estudios'] },
  { id: 'R7', perfil: 'reclutador', p: '¿En qué productos de pagos ha trabajado?', r: 'Cobros presenciales (mPOS y Tap to Pay), cobros en línea (checkout y links de cobro), tarjetas de crédito (gestión y control), cuentas CLABE (consulta y transferencias SPEI), crédito personal y micropréstamos, y cooperativas de consumo.', ver: [V.trayectoria],
    claves: ['productos de pagos', 'experiencia en pagos', 'mpos', 'tap to pay', 'checkout', 'spei', 'link de cobro', 'links de cobro', 'cobros presenciales', 'cobros en línea', 'tarjetas de crédito', 'cuentas clabe', 'clabe', 'bin sponsor', 'tarjeta presente', 'tarjeta no presente', 'micropréstamos', 'cooperativas'], apoyo: ['pagos', 'productos', 'tarjetas', 'verticales'] },
  { id: 'R8', perfil: 'reclutador', p: '¿Qué estudió?', r: 'Ingeniería en Computación en la Universidad de Guadalajara, certificación Scrum Master (SMAC) y Python para análisis de datos (DataCamp y freeCodeCamp, 2024).', ver: [V.cvEdu],
    claves: ['estudios', 'estudió', 'universidad', 'título', 'certificación', 'certificaciones', 'educación', 'formación'], apoyo: ['carrera', 'scrum', 'python'] },

  // Perfil 2 · Contratas para tu equipo
  { id: 'M1', perfil: 'manager', p: '¿Cómo trabaja con un equipo?', r: 'Adapta el proceso de investigación de Nielsen Norman Group (descubrir, explorar, probar y escuchar) a Scrum o Shape Up. La investigación va un ciclo adelante de desarrollo.', ver: [V.proceso],
    claves: ['cómo trabaja', 'equipo', 'proceso', 'scrum', 'shape up', 'ágil', 'agile', 'metodología'], apoyo: ['trabajar', 'colabora', 'desarrollo'] },
  { id: 'M2', perfil: 'manager', p: '¿Tiene un caso que pueda revisar a fondo?', r: 'Sí: el de transferencias móviles adaptadas a las Guías de Banxico, obligatorias el 14 de diciembre de 2026. Cada requisito se rastrea hasta su caso de prueba, sobre 670 transferencias simuladas.', ver: [V.caso00],
    claves: ['caso', 'casos', 'portfolio', 'portafolio', 'banxico', 'caso a fondo'], apoyo: ['ejemplo', 'revisar', 'evidencia'] },
  { id: 'M3', perfil: 'manager', p: '¿Cómo toma decisiones de diseño?', r: 'Por fases, en orden: investigación, producto, diseño de experiencia, código, pruebas y despliegue. Cumplimiento manda sobre todas y la seguridad las atraviesa. Cada fase agrupa sus disciplinas, y cada disciplina le hace una pregunta a la decisión.', ver: [V.vista],
    claves: ['decisiones', 'toma decisiones', 'criterio', 'marco', 'cómo piensa', 'principios', 'framework'], apoyo: ['decide', 'diseño'] },
  { id: 'M4', perfil: 'manager', p: '¿Qué entrega en un documento de requisitos?', r: 'Nueve partes, cada una para el rol al que más le sirve: resumen ejecutivo, diagramas de flujo, historias de usuario, bocetos, casos de uso, reglas de cada campo y del sistema, pantallas a Figma, y épicas y tareas a Jira.', ver: [V.prd],
    claves: ['prd', 'documento de requisitos', 'requisitos', 'historias de usuario', 'criterios de aceptación', 'documentación'], apoyo: ['entrega', 'documento'] },
  { id: 'M5', perfil: 'manager', p: '¿Tiene experiencia con IA?', r: 'En un empleo anterior lideró la iteración de prompts de apps basadas en OpenAI: la mitad del tiempo de desarrollo y 94 % de satisfacción. Y construye con IA como copiloto: este sitio es el ejemplo.', ver: [V.cvExp, V.casoIa],
    claves: ['ia', 'inteligencia artificial', 'llm', 'chatbot', 'prompts', 'prompt', 'openai', 'asistente ia', 'gpt'], apoyo: ['asistente', 'experiencia'] },
  { id: 'M6', perfil: 'manager', p: '¿Sabe de accesibilidad?', r: 'Diseña con WCAG 2.1 AA y COGA del W3C, y fue Sr Usability & Accessibility Analyst en Coppel. Este sitio se revisa con axe-core en cada cambio.', ver: [V.accesibilidad, V.cvExp],
    claves: ['accesibilidad', 'wcag', 'coga', 'lector de pantalla', 'accesible', 'discapacidad'], apoyo: ['inclusivo', 'contraste'] },
  { id: 'M7', perfil: 'manager', p: '¿Programa?', r: 'Prototipa en código: HTML, CSS, JavaScript, React y Python. Este sitio lo llevó de la investigación al despliegue con IA como copiloto, y él revisa y aprueba cada cambio.', ver: [V.cvHab, V.casoIa],
    claves: ['programa', 'programar', 'código', 'html', 'css', 'javascript', 'react', 'python', 'frontend', 'desarrollador', 'developer'], apoyo: ['desarrollo', 'git'] },
  { id: 'M8', perfil: 'manager', p: '¿Qué hace distinto?', r: 'Suma a Desarrollo y QA desde la primera sesión, prueba cada sesión con el equipo interno, entrega un reporte para toda la empresa y negocia el tiempo antes de recortar un método.', ver: [V.distinto],
    claves: ['distinto', 'diferente', 'diferencia', 'diferenciador', 'por qué contratarlo', 'qué lo hace'], apoyo: ['especial', 'único'] },

  // Perfil 3 · Necesitas construir un producto
  { id: 'P1', perfil: 'proyectos', p: '¿Qué incluye un proyecto?', r: 'De la idea al lanzamiento: habla con tus clientes para entender qué necesitan, deja un documento que todo el equipo entiende, diseña la solución y, si es un proyecto web, también lo construye, con pruebas, publicación y seguridad.', ver: [V.proyectos],
    claves: ['proyecto', 'proyectos', 'construir', 'mvp', 'producto completo', 'entregables', 'lanzamiento', 'de la idea'], apoyo: ['incluye', 'desarrollar', 'app', 'aplicación'] },
  { id: 'P2', perfil: 'proyectos', p: '¿Cómo empezamos?', r: 'Le escribes por LinkedIn qué necesitas y para cuándo. Hablan 30 minutos y te manda una propuesta con alcance, entregables y fechas, o te recomienda a alguien mejor.', ver: [V.empezar], requiere: ['trabajemos-legal'],
    claves: ['cómo empezamos', 'cómo empezar', 'empezar', 'contratar', 'contratarlo', 'contratarte', 'propuesta', 'cotizar', 'cotización', 'trabajar juntos'], apoyo: ['iniciar', 'arrancar'] },
  { id: 'P3', perfil: 'proyectos', p: '¿Cómo se ve un proyecto terminado?', r: 'Como el caso de las Guías de Banxico y como este mismo sitio: cada fase con su comprobante.', ver: [V.proyectos],
    claves: ['proyecto terminado', 'cómo se ve', 'resultado final', 'ejemplos de proyectos'], apoyo: ['terminado', 'resultado', 'ejemplo'] },
  { id: 'P4', perfil: 'proyectos', p: '¿Para qué productos?', r: 'Productos de pagos, banca digital o servicios financieros en México, de equipos o fundadores que quieren investigación, diseño y construcción en una sola persona, apegados desde el primer día a la regulación que les aplica.', ver: [V.proyectos],
    claves: ['para qué productos', 'qué tipo de productos', 'tipo de producto', 'para quién', 'startup', 'banca digital', 'fundadores'], apoyo: ['tipo', 'industria', 'sector'] },
  { id: 'P5', perfil: 'proyectos', p: '¿Qué no incluye?', r: 'No opera dinero de terceros ni sustituye a tus socios regulados o a tu equipo de cumplimiento. Tampoco da asesoría legal ni toma proyectos que compitan con su empleador.', ver: [V.proyectos, V.empezar], requiere: ['trabajemos-legal'],
    claves: ['qué no incluye', 'no incluye', 'límites', 'operar dinero', 'no hace'], apoyo: ['excluye'] },
  { id: 'P6', perfil: 'proyectos', p: '¿Cómo cuida la seguridad?', r: 'Dice qué protege cada medida y hasta dónde, nunca «100 % seguro». En este sitio protege contra código inyectado por terceros y contra cambios publicados sin revisión, y no hay formularios ni cookies.', ver: [V.cumplimiento, V.casoSeg],
    claves: ['seguridad', 'ciberseguridad', 'seguro', 'protección', 'csp'], apoyo: ['proteger', 'riesgo'] },
  { id: 'P7', perfil: 'proyectos', p: '¿Usa IA para construir?', r: 'Sí, como copiloto: la IA escribe borradores de código y de texto y propone pruebas; él define qué se construye y aprueba cada cambio. Nada se publica sin pasar la verificación.', ver: [V.casoIa],
    claves: ['usa ia para construir', 'construye con ia', 'copiloto', 'con ia', 'ia para programar', 'vibe coding'], apoyo: ['ia', 'construir', 'herramientas'] },

  // Perfil 4 · Buscas una consultoría (en espera: ver PERFILES)
  { id: 'C1', perfil: 'consultoria', p: '¿Qué revisa?', r: 'Tu producto o un flujo concreto, como una transferencia, un cobro o el alta de comercios: qué tan fácil es de usar, si cualquier persona puede usarlo (WCAG 2.1 y COGA) y la seguridad que percibe quien lo usa.', ver: [V.consultoria],
    claves: ['consultoría', 'consultor', 'auditoría', 'auditar', 'qué revisa', 'revisar mi flujo', 'revisar mi producto'], apoyo: ['revisar', 'revisión', 'evaluar'] },
  { id: 'C2', perfil: 'consultoria', p: '¿Qué entrega?', r: 'Hallazgos de usabilidad, accesibilidad y seguridad, cada uno con su evidencia; prioridades con MoSCoW, qué arreglar primero y qué puede esperar; y recomendaciones de diseño que tu equipo puede llevar a cabo.', ver: [V.consultoria],
    claves: ['qué entrega', 'reporte', 'hallazgos', 'prioridades', 'qué arreglar primero', 'recomendaciones'], apoyo: ['entrega', 'arreglar'] },
  { id: 'C3', perfil: 'consultoria', p: '¿Es asesoría legal?', r: 'No, ni de cumplimiento. Revisa la experiencia de tu producto, no la interpretación de la norma: si un hallazgo toca una norma, lo señala para que lo valide tu equipo de cumplimiento.', ver: [V.consultoria],
    claves: ['asesoría legal', 'legal', 'abogado', 'dictamen', 'jurídico'], apoyo: ['ley'] },
  { id: 'C4', perfil: 'consultoria', p: '¿Cuánto tarda?', r: 'En semanas y no en meses. El alcance y las fechas van en la propuesta, después de una llamada de 30 minutos.', ver: [V.consultoria, V.empezar],
    claves: ['cuánto tarda', 'duración', 'cuánto tiempo', 'semanas', 'plazo'], apoyo: ['tiempo', 'tarda', 'cuándo'] },
  { id: 'C5', perfil: 'consultoria', p: '¿Por qué en productos financieros?', r: `Porque ahí se ha especializado: de sus ${site.anios.mas ? 'más de ' : ''}${site.anios.total} años en tecnología, más de ${site.anios.fin} han sido en servicios financieros, en cobros, tarjetas de crédito, cuentas CLABE y crédito personal.`, ver: [V.consultoria, V.trayectoria],
    claves: ['productos financieros', 'servicios financieros', 'sector financiero', 'por qué en productos financieros'], apoyo: ['financiero', 'financieros', 'finanzas'] },
  { id: 'C6', perfil: 'consultoria', p: '¿Tiene un ejemplo de su método?', r: 'El caso de las Guías de Banxico: una sola palabra de la norma, «podrá», decide si la pantalla de revisión advierte o hace ruido. Ahí explica qué decidió y por qué.', ver: [V.caso00],
    claves: ['su método', 'ejemplo de revisión', 'podrá no es deberá'], apoyo: ['ejemplo', 'método'] },

  // Perfil 5 · Quieres una mentoría (en espera: ver PERFILES)
  { id: 'X1', perfil: 'mentoria', p: '¿Da mentoría?', r: 'Sí, desde 2018 en Laboratoria y ADPList: más de 150 personas en más de 20 países, y más de 15 consiguieron su primer trabajo en UX.', ver: [V.mentoria],
    claves: ['mentoría', 'mentorías', 'mentor', 'mentora', 'mentoring', 'laboratoria', 'adplist'], apoyo: ['enseña', 'guía', 'aprender'] },
  { id: 'X2', perfil: 'mentoria', p: '¿Sobre qué temas?', r: 'UX, Producto, Growth Marketing e IA, con experiencia en pagos, retail, educación y videojuegos.', ver: [V.mentoria],
    claves: ['temas', 'qué temas', 'sobre qué', 'qué enseña', 'growth marketing', 'retail', 'videojuegos'], apoyo: ['ux', 'growth', 'educación', 'carrera', 'aprender'] },
  { id: 'X3', perfil: 'mentoria', p: '¿Para quién es?', r: 'Para quien empieza o quiere crecer en UX o en Growth Marketing.', ver: [V.mentoria],
    claves: ['para quién es', 'junior', 'empiezo', 'empezando', 'cambio de carrera', 'transición', 'principiante'], apoyo: ['empezar', 'nuevo'] },
  { id: 'X4', perfil: 'mentoria', p: '¿Cómo la pido?', r: 'Escríbele por LinkedIn con lo que quieres trabajar.', ver: [V.linkedin],
    claves: ['cómo la pido', 'cómo pedir', 'agendar', 'agenda', 'sesión', 'cita', 'reservar'], apoyo: ['pido', 'solicitar'] },
  { id: 'X5', perfil: 'mentoria', p: '¿Cuánto cuesta y cuánto dura?', r: 'Todavía no está publicado. Escríbele por LinkedIn y te cuenta.', ver: [V.linkedin],
    claves: ['cuánto dura', 'formato'], apoyo: ['cuesta', 'dura'] },
  { id: 'X6', perfil: 'mentoria', p: '¿Qué comparte sin costo?', r: 'Notas sobre lo que cambia en la regulación de pagos, que redacta un agente de IA y él revisa, y el código de este sitio con sus pruebas. Sin costo y sin registro.', ver: [V.abierto],
    claves: ['gratis', 'gratuito', 'sin costo', 'recursos', 'qué comparte', 'código abierto', 'open source'], apoyo: ['compartir', 'aprender'] },
];

/**
 * Respuestas que no dependen del perfil, en el orden en que se revisan: lo que está fuera de alcance y lo que
 * pregunta por el propio asistente va antes del banco; la cortesía, después. Basta una clave.
 */
export const REGLAS = [
  { id: 'dinero', tipo: 'fuera', r: 'Este es el sitio personal de Andrés, no un banco ni un servicio financiero: no abre cuentas ni opera dinero. Para una aclaración, contacta a tu banco o institución; si no te resuelve, a la CONDUSEF.',
    claves: ['mi transferencia', 'no me llegó', 'no llegó mi', 'abrir una cuenta', 'abrir cuenta', 'abro una cuenta', 'me cobraron', 'cobro no reconocido', 'mi tarjeta', 'mi dinero', 'mi cuenta', 'mi pago', 'aclaración', 'reembolso', 'hacer una transferencia', 'enviar dinero', 'depositar'] },
  { id: 'empleador', tipo: 'fuera', r: 'No comparte pantallas, clientes ni datos internos de las empresas donde ha trabajado. Los casos de pagos usan un agregador ficticio y datos simulados; los proyectos reales son retrospectivas. Lo que sí puede mostrar está en el portfolio.', ver: [V.portfolio],
    claves: ['clientes del agregador', 'cuánto factura', 'facturación', 'ingresos de la empresa', 'cuántos comercios', 'volumen de transacciones', 'pantallas reales', 'datos reales', 'datos de la empresa', 'nda', 'confidencial', 'información interna'] },
  { id: 'legal', tipo: 'fuera', r: 'No da asesoría legal ni de cumplimiento: revisa la experiencia de un producto, no la interpretación de la norma. Eso le toca a tu equipo de cumplimiento.', ver: [V.consultoria],
    claves: ['asesoría legal', 'asesor legal', 'abogado', 'dictamen', 'jurídico', 'jurídica'] },
  { id: 'asistente', tipo: 'sobre', r: 'No es IA ni es Andrés en vivo: son respuestas fijas que él aprobó, tomadas de este sitio. Para hablar con él, escríbele por LinkedIn.', ver: [V.linkedin],
    claves: ['eres ia', 'eres una ia', 'eres un bot', 'eres bot', 'eres un robot', 'eres humano', 'eres una persona', 'eres andrés', 'eres real', 'eres inteligencia artificial', 'hablo con andrés', 'estoy hablando con', 'es un bot', 'es una ia'] },
  { id: 'privacidad', tipo: 'sobre', r: 'Lo que escribes se queda en tu navegador: no se envía ni se guarda.', ver: [V.privacidad],
    claves: ['guardas', 'guardan', 'guarda lo que', 'privacidad', 'mis datos', 'rastreas', 'rastrean', 'cookies', 'registras', 'graban'] },
  { id: 'contacto', tipo: 'sobre', r: 'El canal de contacto es LinkedIn y el sitio no publica teléfono. El correo del aviso de privacidad es solo para solicitudes sobre tus datos personales.', ver: [V.linkedin, V.privacidad],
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

// ---------- En inglés ----------
// Misma regla que en español: cada respuesta dice solo lo que dice la sección que enlaza. Si la sección aún no tiene
// versión en inglés, el enlace lleva a la de español y lo dice («(in Spanish)»). El Resume no es traducción del CV:
// sus anclas son otras, y lo que solo está en el CV (SMAC, React) se respalda con el CV en español.
// Tercera persona, como en español («Andrés», «he»: el banco en español ya dice «él»).

/** Secciones que respaldan las respuestas en inglés: [texto, ruta en español o en /en/, 'es' para quedarse en español]. */
const V_EN = {
  cvPerfil: ['Summary, in the Resume', '/en/resume/#r-sum'],
  cvHab: ['Skills, in the Resume', '/en/resume/#r-skills'],
  cvHabEs: ['Skills, in the CV', '/cv/#cv-hab', 'es'],
  cvExp: ['Experience, in the Resume', '/en/resume/#r-exp'],
  cvEdu: ['Education, languages and mentoring, in the Resume', '/en/resume/#r-edu'],
  cvEduEs: ['Education and certifications, in the CV', '/cv/#cv-edu', 'es'],
  cvIdiomas: ['Education, languages and mentoring, in the Resume', '/en/resume/#r-edu'],
  cv: ['Resume', '/en/resume/'],
  resume: ['Resume', '/en/resume/'],
  trayectoria: ['Career at a glance, on the home page', '/#rc-t'],
  queHago: ['What I do, on the home page', '/#que-hago'],
  proceso: ['My process, in About me', '/sobre-mi/#proceso'],
  distinto: ['What I do differently, in About me', '/sobre-mi/#lo-que-hago-distinto'],
  caso00: ['The Banxico Guidelines case study', '/portfolio/guias-banxico/'],
  casoIa: ['How I use AI, in the case study about this site', '/portfolio/este-sitio/#ia'],
  casoSeg: ['What security protects, in the case study about this site', '/portfolio/este-sitio/#seguridad'],
  portfolio: ['Portfolio', '/portfolio/'],
  prd: ['Requirements document, in Portfolio', '/portfolio/#prd'],
  vista: ['The phase tree, in How I think', '/como-pienso/#en-una-vista'],
  cumplimiento: ['Compliance and its principles, in How I think', '/como-pienso/#cumplimiento'],
  accesibilidad: ['Accessibility', '/accesibilidad/'],
  proyectos: ['Projects, in Work with me', '/trabajemos/#proyectos'],
  empezar: ['How we start, in Work with me', '/trabajemos/#empezar'],
  consultoria: ['Consulting, in Work with me', '/trabajemos/#consultoria'],
  mentoria: ['Mentoring, in Work with me', '/trabajemos/#mentoria'],
  abierto: ['What I share openly, in Work with me', '/trabajemos/#abierto'],
  notas: ['Notes', '/notas/'],
  privacidad: ['Privacy notice', '/privacidad/'],
  linkedin: ['Message Andrés on LinkedIn', site.linkedin],
};

/** El banco en inglés, por id. `ver` solo cuando cambia respecto del español (claves de V_EN). */
const BANCO_EN = {
  // You’re recruiting
  R1: { p: 'What role is he looking for?', r: 'Product Designer and UX Research roles in payments and financial services, remote or hybrid.',
    claves: ['looking for', 'opening', 'openings', 'available', 'remote', 'hybrid', 'work arrangement', 'on site', 'onsite', 'type of role', 'open to'], apoyo: ['role', 'roles', 'job', 'position', 'opportunity'] },
  R2: { p: 'How many years of experience does he have?', r: `${site.anios.mas ? 'More than ' : ''}${site.anios.total} years in tech: ${site.anios.ux} in user experience design and ${site.anios.growth} in Growth Marketing. More than ${site.anios.fin} of those years in financial services.`,
    claves: ['years', 'years of experience', 'how many years', 'seniority', 'senior', 'track record'], apoyo: ['experience', 'time', 'career'] },
  R3: { p: 'Does he speak English?', r: 'Native Spanish and B2+ English. His Resume, in English, fits on one page.', ver: ['cvIdiomas'],
    claves: ['english', 'language', 'languages', 'bilingual', 'spanish'], apoyo: ['level', 'speak', 'fluent'] },
  R4: { p: 'What’s his current role?', r: 'Lead UX Researcher at a bank aggregator in Zapopan, Jalisco, since January 2025. He leads research and usability strategy across its four verticals.',
    claves: ['current role', 'current position', 'current job', 'current company', 'where does he work', 'where he works', 'which company', 'what company', 'job title', 'works at'], apoyo: ['current', 'currently', 'company', 'works', 'now'] },
  R5: { p: 'Does he have an ATS-ready or PDF resume?', r: 'Yes. The CV in Spanish and the Resume in English are single-column and ATS-readable, and they save as PDF with “Print or save as PDF.”',
    claves: ['resume', 'cv', 'pdf', 'ats', 'download', 'curriculum', 'print', 'applicant tracking'], apoyo: ['document', 'file'] },
  R6: { p: 'How much research has he done?', r: 'More than 600 interviews and usability tests. In payments: 70+ interviews, 100+ usability tests, 30+ card sorts and 10+ tree tests.',
    claves: ['interviews', 'usability tests', 'volume', 'how many tests', 'how many interviews', 'card sorting', 'card sorts', 'tree testing', 'tree tests', 'how much research'], apoyo: ['tests', 'research', 'studies'] },
  R7: { p: 'Which payment products has he worked on?', r: 'In-person payments (mPOS and Tap to Pay), online payments (checkout and payment links), credit cards (management and control), CLABE accounts (balances and SPEI transfers), personal credit and microloans, and consumer cooperatives.',
    claves: ['payment products', 'payments experience', 'experience in payments', 'mpos', 'tap to pay', 'checkout', 'spei', 'payment link', 'payment links', 'in person payments', 'online payments', 'credit cards', 'clabe', 'clabe accounts', 'bin sponsor', 'card present', 'card not present', 'microloans', 'cooperatives', 'issuing', 'acquiring'], apoyo: ['payments', 'products', 'cards', 'verticals'] },
  R8: { p: 'What did he study?', r: 'Computer Engineering at Universidad de Guadalajara, a Scrum Master certification (SMAC) and Python for data analysis (DataCamp and freeCodeCamp, 2024).', ver: ['cvEduEs'],
    claves: ['study', 'studied', 'studies', 'university', 'degree', 'certification', 'certifications', 'education', 'college'], apoyo: ['scrum', 'python', 'engineering'] },

  // You’re hiring for your team
  M1: { p: 'How does he work with a team?', r: 'He adapts Nielsen Norman Group’s research process (discover, explore, test and listen) to Scrum or Shape Up. Research runs one cycle ahead of development.',
    claves: ['work with a team', 'how does he work', 'team', 'process', 'scrum', 'shape up', 'agile', 'methodology'], apoyo: ['collaborate', 'development', 'teams'] },
  M2: { p: 'Is there a case I can review in depth?', r: 'Yes: the one on mobile transfers adapted to Banxico’s Guidelines, mandatory on December 14, 2026. Every requirement traces to its test case, over 670 simulated transfers.',
    claves: ['case', 'cases', 'case study', 'case studies', 'portfolio', 'banxico', 'in depth'], apoyo: ['example', 'review', 'evidence', 'work samples'] },
  M3: { p: 'How does he make design decisions?', r: 'In phases, in order: research, product, experience design, code, testing and deployment. Compliance governs them all and security runs through every one. Each phase groups its disciplines, and each discipline asks the decision one question.',
    claves: ['decisions', 'design decisions', 'make decisions', 'criteria', 'framework', 'how does he think', 'principles'], apoyo: ['decide', 'design'] },
  M4: { p: 'What does he deliver in a requirements document?', r: 'Nine parts, each for the role it serves best: executive summary, flow diagrams, user stories, wireframes, use cases, field and system rules, screens to Figma, and epics and tasks to Jira.',
    claves: ['prd', 'requirements document', 'requirements', 'user stories', 'acceptance criteria', 'documentation', 'specs', 'specifications'], apoyo: ['deliver', 'document'] },
  M5: { p: 'Does he have AI experience?', r: 'At a previous job he led prompt iteration for OpenAI-based apps: half the development time and 94% satisfaction. He also builds with AI as a copilot: this site is the example.',
    claves: ['ai', 'ai experience', 'experience with ai', 'artificial intelligence', 'llm', 'llms', 'chatbot', 'prompts', 'prompt', 'openai', 'gpt', 'machine learning'], apoyo: ['assistant', 'experience'] },
  M6: { p: 'Does he know accessibility?', r: 'He designs to WCAG 2.1 AA and the W3C’s COGA guidance, and was Sr Usability & Accessibility Analyst at Coppel. This site is checked with axe-core on every change.',
    claves: ['accessibility', 'wcag', 'coga', 'screen reader', 'accessible', 'disability', 'disabilities', 'inclusive design'], apoyo: ['inclusive', 'contrast'] },
  M7: { p: 'Does he code?', r: 'He prototypes in code: HTML, CSS, JavaScript, React and Python. He took this site from research to deployment with AI as a copilot, and he reviews and approves every change.', ver: ['cvHabEs', 'casoIa'],
    claves: ['code', 'coding', 'program', 'programming', 'html', 'css', 'javascript', 'react', 'python', 'front end', 'frontend', 'developer'], apoyo: ['development', 'git'] },
  M8: { p: 'What does he do differently?', r: 'He brings Development and QA in from the first session, pilots every session with the internal team, delivers a report for the whole company and negotiates time before cutting a method.',
    claves: ['differently', 'different', 'difference', 'stand out', 'why hire him', 'what makes him'], apoyo: ['special', 'unique'] },

  // You need to build a product
  P1: { p: 'What does a project include?', r: 'From idea to launch: he talks to your customers to learn what they need, leaves one document the whole team understands, designs the solution and, if it’s a web project, builds it too, with tests, launch and security.',
    claves: ['project', 'projects', 'build', 'mvp', 'whole product', 'deliverables', 'launch', 'from idea'], apoyo: ['include', 'includes', 'develop', 'app', 'application'] },
  P2: { p: 'How do we start?', r: 'Message him on LinkedIn with what you need and by when. You talk for 30 minutes, and he sends you a proposal with scope, deliverables and dates, or recommends someone better suited.',
    claves: ['how do we start', 'how to start', 'get started', 'hire him', 'hire', 'proposal', 'quote', 'estimate', 'work together'], apoyo: ['start', 'begin', 'kick off'] },
  P3: { p: 'What does a finished project look like?', r: 'Like the Banxico Guidelines case study and this very site: every phase with its proof.',
    claves: ['finished project', 'look like', 'end result', 'final result', 'project examples', 'examples of projects'], apoyo: ['finished', 'result', 'example'] },
  P4: { p: 'What products is it for?', r: 'Payments, digital banking or financial services products in Mexico, from teams or founders who want research, design and building in one person, following the regulation that applies to them from day one.',
    claves: ['what products', 'what kind of products', 'type of product', 'startup', 'startups', 'digital banking', 'founders'], apoyo: ['type', 'industry', 'sector'] },
  P5: { p: 'What isn’t included?', r: 'He doesn’t handle third parties’ money or replace your regulated partners or your compliance team. He also doesn’t give legal advice or take projects that compete with his employer.',
    claves: ['not included', 'isn t included', 'what isn t', 'limits', 'handle money', 'does not do', 'doesn t do'], apoyo: ['excluded', 'exclude'] },
  P6: { p: 'How does he handle security?', r: 'He says what each measure protects and how far, never “100% secure.” On this site it protects against code injected by third parties and against changes published without review, and there are no forms or cookies.',
    claves: ['security', 'cybersecurity', 'secure', 'protection', 'csp'], apoyo: ['protect', 'risk'] },
  P7: { p: 'Does he use AI to build?', r: 'Yes, as a copilot: AI writes first drafts of code and copy and suggests tests; he defines what gets built and approves every change. Nothing is published without passing verification.',
    claves: ['use ai to build', 'build with ai', 'builds with ai', 'copilot', 'with ai', 'ai to code', 'vibe coding'], apoyo: ['ai', 'build', 'tools'] },

  // You’re looking for consulting (en espera: ver PERFILES)
  C1: { p: 'What does he review?', r: 'Your product or one specific flow, such as a transfer, a payment or merchant onboarding: how easy it is to use, whether anyone can use it (WCAG 2.1 and COGA) and the security its users perceive.',
    claves: ['consulting', 'consultant', 'audit', 'what does he review', 'review my flow', 'review my product'], apoyo: ['review', 'evaluate', 'assessment'] },
  C2: { p: 'What does he deliver?', r: 'Usability, accessibility and security findings, each with its evidence; priorities with MoSCoW, what to fix first and what can wait; and design recommendations your team can act on.',
    claves: ['what does he deliver', 'report', 'findings', 'priorities', 'what to fix first', 'recommendations'], apoyo: ['deliver', 'fix'] },
  C3: { p: 'Is it legal advice?', r: 'No, nor compliance advice. He reviews your product’s experience, not how the regulation is interpreted: if a finding touches a regulation, he flags it for your compliance team to validate.',
    claves: ['legal advice', 'legal', 'lawyer', 'attorney', 'legal opinion'], apoyo: ['law'] },
  C4: { p: 'How long does it take?', r: 'Weeks, not months. Scope and dates go in the proposal, after a 30-minute call.',
    claves: ['how long does it take', 'duration', 'how long', 'weeks', 'timeline', 'timeframe'], apoyo: ['time', 'take', 'when'] },
  C5: { p: 'Why financial products?', r: `Because that’s where he has specialized: of his ${site.anios.total}${site.anios.mas ? '+' : ''} years in tech, more than ${site.anios.fin} have been in financial services, across payments, credit cards, CLABE accounts and personal credit.`,
    claves: ['financial products', 'financial services', 'financial sector', 'why financial products'], apoyo: ['financial', 'finance'] },
  C6: { p: 'Is there an example of his method?', r: 'The Banxico Guidelines case: a single word in the regulation, “may”, decides whether the review screen warns or just adds noise. There he explains what he decided and why.',
    claves: ['his method', 'example of a review', 'may is not must'], apoyo: ['example', 'method'] },

  // You want mentoring (en espera: ver PERFILES)
  X1: { p: 'Does he mentor?', r: 'Yes, since 2018 at Laboratoria and ADPList: more than 150 people in more than 20 countries, and more than 15 landed their first UX job.',
    claves: ['mentoring', 'mentorship', 'mentor', 'mentors', 'laboratoria', 'adplist'], apoyo: ['teach', 'guide', 'learn'] },
  X2: { p: 'What topics?', r: 'UX, Product, Growth Marketing and AI, with experience in payments, retail, education and video games.',
    claves: ['topics', 'what topics', 'what does he teach', 'growth marketing', 'retail', 'video games'], apoyo: ['ux', 'growth', 'education', 'career', 'learn'] },
  X3: { p: 'Who is it for?', r: 'For people starting out or growing in UX or Growth Marketing.',
    claves: ['who is it for', 'junior', 'starting out', 'career change', 'career switch', 'transition', 'beginner'], apoyo: ['start', 'new'] },
  X4: { p: 'How do I ask for one?', r: 'Message him on LinkedIn with what you want to work on.',
    claves: ['how do i ask', 'how to ask', 'book', 'schedule', 'session', 'appointment'], apoyo: ['ask', 'request'] },
  X5: { p: 'How much does it cost and how long is it?', r: 'It isn’t published yet. Message him on LinkedIn and he’ll tell you.',
    claves: ['how long is it', 'format'], apoyo: ['cost', 'long'] },
  X6: { p: 'What does he share for free?', r: 'Notes on what changes in Mexico’s payments regulation, drafted by an AI agent and reviewed by him, and this site’s code with its tests. Free, with no sign-up.',
    claves: ['free', 'for free', 'no cost', 'resources', 'what does he share', 'open source'], apoyo: ['share', 'learn'] },
};

/** Las reglas en inglés, por id. */
const REGLAS_EN = {
  dinero: { r: 'This is Andrés’s personal site, not a bank or a financial service: it doesn’t open accounts or move money. For a dispute, contact your bank or institution; if they don’t resolve it, contact CONDUSEF, Mexico’s financial consumer protection agency.',
    claves: ['my transfer', 'didn t arrive', 'did not arrive', 'never arrived', 'open an account', 'opening an account', 'i was charged', 'charged me', 'unrecognized charge', 'my card', 'my money', 'my account', 'my payment', 'refund', 'make a transfer', 'send money', 'deposit'] },
  empleador: { r: 'He doesn’t share screens, clients or internal data from the companies he has worked for. The payments cases use a fictional aggregator and simulated data; the real projects are retrospectives. What he can show is in the portfolio.',
    claves: ['aggregator s clients', 'employer s clients', 'revenue', 'how much does the company', 'company revenue', 'how many merchants', 'transaction volume', 'real screens', 'real data', 'company data', 'nda', 'confidential', 'internal information'] },
  legal: { r: 'He doesn’t give legal or compliance advice: he reviews a product’s experience, not how the regulation is interpreted. That belongs to your compliance team.',
    claves: ['legal advice', 'legal advisor', 'lawyer', 'attorney', 'legal opinion'] },
  asistente: { r: 'It’s not AI, and it’s not Andrés live: these are fixed answers he approved, taken from this site. To talk to him, message him on LinkedIn.',
    claves: ['are you ai', 'are you an ai', 'are you a bot', 'are you bot', 'are you a robot', 'are you human', 'are you a person', 'are you andres', 'are you real', 'is this ai', 'is this an ai', 'is this a bot', 'am i talking to', 'talking to andres', 'is this chatgpt', 'are you chatgpt'] },
  privacidad: { r: 'What you type stays in your browser: it isn’t sent or stored.',
    claves: ['do you store', 'do you save', 'do you keep', 'privacy', 'my data', 'tracking', 'track me', 'cookies', 'do you record', 'recorded'] },
  contacto: { r: 'The contact channel is LinkedIn, and the site doesn’t publish a phone number. The email address in the privacy notice is only for requests about your personal data.',
    claves: ['email', 'e mail', 'mail', 'phone', 'phone number', 'whatsapp', 'contact', 'contact him', 'linkedin', 'reach him', 'get in touch', 'how do i contact'] },
  'no-publicado': { r: 'That isn’t published on the site. Message him on LinkedIn and he’ll answer himself.',
    claves: ['salary', 'salary expectations', 'expected salary', 'compensation', 'wage', 'how much does he charge', 'rate', 'rates', 'hourly rate', 'price', 'prices', 'pricing', 'cost', 'costs', 'how much does it cost', 'availability', 'when can he start', 'start date', 'notice period', 'relocation', 'relocate', 'work visa', 'visa sponsorship', 'sponsorship', 'references', 'age', 'how old'] },
  gracias: { r: 'You’re welcome. If you still have a question, message him on LinkedIn.',
    claves: ['thanks', 'thank you', 'thx', 'gracias'] },
  saludo: { r: 'Hi. Choose your profile or type your question.',
    claves: ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'greetings', 'hola'] },
};

const TEXTOS_EN = {
  bienvenida: 'Fixed answers about Andrés’s experience and how to work with him, taken from this site. Choose your profile or type your question.',
  noEntendi: 'There’s no fixed answer for that. These sections may cover it:',
  aLinkedin: 'That question deserves an answer from Andrés. Message him on LinkedIn.',
};

// Cada pregunta y cada regla tiene su traducción, y cada sección de V tiene su versión en inglés.
{
  const falta = [
    ...BANCO.filter((q) => !BANCO_EN[q.id]).map((q) => q.id),
    ...REGLAS.filter((g) => !REGLAS_EN[g.id]).map((g) => g.id),
    ...Object.keys(V).filter((k) => !V_EN[k]),
    ...Object.values(BANCO_EN).flatMap((q) => (q.ver ?? []).filter((k) => !V_EN[k])),
  ];
  const sobra = Object.keys(BANCO_EN).filter((id) => !BANCO.some((q) => q.id === id));
  if (falta.length || sobra.length) throw new Error(`Preguntas rápidas en inglés: falta ${falta.join(', ') || 'nada'}; sobra ${sobra.join(', ') || 'nada'}`);
}

/** Igual que normalizar() de src/js/sitio.js: sin acentos ni mayúsculas, todo lo que no es letra o número es espacio. */
export const normalizar = (s) =>
  [...s].map((c) => { const n = c.normalize('NFD').charAt(0).toLowerCase(); return /[a-z0-9]/.test(n) ? n : ' '; }).join('').replace(/ +/g, ' ').trim();

const esInterno = (href) => href.startsWith('/');

// Sección de respaldo en inglés: { t, href, es } con la ruta de la versión en inglés, o la de español si aún no hay.
function verEn(clave) {
  const [texto, ruta, forzar] = V_EN[clave];
  if (!ruta.startsWith('/')) return [texto, ruta];
  if (forzar === 'es') return [texto, ruta, true];
  if (ruta.startsWith('/en/')) return [texto, ruta];
  const d = destino('en', ruta);
  return [texto, d.href, d.es];
}
const CLAVE_DE_V = new Map(Object.entries(V).map(([k, v]) => [v, k]));
/** Las secciones de respaldo de una pregunta o regla en el idioma pedido: [texto, ruta, en español desde inglés]. */
function verDe(o, i, propio) {
  if (i === 'es') return o.ver ?? [];
  return (propio ?? (o.ver ?? []).map((v) => CLAVE_DE_V.get(v))).map(verEn);
}

/**
 * Públicos y preguntas que se publican, en el idioma pedido: sin las que esperan una marca de pendiente que sigue en el
 * sitio, ni los públicos que se quedan sin preguntas. El bloqueo es el mismo en los dos idiomas (mismo id y mismo
 * `requiere`). Cada pregunta sale con `perfil` = su público y `tema` = el tema del banco.
 */
export function bancoPublicado(pendientes, i = 'es') {
  const espera = (o) => (o?.requiere ?? []).some((id) => pendientes.has(id));
  const publicoDe = new Map(PERFILES.flatMap((p) => p.temas.map((tema) => [tema, p.id])));
  for (const q of BANCO) if (!TEMAS[q.perfil] || !publicoDe.has(q.perfil)) throw new Error(`Preguntas rápidas: el tema «${q.perfil}» de ${q.id} no está en TEMAS o en ningún público`);
  const preguntas = BANCO.filter((q) => !espera(TEMAS[q.perfil]) && !espera(q)).map((q) => ({
    ...q,
    ...(i === 'en' ? { ...BANCO_EN[q.id], ver: verDe(q, i, BANCO_EN[q.id].ver) } : {}),
    tema: q.perfil,
    perfil: publicoDe.get(q.perfil),
  }));
  const conPreguntas = new Set(preguntas.map((q) => q.perfil));
  const perfiles = PERFILES.filter((p) => conPreguntas.has(p.id)).map((p) => ({ ...p, nombre: i === 'en' ? p.en : p.nombre }));
  const reglas = REGLAS.map((g) => (i === 'en' ? { ...g, ...REGLAS_EN[g.id], ver: verDe(g, i) } : g));
  return { perfiles, preguntas, reglas, i };
}

/** JSON que lee el navegador. Las rutas internas van sin «/» inicial: se resuelven contra la raíz del sitio. */
export function datosDelAsistente({ perfiles, preguntas, reglas, i = 'es' }) {
  const ver = (vs = []) => vs.map(([t, href, es]) => (esInterno(href) ? { t, u: href.slice(1), ...(es ? { e: 1 } : {}) } : { t, x: href }));
  const claves = (o) => [...new Set([...(o.p ? [o.p] : []), ...o.claves].map(normalizar))];
  return {
    v: 1,
    i,
    perfiles: perfiles.map((p) => ({ id: p.id, n: p.nombre })),
    preguntas: preguntas.map((q) => ({ id: q.id, f: q.perfil, p: q.p, r: q.r, ver: ver(q.ver), c: claves(q), a: q.apoyo.map(normalizar) })),
    reglas: reglas.map((g) => ({ id: g.id, t: g.tipo, r: g.r, ver: ver(g.ver), c: claves(g) })),
    textos: i === 'en' ? TEXTOS_EN : TEXTOS,
    linkedin: site.linkedin,
    w: i === 'en' ? SINONIMOS_EN : SINONIMOS,
  };
}

// ---------- Marcado ----------

const FLOTANTE = { es: 'Preguntas', en: 'Questions' };
const EQUIS = '<svg aria-hidden="true" class="pr-x" viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2"/></svg>';
const BURBUJA = '<svg aria-hidden="true" class="pr-burbuja" viewBox="0 0 20 20"><path d="M4 3.5h12a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H9.5L5.5 17.5v-3H4A1.5 1.5 0 0 1 2.5 13V5A1.5 1.5 0 0 1 4 3.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.3 7.4a1.8 1.8 0 1 1 2.6 1.6c-.6.3-.9.7-.9 1.3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="12.2" r="1" fill="currentColor"/></svg>';
const TP = {
  es: { log: 'Conversación', perfiles: '¿Qué te trae por aquí?', escribe: 'Escribe tu pregunta', ejemplo: 'Por ejemplo: ¿habla inglés?', preguntar: 'Preguntar', todas: 'Ver todas las preguntas', cerrar: 'Cerrar' },
  en: { log: 'Conversation', perfiles: 'What brings you here?', escribe: 'Type your question', ejemplo: 'For example: does he speak English?', preguntar: 'Ask', todas: 'See all questions', cerrar: 'Close' },
};

/**
 * El panel: conversación, opciones y campo. El mismo en la ventana y en /preguntas/.
 * Sin JavaScript no se ve: /preguntas/ muestra todas las respuestas en una lista.
 * @param {string} pre prefijo de ids, distinto en cada panel de la misma página
 */
export function panelPreguntas(pre, { enPagina = false, i = 'es' } = {}) {
  const x = TP[i];
  return `<div class="pr-panel${enPagina ? ' en-pagina' : ''}" data-preguntas hidden>
  <div class="pr-log" id="${pre}-log" role="log" aria-label="${x.log}" tabindex="0" data-pr-log></div>
  <div class="pr-opciones" role="group" aria-labelledby="${pre}-op-l" data-pr-opciones>
    <p class="pr-op-l" id="${pre}-op-l" data-pr-op-l>${x.perfiles}</p>
    <div class="pr-ops" data-pr-ops></div>
  </div>
  <form class="pr-form" data-pr-form>
    <label class="pr-l" for="${pre}-q">${x.escribe}</label>
    <div class="pr-campo">
      <input id="${pre}-q" type="text" maxlength="160" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="${x.ejemplo}" data-pr-q>
      <button type="submit" class="pr-enviar">${x.preguntar}</button>
    </div>
  </form>
</div>`;
}

/**
 * Ventana de «Preguntas rápidas», la misma en todas las páginas de un idioma. La abren los enlaces con data-preguntas-abrir.
 * data-nosnippet: su texto es de interfaz, no de la página; Google no lo usa como texto del resultado.
 */
export const dialogoPreguntas = (i = 'es') => `<dialog class="pr-dialogo" aria-labelledby="pd-t" aria-describedby="pd-aviso" data-preguntas-dialogo lang="${i === 'en' ? 'en-US' : 'es'}">
<div class="pr-caja" data-nosnippet>
  <div class="pr-cab">
    <div class="pr-cab-txt">
      <h2 class="pr-t" id="pd-t">${NOMBRES[i]}</h2>
      <p class="pr-aviso" id="pd-aviso">${esc(AVISOS[i])}</p>
    </div>
    <button type="button" class="pr-cerrar" data-pr-cerrar>${EQUIS}${TP[i].cerrar}</button>
  </div>
  ${panelPreguntas('pd', { i })}
  <div class="pr-pie">
    <a href="${RUTA_PREGUNTAS[i]}">${TP[i].todas}</a>
  </div>
</div>
</dialog>`;

/**
 * Botón flotante «Preguntas» (Andrés, 20 y 23 de diciembre de 2026): fijo abajo a la derecha, acompaña al bajar y abre
 * la ventana a pantalla completa. Sale escondido: el bloque 6 de src/js/sitio.js lo muestra al pasar la primera pantalla,
 * solo si la ventana funciona y nunca en /preguntas/. Sin JavaScript no aparece (queda el enlace del pie).
 * Texto corto visible y nombre completo para el lector de pantalla: «Preguntas» va dentro de «Preguntas rápidas».
 * Nunca dice «IA» mientras sean reglas fijas.
 */
export const botonPreguntas = (i = 'es') => `<a href="${RUTA_PREGUNTAS[i]}" class="pr-flotante" aria-label="${NOMBRES[i]}" data-preguntas-abrir data-preguntas-flotante data-nosnippet hidden lang="${i === 'en' ? 'en-US' : 'es'}">${BURBUJA}<span>${FLOTANTE[i]}</span></a>`;

/** Enlace que abre la ventana. Sin JavaScript lleva a la página con todas las respuestas, en el idioma de la página. */
export const enlacePreguntas = (texto, i = 'es') => `<a href="${RUTA_PREGUNTAS[i]}" data-preguntas-abrir>${texto ?? NOMBRES[i]}</a>`;

/** Fuentes de una respuesta, como enlaces. Desde inglés, la que cae en español lo dice. */
export function enlacesDe(ver, sep = ' · ') {
  return ver.map(([t, href, es]) => `<a href="${esc(href)}"${es ? ' hreflang="es"' : ''}>${esc(t)}${es ? ' <span class="en-es">(in Spanish)</span>' : ''}</a>`).join(sep);
}
