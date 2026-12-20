/*
 * Motor local de «Preguntas rápidas» (prototipo para pruebas con usuarios, 20 de diciembre de 2026).
 * Elige la ficha del mapa de intenciones que mejor responde una pregunta, con código y datos locales:
 * sin API de IA, sin búsquedas externas y sin enviar nada fuera del navegador.
 *
 * Cómo decide, en este orden:
 *   1. Normaliza: sin mayúsculas, acentos ni puntuación.
 *   2. Junta sinónimos y frases en un solo término (sinonimos.csv): «terminales de pago», «TPV» y «POS» → mpos.
 *   3. Quita palabras vacías («qué», «tiene», «Andrés»…) y recorta terminaciones («terminales» y «terminal» cuentan igual).
 *   4. Si la pregunta es exactamente una frase ambigua conocida (ambiguas.csv), ofrece las dos fichas para elegir.
 *   5. Compara la pregunta con los ejemplos de cada ficha (palabras raras pesan más), suma si aparece un término
 *      equivalente y suma más si la ficha es específica y la pregunta cumple todo lo que exige.
 *   6. Responde solo fichas aprobadas. Si la mejor coincidencia es una ficha pendiente, o nada llega al umbral, devuelve
 *      «sin coincidencia» y el prototipo muestra el texto acordado, sin inventar ni mandar al contacto.
 *
 * Funciona igual en el navegador (window.MotorPR) y en Node (require), para que las pruebas usen el mismo código.
 */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.MotorPR = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const UMBRAL = 0.55; // puntaje mínimo para responder
  const MARGEN = 0.1; // si la segunda ficha queda a menos de esto, la pregunta tiene dos lecturas razonables
  const VENTAJA_PENDIENTE = 0.15; // una ficha pendiente que gana por más que esto: es hueco de contenido, no se responde otra
  const BONO_TERMINO = { uno: 0.3, frase: 0.4 };
  const BONO_REGLA = 0.6; // las reglas de la v1 (fuera de alcance, contacto, no publicado, cortesía) responden con su frase, como en la v1
  const PESO_DESCONOCIDA = 1.5; // una palabra que el mapa no conoce («Chivas», «clima») pesa más: aleja la pregunta de todas las fichas
  const BONO_EXIGE = 0.45; // ficha específica: «caso más reciente de POS» gana a «experiencia en POS»
  const BONO_PERFIL = 0.08; // desempate a favor del público que eligió la persona
  const COMUN = 0.05; // una palabra que aparece en más del 5 % de los ejemplos ya no cuenta como término distintivo

  const VACIAS = new Set((
    // español
    'a al ante con contra de del desde en entre hacia hasta para por segun sin sobre tras el la los las lo un una unos unas ' +
    'y e o u ni que cual cuales como cuando donde cuanto cuanta cuantos cuantas mi mis tu tus su sus me te se le les ' +
    'nos es son esta estan este esto esa ese eso estos esas esos hay ha han he has haber tiene tienen tener tengo tienes puede ' +
    'pueden puedo podria podrias puedes andres cabrera ella usted algo alguna alguno algun algunos algunas muy mas ya si ' +
    'quiero queria quisiera saber dime dame muestrame muestra ensename cuentame gustaria favor porfa porfavor oye ok bueno pues ' +
    'alla aqui ahi tambien solo sobre otra otro otros otras cosa cosas mucho mucha ' +
    // inglés
    'an the of to in on at for with by from about as and or is are was were be been being does did has have had he his him ' +
    'its it this that these those what which how when where why can could would should will shall may might me my i you ' +
    'your we our they their there here please tell show give any some much many so just also any more'
  ).split(' '));

  const SUFIJOS = ['amente', 'mente', 'aciones', 'acion', 'ciones', 'cion', 'idades', 'idad', 'ando', 'iendo', 'ados', 'adas', 'ado',
    'ada', 'idos', 'idas', 'ido', 'ida', 'ings', 'ing', 'ed', 'es', 'as', 'os', 'ar', 'er', 'ir', 'a', 'o', 's', 'e'];

  function normalizar(s) {
    let out = '';
    for (const c of String(s || '')) {
      const n = c.normalize('NFD').charAt(0).toLowerCase();
      out += /[a-z0-9]/.test(n) ? n : ' ';
    }
    return out.replace(/ +/g, ' ').trim();
  }

  function raizDe(w) {
    if (/^\d+$/.test(w) || w.length <= 3) return w;
    for (const s of SUFIJOS) {
      if (w.length > s.length + 2 && w.endsWith(s)) { w = w.slice(0, -s.length); break; }
    }
    return w.slice(0, 7);
  }

  // Distancia de edición con transposición (Damerau), cortada en `max`.
  function distancia(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    const d = [];
    for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      let fila = max + 1;
      for (let j = 1; j <= b.length; j++) {
        const c = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        if (d[i][j] < fila) fila = d[i][j];
      }
      if (fila > max) return max + 1;
    }
    return d[a.length][b.length];
  }

  function crear(datos) {
    // Sinónimos: la variante más larga primero, para que «terminal de pago» gane a «terminal».
    const variantes = [];
    (datos.sinonimos || []).forEach(function (s) {
      s.v.forEach(function (v) { const n = normalizar(v); if (n) variantes.push([n, s.c]); });
    });
    variantes.sort(function (a, b) { return b[0].length - a[0].length; });
    const aCanon = new Map(variantes);
    const reSin = variantes.length
      ? new RegExp('(^| )(' + variantes.map(function (v) { return v[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')(?= |$)', 'g')
      : null;

    function canonizar(n) {
      if (!reSin) return n;
      // Dos pasadas: una variante pegada a otra («ultimas ventas») también se cambia.
      let s = n;
      for (let k = 0; k < 2; k++) s = s.replace(reSin, function (m, ini, v) { return ini + aCanon.get(v); });
      return s;
    }

    const crudas = new Set(); // palabras conocidas, antes de recortar, para corregir erratas
    function raices(texto, aprender) {
      const n = canonizar(normalizar(texto));
      const out = [];
      n.split(' ').forEach(function (w) {
        if (!w || VACIAS.has(w)) return;
        if (aprender) crudas.add(w);
        out.push(raizDe(w));
      });
      return out;
    }

    const fichas = datos.intenciones.map(function (f) {
      const regla = f.t !== 'intencion' && f.t !== 'demo';
      return {
        f: f,
        regla: regla,
        // En las reglas, el término es una frase literal (como en la v1): «hablo con Andrés» no se reduce a «hablo».
        frases: regla ? (f.ter || []).map(function (t) { return ' ' + canonizar(normalizar(t)) + ' '; }).filter(function (t) { return t.trim(); }) : [],
        ejemplos: (f.ej || []).map(function (e) { return Array.from(new Set(raices(e, true))); }).filter(function (e) { return e.length; }),
        // Un término de varias palabras que se reduce a una sola («cómo trabaja» → trabaja) solo cuenta como frase literal.
        terminos: (f.ter || []).map(function (t) {
          const r = raices(t, true);
          const n = canonizar(normalizar(t));
          return { r: r, literal: r.length === 1 && n.indexOf(' ') > 0 ? ' ' + n + ' ' : null };
        }).filter(function (t) { return t.r.length; }),
        exige: (f.exige || []).map(function (g) { return g.map(function (a) { return raices(a, true); }).filter(function (a) { return a.length; }); }),
      };
    });

    // Peso de cada palabra: rara = informativa (idf sobre todos los ejemplos del mapa).
    const df = new Map();
    let N = 0;
    fichas.forEach(function (x) { x.ejemplos.forEach(function (e) { N++; e.forEach(function (w) { df.set(w, (df.get(w) || 0) + 1); }); }); });
    const idfMax = Math.log(1 + N);
    function idf(w) { const d = df.get(w); return d ? Math.log(1 + N / d) : idfMax * (conocidas.has(w) ? 1 : PESO_DESCONOCIDA); }
    const conocidas = new Set(df.keys());
    fichas.forEach(function (x) {
      x.terminos.forEach(function (t) { t.r.forEach(function (w) { conocidas.add(w); }); });
      x.exige.forEach(function (g) { g.forEach(function (alt) { alt.forEach(function (w) { conocidas.add(w); }); }); });
    });

    const ambiguas = (datos.ambiguas || []).map(function (a) {
      return { frases: a.f.map(function (fr) { return Array.from(new Set(raices(fr))).sort().join(' '); }), opciones: a.o };
    });
    const porId = new Map(fichas.map(function (x) { return [x.f.id, x]; }));

    // Corrige una errata («experiensia») si hay una sola palabra conocida a distancia 1 (o 2 en palabras largas).
    function corregir(w) {
      const r = raizDe(w);
      if (conocidas.has(r) || w.length < 6 || /\d/.test(w)) return { r: r };
      const max = w.length >= 8 ? 2 : 1;
      let mejor = null;
      let dist = max + 1;
      crudas.forEach(function (c) {
        if (Math.abs(c.length - w.length) > max) return;
        const d = distancia(w, c, max);
        if (d < dist) { dist = d; mejor = c; }
      });
      return mejor ? { r: raizDe(mejor), de: w, a: mejor } : { r: r };
    }

    function analizar(texto) {
      const n = normalizar(texto);
      const c = canonizar(n);
      const correcciones = [];
      const q = [];
      c.split(' ').forEach(function (w) {
        if (!w || VACIAS.has(w)) return;
        const x = corregir(w);
        if (x.a) correcciones.push(x.de + ' → ' + x.a);
        q.push(x.r);
      });
      return { normal: n, canon: c, raices: q, correcciones: correcciones };
    }

    function contiene(seq, sub) {
      if (sub.length === 1) return seq.indexOf(sub[0]) >= 0;
      for (let i = 0; i + sub.length <= seq.length; i++) {
        let ok = true;
        for (let j = 0; j < sub.length; j++) if (seq[i + j] !== sub[j]) { ok = false; break; }
        if (ok) return true;
      }
      return false;
    }

    function puntuar(x, a, perfil) {
      const q = a.raices;
      const qs = new Set(q);
      if (!qs.size) return null;
      for (let g = 0; g < x.exige.length; g++) {
        if (!x.exige[g].some(function (alt) { return contiene(q, alt); })) return null;
      }
      let qW = 0;
      qs.forEach(function (w) { qW += idf(w); });
      let sim = 0;
      x.ejemplos.forEach(function (e) {
        let sW = 0;
        let eW = 0;
        e.forEach(function (w) { const p = idf(w); eW += p; if (qs.has(w)) sW += p; });
        if (!sW) return;
        const pq = sW / qW;
        const pe = sW / eW;
        const s = (2 * pq * pe) / (pq + pe);
        if (s > sim) sim = s;
      });
      let termino = 0;
      if (x.regla) {
        const texto = ' ' + a.canon + ' ';
        if (x.frases.some(function (t) { return texto.indexOf(t) >= 0; })) termino = BONO_REGLA;
      } else x.terminos.forEach(function (t) {
        if (t.literal) {
          if ((' ' + a.canon + ' ').indexOf(t.literal) >= 0) termino = Math.max(termino, BONO_TERMINO.frase);
          return;
        }
        // Un término de una sola palabra muy común en el mapa («trabaja», «caso») no distingue una ficha de otra.
        if (t.r.length === 1 && (df.get(t.r[0]) || 0) > N * COMUN) return;
        if (contiene(q, t.r)) termino = Math.max(termino, t.r.length > 1 ? BONO_TERMINO.frase : BONO_TERMINO.uno);
      });
      // Lo que la pregunta trae y el mapa no conoce resta confianza al término: «¿Cuánto cuesta un iPhone?» no es la
      // regla de precios, aunque diga «cuánto cuesta».
      let desconocido = 0;
      qs.forEach(function (w) { if (!conocidas.has(w)) desconocido += idf(w); });
      termino *= 1 - desconocido / qW;
      const exige = x.exige.length ? BONO_EXIGE : 0;
      const pf = perfil && x.f.perfil === perfil ? BONO_PERFIL : 0;
      if (!sim && !termino) return null;
      return { id: x.f.id, puntaje: Math.round((sim + termino + exige + pf) * 1000) / 1000, sim: sim, termino: termino, exige: exige, estado: x.f.e, tipo: x.f.t, pr: x.f.pr };
    }

    function aprobada(id) { const x = porId.get(id); return x && x.f.e === 'aprobada'; }

    function responder(texto, opciones) {
      const perfil = opciones && opciones.perfil;
      const a = analizar(texto);
      const base = { pregunta: texto, analisis: a };
      if (!a.raices.length) return Object.assign(base, { tipo: 'sin-coincidencia', motivo: 'vacia', top: [] });

      const lista = [];
      fichas.forEach(function (x) { const p = puntuar(x, a, perfil); if (p) lista.push(p); });
      lista.sort(function (p, q) { return q.puntaje - p.puntaje; });
      const top = lista.slice(0, 4);

      // Frase ambigua conocida: la pregunta no trae nada más que esa frase.
      const clave = Array.from(new Set(a.raices)).sort().join(' ');
      for (let i = 0; i < ambiguas.length; i++) {
        if (ambiguas[i].frases.indexOf(clave) >= 0) {
          const ops = ambiguas[i].opciones.filter(aprobada);
          if (ops.length > 1) return Object.assign(base, { tipo: 'ambigua', opciones: ops, origen: 'tabla', top: top });
          if (ops.length === 1) return Object.assign(base, { tipo: 'respuesta', id: ops[0], puntaje: null, origen: 'tabla', top: top });
        }
      }

      // La cortesía («Hola», «gracias») cede ante una pregunta de verdad en la misma frase: «Hola, ¿habla inglés?».
      let aprobadas = lista.filter(function (p) { return p.estado === 'aprobada'; });
      if (aprobadas[0] && aprobadas[0].tipo === 'cortesia') {
        const fondo = aprobadas.filter(function (p) { return p.tipo !== 'cortesia' && p.puntaje >= UMBRAL; });
        if (fondo.length) aprobadas = fondo.concat(aprobadas.filter(function (p) { return fondo.indexOf(p) < 0; }));
      }
      const pendientes = lista.filter(function (p) { return p.estado !== 'aprobada'; });
      const mejor = aprobadas[0];
      const pend = pendientes[0];

      if (mejor && mejor.puntaje >= UMBRAL && !(pend && pend.puntaje > mejor.puntaje + VENTAJA_PENDIENTE)) {
        const otra = aprobadas[1];
        const empatan = otra && otra.puntaje >= UMBRAL && mejor.puntaje - otra.puntaje < MARGEN;
        const comparables = otra && mejor.tipo === 'intencion' && otra.tipo === 'intencion' && mejor.pr !== 'especifica' && otra.pr !== 'especifica';
        if (empatan && comparables) return Object.assign(base, { tipo: 'ambigua', opciones: [mejor.id, otra.id], origen: 'puntaje', top: top });
        return Object.assign(base, { tipo: 'respuesta', id: mejor.id, puntaje: mejor.puntaje, top: top });
      }
      if (pend && pend.puntaje >= UMBRAL) return Object.assign(base, { tipo: 'sin-coincidencia', motivo: 'pendiente', pendiente: pend.id, top: top });
      return Object.assign(base, { tipo: 'sin-coincidencia', motivo: 'sin-ficha', top: top });
    }

    return { responder: responder, analizar: analizar, ficha: function (id) { const x = porId.get(id); return x ? x.f : null; }, normalizar: normalizar };
  }

  return { crear: crear, normalizar: normalizar, raizDe: raizDe, UMBRAL: UMBRAL, MARGEN: MARGEN };
});
