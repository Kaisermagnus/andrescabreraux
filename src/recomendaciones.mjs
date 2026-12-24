import { esc } from './components.mjs';

// Recomendaciones recibidas en LinkedIn (export de Andrés del 18 de diciembre de 2026; las 18 estaban visibles en su perfil).
// Andrés decidió publicar las 18 (20 de diciembre de 2026) y dice que quienes las escribieron dieron permiso. Van tal como
// las escribieron, en su idioma y sin corregir: citarlas es usar las palabras de otra persona. Única edición: a la de Kay
// Johnson se le quita la traducción automática al español que ella misma pegó al final. Los párrafos son los saltos del
// original. «frase» es un fragmento textual para destacar (y para el asistente) cuando el texto es largo; «publicos»
// usa las claves de «¿Qué te trae por aquí?». De la más reciente a la más antigua.
export const RECOMENDACIONES = [
  {
    nombre: "Melynna Torrez",
    cargo: "Especialista en Marketing",
    empresa: "Grupo EYPO",
    fecha: "2026-11",
    idioma: "es",
    publicos: [
      "consultoria",
      "contratacion"
    ],
    frase: "Destaco especialmente su capacidad para integrar la estrategia con la ejecución, así como su enfoque en la mejora continua y el desarrollo de soluciones digitales para las empresas.",
    texto: [
      "Tuve la oportunidad de coincidir con Andrés durante nuestra etapa profesional en el Centro del Software de Guadalajara, cuando él formaba parte de Estrasol y yo colaboraba en Netcommerce.",
      "Siempre es valioso encontrar profesionales que combinan el conocimiento técnico con una visión estratégica del marketing digital. Andrés cuenta con experiencia en posicionamiento SEO/SEM, estrategias digitales, optimización de conversiones y gestión de equipos, demostrando una orientación hacia los resultados y la generación de valor para los negocios.",
      "Destaco especialmente su capacidad para integrar la estrategia con la ejecución, así como su enfoque en la mejora continua y el desarrollo de soluciones digitales para las empresas.",
      "Sin duda, Andrés es un profesional con experiencia, iniciativa y una visión integral del entorno digital. Lo recomiendo ampliamente para proyectos y oportunidades relacionadas con marketing digital, estrategia y transformación de negocios."
    ]
  },
  {
    nombre: "Claudia Berenice Becerra Mascot",
    cargo: "Project Manager / Scrum master",
    empresa: "Turn",
    fecha: "2025-09",
    idioma: "es",
    publicos: [
      "contratacion"
    ],
    frase: "Andrés estuvo a mi cargo como responsable de SEO/SEM/SMM y se mostró siempre muy proactivo y en crecimiento constante.",
    texto: [
      "Andrés estuvo a mi cargo como responsable de SEO/SEM/SMM y se mostró siempre muy proactivo y en crecimiento constante. Fue responsable de generar reportes, monitorear y hacer los ajustes necesarios para tener en la mejor posición de resultados de búsqueda acompañado de una estrategia de imagen y comunicación a través de redes sociales. Muy responsable y empatico con los clientes."
    ]
  },
  {
    nombre: "Valeria Pérez Meraz",
    cargo: "UX Manager",
    empresa: "Grupo Salinas",
    fecha: "2023-01",
    idioma: "es",
    publicos: [
      "mentoria"
    ],
    frase: "Practica la escucha activa, comparte el conocimiento que tiene de la industria, da feedback accionable y está genuinamente interesado en el crecimiento personal y profesional de sus mentees.",
    texto: [
      "Andrés fue y sigue siendo mi mentor. Además de ser un excelente UX Researcher es empático y comprensivo. Practica la escucha activa, comparte el conocimiento que tiene de la industria, da feedback accionable y está genuinamente interesado en el crecimiento personal y profesional de sus mentees."
    ]
  },
  {
    nombre: "Sofia Ruiz",
    // Andrés, 23 de diciembre de 2026: «personal project, Maistro Cuentas no me gusta mucho; mejor pon independiente».
    // «Independiente» lo escribe Andrés, no ella: va en el idioma de cada página (empresaEn en inglés).
    cargo: "AI Product Designer & Builder",
    empresa: "Independiente",
    empresaEn: "Independent",
    fecha: "2022-12",
    idioma: "en",
    publicos: [
      "mentoria"
    ],
    frase: "Andrés is one of the most generous people I've met; the recommendations and resources he gave me were invaluable to take important decisions in my career.",
    texto: [
      "Andrés is the epitome of an extraordinary mentor! I had the opportunity to be his mentee and I couldn't be any luckier of having him. He is attentive and makes sure to create a secure and friendly environment around him. He enjoys taking part in people's growth and his dedication as a mentor, is invaluable to strengthening the UX community. Andrés is one of the most generous people I've met; the recommendations and resources he gave me were invaluable to take important decisions in my career. Thank you a lot Andrés!"
    ]
  },
  {
    nombre: "Carla Gutiérrez",
    cargo: "GTE UX Diseño de Servicios",
    empresa: "Hey Banco",
    fecha: "2022-06",
    idioma: "es",
    publicos: [
      "mentoria"
    ],
    frase: "Andrés es un UX Research apasionado, dispuesto a escuchar ideas y contribuir en el equipo de trabajo en el que se encuentra, destacando su empatía y capacidad de saber comunicarse de forma clara y objetiva.",
    texto: [
      "Andrés fue mi mentor durante mi proceso de empleabilidad dentro del Bootcamp UX de Laboratoria. Además de su gran labor en el mentoring, Andrés es un UX Research apasionado, dispuesto a escuchar ideas y contribuir en el equipo de trabajo en el que se encuentra, destacando su empatía y capacidad de saber comunicarse de forma clara y objetiva. Sería un gusto volver a colaborar con él."
    ]
  },
  {
    nombre: "Jorge Vargas",
    cargo: "Product Designer SR",
    empresa: "Arena Analytics",
    fecha: "2022-05",
    idioma: "en",
    publicos: [
      "contratacion"
    ],
    frase: "He distinguishes himself as a leader, with skills in listening and taking into account all the comments of the members of a team.",
    texto: [
      "Andrés is a great colleague, who has a wealth of experience gained from his previous jobs and much more from his self-taught knowledge.",
      "He is always willing to learn a little more every day, supporting and contributing what he knows in one or more areas. He distinguishes himself as a leader, with skills in listening and taking into account all the comments of the members of a team.",
      "As a UXer, he cares about making a good impact, wherever he can. He understands the importance and empathy of delivering a better product or service to users, making a positive impact for the business, and making everything viable and understandable for developers and project managers."
    ]
  },
  {
    nombre: "Alejandra Velásquez",
    // LinkedIn dice «UX Product Design Lead en Coppel»: la empresa va aparte, tras el punto medio, como en todas.
    cargo: "UX Product Design Lead",
    empresa: "Coppel",
    fecha: "2021-11",
    idioma: "es",
    publicos: [
      "contratacion"
    ],
    frase: "Tuve la oportunidad de trabajar con Andrés en un proyecto que él lideró y en el cual demostró una gran capacidad para gestionar el trabajo colaborativo y resolver problemas.",
    texto: [
      "Tuve la oportunidad de trabajar con Andrés en un proyecto que él lideró y en el cual demostró una gran capacidad para gestionar el trabajo colaborativo y resolver problemas. Andrés es una persona muy proactiva y empática, y ha demostrado tener un amplio conocimiento en métodos de investigación para generar productos centrados en el usuario. Es muy agradable trabajar con él."
    ]
  },
  {
    nombre: "Martha Navarro",
    cargo: "Scrum Master Senior",
    empresa: "HCLTech",
    fecha: "2021-07",
    idioma: "en",
    publicos: [
      "contratacion",
      "mentoria"
    ],
    frase: "You can trust that he always has an opinion to find a solution in all the projects that he participates.",
    texto: [
      "Andrés is and excellent human and excellent professional. He is always open to learn and teach all the people that he has in charge or people they want to learn. You can trust that he always has an opinion to find a solution in all the projects that he participates. Andrés is looking to improve and grow his skill set.",
      "He loves to share knowledge and take knowledge from others. I recommend Andrés if you want to have people in your team that always want to be the best at work and all."
    ]
  },
  {
    nombre: "Eri Muñoz",
    cargo: "Senior Service Delivery Manager",
    empresa: "Astronomer",
    fecha: "2020-10",
    idioma: "en",
    publicos: [
      "contratacion"
    ],
    frase: null,
    texto: [
      "Andrés is a very committed guy. He's always learning and improving his work. Every time I had the chance to see him working I was impressed by all the knowledge he has!"
    ]
  },
  {
    nombre: "Fernanda Tafoya",
    cargo: "Senior Manager, Demand Generation",
    empresa: "Dazos",
    fecha: "2020-10",
    idioma: "en",
    publicos: [
      "consultoria",
      "contratacion"
    ],
    frase: "He brings integrity and intelligence to his SEO and UX research work",
    texto: [
      "Andrés is an extremely committed and proactive team player. He's constantly looking to improve and expand his skill set, but most important of all, he's always willing to share his vast knowledge with the rest of his teammates. He's someone I trusted and looked forward for guidance and advice. He brings integrity and intelligence to his SEO and UX research work and his overall presence had a positive impact on the company's lead generation efforts and my experience working there as well."
    ]
  },
  {
    nombre: "Fernando Barradas",
    cargo: "Marketing Account Project Manager",
    empresa: "HP",
    fecha: "2020-09",
    idioma: "en",
    publicos: [
      "contratacion"
    ],
    frase: "He is always willing to share his knowledge and teach others.",
    texto: [
      "Andres is a real team player, his attitude towards cooperating and working with new members is very good. He is always willing to share his knowledge and teach others. He is also very passionate about UX, field he specializes in besides being good at SEM and SEO best practices."
    ]
  },
  {
    nombre: "Kimberly Tobias",
    cargo: "Lead UX Consultant",
    empresa: "Apex Systems",
    fecha: "2020-09",
    idioma: "en",
    publicos: [
      "contratacion"
    ],
    frase: null,
    texto: [
      "Andres is a very committed, self-driven, and proactive team member. He is always willing to improve his capabilities and help when needed. Would definitely recommend working with him!"
    ]
  },
  {
    nombre: "Kay Johnson",
    cargo: "Head of Client Services & Growth",
    empresa: "A360Z",
    fecha: "2020-09",
    idioma: "en",
    publicos: [
      "contratacion"
    ],
    frase: "Andres is thoughtful, deliberate, thorough, and endlessly proactive.",
    texto: [
      "I have had the pleasure of working with Andres in the marketing team at Improving (formerly iTexico). Andres is thoughtful, deliberate, thorough, and endlessly proactive. He is highly responsible and responsive and holds himself accountable to the highest standards. Andres is continuously growing his strategic skills in UX/UI, SEM/SEO and website development. I look forward to see all the places Andres will go in his career."
    ]
  },
  {
    nombre: "Pedro Pérez Islas",
    cargo: "Senior QA Engineer",
    empresa: "Wizeline",
    fecha: "2018-10",
    idioma: "en",
    publicos: [
      "contratacion"
    ],
    frase: "His empathy with clients and team members is clean and his eyes are focused on resolving actual real problems.",
    texto: [
      "Excellent team player! Andrés has a very strong knowledge of Google tools dedicated to the best practices of growth hacking and SEO. His empathy with clients and team members is clean and his eyes are focused on resolving actual real problems. Also, he is worried about his personal self-growth, always looking for new methodologies and techniques to apply on the projects to gather valuable information."
    ]
  },
  {
    nombre: "María Fernanda Sánchez",
    cargo: "Director de marketing",
    empresa: "Grupo Pata de Elefante",
    fecha: "2018-09",
    idioma: "es",
    publicos: [
      "consultoria"
    ],
    frase: "Muy buena actitud, sabe lo que hace, siempre está en constante aprendizaje y a la hora de explicarte algún proceso siempre tiene la mejor disposición y te comparte sus conocimientos de una forma que haya crecimiento mutuo.",
    texto: [
      "El mejor en su ramo, si lo que buscas es una buena estrategia digital para el posicionamiento de tu marca en SEO el es indicado. Muy buena actitud, sabe lo que hace, siempre está en constante aprendizaje y a la hora de explicarte algún proceso siempre tiene la mejor disposición y te comparte sus conocimientos de una forma que haya crecimiento mutuo. Excelente para trabajar en equipo."
    ]
  },
  {
    nombre: "Jose Luis Saucedo López",
    cargo: "Formador SolidWorks",
    empresa: "Grupo InSoft",
    fecha: "2018-08",
    idioma: "es",
    publicos: [
      "contratacion"
    ],
    frase: null,
    texto: [
      "Andres es excelente ser humano y el compañero ideal en el trabajo, logrando sinergia con los compañeros al trabajar excelentemente en equipo, buena comunicación con clientes Internos y externos, Experiencia en SEO, Desarrollo Web, Community Manager,Social Media Manager, la tecnologia de punta es su pasión."
    ]
  },
  {
    nombre: "Julio Gálvez",
    cargo: "Full Stack Engineer",
    empresa: "Bowhead Health",
    fecha: "2018-08",
    idioma: "es",
    publicos: [
      "contratacion"
    ],
    frase: null,
    texto: [
      "Andrés es un buen compañero de trabajo, muy dedicado y apasionado en sus actividades; siempre con una gran actitud en todos los proyectos."
    ]
  },
  {
    nombre: "Liliana Diaz",
    cargo: "",
    empresa: "",
    fecha: "2015-07",
    idioma: "es",
    publicos: [
      "consultoria"
    ],
    frase: null,
    texto: [
      "Es para mi un placer recomendar a Andrés como un profesional",
      "dedicado, con entusiasmo",
      "y pasión por su trabajo.",
      "Destacan entre sus cualidades; la capacidad de solución, y creación de estrategias",
      "integrales que buscan siempre la innovación."
    ]
  }
];

// Cargo y dónde trabaja quien recomienda, igual en el inicio, en «Recomendaciones profesionales» y en Sobre mí (Andrés,
// 21 de diciembre de 2026: en el inicio «debe verse dónde trabajan»). Si el cargo ya nombra la empresa, va tal cual.
// Cargo y empresa se separan con punto medio (Andrés, 23 de diciembre de 2026: «Builder · Independiente»).
export const empresaDe = (r, pagina = 'es') => (pagina === 'en' && r.empresaEn) || r.empresa;

// Pie de una recomendación (Andrés, 21 de diciembre de 2026, viendo el sitio en celular: «en vez del puntito en medio…
// salto de línea y ya, lo que tiene escrito, su posición y de qué empresa»). En escritorio va en un renglón,
// «Nombre · Cargo · Empresa»; en celular (≤560 px) el nombre va en su renglón y debajo el cargo y la empresa, sin el punto
// medio: la hoja de estilos esconde .reco-sep y vuelve bloque el <b>. Si hay año, va después del cargo con su punto
// medio; sin cargo, el año ocupa el lugar del cargo. verify revisa los tres lugares que lo usan (inicio,
// «Recomendaciones profesionales» y Sobre mí).
export const pieReco = (r, { anio, lang = '', pagina = 'es' } = {}) => {
  const e = empresaDe(r, pagina);
  const langPagina = pagina === 'en' ? 'en' : 'es-MX';
  // Una empresa que escribió Andrés («Independiente») va en el idioma de la página aunque el pie esté marcado en otro.
  const eHtml = r.empresaEn && lang && lang !== langPagina ? `<span lang="${langPagina}">${esc(e)}</span>` : esc(e ?? '');
  const cargo = !r.cargo ? eHtml : !e || r.cargo.includes(e) ? esc(r.cargo) : `${esc(r.cargo)} · ${eHtml}`;
  const sep = '<span class="reco-sep"> · </span>';
  // Un nombre con letras del español (Pedro Pérez Islas) en una página en inglés, dentro de un pie que no está marcado
  // como español, se marca él solo: así el lector de pantalla lo pronuncia bien y verify-idiomas no lo toma por texto suelto.
  const langNombre = pagina === 'en' && !lang && /[áéíóúñü]/i.test(r.nombre) ? ' lang="es-MX"' : '';
  const quien = `<b${langNombre}>${esc(r.nombre)}</b>${cargo ? `${sep}${cargo}` : ''}`;
  const envuelto = lang ? `<span lang="${lang}">${quien}</span>` : quien;
  return anio == null ? envuelto : `${envuelto}${cargo ? ' · ' : sep}${anio}`;
};

// Traducciones (Andrés, 21 de diciembre de 2026: cada versión del sitio muestra las 18 recomendaciones en su idioma, sin
// marca de «traducido»). Van fieles al original: mismo sentido y mismos elogios, sin agregar ni subir el tono; donde el
// original tiene un error de dedo, la traducción dice lo que quiso decir. En español, «research» se traduce como
// «investigación» (regla del sitio). El original se queda intacto en RECOMENDACIONES y es el que se enlaza en LinkedIn.
// `frase` traduce la frase destacada del original, cuando la tiene.
export const TRADUCCIONES = {
  // Del español al inglés
  'Melynna Torrez': {
    texto: [
      'I had the opportunity to cross paths with Andrés during our time at the Guadalajara Software Center, when he was part of Estrasol and I worked at Netcommerce.',
      'It is always valuable to find professionals who combine technical knowledge with a strategic view of digital marketing. Andrés has experience in SEO/SEM positioning, digital strategies, conversion optimization and team management, showing a focus on results and on creating value for businesses.',
      'I especially highlight his ability to integrate strategy with execution, as well as his focus on continuous improvement and on developing digital solutions for companies.',
      'Without a doubt, Andrés is a professional with experience, initiative and a comprehensive view of the digital environment. I highly recommend him for projects and opportunities related to digital marketing, strategy and business transformation.',
    ],
    frase: 'I especially highlight his ability to integrate strategy with execution, as well as his focus on continuous improvement and on developing digital solutions for companies.',
  },
  'Claudia Berenice Becerra Mascot': {
    texto: ['Andrés reported to me as the person responsible for SEO/SEM/SMM, and he was always very proactive and constantly growing. He was in charge of generating reports, monitoring and making the necessary adjustments to reach the best position in search results, together with an image and communication strategy on social media. Very responsible and empathetic with clients.'],
    frase: 'Andrés reported to me as the person responsible for SEO/SEM/SMM, and he was always very proactive and constantly growing.',
  },
  'Valeria Pérez Meraz': {
    texto: ['Andrés was, and still is, my mentor. Besides being an excellent UX Researcher, he is empathetic and understanding. He practices active listening, shares his knowledge of the industry, gives actionable feedback and is genuinely interested in the personal and professional growth of his mentees.'],
    frase: 'He practices active listening, shares his knowledge of the industry, gives actionable feedback and is genuinely interested in the personal and professional growth of his mentees.',
  },
  'Carla Gutiérrez': {
    texto: ["Andrés was my mentor during my employability process in Laboratoria's UX Bootcamp. Besides his great work as a mentor, Andrés is a passionate UX researcher, willing to listen to ideas and to contribute to the team he is part of, standing out for his empathy and his ability to communicate clearly and objectively. It would be a pleasure to work with him again."],
    frase: 'Andrés is a passionate UX researcher, willing to listen to ideas and to contribute to the team he is part of, standing out for his empathy and his ability to communicate clearly and objectively.',
  },
  'Alejandra Velásquez': {
    texto: ['I had the opportunity to work with Andrés on a project he led, where he showed a great ability to manage collaborative work and solve problems. Andrés is a very proactive and empathetic person, and he has shown broad knowledge of research methods to create user-centered products. He is very pleasant to work with.'],
    frase: 'I had the opportunity to work with Andrés on a project he led, where he showed a great ability to manage collaborative work and solve problems.',
  },
  'María Fernanda Sánchez': {
    texto: ['The best in his field: if you are looking for a good digital strategy to position your brand through SEO, he is the right person. Great attitude, he knows what he is doing, he is always learning, and when explaining a process he is always willing to help and shares his knowledge in a way that lets both sides grow. Excellent for teamwork.'],
    frase: 'Great attitude, he knows what he is doing, he is always learning, and when explaining a process he is always willing to help and shares his knowledge in a way that lets both sides grow.',
  },
  'Jose Luis Saucedo López': {
    texto: ['Andrés is an excellent human being and the ideal coworker, creating synergy with his colleagues by working excellently as a team, with good communication with internal and external clients. Experience in SEO, web development, Community Manager and Social Media Manager; cutting-edge technology is his passion.'],
  },
  'Julio Gálvez': {
    texto: ['Andrés is a good coworker, very dedicated and passionate about his work; always with a great attitude in every project.'],
  },
  'Liliana Diaz': {
    texto: [
      'It is my pleasure to recommend Andrés as a dedicated professional, with enthusiasm and passion for his work.',
      'Among his qualities stand out his ability to solve problems and to create comprehensive strategies that always seek innovation.',
    ],
  },
  // Del inglés al español
  'Sofia Ruiz': {
    texto: ['¡Andrés es el ejemplo perfecto de un mentor extraordinario! Tuve la oportunidad de ser su mentoreada y no pude tener más suerte. Es atento y se asegura de crear un ambiente seguro y amigable a su alrededor. Disfruta ser parte del crecimiento de las personas, y su dedicación como mentor es invaluable para fortalecer la comunidad UX. Andrés es una de las personas más generosas que he conocido; las recomendaciones y los recursos que me dio fueron invaluables para tomar decisiones importantes en mi carrera. ¡Muchas gracias, Andrés!'],
    frase: 'Andrés es una de las personas más generosas que he conocido; las recomendaciones y los recursos que me dio fueron invaluables para tomar decisiones importantes en mi carrera.',
  },
  'Jorge Vargas': {
    texto: [
      'Andrés es un gran colega, con mucha experiencia ganada en sus trabajos anteriores y mucha más en lo que ha aprendido por su cuenta.',
      'Siempre está dispuesto a aprender un poco más cada día, apoyando y aportando lo que sabe en una o más áreas. Se distingue como líder, con habilidad para escuchar y tomar en cuenta todos los comentarios de los miembros de un equipo.',
      'Como UXer, le importa generar un buen impacto dondequiera que pueda. Entiende la importancia y la empatía de entregar un mejor producto o servicio a los usuarios, de generar un impacto positivo para el negocio y de hacer que todo sea viable y comprensible para desarrolladores y project managers.',
    ],
    frase: 'Se distingue como líder, con habilidad para escuchar y tomar en cuenta todos los comentarios de los miembros de un equipo.',
  },
  'Martha Navarro': {
    texto: [
      'Andrés es un excelente ser humano y un excelente profesional. Siempre está abierto a aprender y a enseñar a todas las personas que tiene a su cargo o que quieren aprender. Puedes confiar en que siempre tiene una opinión para encontrar una solución en todos los proyectos en los que participa. Andrés busca mejorar y ampliar sus habilidades.',
      'Le encanta compartir conocimiento y aprender de los demás. Recomiendo a Andrés si quieres tener en tu equipo a personas que siempre quieren dar lo mejor en el trabajo y en todo.',
    ],
    frase: 'Puedes confiar en que siempre tiene una opinión para encontrar una solución en todos los proyectos en los que participa.',
  },
  'Eri Muñoz': {
    texto: ['Andrés es una persona muy comprometida. Siempre está aprendiendo y mejorando su trabajo. ¡Cada vez que tuve la oportunidad de verlo trabajar me impresionó todo el conocimiento que tiene!'],
  },
  'Fernanda Tafoya': {
    texto: ['Andrés es un compañero de equipo extremadamente comprometido y proactivo. Busca constantemente mejorar y ampliar sus habilidades, pero lo más importante de todo es que siempre está dispuesto a compartir su amplio conocimiento con el resto de sus compañeros. Es alguien en quien confié y a quien acudí para pedir orientación y consejo. Aporta integridad e inteligencia a su trabajo de SEO e investigación UX, y su presencia tuvo un impacto positivo en los esfuerzos de generación de prospectos de la empresa y también en mi experiencia trabajando ahí.'],
    frase: 'Aporta integridad e inteligencia a su trabajo de SEO e investigación UX',
  },
  'Fernando Barradas': {
    texto: ['Andrés es un verdadero jugador de equipo; su actitud para cooperar y trabajar con nuevos integrantes es muy buena. Siempre está dispuesto a compartir su conocimiento y enseñar a otros. También le apasiona mucho UX, campo en el que se especializa, además de ser bueno en las mejores prácticas de SEM y SEO.'],
    frase: 'Siempre está dispuesto a compartir su conocimiento y enseñar a otros.',
  },
  'Kimberly Tobias': {
    texto: ['Andrés es un integrante del equipo muy comprometido, automotivado y proactivo. Siempre está dispuesto a mejorar sus capacidades y a ayudar cuando se necesita. ¡Sin duda recomendaría trabajar con él!'],
  },
  'Kay Johnson': {
    texto: ['He tenido el gusto de trabajar con Andrés en el equipo de marketing de Improving (antes iTexico). Andrés es reflexivo, cuidadoso, minucioso e incansablemente proactivo. Es muy responsable, responde rápido y se exige los más altos estándares. Andrés sigue desarrollando sus habilidades estratégicas en UX/UI, SEM/SEO y desarrollo de sitios web. Espero ver todos los lugares a los que llegará Andrés en su carrera.'],
    frase: 'Andrés es reflexivo, cuidadoso, minucioso e incansablemente proactivo.',
  },
  'Pedro Pérez Islas': {
    texto: ['¡Excelente jugador de equipo! Andrés tiene un conocimiento muy sólido de las herramientas de Google dedicadas a las mejores prácticas de growth hacking y SEO. Su empatía con clientes y compañeros de equipo es auténtica y su mirada está puesta en resolver problemas reales. Además, se preocupa por su crecimiento personal y siempre busca nuevas metodologías y técnicas para aplicarlas en los proyectos y reunir información valiosa.'],
    frase: 'Su empatía con clientes y compañeros de equipo es auténtica y su mirada está puesta en resolver problemas reales.',
  },
};

/** Texto de una recomendación en el idioma de la página: el original o su traducción. */
export const textoEn = (r, i) => (r.idioma === i ? r.texto : TRADUCCIONES[r.nombre]?.texto);
/** Frase destacada en el idioma de la página, si la tiene. */
export const fraseEn = (r, i) => (r.idioma === i ? r.frase : TRADUCCIONES[r.nombre]?.frase);

// Cada recomendación tiene su traducción completa, y cada frase traducida está palabra por palabra en su traducción:
// si falta una, el build se detiene en lugar de mostrar una recomendación en el otro idioma.
for (const r of RECOMENDACIONES) {
  const t = TRADUCCIONES[r.nombre];
  if (!t?.texto?.length) throw new Error(`Recomendaciones: falta la traducción de ${r.nombre}`);
  if (r.frase && !t.frase) throw new Error(`Recomendaciones: falta traducir la frase de ${r.nombre}`);
  if (t.frase && !t.texto.some((p) => p.includes(t.frase))) throw new Error(`Recomendaciones: la frase traducida de ${r.nombre} no está en su traducción`);
}
