// Íconos de línea del sitio: 24 × 24, trazo redondeado, sin relleno. Siempre decorativos (aria-hidden):
// el texto de al lado dice lo mismo. Sin logos de marcas (Visa, Google, bancos): solo objetos genéricos.
// Los usan las tarjetas de los casos (src/casos.mjs), el dominio de la tarjeta «Trayectoria en resumen» (src/components.mjs)
// los cinco perfiles de «¿Qué te trae por aquí?» y los tres pilares de «Lo que hago» en la portada (src/pages/inicio.mjs).

export const ICONOS = {
  sitio: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8.5h18M10 12.5l-2 2 2 2M14 12.5l2 2-2 2"/>',
  transferencia: '<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',
  terminal: '<rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M9 6.5h6v4H9zM9 14h.01M12 14h.01M15 14h.01M9 17.5h.01M12 17.5h.01M15 17.5h.01"/>',
  cooperativa: '<circle cx="8" cy="8" r="2.6"/><circle cx="16" cy="8" r="2.6"/><path d="M3.5 18.5c.6-3 2.4-4.6 4.5-4.6s3.9 1.6 4.5 4.6M11.5 18.5c.6-3 2.4-4.6 4.5-4.6s3.9 1.6 4.5 4.6"/>',
  // Tarjeta no presente: el carrito de la tienda en línea
  carrito: '<path d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.2"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/>',
  // Emisión: una tarjeta genérica, con banda y chip, sin marca
  tarjeta: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 9.5h19M6 15h4"/>',
  // Crédito: una moneda (también el Caso 04, crédito personal)
  moneda: '<circle cx="12" cy="12" r="8.5"/><path d="M14.6 9.4c-.5-.9-1.5-1.4-2.6-1.4-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2.1c1.6.4 2.7 1 2.7 2.3s-1.2 2.1-2.7 2.1c-1.2 0-2.3-.5-2.8-1.5M12 6.4V8M12 16.5v1.6"/>',
  // Perfiles de «¿Qué te trae por aquí?» (Andrés, 9 de diciembre de 2026)
  // Reclutas talento: una persona bajo la lupa
  reclutar: '<circle cx="9" cy="7.5" r="3.2"/><path d="M3.5 19c.7-3.4 2.9-5.4 5.5-5.4 1.1 0 2.1.3 2.9.9"/><circle cx="16.5" cy="15.5" r="3"/><path d="M18.7 17.7 21 20"/>',
  // Contratas para tu equipo: sumar a una persona
  equipo: '<circle cx="10" cy="7.5" r="3.2"/><path d="M4 19c.7-3.4 3-5.4 6-5.4s5.3 2 6 5.4M19 8v6M16 11h6"/>',
  // Necesitas construir un producto: capas que se apilan
  capas: '<path d="M12 3.5 20.5 8 12 12.5 3.5 8z"/><path d="M3.5 12 12 16.5 20.5 12"/><path d="M3.5 16 12 20.5 20.5 16"/>',
  // Buscas una consultoría: una revisión con su lista
  revision: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 2.5h6v3H9zM9 13.5l2 2 4-4.5"/>',
  // Quieres una mentoría: la brújula que orienta
  brujula: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5 13.2 13.2 8.5 15.5 10.8 10.8z"/>',
  // Pilares de «Lo que hago» (Andrés, 11 de diciembre de 2026)
  // Research que decide: la lupa que investiga, con su brillo para no confundirse con la de «reclutar»
  lupa: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3 20.5 20.5M7.6 9.2a3.2 3.2 0 0 1 2.4-2.1"/>',
  // Producto de punta a punta: un camino que sale de un punto y llega a la bandera
  ruta: '<circle cx="5.5" cy="18.5" r="2"/><path d="M7.5 18.5h8a3.25 3.25 0 0 0 0-6.5h-7a3.25 3.25 0 0 1 0-6.5H14M18 9.5V2.5M18 3h3.5l-1.1 1.8 1.1 1.8H18"/>',
  // Experiencias con IA: el destello, sin logo de ninguna marca de IA
  destello: '<path d="M11 4.5c.7 4.3 2.7 6.3 7 7-4.3.7-6.3 2.7-7 7-.7-4.3-2.7-6.3-7-7 4.3-.7 6.3-2.7 7-7z"/><path d="M18.5 2.5v4M16.5 4.5h4"/>',
};

/** Ícono decorativo listo para insertar. `clase` es la caja que lo envuelve. */
export const svgIcono = (id, clase) =>
  `<span class="${clase}" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${ICONOS[id]}</svg></span>`;
