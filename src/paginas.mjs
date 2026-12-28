// Las páginas del sitio en un solo lugar: las usan el build (scripts/build.mjs) y el dibujo de las imágenes para
// compartir (scripts/compartir.mjs). /preguntas/ y /buscar/ se arman aparte en el build porque dependen del contenido.
import inicio from './pages/inicio.mjs';
import portfolio from './pages/portfolio.mjs';
import caso00 from './pages/caso-00.mjs';
import caso01 from './pages/caso-01.mjs';
import caso04 from './pages/caso-04.mjs';
import caso05 from './pages/caso-05.mjs';
import notas from './pages/notas.mjs';
import { PAGINAS_NOTA } from './pages/nota.mjs';
import cv from './pages/cv.mjs';
import resume from './pages/resume.mjs';
import privacidad from './pages/privacidad.mjs';
import accesibilidad from './pages/accesibilidad.mjs';
import noEncontrada from './pages/no-encontrada.mjs';
import trabajemos from './pages/trabajemos.mjs';
import comoPienso from './pages/como-pienso.mjs';
import sobreMi from './pages/sobre-mi.mjs';

export const PAGES = [inicio, portfolio, caso00, caso01, caso04, caso05, sobreMi, comoPienso, trabajemos, notas, ...PAGINAS_NOTA, cv, resume, privacidad, accesibilidad, noEncontrada];
// Páginas en inglés (/en/): cada módulo con traducción se llama con 'en'. Su par se declara en src/i18n.mjs (PARES).
export const PAGES_EN = [inicio, portfolio, caso00, caso01, caso04, caso05, trabajemos, resume];

/** Las páginas fijas ya armadas, en los dos idiomas. */
export const paginasFijas = () => [...PAGES.map((page) => page()), ...PAGES_EN.map((page) => page('en'))];
