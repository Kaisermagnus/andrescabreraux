// Contador para candados.mjs hecho con Netlify Blobs.

/**
 * Netlify Blobs no sabe sumar: se lee, se suma y se escribe solo si nadie cambió el número mientras tanto. Si después
 * de varios intentos sigue ocupado, falla, y el asistente no pregunta.
 */
export const contador = (almacen) => ({
  async sumar(llave, cuanto) {
    for (let intento = 0; intento < 8; intento++) {
      const actual = await almacen.getWithMetadata(llave, { type: 'json' });
      const total = (actual?.data ?? 0) + cuanto;
      const { modified } = await almacen.setJSON(llave, total, actual ? { onlyIfMatch: actual.etag } : { onlyIfNew: true });
      if (modified) return total;
      await new Promise((listo) => setTimeout(listo, 20 + Math.random() * 60 * (intento + 1)));
    }
    throw new Error('contador ocupado');
  },
});
