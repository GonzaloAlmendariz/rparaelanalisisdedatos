// Datáfora interactiva: simulaciones del libro "R para el análisis de datos".
// Funciona en el navegador, sin servidor ni bibliotecas externas.
// Cada <section class="datafora" data-sim="..."> de la página se convierte en una simulación.
(function () {
  "use strict";
  const E = window.DataforaEstadistica;

  // Colores de los gráficos del libro (estilos/tema_libro.R)
  const C = { magenta: "#a0134f", azul: "#7486ee", ocre: "#d99a2b", verde: "#4fa070",
    petroleo: "#0b5e90", gris: "#bdb4b8", suave: "#ece7e9", tinta: "#331723", tinta2: "#6a505b" };

  // Formatos -----------------------------------------------------------------
  function num(v, d = 0) {
    if (!Number.isFinite(v)) return "sin dato";
    const t = Math.abs(v).toFixed(d), signo = v < 0 && Number(t) !== 0 ? "\u2212" : "";
    let [entero, decimal] = t.split(".");
    if (entero.length > 4) entero = entero.replace(/\B(?=(\d{3})+$)/g, "\u00a0");
    return signo + entero + (decimal ? `.${decimal}` : "");
  }
  const pct = (v, d = 1) => num(100 * v, d) + "\u00a0%";
  const plural = (n, uno, varios) => `${num(n)}\u00a0${n === 1 ? uno : varios}`;

  // Piezas de los gráficos -----------------------------------------------------
  function escala(d0, d1, r0, r1) {
    const f = (v) => r0 + (v - d0) / (d1 - d0) * (r1 - r0);
    f.inversa = (p) => d0 + (p - r0) / (r1 - r0) * (d1 - d0);
    f.dominio = [d0, d1];
    f.rango = [r0, r1];
    return f;
  }
  function marcas(d0, d1, cantidad) {
    const bruto = (d1 - d0) / Math.max(1, cantidad), base = 10 ** Math.floor(Math.log10(bruto));
    const paso = [1, 2, 2.5, 5, 10].map((k) => k * base).find((k) => k >= bruto - 1e-12);
    const lista = [];
    for (let i = Math.ceil(d0 / paso - 1e-9); i * paso <= d1 + 1e-9 * paso; i++) lista.push(i * paso);
    const texto = String(Number(paso.toPrecision(3)));
    lista.decimales = texto.includes(".") ? texto.split(".")[1].length : 0;
    return lista;
  }
  const P = (v) => Math.round(v * 10) / 10;
  const linea = (x1, y1, x2, y2, color, grosor = 1, extra = "") =>
    `<line x1="${P(x1)}" y1="${P(y1)}" x2="${P(x2)}" y2="${P(y2)}" stroke="${color}" stroke-width="${grosor}" ${extra}/>`;
  const punto = (x, y, r, color, extra = "") =>
    `<circle cx="${P(x)}" cy="${P(y)}" r="${r}" fill="${color}" ${extra}/>`;
  const barra = (x, y, w, h, color, extra = "") =>
    `<rect x="${P(x)}" y="${P(y)}" width="${P(Math.max(0, w))}" height="${P(Math.max(0, h))}" fill="${color}" ${extra}/>`;
  // El borde blanco separa el rótulo de las líneas que quedan detrás
  const texto = (x, y, t, ancla = "start", extra = "") =>
    `<text x="${P(x)}" y="${P(y)}" text-anchor="${ancla}" ${extra}>${t}</text>`;
  const trazo = (puntos) => puntos.map(([x, y], i) => `${i ? "L" : "M"}${P(x)} ${P(y)}`).join("");
  const camino = (puntos, color, grosor = 2, extra = "") =>
    `<path d="${trazo(puntos)}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-linejoin="round" ${extra}/>`;

  function curva(f, sx, sy, desde = sx.dominio[0], hasta = sx.dominio[1], n = 240) {
    const puntos = [];
    for (let i = 0; i <= n; i++) {
      const x = desde + (hasta - desde) * i / n;
      puntos.push([sx(x), sy(Math.min(f(x), sy.dominio[1]))]);
    }
    return puntos;
  }
  function area(f, sx, sy, desde, hasta, color, opacidad = 0.5) {
    desde = Math.max(desde, sx.dominio[0]);
    hasta = Math.min(hasta, sx.dominio[1]);
    if (hasta <= desde) return "";
    const p = curva(f, sx, sy, desde, hasta, 160);
    return `<path d="${trazo([[sx(desde), sy(0)], ...p, [sx(hasta), sy(0)]])}Z" fill="${color}" fill-opacity="${opacidad}"/>`;
  }
  function ejeX(sx, y, titulo, { fmt, arriba, lista } = {}) {
    const [a, b] = sx.rango;
    const m = lista || marcas(...sx.dominio, Math.max(3, (b - a) / 80));
    let s = "";
    for (const v of m) {
      if (arriba !== undefined) s += linea(sx(v), arriba, sx(v), y, C.suave);
      s += texto(sx(v), y + 18, fmt ? fmt(v) : num(v, m.decimales), "middle");
    }
    s += linea(a, y, b, y, C.tinta, 1);
    if (titulo) s += texto((a + b) / 2, y + 40, titulo, "middle", 'class="df-eje"');
    return s;
  }
  function ejeY(sy, x0, x1, titulo, { fmt, cantidad = 4, lista, aire = 8 } = {}) {
    const m = lista || marcas(...sy.dominio, cantidad);
    let s = "";
    for (const v of m) {
      s += linea(x0, sy(v), x1, sy(v), C.suave);
      s += texto(x0 - aire, sy(v) + 4, fmt ? fmt(v, m.decimales) : num(v, m.decimales), "end");
    }
    if (titulo) s += texto(2, sy(sy.dominio[1]) - 12, titulo, "start", 'class="df-eje"');
    return s;
  }
  const tirador = (x, y, color) =>
    punto(x, y, 9, color, 'stroke="#fff" stroke-width="2.5" class="df-tirador"');

  // Datos de las viviendas del capítulo 8 ----------------------------------------
  // 40 de las 414 filas de datos/taiwan_casas.csv: [distancia en metros, precio].
  // Su recta y su correlación casi coinciden con las de la base completa.
  const CASAS = [[393, 2.3], [1867, 10.77], [942, 13.16], [208, 13.83], [368, 12.8], [1406, 14.52],
    [1713, 8.71], [472, 11.04], [4082, 4.81], [251, 12.53], [2175, 9.71], [4067, 3.51], [391, 11.92],
    [1402, 12.8], [492, 12.13], [2185, 7.75], [4067, 6.26], [641, 11.35], [1940, 9.47], [415, 9.83],
    [617, 12.8], [1159, 4.18], [124, 13.4], [515, 11.32], [718, 16.73], [3948, 7.66], [289, 15.55],
    [578, 12.59], [1360, 8.59], [90, 17.03], [293, 19.15], [330, 15.67], [184, 13.74], [105, 14.22],
    [2409, 7.47], [205, 16.67], [384, 17.79], [217, 12.41], [176, 12.38], [816, 10.77]];
  const KM = CASAS.map((c) => c[0] / 1000), PRECIO = CASAS.map((c) => c[1]);
  const AJUSTE = E.regresion(KM, PRECIO);

  const SIMS = {};

  // 1. Correlación ------------------------------------------------------------------
  SIMS.correlacion = {
    estado: { forma: "lineal", r: 0.7, n: 60, atipico: false, ax: 2.6, ay: -2.6, semilla: 12 },
    controles: [
      { tipo: "opciones", k: "forma", nombre: "Relación", ops: [["lineal", "Lineal"], ["curva", "Curva"]] },
      { tipo: "rango", k: "r", nombre: "Correlación (<i>r</i>)", min: -1, max: 1, paso: 0.05, fmt: (v) => num(v, 2), si: (e) => e.forma === "lineal" },
      { tipo: "rango", k: "n", nombre: "Número de casos", min: 10, max: 200, paso: 5 },
      { tipo: "interruptor", k: "atipico", nombre: "Caso atípico" },
      { tipo: "rango", k: "ax", nombre: "Valor de X", min: -4, max: 4, paso: 0.1, fmt: (v) => num(v, 1), si: (e) => e.atipico },
      { tipo: "rango", k: "ay", nombre: "Valor de Y", min: -4, max: 4, paso: 0.1, fmt: (v) => num(v, 1), si: (e) => e.atipico },
      { tipo: "acciones", ops: [["Generar otros datos", (e) => { e.semilla++; }]] },
    ],
    calcular(e) {
      const u = E.azar(e.semilla * 7919 + 5), x = [], ruido = [];
      for (let i = 0; i < e.n; i++) { x.push(E.rnorm(u)); ruido.push(E.rnorm(u)); }
      const est = (v) => { const m = E.media(v), s = E.desviacion(v); return v.map((a) => (a - m) / s); };
      const zx = est(x);
      let y;
      if (e.forma === "lineal") {
        // Se quita del ruido lo que comparte con X: así r es exactamente la elegida
        const g = E.regresion(zx, ruido);
        const zr = est(ruido.map((v, i) => v - g.intercepto - g.pendiente * zx[i]));
        y = zx.map((v, i) => e.r * v + Math.sqrt(1 - e.r * e.r) * zr[i]);
      } else {
        // X simétrica alrededor de 0: la curva es clara y la correlación lineal, casi nula
        for (let i = 0; i < e.n; i++) zx[i] = -2.4 + 4.8 * i / (e.n - 1);
        y = zx.map((v, i) => 0.95 * v * v - 2.3 + 0.35 * ruido[i]);
      }
      const base = E.regresion(zx, y);
      const todo = e.atipico ? E.regresion([...zx, e.ax], [...y, e.ay]) : base;
      return { x: zx, y, base, todo };
    },
    dibujar(e, d, W) {
      const alto = Math.min(400, Math.max(300, W * 0.62)), x0 = 34, x1 = W - 10, y0 = 14, y1 = alto - 50;
      const sx = escala(-4.2, 4.2, x0, x1), sy = escala(-4.2, 4.2, y1, y0);
      let s = ejeX(sx, y1, "Variable X", { arriba: y0, lista: [-4, -2, 0, 2, 4] }) + ejeY(sy, x0, x1, "", { lista: [-4, -2, 0, 2, 4] });
      s += texto(x0 + 4, y0 + 10, "Variable Y", "start", 'class="df-eje"');
      const recta = (g, color, extra) => {
        const pts = [];
        for (let i = 0; i <= 60; i++) {
          const x = -4.2 + 8.4 * i / 60, y = g.intercepto + g.pendiente * x;
          if (Math.abs(y) <= 4.2) pts.push([sx(x), sy(y)]);
        }
        return pts.length > 1 ? camino(pts, color, 2, extra) : "";
      };
      for (let i = 0; i < d.x.length; i++) {
        s += punto(sx(d.x[i]), sy(Math.max(-4.2, Math.min(4.2, d.y[i]))), 4, C.azul, 'fill-opacity="0.75"');
      }
      if (e.atipico) s += recta(d.base, C.tinta2, 'stroke-dasharray="4 5"');
      s += recta(d.todo, C.magenta);
      if (e.atipico) {
        s += tirador(sx(e.ax), sy(e.ay), C.magenta);
        this.g = { sx, sy };
      }
      return { alto, svg: s };
    },
    arrastre: {
      empieza: (e, g, x, y) => e.atipico && Math.hypot(x - g.sx(e.ax), y - g.sy(e.ay)) < 28,
      mueve(e, g, x, y) {
        const lim = (v) => Math.round(10 * Math.max(-4, Math.min(4, v))) / 10;
        e.ax = lim(g.sx.inversa(x)); e.ay = lim(g.sy.inversa(y));
      },
    },
    nota: (e) => (e.atipico ? "El caso atípico se puede arrastrar." : ""),
    cifras: (e, d) => [["Correlación (<i>r</i>)", num(d.todo.r, 2), C.magenta],
      ...(e.atipico ? [["Sin el caso atípico", num(d.base.r, 2)]] : [])],
    lectura(e, d) {
      const r = d.todo.r;
      if (e.atipico) return `Un solo caso cambia la correlación de ${num(d.base.r, 2)} a ${num(r, 2)}. La línea punteada es la recta sin ese caso.`;
      if (e.forma === "curva") return `X y Y están relacionadas, pero la correlación es ${num(r, 2)}, porque solo mide la relación lineal.`;
      if (Math.abs(r) > 0.995) return "Todos los puntos están sobre la recta.";
      if (Math.abs(r) < 0.025) return "No hay relación lineal: conocer X no ayuda a anticipar Y.";
      return `Cuando X aumenta, Y tiende a ${r > 0 ? "aumentar" : "disminuir"}. Los puntos se acercan más a la recta cuanto más cerca está <i>r</i> de ${r > 0 ? "1" : "\u22121"}.`;
    },
    codigo: (e) => e.forma === "lineal"
      ? `x = rnorm(${e.n})\ny = ${e.r.toFixed(2)} * x + sqrt(1 - ${e.r < 0 ? `(${e.r.toFixed(2)})` : e.r.toFixed(2)}^2) * rnorm(${e.n})\n${e.atipico ? `\n# Caso atípico\nx = c(x, ${e.ax})\ny = c(y, ${e.ay})\n` : ""}\ncor(x, y)\nplot(x, y)`
      : `x = seq(-2.4, 2.4, length.out = ${e.n})\ny = 0.95 * x^2 - 2.3 + rnorm(${e.n}, sd = 0.35)\n${e.atipico ? `\n# Caso atípico\nx = c(x, ${e.ax})\ny = c(y, ${e.ay})\n` : ""}\ncor(x, y)\nplot(x, y)`,
  };

  // 2. Ley de los grandes números ------------------------------------------------------
  const DADO = { justo: [1, 1, 1, 1, 1, 1].map((v) => v / 6), trucado: [0.15, 0.15, 0.25, 0.15, 0.15, 0.15] };
  const TOPE_DADO = 100000;
  SIMS["grandes-numeros"] = {
    estado: { dado: "justo", total: 10, semilla: 3 },
    controles: [
      { tipo: "opciones", k: "dado", nombre: "Dado", ops: [["justo", "Justo"], ["trucado", "Trucado"]] },
      { tipo: "acciones", nombre: "Lanzamientos", ops: [
        ["1", (e, a) => a.sumar("total", 1, TOPE_DADO), "Lanzar 1 vez"],
        ["10", (e, a) => a.sumar("total", 10, TOPE_DADO), "Lanzar 10 veces"],
        ["100", (e, a) => a.sumar("total", 100, TOPE_DADO), "Lanzar 100 veces"],
        ["1000", (e, a) => a.sumar("total", 1000, TOPE_DADO), "Lanzar 1000 veces"],
        ["10\u00a0000", (e, a) => a.sumar("total", 10000, TOPE_DADO), "Lanzar 10 000 veces"]] },
      { tipo: "acciones", ops: [["Empezar de nuevo", (e) => { e.total = 10; e.semilla++; }]] },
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
      return { conteo: m.conteo, treses: m.treses, prop: m.conteo[2] / e.total };
    },
    dibujar(e, d, W) {
      const lado = W >= 620, wA = lado ? W * 0.38 : W, hA = lado ? 300 : 190;
      const teorica = 1 / 6;
      // Barras por cara
      let x0 = 42, x1 = wA - 10, y0 = 36, y1 = hA - 48;
      const tope = Math.max(0.4, ...d.conteo.map((c) => c / e.total)) * 1.05;
      let sy = escala(0, tope, y1, y0);
      let s = ejeY(sy, x0, x1, "Proporción por cara", { fmt: (v) => pct(v, 0) });
      const paso = (x1 - x0) / 6;
      d.conteo.forEach((c, i) => {
        const alto = y1 - sy(c / e.total);
        s += barra(x0 + paso * (i + 0.15), y1 - alto, paso * 0.7, alto, i === 2 ? C.magenta : C.gris);
        s += texto(x0 + paso * (i + 0.5), y1 + 18, i + 1, "middle", i === 2 ? 'font-weight="600"' : "");
      });
      s += linea(x0, y1, x1, y1, C.tinta) + linea(x0, sy(teorica), x1, sy(teorica), C.tinta, 1.5, 'stroke-dasharray="4 4"');
      s += texto((x0 + x1) / 2, y1 + 40, "Cara del dado", "middle", 'class="df-eje"');
      // Proporción acumulada de 3, con eje logarítmico
      const dy = lado ? 0 : hA + 10;
      x0 = (lado ? wA + 16 : 0) + 42; x1 = W - 14; y0 = dy + 36; y1 = dy + (lado ? 300 : 220) - 48;
      const fin = Math.max(100, e.total);
      const sx = escala(0, Math.log10(fin), x0, x1);
      sy = escala(0, 0.6, y1, y0);
      s += ejeY(sy, x0, x1, "Proporción de 3 acumulada", { fmt: (v) => pct(v, 0), cantidad: 3 });
      const lista = [1, 10, 100, 1000, 10000, 100000].filter((v) => v <= fin).map(Math.log10);
      s += ejeX(sx, y1, "Lanzamientos (escala logarítmica)", { lista, fmt: (v) => num(10 ** v), arriba: y0 });
      s += linea(x0, sy(teorica), x1, sy(teorica), C.tinta, 1.5, 'stroke-dasharray="4 4"');
      s += texto(x1, sy(0.6) + 12, "Dado justo: 16.7\u00a0%", "end") +
        linea(x1 - 30, sy(0.6) + 18, x1 - 30, sy(teorica) - 3, C.tinta2, 0.8);
      const pts = [];
      let ultimo = -1;
      for (let i = 0; i < e.total; i++) {
        const px = sx(Math.log10(i + 1));
        if (px - ultimo > 0.8 || i === e.total - 1) {
          pts.push([px, sy(Math.min(0.6, d.treses[i] / (i + 1)))]);
          ultimo = px;
        }
      }
      s += camino(pts, C.magenta, 2) + punto(...pts[pts.length - 1], 4.5, C.magenta);
      return { alto: dy + (lado ? 300 : 220), svg: s };
    },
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

  // 3. Distribuciones de probabilidad -------------------------------------------------------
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
      { tipo: "rango", k: "a", nombre: "Desde", min: (e) => DIST[e.dist].dom(e)[0], max: (e) => DIST[e.dist].dom(e)[1], paso: pasoDist, fmt: (v, e) => fmtDist(e)(v) },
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
      const alto = 330, x0 = 48, x1 = W - 12, y0 = 38, y1 = alto - 50;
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
          s += barra(sx(k) - w / 2, sy(f(k)), w, y1 - sy(f(k)), k >= e.a && k <= e.b ? C.magenta : C.gris);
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

  // 4. Distribución normal ----------------------------------------------------------------------
  SIMS.normal = {
    estado: { m: 50, s: 10, zona: "1", x: 65 },
    controles: [
      { tipo: "rango", k: "m", nombre: "Media (\u03bc)", min: 30, max: 70, paso: 1 },
      { tipo: "rango", k: "s", nombre: "Desviación estándar (\u03c3)", min: 4, max: 20, paso: 1 },
      { tipo: "opciones", k: "zona", nombre: "Área", ops: [["1", "±1\u03c3"], ["2", "±2\u03c3"], ["3", "±3\u03c3"], ["x", "Un valor"]] },
      { tipo: "rango", k: "x", nombre: "Puntaje", min: 0, max: 100, paso: 1, si: (e) => e.zona === "x" },
    ],
    calcular(e) {
      const z = (e.x - e.m) / e.s;
      const [a, b] = e.zona === "x" ? [-Infinity, e.x] : [e.m - e.zona * e.s, e.m + e.zona * e.s];
      return { z, a, b, p: e.zona === "x" ? E.pnorm(z) : 2 * E.pnorm(Number(e.zona)) - 1 };
    },
    dibujar(e, d, W) {
      const alto = 350, x0 = 12, x1 = W - 12, y0 = 40, y1 = alto - 76;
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

  // 5. Teorema del límite central -------------------------------------------------------------------
  const POBLACION = {
    asimetrica: { nombre: "Asimétrica", media: 25, de: 15, f: (x) => (x < 10 ? 0 : Math.exp(-(x - 10) / 15) / 15),
      valor: (u) => 10 - 15 * Math.log(1 - u()), r: (n) => `10 + rexp(${n}, rate = 1/15)` },
    bimodal: { nombre: "Bimodal", media: 50, de: Math.sqrt(449), f: (x) => (E.dnorm(x, 30, 7) + E.dnorm(x, 70, 7)) / 2,
      valor: (u) => (u() < 0.5 ? 30 : 70) + 7 * E.rnorm(u), r: (n) => `sample(c(30, 70), ${n}, replace = TRUE) + rnorm(${n}, sd = 7)` },
    uniforme: { nombre: "Uniforme", media: 50, de: 100 / Math.sqrt(12), f: (x) => E.dunif(x, 0, 100),
      valor: (u) => 100 * u(), r: (n) => `runif(${n}, min = 0, max = 100)` },
    normal: { nombre: "Normal", media: 50, de: 12, f: (x) => E.dnorm(x, 50, 12),
      valor: (u) => 50 + 12 * E.rnorm(u), r: (n) => `rnorm(${n}, mean = 50, sd = 12)` },
  };
  const TOPE_MUESTRAS = 10000;
  SIMS["limite-central"] = {
    estado: { pob: "asimetrica", n: 5, total: 200, semilla: 8 },
    controles: [
      { tipo: "lista", k: "pob", nombre: "Forma de la población", grupos: [[null, Object.entries(POBLACION).map(([k, v]) => [k, v.nombre])]] },
      { tipo: "rango", k: "n", nombre: "Tamaño de cada muestra (<i>n</i>)", min: 1, max: 100, paso: 1 },
      { tipo: "acciones", nombre: "Muestras nuevas", ops: [
        ["1", (e, a) => a.sumar("total", 1, TOPE_MUESTRAS), "Extraer 1 muestra"],
        ["100", (e, a) => a.sumar("total", 100, TOPE_MUESTRAS), "Extraer 100 muestras"],
        ["1000", (e, a) => a.sumar("total", 1000, TOPE_MUESTRAS), "Extraer 1000 muestras"]] },
      { tipo: "acciones", ops: [["Empezar de nuevo", (e) => { e.total = 1; e.semilla++; }]] },
    ],
    calcular(e) {
      const clave = `${e.pob}|${e.n}|${e.semilla}`, pob = POBLACION[e.pob];
      if (!this.memoria || this.memoria.clave !== clave || this.memoria.medias.length > e.total) {
        this.memoria = { clave, u: E.azar(e.semilla * 15485863 + 11), medias: [], ultima: [] };
      }
      const m = this.memoria;
      while (m.medias.length < e.total) {
        m.ultima = Array.from({ length: e.n }, () => pob.valor(m.u));
        m.medias.push(E.media(m.ultima));
      }
      return { medias: m.medias, ultima: m.ultima, ee: pob.de / Math.sqrt(e.n), centro: E.media(m.medias), de: E.desviacion(m.medias) };
    },
    dibujar(e, d, W) {
      const pob = POBLACION[e.pob], x0 = 12, x1 = W - 12;
      const sx = escala(0, 100, x0, x1);
      // Población, con la última muestra marcada debajo de la curva
      let y0 = 28, y1 = 118;
      let tope = 0;
      for (let x = 0; x <= 100; x++) tope = Math.max(tope, pob.f(x));
      let sy = escala(0, tope * 1.08, y1, y0);
      let s = texto(x0, 14, "Población", "start", 'class="df-eje"');
      s += area(pob.f, sx, sy, 0, 100, C.azul, 0.4) + camino(curva(pob.f, sx, sy, 0, 100, 400), C.azul, 2);
      s += linea(x0, y1, x1, y1, C.tinta);
      const ultima = d.medias[d.medias.length - 1];
      s += texto(x0, y1 + 20, `Última muestra: ${plural(e.n, "caso", "casos")}`, "start", 'class="df-eje"');
      const ym = y1 + 38;
      for (const v of d.ultima) if (v >= 0 && v <= 100) s += punto(sx(v), ym, 4, C.azul, 'fill-opacity="0.55"');
      s += `<path d="M${P(sx(ultima))} ${ym + 8}l6 11h-12z" fill="${C.magenta}"/>`;
      const alLado = sx(ultima) > W - 150;
      s += texto(sx(ultima) + (alLado ? -11 : 11), ym + 19, `Media: ${num(ultima, 1)}`, alLado ? "end" : "start");
      // Medias de todas las muestras, en el mismo eje
      y0 = ym + 58; y1 = y0 + 150;
      const paso = [0.25, 0.5, 1, 2, 2.5, 5].find((v) => v >= d.ee / 3.6) || 5;
      const cajas = new Array(Math.ceil(100 / paso)).fill(0);
      for (const v of d.medias) { const i = Math.floor(v / paso); if (i >= 0 && i < cajas.length) cajas[i]++; }
      const dens = (c) => c / d.medias.length / paso, normal = (x) => E.dnorm(x, pob.media, d.ee);
      tope = Math.max(normal(pob.media), ...(e.total >= 30 ? cajas.map(dens) : [0]));
      sy = escala(0, tope * 1.08, y1, y0);
      s += texto(x0, y0 - 14, `Medias de ${plural(e.total, "muestra", "muestras")}`, "start", 'class="df-eje"');
      if (e.total < 30) {
        // Con pocas muestras se ve cada media por separado
        const pila = {};
        for (const v of d.medias) {
          const i = Math.round(v / 1.5); pila[i] = (pila[i] || 0) + 1;
          s += punto(sx(v), y1 - 6 - 10 * (pila[i] - 1), 4.5, C.magenta, 'fill-opacity="0.8"');
        }
      } else {
        cajas.forEach((c, i) => {
          if (c) s += barra(sx(i * paso) + 0.4, sy(dens(c)), sx(paso) - sx(0) - 0.8, y1 - sy(dens(c)), C.verde, 'fill-opacity="0.75"');
        });
      }
      s += camino(curva(normal, sx, sy, 0, 100, 500), C.tinta, 1.8, 'stroke-dasharray="5 4"');
      s += ejeX(sx, y1, W < 440 ? "Valores" : "Valores (línea punteada: normal que predice el teorema)");
      return { alto: y1 + 50, svg: s };
    },
    cifras: (e, d) => [["Media de la población", num(POBLACION[e.pob].media)], ["Media de las medias", num(d.centro, 1), C.verde],
      ["Error estándar (\u03c3/\u221an)", num(d.ee, 1)], ["Desviación de las medias", Number.isFinite(d.de) ? num(d.de, 1) : "Falta otra muestra", C.verde]],
    lectura(e) {
      if (e.n === 1) return "Con muestras de un solo caso, las medias se reparten igual que la población.";
      if (e.total < 30) return `Cada punto es la media de una muestra de ${e.n} casos. Con más muestras aparece la forma de la distribución muestral.`;
      if (e.pob === "normal") return "Si la población es normal, las medias siguen una distribución normal con cualquier tamaño de muestra.";
      return e.n < 30
        ? "La población no es normal, pero las medias se concentran alrededor de la media de la población. Al aumentar el tamaño de la muestra, su forma se acerca a la normal."
        : "Aunque la población no es normal, la distribución de las medias se parece mucho a una normal y es más angosta cuanto mayor es la muestra.";
    },
    codigo: (e) => `medias = replicate(${e.total}, {\n  muestra = ${POBLACION[e.pob].r(e.n)}\n  mean(muestra)\n})\n\nhist(medias)\nmean(medias)\nsd(medias)`,
  };

  // 6. Intervalos de confianza ---------------------------------------------------------------------------
  const TOPE_INTERVALOS = 5000, FILAS = 100;
  SIMS["intervalos-confianza"] = {
    estado: { p: 0.4, n: 200, nivel: 0.95, total: 100, semilla: 7 },
    controles: [
      { tipo: "opciones", k: "nivel", nombre: "Nivel de confianza", ops: [[0.8, "80\u00a0%"], [0.9, "90\u00a0%"], [0.95, "95\u00a0%"], [0.99, "99\u00a0%"]] },
      { tipo: "rango", k: "n", nombre: "Tamaño de cada muestra (<i>n</i>)", min: 50, max: 1500, paso: 50, fmt: (v) => num(v) },
      { tipo: "rango", k: "p", nombre: "Proporción en la población", min: 0.1, max: 0.9, paso: 0.05, fmt: (v) => pct(v, 0) },
      { tipo: "acciones", nombre: "Muestras nuevas", ops: [
        ["1", (e, a) => a.sumar("total", 1, TOPE_INTERVALOS), "Extraer 1 muestra"],
        ["100", (e, a) => a.sumar("total", 100, TOPE_INTERVALOS), "Extraer 100 muestras"],
        ["1000", (e, a) => a.sumar("total", 1000, TOPE_INTERVALOS), "Extraer 1000 muestras"]] },
      { tipo: "acciones", ops: [["Empezar de nuevo", (e) => { e.total = 1; e.semilla++; }]] },
    ],
    calcular(e) {
      // Cada muestra conserva su número aleatorio. Al mover un control se ve
      // cómo cambian los mismos intervalos, no otros.
      if (!this.memoria || this.memoria.semilla !== e.semilla || this.memoria.u.length > e.total) {
        this.memoria = { semilla: e.semilla, azar: E.azar(e.semilla * 32452843 + 2), u: [] };
      }
      const m = this.memoria;
      while (m.u.length < e.total) m.u.push(m.azar());
      const z = E.qnorm(1 - (1 - e.nivel) / 2), valor = E.binomialInversa(e.n, e.p);
      let aciertos = 0;
      const lista = m.u.map((u) => {
        const est = valor(u) / e.n, margen = z * Math.sqrt(est * (1 - est) / e.n);
        const contiene = est - margen <= e.p && e.p <= est + margen;
        if (contiene) aciertos++;
        return { est, a: est - margen, b: est + margen, contiene };
      });
      return { lista, aciertos, z, margen: z * Math.sqrt(e.p * (1 - e.p) / e.n) };
    },
    dibujar(e, d, W) {
      const alto = W < 440 ? 340 : 420, x0 = 20, x1 = W - 20, y0 = 34, y1 = alto - 50;
      const mitad = 0.28, ini = Math.max(0, e.p - mitad), fin = Math.min(1, e.p + mitad);
      const sx = escala(ini, fin, x0, x1), visibles = d.lista.slice(-FILAS), paso = (y1 - y0 - 6) / FILAS;
      let s = ejeX(sx, y1, "Proporción estimada en cada muestra", { fmt: (v) => pct(v, 0), arriba: y0 });
      visibles.forEach((i, k) => {
        const y = y0 + 4 + paso * (k + 0.5), color = i.contiene ? C.azul : C.magenta;
        s += linea(sx(Math.max(ini, i.a)), y, sx(Math.min(fin, i.b)), y, color, i.contiene ? 1.6 : 2.6);
        s += punto(sx(i.est), y, i.contiene ? 1.4 : 2.2, i.contiene ? C.tinta : C.magenta);
      });
      s += linea(sx(e.p), y0 - 6, sx(e.p), y1, C.tinta, 1.8);
      s += texto(sx(e.p), y0 - 14, `Población: ${pct(e.p, 0)}`, "middle", 'font-weight="600"');
      return { alto, svg: s };
    },
    leyenda: [[C.azul, "Contiene la proporción de la población"], [C.magenta, "No la contiene"]],
    cifras: (e, d) => [["Intervalos", num(e.total)], ["Contienen el valor", num(d.aciertos), C.azul],
      ["Porcentaje", pct(d.aciertos / e.total)], ["Margen de error", `±${num(100 * d.margen, 1)} puntos`]],
    lectura(e, d) {
      const fuera = e.total - d.aciertos;
      if (e.total === 1) return `Este intervalo va de ${pct(d.lista[0].a)} a ${pct(d.lista[0].b)} y ${fuera ? "no contiene" : "contiene"} la proporción de la población. En una investigación real solo se obtiene uno y no se sabe si la contiene.`;
      const vistos = e.total > FILAS ? ` El gráfico muestra los últimos ${FILAS}.` : "";
      return `${num(d.aciertos)} de ${num(e.total)} intervalos (${pct(d.aciertos / e.total)}) contienen la proporción de la población. El nivel de confianza de ${pct(e.nivel, 0)} es el porcentaje que se espera al repetir el muestreo muchas veces.${vistos}`;
    },
    codigo: (e) => `p = ${Number(e.p.toFixed(2))}     # proporción en la población\nn = ${e.n}     # tamaño de cada muestra\nz = qnorm(${Number((1 - (1 - e.nivel) / 2).toFixed(4))})\n\nestimada = rbinom(${e.total}, size = n, prob = p) / n\nee = sqrt(estimada * (1 - estimada) / n)\n\n# Proporción de intervalos que contienen p\nmean(estimada - z * ee <= p & p <= estimada + z * ee)`,
  };

  // 7. Tipos de error -----------------------------------------------------------------------------------------
  SIMS["tipos-error"] = {
    estado: { alfa: 0.05, h1: 0.7, n: 100 },
    controles: [
      { tipo: "rango", k: "alfa", nombre: "Nivel de significancia (\u03b1)", min: 0.005, max: 0.2, paso: 0.005, fmt: (v) => pct(v) },
      { tipo: "rango", k: "h1", nombre: "Apoyo real en la población", min: 0.61, max: 0.8, paso: 0.01, fmt: (v) => pct(v, 0) },
      { tipo: "rango", k: "n", nombre: "Personas encuestadas (<i>n</i>)", min: 30, max: 1000, paso: 10 },
    ],
    calcular: (e) => E.erroresTipo(0.6, e.h1, e.n, e.alfa),
    dibujar(e, d, W) {
      const alto = 340, x0 = 12, x1 = W - 12, y0 = 62, y1 = alto - 50;
      const sx = escala(0.42, 0.98, x0, x1);
      const f0 = (x) => E.dnorm(x, 0.6, d.ee0), f1 = (x) => E.dnorm(x, e.h1, d.ee1);
      const sy = escala(0, Math.max(f0(0.6), f1(e.h1)) * 1.02, y1, y0);
      let s = barra(sx(d.critico), y0 - 28, x1 - sx(d.critico), y1 - y0 + 28, C.magenta, 'fill-opacity="0.05"');
      s += area(f1, sx, sy, d.critico, 1, C.verde, 0.4) + area(f1, sx, sy, 0, d.critico, C.ocre, 0.55);
      s += area(f0, sx, sy, d.critico, 1, C.magenta, 0.75);
      s += camino(curva(f0, sx, sy, 0.42, 0.98, 500), C.azul, 2.4) + camino(curva(f1, sx, sy, 0.42, 0.98, 500), C.verde, 2.4);
      s += texto(sx(0.6) - 14, sy(f0(0.6)) + 4, "Si H\u2080 es cierta", "end");
      s += texto(Math.min(W - 104, Math.max(sx(e.h1) + 14, sx(d.critico) + 8)), sy(f1(e.h1)) + 4, `Apoyo real: ${pct(e.h1, 0)}`);
      s += ejeX(sx, y1, "Apoyo estimado en la encuesta", { fmt: (v) => pct(v, 0) });
      const xc = sx(d.critico);
      s += linea(xc, y1, xc, y0 - 34, C.tinta, 2) + tirador(xc, y1, C.tinta);
      s += texto(xc - 8, 16, "No se rechaza H\u2080", "end") + texto(xc + 8, 16, "Se rechaza H\u2080", "start", 'font-weight="600"');
      this.g = { sx, d };
      return { alto, svg: s };
    },
    arrastre: {
      empieza: (e, g, x) => Math.abs(x - g.sx(g.d.critico)) < 26,
      mueve(e, g, x) {
        const alfa = 1 - E.pnorm(g.sx.inversa(x), 0.6, g.d.ee0);
        e.alfa = Math.round(Math.max(0.005, Math.min(0.2, alfa)) * 200) / 200;
      },
    },
    nota: () => "La línea del valor crítico se puede arrastrar.",
    leyenda: [[C.magenta, "Error tipo I (\u03b1)"], [C.ocre, "Error tipo II (\u03b2)"], [C.verde, "Poder (1 \u2212 \u03b2)"]],
    cifras: (e, d) => [["Error tipo I (\u03b1)", pct(d.alfa), C.magenta], ["Error tipo II (\u03b2)", pct(d.beta), C.ocre],
      ["Poder (1 \u2212 \u03b2)", pct(d.poder), C.verde], ["Valor crítico", pct(d.critico)]],
    lectura(e, d) {
      const cien = Math.round(100 * d.poder);
      return `La hipótesis nula dice que el apoyo es de 60\u00a0% o menos. Si en realidad es de ${pct(e.h1, 0)}, ${cien === 0 ? "menos de 1" : cien === 100 && d.poder < 1 ? "casi 100" : cien} de cada 100 encuestas de ${num(e.n)} personas lo detectarían.`;
    },
    codigo: (e) => `h0 = 0.60\nh1 = ${Number(e.h1.toFixed(2))}\nn = ${e.n}\nalfa = ${Number(e.alfa.toFixed(3))}\n\n# Valor crítico, si H0 es cierta\ncritico = qnorm(1 - alfa, mean = h0, sd = sqrt(h0 * (1 - h0) / n))\n\n# Error tipo II y poder, si el apoyo real es h1\nbeta = pnorm(critico, mean = h1, sd = sqrt(h1 * (1 - h1) / n))\nc(critico = critico, beta = beta, poder = 1 - beta)`,
  };

  // 8. Recta de regresión -------------------------------------------------------------------------------------------
  const XR = 3.6; // lugar del segundo punto de apoyo de la recta, en kilómetros
  SIMS["recta-regresion"] = {
    estado: { a: 10, b: 0, ver: "residuos" },
    controles: [
      { tipo: "rango", k: "a", nombre: "Intercepto (\u03b1)", min: 0, max: 20, paso: 0.1, fmt: f1 },
      { tipo: "rango", k: "b", nombre: "Pendiente (\u03b2)", min: -5, max: 5, paso: 0.1, fmt: f1 },
      { tipo: "opciones", k: "ver", nombre: "Errores", ops: [["nada", "Ninguno"], ["residuos", "Residuos"], ["cuadrados", "Cuadrados"]] },
      { tipo: "acciones", ops: [["Ajustar por mínimos cuadrados", (e, a) => a.llevar({ a: AJUSTE.intercepto, b: AJUSTE.pendiente })]] },
    ],
    calcular(e) {
      const res = KM.map((x, i) => PRECIO[i] - e.a - e.b * x);
      return { res, sce: res.reduce((s, r) => s + r * r, 0) };
    },
    dibujar(e, d, W) {
      const alto = Math.min(420, Math.max(320, W * 0.62)), x0 = 40, x1 = W - 12, y0 = 38, y1 = alto - 50;
      const sx = escala(0, 4.4, x0, x1), sy = escala(0, 21, y1, y0);
      let s = ejeY(sy, x0, x1, "Precio (10\u00a0000 TWD/m²)", { aire: 15 }) + ejeX(sx, y1, "Distancia al metro (kilómetros)");
      const id = "df-recorte";
      s += `<clipPath id="${id}"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/></clipPath><g clip-path="url(#${id})">`;
      KM.forEach((x, i) => {
        const px = sx(x), pr = sy(e.a + e.b * x), py = sy(PRECIO[i]);
        if (e.ver === "residuos") s += linea(px, pr, px, py, C.ocre, 1.6);
        if (e.ver === "cuadrados") {
          const l = Math.abs(pr - py), izq = d.res[i] < 0;
          s += barra(izq ? px - l : px, Math.min(pr, py), l, l, C.ocre, `fill-opacity="0.16" stroke="${C.ocre}" stroke-opacity="0.7"`);
        }
      });
      s += camino([[sx(0), sy(e.a)], [sx(4.4), sy(e.a + 4.4 * e.b)]], C.magenta, 2.6) + "</g>";
      KM.forEach((x, i) => { s += punto(sx(x), sy(PRECIO[i]), 4, C.azul, 'fill-opacity="0.85"'); });
      const yb = Math.max(0, Math.min(21, e.a + XR * e.b));
      s += tirador(sx(0), sy(e.a), C.magenta) + tirador(sx(XR), sy(yb), C.magenta);
      this.g = { sx, sy, yb };
      return { alto, svg: s };
    },
    arrastre: {
      empieza(e, g, x, y) {
        const da = Math.hypot(x - g.sx(0), y - g.sy(e.a)), db = Math.hypot(x - g.sx(XR), y - g.sy(g.yb));
        if (Math.min(da, db) > 28) return false;
        g.cual = da < db ? "a" : "b"; g.fijo = e.a + XR * e.b;
        return true;
      },
      mueve(e, g, x, y) {
        const v = Math.max(0, Math.min(21, g.sy.inversa(y)));
        const lim = (n, t) => Math.max(-t, Math.min(t, Math.round(n * 10) / 10));
        if (g.cual === "a") { e.a = Math.min(20, Math.max(0, Math.round(v * 10) / 10)); e.b = lim((g.fijo - e.a) / XR, 5); }
        else e.b = lim((v - e.a) / XR, 5);
      },
    },
    nota: () => "Los dos puntos de la recta se pueden arrastrar.",
    cifras: (e, d) => [["Ecuación", `<i>y</i> = ${num(e.a, 1)} ${e.b < -0.049 ? "\u2212" : "+"} ${num(Math.abs(e.b), 1)}<i>x</i>`, C.magenta],
      ["Suma de cuadrados", num(d.sce), C.ocre], ["Mínima posible", num(AJUSTE.sce)]],
    lectura(e, d) {
      const mas = d.sce / AJUSTE.sce - 1;
      if (mas < 0.002) return `Esta es la recta de mínimos cuadrados. Por cada kilómetro más de distancia, el precio esperado baja ${num(-AJUSTE.pendiente, 1)} unidades, es decir, ${num(Math.round(-AJUSTE.pendiente * 100) * 100)} TWD por metro cuadrado.`;
      if (mas < 0.05) return "La recta está muy cerca de la de mínimos cuadrados.";
      return `Los residuos son las distancias verticales entre cada vivienda y la recta. La suma de sus cuadrados es ${num(d.sce / AJUSTE.sce, 1)} veces la mínima posible.`;
    },
    codigo: (e) => `casas = read_csv("datos/taiwan_casas.csv") %>%\n  mutate(distancia_km = dist_to_mrt_m / 1000)\n\n# Suma de cuadrados de la recta elegida\nresiduos = casas$price_twd_msq -\n  (${Number(e.a.toFixed(1))} + ${e.b < 0 ? `(${Number(e.b.toFixed(1))})` : Number(e.b.toFixed(1))} * casas$distancia_km)\nsum(residuos^2)\n\n# Recta de mínimos cuadrados\nlm(price_twd_msq ~ distancia_km, data = casas)`,
    pie: "La simulación usa 40 de las 414 viviendas del capítulo 8. Con la base completa, las sumas de cuadrados son mayores.",
  };

  // 9. Correlación y pendiente ------------------------------------------------------------------------------------------
  const DIST_U = { m: ["Metros", 1000, "metros", 0, "metro más"], km: ["Kilómetros", 1, "kilómetros", 0, "kilómetro más"] };
  const PRECIO_U = { diez: ["10\u00a0000 TWD", 1, "10\u00a0000 TWD/m²", "decenas de miles de TWD"], uno: ["TWD", 10000, "TWD/m²", "TWD"] };
  SIMS["correlacion-pendiente"] = {
    estado: { x: "m", y: "diez" },
    controles: [
      { tipo: "opciones", k: "x", nombre: "Unidad de la distancia", ops: Object.entries(DIST_U).map(([k, v]) => [k, v[0]]) },
      { tipo: "opciones", k: "y", nombre: "Unidad del precio por m²", ops: Object.entries(PRECIO_U).map(([k, v]) => [k, v[0]]) },
    ],
    calcular(e) {
      const fx = DIST_U[e.x][1], fy = PRECIO_U[e.y][1];
      return { fx, fy, ...E.regresion(KM.map((v) => v * fx), PRECIO.map((v) => v * fy)) };
    },
    dibujar(e, d, W) {
      const alto = 330, x0 = 62, x1 = W - 14, y0 = 38, y1 = alto - 50;
      const sx = escala(0, 4.4 * d.fx, x0, x1), sy = escala(0, 21 * d.fy, y1, y0);
      let s = ejeY(sy, x0, x1, `Precio (${PRECIO_U[e.y][2]})`) + ejeX(sx, y1, `Distancia al metro (${DIST_U[e.x][2]})`);
      KM.forEach((x, i) => { s += punto(sx(x * d.fx), sy(PRECIO[i] * d.fy), 4, C.azul, 'fill-opacity="0.8"'); });
      const y = (x) => d.intercepto + d.pendiente * x;
      s += camino([[sx(0), sy(y(0))], [sx(4.4 * d.fx), sy(y(4.4 * d.fx))]], C.magenta, 2.6);
      return { alto, svg: s };
    },
    decimales: (d) => (Math.abs(d.pendiente) < 0.1 ? 4 : Math.abs(d.pendiente) < 100 ? 1 : 0),
    cifras(e, d) { return [["Pendiente (\u03b2)", num(d.pendiente, this.decimales(d)), C.magenta], ["Correlación (<i>r</i>)", num(d.r, 2), C.azul]]; },
    lectura(e, d) {
      return `Por cada ${DIST_U[e.x][4]}, el precio esperado baja ${num(-d.pendiente, this.decimales(d))} ${PRECIO_U[e.y][3]} por metro cuadrado. Al cambiar la unidad cambia la pendiente, pero no la nube de puntos ni la correlación.`;
    },
    codigo: (e) => `casas = read_csv("datos/taiwan_casas.csv") %>%\n  mutate(distancia = dist_to_mrt_m${e.x === "km" ? " / 1000" : ""},\n         precio = price_twd_msq${e.y === "uno" ? " * 10000" : ""})\n\ncoef(lm(precio ~ distancia, data = casas))\ncor(casas$precio, casas$distancia)`,
    pie: "La simulación usa 40 de las 414 viviendas del capítulo 8. Con la base completa, los resultados cambian ligeramente.",
  };

  // Montaje --------------------------------------------------------------------------------------------------------------
  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)");
  let contador = 0;

  function crear(etiqueta, clase, html) {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (html !== undefined) el.innerHTML = html;
    return el;
  }

  function montar(caja) {
    const base = SIMS[caja.dataset.sim];
    if (!base || caja.dataset.lista) return;
    caja.dataset.lista = "1";
    const sim = Object.create(base), estado = { ...base.estado }, id = `df${++contador}`;
    const valor = (v) => (typeof v === "function" ? v(estado) : v);

    caja.textContent = "";
    const cabeza = crear("div", "df-cabeza", `<p class="df-marca">Datáfora interactiva</p><div class="df-titulo" role="heading" aria-level="${caja.dataset.nivel || 3}" id="${id}-t">${caja.dataset.titulo}</div>`);
    if (caja.dataset.enlace) {
      const a = crear("a", "df-enlace", caja.dataset.enlaceTexto);
      a.href = caja.dataset.enlace;
      cabeza.append(a);
    }
    caja.setAttribute("aria-labelledby", `${id}-t`);
    const cuerpo = crear("div", "df-cuerpo"), vista = crear("div", "df-vista"), mandos = crear("div", "df-mandos");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("role", "img");
    const leyenda = crear("ul", "df-leyenda", (sim.leyenda || []).map(([c, t]) => `<li><b class="df-color" style="background:${c}"></b>${t}</li>`).join(""));
    const nota = crear("p", "df-nota"), cifras = crear("dl", "df-cifras"), lectura = crear("p", "df-lectura");
    const aviso = crear("p", "df-oculto");
    aviso.setAttribute("aria-live", "polite");
    vista.append(svg);
    if (sim.leyenda) vista.append(leyenda);
    vista.append(nota);
    const resultado = crear("div", "df-resultado");
    resultado.append(cifras, lectura);
    cuerpo.append(vista, mandos, resultado);
    const codigo = crear("details", "df-codigo", "<summary>Código en R</summary>");
    const pre = crear("pre"), copiar = crear("button", "df-boton", "Copiar");
    copiar.type = "button";
    codigo.append(pre, copiar);
    caja.append(cabeza, cuerpo, aviso);
    if (sim.pie) caja.append(crear("p", "df-pie", sim.pie));
    caja.append(codigo);
    copiar.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent);
        copiar.textContent = "Copiado";
      } catch {
        // Sin permiso para el portapapeles, el código queda seleccionado
        window.getSelection().selectAllChildren(pre);
        copiar.textContent = "Código seleccionado";
      }
      setTimeout(() => { copiar.textContent = "Copiar"; }, 2000);
    });

    // Controles
    let cuadro = 0;
    const cortar = () => { cancelAnimationFrame(cuadro); cuadro = 0; };
    const cambiar = (k, v) => { cortar(); estado[k] = v; if (sim.alCambiar) sim.alCambiar(estado, k); pintar(); };
    function animar(duracion, paso) {
      cortar();
      if (quieto.matches) { paso(1); pintar(); return; }
      const inicio = performance.now();
      const mover = (ahora) => {
        const t = Math.max(0, Math.min(1, (ahora - inicio) / duracion));
        paso(t);
        cuadro = t < 1 ? requestAnimationFrame(mover) : 0;
        pintar();
      };
      cuadro = requestAnimationFrame(mover);
    }
    const acciones = {
      // Agrega casos poco a poco para que se vea cómo se forma el resultado
      sumar(k, cantidad, tope) {
        const desde = estado[k], hasta = Math.min(tope, desde + cantidad);
        if (cantidad === 1) { cortar(); estado[k] = hasta; pintar(); return; }
        animar(900, (t) => { estado[k] = t === 1 ? hasta : Math.max(estado[k], Math.round(desde + (hasta - desde) * t * t)); });
      },
      llevar(destino) {
        const desde = { ...estado };
        animar(700, (t) => { for (const k in destino) estado[k] = desde[k] + (destino[k] - desde[k]) * (1 - (1 - t) ** 3); });
      },
    };

    const piezas = base.controles.map((c, i) => {
      const cid = `${id}-c${i}`;
      if (c.tipo === "rango") {
        const el = crear("div", "df-campo", `<label for="${cid}">${c.nombre}</label><output for="${cid}"></output><input type="range" id="${cid}">`);
        const [, salida, entrada] = el.children;
        entrada.addEventListener("input", () => cambiar(c.k, Number(entrada.value)));
        return { c, el, poner() {
          const mn = valor(c.min), mx = valor(c.max), t = c.fmt ? c.fmt(estado[c.k], estado) : num(estado[c.k]);
          entrada.min = mn; entrada.max = mx; entrada.step = valor(c.paso); entrada.value = estado[c.k];
          entrada.style.setProperty("--df-lleno", `${100 * (estado[c.k] - mn) / (mx - mn)}%`);
          salida.textContent = t; entrada.setAttribute("aria-valuetext", t);
        } };
      }
      if (c.tipo === "opciones") {
        const el = crear("fieldset", "df-campo", `<legend>${c.nombre}</legend><div class="df-opciones">${c.ops.map(([, t], j) =>
          `<label><input type="radio" name="${cid}" value="${j}"><span>${t}</span></label>`).join("")}</div>`);
        el.addEventListener("change", (ev) => cambiar(c.k, c.ops[Number(ev.target.value)][0]));
        const radios = el.querySelectorAll("input");
        return { c, el, poner() { c.ops.forEach(([v], j) => { radios[j].checked = v === estado[c.k]; }); } };
      }
      if (c.tipo === "lista") {
        const opcion = ([v, t]) => `<option value="${v}">${t}</option>`;
        const el = crear("div", "df-campo", `<label for="${cid}">${c.nombre}</label><select id="${cid}">${c.grupos.map(([g, ops]) =>
          (g ? `<optgroup label="${g}">${ops.map(opcion).join("")}</optgroup>` : ops.map(opcion).join(""))).join("")}</select>`);
        const lista = el.querySelector("select");
        lista.addEventListener("change", () => cambiar(c.k, lista.value));
        return { c, el, poner() { lista.value = estado[c.k]; } };
      }
      if (c.tipo === "interruptor") {
        const el = crear("div", "df-campo df-marcar", `<label><input type="checkbox"> ${c.nombre}</label>`);
        const casilla = el.querySelector("input");
        casilla.addEventListener("change", () => cambiar(c.k, casilla.checked));
        return { c, el, poner() { casilla.checked = estado[c.k]; } };
      }
      const el = crear("div", "df-campo");
      if (c.nombre) {
        el.append(crear("span", "df-nombre", c.nombre));
        el.setAttribute("role", "group");
        el.setAttribute("aria-label", c.nombre);
      }
      const fila = crear("div", "df-botones");
      for (const [t, hacer, completo] of c.ops) {
        const b = crear("button", "df-boton", c.nombre ? `+${t}` : t);
        b.type = "button";
        if (completo) b.setAttribute("aria-label", completo);
        b.addEventListener("click", () => {
          if (hacer.length < 2) { cortar(); hacer(estado); pintar(); } else hacer(estado, acciones);
        });
        fila.append(b);
      }
      el.append(fila);
      return { c, el, poner() {} };
    });
    mandos.append(...piezas.map((p) => p.el));

    // Dibujo
    let ancho = 0, voz;
    function pintar() {
      if (!ancho) return;
      const d = sim.calcular(estado), { alto, svg: dibujo } = sim.dibujar(estado, d, ancho);
      svg.setAttribute("viewBox", `0 0 ${ancho} ${alto}`);
      svg.style.height = `${alto}px`;
      svg.innerHTML = dibujo.replaceAll("df-recorte", `${id}-recorte`);
      for (const p of piezas) { p.el.hidden = Boolean(p.c.si && !p.c.si(estado)); if (!p.el.hidden) p.poner(); }
      cifras.innerHTML = sim.cifras(estado, d).map(([n, v, color]) =>
        `<div><dt>${color ? `<b class="df-color" style="background:${color}"></b>` : ""}<span>${n}</span></dt><dd>${v}</dd></div>`).join("");
      const frase = sim.lectura(estado, d), ayuda = sim.nota ? sim.nota(estado) : "";
      lectura.innerHTML = frase;
      nota.textContent = ayuda;
      nota.hidden = !ayuda;
      pre.textContent = sim.codigo(estado, d);
      svg.setAttribute("aria-label", `Gráfico. ${lectura.textContent}`);
      caja.classList.toggle("df-moviendo", cuadro !== 0);
      clearTimeout(voz);
      // Los lectores de pantalla anuncian el resultado cuando el control se detiene
      voz = setTimeout(() => { if (caja.contains(document.activeElement)) aviso.textContent = lectura.textContent; }, 700);
    }

    // Arrastre dentro del gráfico. Cada arrastre tiene también un control.
    if (sim.arrastre) {
      let activo = false;
      const lugar = (ev) => { const r = svg.getBoundingClientRect(); return [(ev.clientX - r.left) * ancho / r.width, ev.clientY - r.top]; };
      const puede = (ev) => { const guardado = sim.g && sim.g.cual, si = sim.arrastre.empieza(estado, sim.g, ...lugar(ev)); if (sim.g && !si) sim.g.cual = guardado; return si; };
      svg.addEventListener("pointerdown", (ev) => {
        if (!puede(ev)) return;
        cortar(); activo = true; svg.setPointerCapture(ev.pointerId); svg.classList.add("df-arrastrando"); ev.preventDefault();
      });
      svg.addEventListener("pointermove", (ev) => {
        if (!activo) { svg.style.cursor = puede(ev) ? "grab" : ""; return; }
        const antes = sim.g;
        sim.arrastre.mueve(estado, sim.g, ...lugar(ev));
        pintar();
        // El dibujo nuevo conserva qué punto se está moviendo
        if (sim.g) { sim.g.cual = antes.cual; sim.g.fijo = antes.fijo; }
      });
      const soltar = () => { activo = false; svg.classList.remove("df-arrastrando"); };
      svg.addEventListener("pointerup", soltar);
      svg.addEventListener("pointercancel", soltar);
      // Con el dedo, la página no se desplaza solo si se toca un punto que se arrastra
      svg.addEventListener("touchstart", (ev) => { if (activo || puede(ev.touches[0])) ev.preventDefault(); }, { passive: false });
    }

    new ResizeObserver(() => {
      const nuevo = Math.floor(vista.clientWidth);
      if (nuevo && nuevo !== ancho) { ancho = nuevo; pintar(); }
    }).observe(vista);
    ancho = Math.floor(vista.clientWidth);
    pintar();
    caja.datafora = { estado, pintar, sim };
  }

  // Página de la Datáfora: una simulación a la vez, cada una con su dirección -----------------------------------
  function montarPanel(panel) {
    const lista = JSON.parse(panel.querySelector("script").textContent), titulo = document.title;
    panel.textContent = "";
    const nav = crear("nav", "df-indice"), eleccion = crear("div", "df-campo df-eleccion"), lugar = crear("div", "df-lugar");
    nav.setAttribute("aria-label", "Simulaciones");
    const grupos = [...new Set(lista.map((s) => s.capitulo))];
    nav.innerHTML = grupos.map((g) => `<p>${g}</p><ul>${lista.filter((s) => s.capitulo === g).map((s) =>
      `<li><a href="#${s.id}">${s.titulo}</a></li>`).join("")}</ul>`).join("");
    eleccion.innerHTML = `<label for="df-elegir">Simulación</label><select id="df-elegir">${grupos.map((g) =>
      `<optgroup label="${g}">${lista.filter((s) => s.capitulo === g).map((s) => `<option value="${s.id}">${s.titulo}</option>`).join("")}</optgroup>`).join("")}</select>`;
    panel.append(nav, eleccion, lugar);
    const select = eleccion.querySelector("select");
    select.addEventListener("change", () => { location.hash = select.value; });
    const cajas = {};
    function abrir() {
      const id = decodeURIComponent(location.hash.slice(1)), s = lista.find((x) => x.id === id) || lista[0];
      for (const k in cajas) cajas[k].hidden = k !== s.id;
      if (!cajas[s.id]) {
        const caja = crear("section", "datafora");
        Object.assign(caja.dataset, { sim: s.id, titulo: s.titulo, nivel: "2", enlace: s.enlace, enlaceTexto: "Explicación en el libro" });
        cajas[s.id] = caja;
        lugar.append(caja);
        montar(caja);
      }
      nav.querySelectorAll("a").forEach((a) => {
        if (a.getAttribute("href") === `#${s.id}`) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      });
      select.value = s.id;
      document.title = location.hash ? `${s.titulo}. ${titulo}` : titulo;
    }
    window.addEventListener("hashchange", abrir);
    abrir();
  }

  function iniciar() {
    document.querySelectorAll(".datafora-panel").forEach(montarPanel);
    document.querySelectorAll(".datafora[data-sim]").forEach(montar);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
