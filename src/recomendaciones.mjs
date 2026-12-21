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
    cargo: "AI Product Designer & Builder · Personal Project",
    empresa: "Maistro Cuentas",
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
    cargo: "UX Product Design Lead en Coppel",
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
      "contratacion"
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
export const cargoYEmpresa = (r) => (!r.cargo ? r.empresa : !r.empresa || r.cargo.includes(r.empresa) ? r.cargo : `${r.cargo}, ${r.empresa}`);

// Pie de una recomendación (Andrés, 21 de diciembre de 2026, viendo el sitio en celular: «en vez del puntito en medio…
// salto de línea y ya, lo que tiene escrito, su posición y de qué empresa»). En escritorio va en un renglón,
// «Nombre · Cargo, Empresa»; en celular (≤560 px) el nombre va en su renglón y debajo el cargo y la empresa, sin el punto
// medio: la hoja de estilos esconde .reco-sep y vuelve bloque el <b>. Si hay año, va después del cargo con su punto
// medio; sin cargo, el año ocupa el lugar del cargo. verify revisa los tres lugares que lo usan (inicio,
// «Recomendaciones profesionales» y Sobre mí).
export const pieReco = (r, { anio, lang = '' } = {}) => {
  const cargo = cargoYEmpresa(r);
  const sep = '<span class="reco-sep"> · </span>';
  const quien = `<b>${esc(r.nombre)}</b>${cargo ? `${sep}${esc(cargo)}` : ''}`;
  const envuelto = lang ? `<span lang="${lang}">${quien}</span>` : quien;
  return anio == null ? envuelto : `${envuelto}${cargo ? ' · ' : sep}${anio}`;
};
