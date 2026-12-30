// Datáfora interactiva: simulaciones del capítulo 5 (probabilidad)
(function () {
  "use strict";
  const { E, C, P, SIMS, num, pct, pctLimite, plural, escala, marcas, linea, punto, barra, columna, texto, camino, curva, area,
    ejeX, ejeY, tirador, tramo, mezcla, capa, quieta, trazos, tinte, intervalos, apunte } = window.Datafora;

  // Ley de los grandes números ------------------------------------------------------
  const DADO = { justo: [1, 1, 1, 1, 1, 1].map((v) => v / 6), trucado: [0.15, 0.15, 0.25, 0.15, 0.15, 0.15] };
  const TOPE_DADO = 100000;
  const PUNTOS = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, 1], [-1, 1], [1, -1]],
    [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]]];
  SIMS["grandes-numeros"] = {
    tope: TOPE_DADO,
    llega: 450,
    estado: { dado: "justo", ver: "prop", total: 10, semilla: 3 },
    controles: [
      { tipo: "opciones", k: "dado", nombre: "Dado", ops: [["justo", "Justo"], ["trucado", "Trucado"]] },
      { tipo: "opciones", k: "ver", nombre: "Gráfico de la secuencia", ops: [["prop", "Proporción"], ["dif", "Diferencia"]] },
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
      if (!this.memoria || this.memoria.clave !== clave) {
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
      // Al volver atrás en la explicación se cuentan solo los primeros lanzamientos
      let conteo = m.conteo;
      if (m.caras.length > e.total) {
        conteo = [0, 0, 0, 0, 0, 0];
        for (let i = 0; i < e.total; i++) conteo[m.caras[i]]++;
      }
      // Mientras se agregan muchos lanzamientos, los dados a la vista no cambian
      if (!this.fluye || !m.vista || e.total <= 12) m.vista = m.caras.slice(Math.max(0, e.total - 12), e.total);
      return { caras: m.vista, conteo, treses: m.treses, prop: conteo[2] / e.total, dif: conteo[2] - e.total / 6 };
    },
    // La explicación agrega lanzamientos: 10, 100, 10 000 y 100 000
    preparar: (e, av) => ({ ...e, ver: av > 4 ? "dif" : "prop", total: Math.round(10 ** [[0, 0], [1, 1], [2, 1], [3, 2], [4, 4], [5, 5]].reduce((v, [k, n], i, l) =>
      (i && av > k - 1 ? mezcla(l[i - 1][1], n, Math.min(1, av - k + 1)) : v), 0)) }),
    pasos: [
      { titulo: "Diez lanzamientos", texto: (e, d) => `En ${e.total} lanzamientos, el 3 salió ${plural(d.conteo[2], "vez", "veces")}: ${pct(d.prop)}. La línea punteada marca 16.7\u00a0%, la probabilidad de cada cara en un dado justo.` },
      { titulo: "Proporción acumulada", texto: "Después de cada lanzamiento se divide el número de veces que salió 3 entre los lanzamientos hechos hasta ese momento. Al inicio, cada resultado la modifica mucho." },
      { titulo: "Cien lanzamientos", texto: (e, d) => `A medida que aumentan los lanzamientos, cada resultado nuevo influye menos en el total. Después de ${e.total}, la proporción de 3 es ${pct(d.prop)}.` },
      { titulo: "Diez mil lanzamientos", texto: (e, d) => `La proporción se estabiliza en ${pct(d.prop)}, muy cerca de ${pct(DADO[e.dado][2])}, la probabilidad de 3 en este dado.` },
      { titulo: "Conteos y proporciones", texto(e, d) {
        const p = DADO[e.dado][2], dif = (n) => d.treses[n - 1] - Math.round(p * n), dice = (v) => (v ? `${plural(Math.abs(v), "vez", "veces")} ${v > 0 ? "más" : "menos"} de lo esperado` : "las veces esperadas");
        return `Con 100 lanzamientos, el 3 salió ${dice(dif(100))}. Con ${num(e.total)}, ${dice(dif(e.total))}. La diferencia en número de veces no tiende a desaparecer. La proporción se acerca a la probabilidad porque esa diferencia se divide entre muchos más lanzamientos.`;
      } },
    ],
    // En la imagen fija, los tres gráficos van uno debajo del otro
    cifrasAparte: true,
    secciones(e, d, W) {
      const ult = d.caras.slice(-9), paso = 32, x = (W - paso * ult.length + 6) / 2;
      const dados = ult.map((cara, i) => {
        const tres = cara === 2, xi = x + i * paso;
        return barra(xi, 1, 26, 26, tres ? C.magenta : "#fff", `rx="5" stroke="${tres ? C.magenta : C.tinta2}"`) + PUNTOS[cara].map(([a, b]) => punto(xi + 13 + 7 * a, 14 + 7 * b, 2.5, tres ? "#fff" : C.tinta)).join("");
      }).join("");
      const x0 = 46, x1 = W - 14, alto = 122, y0 = 8, y1 = y0 + alto, justo = 1 / 6, raya = (sy) => linea(x0, sy(justo), x1, sy(justo), C.tinta, 1.5, 'stroke-dasharray="4 4"');
      const tope = Math.max(0.42, ...d.conteo.map((c) => 1.05 * c / e.total)), sy = escala(0, tope, y1, y0), ancho = (x1 - x0) / 6;
      const barras = ejeY(sy, x0, x1, "", { fmt: (v) => pct(v, 0), cantidad: 3 }) + d.conteo.map((c, i) => columna(x0 + ancho * (i + 0.14), sy(c / e.total), ancho * 0.72, y1 - sy(c / e.total), i === 2 ? C.magenta : C.gris) + texto(x0 + ancho * (i + 0.5), y1 + 18, i + 1, "middle", i === 2 ? 'font-weight="600"' : "")).join("") +
        linea(x0, y1, x1, y1, C.tinta) + raya(sy) + texto((x0 + x1) / 2, y1 + 38, "Cara del dado", "middle", 'class="df-eje" data-eje="horizontal"');
      const fin = Math.max(100, e.total), sx = escala(0, Math.log10(fin), x0, x1), sp = escala(0, 1, y1, y0), pts = [];
      for (let i = 0; i < e.total; i = Math.max(i + 1, Math.floor(1.012 * i))) pts.push([sx(Math.log10(i + 1)), sp(d.treses[i] / (i + 1))]);
      pts.push([sx(Math.log10(e.total)), sp(d.treses[e.total - 1] / e.total)]);
      const lista = [1, 10, 100, 1000, 10000, 100000].filter((v) => v <= fin).map(Math.log10);
      const linea3 = ejeY(sp, x0, x1, "", { fmt: (v) => pct(v, 0), cantidad: 3 }) + ejeX(sx, y1, "Lanzamientos (escala logarítmica)", { lista, fmt: (v) => num(10 ** v), arriba: y0 }) + raya(sp) + camino(pts, C.magenta, 2) + punto(...pts[pts.length - 1], 5, C.magenta);
      return [
        { titulo: `Últimos ${ult.length} lanzamientos`, alto: 28, svg: dados, leyenda: [] },
        { titulo: "Proporción de veces que salió cada cara", alto: y1 + 44, svg: barras, leyenda: [[C.magenta, "Cara 3"], [C.gris, "Otras caras"], [C.tinta, "Probabilidad con un dado justo: 16.7\u00a0%", "dashed"]] },
        { titulo: "Proporción acumulada de 3", alto: y1 + 44, svg: linea3, leyenda: [] },
      ];
    },
    dibujar(e, d, W, av) {
      const verLinea = av === undefined ? 1 : tramo(av, 1, 2);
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
      if (tope > 1) x0 += 11;
      let sy = escala(0, tope, y1, y0);
      let s = ejeY(sy, x0, x1, chico ? "Por cara" : "Proporción por cara", { fmt: (v) => pct(v, 0), cantidad: chico ? 3 : 4, aire: chico ? 4 : 8 });
      const paso = (x1 - x0) / 6;
      d.conteo.forEach((c, i) => {
        const alto = y1 - sy(c / e.total);
        s += columna(x0 + paso * (i + 0.12), y1 - alto, paso * 0.76, alto, i === 2 ? C.magenta : C.gris);
        s += texto(x0 + paso * (i + 0.5), y1 + 18, i + 1, "middle", i === 2 ? 'font-weight="600"' : "");
      });
      s += linea(x0, y1, x1, y1, C.tinta) + linea(x0, sy(teorica), x1, sy(teorica), C.tinta, 1.5, 'stroke-dasharray="4 4"');
      s += texto((x0 + x1) / 2, y1 + 40, "Cara del dado", "middle", 'class="df-eje" data-eje="horizontal"');
      // Proporción acumulada de 3, con eje logarítmico
      const dy = lado ? 0 : hA + 10;
      x0 = (lado ? wA + (chico ? 6 : 16) : 0) + (chico ? 37 : 42); x1 = W - (e.total > 1000 ? 27 : 20); y0 = dy + 36; y1 = dy + hB - 48;
      const fin = Math.max(100, e.total);
      const sx = escala(0, Math.log10(fin), x0, x1);
      // En veces, la distancia a lo esperado se mide desde 0 y la escala crece con ella
      const enVeces = e.ver === "dif", valor = (i) => (enVeces ? d.treses[i] - (i + 1) * teorica : d.treses[i] / (i + 1));
      let lejos = 6;
      // Los primeros lanzamientos pueden dar proporciones muy altas, y el eje las incluye
      const techo = d.treses.slice(0, Math.min(e.total, 10)).some((v, i) => v / (i + 1) > 0.6) ? 1 : 0.6;
      if (enVeces) for (let i = 0; i < e.total; i++) lejos = Math.max(lejos, 1.15 * Math.abs(valor(i)));
      sy = enVeces ? escala(-lejos, lejos, y1, y0) : escala(0, techo, y1, y0);
      const esperado = sy(enVeces ? 0 : teorica);
      const barras = s;
      s = ejeY(sy, x0, x1, enVeces ? (chico ? "Veces de más o de menos" : "Veces de más o de menos que las esperadas") : W < 310 ? "Proporción de 3" : "Proporción de 3 acumulada", { fmt: (v) => (enVeces ? num(v) : pct(v, 0)), cantidad: 3, izquierda: x0 - (chico ? 34 : 40), aire: chico ? 4 : 8 });
      const lista = [1, 10, 100, 1000, 10000, 100000].filter((v, i) => v <= fin && !(chico && fin > 1000 && i % 2)).map(Math.log10);
      s += ejeX(sx, y1, chico ? "Lanzamientos (esc. log.)" : "Lanzamientos (escala logarítmica)", { lista, fmt: (v) => num(10 ** v), arriba: y0 });
      s += linea(x0, esperado, x1, esperado, C.tinta, 1.5, 'stroke-dasharray="4 4"');
      const pts = [];
      const agregar = (i) => pts.push([sx(Math.log10(i + 1)), sy(valor(i))]);
      // Un punto por píxel: en la escala logarítmica, los lanzamientos finales quedan muy juntos
      let i = 0;
      while (i < e.total - 1) {
        agregar(i);
        i = Math.max(i + 1, Math.ceil(10 ** sx.inversa(pts[pts.length - 1][0] + 0.8) - 1));
      }
      agregar(e.total - 1);
      const vistos = pts.slice(0, Math.max(1, Math.ceil(verLinea * pts.length)));
      s += capa(verLinea > 0 ? 1 : 0, camino(vistos, C.magenta, 2) + punto(...vistos[vistos.length - 1], 5, C.magenta));
      if (av === undefined && !chico) {
        const [ux, uy] = pts[pts.length - 1], mucho = e.total >= 1000;
        if (enVeces) s += apunte(mucho ? (e.dado === "trucado" ? "la diferencia aumenta con\nmás lanzamientos" : "las variaciones son\ncada vez mayores") : "0: las veces\nesperadas", [x0 + 12, y0 + 18], mucho ? pts[Math.floor(pts.length * 0.8)].map((v, k) => v - (k ? 9 : 5)) : [mezcla(x0, x1, 0.12), esperado - 3], { curva: -0.12 });
        else s += apunte(mucho ? "con tantos lanzamientos\nya casi no varía" : e.dado === "trucado" ? "la probabilidad con\nun dado justo" : "con más lanzamientos, la\nproporción se acerca a esta línea", [x1 - 2, y0 + 18], mucho ? [ux - 4, uy - 8] : [mezcla(x0, x1, 0.86), sy(teorica) - 3], { ancla: "end", curva: 0.12 });
      }
      return { alto: tira + dy + hB, svg: `${dados}<g transform="translate(0 ${tira})">${capa(1, barras)}${capa(mezcla(0.35, 1, tramo(av ?? 9, 1, 1.3)), s)}</g>` };
    },
    leyenda: (e) => [[C.tinta, e.ver === "dif" ? "Lo esperado con un dado justo" : "Probabilidad con un dado justo: 16.7\u00a0%", "dashed"]],
    cifras: (e, d) => [["Lanzamientos", num(e.total)], ["Veces que salió\u00a03", num(d.conteo[2])],
      ["Proporción de\u00a03", pct(d.prop), C.magenta], ...(e.ver === "dif" ? [["Veces esperadas", num(e.total / 6, 0)]] : [])],
    lectura(e, d) {
      if (e.ver === "dif") {
        const v = Math.round(d.dif);
        return `El 3 salió ${v ? `${plural(Math.abs(v), "vez", "veces")} ${v > 0 ? "más" : "menos"} de lo esperado con un dado justo` : "casi las veces esperadas con un dado justo"}. ${e.dado === "trucado"
          ? "Con este dado, la diferencia crece a medida que hay más lanzamientos."
          : "Los lanzamientos siguientes no tienden a compensarla. Con más lanzamientos suele ser mayor, pero influye menos en la proporción."}`;
      }
      const dif = Math.abs(d.prop - DADO[e.dado][2]) * 100;
      if (e.dado === "trucado") {
        return e.total < 500
          ? `Con ${plural(e.total, "lanzamiento", "lanzamientos")} es difícil saber si el dado está trucado. La diferencia con 16.7\u00a0% podría deberse al azar.`
          : `La proporción de 3 se estabiliza cerca de 25\u00a0% y no de 16.7\u00a0%. Esa es la probabilidad de 3 en este dado trucado.`;
      }
      return `La proporción de veces que salió 3 está a ${num(dif, 1)} puntos porcentuales de la probabilidad teórica. ${e.total < 1000
        ? "Con pocos lanzamientos, la proporción varía mucho por azar." : "Con muchos lanzamientos, la diferencia suele ser muy pequeña."}`;
    },
    codigo: (e) => `lanzamientos = sample(1:6, size = ${e.total}, replace = TRUE${e.dado === "trucado"
      ? ",\n                      prob = c(0.15, 0.15, 0.25, 0.15, 0.15, 0.15)" : ""})\n\n${e.ver === "dif"
      ? "# Veces que salió 3, menos las esperadas\ndiferencia = cumsum(lanzamientos == 3) - seq_along(lanzamientos) / 6\n\nplot(diferencia, type = \"l\", log = \"x\")\nabline(h = 0, lty = 2)"
      : "# Proporción de 3 después de cada lanzamiento\nproporcion = cumsum(lanzamientos == 3) / seq_along(lanzamientos)\n\nplot(proporcion, type = \"l\", log = \"x\")\nabline(h = 1/6, lty = 2)"}`,
  };

  // Probabilidad condicional --------------------------------------------------------
  const HOGARES = 1000, PALIDO = { si: "#eebccf", no: "#cdd4fa" };
  // Lugar de cada hogar en el orden al azar, siempre el mismo
  const MEZCLA = (() => {
    const u = E.azar(2027), l = Array.from({ length: HOGARES }, (_, i) => i);
    for (let i = HOGARES - 1; i > 0; i--) { const j = Math.floor(u() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  })();
  SIMS["probabilidad-condicional"] = {
    estado: { base: 0.05, acierta: 0.9, falla: 0.1, grupo: "resultado" },
    controles: [
      { tipo: "opciones", k: "grupo", nombre: "Agrupar los hogares", ops: [["ninguno", "Sin agrupar"], ["situacion", "Situación"], ["resultado", "Resultado"]] },
      { tipo: "rango", k: "base", grupo: "Población", nombre: "Hogares en pobreza extrema", min: 0.01, max: 0.5, paso: 0.01, fmt: (v) => pct(v, 0) },
      { tipo: "rango", k: "acierta", grupo: "Cuestionario", nombre: "Hogares en pobreza extrema que identifica", min: 0.5, max: 1, paso: 0.1, fmt: (v) => pct(v, 0) },
      { tipo: "rango", k: "falla", nombre: "Otros hogares que clasifica mal", min: 0, max: 0.3, paso: 0.02, fmt: (v) => pct(v, 0) },
    ],
    // vp y fn están en pobreza extrema. vp y fp son los que el cuestionario identifica.
    calcular(e) {
      const pobres = Math.round(HOGARES * e.base), otros = HOGARES - pobres, vp = Math.round(pobres * e.acierta), fp = Math.round(otros * e.falla);
      return { pobres, otros, vp, fn: pobres - vp, fp, vn: otros - fp, identificados: vp + fp, inversa: vp / (vp + fp), directa: vp / pobres };
    },
    preparar: (e) => (e.falla ? e : { ...e, falla: 0.1 }),
    pasos: [
      { titulo: "Mil hogares", texto: (e, d) => `Cada punto es un hogar. De 1000, ${num(d.pobres)} están en pobreza extrema: ${pct(e.base, 0)}.` },
      { titulo: "Hogares en pobreza extrema", texto: (e, d) => `Un cuestionario breve identifica a ${num(d.vp)} de los ${num(d.pobres)}. Esa es la probabilidad de ser identificado si el hogar está en pobreza extrema: ${pct(d.directa)}.` },
      { titulo: "Resto de los hogares", texto: (e, d) => `El cuestionario también clasifica mal a otros hogares. De los ${num(d.otros)} restantes, clasifica mal a ${num(d.fp)}: el ${pct(d.fp / d.otros)} de un grupo ${d.otros > 2 * d.pobres ? "mucho más grande" : "que no está en pobreza extrema"}.` },
      { titulo: "Hogares identificados", texto: (e, d) => `Los mismos hogares se agrupan ahora según el resultado. El cuestionario identifica a ${num(d.identificados)}, de los cuales ${num(d.vp)} están en pobreza extrema.` },
      { titulo: "Dos probabilidades distintas", texto: (e, d) => `Los ${num(d.vp)} hogares son los mismos en los dos casos. Lo que cambia es el grupo entre el que se divide. Entre los ${num(d.pobres)} en pobreza extrema son ${pct(d.directa)}. Entre los ${num(d.identificados)} identificados son ${pct(d.inversa)}.` },
    ],
    dibujar(e, d, W, av) {
      const chico = this.compacto, filas = chico ? 25 : 20, y0 = 28;
      // Partes de cada hogar en el orden vp, fn, fp, vn y grupo al que pertenece en cada agrupación
      const partes = [["vp", C.magenta, 0, 0], ["fn", PALIDO.si, 0, 1], ["fp", C.azul, 1, 0], ["vn", PALIDO.no, 1, 1]];
      const juntas = { ninguno: null, situacion: [["vp", "fn"], ["fp", "vn"]], resultado: [["vp", "fp"], ["fn", "vn"]] };
      const ORDEN = ["vp", "fn", "fp", "vn"], inicio = { vp: 0, fn: d.vp, fp: d.pobres, vn: d.pobres + d.fp };
      const cols = HOGARES / filas + 3, celda = (W - 8) / cols, r = 0.38 * celda;
      const lugar = (modo) => {
        // Sin agrupar, las columnas ocupan el centro. Agrupados, cada grupo llena sus columnas de arriba abajo.
        if (modo === "ninguno") return { punto: (k, i) => { const j = MEZCLA[inicio[k] + i]; return [Math.floor(j / filas) + 1.5, j % filas]; }, corte: 0 };
        const [a, b] = juntas[modo], na = a.reduce((s, k) => s + d[k], 0), corte = Math.ceil(na / filas) + 2, antes = { [a[0]]: 0, [a[1]]: d[a[0]], [b[0]]: 0, [b[1]]: d[b[0]] };
        return { punto: (k, i) => { const j = antes[k] + i; return [Math.floor(j / filas) + (b.includes(k) ? corte : 0), j % filas]; }, corte };
      };
      const xy = ([c, f]) => [4 + celda * (c + 0.5), y0 + celda * (f + 0.5)];
      // En la explicación, los hogares van de un orden a otro
      const [desde, hasta, t] = av === undefined ? [e.grupo, e.grupo, 1] : av <= 1 ? ["ninguno", "ninguno", 1] : av <= 3 ? ["ninguno", "situacion", tramo(av, 1, 1.6)] : ["situacion", "resultado", tramo(av, 3, 3.8)];
      const A = lugar(desde), B = lugar(hasta);
      const marcaSi = av === undefined ? 1 : tramo(av, 1.6, 2), marcaNo = av === undefined ? 1 : tramo(av, 2, 2.6);
      let s = "";
      for (const [k, color] of partes) {
        let trazo = "";
        for (let i = 0; i < d[k]; i++) {
          const [xa, ya] = xy(A.punto(k, i)), [xb, yb] = xy(B.punto(k, i));
          trazo += `M${P(mezcla(xa, xb, t))} ${P(mezcla(ya, yb, t))}h0.01`;
        }
        // Antes de aplicar el cuestionario solo se distingue la situación del hogar
        const tono = k === "fn" ? tinte(C.magenta, color, marcaSi) : k === "vn" ? tinte(C.azul, color, 0.55 + 0.45 * marcaNo) : k === "fp" ? tinte(tinte(C.azul, PALIDO.no, 0.55), C.azul, marcaNo) : color;
        s += trazos(trazo, tono, 2 * r, 1);
      }
      const modo = t < 0.5 ? desde : hasta, donde = t < 0.5 ? A : B, ver = av === undefined ? 1 : Math.abs(2 * t - 1);
      const rotulos = { situacion: ["En pobreza extrema", "Los demás hogares"], resultado: ["Identificados", "No identificados"] }[modo];
      const nombre = (x, tx) => texto(x, 16, tx, "start", 'class="df-eje"');
      if (!rotulos) s += capa(ver, nombre(4, `${num(HOGARES)} hogares`));
      else {
        const x = Math.min(W - (chico ? 112 : 118), Math.max(modo === "situacion" ? 134 : 92, 4 + celda * donde.corte));
        s += capa(ver, nombre(4, rotulos[0]) + nombre(x, rotulos[1]));
      }
      // Cada grupo como un todo: qué parte ocupa cada situación o cada resultado
      let y = y0 + celda * filas + 26;
      const franja = (titulo, [ka, kb], [ta, tb], op) => {
        const n = d[ka] + d[kb], ca = partes[ORDEN.indexOf(ka)][1], cb = partes[ORDEN.indexOf(kb)][1], ancho = n ? (W - 8) * d[ka] / n : 0;
        const f = texto(4, y, `${titulo}: ${plural(n, "hogar", "hogares")}`, "start", 'font-weight="600"') + barra(4, y + 9, W - 8, 13, cb) + barra(4, y + 9, ancho, 13, ca) +
          texto(4, y + 40, n ? `${num(d[ka])} ${ta} (${pct(d[ka] / n)})` : "Ninguno") + texto(W - 4, y + 40, n ? `${num(d[kb])} ${tb}${W < 310 ? "" : ` (${pct(d[kb] / n)})`}` : "", "end");
        y += chico ? 66 : 68;
        return capa(op, f);
      };
      const pasoB = av === undefined ? 1 : av <= 3 ? tramo(av, 2, 2.6) : ver;
      if (modo === "situacion") {
        s += franja("En pobreza extrema", ["vp", "fn"], ["identificados", "no"], av === undefined ? 1 : av <= 3 ? marcaSi : ver) + franja("Los demás", ["fp", "vn"], ["identificados", "no"], pasoB);
      } else if (modo === "resultado") {
        s += franja("Identificados", ["vp", "fp"], ["en pobreza extrema", "no"], ver) + franja("No identificados", ["fn", "vn"], ["en pobreza extrema", "no"], ver);
      } else {
        const parte = (titulo, v, color, op) => { const f = texto(4, y, titulo, "start", 'font-weight="600"') + barra(4, y + 9, W - 8, 13, PALIDO.no) + barra(4, y + 9, (W - 8) * v / HOGARES, 13, color) + texto(4, y + 40, `${num(v)} de ${num(HOGARES)} (${pct(v / HOGARES)})`); y += chico ? 66 : 68; return capa(op, f); };
        s += parte("Hogares en pobreza extrema", d.pobres, C.magenta, ver) + parte("Hogares identificados", d.identificados, C.tinta2, av === undefined ? 1 : 0);
      }
      if (av === undefined && !chico && modo === "resultado") {
        const fin = 4 + (W - 8) * d.inversa;
        if (d.vp < d.fp && fin > 176) s += apunte(W - fin > 340 ? "esta parte está en pobreza extrema" : "en pobreza extrema", [fin + 44, y0 + celda * filas + 27], [fin - 14, y0 + celda * filas + 34], { curva: 0.1 });
      }
      return { alto: Math.ceil(y - 20), svg: s };
    },
    leyenda: [[C.magenta, "En pobreza extrema, identificado"], [PALIDO.si, "En pobreza extrema, no identificado"], [C.azul, "Otro hogar, identificado por error"], [PALIDO.no, "Otro hogar, no identificado"]],
    cifras: (e, d) => [["Identificados", num(d.identificados)], ["De ellos, en pobreza extrema", pct(d.inversa), C.magenta], ["En pobreza extrema identificados", pct(d.directa)]],
    lectura(e, d) {
      const inicio = `El cuestionario identifica a ${pct(d.directa, 0)} de los hogares en pobreza extrema. Sin embargo, `;
      if (!d.fp) return `El cuestionario no clasifica mal a ningún otro hogar, así que todos los identificados están en pobreza extrema. En cambio, ${d.fn ? `deja sin identificar a ${num(d.fn)}` : "un instrumento real no llega a ese resultado"}.`;
      return d.vp <= d.fp ? `${inicio}de los ${num(d.identificados)} identificados, ${num(d.vp)} lo están (${pct(d.inversa)}). Los hogares que no están en pobreza extrema son muchos más, y aunque se clasifica mal a una parte pequeña, de ellos provienen los otros ${num(d.fp)}.`
        : `El cuestionario identifica a ${pct(d.directa, 0)} de los hogares en pobreza extrema. De los ${num(d.identificados)} identificados, ${num(d.vp)} lo están (${pct(d.inversa)}). Esta segunda probabilidad cambia con la cantidad de hogares en pobreza extrema, aunque el cuestionario sea el mismo.`;
    },
    codigo: (e) => `hogares = 1000\npobres = hogares * ${Number(e.base.toFixed(2))}\notros = hogares - pobres\n\n# Hogares que el cuestionario identifica en cada grupo\npobres_si = pobres * ${Number(e.acierta.toFixed(1))}\notros_si = round(otros * ${Number(e.falla.toFixed(2))})\n\ntabla = matrix(c(pobres_si, pobres - pobres_si,\n                 otros_si, otros - otros_si),\n               nrow = 2, byrow = TRUE,\n               dimnames = list(c("Pobreza extrema", "Otros"),\n                               c("Identificado", "No identificado")))\ntabla\n${e.grupo === "ninguno" ? "" : e.grupo === "situacion" ? "\n# Probabilidad de ser identificado según la situación del hogar\nprop.table(tabla, margin = 1)" : "\n# Probabilidad de estar en pobreza extrema según el resultado\nprop.table(tabla, margin = 2)"}`.trimEnd(),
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
    pasos: [
      { titulo: "Forma de la distribución", texto(e) {
        const def = DIST[e.dist];
        if (!def.discreta) return "Una distribución continua admite infinitos valores. La curva es más alta en las zonas donde los valores son más frecuentes.";
        const f = def.f(e), [mn, mx] = def.dom(e);
        let k = mn;
        for (let i = mn; i <= mx; i++) if (f(i) > f(k) + 1e-12) k = i;
        return `Cada barra corresponde a un valor posible y su altura es la probabilidad de obtenerlo. La probabilidad de ${k} es ${pct(f(k))}, y ninguna otra es mayor.`;
      } },
      { titulo: "Probabilidad total", texto(e) {
        const def = DIST[e.dist], f = def.f(e), [mn, mx] = def.dom(e);
        const visible = def.discreta ? Array.from({ length: mx - mn + 1 }, (_, i) => f(mn + i)).reduce((a, b) => a + b, 0) : def.F(e)(mx) - def.F(e)(mn);
        return (def.discreta ? "Siempre se obtiene alguno de los valores posibles. Por eso las alturas de todas las barras suman 100\u00a0%."
          : "Siempre se obtiene algún valor. Por eso el área bajo toda la curva es 100\u00a0%, aunque cambie su forma.") +
          (visible < 0.995 ? ` El gráfico muestra el ${pct(visible)}: el resto corresponde a valores más alejados.` : "");
      } },
      { titulo: "Probabilidad de un rango", texto(e, d) {
        const def = DIST[e.dist], v = fmtDist(e), n = e.b - e.a + 1;
        if (!def.discreta) return e.a === e.b ? "Un solo valor no tiene área, por eso su probabilidad es 0." : `La probabilidad de un valor entre ${v(e.a)} y ${v(e.b)} es la parte del área que queda entre esos límites: ${d.p > 0.0005 ? pct(d.p) : "menos de 0.1\u00a0%"}.`;
        if (n === 1) return `La probabilidad de obtener ${v(e.a)} es la altura de su barra: ${pct(d.p)}.`;
        return `Para obtener la probabilidad de un valor de ${v(e.a)} a ${v(e.b)} se suman las alturas de ${n} barras${n <= 4 && d.p >= 0.0005 ? `: ${Array.from({ length: n }, (_, i) => pct(def.f(e)(e.a + i))).join(" + ")}` : ""}. El resultado es ${d.p > 0 && d.p < 0.0005 ? "menor que 0.1\u00a0%" : pct(d.p)}.`;
      } },
      { titulo: "Media y desviación estándar", texto: (e, d) => (!Number.isFinite(d.media) ? "Con estos grados de libertad, las colas son tan altas que la media y la desviación estándar no están definidas."
        : `La media (${num(d.media, 2)}) es el valor al que se acerca el promedio de muchas observaciones. ${Number.isFinite(d.de) ? `La franja muestra una desviación estándar (${num(d.de, 2)}) a cada lado.` : "Con estos grados de libertad, la desviación estándar no está definida."}`) },
    ],
    dibujar(e, d, W, av) {
      const p = (i) => (av === undefined ? 1 : tramo(av, i, i + 1)), guiado = av !== undefined;
      const def = DIST[e.dist], f = def.f(e), [mn, mx] = def.dom(e);
      const alto = this.compacto ? 260 : 330, x0 = 48, x1 = W - 12, y0 = 38, y1 = alto - 50;
      let tope = 0;
      if (def.discreta) for (let k = mn; k <= mx; k++) tope = Math.max(tope, f(k));
      else for (let i = 0; i <= 400; i++) tope = Math.max(tope, Math.min(def.tope || Infinity, f(mn + (mx - mn) * i / 400)));
      if (def.referencia) tope = Math.max(tope, 0.4);
      const sy = escala(0, tope * 1.06, y1, y0);
      const sx = def.discreta ? escala(mn - 0.6, mx + 0.6, x0, x1) : escala(mn, mx, x0, x1);
      let s = ejeY(sy, x0, x1, def.discreta ? "Probabilidad" : "Densidad");
      // En la explicación se sombrea primero toda la distribución y luego solo el rango elegido
      const A = guiado ? mezcla(mn - 0.5, e.a, p(2)) : e.a, B = guiado ? mezcla(mezcla(mn - 0.5, mx + 0.5, p(1)), e.b, p(2)) : e.b;
      const medida = guiado && Number.isFinite(d.media) ? tramo(av, 3, 3.5) : 0;
      const dentro = (v) => sx(Math.max(mn, Math.min(mx, v)));
      s += capa(medida, Number.isFinite(d.de) ? barra(dentro(d.media - d.de * p(3)), y0, dentro(d.media + d.de * p(3)) - dentro(d.media - d.de * p(3)), y1 - y0, C.ocre, 'fill-opacity="0.2"') : "");
      if (def.discreta) {
        const w = (sx(1) - sx(0)) * 0.78;
        for (let k = mn; k <= mx; k++) {
          const h = (y1 - sy(f(k))) * (guiado ? tramo(av, 0.6 * (k - mn) / (mx - mn), 0.6 * (k - mn) / (mx - mn) + 0.4) : 1);
          s += columna(sx(k) - w / 2, y1 - h, w, h, k >= A && k <= B ? C.magenta : C.gris);
        }
        const lista = marcas(mn, mx, Math.max(3, (x1 - x0) / 50)).filter(Number.isInteger);
        s += ejeX(sx, y1, def.eje, { lista, fmt: (v) => num(v) });
      } else {
        s += capa(1, area(f, sx, sy, A, B, C.magenta, 0.45));
        if (def.referencia) {
          s += camino(curva((x) => E.dnorm(x), sx, sy), C.tinta2, 1.5, 'stroke-dasharray="4 4"');
          s += this.compacto ? texto(x1, y0 + 22, "Punteada: normal", "end") : texto(x1, y0 + 6, "Línea punteada: normal estándar", "end");
        }
        s += camino(curva(f, sx, sy, mn, mezcla(mn, mx, guiado ? Math.max(0.002, tramo(av, 0, 0.95)) : 1), 500), C.tinta, 2) + ejeX(sx, y1, def.eje);
        s += capa(p(2), [e.a, e.b].map((v) => linea(sx(v), y1, sx(v), sy(Math.min(f(v), sy.dominio[1])), C.magenta, 1.5) + (guiado ? "" : tirador(sx(v), y1, C.magenta))).join(""));
        this.g = { sx, y1 };
      }
      if (def.discreta) this.g = null;
      const xm = medida ? dentro(d.media) : x0, der = xm > (x0 + x1) / 2;
      s += capa(medida, linea(xm, y0 - 8, xm, y1, C.tinta, 1.8, 'stroke-dasharray="4 3"') + texto(xm + (der ? -6 : 6), y0 - 2, `Media: ${num(d.media, 2)}`, der ? "end" : "start", 'font-weight="600"'));
      if (!guiado && !this.compacto) {
        // La nota va al lado que la distribución deja libre. Si la barra vecina taparía la flecha, esta llega por arriba
        const medio = (mn + mx) / 2, centro = Number.isFinite(d.media) ? d.media : medio, der = centro < medio + 0.001 * (mx - mn) && !(def.discreta && e.dist === "binomial" && centro > 0.4 * mx), a = def.discreta ? Math.ceil(e.a) : mezcla(e.a, e.b, 0.12), b = def.discreta ? Math.floor(e.b) : mezcla(e.b, e.a, 0.12), v = Math.max(mn, Math.min(mx, der ? b : a));
        const hy = sy(Math.min(sy.dominio[1], f(v))), lado = def.discreta ? 0.42 * (sx(1) - sx(0)) : 0, baja = def.discreta ? 18 : 6, tapa = def.discreta && f(v + (der ? 1 : -1)) > 0.8 * f(v), t = "la zona resaltada es la\nprobabilidad del rango";
        if (e.b > e.a && e.dist !== "uniforme" && y1 - hy > 12) s += der ? apunte(t, [x1 - 4, y0 + (def.referencia ? 44 : 22)], tapa ? [sx(v) + 2, hy - 2] : [sx(v) + lado + 2, hy + baja], { ancla: "end", curva: tapa ? 0.12 : -0.18 }) : apunte(t, [x0 + 14, y0 + 22], tapa ? [sx(v) - 2, hy - 2] : [sx(v) - lado - 2, hy + baja], { curva: tapa ? -0.12 : 0.18 });
      }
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
    preparar: (e, av) => ({ ...e, av }),
    cifras: (e, d) => [[e.av === undefined ? "Probabilidad" : e.a === e.b ? `Probabilidad de ${fmtDist(e)(e.a)}` : `Probabilidad de ${fmtDist(e)(e.a)} a ${fmtDist(e)(e.b)}`, d.p > 0.0005 || d.p === 0 ? pct(d.p) : "menos de 0.1\u00a0%", C.magenta],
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
  const alResto = (p) => (p > 0.9995 ? "a más del 99.9\u00a0%" : p < 0.0005 ? "a menos del 0.1\u00a0%" : `al ${pct(p)}`);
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
      if (e.desde !== undefined) return { z, a: e.desde, b: e.hasta, p: E.pnorm((e.hasta - e.m) / e.s) - (e.desde < e.m - 5 * e.s ? 0 : E.pnorm((e.desde - e.m) / e.s)) };
      const [a, b] = e.zona === "x" ? [-Infinity, e.x] : [e.m - e.zona * e.s, e.m + e.zona * e.s];
      return { z, a, b, p: e.zona === "x" ? E.pnorm(z) : 2 * E.pnorm(Number(e.zona)) - 1 };
    },
    // La explicación mueve los límites del área: mitad izquierda, ±1σ, ±3σ y hasta el puntaje
    preparar(e, av) {
      const { m, s } = e, lejos = m - 7 * s, [q, r, t] = [1, 2, 3].map((i) => tramo(av, i, i + 1)), k = r <= 0.5 ? mezcla(1, 2, tramo(av, 2, 2.4)) : mezcla(2, 3, tramo(av, 2.6, 3));
      const base = { ...e, zona: av < 1.001 || av > 3.001 ? "x" : "1", x: av < 1.001 ? m : e.zona === "x" ? e.x : 65 };
      if (av <= 1) return { ...base, desde: lejos, hasta: mezcla(-10, m, tramo(av, 0.35, 1)) };
      if (av <= 2) return { ...base, desde: mezcla(-10, m - s, q), hasta: m + s * q };
      if (av <= 3) return { ...base, desde: m - k * s, hasta: m + k * s };
      return { ...base, desde: t === 1 ? lejos : mezcla(m - 3 * s, Math.min(-10, m - 5.1 * s), t), hasta: mezcla(m + 3 * s, base.x, t) };
    },
    pasos: [
      { titulo: "Media", texto: (e) => `La curva es simétrica alrededor de la media, que aquí es ${e.m}. La mitad de los puntajes queda por debajo y la otra mitad, por encima.` },
      { titulo: "Desviación estándar", texto: (e, d) => `La desviación estándar (${e.s}) mide cuánto se dispersan los puntajes. El ${pct(d.p)} está a una desviación o menos de la media: entre ${num(e.m - e.s)} y ${num(e.m + e.s)}.` },
      { titulo: "Dos y tres desviaciones", texto: (e, d) => `A dos desviaciones o menos de la media está el ${pct(2 * E.pnorm(2) - 1)} de los puntajes, y a tres, el ${pct(d.p)}. Estos porcentajes son los mismos en toda distribución normal.` },
      { titulo: "Valor z", texto: (e, d) => `El valor z dice a cuántas desviaciones estándar de la media está un puntaje: (${e.x} \u2212 ${e.m}) / ${e.s} = ${num(d.z, 2)}. El área a su izquierda indica que un puntaje de ${e.x} supera ${alResto(d.p)} de los demás.` },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined;
      const alto = this.compacto ? 280 : 350, x0 = 12, x1 = W - 12, y0 = 40, y1 = alto - 76;
      const sx = escala(-10, 110, x0, x1), sy = escala(0, E.dnorm(0, 0, 4) * 1.02, y1, y0);
      // La altura se comprime para que se vean bien las curvas anchas
      const f = (x) => E.dnorm(x, e.m, e.s), tope = Math.max(f(e.m), 0.0399);
      const sv = escala(0, tope * 1.05, y1, y0);
      let s = capa(1, area(f, sx, sv, Math.max(-10, d.a), Math.min(110, d.b), C.magenta, 0.5));
      if (e.m !== 50 || e.s !== 10) {
        s += camino(curva((x) => E.dnorm(x, 50, 10), sx, sv), C.tinta2, 1.5, 'stroke-dasharray="4 4"');
        // El rótulo va al lado contrario del valor z
        const der = e.zona === "x" && e.x < 50;
        s += texto(der ? x1 : x0, 16, "Línea punteada: μ = 50, σ = 10", der ? "end" : "start");
      }
      s += camino(curva(f, sx, sv, -10, guiado ? mezcla(-10, 110, Math.max(0.002, tramo(av, 0, 0.5))) : 110), C.tinta, 2);
      s += capa(guiado ? tramo(av, 0.4, 0.7) : 1, linea(sx(e.m), y1, sx(e.m), sv(f(e.m)), C.tinta, 1, 'stroke-dasharray="3 3"'));
      s += ejeX(sx, y1, "");
      // Segundo eje: la misma escala en desviaciones estándar
      const yz = y1 + 42;
      const cada = Math.ceil(34 / (sx(e.s) - sx(0)));
      let escalaZ = "";
      for (let z = -6; z <= 6; z++) {
        const v = e.m + z * e.s;
        if (z % cada || v < -8 || v > 108) continue;
        escalaZ += linea(sx(v), yz - 12, sx(v), yz - 6, C.magenta, 1.5);
        escalaZ += texto(sx(v), yz + 8, z === 0 ? "\u03bc" : `${num(z)}\u03c3`, "middle", `fill="${C.magenta}"`);
      }
      s += capa(guiado ? mezcla(0.35, 1, tramo(av, 1, 1.6)) : 1, escalaZ);
      s += texto((x0 + x1) / 2, yz + 30, W < 440 ? "Puntaje y desviaciones estándar" : "Puntaje y distancia a la media en desviaciones estándar", "middle", 'class="df-eje" data-eje="horizontal"');
      if (guiado ? av > 3 : e.zona === "x") {
        s += capa(guiado ? tramo(av, 3.5, 4) : 1, linea(sx(e.x), y1, sx(e.x), y0 - 6, C.magenta, 2) + (guiado ? "" : tirador(sx(e.x), y1, C.magenta)) +
          texto(Math.max(34, Math.min(W - 34, sx(e.x))), y0 - 12, `z = ${num(d.z, 2)}`, "middle", 'font-weight="600"'));
      }
      this.g = { sx, y1 };
      if (!guiado && !this.compacto) {
        const enX = e.zona === "x", izq = sx(e.m - 0.9 * e.s) > 206, z = izq ? -0.75 : 0.75, t = enX ? "z es la distancia a la\nmedia en desviaciones estándar" : "la mayoría de los valores\nestá cerca de la media";
        const hacia = enX ? [sx(e.x) + (izq ? -28 : 28), y0 - 14] : [sx(e.m + z * e.s), sv(f(e.m + z * e.s))];
        if (!enX || (izq ? sx(e.x) > 250 : sx(e.x) < W - 250)) s += apunte(t, [izq ? x0 + 2 : x1 - 2, y0 + (enX ? 24 : 34)], hacia, { ancla: izq ? "start" : "end", curva: izq ? 0.15 : -0.15 });
      }
      return { alto, svg: s };
    },
    arrastre: {
      empieza: (e, g, x) => e.zona === "x" && Math.abs(x - g.sx(e.x)) < 26,
      mueve(e, g, x) { e.x = Math.round(Math.max(0, Math.min(100, g.sx.inversa(x)))); },
    },
    nota: (e) => (e.zona === "x" ? "La línea del puntaje se puede arrastrar." : ""),
    cifras: (e, d) => [[e.zona === "x" ? "Área a la izquierda" : "Área", pctLimite(d.p), C.magenta],
      ...(e.zona === "x" ? [["Valor z", num(d.z, 2)]] : [["Desde", num(d.a)], ["Hasta", num(d.b)]])],
    lectura(e, d) {
      if (e.zona !== "x") return `El ${pct(d.p)} de los puntajes está entre ${num(d.a)} y ${num(d.b)}. El porcentaje no cambia con otra media o desviación estándar.`;
      if (e.x === e.m) return "El puntaje coincide con la media: la mitad de los puntajes es menor.";
      return `Un puntaje de ${e.x} está a ${num(Math.abs(d.z), 2)} desviaciones estándar por ${d.z > 0 ? "encima" : "debajo"} de la media. Supera ${alResto(d.p)} de los puntajes.`;
    },
    codigo: (e, d) => e.zona === "x"
      ? `# Valor z\n(${e.x} - ${e.m}) / ${e.s}\n\n# Área a la izquierda de ${e.x}\npnorm(${e.x}, mean = ${e.m}, sd = ${e.s})`
      : `# Área entre ${d.a} y ${d.b}\npnorm(${d.b}, mean = ${e.m}, sd = ${e.s}) -\n  pnorm(${d.a}, mean = ${e.m}, sd = ${e.s})`,
  };

  // Las cuatro funciones de una distribución, con las alturas del capítulo ----------------------------
  const DESDE_CM = 130, HASTA_CM = 220, cm = (v, d = 0) => `${num(v, d)}\u00a0cm`;

  SIMS["funciones-probabilidad"] = {
    estado: { fn: "p", x: 180, p: 0.9, m: 175, s: 10, n: 50, semilla: 4 },
    controles: [
      { tipo: "opciones", k: "fn", grupo: "Función de R", nombre: "Resultado", ops: [["d", "Densidad"], ["p", "Probabilidad"], ["q", "Cuantil"], ["r", "Azar"]] },
      { tipo: "rango", k: "x", si: (e) => e.fn !== "q", nombre: "Altura", min: 140, max: 210, paso: 0.5, fmt: (v) => cm(v, Number.isInteger(v) ? 0 : 1) },
      { tipo: "rango", k: "p", si: (e) => e.fn === "q", nombre: "Probabilidad acumulada", min: 0.01, max: 0.99, paso: 0.01, fmt: (v) => pct(v, 0) },
      { tipo: "opciones", k: "n", si: (e) => e.fn === "r", nombre: "Número de valores", ops: [[5, "5"], [50, "50"], [500, "500"]] },
      { tipo: "acciones", si: (e) => e.fn === "r", nombre: "Generación al azar", ops: [["Generar otros valores", (e) => { e.semilla++; }]] },
      { tipo: "rango", k: "m", grupo: "Distribución normal", nombre: "Media (\u03bc)", min: 160, max: 190, paso: 1, fmt: (v) => cm(v) },
      { tipo: "rango", k: "s", nombre: "Desviación estándar (\u03c3)", min: 5, max: 15, paso: 1, fmt: (v) => cm(v) },
    ],
    calcular(e) {
      const x = e.fn === "q" ? E.qnorm(e.p, e.m, e.s) : e.x, F = (v) => E.pnorm(v, e.m, e.s), d = { x, p: e.fn === "q" ? e.p : F(x), densidad: E.dnorm(x, e.m, e.s), enMedia: E.dnorm(e.m, e.m, e.s), franja: F(x + 0.5) - F(x - 0.5) };
      if (e.fn !== "r") return d;
      const u = E.azar(e.semilla * 9176477 + 13), z = Array.from({ length: 500 }, () => E.rnorm(u)), v = z.slice(0, e.n).map((q) => e.m + e.s * q);
      return { ...d, v, hasta: v.filter((q) => q <= x).length };
    },
    // La explicación recorre la altura, de la densidad a la probabilidad acumulada, y vuelve desde el percentil 90
    preparar(e, av) {
      const base = { ...e, m: 175, s: 10, p: 0.9, semilla: 4, x: 180, n: 50 };
      if (av <= 1) return { ...base, fn: "d" };
      if (av <= 2) return { ...base, fn: "p", x: mezcla(DESDE_CM + 5, 180, tramo(av, 1, 1.8)) };
      if (av <= 3) return { ...base, fn: "p", x: mezcla(180, 200, tramo(av, 2, 2.7)) };
      return { ...base, fn: av <= 4 ? "q" : "r", n: av <= 5 ? 50 : 500 };
    },
    pasos: [
      { titulo: "Densidad: dnorm()", texto: (e, d) => `El valor de la curva en ${cm(d.x)} es ${num(d.densidad, 3)}. Es menor que en la media (${num(d.enMedia, 3)}), porque hay menos hombres con alturas cercanas a ${cm(d.x)}. La densidad no es un porcentaje de personas.` },
      { titulo: "Probabilidad acumulada: pnorm()", texto: (e, d) => `Es el área bajo la curva hasta ${cm(d.x)}: el ${pct(d.p, 2)} de los hombres mide eso o menos. En el gráfico inferior, la misma área es la altura del punto.` },
      { titulo: "Una altura mayor", texto: (e, d) => `El área acumulada aumenta a medida que se consideran alturas mayores. Hasta ${cm(d.x)} se acumula el ${pct(d.p, 2)}.` },
      { titulo: "Cuantil: qnorm()", texto: (e, d) => `Es la operación inversa, porque recibe una probabilidad y devuelve una altura. El ${pct(d.p, 0)} de los hombres mide ${cm(d.x, 2)} o menos. Es el percentil 90.` },
      { titulo: "Valores al azar: rnorm()", texto: (e, d) => `Genera alturas con esa distribución. De estas ${e.n}, ${d.hasta} miden ${cm(e.x)} o menos. Son el ${pct(d.hasta / e.n, 0)}, cerca del ${pct(d.p, 2)} que da pnorm().` },
      { titulo: "Más valores", texto: (e, d) => `Con ${e.n} valores, las barras se parecen más a la curva. El ${pct(d.hasta / e.n, 1)} mide ${cm(e.x)} o menos.` },
    ],
    dibujar(e, d, W, av) {
      const chico = this.compacto, guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), x0 = 52, x1 = W - 14, y0 = 34, y1 = chico ? 142 : 196, a0 = y1 + (chico ? 40 : 46), a1 = a0 + (chico ? 96 : 132);
      const sx = escala(DESDE_CM, HASTA_CM, x0, x1), f = (x) => E.dnorm(x, e.m, e.s), F = (x) => E.pnorm(x, e.m, e.s), tope = Math.max(0.0399, d.enMedia) * 1.12, sy = escala(0, tope, y1, y0), py = escala(0, 1, a1, a0), px = sx(d.x), azar = e.fn === "r";
      let s = ejeY(sy, x0, x1, "Densidad", { lista: Object.assign(tope > 0.085 ? [0, 0.04, 0.08] : tope > 0.065 ? [0, 0.03, 0.06] : [0, 0.02, 0.04], { decimales: 2 }) }) + ejeY(py, x0, x1, chico ? "Probabilidad acumulada" : "Probabilidad acumulada: hombres con esa altura o menos", { lista: Object.assign([0, 0.5, 1], { decimales: 0 }), fmt: (v) => pct(v, 0) });
      // Barras de los valores generados, de 5 cm
      const crece = guiado && av <= 5 ? t(4, 4.7) : 1, grupos = intervalos(d.v || [], DESDE_CM, HASTA_CM, 5);
      s += capa(azar ? 1 : 0, grupos.map((g) => { const h = Math.min(y1 - y0, (y1 - sy(g.cuenta / e.n / 5)) * crece); return columna(sx(g.desde) + 1, y1 - (azar ? h : 0), sx(5) - sx(0) - 2, azar ? h : 0, C.azul, 'fill-opacity="0.6"'); }).join(""));
      s += capa(e.fn === "p" || e.fn === "q" ? (e.fn === "q" ? t(3.5, 3.9) : 1) : 0, area(f, sx, sy, DESDE_CM, Math.max(DESDE_CM + 0.1, d.x), C.magenta, 0.42));
      s += capa(e.fn === "d" ? t(0.3, 0.8) : 0, area(f, sx, sy, d.x - 0.5, d.x + 0.5, C.magenta, 0.75));
      s += camino(curva(f, sx, sy), C.tinta, 2) + linea(x0, y1, x1, y1, C.tinta, 1);
      s += camino(curva(F, sx, py), azar ? C.tinta2 : C.tinta, 2, azar ? 'stroke-dasharray="5 4"' : 'stroke-dasharray="none"');
      // Proporción acumulada de los valores generados
      const orden = azar ? [...d.v].sort((a, b) => a - b) : [], paso = [[x0, a1]];
      orden.forEach((v, i) => { const q = Math.max(x0, Math.min(x1, sx(v))); paso.push([q, py(i / e.n)], [q, py((i + 1) / e.n)]); });
      paso.push([x1, azar ? a0 : a1]);
      s += capa(azar ? crece : 0, camino(paso, C.azul, 2.4));
      // La misma altura en los dos gráficos
      const baja = e.fn === "q" ? t(3.3, 3.7) : 1, yp = py(d.p), alto = sy(d.densidad), porFila = e.fn === "d" ? 0 : e.fn === "q" ? t(3, 3.35) : 1;
      s += capa(porFila, linea(x0, yp, mezcla(x0, px, e.fn === "q" ? porFila : 1), yp, C.magenta, 1.8, 'stroke-dasharray="5 4"') + texto(x0 + 6, d.p > 0.8 ? yp + 16 : yp - 7, pct(d.p, e.fn === "q" ? 0 : 2), "start", `font-weight="600" fill="${C.magenta}"`));
      s += capa(baja, linea(px, alto, px, a1 + 10, C.magenta, 1.8) + punto(px, alto, e.fn === "d" ? 6 : 4, C.magenta, 'stroke="#fff" stroke-width="1.5"') + punto(px, yp, e.fn === "d" ? 4 : 6, C.magenta, 'stroke="#fff" stroke-width="1.5"'));
      if (!guiado && e.fn !== "q") s += tirador(px, a1 + 10, C.magenta);
      s += capa(e.fn === "d" ? 1 : 0, texto(px + (px > x1 - 80 ? -10 : 10), alto - 8, num(d.densidad, 3), px > x1 - 80 ? "end" : "start", `font-weight="600" fill="${C.magenta}"`));
      s += ejeX(sx, a1 + 10, "Altura (cm)", { lista: Object.assign([140, 160, 180, 200, 220], { decimales: 0 }) });
      this.g = { sx, a1 };
      if (!guiado && !chico && e.fn === "p" && d.p > 0.3 && d.x < 190) s += apunte("esta área corresponde a la\naltura del punto de abajo", [x1 - 4, y0 + 22], [px - 8, sy(f(d.x) * 0.45)], { ancla: "end", curva: -0.12 });
      return { alto: a1 + 58, svg: s };
    },
    arrastre: {
      empieza: (e, g, x) => e.fn !== "q" && Math.abs(x - g.sx(e.x)) < 26,
      mueve(e, g, x) { e.x = Math.round(2 * Math.max(140, Math.min(210, g.sx.inversa(x)))) / 2; },
    },
    nota: (e) => (e.fn === "q" ? "" : "La línea de la altura se puede arrastrar."),
    leyenda: (e) => (e.fn === "r" ? [[C.azul, "Valores generados"], [C.tinta, "Distribución normal", "solid"]] : []),
    cifras: (e, d) => e.fn === "d" ? [[`Densidad en ${cm(d.x, Number.isInteger(d.x) ? 0 : 1)}`, d.densidad < 0.0005 ? "&lt; 0.001" : num(d.densidad, 3), C.magenta], ["Densidad en la media", num(d.enMedia, 3)], ["Probabilidad en 1\u00a0cm", pctLimite(d.franja, 2)]]
      : e.fn === "p" ? [["Esa altura o menos", pctLimite(d.p, 2), C.magenta], ["Más de esa altura", pctLimite(1 - d.p, 2)]]
        : e.fn === "q" ? [["Altura", cm(d.x, 2), C.magenta], ["Esa altura o menos", pct(d.p, 0)]]
          : [["Valores hasta esa altura", `${d.hasta} de ${e.n}`, C.azul], ["Porcentaje", pct(d.hasta / e.n, 1)], ["Probabilidad", pctLimite(d.p, 2), C.magenta]],
    lectura(e, d) {
      const x = cm(d.x, Number.isInteger(d.x) ? 0 : 1);
      const parte = (v) => (v < 0.00005 ? "menos del 0.01\u00a0%" : v > 0.99995 ? "más del 99.99\u00a0%" : `el ${pct(v, 2)}`);
      if (e.fn === "d") return `La densidad en ${x} es ${d.densidad < 0.0005 ? "menor que 0.001" : num(d.densidad, 3)}. No es la probabilidad de medir exactamente ${x}, que en una variable continua es 0. Entre ${num(d.x - 0.5, 1)} y ${num(d.x + 0.5, 1)}\u00a0cm está ${parte(d.franja)} de los hombres.`;
      if (e.fn === "p") return `${parte(d.p).replace(/^./, (l) => l.toUpperCase())} de los hombres mide ${x} o menos y ${parte(1 - d.p)} mide más.`;
      if (e.fn === "q") return `El ${pct(d.p, 0)} de los hombres mide ${cm(d.x, 2)} o menos. Si esa altura se usa en pnorm(), se obtiene otra vez ${num(d.p, 2)}.`;
      return `De ${e.n} valores generados, ${d.hasta} ${d.hasta === 1 ? "es" : "son"} de ${x} o menos: el ${pct(d.hasta / e.n, 1)}. La probabilidad acumulada es ${parte(d.p).replace("menos del", "menor que").replace("más del", "mayor que").replace(/^el /, "")}. ${e.n < 500 ? "Con más valores, los dos porcentajes suelen parecerse más." : "Con tantos valores, la diferencia suele ser pequeña."}`;
    },
    codigo(e) {
      const r = `mean = ${e.m}, sd = ${e.s}`;
      if (e.fn === "d") return `# Densidad en ${e.x} cm\ndnorm(${e.x}, ${r})\n\n# Probabilidad de medir entre ${e.x - 0.5} y ${e.x + 0.5} cm\npnorm(${e.x + 0.5}, ${r}) -\n  pnorm(${e.x - 0.5}, ${r})`;
      if (e.fn === "p") return `# Probabilidad de medir ${e.x} cm o menos\npnorm(${e.x}, ${r})\n\n# Probabilidad de medir más\npnorm(${e.x}, ${r}, lower.tail = FALSE)`;
      if (e.fn === "q") return `# Altura con una probabilidad acumulada de ${Number(e.p.toFixed(2))}\naltura = qnorm(${Number(e.p.toFixed(2))}, ${r})\naltura\n\n# La operación inversa\npnorm(altura, ${r})`;
      return `# ${e.n} alturas al azar\nalturas = rnorm(${e.n}, ${r})\n\n# Proporción que mide ${e.x} cm o menos\nmean(alturas <= ${e.x})\npnorm(${e.x}, ${r})`;
    },
    pie: "Alturas de los hombres adultos de una región, con distribución normal, como en el ejemplo del capítulo 5.",
  };

  // Comparación con valores z -------------------------------------------------------------------------------------
  const NOTA = { min: 0, max: 20, paso: 0.5 }, enNota = (v) => num(v, v % 1 ? 1 : 0), CURSOS = ["Matemática", "Lectura"];
  // Los extremos no se redondean a 0 ni a 100 %
  const parteZ = (p, corto) => (p < 0.0005 ? `${corto ? "&lt;" : "menos del"} 0.1\u00a0%` : p > 0.9995 ? `${corto ? "&gt;" : "más del"} 99.9\u00a0%` : `${corto ? "" : "el "}${pct(p)}`), alCurso = (p) => `a ${parteZ(p)}`.replace("a el ", "al ");
  SIMS["valor-z"] = {
    estado: { a: 15, ma: 12, sa: 2, b: 16, mb: 14, sb: 3 },
    controles: CURSOS.flatMap((curso, i) => { const q = "ab"[i]; return [
      { tipo: "rango", k: q, grupo: curso, nombre: "Nota del estudiante", completo: `Nota del estudiante, ${curso}`, ...NOTA, fmt: enNota },
      { tipo: "rango", k: `m${q}`, nombre: "Media del curso (\u03bc)", completo: `Media del curso (\u03bc), ${curso}`, min: 8, max: 17, paso: 0.5, fmt: enNota },
      { tipo: "rango", k: `s${q}`, nombre: "Desviación estándar (\u03c3)", completo: `Desviación estándar (\u03c3), ${curso}`, min: 1, max: 4, paso: 0.5, fmt: enNota }]; }),
    calcular(e) {
      const uno = (x, m, s) => ({ x, m, s, z: (x - m) / s, p: E.pnorm((x - m) / s) });
      return { q: [uno(e.a, e.ma, e.sa), uno(e.b, e.mb, e.sb)] };
    },
    preparar: () => ({ a: 15, ma: 12, sa: 2, b: 16, mb: 14, sb: 3 }),
    pasos: [
      { titulo: "Dos notas", texto: "Un estudiante obtuvo 15 en Matemática y 16 en Lectura. Cada curva muestra las notas de todo el curso, que no se distribuyen igual." },
      { titulo: "Distancia a la media", texto: "La nota de Matemática está 3 puntos por encima de la media de su curso y la de Lectura, 2 puntos." },
      { titulo: "Valor z", texto: "La distancia se divide entre la desviación estándar. En Matemática, 3 / 2 = 1.50. En Lectura, 2 / 3 = 0.67." },
      { titulo: "Escala común", texto: "Las dos notas se pueden comparar en desviaciones estándar. La de Matemática está más lejos de la media de su curso, aunque la nota sea menor." },
      { titulo: "Posición en el curso", texto: (e, d) => `El área a la izquierda indica a qué parte del curso supera cada nota: ${pct(d.q[0].p)} en Matemática y ${pct(d.q[1].p)} en Lectura.` },
    ],
    dibujar(e, d, W, av) {
      const p = (i) => (av === undefined ? 1 : tramo(av, i, i + 0.8)), chico = this.compacto, aire = chico ? 18 : 36, w = (W - aire) / 2 - 8, y0 = chico ? 46 : 54, y1 = y0 + (chico ? 74 : 104), COLOR = [C.azul, C.ocre];
      const yz0 = y1 + (chico ? 104 : 122), yz1 = yz0 + (chico ? 88 : 112), sz = escala(-4.2, 4.2, 12, W - 12), syz = escala(0, E.dnorm(0) * 1.05, yz1, yz0), enZ = (z) => Math.max(-4.1, Math.min(4.1, z));
      let s = "", abajo = "";
      d.q.forEach((q, i) => {
        const x0 = 8 + i * (w + aire), sx = escala(0, 20, x0, x0 + w), f = (x) => E.dnorm(x, q.m, q.s), sy = escala(0, f(q.m) * 1.05, y1, y0), xq = sx(q.x), xm = sx(q.m), xz = sz(enZ(q.z)), yf = (y0 + y1) / 2 + (chico ? 10 : 14), der = q.x >= q.m;
        s += texto(x0, 14, CURSOS[i], "start", 'font-weight="600"') + texto(x0 + w, 14, W < 340 ? enNota(q.x) : `Nota: ${enNota(q.x)}`, "end", 'font-weight="600"') +
          capa(p(4), area(f, sx, sy, 0, q.x, COLOR[i], 0.45)) + camino(curva(f, sx, sy), C.tinta2, 2) + ejeX(sx, y1, "", { lista: Object.assign(W < 310 ? [0, 5, 10, 15] : [0, 5, 10, 15, 20], { decimales: 0 }) }) +
          linea(xm, y1, xm, y0 - 2, C.tinta, 1.3, 'stroke-dasharray="3 4"') + texto(xm, y0 - 8, `Media: ${enNota(q.m)}`, "middle", 'style="font-size:12px"') + linea(xq, y1, xq, y0 + 8, COLOR[i], 2.6);
        // La distancia entre la nota y la media, y el valor z
        const punta = Math.abs(xq - xm) > 9 ? `<path d="M${P(xq - (der ? 7 : -7))} ${P(yf - 4)}L${P(xq - (der ? 1.5 : -1.5))} ${P(yf)}L${P(xq - (der ? 7 : -7))} ${P(yf + 4)}" fill="none" stroke="${C.tinta}" stroke-width="1.8"/>` : "";
        s += capa(p(1), linea(xm, yf, xq, yf, C.tinta, 1.8) + punta);
        s += capa(p(2), texto(x0 + w / 2, y1 + (chico ? 40 : 42), `(${enNota(q.x)} \u2212 ${enNota(q.m)}) / ${enNota(q.s)} = ${num(q.z, 2)}`, "middle", `style="font-weight:600${W < 340 ? ";font-size:12px" : ""}"`));
        const medio = (y1 + yz0) / 2 + (chico ? 12 : 14), inicio = x0 + w / 2, ya = y1 + (chico ? 47 : 50), alto = syz(E.dnorm(enZ(q.z)));
        abajo += capa(p(3), `<path d="M${P(inicio)} ${P(ya)}C${P(inicio)} ${P(medio + 14)} ${P(xz)} ${P(medio)} ${P(xz)} ${P(yz0 - 8)}V${P(yz1)}" fill="none" stroke="${COLOR[i]}" stroke-width="2.2"/>` + punto(xz, yz1, 6.5, COLOR[i], 'stroke="#fff" stroke-width="2"'));
      });
      const eje = Object.assign([-4, -3, -2, -1, 0, 1, 2, 3, 4], { decimales: 0 });
      s += capa(p(3), area((x) => E.dnorm(x), sz, syz, -4.2, 4.2, C.gris, 0.22) + camino(curva((x) => E.dnorm(x), sz, syz), C.tinta2, 2) + ejeX(sz, yz1, W < 340 ? "Valor z" : "Valor z (desviaciones estándar respecto de la media)", { lista: eje }));
      s += abajo;
      const mayor = d.q[0].z > d.q[1].z ? 0 : 1, zm = d.q[mayor].z;
      if (av === undefined && W > 560 && Math.abs(d.q[0].z - d.q[1].z) > 0.2 && zm > 0.2 && zm < 1.9) s += apunte("la mejor posición\nen su curso", [sz(4.1), yz0 + 34], [sz(zm) + 11, yz1 - 9], { ancla: "end", curva: -0.2 });
      return { alto: yz1 + 44, svg: s };
    },
    leyenda: [[C.azul, "Matemática"], [C.ocre, "Lectura"]],
    cifras: (e, d) => [["<i>z</i> en Matemática", num(d.q[0].z, 2), C.azul], ["<i>z</i> en Lectura", num(d.q[1].z, 2), C.ocre], ["Supera en Matemática", parteZ(d.q[0].p, true)], ["Supera en Lectura", parteZ(d.q[1].p, true)]],
    lectura(e, d) {
      const [m, l] = d.q, igual = Math.abs(m.z - l.z) < 0.005, [i, j] = m.z > l.z ? [0, 1] : [1, 0], nombre = ["Matemática", "Lectura"];
      if (igual) return `Las dos notas tienen el mismo valor z, ${num(m.z, 2)}. Cada una supera ${alCurso(m.p)} de su curso.`;
      const inicio = d.q[i].x < d.q[j].x ? `La nota de ${nombre[j]} es más alta, pero la de ${nombre[i]} tiene una mejor posición en su curso.` : `La nota de ${nombre[i]} tiene una mejor posición en su curso.`;
      return `${inicio} Su valor z es ${num(d.q[i].z, 2)}, frente a ${num(d.q[j].z, 2)}. Supera ${alCurso(d.q[i].p)} de su curso y la de ${nombre[j]}, ${alCurso(d.q[j].p)}.`;
    },
    codigo: (e) => `# Valor z de cada nota: (nota - media) / desviación estándar\nz_matematica = (${e.a} - ${e.ma}) / ${e.sa}\nz_lectura = (${e.b} - ${e.mb}) / ${e.sb}\nz_matematica\nz_lectura\n\n# Parte del curso con una nota menor\npnorm(z_matematica)\npnorm(z_lectura)`,
    pie: "Los datos son de ejemplo. Los porcentajes suponen que las notas de cada curso siguen una distribución normal.",
  };
})();
