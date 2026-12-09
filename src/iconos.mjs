// Íconos de línea del sitio: 24 × 24, trazo redondeado, sin relleno. Siempre decorativos (aria-hidden):
// el texto de al lado dice lo mismo. Sin logos de marcas (Visa, Google, bancos): solo objetos genéricos.
// Los usan las tarjetas de los casos (src/casos.mjs) y el dominio de la tarjeta «Trayectoria en resumen» (src/components.mjs).

export const ICONOS = {
  sitio: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8.5h18M10 12.5l-2 2 2 2M14 12.5l2 2-2 2"/>',
  transferencia: '<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',
  terminal: '<rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M9 6.5h6v4H9zM9 14h.01M12 14h.01M15 14h.01M9 17.5h.01M12 17.5h.01M15 17.5h.01"/>',
  cooperativa: '<circle cx="8" cy="8" r="2.6"/><circle cx="16" cy="8" r="2.6"/><path d="M3.5 18.5c.6-3 2.4-4.6 4.5-4.6s3.9 1.6 4.5 4.6M11.5 18.5c.6-3 2.4-4.6 4.5-4.6s3.9 1.6 4.5 4.6"/>',
  // Tarjeta no presente: el carrito de la tienda en línea
  carrito: '<path d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.2"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/>',
  // Emisión: una tarjeta genérica, con banda y chip, sin marca
  tarjeta: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 9.5h19M6 15h4"/>',
  // Crédito: una moneda
  moneda: '<circle cx="12" cy="12" r="8.5"/><path d="M14.6 9.4c-.5-.9-1.5-1.4-2.6-1.4-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2.1c1.6.4 2.7 1 2.7 2.3s-1.2 2.1-2.7 2.1c-1.2 0-2.3-.5-2.8-1.5M12 6.4V8M12 16.5v1.6"/>',
};

/** Ícono decorativo listo para insertar. `clase` es la caja que lo envuelve. */
export const svgIcono = (id, clase) =>
  `<span class="${clase}" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${ICONOS[id]}</svg></span>`;
