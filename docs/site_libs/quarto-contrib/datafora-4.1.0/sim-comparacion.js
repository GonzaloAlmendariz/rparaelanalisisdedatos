// Datáfora interactiva: simulaciones del capítulo 7 (comparación de grupos)
(function () {
  "use strict";
  const { E, C, P, SIMS, num, pct, numCero, valorP, plural, escala, marcas, linea, punto, barra, columna, texto, camino, curva, area,
    ejeX, ejeY, tirador, tramo, mezcla, capa, trazos, quieta, tinte, intervalos, apunte } = window.Datafora;

  const D = window.DataforaDatos;

  // Comparación de dos medias ------------------------------------------------------------------------
  // Las primeras 100 personas de cada grupo son siempre las mismas, sin importar cuántas se agreguen después
  const TOPE_GRUPO = 500;
  const RUIDO = (() => {
    const u = E.azar(77), base = [0, 1].map(() => Array.from({ length: 100 }, () => E.rnorm(u)));
    return base.map((z) => z.concat(Array.from({ length: TOPE_GRUPO - 100 }, () => E.rnorm(u))));
  })();
  const DISPERSO = (() => { const u = E.azar(5); return Array.from({ length: 2 * TOPE_GRUPO }, () => u() - 0.5); })();
  const EFECTO = (e) => e.ver === "efecto", REPITE = (e) => e.ver === "repetir";
  // Valor p de 1000 estudios con la misma diferencia en la población. En vez de generar a cada persona se genera la
  // diferencia de medias y la varianza combinada, que siguen una normal y una chi-cuadrado (aproximación de Wilson y Hilferty).
  const REPETIDOS = 1000, FRANJAS = 20;
  function repetir(e, n) {
    const u = E.azar(e.semilla * 67867967 + 11), gl = 2 * n - 2, centro = e.dif / (e.de * Math.sqrt(2 / n)), k = 2 / (9 * gl), bordes = Array.from({ length: FRANJAS - 1 }, (_, i) => E.qt(1 - (i + 1) / FRANJAS / 2, gl));
    const franjas = Array(FRANJAS).fill(0), primeros = [];
    for (let i = 0; i < REPETIDOS; i++) {
      const z = E.rnorm(u), c = E.rnorm(u), t = Math.abs((centro + z) / Math.sqrt((1 - k + c * Math.sqrt(k)) ** 3));
      let b = 0;
      while (b < FRANJAS - 1 && t < bordes[b]) b++;
      franjas[b]++;
      if (i < 3) primeros.push(2 * E.pt(-t, gl));
    }
    return { franjas, primeros, rechazan: franjas[0] };
  }
  SIMS["comparar-medias"] = {
    estado: { dif: 1.5, de: 3, n: 20, ver: "azar", semilla: 1 },
    controles: [
      { tipo: "rango", k: "dif", nombre: "Diferencia entre las medias (horas)", min: 0, max: 5, paso: 0.1, fmt: (v) => num(v, 1) },
      { tipo: "rango", k: "de", nombre: "Desviación estándar de cada grupo", min: 1, max: 5, paso: 0.1, fmt: (v) => num(v, 1) },
      { tipo: "rango", k: "n", nombre: "Personas por grupo (<i>n</i>)", min: 5, max: TOPE_GRUPO, paso: 5 },
      { tipo: "lista", k: "ver", nombre: "Gráfico inferior", grupos: [[null, [["azar", "Prueba t"], ["efecto", "Tamaño del efecto"], ["repetir", "Valor p de estudios repetidos"]]]] },
      { tipo: "acciones", ops: [["Generar otros 1000 estudios", (e) => { e.semilla++; }]], si: REPITE },
      { tipo: "acciones", ops: [["Usar datos del capítulo", (e, a) => a.llevar({ dif: 3.6, de: 2.4, n: 100 })]] },
    ],
    calcular(e) {
      // Las muestras tienen exactamente la media y la desviación elegidas
      const n = Math.round(e.n), [zm, zh] = RUIDO.map((r) => E.estandarizar(r.slice(0, n)));
      const mujeres = zm.map((z) => 12 + e.de * z), hombres = zh.map((z) => 12 + e.dif + e.de * z);
      return { n, mujeres, hombres, ...E.pruebaT(hombres, mujeres), critico: E.qt(0.975, 2 * n - 2),
        // Diferencia en desviaciones estándar, y probabilidad de que un hombre al azar supere a una mujer al azar
        cohen: e.dif / e.de, supera: E.pnorm(e.dif / e.de / Math.SQRT2), ...(REPITE(e) ? repetir(e, n) : {}) };
    },
    preparar: (e, av) => ({ ...e, dif: e.dif || 1.5, ver: av > 6 ? "repetir" : av > 5 ? "efecto" : "azar", semilla: 1 }),
    pasos: [
      { titulo: "Dos grupos", texto: (e, d) => `Cada punto es una persona y su posición indica las horas de ocio por semana. Hay ${d.n} mujeres y ${d.n} hombres.` },
      { titulo: "Diferencia observada", texto: (e) => `La media de los hombres supera a la de las mujeres en ${num(e.dif, 1)} horas. La prueba evalúa si una diferencia de ese tamaño podría deberse al azar del muestreo.` },
      { titulo: "Hipótesis nula", texto: (e, d) => `Si en la población no hubiera diferencia, muestras como estas darían diferencias alrededor de 0. El error estándar (${num(d.ee, 2)} horas) mide cuánto varían esas diferencias. Aumenta con la dispersión de los datos y disminuye con más personas.` },
      { titulo: "Comparación", texto: (e, d) => `La diferencia observada está a ${num(d.t, 2)} errores estándar de 0. Ese es el estadístico <i>t</i>.` },
      { titulo: "Decisión", texto: (e, d) => `Con un \u03b1 de 5\u00a0%, se rechaza H\u2080 si <i>t</i> pasa de ${num(d.critico, 2)} en cualquier sentido. Aquí ${d.p <= 0.05 ? "se rechaza" : "no se rechaza"}.` },
      { titulo: "Tamaño del efecto", texto: (e, d) => `El valor p depende también de cuántas personas hay. Para evaluar si la diferencia es grande o pequeña, se compara con la dispersión de los grupos: ${num(e.dif, 1)} horas son ${num(d.cohen, 2)} desviaciones estándar.` },
      { titulo: "Repetición del estudio", texto: (e, d) => `Se supone ahora que en la población la diferencia es de ${num(e.dif, 1)} horas y que el estudio se repite 1000 veces con otras personas. Los valores p son muy distintos entre sí, y ${num(d.rechazan)} estudios rechazan H\u2080. Por eso un solo valor p no resume toda la evidencia.` },
    ],
    dibujar(e, d, W, av) {
      const p = (i) => (av === undefined ? 1 : tramo(av, i, i + 1));
      const chico = this.compacto, x0 = 12, x1 = W - 12, sx = escala(0, 28, x0, x1), alto = chico ? 44 : 58, riel = alto / 2 - 6;
      let s = "";
      [["Mujeres", d.mujeres, 12, C.azul], ["Hombres", d.hombres, 12 + e.dif, C.petroleo]].forEach(([nombre, v, m, color], g) => {
        const y = (chico ? 40 : 48) + g * (alto + (chico ? 18 : 22));
        s += texto(2, y - alto / 2 - 2, `${nombre}<tspan font-weight="400" dx="8" opacity="${P(p(1))}">Media: ${num(m, 1)}</tspan>`, "start", 'font-weight="600"') + linea(x0, y + alto / 2 - 6, x1, y + alto / 2 - 6, C.suave);
        // Con más de 100 personas, los puntos se dibujan juntos en pocas piezas
        const lugar = (i) => y + DISPERSO[i < 100 ? i + 100 * g : i + 100 + (TOPE_GRUPO - 100) * g] * (alto - 22), dentro = (x) => x > 0 && x < 28;
        s += capa(p(0), d.n <= 100 ? v.map((x, i) => (dentro(x) ? punto(sx(x), lugar(i), 3.8, color, 'fill-opacity="0.55" stroke="#fff" stroke-width="0.6"') : "")).join("")
          : [0, 1, 2, 3, 4, 5].map((k) => trazos(v.map((x, i) => (i % 6 === k && dentro(x) ? `M${P(sx(x))} ${P(lugar(i))}h0.01` : "")).join(""), color, 5.2, 0.5)).join(""));
        s += capa(p(1), linea(sx(m), y - riel, sx(m), y + riel, C.tinta, 3.5, 'stroke-linecap="round"'));
      });
      const yd = chico ? 130 : 165;
      s += capa(p(1), (chico ? [[40 + riel, 64], [84, yd]] : [[48 + riel, yd]]).map(([a, b]) => linea(sx(12), a, sx(12), b, C.tinta, 1.2, 'stroke-dasharray="3 4"')).join("") + linea(sx(12), yd, sx(12 + e.dif), yd, C.magenta, 4));
      s += ejeX(sx, yd + 6, "Horas de ocio por semana");
      // Diferencias que daría el azar, con la misma escala de horas
      const y0 = yd + (chico ? 88 : 90), y1 = y0 + (chico ? 80 : 116), mitad = 14, s2 = escala(-mitad, mitad, x0, x1), gl = 2 * d.n - 2;
      const f = (x) => E.dt(x / d.ee, gl), sy = escala(0, f(0) * 1.05, y1, y0), c = d.critico * d.ee;
      if (REPITE(e)) {
        const ver = av === undefined ? 1 : tramo(av, 6, 6.9), sp = escala(0, 1, x0, x1), tope = Math.max(100, ...d.franjas), sc = escala(0, tope * 1.08, y1, y0 + 6), w = sp(1 / FRANJAS) - sp(0) - 2;
        s += texto(2, y0 - 10, chico ? "Valor p de 1000 estudios" : `Valor p de 1000 estudios, si en la población la diferencia es de ${num(e.dif, 1)} horas`, "start", 'class="df-eje"');
        s += d.franjas.map((c, i) => columna(sp(i / FRANJAS) + 1, mezcla(y1, sc(c), ver), w, (y1 - sc(c)) * ver, i ? C.gris : C.magenta, 'fill-opacity="0.85"')).join("");
        s += capa(ver, texto(sp(1 / FRANJAS) + 6, Math.min(y1 - 12, Math.max(sc(d.franjas[0]) + 12, y0 + 14)) - (d.franjas[0] < Math.max(...d.franjas.slice(1, 8)) + 0.25 * tope ? 24 : 0), `${num(d.franjas[0])} estudios con p \u2264 0.05`, "start", 'font-weight="600"'));
        s += ejeX(sp, y1, "Valor p", { lista: [0, 0.2, 0.4, 0.6, 0.8, 1], fmt: (v) => num(v, 1) });
        return { alto: y1 + 46, svg: s };
      }
      if (EFECTO(e)) {
        // Las dos distribuciones estimadas, en la misma escala de horas que los puntos
        const ver = av === undefined ? 1 : tramo(av, 5, 5.6), g = (m) => (x) => E.dnorm(x, m, e.de), sg = escala(0, E.dnorm(0, 0, e.de) * 1.3, y1, y0), m = 12, h = 12 + e.dif, techo = sg(E.dnorm(0, 0, e.de)), fin = av === undefined ? 1 : tramo(av, 5.6, 6);
        s += texto(2, y0 - 10, "Distribución de las horas en cada grupo", "start", 'class="df-eje"');
        s += capa(ver, area(g(m), sx, sg, 0, 28, C.azul, 0.28) + area(g(h), sx, sg, 0, 28, C.petroleo, 0.28) + camino(curva(g(m), sx, sg, 0, 28, 300), C.azul, 2.2) + camino(curva(g(h), sx, sg, 0, 28, 300), C.petroleo, 2.2) +
          linea(sx(m), y1, sx(m), techo, C.azul, 1.6, 'stroke-dasharray="4 4"') + linea(sx(h), y1, sx(h), techo, C.petroleo, 1.6, 'stroke-dasharray="4 4"'));
        s += ejeX(sx, y1, "Horas de ocio por semana");
        s += capa(fin, linea(sx(m), techo - 8, sx(h), techo - 8, C.magenta, 4) + texto(chico ? sx(m) - 8 : sx(h) + 10, techo - 3, `${num(d.cohen, 2)} ${chico ? "desv. estándar" : "desviaciones estándar"}`, chico ? "end" : "start", 'font-weight="600"'));
        return { alto: y1 + 46, svg: s };
      }
      s += texto(2, y0 - 10, "Diferencias si H\u2080 es cierta", "start", 'class="df-eje"');
      s += capa(p(2), area(f, s2, sy, -mitad, mitad, C.gris, 0.45) + camino(curva(f, s2, sy, -mitad, mitad, 500), C.tinta2, 2));
      s += capa(p(4), area(f, s2, sy, c, mitad, C.magenta, 0.75) + area(f, s2, sy, -mitad, -c, C.magenta, 0.75) +
        linea(s2(c), y1, s2(c), y1 - 34, C.magenta, 1.5) + linea(s2(-c), y1, s2(-c), y1 - 34, C.magenta, 1.5));
      s += ejeX(s2, y1, "Diferencia de medias (horas)");
      s += capa(p(3), linea(s2(e.dif), y1, s2(e.dif), y0 - 4, C.tinta, 2) + punto(s2(e.dif), y1, 5, C.tinta) +
        texto(s2(e.dif) + 8, y0 + 6, `Observada: ${num(e.dif, 1)}`, "start", 'font-weight="600"'));
      const usual = chico ? "diferencias\npor azar" : "diferencias esperadas\nsi H0 es cierta";
      if (av === undefined && s2(-1.9 * d.ee) > (chico ? 112 : 206)) s += apunte(usual, [4, y0 + (chico ? 16 : 22)], [s2(-0.75 * d.ee), sy(f(0.75 * d.ee))], { curva: -0.2 });
      return { alto: y1 + 46, svg: s };
    },
    leyenda: (e) => (REPITE(e) ? [[C.magenta, "Se rechaza H\u2080 (\u03b1 = 5\u00a0%)"], [C.gris, "No se rechaza H\u2080"]] : EFECTO(e) ? [[C.azul, "Mujeres"], [C.petroleo, "Hombres"], [C.magenta, "Diferencia entre las medias"]] : [[C.gris, "Diferencias si H\u2080 es cierta"], [C.magenta, "Zona de rechazo (\u03b1 = 5\u00a0%)", "", 1]]),
    cifras: (e, d) => (REPITE(e) ? [["Diferencia", num(e.dif, 1)], ["Desviación estándar", num(e.de, 1)], ["Rechazan H\u2080", `${num(d.rechazan)} de ${num(REPETIDOS)}`, C.magenta]]
      : EFECTO(e) ? [["Diferencia", num(e.dif, 1)], ["Desviación estándar", num(e.de, 1)], ["<i>d</i> de Cohen", num(d.cohen, 2), C.magenta], ["Valor p", valorP(d.p)]]
      : [["Diferencia", num(e.dif, 1)], ["Error estándar", num(d.ee, 2)], ["Estadístico <i>t</i>", num(d.t, 2)], ["Valor p", valorP(d.p), C.magenta]]),
    lectura(e, d) {
      if (REPITE(e)) {
        if (e.dif === 0) return `Sin una diferencia en la población, todos los valores p son igual de frecuentes y cada barra reúne cerca de 50 estudios. De los 1000, ${num(d.rechazan)} rechazan H\u2080, y todos esos rechazos son errores tipo I.`;
        return `Los 1000 estudios se hacen en la misma población, con ${d.n} personas por grupo, y ${num(d.rechazan)} detectan la diferencia. El valor p cambia con las personas de cada muestra. En los tres primeros estudios es ${d.primeros.every((p) => p < 0.001) ? "menor que 0.001" : d.primeros.map((p) => (p < 0.001 ? "menor que 0.001" : num(p, 3))).join(", ").replace(/, ([^,]*)$/, " y $1")}.`;
      }
      if (EFECTO(e)) {
        if (e.dif === 0) return "Las dos muestras tienen la misma media: la diferencia es de 0 desviaciones estándar.";
        const casos = Math.round(100 * d.supera);
        return `La diferencia equivale a ${num(d.cohen, 2)} desviaciones estándar, una medida que se llama <i>d</i> de Cohen y que no depende del número de personas. Si se eligen al azar un hombre y una mujer, él tiene más horas de ocio en ${casos} de cada 100 casos. Sin una diferencia serían 50.${d.p <= 0.05 && d.cohen < 0.3 ? " Es una diferencia pequeña, aunque el valor p la señale como significativa." : ""}`;
      }
      const ic = `El intervalo de confianza de 95\u00a0% para la diferencia va de ${numCero(d.desde)} a ${numCero(d.hasta)} horas`;
      if (e.dif === 0) return `Las dos muestras tienen la misma media, así que el valor p es 1. ${ic} e incluye el 0.`;
      return d.p <= 0.05 ? `Se rechaza H\u2080, porque una diferencia de este tamaño sería poco frecuente si en la población no hubiera ninguna. ${ic} y no incluye el 0.`
        : `No se rechaza H\u2080, porque el azar del muestreo puede producir una diferencia como esta. ${ic} e incluye el 0.`;
    },
    codigo: (e, d) => REPITE(e) ? `# Mil estudios en una población con la misma diferencia\nvalores_p = replicate(1000, {\n  mujeres = rnorm(${d.n}, mean = 12, sd = ${num(e.de, 1)})\n  hombres = rnorm(${d.n}, mean = ${num(12 + e.dif, 1)}, sd = ${num(e.de, 1)})\n  t.test(hombres, mujeres)$p.value\n})\n\nhist(valores_p, breaks = seq(0, 1, by = 0.05))\nmean(valores_p <= 0.05)` : `# Dos muestras con la media y la desviación elegidas\nz1 = scale(rnorm(${d.n}))[, 1]\nz2 = scale(rnorm(${d.n}))[, 1]\nmujeres = 12 + ${num(e.de, 1)} * z1\nhombres = ${num(12 + e.dif, 1)} + ${num(e.de, 1)} * z2\n\n${EFECTO(e) ? "# d de Cohen: la diferencia dividida entre la desviación estándar combinada\nde = sqrt((var(hombres) + var(mujeres)) / 2)\nd = (mean(hombres) - mean(mujeres)) / de\nd\n\n# Probabilidad de que un hombre elegido al azar tenga más horas que una mujer\npnorm(d / sqrt(2))" : "t.test(hombres, mujeres)"}`,
    pie: "Los datos son simulados. El botón Usar datos del capítulo usa la diferencia, la dispersión y el tamaño de datos/horas_ocio.csv.",
  };

  // Tamaño del efecto en muchos estudios -----------------------------------------------------------
  // Cada estudio compara las horas de ocio de dos grupos del mismo tamaño. La desviación estándar es de 3 horas.
  const MIL = 1000, DE_OCIO = 3, ANCHO_CLASE = 0.25, LIM_DIF = [-5, 7], horas = (v) => `${num(v, 1)} ${num(v, 1) === "1.0" ? "hora" : "horas"}`;
  SIMS["efecto-estudios"] = {
    estado: { ver: "todos", n: 20, dif: 1, semilla: 4 },
    controles: [
      { tipo: "opciones", k: "ver", grupo: "Resultados", nombre: "Estudios que se informan", ops: [["todos", "Todos"], ["sig", "Significativos"]] },
      { tipo: "rango", k: "n", grupo: "Diseño", nombre: "Personas por grupo", min: 10, max: 200, paso: 10, fmt: (v) => num(v) },
      { tipo: "rango", k: "dif", grupo: "Población", nombre: "Diferencia real (horas)", min: 0, max: 2, paso: 0.25, fmt: (v) => num(v, 2) },
      { tipo: "acciones", ops: [["Simular otros mil estudios", (e) => { e.semilla++; }]] },
    ],
    calcular(e) {
      const clave = `${e.n}|${e.semilla}`, gl = 2 * e.n - 2;
      if (!this.memoria || this.memoria.clave !== clave) {
        const u = E.azar(e.semilla * 32452843 + e.n), error = [], s = [];
        for (let i = 0; i < MIL; i++) {
          error.push(DE_OCIO * Math.sqrt(2 / e.n) * E.rnorm(u));
          let q = 0; for (let k = 0; k < gl; k++) q += E.rnorm(u) ** 2;
          s.push(DE_OCIO * Math.sqrt(q / gl));
        }
        this.memoria = { clave, error, s };
      }
      const { error, s } = this.memoria, t = E.qt(0.975, gl), dif = error.map((v) => v + e.dif), sig = dif.map((v, i) => Math.abs(v) > t * s[i] * Math.sqrt(2 / e.n));
      const elegidas = dif.filter((_, i) => sig[i]), cuantos = elegidas.length, promedio = E.media(dif), promedioSig = cuantos ? E.media(elegidas) : NaN;
      const clases = Array.from({ length: Math.round((LIM_DIF[1] - LIM_DIF[0]) / ANCHO_CLASE) }, () => [0, 0]);
      dif.forEach((v, i) => { clases[Math.max(0, Math.min(clases.length - 1, Math.floor((v - LIM_DIF[0]) / ANCHO_CLASE)))][sig[i] ? 1 : 0]++; });
      const primero = sig.findIndex((v, i) => v && dif[i] > 0);
      return { t, s, dif, sig, cuantos, promedio, promedioSig, veces: promedioSig / e.dif, contrarios: elegidas.filter((v) => v < 0).length, clases, primero: primero < 0 ? 0 : primero };
    },
    preparar: (e, av) => ({ dif: 1, semilla: 4, n: av <= 4 ? 20 : 150, ver: av <= 2 ? "todos" : "sig" }),
    pasos: [
      { titulo: "Un estudio pequeño", texto: (e, d) => `Los hombres tienen en promedio 1 hora más de ocio que las mujeres en la población. Un estudio con ${e.n} personas por grupo obtiene ${horas(d.dif[d.primero])} de diferencia, con un valor p menor que 0.05.` },
      { titulo: "Mil estudios iguales", texto: (e, d) => `Se repite el estudio mil veces, con otras personas. Las diferencias varían mucho, pero su promedio, ${horas(d.promedio)}, coincide con la diferencia real.` },
      { titulo: "Resultados significativos", texto: (e, d) => `De los mil estudios, ${num(d.cuantos)} obtienen un valor p menor que 0.05. Con tan pocas personas, la diferencia en la muestra debe ser de casi 2 horas o más para llegar a ese resultado.` },
      { titulo: "Promedio de los significativos", texto: (e, d) => `Si solo se informaran esos estudios, la diferencia promedio sería de ${horas(d.promedioSig)}, ${num(d.veces, 1)} veces la real. Una revisión basada en ellos sobrestimaría la diferencia entre los grupos.` },
      { titulo: "Estudios más grandes", texto: (e, d) => `Con ${e.n} personas por grupo, ${num(d.cuantos)} estudios son significativos y su promedio es ${horas(d.promedioSig)}. Está mucho más cerca de la diferencia real.` },
    ],
    dibujar(e, d, W, av) {
      const chico = this.compacto, guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), x0 = 8, x1 = W - 8, y0 = chico ? 64 : 70, y1 = y0 + (chico ? 170 : 220), solo = e.ver === "sig";
      const sx = escala(...LIM_DIF, x0, x1), maximo = Math.max(...d.clases.map(([a, b]) => a + b)), sy = escala(0, maximo, y1, y0), cx = (i) => sx(LIM_DIF[0] + i * ANCHO_CLASE), w = cx(1) - cx(0) - 1.2;
      const crece = t(1, 1.7), clara = guiado ? 1 - 0.75 * t(2, 2.6) : solo ? 0.25 : 1, tono = guiado ? t(2, 2.6) : 1;
      let s = d.clases.map(([a, b], i) => {
        const hb = (y1 - sy(b)) * crece, ha = (y1 - sy(a)) * crece;
        return columna(cx(i) + 0.6, y1 - hb, w, hb, tinte(C.gris, C.magenta, tono)) + `<g opacity="${clara.toFixed(3)}">${barra(cx(i) + 0.6, y1 - hb - ha, w, ha, C.gris)}</g>`;
      }).join("");
      s += ejeX(sx, y1, chico ? "Diferencia en horas de ocio" : "Diferencia entre los dos grupos, en horas de ocio a la semana", { lista: Object.assign([-4, -2, 0, 2, 4, 6], { decimales: 0 }) });
      if (guiado && av < 1.7) s += capa(1 - t(1, 1.6), punto(sx(d.dif[d.primero]), y1 - 9, 7, C.magenta) + texto(sx(d.dif[d.primero]) + 14, y1 - 5, horas(d.dif[d.primero]), "start", 'font-weight="600"'));
      else s += capa(0, "");
      // La diferencia real y el promedio de los estudios que se informan
      const quien = guiado ? mezcla(d.promedio, d.promedioSig, t(3, 3.7)) : solo ? d.promedioSig : d.promedio, hay = Number.isFinite(quien), ver = guiado ? (av <= 1 ? 0 : t(1.6, 1.9)) : 1;
      // La real se rotula a la izquierda de su línea y el promedio, a la derecha de la suya
      const rotulo = (v, y, tx, color, lado, extra) => linea(sx(v), y - 11, sx(v), y1, color, 2, extra) + texto(lado === "end" ? sx(v) - 7 : Math.min(sx(v) + 7, W - (chico ? 104 : 176)), y, tx, lado, 'font-weight="600"');
      s += capa(1, rotulo(e.dif, 16, `${chico ? "Real" : "Diferencia real"}: ${num(e.dif, 2)}`, C.tinta, "end", 'stroke-dasharray="5 4"'));
      s += capa(hay ? ver : 0, hay ? rotulo(quien, 40, `${chico ? "Promedio" : "Promedio informado"}: ${quien < 0 ? "\u2212" : ""}${num(Math.abs(quien), 2)}`, solo ? C.magenta : C.tinta2, "start", "") : "");
      return { alto: y1 + 46, svg: s };
    },
    leyenda: () => [[C.magenta, "Estudio con <i>p</i> &lt; 0.05"], [C.gris, "Otros estudios"]],
    cifras: (e, d) => [["Estudios significativos", `${num(d.cuantos)} de 1000`, C.magenta], ["Promedio de los significativos", d.cuantos ? horas(d.promedioSig) : "Ninguno"], ["Promedio de todos", horas(d.promedio)]],
    lectura(e, d) {
      if (!e.dif) return `No hay diferencia en la población. Por azar, ${num(d.cuantos)} de los mil estudios son significativos, unos con una diferencia positiva y otros con una negativa.`;
      const contra = d.contrarios ? ` Además, ${plural(d.contrarios, "estudio significativo tiene", "estudios significativos tienen")} el signo contrario al real.` : "";
      return d.veces < 1.1 ? `Con ${num(e.n)} personas por grupo, casi todos los estudios detectan la diferencia y el promedio de los significativos es parecido al real.`
        : `Con ${num(e.n)} personas por grupo, la diferencia promedio de los estudios significativos es de ${horas(d.promedioSig)}: ${num(d.veces, 1)} veces la real.${contra}`;
    },
    codigo: (e) => `# Mil estudios con ${e.n} personas por grupo\nestudios = replicate(1000, {\n  hombres = rnorm(${e.n}, mean = ${12 + e.dif}, sd = 3)\n  mujeres = rnorm(${e.n}, mean = 12, sd = 3)\n  prueba = t.test(hombres, mujeres, var.equal = TRUE)\n  c(diferencia = mean(hombres) - mean(mujeres), p = prueba$p.value)\n})\ndiferencia = estudios["diferencia", ]\nsignificativo = estudios["p", ] < 0.05\n\n# Estudios significativos\nsum(significativo)\n\n# Promedio de todos y de los significativos\nmean(diferencia)\nmean(diferencia[significativo])`,
    pie: "Los datos son simulados. En los dos grupos la desviación estándar es de 3 horas.",
  };

  // Regresión a la media ---------------------------------------------------------------------------------
  // Dos exámenes equivalentes, con la misma media y desviación. La quinta parte se elige según el primero.
  const ALUMNOS = 500, ELEGIDOS = 100, MEDIA_EXAMEN = 50, DE_EXAMEN = 12, SIGNO = { bajos: 1, altos: -1 }, puntos = (v) => `${num(Math.abs(v), 1)} ${num(Math.abs(v), 1) === "1.0" ? "punto" : "puntos"}`;
  SIMS["regresion-media"] = {
    estado: { quien: "bajos", r: 0.6, efecto: 0, compara: false, semilla: 508 },
    controles: [
      { tipo: "opciones", k: "quien", grupo: "Participantes", nombre: "Puntaje en el primer examen", ops: [["bajos", "Más bajos"], ["altos", "Más altos"], ["azar", "Al azar"]] },
      { tipo: "rango", k: "r", grupo: "Exámenes", nombre: "Correlación entre los dos", min: 0.1, max: 1, paso: 0.05, fmt: (v) => num(v, 2) },
      { tipo: "rango", k: "efecto", grupo: "Programa", nombre: "Efecto real (puntos)", min: 0, max: 10, paso: 1, fmt: (v) => num(v) },
      { tipo: "interruptor", k: "compara", nombre: "Grupo sin programa" },
      { tipo: "acciones", ops: [["Simular otros estudiantes", (e) => { e.semilla++; }]] },
    ],
    calcular(e) {
      if (!this.memoria || this.memoria.semilla !== e.semilla) {
        const u = E.azar(e.semilla * 15485863 + 5), n = () => Array.from({ length: ALUMNOS }, () => E.rnorm(u));
        this.memoria = { semilla: e.semilla, a: n(), b: n(), azar: Array.from({ length: ALUMNOS }, () => u()), turno: Array.from({ length: ALUMNOS }, () => u()) };
      }
      const { a, b, azar, turno } = this.memoria, x = a.map((z) => MEDIA_EXAMEN + DE_EXAMEN * z), clave = e.quien === "azar" ? azar : a.map((z) => SIGNO[e.quien] * z);
      const elegidos = a.map((_, i) => i).sort((i, j) => clave[i] - clave[j]).slice(0, ELEGIDOS), con = new Set(e.compara ? [...elegidos].sort((i, j) => turno[i] - turno[j]).slice(0, ELEGIDOS / 2) : elegidos);
      const y = a.map((z, i) => MEDIA_EXAMEN + DE_EXAMEN * (e.r * z + Math.sqrt(1 - e.r * e.r) * b[i]) + (con.has(i) ? e.efecto : 0));
      const resumen = (g) => { const antes = E.media(g.map((i) => x[i])), despues = E.media(g.map((i) => y[i])); return { n: g.length, antes, despues, cambio: despues - antes }; };
      const estado = a.map((_, i) => (con.has(i) ? 2 : 0));
      elegidos.forEach((i) => { if (!con.has(i)) estado[i] = 1; });
      const programa = resumen(elegidos.filter((i) => con.has(i))), sin = e.compara ? resumen(elegidos.filter((i) => !con.has(i))) : null;
      return { x, y, estado, programa, sin, todos: resumen(a.map((_, i) => i)), diferencia: sin ? programa.cambio - sin.cambio : NaN };
    },
    preparar: (e, av) => ({ quien: av > 3 && av <= 4 ? "altos" : "bajos", r: 0.6, efecto: av > 4 ? 5 : 0, compara: av > 4, semilla: 508 }),
    pasos: [
      { titulo: "Dos exámenes", texto: () => "Cada punto es un estudiante que rindió dos exámenes equivalentes. Entre uno y otro no hubo ningún programa. La línea diagonal une los puntajes iguales: por encima de ella están quienes subieron." },
      { titulo: "Puntajes más bajos", texto: (e, d) => `Se eligen los ${ELEGIDOS} estudiantes con menor puntaje en el primer examen. Su promedio es de ${puntos(d.programa.antes)}.` },
      { titulo: "Segundo examen", texto: (e, d) => `Su promedio sube a ${puntos(d.programa.despues)} sin que recibieran ningún apoyo. Una parte de los puntajes bajos se debe a circunstancias de ese día, como el cansancio o las preguntas del examen, que no se repiten en el segundo.` },
      { titulo: "Puntajes más altos", texto: (e, d) => `Con los ${ELEGIDOS} puntajes más altos ocurre lo contrario: el promedio baja ${puntos(d.programa.cambio)}. En los dos casos el grupo se acerca a la media, y por eso se llama regresión a la media.` },
      { titulo: "Grupo de comparación", texto: (e, d) => `Ahora la mitad de los puntajes bajos, elegida al azar, recibe un programa que sube la nota ${e.efecto} puntos. Mejoran los dos grupos: ${puntos(d.programa.cambio)} con el programa y ${puntos(d.sin.cambio)} sin él. La diferencia, ${puntos(d.diferencia)}, estima el efecto.` },
    ],
    dibujar(e, d, W, av) {
      const chico = this.compacto, guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), x0 = chico ? 34 : 42, x1 = W - 10, y0 = 24, y1 = y0 + (chico ? 200 : 236), lim = [5, 95], acota = (v) => Math.max(lim[0], Math.min(lim[1], v));
      const sx = escala(...lim, x0, x1), sy = escala(...lim, y1, y0), lista = Object.assign([10, 30, 50, 70, 90], { decimales: 0 }), color = [C.gris, C.petroleo, C.magenta], marca = guiado ? (av <= 1 ? 0 : av < 2 ? t(1, 1.6) : 1) : 1;
      let s = ejeY(sy, x0, x1, "Segundo examen", { lista }) + ejeX(sx, y1, "Primer examen", { lista });
      s += linea(sx(lim[0]), sy(lim[0]), sx(lim[1]), sy(lim[1]), C.tinta2, 1.4, 'stroke-dasharray="5 4"');
      const r = chico ? 2 : 2.6, puntosDe = (k) => { let q = ""; d.x.forEach((v, i) => { if (d.estado[i] === k) q += `M${P(sx(acota(v)))} ${P(sy(acota(d.y[i])))}h0.01`; }); return q; };
      s += [0, 1, 2].map((k) => { const q = puntosDe(k); return `<g>${q ? trazos(q, k ? tinte(C.gris, color[k], marca) : C.gris, 2 * r, k ? mezcla(0.5, 0.8, marca) : 0.5) : ""}</g>`; }).join("");
      // Promedio de cada grupo en los dos exámenes
      const yb = y1 + 78, paso = 42, filas = [[e.compara || e.efecto ? "Con el programa" : "Estudiantes elegidos", d.programa, C.magenta], ...(d.sin ? [["Sin el programa", d.sin, C.petroleo]] : [])], fin = yb + filas.length * paso - 8;
      const ver = guiado ? (av <= 1 ? 0 : av < 2 ? t(1.5, 2) : 1) : 1, avanza = guiado ? (av <= 2 ? 0 : av <= 3 ? t(2, 3) : av <= 4 ? t(3.2, 4) : t(4.2, 5)) : 1;
      s += capa(ver, filas.reduce((q, [, g], i) => {
        // La línea se interrumpe donde cae una cifra
        const y = yb + i * paso + 16, xm = sx(MEDIA_EXAMEN), der = Math.max(sx(g.antes), sx(g.despues)), izq = Math.min(sx(g.antes), sx(g.despues));
        return (xm > der + 6 && xm < der + 48) || (xm < izq - 6 && xm > izq - 48) ? [...q.slice(0, -1), [q[q.length - 1][0], y - 9], [y + 12, fin]] : q;
      }, [[yb - 14, fin]]).map(([a, b]) => linea(sx(MEDIA_EXAMEN), a, sx(MEDIA_EXAMEN), b, C.tinta2, 1.4, 'stroke-dasharray="2 4"')).join("") + (W < 310 ? texto(x1, yb, `Media: ${MEDIA_EXAMEN}`, "end", 'class="df-eje"') : texto(sx(MEDIA_EXAMEN) + 7, yb, `Media de todos: ${MEDIA_EXAMEN}`, "start", 'class="df-eje"')) + filas.map(([nombre, g, c], i) => {
        const y = yb + i * paso + 16, xa = sx(g.antes), xb = mezcla(xa, sx(g.despues), avanza), sentido = Math.sign(xb - xa) || 1, largo = Math.abs(xb - xa);
        const izq = Math.min(xa, xb), der = Math.max(xa, xb), va = `${num(g.antes, 1)}`, vb = num(g.despues, 1), halo = 'style="paint-order:stroke;stroke:var(--df-fondo, #fff);stroke-width:6px"';
        return texto(x0, y - 16, nombre, "start", `font-weight="600" ${halo}`) + linea(xa, y, xb, y, c, 3) + punto(xa, y, 5.5, "#fff", `stroke="${c}" stroke-width="2.4"`) + punto(xb, y, avanza ? 6 : 0, c) +
          texto(sentido > 0 ? izq - 11 : der + 11, y + 5, va, sentido > 0 ? "end" : "start", halo) + capa(avanza, texto(sentido > 0 ? der + 11 : izq - 11, y + 5, largo ? vb : "", sentido > 0 ? "start" : "end", `font-weight="600" ${halo}`));
      }).join("") + ejeX(sx, fin, "Puntaje promedio de cada examen", { lista }));
      if (!guiado && !chico && e.r <= 0.8 && (e.quien === "altos" ? d.programa.cambio < -1 : e.quien === "bajos" && d.programa.cambio > 1)) {
        const alto = e.quien === "altos";
        s += alto ? apunte("aquí bajaron", [x1 - 4, y1 - 22], [sx(74), sy(62)], { ancla: "end", curva: 0.2 }) : apunte("aquí subieron", [x0 + 14, y0 + 14], [sx(28), sy(50)], { curva: -0.2 });
      }
      return { alto: fin + 46, svg: s };
    },
    leyenda: (e) => [[C.magenta, e.compara || e.efecto ? "Con el programa" : "Elegidos"], ...(e.compara ? [[C.petroleo, "Sin el programa"]] : []), [C.gris, "Los demás"], [C.tinta2, "Mismo puntaje en los dos", "dashed"]],
    cifras: (e, d) => (d.sin ? [["Cambio con el programa", num(d.programa.cambio, 1)], ["Cambio sin el programa", num(d.sin.cambio, 1)], ["Diferencia", num(d.diferencia, 1), C.magenta]]
      : [["Primer examen", num(d.programa.antes, 1)], ["Segundo examen", num(d.programa.despues, 1)], ["Cambio", num(d.programa.cambio, 1), C.magenta]]),
    lectura(e, d) {
      const c = d.programa.cambio, real = e.efecto === 1 ? "1 punto" : `${e.efecto} puntos`;
      if (d.sin) return `La mitad de los elegidos, tomada al azar, no recibió el programa. Los dos grupos se eligieron de la misma forma, así que la diferencia, ${puntos(d.diferencia)}${d.diferencia < 0 ? " en contra" : ""}, estima el efecto del programa sin incluir la regresión a la media. El real es de ${real}.`;
      if (Math.abs(c) < 0.05) return e.r > 0.99 ? "El promedio de los elegidos no cambia. Con una correlación de 1, cada estudiante repite su puntaje y no hay regresión a la media." : "El promedio de los elegidos casi no cambia en este caso.";
      const sube = `El promedio de los elegidos ${c > 0 ? "sube" : "baja"} ${puntos(c)}`;
      if (e.quien === "azar") return `${sube}. Como se eligieron al azar, su primer puntaje es parecido al de todos y ${e.efecto ? `el cambio se acerca al efecto real, ${real}` : "no se espera una regresión a la media"}.`;
      if (e.r > 0.99) return `${sube}. Con una correlación de 1, cada estudiante repite su puntaje y no hay regresión a la media.`;
      if (!e.efecto) return `${sube} sin ningún programa. ${e.quien === "bajos" ? "Se eligieron por un puntaje muy bajo" : "Se eligieron por un puntaje muy alto"}, y en el segundo examen se acercan a la media de todos, ${MEDIA_EXAMEN} puntos.`;
      if (e.quien === "altos") return `${sube}, aunque el programa tiene un efecto real de ${real}. La regresión a la media reduce el promedio y oculta parte del efecto. Sin un grupo de comparación, las dos partes no se pueden separar.`;
      return `${sube}, y el efecto real del programa es de ${real}. ${c > e.efecto ? "El resto se debe a que se eligieron por un puntaje muy bajo. " : ""}Sin un grupo de comparación, las dos partes no se pueden separar.`;
    },
    codigo: (e) => `# Puntajes de ${ALUMNOS} estudiantes en dos exámenes equivalentes\nprimero = rnorm(${ALUMNOS}, mean = ${MEDIA_EXAMEN}, sd = ${DE_EXAMEN})\nesperado = ${MEDIA_EXAMEN} + ${num(e.r, 2)} * (primero - ${MEDIA_EXAMEN})\nsegundo = rnorm(${ALUMNOS}, mean = esperado, sd = ${DE_EXAMEN} * sqrt(1 - ${num(e.r, 2)}^2))\n\n# ${ELEGIDOS} estudiantes ${e.quien === "azar" ? "al azar" : `con el puntaje más ${e.quien === "bajos" ? "bajo" : "alto"}`}\nelegidos = ${e.quien === "azar" ? `sample(${ALUMNOS}, ${ELEGIDOS})` : `order(primero${e.quien === "altos" ? ", decreasing = TRUE" : ""})[1:${ELEGIDOS}]`}\n${e.compara ? `\n# La mitad, al azar, recibe el programa\nprograma = sample(elegidos, ${ELEGIDOS / 2})\nsin_programa = setdiff(elegidos, programa)\nsegundo[programa] = segundo[programa] + ${e.efecto}\n\n# Cambio de cada grupo y su diferencia\ncambio = segundo - primero\nmean(cambio[programa])\nmean(cambio[sin_programa])\nmean(cambio[programa]) - mean(cambio[sin_programa])` : `${e.efecto ? `segundo[elegidos] = segundo[elegidos] + ${e.efecto}\n` : ""}\n# Promedio en cada examen\nmean(primero[elegidos])\nmean(segundo[elegidos])`}`,
    pie: `Los datos son simulados. En los dos exámenes la media es de ${MEDIA_EXAMEN} puntos y la desviación estándar, de ${DE_EXAMEN}.`,
  };

  // Prueba t clásica y de Welch ---------------------------------------------------------------------------------
  // Mil estudios en los que los dos grupos tienen la misma media en la población: cada rechazo es un error tipo I
  const ESTUDIOS = 1000, MEDIA_COMUN = 50, MAXIMO = 60;
  SIMS.varianzas = {
    estado: { da: 6, db: 18, na: 25, nb: 25, prueba: "clasica", semilla: 12 },
    miniatura: { na: 45, nb: 10 },
    controles: [
      { tipo: "rango", k: "na", grupo: "Grupo A", nombre: "Personas del grupo A", min: 5, max: MAXIMO, paso: 5 },
      { tipo: "rango", k: "da", nombre: "Desviación estándar de A", min: 4, max: 20, paso: 1 },
      { tipo: "rango", k: "nb", grupo: "Grupo B", nombre: "Personas del grupo B", min: 5, max: MAXIMO, paso: 5 },
      { tipo: "rango", k: "db", nombre: "Desviación estándar de B", min: 4, max: 20, paso: 1 },
      { tipo: "opciones", k: "prueba", grupo: "Prueba", nombre: "Prueba t", ops: [["clasica", "Clásica"], ["welch", "Welch"]] },
      { tipo: "acciones", ops: [["Generar otros 1000 estudios", (e) => { e.semilla++; }]] },
    ],
    calcular(e) {
      if (!this.memoria || this.memoria.semilla !== e.semilla) {
        const u = E.azar(e.semilla * 49979687 + 3);
        this.memoria = { semilla: e.semilla, z: Float64Array.from({ length: ESTUDIOS * 2 * MAXIMO }, () => E.rnorm(u)) };
      }
      const { z } = this.memoria, { na, nb } = e, gl = na + nb - 2, critico = E.qt(0.975, gl);
      const resumen = (desde, n, de) => { let s = 0, c = 0; for (let i = desde; i < desde + n; i++) { s += z[i]; c += z[i] * z[i]; } const m = s / n; return [m * de, ((c - n * m * m) / (n - 1)) * de * de]; };
      let clasica = 0, welch = 0, visto;
      for (let k = 0; k < ESTUDIOS; k++) {
        const [ma, va] = resumen(2 * MAXIMO * k, na, e.da), [mb, vb] = resumen(2 * MAXIMO * k + MAXIMO, nb, e.db), dif = ma - mb;
        const ec = Math.sqrt((((na - 1) * va + (nb - 1) * vb) / gl) * (1 / na + 1 / nb)), a = va / na, b = vb / nb, ew = Math.sqrt(a + b), gw = (a + b) ** 2 / (a * a / (na - 1) + b * b / (nb - 1));
        const pw = Math.abs(dif / ew) < 1.9 ? 1 : 2 * E.pt(-Math.abs(dif / ew), gw);
        clasica += Math.abs(dif / ec) >= critico; welch += pw <= 0.05;
        if (!k) visto = { dif, clasica: { ee: ec, p: 2 * E.pt(-Math.abs(dif / ec), gl) }, welch: { ee: ew, p: 2 * E.pt(-Math.abs(dif / ew), gw) } };
      }
      const grupo = (desde, n, de) => Array.from({ length: n }, (_, i) => MEDIA_COMUN + de * z[desde + i]);
      return { a: grupo(0, na, e.da), b: grupo(MAXIMO, nb, e.db), visto, clasica: clasica / ESTUDIOS, welch: welch / ESTUDIOS, tasa: (e.prueba === "clasica" ? clasica : welch) / ESTUDIOS };
    },
    preparar(e, av) {
      const t = tramo(av, 4, 5);
      return { ...e, da: 6, db: 18, na: Math.round(mezcla(45, 25, t)), nb: Math.round(mezcla(10, 25, t)), prueba: av > 3 && av <= 4 ? "welch" : "clasica" };
    },
    pasos: [
      { titulo: "Dos grupos", texto: (e) => `En la población los dos grupos tienen la misma media, ${MEDIA_COMUN} puntos. El grupo B es más disperso y tiene menos personas: ${e.nb} frente a ${e.na}.` },
      { titulo: "Varianza combinada", texto: (e, d) => `La prueba t clásica supone varianzas iguales y las combina en una sola. El grupo grande pesa más, y el error estándar resulta ${num(d.visto.clasica.ee, 1)}. Sin combinarlas, es ${num(d.visto.welch.ee, 1)}.` },
      { titulo: "Mil estudios", texto: (e, d) => `Se repite el estudio 1000 veces. Con un \u03b1 de 5\u00a0%, se espera que unos 50 rechacen la igualdad por azar. La prueba clásica la rechaza en ${num(1000 * d.clasica)}.` },
      { titulo: "Prueba de Welch", texto: (e, d) => `La prueba de Welch usa la varianza de cada grupo por separado y rechaza en ${num(1000 * d.welch)} de los mismos 1000 estudios.` },
      { titulo: "Grupos del mismo tamaño", texto: (e, d) => `Con 25 personas en cada grupo, las varianzas siguen siendo distintas, pero la prueba clásica rechaza en ${num(1000 * d.clasica)} estudios. El problema aparece sobre todo cuando también difieren los tamaños.` },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), chico = W < 600, x0 = 12, x1 = W - 14, sx = escala(0, 100, x0, x1), acota = (v) => Math.max(0, Math.min(100, v));
      const alto = chico ? 34 : 48, y0 = chico ? 42 : 50, cada = alto + (chico ? 24 : 30);
      let s = "";
      [["Grupo A", d.a, e.da, C.petroleo], ["Grupo B", d.b, e.db, C.azul]].forEach(([nombre, v, de, c], g) => {
        const y = y0 + g * cada, m = E.media(v);
        s += texto(2, y - alto / 2 - 5, `${nombre}: ${plural(v.length, "persona", "personas")}`, "start", 'font-weight="600"') + texto(x1, y - alto / 2 - 5, `Desviación: ${num(de)}`, "end", 'class="df-eje"');
        s += barra(sx(MEDIA_COMUN - de), y - alto / 2, sx(MEDIA_COMUN + de) - sx(MEDIA_COMUN - de), alto, c, 'rx="3" fill-opacity="0.14"');
        s += v.map((q, i) => punto(sx(acota(q)), y + DISPERSO[i + 100 * g] * (alto - 10), chico ? 3 : 3.8, c, 'fill-opacity="0.7" stroke="#fff" stroke-width="0.6"')).join("");
        s += linea(sx(m), y - alto / 2, sx(m), y + alto / 2, C.tinta, 3);
      });
      const y1 = y0 + cada + alto / 2 + 8;
      s += ejeX(sx, y1, chico ? "Puntaje" : "Puntaje en el primer estudio. Cada banda abarca una desviación estándar a cada lado", { lista: [0, 25, 50, 75, 100] });
      // Porcentaje de estudios que rechazan la igualdad
      const xb = chico ? 62 : 84, sb = escala(0, 0.4, xb, x1 - 48), yb = y1 + (chico ? 92 : 108), paso = chico ? 26 : 34, grueso = chico ? 15 : 18, fin = yb + 2 * paso;
      const fila = (i, nombre, v, activa, ver) => {
        const y = yb + i * paso;
        return texto(2, y + grueso - 3, nombre, "start", activa ? 'font-weight="600"' : "") + capa(ver, barra(xb, y, Math.max(1, (sb(Math.min(0.4, v)) - xb) * ver), grueso, activa ? C.magenta : C.gris, 'rx="3"') + texto(Math.max(sb(Math.min(0.4, v)), sb(0.05)) + 8, y + grueso - 3, pct(v), "start", 'font-weight="600"'));
      };
      s += capa(t(2, 2.4), texto(2, yb - (chico ? 22 : 26), chico ? "Estudios que rechazan la igualdad" : "Estudios que rechazan la igualdad de medias, de un total de 1000", "start", 'class="df-eje" data-eje="vertical"') + fila(0, "Clásica", d.clasica, guiado ? av <= 3 || av > 4 : e.prueba === "clasica", t(2.2, 3)) + fila(1, "Welch", d.welch, guiado ? av > 3 && av <= 4 : e.prueba === "welch", t(3, 3.8)) +
        (this.impresa ? "" : linea(sb(0.05), yb - 8, sb(0.05), fin, "#fff", 4)) + linea(sb(0.05), yb - 8, sb(0.05), fin, C.tinta, 1.6, 'stroke-dasharray="4 4"') + texto(sb(0.05) + 5, yb - (this.impresa ? 8 : 6), "Esperado: 5\u00a0%", "start") + ejeX(sb, fin, "", { lista: [0, 0.1, 0.2, 0.3, 0.4], fmt: (v) => pct(v, 0) }));
      if (!guiado && !chico) {
        const c = d.clasica, t = c > 0.07 ? "más rechazos\nde lo previsto" : c < 0.03 ? "menos rechazos\nde lo previsto" : "las dos pruebas\nrechazan lo previsto", x = sb(c) + 58;
        if (c < 0.27) s += apunte(t, [Math.max(x + 52, sb(0.17)), yb + 12], [x, yb + (c > 0.07 || c < 0.03 ? 3 : 14)], { curva: 0.1 });
      }
      return { alto: fin + 28, svg: s };
    },
    leyenda: [[C.petroleo, "Grupo A"], [C.azul, "Grupo B"], [C.tinta, "Media de la muestra"]],
    cifras: (e, d) => { const q = d.visto[e.prueba]; return [["Diferencia de medias", num(d.visto.dif, 1)], ["Error estándar", num(q.ee, 1)], ["Valor p", valorP(q.p)], ["Error tipo\u00a0I", pct(d.tasa), C.magenta]]; },
    lectura(e, d) {
      const parecidas = Math.abs(Math.log(e.da / e.db)) < 0.2, c = d.clasica, orden = Math.sign(e.da - e.db) * Math.sign(e.na - e.nb);
      if (e.prueba === "welch") return `Las medias son iguales en la población, así que cada rechazo es un error tipo I. La prueba de Welch lo comete en ${pct(d.welch)} de los estudios${d.welch >= 0.03 && d.welch <= 0.07 ? ", cerca del 5\u00a0% elegido, porque no supone varianzas iguales" : ""}.`;
      const base = `Las medias son iguales en la población, así que cada rechazo es un error tipo I. La prueba clásica lo comete en ${pct(c)} de los estudios`;
      if (c > 0.07) return `${base}, más que el 5\u00a0% elegido. ${orden < 0 ? "El grupo más disperso es el más pequeño, y el error estándar queda subestimado." : orden || parecidas ? "" : "Con tan pocas personas, la diferencia entre las varianzas influye aunque los grupos tengan el mismo tamaño."}`;
      if (c < 0.03) return `${base}, menos que el 5\u00a0% elegido. ${orden > 0 ? "El grupo más disperso es el más grande, y el error estándar queda sobrestimado. La prueba también detecta menos diferencias reales." : ""}`;
      return `${base}, cerca del 5\u00a0% elegido. ${parecidas ? "Las varianzas son parecidas, como supone la prueba." : orden ? "" : "Las varianzas son distintas, pero los grupos tienen el mismo tamaño y el efecto es pequeño."}`;
    },
    codigo: (e) => `estudio = function() {\n  a = rnorm(${e.na}, mean = ${MEDIA_COMUN}, sd = ${e.da})\n  b = rnorm(${e.nb}, mean = ${MEDIA_COMUN}, sd = ${e.db})\n  c(clasica = t.test(a, b, var.equal = TRUE)$p.value,\n    welch = t.test(a, b)$p.value)\n}\n\n# Proporción de estudios que rechazan la igualdad\nvalores_p = replicate(1000, estudio())\nrowMeans(valores_p <= 0.05)`,
    pie: "En R, <code>t.test()</code> usa la prueba de Welch si no se indica otra cosa. Con pocos casos, la prueba de Levene puede no detectar varianzas distintas.",
  };

  // Comparación de proporciones ----------------------------------------------------------------------------
  // Empieza con datos/votantes.csv: 141 de 200 personas en la zona urbana y 70 de 150 en la rural
  const PUNTOS = (v, d = 1) => `${num(100 * v, d)}\u00a0puntos porcentuales`;
  SIMS["comparar-proporciones"] = {
    estado: { a: 70.5, b: 46.5, na: 200, nb: 150 },
    controles: [
      { tipo: "rango", k: "a", grupo: "Zona urbana", nombre: "Apoyo en la muestra urbana", min: 20, max: 90, paso: 0.5, fmt: (v) => `${num(v, 1)}\u00a0%` },
      { tipo: "rango", k: "na", nombre: "Personas de la zona urbana", min: 20, max: 1000, paso: 10 },
      { tipo: "rango", k: "b", grupo: "Zona rural", nombre: "Apoyo en la muestra rural", min: 20, max: 90, paso: 0.5, fmt: (v) => `${num(v, 1)}\u00a0%` },
      { tipo: "rango", k: "nb", nombre: "Personas de la zona rural", min: 20, max: 1000, paso: 10 },
    ],
    calcular(e) {
      const z = E.qnorm(0.975), zona = (n, q) => { const x = Math.round(n * q / 100), p = x / n, ee = Math.sqrt(p * (1 - p) / n); return { n, x, p, ee, desde: p - z * ee, hasta: p + z * ee }; };
      const u = zona(e.na, e.a), r = zona(e.nb, e.b), dif = u.p - r.p, ee = Math.hypot(u.ee, r.ee), junta = (u.x + r.x) / (u.n + r.n), ez = dif / Math.sqrt(junta * (1 - junta) * (1 / u.n + 1 / r.n));
      return { u, r, dif, ee, z: ez, p: 2 * E.pnorm(-Math.abs(ez)), desde: dif - z * ee, hasta: dif + z * ee, juntos: u.desde <= r.hasta && r.desde <= u.hasta };
    },
    pasos: [
      { titulo: "Dos proporciones", texto: (e, d) => `En la zona urbana apoyan la política ${d.u.x} de ${d.u.n} personas (${pct(d.u.p)}). En la rural, ${d.r.x} de ${d.r.n} (${pct(d.r.p)}).` },
      { titulo: "Diferencia", texto: (e, d) => `La diferencia es de ${PUNTOS(d.dif)}. También se puede expresar como una razón: el apoyo urbano es ${num(d.u.p / d.r.p, 1)} veces el rural.` },
      { titulo: "Intervalo de cada zona", texto: "Cada proporción viene de una muestra y tiene su propio margen de error. El margen disminuye al aumentar el número de personas encuestadas." },
      { titulo: "Intervalo de la diferencia", texto: (e, d) => `Para comparar las zonas se necesita el intervalo de la diferencia, cuyo error estándar combina los de ambas. El intervalo de confianza de 95\u00a0% va de ${num(100 * d.desde, 1)} a ${num(100 * d.hasta, 1)} puntos porcentuales.` },
      { titulo: "Comparación con el 0", texto: (e, d) => `Una diferencia de 0 indica que el apoyo es igual en las dos zonas. El intervalo ${d.desde <= 0 && d.hasta >= 0 ? "incluye el 0, así que los datos son compatibles con que no haya diferencia" : "no incluye el 0, así que los datos indican que hay una diferencia"}.` },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), chico = W < 600;
      const x0 = 10, x1 = W - 16, sx = escala(0, 1, x0, x1), acota = (v) => Math.max(0, Math.min(1, v)), alto = chico ? 24 : 32, y0 = chico ? 30 : 34, cada = chico ? 66 : 88;
      let s = "";
      const zonas = [["Zona urbana", d.u, C.petroleo], ["Zona rural", d.r, C.azul]], yc = (i) => y0 + i * cada + alto + (chico ? 13 : 17);
      // La diferencia usa la misma escala, con el 0 en la proporción rural
      const yd = y0 + 2 * cada + (chico ? 38 : 48), fin = yd + (chico ? 18 : 24), sd = (v) => sx(acota(d.r.p + v)), ver = t(1, 1.6), dentro = d.desde <= 0 && d.hasta >= 0;
      // Cada línea se interrumpe donde pasaría por encima de un rótulo
      const rotulo = yd - (chico ? 21 : 26), baja = (x, tramos, color, g) => tramos.map(([a, b]) => linea(x, a, x, b, color, g, 'stroke-dasharray="4 4"')).join("");
      const conLugar = (x, desde, hasta) => (x > x1 - (dentro ? 92 : 112) ? [[desde, rotulo - 15], [rotulo + 7, hasta]] : [[desde, hasta]]), xu = sx(d.u.p), arriba = y0 + cada;
      s += capa(ver, baja(sx(d.r.p), conLugar(sx(d.r.p), arriba + alto, fin), C.tinta, 1.4) + baja(xu, xu > x1 - 132 ? [[y0 + alto, arriba - 24], ...conLugar(xu, arriba + alto, yd)] : [[y0 + alto, arriba], ...conLugar(xu, arriba + alto, yd)], C.magenta, 1.2));
      zonas.forEach(([nombre, q, c], i) => {
        const y = y0 + i * cada;
        s += texto(2, y - 9, `${nombre}: ${pct(q.p)}`, "start", 'font-weight="600"') + texto(x1, y - 9, `${num(q.x)} de ${num(q.n)}${W < 310 ? "" : " personas"}`, "end", 'class="df-eje" style="paint-order:stroke;stroke:var(--df-fondo, #fff);stroke-width:6px"');
        s += barra(x0, y, x1 - x0, alto, tinte(C.gris, "#ffffff", 0.6), 'rx="3"') + barra(x0, y, (sx(q.p) - x0) * t(0, 0.8), alto, c, 'rx="3" fill-opacity="0.85"');
        s += capa(t(2, 2.6), linea(sx(acota(q.desde)), yc(i), sx(acota(q.hasta)), yc(i), c, 4, 'stroke-linecap="round"') + punto(sx(q.p), yc(i), 5, c, 'stroke="#fff" stroke-width="1.5"'));
      });
      const marcasD = []; for (let v = Math.ceil(-d.r.p * 5 - 1e-9); v <= (1 - d.r.p) * 5 + 1e-9; v++) if (sd(v / 5) > 22 && sd(v / 5) < W - 22) marcasD.push(v / 5);
      s += capa(ver, texto(2, yd - (chico ? 21 : 26), chico ? "Diferencia" : "Diferencia, urbana \u2212 rural", "start", 'class="df-eje"') + linea(sd(0), yd, sd(d.dif), yd, C.magenta, 1.5) + punto(sd(d.dif), yd, 6.5, C.magenta) +
        marcasD.map((v) => texto(sd(v), fin + 18, num(100 * v, 0), "middle")).join("") + linea(x0, fin, x1, fin, C.tinta, 1) + texto((x0 + x1) / 2, fin + 38, chico ? "Urbana menos rural, en puntos porcentuales" : "Puntos porcentuales", "middle", 'class="df-eje" data-eje="horizontal"'));
      s += capa(t(3, 3.6), linea(sd(d.desde), yd, sd(d.hasta), yd, C.magenta, 5, 'stroke-linecap="round"'));
      s += capa(t(4, 4.5), texto(x1, yd - (chico ? 21 : 26), dentro ? "Incluye el 0" : "No incluye el 0", "end", 'font-weight="600" style="paint-order:stroke;stroke:var(--df-fondo, #fff);stroke-width:6px"'));
      if (!guiado && !chico) {
        // Junto al intervalo con más espacio libre a su izquierda
        const i = d.r.desde > d.u.desde ? 1 : 0, ini = sx(acota(zonas[i][1].desde)), otro = sx(zonas[1 - i][1].p);
        if (ini > 170 && (i === 1 || otro < ini - 170 || otro > ini)) s += apunte("su margen de error", [ini - 42, yc(i) + 5], [ini - 4, yc(i)], { ancla: "end", curva: 0 });
        else if (i === 0 && sx(zonas[1][1].desde) > 170) s += apunte("su margen de error", [sx(zonas[1][1].desde) - 42, yc(1) + 5], [sx(zonas[1][1].desde) - 4, yc(1)], { ancla: "end", curva: 0 });
      }
      return { alto: fin + 46, svg: s };
    },
    leyenda: [[C.petroleo, "Zona urbana"], [C.azul, "Zona rural"], [C.magenta, "Diferencia e intervalo"]],
    cifras: (e, d) => [["Diferencia (puntos)", num(100 * d.dif, 1), C.magenta], ["Error estándar (puntos)", num(100 * d.ee, 1)], ["Estadístico z", num(d.z, 2)], ["Valor p", valorP(d.p)]],
    lectura(e, d) {
      const si = d.p <= 0.05, base = `Con un \u03b1 de 5\u00a0%, ${si ? "se rechaza" : "no se rechaza"} que las dos proporciones sean iguales.`;
      // La prueba reúne las dos muestras para calcular el error estándar y el intervalo no: cerca del límite pueden no coincidir
      const sinCero = d.desde > 0 || d.hasta < 0;
      if (si !== sinCero) return `${base} En cambio, el intervalo de la diferencia ${sinCero ? "no incluye" : "incluye"} el 0, aunque su límite está muy cerca. La prueba y el intervalo calculan el error estándar de forma distinta, y cerca del límite pueden no coincidir.`;
      if (si && d.juntos) return `${base} Los intervalos de las dos zonas se superponen, pero el de la diferencia no incluye el 0. Para comparar dos grupos se usa el intervalo de la diferencia.`;
      return `${base} ${si ? `La diferencia en la población estaría entre ${num(100 * d.desde, 1)} y ${num(100 * d.hasta, 1)} puntos porcentuales, con 95\u00a0% de confianza.` : `El intervalo va de ${num(100 * d.desde, 1)} a ${num(100 * d.hasta, 1)} puntos porcentuales, de modo que tampoco se puede afirmar que el apoyo sea igual.`}`;
    },
    codigo: (e, d) => `apoyan = c(urbana = ${d.u.x}, rural = ${d.r.x})\npersonas = c(${d.u.n}, ${d.r.n})\n\n# correct = FALSE omite la corrección por continuidad\nprop.test(apoyan, personas, correct = FALSE)\n\n# Intervalo de cada zona\np = apoyan / personas\nee = sqrt(p * (1 - p) / personas)\ncbind(desde = p - qnorm(0.975) * ee, hasta = p + qnorm(0.975) * ee)`,
    pie: "Los valores iniciales salen de datos/votantes.csv. Con pocas personas en una categoría se usa una prueba exacta, como la de Fisher.",
  };

  // Muestras relacionadas --------------------------------------------------------------------------------------
  const SALTO = (() => { const u = E.azar(19); return Array.from({ length: 120 }, () => u() - 0.5); })();
  function mediciones(e) {
    if (e.datos === "libro") return { antes: D.rendimiento.map((r) => r[0]), despues: D.rendimiento.map((r) => r[1]) };
    const u = E.azar(e.semilla * 41011 + 7), antes = [], despues = [], acota = (v) => Math.max(0, Math.min(100, v));
    for (let i = 0; i < e.n; i++) {
      const a = E.rnorm(u), b = e.r * a + Math.sqrt(1 - e.r * e.r) * E.rnorm(u);
      antes.push(acota(48 + 11 * a)); despues.push(acota(48 + e.cambio + 11 * b));
    }
    return { antes, despues };
  }
  SIMS["muestras-relacionadas"] = {
    estado: { datos: "libro", analisis: "pares", cambio: 7, r: 0.5, n: 40, semilla: 2 },
    controles: [
      { tipo: "lista", k: "datos", nombre: "Datos", grupos: [[null, [["libro", "Puntajes del capítulo 7"], ["simulados", "Simulados"]]]] },
      { tipo: "rango", k: "cambio", nombre: "Cambio medio en la población", min: 0, max: 12, paso: 1, fmt: (v) => plural(v, "punto", "puntos"), si: (e) => e.datos === "simulados" },
      { tipo: "rango", k: "r", nombre: "Correlación entre las mediciones", min: 0, max: 0.95, paso: 0.05, fmt: (v) => num(v, 2), si: (e) => e.datos === "simulados" },
      { tipo: "rango", k: "n", nombre: "Estudiantes", min: 10, max: 100, paso: 5, si: (e) => e.datos === "simulados" },
      { tipo: "acciones", ops: [["Generar otros datos", (e) => { e.semilla++; }]], si: (e) => e.datos === "simulados" },
      { tipo: "opciones", k: "analisis", grupo: "Prueba", nombre: "Prueba t para muestras", ops: [["pares", "Relacionadas"], ["grupos", "Independientes"]] },
    ],
    calcular(e) {
      const { antes, despues } = mediciones(e), n = antes.length, dif = despues.map((v, i) => v - antes[i]), m = E.media(dif), sd = E.desviacion(dif), ee = sd / Math.sqrt(n), h = E.qt(0.975, n - 1) * ee, t = m / ee;
      const pares = { diferencia: m, ee, t, gl: n - 1, p: 2 * E.pt(-Math.abs(t), n - 1), desde: m - h, hasta: m + h }, grupos = E.pruebaT(despues, antes);
      return { n, antes, despues, dif, sd, r: E.regresion(antes, despues).r, suben: dif.filter((v) => v > 0).length, pares, grupos, actual: e.analisis === "pares" ? pares : grupos };
    },
    preparar: (e, av) => ({ ...e, analisis: av <= 4 ? "grupos" : "pares" }),
    pasos: [
      { titulo: "Dos mediciones", texto: (e, d) => `Los mismos ${d.n} estudiantes rinden la prueba antes y después de un programa. La media pasa de ${num(E.media(d.antes), 1)} a ${num(E.media(d.despues), 1)} puntos.` },
      { titulo: "Muestras independientes", texto: (e, d) => `Si se tratan como muestras independientes, el error estándar incluye las diferencias que ya existen entre unos estudiantes y otros. El intervalo va de ${num(d.grupos.desde, 1)} a ${num(d.grupos.hasta, 1)} puntos.` },
      { titulo: "Pares", texto: (e, d) => `Cada línea une los dos puntajes de un estudiante. ${plural(d.suben, "estudiante sube", "estudiantes suben")} su puntaje. ${d.r > 0.2 ? "Quienes tenían un puntaje alto antes suelen tenerlo también después." : "Un puntaje alto antes no anticipa uno alto después."}` },
      { titulo: "Diferencias", texto: (e, d) => `De cada estudiante se conserva un dato: el puntaje de después menos el de antes. Las diferencias tienen una desviación estándar de ${num(d.sd, 1)} puntos.` },
      { titulo: "Prueba para muestras relacionadas", texto: (e, d) => `El error estándar se calcula con las diferencias, sin incluir la variación entre estudiantes. La media es la misma, ${num(d.pares.diferencia, 1)} puntos, y el intervalo va de ${num(d.pares.desde, 1)} a ${num(d.pares.hasta, 1)}.` },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, chico = W < 600, par = e.analisis === "pares", t = (a, b) => tramo(av, a, b);
      const lineas = guiado ? t(2, 2.6) : par ? 1 : 0, vuela = guiado ? t(3, 3.8) : par ? 1 : 0;
      // Puntajes de cada estudiante
      const x0 = 36, xa = chico ? 84 : x0 + 62, xb = chico ? W - 60 : Math.round(W * 0.42) - 44, xf = chico ? W - 8 : Math.round(W * 0.42), y0 = 30, y1 = chico ? 156 : 300, sy = escala(0, 100, y1, y0);
      let s = ejeY(sy, x0, xf, "Puntaje (0 a 100)", { lista: chico ? [0, 50, 100] : [0, 25, 50, 75, 100] });
      s += texto(xa, y1 + 18, "Antes", "middle") + texto(xb, y1 + 18, "Después", "middle");
      const dx = (i) => (1 - lineas) * SALTO[i] * 34;
      s += capa(lineas * 0.55, d.dif.map((v, i) => linea(xa, sy(d.antes[i]), xb, sy(d.despues[i]), v < 0 ? C.ocre : C.azul, 1.3)).join(""));
      s += capa(1, d.dif.map((v, i) => punto(xa + dx(i), sy(d.antes[i]), chico ? 2.6 : 3.4, C.azul, 'fill-opacity="0.65"') + punto(xb + dx(i), sy(d.despues[i]), chico ? 2.6 : 3.4, v < 0 && lineas > 0.5 ? C.ocre : C.azul, 'fill-opacity="0.65"')).join(""));
      const ma = sy(E.media(d.antes)), mb = sy(E.media(d.despues));
      s += linea(xa - 20, ma, xa + 20, ma, C.tinta, 3.4) + linea(xb - 20, mb, xb + 20, mb, C.tinta, 3.4);

      // Diferencias e intervalos, en el mismo eje
      const px0 = chico ? 10 : xf + 40, px1 = W - 10, sx = escala(-30, 40, px0, px1), acota = (v) => Math.max(-30, Math.min(40, v)), yb = chico ? y1 + 94 : 176, bin = 2.5, pila = {};
      s += texto(chico ? 2 : px0, chico ? y1 + 44 : y0 - 12, "Diferencia de cada estudiante", "start", 'class="df-eje" data-eje="vertical"');
      const orden = d.dif.map((v, i) => [Math.floor(acota(v) / bin), i]), alturas = d.dif.map(() => 0);
      for (const [k, i] of orden) alturas[i] = pila[k] = (pila[k] || 0) + 1;
      const tope = Math.max(...Object.values(pila)), r = Math.min(chico ? 3 : 4.4, (yb - (chico ? y1 + 52 : y0)) / tope / 2);
      s += capa(guiado ? t(3, 3.2) : par ? 1 : 0, d.dif.map((v, i) => {
        const fx = sx((orden[i][0] + 0.5) * bin), fy = yb - r - (alturas[i] - 1) * 2 * r;
        return punto(mezcla(xb, fx, vuela), mezcla(sy(d.despues[i]), fy, vuela), P(r * 0.94), v < 0 ? C.ocre : C.azul, 'fill-opacity="0.8"');
      }).join(""));
      s += capa(guiado || par ? 0 : 1, texto(sx(0) + 10, yb - 22, "Esta prueba no las usa", "start", 'class="df-eje"'));
      s += linea(px0, yb, px1, yb, C.tinta, 1);
      const yi = yb + (chico ? 29 : 52), cada = chico ? 28 : 44, fin = yi + cada + 14;
      s += linea(sx(0), yb - (chico ? 40 : 110), sx(0), fin, C.tinta, 1.4, 'stroke-dasharray="4 4"');
      const fila = (i, nombre, q, activo, ver) => {
        const y = yi + i * cada, c = activo ? C.magenta : C.gris;
        return capa(ver, linea(sx(acota(q.desde)), y, sx(acota(q.hasta)), y, c, activo ? 4.5 : 3, 'stroke-linecap="round"') + punto(sx(acota(q.diferencia)), y, activo ? 5.5 : 4.5, c) + texto(px0, y - 9, nombre, "start", activo ? 'font-weight="600"' : ""));
      };
      s += fila(0, "Relacionadas", d.pares, guiado ? av > 4 : par, guiado ? t(4, 4.6) : 1) + fila(1, "Independientes", d.grupos, guiado ? av <= 4 : !par, guiado ? t(1, 1.6) : 1);
      s += ejeX(sx, fin, chico ? "Diferencia (después \u2212 antes)" : "Diferencia de medias e intervalo de confianza de 95\u00a0%", { lista: [-20, 0, 20, 40] });
      if (!guiado && !chico && par) {
        const i = alturas.reduce((m, h, k) => (orden[k][0] < orden[m][0] ? k : m), 0), x = sx((orden[i][0] + 0.5) * bin);
        if (x - px0 > 60) s += apunte("cada punto es el\ncambio de un\nestudiante", [px0, y0 + 26], [x, yb - 2 * r - 4], { curva: -0.12 });
      }
      return { alto: Math.max(y1 + 34, fin + 50), svg: s };
    },
    leyenda: (e) => (e.analisis === "pares" ? [[C.azul, "Sube"], [C.ocre, "Baja"], [C.tinta, "Media"], [C.magenta, "Intervalo de la prueba elegida"]] : [[C.tinta, "Media"], [C.magenta, "Intervalo de la prueba elegida"]]),
    cifras: (e, d) => [["Diferencia de medias", num(d.actual.diferencia, 1)], ["Error estándar", num(d.actual.ee, 2), C.magenta], ["Estadístico t", num(d.actual.t, 2)], ["Valor p", valorP(d.actual.p)]],
    lectura(e, d) {
      const [a, b] = [d.pares, d.grupos], si = (q) => q.p <= 0.05, veces = b.ee / a.ee;
      const base = e.analisis === "pares" ? `La prueba usa solo las diferencias de cada estudiante. ${si(a) ? "Con un \u03b1 de 5\u00a0%, se rechaza que el cambio medio sea 0." : "Con un \u03b1 de 5\u00a0%, no se rechaza que el cambio medio sea 0."}`
        : `La prueba trata las mediciones como si fueran de personas distintas, aunque son de los mismos estudiantes. ${si(b) ? "Con un \u03b1 de 5\u00a0%, se rechaza que las medias sean iguales." : "Con un \u03b1 de 5\u00a0%, no se rechaza que las medias sean iguales."}`;
      const nota = veces > 1.15 ? ` Los dos puntajes de cada estudiante se parecen (<i>r</i> = ${num(d.r, 2)}), y por eso el error estándar para muestras independientes es ${num(veces, 1)} veces el otro.` : ` Los dos puntajes de cada estudiante casi no se relacionan (<i>r</i> = ${num(d.r, 2)}), y por eso los dos errores estándar son parecidos.`;
      return base + nota;
    },
    codigo(e) {
      const datos = e.datos === "libro" ? 'rendimiento = read_csv("datos/rendimiento.csv")' : `z = rnorm(${e.n})\nrendimiento = data.frame(\n  antes = 48 + 11 * z,\n  después = ${48 + e.cambio} + 11 * (${Number(e.r.toFixed(2))} * z + sqrt(1 - ${Number(e.r.toFixed(2))}^2) * rnorm(${e.n}))\n)`;
      return `${datos}\n\nt.test(rendimiento$después, rendimiento$antes, paired = ${e.analisis === "pares" ? "TRUE" : "FALSE"})\n\n# Correlación entre las dos mediciones\ncor(rendimiento$antes, rendimiento$después)`;
    },
    pie: "Un cambio significativo no indica su causa. Sin un grupo que no reciba el programa, no se puede saber cuánto habrían cambiado los puntajes sin él.",
  };

  // ANOVA ------------------------------------------------------------------------------------------
  // Distancia de cada sector a la media general en datos/base_satisfaccion.csv
  const SECTORES = [["Educación", 0.45], ["Finanzas", -0.41], ["Manufactura", -2.05], ["Salud", 1.52], ["Tecnología", 0.49]];
  const RUIDO5 = (() => { const u = E.azar(41); return SECTORES.map(() => Array.from({ length: 40 }, () => [u(), u() - 0.5])); })();
  SIMS.anova = {
    estado: { entre: 0.5, dentro: 1.4, n: 15 },
    controles: [
      { tipo: "rango", k: "entre", nombre: "Diferencia entre sectores", min: 0, max: 1.2, paso: 0.1, fmt: (v) => (v === 0 ? "Ninguna" : `${num(100 * v)}\u00a0%`) },
      { tipo: "rango", k: "dentro", nombre: "Desviación dentro de cada sector", min: 0.4, max: 1.6, paso: 0.1, fmt: (v) => num(v, 1) },
      { tipo: "rango", k: "n", nombre: "Personas por sector", min: 5, max: 40, paso: 5 },
    ],
    calcular(e) {
      const grupos = SECTORES.map(([, m], g) => E.estandarizar(RUIDO5[g].slice(0, e.n).map((r) => r[0])).map((z) => 5 + e.entre * m + e.dentro * z));
      const a = E.anova(grupos);
      return { grupos, ...a, eta: a.entre / (a.entre + a.dentro) };
    },
    preparar: (e) => (e.entre ? e : { ...e, entre: 0.5 }),
    pasos: [
      { titulo: "Todas las personas", texto: (e, d) => `Cada punto es la satisfacción de una persona. La línea marca la media general, ${num(d.general, 1)}.` },
      { titulo: "Sectores", texto: "Las mismas personas se separan según el sector donde trabajan, y cada sector tiene su propia media." },
      { titulo: "Variación entre sectores", texto: "Cada barra va de la media general a la media del sector. Mide cuánto se diferencian los sectores." },
      { titulo: "Variación dentro de los sectores", texto: "Las líneas finas van de cada persona a la media de su sector. Es la variación que el sector no explica." },
      { titulo: "Estadístico F", texto: (e, d) => `F compara las dos variaciones: ${num(d.cmEntre, 2)} dividido entre ${num(d.cmDentro, 2)} es ${num(d.f, 1)}. Si los sectores fueran iguales en la población, estaría cerca de 1.` },
    ],
    dibujar(e, d, W, av) {
      const p = (i) => (av === undefined ? 1 : tramo(av, i, i + 1));
      const x0 = 12, x1 = W - 12, sx = escala(-0.5, 10.5, x0, x1), chico = this.compacto, y0 = 22, paso = chico ? 38 : 50, abajo = chico ? 13 : 17, y1 = y0 + 5 * paso + 4, medio = (y0 + y1) / 2;
      let s = linea(sx(d.general), y0 - 6, sx(d.general), y1, C.tinta, 1.6, 'stroke-dasharray="5 4"') + texto(sx(d.general), 13, `Media general: ${num(d.general, 1)}`, "middle");
      const sep = p(1);
      SECTORES.forEach(([nombre], g) => {
        const y = y0 + paso * (g + 0.5) + (chico ? 5 : 8), m = d.medias[g];
        s += capa(sep, texto(2, y - (chico ? 9 : 21), nombre, "start", 'font-weight="600"') + linea(x0, y + abajo, x1, y + abajo, C.suave));
        let hilos = "", puntos = "";
        d.grupos[g].forEach((x, i) => {
          const yy = mezcla(medio + RUIDO5[g][i][1] * (chico ? 130 : 170), y + RUIDO5[g][i][1] * (chico ? 20 : 26), sep);
          hilos += linea(sx(m), yy, sx(x), yy, C.azul, 1, 'stroke-opacity="0.45"');
          puntos += punto(sx(x), yy, 3.6, C.azul, 'fill-opacity="0.7" stroke="#fff" stroke-width="0.6"');
        });
        s += capa(p(3), hilos) + puntos;
        s += capa(p(2), linea(sx(d.general), y, mezcla(sx(d.general), sx(m), p(2)), y, C.ocre, 6) + linea(sx(m), y - abajo + 3, sx(m), y + abajo - 3, C.ocre, 4, 'stroke-linecap="round"'));
      });
      s += ejeX(sx, y1, "Satisfacción laboral (0 a 10)", { lista: [0, 2, 4, 6, 8, 10] });
      // Las dos variaciones, con la misma escala
      const yb = y1 + (chico ? 76 : 78), cada = chico ? 36 : 42, tope = Math.max(d.cmEntre, d.cmDentro), k = (x1 - x0 - 60) / tope;
      let b = "";
      [["Variación entre sectores", d.cmEntre, C.ocre], ["Variación dentro de los sectores", d.cmDentro, C.azul]].forEach(([t, v, color], i) => {
        const y = yb + i * cada;
        b += texto(2, y - 5, t) + barra(2, y, Math.max(1.5, v * k), 13, color, 'rx="3"') + texto(2 + Math.max(1.5, v * k) + 7, y + 11, num(v, 2), "start", 'font-weight="600"');
      });
      s += capa(p(4), b);
      if (av === undefined && W > 600) {
        const lejos = d.medias.map((m) => Math.abs(m - d.general)), g = lejos.indexOf(Math.max(...lejos)), y = y0 + paso * (g + 0.5) + 8, m = d.medias[g];
        if (lejos[g] > 0.5 && Math.max(...d.grupos[g]) < 7.4) s += apunte("distancia entre este sector\ny la media general", [x1 - 172, y - 6], [sx(Math.max(m, d.general)) + 3, y - 1], { curva: 0.12 });
      }
      return { alto: yb + cada + 20, svg: s };
    },
    leyenda: [[C.ocre, "Entre sectores"], [C.azul, "Dentro de los sectores"]],
    cifras: (e, d) => [["Cuadrado medio entre", num(d.cmEntre, 2), C.ocre], ["Cuadrado medio dentro", num(d.cmDentro, 2), C.azul],
      ["Estadístico F", numCero(d.f)], ["Valor p", valorP(d.p), C.magenta]],
    lectura(e, d) {
      if (e.entre === 0) return "Las cinco muestras tienen la misma media: toda la variación está dentro de los sectores y F es 0.";
      return d.p <= 0.05 ? `F compara dos cuadrados medios: el que hay entre sectores es ${num(d.f, 1)} veces el que hay dentro de ellos. Con un \u03b1 de 5\u00a0%, se rechaza que todas las medias sean iguales. La prueba no indica cuáles difieren, y para eso se comparan los sectores por pares. El sector explica el ${pct(d.eta, 0)} de la variación de la satisfacción (eta cuadrado).`
        : `La variación entre sectores es ${numCero(d.f)} veces la que hay dentro de ellos. Con un \u03b1 de 5\u00a0%, no se rechaza que las medias sean iguales: diferencias como estas pueden deberse al azar del muestreo.`;
    },
    codigo: (e) => `medias = c(${SECTORES.map(([, m]) => Number((5 + e.entre * m).toFixed(3))).join(", ")})\n\ndatos = tibble(\n  sector = rep(c(${SECTORES.map((x) => `"${x[0]}"`).join(", ")}), each = ${e.n}),\n  media = rep(medias, each = ${e.n})\n) %>%\n  group_by(sector) %>%\n  mutate(satisfaccion = media + ${num(e.dentro, 1)} * scale(runif(${e.n}))[, 1]) %>%\n  ungroup()\n\nmodelo = aov(satisfaccion ~ sector, data = datos)\nsummary(modelo)\n\n# Eta cuadrado\nsumas = summary(modelo)[[1]][["Sum Sq"]]\nsumas[1] / sum(sumas)`,
    pie: "Los datos son simulados. Con 100 % de diferencia, las distancias entre sectores son las de datos/base_satisfaccion.csv.",
  };

  // Comparaciones múltiples ----------------------------------------------------------------------------------
  const RAMAS = ["Salud", "Educación", "Comercio", "Industria", "Finanzas", "Transporte"];
  const AJUSTES = { ninguno: "Sin ajuste", bonferroni: "Bonferroni", tukey: "Tukey" };
  const RUIDO_RAMAS = (() => { const u = E.azar(41); return Array.from({ length: 60 }, () => u() - 0.5); })();
  SIMS["comparaciones-multiples"] = {
    estado: { k: 5, n: 20, ajuste: "ninguno", estudio: 1, semilla: 5 },
    controles: [
      { tipo: "rango", k: "k", nombre: "Sectores", min: 3, max: 6, paso: 1 },
      { tipo: "rango", k: "n", nombre: "Personas por sector", min: 10, max: 60, paso: 5 },
      { tipo: "opciones", k: "ajuste", grupo: "Prueba", nombre: "Ajuste por comparaciones", ops: Object.entries(AJUSTES) },
      { tipo: "rango", k: "estudio", grupo: "Estudios simulados", nombre: "Estudio a la vista", min: 1, max: 100, paso: 1 },
      { tipo: "acciones", ops: [["Generar otros 100 estudios", (e) => { e.semilla++; }]] },
    ],
    calcular(e) {
      const clave = [e.k, e.n, e.semilla].join("|");
      if (!this.memoria || this.memoria.clave !== clave) {
        // En todos los estudios los sectores tienen la misma media en la población: cada rechazo es un error tipo I
        const u = E.azar(e.semilla * 32452843 + e.k * 101 + e.n), gl = e.k * (e.n - 1), pares = [];
        for (let a = 0; a < e.k; a++) for (let b = a + 1; b < e.k; b++) pares.push([a, b]);
        const estudios = Array.from({ length: 100 }, () => {
          const grupos = Array.from({ length: e.k }, () => Array.from({ length: e.n }, () => 5 + 1.5 * E.rnorm(u))), medias = grupos.map(E.media);
          const cm = grupos.reduce((s, g, i) => s + g.reduce((r, v) => r + (v - medias[i]) ** 2, 0), 0) / gl;
          return { grupos, medias, ee: Math.sqrt(2 * cm / e.n), dif: pares.map(([a, b]) => medias[a] - medias[b]) };
        });
        this.memoria = { clave, gl, pares, m: pares.length, estudios, critico: { ninguno: E.qt(0.975, gl) }, alguno: {} };
      }
      const d = this.memoria;
      // La distribución de Tukey es lenta de calcular: solo se obtiene el ajuste elegido
      if (d.alguno[e.ajuste] === undefined) {
        if (e.ajuste !== "ninguno") d.critico[e.ajuste] = e.ajuste === "tukey" ? E.qtukey(0.95, e.k, d.gl) / Math.SQRT2 : E.qt(1 - 0.025 / d.m, d.gl);
        d.alguno[e.ajuste] = e.ajuste === "tukey" ? 0.05 : 1 - E.ptukey(d.critico[e.ajuste] * Math.SQRT2, e.k, d.gl);
      }
      const c = d.critico[e.ajuste], errores = d.estudios.map((s) => s.dif.filter((v) => Math.abs(v) > c * s.ee).length);
      return { ...d, errores, actual: d.estudios[e.estudio - 1], con: errores.filter(Boolean).length, propios: errores[e.estudio - 1], prob: d.alguno[e.ajuste] };
    },
    preparar: (e, av) => ({ ...e, ajuste: av <= 4 ? "ninguno" : e.ajuste === "ninguno" ? "tukey" : e.ajuste }),
    pasos: [
      { titulo: "Sectores", texto: (e) => `Cada punto es la satisfacción laboral de una persona. En la población simulada, los ${e.k} sectores tienen la misma media. Las muestras difieren solo por azar.` },
      { titulo: "Una comparación", texto: (e) => `Se comparan dos sectores con el intervalo de confianza de su diferencia. Si no incluye el 0, se rechaza H\u2080. Como las medias son iguales en la población, eso sería un error tipo I, que ocurre en 5\u00a0% de los casos.` },
      { titulo: "Todas las comparaciones", texto: (e, d) => `Con ${e.k} sectores hay ${d.m} pares. Cada comparación adicional aumenta la probabilidad de cometer al menos un error. En este estudio, ${d.propios === 0 ? "ningún intervalo deja" : d.propios === 1 ? "1 intervalo deja" : `${d.propios} intervalos dejan`} fuera el 0.` },
      { titulo: "Cien estudios", texto: (e, d) => `Cada cuadrado es un estudio como este. En ${d.con} de los 100 se comete al menos un error tipo I, aunque cada comparación use un \u03b1 de 5\u00a0%.` },
      { titulo: "Ajuste", texto: (e, d) => `${AJUSTES[e.ajuste]} amplía los intervalos según la cantidad de comparaciones. Ahora ${d.con === 0 ? "ninguno de los 100 estudios tiene" : `${d.con} de los 100 estudios ${d.con === 1 ? "tiene" : "tienen"}`} algún error tipo I.` },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), chico = W < 600;
      const fila = chico ? 13 : 19, y0 = chico ? 16 : 26, y1 = y0 + 15 * fila + 4, corte = chico ? W : Math.round(W * 0.66), x0 = chico ? 136 : 158, x1 = corte - 10;
      const sx = escala(-4, 4, x0, x1), acota = (v) => Math.max(-4, Math.min(4, v)), s1 = d.actual, alto1 = 15 * fila / d.m;
      const ancho = (guiado ? mezcla(d.critico.ninguno, d.critico[e.ajuste], tramo(av, 4, 4.8)) : d.critico[e.ajuste]) * s1.ee;
      // Personas de cada sector, al inicio del recorrido
      const sg = escala(0, 10, x0, x1), hg = 15 * fila / e.k, verG = guiado ? 1 - tramo(av, 1, 1.4) : 0;
      let g = "";
      if (verG > 0) g = s1.medias.map((m, i) => { const y = y0 + hg * (i + 0.5);
        return texto(2, y + 4, RAMAS[i]) + s1.grupos[i].map((v, j) => punto(sg(v), y + RUIDO_RAMAS[j] * hg * 0.55, 3, C.azul, 'fill-opacity="0.6"')).join("") + linea(sg(m), y - hg * 0.36, sg(m), y + hg * 0.36, C.tinta, 3); }).join("") + ejeX(sg, y1, "Satisfacción laboral (0 a 10)", { lista: [0, 5, 10] });
      let s = capa(verG, g), q = "";
      const verQ = guiado ? tramo(av, 1.3, 1.6) : 1;
      q += linea(sx(0), y0 - 6, sx(0), y1, C.tinta, 1.6, 'stroke-dasharray="5 4"') + ejeX(sx, y1, chico ? "Diferencia de medias" : "Diferencia entre las medias, con su intervalo de confianza", { lista: [-4, -2, 0, 2, 4] });
      d.pares.forEach(([a, b], i) => {
        const y = y0 + alto1 * (i + 0.5), v = s1.dif[i], fuera = Math.abs(v) > ancho, color = fuera ? C.magenta : C.azul;
        const ve = !guiado || i === 0 ? 1 : tramo(av, 2 + 0.6 * i / d.m, 2.3 + 0.6 * i / d.m);
        q += capa(ve, texto(2, y + 4, `${RAMAS[a]} y ${RAMAS[b]}`, "start", fuera ? 'font-weight="600"' : "") + linea(sx(acota(v - ancho)), y, sx(acota(v + ancho)), y, color, fuera ? 3 : 2) + punto(sx(acota(v)), y, 4, color));
      });
      s += capa(verQ, q);
      // Un cuadrado por estudio
      const col = chico ? 20 : 10, lado = chico ? Math.min(16, (W - 4) / 20) : Math.min(24, (W - corte - 24) / 10), gx = chico ? (W - 20 * lado) / 2 : W - 10 * lado - 2, gy = chico ? y1 + 80 : y0 + 26;
      let c = chico ? texto(2, gy - 10, `Con error tipo I: ${d.con} de 100 estudios`, "start", 'font-weight="600"') : texto(gx, gy - 28, "Estudios con error tipo I", "start", 'class="df-eje"') + texto(gx, gy - 9, `${d.con} de 100`, "start", 'font-weight="600"');
      d.errores.forEach((n, i) => {
        const x = gx + (i % col) * lado, y = gy + Math.floor(i / col) * lado, este = i === e.estudio - 1;
        c += barra(x + 1, y + 1, lado - 2, lado - 2, n ? C.magenta : C.suave, `rx="3" stroke="${este ? C.tinta : "none"}" stroke-width="2"`);
      });
      s += capa(t(3, 3.6), c);
      if (!guiado && !chico) s += apunte("cada cuadro es un estudio\ncon todas las medias iguales", [W - 2, gy + 10 * lado + 40], [gx + 3.5 * lado, gy + 10 * lado + 1], { ancla: "end", curva: 0.2 });
      return { alto: chico ? gy + 5 * lado + 6 : y1 + 50, svg: s };
    },
    leyenda: [[C.azul, "El intervalo incluye el 0"], [C.magenta, "Error tipo I"]],
    cifras: (e, d) => [["Comparaciones", num(d.m)], ["Errores en este estudio", num(d.propios), C.magenta], ["Probabilidad de al menos uno", pct(d.prob)]],
    lectura(e, d) {
      const base = `Las medias son iguales en la población, así que toda diferencia significativa es un error tipo I. Con ${d.m} comparaciones, la probabilidad de cometer al menos uno es de ${pct(d.prob)}.`;
      return { ninguno: `${base} Cada comparación por separado tiene un \u03b1 de 5\u00a0%.`, bonferroni: `${base} Bonferroni divide el \u03b1 entre el número de comparaciones: ${pct(0.05 / d.m, 2)} para cada una.`,
        tukey: `${base} Tukey fija en 5\u00a0% la probabilidad de cometer algún error en todo el conjunto.` }[e.ajuste];
    },
    codigo(e) {
      const prueba = { ninguno: 'pairwise.t.test(datos$satisfaccion, datos$sector, p.adjust.method = "none")', bonferroni: 'pairwise.t.test(datos$satisfaccion, datos$sector, p.adjust.method = "bonferroni")', tukey: "TukeyHSD(aov(satisfaccion ~ sector, data = datos))" }[e.ajuste];
      const p = e.ajuste === "tukey" ? 'TukeyHSD(aov(satisfaccion ~ sector))$sector[, "p adj"]' : `pairwise.t.test(satisfaccion, sector,\n                      p.adjust.method = "${e.ajuste === "ninguno" ? "none" : "bonferroni"}")$p.value`;
      return `sectores = c(${RAMAS.slice(0, e.k).map((r) => `"${r}"`).join(", ")})\ndatos = data.frame(sector = rep(sectores, each = ${e.n}))\n\n# Todos los sectores tienen la misma media en la población\ndatos$satisfaccion = rnorm(${e.k * e.n}, mean = 5, sd = 1.5)\n${prueba}\n\n# Cien estudios: cantidad con al menos un error tipo I\nsector = datos$sector\ncon_error = replicate(100, {\n  satisfaccion = rnorm(${e.k * e.n}, mean = 5, sd = 1.5)\n  p = ${p}\n  any(p < 0.05, na.rm = TRUE)\n})\nsum(con_error)`;
    },
    pie: "Los datos son simulados. En una investigación no se sabe si las medias son iguales en la población, por eso el ajuste se decide antes de ver los resultados.",
  };

  // Valores y rangos -------------------------------------------------------------------------------------
  // Horas libres por semana de dos grupos pequeños. Ningún valor se repite entre grupos, así que no hay empates.
  const HORAS_A = [12.5, 16.5, 8.5, 14.5, 20.5, 10.5, 13.5, 17.5, 9.5, 15.5], HORAS_B = [14, 18, 9, 15, 22, 12, 13, 19, 10, 16];
  SIMS.rangos = {
    estado: { dif: 6, extra: 0, n: 6, prueba: "t" },
    miniatura: { extra: 30, prueba: "rangos" },
    controles: [
      { tipo: "rango", k: "extra", nombre: "Horas que se suman al valor más alto", min: 0, max: 60, paso: 1 },
      { tipo: "rango", k: "dif", nombre: "Horas que se suman a todo el grupo B", min: 0, max: 12, paso: 1 },
      { tipo: "opciones", k: "n", nombre: "Personas por grupo", ops: [[3, "3"], [6, "6"], [10, "10"]] },
      { tipo: "opciones", k: "prueba", grupo: "Prueba", nombre: "Prueba para comparar los grupos", ops: [["t", "Prueba t"], ["rangos", "Mann-Whitney"]] },
    ],
    calcular(e) {
      const a = HORAS_A.slice(0, e.n), b = HORAS_B.slice(0, e.n).map((v) => v + e.dif), alto = b.indexOf(Math.max(...b));
      b[alto] += e.extra;
      const todos = [...a, ...b].sort((x, y) => x - y), rango = (v) => todos.indexOf(v) + 1, ra = a.map(rango), rb = b.map(rango);
      const t = E.pruebaT(b, a), u = E.mannWhitney(b, a);
      return { a, b, alto, ra, rb, t, u, p: e.prueba === "t" ? t.p : u.p };
    },
    preparar: (e, av) => ({ ...e, dif: 6, n: 6, extra: av > 3 ? 60 * tramo(av, 3, 4) : 0, prueba: av > 1 ? "rangos" : "t" }),
    pasos: [
      { titulo: "Valores", texto: (e, d) => `Cada punto es una persona y su posición indica sus horas libres por semana. La media del grupo B supera en ${num(d.t.diferencia, 1)} horas a la del grupo A.` },
      { titulo: "Rangos", texto: (e, d) => `Se ordenan las ${2 * e.n} personas de menor a mayor. El rango es el lugar que ocupa cada una: 1 para quien tiene menos horas y ${2 * e.n} para quien tiene más.` },
      { titulo: "Comparación de rangos", texto: (e, d) => `Si los grupos fueran iguales, los rangos altos y bajos se repartirían entre ambos. Aquí el rango medio es ${num(E.media(d.ra), 1)} en el grupo A y ${num(E.media(d.rb), 1)} en el B.` },
      { titulo: "Un valor extremo", texto: (e, d) => `El valor más alto del grupo B sube a ${num(d.b[d.alto], 0)} horas. La media del grupo cambia mucho, pero esa persona sigue en el último lugar y los rangos son los mismos.` },
      { titulo: "Dos valores p", texto: (e, d) => `La diferencia de medias aumentó, pero el valor p de la prueba t también, hasta ${num(d.t.p, 3)}, porque el valor extremo aumenta la dispersión. El de Mann-Whitney se mantiene en ${num(d.u.p, 3)}.` },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, t = (a, b) => tramo(av, a, b), chico = W < 600, r = chico ? 4.5 : 6, rangos = guiado ? t(1, 1.8) : 1;
      const x0 = chico ? 22 : 74, x1 = W - 14, sx = escala(0, 100, x0, x1), ye = chico ? 40 : 44, yA = ye + (chico ? 20 : 26), yB = yA + (chico ? 26 : 34), y1 = yB + 12;
      const rotuloA = chico ? texto(2, yA + 4, "A", "start", 'font-weight="600"') + texto(2, yB + 4, "B", "start", 'font-weight="600"') : texto(2, yA + 4, "Grupo A") + texto(2, yB + 4, "Grupo B");
      let s = texto(2, 14, "Horas libres por semana", "start", 'class="df-eje" data-eje="vertical"') + rotuloA + capa(1, [0, 20, 40, 60, 80, 100].map((v) => linea(sx(v), ye, sx(v), y1, C.suave) + texto(sx(v), ye - 7, String(v), "middle")).join("") + linea(x0, ye, x1, ye, C.tinta, 1));
      // Rangos: un lugar por persona, a la misma distancia
      const N = 2 * e.n, yr = y1 + (chico ? 66 : 92), lado = Math.min(chico ? 18 : 30, (x1 - x0) / N - (chico ? 0.5 : 2)), paso = (x1 - x0) / N, rx = (k) => x0 + (k - 0.5) * paso;
      const grupos = [[d.a, d.ra, yA, C.verde], [d.b, d.rb, yB, C.azul]];
      s += capa(rangos, texto(2, chico ? yr + lado / 2 + 16 : yr + 4, chico ? "Rangos de las " + N + " personas" : "Rangos", "start", chico ? 'class="df-eje"' : ""));
      s += capa(rangos * 0.75, grupos.map(([v, k, y, c]) => v.map((q, i) => linea(sx(q), y + r, mezcla(sx(q), rx(k[i]), rangos), mezcla(y + r, yr - lado / 2, rangos), c, 1.2)).join("")).join(""));
      s += capa(rangos, grupos.map(([v, k, y, c]) => v.map((q, i) => {
        const cx = mezcla(sx(q), rx(k[i]), rangos), cy = mezcla(y, yr, rangos);
        return `<rect x="${P(cx - lado / 2)}" y="${P(cy - lado / 2)}" width="${P(lado)}" height="${P(lado)}" rx="3" fill="${tinte(c, "#ffffff", 0.7)}" stroke="${c}"/>` + (paso < 17 && k[i] !== 1 && k[i] % 5 ? "" : texto(cx, cy + 4, String(k[i]), "middle", this.impresa ? 'style="font-size:12px"' : chico ? "" : 'font-weight="600"'));
      }).join("")).join(""));
      s += capa(1, grupos.map(([v, k, y, c]) => v.map((q) => punto(sx(q), y, r, c, 'stroke="#fff" stroke-width="1"')).join("") + linea(sx(E.media(v)), y - 12, sx(E.media(v)), y + 12, C.tinta, 3)).join(""));

      // Valor p de cada prueba en un mismo eje
      const yp = yr + lado / 2 + (chico ? 42 : 48), px0 = this.impresa ? 116 : chico ? 104 : 150, px = escala(0, 1, px0, x1 - 8), cada = chico ? 24 : 30, fin = yp + cada + 16, ver = guiado ? t(4, 4.5) : 1;
      const fila = (i, nombre, p, activa) => { const y = yp + i * cada, c = activa ? C.magenta : C.gris; return texto(2, y + 4, nombre, "start", activa ? 'font-weight="600"' : "") + linea(px(0), y, px(p), y, c, activa ? 4 : 2.5) + punto(px(p), y, activa ? 6 : 4.5, c) + texto(px(p) + 11, y + 4, valorP(p), "start", activa ? 'font-weight="600"' : ""); };
      s += capa(ver, `<rect x="${P(px(0))}" y="${P(yp - 14)}" width="${P(px(0.05) - px(0))}" height="${P(fin - yp + 14)}" fill="${tinte(C.magenta, "#ffffff", 0.8)}"/>` + fila(0, "Prueba t", d.t.p, guiado || e.prueba === "t") + fila(1, "Mann-Whitney", d.u.p, guiado || e.prueba === "rangos") + ejeX(px, fin, chico ? "Valor p" : "Valor p. La zona sombreada llega hasta 0.05", { lista: [0, 0.2, 0.4, 0.6, 0.8, 1], fmt: (v) => num(v, v % 1 ? 1 : 0) }));
      if (!guiado && !chico) {
        const [v, k] = d.a.concat(d.b).map((q, i) => [q, d.ra.concat(d.rb)[i]]).sort((a, b) => b[0] - a[0])[0], enB = d.b.includes(v), ya = (enB ? yB : yA) + r;
        if (v < 46) s += apunte("cada valor se reemplaza\npor su lugar en el orden", [sx(62), yA + 2], [mezcla(sx(v), rx(k), 0.35), mezcla(ya, yr - lado / 2, 0.35) - 2], { curva: -0.15 });
      }
      return { alto: fin + 48, svg: s };
    },
    leyenda: [[C.verde, "Grupo A"], [C.azul, "Grupo B"], [C.tinta, "Media"]],
    cifras: (e, d) => (e.prueba === "t" ? [["Diferencia de medias", num(d.t.diferencia, 1)], ["Error estándar", num(d.t.ee, 1)], ["Estadístico t", num(d.t.t, 2)], ["Valor p", valorP(d.p), C.magenta]]
      : [["Rango medio de A", num(E.media(d.ra), 1), C.verde], ["Rango medio de B", num(E.media(d.rb), 1), C.azul], ["Estadístico W", num(d.u.w, 0)], ["Valor p", valorP(d.p), C.magenta]]),
    lectura(e, d) {
      const si = d.p <= 0.05, minimo = 2 / E.combinaciones(2 * e.n, e.n);
      if (e.prueba === "t") return `Con un \u03b1 de 5\u00a0%, la prueba t ${si ? "rechaza" : "no rechaza"} que las medias sean iguales. ${e.extra >= 15 ? `Una sola persona, con ${num(d.b[d.alto], 0)} horas, aumenta la media del grupo B y también el error estándar.` : "Con grupos tan pequeños, un solo valor puede cambiar este resultado."}`;
      return `Con un \u03b1 de 5\u00a0%, la prueba de Mann-Whitney ${si ? "rechaza" : "no rechaza"} que los dos grupos tengan la misma distribución. ${minimo > 0.05 ? `Con ${e.n} personas por grupo, el menor valor p posible es ${num(minimo, 2)}, de modo que la prueba no puede rechazarla con ninguna muestra.` : "Esta prueba no compara las medias. Evalúa si los valores de un grupo tienden a ser mayores que los del otro."}`;
    },
    codigo: (e, d) => `a = c(${d.a.join(", ")})\nb = c(${d.b.join(", ")})\n\n${e.prueba === "t" ? "t.test(b, a)" : "# Lugar de cada persona en el grupo completo\nrank(c(a, b))\n\nwilcox.test(b, a)"}`,
    pie: "Los datos son simulados. La prueba se elige antes de ver los resultados. Aplicar las dos y conservar la de menor valor p aumenta el error tipo I.",
  };

  // Chi-cuadrado -----------------------------------------------------------------------------------------
  const NIVELES = [["Básica", 160], ["Media", 197], ["Superior", 143]];
  SIMS["chi-cuadrado"] = {
    estado: { a: 58.5, b: 47.5, c: 40.5, n: 500 },
    controles: [
      ...["a", "b", "c"].map((k, i) => ({ tipo: "rango", k, nombre: NIVELES[i][0], ...(i ? {} : { grupo: "Empleo informal según educación" }), min: 10, max: 90, paso: 0.5, fmt: (v) => `${num(v, 1)}\u00a0%` })),
      { tipo: "acciones", ops: [["Igualar porcentajes", (e, a) => a.llevar({ a: 49, b: 49, c: 49 })]] },
      { tipo: "rango", k: "n", grupo: "Muestra", nombre: "Personas encuestadas", min: 100, max: 5000, paso: 100, fmt: (v) => num(v) },
    ],
    calcular(e) {
      const tabla = NIVELES.map(([, t], i) => { const f = Math.round(t * e.n / 500), o = Math.round(f * e["abc"[i]] / 100); return [o, f - o]; });
      const c = E.chiCuadrado(tabla);
      return { tabla, ...c, v: Math.sqrt(c.chi / c.total) };
    },
    pasos: [
      { titulo: "Conteos observados", texto: (e, d) => `Cada fila es un nivel educativo. Entre las personas con educación básica, ${d.tabla[0][0]} tienen empleo informal y ${d.tabla[0][1]}, formal.` },
      { titulo: "Conteos esperados", texto: (e, d) => `En el total, ${pct(d.columnas[0] / d.total)} tiene empleo informal. Si el nivel educativo no tuviera relación con el empleo, ese porcentaje se repetiría en cada fila.` },
      { titulo: "Diferencias", texto: "La diferencia entre lo observado y lo esperado se eleva al cuadrado y se divide entre lo esperado. El área de cada cuadrado magenta es ese resultado, sumado por fila." },
      { titulo: "Estadístico", texto: (e, d) => `La suma es ${num(d.chi, 2)}. Con ${d.gl} grados de libertad, si no hubiera relación, se superaría ese valor en ${d.p < 0.001 ? "menos de 0.1\u00a0%" : pct(d.p)} de las muestras.` },
    ],
    // Para el libro: las mismas partes en secciones
    secciones(e, d, W) {
      const x0 = 0, xs = W - 40, sx = escala(0, 1, x0, W), total = d.columnas[0] / d.total, h = 26, fila = 84;
      let a = "";
      d.tabla.forEach(([inf, formal], i) => {
        const y = 22 + i * fila, corte = sx(inf / d.filas[i]), esp = d.esperados[i], [da, dw] = [Math.min(corte, sx(total)), Math.abs(corte - sx(total))];
        a += texto(0, y - 7, `<tspan font-weight="600">${NIVELES[i][0]}</tspan>, ${plural(d.filas[i], "persona", "personas")}`);
        a += barra(0, y, corte, h, C.azul) + barra(corte, y, W - corte, h, "#cbc2c6") + linea(sx(total), y, sx(total), y + h, C.tinta, 2.4) + linea(da, y + h + 7, da + dw, y + h + 7, C.magenta, 2) + [da, da + dw].map((q) => linea(q, y + h + 3, q, y + h + 11, C.magenta, 2)).join("");
        a += `<text x="8" y="${y + 17}" class="df-claro">${inf}</text><text x="${W - 8}" y="${y + 17}" text-anchor="end" class="df-lleno-texto">${formal}</text>`;
        a += texto(0, y + h + 19, `Esperado: ${num(esp[0], 1)}`) + texto(W, y + h + 19, `Esperado: ${num(esp[1], 1)}`, "end") + texto(da + dw / 2, y + h + 26, `${inf > esp[0] ? "+" : ""}${num(inf - esp[0], 1)}`, "middle", 'font-weight="600" class="df-dif"');
      });
      const izq = 74, ap = d.aportes.map((q) => q[0] + q[1]), sb = escala(0, 6.5, izq, W - 40);
      let b = "";
      ap.forEach((v, i) => { const y = 1 + i * 25; b += texto(0, y + 14, NIVELES[i][0]) + barra(izq, y, Math.max(1.5, sb(v) - izq), 18, C.magenta) + texto(sb(v) + 7, y + 14, num(v, 2)); });
      b += linea(0, 80, W, 80, "#cbc2c6") + texto(0, 98, "Suma: valor de \u03c7²", "start", 'font-weight="600"') + texto(sb(ap[0]) < 0 ? 0 : W, 98, num(d.chi, 2), "end", 'font-weight="600"');
      const y0 = 4, y1 = y0 + 92, crit = 5.991, fin = 16, s2 = escala(0, fin, 4, W), f = (x) => E.dchisq(x, d.gl), sy = escala(0, 0.52, y1, y0), x = Math.min(d.chi, fin), der = d.chi > crit;
      let c = barra(s2(crit), y0, s2(fin) - s2(crit), y1 - y0, C.magenta, 'fill-opacity="0.09"') + texto((s2(crit) + s2(fin)) / 2, y0 + 19, "Se rechaza H\u2080", "middle");
      c += area(f, s2, sy, 0, fin, C.suave, 1) + area(f, s2, sy, x, fin, C.magenta, 0.85) + camino(curva(f, s2, sy, 0, fin, 200), C.tinta2, 2);
      c += linea(s2(x), y1, s2(x), y0 + 50, C.tinta, 2.4) + punto(s2(x), y1, 5, C.tinta) + texto(s2(x) - (der ? 0 : 8), y0 + 43, `\u03c7²: ${num(d.chi, 2)}`, "middle", 'font-weight="600"');
      c += ejeX(s2, y1, "", { lista: [0, crit, 10, 15], fmt: (v) => (v === crit ? "Límite: 5.99" : num(v)) }) + [0, crit, 10, 15].map((v) => linea(s2(v), y1, s2(v), y1 + 5, C.tinta)).join("");
      c += linea(0, y1 + 34, W, y1 + 34, "#cbc2c6") + texto(0, y1 + 53, "Valor p") + texto(W, y1 + 53, valorP(d.p), "end", 'font-weight="600"');
      c += texto(0, y1 + 75, "Fuerza de la relación, V de Cramér") + texto(W, y1 + 75, num(d.v, 2), "end", 'font-weight="600"');
      return [
        { titulo: "Personas con empleo informal y formal", alto: 3 * fila - 6, svg: a, leyenda: [[C.azul, "Informal"], ["#cbc2c6", "Formal"], [C.tinta, "Informal en el total", "solid"], [C.magenta, "Diferencia con lo esperado", "solid"]] },
        { titulo: "Aporte de cada nivel educativo a \u03c7²", alto: 102, svg: b },
        { titulo: `Valores de \u03c7² si no hay relación, con ${d.gl} grados de libertad`, alto: y1 + 80, svg: c, leyenda: [[C.magenta, "Valor p: área desde el \u03c7² observado"]] },
      ];
    },
    dibujar(e, d, W, av) {
      const p = (i) => (av === undefined ? 1 : tramo(av, i, i + 1));
      const x0 = 2, xs = W - 46, x1 = xs - 44, sx = escala(0, 1, x0, x1), total = d.columnas[0] / d.total, chico = this.compacto, h = chico ? 22 : 26, fila = chico ? 69 : 77, ty = h / 2 + 4.5;
      let s = "";
      d.tabla.forEach(([inf, formal], i) => {
        const y = 24 + i * fila, corte = sx(inf / d.filas[i]), esp = d.esperados[i];
        s += texto(x0, y - 9, `${NIVELES[i][0]} (${plural(d.filas[i], "persona", "personas")})`, "start", 'font-weight="600"');
        s += capa(p(0), barra(x0, y, corte - x0, h, C.azul) + barra(corte, y, x1 - corte, h, C.gris, 'fill-opacity="0.6"') +
          `<text x="${x0 + 8}" y="${y + ty}" class="df-claro">${inf}</text>` + `<text x="${x1 - 8}" y="${y + ty}" text-anchor="end" class="df-lleno-texto">${formal}</text>`);
        // Lo que separa a la fila del porcentaje total
        const [da, dw] = [Math.min(corte, sx(total)), Math.abs(corte - sx(total))];
        s += capa(p(2), barra(da, y, dw, h, "#fff") + barra(da, y, dw, h, C.magenta, 'fill-opacity="0.5"'));
        s += capa(p(1), linea(sx(total), y - 3, sx(total), y + h + 3, C.tinta, 2) + texto(x0 + 8, y + h + 16, `Esperado: ${num(esp[0], 1)}`) + texto(x1 - 8, y + h + 16, num(esp[1], 1), "end"));
        const aporte = d.aportes[i][0] + d.aportes[i][1], l = Math.min(chico ? 30 : 38, (chico ? 11.5 : 12.5) * Math.sqrt(aporte));
        s += capa(p(2), barra(xs + 22 - l / 2, y + h / 2 - l / 2, l, l, C.magenta, 'fill-opacity="0.8" rx="2"') + texto(xs + 22, y + h + (chico ? 16 : 19), num(aporte, 2), "middle"));
      });
      const y0 = 24 + 3 * fila + (chico ? 16 : 26), y1 = y0 + (chico ? 70 : 92), xa = 12, xb = W - 12, fin = 20, s2 = escala(0, fin, xa, xb), f = (x) => E.dchisq(x, d.gl), sy = escala(0, 0.52, y1, y0);
      const crit = 5.991, x = Math.min(d.chi, fin);
      s += capa(p(3), texto(x0, y0 - 4, "Valores de \u03c7² si no hay relación", "start", 'class="df-eje"') +
        area(f, s2, sy, 0, fin, C.gris, 0.45) + area(f, s2, sy, crit, fin, C.magenta, 0.75) + camino(curva(f, s2, sy, 0, fin, 200), C.tinta2, 2) +
        ejeX(s2, y1, "\u03c7² (la zona de rechazo empieza en 5.99)", { lista: [0, 5, 10, 15, 20] }));
      const der = x < fin * 0.55;
      s += capa(p(3), linea(s2(x), y1, s2(x), y0 + 14, C.tinta, 2) + punto(s2(x), y1, 5, C.tinta) +
        texto(s2(x) + (der ? 8 : -8), y0 + 24, `Observado: ${num(d.chi, 2)}${d.chi > fin ? ", fuera del eje" : ""}`, der ? "start" : "end", 'font-weight="600"'));
      if (av === undefined && !chico && d.chi > crit && s2(x) < W - 232) s += apunte("poco frecuente si no\nhubiera relación", [s2(x) + 76, y1 - 34], [s2(x) + 8, y1 - 4], { curva: 0.15 });
      return { alto: y1 + 46, svg: s };
    },
    leyenda: [[C.azul, "Informal"], [C.gris, "Formal"], [C.tinta, "Porcentaje informal en el total", "solid"], [C.magenta, "Diferencia con lo esperado"]],
    cifras: (e, d) => [["\u03c7²", num(d.chi, 2), C.magenta], ["Grados de libertad", num(d.gl)], ["Valor p", valorP(d.p)], ["<i>V</i> de Cramér", num(d.v, 2)]],
    lectura(e, d) {
      if (d.chi < 0.05) return "Los tres niveles educativos tienen casi el mismo porcentaje de empleo informal, y por eso lo observado casi coincide con lo esperado.";
      if (d.p <= 0.05 && d.v < 0.1) return `Con ${num(d.total)} personas se rechaza que las variables sean independientes, pero la asociación es muy débil: la <i>V</i> de Cramér es ${num(d.v, 2)}, en una escala de 0 a 1. Un valor p bajo no indica una relación fuerte.`;
      return d.p <= 0.05 ? "La distancia entre los conteos y lo esperado es mayor que la que suele producir el azar. Con un \u03b1 de 5\u00a0%, se rechaza que el nivel educativo y el tipo de empleo sean independientes."
        : "Las diferencias con lo esperado son del tamaño que suele producir el azar. Con un \u03b1 de 5\u00a0%, no se rechaza que las variables sean independientes.";
    },
    codigo: (e, d) => `tabla = matrix(c(${d.tabla.map((f) => f.join(", ")).join(",\n                 ")}),\n               ncol = 2, byrow = TRUE,\n               dimnames = list(c("Básica", "Media", "Superior"),\n                               c("Informal", "Formal")))\n\nprueba = chisq.test(tabla, correct = FALSE)\nprueba\nprueba$expected\n\n# V de Cramér: no depende del número de personas\nsqrt(unname(prueba$statistic) / (sum(tabla) * (min(dim(tabla)) - 1)))`,
  };

  // Prueba exacta de Fisher ----------------------------------------------------------------------------------------
  SIMS["prueba-fisher"] = {
    estado: { a: 80, b: 30, n: 10 },
    controles: [
      { tipo: "rango", k: "a", grupo: "Apoyo a una propuesta", nombre: "Zona urbana", min: 0, max: 100, paso: 10, fmt: (v) => `${num(v)}\u00a0%` },
      { tipo: "rango", k: "b", nombre: "Zona rural", min: 0, max: 100, paso: 10, fmt: (v) => `${num(v)}\u00a0%` },
      { tipo: "rango", k: "n", grupo: "Muestra", nombre: "Personas por zona", min: 10, max: 100, paso: 10 },
    ],
    calcular(e) {
      const { n } = e, a = Math.round(n * e.a / 100), b = Math.round(n * e.b / 100), M = a + b, lo = Math.max(0, M - n), hi = Math.min(n, M);
      const com = (k, j) => E.lnGamma(k + 1) - E.lnGamma(j + 1) - E.lnGamma(k - j + 1);
      // Tablas posibles con las mismas personas por zona y el mismo total de apoyo
      const prob = Array.from({ length: hi - lo + 1 }, (_, i) => Math.exp(com(n, lo + i) + com(n, M - lo - i) - com(2 * n, M)));
      const po = prob[a - lo], cuenta = prob.map((p) => p <= po * (1 + 1e-7)), fisher = Math.min(1, prob.reduce((s, p, i) => s + (cuenta[i] ? p : 0), 0));
      const media = M / 2, de = Math.sqrt(M * (2 * n - M) / (8 * n)), dist = Math.abs(a - media), chi = (q) => (de ? 2 * E.pnorm(-Math.max(0, dist - q) / de) : NaN);
      return { n, a, b, M, lo, hi, prob, cuenta, po, fisher, media, de, dist, chi: chi(0), corregido: de ? chi(Math.min(0.5, dist)) : NaN, minimo: Math.min(M, 2 * n - M) / 2 };
    },
    // Si todas las respuestas son iguales no hay tablas que comparar: el recorrido usa los valores iniciales
    preparar: (e) => (e.a === e.b ? { ...e, a: 80, b: 30 } : e),
    pasos: [
      { titulo: "Conteos", texto: (e, d) => `Cada punto es una persona. En la zona urbana, ${d.a} de ${d.n} apoyan la propuesta. En la rural, ${d.b} de ${d.n}.` },
      { titulo: "Tablas posibles", texto: (e, d) => `En total, ${plural(d.M, "persona apoya", "personas apoyan")} la propuesta. Si la zona no influyera, podrían repartirse de varias maneras: en la zona urbana habría entre ${d.lo} y ${d.hi}.` },
      { titulo: "Probabilidad de cada tabla", texto: (e, d) => `Si la zona no influyera, las tablas con porcentajes de apoyo parecidos en las dos zonas serían las más probables. La que se observó, con ${d.a} en la zona urbana, tendría una probabilidad de ${num(d.po, 3)}.` },
      { titulo: "Valor p de Fisher", texto: (e, d) => `Se suman las probabilidades de todas las tablas que son igual o menos probables que la observada. El valor p es ${valorP(d.fisher)}.` },
      { titulo: "Aproximación del chi-cuadrado", texto: (e, d) => `El chi-cuadrado aproxima las barras con una curva y suma el área desde ${d.a} hacia el extremo, de modo que omite la mitad de esa barra. ${e.n <= 30 ? "Con pocos casos, esa omisión modifica el resultado. Su" : "Su"} valor p es ${valorP(d.chi)}. La corrección cuenta la barra entera y da ${valorP(d.corregido)}.` },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), chico = this.compacto, col = d.n <= 10 ? 10 : d.n <= 50 ? 25 : chico ? 25 : 50, filas = Math.ceil(d.n / col);
      const rot = chico ? 58 : 110, fin = chico ? 58 : 92, cel = Math.min(chico ? 17 : 21, (W - rot - fin) / col), alto = chico ? 40 : 46, r = Math.min(7, cel * 0.4, alto / filas * 0.42), paso = Math.min(cel, alto / filas);
      let s = "";
      [["Zona urbana", d.a], ["Zona rural", d.b]].forEach(([nombre, k], g) => {
        const yc = 26 + g * (alto + 8), si = [], no = [];
        for (let i = 0; i < d.n; i++) (i < k ? si : no).push(`M${P(rot + 8 + (i % col) * cel)} ${P(yc + (Math.floor(i / col) - (filas - 1) / 2) * paso)}h0.01`);
        s += texto(2, yc + 4, chico ? nombre.slice(5, 6).toUpperCase() + nombre.slice(6) : nombre) + capa(1, `<path d="${no.join("") || "M0 0"}" fill="none" stroke="#CFC7CC" stroke-width="${P(2 * r)}" stroke-linecap="${no.length ? "round" : "butt"}"/><path d="${si.join("") || "M0 0"}" fill="none" stroke="${C.azul}" stroke-width="${P(2 * r)}" stroke-linecap="${si.length ? "round" : "butt"}"/>`)
          + texto(W - 2, yc + 4, `${k} de ${d.n}`, "end", 'font-weight="600"');
      });
      const y0 = 26 + 2 * alto + (chico ? 40 : 50), y1 = y0 + (chico ? 118 : 170), x0 = 44, x1 = W - 10;
      const lejos = Math.max(4.2 * d.de, d.dist + 1.2, 3), sx = escala(Math.max(d.lo - 0.7, d.media - lejos), Math.min(d.hi + 0.7, d.media + lejos), x0, x1), tope = Math.max(...d.prob, d.de ? E.dnorm(d.media, d.media, d.de) : 0) * 1.24, sy = escala(0, tope, y1, y0);
      const cada = sx(1) - sx(0), ancho = Math.min(46, cada * 0.78), dens = (x) => (d.de ? E.dnorm(x, d.media, d.de) : 0), [ini, ter] = sx.dominio;
      s += capa(t(1, 1.3), ejeY(sy, x0, x1, "Probabilidad si la zona no influye", { cantidad: 3 }));
      const sube = t(2, 2.8), marca = t(3, 3.6);
      let barras = "", nums = "";
      for (let i = 0; i <= 100; i++) {
        const x = d.lo + i, ve = i < d.prob.length && x > ini && x < ter, h = ve ? Math.max(0, sy(0) - sy(d.prob[i])) * sube : 0;
        barras += barra(ve ? sx(x) - ancho / 2 : x0, y1 - h, ve ? ancho : 0, h, ve && d.cuenta[i] ? tinte(C.gris, C.magenta, marca) : C.gris, 'fill-opacity="0.8"');
      }
      s += capa(1, barras);
      // Curva que usa el chi-cuadrado, con sus dos colas
      const c = t(4, 4.6), cola = (a, b) => (d.de && b > a ? area(dens, sx, sy, a, b, C.ocre, 0.7) : "");
      s += capa(c, capa(1, cola(ini, Math.min(ter, d.media - d.dist))) + capa(1, cola(Math.max(ini, d.media + d.dist), ter)) + capa(1, d.de ? camino(Array.from({ length: 121 }, (_, i) => { const x = ini + (ter - ini) * i / 120; return [sx(x), sy(dens(x))]; }), C.ocre, 2.4) : ""));
      s += capa(t(1.4, 1.9), linea(sx(d.a), y0 + 2, sx(d.a), y1, C.tinta, 1.6, 'stroke-dasharray="4 4"') + texto(sx(d.a) + (sx(d.a) > (x0 + x1) / 2 ? -7 : 7), y0 + 10, `Observado: ${d.a}`, sx(d.a) > (x0 + x1) / 2 ? "end" : "start", 'font-weight="600"'));
      const enteros = marcas(ini, ter, Math.max(3, (x1 - x0) / 60)).filter((v) => Number.isInteger(v) && v >= d.lo && v <= d.hi);
      s += ejeX(sx, y1, "Personas que apoyan en la zona urbana", { lista: enteros.length > 1 ? enteros : [d.a], fmt: (v) => num(v) });
      if (!guiado && !chico) {
        const po = d.prob[d.a - d.lo], i = d.prob.findIndex((q) => q > 0.006 && q <= po * (1 + 1e-7)), xi = d.lo + i, izq = i >= 0 && xi < d.media && xi !== d.a;
        if (i >= 0 && izq && sx(xi) - x0 > 60) s += apunte("el valor p suma las\nbarras resaltadas", [x0 + 12, y0 + 34], [sx(xi), sy(d.prob[i]) - 3], { curva: -0.12 });
      }
      return { alto: y1 + 50, svg: s };
    },
    leyenda: [[C.magenta, "Igual o menos probable que lo observado"], [C.ocre, "Aproximación del chi-cuadrado"]],
    cifras: (e, d) => [["Valor p, Fisher", valorP(d.fisher), C.magenta], ["Valor p, chi-cuadrado", valorP(d.chi), C.ocre], ["Con corrección", valorP(d.corregido)], ["Mínimo esperado", num(d.minimo, 1)]],
    lectura(e, d) {
      if (!d.de) return `${d.M ? "Todas las personas apoyan" : "Ninguna persona apoya"} la propuesta en las dos zonas. Solo hay una tabla posible y no hay una diferencia que evaluar.`;
      const distinta = (d.fisher < 0.05) !== (d.chi < 0.05), decir = (p) => (p < 0.001 ? "menor que 0.001" : `de ${valorP(p)}`), base = `La prueba de Fisher da un valor p ${decir(d.fisher)} y el chi-cuadrado, uno ${decir(d.chi)}.`;
      if (distinta) return `${base} Con un nivel de 5\u00a0% llevan a decisiones distintas.${d.minimo < 5 ? " Hay conteos esperados menores que 5, así que conviene usar la prueba de Fisher." : ""}`;
      return `${base} ${d.minimo < 5 ? "Llevan a la misma decisión con un nivel de 5\u00a0%, pero hay conteos esperados menores que 5 y la aproximación del chi-cuadrado puede ser imprecisa." : Math.abs(d.fisher - d.chi) < 0.01 ? "Los dos valores son casi iguales." : "Llevan a la misma decisión con un nivel de 5\u00a0%. Con más personas por zona, los dos valores se acercan."}`;
    },
    codigo: (e, d) => `tabla = matrix(c(${d.a}, ${d.n - d.a}, ${d.b}, ${d.n - d.b}), nrow = 2, byrow = TRUE,\n               dimnames = list(zona = c("urbana", "rural"),\n                               apoyo = c("sí", "no")))\n\nfisher.test(tabla)\n\n# Con correct = FALSE se quita la corrección por continuidad\nchisq.test(tabla, correct = FALSE)\nchisq.test(tabla)\n\n# Conteos esperados\nchisq.test(tabla)$expected`,
    pie: "El mínimo esperado es el menor de los conteos que habría si la zona no influyera. En una tabla de dos por dos, chisq.test() aplica una corrección por continuidad si no se indica lo contrario. La cifra \"Con corrección\" es la que muestra R.",
  };

  // Remuestreo -----------------------------------------------------------------------------------------------
  const TOPE_REMUESTRAS = 5000;
  // Puntos apilados por intervalos: devuelve la altura de cada valor
  const apilar = (v, ancho) => { const c = {}; return v.map((x) => { const k = Math.round(x / ancho); c[k] = (c[k] || 0) + 1; return c[k] - 1; }); };
  const ESTAD = { media: ["Media", "mean", E.media, "La media", "Medias"], mediana: ["Mediana", "median", (v) => E.cuantil(v, 0.5), "La mediana", "Medianas"] };

  SIMS.bootstrap = {
    llega: 1300,
    estado: { n: 12, est: "media", total: 200, semilla: 2 },
    controles: [
      { tipo: "opciones", k: "n", nombre: "Personas en la muestra", ops: [[12, "12"], [50, "50"], [350, "350"]] },
      { tipo: "opciones", k: "est", nombre: "Estadístico", ops: Object.entries(ESTAD).map(([k, v]) => [k, v[0]]) },
      { tipo: "acciones", nombre: "Remuestras nuevas", ops: [
        ["1", (e, a) => a.sumar("total", 1, TOPE_REMUESTRAS), "Extraer 1 remuestra"],
        ["100", (e, a) => a.sumar("total", 100, TOPE_REMUESTRAS), "Extraer 100 remuestras"],
        ["1000", (e, a) => a.sumar("total", 1000, TOPE_REMUESTRAS), "Extraer 1000 remuestras"]],
        reiniciar: ["Empezar de nuevo", (e) => { e.total = 1; e.semilla++; }] },
    ],
    calcular(e) {
      const clave = `${e.n}|${e.est}|${e.semilla}`, original = D.alturas.slice(0, e.n), f = ESTAD[e.est][2];
      if (!this.memoria || this.memoria.clave !== clave || this.memoria.valores.length > e.total) this.memoria = { clave, u: E.azar(e.semilla * 86028121 + 7), valores: [], ultima: [] };
      const m = this.memoria;
      while (m.valores.length < e.total) {
        m.ultima = Array.from({ length: e.n }, () => Math.floor(m.u() * e.n));
        m.valores.push(f(m.ultima.map((i) => original[i])));
      }
      // Mientras se agregan remuestras, se mantiene a la vista una sola
      if (!this.fluye || !m.vista) m.vista = m.ultima;
      const veces = new Array(e.n).fill(0);
      for (const i of m.vista) veces[i]++;
      return { original, ultima: m.vista, ultimo: f(m.vista.map((i) => original[i])), veces, valores: m.valores, valor: f(original), bajo: E.cuantil(m.valores, 0.025), alto: E.cuantil(m.valores, 0.975) };
    },
    preparar: (e, av) => ({ ...e, total: Math.round(1 + 999 * tramo(av, 3, 4) ** 2) }),
    pasos: [
      { titulo: "Muestra", texto: (e, d) => `Se midió la estatura de ${e.n} personas. Su ${e.est} es ${num(d.valor, 1)} cm, el único dato disponible sobre la población.` },
      { titulo: "Una remuestra", texto: (e, d) => `Se seleccionan al azar ${e.n} personas de la propia muestra. Después de cada selección, la persona vuelve al grupo, así que puede salir otra vez. En esta remuestra, ${d.veces.filter((v) => v > 1).length} salen más de una vez y ${d.veces.filter((v) => v === 0).length} no salen.` },
      { titulo: "Estadístico", texto: (e, d) => `Se calcula la ${e.est} de la remuestra, ${num(d.valores[0], 1)} cm, y se agrega al gráfico inferior.` },
      { titulo: "Mil remuestras", texto: (e) => `Al repetir el procedimiento 1000 veces se observa cuánto varía la ${e.est} de una muestra a otra, sin suponer que los datos son normales.` },
      { titulo: "Intervalo", texto: (e, d) => `Entre los percentiles 2.5 y 97.5 está el 95\u00a0% central de las remuestras. El intervalo de confianza va de ${num(d.bajo, 1)} a ${num(d.alto, 1)} cm.` },
    ],
    dibujar(e, d, W, av) {
      const p = (i) => (av === undefined ? 1 : tramo(av, i, i + 1));
      const chico = this.compacto, cae = this.cae ?? 1, fase = (a, b, a2, b2) => (av === undefined ? tramo(cae, a2, b2) : tramo(av, a, b));
      const x0 = 20, x1 = W - 20, sx = escala(145, 205, x0, x1), r = (chico ? { 12: 5.4, 50: 3, 350: 1.35 } : { 12: 6, 50: 3.6, 350: 1.7 })[e.n], ancho = 2 * r / (sx(1) - sx(0));
      const h = chico ? 48 : e.n === 12 ? 62 : 72, ya = 24 + h, yb = ya + h + (chico ? 36 : 42), color = (i) => (d.veces[i] ? C.azul : C.gris);
      const n1 = apilar(d.original, ancho), copia = d.ultima.map((i) => d.original[i]), n2 = apilar(copia, ancho);
      let s = texto(2, 14, `Muestra original: ${e.n} personas`, "start", 'class="df-eje"') + linea(x0, ya, x1, ya, C.tinta);
      // Los dos conjuntos comparten la escala, distinta de la del gráfico de abajo
      for (const y of [ya, yb]) s += texto(2, y - 5, "145", "start", 'class="df-chico df-eje"') + texto(W - 2, y - 5, "205", "end", 'class="df-chico df-eje"');
      d.original.forEach((v, i) => { s += punto(sx(v), ya - r - 1 - n1[i] * 2 * r, r, av === undefined ? color(i) : tinte(C.azul, color(i), tramo(av, 1.7, 2)), 'stroke="#fff" stroke-width="0.6"'); });
      s += texto(2, ya + (chico ? 25 : 27), "Última remuestra", "start", 'class="df-eje"') + linea(x0, yb, x1, yb, C.tinta);
      copia.forEach((v, j) => {
        const a = fase(1 + 0.75 * j / e.n, 1.25 + 0.75 * j / e.n, 0.35 * j / e.n, 0.35 * j / e.n + 0.2);
        if (a <= 0) return;
        const i = d.ultima[j];
        s += punto(sx(v), mezcla(ya - r - 1 - n1[i] * 2 * r, yb - r - 1 - n2[j] * 2 * r, a), r, d.veces[i] > 1 ? C.magenta : C.azul, 'stroke="#fff" stroke-width="0.6"');
      });
      const ult = d.ultimo;
      s += capa(fase(2, 3, 0.55, 0.68), `<path d="M${P(sx(ult))} ${yb + 3}l6 11h-12z" fill="${C.verde}"/>` + texto(sx(ult) + 11, yb + 15, `${ESTAD[e.est][0]}: ${num(ult, 1)} cm`));
      // Distribución de los estadísticos, con un eje más detallado
      const lim = { 12: e.est === "mediana" ? 12 : 9, 50: e.est === "mediana" ? 7 : 5, 350: 3 }[e.n], c = Math.round(d.valor), y0 = yb + (chico ? 50 : 58), y1 = y0 + (chico ? 86 : 128), baja = tramo(cae, 0.68, 1), s2 = escala(c - lim, c + lim, x0, x1);
      s += texto(2, y0 - 12, `${ESTAD[e.est][4]} de ${plural(e.total, "remuestra", "remuestras")}`, "start", 'class="df-eje"');
      if (e.total < 30) {
        apilar(d.valores, 9 / (s2(1) - s2(0))).forEach((n, i) => { const nuevo = cae < 1 && i === e.total - 1, t = nuevo ? baja : e.total === 1 ? p(2) : 1; if (t) s += punto(s2(d.valores[i]), nuevo ? mezcla(y0, y1 - 6 - 9 * n, baja) : y1 - 6 - 9 * n, 4.4, C.verde); });
      } else {
        const cajas = intervalos(cae < 1 ? d.valores.slice(0, -1) : d.valores, c - lim, c + lim, lim / 20), tope = Math.max(...cajas.map((b) => b.cuenta)), sy = escala(0, tope * 1.05, y1, y0);
        const op = p(4);
        for (const b of cajas) {
          const centro = (b.desde + b.hasta) / 2, dentro = centro >= d.bajo && centro <= d.alto;
          s += columna(s2(b.desde) + 0.5, sy(b.cuenta), s2(b.hasta) - s2(b.desde) - 1, y1 - sy(b.cuenta), dentro ? C.verde : tinte(C.verde, C.gris, op), 'fill-opacity="0.85"');
        }
        s += capa(cae < 1 && baja > 0 ? 1 : 0, punto(s2(ult), mezcla(y0, y1 - 6, baja), 4.6, C.verde, 'stroke="#331723" stroke-width="1.2"'));
        // Cada límite lleva su rótulo por fuera, salvo que no quepa
        s += capa(op, [d.bajo, d.alto].map((v, i) => {
          const der = i ? s2(v) < W - 48 : s2(v) < 48;
          return linea(s2(v), y1, s2(v), y0 + 8, C.tinta, 1.8) + texto(s2(v) + (der ? 6 : -6), y0 + 16, num(v, 1), der ? "start" : "end", 'font-weight="600"');
        }).join(""));
      }
      s += ejeX(s2, y1, `${ESTAD[e.est][0]} de la estatura (cm)`);
      if (av === undefined && !chico && e.n === 12) {
        const i = d.veces.indexOf(Math.max(...d.veces)), v = d.original[i];
        if (d.veces[i] > 1 && Math.min(...copia) > 161) s += apunte("algunas personas\nsalen más de una vez", [x0 + 22, yb - 38], [sx(v) - r - 2, yb - r - 1 - 2 * r * (d.veces[i] - 1)], { curva: 0.12 });
      }
      return { alto: y1 + 46, svg: s };
    },
    leyenda: [[C.azul, "Sale una vez"], [C.magenta, "Sale más de una vez"], [C.gris, "No sale"], [C.verde, "Estadístico de cada remuestra"]],
    cifras: (e, d) => [[`${ESTAD[e.est][0]} de la muestra`, `${num(d.valor, 1)} cm`],
      ["Intervalo de 95\u00a0%", e.total < 100 ? "Sin calcular" : `${num(d.bajo, 1)} a ${num(d.alto, 1)} cm`, C.verde]],
    lectura(e, d) {
      if (e.total < 100) return "Cada remuestra se extrae con reemplazo de la misma muestra. Con 100 o más se calcula el intervalo.";
      return `${ESTAD[e.est][3]} varía de una remuestra a otra. El 95\u00a0% central va de ${num(d.bajo, 1)} a ${num(d.alto, 1)} cm. ${e.n === 12 ? "Con 12 personas, este intervalo suele ser más angosto de lo que corresponde a un 95\u00a0% de confianza." : "Con más personas en la muestra, el intervalo es más angosto."}`;
    },
    codigo: (e) => `alturas = read_csv("datos/alturas.csv")$alturas${e.n < 350 ? `[1:${e.n}]` : ""}\n\nremuestras = replicate(${Math.max(1, e.total)}, {\n  remuestra = sample(alturas, size = ${e.n}, replace = TRUE)\n  ${ESTAD[e.est][1]}(remuestra)\n})\n\nquantile(remuestras, c(0.025, 0.975))`,
  };

  SIMS.permutacion = {
    llega: 1300,
    estado: { dif: 2, n: 10, total: 200, semilla: 3 },
    controles: [
      { tipo: "rango", k: "dif", nombre: "Diferencia observada (horas)", min: 0, max: 5, paso: 0.1, fmt: (v) => num(v, 1) },
      { tipo: "rango", k: "n", nombre: "Personas por grupo", min: 5, max: 30, paso: 5 },
      { tipo: "acciones", nombre: "Permutaciones nuevas", ops: [
        ["1", (e, a) => a.sumar("total", 1, TOPE_REMUESTRAS), "Hacer 1 permutación"],
        ["100", (e, a) => a.sumar("total", 100, TOPE_REMUESTRAS), "Hacer 100 permutaciones"],
        ["1000", (e, a) => a.sumar("total", 1000, TOPE_REMUESTRAS), "Hacer 1000 permutaciones"]],
        reiniciar: ["Empezar de nuevo", (e) => { e.total = 1; e.semilla++; }] },
    ],
    calcular(e) {
      const n = Math.round(e.n), clave = `${e.dif}|${n}|${e.semilla}`, [zm, zh] = RUIDO.map((r) => E.estandarizar(r.slice(0, n)));
      const horas = [...zm.map((z) => 12 + 2.4 * z), ...zh.map((z) => 12 + e.dif + 2.4 * z)];
      if (!this.memoria || this.memoria.clave !== clave || this.memoria.difs.length > e.total) this.memoria = { clave, u: E.azar(e.semilla * 15487469 + 13), difs: [], orden: [] };
      const m = this.memoria, suma = horas.reduce((a, b) => a + b, 0);
      while (m.difs.length < e.total) {
        const o = horas.map((_, i) => i);
        for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(m.u() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
        // Las primeras n personas reciben la etiqueta "mujer"; las demás, "hombre"
        let a = 0;
        for (let i = 0; i < n; i++) a += horas[o[i]];
        m.difs.push((suma - 2 * a) / n);
        m.previa = m.orden;
        m.orden = o;
      }
      // Mientras se agregan permutaciones, se mantiene a la vista una sola
      if (!this.fluye || !m.vista) m.vista = m.orden;
      const extremas = m.difs.filter((x) => Math.abs(x) >= e.dif - 1e-9).length;
      return { n, horas, orden: m.vista, previa: m.previa, difs: m.difs, extremas, p: extremas / e.total };
    },
    preparar: (e, av) => ({ ...e, dif: e.dif || 2, total: Math.round(1 + 999 * tramo(av, 3, 4) ** 2) }),
    pasos: [
      { titulo: "Diferencia observada", texto: (e, d) => `Hay ${d.n} mujeres y ${d.n} hombres. Sus medias difieren en ${num(e.dif, 1)} horas.` },
      { titulo: "Permutación", texto: "Si el género no tuviera relación con las horas de ocio, las etiquetas serían intercambiables. Se reparten al azar: cada persona conserva sus horas y cambia de grupo." },
      { titulo: "Nueva diferencia", texto: (e, d) => `Con las etiquetas repartidas al azar, la diferencia es ${num(d.difs[0], 1)} horas. Se agrega al gráfico inferior.` },
      { titulo: "Mil permutaciones", texto: "Al repetir el procedimiento 1000 veces se obtiene la distribución nula, es decir, las diferencias que se esperan cuando no hay relación." },
      { titulo: "Valor p", texto: (e, d) => `${d.extremas ? num(d.extremas) : "Ninguna"} de las 1000 permutaciones ${d.extremas > 1 ? "dieron" : "dio"} una diferencia de ${num(e.dif, 1)} horas o más, en cualquier sentido. El valor p es ${d.extremas ? num(d.p, 3) : "menor que 0.001"}.` },
    ],
    dibujar(e, d, W, av) {
      const p = (i) => (av === undefined ? 1 : tramo(av, i, i + 1));
      const x0 = 12, x1 = W - 12, chico = this.compacto, cae = this.cae ?? 1, sx = escala(3, 26, x0, x1), n = d.n, filas = chico ? [52, 112] : [58, 136], mov = av === undefined ? tramo(cae, 0, 0.45) : p(1);
      let s = texto(2, 14, av !== undefined && av < 1.5 ? "Etiquetas originales" : "Última permutación de las etiquetas", "start", 'class="df-eje"');
      // Con una permutación nueva, cada persona parte del grupo que tenía en la anterior
      const nueva = [], antes = [];
      if (cae < 1 && d.previa.length) d.previa.forEach((persona, i) => { antes[persona] = i < n ? 0 : 1; });
      d.orden.forEach((persona, i) => { nueva[persona] = i < n ? 0 : 1; });
      ["Mujeres", "Hombres"].forEach((t, g) => { s += texto(2, filas[g] - (chico ? 17 : 22), t, "start", 'font-weight="600"') + linea(x0, filas[g] + (chico ? 20 : 24), x1, filas[g] + (chico ? 20 : 24), C.suave); });
      d.horas.forEach((h, i) => {
        const g = i < n ? 0 : 1, dy = DISPERSO[i] * 26, y = mezcla(filas[antes[i] ?? g], filas[nueva[i]], mov) + dy;
        // El color recuerda el grupo original
        s += punto(sx(h), y, 5, g ? C.petroleo : C.azul, 'fill-opacity="0.8" stroke="#fff"');
      });
      const mediaDe = (g, quien) => E.media(d.horas.filter((_, i) => quien(i) === g));
      const marcar = (quien, op) => capa(op, [0, 1].map((g) => { const m = mediaDe(g, quien); return linea(sx(m), filas[g] - 17, sx(m), filas[g] + 19, C.tinta, 3) + texto(sx(m) + (g ? 6 : -6), filas[g] - 20, num(m, 1), g ? "start" : "end"); }).join(""));
      s += av !== undefined && av < 1.9 ? marcar((i) => (i < n ? 0 : 1), 1 - tramo(av, 1, 1.2)) : marcar((i) => nueva[i], av === undefined ? tramo(cae, 0.45, 0.6) : tramo(av, 2, 2.4));
      s += ejeX(sx, chico ? 134 : 164, "Horas de ocio por semana");
      const y0 = chico ? 222 : 256, y1 = chico ? 314 : 384, baja = tramo(cae, 0.6, 1), s2 = escala(-5.5, 5.5, x0, x1);
      s += texto(2, y0 - 14, `Diferencias en ${plural(e.total, "permutación", "permutaciones")}`, "start", 'class="df-eje"');
      const pv = p(4), extrema = (x) => Math.abs(x) >= e.dif - 1e-9;
      if (e.total < 30) {
        const t = e.total === 1 ? p(2) : 1;
        if (t) apilar(d.difs, 9 / (s2(1) - s2(0))).forEach((k, i) => { const nueva = cae < 1 && i === e.total - 1; if (!nueva || baja) s += punto(s2(d.difs[i]), nueva ? mezcla(y0 - 4, y1 - 6 - 9 * k, baja) : y1 - 6 - 9 * k, 4.4, extrema(d.difs[i]) ? tinte(C.tinta2, C.magenta, pv) : C.tinta2); });
      } else {
        // Las barras parten de 0 y del valor observado para no mezclar los dos colores
        const paso = 0.25, cajas = new Map();
        for (const x of cae < 1 ? d.difs.slice(0, -1) : d.difs) { const k = Math.floor(x / paso), c = cajas.get(k) || [0, 0]; c[extrema(x) ? 1 : 0]++; cajas.set(k, c); }
        const tope = Math.max(...[...cajas.values()].map((c) => c[0] + c[1])), sy = escala(0, tope * 1.05, y1, y0 + 12);
        for (let k = -21; k <= 21; k++) {
          const c = cajas.get(k) || [0, 0], a = s2(k * paso) + 0.5, w = s2(paso) - s2(0) - 1, h0 = y1 - sy(c[0]), h1 = y1 - sy(c[1]);
          s += columna(a, y1 - h0 - h1, w, h0 + h1, C.gris, 'fill-opacity="0.75"') + columna(a, y1 - h0 - h1, w, h1, C.magenta, `fill-opacity="${P(pv)}"`);
        }
        const x = d.difs[d.difs.length - 1];
        s += capa(cae < 1 && baja > 0 ? 1 : 0, punto(s2(x), mezcla(y0 - 4, y1 - 6, baja), 4.6, extrema(x) ? C.magenta : C.tinta2, 'stroke="#fff"'));
      }
      s += capa(p(0), linea(s2(e.dif), y1, s2(e.dif), y0 - 4, C.tinta, 2) + (e.dif > 0 ? linea(s2(-e.dif), y1, s2(-e.dif), y0 + 14, C.tinta, 1.2, 'stroke-dasharray="3 4"') : "") +
        texto(s2(e.dif) + (e.dif > (W < 340 ? 1.5 : 2.2) ? -7 : 7), y0 + 4, `Observada: ${num(e.dif, 1)}`, e.dif > (W < 340 ? 1.5 : 2.2) ? "end" : "start", 'font-weight="600" style="paint-order:stroke;stroke:var(--df-fondo, #fff);stroke-width:5px"'));
      s += ejeX(s2, y1, W < 400 ? "Hombres menos mujeres (horas)" : "Diferencia de medias, hombres menos mujeres (horas)");
      if (av === undefined && !chico && e.total >= 30 && d.extremas / e.total <= 0.1 && s2(-e.dif) > 158) s += apunte("diferencias poco frecuentes\nsi no hay relación", [x0, y0 + 26], [s2(-e.dif) - 8, y1 - 16], { curva: -0.15 });
      return { alto: y1 + 46, svg: s };
    },
    leyenda: [[C.azul, "Mujeres en la muestra"], [C.petroleo, "Hombres en la muestra"], [C.magenta, "Diferencia igual o más extrema"]],
    cifras: (e, d) => [["Diferencia observada", num(e.dif, 1)], ["Permutaciones más extremas", `${num(d.extremas)} de ${num(e.total)}`, C.magenta],
      ["Valor p", e.total < 100 ? "Sin calcular" : d.extremas === 0 ? `&lt; ${Number((1 / e.total).toFixed(4))}` : num(d.p, 3)]],
    lectura(e, d) {
      if (e.total < 100) return "Cada permutación reparte al azar las etiquetas de mujer y hombre. Con 100 o más se calcula el valor p.";
      const parte = d.extremas === 0 ? "Ninguna permutación dio una diferencia tan grande como la observada." : `Al repartir las etiquetas al azar, ${pct(d.p)} de las permutaciones ${d.extremas === 1 ? "dio" : "dieron"} una diferencia igual o mayor que la observada.`;
      return `${parte} Con un \u03b1 de 5\u00a0%, ${d.p <= 0.05 ? "se rechaza" : "no se rechaza"} que el género y las horas de ocio sean independientes.`;
    },
    codigo: (e, d) => `genero = rep(c("mujer", "hombre"), each = ${d.n})\nhoras = c(12 + 2.4 * scale(rnorm(${d.n}))[, 1],\n          ${num(12 + e.dif, 1)} + 2.4 * scale(rnorm(${d.n}))[, 1])\n\ndiferencia = function(g) mean(horas[g == "hombre"]) - mean(horas[g == "mujer"])\nobservada = diferencia(genero)\n\n# sample() reparte las etiquetas al azar\nnula = replicate(${e.total}, diferencia(sample(genero)))\nmean(abs(nula) >= abs(observada))`,
    pie: "Los datos son simulados, con una dispersión como la de datos/horas_ocio.csv.",
  };
})();
