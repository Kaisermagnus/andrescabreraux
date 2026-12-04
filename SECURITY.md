# Seguridad

## Cómo reportar una vulnerabilidad

Repórtala de forma privada en [Security → Report a vulnerability](https://github.com/Kaisermagnus/andrescabreraux/security/advisories/new). No abras un issue público. Respondo en un plazo de 7 días naturales.

Incluye la página afectada, los pasos para reproducirla y el impacto que observaste.

## Alcance

- El sitio publicado y su configuración de seguridad (cabeceras, política de contenido).
- El código de este repositorio y sus flujos de GitHub Actions.

Fuera de alcance: pruebas de denegación de servicio, ingeniería social y hallazgos en servicios de terceros (hosting, registrador) que no dependan de este repositorio.

## Qué hace el sitio para protegerse

- Sitio estático: sin servidor de aplicación, base de datos, formularios, cuentas ni cookies.
- Política de seguridad de contenido estricta: solo recursos propios, sin scripts ni estilos en línea, sin marcos.
- Tipografías propias: ningún tercero carga código o fuentes en el navegador de quien visita.
- Acciones de GitHub fijadas por SHA exacto, dependencias de desarrollo fijadas por versión y vigiladas por Dependabot con una semana de espera antes de proponer una versión nueva.
- Todo cambio entra por una propuesta de cambio que revisa el dueño del repositorio y que debe pasar la verificación automática.
