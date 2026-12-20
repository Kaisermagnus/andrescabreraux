// Ilustraciones de portada (Andrés, 20 de diciembre de 2026: «la gente es visual», «en vez de utilizar fotos, quiero
// utilizar ilustraciones»). Cada caso y cada nota llevan una portada dibujada con el mismo lenguaje que la Portada (Cover)
// de «Comprobante»: papeles planos de esquinas redondas, algunos que se salen del borde, y la línea de corte con sus dos
// muescas, el talón del comprobante. Nunca capturas de pantalla ni fotos.
//
// Reglas:
//   · SVG en línea, sin texto dentro (se lee igual en español y en inglés) y decorativo: aria-hidden, porque el título
//     de la tarjeta ya dice qué es.
//   · El color dice procedencia, como en todo el sistema: el fondo y los papeles van en neutros (surface, surface-2,
//     surface-3, line-strong, ink) y solo se usa pine si en el dibujo hay una norma, copper si hay una decisión mía y
//     slate si hay un dato o un comprobante confirmado. Rust (Riesgo) no decora nunca. Los papeles que solo acompañan
//     (los que se salen del borde) van en surface-3 o line-strong, nunca en ink: en oscuro, ink se vuelve claro y
//     jalaría la vista lejos del dibujo.
//   · Todo con variables del tema: cambia sola entre claro y oscuro. Con colores forzados (alto contraste) se oculta.
//   · Nada se mueve.
//   · Lienzo de 720 × 300. Lo importante vive entre y = 30 y y = 270, porque la portada puede recortarse arriba y abajo
//     hasta 300 px de alto. En la nota, además, entre x = 168 y x = 560, porque en escritorio se muestra en 4:3.

/** Talón: la línea de corte punteada de un papel y sus dos muescas, del color del fondo. */
const talon = (x1, x2, y) => `<line class="corte" x1="${x1 + 11}" y1="${y}" x2="${x2 - 11}" y2="${y}"/><circle class="muesca" cx="${x1}" cy="${y}" r="11"/><circle class="muesca" cx="${x2}" cy="${y}" r="11"/>`;
/** Renglón de texto o dato, como barra redonda. */
const barra = (clase, x, y, w, h = 8) => `<rect class="${clase}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(h / 2, 4)}"/>`;

const DIBUJOS = {
  /**
   * Transferencias móviles adaptadas a las Guías de Banxico: la norma (pine) se rastrea hasta un dato de la pantalla de
   * revisión, el aviso que decidí (copper) vive en la misma pantalla y la transferencia termina en su comprobante (slate).
   */
  transferencias: `
<rect class="f" width="720" height="300"/>
<rect class="b-suave" x="-24" y="204" width="112" height="120" rx="16"/>
<rect class="b-linea" x="652" y="-24" width="92" height="132" rx="16"/>
<rect class="b-suave" x="652" y="124" width="92" height="200" rx="16"/>
<rect class="b-norma" x="112" y="-20" width="136" height="212" rx="16"/>
${barra('s-norma', 132, 36, 72)}${barra('s-norma', 132, 56, 96)}${barra('s-norma', 132, 76, 84)}${barra('b-papel', 132, 100, 96)}${barra('s-norma', 132, 120, 60)}${barra('s-norma', 132, 140, 88)}
${talon(112, 248, 164)}
<rect class="b-tinta" x="288" y="36" width="152" height="300" rx="26"/>
<rect class="b-papel" x="298" y="46" width="132" height="290" rx="18"/>
${barra('b-tinta', 346, 54, 36, 8)}
${barra('b-linea', 312, 74, 52, 8)}
<rect class="s-norma" x="306" y="90" width="116" height="30" rx="8"/>
${barra('b-linea', 314, 97, 36, 5)}${barra('b-tinta', 314, 106, 80, 7)}
${barra('b-linea', 314, 130, 44, 5)}${barra('b-tinta', 314, 139, 92, 7)}
${barra('b-linea', 314, 160, 30, 5)}${barra('b-tinta', 314, 169, 70, 7)}
<rect class="s-mia" x="306" y="188" width="116" height="28" rx="8"/>
<circle class="b-mia" cx="320" cy="202" r="5"/>${barra('b-mia', 332, 199, 64, 6)}
<rect class="b-tinta" x="306" y="234" width="116" height="30" rx="10"/>${barra('b-papel', 344, 246, 40, 6)}
<line class="traza" x1="236" y1="104" x2="300" y2="104"/><circle class="b-norma" cx="236" cy="104" r="4"/>
<path class="trazo" d="M454 150h22m-8-8 8 8-8 8"/>
<rect class="b-papel" x="490" y="64" width="132" height="196" rx="16"/>
<circle class="b-dato" cx="532" cy="104" r="18"/><path class="palomita" d="M523 104l6 6 12-13"/>
${barra('b-tinta', 510, 136, 84, 14)}${barra('b-linea', 510, 160, 60, 6)}
${talon(490, 622, 188)}
${barra('b-linea', 510, 206, 92, 6)}${barra('b-linea', 510, 220, 68, 6)}${barra('b-linea', 510, 234, 80, 6)}`,

  /**
   * «Podrá» no es «deberá»: la lupa sobre una sola palabra de la norma (pine) y la decisión que esa palabra le devuelve a
   * producto (copper): el aviso completo la primera vez y una marca discreta en las siguientes revisiones.
   */
  podra: `
<rect class="f" width="720" height="300"/>
<rect class="b-linea" x="-24" y="-24" width="160" height="112" rx="16"/>
<rect class="b-suave" x="-24" y="104" width="112" height="220" rx="16"/>
<rect class="b-suave" x="600" y="-24" width="144" height="168" rx="16"/>
<rect class="b-linea" x="600" y="160" width="96" height="164" rx="16"/>
<rect class="b-papel" x="176" y="36" width="208" height="300" rx="16"/>
${barra('b-tinta', 200, 60, 112, 12)}
${barra('b-linea', 200, 92, 160)}${barra('b-linea', 200, 112, 148)}
${barra('b-linea', 200, 132, 52)}${barra('b-norma', 258, 132, 52)}${barra('b-linea', 316, 132, 44)}
${barra('b-linea', 200, 152, 156)}${barra('b-linea', 200, 172, 136)}${barra('b-linea', 200, 192, 160)}${barra('b-linea', 200, 212, 120)}
${talon(176, 384, 240)}
${barra('b-linea', 200, 258, 140)}
<circle class="b-papel" cx="284" cy="136" r="46"/>
${barra('b-linea', 252, 104, 64, 10)}${barra('b-norma', 248, 127, 72, 18)}${barra('b-linea', 252, 158, 44, 10)}
<circle class="lente" cx="284" cy="136" r="46"/>
<line class="mango" x1="318" y1="170" x2="350" y2="202"/>
<path class="trazo" d="M392 150h18m-8-8 8 8-8 8"/>
<rect class="b-papel" x="424" y="40" width="132" height="68" rx="12"/>
<rect class="s-mia" x="434" y="50" width="112" height="22" rx="6"/><circle class="b-mia" cx="446" cy="61" r="5"/>${barra('b-mia', 458, 58, 64, 6)}
${barra('b-linea', 436, 82, 84, 6)}${barra('b-linea', 436, 94, 56, 6)}
<rect class="b-papel" x="424" y="118" width="132" height="68" rx="12"/>
${barra('b-linea', 436, 132, 72, 6)}<circle class="b-mia" cx="540" cy="135" r="5"/>${barra('b-linea', 436, 148, 92, 6)}${barra('b-linea', 436, 160, 60, 6)}
<rect class="b-papel" x="424" y="196" width="132" height="68" rx="12"/>
${barra('b-linea', 436, 210, 72, 6)}<circle class="b-mia" cx="540" cy="213" r="5"/>${barra('b-linea', 436, 226, 92, 6)}${barra('b-linea', 436, 238, 60, 6)}`,
};

/**
 * Portada ilustrada, lista para ir dentro de una tarjeta (que ya es un enlace con su título).
 * @param {keyof typeof DIBUJOS} clave
 */
export function ilustracion(clave) {
  const dibujo = DIBUJOS[clave];
  if (!dibujo) throw new Error(`Ilustración desconocida: «${clave}» (src/ilustraciones.mjs)`);
  return `<div class="ilu" aria-hidden="true"><svg viewBox="0 0 720 300" preserveAspectRatio="xMidYMid slice" focusable="false">${dibujo.trim()}</svg></div>`;
}

export const ILUSTRACIONES = Object.keys(DIBUJOS);
