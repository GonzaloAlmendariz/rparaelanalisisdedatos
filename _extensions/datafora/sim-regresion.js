// Datáfora interactiva: simulaciones del capítulo 8 (regresión)
(function () {
  "use strict";
  const { E, C, P, SIMS, num, pct, plural, escala, marcas, linea, punto, barra, texto, camino, curva, area,
    ejeX, ejeY, tirador, tramo, mezcla, capa, intervalos } = window.Datafora;

  const f1 = (v) => num(v, 1);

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


  // Recta de regresión -------------------------------------------------------------------------------------------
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
      return { res, sce: res.reduce((s, r) => s + r * r, 0), minima: AJUSTE.sce };
    },
    preparar(e, av) {
      const t = tramo(av, 3, 4), lejos = Math.abs(e.a - AJUSTE.intercepto) + Math.abs(e.b - AJUSTE.pendiente) < 0.6;
      const a = lejos ? 10 : e.a, b = lejos ? 0 : e.b;
      return { ...e, ver: av < 1 ? "nada" : av < 2 ? "residuos" : "cuadrados", a: mezcla(a, AJUSTE.intercepto, t), b: mezcla(b, AJUSTE.pendiente, t) };
    },
    pasos: [
      { titulo: "Una recta", texto: "Cada punto es una vivienda. La recta da un precio esperado para cada distancia, y esta todavía no es la mejor." },
      { titulo: "Los residuos", texto: "El residuo de cada vivienda es la distancia vertical entre su precio y el que espera la recta." },
      { titulo: "Los cuadrados", texto: (e, d) => `Cada residuo se eleva al cuadrado. La suma de todas las áreas es ${num(d.sce)}.` },
      { titulo: "Los mínimos cuadrados", texto: (e, d) => `La recta gira hasta que la suma de las áreas es la menor posible: ${num(d.sce)}. Ninguna otra recta da una suma más baja.` },
    ],
    dibujar(e, d, W, av) {
      const crece = av === undefined ? 1 : av < 2 ? tramo(av, 1, 1.8) : 1, cuadro = av === undefined ? 1 : tramo(av, 2, 2.8);
      const alto = Math.min(420, Math.max(320, W * 0.62)), x0 = 40, x1 = W - 12, y0 = 38, y1 = alto - 50;
      const sx = escala(0, 4.4, x0, x1), sy = escala(0, 21, y1, y0);
      let s = ejeY(sy, x0, x1, "Precio (10\u00a0000 TWD/m²)", { aire: 15 }) + ejeX(sx, y1, "Distancia al metro (kilómetros)");
      const id = "df-recorte";
      s += `<clipPath id="${id}"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/></clipPath><g clip-path="url(#${id})">`;
      KM.forEach((x, i) => {
        const px = sx(x), pr = sy(e.a + e.b * x), py = sy(PRECIO[i]);
        if (e.ver === "residuos") s += linea(px, pr, px, mezcla(pr, py, crece), C.ocre, 1.6);
        if (e.ver === "cuadrados") {
          const l = Math.abs(pr - py), izq = d.res[i] < 0;
          s += linea(px, pr, px, py, C.ocre, 1.6);
          s += barra(izq ? px - l * cuadro : px, Math.min(pr, py), l * cuadro, l, C.ocre, `fill-opacity="0.16" stroke="${C.ocre}" stroke-opacity="0.7"`);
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

  // Correlación y pendiente ------------------------------------------------------------------------------------------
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
})();
