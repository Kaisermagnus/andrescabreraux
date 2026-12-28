import { site, fechaLarga } from '../site.mjs';
import { comprobante, cierre, esc } from '../components.mjs';
import { mapa } from '../partials/mapa.mjs';
import { arbol } from '../partials/arbol.mjs';
import { frasesAgentes } from '../marco.mjs';
import { enlacePreguntas } from '../asistente.mjs';
import { tarjetaProyecto } from '../casos.mjs';
import { RECOMENDACIONES, pieReco, textoEn, fraseEn } from '../recomendaciones.mjs';
import { ilustracion } from '../ilustraciones.mjs';
import { NOTAS } from '../notas.mjs';
import { svgIcono } from '../iconos.mjs';
import { destino, enlace } from '../i18n.mjs';

// La portada existe en español (/) y en inglés (/en/). Cada texto va con su traducción al lado, t(español, inglés):
// quien cambie uno ve en el mismo lugar el otro. Las dos versiones comparten marcado, ids y cifras.

// Titular de la portada. El verbo recorre el proceso de un Product Designer, todos leen bien con el resto de la frase.
// Sin botón de pausa (decisión de Andrés, 6 de diciembre de 2026): el recorrido da una sola vuelta y se detiene antes
// de 5 segundos (WCAG 2.2.2 no pide control para lo que dura menos de 5 s).
// «Diseño» es el verbo por defecto (Andrés, 9 de diciembre de 2026): la vuelta abre y cierra en «Diseño» y sigue el
// ciclo del proceso desde ahí (Diseño, Pruebo, Simplifico, Investigo, Defino, Diseño). El primero de la lista es el que
// se ve sin animación: con «reducir movimiento», al imprimir y si no carga el CSS de movimiento.
// El lector de pantalla oye la frase completa con los cinco verbos, en el orden del proceso.
// «Prototipo» se descartó: al inicio de la frase se lee como sustantivo; «Pruebo» no se presta a dos lecturas.
// La nota más reciente de las que redacta el agente de IA (src/notas/).
const [ULTIMA] = NOTAS;
const VERBOS = ['Diseño', 'Pruebo', 'Simplifico', 'Investigo', 'Defino'];
const VERBOS_LECTOR = 'Investigo, defino, diseño, pruebo y simplifico';
const FRASE = 'cómo se cobra, se paga y se transfiere dinero en México.';
// En inglés el verbo no puede ir solo al inicio: «I» queda fijo y el verbo gira a su lado, en el mismo orden y tiempos.
const VERBS = ['design', 'test', 'simplify', 'research', 'define'];
const VERBS_READER = 'I research, define, design, test and simplify';
const PHRASE = 'how money is collected, paid and transferred in Mexico.';
// En pantalla, «se» nunca queda al final de un renglón separado de su verbo.
const FRASE_VISIBLE = FRASE.replace(/\bse /g, 'se&nbsp;');
// Recomendaciones del inicio (Andrés, 20 de diciembre de 2026). Antes iban dos tarjetas de casos, pero quienes revisaron
// el sitio «prefieren verlas en "Míralo en el caso"» de «Lo que hago»; en su lugar, la prueba la da otra persona: frases
// textuales de recomendaciones de LinkedIn (src/recomendaciones.mjs), en el idioma de la página, con nombre, cargo y dónde
// trabaja quien recomienda (Andrés, 21 de diciembre de 2026: «debe verse dónde trabajan»), igual que en «Recomendaciones
// profesionales». Es la empresa de esa persona, no un empleador de Andrés. verify revisa que cada frase sea textual.
// Nunca la misma persona que en «Recomendaciones profesionales» (más abajo en la portada): el build se detiene si se repite.
// Andrés, 21 de diciembre de 2026: «me gustarían que estuvieran cambiando por medio de un desvanecimiento». Cambian solas
// cada 8 segundos (src/js/sitio.js, iniciarRecos; Andrés, 23 de diciembre de 2026: «en vez de 10 segundos mejor 8») con botón de pausa (WCAG 2.2.2); se detienen con el cursor encima o
// con el foco dentro y no cambian solas si el sistema pide reducir movimiento. Sin JavaScript se ve solo la primera.
// Andrés, 23 de diciembre de 2026: flechas para ir a la anterior o a la siguiente (también con «reducir movimiento»,
// donde el cambio es al instante) y deslizar en pantallas táctiles.
// Junto al botón, «Hablemos» lleva a Contacto (Andrés, 10 de diciembre de 2026: en la primera pantalla no había acceso a
// una conversación). Es un enlace, no un segundo botón, y lleva a LinkedIn vía Contacto: sin correo ni teléfono.
// Las recomendaciones van en el idioma de la página: las que se escribieron en el otro, traducidas y sin marca (Andrés,
// 21 de diciembre de 2026; src/recomendaciones.mjs, TRADUCCIONES). Cada frase es un fragmento textual del texto en ese
// idioma, corto para que quepa sobre el pliegue en 1366×768 y en celular.
// Cuáles (Andrés, 23 de diciembre de 2026, por voz): las que fue nombrando. Quitó del hero a Sofia Ruiz, Fernanda Tafoya,
// Claudia Berenice Becerra Mascot, María Fernanda Sánchez, Julio Gálvez, Jose Luis Saucedo López y Liliana Diaz («ya son
// muchos perfiles») y después a Fernando Barradas, que había quedado «pendiente para sacar»: siguen en Sobre mí. Valeria
// pasó al hero y, como nadie se repite (Andrés: «no repetir»), en «Recomendaciones profesionales» la reemplaza Martha
// Navarro para Mentoría.
// En qué orden (Andrés, 23 de diciembre de 2026, según una auditoría): primero quien recomienda desde un cargo de
// liderazgo o gestión (Head, Director, Manager, Lead) y al final los operativos; dentro de cada grupo, por el tipo de
// recomendación que domina en la reseña completa: 1 resolución de problemas complejos de producto, 2 estrategia y visión
// de negocio, 3 investigación y comprensión de usuarios, 4 colaboración con producto y desarrollo, 5 liderazgo y
// autonomía, 6 comunicación y responsabilidad, 7 mentoría y desarrollo profesional. Cuenta el cargo que muestra la tarjeta.
// Tres renglones (Andrés, 23 de diciembre de 2026: «que sean tres líneas siempre» y que llenen el espacio, como la de
// Pedro): en celular cada fragmento ocupa tres renglones. En el celular de Andrés el texto corre un poco más ancho que en
// Chromium (la de Carla Gutiérrez y la de Kimberly Tobias se le veían en cuatro), así que cada fragmento debe seguir en
// tres renglones hasta unos 350 px de ancho. Carla termina en «…contribuir en el equipo de trabajo», como él eligió; la de
// Kimberly Tobias abre con su primera frase y corta en «Siempre está dispuesto…» (Andrés aprobó ese extracto el 23 de
// diciembre de 2026: «Me parece bien. Publícalo»). Se recorta, no se reescribe: cada uno es textual.
// Eri Muñoz es corta y no llena tres renglones sin cortar a media idea. verify mide los tres renglones en 375 y 390 px.
// Todas se apilan en el mismo lugar desde que carga la página (las que no se ven quedan invisibles, aria-hidden e inert):
// el bloque mide lo de la más alta desde el principio y no crece al empezar a rotar, sea cual sea el orden.
export const RECO_INICIO = [
  // UX Product Design Lead · 1 «un proyecto que él lideró… resolver problemas»
  { nombre: 'Alejandra Velásquez', es: 'Andrés es una persona muy proactiva y empática, y ha demostrado tener un amplio conocimiento en métodos', en: 'Andrés is a very proactive and empathetic person, and he has shown broad knowledge of research methods' },
  // Gerente UX · 3 «UX Research apasionado»
  { nombre: 'Carla Gutiérrez', es: 'Andrés es un UX Research apasionado, dispuesto a escuchar ideas y contribuir en el equipo de trabajo', en: 'Andrés is a passionate UX researcher, willing to listen to ideas and to contribute to the team' },
  // Lead UX Consultant · 5 «automotivado y proactivo»
  { nombre: 'Kimberly Tobias', es: 'Andrés es un integrante del equipo muy comprometido, automotivado y proactivo. Siempre está dispuesto', en: 'Andres is a very committed, self-driven, and proactive team member. He is always willing to improve' },
  // Head · 6 «muy responsable, responde rápido»
  { nombre: 'Kay Johnson', es: 'Andrés es reflexivo, cuidadoso, minucioso e incansablemente proactivo. Es muy responsable, responde rápido', en: 'Andres is thoughtful, deliberate, thorough, and endlessly proactive. He is highly responsible and responsive' },
  // Service Delivery Manager · 6 «muy comprometida»
  { nombre: 'Eri Muñoz', es: '¡Cada vez que tuve la oportunidad de verlo trabajar me impresionó todo el conocimiento que tiene!', en: 'Every time I had the chance to see him working I was impressed by all the knowledge he has!' },
  // UX Manager · 7 «fue y sigue siendo mi mentor»
  { nombre: 'Valeria Pérez Meraz', es: 'Andrés fue y sigue siendo mi mentor. Además de ser un excelente UX Researcher es empático y comprensivo.', en: 'Andrés was, and still is, my mentor. Besides being an excellent UX Researcher, he is empathetic and understanding.' },
  // operativo (QA) · 1 «resolver problemas reales»
  { nombre: 'Pedro Pérez Islas', es: 'Su empatía con clientes y compañeros de equipo es auténtica y su mirada está puesta en resolver problemas reales.', en: 'His empathy with clients and team members is clean and his eyes are focused on resolving actual real problems.' },
];
function recoInicio(i) {
  const [abre, cierra] = i === 'en' ? ['\u201c', '\u201d'] : ['«', '»'];
  const citas = RECO_INICIO.map(({ nombre, [i]: frase }, n) => {
    const r = RECOMENDACIONES.find((x) => x.nombre === nombre);
    if (!r || !frase) throw new Error(`Inicio: la recomendación de ${nombre} debe existir y tener frase en ${i}`);
    // Textual en el texto completo: LinkedIn partió en renglones algunas frases (Liliana Diaz), así que se unen con un espacio.
    if (!textoEn(r, i).join(' ').includes(frase)) throw new Error(`Inicio: la frase de ${nombre} no es textual en ${i}`);
    if (RECOS_PORTADA.some((x) => x.nombre === r.nombre)) throw new Error(`Inicio: ${r.nombre} ya está en «Recomendaciones profesionales»; el inicio no la repite`);
    return `<figure class="hero-reco-cita"${n ? ' aria-hidden="true" inert' : ''}>
          <blockquote><p>${abre}${esc(frase)}${/[.!?]$/.test(frase) ? '' : '…'}${cierra}</p></blockquote>
          <figcaption>${pieReco(r, { lang: r.idioma === i ? '' : r.idioma === 'en' ? 'en' : 'es-MX', pagina: i })}</figcaption>
        </figure>`;
  });
  const t = i === 'en'
    ? { grupo: 'Recommendations', pausar: 'Pause', reanudar: 'Resume', que: ' recommendations', ver: `All ${RECOMENDACIONES.length}`, ant: 'Previous recommendation', sig: 'Next recommendation' }
    : { grupo: 'Recomendaciones', pausar: 'Pausar', reanudar: 'Reanudar', que: ' recomendaciones', ver: `Ver las ${RECOMENDACIONES.length}`, ant: 'Recomendación anterior', sig: 'Recomendación siguiente' };
  // Anterior y siguiente (Andrés, 23 de diciembre de 2026: «que uno pudiera hacer hacia adelante o atrás las
  // recomendaciones»): flechas con nombre para el lector, el número de la que se ve y, en pantallas táctiles, deslizar.
  // Controles agrupados (Andrés eligió la versión A el 23 de diciembre de 2026, tras la observación «cinco elementos…
  // experimentar con una versión más limpia»): pausa, flechas y número en una sola pastilla, y a la derecha «Ver las 18 →».
  // La pausa es solo ícono a la vista; para el lector se llama «Pausar recomendaciones» o «Reanudar recomendaciones».
  // Sigue siendo obligatoria mientras cambien solas (WCAG 2.2.2). El enlace se oye completo: «Ver las 18 recomendaciones».
  const flecha = (dato, nombre, d) => `<button type="button" class="hero-reco-flecha" ${dato} aria-label="${nombre}"><svg aria-hidden="true" focusable="false" viewBox="0 0 16 16"><path d="${d}"/></svg></button>`;
  const pausa = `<button type="button" class="hero-reco-pausa" data-recos-pausa hidden><svg aria-hidden="true" focusable="false" viewBox="0 0 16 16"><path class="ico-pausa" d="M5 3.5v9M11 3.5v9"/><path class="ico-seguir" d="M5 3.2v9.6L12.5 8z"/></svg><span class="vh"><span data-recos-texto>${t.pausar}</span>${t.que}</span></button><span class="hero-reco-div" aria-hidden="true"></span>`;
  const nav = `<span class="hero-reco-nav" data-recos-nav hidden>${pausa}${flecha('data-recos-ant', t.ant, 'M10 3.5 5.5 8l4.5 4.5')}<span class="hero-reco-n num" data-recos-n aria-hidden="true">1/${citas.length}</span>${flecha('data-recos-sig', t.sig, 'M6 3.5 10.5 8 6 12.5')}</span>`;
  // Junto a la pastilla, una línea delgada y el enlace completo con flecha (Andrés, 24 de diciembre de 2026, con una
  // imagen: «después de la pastilla sería algo como esto… y con su flechita»). En celular (≤560 px) no cabe en el mismo
  // renglón: se ve «Ver las 18 →» y el lector sigue oyendo «Ver las 18 recomendaciones».
  // En inglés Sobre mí solo está en español: enlace() agrega «(in Spanish)» y la flecha va al final, después de eso.
  const ver = `<span class="hero-reco-linea" aria-hidden="true"></span>${enlace(i, '/sobre-mi/#recomendaciones', `${t.ver}<span class="hero-reco-largo">${t.que}</span>`).replace(/<\/a>$/, '<span aria-hidden="true"> →</span></a>')}`;
  return `<div class="hero-reco" role="group" aria-label="${t.grupo}" data-recos data-reanudar="${t.reanudar}" data-pausar="${t.pausar}">
        <div class="hero-reco-pila">
        ${citas.join('\n        ')}
        </div>
        <p class="hero-reco-ctl">${nav}${ver}</p>
      </div>`;
}
// «¿Qué te trae por aquí?» (Andrés, 12 de diciembre de 2026): tres públicos en vez de cinco perfiles, para que quien
// llega sepa de un vistazo cuál es el suyo. Sin tiempo de lectura (Andrés: «es ambiguo»).
// Estructura de Andrés (24 de diciembre de 2026, escritorio y celular): cada público lleva, a la izquierda, su ícono, su
// nombre, quiénes son y dos enlaces: el principal (en negritas, con flecha) y uno secundario (subrayado, sin flecha); a la
// derecha, tres datos con su etiqueta. En celular los datos se despliegan con la flecha de cada público y empiezan
// cerrados. «Solicitar», no «Agendar»: no hay calendario, todo se pide por LinkedIn, sin correo ni teléfono.
// La portada es la verdad: «Preguntas rápidas» usa estos mismos tres nombres (PERFILES en src/asistente.mjs).
// Consultoría: usabilidad, accesibilidad y confianza, nunca asesoría legal ni de cumplimiento. Todo dato sale del CV, de
// Trabajemos o de site.anios: nunca uno que no esté en el sitio (150+ personas en 20+ países y «desde 2018», de
// Trabajemos; B2+ y «RR. HH. y nómina», del CV). Cada dato, 12 palabras o menos (verify).
// «Proyectos destacados»: los casos con página, en el orden del portfolio (ver la sección más abajo).
const DESTACADOS = ['00', '01', '04', '05'];
const RUTAS = [
  { clave: 'contratacion', icono: 'maletin',
    es: { quien: 'Contratación', para: 'Reclutadores y líderes de equipo' },
    en: { quien: 'Hiring', para: 'Recruiters and hiring managers' },
    ficha: [
      { es: ['Modalidad', 'Remoto o híbrido desde Guadalajara'], en: ['Work model', 'Remote or hybrid from Guadalajara'] },
      { es: ['Inglés', 'Nivel B2+'], en: ['English', 'B2+ level'] },
      { es: ['Otras industrias', 'Retail, educación, RR.\u00a0HH. y nómina'], en: ['Other industries', 'Retail, education, HR and payroll'] },
    ],
    // En inglés, /cv/ lleva al Resume (su par): el enlace dice solo «resume».
    ir: { href: '/cv/', es: 'Ver CV y Resume', en: 'See the resume' },
    tambien: { href: '/portfolio/', es: `Ver los ${DESTACADOS.length} casos de estudio`, en: `See the ${DESTACADOS.length} case studies` } },
  { clave: 'consultoria', icono: 'edificio',
    es: { quien: 'Consultoría de producto', para: 'Empresas, startups y fundadores' },
    en: { quien: 'Product consulting', para: 'Companies, startups and founders' },
    ficha: [
      { es: ['Investigación', 'Detectar por qué los usuarios abandonan un flujo'], en: ['Research', 'Find out why users abandon a flow'] },
      { es: ['Diseño', 'Simplificar cobros, pagos y transferencias'], en: ['Design', 'Simplify how money is collected, paid and transferred'] },
      { es: ['Evaluación UX', 'Revisar usabilidad, accesibilidad y confianza'], en: ['UX evaluation', 'Review usability, accessibility and trust'] },
    ],
    ir: { href: site.linkedin, es: 'Escríbeme en LinkedIn', en: 'Message me on LinkedIn' },
    tambien: { href: '/trabajemos/#empezar', es: 'Cómo empezamos', en: 'How we start' } },
  { clave: 'mentoria', icono: 'brujula',
    es: { quien: 'Mentoría', para: 'Profesionales que buscan crecer' },
    en: { quien: 'Mentoring', para: 'Professionals looking to grow' },
    ficha: [
      { es: ['Temas', 'UX, IA, producto y Growth Marketing'], en: ['Topics', 'UX, AI, product and Growth Marketing'] },
      { es: ['Trayectoria', 'Mentor desde 2018 · ADPList y Laboratoria'], en: ['Track record', 'Mentor since 2018 · ADPList and Laboratoria'] },
      // La cifra que resume su alcance: en escritorio, más grande y en negritas.
      { es: ['Alcance', '150+ personas en 20+ países'], en: ['Reach', '150+ people in 20+ countries'], cifra: true },
    ],
    ir: { href: '/trabajemos/#mentoria', es: 'Solicitar una mentoría', en: 'Request mentoring' } },
];
// Orden de la portada (Andrés, 20 de diciembre de 2026): Hero · ¿Qué te trae por aquí? · Proyectos destacados ·
// Impacto y resultados · Lo que hago · Mapa del ecosistema · Cómo pienso · Recomendaciones profesionales · Notas ·
// Contacto. Primero la evidencia (qué hice y qué logré) y después el cómo; las voces de terceros, antes de cerrar.
// Proyectos destacados, Impacto y resultados y Recomendaciones profesionales son secciones nuevas; la de Portfolio salió
// (sus casos en preparación siguen en /portfolio/).

// «Proyectos destacados»: los casos con página, en el orden del portfolio. Cada tarjeta dice de dónde sale el caso
// (propuesta con datos simulados, proyecto propio o proyecto real en retrospectiva), cuenta el reto y mi participación en
// una descripción breve y cierra con su propio enlace (src/casos.mjs, tarjetaProyecto). Plataforma, alcance y entregables
// viven en la página de cada caso. Los que no tienen página («En preparación») no son destacados.
// (DESTACADOS se define arriba de RUTAS: el tablero de Contratación cuenta sus casos.)

// «Impacto y resultados»: cifras de trabajos reales, nunca de los casos simulados ni de un caso bajo acuerdo de
// confidencialidad (el del checador va sin cifras). Reglas del sistema Comprobante para una tira de cifras: de tres a
// cinco, sin redondear hacia arriba y cada una rastreable a su fuente; aquí la fuente es la Experiencia del CV, con las
// mismas palabras (verify revisa que cada cifra esté en el CV). El lugar se describe, sin nombre de empresa: las empresas
// viven en el CV, el Resume y Sobre mí. Los resultados se lograron con equipos: el verbo dice qué parte fue mía
// (lidero, lideré, guié, optimicé). Sin cifras de mentoría en la portada (Andrés, 9 de diciembre de 2026).
const IMPACTO = [
  { cifra: '20+', lector: ['Más de 20', 'More than 20'],
    es: { que: 'iniciativas de producto', como: 'Lidero la investigación y la estrategia de usabilidad en app, dashboard, terminal MPOS, checkout y operación interna.', donde: 'Agregador bancario', cuando: 'desde 2024' },
    en: { que: 'product initiatives', como: 'I lead research and usability strategy across app, dashboard, MPOS terminal, checkout and internal operations.', donde: 'Bank aggregator', cuando: 'since 2024' } },
  { cifra: ['50 %', '50%'],
    es: { que: 'menos tiempo de desarrollo', como: 'Lideré la iteración de prompts en apps basadas en OpenAI: de dos semanas a una, con 94 % de satisfacción.', donde: 'Educación con IA', cuando: '2023 – 2024' },
    en: { que: 'less development time', como: 'I led prompt iteration for OpenAI-based apps: from two weeks to one, with 94% user satisfaction.', donde: 'AI in education', cuando: '2023 – 2024' } },
  { cifra: ['+6 %', '+6%'],
    es: { que: 'de microconversión', como: 'Guié a cuatro especialistas UX en el rediseño de filtros de las categorías que suman 80 % de las ventas.', donde: 'Comercio electrónico de retail', cuando: '2020 – 2022' },
    en: { que: 'micro-conversion', como: 'I guided four UX specialists redesigning filters for the categories that make up 80% of sales.', donde: 'Retail e-commerce', cuando: '2020 – 2022' } },
  { cifra: ['+60 %', '+60%'],
    es: { que: 'en generación de prospectos', como: 'Optimicé embudos de conversión con Design Thinking y pruebas A/B, en equipos Scrum.', donde: 'Marketing digital y web', cuando: '2010 – 2019' },
    en: { que: 'more leads', como: 'I optimized conversion funnels with Design Thinking and A/B testing in Scrum teams.', donde: 'Digital marketing and web', cuando: '2010 – 2019' } },
];

/** Una cifra de «Impacto y resultados»: número y qué mide, cómo se logró y dónde (descrito, sin empresa) y cuándo. */
function impacto(i, x) {
  const t = (es, en) => (i === 'en' ? en : es);
  const { que, como, donde, cuando } = x[i];
  const cifra = Array.isArray(x.cifra) ? t(...x.cifra) : x.cifra;
  const n = x.lector ? `<b aria-hidden="true" class="num">${cifra}</b><span class="vh">${t(...x.lector)}</span>` : `<b class="num">${cifra}</b>`;
  return `<li><p class="imp-n">${n} <span>${que}</span></p><p class="imp-como">${como}</p><p class="imp-donde">${donde} · ${cuando}</p></li>`;
}

// «Recomendaciones profesionales»: una por cada público de «¿Qué te trae por aquí?», en el mismo orden, para que cada
// quien encuentre una voz que le hable a lo suyo. Salen de las 18 de LinkedIn (src/recomendaciones.mjs), en el idioma de
// la página (la traducción, sin marca, si se escribió en el otro); la frase es un fragmento textual (el build se detiene
// si no está palabra por palabra en la recomendación o su traducción, o si esa persona no está marcada para ese público). Elección de Claude, sin confirmar con Andrés:
// Contratación, la de un Product Designer que habla de producto, negocio y desarrollo a la vez; Consultoría, la más
// reciente; Mentoría, la de alguien a quien mentoró y hoy es UX Manager. Las 18 completas viven en Sobre mí.
const RECOS_PORTADA = [
  { publico: 'contratacion', nombre: 'Jorge Vargas',
    en: 'He understands the importance and empathy of delivering a better product or service to users, making a positive impact for the business, and making everything viable and understandable for developers and project managers.',
    es: 'Entiende la importancia y la empatía de entregar un mejor producto o servicio a los usuarios, de generar un impacto positivo para el negocio y de hacer que todo sea viable y comprensible para desarrolladores y project managers.' },
  { publico: 'consultoria', nombre: 'Melynna Torrez' },
  // Mentoría: Martha Navarro desde el 23 de diciembre de 2026 (Valeria Pérez Meraz pasó al hero y nadie se repite; elección
  // de Claude). Su frase habla de enseñar a quien quiere aprender. En inglés se corta antes de «or people they want to learn».
  { publico: 'mentoria', nombre: 'Martha Navarro',
    es: 'Siempre está abierto a aprender y a enseñar a todas las personas que tiene a su cargo o que quieren aprender.',
    en: 'He is always open to learn and teach all the people that he has in charge' },
].map((x) => {
  const r = RECOMENDACIONES.find((y) => y.nombre === x.nombre);
  if (!r) throw new Error(`Portada: no hay recomendación de «${x.nombre}»`);
  if (!r.publicos.includes(x.publico)) throw new Error(`Portada: la recomendación de ${x.nombre} no está marcada para «${x.publico}»`);
  // Una frase por idioma (la de la página), textual en el original o en su traducción.
  const frases = Object.fromEntries(['es', 'en'].map((i) => {
    const frase = x[i] ?? fraseEn(r, i);
    if (!frase) throw new Error(`Portada: falta la frase de «${x.nombre}» en ${i}`);
    if (!textoEn(r, i).some((p) => p.includes(frase))) throw new Error(`Portada: la frase de ${x.nombre} no es textual en ${i}`);
    return [i, frase];
  }));
  return { ...x, r, frases };
});
const anio = (r) => Number(r.fecha.slice(0, 4));

/** Una recomendación de la portada: a qué público le habla, la frase textual y quién la escribió. */
function recoPortada(i, { publico, r, frases }) {
  const ruta = RUTAS.find((x) => x.clave === publico);
  const frase = frases[i];
  const lang = r.idioma === 'en' ? 'en' : 'es-MX';
  const langCita = i === 'en' ? 'en' : 'es-MX';
  const [abre, cierra] = i === 'en' ? ['“', '”'] : ['«', '»'];
  // Nombre y cargo van como esa persona los escribió en LinkedIn: si están en el otro idioma de la página, se marcan para
  // que el lector de pantalla los pronuncie bien (WCAG 3.1.2). El año queda fuera: es igual en los dos idiomas.
  const otroLang = (r.idioma === 'en') === (i === 'en') ? '' : lang;
  return `<li><figure class="reco reco-portada">
        <p class="reco-para">${svgIcono(ruta.icono, 'ruta-ico')}${ruta[i].quien}</p>
        <blockquote lang="${langCita}"><p>${abre}${esc(frase)}${/[.!?]$/.test(frase) ? '' : '…'}${cierra}</p></blockquote>
        <figcaption>${pieReco(r, { anio: anio(r), lang: otroLang, pagina: i })}</figcaption>
      </figure></li>`;
}

const ICO_ROL = '<svg aria-hidden="true" class="hero-ico" focusable="false" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18"/></svg>';
const ICO_LUGAR = '<svg aria-hidden="true" class="hero-ico" focusable="false" viewBox="0 0 24 24"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>';

// «Lo que hago» (Andrés, 11, 12, 13 y 17 de diciembre de 2026): tres formas de ayudar, no un catálogo. Cada pilar lleva,
// en este orden, su ícono, cuándo lo necesitas, cómo lo hago en 3 pasos numerados, qué obtienes, los métodos y
// herramientas en chips y el caso donde se ve aplicado.
// · «¿Cuándo lo necesitas?» (antes «Cuándo te sirve») nombra un dolor que quien visita reconoce como suyo, en lenguaje
//   de todos los días.
// · Cómo lo hago (13 de diciembre: el párrafo «se sentía pesado»; 17 de diciembre: «que se entienda que es un flujo
//   resumido»): 3 pasos cortos y numerados, cada uno en un renglón, que se leen como historia (primero hablo con ellos,
//   luego analizo, luego pruebo). Solo acciones: una cifra o un resultado («600+ entrevistas», «94 % de satisfacción»)
//   rompe el flujo; esas cifras viven en el CV, el Resume y Preguntas rápidas.
// · Rótulo «Cómo lo hago» arriba de los pasos (20 de diciembre: «arriba de cada proceso… con el estilo de métodos y
//   herramientas… que no invada al título»): el título ocupa su propio renglón y el rótulo queda a la altura de
//   «¿Cuándo lo necesitas?», no del título. Dice «Cómo lo hago» y no «Mi proceso»: repite la bajada de la sección y no
//   choca con el cierre («Cómo llegué aquí, mi proceso y mis herramientas», que lleva a Sobre mí).
// · El caso, en la columna izquierda bajo «¿Cuándo lo necesitas?» (20 de diciembre: «aquí mejor poner los casos de
//   estudio»): llena el hueco junto a los pasos y pone la prueba junto al dolor. En celular sigue al final del pilar.
// · Dolores en lenguaje universal (20 de diciembre): Investigación ya no nombra registro ni pago y conserva «abandonan»,
//   que es lo que responde «Qué obtienes»; IA dice lo que pasa en general: no saber por dónde empezar ni si responde bien.
// · IA (20 de diciembre): construir es de Producto; los pasos de IA terminan en comprobar sus respuestas con personas.
//   Herramientas: sin pandas, NumPy ni Matplotlib («estoy desactualizado») y con las versiones para programar.
// · Qué obtienes (17 de diciembre: la bajada debe cerrar con lo que obtiene quien visita): una frase que responde al
//   dolor de «¿Cuándo lo necesitas?». Es una promesa de servicio, no un resultado medido: nada de cifras inventadas.
// · Chips (17 de diciembre: «¿esto cómo se clasifica?»): en dos grupos con su nombre, Métodos (métodos, metodologías,
//   prácticas y estándares) y Herramientas (herramientas, plataformas, lenguajes y bibliotecas); los pasos van arriba.
// · Producto (17 de diciembre): «construir» se leía como código. Se aterriza la idea con base en los hallazgos y se arma
//   un MVP para probarla; ya no dice «solo si es web»: el alcance se define al negociar («no me quiero limitar»).
// · Medidas en escritorio (verify las revisa en 1366 y 1440, en español y en inglés): «¿Cuándo lo necesitas?» en 3
//   renglones, 3 pasos de un renglón, «Qué obtienes» en un renglón y cada grupo de chips en 3 filas como máximo (el orden de los chips lo ajusta). Si cambias un texto o un chip, ajusta para que no se salga.
// · Métodos y herramientas: todos respaldados por el CV, Sobre mí o sus portafolios anteriores; nada inventado.
// · Sin anglicismos en los títulos en español («Investigación», no «Research») ni siglas que se lean de otra forma:
//   «documento de requisitos», no «PRD» (hay quien lo lee como un partido político).
// · «Míralo en el caso», no «caso de éxito»: el de las Guías de Banxico es una propuesta con datos simulados y el de
//   crédito personal publica el proceso, no las cifras del cliente. Sin «Caso NN»: la numeración no se muestra (PR #41).
//   Sin «trazabilidad normativa»: Andrés se apega a las normas, no las interpreta.
// · Producto: documento de requisitos completo para cualquier tipo de producto (Andrés, 12 de diciembre de 2026). Desde
//   el 17 de diciembre la portada no limita a web (ver arriba); Trabajemos y Preguntas rápidas aún precisan «si es web».
const PILARES = [
  { icono: 'lupa', caso: '/portfolio/credito-personal/',
    es: { titulo: 'Investigación para decidir',
      cuando: 'Tus clientes abandonan a la mitad del proceso, nadie sabe por qué y cada quien tiene su propia teoría.',
      hacer: ['Hablo con tus clientes para entender qué necesitan.', 'Analizo lo que dicen y hacen para decidir qué construir.', 'Pruebo la solución con ellos antes de construirla.'],
      obtienes: 'Sabes por qué abandonan y qué cambiar primero.',
      metodos: ['Entrevistas', 'Encuestas', 'Pruebas de usabilidad', 'Pruebas de guerrilla', 'Evaluación heurística', 'Card sorting', 'Tree testing', 'Pruebas A/B', 'Mapa de empatía', 'Journey mapping', 'Atomic Research', 'MoSCoW'],
      herramientas: ['Maze', 'Optimal Workshop', 'Hotjar', 'Google Analytics'],
      ejemplo: 'Crédito personal en línea' },
    en: { titulo: 'Research that drives decisions',
      cuando: 'Customers quit halfway through, nobody knows why and everyone has their own theory.',
      hacer: ['I talk to your customers to learn what they need.', 'I analyze what they say and do to decide what to build.', 'I test the solution with them before it gets built.'],
      obtienes: 'You know why they quit and what to fix first.',
      metodos: ['Interviews', 'Surveys', 'Usability testing', 'Guerrilla testing', 'Heuristic evaluation', 'Card sorting', 'Tree testing', 'A/B testing', 'Empathy mapping', 'Journey mapping', 'Atomic Research', 'MoSCoW'],
      herramientas: ['Maze', 'Optimal Workshop', 'Hotjar', 'Google Analytics'],
      ejemplo: 'Online personal loans' } },
  { icono: 'ruta', caso: '/portfolio/guias-banxico/',
    es: { titulo: 'Producto de punta a punta',
      cuando: 'Tienes una idea, pero no está claro para quién es, qué debe resolver ni cómo saber si funciona.',
      hacer: ['Aterrizo la idea con base en los hallazgos.', 'Defino flujos, historias, criterios y casos de prueba.', 'Armo un MVP para probar la idea y saber qué mejorar.'],
      obtienes: 'Un MVP funcional que resuelve lo esencial.',
      metodos: ['Scrum', 'Kanban', 'Shape Up', 'Dual Track Agile', 'Lean UX', 'Design Sprint', 'Design Thinking', 'Integración continua', 'Pruebas automáticas'],
      herramientas: ['Figma', 'Miro', 'Adobe XD', 'Jira', 'Confluence', 'HTML', 'CSS', 'JavaScript', 'React', 'Git y GitHub'],
      ejemplo: 'Transferencias con las Guías de Banxico' },
    en: { titulo: 'End-to-end product',
      cuando: 'You have an idea, but it’s unclear who it’s for, what it should solve or how to know it works.',
      hacer: ['I shape the idea based on the research findings.', 'I define flows, stories, criteria and test cases.', 'I scope an MVP to test the idea and see what to improve.'],
      obtienes: 'A working MVP that solves the essentials.',
      metodos: ['Scrum', 'Kanban', 'Shape Up', 'Dual Track Agile', 'Lean UX', 'Design Sprint', 'Design Thinking', 'Continuous integration', 'Automated tests'],
      herramientas: ['Figma', 'Miro', 'Adobe XD', 'Jira', 'Confluence', 'HTML', 'CSS', 'JavaScript', 'React', 'Git and GitHub'],
      ejemplo: 'Transfers under Banxico’s Guidelines' } },
  { icono: 'destello', caso: '/portfolio/este-sitio/',
    es: { titulo: 'Experiencias con IA',
      cuando: 'Quieres sumar IA a tu producto, pero no sabes por dónde empezar ni cómo saber si responde bien.',
      hacer: ['Defino dónde suma la IA y cómo preguntará tu cliente.', 'Diseño los prompts y qué debe responder en cada caso.', 'Pruebo sus respuestas con personas y corrijo lo que falle.'],
      obtienes: 'Sabes por dónde empezar y que responde bien.',
      metodos: ['Diseño de prompts', 'Pruebas de contenido', 'Evaluación con especialistas', 'Journey mapping', 'Atomic Research', 'Desarrollo asistido por IA'],
      herramientas: ['API de OpenAI', 'Python', 'Google Colab', 'OpenAI Codex', 'Claude Code', 'Google Antigravity'],
      ejemplo: 'Este sitio' },
    en: { titulo: 'AI experiences',
      cuando: 'You want to add AI to your product, but don’t know where to start or how to tell if it answers well.',
      hacer: ['I find where AI fits and how your customers will ask.', 'I design the prompts and what it should answer in each case.', 'I test its answers with people and fix what fails.'],
      obtienes: 'You know where to start and that it answers well.',
      metodos: ['Prompt design', 'Content testing', 'Expert evaluation', 'Journey mapping', 'Atomic Research', 'AI-assisted development'],
      herramientas: ['OpenAI API', 'Python', 'Google Colab', 'OpenAI Codex', 'Claude Code', 'Google Antigravity'],
      ejemplo: 'This site' } },
];

/** Un pilar de «Lo que hago»: ícono y título (renglón propio), cuándo lo necesitas, cómo lo hago en pasos, qué obtienes,
 *  métodos y herramientas, y el caso donde se ve. Cada lista se nombra con su rótulo visible (aria-labelledby).
 *  role="list": Safari quita la semántica de lista a un <ol> sin viñetas. */
function pilar(i, p) {
  const t = (es, en) => (i === 'en' ? en : es);
  const { titulo, cuando, hacer, obtienes, metodos, herramientas, ejemplo } = p[i];
  const grupo = (k, nombre, lista) => `<div class="hago-grupo"><p class="hago-k" id="${k}">${nombre}</p><ul aria-labelledby="${k}" class="chips">${lista.map((m) => `<li class="chip">${m}</li>`).join('')}</ul></div>`;
  const id = `${i}-${p.icono}`;
  return `<article>
      <h3 class="h3 hago-t">${svgIcono(p.icono, 'hago-ico')}${titulo}</h3>
      <p class="hago-cuando"><span class="hago-k">${t('¿Cuándo lo necesitas?', 'When do you need it?')}</span> <span class="hago-cuando-t">${cuando}</span></p>
      <div class="hago-como">
        <p class="hago-k" id="como-${id}">${t('Cómo lo hago', 'How I do it')}</p>
        <ol aria-labelledby="como-${id}" class="hago-hacer" role="list">${hacer.map((h) => `<li>${h}</li>`).join('')}</ol>
        <p class="hago-obtienes"><b>${t('Qué obtienes:', 'What you get:')}</b> ${obtienes}</p>
        ${grupo(`metodos-${id}`, t('Métodos', 'Methods'), metodos)}
        ${grupo(`herramientas-${id}`, t('Herramientas', 'Tools'), herramientas)}
      </div>
      <p class="hago-caso"><span class="hago-k">${t('Míralo en el caso', 'See it in the case study')}</span> ${enlace(i, p.caso, ejemplo, ' class="ev"')}</p>
    </article>`;
}

/** Flecha del despliegue en celular: apunta abajo cerrada y arriba abierta (lo gira el CSS). Decorativa: el resumen
 *  lleva su nombre en texto para el lector de pantalla. */
const FLECHA_DESPLIEGUE = '<svg class="ruta-flecha" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M6 9.5l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** Un público de «¿Qué te trae por aquí?»: quién eres y a dónde ir, a la izquierda; sus tres datos, a la derecha.
 *  Los datos van en un <details> nativo: en escritorio se ven siempre (el script lo abre y, sin script, el CSS muestra su
 *  contenido donde el navegador lo permite); en celular empiezan cerrados y se abren con la flecha, con o sin script.
 *  Un enlace externo (LinkedIn) va tal cual: src/enlaces.mjs le pone pestaña nueva, ícono y aviso. */
function ruta(i, r) {
  const { quien, para } = r[i];
  const enlaceRuta = (x, clase) => {
    const d = /^https?:/.test(x.href) ? { href: x.href, es: false } : destino(i, x.href);
    return `<a class="${clase}" href="${d.href}"${d.es ? ' hreflang="es"' : ''}><span class="ruta-dest">${x[i]}</span>${d.es ? ' <span class="en-es">(in Spanish)</span>' : ''}</a>`;
  };
  const ir = [enlaceRuta(r.ir, 'ruta'), ...(r.tambien ? [enlaceRuta(r.tambien, 'ruta ruta-otra')] : [])];
  const ficha = r.ficha.map((f) => `<div><dt>${f[i][0]}</dt><dd${f.cifra ? ' class="ruta-cifra"' : ''}>${f[i][1]}</dd></div>`).join('');
  const detalles = i === 'en' ? `${quien} details` : `Detalles de ${quien}`;
  return `<li class="publico"><div class="ruta-quien"><h3 class="ruta-nombre">${svgIcono(r.icono, 'ruta-ico')}${quien}</h3><p class="ruta-para">${para}</p><p class="ruta-ir">${ir.join(' ')}</p></div><details class="ruta-como" data-ruta-datos><summary><span class="vh">${detalles}</span>${FLECHA_DESPLIEGUE}</summary><dl class="ruta-ficha">${ficha}</dl></details></li>`;
}

const cuerpo = (i) => {
  const t = (es, en) => (i === 'en' ? en : es);
  const verbos = t(VERBOS, VERBS);
  const titular = t(
    `<span class="vh">${VERBOS_LECTOR} ${FRASE}</span><span aria-hidden="true"><span class="verbo">${VERBOS.map((v) => `<span>${v}</span>`).join('')}</span> <span class="frase">${FRASE_VISIBLE}</span></span>`,
    `<span class="vh">${VERBS_READER} ${PHRASE}</span><span aria-hidden="true"><span class="verbo-fila"><span>I</span> <span class="verbo">${verbos.map((v) => `<span>${v}</span>`).join('')}</span></span> <span class="frase">${PHRASE}</span></span>`,
  );
  // Botón del hero: «Ver portfolio» (Andrés, 23 de diciembre de 2026: «solo modificaría ligeramente el copy»; antes
  // «Ver todo el portfolio»). «Hablemos →» se queda igual.
  const portfolio = destino(i, '/portfolio/');
  return `
<section class="hero" aria-labelledby="h-hero">
  <div class="wrap hero-grid">
    <div>
      <p class="hero-role">
        <span class="hero-dato">${ICO_ROL}<span><b>${site.titular}</b> <span class="hero-esp">${t('en pagos y servicios financieros', 'in payments and financial services')}</span></span></span>
        <span class="hero-dato">${ICO_LUGAR}<span>${t(site.ciudad, 'Guadalajara, Jalisco, Mexico')}</span></span>
      </p>
      <div class="titular">
        <h1 class="display" id="h-hero">${titular}</h1>
      </div>
      ${recoInicio(i)}
      <div class="btn-row">
        <a class="btn" href="${portfolio.href}"${portfolio.es ? ' hreflang="es"' : ''}>${t('Ver portfolio', 'View portfolio')}${portfolio.es ? ' <span class="en-es">(in Spanish)</span>' : ''}</a>
        <a class="hero-hablemos" href="#contacto">${t('Hablemos', 'Let’s talk')}</a>
      </div>
    </div>
    ${comprobante(i)}
  </div>
</section>

<div class="wrap">
<section aria-labelledby="h-rutas" class="sec" id="rutas">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-rutas">${t('¿Qué te trae por aquí?', 'What brings you here?')}</h2></hgroup>
  <div>
  <ul class="rutas">
    ${RUTAS.map((r) => ruta(i, r)).join('\n    ')}
  </ul>
  ${cierre(t('¿Tienes alguna duda?', 'Have a question?'), enlacePreguntas(t('Preguntas por perfil', 'Questions by profile'), i))}
  </div>
</section>

<section aria-labelledby="h-proyectos" class="sec" id="proyectos">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-proyectos">${t('Proyectos destacados', 'Featured projects')}</h2><p class="sec-bajada">${t('Cuatro casos completos: una propuesta con datos simulados, este sitio y dos retrospectivas de proyectos reales. Sin pantallas ni datos de ningún empleador.', 'Four complete case studies: one proposal with simulated data, this site and two retrospectives of real projects. No screens or data from any employer.')}</p></hgroup>
  <div>
    <ul class="proyectos" role="list">
      ${DESTACADOS.map((id) => `<li>${tarjetaProyecto(id, i)}</li>`).join('\n      ')}
    </ul>
    ${cierre(t('Los casos en preparación, cómo leer cada caso y qué entrego de punta a punta.', 'Upcoming case studies, how to read each one and what I deliver end to end.'), enlace(i, '/portfolio/', t('Todo el portfolio', 'The full portfolio')))}
  </div>
</section>

<section aria-labelledby="h-impacto" class="sec" id="impacto">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-impacto">${t('Impacto y resultados', 'Impact and results')}</h2><p class="sec-bajada">${t('Cifras de trabajos reales, logradas con equipos. Ninguna sale de los casos simulados.', 'Figures from real jobs, achieved with teams. None come from the simulated case studies.')}</p></hgroup>
  <div>
    <ul class="impacto-l" role="list">
      ${IMPACTO.map((x) => impacto(i, x)).join('\n      ')}
    </ul>
    ${cierre(t('Cada cifra con su empresa, su cargo y sus fechas.', 'Each figure with its company, role and dates.'), enlace(i, t('/cv/#cv-exp', '/cv/#r-exp'), t('Experiencia en el CV', 'Experience in the resume')))}
  </div>
</section>

<section aria-labelledby="h-hago" class="sec" id="que-hago">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-hago">${t('Lo que hago', 'What I do')}</h2><p class="sec-bajada">${t('En qué puedo ayudarte, cómo lo hago y qué obtienes.', 'What I can help with, how I do it and what you get.')}</p></hgroup>
  <div>
  <div class="hago">
    ${PILARES.map((p) => pilar(i, p)).join('\n    ')}
  </div>
  ${cierre(t('Cómo llegué aquí, mi proceso y mis herramientas.', 'How I got here, my process and my tools.'), enlace(i, '/sobre-mi/', t('Sobre mí', 'About me')))}
  </div>
</section>

${mapa(i)}

<section aria-labelledby="h-sistema" class="sec" id="como-pienso">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-sistema">${t('Cómo pienso', 'How I think')}</h2><p class="sec-bajada">${t('Así construyo: fases en orden, cada una con sus disciplinas.', 'How I build: phases in order, each with its disciplines.')} ${frasesAgentes(i)}</p></hgroup>
  <div>
    ${arbol(i)}
    ${cierre(t('El marco completo: cada disciplina con su organización de referencia, sus cinco autores y la pregunta que le hago a cada decisión.', 'The full framework: each discipline with its reference organization, its five authors and the question I ask of every decision.'), enlace(i, '/como-pienso/', t('Cómo pienso y cómo construyo', 'How I think and how I build')))}
  </div>
</section>

<section aria-labelledby="h-recomendaciones" class="sec" id="recomendaciones">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-recomendaciones">${t('Recomendaciones<span class="rot-largo"> profesionales</span>', 'Recommendations')}</h2><p class="sec-bajada">${t('Una por cada camino de «¿Qué te trae por aquí?», tal como la escribieron en LinkedIn.', 'One for each path in “What brings you here?”, exactly as they wrote it on LinkedIn.')}</p></hgroup>
  <div>
    <ul class="recos recos-portada" role="list">
      ${RECOS_PORTADA.map((x) => recoPortada(i, x)).join('\n      ')}
    </ul>
    ${cierre(t(`Las ${RECOMENDACIONES.length} recomendaciones completas, de ${Math.min(...RECOMENDACIONES.map(anio))} a ${Math.max(...RECOMENDACIONES.map(anio))}.`, `All ${RECOMENDACIONES.length} recommendations in full, from ${Math.min(...RECOMENDACIONES.map(anio))} to ${Math.max(...RECOMENDACIONES.map(anio))}.`), enlace(i, '/sobre-mi/#recomendaciones', t('Lo que dicen de mí', 'What people say about me')))}
  </div>
</section>
${t(`
<section aria-labelledby="h-notas" class="sec" id="notas" data-sin-par>
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-notas">Notas</h2><p class="sec-bajada">Qué cambió en la regulación y qué revisar en tu sistema.</p></hgroup>
  <div>
    <a class="nota-card con-ilu" href="${ULTIMA.ruta}">
      ${ilustracion(ULTIMA.ilustracion)}
      <div>
      <p class="nota-meta"><span class="tag norma">Regulación</span><time datetime="${ULTIMA.redactada}">${fechaLarga(ULTIMA.redactada)}</time><span>Redactada por un agente de IA</span></p>
      <h3>${esc(ULTIMA.titulo)}</h3>
      <p>${esc(ULTIMA.bajada)}</p>
      </div>
    </a>
    ${cierre('Diseñé el agente de IA que las redacta con fuentes oficiales, y las reviso antes de publicarlas.', ['Todas las notas', '/notas/'])}
  </div>
</section>
`, '')}
<section aria-labelledby="h-contacto" class="sec" id="contacto">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-contacto">${t('Contacto', 'Contact')}</h2></hgroup>
  <div>
    <p class="contacto-q">${t('¿Tu producto cobra, paga o transfiere dinero? Hablemos.', 'Does your product collect, pay or move money? Let’s talk.')}</p>
    <div class="btn-row">
      <a class="btn" href="${site.linkedin}" rel="me">${t('Escríbeme en LinkedIn', 'Message me on LinkedIn')}</a>
      ${enlace(i, '/trabajemos/', t('Formas de trabajar juntos', 'Ways to work together'), ' class="btn ghost"')}
    </div>
  </div>
</section>
</div>`;
};

// Las Notas no tienen versión en inglés (juegan con verbos de la norma en español): la portada en inglés no las lista.
export default (i = 'es') => {
  const t = (es, en) => (i === 'en' ? en : es);
  return {
    path: t('/', '/en/'),
    title: t('Inicio', 'Home'),
    // Descripción y vista previa al compartir (Andrés, 11 de diciembre de 2026): abren con la frase del hero, con su verbo
    // por defecto, y siguen con las cifras de la tarjeta «Trayectoria en resumen»: más de 17 años en tecnología (Andrés,
    // 12 de diciembre de 2026: «Más de 17 años»; en inglés «17+ years in tech») y los 4+ en servicios financieros siempre
    // atados a ese total (sueltos se leían como toda la carrera). La portada es la verdad: si cambia el hero, cambian
    // solas. El título para compartir y la imagen salen de src/compartir.mjs.
    // Las cifras salen de site.anios, como la tarjeta.
    description: t(`${VERBOS[0]} ${FRASE} ${site.anios.mas ? 'Más de ' : ''}${site.anios.total} años en tecnología, ${site.anios.fin}+ de ellos en servicios financieros, desde Guadalajara.`,
      `I ${VERBS[0]} ${PHRASE} ${site.anios.total}${site.anios.mas ? '+' : ''} years in tech, ${site.anios.fin}+ of them in financial services, based in Guadalajara.`),
    compartir: { frase: t(`${VERBOS[0]} ${FRASE}`, `I ${VERBS[0]} ${PHRASE}`) },
    body: cuerpo(i),
    jsonld: {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: site.nombre,
      // El titular, no el cargo: «Lead UX Researcher» vive solo en la Experiencia del CV (Andrés, 8 de diciembre de 2026).
      jobTitle: site.titular,
      description: `${site.titular} ${t('en pagos y servicios financieros', 'in payments and financial services')}`,
      url: site.url + t('/', '/en/'),
      // sameAs solo lleva perfiles que identifican a la persona: el repositorio del sitio es una obra suya, no él
      // (Posicionamiento, 20 de diciembre de 2026). Su enlace sigue en el pie como «Código del sitio».
      sameAs: [site.linkedin],
      address: { '@type': 'PostalAddress', addressLocality: 'Guadalajara', addressRegion: 'Jalisco', addressCountry: 'MX' },
      // Datos enriquecidos (12 de diciembre de 2026): solo lo que esta página muestra (Schema.org y Google: marcar solo
      // lo visible). La escuela vive en los datos del CV y del Resume, donde sí se lee; verify-seo revisa que cada
      // término de aquí aparezca en el texto de la portada.
      hasOccupation: { '@type': 'Occupation', name: site.titular, occupationLocation: { '@type': 'Country', name: t('México', 'Mexico') } },
      // «Desarrollo asistido por IA», como su participación en el Caso 01; nunca «experiencias con IA» (el asistente del
      // dashboard no se lanzó). Los demás términos son los que dicen «Lo que hago» y los casos estrella.
      knowsAbout: t(
        ['Investigación UX', 'Usabilidad', 'Accesibilidad', 'Pagos', 'SPEI', 'Servicios financieros', 'Desarrollo asistido por IA'],
        ['UX research', 'Usability', 'Accessibility', 'Payments', 'SPEI', 'Financial services', 'AI-assisted development'],
      ),
      knowsLanguage: ['es-MX', 'en'],
    },
  };
};
