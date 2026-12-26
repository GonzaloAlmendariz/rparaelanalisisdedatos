// Datáfora interactiva: simulaciones del capítulo 8 sobre la validez de un modelo (residuos, variables de control, variables categóricas e interacción)
(function () {
  "use strict";
  const { E, C, P, SIMS, num, pct, escala, linea, punto, texto, camino, ejeX, ejeY, tirador, tramo, mezcla, capa } = window.Datafora;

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
  // Muchos trazos en una sola pieza. Con cientos de casos, así el movimiento es continuo también en el celular.
  const trazos = (d, color, grosor, opacidad) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-opacity="${opacidad}" stroke-linecap="round"/>`;
  function nube(puntos, r) {
    // Varias piezas, para que se note dónde se acumulan los puntos
    const partes = Array(8).fill("");
    puntos.forEach(([x, y], i) => { partes[i % 8] += `M${P(x)} ${P(y)}h0.01`; });
    return partes.map((d) => trazos(d, C.azul, 2 * r, 0.62)).join("");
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
      { titulo: "La recta", texto: (e, d) => `La recta resume la relación con una sola pendiente. Su <i>R</i>² es ${pct(d.r2)}. Falta saber si describe la forma de los datos.` },
      { titulo: "Los residuos", texto: "El residuo es la distancia vertical entre cada caso y la recta. Es la parte que el modelo no explica." },
      { titulo: "El gráfico de residuos", texto: "Cada residuo pasa a otro gráfico con su mismo tamaño. La recta se convierte en la línea horizontal del 0, y los casos se ordenan por su valor ajustado." },
      { titulo: "El patrón", texto: (e, d) => `La línea magenta es el promedio de los residuos en cada zona. ${patron(e, d)}` },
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
      return { alto: alto + (chico ? alto + 2 : 0), svg: s };
    },
    arrastre: {
      empieza(e, g, x, y) { return Math.hypot(x - g.sx(g.valor), y - g.y1) < 26; },
      mueve(e, g, x) { const [a, b] = g.k.valor; e.donde = Math.max(0, Math.min(1, Math.round((g.sx.inversa(x) - a) / (b - a) * 100) / 100)); },
    },
    nota: () => "El valor por estimar se puede arrastrar sobre el eje.",
    leyenda: [[C.azul, "Caso"], [C.tinta, "Modelo"], [C.magenta, "Promedio de los residuos"]],
    cifras: (e, d) => [["<i>R</i>²", pct(d.r2)], ["Valor p de la pendiente", d.p < 0.001 ? "&lt; 0.001" : num(d.p, 3)], [`Estimado en ${num(d.valor)}${CONJUNTOS[e.datos].unidad}`, num(d.estimado, 2), C.magenta]],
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
        : `Los residuos forman una curva, así que ${forma[0].toLowerCase() + forma.slice(1)} no sigue la forma de los datos. Se equivoca en el mismo sentido en zonas enteras.`;
    }
    if (d.disperso) return "Los residuos se abren: el modelo acierta más en un extremo que en el otro. El error estándar y el valor p, calculados con una sola dispersión, no son confiables.";
    if (esCasas(e)) return "La línea queda cerca de 0 en casi todo el gráfico. El modelo no es perfecto, pero ya no se equivoca en el mismo sentido en zonas enteras.";
    return `Los residuos se reparten de forma pareja alrededor de 0. ${forma} es una descripción razonable de estos datos.`;
  }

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
      { tipo: "opciones", k: "controla", nombre: "Modelo", ops: [[false, "Sin controlar"], [true, "Controlando"]] },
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
      { titulo: "La tercera variable", texto: (e) => `El color indica el grupo de cada persona según su ${TERCERA[e.tercera].nombre.toLowerCase()}. Los grupos no ocupan el mismo lugar del gráfico.` },
      { titulo: "La comparación dentro de cada grupo", texto: (e, d) => `Controlar consiste en comparar solo a personas del mismo grupo. Dentro de cada uno, la pendiente es ${num(d.dentro.pendiente, 2)}.` },
      { titulo: "El resultado del modelo", texto: (e) => `Al quitar las diferencias entre los grupos, las tres rectas coinciden. Esa es la pendiente del modelo con control. ${juicio(e)}` },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, chico = W < 600, ocupa = chico ? 98 : 0;
      const alto = chico ? 364 : 340, x0 = 34, x1 = chico ? W - 8 : Math.round(W * 0.6), y0 = ocupa + 30, y1 = chico ? 262 : alto - 50;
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
      const px0 = chico ? 104 : ex0, px1 = chico ? W - 14 : ex1 - 6, py = chico ? 340 : 226, se = escala(-0.4, 0.6, px0, px1);
      let q = (chico ? "" : texto(ex0, py - 56, "Pendiente de la educación", "start", 'class="df-eje"'));
      const filas = [["Sin controlar", d.simple.pendiente, C.tinta, !e.controla], ["Controlando", d.dentro.pendiente, C.magenta, e.controla]];
      const yf = (i) => py - 14 + i * (chico ? 22 : 36);
      q += linea(se(0), py - (chico ? 26 : 38), se(0), yf(1) + 12, C.suave, 1) + linea(se(REAL), py - (chico ? 26 : 38), se(REAL), yf(1) + 12, C.tinta, 1.6, 'stroke-dasharray="4 4"');
      const lim = (v) => Math.max(-0.4, Math.min(0.6, v));
      filas.forEach(([nombre, v, c, si], i) => {
        q += texto(chico ? 2 : px0, yf(i) + (chico ? 4 : -11), nombre, "start", si ? 'font-weight="600"' : 'class="df-eje"');
        q += linea(se(lim(v)), yf(i), se(REAL), yf(i), c, 3, `stroke-opacity="${si || guiado ? 0.45 : 0.2}"`) + punto(se(lim(v)), yf(i), si || guiado ? 7 : 5, c, `stroke="#fff" stroke-width="1.5" fill-opacity="${si || guiado ? 1 : 0.55}"`);
      });
      if (!chico) q += ejeX(se, yf(1) + 14, `Valor real: ${num(REAL, 2)} (línea punteada)`, { lista: [-0.4, -0.2, 0, 0.2, 0.4, 0.6], fmt: (v) => num(v, 1) });
      s += capa(1, q);
      return { alto, svg: s };
    },
    leyenda: (e) => TERCERA[e.tercera].grupos.map((g, i) => [COLOR_G[i], g]),
    cifras: (e, d) => [["Valor real", num(REAL, 2)], ["Sin controlar", num(d.simple.pendiente, 2), C.tinta], ["Controlando", num(d.dentro.pendiente, 2), C.magenta], ["<i>R</i>² ajustado", pct(d.r2[e.controla ? 1 : 0])]],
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
      intermedia: e.controla ? "El interés político es parte del camino entre la educación y la participación. Al controlar por él, se descuenta esa parte y queda solo la relación directa."
        : "Una parte de la relación pasa por el interés político. Sin controlar por él, la pendiente incluye la relación completa.",
      consecuencia: e.controla ? "El conocimiento de los resultados depende de las otras dos variables. Al controlar por él, el resultado se aleja del valor real aunque el <i>R</i>² ajustado suba."
        : "El conocimiento de los resultados es una consecuencia de las otras dos variables. Sin controlar por él, la pendiente se acerca al valor real.",
    }[e.tercera];
  }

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
      return { pend, nivel, ajustado, ee, gl, t: E.qt(0.975, gl), r2: 1 - s2 / (sct / (n - 1)) };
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
      { titulo: "Las tres categorías", texto: () => `Cada punto es una de las 414 viviendas, separadas según su antigüedad. La línea gruesa es el precio medio de cada grupo.` },
      { titulo: "La referencia", texto: (e, d) => `Una categoría sirve de comparación para las demás. Aquí son las viviendas de ${EDADES[0]}, con un precio medio de ${num(d.m.nivel[0], 2)}. R toma la primera categoría si no se indica otra.` },
      { titulo: "Los coeficientes", texto: (e, d) => `Cada una de las otras categorías tiene un coeficiente: la diferencia entre su precio y el de la referencia. Son ${num(d.filas[0].v, 2)} y ${num(d.filas[1].v, 2)}.` },
      { titulo: "Los controles", texto: (e, d) => `Las viviendas de ${EDADES[1]} están más lejos del metro. Al comparar viviendas con la misma distancia y las mismas tiendas, las diferencias pasan a ${num(d.filas[0].v, 2)} y ${num(d.filas[1].v, 2)}.` },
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
      const py = y1 + (chico ? 84 : 96), cada = chico ? 24 : 30, px0 = chico ? 100 : 150, px1 = W - (chico ? 50 : 66), sp = escala(-4, 4, px0, px1), lim = (v) => Math.max(-4, Math.min(4, v));
      let q = texto(2, py - (chico ? 20 : 24), `${chico ? "Diferencia" : "Diferencia de precio"} con las viviendas de ${EDADES[d.r]}`, "start", 'class="df-eje"') + linea(sp(0), py - 11, sp(0), py + cada + 12, C.tinta, 1.4, 'stroke-dasharray="5 4"');
      d.filas.forEach((f, i) => { const y = py + i * cada; q += texto(2, y + 4, EDADES[f.g]) + linea(sp(lim(f.desde)), y, sp(lim(f.hasta)), y, C.magenta, 3, 'stroke-linecap="round"') + punto(sp(lim(f.v)), y, 5.5, C.magenta) + texto(W - 2, y + 4, num(f.v, 2), "end", 'font-weight="600"'); });
      q += ejeX(sp, py + cada + 13, chico ? "" : "Coeficiente e intervalo de confianza de 95\u00a0%", { lista: [-4, -2, 0, 2, 4] });
      s += capa(t(2.6, 3), q);
      return { alto: py + cada + (chico ? 36 : 62), svg: s };
    },
    leyenda: [[C.tinta, "Precio esperado"], [C.magenta, "Diferencia con la referencia"]],
    cifras: (e, d) => [[`Referencia: ${EDADES[d.r]}`, num(d.m.nivel[d.r], 2)], ...d.filas.map((f) => [EDADES[f.g], num(f.v, 2), C.magenta]), ["<i>R</i>² ajustado", pct(d.m.r2)]],
    lectura(e, d) {
      const dice = (f) => `una de ${EDADES[f.g]} cuesta en promedio ${num(Math.abs(f.v), 2)} ${f.v < 0 ? "menos" : "más"}`, dudosa = d.filas.find((f) => f.p > 0.05), [a, b] = d.filas.map((f) => EDADES[f.g]);
      return `Frente a una vivienda de ${EDADES[d.r]}${e.modelo === "control" ? ", con la misma distancia al metro y las mismas tiendas" : ""}, ${dice(d.filas[0])} y ${dice(d.filas[1])}. ${dudosa ? `La diferencia con las de ${EDADES[dudosa.g]} no es significativa: su intervalo incluye el 0.` : `La tabla no indica si las de ${a} y las de ${b} difieren entre sí. Para verlo se cambia la referencia.`}`;
    },
    codigo: (e, d) => `casas = read_csv("datos/taiwan_casas.csv") %>%\n  mutate(antiguedad = relevel(as.factor(house_age_years),\n                              ref = "${NIVELES_R[d.r]}"))\n\nmodelo = lm(price_twd_msq ~ ${e.modelo === "control" ? "dist_to_mrt_m + n_convenience +\n              " : ""}antiguedad,\n            data = casas)\nsummary(modelo)\nconfint(modelo)`,
    pie: "Los precios están en decenas de miles de TWD por metro cuadrado. En R, el intercepto con controles corresponde a una vivienda sin tiendas y a 0 metros del metro. Aquí se muestra el precio con la distancia y las tiendas promedio.",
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
      { tipo: "rango", k: "ref", nombre: "Ingreso de comparación", min: 0, max: 5, paso: 0.5, fmt: (v) => `S/\u00a0${num(1000 * v, 0)}` },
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
    preparar: (e, av) => ({ ...e, modelo: av <= 2 ? "una" : av <= 3 ? "aditivo" : "interaccion" }),
    pasos: [
      { titulo: "Una sola recta", texto: (e, d) => `Cada punto es una persona. Por cada 1000 soles más de ingreso, la satisfacción esperada con el gobierno local ${cambio(d.rectas.una[0].b)} ${puntosDe(d.rectas.una[0].b)}.` },
      { titulo: "Las dos zonas", texto: "El color indica la zona donde vive cada persona. La recta es la misma para todas, porque el modelo todavía no incluye la zona." },
      { titulo: "El modelo aditivo", texto: (e, d) => `Al agregar la zona, cada una tiene su recta. Las dos son paralelas: la diferencia es de ${puntosDe(d.en("aditivo", 3))} con cualquier ingreso.` },
      { titulo: "El modelo con interacción", texto: (e, d) => `Ahora cada zona tiene también su pendiente: ${num(d.rectas.interaccion[0].b, 2)} en la rural y ${num(d.rectas.interaccion[1].b, 2)} en la urbana. El coeficiente de la interacción es la diferencia entre ambas, ${num(d.inter, 2)}.` },
      { titulo: "La diferencia según el ingreso", texto: (e, d) => { const [a, b] = [1.5, 4.5].map((v) => d.en("interaccion", v)); return `La diferencia entre las zonas ya no es una sola. Con 1500 soles es de ${puntosDe(a)}${aFavor(a) === aFavor(b) ? "" : aFavor(a)} y con 4500, de ${puntosDe(b)}${aFavor(a) === aFavor(b) ? `, siempre${aFavor(b)}` : aFavor(b)}.`; } },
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
      const px0 = chico ? 92 : x1 + 116, px1 = W - (chico ? 44 : 46), py = chico ? y1 + 78 : y0 + 44, cada = chico ? 21 : 52, sp = escala(-2, 2, px0, px1), lim = (q) => Math.max(-2, Math.min(2, q)), A = d.ajuste[e.modelo];
      let q = chico ? texto(2, py - 20, "Puntos por cada 1000 soles más", "start", 'class="df-eje"') : texto(x1 + 28, y0 - 12, "Puntos por cada 1000 soles más", "start", 'class="df-eje"');
      q += linea(sp(0), py - 12, sp(0), py + 2 * cada + 12, C.tinta, 1.3, 'stroke-dasharray="4 4"');
      const fila = (i, nombre, m, h, c, si) => {
        const y = py + i * cada;
        return texto(chico ? 2 : x1 + 28, y + 4, nombre) + capa(si ? 1 : 0, linea(sp(lim(m - h)), y, sp(lim(m + h)), y, c, 2.6) + punto(sp(lim(m)), y, 5, c) + texto(W - 2, y + 4, num(m, 2), "end", 'font-weight="600"'))
          + capa(si ? 0 : 1, texto(sp(0) + 10, y + 4, "Se supone 0", "start", 'class="df-eje"'));
      };
      q += fila(0, "Rural", d.R[0].b, A.t * A.ee[0], C.azul, true) + fila(1, "Urbana", d.R[1].b, A.t * A.ee[1], "#8A5A06", true) + fila(2, "Interacción", d.inter, A.t * d.eeInter, C.magenta, e.modelo === "interaccion");
      q += ejeX(sp, py + 2 * cada + 14, chico ? "" : "Pendiente e intervalo", { lista: [-2, -1, 0, 1, 2] });
      s += capa(1, q);
      return { alto: chico ? py + 2 * cada + 36 : y1 + 50, svg: s };
    },
    leyenda: [[C.azul, "Zona rural"], [C.ocre, "Zona urbana"], [C.magenta, "Diferencia entre zonas"]],
    cifras: (e, d) => [["Pendiente rural", num(d.R[0].b, 2), C.azul], ["Pendiente urbana", num(d.R[1].b, 2), C.ocre], ["Valor p de la interacción", e.modelo !== "interaccion" ? "\u2013" : d.p < 0.001 ? "&lt; 0.001" : num(d.p, 3), C.magenta], ["<i>R</i>² ajustado", pct(d.ajuste[e.modelo].r2)]],
    lectura(e, d) {
      const fuera = e.ref < 1 ? " Nadie en los datos tiene ese ingreso, así que el resultado es una extrapolación." : "", b = (k) => d.R[k].b;
      if (e.modelo === "una") return `Por cada 1000 soles más de ingreso, la satisfacción esperada ${cambio(b(0))} ${puntosDe(b(0))}. El modelo no distingue entre zonas.`;
      if (e.modelo === "aditivo") return `La diferencia entre las zonas es de ${puntosDe(d.brecha)}${aFavor(d.brecha)} con cualquier ingreso, porque el modelo supone que la pendiente es la misma en las dos.${d.p < 0.05 ? " En estos datos no lo es: las pendientes por separado difieren de forma significativa." : ""}`;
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
})();
