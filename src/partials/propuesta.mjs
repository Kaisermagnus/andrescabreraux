// La propuesta en bocetos (Andrés, 23 de diciembre de 2026: «cómo debe verse la propuesta… que la hagas con bocetos, no en
// alta fidelidad, pero que sean entendibles»). El caso de las Guías de Banxico, pantalla por pantalla: cinco pantallas del
// camino principal y cuatro recortes de cuando algo cambia. Mismo lenguaje que las portadas ilustradas
// (src/ilustraciones.mjs): papeles planos, el teléfono que se sale del borde y el talón del comprobante.
//
// Reglas:
//   · Baja fidelidad con palabras de verdad: importa qué aparece, en qué orden y con qué texto. El diseño visual viene después.
//   · El color dice procedencia y nunca va solo: verde (pine) si lo pide la norma, cobre (copper) si lo decidí yo, azul
//     (slate) si es un resultado confirmado. Cada zona lleva su número y su nota dice «Norma» o «Decisión mía». La clase de
//     cada zona sale de su nota, así el color del boceto y la etiqueta no pueden contradecirse.
//   · Lo que lleva «Norma» se leyó en el texto oficial de las Guías v1.1 (GUIAS_PDF) el 23 de diciembre de 2026, con su página.
//   · Cada pantalla es una imagen con descripción (role="img"); lo que explica va en texto al lado. Los mensajes de la app
//     se escriben una vez y entran igual al dibujo y a su descripción: quien no lo ve lee las mismas palabras.
//   · Datos ficticios: «Papelería Ejemplo» y «Banco Ejemplo» no se confunden con nadie real. Cuentas siempre enmascaradas.
//     En inglés los montos llevan MXN.
//   · Nada se mueve. Sin estilos en línea (la política de contenido no los deja).

/** Texto oficial de las Guías v1.1 (28 de agosto de 2026) en el sitio de Banco de México. */
export const GUIAS_PDF = 'https://www.banxico.org.mx/marco-normativo/normativa-emitida-por-el-banco-de-mexico/circular-14-2017/%7BFBF220A3-C5B8-268A-C57B-A00CD109BA63%7D.pdf';

const icono = (d, clase = '') => `<svg${clase ? ` class="${clase}"` : ''} viewBox="0 0 24 24" focusable="false"><path d="${d}"/></svg>`;
const PALOMITA = `<span class="bo-ok">${icono('M6 12.5l4 4 8-9')}</span>`;
const TACHE = `<span class="bo-ok no">${icono('M7 7l10 10M17 7L7 17')}</span>`;
const QR = icono('M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14v2M14 20v-1M17 17h3M20 14v0M17 20h3', 'bo-ico');
const LISTA = icono('M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1', 'bo-ico');
const CONTACTO = icono('M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 4-6 8-6s8 2 8 6', 'bo-ico');

const contenido = (i) => {
  const t = (es, en) => (i === 'en' ? en : es);
  const es = (texto) => (i === 'en' ? `<span lang="es-MX">${texto}</span>` : texto);
  const TRANSF = t('«Transferencias»', '“<span lang="es-MX">Transferencias</span>”');
  const PODRA = t('«podrá»', '“<span lang="es-MX">podrá</span>”, may');
  const PAPELERIA = es('Papelería Ejemplo');
  const BANCO = es('Banco Ejemplo');
  const AGREGADOR = t('Agregador', 'Aggregator');
  const CONCEPTO = t('Material de oficina', 'Office supplies');
  const fuente = (es1, en1) => t(`Guías v1.1, ${es1}`, `Guidelines v1.1, ${en1}`);

  // Montos: $1,250.00 en español; $1,250.00 MXN en inglés. `mx` es texto (descripciones); `cifra` y `grande`, dibujo.
  const mx = (n) => t(`$${n}`, `$${n} MXN`);
  const cifra = (n) => `<span class="bo-cta">${mx(n)}</span>`;
  const grande = (n) => `$${n}${t('', ' <small>MXN</small>')}`;

  // Piezas del boceto
  const cta = (n) => `<span class="bo-cta">•••• ${n}</span>`;
  const k = (texto) => `<span class="bo-k">${texto}</span>`;
  const campo = (texto, clase = '') => `<span class="bo-campo${clase}">${texto}</span>`;
  const boton = (texto, clase = '') => `<span class="bo-btn${clase}">${texto}</span>`;
  const continuar = boton(t('Continuar', 'Continue'), ' pri');
  const fila = (rotulo, v, extra = '') => `<span class="bo-fila"><span class="k">${rotulo}</span><span class="v">${v}</span>${extra}</span>`;
  const corregir = `<span class="a">${t('Corregir', 'Edit')}</span>`;
  const estado = (texto) => `<span class="bo-estado">${texto}</span>`;
  const mensaje = ([titulo, texto]) => `<b>${titulo}</b><span>${texto}</span>`;

  // Mensajes de la app: [título, texto]. Los mismos en el dibujo y en su descripción.
  const ENVIADA = t('¡Transferencia enviada!', 'Transfer sent!');
  const RECHAZADA = t('Transferencia rechazada', 'Transfer rejected');
  const FECHA = t('14 de diciembre de 2026 · 15:24:08', 'December 14, 2026 · 15:24:08');
  const AVISO = [t('Nombre sin validar', 'Name not validated'),
    t('Tú escribiste el nombre y no comprobamos de quién es la cuenta. Si la cuenta está mal, el dinero llega a otra persona: revisa que termine en 4417.',
      'You typed the name and we haven’t checked whose account it is. If the account is wrong, the money goes to someone else: check that it ends in 4417.')];
  const SIN_DIMO = [t('Ese celular no está registrado en Dimo', 'That mobile number isn’t registered with Dimo'),
    t('Esta transferencia termina aquí.', 'This transfer ends here.')];
  const PIDE_CLABE = t('Pídele su CLABE a quien le vas a pagar.', 'Ask the person you’re paying for their CLABE.');
  const OTRA_CLABE = t('Empezar otra con CLABE', 'Start another with CLABE');
  const BANCO_CAIDO = [t('Banco Ejemplo no está disponible en este momento', 'Banco Ejemplo isn’t available right now'),
    t('No salió dinero de tu cuenta. Intenta de nuevo más tarde.', 'No money left your account. Try again later.')];
  const CEP_PENDIENTE = [t('Tu CEP todavía no está listo', 'Your CEP isn’t ready yet'),
    t('El dinero ya salió. Cuando Banco Ejemplo confirme el depósito, podrás descargarlo aquí o en Movimientos.',
      'The money has already left. Once Banco Ejemplo confirms the deposit, you can download it here or in Activity.')];
  const dicho = ([titulo, texto]) => t(`«${titulo}. ${texto}»`, `“${titulo}. ${texto}”`);
  const conBanco = ([titulo, texto]) => [titulo, texto].map((x) => x.replace('Banco Ejemplo', BANCO));

  /** Camino principal. `pantalla` recibe z(n, html): la zona que explica la nota n. */
  const PASOS = [
    {
      titulo: t('1. Inicio', '1. Start'), paso: 1, nav: es('Comercio Unicuenta'),
      frase: t('La dueña de un comercio ficticio, «Comercio Unicuenta», abre la app de su agregador bancario, ve cuánto tiene y toca «Transferencias».', `The owner of a fictional shop, “${es('Comercio Unicuenta')}”, opens their bank aggregator’s app, sees how much they have and taps ${TRANSF}.`),
      alt: t(`Boceto de la pantalla principal: saldo disponible de ${mx('31,409.11')}, botón Transferencias, botón Cobrar con QR con su ícono y botón Movimientos.`,
        `Wireframe of the main screen: an available balance of ${mx('31,409.11')}, the Transferencias (Transfers) button, a Collect with QR button with its icon and an Activity button.`),
      pantalla: (z) => `
        ${z(1, `${k(t('Saldo disponible', 'Available balance'))}<span class="bo-monto">${grande('31,409.11')}</span>${k(`${t('Cuenta', 'Account')} •••• 9038`)}`)}
        ${z(2, boton(es('Transferencias'), ' pri'))}
        ${z(3, boton(`${QR}${t('Cobrar con QR', 'Collect with QR')}`, ' con-icono'))}
        ${boton(t('Movimientos', 'Activity'))}`,
      notas: [
        ['mia', t('El saldo va primero, porque decidir una transferencia empieza por saber cuánto hay. Y solo un botón lleva a transferir: tener varios ayuda a quien ya conoce la app y estorba a quien no. Las Guías no exigen ninguna de las dos cosas.', 'The balance comes first, because deciding on a transfer starts with knowing how much there is. And only one button leads to transferring: having several helps people who already know the app and gets in the way of people who don’t. The Guidelines require neither.'), t('Control percibido, Ajzen; COGA, W3C', 'Perceived control, Ajzen; COGA, W3C')],
        ['norma', t('El botón dice «Transferencias», está a la vista sin desplazar y siempre en el mismo lugar. Si lo toca antes de iniciar sesión, primero se autentica y llega directo a elegir a quién le paga.', `The button reads ${TRANSF} (Transfers), is visible without scrolling and is always in the same place. If they tap it before signing in, they authenticate first and go straight to choosing who to pay.`), fuente('pp. 8, 10 y 19', 'pp. 8, 10 and 19')],
        ['norma', t('Genera el QR de su cuenta para recibir transferencias. Es lo que agregó la versión 1.1.', 'It generates their account’s QR code to receive transfers. This is what version 1.1 added.'), fuente('pp. 12, 20 y 57', 'pp. 12, 20 and 57')],
      ],
    },
    {
      titulo: t('2. Captura: a quién', '2. Entry: to whom'), paso: 2, nav: t('¿A quién?', 'To whom?'),
      frase: t('Elige a quién le va a pagar, con lo menos posible por teclear.', 'They choose who to pay, with as little typing as possible.'),
      alt: t('Boceto de la captura del beneficiario: la cuenta origen ya puesta, dos beneficiarios guardados con un botón para verlos todos, y un campo para escribir la CLABE, la tarjeta o el celular de alguien nuevo, con botones para usar los contactos o leer un QR. La CLABE escrita termina en 4417, la institución aparece sola y la persona escribe el nombre para guardarlo.',
        'Wireframe of the recipient entry: the source account already filled in, two saved recipients with a button to see them all, and a field to type someone new’s CLABE, card or mobile number, with buttons to use contacts or scan a QR code. The CLABE typed ends in 4417, the institution appears on its own and the person types the name to save them.'),
      pantalla: (z) => `
        ${z(1, fila(t('Desde', 'From'), `${AGREGADOR} ${cta(9038)}`))}
        ${z(2, `<span class="bo-dos sueltos">${k(t('Guardados', 'Saved'))}<span class="bo-ver">${LISTA}${t('Ver todos', 'See all')}</span></span>
          <span class="bo-persona"><i>R</i><span>${t('Renta del local', 'Rent')}</span><span class="k">•••• 5521</span></span>
          <span class="bo-persona"><i>${t('P', 'C')}</i><span>${t('Proveedor de café', 'Coffee supplier')}</span><span class="k">•••• 3086</span></span>
          ${k(t('O escribe CLABE, tarjeta o celular', 'Or type a CLABE, card or mobile'))}
          ${campo('CLABE •••• 4417', ' activo')}
          <span class="bo-dos">${boton(`${CONTACTO}${t('Contactos', 'Contacts')}`, ' chico con-icono')}${boton(`${QR}${t('Leer QR', 'Scan QR')}`, ' chico con-icono')}</span>`)}
        ${z(3, fila(t('Institución', 'Institution'), BANCO))}
        ${z(4, `${k(t('Nombre, para guardarlo', 'Name, to save them'))}${campo(PAPELERIA)}`)}
        ${continuar}`,
      notas: [
        ['norma', t('La cuenta origen se pone sola, porque solo hay una.', 'The source account fills itself in, because there’s only one.'), fuente('p. 20', 'p. 20')],
        ['norma', t('Cuatro maneras de elegir a quién: guardados, teclear, contactos o QR. Al teclear, acepta CLABE, tarjeta o celular.', 'Four ways to choose the recipient: saved, typed, contacts or QR. When typing, it accepts a CLABE, card or mobile number.'), fuente('pp. 12 y 21', 'pp. 12 and 21')],
        ['norma', t('Con la CLABE, la app muestra la institución: la persona no tiene que escribirla.', 'With the CLABE, the app shows the institution: the person doesn’t have to type it.'), fuente('p. 12', 'p. 12')],
        ['mia', t('El nombre se pide solo para guardar a alguien nuevo y reconocerlo la próxima vez. Las Guías no piden capturarlo en este paso.', 'The name is asked for only to save someone new and recognize them next time. The Guidelines don’t ask for it at this step.')],
      ],
    },
    {
      titulo: t('2. Captura: cuánto', '2. Entry: how much'), paso: 2, nav: t('¿Cuánto?', 'How much?'),
      frase: t('Escribe el monto con su saldo a la vista.', 'They type the amount with their balance in view.'),
      alt: t(`Boceto de la captura del monto: para Papelería Ejemplo, monto de ${mx('1,250.00')} con ${mx('31,409.11')} disponibles, concepto Material de oficina y referencia 141226, ambos opcionales, y botón Continuar.`,
        `Wireframe of the amount entry: to Papelería Ejemplo, an amount of ${mx('1,250.00')} with ${mx('31,409.11')} available, the payment description Office supplies and the reference 141226, both optional, and a Continue button.`),
      pantalla: (z) => `
        <span class="bo-persona"><i>P</i><span>${PAPELERIA}</span><span class="k">•••• 4417</span></span>
        ${z(1, `${k(t('Monto', 'Amount'))}${campo(grande('1,250.00'), ' activo bo-monto')}${k(`${t('Disponible', 'Available')} ${mx('31,409.11')}`)}`)}
        ${z(2, `${k(t('Concepto (opcional)', 'Description (optional)'))}${campo(CONCEPTO)}
          ${k(t('Referencia (opcional)', 'Reference (optional)'))}${campo('141226')}`)}
        ${continuar}`,
      notas: [
        ['norma', t('El saldo disponible se ve mientras escribe el monto.', 'The available balance is visible while they type the amount.'), fuente('p. 21', 'p. 21')],
        ['norma', t('Concepto y referencia siempre se ofrecen. Si quedan vacíos, la app puede completarlos.', 'Description and reference are always offered. If they’re left empty, the app may fill them in.'), fuente('pp. 21 y 22', 'pp. 21 and 22')],
      ],
    },
    {
      titulo: t('3. Revisión', '3. Review'), paso: 3, nav: t('Revisa', 'Review'),
      frase: t('Lo ve todo junto antes de que salga el dinero.', 'They see everything together before the money leaves.'),
      alt: t(`Boceto de la revisión con siete datos: monto ${mx('1,250.00')}, beneficiario Papelería Ejemplo, cuenta CLABE terminación 4417, institución Banco Ejemplo, referencia 141226, concepto Material de oficina y desde Agregador terminación 9038. Se pueden corregir monto, beneficiario, cuenta, referencia y concepto. Un aviso dice: ${dicho(AVISO)} Botones Autorizar envío y Cancelar.`,
        `Wireframe of the review with seven details: amount ${mx('1,250.00')}, recipient Papelería Ejemplo, account CLABE ending in 4417, institution Banco Ejemplo, reference 141226, description Office supplies and from Aggregator ending in 9038. Amount, recipient, account, reference and description can be edited. A warning says: ${dicho(AVISO)} Authorize transfer and Cancel buttons.`),
      pantalla: (z) => `
        ${z(1, `${fila(t('Monto', 'Amount'), `<b>${cifra('1,250.00')}</b>`, corregir)}
          ${fila(t('Beneficiario', 'Recipient'), PAPELERIA, corregir)}
          ${fila(t('Cuenta', 'Account'), `CLABE ${cta(4417)}`, corregir)}
          ${fila(t('Institución', 'Institution'), BANCO)}
          ${fila(t('Referencia', 'Reference'), '141226', corregir)}
          ${fila(t('Concepto', 'Description'), CONCEPTO, corregir)}
          ${fila(t('Desde', 'From'), `${AGREGADOR} ${cta(9038)}`)}`)}
        ${z(2, mensaje(AVISO))}
        ${z(3, `${boton(t('Autorizar envío', 'Authorize transfer'), ' pri')}${boton(t('Cancelar', 'Cancel'))}`)}`,
      notas: [
        ['norma', t('Los siete datos, con los rótulos de las Guías. Lo que escribió se corrige aquí mismo, sin empezar de nuevo. La CLABE va recortada por convención de este caso; en la revisión, las Guías no piden recortarla.', 'The seven details, with the Guidelines’ labels. Anything they typed is corrected right here, without starting over. The CLABE is shortened by this case study’s convention; for the review, the Guidelines don’t ask for that.'), fuente('pp. 14, 25 y 26', 'pp. 14, 25 and 26')],
        ['mia', t(`El aviso completo aparece únicamente con un beneficiario nuevo. Las Guías lo permiten (${PODRA}), no lo exigen: repetirlo en cada revisión lo volvería ruido.`, `The full warning appears only for a new recipient. The Guidelines allow it (${PODRA}) but don’t require it: repeating it on every review would turn it into noise.`), fuente('p. 25', 'p. 25')],
        ['norma', t('Un botón para continuar y otro para cancelar.', 'One button to continue and another to cancel.'), fuente('p. 26', 'p. 26')],
      ],
      sistema: t('Antes de enviar, el sistema valida saldo, límites y seguridad, y pide el factor de autenticación.', 'Before sending, the system validates balance, limits and security, and asks for the authentication factor.'),
    },
    {
      titulo: t('4. Notificación', '4. Notification'), paso: 4, nav: t('Resultado', 'Outcome'),
      frase: t('Sabe qué pasó con su dinero y se queda con el comprobante.', 'They know what happened to their money and keep the receipt.'),
      alt: t(`Boceto del resultado con forma de comprobante: «${ENVIADA}», monto de ${mx('1,250.00')} como dato más grande, 14 de diciembre de 2026 a las 15:24:08 y concepto Material de oficina. Quién envía: cuenta Agregador terminación 9038. Quién recibe: beneficiario con el nombre enmascarado, cuenta CLABE terminación 4417 y participante Banco Ejemplo. Referencia numérica, clave de rastreo y folio 000671. Botones Descargar CEP y Compartir comprobante.`,
        `Wireframe of the outcome shaped like a receipt: “${ENVIADA}”, the amount of ${mx('1,250.00')} as the largest detail, December 14, 2026 at 15:24:08 and the description Office supplies. Sender: account Aggregator ending in 9038. Receiver: recipient with a masked name, account CLABE ending in 4417 and participant Banco Ejemplo. Numeric reference, tracking key and confirmation number 000671. Download CEP and Share receipt buttons.`),
      pantalla: (z) => `
        ${PALOMITA}
        ${estado(ENVIADA)}
        ${z(1, `${k(t('Monto', 'Amount'))}<span class="bo-monto">${grande('1,250.00')}</span>${k(FECHA)}`, 'centro')}
        <span class="bo-corte"></span>
        ${z(2, `${fila(t('Concepto del pago', 'Payment description'), CONCEPTO)}
          <span class="bo-grupo">${t('Quién envía', 'Sender')}</span>
          ${fila(t('Cuenta', 'Account'), `${AGREGADOR} ${cta(9038)}`)}
          <span class="bo-grupo">${t('Quién recibe', 'Receiver')}</span>
          ${fila(t('Beneficiario', 'Recipient'), 'Pap•••••• Eje••••')}
          ${fila(t('Cuenta', 'Account'), `CLABE ${cta(4417)}`)}
          ${fila(t('Participante', 'Participant'), BANCO)}
          <span class="bo-grupo">${t('Para rastrearla', 'To trace it')}</span>
          ${fila(t('Referencia numérica', 'Numeric reference'), '141226')}
          ${fila(t('Clave de rastreo', 'Tracking key'), '<span class="bo-clave">AB2026121400671</span>')}
          ${fila(t('Folio', 'Confirmation number'), '<b>000671</b>')}`)}
        ${z(3, `${boton(t('Descargar CEP', 'Download CEP'))}${boton(t('Compartir comprobante', 'Share receipt'))}`)}`,
      notas: [
        ['norma', t('El monto es el dato más visible, con la fecha y la hora del envío.', 'The amount is the most visible detail, with the date and time it was sent.'), fuente('p. 28', 'p. 28')],
        ['norma', t('Los datos del envío, con los rótulos de las Guías y el nombre enmascarado. El folio aparece en todos los resultados, no solo cuando sale bien.', 'The transfer details, with the Guidelines’ labels and the name masked. The confirmation number appears in every outcome, not only when it goes well.'), fuente('pp. 15, 28 y 29', 'pp. 15, 28 and 29')],
        ['norma', t('Puede descargar el CEP, el comprobante de Banco de México, y compartir el de la app, que detalla cómo se autorizó la transferencia.', `They can download the CEP, <span lang="es-MX">Banco de México</span>’s receipt, and share the app’s own, which details how the transfer was authorized.`), fuente('p. 29', 'p. 29')],
      ],
    },
  ];

  /** Cuando algo cambia: un recorte de la pantalla, con sus notas. */
  const VARIANTES = [
    {
      titulo: t('El celular del beneficiario no está en Dimo', 'The recipient’s mobile number isn’t in Dimo'),
      alt: t(`Recorte de la captura del beneficiario: escribió un celular terminación 3310 y la app responde ${dicho(SIN_DIMO)} Abajo dice «${PIDE_CLABE}», con un botón: ${OTRA_CLABE}.`,
        `Detail of the recipient entry: they typed a mobile number ending in 3310 and the app answers ${dicho(SIN_DIMO)} Below it says “${PIDE_CLABE}”, with a button: ${OTRA_CLABE}.`),
      pantalla: (z) => `
        ${z(1, `${k(t('Celular', 'Mobile number'))}${campo('•••• 3310')}${mensaje(SIN_DIMO)}`)}
        ${z(2, `<span>${PIDE_CLABE}</span>${boton(OTRA_CLABE)}`)}`,
      notas: [
        ['norma', t('Dimo permite transferir con el celular de quien recibe. Si el número no pasa la validación, la app lo avisa; sin datos del beneficiario, «el flujo debe terminar».', 'Dimo lets people transfer to a mobile number. If the number fails validation, the app says so; without the recipient’s details, “<span lang="es-MX">el flujo debe terminar</span>” (the flow must end).'), fuente('pp. 13, 22 y 33', 'pp. 13, 22 and 33')],
        ['mia', t('Ahí mismo ofrece empezar otra con CLABE, para no dejar a la persona sin salida.', 'It offers to start another one with CLABE right there, so the person isn’t left at a dead end.')],
      ],
    },
    {
      titulo: t('El beneficiario ya está guardado', 'The recipient is already saved'),
      alt: t('Recorte de la revisión: junto a Papelería Ejemplo hay una marca pequeña que dice «nombre sin validar», sin el aviso completo.',
        'Detail of the review screen: next to Papelería Ejemplo there’s a small marker that reads “name not validated”, without the full warning.'),
      pantalla: (z) => `
        ${fila(t('Monto', 'Amount'), `<b>${cifra('1,250.00')}</b>`, corregir)}
        ${z(1, fila(t('Beneficiario', 'Recipient'), `${PAPELERIA} <span class="bo-marca">${t('nombre sin validar', 'name not validated')}</span>`))}
        ${fila(t('Cuenta', 'Account'), `CLABE ${cta(4417)}`, corregir)}
        ${fila(t('Institución', 'Institution'), BANCO)}`,
      notas: [
        ['mia', t('El aviso completo ya cumplió la primera vez. En las siguientes basta una marca discreta.', 'The full warning already did its job the first time. After that, a discreet marker is enough.')],
      ],
    },
    {
      titulo: t('La transferencia se rechaza', 'The transfer is rejected'),
      alt: t(`Recorte del resultado: «${RECHAZADA}». El mensaje dice ${dicho(BANCO_CAIDO)} Folio 000672.`,
        `Detail of the outcome: “${RECHAZADA}”. The message says ${dicho(BANCO_CAIDO)} Confirmation number 000672.`),
      pantalla: (z) => `
        ${TACHE}
        ${estado(RECHAZADA)}
        ${z(1, `${mensaje(conBanco(BANCO_CAIDO))}${fila(t('Folio', 'Confirmation number'), '<b>000672</b>')}`)}`,
      notas: [
        ['norma', t('El mensaje dice qué ocurrió, con precisión, y el folio sigue a la vista.', 'The message says precisely what happened, and the confirmation number stays in view.'), fuente('pp. 16 y 28', 'pp. 16 and 28')],
      ],
    },
    {
      titulo: t('El CEP todavía no existe', 'The CEP doesn’t exist yet'),
      alt: t(`Recorte del resultado: «${ENVIADA}», folio 000671 y Descargar CEP en su lugar, todavía sin activar. Un texto dice ${dicho(CEP_PENDIENTE)}`,
        `Detail of the outcome: “${ENVIADA}”, confirmation number 000671 and Download CEP in its place, not active yet. A text says ${dicho(CEP_PENDIENTE)}`),
      pantalla: (z) => `
        ${PALOMITA}
        ${estado(ENVIADA)}
        ${z(1, `${fila(t('Folio', 'Confirmation number'), '<b>000671</b>')}${boton(t('Descargar CEP', 'Download CEP'), ' espera')}`)}
        ${z(2, mensaje(conBanco(CEP_PENDIENTE)))}`,
      notas: [
        ['norma', t('El vínculo al CEP se queda en su lugar: las Guías lo piden en toda transferencia enviada a otra institución.', 'The CEP link stays in its place: the Guidelines require it in every transfer sent to another institution.'), fuente('pp. 28 y 29', 'pp. 28 and 29')],
        ['mia', t('El vínculo queda inactivo hasta que exista el CEP. El texto dice qué falta y dónde encontrarlo después, en lugar de dejar un vínculo que falla.', 'The link stays inactive until the CEP exists. The text says what’s missing and where to find it later, instead of leaving a link that fails.')],
      ],
    },
  ];
  return { PASOS, VARIANTES, t };
};

/**
 * El capítulo completo, sin su <section> ni su título.
 * @param {'es'|'en'} i idioma
 * @param {(tag: 'norma'|'mia') => string} etiqueta la etiqueta «Norma» o «Decisión mía» del caso
 */
export function propuesta(i, etiqueta) {
  const { PASOS, VARIANTES, t } = contenido(i);
  /** Dibuja la pantalla y comprueba que cada nota tenga su zona, y cada zona su nota. */
  const pantalla = (x) => {
    const usadas = new Set();
    const zona = (n, html, clase = '') => {
      const nota = x.notas[n - 1];
      if (!nota) throw new Error(`Propuesta en bocetos: «${x.titulo}» usa la nota ${n}, que no existe (src/partials/propuesta.mjs)`);
      usadas.add(n);
      return `<span class="bo-z ${nota[0]}${clase ? ` ${clase}` : ''}"><span class="pin ${nota[0]}" aria-hidden="true">${n}</span>${html}</span>`;
    };
    const html = x.pantalla(zona).trim();
    if (usadas.size !== x.notas.length) throw new Error(`Propuesta en bocetos: «${x.titulo}» tiene notas sin zona en el dibujo (src/partials/propuesta.mjs)`);
    return html;
  };
  const notas = (x) => `<ol class="annots">
          ${x.notas.map(([tag, texto, f], n) => `<li><span aria-hidden="true" class="an-n ${tag}">${n + 1}</span><div>${etiqueta(tag)}${texto}${f ? `<small>${f}</small>` : ''}</div></li>`).join('\n          ')}
        </ol>`;
  const paso = (p) => `<li class="bo-paso">
      <div class="bo-cab">
        <h3 class="h3c">${p.titulo}</h3>
        <p class="bo-frase">${p.frase}</p>
      </div>
      <div class="bo-lam">
        <div class="bo-tel" role="img" aria-label="${p.alt}">
          <span class="bo-isla"></span>
          <span class="bo-nav"><b>${p.nav}</b><span>${t(`${p.paso} de 4`, `${p.paso} of 4`)}</span></span>
          ${pantalla(p)}
        </div>
      </div>
      <div class="bo-txt">
        ${notas(p)}${p.sistema ? `\n        <p class="bo-sis">${p.sistema}</p>` : ''}
      </div>
    </li>`;
  const variante = (v) => `<li class="bo-var">
      <h4>${v.titulo}</h4>
      <div class="bo-lam">
        <div class="bo-tel recorte" role="img" aria-label="${v.alt}">
          ${pantalla(v)}
        </div>
      </div>
      ${notas(v)}
    </li>`;
  return `<ol class="bo-pasos" aria-label="${t('La transferencia, pantalla por pantalla', 'The transfer, screen by screen')}">
    ${PASOS.map(paso).join('\n    ')}
  </ol>
  <h3 class="h3b bo-h">${t('Cuando algo cambia en el camino', 'When something changes along the way')}</h3>
  <p class="cap-p">${t('Cuatro momentos que salen del camino principal y lo que la persona ve en cada uno. El color dice de dónde sale cada parte, no si salió bien o mal.', 'Four moments that leave the main path, and what the person sees in each one. The color says where each part comes from, not whether it went well.')}</p>
  <ul class="bo-vars">
    ${VARIANTES.map(variante).join('\n    ')}
  </ul>`;
}
