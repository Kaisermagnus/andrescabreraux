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
//     slate si hay un dato, un comprobante confirmado o algo que recomienda un agente de IA (las Notas no llevan copper). Rust (Riesgo) no decora nunca. Los papeles que solo acompañan
//     (los que se salen del borde) van en surface-3 o line-strong, nunca en ink: en oscuro, ink se vuelve claro y
//     jalaría la vista lejos del dibujo.
//   · Todo con variables del tema: cambia sola entre claro y oscuro. Con colores forzados (alto contraste) se oculta.
//   · Nada se mueve.
//   · Un caso nuevo declara `ilustracion` en src/casos.mjs; una nota nueva, en su archivo de src/notas/, con un dibujo de
//     aquí. El agente de IA elige uno que ya exista; si ninguno cuenta su tema, lo dice y se dibuja aparte.
//   · Lienzo de 720 × 300. Lo importante vive entre y = 30 y y = 270, porque la portada puede recortarse arriba y abajo
//     (hasta 300 px de alto en las grandes y en 3:1 en las filas angostas). En las filas compactas y en las notas, además,
//     entre x = 160 y x = 560, porque en escritorio se muestran en 4:3 a un lado del texto; centro() deja ese margen
//     (todos menos el de las Guías de Banxico, que solo va en grande).

/** Talón: la línea de corte punteada de un papel y sus dos muescas, del color del fondo. */
const talon = (x1, x2, y) => `<line class="corte" x1="${x1 + 11}" y1="${y}" x2="${x2 - 11}" y2="${y}"/><circle class="muesca" cx="${x1}" cy="${y}" r="11"/><circle class="muesca" cx="${x2}" cy="${y}" r="11"/>`;
/**
 * Lo que cuenta el caso, al 92 % y centrado, para que quede a 16 px de la orilla cuando la portada se muestra en 4:3
 * (de x = 176 a x = 544). Los papeles que acompañan quedan fuera y siguen saliéndose del borde.
 */
const centro = (dibujo) => `<g transform="matrix(.92 0 0 .92 28.8 12)">${dibujo}</g>`;
/** Renglón de texto o dato, como barra redonda. */
const barra = (clase, x, y, w, h = 8) => `<rect class="${clase}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(h / 2, 4)}"/>`;

/** Código QR abstracto (no se puede leer): tres esquinas y unos cuantos módulos, en el color de la norma. */
function codigoQR(x, y, lado) {
  const m = lado / 10;
  const esquina = (cx, cy) => `<rect class="b-norma" x="${cx}" y="${cy}" width="${m * 3.4}" height="${m * 3.4}" rx="5"/><rect class="s-norma" x="${cx + m * 0.7}" y="${cy + m * 0.7}" width="${m * 2}" height="${m * 2}" rx="3"/><rect class="b-norma" x="${cx + m * 1.15}" y="${cy + m * 1.15}" width="${m * 1.1}" height="${m * 1.1}" rx="1.5"/>`;
  const modulos = [[4.4, 0], [5, 1.4], [4.4, 2.8], [0, 4.4], [1.6, 5], [3, 4.4], [4.6, 4.6], [6, 4.4], [7.6, 5], [9, 4.4], [4.4, 6.4], [6, 7], [7.6, 6.6], [9, 7.6], [4.6, 8.4], [6.4, 9], [8, 8.8]];
  return `${esquina(x, y)}${esquina(x + m * 6.6, y)}${esquina(x, y + m * 6.6)}${modulos.map(([a, b]) => `<rect class="b-norma" x="${(x + a * m).toFixed(1)}" y="${(y + b * m).toFixed(1)}" width="${m}" height="${m}" rx="2"/>`).join('')}`;
}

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
   * Este sitio: el navegador con la portada y, al lado, el código que termina en su talón con la palomita (slate): cada
   * fase con su comprobante público en el repositorio.
   */
  sitio: `
<rect class="f" width="720" height="300"/>
<rect class="b-linea" x="-24" y="-24" width="160" height="128" rx="16"/>
<rect class="b-suave" x="-24" y="120" width="112" height="204" rx="16"/>
<rect class="b-suave" x="584" y="-24" width="160" height="176" rx="16"/>
<rect class="b-linea" x="584" y="168" width="112" height="156" rx="16"/>
${centro(`
<rect class="b-papel" x="164" y="44" width="200" height="212" rx="14"/>
<circle class="b-linea" cx="182" cy="62" r="4"/><circle class="b-linea" cx="196" cy="62" r="4"/><circle class="b-linea" cx="210" cy="62" r="4"/>
<rect class="b-suave" x="224" y="56" width="124" height="12" rx="6"/>
${barra('b-tinta', 182, 90, 128, 14)}${barra('b-linea', 182, 114, 160, 7)}${barra('b-linea', 182, 128, 112, 7)}
<rect class="b-suave" x="182" y="150" width="78" height="88" rx="8"/><rect class="b-suave" x="268" y="150" width="78" height="88" rx="8"/>
${barra('b-linea', 192, 220, 48, 6)}${barra('b-linea', 278, 220, 40, 6)}
<rect class="b-tinta" x="380" y="60" width="176" height="196" rx="14"/>
<path class="codigo" d="M404 92l-12 10 12 10M428 92l12 10-12 10M420 88l-8 28"/>
${barra('b-linea', 400, 130, 88, 6)}${barra('b-linea', 416, 146, 112, 6)}${barra('b-linea', 416, 162, 76, 6)}${barra('b-linea', 400, 178, 60, 6)}
${talon(380, 556, 202)}
<circle class="b-dato" cx="408" cy="230" r="12"/><path class="palomita-s" d="M402.5 230l4 4 7.5-8"/>
${barra('b-linea', 430, 227, 84, 6)}`)}`,

  /**
   * Cobro en restaurantes: la terminal con el PIN del mesero y su ticket, y el plano por zonas donde queda marcado quién
   * cobró y dónde (slate, es un dato).
   */
  mpos: `
<rect class="f" width="720" height="300"/>
<rect class="b-suave" x="-24" y="-24" width="152" height="160" rx="16"/>
<rect class="b-linea" x="-24" y="152" width="104" height="172" rx="16"/>
<rect class="b-linea" x="588" y="-24" width="156" height="112" rx="16"/>
<rect class="b-suave" x="588" y="104" width="156" height="220" rx="16"/>
${centro(`
<rect class="b-papel" x="206" y="18" width="98" height="120" rx="10"/>
${barra('b-linea', 222, 30, 52, 6)}${barra('b-tinta', 222, 42, 66, 8)}
${talon(206, 304, 64)}
<rect class="b-tinta" x="180" y="84" width="150" height="250" rx="22"/>
<rect class="b-papel" x="194" y="100" width="122" height="72" rx="10"/>
${barra('b-linea', 222, 114, 66, 6)}
<circle class="b-tinta" cx="225" cy="146" r="6"/><circle class="b-tinta" cx="245" cy="146" r="6"/><circle class="b-tinta" cx="265" cy="146" r="6"/><circle class="b-tinta" cx="285" cy="146" r="6"/>
<rect class="b-tinta-s" x="194" y="186" width="34" height="18" rx="6"/><rect class="b-tinta-s" x="238" y="186" width="34" height="18" rx="6"/><rect class="b-tinta-s" x="282" y="186" width="34" height="18" rx="6"/>
<rect class="b-tinta-s" x="194" y="212" width="34" height="18" rx="6"/><rect class="b-tinta-s" x="238" y="212" width="34" height="18" rx="6"/><rect class="b-tinta-s" x="282" y="212" width="34" height="18" rx="6"/>
<rect class="b-tinta-s" x="194" y="238" width="34" height="18" rx="6"/><rect class="b-tinta-s" x="238" y="238" width="34" height="18" rx="6"/><rect class="b-tinta-s" x="282" y="238" width="34" height="18" rx="6"/>
<rect class="b-tinta-s" x="194" y="264" width="34" height="18" rx="6"/><rect class="b-tinta-s" x="238" y="264" width="34" height="18" rx="6"/><rect class="b-tinta-s" x="282" y="264" width="34" height="18" rx="6"/>
<rect class="b-papel" x="372" y="48" width="184" height="204" rx="14"/>
<rect class="b-suave" x="384" y="60" width="76" height="84" rx="8"/><rect class="b-suave" x="468" y="60" width="76" height="84" rx="8"/>
<rect class="s-dato" x="384" y="152" width="160" height="88" rx="8"/>
<circle class="b-linea" cx="404" cy="84" r="8"/><circle class="b-linea" cx="440" cy="84" r="8"/><circle class="b-linea" cx="404" cy="120" r="8"/><circle class="b-linea" cx="440" cy="120" r="8"/>
<circle class="b-linea" cx="488" cy="84" r="8"/><circle class="b-linea" cx="524" cy="84" r="8"/><circle class="b-linea" cx="506" cy="120" r="8"/>
<circle class="b-linea" cx="406" cy="176" r="8"/><circle class="b-linea" cx="440" cy="176" r="8"/><circle class="b-linea" cx="474" cy="176" r="8"/><circle class="b-linea" cx="508" cy="176" r="8"/>
<circle class="b-linea" cx="406" cy="214" r="8"/><circle class="b-linea" cx="440" cy="214" r="8"/><circle class="b-linea" cx="474" cy="214" r="8"/>
<circle class="b-dato" cx="512" cy="214" r="11"/><circle class="b-papel" cx="512" cy="214" r="4"/>
<line class="traza-dato" x1="340" y1="196" x2="384" y2="196"/><circle class="b-dato" cx="340" cy="196" r="4"/>`)}`,

  /**
   * De la invitación al primer gasto: la invitación, la cuenta que se abre con biométricos y la tarjeta con el
   * comprobante de su primer gasto (slate).
   */
  cooperativa: `
<rect class="f" width="720" height="300"/>
<rect class="b-linea" x="-24" y="-24" width="140" height="120" rx="16"/>
<rect class="b-suave" x="-24" y="112" width="140" height="212" rx="16"/>
<rect class="b-suave" x="588" y="-24" width="156" height="150" rx="16"/>
<rect class="b-linea" x="588" y="142" width="108" height="182" rx="16"/>
${centro(`
<rect class="b-papel" x="168" y="108" width="112" height="80" rx="10"/>
<path class="pliegue" d="M174 114l50 38 50-38"/><circle class="b-tinta" cx="224" cy="152" r="9"/>
<path class="trazo" d="M290 148h16m-7-7 7 7-7 7"/>
<rect class="b-tinta" x="316" y="44" width="104" height="290" rx="20"/>
<rect class="b-papel" x="324" y="52" width="88" height="282" rx="14"/>
${barra('b-tinta', 352, 60, 32, 6)}
<circle class="cara" cx="368" cy="128" r="17"/><path class="cara" d="M361 134c4 4 10 4 14 0"/>
<path class="marco" d="M342 104v-10h10M384 94h10v10M394 152v10h-10M352 162h-10v-10"/>
${barra('b-linea', 340, 184, 56, 6)}${barra('b-linea', 340, 198, 40, 6)}
<rect class="b-tinta" x="334" y="226" width="68" height="24" rx="8"/>
<path class="trazo" d="M430 148h16m-7-7 7 7-7 7"/>
<rect class="b-tinta" x="456" y="60" width="104" height="66" rx="10"/>
<rect class="b-linea" x="468" y="76" width="20" height="15" rx="3"/>${barra('b-linea', 468, 106, 64, 5)}
<rect class="b-papel" x="464" y="138" width="88" height="116" rx="10"/>
<circle class="b-dato" cx="486" cy="162" r="11"/><path class="palomita-s" d="M480.5 162l4 4 7-7.5"/>
${barra('b-tinta', 504, 158, 36, 8)}
${talon(464, 552, 190)}
${barra('b-linea', 478, 208, 56, 5)}${barra('b-linea', 478, 222, 40, 5)}`)}`,

  /**
   * Crédito personal en línea: la calculadora (monto, plazo y pago) y la solicitud que empieza con esos datos ya
   * puestos. El control que se toca va en slate, como toda acción del sistema.
   */
  credito: `
<rect class="f" width="720" height="300"/>
<rect class="b-suave" x="-24" y="-24" width="148" height="172" rx="16"/>
<rect class="b-linea" x="-24" y="164" width="104" height="160" rx="16"/>
<rect class="b-linea" x="584" y="-24" width="160" height="108" rx="16"/>
<rect class="b-suave" x="584" y="100" width="160" height="224" rx="16"/>
${centro(`
<rect class="b-papel" x="164" y="40" width="224" height="220" rx="14"/>
${barra('b-linea', 184, 60, 60, 6)}${barra('b-tinta', 184, 74, 132, 20)}
<rect class="b-suave" x="184" y="114" width="184" height="8" rx="4"/><rect class="b-dato" x="184" y="114" width="116" height="8" rx="4"/>
<circle class="b-dato" cx="300" cy="118" r="12"/><circle class="b-papel" cx="300" cy="118" r="5"/>
<rect class="b-suave" x="184" y="142" width="56" height="24" rx="12"/><rect class="b-suave" x="248" y="142" width="56" height="24" rx="12"/><rect class="b-tinta" x="312" y="142" width="56" height="24" rx="12"/>
${barra('b-linea', 200, 151, 24, 6)}${barra('b-linea', 264, 151, 24, 6)}${barra('b-papel', 328, 151, 24, 6)}
${barra('b-linea', 184, 184, 72, 6)}${barra('b-tinta', 184, 196, 100, 12)}
<rect class="b-tinta" x="184" y="222" width="184" height="26" rx="8"/>${barra('b-papel', 248, 232, 56, 6)}
<path class="trazo" d="M398 150h16m-7-7 7 7-7 7"/>
<rect class="b-papel" x="424" y="56" width="132" height="204" rx="14"/>
${barra('b-linea', 440, 74, 44, 5)}<rect class="campo" x="440" y="86" width="100" height="24" rx="6"/>${barra('b-tinta', 448, 95, 52, 6)}
${barra('b-linea', 440, 122, 36, 5)}<rect class="campo" x="440" y="134" width="100" height="24" rx="6"/>${barra('b-tinta', 448, 143, 32, 6)}
${barra('b-linea', 440, 170, 52, 5)}<rect class="campo" x="440" y="182" width="100" height="24" rx="6"/>
${talon(424, 556, 222)}
${barra('b-linea', 440, 238, 64, 5)}`)}`,

  /**
   * Checador de asistencia: quien registra (el teléfono con el reloj), quien revisa (la tabla de registros, con uno que
   * falta) y en medio lo que dijeron los dos: la investigación escucha a ambos lados.
   */
  checador: `
<rect class="f" width="720" height="300"/>
<rect class="b-linea" x="-24" y="-24" width="148" height="120" rx="16"/>
<rect class="b-suave" x="-24" y="112" width="148" height="212" rx="16"/>
<rect class="b-suave" x="584" y="-24" width="160" height="164" rx="16"/>
<rect class="b-linea" x="584" y="156" width="112" height="168" rx="16"/>
${centro(`
<rect class="b-tinta" x="172" y="40" width="108" height="290" rx="20"/>
<rect class="b-papel" x="180" y="48" width="92" height="282" rx="14"/>
${barra('b-tinta', 210, 56, 32, 6)}
<circle class="linea-tinta" cx="226" cy="122" r="30"/><path class="linea-tinta" d="M226 122v-17M226 122l12 8"/>
${barra('b-linea', 196, 170, 60, 6)}
<rect class="b-tinta" x="190" y="196" width="72" height="26" rx="8"/>${barra('b-papel', 210, 206, 32, 6)}
<rect class="b-papel" x="296" y="84" width="64" height="44" rx="10"/><path class="b-papel" d="M304 124l-14 16 24-10z"/>
${barra('b-linea', 308, 98, 40, 5)}${barra('b-linea', 308, 110, 28, 5)}
<rect class="b-papel" x="296" y="164" width="64" height="44" rx="10"/><path class="b-papel" d="M352 204l14 16-24-10z"/>
${barra('b-linea', 308, 178, 40, 5)}${barra('b-linea', 308, 190, 28, 5)}
<rect class="b-papel" x="376" y="52" width="180" height="200" rx="14"/>
${barra('b-tinta', 392, 70, 84, 10)}
<circle class="b-suave" cx="402" cy="100" r="8"/>${barra('b-linea', 418, 97, 72, 6)}<circle class="b-dato" cx="536" cy="100" r="8"/><path class="palomita-s" d="M532 100l3 3 5-5.5"/>
<circle class="b-suave" cx="402" cy="128" r="8"/>${barra('b-linea', 418, 125, 60, 6)}<circle class="b-dato" cx="536" cy="128" r="8"/><path class="palomita-s" d="M532 128l3 3 5-5.5"/>
<circle class="b-suave" cx="402" cy="156" r="8"/>${barra('b-linea', 418, 153, 80, 6)}<circle class="aro" cx="536" cy="156" r="7"/>
<circle class="b-suave" cx="402" cy="184" r="8"/>${barra('b-linea', 418, 181, 56, 6)}<circle class="b-dato" cx="536" cy="184" r="8"/><path class="palomita-s" d="M532 184l3 3 5-5.5"/>
${talon(376, 556, 212)}
${barra('b-linea', 392, 228, 96, 6)}`)}`,

  /**
   * «Podrá» no es «deberá»: la lupa sobre una sola palabra de la norma (pine) y lo que el agente de IA recomienda con ese
   * permiso (slate): el aviso completo la primera vez y una marca discreta en las siguientes revisiones.
   */
  podra: `
<rect class="f" width="720" height="300"/>
<rect class="b-linea" x="-24" y="-24" width="160" height="112" rx="16"/>
<rect class="b-suave" x="-24" y="104" width="112" height="220" rx="16"/>
<rect class="b-suave" x="600" y="-24" width="144" height="168" rx="16"/>
<rect class="b-linea" x="600" y="160" width="96" height="164" rx="16"/>
${centro(`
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
<rect class="s-dato" x="434" y="50" width="112" height="22" rx="6"/><circle class="b-dato" cx="446" cy="61" r="5"/>${barra('b-dato', 458, 58, 64, 6)}
${barra('b-linea', 436, 82, 84, 6)}${barra('b-linea', 436, 94, 56, 6)}
<rect class="b-papel" x="424" y="118" width="132" height="68" rx="12"/>
${barra('b-linea', 436, 132, 72, 6)}<circle class="b-dato" cx="540" cy="135" r="5"/>${barra('b-linea', 436, 148, 92, 6)}${barra('b-linea', 436, 160, 60, 6)}
<rect class="b-papel" x="424" y="196" width="132" height="68" rx="12"/>
${barra('b-linea', 436, 210, 72, 6)}<circle class="b-dato" cx="540" cy="213" r="5"/>${barra('b-linea', 436, 226, 92, 6)}${barra('b-linea', 436, 238, 60, 6)}`)}`,
  /**
   * Cobros con tarjeta: el ticket de la venta, la norma (pine) que pone el plazo y el reporte del comercio, donde cada
   * depósito queda explicado renglón por renglón y uno ya llegó (slate).
   */
  deposito: `
<rect class="f" width="720" height="300"/>
<rect class="b-suave" x="-24" y="-24" width="144" height="148" rx="16"/>
<rect class="b-linea" x="-24" y="140" width="112" height="184" rx="16"/>
<rect class="b-linea" x="604" y="-24" width="140" height="124" rx="16"/>
<rect class="b-suave" x="604" y="116" width="140" height="208" rx="16"/>
${centro(`
<rect class="b-papel" x="164" y="58" width="104" height="184" rx="12"/>
${barra('b-linea', 180, 78, 44, 6)}${barra('b-tinta', 180, 92, 70, 12)}
${barra('b-linea', 180, 120, 72, 6)}${barra('b-linea', 180, 134, 56, 6)}
${talon(164, 268, 160)}
<rect class="b-tinta" x="180" y="182" width="72" height="42" rx="7"/>${barra('b-papel', 188, 194, 56, 6)}${barra('b-linea', 188, 210, 28, 5)}
<path class="trazo" d="M280 150h16m-7-7 7 7-7 7"/>
<circle class="b-papel" cx="348" cy="150" r="42"/><circle class="s-norma" cx="348" cy="150" r="33"/>
<path class="manecillas" d="M348 128v22l15 9"/>
<path class="trazo" d="M400 150h16m-7-7 7 7-7 7"/>
<rect class="b-papel" x="428" y="36" width="132" height="228" rx="14"/>
${barra('b-tinta', 444, 56, 72, 10)}
${barra('b-linea', 444, 84, 56, 6)}${barra('b-tinta', 520, 84, 24, 6)}
${barra('b-linea', 444, 104, 44, 6)}${barra('b-tinta', 524, 104, 20, 6)}
${barra('b-linea', 444, 124, 60, 6)}${barra('b-tinta', 528, 124, 16, 6)}
${barra('b-linea', 444, 144, 50, 6)}${barra('b-tinta', 522, 144, 22, 6)}
${talon(428, 560, 172)}
<rect class="s-dato" x="440" y="194" width="108" height="50" rx="9"/><circle class="b-dato" cx="462" cy="219" r="11"/><path class="palomita-s" d="M456.5 219l4 4 7.5-8"/>${barra('b-dato', 482, 211, 52, 9)}${barra('b-dato', 482, 226, 34, 5)}`)}`,

  /**
   * Cuentas nivel 2 Bis: los niveles como escalones de papel, cada uno con su tope, y el escalón nuevo que agrega la norma
   * (pine), más alto que los que ya existían.
   */
  niveles: `
<rect class="f" width="720" height="300"/>
<rect class="b-linea" x="-24" y="-24" width="128" height="180" rx="16"/>
<rect class="b-suave" x="-24" y="172" width="148" height="152" rx="16"/>
<rect class="b-suave" x="612" y="-24" width="132" height="120" rx="16"/>
<rect class="b-linea" x="596" y="112" width="148" height="212" rx="16"/>
${centro(`
<rect class="b-papel" x="168" y="236" width="68" height="100" rx="10"/>${barra('b-linea', 182, 252, 40, 7)}
<rect class="b-papel" x="246" y="204" width="68" height="132" rx="10"/>${barra('b-linea', 260, 220, 40, 7)}${barra('b-linea', 260, 236, 28, 6)}
<rect class="b-papel" x="414" y="136" width="68" height="200" rx="10"/>${barra('b-linea', 428, 152, 40, 7)}${barra('b-linea', 428, 168, 28, 6)}
<rect class="b-papel" x="492" y="28" width="68" height="308" rx="10"/>${barra('b-linea', 506, 44, 40, 7)}${barra('b-linea', 506, 60, 28, 6)}${barra('b-linea', 506, 74, 34, 6)}
<rect class="b-norma" x="324" y="84" width="80" height="252" rx="12"/>
${barra('b-papel', 340, 104, 48, 9)}${barra('b-papel', 340, 122, 32, 6)}
${talon(324, 404, 158)}
<circle class="b-papel" cx="364" cy="196" r="13"/><path class="b-papel" d="M340 238c0-14 11-22 24-22s24 8 24 22z"/>
<line class="traza" x1="168" y1="84" x2="318" y2="84"/><circle class="b-norma" cx="168" cy="84" r="4"/>`)}`,

  /**
   * QR para recibir: el teléfono de quien cobra muestra su código (la norma, pine, lo pone solo), el otro lo lee y el dinero
   * llega a la cuenta correcta (slate).
   */
  qr: `
<rect class="f" width="720" height="300"/>
<rect class="b-suave" x="-24" y="-24" width="152" height="136" rx="16"/>
<rect class="b-linea" x="-24" y="128" width="104" height="196" rx="16"/>
<rect class="b-linea" x="600" y="-24" width="144" height="156" rx="16"/>
<rect class="b-suave" x="600" y="148" width="108" height="176" rx="16"/>
${centro(`
<rect class="b-tinta" x="176" y="28" width="172" height="310" rx="26"/>
<rect class="b-papel" x="186" y="38" width="152" height="300" rx="18"/>
${barra('b-tinta', 242, 47, 40, 8)}
<rect class="s-norma" x="198" y="68" width="128" height="128" rx="12"/>
${codigoQR(212, 82, 100)}
${barra('b-tinta', 214, 210, 96, 9)}${barra('b-linea', 226, 227, 72, 6)}
${talon(186, 338, 250)}
${barra('b-linea', 214, 268, 96, 6)}
<path class="marco" d="M190 84v-24h24M310 60h24v24M334 180v24h-24M214 204h-24v-24"/>
<path class="trazo" d="M364 150h20m-8-8 8 8-8 8"/>
<rect class="b-papel" x="402" y="64" width="154" height="172" rx="14"/>
<circle class="b-dato" cx="479" cy="106" r="18"/><path class="palomita" d="M470 106l6 6 12-13"/>
${barra('b-tinta', 437, 138, 84, 13)}
${talon(402, 556, 172)}
${barra('b-linea', 422, 192, 114, 6)}${barra('b-linea', 422, 208, 80, 6)}`)}`,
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

/** El mismo código abstracto, suelto, para la pantalla de una nota (src/partials/nota.mjs). Decorativo: el texto va aparte. */
export const dibujoQR = () => `<svg class="ad-qr" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${codigoQR(0, 0, 100)}</svg>`;

export const ILUSTRACIONES = Object.keys(DIBUJOS);
/** Las que puede usar una nota: sin cobre, que en el sistema es una decisión de Andrés. */
export const ILUSTRACIONES_NOTA = ILUSTRACIONES.filter((k) => !/\b[bs]-mia\b/.test(DIBUJOS[k]));
