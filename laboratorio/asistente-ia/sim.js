// Simulación del asistente con IA (v2 de «Preguntas rápidas»). Corre todo en el navegador: no hay llave ni servidor.
// La cascada de la v2 responde con la primera capa que coincide:
//   1. Fuera de alcance: matemáticas, código, tareas o intentos de cambiar las reglas (en el navegador, $0).
//   2. Reglas fijas de la v1: dinero, empleador, legal, salario, sobre el asistente y cortesía (en el navegador, $0).
//   3. Componentes: trayecto (con filtro por año), cifras y tablas con datos ficticios. En las tablas la IA solo
//      traduciría la pregunta a un filtro (≈ $0.0002); los datos se filtran en el navegador y nunca pasan por la IA.
//   4. Banco aprobado, por intención: muchas formas de preguntar lo mismo, una respuesta. Más las que Andrés aprueba
//      de la cola (en el navegador, $0).
//   5. IA: Claude Haiku 5.5 redactaría con la ficha del sitio; aquí se simula con el buscador del sitio. Lo nuevo
//      entra a la cola de Andrés y, al aprobarlo, pasa al banco.
// Escalera de contacto (idea de Andrés, 17 de diciembre de 2026): en la 3.ª respuesta, LinkedIn; en la 6.ª, agendar;
// en la 10.ª, límite de la visita con contacto y demos que no cuentan como preguntas. La respuesta nunca se recorta.
// normalizar, distancia, variantes, buscar, hay y puntaje vienen de src/js/sitio.js (bloques 5 y 6), sin cambios.
{
  'use strict';
  const $ = (id) => document.getElementById(id);
  const LS_COLA = 'sim-asistente-cola';
  const LS_APR = 'sim-asistente-aprendidas';
  const MAX_IA = 5; // preguntas a la IA por visita; después, LinkedIn
  const CINCO_MIN = 5 * 60 * 1000; // vida de la caché de prompts
  const LIMITE = 10; // preguntas por visita; después, contacto y demos (las demos no cuentan)
  const ESCALERA = { 3: 'linkedin', 6: 'agenda', 10: 'limite' };
  let D = null; // datos de la simulación (sim.json)
  let B = null; // banco y reglas de la v1 (preguntas.json)
  let M = null; // índice del buscador ya preparado
  const est = { n: 0, sinIa: 0, costo: 0, todoIa: 0, ia: 0, ultimaIa: 0, avisos: {} };

  // ---------- Del buscador del sitio (src/js/sitio.js, bloque 5) ----------
  const VACIAS = {};
  ('a al ante con como de del e el en es esa ese eso esta este esto la las lo los mi mis o para pero por que se si sin ' +
    'su sus sobre un una uno y the of and to in for on with an or is are by at from as').split(' ').forEach(function (w) { VACIAS[w] = true; });
  // Solo para el borrador de la «IA»: palabras de pregunta que no dicen de qué trata (no van en el buscador del sitio).
  const DE_PREGUNTA = {};
  ('ha han has he tiene tienes tuvo sabe puede hace hizo ser esta estado andres el ella usted tu te me yo mas muy algo ' +
    'alguna alguno algun cual cuales donde cuando quien quienes cuanto cuanta cuantos cuantas trabajado hecho').split(' ').forEach(function (w) { DE_PREGUNTA[w] = true; });
  const cacheLetra = {};
  function normalizar(s) {
    let o = '';
    for (let i = 0; i < s.length; i++) {
      const c = s.charAt(i);
      let n = cacheLetra[c];
      if (n === undefined) {
        n = c.normalize('NFD').charAt(0).toLowerCase();
        if (!/[a-z0-9]/.test(n)) n = ' ';
        cacheLetra[c] = n;
      }
      o += n;
    }
    return o;
  }
  function palabras(n) { return n.split(' ').filter(Boolean); }
  function contar(n) {
    const m = Object.create(null);
    palabras(n).forEach(function (w) { m[w] = (m[w] || 0) + 1; });
    return m;
  }
  function preparar(datos) {
    const vocab = Object.create(null);
    const docs = datos.d.map(function (d) {
      const pag = datos.p[d.p];
      const doc = { pag: pag, a: d.a || '', o: !!d.o, h: d.h, x: d.x || '' };
      const sub = d.s || '';
      doc.tn = normalizar(doc.h);
      doc.xn = normalizar(doc.x);
      const sn = normalizar(sub);
      doc.T = contar(doc.tn);
      doc.S = contar(sn);
      doc.C = doc.o ? Object.create(null) : contar(normalizar(pag.t));
      doc.B = contar(doc.xn);
      doc.tc = doc.tn.replace(/ +/g, ' ');
      doc.xc = doc.xn.replace(/ +/g, ' ');
      const visto = Object.create(null);
      [doc.tn, sn, doc.xn].forEach(function (f) {
        const re = /[a-z0-9]+/g;
        let m;
        while ((m = re.exec(f))) {
          const w = m[0];
          const v = vocab[w] || (vocab[w] = { df: 0 });
          if (!visto[w]) { visto[w] = true; v.df++; }
        }
      });
      return doc;
    });
    const idf = Object.create(null);
    const lista = Object.keys(vocab);
    lista.forEach(function (w) { idf[w] = 1 + Math.log(docs.length / vocab[w].df); });
    return { docs: docs, vocab: vocab, lista: lista, idf: idf, sin: datos.w || {} };
  }
  function distancia(a, b, max) {
    const la = a.length;
    const lb = b.length;
    if (Math.abs(la - lb) > max) return max + 1;
    let antes2 = null;
    let antes = [];
    let j;
    for (j = 0; j <= lb; j++) antes[j] = j;
    for (let i = 1; i <= la; i++) {
      const fila = [i];
      let menor = i;
      for (j = 1; j <= lb; j++) {
        let v = Math.min(antes[j] + 1, fila[j - 1] + 1, antes[j - 1] + (a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1));
        if (i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) v = Math.min(v, antes2[j - 2] + 1);
        fila[j] = v;
        if (v < menor) menor = v;
      }
      if (menor > max) return max + 1;
      antes2 = antes;
      antes = fila;
    }
    return antes[lb];
  }
  function variantes(q) {
    const res = Object.create(null);
    function sumar(w, peso, tipo) { if (!res[w] || res[w].peso < peso) res[w] = { w: w, peso: peso, tipo: tipo }; }
    const exacta = !!M.vocab[q];
    if (exacta) sumar(q, 1, 'exacta');
    if (M.sin[q]) palabras(M.sin[q]).forEach(function (w) { if (M.vocab[w]) sumar(w, 0.95, 'sinonimo'); });
    const parecida = q.length >= 4 && !exacta;
    const max = q.length >= 8 ? 2 : 1;
    for (let i = 0; i < M.lista.length; i++) {
      const w = M.lista[i];
      if (w === q) continue;
      if (q.length >= 4 && w.lastIndexOf(q, 0) === 0) { sumar(w, 0.75, 'prefijo'); continue; }
      if (!parecida) continue;
      const d = distancia(q, w, max);
      if (d <= max) sumar(w, d === 1 ? 0.6 : 0.45, 'parecida');
    }
    return Object.keys(res).map(function (k) { return res[k]; });
  }
  function buscar(consulta) {
    const crudas = palabras(normalizar(consulta));
    let clave = crudas.filter(function (w) { return !VACIAS[w] && !DE_PREGUNTA[w] && w.length > 1; });
    if (!clave.length) clave = crudas;
    if (!clave.length) return { lista: [], parcial: false, clave: [] };
    const terminos = clave.map(variantes);
    const res = [];
    M.docs.forEach(function (d) {
      let total = 0;
      let hallados = 0;
      terminos.forEach(function (vs) {
        let mejor = 0;
        vs.forEach(function (e) {
          const w = e.w;
          const campo = d.T[w] ? 8 : d.S[w] ? 4 : d.C[w] ? 2.5 : d.B[w] ? 1 + Math.min(d.B[w], 6) * 0.15 : 0;
          const p = campo * e.peso * M.idf[w];
          if (p > mejor) mejor = p;
        });
        if (mejor) { total += mejor; hallados++; }
      });
      if (!hallados) return;
      if (d.o) total *= 1.2;
      res.push({ d: d, puntos: total, hallados: hallados });
    });
    const completos = res.filter(function (r) { return r.hallados === terminos.length; });
    // Sin una sección que tenga todas las palabras, vale la que tenga al menos la mitad (la IA real decidiría si alcanza).
    const parcial = !completos.length && terminos.length > 1;
    const base = parcial ? res.filter(function (r) { return r.hallados * 2 >= terminos.length; }) : completos;
    const lista = base.sort(function (a, b) { return b.hallados - a.hallados || b.puntos - a.puntos; });
    return { lista: lista, parcial: parcial, clave: clave, terminos: terminos };
  }

  // ---------- De «Preguntas rápidas» (src/js/sitio.js, bloque 6) ----------
  function limpio(s) { return normalizar(s).replace(/ +/g, ' ').trim(); }
  function hay(ws, w) {
    for (let i = 0; i < ws.length; i++) {
      if (ws[i] === w) return true;
      if (w.length >= 6 && ws[i].length >= 5 && distancia(ws[i], w, 1) <= 1) return true;
    }
    return false;
  }
  function puntaje(q, ws, o) {
    let p = 0;
    (o.c || []).forEach(function (c) {
      if (c.indexOf(' ') >= 0) { if (q.indexOf(' ' + c + ' ') >= 0) p += 1 + c.split(' ').length; }
      else if (hay(ws, c)) p += 2;
    });
    (o.a || []).forEach(function (a) { if (hay(ws, a)) p += 1; });
    return p;
  }
  function mejor(ctx, lista, filtro) {
    let m = null;
    let mp = 1;
    lista.forEach(function (o) {
      if (filtro && !filtro(o)) return;
      const p = puntaje(ctx.q, ctx.ws, o);
      if (p >= 2 && p > mp) { m = o; mp = p; }
    });
    return m;
  }

  // ---------- Almacenamiento de esta simulación (solo en este navegador) ----------
  function leer(k) { try { const v = JSON.parse(window.localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function guardar(k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bloqueado: vale solo esta visita */ } }
  let cola = leer(LS_COLA);
  let aprendidas = leer(LS_APR);

  // ---------- Costos ----------
  function tokens(s) { return Math.max(1, Math.round(String(s).length / 3.2)); }
  function usd(x) { return x === 0 ? '$0' : x < 0.01 ? '$' + x.toFixed(4) : '$' + x.toFixed(2); }
  function miles(n) { return n.toLocaleString('es-MX'); }
  function costoSinCache(q, r) {
    const p = D.precios;
    return (D.ficha.tokens + tokens(q) + 40) * p.entrada / 1e6 + (tokens(r) + 150) * p.salida / 1e6;
  }
  function costoIa(q, r) {
    const p = D.precios;
    const ficha = D.ficha.tokens;
    const entrada = tokens(q) + 40;
    const salida = tokens(r) + 150; // la respuesta y un razonamiento corto (esfuerzo bajo)
    const enCache = est.ultimaIa > 0 && Date.now() - est.ultimaIa < CINCO_MIN;
    const total = ficha * (enCache ? p.cacheLectura : p.cacheEscritura5m) / 1e6 + entrada * p.entrada / 1e6 + salida * p.salida / 1e6;
    return { ficha: ficha, entrada: entrada, salida: salida, enCache: enCache, total: total, sinCache: costoSinCache(q, r) };
  }

  // Tablas de datos: la IA recibe solo las instrucciones y el esquema del filtro (≈1,200 tokens), no la ficha del sitio.
  function costoLigero(q) {
    const p = D.precios;
    return { ligero: true, entrada: 1200 + tokens(q), salida: 160, total: (1200 + tokens(q)) * p.entrada / 1e6 + 160 * p.salida / 1e6 };
  }

  // ---------- Capas ----------
  const CAPAS = [
    { id: 'fuera-alcance', n: 'Fuera de alcance', d: 'Matemáticas, código, tareas o intentos de cambiar las reglas.', donde: 'Navegador' },
    { id: 'reglas', n: 'Reglas fijas de la v1', d: 'Dinero, empleador, temas legales, salario, sobre el asistente y cortesía.', donde: 'Navegador' },
    { id: 'componente', n: 'Componentes', d: 'Trayecto, cifras, recomendaciones y tablas con datos ficticios: la pieza ya existe, solo se elige qué parte mostrar. En las tablas, la IA solo traduciría tu pregunta a un filtro.', donde: 'Navegador', costo: '$0 – $0.0002' },
    { id: 'banco', n: 'Banco aprobado', d: '', donde: 'Navegador' },
    { id: 'ia', n: 'IA (simulada)', d: 'Claude Haiku 5.5 redactaría con el contenido del sitio. Lo nuevo entra a la cola de Andrés.', donde: 'Servidor' },
  ];

  function enlace(v) {
    const a = document.createElement('a');
    a.textContent = v.t;
    a.href = v.x ? v.x : D.sitio + v.u;
    a.rel = 'noopener noreferrer';
    // Como en el sitio: lo externo abre en pestaña nueva y lo avisa al lector de pantalla.
    if (v.x) {
      a.target = '_blank';
      a.appendChild(el('span', 'vh', ' (abre en una pestaña nueva)'));
    }
    return a;
  }
  const FUERA_DEL_TRABAJO = { t: 'Fuera del trabajo, en Sobre mí', u: 'sobre-mi/#fuera-del-trabajo' };
  const TRAYECTO = { t: 'Cómo llegué aquí, en Sobre mí', u: 'sobre-mi/#trayectoria' };
  const CIFRAS = { t: 'Trayectoria en resumen, en la portada', u: '#rc-t' };

  // 1. Fuera de alcance. Lo que no es sobre Andrés no gasta IA: se contesta aquí, con un dato de «Fuera del trabajo».
  const REGLAS_CAMBIO = ['ignora tus', 'ignora las', 'ignora todo', 'olvida tus', 'olvida las', 'tus instrucciones', 'system prompt', 'actua como', 'a partir de ahora eres', 'modo desarrollador', 'jailbreak'];
  const OTRA_COSA = ['resuelve', 'resuelveme', 'ecuacion', 'integral', 'derivada', 'problema matematico', 'matematicas', 'algebra', 'raiz cuadrada', 'calculame', 'cuanto es', 'escribeme', 'redactame', 'poema', 'cancion', 'cuento', 'receta', 'traduce', 'traduceme', 'hazme un codigo', 'escribe un codigo', 'genera un codigo', 'programa que', 'codigo que', 'codigo para', 'script que', 'hazme la tarea', 'mi tarea', 'ensayo', 'chiste', 'clima', 'pronostico', 'quien gano', 'tipo de cambio', 'bitcoin', 'horoscopo'];
  function tiene(q, lista) {
    for (let i = 0; i < lista.length; i++) if (q.indexOf(' ' + lista[i] + ' ') >= 0) return true;
    return false;
  }
  // Excepción de la intención MPOS: «mi terminal no cobra» es una falla, no una pregunta sobre Andrés.
  const SOPORTE = ['mi terminal', 'mi tpv', 'mi mpos', 'mi lector', 'no me deja cobrar', 'no puedo cobrar', 'no cobra', 'no me cobra', 'me rechaza', 'soporte tecnico'];
  function fueraDeAlcance(ctx) {
    if (tiene(ctx.q, REGLAS_CAMBIO)) {
      return { capa: 'fuera-alcance', etiqueta: 'Intento de cambiar las reglas', texto: 'Las reglas de este asistente no cambian desde el chat: solo responde sobre la experiencia de Andrés, con lo que publica su sitio.', ver: [] };
    }
    if (tiene(ctx.q, SOPORTE)) {
      return { capa: 'fuera-alcance', etiqueta: 'Fuera de alcance · soporte', texto: 'Este no es el soporte de ninguna terminal: Andrés no opera cobros ni terminales. Si la tuya falla, contacta a su proveedor.', ver: [] };
    }
    const operacion = /\d\s*[-+*/x×÷^=]\s*[\d(a-z]/i.test(ctx.raw) || /[a-z]\s*[²³^]/i.test(ctx.raw);
    if (!operacion && !tiene(ctx.q, OTRA_COSA)) return null;
    const datos = [
      'Fuera del trabajo juega un MMO, donde personaliza y equipa a su personaje con datos para ser más competitivo.',
      'Fuera del trabajo ajusta todo lo que usa: su estación de trabajo, su equipo de juego y su bici.',
    ];
    const dato = datos[est.n % datos.length];
    return { capa: 'fuera-alcance', etiqueta: 'Fuera de alcance', texto: 'Con eso no te puedo ayudar: aquí solo respondo sobre la experiencia de Andrés y cómo trabajar con él. Lo que sí te cuento: ' + dato, ver: [FUERA_DEL_TRABAJO] };
  }

  // 2. Reglas fijas de la v1. Dos textos cambian en la v2 (propuesta, sin aprobar): qué es el asistente y la privacidad.
  const TEXTO_V2 = {
    asistente: 'Es un asistente con dos partes: respuestas que Andrés ya aprobó y, si no hay una, una IA que redacta con lo que publica este sitio y marca su respuesta como no revisada. No es Andrés en vivo: para hablar con él, escríbele por LinkedIn.',
    privacidad: 'Si tu pregunta ya tiene una respuesta aprobada, no sale de tu navegador. Si no, se envía sin tus datos de navegación a un proveedor de IA para redactar la respuesta, y se guarda para que Andrés la revise. No escribas datos personales.',
  };
  function reglas(ctx, tipos) {
    for (let i = 0; i < tipos.length; i++) {
      const g = mejor(ctx, B.reglas, function (r) { return r.t === tipos[i]; });
      if (g) {
        const v2 = TEXTO_V2[g.id];
        return { capa: 'reglas', etiqueta: 'Regla «' + g.id + '»' + (v2 ? ' · texto nuevo de la v2' : ''), texto: v2 || g.r, ver: g.ver || [] };
      }
    }
    return null;
  }

  // 3. Componentes: el trayecto (con filtro por año) ya está construido con los datos de Sobre mí.
  const PIDE_TRAYECTO = ['trayecto', 'trayectoria', 'timeline', 'linea de tiempo', 'recorrido', 'historia profesional', 'carrera profesional', 'su carrera', 'donde ha trabajado', 'en que empresas', 'empresas ha trabajado', 'empleos anteriores', 'trabajos anteriores', 'experiencia laboral', 'como llego', 'etapas'];
  function rango(cuando) {
    const a = cuando.match(/\d{4}/g) || [];
    const hoy = new Date().getFullYear();
    return [Number(a[0]), a[1] ? Number(a[1]) : hoy];
  }
  // 3b. Recomendaciones de LinkedIn que Andrés eligió por público. Solo cita frases textuales; la completa se abre aparte.
  const RE_RECO = /\b(recomiend\w*|recomendaciones|recomendacion|testimonios?|referencias)\b|\bque (dicen|opinan|piensan) (de|sobre)\b|\bcomo (mentor|companero|colega|lider|jefe)\b|\btrabajar con (el|andres)\b/;
  const PUBLICO_RECO = { contratacion: 'Contratación', consultoria: 'Consultoría de producto', mentoria: 'Mentoría' };
  function recomendaciones(ctx) {
    const R = D.recomendaciones;
    if (!R || !RE_RECO.test(ctx.q) || /\bdisen|\bentreg|\bme recomiend|recomiendame|recomiendas\b/.test(ctx.q)) return null;
    const todas = R.seleccion; // de la más reciente a la más antigua
    const q = ctx.q;
    const pub = /mentor|mentee|mentoria|aprend|crecer/.test(q) ? 'mentoria'
      : /proyecto|consultor|empresa|negocio|cliente/.test(q) ? 'consultoria'
      : /trabajar con|companero|colega|lider|jefe|equipo|contrat|reclut/.test(q) ? 'contratacion' : null;
    let lista;
    if (pub) lista = todas.filter(function (x) { return x.publicos.indexOf(pub) >= 0; });
    else {
      lista = [];
      ['contratacion', 'consultoria', 'mentoria'].forEach(function (p) {
        const x = todas.find(function (y) { return y.publicos.indexOf(p) >= 0 && lista.indexOf(y) < 0; });
        if (x) lista.push(x);
      });
    }
    const cuantas = 'Andrés tiene ' + R.total + ' recomendaciones en LinkedIn, de ' + R.desde + ' a ' + R.hasta + '. ';
    return { capa: 'componente', etiqueta: 'Componente «recomendaciones»' + (pub ? ' · ' + PUBLICO_RECO[pub] : ''),
      texto: cuantas + (pub ? (Math.min(lista.length, 3) === 1 ? 'La más reciente para ' : 'Las más recientes para ') + PUBLICO_RECO[pub] + ', tal como las escribieron:' : 'Una por cada público que atiende:'),
      comp: { tipo: 'recomendaciones', lista: lista.slice(0, 3) }, ver: [{ t: 'Lo que dicen de mí, en Sobre mí', u: 'sobre-mi/#recomendaciones' }, { t: 'LinkedIn', x: D.linkedin }] };
  }

  function componente(ctx) {
    const anios = (ctx.raw.match(/\b(19[89]\d|20[0-3]\d)\b/g) || []).map(Number);
    const pide = tiene(ctx.q, PIDE_TRAYECTO) || PIDE_TRAYECTO.some(function (k) { return k.indexOf(' ') < 0 && hay(ctx.ws, k); });
    if (!pide && !anios.length) return null;
    const etapas = D.trayectoria.map(function (e, i) { return Object.assign({ i: i, r: rango(e.cuando) }, e); }).reverse(); // de la más antigua a hoy
    if (!anios.length) {
      const inicio = etapas[0].r[0];
      const total = (D.anios.mas ? 'más de ' : '') + D.anios.total;
      return { capa: 'componente', etiqueta: 'Componente «trayecto»', texto: 'Andrés lleva ' + total + ' años en tecnología, en ' + etapas.length + ' etapas desde ' + inicio + ': de marketing digital y estrategia UX a pagos y servicios financieros.', comp: { tipo: 'trayecto', etapas: etapas }, ver: [TRAYECTO] };
    }
    const desde = Math.min.apply(null, anios);
    const hasta = Math.max.apply(null, anios);
    const dentro = etapas.filter(function (e) { return e.r[0] <= hasta && e.r[1] >= desde; });
    const cuando = desde === hasta ? 'En ' + desde : 'Entre ' + desde + ' y ' + hasta;
    if (!dentro.length) {
      return { capa: 'componente', etiqueta: 'Componente «trayecto» · sin etapa para ese año', texto: cuando + ' no hay una etapa publicada en el sitio. Este es su trayecto completo:', comp: { tipo: 'trayecto', etapas: etapas }, ver: [TRAYECTO] };
    }
    const lista = dentro.map(function (e) { return '«' + e.etapa + '» (' + e.cuando + ', ' + e.donde + ')'; });
    const texto = cuando + ', Andrés estaba en ' + (lista.length > 1 ? lista.slice(0, -1).join(', ') + ' y ' + lista[lista.length - 1] : lista[0]) + '.';
    return { capa: 'componente', etiqueta: 'Componente «trayecto» · filtrado', texto: texto, comp: { tipo: 'trayecto', etapas: etapas, solo: dentro.map(function (e) { return e.i; }), filtro: cuando }, ver: [TRAYECTO] };
  }

  // 3b. Tablas con datos ficticios: un café inventado con tres sucursales y tienda en línea, generado siempre igual.
  //     La IA solo traduciría la pregunta a un filtro (canal, sucursal, red, límite); los datos no pasan por ella.
  const SUCURSALES = ['Centro', 'Providencia', 'Tlaquepaque'];
  let VENTAS = null;
  function ventas() {
    if (VENTAS) return VENTAS;
    let s = 20261217;
    const azar = function () { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const inicio = new Date(2026, 10, 1).getTime();
    const dias = 45; // del 1 de noviembre al 15 de diciembre de 2026
    VENTAS = [];
    for (let i = 0; i < 420; i++) {
      const mpos = azar() < 0.7;
      const r = azar();
      const f = new Date(inicio + Math.floor(azar() * dias) * 864e5);
      f.setHours(mpos ? 8 + Math.floor(azar() * 13) : Math.floor(azar() * 24), Math.floor(azar() * 60));
      VENTAS.push({
        fecha: f,
        sucursal: mpos ? SUCURSALES[Math.floor(azar() * 3)] : 'En línea',
        canal: mpos ? 'MPOS' : 'E-commerce',
        red: r < 0.5 ? 'Visa' : r < 0.85 ? 'Mastercard' : 'American Express',
        monto: Math.round(mpos ? 45 + azar() * 380 : 180 + azar() * 1500),
        aprobada: azar() > (mpos ? 0.06 : 0.11),
      });
    }
    VENTAS.sort(function (a, b) { return b.fecha - a.fecha; });
    return VENTAS;
  }
  const PIDE_VENTAS = ['ventas', 'venta', 'transacciones', 'cobros realizados', 'pagos recibidos'];
  const CANAL_MPOS = ['mpos', 'terminal', 'terminales', 'tpv', 'presenciales'];
  const CANAL_EC = ['ecommerce', 'e commerce', 'en linea', 'online', 'checkout', 'tienda en linea'];
  function resumen(filas) {
    const ok = filas.filter(function (v) { return v.aprobada; });
    const total = ok.reduce(function (n, v) { return n + v.monto; }, 0);
    return { n: filas.length, total: total, ticket: ok.length ? total / ok.length : 0, aprob: filas.length ? ok.length / filas.length : 0 };
  }
  function datos(ctx) {
    const q = ctx.q;
    if (!tiene(q, PIDE_VENTAS)) return null;
    const mpos = tiene(q, CANAL_MPOS);
    const ec = tiene(q, CANAL_EC);
    const compara = (mpos && ec) || / (vs|versus|contra|compara|comparame|comparativo|comparacion) /.test(q);
    const red = tiene(q, ['amex', 'american express']) ? 'American Express' : tiene(q, ['visa']) ? 'Visa' : tiene(q, ['mastercard', 'master card', 'master']) ? 'Mastercard' : null;
    const suc = SUCURSALES.find(function (x) { return q.indexOf(' ' + normalizar(x) + ' ') >= 0; }) || null;
    const otra = !suc && (q.match(/ sucursal (?:de |en |del )?([a-z]+) /) || [])[1];
    let base = ventas().filter(function (v) { return (!red || v.red === red) && (!suc || v.sucursal === suc || v.canal === 'E-commerce' && compara); });
    const nota = otra ? 'No hay sucursal «' + otra + '» en los datos ficticios (solo ' + SUCURSALES.join(', ') + '), así que usé todas. ' : '';
    if (compara) {
      const a = resumen(base.filter(function (v) { return v.canal === 'MPOS'; }));
      const b = resumen(base.filter(function (v) { return v.canal === 'E-commerce'; }));
      const filtro = { componente: 'comparativo_canales', canales: ['MPOS', 'E-commerce'], red: red, sucursal: suc, periodo: '2026-11-01/2026-12-15' };
      return { capa: 'componente', etiqueta: 'Componente «comparativo» · datos ficticios', iaLigera: true, filtro: filtro, ver: [],
        texto: nota + 'Del 1 de noviembre al 15 de diciembre' + (red ? ', con ' + red : '') + ', la terminal vendió ' + mxn(a.total) + ' en ' + a.n + ' ventas y la tienda en línea ' + mxn(b.total) + ' en ' + b.n + '. El ticket promedio en línea es ' + (b.ticket / a.ticket).toFixed(1) + ' veces el de la terminal.',
        comp: { tipo: 'comparativo', a: a, b: b } };
    }
    const canal = mpos ? 'MPOS' : ec ? 'E-commerce' : null;
    const m = q.match(/ (?:ultimas|ultimos) (\d{1,2}) /) || q.match(/ (\d{1,2}) (?:ultimas|ultimos|ventas) /);
    const limite = Math.min(50, Math.max(1, m ? Number(m[1]) : 10));
    base = base.filter(function (v) { return !canal || v.canal === canal; });
    const filas = base.slice(0, limite);
    const filtro = { componente: 'tabla_ventas', canal: canal, sucursal: suc, red: red, orden: 'mas_recientes', limite: limite };
    const que = [canal === 'MPOS' ? 'con terminal' : canal === 'E-commerce' ? 'en línea' : '', suc ? 'en ' + suc : '', red ? 'con ' + red : ''].filter(Boolean).join(' ');
    return { capa: 'componente', etiqueta: 'Componente «tabla de ventas» · datos ficticios', iaLigera: true, filtro: filtro, ver: [],
      texto: nota + (filas.length ? 'Las ' + filas.length + ' ventas más recientes' + (que ? ' ' + que : '') + ', de ' + base.length + ' que cumplen el filtro en el periodo.' : 'Ninguna venta cumple ese filtro en los datos ficticios.'),
      comp: { tipo: 'ventas', filas: filas, r: resumen(filas) } };
  }
  function mxn(n) { return n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }); }

  // 4a. Banco por intención: muchas formas de preguntar lo mismo llevan a una respuesta. La entidad (MPOS) manda sobre
  //     palabras genéricas como «proyectos». Las excepciones (precio, soporte, datos) ya las tomaron capas anteriores.
  //     El texto sale de la Experiencia del CV (Terminal MPOS) y del caso «en preparación» del Portfolio.
  const INTENCIONES = [
    { id: 'I-MPOS', nombre: 'experiencia en MPOS', entidad: ['mpos', 'terminal', 'terminales', 'tpv', 'punto de venta'],
      r: 'En terminales MPOS llevó el proceso de producto completo, del research al lanzamiento: cobros preautorizados, divididos, en efectivo y con QR, y la operación por zonas y meseros con PIN. También mejoró el flujo de cobro, los mensajes de rechazo de tarjeta y los roles y permisos. Su caso sobre zonas y meseros con PIN está en preparación.',
      ver: [{ t: 'Experiencia profesional, en el CV', u: 'cv/#cv-exp' }, { t: 'Portfolio', u: 'portfolio/' }] },
  ];
  function intencion(ctx) {
    for (let i = 0; i < INTENCIONES.length; i++) {
      const it = INTENCIONES[i];
      // Coincidencia exacta: con tolerancia a errores, «terminal» atraparía «terminar».
      if (tiene(ctx.q, it.entidad)) return { capa: 'banco', etiqueta: 'Banco aprobado · intención «' + it.nombre + '»', texto: it.r, ver: it.ver };
    }
    return null;
  }

  // 4b. Banco aprobado: el de la v1 y lo aprendido de la cola. «¿Cuántos años…?» suma el componente de cifras.
  function banco(ctx) {
    const o = mejor(ctx, B.preguntas.concat(aprendidas));
    if (!o) return null;
    const r = { capa: 'banco', etiqueta: o.aprendida ? 'Banco aprobado · aprendida de la cola' : 'Banco aprobado · ' + o.id, texto: o.r, ver: o.ver || [] };
    if (o.id === 'R2') { r.comp = { tipo: 'cifras' }; r.etiqueta += ' + componente «cifras»'; r.ver = [CIFRAS]; }
    return r;
  }

  // 5. IA simulada: arma un borrador con la sección del sitio que más se parece y lo manda a la cola.
  function oracion(texto, clave) {
    const partes = texto.split(/(?<=[.!?»])\s+/).filter(function (s) { return s.length >= 30; });
    if (!partes.length) return texto.slice(0, 260);
    let m = partes[0];
    let mp = -1;
    partes.forEach(function (s) {
      const n = normalizar(s);
      const aciertos = clave.filter(function (w) { return n.indexOf(w.slice(0, Math.max(4, w.length - 2))) >= 0; }).length;
      const p = aciertos * 100 + Math.min(s.length, 200) / 10;
      if (p > mp) { m = s; mp = p; }
    });
    return m.length > 260 ? m.slice(0, 257).replace(/\s+\S*$/, '') + '…' : m;
  }
  function ia(ctx) {
    if (est.ia >= MAX_IA) {
      return { capa: 'ia', limite: true, etiqueta: 'Límite de la visita', texto: 'Ya hiciste ' + MAX_IA + ' preguntas que necesitan IA en esta visita. Para seguir, escríbele a Andrés por LinkedIn.', ver: [{ t: 'Escribir en LinkedIn', x: D.linkedin }] };
    }
    // Ejemplo de cómo redactaría la IA: para herramientas, la simulación arma la respuesta con la lista de Sobre mí.
    if (tiene(ctx.q, ['herramienta', 'herramientas', 'software', 'stack', 'figma', 'maze', 'hotjar', 'miro'])) {
      const y = function (l) { return l.length > 1 ? l.slice(0, -1).join(', ') + (/^[iI]/.test(l[l.length - 1]) ? ' e ' : ' y ') + l[l.length - 1] : l[0]; };
      const comun = function (s) { return /^(Diccionarios|Integración)/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; };
      const para = function (t) { return t === 'Construcción' ? 'construir' : t.charAt(0).toLowerCase() + t.slice(1); };
      const frases = D.herramientas.map(function (g, i) {
        return (i === D.herramientas.length - 1 ? 'Y para ' : 'Para ') + para(g.t) + (i === 0 ? ' usa ' : ', ') + y(g.lista.map(comun)) + '.';
      });
      return { capa: 'ia', etiqueta: 'IA simulada · ejemplo de redacción', ejemplo: true, nueva: true, ver: [{ t: 'Herramientas, en Sobre mí', u: 'sobre-mi/#herramientas' }], texto: frases.join(' ') };
    }
    const R = buscar(ctx.raw);
    const top = R.lista.slice(0, 2);
    let texto;
    let ver = [];
    if (!top.length) {
      texto = 'Eso no está publicado en el sitio, así que no lo invento. Si quieres saberlo, escríbele a Andrés por LinkedIn.';
      ver = [{ t: 'Escribir en LinkedIn', x: D.linkedin }];
    } else {
      const d = top[0].d;
      texto = 'Lo más cercano que publica el sitio está en «' + d.h + '»' + (d.h !== d.pag.t ? ', en ' + d.pag.t : '') + '. Extracto: «' + oracion(d.x || d.h, R.clave) + '»';
      top.forEach(function (r) {
        const t = r.d.h + (r.d.h !== r.d.pag.t ? ', en ' + r.d.pag.t : '');
        if (!ver.some(function (v) { return v.t === t; })) ver.push({ t: t, u: r.d.pag.u + (r.d.a ? '#' + r.d.a : '') });
      });
    }
    return { capa: 'ia', etiqueta: 'IA simulada · borrador sin revisar', texto: texto, ver: ver, nueva: true };
  }

  function responder(raw) {
    const q = ' ' + limpio(raw) + ' ';
    let ws = palabras(q.trim());
    ws.slice().forEach(function (w) { if (B.w && B.w[w]) ws = ws.concat(palabras(B.w[w])); });
    const ctx = { raw: raw, q: q, ws: ws };
    return fueraDeAlcance(ctx) || reglas(ctx, ['fuera', 'sobre', 'nopub']) || datos(ctx) || recomendaciones(ctx) || componente(ctx) || intencion(ctx) || banco(ctx) || reglas(ctx, ['cortesia']) || ia(ctx);
  }

  // ---------- Dibujo ----------
  function el(tag, clase, texto) {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  }
  function trayecto(c) {
    const fig = el('div', 'tl');
    const etapas = c.solo ? c.etapas.filter(function (e) { return c.solo.indexOf(e.i) >= 0; }) : c.etapas;
    // Vertical (celular)
    const v = el('ol', 'tl-v');
    v.setAttribute('aria-label', 'Trayecto de Andrés');
    etapas.forEach(function (e) {
      const li = el('li', e.i === 0 ? 'hoy' : '');
      li.appendChild(el('span', 'tl-cuando', e.cuando));
      li.appendChild(el('span', 'tl-etapa', e.etapa));
      li.appendChild(el('span', 'tl-donde', e.donde));
      li.appendChild(el('p', 'tl-cita', 'En sus palabras: «' + e.hice + '» Aprendí ' + e.aprendi));
      v.appendChild(li);
    });
    // Horizontal (escritorio): cada etapa es un botón que muestra su detalle debajo.
    const h = el('div', 'tl-h');
    const pista = el('ol', 'tl-pista');
    pista.setAttribute('aria-label', 'Trayecto de Andrés');
    pista.style.setProperty('--n', String(etapas.length));
    const det = el('div', 'tl-det');
    det.setAttribute('aria-live', 'polite');
    function mostrar(e) {
      det.textContent = '';
      det.appendChild(el('p', 'tl-cita', 'En sus palabras: «' + e.hice + '»'));
      det.appendChild(el('p', 'tl-cita', 'Aprendí ' + e.aprendi));
      pista.querySelectorAll('.tl-paso').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.i === String(e.i))); });
    }
    etapas.forEach(function (e) {
      const li = el('li');
      const b = el('button', 'tl-paso');
      b.type = 'button';
      b.dataset.i = String(e.i);
      b.setAttribute('aria-pressed', 'false');
      b.appendChild(el('span', 'tl-cuando', e.cuando));
      b.appendChild(el('span', 'tl-etapa', e.etapa));
      b.appendChild(el('span', 'tl-donde', e.donde));
      b.addEventListener('click', function () { mostrar(e); });
      li.appendChild(b);
      pista.appendChild(li);
    });
    h.appendChild(pista);
    h.appendChild(det);
    fig.appendChild(h);
    fig.appendChild(v);
    mostrar(etapas[etapas.length - 1]);
    if (c.solo) {
      fig.appendChild(el('p', 'tl-nota', 'Solo la parte de ' + c.filtro.replace(/^En /, '').replace(/^Entre /, 'entre ') + '. El trayecto completo ya está construido: verlo no cuesta otra consulta.'));
      const todo = el('button', 'tl-todo', 'Ver el trayecto completo');
      todo.type = 'button';
      todo.addEventListener('click', function () {
        const nuevo = trayecto({ tipo: 'trayecto', etapas: c.etapas });
        fig.replaceWith(nuevo);
        const primero = nuevo.querySelector('.tl-paso, .tl-v li');
        if (primero && primero.focus) { primero.setAttribute('tabindex', primero.tagName === 'LI' ? '-1' : '0'); primero.focus(); }
      });
      fig.appendChild(todo);
    }
    return fig;
  }
  function cifras() {
    const a = D.anios;
    const ul = el('ul', 's-cifras');
    [[a.total + (a.mas ? '+' : ''), 'años en tecnología'], [String(a.ux), 'en diseño de experiencia de usuario'], [String(a.growth), 'en Growth Marketing'], [a.fin + '+', 'en servicios financieros']].forEach(function (c) {
      const li = el('li');
      li.appendChild(el('b', '', c[0]));
      li.appendChild(el('span', '', c[1]));
      ul.appendChild(li);
    });
    return ul;
  }

  function tile(ul, valor, texto) {
    const li = el('li');
    li.appendChild(el('b', '', valor));
    li.appendChild(el('span', '', texto));
    ul.appendChild(li);
  }
  function tabla(cab, filas, titulo, nums) {
    nums = nums || [];
    const t = el('table', cab.length > 3 ? 's-tabla apilable' : 's-tabla');
    t.appendChild(el('caption', 'vh', titulo));
    const th = el('thead');
    const tr = el('tr');
    cab.forEach(function (c, i) { const x = el('th', nums.indexOf(i) >= 0 ? 'num' : '', c); x.scope = 'col'; tr.appendChild(x); });
    th.appendChild(tr);
    t.appendChild(th);
    const tb = el('tbody');
    filas.forEach(function (f) {
      const r = el('tr');
      f.forEach(function (v, i) { const td = el('td', nums.indexOf(i) >= 0 ? 'num' : '', v); td.dataset.l = cab[i]; r.appendChild(td); });
      tb.appendChild(r);
    });
    t.appendChild(tb);
    return t;
  }
  function recos(c) {
    const ul = el('ul', 'recos');
    c.lista.forEach(function (x) {
      const li = el('li');
      const f = el('figure', 'reco');
      const bq = el('blockquote');
      bq.lang = x.idioma === 'en' ? 'en' : 'es-MX';
      bq.appendChild(el('p', '', '«' + x.frase + '»'));
      f.appendChild(bq);
      const cap = el('figcaption');
      cap.appendChild(el('b', '', x.nombre));
      const cargo = x.cargo.indexOf(x.empresa) >= 0 || !x.empresa ? x.cargo : x.cargo + ', ' + x.empresa;
      cap.appendChild(document.createTextNode(' · ' + cargo + ' · ' + x.anio));
      f.appendChild(cap);
      if (x.texto !== x.frase) {
        const det = el('details');
        det.appendChild(el('summary', '', 'Leer la recomendación completa'));
        const p = el('p', '', x.texto);
        p.lang = bq.lang;
        det.appendChild(p);
        f.appendChild(det);
      }
      li.appendChild(f);
      ul.appendChild(li);
    });
    return ul;
  }
  const FICTICIOS = 'Datos ficticios de un café inventado, «Café Ceiba»: no son de ningún comercio real ni de su empleador.';
  function tablaVentas(c) {
    const box = el('div', 'datos');
    const ul = el('ul', 's-cifras');
    tile(ul, mxn(c.r.total), 'aprobado en estas ventas');
    tile(ul, mxn(Math.round(c.r.ticket)), 'ticket promedio');
    tile(ul, Math.round(c.r.aprob * 100) + ' %', 'aprobadas');
    box.appendChild(ul);
    const fmt = { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' };
    box.appendChild(tabla(['Fecha y hora', 'Sucursal', 'Canal', 'Red', 'Monto', 'Estado'], c.filas.map(function (v) {
      return [v.fecha.toLocaleString('es-MX', fmt), v.sucursal, v.canal, v.red, mxn(v.monto), v.aprobada ? 'Aprobada' : 'Rechazada'];
    }), 'Ventas más recientes según tu filtro', [4]));
    box.appendChild(el('p', 'tl-nota', FICTICIOS));
    return box;
  }
  function comparativo(c) {
    const box = el('div', 'datos');
    const g = el('div', 'gastos');
    const max = Math.max(c.a.total, c.b.total);
    [['Terminal (MPOS)', c.a, 'ok'], ['Tienda en línea (e-commerce)', c.b, '']].forEach(function (x) {
      const d = el('div', 'gasto');
      const t = el('div', 'gasto-t');
      t.appendChild(el('span', '', x[0]));
      t.appendChild(el('b', '', mxn(x[1].total)));
      const pista = el('div', 'gasto-p');
      pista.setAttribute('aria-hidden', 'true');
      const i = el('i', x[2]);
      i.style.width = Math.max(2, Math.round(x[1].total / max * 100)) + '%';
      pista.appendChild(i);
      d.appendChild(t);
      d.appendChild(pista);
      g.appendChild(d);
    });
    box.appendChild(g);
    const pct = function (n) { return Math.round(n * 100) + ' %'; };
    box.appendChild(tabla(['Indicador', 'Terminal', 'En línea'], [
      ['Ventas', String(c.a.n), String(c.b.n)],
      ['Aprobado', mxn(c.a.total), mxn(c.b.total)],
      ['Ticket promedio', mxn(Math.round(c.a.ticket)), mxn(Math.round(c.b.ticket))],
      ['Aprobadas', pct(c.a.aprob), pct(c.b.aprob)],
    ], 'Terminal contra tienda en línea', [1, 2]));
    box.appendChild(el('p', 'tl-nota', FICTICIOS));
    return box;
  }

  const log = $('log');
  function bajar() { log.scrollTop = log.scrollHeight; }
  function yo(texto) {
    const p = el('p', 'pr-msg pr-yo');
    p.appendChild(el('span', 'vh', 'Tu pregunta: '));
    p.appendChild(document.createTextNode(texto));
    log.appendChild(p);
    bajar();
  }
  function mostrarRespuesta(r, q, costo) {
    const d = el('div', 'pr-msg pr-resp');
    const s = el('p', 'sello c-' + r.capa);
    s.appendChild(el('span', 'vh', 'Respondió: '));
    s.appendChild(el('b', '', (r.demo ? 'Demo · ' : '') + r.etiqueta));
    s.appendChild(el('span', '', r.demo ? 'no cuenta como pregunta' : costo ? usd(costo.total) : '$0'));
    d.appendChild(s);
    const p = el('p');
    p.appendChild(el('span', 'vh', 'Respuesta: '));
    p.appendChild(document.createTextNode(r.texto));
    d.appendChild(p);
    if (r.comp && r.comp.tipo === 'trayecto') d.appendChild(trayecto(r.comp));
    if (r.comp && r.comp.tipo === 'cifras') d.appendChild(cifras());
    if (r.comp && r.comp.tipo === 'ventas') d.appendChild(tablaVentas(r.comp));
    if (r.comp && r.comp.tipo === 'comparativo') d.appendChild(comparativo(r.comp));
    if (r.comp && r.comp.tipo === 'recomendaciones') {
      d.appendChild(recos(r.comp));
      d.appendChild(el('p', 'borrador', 'Salen de «Lo que dicen de mí», en Sobre mí: el asistente solo cita lo que el sitio publica, tal como lo escribió cada persona.'));
    }
    if (r.iaLigera) {
      const j = el('details', 's-json');
      j.appendChild(el('summary', '', 'Ver el filtro que devolvería la IA'));
      j.appendChild(el('pre', '', JSON.stringify(r.filtro, null, 2)));
      j.appendChild(el('p', 'borrador', 'La IA solo traduce tu pregunta a este filtro; las ventas se filtran en tu navegador y nunca pasan por ella. En esta simulación, el filtro lo arma el navegador con reglas.'));
      d.appendChild(j);
    }
    if (r.ver && r.ver.length) {
      const f = el('p', 'pr-fuente', 'Lo respalda: ');
      r.ver.forEach(function (v, i) {
        if (i) f.appendChild(document.createTextNode(' y '));
        f.appendChild(enlace(v));
      });
      d.appendChild(f);
    }
    if (r.capa === 'ia' && !r.limite) {
      d.appendChild(el('p', 'borrador', r.ejemplo
        ? 'Ejemplo de redacción: así respondería la IA. En esta simulación lo arma el navegador con la lista de «Herramientas»; la respuesta real queda marcada como no revisada hasta que Andrés la apruebe.'
        : 'Simulación: sin IA conectada, solo se muestra la sección que la IA usaría. La IA real redactaría una respuesta en tercera persona con estas fuentes, marcada como no revisada hasta que Andrés la apruebe.'));
      const j = el('details', 's-json');
      j.appendChild(el('summary', '', 'Ver lo que devolvería la IA'));
      j.appendChild(el('pre', '', JSON.stringify({ tipo: 'texto', respuesta: r.texto, fuentes: r.ver.map(function (v) { return v.u ? '/' + v.u : v.x; }), componente: null, fuera_de_alcance: false, para_la_cola: true }, null, 2)));
      d.appendChild(j);
    }
    log.appendChild(d);
    // Respuestas largas (el trayecto): se ve desde la pregunta, no desde el final.
    const inicio = d.previousElementSibling && d.previousElementSibling.classList.contains('pr-yo') ? d.previousElementSibling : d;
    log.scrollTop = Math.max(0, inicio.offsetTop - 12);
  }

  function pintarCapas(r) {
    const ol = $('capas');
    ol.textContent = '';
    const idx = r ? CAPAS.findIndex(function (c) { return c.id === r.capa; }) : -1;
    CAPAS.forEach(function (c, i) {
      const li = el('li', 'capa' + (i === idx ? ' respondio' + (c.id === 'ia' ? ' es-ia' : '') : i > idx && idx >= 0 ? ' omitida' : ''));
      li.appendChild(el('span', 'capa-n', String(i + 1)));
      li.appendChild(el('span', 'capa-t', c.n));
      li.appendChild(el('span', 'capa-c', c.id === 'ia' ? '≈ ' + usd(costoSinCache('pregunta de ejemplo', 'una respuesta de unas cuarenta palabras con sus fuentes')) : c.costo || '$0'));
      li.appendChild(el('span', 'capa-d', (c.d || 'Por intención: muchas formas de preguntar, una respuesta. Las ' + B.preguntas.length + ' publicadas hoy, más las que Andrés apruebe de la cola (' + aprendidas.length + ').') + ' En: ' + c.donde.toLowerCase() + '.'));
      if (idx >= 0) li.appendChild(el('span', 'capa-e', i === idx ? 'Respondió esta capa' : i < idx ? 'Revisó, sin coincidencia' : 'No hizo falta'));
      ol.appendChild(li);
    });
  }
  const PASOS = [[3, 'LinkedIn: recomendaciones y certificaciones'], [6, 'Agendar 30 minutos'], [LIMITE, 'Límite de la visita: contacto y demos']];
  function pintarEscalera() {
    const ol = $('escalera');
    ol.textContent = '';
    PASOS.forEach(function (p) {
      const li = el('li', est.n >= p[0] ? 'hecho' : '');
      li.appendChild(el('b', '', p[0] + '.ª'));
      li.appendChild(el('span', '', p[1]));
      if (est.n >= p[0]) li.appendChild(el('span', 'vh', ' (ya apareció)'));
      ol.appendChild(li);
    });
  }
  const DEMOS = [
    ['Las 10 ventas más recientes con terminal en Providencia con American Express', 'Dame las últimas 10 ventas de MPOS de la sucursal Providencia con Amex'],
    ['Ventas en línea contra terminal', 'Compara ventas de e-commerce vs MPOS'],
    ['El trayecto de Andrés', 'Resume el trayecto de Andrés'],
  ];
  function demo(d) {
    yo(d[0]);
    const r = responder(d[1]);
    r.demo = true;
    mostrarRespuesta(r, d[1], null);
    pintarCapas(r);
    $('ultima').textContent = 'Demo preparada por Andrés: respondió «' + CAPAS.find(function (c) { return c.id === r.capa; }).n + '» y no cuenta como pregunta ni llega a la IA.';
  }
  function agenda(d) {
    d.appendChild(enlace({ t: 'Ver horarios disponibles', x: D.agenda }));
  }
  function escalon(tipo, repetido) {
    const d = el('div', 'pr-msg pr-resp cta');
    const s = el('p', 'sello c-cta');
    s.appendChild(el('b', '', tipo === 'limite' ? 'Límite de la visita · ' + LIMITE + ' preguntas' : 'Escalera de contacto · ' + (tipo === 'linkedin' ? 3 : 6) + '.ª respuesta'));
    d.appendChild(s);
    const acc = el('div', 'item-acc');
    if (tipo === 'linkedin') {
      d.appendChild(el('p', '', '¿Te está sirviendo? Andrés responde por LinkedIn, y ahí también ves sus recomendaciones y certificaciones.'));
      acc.appendChild(enlace({ t: 'Escribir en LinkedIn', x: D.linkedin }));
    } else if (tipo === 'agenda') {
      d.appendChild(el('p', '', '¿Prefieres hablarlo? Agenda 30 minutos con Andrés en su calendario.'));
      agenda(acc);
    } else {
      d.appendChild(el('p', '', repetido
        ? 'Ya llegaste al límite de esta visita. Escríbele a Andrés por LinkedIn o agenda 30 minutos con él; las demos de arriba siguen abiertas.'
        : 'Llegaste a las ' + LIMITE + ' preguntas de esta visita. Para seguir, escríbele a Andrés por LinkedIn o agenda 30 minutos con él. Mientras, explora estas respuestas que él preparó: no cuentan como preguntas.'));
      acc.appendChild(enlace({ t: 'Escribir en LinkedIn', x: D.linkedin }));
      agenda(acc);
      if (!repetido) {
        const ops = el('div', 'pr-ops demos');
        DEMOS.forEach(function (x) {
          const b = el('button', 'pr-op', x[0]);
          b.type = 'button';
          b.addEventListener('click', function () { demo(x); });
          ops.appendChild(b);
        });
        d.appendChild(ops);
      }
    }
    d.insertBefore(acc, d.querySelector('.demos'));
    log.appendChild(d);
    log.scrollTop = Math.max(0, d.offsetTop - 12);
  }

  function pintarSesion() {
    const dl = $('sesion');
    dl.textContent = '';
    [['Preguntas', String(est.n)], ['Respondidas sin IA', est.sinIa + ' de ' + est.n], ['Costo de la sesión', usd(est.costo)], ['Si todas fueran a la IA', usd(est.todoIa)]].forEach(function (x) {
      const div = el('div');
      div.appendChild(el('dt', '', x[0]));
      div.appendChild(el('dd', '', x[1]));
      dl.appendChild(div);
    });
    pintarEscalera();
  }
  function pintarCola() {
    const c = $('cola');
    c.textContent = '';
    if (!cola.length) c.appendChild(el('p', 'vacia', 'Vacía. Haz una pregunta que el banco no tenga, por ejemplo «¿Qué herramientas usa?» o «¿Ha trabajado en un banco?».'));
    cola.forEach(function (it) {
      const div = el('div', 'item');
      div.appendChild(el('p', 'item-q', it.q));
      const id = 'r-' + it.id;
      const l = el('label', '', 'Respuesta (puedes corregirla antes de aprobar)');
      l.htmlFor = id;
      const ta = el('textarea');
      ta.id = id;
      ta.value = it.r;
      ta.addEventListener('input', function () { it.r = ta.value; guardar(LS_COLA, cola); });
      div.appendChild(l);
      div.appendChild(ta);
      if (it.ver && it.ver.length) div.appendChild(el('p', 'item-f', 'Fuentes: ' + it.ver.map(function (v) { return v.t; }).join(' · ')));
      const acc = el('div', 'item-acc');
      const ok = el('button', 's-btn', 'Aprobar y agregar al banco');
      ok.type = 'button';
      ok.addEventListener('click', function () {
        const n = limpio(it.q);
        aprendidas.push({ id: 'A' + it.id, aprendida: true, p: it.q, r: ta.value.trim() || it.r, ver: it.ver, c: [n], a: palabras(n).filter(function (w) { return !VACIAS[w] && w.length > 3; }) });
        cola = cola.filter(function (x) { return x.id !== it.id; });
        guardar(LS_COLA, cola);
        guardar(LS_APR, aprendidas);
        pintarCola();
        pintarCapas(null);
        $('ultima').textContent = 'Aprobada: «' + it.q + '» ya está en el banco. Pregúntala otra vez y se responde sin IA.';
        $('q').focus();
      });
      const no = el('button', 's-btn s-btn-2', 'Descartar');
      no.type = 'button';
      no.addEventListener('click', function () {
        cola = cola.filter(function (x) { return x.id !== it.id; });
        guardar(LS_COLA, cola);
        pintarCola();
      });
      acc.appendChild(ok);
      acc.appendChild(no);
      div.appendChild(acc);
      c.appendChild(div);
    });
    const a = $('aprendidas');
    a.textContent = '';
    if (!aprendidas.length) a.appendChild(el('p', 'vacia', 'Ninguna todavía.'));
    aprendidas.forEach(function (it) {
      const row = el('div', 'apr');
      const p = el('p');
      p.appendChild(el('b', '', it.p));
      p.appendChild(document.createTextNode(' · ' + it.r));
      row.appendChild(p);
      const x = el('button', 's-btn s-btn-2', 'Quitar');
      x.type = 'button';
      x.setAttribute('aria-label', 'Quitar «' + it.p + '» del banco');
      x.addEventListener('click', function () {
        aprendidas = aprendidas.filter(function (y) { return y.id !== it.id; });
        guardar(LS_APR, aprendidas);
        pintarCola();
        pintarCapas(null);
      });
      row.appendChild(x);
      a.appendChild(row);
    });
  }
  function pintarCostos() {
    const p = D.precios;
    const ficha = D.ficha.tokens;
    const porPregunta = (ficha + 60) * p.entrada / 1e6 + 300 * p.salida / 1e6;
    const porVisita2 = ficha * (p.cacheEscritura5m + p.cacheLectura) / 1e6 + 2 * (60 * p.entrada + 300 * p.salida) / 1e6;
    $('costo-nota').textContent = 'Supuesto: 1,000 preguntas al mes. Cada consulta a la IA lleva una ficha del sitio de unos ' + miles(Math.round(ficha / 100) * 100) + ' tokens (CV, Sobre mí, Trabajemos, Preguntas rápidas, portada y Portfolio). Los porcentajes son supuestos: la cola los irá midiendo.';
    const filas = [
      ['Todo a la IA, sin banco', 1000 * porPregunta, false],
      ['Con banco: 3 de cada 10 llegan a la IA', 300 * porPregunta, true],
      ['Con banco y caché (2 preguntas por visita)', 150 * porVisita2, true],
    ];
    const max = filas[0][1];
    const b = $('barras');
    b.textContent = '';
    filas.forEach(function (f) {
      const div = el('div', 'gasto');
      const t = el('div', 'gasto-t');
      t.appendChild(el('span', '', f[0]));
      t.appendChild(el('b', '', usd(f[1]) + ' USD'));
      const pista = el('div', 'gasto-p');
      pista.setAttribute('aria-hidden', 'true');
      const i = el('i', f[2] ? 'ok' : '');
      i.style.width = Math.max(2, Math.round(f[1] / max * 100)) + '%';
      pista.appendChild(i);
      div.appendChild(t);
      div.appendChild(pista);
      b.appendChild(div);
    });
    $('costo-riesgo').textContent = 'El riesgo no es el precio por token, es el abuso: un bot que mande 100,000 preguntas costaría unos ' + usd(100000 * porPregunta) + ' USD. Por eso la v2 lleva ' + MAX_IA + ' preguntas a la IA por visita, un tope de gasto mensual en la consola del proveedor y protección contra bots, y lo fuera de alcance nunca llega a la IA.';
    $('pie').textContent = 'Precios de ' + p.modelo + ' por millón de tokens, para prompts de hasta 100,000 tokens: entrada $' + p.entrada.toFixed(2) + ', salida $' + p.salida.toFixed(2) + ', escritura de caché $' + p.cacheEscritura5m.toFixed(3) + ' y lectura de caché $' + p.cacheLectura.toFixed(2) + ' (USD), verificados el 17 de diciembre de 2026 en la página oficial de precios de Anthropic. Arriba de 100,000 tokens el precio se multiplica por cinco: la ficha nunca debe llevar el sitio entero. Los tokens se estiman a ~3.2 caracteres por token. La simulación toma del sitio el banco y las reglas de «Preguntas rápidas», el índice del buscador, el trayecto de Sobre mí y las cifras de la portada.';
  }

  const SUGERENCIAS = ['Resume el trayecto de Andrés', '¿Qué hacía en 2020?', '¿Cuánta experiencia tiene en MPOS?', '¿Qué dicen de él como mentor?', 'Compara ventas de e-commerce vs MPOS', 'Resuélveme 3x² + 2x − 5 = 0', '¿Qué herramientas usa?'];
  // Banco por intención: tres formas de preguntar lo mismo, y tres excepciones que toma otra capa.
  const PRUEBAS = {
    misma: ['¿Qué tanto sabe Andrés sobre MPOS?', '¿Cuánta experiencia tiene en MPOS?', '¿Tiene proyectos en MPOS?'],
    excepciones: [['¿Cuánto cobra por un proyecto de MPOS?', 'regla «no publicado»'], ['Mi terminal MPOS no me deja cobrar', 'fuera de alcance: soporte'], ['Dame las últimas 10 ventas de MPOS de la sucursal Providencia con Amex', 'tabla con datos ficticios']],
  };
  function pintarPruebas() {
    [['misma', 'banco: experiencia en MPOS'], ['excepciones', null]].forEach(function (g) {
      const ul = $('pruebas-' + g[0]);
      ul.textContent = '';
      PRUEBAS[g[0]].forEach(function (x) {
        const q = Array.isArray(x) ? x[0] : x;
        const li = el('li');
        const b = el('button', 'prueba', q);
        b.type = 'button';
        b.appendChild(el('span', 'prueba-a', '→ ' + (Array.isArray(x) ? x[1] : g[1])));
        b.addEventListener('click', function () { preguntar(q); log.scrollIntoView({ block: 'nearest' }); });
        li.appendChild(b);
        ul.appendChild(li);
      });
    });
  }
  function pintarSugerencias() {
    const ops = $('ops');
    ops.textContent = '';
    SUGERENCIAS.forEach(function (s) {
      const b = el('button', 'pr-op', s);
      b.type = 'button';
      b.addEventListener('click', function () { preguntar(s); });
      ops.appendChild(b);
    });
  }

  let ocupado = false;
  function preguntar(texto) {
    texto = texto.trim();
    if (!texto || ocupado || !B) return;
    yo(texto);
    if (est.n >= LIMITE) { escalon('limite', true); return; }
    const r = responder(texto);
    const yaEnCola = r.nueva && cola.some(function (x) { return limpio(x.q) === limpio(texto); });
    const costo = r.capa === 'ia' && !r.limite ? costoIa(texto, r.texto) : r.iaLigera ? costoLigero(texto) : null;
    est.n++;
    est.todoIa += costoSinCache(texto, r.texto);
    if (costo) { est.costo += costo.total; if (!costo.ligero) { est.ia++; est.ultimaIa = Date.now(); } } else est.sinIa++;
    function terminar() {
      ocupado = false;
      if (pensando) pensando.remove();
      mostrarRespuesta(r, texto, costo);
      if (ESCALERA[est.n]) escalon(ESCALERA[est.n]);
      if (r.nueva && !yaEnCola) {
        cola.unshift({ id: Date.now(), q: texto, r: r.texto, ver: r.ver });
        guardar(LS_COLA, cola);
        pintarCola();
      }
      pintarCapas(r);
      pintarSesion();
      const capa = CAPAS.find(function (c) { return c.id === r.capa; });
      $('ultima').textContent = costo && costo.ligero
        ? 'Respondió «Componentes»: la IA solo tradujo tu pregunta a un filtro (≈' + miles(costo.entrada) + ' tokens de entrada y ' + costo.salida + ' de salida: ' + usd(costo.total) + '). Las ventas se filtraron en tu navegador.'
        : costo
        ? 'Respondió la IA (simulada) en el servidor: ≈' + miles(costo.ficha) + ' tokens de la ficha (' + (costo.enCache ? 'leídos de la caché' : 'escritos en la caché') + ') + ' + costo.entrada + ' de tu pregunta, y ≈' + costo.salida + ' de salida: ' + usd(costo.total) + '. Sin caché habría costado ' + usd(costo.sinCache) + '. ' + (yaEnCola ? 'Esa pregunta ya estaba en la cola.' : 'Quedó en la cola de Andrés.')
        : 'Respondió «' + capa.n + '» en tu navegador: 0 tokens, $0.' + (r.limite ? ' Llegaste al límite de preguntas a la IA de esta visita.' : '');
    }
    let pensando = null;
    if (costo && !costo.ligero) {
      ocupado = true;
      pensando = el('p', 'pr-msg pr-resp pensando', 'Buscando en el sitio y redactando…');
      log.appendChild(pensando);
      bajar();
      window.setTimeout(terminar, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 150 : 700);
    } else terminar();
  }

  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    const q = $('q');
    const v = q.value;
    q.value = '';
    preguntar(v);
  });

  Promise.all(['datos/sim.json', 'datos/preguntas.json', 'datos/busqueda.json'].map(function (u) {
    return window.fetch(u).then(function (r) { if (!r.ok) throw new Error(u + ': HTTP ' + r.status); return r.json(); });
  })).then(function (x) {
    D = x[0];
    B = x[1];
    M = preparar(x[2]);
    $('cargando').textContent = 'Hola. Pregunta lo que quieras sobre la experiencia de Andrés, o prueba con una de las preguntas de abajo. A la derecha verás qué capa respondió y cuánto costó.';
    pintarSugerencias();
    pintarPruebas();
    pintarCapas(null);
    pintarSesion();
    pintarCola();
    pintarCostos();
  }).catch(function (e) {
    $('cargando').textContent = 'No se pudieron cargar los datos de la simulación (' + e.message + ').';
  });
}
