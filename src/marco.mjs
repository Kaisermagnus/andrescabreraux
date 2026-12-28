// El marco de trabajo de Andrés como árbol de fases (Andrés, 20 de diciembre de 2026: «verlo como un árbol, como mis
// skills»). Fuente única para el árbol de la portada (/ y /en/) y para la página Cómo pienso.
//
// Sale de sus dos skills, «marco-inteligente» (construir) y «marco-inteligente-verificacion» (verificar): 11 fases y 50
// disciplinas, cada una con una organización de referencia, cinco autores y una pregunta de control. Redacción propia y
// universal: no reproduce documentos internos de ningún empleador.
//
// Palabras (propuesta aprobada el 20 de diciembre de 2026):
// · «disciplina», no «vertical»: en servicios financieros una vertical es una línea de negocio;
// · «agente de IA», nunca «agente» solo (en banca un agente es una persona) ni «skill»;
// · «Operación de la investigación», no «ResearchOps»: en español el sitio dice «investigación» (verify lo revisa).
//
// Cómo se lee el árbol:
// · el tronco va en orden (Investigación → Despliegue), en dos tramos: construir (1–4) y verificar (5–6);
// · Cumplimiento manda sobre todas las fases y Seguridad las atraviesa: son capas, no pasos (así lo dicen las skills);
// · Datos, IA y Posicionamiento se suman solo cuando el proyecto los necesita.
//
// Cada fase trae dos textos (Andrés, 20 de diciembre de 2026: «en cada fase una descripción corta de 30 palabras»):
// · desc: qué hacen sus disciplinas, en 30 palabras o menos; va en el árbol (portada y Cómo pienso). verify lo cuenta;
// · bajada: cómo se ordenan y qué gana si chocan; abre la sección de la fase en Cómo pienso.
//
// Qué fase tiene agente de IA no se escribe a mano: se lee de .claude/agents/ al compilar. Cada agente dice en su
// descripción «Especialista en la fase X del marco»; X debe ser el nombre de una fase (campo `skill`). Si un agente
// nombra una fase que no existe, el build se detiene. Al sumar un agente, el árbol se actualiza solo.
// Un agente de IA que no es de una fase, como el que redacta las Notas, va en AGENTES_APARTE: no marca ninguna.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { site } from './site.mjs';

// d: true → disciplina que tocó la decisión del caso de Banxico (el recorrido del árbol).
const D = (es, en, org, autores, idea, pregunta, d = false) => ({ es, en, org, autores, idea, pregunta, d });

export const CAPAS = [
  {
    id: 'cumplimiento', skill: 'Cumplimiento', clase: 'cumple',
    es: 'Cumplimiento', en: 'Compliance',
    desc: { es: 'Manda sobre todas las fases: cada obligación legal vive en una pantalla y una prueba, lo que cambia una decisión se ve a tiempo y el cumplimiento deja evidencia.', en: 'Governs every phase: each legal obligation lives in a screen and a test, whatever changes a decision is shown in time, and compliance leaves evidence.' },
    bajada: 'Manda sobre todas las fases y no compite por orden: es el método para saber qué ley aplica, mostrar a tiempo lo que cambia una decisión y demostrar que se cumple.',
    disciplinas: [
      D('Obligaciones trazables', 'Traceable obligations', 'ISO 37301', 'Travis Breaux, Annie Antón, Guido Governatori, Shazia Sadiq, Hui Chen',
        'Un registro de obligaciones, cada una con responsable y convertida en un requisito con su origen, su criterio de aceptación y su prueba.',
        '¿Qué obligaciones aplican, quién responde por cada una y en qué requisito, pantalla y prueba vive?', true),
      D('Diseño legal', 'Legal design', 'Stanford Legal Design Lab', 'Margaret Hagan, Helena Haapio, Stefania Passera, Florian Schaub, Omri Ben-Shahar',
        'Lo que cambia la decisión de la persona se muestra en el momento; lo demás vive en capas, siempre a un toque.',
        '¿La persona ve en el momento lo que cambia su decisión, y todo lo demás queda en capas que encuentra sin buscar?'),
      D('Evidencia y auditoría', 'Evidence and audit', 'The Institute of Internal Auditors, modelo de las tres líneas', 'Michael Power, Norman Marks, Richard Chambers, Miklos Vasarhelyi, Joshua Kroll',
        'Quien opera, quien supervisa y quien audita son roles distintos, y la evidencia se genera sola mientras el sistema opera.',
        'Si mañana llega una auditoría, ¿qué evidencia demuestra cada control sin reconstruirla a mano?'),
    ],
  },
  {
    id: 'seguridad', skill: 'Seguridad', clase: 'segura',
    es: 'Seguridad', en: 'Security',
    desc: { es: 'Atraviesa todas las fases: solo los datos necesarios, amenazas pensadas desde el diseño, accesos con el permiso justo, y aplicación e IA probadas contra ataques.', en: 'Runs through every phase: only the data needed, threats modeled from the design, access with the least permission, and an app and AI tested against attacks.' },
    bajada: 'Atraviesa todas las fases con NIST CSF 2.0: gobernar, identificar, proteger, detectar, responder y recuperar. El dato que no se recopila no se puede filtrar.',
    disciplinas: [
      D('Privacidad', 'Privacy', 'ISO 31700-1, privacidad desde el diseño', 'Ann Cavoukian, Daniel Solove, Helen Nissenbaum, Woodrow Hartzog, R. Jason Cronk',
        'La privacidad se diseña desde el inicio y viene activada por defecto: cada dato tiene un propósito, un plazo y una salida.',
        '¿Cada dato que pedimos tiene un propósito claro, un plazo de borrado y una opción por defecto que protege a la persona?'),
      D('Desarrollo seguro', 'Secure development', 'Microsoft SDL', 'Adam Shostack, Loren Kohnfelder, Michael Howard, Gary McGraw, Bruce Schneier',
        'La seguridad entra en cada fase: modelado de amenazas en el diseño, revisión en el código y pruebas antes de lanzar.',
        '¿Qué puede salir mal en este diseño, quién lo aprovecharía y qué control lo detiene?', true),
      D('Identidad y acceso', 'Identity and access', 'NIST SP 800-63-4', 'Kim Cameron, Aaron Parecki, Justin Richer, Angela Sasse, Troy Hunt',
        'Sin reglas de contraseña arbitrarias ni preguntas de seguridad; para lo crítico, llaves de acceso resistentes al phishing.',
        '¿La persona entra de forma segura sin reglas que la empujen a atajos, y cada acceso tiene solo el permiso que necesita?'),
      D('Seguridad de aplicaciones', 'Application security', 'OWASP, ASVS y Top 10', 'Jeff Williams, Jim Manico, Tanya Janca, Dafydd Stuttard, Michal Zalewski',
        'Un estándar de verificación por niveles y los riesgos más comunes de una aplicación web, empezando por el control de acceso.',
        '¿Qué nivel de verificación cumplimos, y probamos control de acceso, inyección y autenticación antes de cada lanzamiento?'),
      D('Seguridad de IA', 'AI security', 'OWASP, Top 10 para aplicaciones con LLM', 'Simon Willison, Kai Greshake, Steve Wilson, Johann Rehberger, Nicholas Carlini',
        'Todo lo que entra al modelo es texto no confiable: permiso mínimo, salida validada y una persona confirma lo irreversible.',
        'Si el texto que lee el modelo trae instrucciones de un atacante, ¿qué datos y qué acciones quedan a su alcance?'),
    ],
  },
];

export const TRONCO = [
  {
    id: 'investigacion', skill: 'Investigación', tramo: 'construir',
    es: 'Investigación', en: 'Research',
    desc: { es: 'La ética va primero: cada participante sabe qué se registra. Luego se escucha a las personas, se mide lo que hacen y el hallazgo cabe en una frase.', en: 'Ethics first: every participant knows what is recorded. Then listening to people, measuring what they do and boiling it down to one-sentence findings.' },
    bajada: 'La ética va primero. Lo cualitativo y lo cuantitativo se combinan; si se contradicen, la contradicción se investiga antes de decidir.',
    disciplinas: [
      D('Operación de la investigación', 'Research operations', 'ICC/ESOMAR', 'Kate Towsey, Emma Boulton, Tomer Sharon, Jake Burghardt, Leisa Reichelt',
        'Consentimiento informado, privacidad, transparencia y supervisión humana en todo estudio, incluido el que usa IA.',
        '¿Cada participante sabe qué se registra, para qué y cómo retirarse, y el hallazgo llegará a quien decide?'),
      D('Cualitativa', 'Qualitative', 'EPIC, Ethnographic Praxis in Industry', 'Steve Portigal, Indi Young, Karen Holtzblatt, Erika Hall, Jan Chipchase',
        'Entender el porqué observando y escuchando a las personas en su contexto, no solo preguntando opiniones.',
        '¿Esto lo vimos o escuchamos de personas reales en su contexto, o lo estamos suponiendo?'),
      D('Cuantitativa', 'Quantitative', 'American Statistical Association', 'Ron Kohavi, Judea Pearl, Don Dillman, Kerry Rodden, Geoff Cumming',
        'Ninguna decisión depende solo de que un valor p cruce un umbral: se reporta el tamaño del efecto y la incertidumbre.',
        '¿La métrica se definió antes, la muestra alcanza y el resultado cambia una decisión?', true),
      D('Síntesis', 'Synthesis', 'Design Council, Doble Diamante', 'Jiro Kawakita, Jon Kolko, Daniel Pidcock, Jim Kalbach, Barbara Minto',
        'Sintetizar es converger: pasar de lo descubierto a un reto bien definido antes de buscar soluciones.',
        '¿Cada conclusión se puede rastrear hasta datos reales y cabe en una frase?'),
    ],
  },
  {
    id: 'producto', skill: 'Producto', tramo: 'construir',
    es: 'Producto', en: 'Product',
    desc: { es: 'En cadena: se decide qué no hacer, se prueba primero el supuesto más riesgoso, se prioriza, se define cuándo está terminado y se mide el valor para el cliente.', en: 'In a chain: deciding what not to do, testing the riskiest assumption first, prioritizing, defining when it is done and measuring the value for the customer.' },
    bajada: 'Van en cadena, de la estrategia a las métricas, y lo que muestran las métricas regresa a la estrategia.',
    disciplinas: [
      D('Estrategia', 'Strategy', 'PDMA', 'Richard Rumelt, Roger Martin, Clayton Christensen, Melissa Perri, April Dunford',
        'La estrategia de producto se desprende de la del negocio y guía el portafolio, las prioridades y cada proyecto.',
        '¿Qué decidimos no hacer y por qué esto nos hace ganar?'),
      D('Descubrimiento', 'Discovery', 'Strategyzer', 'Marty Cagan, Teresa Torres, Anthony Ulwick, Bob Moesta, David J. Bland',
        'Los supuestos de deseabilidad, viabilidad y factibilidad se hacen explícitos y se prueba primero el más riesgoso.',
        '¿Cuál es el supuesto más riesgoso y qué evidencia real tenemos de él?'),
      D('Priorización', 'Prioritization', 'Agile Business Consortium', 'Dai Clegg, Noriaki Kano, Don Reinertsen, Itamar Gilad, Janna Bastow',
        'MoSCoW se mide en esfuerzo, no en número de elementos: los Must ocupan, por lo general, no más del 60 %.',
        'Si el tiempo se acorta, ¿qué se quita primero y qué cuesta más dejar para después?'),
      D('Especificación', 'Specification', 'ISO/IEC/IEEE 29148', 'Karl Wiegers, Mike Cohn, Jeff Patton, Gojko Adzic, Ryan Singer',
        'Cada requisito es necesario, singular, sin ambigüedad y verificable; lo que no está en los criterios de aceptación no se verifica.',
        'Si dos equipos leen esto, ¿construyen lo mismo y saben cómo comprobar que está terminado?'),
      D('Métricas', 'Metrics', 'Amplitude, North Star Framework', 'Douglas Hubbard, Alistair Croll, Dave McClure, Sean Ellis, Avinash Kaushik',
        'Una métrica que refleja el valor que recibe el cliente, con definición escrita, dueño y la decisión que cambiaría.',
        '¿La métrica refleja valor para el cliente, el equipo puede moverla y sabemos qué haríamos si sube o baja?'),
    ],
  },
  {
    id: 'diseno', skill: 'Diseño de experiencia de usuario', tramo: 'construir',
    es: 'Diseño de experiencia', en: 'Experience design',
    desc: { es: 'Primero se protege a la persona del riesgo, la exclusión y el engaño; después se le facilita entender y actuar, y al final se pulen la interfaz y el movimiento.', en: 'First, protecting people from risk, exclusion and deception; then making it easy to understand and act; and last, polishing the interface and the motion.' },
    bajada: 'Van en orden de prioridad: primero se protege, después se facilita y al final se pule. La fricción que protege le gana a «no me hagas pensar».',
    grupos: [
      { es: 'Proteger', en: 'Protect', disciplinas: [
        D('Riesgo', 'Risk', 'Society for Risk Analysis', 'Baruch Fischhoff, Paul Slovic, Peter Sandman, Gerd Gigerenzer, Lorrie Faith Cranor',
          'Precisión, no absolutos: se dice qué se protege y cómo. Una alerta dice qué pasó, qué significa, qué hacer y en qué plazo.',
          '¿El mensaje evita tanto el pánico como la falsa calma?', true),
        D('Accesibilidad', 'Accessibility', 'W3C, WAI', 'Kat Holmes, Jutta Treviranus, Sarah Horton, Lisa Seeman, Emmanuelle Gutiérrez y Restrepo',
          'WCAG 2.2 AA como mínimo y los patrones de accesibilidad cognitiva (COGA) como meta.',
          '¿Funciona con lector de pantalla, solo con teclado, con zoom al 200 % y para alguien cansado, distraído o con prisa?', true),
        D('Influencia ética', 'Ethical influence', 'OCDE, patrones comerciales oscuros', 'Robert Cialdini, Harry Brignull, Cass Sunstein, Colin M. Gray, Mike Monteiro',
          'Nunca urgencia inventada, escasez falsa ni prueba social sin dato. Si algo funciona solo porque la persona no lo entendió, es un patrón engañoso.',
          '¿La persona decidiría lo mismo si lo viera todo con calma?'),
      ] },
      { es: 'Facilitar', en: 'Facilitate', disciplinas: [
        D('Conducta', 'Behavior', 'The Behavioural Insights Team, marco EAST', 'Icek Ajzen, Victor Yocco, BJ Fogg, Daniel Kahneman, Stephen Wendel',
          'Fácil, atractivo, social y oportuno. La consecuencia se ve antes de la acción y la fricción va solo donde protege.',
          '¿Se ve la consecuencia antes de actuar y hay una salida clara?', true),
        D('Usabilidad', 'Usability', 'ISO 9241-11', 'Steve Krug, Jakob Nielsen, Don Norman, Jeff Sauro, James R. Lewis',
          'La usabilidad es un resultado del uso: eficacia, eficiencia y satisfacción para un usuario, un objetivo y un contexto.',
          '¿Alguien nuevo sabe dónde está, qué puede hacer y qué pasó? ¿Con qué dato lo compruebas?', true),
        D('Interacción humano-computadora', 'Human-computer interaction', 'ACM SIGCHI', 'Ben Shneiderman, Stuart Card, Paul Fitts, Jef Raskin, Bill Buxton',
          'Acciones visibles, inmediatas y reversibles, y mucha automatización sin quitarle el control a la persona.',
          '¿Cuántos pasos, segundos y decisiones cuesta la tarea, y quién tiene el control cuando el sistema se equivoca?'),
        D('Arquitectura de información', 'Information architecture', 'World Information Architecture Association', 'Jesse James Garrett, Louis Rosenfeld, Peter Morville, Abby Covert, Donna Spencer',
          'Organizar la información para que la gente la encuentre y la entienda con sus propias palabras.',
          '¿La gente encuentra lo que busca con sus propias palabras? Si no, ¿en qué plano está el problema?'),
        D('Escritura digital', 'Digital writing', 'ISO 24495-1, lenguaje claro', 'Sarah Richards, Torrey Podmajersky, Kinneret Yifrah, Ginny Redish, Mario Tascón',
          'Quien lee obtiene lo que necesita, lo encuentra, lo entiende y puede usarlo. En el celular, lo esencial va primero.',
          '¿Se entiende a la primera en una pantalla de celular, sin leerlo dos veces?'),
        D('Visualización de datos', 'Data visualization', 'Data Visualization Society', 'Edward Tufte, Stephen Few, Tamara Munzner, Alberto Cairo, Cole Nussbaumer Knaflic',
          'Cada gráfica responde una pregunta, la escala no engaña, el color nunca es el único canal y hay una alternativa en texto o tabla.',
          '¿Qué pregunta responde la gráfica, su escala es honesta y se entiende sin color?'),
      ] },
      { es: 'Pulir', en: 'Polish', disciplinas: [
        D('Diseño de interfaz', 'Interface design', 'Google Material Design 3 y Apple Human Interface Guidelines', 'Jenifer Tidwell, Brad Frost, Luke Wroblewski, Steve Schoger, Richard Rutter',
          'Se sigue la guía de cada plataforma y una convención se rompe solo con una razón explícita.',
          '¿Se ve en tres segundos qué es lo más importante y qué se puede tocar?'),
        D('Movimiento', 'Motion', 'IBM Carbon', 'Dan Saffer, Val Head, Issara Willenskomer, Rachel Nabors, Pasquale D’Silva',
          'Movimiento productivo y discreto para las tareas, expresivo solo en momentos importantes, y siempre se puede reducir.',
          '¿El movimiento explica qué cambió, dura lo justo y se puede reducir?'),
      ] },
    ],
  },
  {
    id: 'codigo', skill: 'Código', tramo: 'construir',
    es: 'Código', en: 'Code',
    desc: { es: 'De lo grande a lo pequeño: una arquitectura con decisiones registradas, código que alguien nuevo entiende, cambios pequeños que otra persona revisa y deuda técnica que se paga a tiempo.', en: 'From big to small: an architecture with recorded decisions, code a newcomer can understand, small changes someone else reviews, and technical debt paid down in time.' },
    bajada: 'De lo grande a lo pequeño: la arquitectura fija los límites, el diseño de código los respeta, la revisión los verifica y la evolución los mantiene sanos.',
    disciplinas: [
      D('Arquitectura', 'Architecture', 'SEI, Carnegie Mellon', 'Len Bass, Eric Evans, Neal Ford, Simon Brown, Sam Newman',
        'La arquitectura se decide por atributos de calidad escritos como escenarios medibles, y cada decisión queda registrada con su razón.',
        '¿Qué atributo de calidad manda en este sistema y qué decisión registrada lo protege?', true),
      D('Diseño de código', 'Code design', 'ISO/IEC 25010', 'John Ousterhout, Robert C. Martin, Martin Fowler, Sandi Metz, Erich Gamma',
        'Código modular, fácil de analizar, de modificar y de probar: el enemigo es la complejidad.',
        '¿Alguien nuevo puede entender y cambiar este módulo sin romper otro?'),
      D('Revisión de código', 'Code review', 'Google Engineering Practices', 'Michael Fagan, Jason Cohen, Alberto Bacchelli, Caitlin Sadowski, Michaela Greiler',
        'Un cambio se aprueba cuando mejora la salud general del código; la revisión es rápida, amable y explica el porqué.',
        '¿El cambio es lo bastante pequeño para revisarlo bien, y alguien más lo entendió?'),
      D('Evolución del código', 'Code evolution', 'ISO/IEC/IEEE 14764', 'Meir Lehman, Ward Cunningham, Michael Feathers, Adam Tornhill, Titus Winters',
        'El mantenimiento preventivo se planea antes de que llegue la falla; la deuda técnica se paga donde más cuesta.',
        '¿Dónde se concentran los cambios y los errores, y qué deuda conviene pagar primero?'),
    ],
  },
  {
    id: 'pruebas', skill: 'Pruebas', tramo: 'verificar',
    es: 'Pruebas', en: 'Testing',
    desc: { es: 'Se prueba primero lo que más daño haría si falla: pruebas automáticas rápidas, personas que buscan lo inesperado, lo construido contra lo diseñado y la velocidad con carga real.', en: 'What would hurt most if it failed gets tested first: fast automated tests, people hunting for the unexpected, what was built checked against the design, and speed under real load.' },
    bajada: 'Probar no demuestra que no haya errores: reduce el riesgo de los que importan. Los criterios de aceptación son el punto de partida.',
    disciplinas: [
      D('Estrategia de pruebas', 'Test strategy', 'ISTQB', 'Glenford Myers, Boris Beizer, Rex Black, Lisa Crispin, Janet Gregory',
        'Probarlo todo es imposible: se prueba primero y más a fondo lo que más daño haría si falla.',
        '¿Qué riesgo cubre cada prueba y qué dejamos sin probar a propósito?'),
      D('Pruebas automatizadas', 'Automated testing', 'Google, tamaños de prueba', 'Kent Beck, Steve Freeman, Gerard Meszaros, Vladimir Khorikov, Kent C. Dodds',
        'La mayoría de las pruebas son pequeñas, rápidas y confiables; una prueba que falla al azar se arregla o se quita.',
        '¿Las pruebas fallan cuando algo se rompe, siguen pasando cuando solo se refactoriza y corren en minutos?'),
      D('Pruebas exploratorias', 'Exploratory testing', 'Association for Software Testing', 'Cem Kaner, James Bach, Michael Bolton, Elisabeth Hendrickson, James Whittaker',
        'Probar es juicio humano: la máquina verifica lo esperado y la persona descubre lo inesperado.',
        '¿Alguien usó el producto con una misión clara, buscando lo que ninguna prueba escrita cubre?'),
      D('QA de diseño', 'Design QA', 'W3C, metodología WCAG-EM', 'Jina Anne, Marcy Sutton Todd, Léonie Watson, Carol Barnum, Rolf Molich',
        'Lo construido se evalúa con método, no a ojo: alcance, muestra de pantallas y estados, y tecnologías de apoyo reales.',
        '¿Lo construido se ve y funciona como lo diseñado en todos sus estados, con teclado, lector de pantalla y zoom?'),
      D('Rendimiento', 'Performance', 'ISO/IEC 25010, eficiencia de desempeño', 'Connie U. Smith, Ian Molyneaux, Brendan Gregg, Gil Tene, Neil Gunther',
        'Tiempo de respuesta, uso de recursos y capacidad, medidos contra una meta escrita y con una carga parecida a la real.',
        '¿Cuánto tarda en el percentil 99 con la carga esperada, y en qué punto se rompe?'),
    ],
  },
  {
    id: 'despliegue', skill: 'Despliegue', tramo: 'verificar',
    es: 'Despliegue', en: 'Deployment',
    desc: { es: 'En cadena: se ve lo que pasa en producción, se promete un nivel de servicio, se liberan cambios pequeños y reversibles, y cada falla se revisa sin buscar culpables.', en: 'In a chain: seeing what happens in production, promising a service level, shipping small reversible changes, and reviewing every failure without looking for someone to blame.' },
    bajada: 'Primero se ve lo que pasa en producción, con eso se promete un nivel de servicio, dentro de él se acelera la entrega y lo que falla se convierte en aprendizaje.',
    disciplinas: [
      D('Observabilidad', 'Observability', 'CNCF, OpenTelemetry', 'Charity Majors, Liz Fong-Jones, Cindy Sridharan, Tom Wilkie, Rob Ewaschuk',
        'Trazas, métricas y registros con un estándar abierto, para entender el sistema sin depender de un solo proveedor.',
        '¿Podemos explicar un problema nuevo en producción sin desplegar código, y cada alerta avisa de algo que siente el usuario?'),
      D('Confiabilidad', 'Reliability', 'Google SRE', 'Benjamin Treynor Sloss, Betsy Beyer, Alex Hidalgo, Michael Nygard, Casey Rosenthal',
        'Cada servicio tiene un objetivo de nivel de servicio; cuando se agota el presupuesto de errores, se frena el cambio.',
        '¿Qué nivel de servicio prometemos, cuánto presupuesto de errores queda y qué pasa cuando falla una dependencia?'),
      D('Entrega continua', 'Continuous delivery', 'DORA', 'Jez Humble, Dave Farley, Nicole Forsgren, Gene Kim, Paul Hammant',
        'La velocidad y la estabilidad mejoran juntas: cambios pequeños, un mismo flujo automatizado y recuperación en minutos.',
        '¿Podemos llevar hoy un cambio pequeño a producción de forma segura y repetible, y revertirlo en minutos?'),
      D('Respuesta a incidentes', 'Incident response', 'PagerDuty, guía de respuesta a incidentes', 'John Allspaw, Sidney Dekker, Richard Cook, David Woods, Nora Jones',
        'Roles claros durante un incidente y una revisión posterior sin culpables.',
        '¿Quién coordina cuando algo falla, cómo se entera el usuario y qué cambiamos después de la última vez?'),
    ],
  },
];

export const SEGUN_PROYECTO = [
  {
    id: 'datos', skill: 'Datos',
    es: 'Datos', en: 'Data',
    desc: { es: 'Primero, que cada dato tenga dueño, definición y reglas de calidad; después, un análisis que otra persona puede repetir y que separa lo explorado de lo probado.', en: 'First, every piece of data has an owner, a definition and quality rules; then, an analysis someone else can repeat that separates what was explored from what was tested.' },
    bajada: 'Primero que el dato sea confiable y tenga dueño; después, que el análisis sea correcto y repetible. Un análisis sobre datos sucios es una opinión con decimales.',
    disciplinas: [
      D('Calidad y gobierno de datos', 'Data quality and governance', 'DAMA International, DMBOK', 'Thomas C. Redman, Danette McGilvray, Richard Y. Wang, John Ladley, Barr Moses',
        'Cada dato importante tiene dueño, una definición en un glosario común, linaje y reglas de calidad que se miden.',
        '¿Quién es dueño de este dato, qué significa exactamente y cómo sabemos hoy que está completo y a tiempo?'),
      D('Análisis de datos', 'Data analysis', 'Royal Statistical Society', 'John Tukey, Hadley Wickham, David Spiegelhalter, Roger Peng, Cassie Kozyrkov',
        'Análisis honesto y repetible: se separa lo que se explora de lo que se prueba y se reporta la incertidumbre.',
        '¿Otra persona llega al mismo resultado con los mismos datos y pasos, y separamos lo que exploramos de lo que probamos?'),
    ],
  },
  {
    id: 'ia', skill: 'IA',
    es: 'IA', en: 'AI',
    desc: { es: 'Se decide qué puede hacer la IA y quién rinde cuentas; la persona ve de dónde sale cada respuesta y puede corregirla, y cada cambio se prueba con casos reales.', en: 'Deciding what the AI may do and who is accountable; people see where each answer comes from and can correct it, and every change is tested with real cases.' },
    bajada: 'Primero qué puede hacer la IA, con qué datos y quién rinde cuentas; después cómo lo vive la persona y al final si funciona de verdad.',
    disciplinas: [
      D('Gobernanza de IA', 'AI governance', 'ISO/IEC 42001', 'Margaret Mitchell, Timnit Gebru, Cathy O’Neil, Joy Buolamwini, Rumman Chowdhury',
        'Cada uso de IA tiene propósito, responsable, evaluación de impacto y registro. La persona sabe cuándo habla con una IA.',
        '¿Qué decide o sugiere la IA, con qué datos de la persona, quién responde si se equivoca y cómo se puede apelar?'),
      D('Experiencia con IA', 'AI experience', 'Google, People + AI Guidebook', 'Saleema Amershi, Jess Holbrook, Q. Vera Liao, Emily Campbell, Eric Horvitz',
        'Fijar expectativas, explicar lo necesario, dejar corregir y no aparentar una certeza que no se tiene.',
        '¿La persona sabe qué hizo la IA, de dónde salió cada dato y cómo corregirlo o deshacerlo?'),
      D('Evaluación de IA', 'AI evaluation', 'ISO/IEC 25059', 'Hamel Husain, Shreya Shankar, Eugene Yan, Chip Huyen, Jason Liu',
        'Calidad que se mide: cada cambio de modelo o de instrucciones pasa por el mismo conjunto de pruebas.',
        '¿Con qué casos reales medimos que la respuesta es correcta, y qué pasa cuando el modelo no sabe?'),
    ],
  },
  {
    id: 'posicionamiento', skill: 'Posicionamiento',
    es: 'Posicionamiento', en: 'Discoverability',
    desc: { es: 'La parte técnica: un sitio que el buscador puede leer, una ficha de app que se entiende, páginas que le dicen al buscador qué son y anuncios medidos con consentimiento.', en: 'The technical side: a site search engines can read, an app listing that makes sense, pages that tell search engines what they are, and ads measured with consent.' },
    bajada: 'Solo la preparación técnica: que la web o la app se pueda encontrar, entender y medir, de forma orgánica o de pago.',
    disciplinas: [
      D('SEO técnico', 'Technical SEO', 'Google Search Central', 'Martin Splitt, John Mueller, Aleyda Solis, Rand Fishkin, Mike King',
        'Rastreable, indexable y rápida: URLs limpias, contenido visible sin depender de JavaScript y una sola versión de cada página.',
        '¿Un buscador puede rastrear, renderizar e indexar esta página, y carga rápido en un celular?'),
      D('Optimización en tiendas de apps', 'App store optimization', 'Apple App Store Connect y Google Play Console', 'Anindya Ghose, Mark Harman, Walid Maalej, Federica Sarro, Emitza Guzman',
        'Las reglas de cada tienda para nombre, descripción, capturas y calificaciones, y la ficha se prueba con sus experimentos.',
        '¿Alguien que nunca vio la app entiende en las primeras capturas qué hace y por qué descargarla?'),
      D('Datos estructurados', 'Structured data', 'Schema.org', 'R. V. Guha, Dan Brickley, Manu Sporny, Jono Alderson, Tim Berners-Lee',
        'Un vocabulario compartido, en JSON-LD, que marca solo lo que está visible en la página.',
        '¿Cada página marca con datos estructurados válidos lo que muestra, y nada que no muestre?'),
      D('Medición y pauta', 'Measurement and paid media', 'IAB Tech Lab', 'Simo Ahava, Brian Clifton, Brad Geddes, Oli Gardner, Perry Marshall',
        'Medición con consentimiento y pauta transparente; cada anuncio lleva a una página que cumple lo que promete.',
        '¿Cada conversión se mide con consentimiento, y cada anuncio lleva a una página rápida que cumple lo que promete?'),
    ],
  },
];

/** Disciplinas de una fase, juntando los grupos de Diseño de experiencia. */
export const disciplinasDe = (f) => (f.grupos ? f.grupos.flatMap((g) => g.disciplinas) : f.disciplinas);
/** Las 11 fases en el orden en que se leen: capas, tronco y las que dependen del proyecto. */
export const FASES = [...CAPAS, ...TRONCO, ...SEGUN_PROYECTO];
export const TOTAL_DISCIPLINAS = FASES.reduce((s, f) => s + disciplinasDe(f).length, 0);

// ---------- Agentes de IA: se leen de .claude/agents/ ----------
const DIR_AGENTES = new URL('../.claude/agents/', import.meta.url);
function leerAgentes() {
  if (!existsSync(DIR_AGENTES)) return [];
  return readdirSync(DIR_AGENTES).filter((f) => f.endsWith('.md')).sort().map((archivo) => {
    const texto = readFileSync(new URL(archivo, DIR_AGENTES), 'utf8');
    const frente = (texto.match(/^---\n([\s\S]*?)\n---/) || [])[1] ?? '';
    const descripcion = (frente.match(/^description:\s*(.+)$/m) || [])[1] ?? '';
    const fase = (descripcion.match(/fase (.+?) del marco/) || [])[1]?.trim();
    return { archivo, fase };
  });
}
/** Agentes de IA con otra tarea, que no son especialistas de una fase: el que redacta las Notas (src/notas.mjs). */
export const AGENTES_APARTE = new Set(['notas-regulatorias.md']);
export const AGENTES = leerAgentes().filter((a) => !AGENTES_APARTE.has(a.archivo));
for (const a of AGENTES) {
  if (!a.fase) throw new Error(`.claude/agents/${a.archivo}: la descripción no dice «Especialista en la fase X del marco»`);
  if (!FASES.some((f) => f.skill === a.fase)) throw new Error(`.claude/agents/${a.archivo}: la fase «${a.fase}» no existe en src/marco.mjs`);
}
for (const f of FASES) {
  const a = AGENTES.find((x) => x.fase === f.skill);
  f.agente = a ? `${site.repo}/blob/main/.claude/agents/${a.archivo}` : null;
}
export const CON_AGENTE = FASES.filter((f) => f.agente).length;

const NUMERO = {
  es: ['Ninguna', 'Una', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez', 'Once'],
  en: ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven'],
};
/** «Cinco ya tienen su agente de IA.», con la cuenta que sale de .claude/agents/ (bajada de la portada). */
export function frasesAgentes(i = 'es') {
  const n = CON_AGENTE;
  if (i === 'en') return n === FASES.length ? 'All of them have their own AI agent.' : `${NUMERO.en[n]} already ${n === 1 ? 'has its' : 'have their'} own AI agent.`;
  return n === FASES.length ? 'Todas tienen su agente de IA.' : `${NUMERO.es[n]} ya ${n === 1 ? 'tiene' : 'tienen'} su agente de IA.`;
}
