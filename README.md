# andrescabreraux.com

Sitio personal de Andrés Cabrera, Product Designer en pagos y servicios financieros: portfolio, notas, CV en español y Resume en inglés.

Es también uno de los casos del portfolio, «Este sitio»: la evidencia técnica de cómo construyo un producto de punta a punta, con IA como copiloto y con cada cambio revisado y aprobado por mí.

## Cómo está hecho

- **Generador estático propio** en Node 22, sin dependencias en tiempo de ejecución. El HTML se arma en `src/` y se publica desde `dist/`.
- **Sistema de diseño «Comprobante»**: los tokens viven en `design/tokens.json` y `npm run tokens` genera `styles/tokens.css`. Los componentes están en `styles/comprobante.css`.
- **Modo claro y oscuro** en todo el sitio: sigue al sistema y se puede fijar en «Apariencia», al pie de cada página. La hoja del CV siempre es papel claro, como un PDF.
- **Tipografías propias** (Newsreader, Archivo e IBM Plex Mono, licencia SIL OFL 1.1) en `public/fonts/`.
- **JavaScript propio y opcional**: sin él, el sitio funciona completo. Todo vive en `src/js/sitio.js`, menos la apariencia elegida, que `src/js/tema.js` aplica antes que nada: si llega después de `<meta name="color-scheme">`, la barra de gestos de Android parpadea en gris oscuro al cambiar de página cuando el teléfono está en oscuro y el sitio en «Claro».
- **Respuesta al toque**: sin el cuadro azul de Chrome, cada botón y enlace responde con su propio estado `:active`. Un `:active` no debe cambiar `opacity` ni estrenar un `transform`: con el dedo no se vería (ver «Respuesta al toque» en `styles/site.css`). La verificación toca de verdad cada tipo de control.
- **Buscar y Preguntas en celular**: las dos ventanas suben desde abajo a pantalla completa (la «hoja» de `styles/site.css`); con «reducir movimiento» aparecen al instante.
- **Buscador con sugerencias**: `src/busqueda.mjs` arma al compilar un índice JSON (con huella, en `assets/`) a partir de las secciones de cada página. El navegador lo pide la primera vez que alguien abre el buscador (botón «Buscar» o tecla `/`, que se puede apagar). No le importan acentos ni mayúsculas, tolera un error de dedo y sigue el patrón combobox de WAI-ARIA. Las búsquedas sugeridas viven en `SUGERIDAS`; la verificación falla si alguna no encuentra nada. Sin JavaScript, «Buscar» lleva a `/buscar/`, un mapa con todas las páginas y sus secciones.
- **«¿Qué te trae por aquí?»** en la portada: tres públicos (Contratación, Consultoría de producto y Mentoría). Cada uno lleva su ícono, quiénes son, un enlace principal y uno secundario, y tres datos con su etiqueta; en celular los datos se despliegan con una flecha y empiezan cerrados (`<details>` nativo, funciona sin JavaScript). La verificación revisa los tres datos de cada público (12 palabras o menos), que el despliegue anuncie su nombre y su estado, que cada enlace mida al menos 24 px de alto y que no vuelva el tiempo de lectura (Andrés lo quitó el 12 de diciembre de 2026 por ambiguo). `src/lectura.mjs` ya no tiene marcas que llenar; se retira en una limpieza aparte.
- **«Lo que hago»** en la portada: tres pilares, cada uno con sus métodos y herramientas en chips. En celular (560 px o menos) cada grupo muestra una fila y una flecha que despliega los demás. Qué chips se ven primero, y en qué orden, lo dice `celular` en `PILARES` (`src/pages/inicio.mjs`), en español; en inglés salen los mismos. Si no caben todos en la fila, los últimos quedan bajo la flecha. En escritorio, al imprimir y sin JavaScript se ven todos, y quien llega desde el buscador del sitio (`#h-hago`) los encuentra abiertos. Límite conocido: «Buscar en la página» del navegador no encuentra un chip plegado. Lo revisa `scripts/verify-chips.mjs`.
- **Preguntas rápidas**: respuestas fijas sobre el perfil de Andrés, por público (los mismos tres de la portada, que juntan los temas del banco en `PERFILES`). No es IA: el banco vive en `src/asistente.mjs` (preguntas, claves y la sección que respalda cada respuesta) y el navegador lo recorre con una cascada de reglas (fuera de alcance → sobre el asistente → no publicado → preguntas del banco, donde las del público elegido suman 2 puntos → secciones del buscador → LinkedIn). Lo que se escribe no se envía ni se guarda. Un tema o una respuesta con `requiere` no se publica mientras su marca `data-pendiente` exista, y un público sin preguntas publicadas no aparece. Se abre desde el pie y desde «¿Qué te trae por aquí?»; sin JavaScript, `/preguntas/` tiene todas las respuestas. En inglés (`/en/questions/`) es el mismo banco: `BANCO_EN`, `REGLAS_EN` y `V_EN` traen solo el texto, y una pregunta sin traducción detiene el build; si la sección que respalda una respuesta aún no está en inglés, el enlace lleva al español y lo dice («(in Spanish)»). `scripts/verify-preguntas.mjs` revisa que cada cifra aparezca en la sección que la respalda (fuera de lo pendiente), los enlaces, el teclado y la accesibilidad de la conversación.

- **Dos idiomas**: el español vive en las rutas de siempre y el inglés bajo `/en/`. Los pares están en `PARES` (`src/i18n.mjs`); cada página traducida declara su par con `hreflang` y el selector del encabezado («English» / «Español») lleva a él. El sitio lee el idioma del navegador y **ofrece** el otro en una línea, sin redirigir por suposición (Google lo desaconseja y Googlebot rastrea sin idioma). Cuando la persona elige, el navegador lo guarda y cada entrada desde fuera abre en ese idioma; dentro del sitio mandan los enlaces. Desde una página en inglés, `enlace()` y `destino()` llevan a la traducción si existe y, si no, al español con el aviso «(in Spanish)». Los textos van lado a lado en el mismo archivo, `t('español', 'English')`, y los vocabularios cerrados (mapa, casos) tienen su diccionario: un texto sin traducción detiene el build. Cada idioma tiene su índice de búsqueda y su página (`/buscar/`, `/en/search/`). `scripts/verify-idiomas.mjs` revisa `lang`, pares de ida y vuelta, el selector, los avisos «(in Spanish)», que no quede español suelto en inglés, que las cifras de cada par coincidan, que cada par tenga las mismas secciones con los mismos bloques (títulos, párrafos, viñetas, preguntas) y el comportamiento del aviso. Regla de Andrés: todo cambio en español va con su espejo en inglés, y la portada es la verdad: si cambia la lógica de un contenido ahí, las demás páginas lo reflejan. **Cambiar de idioma a media página** abre la otra versión en la misma sección y el mismo punto de lectura, no arriba (`src/js/sitio.js`, bloque 8): el selector lleva el ancla de la sección que está bajo el encabezado (sirve en pestaña nueva y para lectores de pantalla, que empiezan a leer ahí) y la fracción ya leída viaja unos segundos en `sessionStorage`; dentro de una sección larga se afina bloque por bloque (título, párrafo, viñeta), que el espejo de cada par garantiza en el mismo orden; la página nueva llega de golpe, sin animación. Por eso cada sección o título con id debe existir en su par con el mismo id; si solo existe en un idioma lleva `data-sin-par` (Notas de la portada), y si cambia de nombre, `data-ancla-par` con el del otro idioma (CV ↔ Resume, puesto por puesto). La verificación falla si una sección no tiene a dónde llevar y prueba el cambio de ida y vuelta en escritorio y celular, con ratón y con teclado.

## Comandos

```sh
npm ci                 # dependencias exactas (solo para verificar)
npm run build          # genera dist/
npm run serve          # http://localhost:4173, con las cabeceras que de verdad envía el hosting (ver «Seguridad»)
npm run verify         # accesibilidad, consola, enlaces, seguridad y reglas de contenido
npm run verify:release # además falla si queda alguna marca de borrador
npm run compartir      # dibuja las imágenes para compartir (public/compartir/) cuando cambia el texto de una tarjeta
```

La verificación abre cada página en Chromium en cuatro combinaciones (escritorio y celular, claro y oscuro) y corre axe-core contra WCAG 2.1 A y AA. Para usar un Chromium ya instalado: `CHROMIUM_PATH=/ruta/al/chrome npm run verify`.

### Secciones con rótulo al margen

El título de cada sección `.sec` acompaña mientras la recorres: en celular se queda fijo bajo el encabezado (solo el título) y en escritorio en su columna al margen; el de la siguiente lo reemplaza. Bajo 480 px de alto nada se fija. Para que funcione, cada sección tiene dos partes:

```html
<section aria-labelledby="h-x" class="sec" id="x">
  <hgroup class="sec-cab"><h2 class="sec-label" id="h-x">Título</h2><p class="sec-bajada">Bajada opcional.</p></hgroup>
  <div>…todo el contenido en un solo bloque…</div>
</section>
```

Si hay algo que saber antes de leer la sección, va al final de la cabecera como nota, separada por una línea y con un ícono: `<p class="sec-nota">${svgIcono('candado', 'sec-nota-ico')}<span>…</span></p>`. Hoy solo la usa «Proyectos destacados».

`npm run verify` revisa esa forma, que el título se quede a la vista y ceda su lugar, que ocupe un renglón en celular y que nada fijo tape el elemento con foco al recorrer la página con Tab y Mayús+Tab (WCAG 2.4.11).

### Vista previa al compartir

Lo que ven LinkedIn, WhatsApp, X, Slack o Facebook al pegar un enlace sale de `src/compartir.mjs` y de la descripción de cada página. Cada página lleva Open Graph completo (título, descripción, dirección canónica, idioma y su alterno, nombre del sitio, imagen con texto alternativo) y la tarjeta grande de X.

- **Imagen de 1200 × 630 px** con el sistema «Comprobante» (el arte de su Portada). La portada y las páginas sin tarjeta propia usan la tarjeta general de su idioma; cada caso con página y cada nota llevan la suya con su título.
- **Huella en el nombre**: `general-es.c07f8eb9ac.png`. Si cambia el texto o el diseño de una tarjeta, la página apunta a un archivo nuevo y `npm run verify` falla hasta que corres `npm run compartir`. El nombre nuevo también obliga a LinkedIn y WhatsApp a pedir la imagen otra vez (guardan la anterior por días).
- **La portada es la verdad**: la tarjeta general y la descripción de la portada toman la frase del hero, y verify compara el título para compartir con el titular del hero.

`scripts/verify-compartir.mjs` revisa en cada página: descripción de 160 caracteres o menos, título para compartir de 75 o menos, `og:url` igual a la canónica, imagen PNG de 1200 × 630 px y menos de 300 KB (WhatsApp no muestra imágenes pesadas), texto alternativo, y que los metadatos tampoco digan «Product Engineer», «ingeniero» ni «fintech».

### Posicionamiento en Google

- **Indexación** (Andrés eligió esperar a cerrar las marcas): mientras alguna página tenga una marca de borrador, todo el sitio lleva `noindex` y `robots.txt` bloquea a los buscadores, pero deja entrar a los lectores de vista previa (LinkedIn, Facebook y WhatsApp, X, Slack). Al cerrar la última marca, el build normal deja entrar a Google sin otro cambio. La búsqueda y la página de error nunca se indexan.
- **Datos estructurados** (`src/datos.mjs`, un grafo JSON-LD por página): la portada declara `ProfilePage` con la persona (definida en `src/pages/inicio.mjs`, la portada es la verdad) y el `WebSite`; cada caso, `Article`, y cada nota, `BlogPosting`, con autor, imagen para compartir y fechas (`PUBLICADO` en `src/datos.mjs`; la nota toma su `<time>`); las demás páginas, migas de pan. Solo se declara lo que la página muestra.
- **Título de la portada**: «Andrés Cabrera · Product Designer en México, pagos y servicios financieros», como se busca.
- **Search Console**: pega el código de la etiqueta HTML en `site.googleVerificacion` (`src/site.mjs`) y la portada la publica.

`scripts/verify-seo.mjs` revisa la indexación (y que no siga en noindex cuando ya no haya marcas), que el mapa del sitio liste exactamente lo que se podrá indexar, que el JSON-LD sea válido y tenga lo que cada tipo de página necesita, que toda dirección sea del sitio y que el título de la portada diga «Product Designer» y «México».

### Cierre de bloque

La línea que va debajo de un bloque y lleva a otra página tiene una sola forma: `cierre(contexto, enlace)` en `src/components.mjs`. Solo texto, sin contenedor ni botón (los botones quedan para la acción principal de la vista). Línea fina arriba, una frase de contexto en gris y, debajo, el enlace con su flecha, siempre en el borde izquierdo del bloque.

```js
cierre('Cada nota trae su fuente primaria y la fecha en que la verifiqué.', ['Todas las notas', '/notas/'])
```

- El contexto dice qué encuentras al otro lado, en una frase.
- El enlace dice a dónde vas: el título de la página destino, o «Todos los…/Todas las…» si es el índice de lo que acabas de ver. Nunca «Ver más» ni «aquí».
- En la portada, cada sección termina en su cierre, salvo el Mapa (su tabla es otra vista del mismo contenido) y Contacto (cierra la página con botones).

`npm run verify` revisa esa forma y que todos los cierres de la portada se vean igual en claro, oscuro, escritorio y celular.

### Microinteracciones

Cada movimiento responde a algo que hiciste; nada se mueve solo ni en bucle (las excepciones están en el inicio de la portada: el verbo del titular, los años de «Trayectoria en resumen», que corren una vez, al abrir o cuando llegas a ellos, y las recomendaciones, que llevan botón de pausa). Las reglas viven en `styles/site.css` («Movimiento con intención» y «Microinteracciones»):

- **El mismo gesto con cursor, teclado o dedo.** Un enlace que lleva a otro lugar responde igual al pasar el cursor, al llegar con Tab y mientras lo presionas: la tarjeta se levanta 3 px y al presionarla se asienta, la flecha avanza hacia donde vas y el ícono de «sale del sitio» se asoma en diagonal.
- **Pasar el cursor, solo donde hay cursor**: todo `:hover` nuevo va dentro de `@media (hover:hover)`, con su par en `:focus-visible` y `:active`. En una pantalla táctil el estado de hover se queda pegado después de tocar. `src/js/sitio.js` escucha `touchstart` (pasivo, sin hacer nada) porque Safari en iPhone no aplica `:active` sin él.
- **Solo en pantalla**: el movimiento va en `@media screen and (prefers-reduced-motion:no-preference)`. Al imprimir, todo sale en su estado final aunque no lo hayas visto al bajar. Con «reducir movimiento», el estado se queda (color y subrayado) y nada se desplaza.
- **Cifras que cuentan** (`data-contar`): al llegar a ellas suben desde cero hasta su valor en 0.9 s, una sola vez, en «Impacto y resultados» y en el caso de Banxico; en «Trayectoria en resumen», desde 1 (`data-contar="1"`). En escritorio la tarjeta se ve al abrir la página, por eso las cifras esperan ocultas, en su lugar, hasta que el script las prepara (`.por-contar`): «17+» no aparece antes de que empiece a correr. El HTML trae el valor final, así que sin JavaScript, con «reducir movimiento», al imprimir y para el lector de pantalla la cifra siempre es la real; mientras cuenta ya ocupa su ancho final y lo que va al lado no se mueve.
- **Sin sombras sueltas**: la única sombra del sistema es la del papel (`--shadow-paper`).

`npm run verify` revisa que nada siga animado al imprimir, que el anillo de foco de las tarjetas estrella quepa completo en el carrusel del celular sin mover el pliegue, que cursor y teclado den el mismo estado, que nada se quede pegado al tocar y que al presionar sí responda.

### Árbol de fases

«Cómo pienso» (portada y `/como-pienso/`) muestra el marco de trabajo como un árbol: 11 fases y 50 disciplinas, con una sola fuente en `src/marco.mjs` y el dibujo en `src/partials/arbol.mjs`. Va de arriba abajo en cualquier pantalla: arriba Cumplimiento y Seguridad, capas que mandan y atraviesan; luego el tronco en orden (de Investigación a Despliegue), en dos tramos rotulados, Construir y Verificar; y al final, aparte, Datos, IA y Posicionamiento, que se suman según el proyecto. Cada fase dice qué hacen sus disciplinas en 30 palabras o menos (`desc`) y las nombra en línea; `bajada` abre su sección en la página. Son listas HTML, no una imagen: lo leen el lector de pantalla y el buscador. En una caja ancha el nombre de la fase va en su columna y la descripción al lado; en una angosta, todo se apila (container queries).

- **Agentes de IA**: la marca de cada fase sale de `.claude/agents/` al compilar. Para sumar un agente basta su archivo, con la descripción «Especialista en la fase X del marco», donde X es el campo `skill` de la fase. Si nombra una fase que no existe, el build se detiene.
- **Recorrer una decisión**: un `<details>` nativo cuenta la decisión del caso de Banxico y nombra sus disciplinas (`d: true` en `src/marco.mjs`); abierto, el árbol las resalta con peso, borde y color. La página la cuenta completa en `#una-decision` y el build se detiene si las dos listas no coinciden.
- **Palabras**: «disciplina», nunca «vertical»; «agente de IA», nunca «agente» solo ni «skill». `npm run verify` lo revisa, junto con las cuentas del árbol, los dos tramos, que cada descripción tenga 30 palabras o menos, el enlace a cada agente y la forma en escritorio y celular.

### Notas, redactadas por un agente de IA

Las Notas no las escribe Andrés: las redacta un agente de IA (`.claude/agents/notas-regulatorias.md`) y él las aprueba. Cada una dice qué cambió en una norma, el Antes y el Después en un flujo, una pantalla o una estructura de datos, y qué revisar según la industria.

- **Una nota es un archivo de datos:** `src/notas/<slug>.json`. El agente de IA no escribe código ni HTML; `src/partials/nota.mjs` la dibuja siempre igual y escapa todo el texto.
- **Sus límites no dependen de que obedezca:** antes de cada escritura o página web, `scripts/limites-notas.mjs` bloquea lo que no sea `src/notas/<slug>.json` o un sitio oficial de `src/oficiales.mjs`. Claude Code se salta estos ganchos si la carpeta no es de confianza, así que antes de guardar su trabajo se revisa que `git status` solo traiga archivos de `src/notas/` y que ninguno que él haya tocado traiga `huella`.
- **El build la rechaza** (`src/notas.mjs`) si una fuente no es oficial, si dice «Obligatorio» y su cita no dice «deberá», «no podrá» o equivalente, si un punto obligatorio no dice desde cuándo, si una recomendación se hace pasar por norma, si el Antes sin fuente no va como ejemplo ilustrativo o si está en primera persona.
- **Sin aprobación no se publica:** `"revisada": null` dibuja «En revisión» y deja en rojo la verificación de GitHub, también en la propuesta de cambio. Con el visto bueno de Andrés se corre `npm run aprobar -- <slug>@<versión>`, con la versión que dice «En revisión» en la página que leyó, y luego `npm run fechas`: guarda la fecha y la huella de lo que leyó. Si después cambia una sola letra, el build se detiene hasta que la vuelva a leer.
- **Filtro por industria:** botones de opción y CSS (`:has()`), sin JavaScript. `sitio.js` solo lleva la elección de la lista a la nota (`#para=bancos`, que el navegador no manda al servidor) y dice cuántos resultados quedan. Una industria nueva se suma en `INDUSTRIAS` y con su regla en `styles/site.css`; verify avisa si falta.
- **Datos estructurados:** la nota declara a Andrés como `editor`, nunca como `author`.

## Reglas de contenido

La verificación hace cumplir las que se pueden revisar con código:

- El titular es **Product Designer**, en inglés y sin traducir. El cargo en el CV es el real. «Product Engineer» queda fuera hasta que los casos muestren producto de punta a punta hecho con IA, y nada dice «ingeniero» en español.
- Ningún correo ni teléfono personal: el contacto es por LinkedIn (decisión de Andrés, 4 de diciembre de 2026).
- Nada interno de un empleador. Los casos usan un agregador ficticio y datos simulados, y lo dicen.
- Lo que lleva la etiqueta **Norma** cita documento, página y fecha de verificación. Lo que lleva **Decisión mía** es interpretación de diseño.
- Cifras con coma de miles y punto decimal; fechas largas en español («9 de diciembre de 2026») o en inglés («December 9, 2026»).
- En inglés, los nombres oficiales (Banco de México, CNBV, SPEI, LTOSF…) se quedan en español con `lang="es-MX"`; «deberá» es *must* y «podrá» es *may*; los montos llevan su moneda (`$1,234.56 MXN`).

### Marcas de borrador

- `pend(id, texto)` dibuja un recuadro punteado para lo que falta subir (`data-pendiente`).
- `conf(id, texto)` subraya con guiones un dato por confirmar (`data-confirmar`).

`npm run verify` las lista; `npm run verify:release` falla mientras exista alguna. Mientras quede una, el sitio no entra a Google.

## Flujo de publicación

1. Cada cambio entra por una propuesta de cambio (pull request) en su propia rama.
2. GitHub Actions construye y verifica. Si algo falla, no se publica.
3. Andrés revisa la vista previa y aprueba.
4. Al unir a `main`, GitHub Pages publica `dist/`. Pages no envía las cabeceras de `public/_headers`: quedan listas para el dominio propio.

**Cambios de otras personas** (regla de Andrés, 21 de diciembre de 2026): no se aceptan. `.github/workflows/cambios-externos.yml` cierra cada propuesta que no abra Andrés o Dependabot y deja un mensaje, en español e inglés, que pide escribirle primero por LinkedIn. Actúa cuando la propuesta arranca la verificación y, como red de seguridad, cada hora. No descarga ni ejecuta nada de la propuesta. Para dejar entrar a alguien más, suma su número de cuenta de GitHub a `PERMITIDOS`. GitHub apaga las revisiones por hora si el repositorio pasa 60 días sin actividad; se vuelven a encender en la pestaña Actions. [CONTRIBUTING.md](CONTRIBUTING.md) lo explica antes de que alguien proponga algo.

## Seguridad

Ver [SECURITY.md](SECURITY.md). Para reportar una vulnerabilidad, usa el reporte privado de GitHub o el contacto de `/.well-known/security.txt`.

**Qué protege hoy, en GitHub Pages.** Pages no deja enviar cabeceras propias e ignora `public/_headers`. Lo que llega a quien visita es la política de contenido en `<meta>` (primera etiqueta después de `charset`, para cubrir todo lo que carga la página) y la política de referencia, también en `<meta>`. El bloqueo de marcos (`frame-ancestors`), HSTS propio, `nosniff` y la política de permisos llegan con el dominio propio y un hosting que lea `_headers`. `site.cabeceras` (en `src/site.mjs`) lo decide a partir de `SITE_URL`: con una dirección `*.github.io`, `npm run serve` y `npm run verify` sirven el sitio como Pages: sin cabeceras de seguridad y solo con su caché de 10 minutos, y la verificación falla si el servidor de prueba manda una política de contenido por cabecera. Así la prueba mide lo que está en vivo, no lo que el archivo promete.

**Al migrar al dominio propio:** cambiar `SITE_URL` y `BASE_PATH` en el flujo de verificación, actualizar el hospedaje en el aviso de privacidad (`src/pages/privacidad.mjs`) y en `SECURITY.md`, verificar el dominio en GitHub y activar «Enforce HTTPS». Publicar siempre después de `npm run check`, nunca solo con `npm run build`: el candado de las Notas sin aprobar vive en la verificación.

## Derechos

© 2026 Andrés Cabrera. Todos los derechos reservados sobre el contenido y el diseño. El código es público para que se pueda auditar; no se concede licencia de uso. Las tipografías conservan su licencia SIL Open Font License 1.1.
