// Una página por nota, armada con los datos de src/notas/*.json (los redacta el agente de IA; ver src/notas.mjs).
import { NOTAS } from '../notas.mjs';
import { cuerpoDeNota } from '../partials/nota.mjs';

export const PAGINAS_NOTA = NOTAS.map((n) => () => ({
  path: n.ruta,
  lectura: true,
  title: n.titulo,
  description: n.descripcion,
  agente: true, // la redactó el agente de IA: cambia los datos estructurados (src/datos.mjs)
  body: cuerpoDeNota(n, { relacionado: n.relacionado ? [n.relacionado.texto, n.relacionado.ruta] : null }),
}));
