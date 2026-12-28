// Íconos de línea del sitio: 24 × 24, trazo redondeado, sin relleno. Siempre decorativos (aria-hidden):
// el texto de al lado dice lo mismo. Sin logos de marcas (Visa, Google, bancos): solo objetos genéricos.
// Los usan las tarjetas de los casos (src/casos.mjs), el dominio de la tarjeta «Trayectoria en resumen» (src/components.mjs)
// los tres públicos de «¿Qué te trae por aquí?», la nota al margen de «Proyectos destacados» y los tres pilares de «Lo que
// hago» en la portada (src/pages/inicio.mjs).

export const ICONOS = {
  sitio: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8.5h18M10 12.5l-2 2 2 2M14 12.5l2 2-2 2"/>',
  transferencia: '<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',
  terminal: '<rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M9 6.5h6v4H9zM9 14h.01M12 14h.01M15 14h.01M9 17.5h.01M12 17.5h.01M15 17.5h.01"/>',
  cooperativa: '<circle cx="8" cy="8" r="2.6"/><circle cx="16" cy="8" r="2.6"/><path d="M3.5 18.5c.6-3 2.4-4.6 4.5-4.6s3.9 1.6 4.5 4.6M11.5 18.5c.6-3 2.4-4.6 4.5-4.6s3.9 1.6 4.5 4.6"/>',
  // Tarjeta no presente: el carrito de la tienda en línea
  carrito: '<path d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.2"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/>',
  // Emisión: una tarjeta genérica, con banda y chip, sin marca
  tarjeta: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 9.5h19M6 15h4"/>',
  // Identificación con foto: apertura de cuenta y verificación de identidad (KYC).
  identidad: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><circle cx="8.5" cy="10.8" r="2.1"/><path d="M5.6 15.8c.5-1.5 1.5-2.3 2.9-2.3s2.4.8 2.9 2.3M14 10.5h4.5M14 13.8h3"/>',
  // Crédito: una moneda (también el caso de crédito personal)
  moneda: '<circle cx="12" cy="12" r="8.5"/><path d="M14.6 9.4c-.5-.9-1.5-1.4-2.6-1.4-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2.1c1.6.4 2.7 1 2.7 2.3s-1.2 2.1-2.7 2.1c-1.2 0-2.3-.5-2.8-1.5M12 6.4V8M12 16.5v1.6"/>',
  // Recursos humanos: el reloj del checador de asistencia
  reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  // Procedencia de un proyecto destacado (Andrés, 27 de diciembre de 2026): el lápiz de una propuesta y el código a la
  // vista. El proyecto real usa el maletín del trabajo.
  lapiz: '<path d="M4 20l.9-4.1L16.3 4.5a1.8 1.8 0 0 1 2.5 0l.7.7a1.8 1.8 0 0 1 0 2.5L8.1 19.1zM14.3 6.5l3.2 3.2"/>',
  codigo: '<path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5"/>',
  // Confidencialidad: el candado de la nota al margen de «Proyectos destacados» (boceto de Andrés, 27 de diciembre de
  // 2026). La cerradura es un hueco del cuerpo, así que también se lee cuando el estilo lo rellena (.sec-nota-ico).
  candado: '<path d="M7.75 10.5V7.75a4.25 4.25 0 0 1 8.5 0v2.75"/><path class="cuerpo" fill-rule="evenodd" d="M6.5 10h11a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM12 13.4a1.6 1.6 0 0 0-.8 3v1.6h1.6v-1.6a1.6 1.6 0 0 0-.8-3z"/>',
  // Públicos de «¿Qué te trae por aquí?» (Andrés, 12 de diciembre de 2026; antes, cinco perfiles)
  // Contratación: el maletín del trabajo, el mismo trazo que el del titular de la portada
  maletin: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18M12 11.5v2"/>',
  // Consultoría de producto: el edificio de la empresa que llega con su proyecto
  edificio: '<path d="M2.5 20.5h19M4.5 20.5V5A1.5 1.5 0 0 1 6 3.5h7A1.5 1.5 0 0 1 14.5 5v15.5M14.5 9.5h4A1.5 1.5 0 0 1 20 11v9.5M7.5 7.5h4M7.5 11h4M7.5 14.5h4M17.25 13h.01M17.25 16.5h.01"/>',
  // Mentoría: la brújula que orienta
  brujula: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5 13.2 13.2 8.5 15.5 10.8 10.8z"/>',
  // Pilares de «Lo que hago» (Andrés, 11 y 12 de diciembre de 2026)
  // Investigación para decidir: la lupa que investiga, con su brillo
  lupa: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3 20.5 20.5M7.6 9.2a3.2 3.2 0 0 1 2.4-2.1"/>',
  // Producto de punta a punta: un camino que sale de un punto y llega a la bandera
  ruta: '<circle cx="5.5" cy="18.5" r="2"/><path d="M7.5 18.5h8a3.25 3.25 0 0 0 0-6.5h-7a3.25 3.25 0 0 1 0-6.5H14M18 9.5V2.5M18 3h3.5l-1.1 1.8 1.1 1.8H18"/>',
  // Experiencias con IA: el destello, sin logo de ninguna marca de IA
  destello: '<path d="M11 4.5c.7 4.3 2.7 6.3 7 7-4.3.7-6.3 2.7-7 7-.7-4.3-2.7-6.3-7-7 4.3-.7 6.3-2.7 7-7z"/><path d="M18.5 2.5v4M16.5 4.5h4"/>',
};

/** Ícono decorativo listo para insertar. `clase` es la caja que lo envuelve. */
export const svgIcono = (id, clase) =>
  `<span class="${clase}" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${ICONOS[id]}</svg></span>`;
