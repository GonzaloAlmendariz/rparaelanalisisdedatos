// Datáfora interactiva: simulaciones del capítulo 8 sobre la validez de un modelo (residuos, variables de control, variables categóricas e interacción)
(function () {
  "use strict";
  const { E, C, P, SIMS, num, pct, numCero, valorP, plural, escala, linea, punto, barra, texto, camino, ejeX, ejeY, tirador, tramo, mezcla, capa, trazos, nube, apunte } = window.Datafora;

  // Residuos y supuestos -------------------------------------------------------------------------------------------
  const CASAS = window.DataforaDatos.casas;
  // Cada conjunto tiene su escala. El eje de los residuos usa la misma cantidad de unidades que el del precio,
  // para que un residuo mida lo mismo en los dos gráficos.
  const CONJUNTOS = {
    viviendas: { nombre: "Viviendas del capítulo 8", x: [0, 6600], y: [-4, 37], res: -14, ejeX: "Distancia al metro (metros)", ejeY: "Precio (10\u00a0000 TWD/m²)", valor: [100, 6488], unidad: "\u00a0m" },
    lineal: { nombre: "Relación lineal", valor: [1, 100] },
    curva: { nombre: "Relación curva", valor: [1, 100] },
    abanico: { nombre: "Dispersión creciente", valor: [1, 100] },
  };
  for (const k of ["lineal", "curva", "abanico"]) Object.assign(CONJUNTOS[k], { x: [0, 102], y: [-6, 46], res: -26, ejeX: "Variable X", ejeY: "Variable Y", unidad: "" });

  function simulados(e) {
    const u = E.azar(e.semilla * 86028121 + 5), x = [], y = [];
    for (let i = 0; i < e.n; i++) {
      const v = 1 + 99 * u(), z = E.rnorm(u), f = e.fuerza;
      x.push(v);
      const media = e.datos === "curva" ? 8 + 22 * mezcla((v - 1) / 99, Math.log(v) / Math.log(100), f) : 8 + 0.2 * v;
      const de = e.datos === "abanico" ? mezcla(3.4, 0.4 + 0.075 * v, f) : 3;
      y.push(media + de * z);
    }
    return { x, y };
  }
  // Promedio de los residuos alrededor de cada valor, con más peso para los cercanos
  function suavizado(x, y, puntos = 90) {
    const o = x.map((v, i) => [v, y[i]]).sort((a, b) => a[0] - b[0]), n = o.length, q = Math.max(3, Math.floor(n * 0.5));
    const [a, b] = [o[0][0], o[n - 1][0]], linea = [];
    for (let k = 0; k <= puntos; k++) {
      const v = a + (b - a) * k / puntos, h = o.map((p) => Math.abs(p[0] - v)).sort((s, t) => s - t)[q - 1] || 1;
      let w = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
      for (const [s, t] of o) {
        const c = Math.abs(s - v) / h;
        if (c >= 1) continue;
        const p = (1 - c ** 3) ** 3, dx = s - v;
        w += p; sx += p * dx; sy += p * t; sxx += p * dx * dx; sxy += p * dx * t;
      }
      const det = w * sxx - sx * sx;
      linea.push([v, det > 1e-9 ? (sxx * sy - sx * sxy) / det : sy / w]);
    }
    return linea;
  }
  const transforma = (e, x) => (e.escala === "log" ? Math.log(x) : x);
  const donde = (e) => { const [a, b] = CONJUNTOS[e.datos].valor; return Math.round(a + (b - a) * e.donde); };
  const esCasas = (e) => e.datos === "viviendas";
  const conPatron = (e) => e.datos === "curva" || e.datos === "abanico";

  SIMS.residuos = {
    estado: { datos: "viviendas", escala: "original", donde: 1, fuerza: 1, n: 120, semilla: 3 },
    controles: [
      { tipo: "lista", k: "datos", nombre: "Datos", grupos: [[null, [["viviendas", CONJUNTOS.viviendas.nombre]]], ["Datos simulados", ["lineal", "curva", "abanico"].map((k) => [k, CONJUNTOS[k].nombre])]] },
      { tipo: "rango", k: "fuerza", nombre: "Intensidad del patrón", min: 0, max: 1, paso: 0.05, fmt: (v) => pct(v, 0), si: conPatron },
      { tipo: "rango", k: "n", nombre: "Número de casos", min: 30, max: 300, paso: 10, si: (e) => !esCasas(e) },
      { tipo: "acciones", si: (e) => !esCasas(e), ops: [["Generar otros datos", (e) => { e.semilla++; }]] },
      { tipo: "opciones", grupo: "Modelo", k: "escala", nombre: "Variable explicativa", ops: [["original", "Original"], ["log", "Logaritmo"]] },
      { tipo: "rango", k: "donde", nombre: "Valor por estimar", min: 0, max: 1, paso: 0.01, fmt: (v, e) => num(donde(e)) + CONJUNTOS[e.datos].unidad },
    ],
    calcular(e) {
      const clave = [e.datos, e.escala, e.fuerza, e.n, e.semilla].join("|");
      if (!this.memoria || this.memoria.clave !== clave) {
        const { x, y } = esCasas(e) ? { x: CASAS.map((c) => c[0]), y: CASAS.map((c) => c[1]) } : simulados(e);
        const m = E.regresion(x.map((v) => transforma(e, v)), y), n = x.length;
        const ajuste = x.map((v) => m.intercepto + m.pendiente * transforma(e, v)), res = y.map((v, i) => v - ajuste[i]);
        const t = m.r * Math.sqrt((n - 2) / (1 - m.r ** 2)), linea = suavizado(ajuste, res), de = E.desviacion(res);
        // Forma: cuánto se aleja de 0 el promedio de los residuos. Dispersión: la mitad con valores ajustados altos entre la otra
        const orden = ajuste.map((_, i) => i).sort((a, b) => ajuste[a] - ajuste[b]), corte = n >> 1;
        const abre = E.desviacion(orden.slice(corte).map((i) => res[i])) / E.desviacion(orden.slice(0, corte).map((i) => res[i]));
        const lejos = Math.sqrt(E.media(linea.map((p) => p[1] ** 2))) / de;
        this.memoria = { clave, x, y, ajuste, res, linea, ...m, r2: m.r ** 2, p: 2 * (1 - E.pt(Math.abs(t), n - 2)), forma: lejos, abre };
      }
      const m = this.memoria, valor = donde(e);
      return { ...m, valor, estimado: m.intercepto + m.pendiente * transforma(e, valor), // Con menos casos, el azar por sí solo produce ondas y aberturas más grandes
        curvo: esCasas(e) ? e.escala === "original" : m.forma > 0.26 * Math.sqrt(120 / e.n), disperso: !esCasas(e) && Math.abs(Math.log(m.abre)) > 0.47 * Math.sqrt(120 / e.n) };
    },
    preparar: (e) => ({ ...e, escala: "original" }),
    pasos: [
      { titulo: "Recta", texto: (e, d) => `La recta resume la relación con una sola pendiente. Su <i>R</i>² es ${pct(d.r2)}. Ese valor no indica si una recta es adecuada para la forma de los datos.` },
      { titulo: "Residuos", texto: "El residuo es la distancia vertical entre cada caso y la recta. Es la parte que el modelo no explica." },
      { titulo: "Gráfico de residuos", texto: "Cada residuo pasa a otro gráfico con su mismo tamaño. La recta se convierte en la línea horizontal del 0, y los casos se ordenan por su valor ajustado." },
      { titulo: "Patrón", texto: (e, d) => `La línea magenta es el promedio de los residuos en cada zona. ${patron(e, d)}` },
    ],
    dibujar(e, d, W, av) {
      const k = CONJUNTOS[e.datos], chico = W < 600, guiado = av !== undefined, sobran = k.y[1] - k.y[0];
      const alto = chico ? 184 : 330, hueco = 54, wp = chico ? W - 44 : (W - 40 - 12 - hueco) / 2;
      const x0 = 36, y0 = chico ? 26 : 34, y1 = alto - (chico ? 46 : 50), bx0 = chico ? x0 : x0 + wp + hueco, by = chico ? alto + 2 : 0;
      const sx = escala(...k.x, x0, x0 + wp), sy = escala(...k.y, y1, y0);
      const vistos = [Math.min(...d.ajuste, d.estimado), Math.max(...d.ajuste, d.estimado)], aire = (vistos[1] - vistos[0]) * 0.05 + 0.2;
      const rx = escala(vistos[0] - aire, vistos[1] + aire, bx0, bx0 + wp), ry = escala(k.res, k.res + sobran, y1 + by, y0 + by);
      const curvaModelo = Array.from({ length: 81 }, (_, i) => { const v = mezcla(Math.max(k.x[0], e.escala === "log" ? k.valor[0] * 0.25 : 0), k.x[1], (i / 80) ** 2); return [sx(v), sy(d.intercepto + d.pendiente * transforma(e, Math.max(v, 0.5)))]; }).filter((p) => p[1] >= y0 - 1);
      const r = d.x.length > 200 ? 2.7 : 3.4;
      const crece = guiado ? tramo(av, 1, 1.8) : 1, pasa = guiado ? tramo(av, 2, 2.9) : 1;

      let s = ejeY(sy, x0, x0 + wp, k.ejeY, { cantidad: chico ? 3 : 4 }) + ejeX(sx, y1, k.ejeX);
      // Residuos, a la vista en la explicación
      let varas = "";
      if (guiado) d.x.forEach((v, i) => {
        const a = sy(d.ajuste[i]), b = sy(d.y[i]), px = sx(v);
        varas += `M${P(px)} ${P(a)}L${P(px)} ${P(mezcla(a, b, crece))}`;
      });
      varas = varas && trazos(varas, C.ocre, 1.2, 0.7);
      s += capa(guiado ? tramo(av, 1, 1.1) * (1 - 0.7 * pasa) : 0, varas);
      s += capa(1, nube(d.x.map((v, i) => [sx(v), sy(d.y[i])]), r));
      s += camino(curvaModelo, C.tinta, 2.4);

      // Gráfico de residuos
      let g = ejeY(ry, bx0, bx0 + wp, "Residuos", { cantidad: chico ? 3 : 4, izquierda: bx0 - 34 }) + ejeX(rx, y1 + by, "Valores ajustados");
      g += linea(bx0, ry(0), bx0 + wp, ry(0), C.tinta, 2.4);
      s += capa(guiado ? tramo(av, 1.8, 2.1) : 1, g);
      let bajan = "";
      const llegan = d.x.map((v, i) => {
        const x = mezcla(sx(v), rx(d.ajuste[i]), pasa), y = mezcla(sy(d.y[i]), ry(d.res[i]), pasa);
        if (guiado) bajan += `M${P(x)} ${P(mezcla(sy(d.ajuste[i]), ry(0), pasa))}L${P(x)} ${P(y)}`;
        return [x, y];
      });
      s += capa(!guiado || av > 2 ? 1 : 0, (guiado ? trazos(bajan, C.ocre, 1.2, P(0.7 * (1 - tramo(av, 2.9, 3.2)))) : "") + nube(llegan, r));
      s += capa(guiado ? tramo(av, 3, 3.5) : 1, camino(d.linea.map(([a, b]) => [rx(a), ry(b)]), C.magenta, 3));

      // Valor elegido, en los dos gráficos
      const px = sx(d.valor), pe = sy(d.estimado), alLado = px > x0 + wp * 0.6;
      const marca = linea(px, y1, px, pe, C.magenta, 1.4, 'stroke-dasharray="4 4"') + punto(px, pe, 6, C.magenta, 'stroke="#fff" stroke-width="2"') +
        linea(px, pe - 6, px, pe - 34, C.magenta, 1.4) + texto(px + (alLado ? 8 : -8), Math.max(13, pe - 40), `Estimado: ${num(d.estimado, 2)}`, alLado ? "end" : "start", 'font-weight="600"') +
        linea(rx(d.estimado), y1 + by, rx(d.estimado), y0 + by, C.magenta, 1.4, 'stroke-dasharray="4 4"') + tirador(px, y1, C.magenta);
      s += capa(guiado ? 0 : 1, marca);
      this.g = { sx, y1, valor: d.valor, k };
      if (!guiado && !chico && esCasas(e) && e.escala !== "log") {
        const [a, b] = d.linea[Math.floor(d.linea.length * 0.45)];
        s += apunte("forman una curva, así que la\nrecta no es adecuada", [bx0 + 28, y0 + 44], [rx(a), ry(b) - 4], { curva: -0.12 });
      }
      return { alto: alto + (chico ? alto + 2 : 0), svg: s };
    },
    arrastre: {
      empieza(e, g, x, y) { return Math.hypot(x - g.sx(g.valor), y - g.y1) < 26; },
      mueve(e, g, x) { const [a, b] = g.k.valor; e.donde = Math.max(0, Math.min(1, Math.round((g.sx.inversa(x) - a) / (b - a) * 100) / 100)); },
    },
    nota: () => "El valor por estimar se puede arrastrar sobre el eje.",
    leyenda: [[C.azul, "Caso"], [C.tinta, "Modelo"], [C.magenta, "Promedio de los residuos", "", 1]],
    cifras: (e, d) => [["<i>R</i>²", pct(d.r2)], ["Valor p de la pendiente", valorP(d.p)], [`Estimado en ${num(d.valor)}${CONJUNTOS[e.datos].unidad}`, num(d.estimado, 2), C.magenta]],
    lectura: (e, d) => `${patron(e, d)}${esCasas(e) && d.estimado < 0 ? ` A ${num(d.valor)} metros estima un precio de ${num(d.estimado, 2)}, que es imposible.` : ""}`,
    codigo(e) {
      const datos = esCasas(e) ? 'datos = read_csv("datos/taiwan_casas.csv") %>%\n  rename(x = dist_to_mrt_m, y = price_twd_msq)'
        : `x = runif(${e.n}, min = 1, max = 100)\n` + (e.datos === "curva" ? `f = ${Number(e.fuerza.toFixed(2))}     # intensidad del patrón\ny = 8 + 22 * ((1 - f) * (x - 1) / 99 + f * log(x) / log(100)) +\n  rnorm(${e.n}, sd = 3)`
          : e.datos === "abanico" ? `f = ${Number(e.fuerza.toFixed(2))}     # intensidad del patrón\ny = 8 + 0.2 * x +\n  rnorm(${e.n}, sd = (1 - f) * 3.4 + f * (0.4 + 0.075 * x))` : `y = 8 + 0.2 * x + rnorm(${e.n}, sd = 3)`) + "\ndatos = data.frame(x, y)";
      return `${datos}\n\nmodelo = lm(y ~ ${e.escala === "log" ? "log(x)" : "x"}, data = datos)\nsummary(modelo)$r.squared\npredict(modelo, data.frame(x = ${donde(e)}))\n\n# Residuos frente a valores ajustados\nplot(modelo, which = 1)`;
    },
    pie: "La línea magenta promedia los residuos cercanos. La que dibuja R con <code>plot()</code> usa un cálculo parecido y puede variar un poco.",
  };
  function patron(e, d) {
    const forma = e.escala === "log" ? "El modelo con logaritmo" : "La recta";
    if (d.curvo) {
      return esCasas(e) ? "Los residuos forman una curva: la recta estima precios menores que los reales muy cerca y muy lejos del metro, y mayores en las distancias intermedias."
        : `Los residuos forman una curva, así que ${forma[0].toLowerCase() + forma.slice(1)} no sigue la forma de los datos. En unas zonas estima valores demasiado altos y en otras, demasiado bajos.`;
    }
    if (d.disperso) return "La dispersión de los residuos cambia de un extremo al otro, y el error del modelo es mayor donde están más separados. El error estándar y el valor p, calculados con una sola dispersión, no son confiables.";
    if (esCasas(e)) return "La línea queda cerca de 0 en casi todo el gráfico. Las estimaciones tienen error, pero ya no son sistemáticamente altas o bajas en una misma zona.";
    return `Los residuos se reparten de forma pareja alrededor de 0. ${forma} es una descripción razonable de estos datos.`;
  }

  // Predicción de casos nuevos -------------------------------------------------------------------------------------
  // El modelo usa el logaritmo de la distancia, como el del capítulo, y se ajusta con una parte de las viviendas
  const NIVEL = 0.95, LEJOS = 6500;
  const predecir = (m, metros) => {
    const v = Math.log(metros), centro = m.intercepto + m.pendiente * v, h = 1 / m.n + (v - m.mx) ** 2 / m.sxx;
    const media = m.t * m.s * Math.sqrt(h), una = m.t * m.s * Math.sqrt(1 + h);
    return { centro, media: [centro - media, centro + media], una: [centro - una, centro + una] };
  };
  const f1 = (v) => num(v, 1), entre = ([a, b]) => `${f1(a)} y ${f1(b)}`;
  SIMS.prediccion = {
    estado: { metros: 500, n: 50, ver: "muestra", semilla: 9 },
    controles: [
      { tipo: "rango", k: "metros", grupo: "Vivienda por estimar", nombre: "Distancia al metro", min: 50, max: 6450, paso: 50, fmt: (v) => `${num(v)}\u00a0m` },
      { tipo: "opciones", k: "n", grupo: "Muestra", nombre: "Viviendas para ajustar el modelo", ops: [20, 50, 100, 200].map((n) => [n, String(n)]) },
      { tipo: "acciones", ops: [["Tomar otra muestra", (e) => { e.semilla++; }]] },
      { tipo: "opciones", k: "ver", nombre: "Viviendas en el gráfico", ops: [["muestra", "De la muestra"], ["nuevas", "Nuevas"]] },
    ],
    ajustar(e) {
      const clave = `${e.n}|${e.semilla}`;
      this.memoria = this.memoria || new Map();
      if (!this.memoria.has(clave)) {
        // Las muestras de distinto tamaño comparten el orden: la de 100 viviendas contiene a la de 50
        const u = E.azar(e.semilla * 32452843 + 7), orden = CASAS.map((_, i) => i);
        for (let i = orden.length - 1; i > 0; i--) { const j = Math.floor(u() * (i + 1)); [orden[i], orden[j]] = [orden[j], orden[i]]; }
        const muestra = orden.slice(0, e.n).map((i) => CASAS[i]), nuevas = orden.slice(e.n).map((i) => CASAS[i]);
        const x = muestra.map((c) => Math.log(c[0])), n = e.n, mx = E.media(x), r = E.regresion(x, muestra.map((c) => c[1]));
        const m = { ...r, n, mx, sxx: x.reduce((s, v) => s + (v - mx) ** 2, 0), s: Math.sqrt(r.sce / (n - 2)), t: E.qt(1 - (1 - NIVEL) / 2, n - 2), muestra, nuevas,
          rango: [Math.min(...muestra.map((c) => c[0])), Math.max(...muestra.map((c) => c[0]))] };
        m.dentro = nuevas.map(([d, y]) => { const p = predecir(m, d); return [y >= p.una[0] && y <= p.una[1], y >= p.media[0] && y <= p.media[1]]; });
        m.enUna = m.dentro.filter((v) => v[0]).length; m.enMedia = m.dentro.filter((v) => v[1]).length;
        if (this.memoria.size > 40) this.memoria.clear();
        this.memoria.set(clave, m);
      }
      return this.memoria.get(clave);
    },
    calcular(e) {
      const m = this.ajustar(e), p = predecir(m, e.metros);
      return { m, ...p, anchoMedia: p.media[1] - p.media[0], anchoUna: p.una[1] - p.una[0], fuera: e.metros < m.rango[0] || e.metros > m.rango[1] };
    },
    preparar: (e, av) => ({ ...e, metros: Math.min(e.metros, 3000), n: av > 4.5 ? 200 : 50, ver: av > 3 && av <= 4 ? "nuevas" : "muestra" }),
    pasos: [
      { titulo: "Modelo", texto: (e, d) => `La curva estima el precio según la distancia, a partir de ${e.n} viviendas. A ${num(e.metros)} metros del metro, el precio estimado es ${f1(d.centro)}.` },
      { titulo: "Precio promedio", texto: (e, d) => `Con otra muestra la curva cambiaría un poco. La franja oscura es el intervalo de confianza: el promedio de las viviendas que están a ${num(e.metros)} metros estaría entre ${entre(d.media)}.` },
      { titulo: "Precio de una vivienda", texto: (e, d) => `Cada vivienda se aparta del promedio por características que el modelo no incluye. La franja clara es el intervalo de predicción: una sola vivienda costaría entre ${entre(d.una)}.` },
      { titulo: "Viviendas nuevas", texto: (e, d) => `Estas son las ${d.m.nuevas.length} viviendas que no se usaron para ajustar el modelo. La franja clara contiene ${pct(d.m.enUna / d.m.nuevas.length)} de ellas y la oscura, ${pct(d.m.enMedia / d.m.nuevas.length)}.` },
      { titulo: "Una muestra más grande", texto(e, d) {
        const antes = predecir(SIMS.prediccion.ajustar({ ...e, n: 50 }), e.metros), ancho = ([a, b]) => f1(b - a);
        return `Con 200 viviendas en lugar de 50, el ancho del intervalo del promedio pasa de ${ancho(antes.media)} a ${f1(d.anchoMedia)}. El de una vivienda pasa de ${ancho(antes.una)} a ${f1(d.anchoUna)}, porque una muestra más grande no reduce las diferencias entre las viviendas.`;
      } },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), chico = this.compacto;
      const alto = chico ? 262 : 360, x0 = 40, x1 = W - 14, y0 = 38, y1 = alto - 50, sx = escala(0, LEJOS, x0, x1), sy = escala(-2, 37, y1, y0);
      // En el último paso las franjas pasan de una muestra a la otra
      const cambia = guiado ? tramo(av, 4.1, 4.9) : 1, otra = guiado && av > 4 ? [this.ajustar({ ...e, n: 50 }), this.ajustar({ ...e, n: 200 })] : [d.m, d.m];
      const valor = (metros) => { const [a, b] = otra.map((m) => predecir(m, metros)), k = (x, y) => mezcla(x, y, cambia); return { centro: k(a.centro, b.centro), media: a.media.map((v, i) => k(v, b.media[i])), una: a.una.map((v, i) => k(v, b.una[i])) }; };
      const eje = Array.from({ length: 101 }, (_, i) => 25 + (LEJOS - 25) * (i / 100) ** 2.2), vs = eje.map(valor), id = "df-recorte-prediccion";
      const franja = (k, color, op) => `<path d="M${eje.map((v, i) => `${P(sx(v))} ${P(sy(vs[i][k][1]))}`).join("L")}L${eje.map((v, i) => `${P(sx(v))} ${P(sy(vs[i][k][0]))}`).reverse().join("L")}Z" fill="${color}" fill-opacity="${op}"/>`;
      let s = ejeY(sy, x0, x1, "Precio (10\u00a0000 TWD/m²)", { cantidad: chico ? 3 : 4 }) + ejeX(sx, y1, "Distancia al metro (metros)");
      s += `<clipPath id="${id}"><rect x="${x0}" y="${y0 - 8}" width="${x1 - x0}" height="${y1 - y0 + 8}"/></clipPath><g clip-path="url(#${id})">`;
      s += capa(t(2, 2.8), franja("una", C.ocre, 0.2)) + capa(t(1, 1.8), franja("media", C.magenta, 0.42));
      s += camino(eje.map((v, i) => [sx(v), sy(vs[i].centro)]), C.magenta, 2.4) + "</g>";
      // Las nuevas se dibujan en dos piezas, según queden dentro o fuera del intervalo de predicción
      const nuevas = e.ver === "nuevas", r = nuevas ? 2.6 : e.n > 100 ? 2.8 : 3.6;
      const juntos = (lista) => lista.map(([a, b]) => `M${P(sx(a))} ${P(sy(b))}h0.01`).join("");
      s += capa(nuevas ? 0 : 1, nube(d.m.muestra.map(([a, b]) => [sx(a), sy(b)]), r));
      s += capa(nuevas ? 1 : 0, trazos(juntos(d.m.nuevas.filter((_, i) => d.m.dentro[i][0])), C.petroleo, 2 * r, 0.5) + trazos(juntos(d.m.nuevas.filter((_, i) => !d.m.dentro[i][0])), C.tinta, 2 * r + 1.6, 1));
      // Vivienda por estimar, con sus dos intervalos
      const v = valor(e.metros), px = sx(e.metros), barraV = ([a, b], ancho, color) => linea(px, sy(Math.max(-2, a)), px, sy(b), color, ancho, 'stroke-linecap="butt"');
      const lado = px > W * 0.6 ? -1 : 1, ancla = lado < 0 ? "end" : "start";
      s += linea(px, y1, px, y0, C.tinta, 1.2, 'stroke-dasharray="3 4"') + capa(t(2.4, 3), barraV(v.una, 3, C.ocre)) + capa(t(1.4, 2), barraV(v.media, 9, C.magenta)) + punto(px, sy(v.centro), 4.5, C.magenta, 'stroke="#fff" stroke-width="2"');
      s += texto(px + lado * 9, y0 + 6, `Estimado: ${f1(v.centro)}`, ancla, 'font-weight="600"') + tirador(px, y1, C.magenta);
      this.g = { sx, y1, metros: e.metros };
      if (!guiado && e.metros < 2300) {
        const u = valor(3000), m = valor(5000);
        if (W > 310) s += apunte("franja clara: dónde caería\nel precio de una vivienda", [sx(chico ? 2350 : 2100), sy(chico ? 29 : 31)], [sx(3000), sy(u.una[1]) + 5], { curva: -0.15 });
        if (!chico) s += apunte("franja oscura: el\nprecio promedio", [sx(4900), sy(23)], [sx(5150), sy(m.media[1]) + 2], { curva: 0.12 });
      }
      return { alto, svg: s };
    },
    arrastre: {
      empieza: (e, g, x, y) => Math.abs(x - g.sx(g.metros)) < 24 && y > g.y1 - 60,
      mueve(e, g, x) { e.metros = 50 * Math.round(Math.max(50, Math.min(6450, g.sx.inversa(x))) / 50); },
    },
    nota: () => "La distancia se puede arrastrar sobre el eje.",
    leyenda: (e) => [[C.magenta, "Precio promedio (95\u00a0%)"], [C.ocre, "Precio de una vivienda (95\u00a0%)"], ...(e.ver === "nuevas" ? [[C.petroleo, "Vivienda nueva"], [C.tinta, "Vivienda nueva fuera del intervalo"]] : [[C.azul, "Vivienda de la muestra"]])],
    cifras: (e, d) => [["Estimado", f1(d.centro)], ["Promedio (95\u00a0%)", `${f1(d.media[0])} a ${f1(d.media[1])}`, C.magenta], ["Una vivienda (95\u00a0%)", `${f1(d.una[0])} a ${f1(d.una[1])}`, C.ocre]],
    lectura(e, d) {
      const total = d.m.nuevas.length;
      if (d.fuera) return `Ninguna vivienda de la muestra está a ${num(e.metros)} metros o ${e.metros > d.m.rango[1] ? "más" : "menos"}. El modelo da un resultado, pero ningún caso de la muestra lo respalda.`;
      if (e.ver === "nuevas") return `De las ${total} viviendas que no se usaron para ajustar el modelo, ${d.m.enUna} (${pct(d.m.enUna / total)}) tienen un precio dentro del intervalo de predicción. Dentro del intervalo del promedio hay ${d.m.enMedia} (${pct(d.m.enMedia / total)}).`;
      return `El promedio de las viviendas que están a ${num(e.metros)} metros se estima entre ${entre(d.media)}. El precio de una sola vivienda se estima entre ${entre(d.una)}, y ese intervalo mide ${f1(d.anchoUna / d.anchoMedia)} veces lo que mide el del promedio.`;
    },
    codigo: (e) => `casas = read_csv("datos/taiwan_casas.csv")\n\n# Una parte de las viviendas para ajustar el modelo\nelegidas = sample(nrow(casas), ${e.n})\nmuestra = casas[elegidas, ]\nnuevas = casas[-elegidas, ]\n\nmodelo = lm(price_twd_msq ~ log(dist_to_mrt_m), data = muestra)\nvivienda = data.frame(dist_to_mrt_m = ${e.metros})\n\npredict(modelo, vivienda, interval = "confidence")\npredict(modelo, vivienda, interval = "prediction")\n\n# Viviendas nuevas dentro del intervalo de predicción\nlimites = predict(modelo, nuevas, interval = "prediction")\nmean(nuevas$price_twd_msq >= limites[, "lwr"] &\n     nuevas$price_twd_msq <= limites[, "upr"])`,
    pie: "Los datos son las 414 viviendas del capítulo 8. El modelo usa solo el logaritmo de la distancia. Los precios están en decenas de miles de dólares taiwaneses (TWD) por metro cuadrado.",
  };

  // Valores influyentes --------------------------------------------------------------------------------------------
  const puesto = (d) => (d.h > 4 / d.n ? (Math.abs(d.res) > 2 || d.cook > 0.5 ? "ambos" : "lejos") : Math.abs(d.res) > 2 ? "alto" : "comun");
  SIMS["valores-influyentes"] = {
    cifrasLargas: true,
    estado: { x: 19, y: 30, casos: 20, semilla: 4 },
    controles: [
      { tipo: "rango", k: "x", grupo: "Caso agregado", nombre: "Horas de estudio", min: 0, max: 20, paso: 0.5, fmt: (v) => num(v, 1) },
      { tipo: "rango", k: "y", nombre: "Puntaje", min: 0, max: 100, paso: 1 },
      { tipo: "rango", k: "casos", grupo: "Los demás casos", nombre: "Número de casos", min: 10, max: 200, paso: 10 },
      { tipo: "acciones", ops: [["Generar otros datos", (e) => { e.semilla++; }]] },
    ],
    calcular(e) {
      const clave = `${e.casos}|${e.semilla}`;
      if (!this.memoria || this.memoria.clave !== clave) {
        const u = E.azar(e.semilla * 15485863 + 9), x = [], y = [];
        for (let i = 0; i < e.casos; i++) { const v = 2 + 10 * u(); x.push(v); y.push(Math.max(2, Math.min(98, 42 + 2.4 * v + 7 * E.rnorm(u)))); }
        this.memoria = { clave, x, y, sin: E.regresion(x, y) };
      }
      const { x, y, sin } = this.memoria, X = [...x, e.x], Y = [...y, e.y], con = E.regresion(X, Y), n = X.length, mx = E.media(X), sxx = X.reduce((s, v) => s + (v - mx) ** 2, 0), s = Math.sqrt(con.sce / (n - 2));
      const puntos = X.map((v, i) => { const h = 1 / n + (v - mx) ** 2 / sxx, r = (Y[i] - con.intercepto - con.pendiente * v) / (s * Math.sqrt(1 - h)); return [h, r]; });
      const [h, res] = puntos[n - 1];
      return { x, y, sin, con, n, puntos, h, res, cook: res * res * h / (2 * (1 - h)), en: (m, v) => m.intercepto + m.pendiente * v };
    },
    preparar(e, av) {
      // El caso recorre tres lugares: arriba en el centro, lejos sobre la recta y lejos fuera de ella
      e = { ...e, casos: 20, semilla: 4 };
      const { sin } = this.calcular(e), lugar = [[7, 98], [19.5, Math.min(97, sin.intercepto + sin.pendiente * 19.5)], [19.5, 25]], a = tramo(av, 2.1, 2.8), b = tramo(av, 3.1, 3.8);
      return { ...e, falta: av <= 1, x: mezcla(mezcla(lugar[0][0], lugar[1][0], a), lugar[2][0], b), y: mezcla(mezcla(lugar[0][1], lugar[1][1], a), lugar[2][1], b) };
    },
    pasos: [
      { titulo: "Recta de los demás casos", texto: (e, d) => `El gráfico muestra ${d.x.length} estudiantes. Según la recta, cada hora adicional de estudio se asocia con ${num(d.sin.pendiente, 2)} puntos más.` },
      { titulo: "Un caso lejos en vertical", texto: (e, d) => `Se agrega un puntaje muy alto con unas horas de estudio comunes. La recta sube un poco, pero su pendiente casi no cambia: pasa de ${num(d.sin.pendiente, 2)} a ${num(d.con.pendiente, 2)}.` },
      { titulo: "Un caso lejos en horizontal", texto: (e, d) => `Ahora tiene muchas más horas que el resto, así que su apalancamiento es alto: ${num(d.h, 2)}. Como sigue la misma relación, la recta casi no se mueve.` },
      { titulo: "Un caso lejos en los dos sentidos", texto: (e, d) => `Con esas mismas horas y un puntaje bajo, la pendiente pasa de ${num(d.sin.pendiente, 2)} a ${num(d.con.pendiente, 2)}. Un solo caso cambia la conclusión sobre la relación entre estudio y puntaje.` },
      { titulo: "Distancia de Cook", texto: (e, d) => `Este gráfico reúne las dos condiciones. Los casos que pasan las curvas tienen un apalancamiento alto y un residuo grande. La distancia de Cook de este es ${num(d.cook, 2)}. A partir de 0.5 conviene revisar el caso.` },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), chico = this.compacto, hueco = 64;
      const x0 = 36, partes = guiado ? tramo(av, 4, 4.4) : 1, x1 = chico ? W - 10 : mezcla(W - 10, Math.round(W * 0.56), partes), y0 = chico ? 24 : 32, y1 = y0 + (chico ? 124 : 262), sx = escala(-0.5, 20.5, x0, x1), sy = escala(0, 100, y1, y0);
      let s = ejeY(sy, x0, x1, "Puntaje", { cantidad: chico ? 3 : 5 }) + ejeX(sx, y1, "Horas de estudio", { lista: [0, 5, 10, 15, 20] });
      const llega = t(1, 1.5), v = (x) => mezcla(d.en(d.sin, x), d.en(d.con, x), llega), recta = (f, color, g, extra) => {
        const p = Array.from({ length: 43 }, (_, i) => [-0.5 + i / 2, f(-0.5 + i / 2)]).filter(([, y]) => y >= 0 && y <= 100);
        return p.length > 1 ? linea(sx(p[0][0]), sy(p[0][1]), sx(p[p.length - 1][0]), sy(p[p.length - 1][1]), color, g, extra) : linea(0, 0, 0, 0, color, 0);
      };
      s += capa(1, nube(d.x.map((x, i) => [sx(x), sy(d.y[i])]), d.x.length > 100 ? 2.8 : 3.6));
      s += recta((x) => d.en(d.sin, x), C.gris, 2, 'stroke-dasharray="5 5"') + recta(v, C.tinta, 2.8, 'stroke-linecap="round"');
      s += capa(llega, linea(sx(e.x), sy(e.y), sx(e.x), sy(Math.max(0, Math.min(100, v(e.x)))), C.magenta, 1.8, 'stroke-dasharray="3 4"') + (guiado ? punto(sx(e.x), sy(e.y), 7, C.magenta, 'stroke="#fff" stroke-width="2"') : tirador(sx(e.x), sy(e.y), C.magenta)));
      this.g = { sx, sy };
      // Apalancamiento y residuo, con las curvas de la distancia de Cook
      const a0 = chico ? 36 : Math.round(W * 0.56) + hueco, a1 = W - 16, b0 = chico ? y1 + 86 : y0, b1 = b0 + (chico ? 96 : 262), hm = Math.max(0.25, Math.min(1, d.h * 1.25)), rm = Math.max(3.4, Math.ceil(Math.max(...d.puntos.map((p) => Math.abs(p[1])))) + 0.4), ax = escala(0, hm, a0, a1), ay = escala(-rm, rm, b1, b0);
      const dos = guiado ? tramo(av, 4.3, 4.7) : 1;
      let q = ejeY(ay, a0, a1, "Residuo estandarizado", { lista: rm > 6 ? [-6, -3, 0, 3, 6] : [-3, 0, 3], izquierda: chico ? 2 : a0 - 30 }) + ejeX(ax, b1, "Apalancamiento", { fmt: (z) => num(z, 2) });
      for (const D of [0.5, 1]) for (const lado of [1, -1]) {
        const f = (h) => Math.sqrt(2 * D * (1 - h) / h), desde = 2 * D / (2 * D + rm * rm), p = Array.from({ length: 41 }, (_, i) => { const h = desde + (Math.min(hm, 0.999) - desde) * (i / 40) ** 2; return [ax(h), ay(lado * Math.min(rm, f(h)))]; });
        q += camino(desde < hm ? p : [[a1, b0], [a1, b0]], C.ocre, D === 1 ? 2 : 1.4, D === 1 ? "" : 'stroke-dasharray="6 4"');
        if (lado > 0) q += capa(desde < hm ? 1 : 0, texto(a1 - 2, ay(Math.min(rm, f(Math.min(hm, 0.999)))) + (D === 1 ? -6 : 15), num(D, 1), "end"));
      }
      q += capa(1, nube(d.puntos.slice(0, -1).map(([h, r]) => [ax(h), ay(r)]), d.x.length > 100 ? 2.6 : 3.2)) + punto(ax(d.h), ay(d.res), 6.5, C.magenta, 'stroke="#fff" stroke-width="2"');
      s += capa(dos, q);
      if (!guiado && !chico) {
        const abajo = e.y < 45, lejosX = sx(e.x);
        if (lejosX - x0 > 215) s += apunte("la recta sin este caso\nes la punteada", [x0 + 40, abajo ? sy(20) : sy(92)], [lejosX - 13, sy(e.y)], { curva: abajo ? 0.15 : 0.12 });
      }
      return { alto: b1 + 48, svg: s };
    },
    arrastre: {
      empieza: (e, g, x, y) => Math.hypot(x - g.sx(e.x), y - g.sy(e.y)) < 28,
      mueve(e, g, x, y) {
        e.x = Math.round(2 * Math.max(0, Math.min(20, g.sx.inversa(x)))) / 2;
        e.y = Math.round(Math.max(0, Math.min(100, g.sy.inversa(y))));
      },
    },
    leyenda: [[C.magenta, "Caso agregado"], [C.tinta, "Recta con el caso"], [C.gris, "Recta sin el caso", "dashed"], [C.ocre, "Distancia de Cook"]],
    nota: () => "El caso agregado se puede arrastrar.",
    cifras: (e, d) => [["Pendiente sin el caso", num(d.sin.pendiente, 2), C.gris], ["Pendiente con el caso", e.falta ? "\u2013" : num(d.con.pendiente, 2), C.tinta], ["Apalancamiento", e.falta ? "\u2013" : num(d.h, 2)], ["Distancia de Cook", e.falta ? "\u2013" : num(d.cook, 2), C.ocre]],
    lectura(e, d) {
      const cambio = `La pendiente pasa de ${num(d.sin.pendiente, 2)} a ${num(d.con.pendiente, 2)}`;
      if (d.cook > 0.5) return `${cambio}. El caso es influyente: su distancia de Cook es ${num(d.cook, 2)}. Conviene revisar si es un error de registro y mostrar el resultado con el caso y sin él.`;
      return { ambos: `${cambio}. El caso tiene un apalancamiento alto y un residuo grande, pero ${d.n > 60 ? "los demás son muchos y compensan su efecto" : "su distancia de Cook es menor que 0.5"}.`,
        lejos: `${cambio}. El caso tiene muchas o muy pocas horas en comparación con el resto, pero su puntaje está cerca de lo que indica la recta.`,
        alto: `${cambio}. El puntaje se aleja mucho de la recta, pero las horas son comunes. Por eso el caso influye más en la altura de la recta que en su pendiente.`,
        comun: `${cambio}. El caso se parece a los demás y no destaca en el gráfico de la distancia de Cook.` }[puesto(d)];
    },
    codigo: (e) => `# Datos simulados y el caso agregado\nhoras = c(runif(${e.casos}, 2, 12), ${e.x})\npuntaje = c(42 + 2.4 * horas[1:${e.casos}] + rnorm(${e.casos}, sd = 7), ${e.y})\n\nmodelo = lm(puntaje ~ horas)\nmodelo_sin = lm(puntaje ~ horas, subset = 1:${e.casos})\ncoef(modelo)\ncoef(modelo_sin)\n\ntail(hatvalues(modelo), 1)       # apalancamiento\ntail(rstandard(modelo), 1)       # residuo estandarizado\ntail(cooks.distance(modelo), 1)  # distancia de Cook\n\nplot(modelo, which = 5)`,
    pie: "Los estudiantes son simulados. Los límites de 0.5 y 1 son los que dibuja R en el gráfico de residuos frente a apalancamiento. Sirven para decidir qué revisar, no para eliminar casos.",
  };

  // Variables de control ---------------------------------------------------------------------------------------------
  const REAL = 0.32;
  // Tercera variable, en tres grupos. (a, b): cuánto influye o depende, con la intensidad al máximo
  const TERCERA = {
    confusora: { nombre: "Edad", rol: "Confusora", grupos: ["Jóvenes", "Adultos", "Mayores"], columna: "edad" },
    intermedia: { nombre: "Interés político", rol: "Intermedia", grupos: ["Interés bajo", "Interés medio", "Interés alto"], columna: "interes" },
    consecuencia: { nombre: "Conocimiento", rol: "Consecuencia", grupos: ["Conoce poco", "Conoce algo", "Conoce mucho"], columna: "conocimiento" },
  };
  const COLOR_G = [C.azul, C.verde, C.ocre];
  const enTres = (z) => { const o = [...z].sort((a, b) => a - b), a = o[Math.floor(z.length / 3)], b = o[Math.floor(2 * z.length / 3)]; return z.map((v) => (v < a ? 0 : v < b ? 1 : 2)); };
  function personas(e) {
    const u = E.azar(e.semilla * 49979687 + 9), f = e.fuerza, n = e.n, z = () => E.rnorm(u);
    if (e.tercera === "confusora") {
      const g = Array.from({ length: n }, (_, i) => i % 3), x = g.map((k) => 12 - 2.8 * f * (k - 1) + 1.9 * z());
      return { g, x, y: x.map((v, i) => 5 + REAL * (v - 12) + 2 * f * (g[i] - 1) + 0.75 * z()) };
    }
    const x = Array.from({ length: n }, () => 12 + 2.6 * z());
    if (e.tercera === "intermedia") {
      const g = enTres(x.map((v) => (v - 12) / 2.6 + 0.75 * z())), porAnio = 0.2235; // aumento del grupo por cada año
      return { g, x, y: x.map((v, i) => 5 + REAL * (1 - f) * (v - 12) + REAL * f / porAnio * (g[i] - 1) + 0.75 * z()) };
    }
    const y = x.map((v) => 5 + REAL * (v - 12) + 1.1 * z());
    return { g: enTres(x.map((v, i) => f * ((v - 12) / 2.6 + 1.5 * (y[i] - 5)) + 0.7 * z())), x, y };
  }

  SIMS["variables-control"] = {
    estado: { tercera: "confusora", controla: false, fuerza: 0.6, n: 180, semilla: 78 },
    miniatura: { fuerza: 1 },
    controles: [
      { tipo: "lista", k: "tercera", nombre: "Tercera variable", grupos: [[null, Object.entries(TERCERA).map(([k, v]) => [k, `${v.nombre} (${v.rol.toLowerCase()})`])]] },
      { tipo: "opciones", k: "controla", nombre: "Modelo", ops: [[false, "Sin control"], [true, "Con control"]] },
      { tipo: "rango", grupo: "Datos", k: "fuerza", nombre: "Influencia de la tercera variable", min: 0, max: 1, paso: 0.05, fmt: (v) => pct(v, 0) },
      { tipo: "rango", k: "n", nombre: "Personas", min: 60, max: 300, paso: 30 },
      { tipo: "acciones", ops: [["Generar otros datos", (e) => { e.semilla++; }]] },
    ],
    calcular(e) {
      const clave = [e.tercera, e.fuerza, e.n, e.semilla].join("|");
      if (!this.memoria || this.memoria.clave !== clave) {
        const { g, x, y } = personas(e), simple = E.regresion(x, y), mx = E.media(x), my = E.media(y);
        const medias = [0, 1, 2].map((k) => { const i = g.map((_, j) => j).filter((j) => g[j] === k); return [E.media(i.map((j) => x[j])), E.media(i.map((j) => y[j]))]; });
        // Restar a cada caso el promedio de su grupo da la misma pendiente que incluir la variable en el modelo
        const cx = x.map((v, i) => v - medias[g[i]][0] + mx), cy = y.map((v, i) => v - medias[g[i]][1] + my), dentro = E.regresion(cx, cy);
        const total = y.reduce((s, v) => s + (v - my) ** 2, 0), n = x.length, aj = (sce, k) => 1 - sce / (n - k - 1) / (total / (n - 1));
        this.memoria = { clave, g, x, y, cx, cy, mx, my, medias, simple, dentro, r2: [aj(simple.sce, 1), aj(dentro.sce, 3)] };
      }
      return { ...this.memoria, actual: e.controla ? this.memoria.dentro.pendiente : this.memoria.simple.pendiente };
    },
    preparar: (e, av) => ({ ...e, controla: av > 3, fuerza: Math.max(0.6, e.fuerza) }),
    pasos: [
      { titulo: "Dos variables", texto: (e, d) => `Cada punto es una persona. Sin controlar, la participación cambia ${num(d.simple.pendiente, 2)} puntos por cada año de educación. En estos datos simulados, el valor real es ${num(REAL, 2)}.` },
      { titulo: "Tercera variable", texto: (e) => `El color indica el grupo de cada persona según su ${TERCERA[e.tercera].nombre.toLowerCase()}. Los grupos se ubican en partes distintas del gráfico, así que la variable se relaciona con las otras dos.` },
      { titulo: "Comparación dentro de cada grupo", texto: (e, d) => `Controlar una variable consiste en comparar a personas del mismo grupo. Dentro de cada uno, la pendiente es ${num(d.dentro.pendiente, 2)}.` },
      { titulo: "Resultado del modelo", texto: (e) => `Al quitar las diferencias entre los grupos, las tres rectas coinciden. Esa es la pendiente del modelo con control. ${juicio(e)}` },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, chico = W < 600, ocupa = chico ? 98 : 0;
      const alto = chico ? 410 : 340, x0 = 34, x1 = chico ? W - 8 : Math.round(W * 0.6), y0 = ocupa + 30, y1 = chico ? 262 : alto - 50;
      const sx = escala(2, 22, x0, x1), sy = escala(0, 10, y1, y0);
      const color = guiado ? tramo(av, 1, 1.5) : 1, junta = guiado ? tramo(av, 3, 3.8) : e.controla ? 1 : 0;
      let s = ejeY(sy, x0, x1, "Participación electoral (índice)", { lista: chico ? [0, 5, 10] : [0, 2, 4, 6, 8, 10] }) + ejeX(sx, y1, "Años de educación");
      s += `<clipPath id="df-recorte"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/></clipPath><g clip-path="url(#df-recorte)">`;
      const tono = (k) => (color >= 1 ? COLOR_G[k] : window.Datafora.tinte(C.gris, COLOR_G[k], color));
      s += capa(1, d.x.map((v, i) => punto(sx(mezcla(v, d.cx[i], junta)), sy(mezcla(d.y[i], d.cy[i], junta)), chico ? 3 : 3.6, tono(d.g[i]), 'fill-opacity="0.75"')).join(""));
      // Recta sin controlar, que queda tenue como referencia al controlar
      const y = (m, v) => m.intercepto + m.pendiente * v;
      s += capa(guiado ? 1 - 0.65 * tramo(av, 2, 2.4) : e.controla ? 0.35 : 1, camino([[sx(2), sy(y(d.simple, 2))], [sx(22), sy(y(d.simple, 22))]], C.tinta, 2.6));
      // Recta de cada grupo, con la misma pendiente
      const verRectas = guiado ? tramo(av, 2, 2.6) : e.controla ? 1 : 0, b = d.dentro.pendiente;
      s += capa(verRectas, d.medias.map(([gx, gy]) => {
        const cx = mezcla(gx, d.mx, junta), cy = mezcla(gy, d.my, junta), l = 4.6;
        return camino([[sx(cx - l), sy(cy - l * b)], [sx(cx + l), sy(cy + l * b)]], C.magenta, 3);
      }).join(""));
      s += "</g>";

      // Esquema: a cuál variable influye cada una
      const t = TERCERA[e.tercera], ex0 = chico ? 4 : x1 + 34, ex1 = W - 4, wE = ex1 - ex0, wc = Math.min(116, wE * 0.42), hc = 28;
      const arriba = e.tercera !== "consecuencia", ya = chico ? 4 : 26, yb = chico ? 62 : 104;
      const yPar = arriba ? yb : ya, yTer = arriba ? ya : yb, cE = ex0 + wc / 2, cP = ex1 - wc / 2, cT = (ex0 + ex1) / 2;
      const caja = (cx, y, ancho, rotulo, fondo) => `<rect x="${P(cx - ancho / 2)}" y="${y}" width="${P(ancho)}" height="${hc}" rx="8" fill="${fondo}"/>` + texto(cx, y + 19, rotulo, "middle", 'class="df-claro"');
      const flecha = (xa, ya2, xb, yb2, c) => {
        const l = Math.hypot(xb - xa, yb2 - ya2), ux = (xb - xa) / l, uy = (yb2 - ya2) / l, px = xb - 9 * ux, py = yb2 - 9 * uy;
        return linea(xa, ya2, px, py, c, 2) + `<path d="M${P(xb)} ${P(yb2)}L${P(px - 4.5 * uy)} ${P(py + 4.5 * ux)}L${P(px + 4.5 * uy)} ${P(py - 4.5 * ux)}Z" fill="${c}"/>`;
      };
      const bTer = arriba ? yTer + hc + 3 : yTer - 3, bPar = arriba ? yPar - 3 : yPar + hc + 3; // bordes que se miran
      const izq = [cT - 30, bTer], der = [cT + 30, bTer], eI = [cE, bPar], pD = [cP, bPar];
      const deA = (p, q) => flecha(p[0], p[1], q[0], q[1], C.magenta);
      let esquema = flecha(cE + wc / 2 + 4, yPar + hc / 2, cP - wc / 2 - 4, yPar + hc / 2, C.gris);
      esquema += e.tercera === "confusora" ? deA(izq, eI) + deA(der, pD) : e.tercera === "intermedia" ? deA(eI, izq) + deA(der, pD) : deA(eI, izq) + deA(pD, der);
      esquema += caja(cE, yPar, wc, "Educación", C.petroleo) + caja(cP, yPar, wc, "Participación", C.petroleo) + caja(cT, yTer, Math.min(wE, 132), t.nombre, C.magenta);
      s += capa(guiado ? tramo(av, 1, 1.4) : 1, esquema);

      // Pendientes de los dos modelos y valor real, en un mismo eje
      const px0 = chico ? 104 : ex0, px1 = chico ? W - 14 : ex1 - 6, py = chico ? 368 : 226, se = escala(-0.4, 0.6, px0, px1), yf = (i) => py - 14 + i * (chico ? 22 : 36);
      let q = texto(chico ? 2 : ex0, py - (chico ? 38 : 56), "Pendiente de la educación", "start", 'class="df-eje"') + (chico ? texto(W - 2, yf(1) + 27, `Línea punteada: valor real, ${num(REAL, 2)}`, "end", 'class="df-eje"') : "");
      const filas = [["Sin control", d.simple.pendiente, C.tinta, !e.controla], ["Con control", d.dentro.pendiente, C.magenta, e.controla]];
      q += linea(se(0), py - (chico ? 26 : 38), se(0), yf(1) + 12, C.suave, 1) + linea(se(REAL), py - (chico ? 26 : 38), se(REAL), yf(1) + 12, C.tinta, 1.6, 'stroke-dasharray="4 4"');
      const lim = (v) => Math.max(-0.4, Math.min(0.6, v));
      filas.forEach(([nombre, v, c, si], i) => {
        q += texto(chico ? 2 : px0, yf(i) + (chico ? 4 : -11), nombre, "start", si ? 'font-weight="600"' : 'class="df-eje"');
        q += linea(se(lim(v)), yf(i), se(REAL), yf(i), c, 3, `stroke-opacity="${si || guiado ? 0.45 : 0.2}"`) + punto(se(lim(v)), yf(i), si || guiado ? 7 : 5, c, `stroke="#fff" stroke-width="1.5" fill-opacity="${si || guiado ? 1 : 0.55}"`);
      });
      if (!chico) q += ejeX(se, yf(1) + 14, `Valor real: ${num(REAL, 2)} (línea punteada)`, { lista: [-0.4, -0.2, 0, 0.2, 0.4, 0.6], fmt: (v) => num(v, 1) });
      s += capa(1, q);
      if (!guiado) {
        const x = e.controla ? d.mx + 3.6 : 20, v = e.controla ? d.my + b * 3.6 : y(d.simple, 20);
        s += apunte(e.controla ? "cada recta compara\ndentro de un grupo" : "esta recta reúne\na los tres grupos", [x1 - 126, Math.min(sy(1.6), sy(0) - 29)], [sx(x), sy(v) + 5], { curva: 0.12 });
      }
      return { alto, svg: s };
    },
    leyenda: (e) => TERCERA[e.tercera].grupos.map((g, i) => [COLOR_G[i], g]),
    cifras: (e, d) => [["Valor real", num(REAL, 2)], ["Sin control", num(d.simple.pendiente, 2), C.tinta], ["Con control", num(d.dentro.pendiente, 2), C.magenta], ["<i>R</i>² ajustado", pct(d.r2[e.controla ? 1 : 0])]],
    lectura: (e, d) => juicio(e, d),
    codigo(e) {
      const t = TERCERA[e.tercera], f = Number(e.fuerza.toFixed(2)), n = e.n;
      const tres = (v) => `cut(${v}, quantile(${v}, 0:3 / 3), include.lowest = TRUE,\n              labels = 1:3)`;
      const datos = {
        confusora: `grupo = rep(1:3, length.out = ${n})     # jóvenes, adultos y mayores\neducacion = 12 - 2.8 * f * (grupo - 2) + rnorm(${n}, sd = 1.9)\nparticipacion = 5 + 0.32 * (educacion - 12) +\n  2 * f * (grupo - 2) + rnorm(${n}, sd = 0.75)\nedad = factor(grupo)`,
        intermedia: `educacion = rnorm(${n}, mean = 12, sd = 2.6)\nnivel = (educacion - 12) / 2.6 + rnorm(${n}, sd = 0.75)\ninteres = ${tres("nivel")}\n# Una parte del efecto pasa por el interés\nparticipacion = 5 + 0.32 * (1 - f) * (educacion - 12) +\n  0.32 * f / 0.2235 * (as.integer(interes) - 2) + rnorm(${n}, sd = 0.75)`,
        consecuencia: `educacion = rnorm(${n}, mean = 12, sd = 2.6)\nparticipacion = 5 + 0.32 * (educacion - 12) + rnorm(${n}, sd = 1.1)\nnivel = f * ((educacion - 12) / 2.6 + 1.5 * (participacion - 5)) +\n  rnorm(${n}, sd = 0.7)\nconocimiento = ${tres("nivel")}`,
      }[e.tercera];
      return `f = ${f}     # influencia de la tercera variable\n${datos}\n\n# Pendiente de la educación en cada modelo\ncoef(lm(participacion ~ educacion))["educacion"]\ncoef(lm(participacion ~ educacion + ${t.columna}))["educacion"]`;
    },
    pie: "Los datos son simulados, por eso se conoce el valor real. En una investigación no se conoce, y la decisión se toma con la teoría y con el orden en el tiempo.",
  };
  function juicio(e) {
    return {
      confusora: e.controla ? "La edad influye en las otras dos variables. Al comparar a personas de la misma edad, el resultado se acerca al valor real."
        : "Las personas mayores tienen menos años de educación y votan más. Sin controlar por la edad, esa diferencia se mezcla con la relación que interesa.",
      intermedia: e.controla ? "La educación influye en el interés político, y este, en la participación. Al controlar por él se descuenta esa parte, y el coeficiente mide únicamente la relación directa."
        : "Una parte de la relación pasa por el interés político. Sin controlar por él, la pendiente incluye la relación completa.",
      consecuencia: e.controla ? "El conocimiento de los resultados depende de las otras dos variables. Al controlar por él, el resultado se aleja del valor real aunque el <i>R</i>² ajustado suba."
        : "El conocimiento de los resultados es una consecuencia de las otras dos variables. Sin controlar por él, la pendiente se acerca al valor real.",
    }[e.tercera];
  }

  // Multicolinealidad ----------------------------------------------------------------------------------------------
  const NUBE_B = (() => { const u = E.azar(321); return Array.from({ length: 200 }, () => [E.rnorm(u), E.rnorm(u)]); })(), REAL_B = 2, RUIDO_Y = 8;
  SIMS.multicolinealidad = {
    estado: { r: 0.9, n: 60, semilla: 8 },
    controles: [
      { tipo: "rango", k: "r", nombre: "Correlación entre las variables", min: 0, max: 0.95, paso: 0.05, fmt: (v) => num(v, 2) },
      { tipo: "rango", k: "n", grupo: "Muestra", nombre: "Número de estudiantes", min: 30, max: 300, paso: 30 },
      { tipo: "acciones", ops: [["Generar otra muestra", (e) => { e.semilla++; }]] },
    ],
    calcular(e) {
      const { n, r } = e, clave = `${n}|${e.semilla}`;
      if (!this.memoria || this.memoria.clave !== clave) {
        // Las horas dependen solo del tamaño. Entre una muestra y otra cambia lo que el modelo no explica.
        const u = E.azar(n * 7907 + 11), tipico = (v) => { const m = E.media(v), s = E.desviacion(v); return v.map((x) => (x - m) / s); };
        const a = tipico(Array.from({ length: n }, () => E.rnorm(u))), libre = Array.from({ length: n }, () => E.rnorm(u)), g = E.regresion(a, libre), b = tipico(libre.map((v, i) => v - g.intercepto - g.pendiente * a[i]));
        const w = E.azar(e.semilla * 49979687 + n), ruido = Array.from({ length: n }, () => RUIDO_Y * E.rnorm(w));
        this.memoria = { clave, a, b, ruido };
      }
      const { a, b, ruido } = this.memoria, x1 = a.map((v) => 10 + 2 * v), x2 = a.map((v, i) => 10 + 2 * (r * v + Math.sqrt(1 - r * r) * b[i])), y = x1.map((v, i) => 20 + REAL_B * v + REAL_B * x2[i] + ruido[i]);
      // Con la misma varianza en las dos variables, X'X solo depende de n y de la correlación
      const my = E.media(y), sxx = 4 * (n - 1), sxy = sxx * r, c1 = x1.reduce((s, v, i) => s + (v - 10) * (y[i] - my), 0), c2 = x2.reduce((s, v, i) => s + (v - 10) * (y[i] - my), 0), det = sxx * sxx - sxy * sxy;
      const b1 = (sxx * c1 - sxy * c2) / det, b2 = (sxx * c2 - sxy * c1) / det, sct = y.reduce((s, v) => s + (v - my) ** 2, 0), sce = sct - b1 * c1 - b2 * c2, s2 = sce / (n - 3), vif = 1 / (1 - r * r);
      const ee = Math.sqrt(s2 * sxx / det), eeSuma = Math.sqrt(s2 * 2 / (sxx + sxy)), t = E.qt(0.975, n - 3), p = (b, s) => 2 * E.pt(-Math.abs(b / s), n - 3);
      // Coeficientes de otras muestras con las mismas horas
      const l = RUIDO_Y / Math.sqrt(sxx), otras = NUBE_B.map(([z, q]) => { const m = z * l * Math.sqrt(1 / (1 + r)), d = q * l * Math.sqrt(1 / (1 - r)); return [REAL_B + (m + d) / Math.SQRT2, REAL_B + (m - d) / Math.SQRT2]; });
      return { x1, x2, b1, b2, ee, eeSuma, t, vif, otras, r2: 1 - sce / sct, p1: p(b1, ee), p2: p(b2, ee), f: 1 - E.pf(((sct - sce) / 2) / s2, 2, n - 3) };
    },
    preparar: (e, av) => ({ ...e, r: mezcla(0, Math.max(0.9, e.r), tramo(av, 2, 2.9)) }),
    pasos: [
      { titulo: "Dos variables explicativas", texto: (e) => `Cada punto es uno de ${e.n} estudiantes. En este primer caso, las horas de estudio y las de clase no están correlacionadas, así que conocer unas no permite anticipar las otras.` },
      { titulo: "Coeficientes de muchas muestras", texto: `Cada punto gris da los dos coeficientes que se obtienen con una muestra. El efecto real es de ${REAL_B} puntos por hora en ambos, y las estimaciones quedan alrededor.` },
      { titulo: "Dos variables correlacionadas", texto: (e) => `Ahora la correlación es ${num(e.r, 2)}: quienes estudian más también asisten a más clases. Los coeficientes varían mucho entre muestras. Cuando uno se sobrestima, el otro suele subestimarse.` },
      { titulo: "Intervalos de una muestra", texto: (e, d) => `En la muestra resaltada, los coeficientes son ${num(d.b1, 2)} y ${num(d.b2, 2)}, con intervalos amplios. La suma de los dos es mucho más precisa. Los datos permiten estimar el efecto conjunto, pero no cuánto corresponde a cada variable.` },
      { titulo: "VIF", texto: (e, d) => `El VIF es ${num(d.vif, 1)}. La varianza de cada coeficiente es ${num(d.vif, 1)} veces la que tendría sin correlación, y su error estándar, ${num(Math.sqrt(d.vif), 1)} veces.` },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), chico = this.compacto, y0 = chico ? 26 : 32, x0 = 34, hueco = chico ? 50 : 64, lado = (W - x0 - hueco - 8) / 2, y1 = y0 + Math.min(lado, chico ? 140 : 236);
      const sx = escala(3, 17, x0, x0 + lado), sy = escala(3, 17, y1, y0), a0 = x0 + lado + hueco, bx = escala(-5, 9, a0, a0 + lado), by = escala(-5, 9, y1, y0), dentro = (v) => Math.max(-5, Math.min(9, v));
      let s = ejeY(sy, x0, x0 + lado, chico ? "Clases" : "Horas de clase", { lista: [5, 10, 15] }) + ejeX(sx, y1, chico ? "Estudio" : "Horas de estudio", { lista: [5, 10, 15] });
      s += capa(1, nube(d.x1.map((v, i) => [sx(v), sy(d.x2[i])]), (chico ? 2.8 : 3.8) - (e.n > 150 ? 0.8 : 0)));
      const otras = Array(8).fill("");
      d.otras.forEach(([a, b], i) => { if (a > -5 && a < 9 && b > -5 && b < 9) otras[i % 8] += `M${P(bx(a))} ${P(by(b))}h0.01`; });
      let q = ejeY(by, a0, a0 + lado, chico ? "Coef. de clases" : "Coeficiente de clases", { lista: [-4, 0, 4, 8], izquierda: a0 - (chico ? 26 : 30) }) + ejeX(bx, y1, chico ? "Coef. de estudio" : "Coeficiente de estudio", { lista: [-4, 0, 4, 8] });
      q += capa(1, otras.map((p) => trazos(p || "M0 0", C.gris, chico ? 3.4 : 4.4, p ? 0.55 : 0)).join(""));
      q += linea(bx(REAL_B), y0, bx(REAL_B), y1, C.verde, 1.4, 'stroke-dasharray="5 4"') + linea(a0, by(REAL_B), a0 + lado, by(REAL_B), C.verde, 1.4, 'stroke-dasharray="5 4"');
      s += capa(t(1, 1.5), q);
      s += capa(t(3, 3.3), punto(bx(dentro(d.b1)), by(dentro(d.b2)), chico ? 5 : 6.5, C.magenta, 'stroke="#fff" stroke-width="1.8"'));
      // Intervalos de la muestra resaltada
      const py = y1 + (chico ? 91 : 102), cada = chico ? 22 : 28, p0 = chico ? 92 : 150, p1 = W - (chico ? 44 : 58), sp = escala(-5, 9, p0, p1);
      let f = texto(2, py - (chico ? 20 : 26), chico ? "Puntos por hora, con intervalo de 95\u00a0%" : "Puntos por cada hora adicional, con su intervalo de confianza de 95\u00a0%", "start", 'class="df-eje" data-eje="vertical"') + linea(sp(0), py - 12, sp(0), py + 2 * cada + 12, C.tinta, 1.4, 'stroke-dasharray="5 4"');
      [["Estudio", d.b1, d.ee], ["Clases", d.b2, d.ee], [chico ? "La suma" : "Suma de los dos", d.b1 + d.b2, d.eeSuma]].forEach(([nombre, v, ee], i) => {
        const y = py + i * cada, h = d.t * ee, c = i === 2 ? C.tinta : C.magenta;
        f += texto(2, y + 4, nombre) + linea(sp(dentro(v - h)), y, sp(dentro(v + h)), y, c, 3, 'stroke-linecap="round"') + punto(sp(dentro(v)), y, 5, c) + texto(W - 2, y + 4, num(v, 2), "end", 'font-weight="600"');
      });
      f += ejeX(sp, py + 2 * cada + 13, "", { lista: [-4, 0, 4, 8] });
      s += capa(t(3.2, 3.7), f);
      if (!guiado && W > 540 && d.vif > 2.5) s += apunte("si uno es mayor,\nel otro es menor", [bx(2.75), by(6.6)], [bx(3.4), by(1.2)], { curva: -0.15 });
      return { alto: py + 2 * cada + 38, svg: s };
    },
    leyenda: [[C.gris, "Otras muestras"], [C.magenta, "Muestra actual"], [C.verde, "Efecto real", "dashed"]],
    cifras: (e, d) => [["VIF", num(d.vif, 1)], ["Estudio, valor p", valorP(d.p1), C.magenta], ["Clases, valor p", valorP(d.p2), C.magenta], ["<i>R</i>²", pct(d.r2)]],
    lectura(e, d) {
      const si = [d.p1, d.p2].filter((p) => p < 0.05).length, vif = d.vif < 1.1 ? `El VIF es ${num(d.vif, 2)}: con una correlación tan baja, los coeficientes casi no pierden precisión.` : `El VIF de ${num(d.vif, 1)} indica que la correlación multiplica por ${num(Math.sqrt(d.vif), 1)} el error estándar de cada coeficiente.`;
      if (e.r === 0) return "Sin correlación, el VIF es 1: incluir una variable no le resta precisión al coeficiente de la otra.";
      if (!si && d.f < 0.05) return `${vif} Ningún coeficiente es significativo, aunque las dos variables juntas explican el ${pct(d.r2)} de la variación del puntaje.`;
      if (si === 1) return `${vif} Solo un coeficiente es significativo, aunque el efecto real de las dos variables es el mismo. En otra muestra puede ocurrir lo contrario.`;
      return `${vif} ${si === 2 ? `Con ${e.n} estudiantes, los dos coeficientes son significativos.` : "En esta muestra, ningún coeficiente es significativo."}`;
    },
    codigo: (e) => `# Datos simulados: las dos variables comparten información\nestudio = rnorm(${e.n}, mean = 10, sd = 2)\nclases = 10 + ${num(e.r, 2)} * (estudio - 10) +\n  sqrt(1 - ${num(e.r, 2)}^2) * rnorm(${e.n}, sd = 2)\npuntaje = 20 + 2 * estudio + 2 * clases + rnorm(${e.n}, sd = 8)\n\nmodelo = lm(puntaje ~ estudio + clases)\nsummary(modelo)\nconfint(modelo)\n\n# VIF con dos variables explicativas\n1 / (1 - cor(estudio, clases)^2)\n\n# Con el paquete car se obtiene igual: vif(modelo)`,
    pie: "Los estudiantes son simulados. Las muestras del segundo gráfico tienen las mismas horas y distintos puntajes. El efecto real de cada variable es de 2 puntos por hora.",
  };

  // Variables categóricas ------------------------------------------------------------------------------------------
  const EDADES = ["0 a 15 años", "15 a 30 años", "30 a 45 años"], NIVELES_R = ["0 to 15", "15 to 30", "30 to 45"], COLOR_E = [C.azul, C.verde, C.ocre];
  const TIENDAS = window.DataforaDatos.casasTiendas, EDAD = [...window.DataforaDatos.casasEdad].map(Number);
  // Los dos modelos de antigüedad: solo con ella, y junto con la distancia y las tiendas. No dependen de la referencia.
  const PRECIOS = (() => {
    const n = CASAS.length, y = CASAS.map((c) => c[1]), X = [CASAS.map((c) => c[0]), TIENDAS], mX = X.map(E.media), my = E.media(y), sct = y.reduce((s, v) => s + (v - my) ** 2, 0);
    const grupos = [0, 1, 2].map((g) => { const i = EDAD.flatMap((q, j) => (q === g ? [j] : [])); return { i, n: i.length, y: E.media(i.map((j) => y[j])), x: X.map((v) => E.media(i.map((j) => v[j]))) }; });
    // Variación dentro de los grupos
    const w = [[0, 0], [0, 0]], wy = [0, 0];
    y.forEach((v, j) => { const g = grupos[EDAD[j]], a = X.map((q, k) => q[j] - g.x[k]); for (const p of [0, 1]) { wy[p] += a[p] * (v - g.y); for (const q of [0, 1]) w[p][q] += a[p] * a[q]; } });
    const det = w[0][0] * w[1][1] - w[0][1] ** 2, inv = [[w[1][1] / det, -w[0][1] / det], [-w[0][1] / det, w[0][0] / det]], b = inv.map((f) => f[0] * wy[0] + f[1] * wy[1]);
    const armar = (pend, gl) => {
      const nivel = grupos.map((g) => g.y - pend[0] * (g.x[0] - mX[0]) - pend[1] * (g.x[1] - mX[1]));
      const ajustado = y.map((v, j) => v - pend[0] * (X[0][j] - mX[0]) - pend[1] * (X[1][j] - mX[1]));
      const s2 = ajustado.reduce((s, v, j) => s + (v - nivel[EDAD[j]]) ** 2, 0) / gl;
      const ee = (g, h) => { const u = pend[0] || pend[1] ? [0, 1].map((k) => grupos[g].x[k] - grupos[h].x[k]) : [0, 0]; return Math.sqrt(s2 * (1 / grupos[g].n + 1 / grupos[h].n + u[0] * (inv[0][0] * u[0] + inv[0][1] * u[1]) + u[1] * (inv[1][0] * u[0] + inv[1][1] * u[1]))); };
      return { pend, eePend: [0, 1].map((k) => Math.sqrt(s2 * inv[k][k])), nivel, ajustado, ee, gl, t: E.qt(0.975, gl), r2: 1 - s2 / (sct / (n - 1)) };
    };
    return { grupos, simple: armar([0, 0], n - 3), control: armar(b, n - 5) };
  })();
  const ALZAR = CASAS.map((_, i) => ((i * 0.618034) % 1) - 0.5);
  SIMS["variables-categoricas"] = {
    estado: { modelo: "control", ref: "0" },
    controles: [
      { tipo: "opciones", k: "ref", nombre: "Categoría de referencia", ops: EDADES.map((t, i) => [String(i), t.replace(" años", "")]) },
      { tipo: "opciones", k: "modelo", grupo: "Modelo", nombre: "Variables explicativas", ops: [["simple", "Antigüedad"], ["control", "Con controles"]] },
    ],
    calcular(e) {
      const m = PRECIOS[e.modelo], r = Number(e.ref);
      const filas = [0, 1, 2].filter((g) => g !== r).map((g) => { const v = m.nivel[g] - m.nivel[r], ee = m.ee(g, r), h = m.t * ee; return { g, v, ee, desde: v - h, hasta: v + h, p: 2 * E.pt(-Math.abs(v / ee), m.gl) }; });
      return { m, r, filas };
    },
    preparar: (e, av) => ({ ...e, modelo: av > 3 ? "control" : "simple", ref: av > 4 ? "1" : "0" }),
    pasos: [
      { titulo: "Tres categorías", texto: () => `Cada punto es una de las 414 viviendas, separadas según su antigüedad. La línea gruesa es el precio medio de cada grupo.` },
      { titulo: "Referencia", texto: (e, d) => `Una categoría sirve de comparación para las demás. Aquí son las viviendas de ${EDADES[0]}, con un precio medio de ${num(d.m.nivel[0], 2)}. R toma la primera categoría si no se indica otra.` },
      { titulo: "Coeficientes", texto: (e, d) => `Cada una de las otras categorías tiene un coeficiente: la diferencia entre su precio y el de la referencia. Son ${num(d.filas[0].v, 2)} y ${num(d.filas[1].v, 2)}.` },
      { titulo: "Controles", texto: (e, d) => `Las viviendas de ${EDADES[1]} están más lejos del metro. Al comparar viviendas con la misma distancia y las mismas tiendas, las diferencias pasan a ${num(d.filas[0].v, 2)} y ${num(d.filas[1].v, 2)}.` },
      { titulo: "Otra referencia", texto: (e, d) => `Con la referencia en ${EDADES[1]}, los precios esperados son los mismos, pero la tabla muestra otra comparación. La diferencia con las viviendas de ${EDADES[2]} es ${num(d.filas[1].v, 2)}, y su intervalo incluye el 0.` },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), chico = W < 480, g = guiado ? tramo(av, 3, 3.8) : e.modelo === "control" ? 1 : 0;
      const x0 = 8, x1 = W - 12, sx = escala(0, 36, x0, x1), y0 = chico ? 24 : 30, fila = chico ? 57 : 74, alto = chico ? 26 : 38, nivel = (i) => mezcla(PRECIOS.simple.nivel[i], PRECIOS.control.nivel[i], g);
      const desde = guiado ? mezcla(nivel(0), nivel(1), tramo(av, 4, 4.7)) : nivel(d.r), y1 = y0 + 3 * fila - (chico ? 6 : 10);
      let s = "";
      PRECIOS.grupos.forEach((q, i) => {
        const y = y0 + i * fila + alto / 2 + 4;
        s += texto(2, y - alto / 2 - 7, `${EDADES[i]}`, "start", i === d.r ? 'font-weight="600"' : "") + capa(guiado && av < 1 ? 0 : i === d.r ? 1 : 0, texto(x1, y - alto / 2 - 7, "Referencia", "end", 'font-weight="600"')) + capa(i === d.r ? 0 : 1, texto(x1, y - alto / 2 - 7, `${q.n} viviendas`, "end", 'class="df-eje"'));
        const partes = Array(6).fill("");
        q.i.forEach((j, k) => { partes[k % 6] += `M${P(sx(Math.max(0, Math.min(36, mezcla(CASAS[j][1], PRECIOS.control.ajustado[j], g)))))} ${P(y + ALZAR[j] * alto)}h0.01`; });
        s += capa(1, partes.map((p) => trazos(p, COLOR_E[i], chico ? 4.4 : 5.6, 0.4)).join(""));
      });
      // De la línea de la referencia al precio esperado de cada grupo
      s += capa(t(1, 1.6), linea(sx(desde), y0, sx(desde), y1, C.tinta, 1.6, 'stroke-dasharray="5 4"'));
      PRECIOS.grupos.forEach((q, i) => {
        const y = y0 + i * fila + alto / 2 + 4;
        s += capa(t(2, 2.3), linea(sx(desde), y, mezcla(sx(desde), sx(nivel(i)), t(2.1, 2.9)), y, C.magenta, 6)) + linea(sx(nivel(i)), y - alto / 2 - 1, sx(nivel(i)), y + alto / 2 + 1, C.tinta, 4, 'stroke-linecap="round"');
      });
      s += ejeX(sx, y1, chico ? "Precio (10\u00a0000 TWD/m²)" : g > 0.5 ? "Precio con la distancia y las tiendas promedio (10\u00a0000 TWD/m²)" : "Precio (10\u00a0000 TWD/m²)", { lista: [0, 10, 20, 30] });
      // Los coeficientes de la tabla, con su intervalo
      const py = y1 + (chico ? 92 : 100), cada = chico ? 24 : 30, px0 = chico ? 100 : 150, px1 = W - (chico ? 50 : 66), sp = escala(-4, 4, px0, px1), lim = (v) => Math.max(-4, Math.min(4, v));
      let q = texto(2, py - (chico ? 20 : 24), `${chico ? "Diferencia" : "Diferencia de precio"} con las viviendas de ${EDADES[d.r]}`, "start", 'class="df-eje" data-eje="vertical"') + linea(sp(0), py - 11, sp(0), py + cada + 12, C.tinta, 1.4, 'stroke-dasharray="5 4"');
      d.filas.forEach((f, i) => { const y = py + i * cada; q += texto(2, y + 4, EDADES[f.g]) + linea(sp(lim(f.desde)), y, sp(lim(f.hasta)), y, C.magenta, 3, 'stroke-linecap="round"') + punto(sp(lim(f.v)), y, 5.5, C.magenta) + texto(W - 2, y + 4, num(f.v, 2), "end", 'font-weight="600"'); });
      q += ejeX(sp, py + cada + 13, chico ? "" : "Coeficiente e intervalo de confianza de 95\u00a0%", { lista: [-4, -2, 0, 2, 4] });
      s += capa(t(2.6, 3), q);
      if (!guiado && !chico) {
        const g = [0, 1, 2].find((i) => i !== d.r), yy = y0 + g * fila + alto / 2 + 4;
        s += apunte("diferencia con el\ngrupo de referencia", [sx(23.5), yy - 2], [sx(Math.max(nivel(g), desde)) + 4, yy], { curva: 0.1 });
      }
      return { alto: py + cada + (chico ? 36 : 62), svg: s };
    },
    leyenda: [[C.tinta, "Precio esperado"], [C.magenta, "Diferencia con la referencia"]],
    cifras: (e, d) => [[`Referencia: ${EDADES[d.r]}`, num(d.m.nivel[d.r], 2)], ...d.filas.map((f) => [EDADES[f.g], num(f.v, 2), C.magenta]), ["<i>R</i>² ajustado", pct(d.m.r2)]],
    lectura(e, d) {
      const cuanto = (f) => `${num(Math.abs(f.v), 2)} ${f.v < 0 ? "menos" : "más"}`, dudosa = d.filas.find((f) => f.p > 0.05), [a, b] = d.filas.map((f) => EDADES[f.g]);
      return `${e.modelo === "control" ? "Con la misma distancia al metro y las mismas tiendas, " : ""}${e.modelo === "control" ? "una" : "Una"} vivienda de ${EDADES[d.filas[0].g]} cuesta en promedio ${cuanto(d.filas[0])} que una de ${EDADES[d.r]} (en 10\u00a0000 TWD/m²). Una de ${EDADES[d.filas[1].g]}, ${cuanto(d.filas[1])}. ${dudosa ? `La diferencia con las de ${EDADES[dudosa.g]} no es significativa: su intervalo incluye el 0.` : `Para comparar las de ${a} con las de ${b} se cambia la referencia.`}`;
    },
    codigo: (e, d) => `casas = read_csv("datos/taiwan_casas.csv") %>%\n  mutate(antiguedad = relevel(as.factor(house_age_years),\n                              ref = "${NIVELES_R[d.r]}"))\n\nmodelo = lm(price_twd_msq ~ ${e.modelo === "control" ? "dist_to_mrt_m + n_convenience +\n              " : ""}antiguedad,\n            data = casas)\nsummary(modelo)\nconfint(modelo)`,
    pie: "Los precios están en decenas de miles de TWD por metro cuadrado. Con controles, el precio de la referencia corresponde a la distancia y las tiendas promedio. El intercepto de R (12.46 con la referencia de 0 a 15 años) corresponde a una vivienda a 0 metros del metro y sin tiendas.",
  };

  // Gráfico de coeficientes ------------------------------------------------------------------------------------------
  // El modelo es siempre el mismo. Solo cambia a qué aumento de cada variable numérica corresponde su coeficiente.
  const DESVIO = [CASAS.map((c) => c[0]), TIENDAS].map((v) => { const m = E.media(v); return Math.sqrt(v.reduce((s, q) => s + (q - m) ** 2, 0) / (v.length - 1)); });
  const AUMENTOS = {
    dist: { m: [1, "por metro", "un metro más"], hm: [100, "por cada 100 metros", "100 metros más"], km: [1000, "por kilómetro", "un kilómetro más"], de: [DESVIO[0], "por desviación estándar", "una desviación estándar más"] },
    tiendas: { una: [1, "por tienda", "una tienda más"], cinco: [5, "por cada 5 tiendas", "cinco tiendas más"], de: [DESVIO[1], "por desviación estándar", "una desviación estándar más"] },
  };
  const coef = (v) => num(v, Math.abs(v) < 0.1 ? 4 : 2);
  SIMS["grafico-coeficientes"] = {
    cifrasLargas: true,
    estado: { dist: "m", tiendas: "una" },
    controles: [
      { tipo: "opciones", k: "dist", grupo: "Aumento que describe cada coeficiente", nombre: "Distancia al metro", ops: [["m", "1\u00a0m"], ["hm", "100\u00a0m"], ["km", "1\u00a0km"], ["de", "1 desv. est."]] },
      { tipo: "opciones", k: "tiendas", nombre: "Tiendas cercanas", ops: [["una", "1 tienda"], ["cinco", "5 tiendas"], ["de", "1 desv. est."]] },
    ],
    calcular(e) {
      const m = PRECIOS.control, fila = (v, ee) => ({ v, ee, t: v / ee, desde: v - m.t * ee, hasta: v + m.t * ee, p: 2 * E.pt(-Math.abs(v / ee), m.gl) });
      const por = [AUMENTOS.dist[e.dist], AUMENTOS.tiendas[e.tiendas]], filas = [0, 1].map((k) => fila(m.pend[k] * por[k][0], m.eePend[k] * por[k][0]));
      for (const g of [1, 2]) filas.push(fila(m.nivel[g] - m.nivel[0], m.ee(g, 0)));
      const orden = [0, 1, 2, 3].sort((a, b) => Math.abs(filas[b].v) - Math.abs(filas[a].v));
      return { m, por, filas, lejos: orden[0] };
    },
    preparar: (e, av) => ({ ...e, dist: av > 4 ? "de" : av > 3 ? "m" : "km", tiendas: av > 4 ? "de" : "una" }),
    pasos: [
      { titulo: "Coeficientes", texto: (e, d) => `Cada punto es un coeficiente del modelo. Por cada kilómetro más de distancia al metro, el precio estimado cambia en ${coef(d.filas[0].v)}, con las demás variables constantes.` },
      { titulo: "Intervalos", texto: (e, d) => `Cada línea es el intervalo de confianza de 95\u00a0%. El de la distancia va de ${coef(d.filas[0].desde)} a ${coef(d.filas[0].hasta)}.` },
      { titulo: "Línea del 0", texto: () => "Un coeficiente de 0 indicaría que la variable no se relaciona con el precio en este modelo. Ninguno de los cuatro intervalos incluye el 0." },
      { titulo: "Distancia en metros", texto: (e, d) => `El coeficiente por metro es mil veces menor, ${coef(d.filas[0].v)}, y en el gráfico parece estar en el 0. El valor <i>t</i> sigue en ${num(d.filas[0].t, 1)}: el modelo y su precisión son los mismos.` },
      { titulo: "Desviación estándar", texto: (e, d) => `Una desviación estándar equivale a ${num(DESVIO[0])} metros o a ${num(DESVIO[1], 1)} tiendas, y es un aumento habitual en esta base. Así, el coeficiente de la distancia (${coef(d.filas[0].v)}) se puede comparar con el de las tiendas (${coef(d.filas[1].v)}).` },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), chico = W < 480;
      // En los dos últimos pasos el coeficiente pasa de una unidad a la otra
      const va = guiado && av > 3 ? [mezcla(av > 4 ? 1 : 1000, d.por[0][0], tramo(av, av > 4 ? 4 : 3, av > 4 ? 4.8 : 3.8)) / d.por[0][0], mezcla(1, d.por[1][0], tramo(av, 4, 4.8)) / d.por[1][0], 1, 1] : [1, 1, 1, 1];
      const x0 = chico ? 8 : 14, x1 = W - (chico ? 56 : 128), sx = escala(-3, 3, x0, x1), y0 = chico ? 26 : 34, cada = chico ? 50 : 60, y1 = y0 + 4 * cada - (chico ? 10 : 14);
      const nombres = [["Distancia al metro", d.por[0][1]], ["Tiendas cercanas", d.por[1][1]], ["De 15 a 30 años", "frente a 0 a 15 años"], ["De 30 a 45 años", "frente a 0 a 15 años"]];
      // Las líneas verticales solo cruzan los intervalos: donde va un nombre se interrumpen
      const vertical = (v, color, g, extra) => d.filas.map((_, i) => { const y = y0 + i * cada + (chico ? 21 : 24); return linea(sx(v), y - (chico ? 6 : 8), sx(v), i < 3 ? y + cada - (chico ? 27 : 30) : y1, color, g, extra); }).join("");
      let s = capa(1, [-2, 2].map((v) => vertical(v, C.suave, 1)).join(""));
      s += capa(t(2, 2.6), vertical(0, C.tinta, 1.6, 'stroke-dasharray="5 4"'));
      s += texto(chico ? W - 2 : W - 62, y0 - 14, "Coef.", "end", 'class="df-eje"') + capa(chico ? 0 : 1, texto(W - 2, y0 - 14, "Valor t", "end", 'class="df-eje"'));
      d.filas.forEach((f, i) => {
        const y = y0 + i * cada + (chico ? 21 : 24), v = f.v * va[i], a = f.desde * va[i], b = f.hasta * va[i], c = i < 2 ? C.magenta : C.azul;
        s += texto(x0 - 6, y - (chico ? 12 : 14), `${nombres[i][0]}<tspan style="font-weight:400">, ${nombres[i][1]}</tspan>`, "start", 'font-weight="600"');
        s += capa(t(1, 1.7), linea(mezcla(sx(v), sx(a), t(1, 1.7)), y + 4, mezcla(sx(v), sx(b), t(1, 1.7)), y + 4, c, 2.6, 'stroke-linecap="round"'));
        s += punto(sx(v), y + 4, chico ? 4 : 5.5, c);
        s += texto(chico ? W - 2 : W - 62, y + 8, coef(v), "end", 'font-weight="600"') + capa(chico ? 0 : 1, texto(W - 2, y + 8, num(f.t, 1), "end"));
      });
      s += ejeX(sx, y1, chico ? "Cambio en el precio (10\u00a0000 TWD/m²)" : "Cambio en el precio estimado (10\u00a0000 TWD/m²)", { lista: [-2, 0, 2] });
      if (!guiado && W > 620 && e.dist === "m") s += apunte("el valor es pequeño porque\ncorresponde a un metro", [sx(0.75), y0 + 20], [sx(0) + 8, y0 + 28], { curva: 0.12 });
      return { alto: y1 + 48, svg: s };
    },
    leyenda: [[C.magenta, "Variable numérica"], [C.azul, "Categoría frente a la referencia"]],
    cifras: (e, d) => [["Distancia", coef(d.filas[0].v), C.magenta], ["Distancia, valor <i>t</i>", num(d.filas[0].t, 1)], ["Tiendas", coef(d.filas[1].v), C.magenta], ["Tiendas, valor <i>t</i>", num(d.filas[1].t, 1)], ["<i>R</i>² ajustado", pct(d.m.r2)]],
    lectura(e, d) {
      const [a, b] = d.filas, igual = e.dist === "de" && e.tiendas === "de";
      const base = `Con ${d.por[0][2]} de distancia al metro, el precio estimado cambia en ${coef(a.v)}. Con ${d.por[1][2]}${e.tiendas === "de" ? " de tiendas" : ""}, en ${coef(b.v)}.`;
      if (igual) return `${base} Los dos aumentos son habituales en estas viviendas, así que sus coeficientes se pueden comparar. La antigüedad no tiene desviación estándar, porque es una categoría.`;
      if (e.dist === "m") return `${base} El intervalo de la distancia va de ${coef(a.desde)} a ${coef(a.hasta)} y no incluye el 0, aunque en el gráfico parezca incluirlo.`;
      return `${base} El valor <i>t</i>, el valor p y el <i>R</i>² no cambian con la unidad.`;
    },
    codigo(e) {
      const x = { m: "dist_to_mrt_m", hm: "I(dist_to_mrt_m / 100)", km: "I(dist_to_mrt_m / 1000)", de: "scale(dist_to_mrt_m)" }[e.dist], z = { una: "n_convenience", cinco: "I(n_convenience / 5)", de: "scale(n_convenience)" }[e.tiendas];
      return `library(broom)\ncasas = read_csv("datos/taiwan_casas.csv")\n\nmodelo = lm(price_twd_msq ~ ${x} +\n              ${z} + house_age_years,\n            data = casas)\ncoeficientes = tidy(modelo, conf.int = TRUE) %>%\n  filter(term != "(Intercept)")\ncoeficientes\n\nggplot(coeficientes, aes(x = estimate, y = term)) +\n  geom_vline(xintercept = 0, linetype = "dashed") +\n  geom_pointrange(aes(xmin = conf.low, xmax = conf.high)) +\n  labs(x = "Coeficiente", y = NULL)`;
    },
    pie: "El modelo incluye la distancia en metros, las tiendas y la antigüedad de las 414 viviendas del capítulo 8. Los precios están en decenas de miles de TWD por metro cuadrado.",
    miniatura: { dist: "km" },
  };

  // Interacción ------------------------------------------------------------------------------------------------------
  // El ingreso se mide en miles de soles, para que las pendientes se lean con pocos decimales
  const MODELOS = { una: "Una recta", aditivo: "Aditivo", interaccion: "Interacción" }, ZONAS = ["Rural", "Urbana"], COLOR_Z = [C.azul, C.ocre];
  const RUIDO_Z = (() => { const u = E.azar(77); return Array.from({ length: 400 }, () => 0.5 * (u() - 0.5)); })();
  function vecinos(e) {
    if (e.datos === "libro") { const v = window.DataforaDatos.satisfaccion; return { x: v.map((r) => r[0] / 1000), y: v.map((r) => r[1]), z: v.map((r) => r[2]) }; }
    const u = E.azar(e.semilla * 67867967 + 3), x = [], y = [], z = [];
    for (let i = 0; i < e.n; i++) {
      x.push(1 + 4 * u()); z.push(i % 2);
      y.push(Math.max(0, Math.min(10, (i % 2 ? 2.5 + e.urbana * x[i] : 2.2 + e.rural * x[i]) + 1.15 * E.rnorm(u))));
    }
    return { x, y, z };
  }
  const puntosDe = (v) => `${num(Math.abs(v), 2)} puntos`;
  // La diferencia se calcula como zona urbana menos zona rural
  const aFavor = (v) => (Math.abs(v) < 0.005 ? "" : ` a favor de la ${v > 0 ? "urbana" : "rural"}`);
  const cambio = (v) => (v < 0 ? "disminuye" : "aumenta");
  const enSoles = (v) => `${num(1000 * v, 0)} soles`;
  SIMS.interaccion = {
    estado: { datos: "libro", modelo: "interaccion", ref: 3, rural: 1.1, urbana: 0.4, n: 200, semilla: 1 },
    controles: [
      { tipo: "lista", k: "datos", nombre: "Datos", grupos: [[null, [["libro", "Satisfacción del capítulo 8"], ["simulados", "Simulados"]]]] },
      { tipo: "rango", k: "rural", nombre: "Pendiente real en la zona rural", min: 0, max: 1.4, paso: 0.1, fmt: (v) => num(v, 1), si: (e) => e.datos === "simulados" },
      { tipo: "rango", k: "urbana", nombre: "Pendiente real en la zona urbana", min: 0, max: 1.4, paso: 0.1, fmt: (v) => num(v, 1), si: (e) => e.datos === "simulados" },
      { tipo: "rango", k: "n", nombre: "Personas", min: 40, max: 400, paso: 20, si: (e) => e.datos === "simulados" },
      { tipo: "acciones", ops: [["Generar otros datos", (e) => { e.semilla++; }]], si: (e) => e.datos === "simulados" },
      { tipo: "opciones", k: "modelo", grupo: "Modelo", nombre: "Modelo de regresión", ops: Object.entries(MODELOS) },
      { tipo: "rango", k: "ref", nombre: "Ingreso de comparación (soles)", min: 0, max: 5, paso: 0.5, fmt: (v) => num(1000 * v, 0) },
    ],
    calcular(e) {
      const { x, y, z } = vecinos(e), n = x.length, de = (k) => x.map((_, i) => i).filter((i) => z[i] === k);
      const total = E.regresion(x, y), grupos = [0, 1].map((k) => {
        const i = de(k), gx = i.map((j) => x[j]), gy = i.map((j) => y[j]), mx = E.media(gx);
        return { mx, my: E.media(gy), sxx: gx.reduce((s, v) => s + (v - mx) ** 2, 0), ...E.regresion(gx, gy) };
      });
      const my = E.media(y), sct = y.reduce((s, v) => s + (v - my) ** 2, 0), mxT = E.media(x), sxxT = x.reduce((s, v) => s + (v - mxT) ** 2, 0);
      // Aditivo: la pendiente común pondera las pendientes de las dos zonas
      const S = grupos[0].sxx + grupos[1].sxx, comun = (grupos[0].pendiente * grupos[0].sxx + grupos[1].pendiente * grupos[1].sxx) / S;
      const rectas = {
        una: [0, 1].map(() => ({ a: total.intercepto, b: total.pendiente })),
        aditivo: grupos.map((g) => ({ a: g.my - comun * g.mx, b: comun })),
        interaccion: grupos.map((g) => ({ a: g.intercepto, b: g.pendiente })),
      };
      const ajuste = {};
      for (const m in rectas) {
        const sce = y.reduce((s, v, i) => s + (v - rectas[m][z[i]].a - rectas[m][z[i]].b * x[i]) ** 2, 0), k = { una: 1, aditivo: 2, interaccion: 3 }[m], gl = n - k - 1, s2 = sce / gl;
        const ee = m === "una" ? [s2 / sxxT, s2 / sxxT] : m === "aditivo" ? [s2 / S, s2 / S] : grupos.map((g) => s2 / g.sxx);
        ajuste[m] = { r2: 1 - s2 / (sct / (n - 1)), t: E.qt(0.975, gl), ee: ee.map(Math.sqrt), gl };
      }
      const A = ajuste.interaccion, inter = grupos[1].pendiente - grupos[0].pendiente, eeInter = Math.hypot(...A.ee), p = 2 * E.pt(-Math.abs(inter / eeInter), A.gl);
      const en = (m, v) => rectas[m][1].a + rectas[m][1].b * v - rectas[m][0].a - rectas[m][0].b * v;
      return { x, y, z, n, rectas, ajuste, inter, eeInter, p, en, R: rectas[e.modelo], brecha: en(e.modelo, e.ref) };
    },
    preparar: (e, av) => ({ ...e, datos: Math.abs(e.rural - e.urbana) < 0.25 ? "libro" : e.datos, modelo: av <= 2 ? "una" : av <= 3 ? "aditivo" : "interaccion" }),
    pasos: [
      { titulo: "Una sola recta", texto: (e, d) => `Cada punto es una persona. Por cada 1000 soles más de ingreso, la satisfacción esperada con el gobierno local ${cambio(d.rectas.una[0].b)} ${puntosDe(d.rectas.una[0].b)}.` },
      { titulo: "Dos zonas", texto: "El color indica la zona de cada persona. La recta es la misma para todas, porque el modelo todavía no incluye la zona." },
      { titulo: "Modelo aditivo", texto: (e, d) => `Al agregar la zona, cada una tiene su recta. Las dos son paralelas: la diferencia es de ${puntosDe(d.en("aditivo", 3))} con cualquier ingreso.` },
      { titulo: "Modelo con interacción", texto: (e, d) => `Ahora cada zona tiene también su pendiente: ${num(d.rectas.interaccion[0].b, 2)} en la rural y ${num(d.rectas.interaccion[1].b, 2)} en la urbana. El coeficiente de la interacción es la diferencia entre ambas, ${num(d.inter, 2)}.` },
      { titulo: "Diferencia según el ingreso", texto: (e, d) => { const [a, b] = [1.5, 4.5].map((v) => d.en("interaccion", v)); return `Con la interacción, la diferencia entre las zonas depende del ingreso. Con 1500 soles es de ${puntosDe(a)}${aFavor(a) === aFavor(b) ? "" : aFavor(a)} y con 4500, de ${puntosDe(b)}${aFavor(a) === aFavor(b) ? `, siempre${aFavor(b)}` : aFavor(b)}.`; } },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, chico = W < 600, x0 = 30, x1 = chico ? W - 10 : Math.round(W * 0.6), y0 = chico ? 28 : 32, y1 = chico ? 208 : 304;
      const sx = escala(0, 5.2, x0, x1), sy = escala(0, 10, y1, y0), color = guiado ? tramo(av, 1, 1.6) : 1;
      const tono = (k) => window.Datafora.tinte(C.gris, COLOR_Z[k], color);
      let s = ejeY(sy, x0, x1, "Satisfacción con el gobierno local", { lista: chico ? [0, 5, 10] : [0, 2, 4, 6, 8, 10] }) + ejeX(sx, y1, "Ingreso mensual (soles)", { lista: [0, 1, 2, 3, 4, 5], fmt: (v) => num(1000 * v, 0) });
      // Las respuestas son números enteros. Un desplazamiento pequeño evita que los puntos se tapen.
      s += capa(1, d.x.map((v, i) => punto(sx(v), sy(Math.max(0, Math.min(10, d.y[i] + (e.datos === "libro" ? RUIDO_Z[i] : 0)))), chico ? 2.6 : 3.2, tono(d.z[i]), 'fill-opacity="0.5"')).join(""));
      const M = d.rectas, valor = (k, v) => {
        const r = (m) => M[m][k].a + M[m][k].b * v;
        return guiado ? mezcla(mezcla(r("una"), r("aditivo"), tramo(av, 2, 2.8)), r("interaccion"), tramo(av, 3, 3.8)) : r(e.modelo);
      };
      const separa = guiado ? tramo(av, 2, 2.6) : e.modelo === "una" ? 0 : 1;
      let rectas = "";
      [0, 1].forEach((k) => {
        const c = window.Datafora.tinte(C.tinta, [C.azul, "#8A5A06"][k], separa);
        // Entre 0 y 1000 soles no hay personas: la recta sigue punteada
        rectas += linea(sx(0), sy(valor(k, 0)), sx(1), sy(valor(k, 1)), c, 2, 'stroke-dasharray="3 5"') + linea(sx(1), sy(valor(k, 1)), sx(5), sy(valor(k, 5)), c, 3.4, 'stroke-linecap="round"');
      });
      s += capa(1, rectas);
      // Diferencia entre las zonas en un ingreso
      const v = guiado ? mezcla(1.5, 4.5, tramo(av, 4.2, 4.95)) : e.ref, ver = guiado ? tramo(av, 4, 4.2) : 1, a = valor(0, v), b = valor(1, v), izq = v > 2.9;
      s += capa(ver, linea(sx(v), y0, sx(v), y1, C.gris, 1.2, 'stroke-dasharray="4 4"') + linea(sx(v), sy(a), sx(v), sy(b), C.magenta, 5) + punto(sx(v), sy(a), 5, C.azul, 'stroke="#fff" stroke-width="1.5"') + punto(sx(v), sy(b), 5, "#8A5A06", 'stroke="#fff" stroke-width="1.5"')
        + texto(sx(v) + (izq ? -8 : 8), y0 + 10, `Diferencia: ${num(b - a, 2)}`, izq ? "end" : "start", 'font-weight="600"'));

      // Pendientes con su intervalo de confianza
      const px0 = chico ? 92 : x1 + 116, px1 = W - (chico ? 44 : 46), py = chico ? y1 + 88 : y0 + 44, cada = chico ? 21 : 52, sp = escala(-2, 2, px0, px1), lim = (q) => Math.max(-2, Math.min(2, q)), A = d.ajuste[e.modelo];
      let q = chico ? texto(2, py - 20, "Puntos por cada 1000 soles más", "start", 'class="df-eje" data-eje="vertical"') : texto(x1 + 28, y0 - 12, "Puntos por cada 1000 soles más", "start", 'class="df-eje" data-eje="vertical"');
      q += linea(sp(0), py - 12, sp(0), py + 2 * cada + 12, C.tinta, 1.3, 'stroke-dasharray="4 4"');
      const fila = (i, nombre, m, h, c, si) => {
        const y = py + i * cada;
        return texto(chico ? 2 : x1 + 28, y + 4, nombre) + capa(si ? 1 : 0, linea(sp(lim(m - h)), y, sp(lim(m + h)), y, c, 2.6) + punto(sp(lim(m)), y, 5, c) + texto(W - 2, y + 4, num(m, 2), "end", 'font-weight="600"'))
          + capa(si ? 0 : 1, texto(sp(0) + 10, y + 4, "Se supone 0", "start", 'class="df-eje"'));
      };
      q += fila(0, "Rural", d.R[0].b, A.t * A.ee[0], C.azul, true) + fila(1, "Urbana", d.R[1].b, A.t * A.ee[1], "#8A5A06", true) + fila(2, "Interacción", d.inter, A.t * d.eeInter, C.magenta, e.modelo === "interaccion");
      q += ejeX(sp, py + 2 * cada + 14, chico ? "" : "Pendiente e intervalo", { lista: [-2, -1, 0, 1, 2] });
      s += capa(1, q);
      if (!guiado && !chico && (e.modelo === "aditivo" || (e.modelo === "interaccion" && d.p < 0.05))) {
        const k = valor(0, 5) > valor(1, 5) ? 0 : 1;
        s += apunte(e.modelo === "aditivo" ? "la misma pendiente\nen las dos zonas" : "la pendiente cambia\nsegún la zona", [x1 + 30, y1 - 12], [sx(5) + 5, sy(Math.min(10, valor(k, 5)))], { curva: 0.04 });
      }
      return { alto: chico ? py + 2 * cada + 36 : y1 + 50, svg: s };
    },
    leyenda: [[C.azul, "Zona rural"], [C.ocre, "Zona urbana"], [C.magenta, "Diferencia entre zonas"]],
    cifras: (e, d) => [["Pendiente rural", num(d.R[0].b, 2), C.azul], ["Pendiente urbana", num(d.R[1].b, 2), C.ocre], ["Valor p de la interacción", e.modelo !== "interaccion" ? "\u2013" : valorP(d.p), C.magenta], ["<i>R</i>² ajustado", pct(d.ajuste[e.modelo].r2)]],
    lectura(e, d) {
      const fuera = e.ref < 1 ? " Ninguna persona de los datos tiene ese ingreso, de modo que el resultado es una extrapolación." : "", b = (k) => d.R[k].b;
      if (e.modelo === "una") return `Por cada 1000 soles más de ingreso, la satisfacción esperada ${cambio(b(0))} ${puntosDe(b(0))}. El modelo no distingue entre zonas.`;
      if (e.modelo === "aditivo") return `La diferencia entre las zonas es de ${puntosDe(d.brecha)}${aFavor(d.brecha)} con cualquier ingreso, porque el modelo supone que la pendiente es la misma en las dos.${d.p < 0.05 ? " En estos datos ese supuesto no se cumple, porque las pendientes difieren de forma significativa." : ""}`;
      return `Por cada 1000 soles más, la satisfacción esperada ${cambio(b(0))} ${puntosDe(b(0))} en la zona rural y ${cambio(b(1)) === cambio(b(0)) ? "" : `${cambio(b(1))} `}${puntosDe(b(1))} en la urbana. Con un ingreso de ${enSoles(e.ref)}, la diferencia entre las zonas es de ${puntosDe(d.brecha)}${aFavor(d.brecha)}.${fuera}${d.p >= 0.05 ? " No hay evidencia suficiente de que las pendientes sean distintas en la población." : ""}`;
    },
    codigo(e) {
      const f = { una: "ingreso_miles", aditivo: "ingreso_miles + zona", interaccion: "ingreso_miles * zona" }[e.modelo], c = (v) => Number(v.toFixed(2));
      const datos = e.datos === "libro" ? 'stf = read_csv("datos/satisfaccion.csv") %>%\n  mutate(ingreso_miles = ingreso / 1000)'
        : `stf = tibble(\n  ingreso_miles = runif(${e.n}, min = 1, max = 5),\n  zona = rep(c("rural", "urbana"), length.out = ${e.n}),\n  satisfaccion = if_else(zona == "rural", 2.2 + ${c(e.rural)} * ingreso_miles,\n                         2.5 + ${c(e.urbana)} * ingreso_miles) + rnorm(${e.n}, sd = 1.15)\n)`;
      return `${datos}\n\nmodelo = lm(satisfaccion ~ ${f}, data = stf)\nsummary(modelo)\nconfint(modelo)\n\n# Diferencia entre las zonas con un ingreso de ${1000 * e.ref} soles\nnuevos = tibble(ingreso_miles = ${e.ref}, zona = c("rural", "urbana"))\ndiff(predict(modelo, nuevos))`;
    },
    pie: "Los puntos se separan un poco en vertical para que no se tapen. Con los datos del capítulo, la satisfacción es un número entero del 1 al 10.",
  };

  // Regresión logística --------------------------------------------------------------------------------------------
  // Personas con un interés en la política de 0 a 10 que votan o no en las elecciones municipales (datos simulados)
  const logistica = (v) => 1 / (1 + Math.exp(-v));
  // Máxima verosimilitud con una variable, por el método de Newton. Es el mismo resultado de glm()
  function ajusteLogistico(x, y) {
    let a = 0, b = 0;
    for (let k = 0; k < 40; k++) {
      let ga = 0, gb = 0, haa = 0, hab = 0, hbb = 0;
      x.forEach((v, i) => { const p = logistica(a + b * v), w = p * (1 - p), r = y[i] - p; ga += r; gb += r * v; haa += w; hab += w * v; hbb += w * v * v; });
      const det = haa * hbb - hab * hab, da = (hbb * ga - hab * gb) / det, db = (haa * gb - hab * ga) / det;
      a += da; b += db;
      if (Math.abs(da) + Math.abs(db) < 1e-12) break;
    }
    return { a, b, p: (v) => logistica(a + b * v) };
  }
  // La curva nunca llega a 0 ni a 100\u00a0%, y el redondeo no debe decir lo contrario
  const deCurva = (p, d = 0) => { const borde = 0.5 / 10 ** (d + 2); return p > 1 - borde ? `&gt; ${num(100 - 1 / 10 ** d, d)}\u00a0%` : p < borde ? `&lt; ${num(1 / 10 ** d, d)}\u00a0%` : pct(p, d); };
  const corto = (v) => num(v, v % 1 ? 1 : 0);
  const MAX_VOTANTES = 500, enteros = (p) => pct(p, 0), oddsDe = (p) => p / (1 - p), conOdds = (v) => num(v, v < 9.995 ? 2 : v < 99.95 ? 1 : 0);
  const puntosP = (v) => { const t = num(100 * v, 1); return `${t} ${t === "1.0" ? "punto" : "puntos"}`; };
  const puntosPP = (v) => { const t = puntosP(v); return `${t} ${t.endsWith("s") ? "porcentuales" : "porcentual"}`; };
  SIMS["regresion-logistica"] = {
    estado: { ver: "curva", x: 5, or: 2, medio: 5, n: 200, semilla: 20 },
    miniatura: { ver: "ambas" },
    controles: [
      { tipo: "opciones", k: "ver", grupo: "Gráfico", nombre: "Modelo", ops: [["curva", "Logístico"], ["recta", "Lineal"], ["ambas", "Los dos"]] },
      { tipo: "rango", k: "x", nombre: "Interés inicial (0 a 10)", min: 0, max: 9, paso: 0.5, fmt: (v) => num(v, 1), si: (e) => e.ver !== "recta" },
      { tipo: "rango", k: "or", grupo: "Población", nombre: "Razón de odds por cada punto de interés", min: 1, max: 3, paso: 0.1, fmt: (v) => num(v, 1) },
      { tipo: "rango", k: "medio", nombre: "Interés con una probabilidad de 50\u00a0%", min: 3, max: 7, paso: 0.5, fmt: (v) => num(v, 1) },
      { tipo: "rango", k: "n", grupo: "Muestra", nombre: "Personas", min: 100, max: MAX_VOTANTES, paso: 50 },
      { tipo: "acciones", ops: [["Generar otros datos", (e) => { e.semilla++; }]] },
    ],
    calcular(e) {
      if (!this.memoria || this.memoria.semilla !== e.semilla) {
        const u = E.azar(e.semilla * 22801763 + 9);
        this.memoria = { semilla: e.semilla, gente: Array.from({ length: MAX_VOTANTES }, () => ({ x: Math.round(100 * u()) / 10, azar: u(), alto: u() })) };
      }
      const gente = this.memoria.gente.slice(0, e.n), b = Math.log(e.or), x = gente.map((g) => g.x), y = gente.map((g) => (g.azar < logistica(b * (g.x - e.medio)) ? 1 : 0));
      const curva = ajusteLogistico(x, y), r = E.regresion(x, y), p0 = curva.p(e.x), p1 = curva.p(e.x + 1);
      const recta = (v) => r.intercepto + r.pendiente * v;
      return { x, y, alto: gente.map((g) => g.alto), curva, recta: r, enRecta: recta, fuera: x.filter((v) => recta(v) < 0 || recta(v) > 1).length, p0, p1, or: Math.exp(curva.b), votan: y.reduce((s, v) => s + v, 0) };
    },
    preparar: (e, av) => ({ or: 2, medio: 5, n: 200, semilla: 20, ver: av <= 1 ? "nada" : av <= 2 ? "recta" : av <= 3 ? "ambas" : "curva", x: av <= 5 ? 5 : mezcla(5, 8.5, tramo(av, 5, 5.8)) }),
    pasos: [
      { titulo: "Una respuesta binaria", texto: (e, d) => `Cada punto es una persona. Arriba están las ${d.votan} que votan en las elecciones municipales y abajo, las ${e.n - d.votan} que no. A la derecha, con más interés en la política, la mayoría vota.` },
      { titulo: "Modelo lineal", texto: (e, d) => `Una recta estima la probabilidad de votar según el interés. Con un interés de 0 da ${enteros(d.enRecta(0))} y con 10, ${enteros(d.enRecta(10))}. Una probabilidad no puede tener esos valores.` },
      { titulo: "Modelo logístico", texto: "La curva logística se acerca a 0\u00a0% y a 100\u00a0%, pero nunca los traspasa. Se elige la curva con la que las respuestas observadas resultan más probables." },
      { titulo: "Odds", texto: (e, d) => `Las odds dividen la probabilidad de votar entre la de no votar. Con un interés de 5, la probabilidad es ${deCurva(d.p0)} y las odds son ${conOdds(oddsDe(d.p0))}.` },
      { titulo: "Un punto más de interés", texto: (e, d) => `Al pasar de 5 a 6, las odds se multiplican por ${num(d.or, 2)}. Ese número es la razón de odds. La probabilidad aumenta ${puntosPP(d.p1 - d.p0)}.` },
      { titulo: "Otro punto de partida", texto: (e, d) => `Al pasar de 8.5 a 9.5, las odds también se multiplican por ${num(d.or, 2)}, pero la probabilidad aumenta ${puntosPP(d.p1 - d.p0)}, porque ya estaba cerca de 100\u00a0%. Por eso una razón de odds no se debe interpretar como un cambio en la probabilidad.` },
    ],
    dibujar(e, d, W, av) {
      const chico = this.compacto, guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), x0 = 52, x1 = W - 12, y0 = 40, y1 = chico ? 232 : 302;
      const sx = escala(0, 10, x0, x1), sy = escala(-0.25, 1.25, y1, y0), logit = e.ver === "curva" || e.ver === "ambas", lineal = e.ver === "recta" || e.ver === "ambas";
      // Franjas fuera de los valores posibles de una probabilidad
      let s = capa(lineal ? 1 : 0, barra(x0, y0, x1 - x0, sy(1) - y0, C.ocre, 'fill-opacity="0.13"') + barra(x0, sy(0), x1 - x0, y1 - sy(0), C.ocre, 'fill-opacity="0.13"') + texto(x0 + 8, y0 + 16, "Más de 100\u00a0%") + texto(x1 - 8, y1 - 9, "Menos de 0\u00a0%", "end"));
      s += ejeY(sy, x0, x1, "Probabilidad de votar", { fmt: (v) => enteros(v), lista: [0, 0.25, 0.5, 0.75, 1] }) + ejeX(sx, y1, "Interés en la política", { lista: Object.assign([0, 2, 4, 6, 8, 10], { decimales: 0 }) });
      // Quienes votan están en 1 y quienes no, en 0. La separación vertical solo evita que se tapen
      s += capa(1, nube(d.x.map((v, i) => [sx(v), sy(d.y[i]) + (d.alto[i] - 0.5) * (chico ? 17 : 24)]), chico ? 2.4 : 3.2));
      const ruta = (f, fin = 10) => camino(Array.from({ length: 81 }, (_, i) => [sx(fin * i / 80), sy(Math.max(-0.25, Math.min(1.25, f(fin * i / 80))))]), "COLOR", 3);
      s += capa(lineal ? 1 : 0, ruta(d.enRecta, guiado ? Math.max(0.01, 10 * t(1, 1.8)) : 10).replace("COLOR", C.ocre));
      s += capa(logit ? 1 : 0, ruta(d.curva.p, guiado ? Math.max(0.01, 10 * t(2, 2.8)) : 10).replace("COLOR", C.magenta));
      // De un valor de interés al siguiente
      const xa = sx(e.x), xb = sx(e.x + 1), ya = sy(d.p0), yb = sy(d.p1), uno = guiado ? (av > 3 ? t(3, 3.4) : 0) : 1, dos = guiado ? (av > 4 ? t(4, 4.6) : 0) : 1, izq = e.x < 6.5;
      this.g = { sx, x: e.x, y: ya };
      s += capa(logit ? uno : 0, linea(xa, ya, xa, y1, C.tinta2, 1.2, 'stroke-dasharray="4 3"') + (guiado ? punto(xa, ya, 6, C.magenta, 'stroke="#fff" stroke-width="2"') : tirador(xa, ya, C.magenta)));
      s += capa(logit ? dos : 0, linea(xb, yb, xb, y1, C.tinta2, 1.2, 'stroke-dasharray="4 3"') + linea(xa, ya, xb, ya, C.tinta, 1.6) + linea(xb, ya, xb, yb, C.tinta, 3) + punto(xb, yb, 6, C.magenta, 'stroke="#fff" stroke-width="2"') +
        texto(izq ? xb + 10 : xb + 4, izq ? (Math.abs(ya - yb) < 16 ? Math.min(ya, yb) - 14 : (ya + yb) / 2 + 5) : ya + 26, `${d.p1 < d.p0 ? "" : "+"}${puntosP(d.p1 - d.p0)}`, izq ? "start" : "end", 'font-weight="600"'));
      // Probabilidad y odds en los dos valores
      const by = y1 + (chico ? 66 : 76), fila = chico ? 25 : 28, izqB = chico ? 122 : 132, finB = W - (chico ? 78 : 84), sp = escala(0, 1, izqB, finB);
      const barraP = (y, nombre, p, op) => capa(op, texto(2, y + 13, `${nombre}: ${deCurva(p)}`) + barra(izqB, y, finB - izqB, 17, C.suave) + barra(izqB, y, Math.max(1, sp(p) - izqB), 17, C.magenta, 'fill-opacity="0.75"') + texto(finB + 8, y + 13, `odds ${conOdds(oddsDe(p))}`, "start", 'font-weight="600"'));
      s += barraP(by, `Interés ${corto(e.x)}`, d.p0, logit ? uno : 0) + barraP(by + fila, `Interés ${corto(e.x + 1)}`, d.p1, logit ? dos : 0);
      if (!guiado && !chico && e.ver !== "curva" && d.enRecta(0) < -0.05 && d.enRecta(2.6) < 0.3 && (e.ver === "recta" || e.x >= 3)) s += apunte("aquí la recta da una\nprobabilidad negativa", [sx(0.5), sy(0.7)], [sx(0.3), sy(d.enRecta(0.3)) - 4], { curva: 0.12 });
      return { alto: logit || guiado ? by + 2 * fila + 4 : y1 + 48, svg: s };
    },
    arrastre: {
      empieza: (e, g, x, y) => e.ver !== "recta" && Math.hypot(x - g.sx(g.x), y - g.y) < 28,
      mueve(e, g, x) { e.x = Math.round(Math.max(0, Math.min(9, g.sx.inversa(x))) * 2) / 2; },
    },
    nota: (e) => (e.ver === "recta" ? "" : "El primer punto se puede arrastrar sobre la curva."),
    leyenda: (e) => [[C.azul, "Persona"], ...(e.ver === "recta" ? [] : [[C.magenta, "Modelo logístico", "solid"]]), ...(e.ver === "curva" ? [] : [[C.ocre, "Modelo lineal", "solid"]])],
    cifras: (e, d) => (e.ver === "recta" ? [["Probabilidad con interés 0", enteros(d.enRecta(0))], ["Probabilidad con interés 10", enteros(d.enRecta(10))], ["Fuera de 0 a 100\u00a0%", `${d.fuera} de ${e.n}`, C.ocre]]
      : [["Razón de odds", num(d.or, 2), C.magenta], [`Probabilidad con ${corto(e.x)}`, deCurva(d.p0, 1)], [`Probabilidad con ${corto(e.x + 1)}`, deCurva(d.p1, 1)]]),
    lectura(e, d) {
      if (e.ver === "recta") return d.fuera ? `La recta da a ${plural(d.fuera, "persona", "personas")} una probabilidad menor que 0\u00a0% o mayor que 100\u00a0%. Además, supone que cada punto de interés agrega siempre la misma cantidad: ${puntosPP(d.recta.pendiente)}.` : `En esta muestra la relación es débil y la recta no sale de los valores posibles. Con una relación más fuerte sí lo haría.`;
      const cambio = d.p1 - d.p0;
      if (Math.abs(d.or - 1) < 0.05) return `La razón de odds es casi 1: la probabilidad de votar es parecida con cualquier nivel de interés.`;
      return `Con un punto más de interés, las odds de votar se multiplican por ${num(d.or, 2)}. Desde ${corto(e.x)}, eso equivale a ${puntosPP(cambio)} más. ${d.p0 > 0.85 || d.p1 < 0.15 ? "El cambio es pequeño porque la probabilidad ya está cerca de un extremo." : "Desde otro valor, la misma razón de odds produce un cambio distinto en la probabilidad."}`;
    },
    codigo: (e) => `# ${e.n} personas con un interés en la política de 0 a 10\ninteres = round(runif(${e.n}, 0, 10), 1)\nprobabilidad = plogis(log(${e.or}) * (interes - ${e.medio}))\nvota = rbinom(${e.n}, size = 1, prob = probabilidad)\n${e.ver === "curva" ? "" : `\n# Modelo lineal: puede dar probabilidades imposibles\nlineal = lm(vota ~ interes)\npredict(lineal, data.frame(interes = c(0, 10)))\n`}${e.ver === "recta" ? "" : `\n# Modelo logístico\nmodelo = glm(vota ~ interes, family = binomial)\nexp(coef(modelo)["interes"])  # Razón de odds\n\n# Probabilidad con un interés de ${e.x} y de ${e.x + 1}\npredict(modelo, data.frame(interes = c(${e.x}, ${e.x + 1})), type = "response")\n`}`.trimEnd(),
    pie: "Los datos son simulados. Las odds son el cociente entre la probabilidad de votar y la de no votar.",
  };

  // Regresión de Poisson ----------------------------------------------------------------------------------------------
  const MAX_ORG = 300, SIN_ANIOS = 0.8;
  function ajustePoisson(x, y) {
    let a = Math.log(Math.max(0.05, E.media(y))), b = 0, haa, hab, hbb, det;
    for (let k = 0; k < 60; k++) {
      let ga = 0, gb = 0; haa = 0; hab = 0; hbb = 0;
      x.forEach((v, i) => { const m = Math.exp(a + b * v), r = y[i] - m; ga += r; gb += r * v; haa += m; hab += m * v; hbb += m * v * v; });
      det = haa * hbb - hab * hab;
      const da = (hbb * ga - hab * gb) / det, db = (haa * gb - hab * ga) / det;
      a += da; b += db;
      if (Math.abs(da) + Math.abs(db) < 1e-13) break;
    }
    const m = (v) => Math.exp(a + b * v), dispersion = x.reduce((s, v, i) => s + (y[i] - m(v)) ** 2 / m(v), 0) / (x.length - 2);
    return { a, b, m, ee: Math.sqrt(haa / det), dispersion };
  }
  // Conteo que corresponde a una probabilidad acumulada, con media m y varianza veces × m (Poisson o binomial negativa)
  function conteoDe(u, m, veces = 1) {
    const r = veces > 1 ? m / (veces - 1) : 0;
    let k = 0, p = veces > 1 ? (1 / veces) ** r : Math.exp(-m), suma = p;
    while (suma < u && k < 400) { p *= veces > 1 ? ((k + r) / (k + 1)) * (1 - 1 / veces) : m / (k + 1); k++; suma += p; }
    return k;
  }
  const reuniones = (v) => `${num(v, 1)} ${num(v, 1) === "1.0" ? "reunión" : "reuniones"}`, conSigno = (v, d) => (v < 0 ? `\u2212${num(-v, d)}` : num(v, d)), anios = (v) => `${corto(v)} ${v === 1 ? "año" : "años"}`;
  SIMS["regresion-poisson"] = {
    estado: { ver: "ambas", x: 4, razon: 1.25, varia: 1, n: 150, semilla: 2 },
    controles: [
      { tipo: "opciones", k: "ver", grupo: "Gráfico", nombre: "Modelo", ops: [["curva", "Poisson"], ["ambas", "Los dos"], ["varianza", "Varianza"]] },
      { tipo: "rango", k: "x", nombre: "Años iniciales en la organización", min: 0, max: 9, paso: 1, fmt: (v) => num(v), si: (e) => e.ver !== "varianza" },
      { tipo: "rango", k: "razon", grupo: "Población", nombre: "Razón de tasas por cada año", min: 1, max: 1.35, paso: 0.05, fmt: (v) => num(v, 2) },
      { tipo: "opciones", k: "varia", nombre: "Varianza de los conteos", ops: [[1, "Igual a la media"], [4, "4 veces la media"]] },
      { tipo: "rango", k: "n", grupo: "Muestra", nombre: "Personas", min: 50, max: MAX_ORG, paso: 50 },
      { tipo: "acciones", ops: [["Generar otros datos", (e) => { e.semilla++; }]] },
    ],
    calcular(e) {
      if (!this.memoria || this.memoria.semilla !== e.semilla) {
        const u = E.azar(e.semilla * 49979687 + 21);
        this.memoria = { semilla: e.semilla, gente: Array.from({ length: MAX_ORG }, () => ({ x: Math.round(100 * u()) / 10, azar: u(), alto: u() })) };
      }
      const gente = this.memoria.gente.slice(0, e.n), x = gente.map((g) => g.x), y = gente.map((g) => conteoDe(g.azar, SIN_ANIOS * e.razon ** g.x, e.varia));
      const f = ajustePoisson(x, y), r = E.regresion(x, y), z = E.qnorm(0.975), ic = (ee) => [Math.exp(f.b - z * ee), Math.exp(f.b + z * ee)];
      const franja = Array.from({ length: 101 }, (_, i) => { const v = i / 10, m = f.m(v); return [v, conteoDe(0.025, m), conteoDe(0.975, m)]; });
      const fuera = x.map((v, i) => { const q = franja[Math.round(10 * v)]; return y[i] < q[1] || y[i] > q[2]; });
      return { x, y, alto: gente.map((g) => g.alto), f, recta: r, enRecta: (v) => r.intercepto + r.pendiente * v, razon: Math.exp(f.b), m0: f.m(e.x), m1: f.m(e.x + 1), franja, fuera, afuera: fuera.filter(Boolean).length,
        icPoisson: ic(f.ee), icAjustado: ic(f.ee * Math.sqrt(f.dispersion)) };
    },
    preparar: (e, av) => ({ razon: 1.25, n: 150, semilla: 2, varia: av <= 6 ? 1 : 4, ver: av <= 1 ? "nada" : av <= 2 ? "recta" : av <= 3 ? "ambas" : av <= 5 ? "curva" : "varianza", x: av <= 4 ? 4 : mezcla(4, 8, tramo(av, 4, 4.8)) }),
    pasos: [
      { titulo: "Un conteo", texto: (e, d) => `Cada punto es una persona de una organización vecinal. La altura indica a cuántas reuniones asistió en el año: ninguna, una, dos o más. Al ser un conteo, no puede ser negativo.` },
      { titulo: "Modelo lineal", texto: (e, d) => `La recta suma ${num(d.recta.pendiente, 2)} reuniones por cada año en la organización. A una persona que recién ingresa le asigna ${conSigno(d.enRecta(0), 1)} reuniones, un valor imposible.` },
      { titulo: "Modelo de Poisson", texto: (e, d) => `La curva de Poisson estima el promedio de reuniones y siempre es mayor que 0. Con 0 años es ${num(d.f.m(0), 1)} y con 10, ${num(d.f.m(10), 1)}.` },
      { titulo: "Razón de tasas", texto: (e, d) => `Con un año más, el promedio se multiplica por ${num(d.razon, 2)}. De 4 a 5 años pasa de ${num(d.m0, 2)} a ${num(d.m1, 2)} reuniones: ${num(d.m1 - d.m0, 1)} más.` },
      { titulo: "Otro punto de partida", texto: (e, d) => `De 8 a 9 años, el promedio también se multiplica por ${num(d.razon, 2)}, pero pasa de ${num(d.m0, 2)} a ${num(d.m1, 2)}: ${num(d.m1 - d.m0, 1)} reuniones más.` },
      { titulo: "Varianza en el modelo", texto: (e, d) => `El modelo supone que la varianza es igual a la media. Si es así, al menos 95\u00a0% de las personas debería quedar dentro de la franja. Aquí ${d.afuera === 1 ? "queda" : "quedan"} fuera ${d.afuera} de ${e.n}.` },
      { titulo: "Una varianza mayor", texto: (e, d) => `En estos datos la varianza es 4 veces la media y quedan fuera ${d.afuera} personas. El intervalo de Poisson va de ${num(d.icPoisson[0], 2)} a ${num(d.icPoisson[1], 2)} y no incluye 1.25, la razón de tasas de la población. Con la varianza observada va de ${num(d.icAjustado[0], 2)} a ${num(d.icAjustado[1], 2)} y sí la incluye.` },
    ],
    dibujar(e, d, W, av) {
      const chico = this.compacto, guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), x0 = 36, x1 = W - 12, y0 = 36, y1 = chico ? 222 : 286;
      const lineal = e.ver === "recta" || e.ver === "ambas", curvo = e.ver !== "nada" && e.ver !== "recta", franja = e.ver === "varianza", maximo = Math.max(8, ...d.y, d.f.m(10), franja ? d.franja[100][2] + 0.5 : 0), sx = escala(0, 10, x0 + 6, x1), sy = escala(-0.13 * maximo, 1.04 * maximo, y1, y0);
      let s = capa(lineal ? 1 : 0, barra(x0, sy(0), x1 - x0, y1 - sy(0), C.ocre, 'fill-opacity="0.13" rx="0"') + texto(x1 - 8, y1 - (chico ? 7 : 9), chico ? "Menos de 0" : "Menos de 0 reuniones", "end"));
      // Franja con el 95 % de los conteos que espera el modelo de Poisson
      const borde = (k, dy) => d.franja.map((q) => `${P(sx(q[0]))} ${P(sy(q[k] + dy))}`);
      s += capa(franja ? t(5, 5.6) : 0, `<path d="M${borde(1, -0.5).join("L")}L${borde(2, 0.5).reverse().join("L")}Z" fill="${C.magenta}" fill-opacity="0.13"/>`);
      const marcasY = [1, 2, 5, 10, 20, 50].find((m) => maximo / m <= 6);
      s += ejeY(sy, x0, x1, "Reuniones en el año", { lista: Object.assign(Array.from({ length: Math.floor(maximo / marcasY) + 1 }, (_, i) => i * marcasY), { decimales: 0 }) }) + ejeX(sx, y1, "Años en la organización", { lista: Object.assign([0, 2, 4, 6, 8, 10], { decimales: 0 }) });
      const alto = Math.min(chico ? 5 : 7, 0.6 * (sy(0) - sy(1))), sitio = (i) => [sx(d.x[i]), sy(d.y[i]) + (d.alto[i] - 0.5) * alto], todos = d.x.map((_, i) => i), r = chico ? 2.3 : 3;
      s += capa(1, nube(todos.filter((i) => !franja || !d.fuera[i]).map(sitio), r));
      s += capa(franja ? t(5.4, 5.9) : 0, trazos(todos.filter((i) => d.fuera[i]).map((i) => { const [a, b] = sitio(i); return `M${P(a)} ${P(b)}h0.01`; }).join(""), C.magenta, 2 * r + 1.4, 0.95));
      const ruta = (f, fin, color) => camino(Array.from({ length: 81 }, (_, i) => [sx(fin * i / 80), sy(Math.max(-0.13 * maximo, f(fin * i / 80)))]), color, 3);
      s += capa(lineal ? 1 : 0, ruta(d.enRecta, Math.max(0.01, 10 * t(1, 1.8)), C.ocre)) + capa(curvo ? 1 : 0, ruta(d.f.m, Math.max(0.01, 10 * t(2, 2.8)), C.magenta));
      // De un año al siguiente
      const ver = curvo && !franja ? (guiado ? t(3, 3.4) : 1) : 0, xa = sx(e.x), xb = sx(e.x + 1), ya = sy(d.m0), yb = sy(d.m1), raya = 'stroke-dasharray="4 3"';
      this.g = { sx, x: e.x, y: ya };
      s += capa(ver, linea(xa, ya, xa, y1, C.tinta2, 1.2, raya) + linea(xb, yb, xb, y1, C.tinta2, 1.2, raya) + linea(xa, ya, xb, ya, C.tinta, 1.6) + linea(xb, ya, xb, yb, C.tinta, 3) + (guiado ? punto(xa, ya, 6, C.magenta, 'stroke="#fff" stroke-width="2"') : tirador(xa, ya, C.magenta)) + punto(xb, yb, 6, C.magenta, 'stroke="#fff" stroke-width="2"'));
      // Debajo, el promedio en los dos años o los dos intervalos
      const by = y1 + (chico ? 74 : 78), fila = chico ? 27 : 30, bx = 66, sb = escala(0, Math.max(d.f.m(10), d.f.m(0)), bx, W - (chico ? 118 : 130));
      const media = (y, v, m, nota) => texto(2, y + 13, anios(v)) + barra(bx, y, Math.max(1, sb(m) - bx), 17, C.magenta, 'fill-opacity="0.75"') + texto(sb(m) + 8, y + 13, `${num(m, 2)}${nota}`, "start", 'font-weight="600"');
      s += capa(ver, texto(2, by - 8, "Promedio de reuniones según el modelo", "start", 'class="df-eje" data-eje="vertical"') + media(by + 4, e.x, d.m0, "") + media(by + 4 + fila, e.x + 1, d.m1, ` (se multiplica por ${num(d.razon, 2)})`.replace("se multiplica por ", "\u00d7\u00a0")));
      const li = Math.min(1, d.icAjustado[0], d.icPoisson[0]) - 0.03, ls = Math.max(1.4, d.icAjustado[1], d.icPoisson[1]) + 0.02, si = escala(li, ls, 8, W - 14), halo = 'font-weight="600" style="paint-order:stroke;stroke:var(--df-fondo, #fff);stroke-width:6px"';
      const intervalo = (y, nombre, [a, b], color) => texto(Math.min(si(a), W - (chico ? 268 : 286)), y - 12, `${nombre}: ${num(a, 2)} a ${num(b, 2)}`, "start", halo) + linea(si(a), y, si(b), y, color, 6, 'stroke-linecap="round"') + punto(si(d.razon), y, 5.5, color, 'stroke="#fff" stroke-width="2"');
      s += capa(franja ? t(6, 6.6) : 0, [[by + 13, by + 38], [by + 57, by + 84]].map(([a, b]) => linea(si(e.razon), a, si(e.razon), b, C.tinta, 1.4, raya)).join("") + intervalo(by + 20, "Poisson", d.icPoisson, C.magenta) + intervalo(by + 64, "Con la varianza observada", d.icAjustado, C.azul) + ejeX(si, by + 84, "Razón de tasas por cada año", { lista: Object.assign([1, 1.1, 1.2, 1.3, 1.4].filter((v) => v < ls), { decimales: 1 }) }));
      return { alto: by + (guiado || franja ? 128 : 2 * fila + 6), svg: s };
    },
    arrastre: {
      empieza: (e, g, x, y) => e.ver !== "varianza" && Math.hypot(x - g.sx(g.x), y - g.y) < 28,
      mueve(e, g, x) { e.x = Math.round(Math.max(0, Math.min(9, g.sx.inversa(x)))); },
    },
    nota: (e) => (e.ver === "varianza" ? "La línea vertical señala la razón de tasas de la población." : "El primer punto se puede arrastrar sobre la curva."),
    leyenda: (e) => [[C.azul, "Persona"], ...(e.ver === "recta" || e.ver === "nada" ? [] : [[C.magenta, "Modelo de Poisson", "solid"]]), ...(e.ver === "recta" || e.ver === "ambas" ? [[C.ocre, "Modelo lineal", "solid"]] : []), ...(e.ver === "varianza" ? [[C.magenta, "Persona fuera de la franja"]] : [])],
    cifras: (e, d) => (e.ver === "varianza" ? [["Razón de tasas", num(d.razon, 2), C.magenta], ["Varianza entre la media", num(d.f.dispersion, 2)], ["Fuera de la franja", `${d.afuera} de ${e.n}`]]
      : [["Razón de tasas", num(d.razon, 2), C.magenta], [`Promedio con ${anios(e.x)}`, num(d.m0, 2)], [`Promedio con ${anios(e.x + 1)}`, num(d.m1, 2)]]),
    lectura(e, d) {
      if (e.ver === "varianza") return d.f.dispersion < 1.5 ? `La varianza de los conteos es parecida a la media (${num(d.f.dispersion, 2)} veces) y los dos intervalos casi coinciden. El modelo de Poisson es adecuado para estos datos.`
        : `La varianza es ${num(d.f.dispersion, 1)} veces la media. El modelo de Poisson supone que son iguales, y por eso su intervalo es demasiado corto: con la varianza observada mide ${num(Math.sqrt(d.f.dispersion), 1)} veces más en la escala logarítmica.`;
      const recta = e.ver === "ambas" && d.enRecta(0) < -0.05 ? ` La recta asigna ${conSigno(d.enRecta(0), 1)} reuniones a una persona que recién ingresa.` : "";
      if (Math.abs(d.razon - 1) < 0.02) return `La razón de tasas es casi 1: el promedio de reuniones es parecido con cualquier número de años.${recta}`;
      return `Con un año más en la organización, el promedio de reuniones se multiplica por ${num(d.razon, 2)}. De ${e.x} a ${e.x === 0 ? "1 año" : `${e.x + 1} años`}, pasa de ${num(d.m0, 2)} a ${num(d.m1, 2)}.${recta}`;
    },
    codigo: (e) => `# ${e.n} personas con 0 a 10 años en una organización\nanios = round(runif(${e.n}, 0, 10), 1)\npromedio = ${SIN_ANIOS} * ${e.razon}^anios\nreuniones = ${e.varia === 1 ? `rpois(${e.n}, lambda = promedio)` : `rnbinom(${e.n}, mu = promedio, size = promedio / ${e.varia - 1})`}\n\n# Regresión de Poisson y razón de tasas\nmodelo = glm(reuniones ~ anios, family = poisson)\nexp(coef(modelo))\npredict(modelo, data.frame(anios = c(${e.x}, ${e.x + 1})), type = "response")\n\n# Varianza de los conteos en relación con la media\nsum(residuals(modelo, type = "pearson")^2) / df.residual(modelo)\n\n# Intervalos de la razón de tasas\nexp(confint.default(modelo))\najustado = glm(reuniones ~ anios, family = quasipoisson)\nexp(confint.default(ajustado))`,
    pie: "Los datos son simulados. El segundo intervalo multiplica el error estándar por la raíz cuadrada de la varianza entre la media, como hace <code>family = quasipoisson</code>.",
  };

  // Observaciones agrupadas ----------------------------------------------------------------------------------------
  // Dos grupos de colegios con la misma cantidad de estudiantes. Con datos balanceados, el modelo multinivel (REML)
  // tiene solución exacta: el error estándar depende de la varianza entre los promedios de los colegios.
  const DE_PUNTAJE = 10, BASE_PUNTAJE = 50, ESTUDIOS = 1000, A_LA_VISTA = 50, MAX_COLEGIOS = 20, MAX_ALUMNOS = 60;
  const COLOR_T = [C.azul, C.ocre], TUTORIA = ["Sin tutoría", "Con tutoría"];
  // Resultado de los dos modelos a partir de los promedios de los colegios y de la suma de cuadrados dentro de ellos
  function dosModelos(promedios, dentro, k, m) {
    const [a, b] = promedios.map(E.media), dif = b - a, entre = m * promedios.reduce((s, v, g) => s + v.reduce((t, x) => t + (x - [a, b][g]) ** 2, 0), 0);
    const msE = entre / (2 * k - 2), msD = dentro / (2 * k * (m - 1)), msT = (entre + dentro) / (2 * k * m - 2), parecidos = msE > msD;
    const intervalo = (s2, gl) => { const ee = Math.sqrt(2 * s2 / (k * m)), h = E.qt(0.975, gl) * ee; return { ee, gl, bajo: dif - h, alto: dif + h }; };
    const tau2 = parecidos ? (msE - msD) / m : 0;
    return { a, b, dif, lineal: intervalo(msT, 2 * k * m - 2), multinivel: intervalo(parecidos ? msE : msT, 2 * k - 2), icc: parecidos ? tau2 / (tau2 + msD) : 0 };
  }
  const de0 = (q) => q.bajo > 0 || q.alto < 0, rango = (q) => `${numCero(q.bajo)} a ${numCero(q.alto)}`;
  const enPuntos = (v) => `${num(Math.abs(v), 1)} ${num(Math.abs(v), 1) === "1.0" ? "punto" : "puntos"}`;
  SIMS["observaciones-agrupadas"] = {
    estado: { ver: "uno", k: 8, m: 30, icc: 0.2, dif: 0, semilla: 8 },
    controles: [
      { tipo: "opciones", k: "ver", grupo: "Gráfico", nombre: "Estudios", ops: [["uno", "Un estudio"], ["mil", "1000 estudios"]] },
      { tipo: "rango", k: "k", grupo: "Muestra", nombre: "Colegios en cada grupo", min: 4, max: MAX_COLEGIOS, paso: 1 },
      { tipo: "rango", k: "m", nombre: "Estudiantes por colegio", min: 5, max: MAX_ALUMNOS, paso: 5 },
      { tipo: "rango", k: "icc", grupo: "Población", nombre: "Correlación intraclase", min: 0, max: 0.5, paso: 0.05, fmt: (v) => num(v, 2) },
      { tipo: "rango", k: "dif", nombre: "Diferencia real entre los grupos", min: 0, max: 10, paso: 1, fmt: (v) => (v === 1 ? "1 punto" : `${num(v)} puntos`) },
      { tipo: "acciones", ops: [["Generar otros datos", (e) => { e.semilla++; }]] },
    ],
    calcular(e) {
      const { k, m } = e, tau = DE_PUNTAJE * Math.sqrt(e.icc), sigma = DE_PUNTAJE * Math.sqrt(1 - e.icc);
      if (!this.memoria || this.memoria.semilla !== e.semilla) {
        // Los mismos colegios y estudiantes se conservan al mover un control
        const u = E.azar(e.semilla * 32452843 + 7), z = (n) => Array.from({ length: n }, () => E.rnorm(u));
        this.memoria = { semilla: e.semilla, colegios: [0, 1].map(() => Array.from({ length: MAX_COLEGIOS }, () => ({ z: E.rnorm(u), alumnos: z(MAX_ALUMNOS), lugar: Array.from({ length: MAX_ALUMNOS }, u) }))) };
      }
      const grupos = this.memoria.colegios.map((lista, g) => lista.slice(0, k).map((c) => {
        const y = c.alumnos.slice(0, m).map((r) => BASE_PUNTAJE + g * e.dif + tau * c.z + sigma * r);
        return { y, lugar: c.lugar, media: E.media(y) };
      }));
      const dentro = grupos.flat().reduce((s, c) => s + c.y.reduce((t, v) => t + (v - c.media) ** 2, 0), 0);
      const d = { grupos, ...dosModelos(grupos.map((g) => g.map((c) => c.media)), dentro, k, m) };
      if (e.ver === "mil") {
        const clave = [k, m, e.icc, e.dif, e.semilla].join();
        if (this.mil?.clave !== clave) {
          // Para cada estudio bastan los promedios de los colegios y una suma de cuadrados con distribución chi-cuadrado
          const u = E.azar(e.semilla * 49979687 + 3), gl = 2 * k * (m - 1), ee = Math.sqrt(tau ** 2 + sigma ** 2 / m), lista = [];
          for (let i = 0; i < ESTUDIOS; i++) {
            const prom = [0, 1].map((g) => Array.from({ length: k }, () => g * e.dif + ee * E.rnorm(u)));
            lista.push(dosModelos(prom, sigma ** 2 * gl * Math.max(0.01, 1 - 2 / (9 * gl) + E.rnorm(u) * Math.sqrt(2 / (9 * gl))) ** 3, k, m));
          }
          const bien = (c) => lista.filter((q) => q[c].bajo <= e.dif && q[c].alto >= e.dif).length, ancho = (c) => E.media(lista.map((q) => q[c].alto - q[c].bajo));
          this.mil = { clave, lista: lista.slice(0, A_LA_VISTA), bien: { lineal: bien("lineal"), multinivel: bien("multinivel") }, ancho: { lineal: ancho("lineal"), multinivel: ancho("multinivel") } };
        }
        d.mil = this.mil;
      }
      return d;
    },
    preparar: (e, av) => ({ ...e, k: 8, m: 30, icc: 0.2, dif: 0, semilla: 8, ver: av > 5 ? "mil" : "uno" }),
    pasos: [
      { titulo: "Estudiantes", texto: (e) => `Cada punto es el puntaje en matemática de un estudiante. La mitad de los ${2 * e.k * e.m} asiste a colegios con un programa de tutoría.` },
      { titulo: "Colegios", texto: (e) => `Los estudiantes pertenecen a ${2 * e.k} colegios. La línea oscura es el promedio de cada uno. Algunos colegios tienen casi todos sus puntajes por encima de los demás, por razones que comparten sus estudiantes.` },
      { titulo: "Diferencia entre los grupos", texto: (e, d) => `Los colegios con tutoría tienen en promedio ${enPuntos(d.dif)} más. Esa diferencia puede deberse al programa o a los colegios que entraron en la muestra.` },
      { titulo: "Modelo lineal", texto: (e, d) => `Este modelo trata a los ${2 * e.k * e.m} estudiantes como casos independientes. Su intervalo va de ${rango(d.lineal)} y no incluye el 0, así que la diferencia parece significativa.` },
      { titulo: "Modelo multinivel", texto: (e, d) => `Este modelo considera que los estudiantes pertenecen a ${2 * e.k} colegios. La diferencia estimada es la misma, pero el intervalo es más amplio, de ${rango(d.multinivel)}, e incluye el 0.` },
      { titulo: "Mil estudios", texto: (e, d) => `En la población, la diferencia es 0. Al repetir el estudio, el intervalo del modelo lineal la incluye en ${num(d.mil?.bien.lineal ?? 0)} de 1000 ocasiones y el del multinivel, en ${num(d.mil?.bien.multinivel ?? 0)}. Con un nivel de confianza de 95\u00a0% se esperan unas 950.` },
    ],
    dibujar(e, d, W, av) { return e.ver === "mil" ? this.dibujarMil(e, d, W, av) : this.dibujarUno(e, d, W, av); },
    dibujarUno(e, d, W, av) {
      const guiado = av !== undefined, chico = this.compacto, t = (a, b) => (guiado ? tramo(av, a, b) : 1), x0 = 30, x1 = W - 6, y0 = 48, y1 = chico ? 196 : 262, sy = escala(14, 90, y1, y0);
      const medio = (x0 + x1) / 2, hueco = chico ? 8 : 14, zona = [[x0 + 6, medio - hueco], [medio + hueco, x1]], junta = t(1, 1.8), paso = (zona[0][1] - zona[0][0]) / e.k;
      let s = ejeY(sy, x0, x1, "", { lista: Object.assign([20, 40, 60, 80], { decimales: 0 }) }) + texto(2, 14, "Puntaje en matemática", "start", 'class="df-eje" data-eje="vertical"');
      let marcasC = "";
      d.grupos.forEach((lista, g) => {
        let puntos = "";
        lista.forEach((c, i) => {
          const xc = zona[g][0] + (i + 0.5) * paso, ancho = Math.min(paso * 0.62, 24);
          c.y.forEach((v, j) => { puntos += `M${P(mezcla(zona[g][0] + 4 + c.lugar[(j * 7 + i) % MAX_ALUMNOS] * (zona[g][1] - zona[g][0] - 8), xc + (c.lugar[j] - 0.5) * ancho, junta))} ${P(sy(Math.max(16, Math.min(89, v))))}h0.01`; });
          marcasC += linea(xc - Math.min(paso * 0.42, 16), sy(c.media), xc + Math.min(paso * 0.42, 16), sy(c.media), C.tinta, chico ? 2.4 : 3, 'stroke-linecap="round"');
        });
        s += capa(1, trazos(puntos, COLOR_T[g], chico ? 3.6 : 5, 0.42)) + texto((zona[g][0] + zona[g][1]) / 2, y0 - 12, TUTORIA[g], "middle", 'font-weight="600"');
      });
      s += capa(t(1.4, 2), marcasC);
      s += capa(t(2, 2.7), [d.a, d.b].map((v, g) => linea(zona[g][0], sy(v), zona[g][1], sy(v), C.magenta, 2.2, 'stroke-dasharray="6 4"')).join(""));
      s += texto(medio, y1 + 18, chico ? `${2 * e.k} colegios con ${e.m} estudiantes cada uno` : `${e.k} colegios en cada grupo y ${e.m} estudiantes en cada colegio`, "middle", 'class="df-eje"');
      // Los dos intervalos de la diferencia
      const izq = chico ? 78 : 150, f0 = y1 + (chico ? 52 : 62), cada = chico ? 26 : 32, lim = 10 * Math.max(1, Math.ceil(Math.max(...[d.lineal, d.multinivel].flatMap((q) => [Math.abs(q.bajo), Math.abs(q.alto)])) / 10 + 0.02)), sd = escala(-lim, lim, izq, W - 12), fin = f0 + cada + 16;
      s += capa(t(3, 3.3), linea(sd(0), f0 - 14, sd(0), fin, C.tinta, 1.4, 'stroke-dasharray="4 4"') + ejeX(sd, fin, chico ? "Diferencia e intervalo de 95\u00a0%" : "Diferencia en puntos e intervalo de confianza de 95\u00a0%", { lista: Object.assign([-lim, -lim / 2, 0, lim / 2, lim], { decimales: 0 }) }));
      [["lineal", chico ? "Lineal" : "Modelo lineal", 3], ["multinivel", chico ? "Multinivel" : "Modelo multinivel", 4]].forEach(([c, nombre, i]) => {
        const y = f0 + (i - 3) * cada, q = d[c], crece = t(i + 0.1, i + 0.8), color = de0(q) ? C.magenta : C.petroleo;
        s += capa(t(i, i + 0.3), texto(2, y + 4, nombre) + linea(sd(mezcla(d.dif, q.bajo, crece)), y, sd(mezcla(d.dif, q.alto, crece)), y, color, 4, 'stroke-linecap="round"') + punto(sd(d.dif), y, 6, color, 'stroke="#fff" stroke-width="1.5"'));
      });
      if (!guiado && !chico && de0(d.lineal) && !de0(d.multinivel)) s += apunte("no incluye el 0", [sd(lim) - 104, f0 - 8], [sd(d.lineal.alto) + 4, f0], { curva: 0.1 });
      return { alto: fin + 46, svg: s };
    },
    dibujarMil(e, d, W, av) {
      const chico = this.compacto, crece = av === undefined ? 1 : tramo(av, 5, 5.9), aire = chico ? 14 : 34, ancho = (W - aire) / 2, y0 = 52, cada = chico ? 4.1 : 5.6, y1 = y0 + A_LA_VISTA * cada + 4;
      let s = "";
      [["lineal", "Modelo lineal"], ["multinivel", "Modelo multinivel"]].forEach(([c, nombre], i) => {
        const a = i * (ancho + aire), sx = escala(e.dif - 16, e.dif + 16, a + 4, a + ancho - 4), corta = (v) => Math.max(e.dif - 16, Math.min(e.dif + 16, v)), vista = Math.ceil(A_LA_VISTA * crece);
        let si = "", no = "";
        d.mil.lista.slice(0, vista).forEach((q, j) => {
          const r = q[c], y = P(y0 + 4 + j * cada), t = `M${P(sx(corta(r.bajo)))} ${y}L${P(sx(corta(r.alto)))} ${y}`;
          if (r.bajo <= e.dif && r.alto >= e.dif) si += t; else no += t;
        });
        s += texto(a, 16, nombre, "start", 'font-weight="600"') + texto(a, 36, `${num(d.mil.bien[c])} de 1000${chico ? "" : ` incluyen el ${e.dif}`}`, "start", 'class="df-eje"');
        s += capa(1, trazos(si || "M0 0", C.gris, chico ? 2 : 2.6, si ? 0.8 : 0) + trazos(no || "M0 0", C.magenta, chico ? 2 : 2.6, no ? 1 : 0));
        s += linea(sx(e.dif), y0 - 4, sx(e.dif), y1, C.tinta, 1.6) + ejeX(sx, y1, "", { lista: Object.assign([-10, 0, 10].map((v) => v + e.dif), { decimales: 0 }) });
      });
      s += texto(W / 2, y1 + 40, chico ? `Intervalos de ${W < 310 ? "" : "los primeros "}50 estudios (puntos)` : "Intervalos de confianza de la diferencia en los primeros 50 estudios (puntos)", "middle", 'class="df-eje"');
      return { alto: y1 + 48, svg: s };
    },
    leyenda: (e) => (e.ver === "mil" ? [[C.gris, "Incluye la diferencia real"], [C.magenta, "No la incluye"], [C.tinta, "Diferencia real", "solid"]] : [[C.tinta, "Promedio del colegio", "solid"], [C.magenta, "Promedio del grupo", "dashed"]]),
    cifras: (e, d) => (e.ver === "mil" ? [["Cobertura, lineal", pct(d.mil.bien.lineal / ESTUDIOS)], ["Cobertura, multinivel", pct(d.mil.bien.multinivel / ESTUDIOS)], ["Amplitud, multinivel", enPuntos(d.mil.ancho.multinivel)]]
      : [["Diferencia estimada", `${d.dif <= -0.05 ? "\u2212" : ""}${enPuntos(d.dif)}`], ["Intervalo lineal", rango(d.lineal)], ["Intervalo multinivel", rango(d.multinivel)]]),
    lectura(e, d) {
      const total = 2 * e.k * e.m, veces = (d.multinivel.alto - d.multinivel.bajo) / (d.lineal.alto - d.lineal.bajo);
      if (e.ver === "mil") {
        const { lineal, multinivel } = d.mil.bien;
        return `${e.dif ? `La diferencia real es de ${e.dif === 1 ? "1 punto" : `${e.dif} puntos`}` : "En la población no hay diferencia entre los grupos"}. ${lineal < 925 ? `Los intervalos de 95\u00a0% del modelo lineal incluyen el valor real en ${pct(lineal / ESTUDIOS)} de los estudios. Esa proporción se llama cobertura y es baja porque el modelo trata como independientes a estudiantes que se parecen. Los del multinivel lo incluyen en ${pct(multinivel / ESTUDIOS)}.` : "Los dos modelos incluyen el valor real en cerca de 95\u00a0% de los estudios, porque los estudiantes de un mismo colegio casi no se parecen más entre sí que a los demás."}`;
      }
      if (veces < 1.15) return `Los dos modelos dan casi el mismo intervalo. En esta muestra, los estudiantes de un mismo colegio no se parecen mucho más entre sí que a los de otros colegios.`;
      const a = de0(d.lineal), b = de0(d.multinivel);
      return `La diferencia estimada es la misma, pero el intervalo del modelo multinivel mide ${num(veces, 1)} veces lo que mide el del modelo lineal. ${a && !b ? `El modelo lineal la presenta como significativa porque cuenta ${num(total)} casos independientes, aunque solo hay ${2 * e.k} colegios.` : a && b ? "Ninguno de los dos incluye el 0, de modo que la conclusión es la misma, con menos precisión." : "Ninguno de los dos permite descartar que la diferencia sea 0."}`;
    },
    codigo: (e) => `library(nlme)\n\n# ${2 * e.k} colegios con ${e.m} estudiantes en cada uno\ncolegios = tibble(\n  colegio = 1:${2 * e.k},\n  tutoria = rep(c("no", "sí"), each = ${e.k}),\n  efecto = rnorm(${2 * e.k}, sd = ${num(DE_PUNTAJE * Math.sqrt(e.icc), 2)})\n)\nestudiantes = colegios %>%\n  slice(rep(1:${2 * e.k}, each = ${e.m})) %>%\n  mutate(puntaje = 50 + ${e.dif} * (tutoria == "sí") + efecto +\n           rnorm(${2 * e.k * e.m}, sd = ${num(DE_PUNTAJE * Math.sqrt(1 - e.icc), 2)}))\n\n# Modelo lineal: supone que los estudiantes son independientes\nconfint(lm(puntaje ~ tutoria, data = estudiantes))\n\n# Modelo multinivel: agrega una diferencia propia de cada colegio\nmultinivel = lme(puntaje ~ tutoria, random = ~ 1 | colegio, data = estudiantes)\nintervals(multinivel, which = "fixed")`,
    pie: "Los datos son simulados, con puntajes de 0 a 100.",
  };

  // Regresión polinómica y sobreajuste ----------------------------------------------------------------------------
  const GRADOS = 9, NUEVOS = 1000, ANIOS = [18, 80], ERROR_MAX = 2.6;
  const RELACION = { curva: (x) => 6.2 - 0.0036 * (x - 48) ** 2, recta: (x) => 7.4 - 0.055 * x };
  // Ajuste de todos los grados a la vez con polinomios ortogonales, como poly() de R
  function polinomios(x, y) {
    const n = x.length, a = [], b = [], coef = [], ajuste = new Array(n).fill(0), sce = [];
    let antes = new Array(n).fill(0), q = new Array(n).fill(1), norma = n, previa = 1;
    for (let k = 0; k <= GRADOS; k++) {
      coef.push(q.reduce((s, v, i) => s + v * y[i], 0) / norma);
      q.forEach((v, i) => { ajuste[i] += coef[k] * v; });
      sce.push(y.reduce((s, v, i) => s + (v - ajuste[i]) ** 2, 0));
      a.push(q.reduce((s, v, i) => s + v * v * x[i], 0) / norma); b.push(k ? norma / previa : 0);
      const sigue = q.map((v, i) => (x[i] - a[k]) * v - b[k] * antes[i]);
      previa = norma; antes = q; q = sigue; norma = q.reduce((s, v) => s + v * v, 0);
    }
    // Valor de cada grado en un punto
    const todos = (v) => { let p0 = 0, p1 = 1, suma = 0; const r = []; for (let k = 0; k <= GRADOS; k++) { suma += coef[k] * p1; r.push(suma); const p2 = (v - a[k]) * p1 - b[k] * p0; p0 = p1; p1 = p2; } return r; };
    return { sce, todos };
  }

  SIMS["regresion-polinomica"] = {
    estado: { grado: 2, rel: "curva", n: 30, semilla: 29, nuevos: false },
    controles: [
      { tipo: "rango", k: "grado", grupo: "Modelo", nombre: "Grado del polinomio", min: 1, max: GRADOS, paso: 1 },
      { tipo: "opciones", k: "rel", grupo: "Población", nombre: "Relación real", ops: [["curva", "Curva"], ["recta", "Recta"]] },
      { tipo: "rango", k: "n", grupo: "Muestra", nombre: "Personas", min: 20, max: 200, paso: 10 },
      { tipo: "acciones", ops: [["Extraer otra muestra", (e) => { e.semilla++; }]] },
      { tipo: "interruptor", k: "nuevos", nombre: "Mostrar casos nuevos" },
    ],
    calcular(e) {
      const clave = `${e.rel}|${e.semilla}|${e.n}`;
      if (!this.memoria || this.memoria.clave !== clave) {
        const persona = (u) => { const x = Math.round(ANIOS[0] + (ANIOS[1] - ANIOS[0]) * u()); return [x, Math.max(0, Math.min(10, RELACION[e.rel](x) + 1.2 * E.rnorm(u)))]; };
        const u = E.azar(e.semilla * 5915587 + 277), v = E.azar(e.semilla * 1500450 + 271), gente = Array.from({ length: e.n }, () => persona(u)), otros = Array.from({ length: NUEVOS }, () => persona(v));
        const x = gente.map((q) => q[0]), y = gente.map((q) => q[1]), m = polinomios(x, y), malo = new Array(GRADOS + 1).fill(0);
        for (const [ex, ey] of otros) m.todos(ex).forEach((q, k) => { malo[k] += (ey - q) ** 2; });
        const dentro = m.sce.map((s) => Math.sqrt(s / e.n)), fuera = malo.map((s) => Math.sqrt(s / NUEVOS));
        this.memoria = { clave, x, y, otros, m, dentro, fuera, mejor: fuera.indexOf(Math.min(...fuera.slice(1))) };
      }
      const q = this.memoria, g = Math.round(e.grado);
      return { ...q, g, r2: 1 - q.m.sce[g] / q.m.sce[0], en: (v) => q.m.todos(v)[g] };
    },
    preparar: (e, av) => ({ rel: "curva", semilla: 29, n: av > 5 ? 200 : 30, grado: av <= 1 ? 1 : av <= 2 ? 2 : av <= 3 ? Math.round(mezcla(2, 9, tramo(av, 2.1, 2.9))) : 9, nuevos: av > 3 && av <= 5 }),
    pasos: [
      { titulo: "Una recta", texto: "Cada punto es una persona. La satisfacción con la política sube hasta cierta edad y después baja. La recta no puede representar ese cambio de dirección." },
      { titulo: "Un término cuadrático", texto: (e, d) => `Al agregar la edad al cuadrado, el modelo puede subir y luego bajar. El error en la muestra pasa de ${num(d.dentro[1], 2)} a ${num(d.dentro[2], 2)} puntos.` },
      { titulo: "Más términos", texto: (e, d) => `Con cada término la curva se acerca más a los puntos. Con grado 9, el error en la muestra baja a ${num(d.dentro[9], 2)}. Una parte de esa mejora no es real, porque la curva también sigue las variaciones que se deben al azar.` },
      { titulo: "Casos nuevos", texto: (e, d) => `Los puntos magenta son otras personas de la misma población, que no se usaron para el ajuste. Con ellas el error del modelo de grado 9 es mayor: ${num(d.fuera[9], 2)} puntos.` },
      { titulo: "Error según el grado", texto: (e, d) => `El error en la muestra disminuye con cada término. El error en los casos nuevos es menor con grado ${d.mejor} y después vuelve a subir. Esa diferencia se llama sobreajuste.` },
      { titulo: "Una muestra mayor", texto: (e, d) => `Con ${e.n} personas hay menos sobreajuste. Con grado 9, el error en la muestra es ${num(d.dentro[9], 2)} y en los casos nuevos, ${num(d.fuera[9], 2)}.` },
    ],
    dibujar(e, d, W, av) {
      const chico = this.compacto, guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), x0 = 32, x1 = W - 10, y0 = 32, y1 = chico ? 164 : 236;
      const sx = escala(ANIOS[0] - 2, ANIOS[1] + 2, x0, x1), sy = escala(0, 10, y1, y0), acota = (v) => Math.max(-1, Math.min(11, v)), id = "df-recorte-pol";
      let s = ejeY(sy, x0, x1, "Satisfacción con la política (0 a 10)", { lista: Object.assign([0, 5, 10], { decimales: 0 }) }) + ejeX(sx, y1, "Edad (años)", { lista: Object.assign([20, 30, 40, 50, 60, 70, 80], { decimales: 0 }) });
      const ruta = (f) => { const q = []; for (let i = 0; i <= 160; i++) { const v = ANIOS[0] + (ANIOS[1] - ANIOS[0]) * i / 160; q.push([sx(v), sy(acota(f(v)))]); } return q; };
      s += `<clipPath id="${id}"><rect x="${x0}" y="${y0 - 4}" width="${x1 - x0}" height="${y1 - y0 + 4}"/></clipPath><g clip-path="url(#${id})">`;
      s += capa(e.nuevos ? t(3.1, 3.6) : 0, nube(d.otros.slice(0, 60).map(([x, y]) => [sx(x), sy(y)]), chico ? 2.6 : 3.4).replaceAll(C.azul, C.magenta));
      s += capa(1, nube(d.x.map((x, i) => [sx(x), sy(d.y[i])]), chico ? 3 : 4));
      s += camino(ruta(RELACION[e.rel]), C.tinta, 1.8, 'stroke-dasharray="7 5"') + camino(ruta(d.en), C.petroleo, 2.8) + "</g>";
      // Error por grado, en la muestra y en casos nuevos
      const a0 = y1 + (chico ? 82 : 88), a1 = a0 + (chico ? 84 : 116), px = (k) => x0 + 22 + (k - 1) * (x1 - x0 - 44) / (GRADOS - 1), py = escala(0, ERROR_MAX, a1, a0), alto = (v) => py(Math.min(ERROR_MAX, v)), ks = Array.from({ length: GRADOS }, (_, i) => i + 1);
      const hasta = guiado && av <= 5 ? (av <= 4 ? d.g : 9) : 9, verFuera = guiado ? t(3.3, 3.8) : 1, ancho = Math.min(40, px(2) - px(1) - 6);
      s += ejeY(py, x0, x1, "Error del modelo (puntos)", { lista: Object.assign([0, 1, 2], { decimales: 0 }) }) + barra(px(d.g) - ancho / 2, a0 - 4, ancho, a1 - a0 + 4, C.suave, 'rx="6" fill-opacity="0.9"');
      const serie = (v, color, op, todos) => capa(op, camino(ks.map((k) => { const q = todos ? k : Math.min(k, hasta); return [px(q), alto(v[q])]; }), color, 2.4) + ks.map((k) => capa(todos || k <= hasta ? 1 : 0, punto(px(k), alto(v[k]), k === d.g ? 6 : 3.6, color, 'stroke="#fff" stroke-width="1.5"'))).join(""));
      const solo = guiado && av <= 4;
      s += serie(d.dentro, C.azul, 1, false) + capa(verFuera, solo ? punto(px(d.g), alto(d.fuera[d.g]), 6, C.magenta, 'stroke="#fff" stroke-width="1.5"') : serie(d.fuera, C.magenta, 1, true));
      s += linea(x0, a1, x1, a1, C.gris, 1) + ks.map((k) => texto(px(k), a1 + 18, k, "middle", k === d.g ? 'font-weight="700"' : "")).join("") + texto((x0 + x1) / 2, a1 + 38, "Grado del polinomio", "middle", 'class="df-eje" data-eje="horizontal"');
      if (!guiado && W > 600 && d.g !== 3 && d.g !== 4 && d.fuera[7] - d.fuera[2] > 0.4 && Math.max(...d.fuera.slice(3, 7)) < 1.75) s += apunte("con casos nuevos\nel error aumenta", [px(2.62), py(2.5)], [px(7) - 9, alto(d.fuera[7]) - 2], { curva: -0.12 });
      return { alto: a1 + 46, svg: s };
    },
    leyenda: [[C.azul, "Muestra"], [C.magenta, "Casos nuevos"], [C.petroleo, "Modelo", "solid"], [C.tinta, "Relación real", "dashed"]],
    cifras: (e, d) => [["Error en la muestra", num(d.dentro[d.g], 2), C.azul], ["Error en casos nuevos", num(d.fuera[d.g], 2), C.magenta], ["<i>R</i>²", pct(d.r2)]],
    lectura(e, d) {
      const dif = d.fuera[d.g] - d.fuera[d.mejor], una = `Con grado ${d.g}, el error del modelo es de ${num(d.dentro[d.g], 2)} puntos en la muestra y de ${num(d.fuera[d.g], 2)} en ${num(NUEVOS)} casos nuevos.`;
      if (d.g === d.mejor) return `${una} Es el grado con menor error en los casos nuevos.`;
      if (d.g < d.mejor && dif > 0.05) return `${una} Al modelo le faltan términos para seguir la forma de los datos: con grado ${d.mejor} el error en los casos nuevos baja a ${num(d.fuera[d.mejor], 2)}.`;
      if (dif > 0.05) return `${una} Hay sobreajuste: con grado ${d.mejor} el error en los casos nuevos es menor, ${num(d.fuera[d.mejor], 2)}, aunque en la muestra sea mayor.`;
      return `${una} La diferencia con el grado ${d.mejor}, el de menor error en los casos nuevos, es muy pequeña. Conviene el modelo con menos términos.`;
    },
    codigo: (e) => `# Una muestra de la población\ngenerar = function(n) {\n  edad = round(runif(n, min = 18, max = 80))\n  satisfaccion = ${e.rel === "curva" ? "6.2 - 0.0036 * (edad - 48)^2" : "7.4 - 0.055 * edad"} + rnorm(n, sd = 1.2)\n  data.frame(edad, satisfaccion = pmin(10, pmax(0, satisfaccion)))\n}\nmuestra = generar(${e.n})\nnuevos = generar(1000)\n\nmodelo = lm(satisfaccion ~ poly(edad, ${Math.round(e.grado)}), data = muestra)\nsummary(modelo)$r.squared\n\n# Error en la muestra y en los casos nuevos\nsqrt(mean(residuals(modelo)^2))\nsqrt(mean((nuevos$satisfaccion - predict(modelo, nuevos))^2))`,
    pie: "Los datos son simulados. El error es la raíz del promedio de los errores al cuadrado, en puntos de satisfacción.",
  };
})();
