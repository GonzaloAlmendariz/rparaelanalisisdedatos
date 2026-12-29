// Datáfora interactiva: simulaciones del capítulo 8 (regresión)
(function () {
  "use strict";
  const { E, C, P, SIMS, num, pct, valorP, plural, escala, marcas, linea, punto, barra, columna, texto, camino, curva, area,
    ejeX, ejeY, tirador, tramo, mezcla, capa, nube, quieta, intervalos, apunte } = window.Datafora;

  const f1 = (v) => num(v, 1);

  // Datos de las viviendas del capítulo 8 ----------------------------------------
  // Fuente: I-Cheng Yeh (2018), Real Estate Valuation, UCI Machine Learning Repository,
  // https://doi.org/10.24432/C5J30W, licencia CC BY 4.0. Aquí el precio está en 10 000 TWD por metro cuadrado.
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
  const NOTA_RESIDUO = KM.reduce((m, x, i) => (x > 1.2 && x < 1.6 && PRECIO[i] > PRECIO[m] ? i : m), KM.findIndex((x) => x > 1.2 && x < 1.6)); // la vivienda más cara entre 1.2 y 1.6 km
  SIMS["recta-regresion"] = {
    estado: { a: 10, b: 0, ver: "residuos" },
    controles: [
      { tipo: "rango", k: "a", nombre: "Intercepto (\u03b1)", min: 0, max: 20, paso: 0.1, fmt: f1 },
      { tipo: "rango", k: "b", nombre: "Pendiente (\u03b2)", min: -5, max: 5, paso: 0.1, fmt: f1 },
      { tipo: "acciones", principal: 0, ops: [["Ajustar por mínimos cuadrados", (e, a) => a.llevar({ a: AJUSTE.intercepto, b: AJUSTE.pendiente })]] },
      { tipo: "opciones", k: "ver", nombre: "Errores", ops: [["nada", "Ninguno"], ["residuos", "Residuos"], ["cuadrados", "Cuadrados"]] },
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
      { titulo: "Una recta", texto: "Cada punto es una vivienda. La recta da un precio esperado para cada distancia. Esta recta todavía no es la que mejor se ajusta a los datos." },
      { titulo: "Residuos", texto: "El residuo de cada vivienda es la distancia vertical entre su precio y el que estima la recta." },
      { titulo: "Cuadrados", texto: (e, d) => `Cada residuo se eleva al cuadrado. La suma de todas las áreas es ${num(d.sce)}.` },
      { titulo: "Mínimos cuadrados", texto: (e, d) => `La recta gira hasta que la suma de las áreas es la menor posible: ${num(d.sce)}. Ese es el criterio de los mínimos cuadrados, y ninguna otra recta da una suma más baja.` },
    ],
    dibujar(e, d, W, av) {
      const crece = av === undefined ? 1 : av < 2 ? tramo(av, 1, 1.8) : 1, cuadro = av === undefined ? 1 : tramo(av, 2, 2.8);
      const alto = this.compacto ? 290 : Math.min(420, Math.max(320, W * 0.62)), x0 = 40, x1 = W - 12, y0 = 38, y1 = alto - 50;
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
      KM.forEach((x, i) => { s += punto(sx(x), sy(PRECIO[i]), 4.2, C.azul, 'fill-opacity="0.9" stroke="#fff" stroke-width="0.8"'); });
      const yb = Math.max(0, Math.min(21, e.a + XR * e.b));
      s += tirador(sx(0), sy(e.a), C.magenta) + tirador(sx(XR), sy(yb), C.magenta);
      if (av === undefined && e.ver !== "nada") {
        // Señala el residuo de una vivienda con espacio libre a su derecha
        const i = NOTA_RESIDUO, py = sy(PRECIO[i]), pr = sy(e.a + e.b * KM[i]), libre = e.a + 2 * e.b < 14.5 && e.a + 4.4 * e.b < 14.5;
        if (libre && Math.abs(py - pr) > 14) s += apunte(e.ver === "cuadrados" ? "el área es el\nresiduo al cuadrado" : W < 340 ? "residuo: diferencia\nentre el precio real\ny el estimado" : "residuo: diferencia entre el\nprecio real y el estimado", [sx(this.compacto ? 1.75 : 2), sy(18.6)], [sx(KM[i]) + 3, mezcla(py, pr, 0.4)]);
      }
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
      return `Los residuos son las distancias verticales entre cada vivienda y la recta. La suma de sus cuadrados es ${num(d.sce / AJUSTE.sce, 1)} veces la mínima posible, así que otra recta se ajusta mejor a los datos.`;
    },
    codigo: (e) => `casas = read_csv("datos/taiwan_casas.csv") %>%\n  mutate(distancia_km = dist_to_mrt_m / 1000)\n\n# Suma de cuadrados de la recta elegida, con las 414 viviendas\nresiduos = casas$price_twd_msq -\n  (${Number(e.a.toFixed(1))} + ${e.b < 0 ? `(${Number(e.b.toFixed(1))})` : Number(e.b.toFixed(1))} * casas$distancia_km)\nsum(residuos^2)\n\n# Recta de mínimos cuadrados\nlm(price_twd_msq ~ distancia_km, data = casas)`,
    pie: "El gráfico usa 40 de las 414 viviendas del capítulo 8. Con la base completa, las sumas de cuadrados son mayores.",
  };

  // Coeficiente de determinación ---------------------------------------------------------------------------------
  // Errores con el precio medio y con la recta, y variables con números al azar que se agregan al modelo
  const MAX_AZAR = 25, KM_TODAS = 4.5;
  SIMS.determinacion = {
    estado: { ver: "errores", queda: 100, max: KM_TODAS, k: 0, semilla: 13 },
    miniatura: { queda: 70 },
    controles: [
      { tipo: "opciones", k: "ver", grupo: "Gráfico", nombre: "Contenido", ops: [["errores", "Errores"], ["variables", "Más variables"]] },
      { tipo: "rango", k: "queda", grupo: "Viviendas", nombre: "Tamaño de los residuos", min: 0, max: 100, paso: 5, fmt: (v) => (v === 100 ? "Datos reales" : pct(v / 100, 0)), si: (e) => e.ver === "errores" },
      { tipo: "rango", k: "max", nombre: "Distancia máxima al metro", min: 1.5, max: KM_TODAS, paso: 0.5, fmt: (v) => (v === KM_TODAS ? "Todas" : `${f1(v)} km`), si: (e) => e.ver === "errores" },
      { tipo: "rango", k: "k", grupo: "Modelo", nombre: "Variables con números al azar", min: 0, max: MAX_AZAR, paso: 1, si: (e) => e.ver === "variables" },
      { tipo: "acciones", ops: [["Generar otras variables", (e) => { e.semilla++; }]], si: (e) => e.ver === "variables" },
    ],
    calcular(e) {
      const real = e.ver === "variables", f = real ? 1 : e.queda / 100, casos = KM.map((x, i) => i).filter((i) => real || KM[i] <= e.max);
      const x = casos.map((i) => KM[i]), y = casos.map((i) => { const p = AJUSTE.intercepto + AJUSTE.pendiente * KM[i]; return p + (PRECIO[i] - p) * f; });
      const recta = E.regresion(x, y), media = E.media(y), sct = y.reduce((s, v) => s + (v - media) ** 2, 0), r2 = 1 - recta.sce / sct;
      const d = { x, y, recta, media, sct, r2, n: x.length };
      if (!real) return d;
      if (!this.memoria || this.memoria.semilla !== e.semilla) {
        // Cada variable nueva se separa de las anteriores: así se obtiene la suma de cuadrados de los 26 modelos de una vez
        const u = E.azar(e.semilla * 7919 + 5), n = KM.length, base = [], prod = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
        const separar = (v) => { let w = v.slice(); for (let k = 0; k < 2; k++) for (const b of base) { const c = prod(w, b); w = w.map((z, i) => z - c * b[i]); } const l = Math.sqrt(prod(w, w)); w = w.map((z) => z / l); base.push(w); return w; };
        separar(KM.map(() => 1)); separar(KM);
        const azar = Array.from({ length: MAX_AZAR }, () => KM.map(() => E.rnorm(u))), curva = [[r2, 1 - (1 - r2) * (n - 1) / (n - 2)]];
        let sce = recta.sce;
        azar.forEach((v, j) => { sce -= prod(separar(v), PRECIO) ** 2; curva.push([1 - sce / sct, 1 - (sce / (n - 3 - j)) / (sct / (n - 1))]); });
        this.memoria = { semilla: e.semilla, azar, curva };
      }
      const { azar, curva } = this.memoria;
      return { ...d, azar, curva, total: curva[e.k][0], ajustado: curva[e.k][1] };
    },
    preparar: (e, av) => ({ queda: 100, max: KM_TODAS, semilla: 13, ver: av <= 4 ? "errores" : "variables", k: av <= 4 ? 0 : Math.round(mezcla(0, 20, tramo(av, 4.1, 4.9))) }),
    pasos: [
      { titulo: "Predicción con el promedio", texto: (e, d) => `Si solo se conoce el precio medio, ${num(d.media, 1)}, ese precio es la mejor predicción para todas las viviendas. Cada línea vertical es el error de una de ellas.` },
      { titulo: "Suma total de cuadrados", texto: (e, d) => `Los errores se elevan al cuadrado y se suman. El resultado, ${num(d.sct)}, es toda la variación de los precios.` },
      { titulo: "Predicción con la recta", texto: (e, d) => `La recta usa la distancia al metro para predecir. Los errores son menores y sus cuadrados suman ${num(d.recta.sce)}.` },
      { titulo: "Reducción del error", texto: (e, d) => `La suma bajó de ${num(d.sct)} a ${num(d.recta.sce)}, una reducción del ${pct(d.r2, 0)}. Esa proporción es el coeficiente de determinación, <i>R</i>².` },
      { titulo: "Más variables", texto: (e, d) => `Se agregan 20 variables con números al azar. <i>R</i>² sube hasta ${pct(d.total, 0)}, aunque ninguna tiene relación con el precio. El ajustado descuenta la cantidad de variables y queda en ${pct(d.ajustado, 0)}.` },
    ],
    dibujar(e, d, W, av) {
      const chico = this.compacto, en = (a, b) => (av === undefined ? 1 : tramo(av, a, b));
      if (e.ver === "variables") {
        const x0 = 50, x1 = W - 16, y0 = 40, y1 = chico ? 236 : 310, sx = escala(0, MAX_AZAR, x0, x1), sy = escala(0, 1, y1, y0);
        const linea2 = (j, hasta) => camino(d.curva.slice(0, hasta + 1).map((c, i) => [sx(i), sy(Math.max(0, c[j]))]), j ? C.verde : C.magenta, 2.8);
        let s = ejeY(sy, x0, x1, "Variación explicada", { fmt: (v) => pct(v, 0), lista: [0, 0.25, 0.5, 0.75, 1] }) + ejeX(sx, y1, "Variables con números al azar en el modelo", { lista: Object.assign([0, 5, 10, 15, 20, 25], { decimales: 0 }) });
        // El resto de cada curva queda tenue hasta que se agregan esas variables
        s += capa(av === undefined ? 0.25 : 0, linea2(0, MAX_AZAR) + linea2(1, MAX_AZAR)) + capa(1, linea2(0, e.k) + linea2(1, e.k));
        s += linea(sx(e.k), y0, sx(e.k), y1, C.tinta2, 1.2, 'stroke-dasharray="4 3"');
        s += [[d.total, C.magenta], [d.ajustado, C.verde]].map(([v, c]) => punto(sx(e.k), sy(Math.max(0, v)), 6, c, 'stroke="#fff" stroke-width="2"')).join("");
        if (av === undefined && !chico && e.k <= 8) s += apunte("aumenta aunque las variables\nsean números al azar", [sx(9.5), sy(0.93)], [sx(15), sy(d.curva[15][0]) - 6], { curva: -0.15 });
        return { alto: y1 + 48, svg: s };
      }
      const x0 = 30, x1 = W - 8, hueco = chico ? 14 : 26, ancho = (x1 - x0 - hueco) / 2, y0 = chico ? 58 : 62, y1 = chico ? 186 : 256, sy = escala(0, 21, y1, y0), rad = chico ? 2.6 : 3.6;
      const panel = (j, titulo, ver) => {
        const a = x0 + j * (ancho + hueco), b = a + ancho, sx = escala(0, 4.4, a, b), f = (x) => (j ? d.recta.intercepto + d.recta.pendiente * x : d.media), crece = j ? en(2.3, 2.9) : en(0.4, 0.95);
        let s = texto(a, 40, titulo, "start", 'font-weight="600"') + (j ? "" : texto(2, 16, "Precio (10\u00a0000 TWD/m²)", "start", 'class="df-eje" data-eje="vertical"'));
        s += ejeY(sy, a, b, "", { lista: Object.assign([0, 5, 10, 15, 20], { decimales: 0 }), ...(j ? { fmt: () => "" } : {}) });
        s += ejeX(sx, y1, chico ? "Distancia (km)" : "Distancia al metro (kilómetros)", { lista: Object.assign([0, 1, 2, 3, 4], { decimales: 0 }) });
        s += capa(ver, d.x.map((x, i) => linea(sx(x), sy(f(x)), sx(x), mezcla(sy(f(x)), sy(d.y[i]), crece), C.ocre, 1.5)).join(""));
        return s + capa(1, d.x.map((x, i) => punto(sx(x), sy(d.y[i]), rad, C.azul)).join("")) + capa(ver, linea(sx(0), sy(f(0)), sx(Math.min(4.4, e.max)), sy(f(Math.min(4.4, e.max))), C.tinta, 2.2));
      };
      let s = panel(0, "Con el promedio", 1) + panel(1, "Con la recta", en(2, 2.3));
      // Las dos sumas, en la misma escala
      const by = y1 + (chico ? 74 : 80), h = chico ? 18 : 22, paso = h + 26, sb = escala(0, d.sct || 1, x0, x1), queda = d.recta.sce;
      const uno = en(1, 1.8), dos = en(2.4, 2.95), red = en(3, 3.6), fin = sb(queda);
      s += capa(uno, texto(x0, by - 6, `Errores al cuadrado con el promedio: ${num(d.sct)}`) + barra(x0, by, (x1 - x0) * uno, h, C.ocre));
      s += capa(dos, texto(x0, by + paso - 6, `Con la recta: ${num(queda)}`) + barra(x0, by + paso, (fin - x0) * dos, h, C.ocre));
      s += capa(red, barra(fin, by + paso, x1 - fin, h, C.magenta) + texto(x1, by + paso - 6, `Reducción: ${pct(d.r2, 0)}`, "end", 'font-weight="600"'));
      return { alto: by + paso + h + 10, svg: s };
    },
    leyenda: (e) => (e.ver === "variables" ? [[C.magenta, "<span><i>R</i>²</span>", "solid"], [C.verde, "<span><i>R</i>² ajustado</span>", "solid"]] : [[C.azul, "Vivienda"], [C.ocre, "Error"], [C.magenta, "Reducción del error"]]),
    cifras: (e, d) => (e.ver === "variables" ? [["<i>R</i>²", pct(d.total), C.magenta], ["<i>R</i>² ajustado", pct(d.ajustado), C.verde]] : [["<i>R</i>²", pct(d.r2), C.magenta], ["Pendiente", num(d.recta.pendiente, 1)], ["Viviendas", num(d.n)]]),
    lectura(e, d) {
      if (e.ver === "variables") {
        if (!e.k) return `Con la distancia como única variable explicativa, <i>R</i>² es ${pct(d.total, 0)}. El control agrega variables sin ninguna relación con el precio.`;
        const cambio = d.ajustado - d.curva[0][1];
        return `Con ${plural(e.k, "variable", "variables")} de números al azar, <i>R</i>² pasa de ${pct(d.curva[0][0], 0)} a ${pct(d.total, 0)}. <i>R</i>² nunca baja al agregar variables, aunque no tengan relación con el precio. El ajustado ${Math.abs(cambio) < 0.03 ? "casi no cambia" : cambio > 0 ? "también sube, en este caso por azar" : "baja"}: pasa de ${pct(d.curva[0][1], 0)} a ${pct(d.ajustado, 0)}.`;
      }
      if (!e.queda) return "Sin residuos, la recta predice el precio exacto de cada vivienda. Por eso <i>R</i>² es 100\u00a0%, un resultado que no se obtiene con datos reales.";
      const base = `La recta reduce la suma de los errores al cuadrado de ${num(d.sct)} a ${num(d.recta.sce)}, un ${pct(d.r2, 0)}.`;
      if (e.max < KM_TODAS) return `Las ${d.n} viviendas a ${f1(e.max)} km o menos tienen precios más parecidos entre sí. ${base} Por eso <i>R</i>² no se puede comparar entre estudios sin considerar cuánto varían sus casos.`;
      return `${base} El ${pct(1 - d.r2, 0)} restante corresponde a otras características de las viviendas y al azar.`;
    },
    codigo(e) {
      const inicio = `casas = read_csv("datos/taiwan_casas.csv") %>%\n  mutate(distancia_km = dist_to_mrt_m / 1000, precio = price_twd_msq)`;
      if (e.ver === "variables") return `${inicio}\n\n# 40 viviendas al azar y ${plural(e.k, "variable", "variables")} sin relación con el precio\nmuestra = casas %>% slice_sample(n = 40) %>% select(precio, distancia_km)\n${e.k ? `for (i in 1:${e.k}) muestra[[paste0("azar_", i)]] = rnorm(40)\n` : ""}\nmodelo = lm(precio ~ ., data = muestra)\nsummary(modelo)$r.squared\nsummary(modelo)$adj.r.squared`;
      return `${inicio}${e.max < KM_TODAS ? ` %>%\n  filter(distancia_km <= ${e.max})` : ""}\n\nmodelo = lm(precio ~ distancia_km, data = casas)\n${e.queda === 100 ? "" : `\n# Mismos precios esperados, con los residuos al ${e.queda}\u00a0% de su tamaño\ncasas$precio = fitted(modelo) + resid(modelo) * ${e.queda / 100}\nmodelo = lm(precio ~ distancia_km, data = casas)\n`}\n# Errores al cuadrado con el promedio y con la recta\nsct = sum((casas$precio - mean(casas$precio))^2)\nsce = sum(resid(modelo)^2)\n(sct - sce) / sct\n\nsummary(modelo)$r.squared`;
    },
    pie: "El gráfico usa 40 de las 414 viviendas del capítulo 8. Con todas, <i>R</i>² es 45.4\u00a0%.",
  };

  // Correlación y pendiente ------------------------------------------------------------------------------------------
  const DIST_U = { m: ["Metros", 1000, "metros", 0, "metro más"], km: ["Kilómetros", 1, "kilómetros", 0, "kilómetro más"] };
  const PRECIO_U = { diez: ["10\u00a0000 TWD", 1, "10\u00a0000 TWD/m²", "decenas de miles de TWD"], uno: ["TWD", 10000, "TWD/m²", "TWD"] };
  const decimalesPendiente = (d) => (Math.abs(d.pendiente) < 0.1 ? 4 : Math.abs(d.pendiente) < 100 ? 1 : 0);
  const OTRA = { m: "km", km: "m" };
  // Las 414 viviendas, para obtener la misma pendiente y la misma correlación que en el capítulo 8
  const KM_414 = window.DataforaDatos.casas.map((c) => c[0] / 1000), PRECIO_414 = window.DataforaDatos.casas.map((c) => c[1]);
  const RECTA_414 = E.regresion(KM_414, PRECIO_414), MEDIA_KM = E.media(KM_414), MEDIA_PRECIO = E.media(PRECIO_414);
  // Precios más cerca de la recta: cada residuo se reduce en la misma proporción, así que la pendiente no cambia
  const acercar = (queda) => (queda === 100 ? PRECIO_414 : PRECIO_414.map((v, i) => { const y = RECTA_414.intercepto + RECTA_414.pendiente * KM_414[i]; return y + (v - y) * queda / 100; }));
  // Viviendas con un valor por encima de su media y el otro por debajo
  const OPUESTAS = KM_414.filter((x, i) => (x - MEDIA_KM) * (PRECIO_414[i] - MEDIA_PRECIO) < 0).length;
  SIMS["correlacion-pendiente"] = {
    estado: { x: "m", y: "diez", queda: 100 },
    controles: [
      { tipo: "opciones", k: "x", nombre: "Unidad de la distancia", ops: Object.entries(DIST_U).map(([k, v]) => [k, v[0]]) },
      { tipo: "opciones", k: "y", nombre: "Unidad del precio por m²", ops: Object.entries(PRECIO_U).map(([k, v]) => [k, v[0]]) },
      { tipo: "rango", k: "queda", grupo: "Dispersión", nombre: "Tamaño de los residuos", min: 0, max: 100, paso: 5, fmt: (v) => (v === 100 ? "Datos reales" : pct(v / 100, 0)) },
    ],
    calcular(e) {
      const fx = DIST_U[e.x][1], fy = PRECIO_U[e.y][1], precio = acercar(e.queda);
      return { fx, fy, precio, ...E.regresion(KM_414.map((v) => v * fx), precio.map((v) => v * fy)) };
    },
    // En el tercer paso, la distancia pasa a la otra unidad
    preparar: (e, av) => ({ ...e, queda: 100, x: av > 2.5 ? OTRA[e.x] : e.x }),
    pasos: [
      { titulo: "Recta de regresión", texto: "Cada punto es una vivienda. La recta resume cómo cambia el precio esperado con la distancia al metro: las viviendas más lejanas tienden a costar menos." },
      { titulo: "Pendiente", texto(e, d) { return `Un kilómetro más de distancia equivale a una baja de ${num(-d.pendiente * d.fx, decimalesPendiente({ pendiente: d.pendiente * d.fx }))} ${PRECIO_U[e.y][3]} en el precio esperado. ${e.x === "m" ? `Como la distancia está en metros, la pendiente es esa baja dividida entre 1000: ${num(d.pendiente, decimalesPendiente(d))}.` : `Como la distancia está en kilómetros, esa es la pendiente: ${num(d.pendiente, decimalesPendiente(d))}.`}`; } },
      { titulo: "Cambio de unidad", texto(e, d) {
        const otro = { pendiente: e.x === "km" ? d.pendiente / 1000 : d.pendiente * 1000 }, f = decimalesPendiente;
        return `Con la distancia en ${DIST_U[e.x][2]}, los números del eje se ${e.x === "km" ? "dividen entre" : "multiplican por"} 1000 y la pendiente pasa de ${num(otro.pendiente, f(otro))} a ${num(d.pendiente, f(d))}. Los puntos y la recta conservan su lugar, porque los datos son los mismos. Una pendiente pequeña, por lo tanto, no indica una relación débil.`;
      } },
      { titulo: "Correlación", texto: (e, d) => `La correlación compara cada valor con su media y lo expresa en desviaciones estándar, así que no depende de la unidad. ${OPUESTAS} de las ${KM_414.length} viviendas están en los cuadrantes sombreados, con un valor mayor que su media y el otro menor. Por eso la correlación es negativa: ${num(d.r, 2)}.` },
    ],
    dibujar(e, d, W, av) {
      const p = (i) => (av === undefined ? 1 : tramo(av, i, i + 1));
      const alto = this.compacto ? 260 : 330, x0 = 62, x1 = W - 14, y0 = 38, y1 = alto - 50;
      const sx = escala(0, 6.8 * d.fx, x0, x1), sy = escala(0, 38 * d.fy, y1, y0);
      // Los números del eje se desvanecen mientras cambia la unidad
      const cambio = av === undefined ? 1 : 1 - tramo(av, 2.1, 2.48) + tramo(av, 2.52, 2.9);
      let s = ejeY(sy, x0, x1, `Precio (${PRECIO_U[e.y][2]})`) + capa(cambio, ejeX(sx, y1, `Distancia al metro (${DIST_U[e.x][2]})`));
      const medias = av === undefined ? 0 : p(3), mx = sx(MEDIA_KM * d.fx), my = sy(MEDIA_PRECIO * d.fy);
      s += capa(medias, barra(x0, y0, mx - x0, my - y0, C.ocre, 'fill-opacity="0.2"') + barra(mx, my, x1 - mx, y1 - my, C.ocre, 'fill-opacity="0.2"') +
        linea(mx, y0, mx, y1, C.tinta2, 1.4, 'stroke-dasharray="4 3"') + linea(x0, my, x1, my, C.tinta2, 1.4, 'stroke-dasharray="4 3"') +
        texto(mx + 5, y0 + 12, "Distancia media") + texto(x1, my - 6, "Precio medio", "end"));
      s += capa(1, nube(KM_414.map((x, i) => [sx(x * d.fx), sy(d.precio[i] * d.fy)]), 2.8));
      // Más allá de 6.3 km el precio esperado es apenas menor que 0
      const y = (x) => d.intercepto + d.pendiente * x, hasta = 6.6 * d.fx * (av === undefined ? 1 : tramo(av, 0.2, 1));
      s += capa(1 - 0.65 * medias, camino([[sx(0), sy(y(0))], [sx(hasta), sy(y(hasta))]], C.magenta, 2.6));
      // Avance de un kilómetro y baja del precio esperado
      const a = 2.7 * d.fx, b = 3.7 * d.fx, baja = av === undefined ? 0 : tramo(av, 1.5, 1.95), lleva = av === undefined ? 0 : tramo(av, 1.05, 1.5);
      s += capa(av === undefined ? 0 : tramo(av, 1, 1.1) * (1 - medias), linea(sx(a), sy(y(a)), mezcla(sx(a), sx(b), lleva), sy(y(a)), C.tinta, 2) + linea(sx(b), sy(y(a)), sx(b), mezcla(sy(y(a)), sy(y(b)), baja), C.tinta, 2) +
        capa(lleva * cambio, texto((sx(a) + sx(b)) / 2, sy(y(a)) - 8, e.x === "km" ? "1 km" : "1000 m", "middle", 'font-weight="600"')) +
        capa(baja, texto(sx(b) + 7, (sy(y(a)) + sy(y(b))) / 2 + 4, `\u2212${num(-d.pendiente * d.fx, decimalesPendiente({ pendiente: d.pendiente * d.fx }))}`, "start", 'font-weight="600"')));
      if (av === undefined && W > 310) s += apunte(`pendiente: cambio del\nprecio por cada ${this.compacto && e.x === "km" ? "km" : DIST_U[e.x][4]}`, [sx((this.compacto ? 1.95 : 2.7) * d.fx), y0 + 34], [sx(3.4 * d.fx), sy(y(3.4 * d.fx)) - 3], { curva: -0.12 });
      return { alto, svg: s };
    },
    cifras(e, d) { return [["Pendiente (\u03b2)", num(d.pendiente, decimalesPendiente(d)), C.magenta], ["Correlación (<i>r</i>)", num(d.r, 2), C.azul]]; },
    lectura(e, d) {
      if (e.queda === 0) return `Sin residuos, todos los puntos están sobre la recta y la correlación es \u22121. La pendiente es la misma que con los datos reales.`;
      if (e.queda < 100) return `Los residuos se redujeron al ${pct(e.queda / 100, 0)} de su tamaño. La correlación pasa de ${num(RECTA_414.r, 2)} a ${num(d.r, 2)} porque los puntos están más cerca de la recta. La pendiente es la misma: el precio esperado baja lo mismo por cada ${DIST_U[e.x][4]}.`;
      return `Por cada ${DIST_U[e.x][4]}, el precio esperado baja ${num(-d.pendiente, decimalesPendiente(d))} ${PRECIO_U[e.y][3]} por metro cuadrado. Al cambiar la unidad cambia la pendiente, pero la correlación y la distancia de los puntos a la recta son las mismas.`;
    },
    codigo: (e) => `casas = read_csv("datos/taiwan_casas.csv") %>%\n  mutate(distancia = dist_to_mrt_m${e.x === "km" ? " / 1000" : ""},\n         precio = price_twd_msq${e.y === "uno" ? " * 10000" : ""})\n\ncoef(lm(precio ~ distancia, data = casas))${e.queda < 100 ? `\n\n# Residuos reducidos al ${e.queda}\u00a0%\nmodelo = lm(precio ~ distancia, data = casas)\ncasas$precio = fitted(modelo) + ${e.queda / 100} * resid(modelo)\ncoef(lm(precio ~ distancia, data = casas))` : ""}\ncor(casas$precio, casas$distancia)`,
    pie: "Los datos son las 414 viviendas del capítulo 8.",
  };

  // Inferencia sobre la pendiente ----------------------------------------------------------------------------------
  // Las 414 viviendas son la población. Cada muestra es al azar y con reposición, como si la población fuera más grande.
  // Con relación "no", a cada distancia se le asigna el precio de otra vivienda al azar: la pendiente de la población es 0
  const TOPE_PENDIENTES = 500, LINEAS = 60;
  const signo2 = (v) => num(v, 2);
  SIMS["pendiente-muestras"] = {
    tope: TOPE_PENDIENTES,
    estado: { rel: "si", n: 50, total: 100, semilla: 9 },
    miniatura: { n: 20 },
    controles: [
      { tipo: "opciones", k: "rel", grupo: "Población", nombre: "Relación entre distancia y precio", ops: [["si", "Datos reales"], ["no", "Sin relación"]] },
      { tipo: "rango", k: "n", grupo: "Muestras", nombre: "Viviendas en cada muestra", min: 10, max: 200, paso: 10 },
      { tipo: "acciones", nombre: "Muestras nuevas", ops: [
        ["1", (e, a) => a.sumar("total", 1, TOPE_PENDIENTES), "Extraer 1 muestra"],
        ["20", (e, a) => a.sumar("total", 20, TOPE_PENDIENTES), "Extraer 20 muestras"],
        ["100", (e, a) => a.sumar("total", 100, TOPE_PENDIENTES), "Extraer 100 muestras"]],
        reiniciar: ["Empezar de nuevo", (e) => { e.total = 1; e.semilla++; }] },
    ],
    calcular(e) {
      const clave = `${e.rel}|${e.n}|${e.semilla}`, N = KM_414.length, total = Math.round(e.total);
      if (!this.memoria || this.memoria.clave !== clave) this.memoria = { clave, u: E.azar(e.semilla * 15487469 + 29), lista: [] };
      const m = this.memoria, critico = E.qt(0.975, e.n - 2);
      while (m.lista.length < total) {
        const x = [], y = [];
        for (let i = 0; i < e.n; i++) { const j = Math.floor(m.u() * N), k = Math.floor(m.u() * N); x.push(KM_414[j]); y.push(PRECIO_414[e.rel === "si" ? j : k]); }
        const r = E.regresion(x, y), mx = E.media(x), ee = Math.sqrt(r.sce / (e.n - 2) / x.reduce((t, v) => t + (v - mx) ** 2, 0)), b = r.pendiente;
        m.lista.push({ x, y, a: r.intercepto, b, ee, p: 2 * (1 - E.pt(Math.abs(b / ee), e.n - 2)), bajo: b - critico * ee, alto: b + critico * ee });
      }
      const lista = m.lista.slice(0, total), real = e.rel === "si" ? RECTA_414 : { pendiente: 0, intercepto: MEDIA_PRECIO };
      return { lista, ultima: lista[total - 1], real, de: total > 1 ? E.desviacion(lista.map((q) => q.b)) : NaN, rechazan: lista.filter((q) => q.p < 0.05).length };
    },
    preparar: (e, av) => ({ n: 50, semilla: 9, rel: av > 5 ? "no" : "si", total: av <= 2 ? 1 : av <= 3 ? 2 : av <= 4 ? Math.round(mezcla(2, 100, tramo(av, 3, 3.9))) : av <= 5 ? 1 : Math.round(mezcla(1, 100, tramo(av, 5, 5.9))) }),
    pasos: [
      { titulo: "Población", texto: (e, d) => `Aquí las 414 viviendas son toda la población. Su pendiente es ${signo2(d.real.pendiente)}: el precio baja en promedio ${num(-d.real.pendiente, 1)} decenas de miles de TWD por cada kilómetro. En un estudio real no se conoce.` },
      { titulo: "Una muestra", texto: (e, d) => `Se eligen al azar ${e.n} viviendas y se ajusta una recta. Su pendiente es ${signo2(d.ultima.b)}, un poco distinta de la que tiene la población.` },
      { titulo: "Otra muestra", texto: (e, d) => `Con otras ${e.n} viviendas, la pendiente es ${signo2(d.ultima.b)}. En el gráfico inferior queda un punto por cada muestra.` },
      { titulo: "Cien muestras", texto: (e, d) => `Las pendientes se concentran alrededor de la real. Su desviación estándar es ${signo2(d.de)}: esa es la variación que se debe a las viviendas elegidas en cada muestra.` },
      { titulo: "Error estándar", texto: (e, d) => `En un estudio se tiene una sola muestra, y con ella se estima esa variación. El error estándar es ${signo2(d.ultima.ee)}. El intervalo de confianza de 95\u00a0% va de ${signo2(d.ultima.bajo)} a ${signo2(d.ultima.alto)}.` },
      { titulo: "Una población sin relación", texto: (e, d) => `Si la distancia no tuviera relación con el precio, las muestras también darían pendientes distintas de 0. En ${d.rechazan} de ${d.lista.length}, el valor p es menor que 0.05.` },
    ],
    dibujar(e, d, W, av) {
      const chico = this.compacto, guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), x0 = 32, x1 = W - 10, y0 = 34, y1 = chico ? 158 : 218;
      const sx = escala(0, 6.6, x0, x1), sy = escala(0, 24, y1, y0), q = d.ultima, muestra = guiado ? (av <= 1 ? 0 : t(1, 1.5)) : 1, id = "df-recorte-p";
      const recta = (a, b) => `M${P(sx(0))} ${P(sy(a))}L${P(sx(6.6))} ${P(sy(a + b * 6.6))}`, trazo = (ruta, color, g, extra = "") => `<path d="${ruta}" stroke="${color}" stroke-width="${g}" fill="none" ${extra}/>`;
      let s = ejeY(sy, x0, x1, "Precio (10\u00a0000 TWD/m²)", { lista: Object.assign([0, 10, 20], { decimales: 0 }) }) + ejeX(sx, y1, "Distancia al metro (kilómetros)", { lista: Object.assign([0, 1, 2, 3, 4, 5, 6], { decimales: 0 }) });
      s += `<clipPath id="${id}"><rect x="${x0}" y="${y0 - 6}" width="${x1 - x0}" height="${y1 - y0 + 6}"/></clipPath><g clip-path="url(#${id})">`;
      // En el primer paso se ven las 414. Después, solo las de la última muestra
      s += capa(guiado ? 1 - 0.8 * muestra : 0, guiado && av <= 2 ? nube(KM_414.map((x, i) => [sx(x), sy(PRECIO_414[i])]), 2.4) : "");
      s += capa(muestra, quieta(nube(q.x.map((x, i) => [sx(x), sy(q.y[i])]), chico ? 2.8 : 3.4)));
      const otras = d.lista.slice(0, -1).slice(-LINEAS).map((r) => recta(r.a, r.b)).join("");
      s += trazo(otras || "M0 0", C.magenta, 1, `stroke-opacity="${otras ? (d.lista.length > 25 ? 0.16 : 0.34) : 0}"`);
      s += trazo(recta(d.real.intercepto, d.real.pendiente), C.tinta, 2.4, 'stroke-dasharray="7 5"') + capa(guiado ? t(1.4, 1.9) : 1, trazo(recta(q.a, q.b), C.magenta, 2.8)) + "</g>";
      // Una pendiente por muestra
      const base = y1 + (chico ? 132 : 176), tope = y1 + (chico ? 64 : 72), xi = 12, xf = W - 12, min = -6.8, max = 2, sb = escala(min, max, xi, xf), grano = 0.1, limite = (v) => Math.max(-6, Math.min(max - grano / 2, v));
      const rad = Math.min(chico ? 3.2 : 4.4, (sb(grano) - sb(0)) * (chico ? 0.62 : 0.52)), pila = {}, lugares = d.lista.map((r) => { const c = Math.floor(limite(r.b) / grano); pila[c] = (pila[c] || 0) + 1; return [(c + 0.5) * grano, pila[c]]; });
      const alto = Math.min(2 * rad + 0.6, (base - tope - 12) / Math.max(1, ...Object.values(pila))), baja = guiado ? (av <= 1 ? 0 : t(1.6, 2)) : 1;
      const pinta = (si) => nube(d.lista.map((r, i) => [r, i]).filter(([r]) => r.p < 0.05 === si).map(([, i]) => [sb(lugares[i][0]), base - rad - 1 - (lugares[i][1] - 1) * alto]), rad);
      s += linea(sb(d.real.pendiente), tope - 6, sb(d.real.pendiente), base, C.tinta, 2, 'stroke-dasharray="7 5"');
      s += capa(1, e.rel === "si" ? linea(sb(0), tope + 14, sb(0), base, C.tinta2, 1.2) + texto(sb(0), tope + 8, "Sin relación: 0", "middle") : "");
      s += capa(baja, quieta(pinta(true).replaceAll(C.azul, C.magenta) + pinta(false).replaceAll(C.azul, C.gris)));
      // Intervalo de la última muestra
      const yi = base + 14, li = (v) => Math.max(xi, Math.min(xf, sb(v)));
      s += linea(xi, base, xf, base, C.gris, 1, 'stroke-opacity="0.5"') + capa(guiado ? (av > 4 ? t(4.1, 4.7) : 0) : 1, linea(li(q.bajo), yi, li(q.alto), yi, C.petroleo, 4, 'stroke-linecap="round"') + punto(li(q.b), yi, 5.5, C.petroleo, 'stroke="#fff" stroke-width="1.5"'));
      s += ejeX(sb, base + 26, chico ? "Pendiente de cada muestra" : "Pendiente de cada muestra (cambio del precio por kilómetro)", { lista: [-6, -4, -3, -2, -1, 0, 1], fmt: (v) => (v === -6 ? "\u22126 o menos" : num(v)) });
      if (!guiado && !chico && e.rel === "si" && d.lista.length >= 40 && e.n >= 40 && e.n <= 100) s += apunte("cada punto es\nuna muestra", [sb(-5.6), tope + 22], [sb(-2.2 - 2.4 * (Number.isFinite(d.de) ? d.de : 0.3)), base - 14], { curva: 0.18 });
      return { alto: base + 72, svg: s };
    },
    leyenda: (e) => [[C.tinta, "Pendiente de la población", "dashed"], [C.magenta, "Valor p menor que 0.05"], [C.gris, "Valor p de 0.05 o más"], [C.petroleo, "Intervalo de la última muestra", "solid"]],
    cifras: (e, d) => [["Pendiente", signo2(d.ultima.b), C.petroleo], ["Error estándar", signo2(d.ultima.ee)], ["Valor p", valorP(d.ultima.p)], ["Desviación de las pendientes", d.lista.length > 1 ? signo2(d.de) : "\u2013"]],
    lectura(e, d) {
      const q = d.ultima, k = d.lista.length, dentro = q.bajo <= d.real.pendiente && q.alto >= d.real.pendiente;
      const una = `En la última muestra, el intervalo de 95\u00a0% va de ${signo2(q.bajo)} a ${signo2(q.alto)} y ${dentro ? "incluye" : "no incluye"} la pendiente de la población, ${signo2(d.real.pendiente)}.`;
      if (k < 20) return una;
      if (e.rel === "no") return `En la población no hay relación. Por azar, ${plural(d.rechazan, "muestra", "muestras")} de ${k} ${d.rechazan === 1 ? "tiene" : "tienen"} un valor p menor que 0.05. Con ese nivel de significancia se esperan 5 de cada 100.`;
      return `Las ${k} pendientes tienen una desviación estándar de ${signo2(d.de)}. El error estándar de una sola muestra la estima: en la última es ${signo2(q.ee)}. ${d.rechazan === k ? "En todas las muestras se detecta la relación." : `En ${plural(k - d.rechazan, "muestra", "muestras")} no se detecta la relación.`}`;
    },
    codigo: (e) => `casas = read_csv("datos/taiwan_casas.csv") %>%\n  mutate(distancia_km = dist_to_mrt_m / 1000)\n${e.rel === "si" ? "" : "\n# Precios repartidos al azar: ya no tienen relación con la distancia\ncasas$price_twd_msq = sample(casas$price_twd_msq)\n"}\n# Pendiente de una muestra de ${e.n} viviendas\npendiente = function() {\n  muestra = casas %>% slice_sample(n = ${e.n}, replace = TRUE)\n  coef(lm(price_twd_msq ~ distancia_km, data = muestra))[2]\n}\npendientes = replicate(${Math.min(500, Math.max(100, Math.round(e.total)))}, pendiente())\nsd(pendientes)\n\n# Error estándar, valor p e intervalo a partir de una sola muestra\nmodelo = lm(price_twd_msq ~ distancia_km,\n            data = slice_sample(casas, n = ${e.n}, replace = TRUE))\nsummary(modelo)$coefficients\nconfint(modelo)`,
    pie: "La población son las 414 viviendas del capítulo 8, con la distancia en kilómetros. Una vivienda puede salir más de una vez en una muestra.",
  };

  // Plano de regresión ------------------------------------------------------------------------------------------------
  // El gráfico muestra 60 de las 414 viviendas: [distancia en metros, tiendas cercanas, precio].
  // El plano se calcula con las 414, para obtener los coeficientes y el R² del capítulo 8.
  const CASAS_3D = [[2185, 3, 6.9], [330, 5, 15.67], [3171, 0, 14.1], [4082, 0, 4.66], [171, 7, 14.67],
    [258, 9, 10.98], [279, 7, 14.49], [4067, 0, 5.54], [640, 5, 12.34], [1009, 0, 6.29], [384, 5, 18.37],
    [279, 7, 17.37], [1806, 2, 9.41], [4067, 0, 3.9], [462, 0, 10.8], [1717, 2, 6.96], [384, 5, 17.79],
    [202, 8, 16.91], [1485, 4, 9.29], [2707, 3, 5.36], [2147, 3, 10.11], [371, 8, 12.68], [289, 5, 16.04],
    [1159, 0, 4.18], [90, 9, 15.95], [3085, 0, 12.47], [967, 4, 12.1], [425, 7, 9.08], [2176, 3, 8.38],
    [325, 6, 13.92], [750, 2, 11.44], [557, 4, 14.22], [4082, 0, 5.69], [601, 5, 9.35], [4067, 0, 6.2],
    [373, 6, 12.34], [274, 1, 13.74], [1828, 2, 6.32], [1265, 0, 5.54], [274, 1, 13.16], [1498, 3, 7.14],
    [578, 6, 12.59], [1802, 1, 7.5], [330, 8, 13.13], [391, 5, 15.79], [185, 0, 13.77], [2409, 0, 6.75],
    [4082, 0, 6.05], [757, 3, 11.1], [1736, 2, 7.84], [519, 5, 10.5], [1415, 1, 8.02], [289, 5, 12.74],
    [373, 8, 11.95], [105, 5, 15.67], [339, 9, 13.59], [217, 7, 12.41], [170, 1, 11.29], [2288, 3, 7.02], [431, 10, 14.67]];
  const D3 = CASAS_3D.map((c) => c[0] / 1000), T3 = CASAS_3D.map((c) => c[1]), P3 = CASAS_3D.map((c) => c[2]);
  const PLANO = E.plano(KM_414, window.DataforaDatos.casasTiendas, PRECIO_414), SIMPLE = RECTA_414;
  const KM_MAX = 4.4, TIENDAS_MAX = 10, PRECIO_MAX = 21, ALTO_3D = 1.7; // el piso mide 2 de lado
  const RAD = Math.PI / 180;
  const esperado = (km, t) => PLANO.a + PLANO.b1 * km + PLANO.b2 * t;
  // Pendientes del plano en las unidades del dibujo
  const PU = PLANO.b1 * KM_MAX / 2 * ALTO_3D / PRECIO_MAX, PV = PLANO.b2 * TIENDAS_MAX / 2 * ALTO_3D / PRECIO_MAX;
  // Qué tanto se ve el plano de frente: 0 cuando se ve como una recta
  const frente = (e) => {
    const g = e.giro * RAD, h = e.altura * RAD;
    return (-PU * Math.sin(g) * Math.cos(h) + PV * Math.cos(g) * Math.cos(h) + Math.sin(h)) / Math.hypot(PU, PV, 1);
  };
  const cerca = (e, giro, altura = 0) => Math.abs(e.giro - giro) < 3 && Math.abs(e.altura - altura) < 3;
  const VISTA = { giro: -40, altura: 22 };
  const vuelta = (g) => ((g + 180) % 360 + 360) % 360 - 180;
  const grados = (v) => `${num(v)}\u00b0`;

  SIMS["plano-regresion"] = {
    estado: { ...VISTA, residuos: true, fija: "ninguna", tiendas: 5, km: 2 },
    vista: ["giro", "altura"],
    controles: [
      { tipo: "acciones", nombre: "Vistas", ops: [
        ["Distancia", (e, a) => a.llevar({ giro: 0, altura: 0 }), "Ver de frente la distancia y el precio"],
        ["Tiendas", (e, a) => a.llevar({ giro: 90, altura: 0 }), "Ver de frente las tiendas y el precio"],
        ["En 3D", (e, a) => a.llevar(VISTA), "Volver a la vista en tres dimensiones"]] },
      { tipo: "rango", k: "giro", nombre: "Giro", min: -180, max: 180, paso: 1, fmt: grados },
      { tipo: "rango", k: "altura", nombre: "Inclinación", min: 0, max: 90, paso: 1, fmt: grados },
      { tipo: "opciones", k: "fija", grupo: "Modelo", nombre: "Variable constante", ops: [["ninguna", "Ninguna"], ["tiendas", "Tiendas"], ["km", "Distancia"]] },
      { tipo: "rango", k: "tiendas", nombre: "Tiendas cercanas", min: 0, max: 10, paso: 1, fmt: (v) => num(v), si: (e) => e.fija === "tiendas" },
      { tipo: "rango", k: "km", nombre: "Distancia al metro (km)", min: 0, max: 4.4, paso: 0.1, fmt: f1, si: (e) => e.fija === "km" },
      { tipo: "interruptor", k: "residuos", nombre: "Mostrar los residuos" },
    ],
    calcular: (e) => ({ frente: frente(e) }),
    preparar(e, av) {
      const sube = tramo(av, 1, 1.9), corte = av > 4;
      return { ...e, giro: mezcla(0, VISTA.giro, sube), altura: mezcla(90, VISTA.altura, sube), residuos: av >= 3,
        fija: corte ? "tiendas" : "ninguna", tiendas: 10 * tramo(av, 4.1, 5) };
    },
    pasos: [
      { titulo: "Dos variables explicativas", texto: "Cada punto es una vivienda vista desde arriba. Su posición indica la distancia al metro y el número de tiendas cercanas. Las viviendas más alejadas tienen menos tiendas, así que las dos variables están relacionadas." },
      { titulo: "Precio", texto: "El precio es la altura de cada punto. Las viviendas cercanas al metro y con más tiendas quedan más arriba." },
      { titulo: "Plano", texto: "Con dos variables explicativas, la recta de regresión se convierte en un plano. El plano da un precio esperado para cada combinación de distancia y tiendas." },
      { titulo: "Residuos", texto: "El residuo es la distancia vertical entre cada vivienda y el plano. El plano de mínimos cuadrados hace menor la suma de los residuos al cuadrado." },
      { titulo: "Una variable constante", texto: () => `La línea recorre las viviendas con el mismo número de tiendas. Está más arriba cuando hay más tiendas, pero su pendiente es siempre ${num(PLANO.b1, 1)} por kilómetro. Ese es el coeficiente de la distancia: el cambio esperado cuando las tiendas no cambian.` },
    ],
    dibujar(e, d, W, av) {
      const alza = av === undefined ? 1 : tramo(av, 1.2, 2), verPlano = av === undefined ? 1 : tramo(av, 2, 2.6);
      const crece = av === undefined ? 1 : tramo(av, 3, 3.8);
      const alto = this.compacto ? 300 : Math.min(470, Math.max(330, W * 0.78)), g = e.giro * RAD, h = e.altura * RAD;
      const [sg, cg, sh, ch] = [Math.sin(g), Math.cos(g), Math.sin(h), Math.cos(h)];
      const s = Math.min((W - 76) / 2.84, (alto - 96) / (2.84 * sh + ALTO_3D * ch));
      const cx = W / 2 + 10, cy = 34 + (alto - 96) / 2;
      // u y v van de -1 a 1 en el piso, y w es la altura. Sin perspectiva, para que las vistas de frente sean exactas
      const ver = (u, v, w) => [cx + s * (u * cg + v * sg), cy - s * ((w - ALTO_3D / 2) * ch + (v * cg - u * sg) * sh)];
      const lejos = (u, v) => v * cg - u * sg;
      const U = (km) => 2 * km / KM_MAX - 1, V = (t) => 2 * t / TIENDAS_MAX - 1, Z = (p) => ALTO_3D * p / PRECIO_MAX;
      const lado = (pts, color, opacidad, extra = "") => `<path d="${pts.map((p, i) => `${i ? "L" : "M"}${P(p[0])} ${P(p[1])}`).join("")}Z" fill="${color}" fill-opacity="${opacidad}" ${extra}/>`;
      const une = (a, b, color, grosor, extra) => linea(...a, ...b, color, grosor, extra);
      const uf = sg > 0 ? -1 : 1, vf = cg > 0 ? 1 : -1; // paredes del fondo
      let q = lado([ver(-1, -1, 0), ver(1, -1, 0), ver(1, 1, 0), ver(-1, 1, 0)], C.suave, 0.45);
      for (const km of [0, 1, 2, 3, 4]) q += une(ver(U(km), -1, 0), ver(U(km), 1, 0), "#ddd3d8", 1);
      for (const t of [0, 2, 4, 6, 8, 10]) q += une(ver(-1, V(t), 0), ver(1, V(t), 0), "#ddd3d8", 1);
      for (const p of [0, 5, 10, 15, 20]) {
        q += une(ver(-1, vf, Z(p)), ver(1, vf, Z(p)), C.suave, 1) + une(ver(uf, -1, Z(p)), ver(uf, 1, Z(p)), C.suave, 1);
      }
      // Rótulos: cada eje aparece cuando se ve lo bastante largo
      const eje = (largo) => tramo(largo, 0.35, 0.6), rotulos = [], puestos = [];
      // Un número se atenúa cuando se acerca a otro rótulo ya puesto
      const poner = (x, y, t, ancla, fuerza) => {
        const w = t.length * 7, x0 = ancla === "end" ? x - w : x - w / 2;
        const aire = Math.min(99, ...puestos.map((q) => Math.max(q.x0 - x0 - w, x0 - q.x0 - q.w, Math.abs(q.y - y) - 9)));
        if (fuerza > 0.3) puestos.push({ x0, y, w });
        return capa(tramo(aire, -1, 4), texto(x, y, t, ancla));
      };
      const ancho = (t) => t.length * 3.4 + 4, cabe = (x, t) => Math.max(ancho(t), Math.min(W - ancho(t), x));
      const ejePiso = (lista, a, b, nombre) => {
        // Los rótulos se alejan del piso en perpendicular al borde
        const medio = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], largo = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, lado = Math.sign(medio[0] - cx) || 1;
        const ny = Math.abs(b[0] - a[0]) / largo, nx = lado * Math.sqrt(1 - ny * ny), aparte = lado * 9 * ny * Math.min(1, Math.abs(medio[0] - cx) / 40);
        const d = 36 + ancho(nombre) * Math.abs(nx);
        // Si el borde queda vertical, el nombre pasa a su extremo de arriba para no tapar los puntos
        const sube = tramo(Math.abs(nx), 0.75, 0.98), punta = a[1] < b[1] ? a : b;
        const xn = cabe(mezcla(medio[0] + nx * d + aparte, punta[0], sube), nombre), yn = mezcla(medio[1] + ny * d + 4, punta[1] - 16, sube), fuerza = eje(largo / (2 * s));
        if (fuerza > 0.3) puestos.push({ x0: xn - ancho(nombre), y: yn, w: 2 * ancho(nombre) });
        // Primero se ubican los nombres de los ejes y después los números
        return () => rotulos.push(capa(fuerza, lista.map(([t, p]) => poner(p[0] + nx * 16 + aparte, p[1] + ny * 14 + 4, t, "middle", fuerza)).join("") + texto(xn, yn, nombre, "middle", 'class="df-eje"')));
      };
      const numeros = [ejePiso([0, 1, 2, 3, 4].map((km) => [num(km), ver(U(km), -vf, 0)]), ver(-1, -vf, 0), ver(1, -vf, 0), "Distancia (km)"),
        ejePiso([0, 2, 4, 6, 8, 10].map((t) => [num(t), ver(-uf, V(t), 0)]), ver(-uf, -1, 0), ver(-uf, 1, 0), "Tiendas cercanas")];
      const [ui, vi] = [cg > 0 ? -1 : 1, sg > 0 ? -1 : 1]; // esquina que queda a la izquierda
      let precio = une(ver(ui, vi, 0), ver(ui, vi, ALTO_3D), C.tinta, 1);
      for (const p of [0, 5, 10, 15, 20]) { const a = ver(ui, vi, Z(p)); precio += poner(a[0] - 8, a[1] + 4, num(p), "end", eje(ch)); }
      rotulos.push(capa(eje(ch), precio + texto(2, 14, "Precio (10\u00a0000 TWD/m²)", "start", 'class="df-eje" data-eje="vertical"')));
      for (const f of numeros) f();
      q += une(ver(-1, -vf, 0), ver(1, -vf, 0), C.tinta, 1) + une(ver(-uf, -1, 0), ver(-uf, 1, 0), C.tinta, 1);
      // Cada vivienda queda entera a un lado del plano: las de atrás se dibujan antes y las de adelante, después
      const fija = e.fija !== "ninguna", atenua = av === undefined ? 1 : tramo(av, 4, 4.15);
      // Las viviendas que no tienen el valor constante se ven tenues
      const visible = (i) => (!fija ? 1 : 1 - 0.78 * atenua * (e.fija === "tiendas" ? tramo(Math.abs(T3[i] - e.tiendas), 0.3, 0.9) : Math.abs(D3[i] - e.km) <= 0.25 ? 0 : 1));
      const viviendas = D3.map((km, i) => {
        const u = U(km), v = V(T3[i]), esp = esperado(km, T3[i]), res = P3[i] - esp, a = ver(u, v, Z(P3[i]) * alza);
        const r = (e.residuos && verPlano ? une(ver(u, v, Z(esp)), ver(u, v, Z(mezcla(esp, P3[i], crece))), C.ocre, 1.6) : "") +
          punto(a[0], a[1], P(4.3 - 0.7 * lejos(u, v)), C.azul, 'stroke="#fff" stroke-width="0.8"');
        return { fondo: lejos(u, v), delante: res * d.frente > 0, svg: capa(visible(i), r) };
      }).sort((a, b) => b.fondo - a.fondo);
      let guias = "";
      if (av !== undefined && av > 1 && alza < 1) D3.forEach((km, i) => { guias += une(ver(U(km), V(T3[i]), 0), ver(U(km), V(T3[i]), Z(P3[i]) * alza), C.gris, 1); });
      q += capa(1 - tramo(alza, 0.8, 1), guias);
      q += viviendas.filter((x) => !x.delante).map((x) => x.svg).join("");
      const sobre = (km, t) => ver(U(km), V(t), Z(esperado(km, t)));
      let plano = lado([sobre(0, 0), sobre(KM_MAX, 0), sobre(KM_MAX, TIENDAS_MAX), sobre(0, TIENDAS_MAX)], C.magenta, 0.16, `stroke="${C.magenta}" stroke-width="1.6" stroke-linejoin="round"`);
      for (const km of [1, 2, 3, 4]) plano += une(sobre(km, 0), sobre(km, TIENDAS_MAX), C.magenta, 0.7, 'stroke-opacity="0.45"');
      for (const t of [2, 4, 6, 8]) plano += une(sobre(0, t), sobre(KM_MAX, t), C.magenta, 0.7, 'stroke-opacity="0.45"');
      if (fija) {
        const [a, b] = e.fija === "tiendas" ? [[0, e.tiendas], [KM_MAX, e.tiendas]] : [[e.km, 0], [e.km, TIENDAS_MAX]];
        plano += lado([ver(U(a[0]), V(a[1]), 0), ver(U(b[0]), V(b[1]), 0), sobre(...b), sobre(...a)], C.petroleo, 0.12);
        plano += une(sobre(...a), sobre(...b), C.petroleo, 3.4, 'stroke-linecap="round"');
      }
      q += capa(verPlano, plano) + viviendas.filter((x) => x.delante).map((x) => x.svg).join("") + rotulos.join("");
      this.g = { s };
      if (av === undefined && !this.compacto && !fija) {
        // La esquina del plano más cercana a la nota
        const esquina = [[0, 0], [KM_MAX, 0], [KM_MAX, TIENDAS_MAX], [0, TIENDAS_MAX]].map(([km, t]) => sobre(mezcla(2.2, km, 0.85), mezcla(5, t, 0.85))).sort((a, b) => (b[0] - 0.6 * b[1]) - (a[0] - 0.6 * a[1]))[0];
        q += apunte("el plano indica el precio\nesperado de cada vivienda", [W - 172, 24], esquina, { curva: 0.12 });
      }
      return { alto, svg: q };
    },
    arrastre: {
      libre: true,
      empieza(e, g, x, y) { g.fijo = { x, y, giro: e.giro, altura: e.altura }; return true; },
      mueve(e, g, x, y) {
        const f = g.fijo;
        e.giro = vuelta(f.giro - (x - f.x) * 0.5);
        e.altura = Math.max(0, Math.min(90, f.altura + (y - f.y) * 0.4));
      },
      // Velocidad en píxeles por milisegundo al soltar
      impulso(e, vx, vy) {
        if (Math.hypot(vx, vy) < 0.1) return null;
        const lim = (v) => Math.max(-1.5, Math.min(1.5, v)), giro = e.giro, altura = e.altura;
        return (t) => {
          const resto = 1 - (1 - t) ** 3;
          e.giro = vuelta(giro - lim(vx) * 0.5 * 300 * resto);
          e.altura = Math.max(0, Math.min(90, altura + lim(vy) * 0.4 * 300 * resto));
        };
      },
    },
    nota: () => "El gráfico gira al arrastrarlo.",
    leyenda: [[C.azul, "Vivienda"], [C.magenta, "Plano de regresión"], [C.ocre, "Residuo"]],
    cifras: () => [["Distancia (\u03b2\u2081)", num(PLANO.b1, 1), C.magenta], ["Tiendas (\u03b2\u2082)", num(PLANO.b2, 1), C.magenta], ["<i>R</i>²", num(PLANO.r2, 2)]],
    lectura(e, d) {
      if (e.fija === "tiendas") return `Entre las viviendas con ${plural(Math.round(e.tiendas), "tienda cercana", "tiendas cercanas")}, el precio esperado baja ${num(-PLANO.b1, 1)} decenas de miles de TWD por cada kilómetro más. La línea sube o baja según las tiendas, pero su pendiente no cambia.`;
      if (e.fija === "km") return `Entre las viviendas a ${num(e.km, 1)} km del metro, el precio esperado sube ${num(PLANO.b2, 1)} decenas de miles de TWD por cada tienda más. La línea sube o baja según la distancia, pero su pendiente no cambia.`;
      if (Math.abs(d.frente) < 0.035) return "Desde aquí el plano se ve como una recta, y los residuos son las distancias verticales a esa recta.";
      if (cerca(e, 0)) return `Desde este ángulo se ven la distancia y el precio, como en la regresión simple. Sin las tiendas en el modelo, la pendiente de la distancia sería ${num(SIMPLE.pendiente, 1)}.`;
      if (cerca(e, 90)) return "Desde este ángulo se ven las tiendas y el precio, como en la regresión simple.";
      return `El plano da un precio esperado para cada combinación de distancia y tiendas. A 1 km del metro y con 5 tiendas cercanas, es de ${num(esperado(1, 5), 1)} decenas de miles de TWD por metro cuadrado.`;
    },
    codigo(e) {
      const nuevas = e.fija === "tiendas" ? `\n\n# Precio esperado con el mismo número de tiendas\npredict(modelo, data.frame(distancia_km = 0:4, n_convenience = ${Math.round(e.tiendas)}))`
        : e.fija === "km" ? `\n\n# Precio esperado a la misma distancia\npredict(modelo, data.frame(distancia_km = ${Number(e.km.toFixed(1))}, n_convenience = 0:10))` : "";
      return `casas = read_csv("datos/taiwan_casas.csv") %>%\n  mutate(distancia_km = dist_to_mrt_m / 1000)\n\nmodelo = lm(price_twd_msq ~ distancia_km + n_convenience, data = casas)\ncoef(modelo)${nuevas}\n\n# Gráfico que gira al arrastrarlo\nlibrary(plotly)\nplot_ly(casas, x = ~distancia_km, y = ~n_convenience, z = ~price_twd_msq,\n        type = "scatter3d", mode = "markers", marker = list(size = 3))`;
    },
    pie: "El plano se calcula con las 414 viviendas del capítulo 8. El gráfico muestra 60 para que se distingan los residuos.",
  };
})();
