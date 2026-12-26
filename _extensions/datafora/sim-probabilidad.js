// Datáfora interactiva: simulaciones del capítulo 5 (probabilidad)
(function () {
  "use strict";
  const { E, C, P, SIMS, num, pct, plural, escala, marcas, linea, punto, barra, columna, texto, camino, curva, area,
    ejeX, ejeY, tirador, tramo, mezcla, capa, quieta, intervalos } = window.Datafora;

  // Ley de los grandes números ------------------------------------------------------
  const DADO = { justo: [1, 1, 1, 1, 1, 1].map((v) => v / 6), trucado: [0.15, 0.15, 0.25, 0.15, 0.15, 0.15] };
  const TOPE_DADO = 100000;
  const PUNTOS = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, 1], [-1, 1], [1, -1]],
    [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]]];
  SIMS["grandes-numeros"] = {
    llega: 450,
    estado: { dado: "justo", total: 10, semilla: 3 },
    controles: [
      { tipo: "opciones", k: "dado", nombre: "Dado", ops: [["justo", "Justo"], ["trucado", "Trucado"]] },
      { tipo: "acciones", nombre: "Lanzamientos", ops: [
        ["1", (e, a) => a.sumar("total", 1, TOPE_DADO), "Lanzar 1 vez"],
        ["10", (e, a) => a.sumar("total", 10, TOPE_DADO), "Lanzar 10 veces"],
        ["100", (e, a) => a.sumar("total", 100, TOPE_DADO), "Lanzar 100 veces"],
        ["1000", (e, a) => a.sumar("total", 1000, TOPE_DADO), "Lanzar 1000 veces"],
        ["10\u00a0000", (e, a) => a.sumar("total", 10000, TOPE_DADO), "Lanzar 10 000 veces"]],
        reiniciar: ["Empezar de nuevo", (e) => { e.total = 10; e.semilla++; }] },
    ],
    calcular(e) {
      const clave = `${e.dado}|${e.semilla}`;
      // Los lanzamientos ya hechos se conservan y solo se agregan los nuevos
      if (!this.memoria || this.memoria.clave !== clave || this.memoria.caras.length > e.total) {
        this.memoria = { clave, u: E.azar(e.semilla * 104729 + 1), caras: [], conteo: [0, 0, 0, 0, 0, 0], treses: [] };
      }
      const m = this.memoria, p = DADO[e.dado];
      while (m.caras.length < e.total) {
        let v = m.u(), cara = 0;
        while (cara < 5 && v >= p[cara]) { v -= p[cara]; cara++; }
        m.caras.push(cara);
        m.conteo[cara]++;
        m.treses.push(m.conteo[2]);
      }
      // Mientras se agregan lanzamientos, los dados a la vista no cambian
      if (!this.fluye || !m.vista) m.vista = m.caras.slice(-12);
      return { caras: m.vista, conteo: m.conteo, treses: m.treses, prop: m.conteo[2] / e.total };
    },
    dibujar(e, d, W) {
      const chico = this.compacto, lado = W >= 620 || chico, wA = lado ? W * 0.38 : W, hA = chico ? 206 : lado ? 300 : 190, hB = chico ? 206 : lado ? 300 : 220;
      const teorica = 1 / 6, tira = 58, cae = this.cae ?? 1;
      // Caras de los últimos lanzamientos; el más reciente queda a la derecha
      const cabe = Math.floor((W - 4) / 32), ult = d.caras.slice(-Math.min(cabe, 12));
      let dados = texto(2, 14, ult.length === 1 ? "Último lanzamiento" : `Últimos ${ult.length} lanzamientos`, "start", 'class="df-eje"');
      let fila = "";
      ult.forEach((cara, i) => {
        const x = 3 + i * 32, y = 24, fin = i === ult.length - 1, tres = cara === 2;
        let dado = barra(x, y, 26, 26, tres ? C.magenta : "#fff", `rx="5" stroke="${tres ? C.magenta : C.tinta2}" stroke-width="${fin ? 2.4 : 1}"`);
        for (const [a, b] of PUNTOS[cara]) dado += punto(x + 13 + 7 * a, y + 13 + 7 * b, 2.5, tres ? "#fff" : C.tinta);
        fila += capa(fin ? tramo(cae, 0.2, 0.8) : 1, dado);
      });
      // Con un lanzamiento nuevo, la fila se corre y el dado entra por la derecha
      dados += `<g transform="translate(${P(32 * (1 - tramo(cae, 0, 1)) * (ult.length < d.conteo.reduce((a, b) => a + b, 0) ? 1 : 0))} 0)">${fila}</g>`;
      // Barras por cara
      let x0 = chico ? 37 : 42, x1 = wA - (chico ? 6 : 10), y0 = 36, y1 = hA - 48;
      const tope = Math.max(0.4, ...d.conteo.map((c) => c / e.total)) * 1.05;
      let sy = escala(0, tope, y1, y0);
      let s = ejeY(sy, x0, x1, chico ? "Por cara" : "Proporción por cara", { fmt: (v) => pct(v, 0), cantidad: chico ? 3 : 4, aire: chico ? 4 : 8 });
      const paso = (x1 - x0) / 6;
      d.conteo.forEach((c, i) => {
        const alto = y1 - sy(c / e.total);
        s += columna(x0 + paso * (i + 0.12), y1 - alto, paso * 0.76, alto, i === 2 ? C.magenta : C.gris);
        s += texto(x0 + paso * (i + 0.5), y1 + 18, i + 1, "middle", i === 2 ? 'font-weight="600"' : "");
      });
      s += linea(x0, y1, x1, y1, C.tinta) + linea(x0, sy(teorica), x1, sy(teorica), C.tinta, 1.5, 'stroke-dasharray="4 4"');
      s += texto((x0 + x1) / 2, y1 + 40, "Cara del dado", "middle", 'class="df-eje"');
      // Proporción acumulada de 3, con eje logarítmico
      const dy = lado ? 0 : hA + 10;
      x0 = (lado ? wA + (chico ? 6 : 16) : 0) + (chico ? 37 : 42); x1 = W - (chico ? 20 : 14); y0 = dy + 36; y1 = dy + hB - 48;
      const fin = Math.max(100, e.total);
      const sx = escala(0, Math.log10(fin), x0, x1);
      sy = escala(0, 0.6, y1, y0);
      s += ejeY(sy, x0, x1, "Proporción de 3 acumulada", { fmt: (v) => pct(v, 0), cantidad: 3, izquierda: x0 - (chico ? 34 : 40), aire: chico ? 4 : 8 });
      const lista = [1, 10, 100, 1000, 10000, 100000].filter((v, i) => v <= fin && !(chico && fin > 1000 && i % 2)).map(Math.log10);
      s += ejeX(sx, y1, chico ? "Lanzamientos (esc. log.)" : "Lanzamientos (escala logarítmica)", { lista, fmt: (v) => num(10 ** v), arriba: y0 });
      s += linea(x0, sy(teorica), x1, sy(teorica), C.tinta, 1.5, 'stroke-dasharray="4 4"');
      const pts = [];
      const agregar = (i) => pts.push([sx(Math.log10(i + 1)), sy(Math.min(0.6, d.treses[i] / (i + 1)))]);
      // Un punto por píxel: en la escala logarítmica, los lanzamientos finales quedan muy juntos
      let i = 0;
      while (i < e.total - 1) {
        agregar(i);
        i = Math.max(i + 1, Math.ceil(10 ** sx.inversa(pts[pts.length - 1][0] + 0.8) - 1));
      }
      agregar(e.total - 1);
      s += camino(pts, C.magenta, 2) + punto(...pts[pts.length - 1], 5, C.magenta);
      return { alto: tira + dy + hB, svg: `${dados}<g transform="translate(0 ${tira})">${s}</g>` };
    },
    leyenda: [[C.tinta, "Probabilidad con un dado justo: 16.7\u00a0%", "dashed"]],
    cifras: (e, d) => [["Lanzamientos", num(e.total)], ["Veces que salió 3", num(d.conteo[2])],
      ["Proporción de 3", pct(d.prop), C.magenta]],
    lectura(e, d) {
      const dif = Math.abs(d.prop - DADO[e.dado][2]) * 100;
      if (e.dado === "trucado") {
        return e.total < 500
          ? `Con ${plural(e.total, "lanzamiento", "lanzamientos")} es difícil saber si el dado está trucado. La diferencia con 16.7\u00a0% podría deberse al azar.`
          : `La proporción de 3 se estabiliza cerca de 25\u00a0% y no de 16.7\u00a0%. Esa es la probabilidad de 3 en este dado trucado.`;
      }
      return `La proporción de 3 está a ${num(dif, 1)} puntos porcentuales de la probabilidad teórica. ${e.total < 1000
        ? "Con pocos lanzamientos, la proporción varía mucho por azar." : "Con muchos lanzamientos, la diferencia suele ser muy pequeña."}`;
    },
    codigo: (e) => `lanzamientos = sample(1:6, size = ${e.total}, replace = TRUE${e.dado === "trucado"
      ? ",\n                      prob = c(0.15, 0.15, 0.25, 0.15, 0.15, 0.15)" : ""})\n\n# Proporción de 3 después de cada lanzamiento\nproporcion = cumsum(lanzamientos == 3) / seq_along(lanzamientos)\n\nplot(proporcion, type = "l", log = "x")\nabline(h = 1/6, lty = 2)`,
  };

  // Distribuciones de probabilidad -------------------------------------------------------
  const f2 = (v) => num(v, 2), f1 = (v) => num(v, 1);
  const DIST = {
    binomial: { nombre: "Binomial", discreta: true, eje: "Número de éxitos", inicio: { n: 10, p: 0.5, a: 4, b: 6 },
      ctrl: [["n", "Intentos (<i>n</i>)", 1, 50, 1, num], ["p", "Probabilidad de éxito (<i>p</i>)", 0.05, 0.95, 0.05, f2]],
      dom: (e) => [0, e.n], f: (e) => (k) => E.dbinom(k, e.n, e.p),
      media: (e) => e.n * e.p, de: (e) => Math.sqrt(e.n * e.p * (1 - e.p)), r: ["binom", (e) => `size = ${e.n}, prob = ${e.p}`] },
    poisson: { nombre: "Poisson", discreta: true, eje: "Número de eventos", inicio: { l: 3, a: 0, b: 2 },
      ctrl: [["l", "Promedio de eventos (\u03bb)", 0.5, 15, 0.5, f1]],
      dom: () => [0, 25], f: (e) => (k) => E.dpois(k, e.l),
      media: (e) => e.l, de: (e) => Math.sqrt(e.l), r: ["pois", (e) => `lambda = ${e.l}`] },
    geometrica: { nombre: "Geométrica", discreta: true, eje: "Fracasos antes del primer éxito", inicio: { p: 0.3, a: 0, b: 2 },
      ctrl: [["p", "Probabilidad de éxito (<i>p</i>)", 0.1, 0.9, 0.05, f2]],
      dom: () => [0, 25], f: (e) => (k) => E.dgeom(k, e.p),
      media: (e) => (1 - e.p) / e.p, de: (e) => Math.sqrt(1 - e.p) / e.p, r: ["geom", (e) => `prob = ${e.p}`] },
    uniforme: { nombre: "Uniforme", eje: "Valores", inicio: { mn: 2, mx: 8, a: 3, b: 5 },
      ctrl: [["mn", "Mínimo", 0, 5, 0.5, f1], ["mx", "Máximo", 5.5, 10, 0.5, f1]],
      dom: () => [0, 10], f: (e) => (x) => E.dunif(x, e.mn, e.mx), F: (e) => (x) => E.punif(x, e.mn, e.mx),
      media: (e) => (e.mn + e.mx) / 2, de: (e) => (e.mx - e.mn) / Math.sqrt(12), r: ["unif", (e) => `min = ${e.mn}, max = ${e.mx}`] },
    exponencial: { nombre: "Exponencial", eje: "Tiempo hasta el evento", inicio: { l: 0.5, a: 0, b: 2 },
      ctrl: [["l", "Eventos por unidad de tiempo (\u03bb)", 0.1, 2, 0.1, f1]],
      dom: () => [0, 10], f: (e) => (x) => E.dexp(x, e.l), F: (e) => (x) => E.pexp(x, e.l),
      media: (e) => 1 / e.l, de: (e) => 1 / e.l, r: ["exp", (e) => `rate = ${e.l}`] },
    normal: { nombre: "Normal", eje: "Valores", inicio: { m: 0, s: 2, a: -2, b: 2 },
      ctrl: [["m", "Media (\u03bc)", -5, 5, 0.5, f1], ["s", "Desviación estándar (\u03c3)", 0.5, 4, 0.5, f1]],
      dom: () => [-12, 12], f: (e) => (x) => E.dnorm(x, e.m, e.s), F: (e) => (x) => E.pnorm(x, e.m, e.s),
      media: (e) => e.m, de: (e) => e.s, r: ["norm", (e) => `mean = ${e.m}, sd = ${e.s}`] },
    t: { nombre: "t de Student", eje: "Valores de <tspan font-style='italic'>t</tspan>", inicio: { gl: 4, a: -2, b: 2 }, referencia: true,
      ctrl: [["gl", "Grados de libertad", 1, 60, 1, num]],
      dom: () => [-5, 5], f: (e) => (x) => E.dt(x, e.gl), F: (e) => (x) => E.pt(x, e.gl),
      media: (e) => (e.gl > 1 ? 0 : NaN), de: (e) => (e.gl > 2 ? Math.sqrt(e.gl / (e.gl - 2)) : NaN), r: ["t", (e) => `df = ${e.gl}`] },
    chi: { nombre: "Chi cuadrado", eje: "Valores de \u03c7\u00b2", inicio: { gl: 5, a: 11, b: 40 }, tope: 0.5,
      ctrl: [["gl", "Grados de libertad", 1, 20, 1, num]],
      dom: () => [0, 40], f: (e) => (x) => E.dchisq(x, e.gl), F: (e) => (x) => E.pchisq(x, e.gl),
      media: (e) => e.gl, de: (e) => Math.sqrt(2 * e.gl), r: ["chisq", (e) => `df = ${e.gl}`] },
    f: { nombre: "F", eje: "Valores de <tspan font-style='italic'>F</tspan>", inicio: { gl1: 3, gl2: 40, a: 2.8, b: 6 }, tope: 1.5,
      ctrl: [["gl1", "Grados de libertad 1", 1, 20, 1, num], ["gl2", "Grados de libertad 2", 5, 100, 5, num]],
      dom: () => [0, 6], f: (e) => (x) => E.df(x, e.gl1, e.gl2), F: (e) => (x) => E.pf(x, e.gl1, e.gl2),
      media: (e) => e.gl2 / (e.gl2 - 2),
      de: (e) => (e.gl2 > 4 ? Math.sqrt(2 * e.gl2 ** 2 * (e.gl1 + e.gl2 - 2) / (e.gl1 * (e.gl2 - 2) ** 2 * (e.gl2 - 4))) : NaN),
      r: ["f", (e) => `df1 = ${e.gl1}, df2 = ${e.gl2}`] },
  };
  const pasoDist = (e) => (DIST[e.dist].discreta ? 1 : (DIST[e.dist].dom(e)[1] - DIST[e.dist].dom(e)[0]) / 100);
  const fmtDist = (e) => (v) => num(v, DIST[e.dist].discreta ? 0 : 2);
  // Un control por parámetro: cada distribución muestra solo los suyos
  const PARAMS = Object.entries(DIST).flatMap(([id, d]) => d.ctrl.map(([k, nombre, min, max, paso, fmt]) =>
    ({ tipo: "rango", k, nombre, min, max, paso, fmt, si: (e) => e.dist === id })));
  SIMS.distribuciones = {
    estado: { dist: "binomial", ...DIST.binomial.inicio },
    controles: [
      { tipo: "lista", k: "dist", nombre: "Distribución", grupos: [
        ["Discretas", ["binomial", "poisson", "geometrica"].map((k) => [k, DIST[k].nombre])],
        ["Continuas", ["uniforme", "exponencial", "normal", "t", "chi", "f"].map((k) => [k, DIST[k].nombre])]] },
      ...PARAMS,
      { tipo: "rango", k: "a", grupo: "Área", nombre: "Desde", min: (e) => DIST[e.dist].dom(e)[0], max: (e) => DIST[e.dist].dom(e)[1], paso: pasoDist, fmt: (v, e) => fmtDist(e)(v) },
      { tipo: "rango", k: "b", nombre: "Hasta", min: (e) => DIST[e.dist].dom(e)[0], max: (e) => DIST[e.dist].dom(e)[1], paso: pasoDist, fmt: (v, e) => fmtDist(e)(v) },
    ],
    alCambiar(e, k) {
      if (k === "dist") Object.assign(e, DIST[e.dist].inicio);
      const [mn, mx] = DIST[e.dist].dom(e);
      e.a = Math.max(mn, Math.min(mx, e.a)); e.b = Math.max(mn, Math.min(mx, e.b));
      if (e.a > e.b) { if (k === "a") e.b = e.a; else e.a = e.b; }
    },
    calcular(e) {
      const d = DIST[e.dist], f = d.f(e);
      let p = 0;
      if (d.discreta) for (let k = e.a; k <= e.b; k++) p += f(k);
      else p = d.F(e)(e.b) - d.F(e)(e.a);
      return { p, media: d.media(e), de: d.de(e) };
    },
    dibujar(e, d, W) {
      const def = DIST[e.dist], f = def.f(e), [mn, mx] = def.dom(e);
      const alto = this.compacto ? 260 : 330, x0 = 48, x1 = W - 12, y0 = 38, y1 = alto - 50;
      let tope = 0;
      if (def.discreta) for (let k = mn; k <= mx; k++) tope = Math.max(tope, f(k));
      else for (let i = 0; i <= 400; i++) tope = Math.max(tope, Math.min(def.tope || Infinity, f(mn + (mx - mn) * i / 400)));
      if (def.referencia) tope = Math.max(tope, 0.4);
      const sy = escala(0, tope * 1.06, y1, y0);
      const sx = def.discreta ? escala(mn - 0.6, mx + 0.6, x0, x1) : escala(mn, mx, x0, x1);
      let s = ejeY(sy, x0, x1, def.discreta ? "Probabilidad" : "Densidad");
      if (def.discreta) {
        const w = (sx(1) - sx(0)) * 0.78;
        for (let k = mn; k <= mx; k++) {
          s += columna(sx(k) - w / 2, sy(f(k)), w, y1 - sy(f(k)), k >= e.a && k <= e.b ? C.magenta : C.gris);
        }
        const lista = marcas(mn, mx, Math.max(3, (x1 - x0) / 50)).filter(Number.isInteger);
        s += ejeX(sx, y1, def.eje, { lista, fmt: (v) => num(v) });
      } else {
        s += area(f, sx, sy, e.a, e.b, C.magenta, 0.45);
        if (def.referencia) {
          s += camino(curva((x) => E.dnorm(x), sx, sy), C.tinta2, 1.5, 'stroke-dasharray="4 4"');
          s += texto(x1, y0 + 6, "Línea punteada: normal estándar", "end");
        }
        s += camino(curva(f, sx, sy, mn, mx, 500), C.tinta, 2) + ejeX(sx, y1, def.eje);
        for (const v of [e.a, e.b]) s += linea(sx(v), y1, sx(v), sy(Math.min(f(v), sy.dominio[1])), C.magenta, 1.5) + tirador(sx(v), y1, C.magenta);
        this.g = { sx, y1 };
      }
      if (def.discreta) this.g = null;
      return { alto, svg: s };
    },
    arrastre: {
      empieza(e, g, x, y) {
        if (!g || Math.abs(y - g.y1) > 60) return false;
        const da = Math.abs(x - g.sx(e.a)), db = Math.abs(x - g.sx(e.b));
        if (Math.min(da, db) > 26) return false;
        g.cual = da < db || (da === db && x < g.sx(e.a)) ? "a" : "b";
        return true;
      },
      mueve(e, g, x) {
        const [mn, mx] = DIST[e.dist].dom(e), paso = pasoDist(e);
        const v = mn + Math.round((Math.max(mn, Math.min(mx, g.sx.inversa(x))) - mn) / paso) * paso;
        e[g.cual] = g.cual === "a" ? Math.min(v, e.b) : Math.max(v, e.a);
      },
    },
    nota: (e) => (DIST[e.dist].discreta ? "" : "Los dos límites del área se pueden arrastrar."),
    cifras: (e, d) => [["Probabilidad", d.p > 0.0005 || d.p === 0 ? pct(d.p) : "menos de 0.1\u00a0%", C.magenta],
      ["Media", Number.isFinite(d.media) ? num(d.media, 2) : "No definida"],
      ["Desviación estándar", Number.isFinite(d.de) ? num(d.de, 2) : "No definida"]],
    lectura(e, d) {
      const def = DIST[e.dist], v = fmtDist(e);
      if (def.discreta) {
        const n = e.b - e.a + 1;
        return n === 1 ? `La probabilidad de obtener exactamente ${v(e.a)} es la altura de su barra.`
          : `La probabilidad de obtener de ${v(e.a)} a ${v(e.b)} es la suma de las alturas de ${n} barras.`;
      }
      if (e.a === e.b) return "Un solo valor no tiene área, por eso su probabilidad es 0. En una distribución continua se calcula la probabilidad de un rango.";
      if (e.dist === "t") return `El área entre ${v(e.a)} y ${v(e.b)} es la probabilidad. ${e.gl < 30 ? "Con pocos grados de libertad, las colas son más altas que las de la normal." : "Con muchos grados de libertad, la curva casi coincide con la normal."}`;
      return `La probabilidad de un valor entre ${v(e.a)} y ${v(e.b)} es el área sombreada bajo la curva.`;
    },
    codigo(e) {
      const def = DIST[e.dist], [nombre, args] = def.r, a = args(e), q = (v) => Number(v.toFixed(2));
      if (def.discreta) {
        return e.a === e.b ? `d${nombre}(${e.a}, ${a})` : `# Suma de las probabilidades de ${e.a} a ${e.b}\nsum(d${nombre}(${e.a}:${e.b}, ${a}))`;
      }
      return `# Área entre ${q(e.a)} y ${q(e.b)}\np${nombre}(${q(e.b)}, ${a}) -\n  p${nombre}(${q(e.a)}, ${a})`;
    },
  };

  // Distribución normal ----------------------------------------------------------------------
  SIMS.normal = {
    estado: { m: 50, s: 10, zona: "1", x: 65 },
    controles: [
      { tipo: "rango", k: "m", grupo: "Distribución", nombre: "Media (\u03bc)", min: 30, max: 70, paso: 1 },
      { tipo: "rango", k: "s", nombre: "Desviación estándar (\u03c3)", min: 4, max: 20, paso: 1 },
      { tipo: "opciones", k: "zona", grupo: "Área bajo la curva", nombre: "Límites", ops: [["1", "±1\u03c3"], ["2", "±2\u03c3"], ["3", "±3\u03c3"], ["x", "Un valor"]] },
      { tipo: "rango", k: "x", nombre: "Puntaje", min: 0, max: 100, paso: 1, si: (e) => e.zona === "x" },
    ],
    calcular(e) {
      const z = (e.x - e.m) / e.s;
      const [a, b] = e.zona === "x" ? [-Infinity, e.x] : [e.m - e.zona * e.s, e.m + e.zona * e.s];
      return { z, a, b, p: e.zona === "x" ? E.pnorm(z) : 2 * E.pnorm(Number(e.zona)) - 1 };
    },
    dibujar(e, d, W) {
      const alto = this.compacto ? 280 : 350, x0 = 12, x1 = W - 12, y0 = 40, y1 = alto - 76;
      const sx = escala(-10, 110, x0, x1), sy = escala(0, E.dnorm(0, 0, 4) * 1.02, y1, y0);
      // La altura se comprime para que se vean bien las curvas anchas
      const f = (x) => E.dnorm(x, e.m, e.s), tope = Math.max(f(e.m), 0.0399);
      const sv = escala(0, tope * 1.05, y1, y0);
      let s = area(f, sx, sv, Math.max(-10, d.a), Math.min(110, d.b), C.magenta, 0.5);
      if (e.m !== 50 || e.s !== 10) {
        s += camino(curva((x) => E.dnorm(x, 50, 10), sx, sv), C.tinta2, 1.5, 'stroke-dasharray="4 4"');
        s += texto(x0, 16, "Línea punteada: μ = 50, σ = 10");
      }
      s += camino(curva(f, sx, sv), C.tinta, 2);
      s += linea(sx(e.m), y1, sx(e.m), sv(f(e.m)), C.tinta, 1, 'stroke-dasharray="3 3"');
      s += ejeX(sx, y1, "");
      // Segundo eje: la misma escala en desviaciones estándar
      const yz = y1 + 42;
      const cada = sx(e.s) - sx(0) < 34 ? 2 : 1;
      for (let z = -6; z <= 6; z++) {
        const v = e.m + z * e.s;
        if (z % cada || v < -8 || v > 108) continue;
        s += linea(sx(v), yz - 12, sx(v), yz - 6, C.magenta, 1.5);
        s += texto(sx(v), yz + 8, z === 0 ? "\u03bc" : `${num(z)}\u03c3`, "middle", `fill="${C.magenta}"`);
      }
      s += texto((x0 + x1) / 2, yz + 30, W < 440 ? "Puntaje y desviaciones estándar" : "Puntaje y distancia a la media en desviaciones estándar", "middle", 'class="df-eje"');
      if (e.zona === "x") {
        s += linea(sx(e.x), y1, sx(e.x), y0 - 6, C.magenta, 2) + tirador(sx(e.x), y1, C.magenta);
        s += texto(Math.max(34, Math.min(W - 34, sx(e.x))), y0 - 12, `z = ${num(d.z, 2)}`, "middle", 'font-weight="600"');
      }
      this.g = { sx, y1 };
      return { alto, svg: s };
    },
    arrastre: {
      empieza: (e, g, x) => e.zona === "x" && Math.abs(x - g.sx(e.x)) < 26,
      mueve(e, g, x) { e.x = Math.round(Math.max(0, Math.min(100, g.sx.inversa(x)))); },
    },
    nota: (e) => (e.zona === "x" ? "La línea del puntaje se puede arrastrar." : ""),
    cifras: (e, d) => [[e.zona === "x" ? "Área a la izquierda" : "Área sombreada", pct(d.p), C.magenta],
      ...(e.zona === "x" ? [["Valor z", num(d.z, 2)]] : [["Desde", num(d.a)], ["Hasta", num(d.b)]])],
    lectura(e, d) {
      if (e.zona !== "x") return `El ${pct(d.p)} de los puntajes está entre ${num(d.a)} y ${num(d.b)}. El porcentaje no cambia con otra media o desviación estándar.`;
      if (e.x === e.m) return "El puntaje coincide con la media: la mitad de los puntajes es menor.";
      return `Un puntaje de ${e.x} está a ${num(Math.abs(d.z), 2)} desviaciones estándar por ${d.z > 0 ? "encima" : "debajo"} de la media y supera al ${pct(d.p)} de los puntajes.`;
    },
    codigo: (e, d) => e.zona === "x"
      ? `# Valor z\n(${e.x} - ${e.m}) / ${e.s}\n\n# Área a la izquierda de ${e.x}\npnorm(${e.x}, mean = ${e.m}, sd = ${e.s})`
      : `# Área entre ${d.a} y ${d.b}\npnorm(${d.b}, mean = ${e.m}, sd = ${e.s}) -\n  pnorm(${d.a}, mean = ${e.m}, sd = ${e.s})`,
  };
})();
