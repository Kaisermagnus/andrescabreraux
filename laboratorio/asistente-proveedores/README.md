# Asistente con varios proveedores de IA

Un módulo para que el asistente del sitio pueda contestar con OpenAI, Gemini, Claude, Meta o DeepSeek. Cambiar de uno a otro es cambiar un ajuste, no el código.

**Está apagado y no forma parte del sitio.** No hay claves en el repositorio, no se compila con el sitio y ninguna página lo llama. Lo que hoy responde en «Preguntas rápidas» siguen siendo reglas fijas, sin IA.

## Probarlo en tu computadora

```sh
node laboratorio/asistente-proveedores/generar.mjs   # arma lo que el asistente puede leer, a partir del sitio
node laboratorio/asistente-proveedores/probar.mjs    # abre el panel en http://127.0.0.1:4180
```

Sin claves, el panel funciona en ensayo: contesta un simulador y nada sale de tu computadora. Con una clave, ese proveedor contesta de verdad y cobra. La clave se escribe en el panel, vive en la memoria del programa y se borra al cerrarlo. Nunca va en un chat. Si prefieres un archivo, guárdalo **fuera** de la carpeta del repositorio (`node --env-file=/ruta/claves.env …`). El gasto real y el de ensayo se cuentan por separado.

Pruebas, sin claves ni internet: `node --test laboratorio/asistente-proveedores/pruebas.mjs`.

## Cambiar de proveedor

| Ajuste del hosting | Qué hace |
|---|---|
| `ASISTENTE_ENCENDIDO` | Solo con `si` funciona. |
| `ASISTENTE_PROVEEDOR` | `openai`, `gemini`, `claude`, `meta` o `deepseek`. |
| `ASISTENTE_MODELO` | Opcional. Uno de los modelos de `proveedores.mjs`. Al cambiar de proveedor, cámbialo o quítalo. |
| `ASISTENTE_AVISO` | El proveedor que nombra el aviso de privacidad ya publicado. Se escribe a mano, después de publicarlo. Si no coincide con el elegido, no arranca. |
| `ASISTENTE_ORIGEN` | El sitio que puede usarlo, por ejemplo `https://kaisermagnus.github.io`. |
| `ASISTENTE_PREGUNTAS` | Preguntas por visitante y día. Sin valor: 10. El aviso dice el número: si lo cambias, cambia los dos. |
| `ASISTENTE_DOLARES` | Dólares por día entre todos los visitantes. Sin valor: 1. |
| `ASISTENTE_ANTIBOTS` | `turnstile`, o `no` si se decide seguir sin él. Hay que elegir, y el aviso lo menciona. |

Las claves van aparte, como secretos del hosting: `CLAVE_OPENAI`, `CLAVE_GEMINI`, `CLAVE_CLAUDE`, `CLAVE_META`, `CLAVE_DEEPSEEK` y `CLAVE_TURNSTILE`. Solo hace falta la del proveedor elegido.

## Topes

1. **Por visitante:** 10 preguntas al día. Sin cuentas de usuario, «visitante» quiere decir «conexión a internet»: quienes comparten oficina o red celular comparten las 10. Si estorba, se sube con `ASISTENTE_PREGUNTAS`. En IPv6, además, un bloque grande de direcciones (/48) suma como mucho cinco veces ese tope, para que nadie estrene direcciones sin fin.
2. **Antibots:** Cloudflare Turnstile, gratis hasta 20 formularios y sin mover el sitio a Cloudflare.
3. **Por día, en dinero:** 1 dólar entre todos. Antes de cada pregunta se aparta lo más que puede costar y después se devuelve lo que sobró. Al llegar al tope, el sitio vuelve a las preguntas rápidas hasta el día siguiente, hora de la Ciudad de México.
4. **En el proveedor:** saldo prepagado y recarga automática apagada. Meta no tiene tope propio.

Lo que no tiene que ver con Andrés recibe una respuesta fija, en broma, con su LinkedIn (`respuestas.mjs`). Una emergencia, un problema de salud o de dinero no recibe la broma, sino a dónde llamar.

Se descarta toda respuesta con dinero o con una cifra que el sitio no publique. Reconoce monedas y frases como «cobra 100»; un precio dicho de otra forma podría pasar.

## Dónde vive

GitHub Pages solo sirve archivos, así que las claves necesitan otro servicio. El sitio no se mueve. El módulo tiene los dos adaptadores y **no se ha elegido ninguno**:

| | Cloudflare Workers | Netlify Functions |
|---|---|---|
| Costo de empezar | Gratis, 100,000 solicitudes al día | Gratis, 300 créditos al mes; cada publicación gasta 15 |
| Contador de topes | Suma de una en una (Durable Object) | Lee, suma y escribe si nadie se adelantó (Blobs) |
| Probado aquí | Sí, con su entorno local | Las sumas simultáneas, solo con un almacén de prueba: su copia local no las respeta |
| Turnstile | En la misma cuenta | En una cuenta de Cloudflare aparte |

En Netlify, las claves llevan nombre propio a propósito: su AI Gateway llena por su cuenta `OPENAI_API_KEY`, `ANTHROPIC_API_KEY` y `GEMINI_API_KEY`, y cobra ese uso.

## El día que se encienda

1. Comparar con las doce preguntas del panel y claves reales (menos de un dólar en total).
2. Crear la cuenta del hosting y la de Turnstile, con sus secretos.
3. Publicar el asistente **apagado**, desde su carpeta (`hospedaje/cloudflare/` o `hospedaje/netlify/`), que arma sola lo que puede leer. Comprobar que el proveedor no reciba la dirección IP del visitante; si la recibe, el aviso tiene que decirlo.
4. En **un mismo PR**: el aviso de privacidad con el texto de `aviso.mjs` y su fecha, la política de contenido (`connect-src` al asistente, y `script-src` y `frame-src` a `https://challenges.cloudflare.com`), la llamada del sitio y las frases de la tabla de abajo. Las reglas fijas contestan primero, porque no cuestan.
5. Revisión de seguridad y OK de Andrés.
6. Con el aviso ya en vivo, poner `ASISTENTE_AVISO` con el nombre del proveedor y `ASISTENTE_ENCENDIDO=si`.

### Frases que dejarían de ser ciertas

| Archivo | Qué dice hoy |
|---|---|
| `src/pages/privacidad.mjs` | Que el sitio no tiene formularios, que no recabo tus datos al visitarlo y que nada sale de tu equipo. También la descripción de la página. |
| `src/pages/preguntas.mjs` | «No es IA» y «no se envía ni se guarda». |
| `src/asistente.mjs` | «No es IA» y «no se envía ni se guarda», en español y en inglés; y en la respuesta de seguridad, que no hay formularios. |
| `src/pages/caso-01.mjs` | Que el sitio no tiene formularios, no guarda datos de nadie y ningún tercero carga código. En español y en inglés. |
| `SECURITY.md` | Que no hay servidor de aplicación ni formularios, que solo usa recursos propios y que ningún tercero carga código. |

El aviso de privacidad no tiene versión en inglés. Hasta que la tenga, el asistente no se muestra en las páginas en inglés.

⚠ El aviso debe nombrar a quien recibe lo que escribe el visitante (Ley Federal de Protección de Datos Personales en Posesión de los Particulares). Cambia con cada proveedor, por eso `ASISTENTE_AVISO` es un candado y no una nota.

## Archivos

| Archivo | Qué guarda |
|---|---|
| `proveedores.mjs` | Los cinco proveedores: modelos, precios, privacidad y fuentes con fecha. |
| `formatos.mjs` | Cómo se le habla a cada API. |
| `instrucciones.mjs` | Qué se le pide al modelo y cómo se revisa lo que contesta. |
| `candados.mjs` | Topes y antibots. |
| `respuestas.mjs` | Textos fijos, en español e inglés. |
| `nucleo.mjs` | Une todo. No depende de ningún hosting. |
| `aviso.mjs` | Borrador del aviso de privacidad por proveedor. |
| `casos.mjs` | Las doce preguntas para comparar. |
| `simulador.mjs` | Proveedores de mentira, para ensayar y probar. |
| `motor.mjs`, `probar.mjs`, `panel/` | El panel. |
| `hospedaje/` | Los adaptadores de Cloudflare y Netlify. |
