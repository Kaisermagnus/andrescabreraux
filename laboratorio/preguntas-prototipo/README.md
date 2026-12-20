# Prototipo de «Preguntas rápidas» para pruebas con usuarios

Prototipo del asistente del sitio que responde **solo con código y datos locales**: sin API de IA, sin búsquedas externas y sin guardar nada de lo que escribe el visitante. Sirve para probar con personas antes de decidir si hace falta un modelo de IA.

No toca producción: genera una vista previa aparte en `dist-prototipo/` (ignorada por git). El sitio publicado sigue usando la v1 (`src/asistente.mjs` y el bloque 6 de `src/js/sitio.js`).

## Cómo usarlo

```bash
node laboratorio/preguntas-prototipo/generar.mjs              # compila la vista previa y arma dist-prototipo/
node laboratorio/preguntas-prototipo/generar.mjs --sin-compilar   # solo rearma el prototipo (tras editar los CSV)
CHROMIUM_PATH=/opt/pw-browsers/chromium node laboratorio/preguntas-prototipo/pruebas.mjs
```

`pruebas.mjs` corre la matriz contra el motor y recorre una visita completa en escritorio (1280×800) y celular (390×844), en claro y oscuro, con axe (WCAG 2.1 AA). Escribe `dist-prototipo/matriz-pruebas.csv` y capturas en `dist-prototipo-capturas/`.

## Archivos

| Archivo | Qué es |
|---|---|
| `intenciones.csv` | El mapa de intenciones editable (una ficha por fila). |
| `sinonimos.csv` | Términos equivalentes que se reducen a una sola forma antes de comparar. |
| `ambiguas.csv` | Frases con dos lecturas razonables: el chat ofrece ambas. |
| `pruebas.csv` | La matriz de pruebas (pregunta, idioma, ficha esperada). |
| `motor.js` | El motor local (normaliza, reconoce frases y sinónimos, elige la ficha). |
| `prototipo.js` / `prototipo.css` | La ventana del chat de la v1 con las vistas nuevas y la escalera de avisos. |
| `generar.mjs` | Valida el mapa contra el sitio compilado y arma la vista previa. |

## Columnas de `intenciones.csv`

- `id`: identificador fijo. `tipo`: intencion, fuera, sobre, nopub, cortesia o demo.
- `estado`: aprobada o pendiente. **Solo se responden fichas aprobadas.** Una ficha queda pendiente también si su página aún tiene la marca indicada en `requiere`.
- `prioridad`: especifica gana a general cuando cumple todo lo que pide `exige` (grupos separados por `;`, opciones por `|`).
- `vista`: texto, tarjeta, tabla o diagrama. `componente`: cifras, caso:NN, casos:recientes, trayecto, fases, herramientas, recomendaciones, fuera o ventas.
- `titulo_*`, `ejemplos_*` (separados por `|`), `terminos_*`, `respuesta_*`, `puntos_*`, `fuente_*` («Texto → /ruta#ancla», separadas por ` | `), en español y en inglés.
- `origen` (v1 o nueva) y `nota` (por qué quedó pendiente o qué revisar).

`generar.mjs` falla si una fuente apunta a una página o un ancla que no existe, si una ficha aprobada no tiene respuesta o fuente, o si una cifra de la respuesta no aparece en sus fuentes.

## Cómo decide

1. Normaliza: minúsculas, sin acentos ni puntuación; corrige erratas en palabras largas.
2. Cambia sinónimos por su forma base (la frase más larga primero) y quita palabras vacías.
3. Compara con los ejemplos de cada ficha (peso por rareza de cada palabra) y suma por términos y frases exactas.
4. La ficha específica gana si cumple su `exige`; si dos fichas quedan a menos de 0.1, o la frase está en `ambiguas.csv`, ofrece ambas.
5. Debajo de 0.55, o si gana una ficha pendiente: «No encontré eso en el portafolio…», con botones a pagos y a la demo.

## Turnos y avisos (textos acordados en la simulación)

- 3.ª pregunta: aviso de LinkedIn debajo de la respuesta.
- 6.ª: aviso de agenda (calendario de Google) debajo de la respuesta.
- 10.ª: límite de la visita, debajo de la respuesta; quedan los casos y la demo, que no cuentan.
- Cuentan las preguntas escritas y las sugeridas. No cuentan la cortesía, la demo, los casos ni elegir una de dos opciones.

## Modo moderador

`Alt + Mayús + M` (o `#moderar` en la dirección) muestra bajo cada respuesta la ficha, el puntaje y la segunda opción, y una barra para descargar el registro de la sesión en CSV o reiniciar. Todo vive en la memoria de la pestaña: al cerrarla se borra.
