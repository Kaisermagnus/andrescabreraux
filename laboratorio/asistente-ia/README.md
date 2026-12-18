# Simulación del asistente con IA (v2 de «Preguntas rápidas»)

Prototipo para decidir la v2 antes de contratar una API. **No es parte del sitio**: no se compila con `npm run build`, no se publica en GitHub Pages y no tiene llave ni servidor. La IA está simulada en el navegador.

```sh
node laboratorio/asistente-ia/generar.mjs   # → dist-simulacion/ (ignorado por git)
```

Ábrelo con cualquier servidor estático (`python3 -m http.server -d dist-simulacion`) o publícalo como artefacto privado.

## Qué simula

La cascada de la v2 responde con la primera capa que coincide. Solo la última cuesta dinero.

| # | Capa | Dónde | Costo |
|---|------|-------|-------|
| 1 | Fuera de alcance: matemáticas, código, tareas, soporte de terminales, intentos de cambiar las reglas | Navegador | $0 |
| 2 | Reglas fijas de la v1 (dinero, empleador, legal, salario, sobre el asistente, cortesía) | Navegador | $0 |
| 3 | Componentes: trayecto (con filtro por año), cifras y tablas con datos ficticios (la IA solo traduciría la pregunta a un filtro) | Navegador | $0 a ≈ $0.0002 |
| 4 | Banco por intención: muchas formas de preguntar, una respuesta (las de la v1, las intenciones como «experiencia en MPOS» y las que Andrés aprueba de la cola) | Navegador | $0 |
| 5 | IA: Claude Haiku 5.5 con la ficha del sitio; lo nuevo entra a la cola de Andrés | Servidor | ≈ $0.002 por pregunta |

Los datos salen del propio sitio, sin copias a mano: el banco y las reglas (`src/asistente.mjs`), el índice del buscador, `TRAYECTORIA`, `HERRAMIENTAS` y `FUERA` de `src/pages/sobre-mi.mjs`, y `site.anios`. Los precios están en `generar.mjs`, con fecha de verificación.

## Escalera de contacto

La invitación va junto a la respuesta, nunca en su lugar: 3.ª respuesta → LinkedIn (recomendaciones y certificaciones), 6.ª → agendar 30 minutos (Google Calendar, en pestaña nueva), 10.ª → límite de la visita con demos que no cuentan como preguntas. A la IA llegan como máximo 5 por visita.

Los datos de ventas son de un café inventado («Café Ceiba», sucursales Centro, Providencia y Tlaquepaque) y se generan con semilla fija: nunca de un comercio real ni de su empleador.

## Lo que no hace (y la versión real sí necesitaría)

- Llamar a la API: una función de servidor con la llave como secreto, `connect-src` hacia esa función y salida estructurada (`tipo`, `respuesta`, `fuentes`, `componente`).
- Guardar la cola fuera del navegador: aquí vive en `localStorage`; en la real, en un almacenamiento privado que solo Andrés revisa.
- Límites contra abuso: preguntas por visita, tope de gasto mensual en la consola del proveedor y protección contra bots.
- Aviso de privacidad actualizado: qué proveedor recibe las preguntas, para qué y cuánto tiempo se guardan.
