// Datáfora interactiva: simulaciones del capítulo 6 (estadística inferencial)
(function () {
  "use strict";
  const { E, C, P, SIMS, num, pct, pctLimite, valorP, plural, escala, marcas, linea, punto, barra, columna, texto, camino, curva, area,
    ejeX, ejeY, tirador, tramo, mezcla, capa, trazos, quieta, tinte, intervalos, apunte } = window.Datafora;

  // Teorema del límite central -------------------------------------------------------------------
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
    tope: TOPE_MUESTRAS,
    llega: 1300,
    estado: { pob: "asimetrica", n: 5, total: 200, semilla: 8 },
    controles: [
      { tipo: "lista", k: "pob", nombre: "Forma de la población", grupos: [[null, Object.entries(POBLACION).map(([k, v]) => [k, v.nombre])]] },
      { tipo: "rango", k: "n", nombre: "Tamaño de cada muestra (<i>n</i>)", min: 1, max: 100, paso: 1 },
      { tipo: "acciones", nombre: "Muestras nuevas", ops: [
        ["1", (e, a) => a.sumar("total", 1, TOPE_MUESTRAS), "Extraer 1 muestra"],
        ["100", (e, a) => a.sumar("total", 100, TOPE_MUESTRAS), "Extraer 100 muestras"],
        ["1000", (e, a) => a.sumar("total", 1000, TOPE_MUESTRAS), "Extraer 1000 muestras"]],
        reiniciar: ["Empezar de nuevo", (e) => { e.total = 1; e.semilla++; }] },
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
      // Mientras se agregan muestras, se mantiene a la vista una sola
      if (!this.fluye || !m.vista) m.vista = m.ultima;
      return { medias: m.medias, ultima: m.vista, ee: pob.de / Math.sqrt(e.n), centro: E.media(m.medias), de: E.desviacion(m.medias) };
    },
    preparar: (e, av) => ({ ...e, semilla: 5, total: Math.round(1 + 199 * tramo(av, 3, 4) ** 2) }),
    pasos: [
      { titulo: "Una muestra", texto: (e) => `${e.n === 1 ? "Se elige" : "Se eligen"} al azar ${plural(e.n, "caso", "casos")} de la población. Salen con más frecuencia los valores donde la curva es más alta.` },
      { titulo: "Media de la muestra", texto: "Los casos de la muestra se resumen en un número, su media." },
      { titulo: "Distribución muestral", texto: "La media se agrega al gráfico inferior. A partir de aquí se trabaja con la media y no con los casos que la formaron." },
      { titulo: "Muchas muestras", texto: "El procedimiento se repite 200 veces. Las medias se acumulan alrededor de la media de la población y forman la distribución muestral." },
    ],
    dibujar(e, d, W, av) {
      const pob = POBLACION[e.pob], x0 = 12, x1 = W - 12, chico = this.compacto, cae = this.cae ?? 1;
      // Avance de cada parte: en la explicación lo da el paso, y con una muestra nueva, su llegada
      const fase = (a, b, a2, b2) => (av === undefined ? tramo(cae, a2, b2) : tramo(av, a, b));
      const sx = escala(0, 100, x0, x1);
      // Población, con la última muestra marcada debajo de la curva
      let y0 = chico ? 24 : 28, y1 = chico ? 84 : 118;
      let tope = 0;
      for (let x = 0; x <= 100; x++) tope = Math.max(tope, pob.f(x));
      let sy = escala(0, tope * 1.08, y1, y0);
      let s = texto(2, 14, "Población", "start", 'class="df-eje"');
      s += area(pob.f, sx, sy, 0, 100, C.azul, 0.4) + camino(curva(pob.f, sx, sy, 0, 100, 400), C.azul, 2);
      s += linea(x0, y1, x1, y1, C.tinta);
      const ultima = E.media(d.ultima);
      s += texto(2, y1 + (chico ? 22 : 24), `Última muestra: ${plural(e.n, "caso", "casos")}`, "start", 'class="df-eje"');
      const ym = y1 + (chico ? 39 : 42);
      let casos = "";
      d.ultima.forEach((v, i) => {
        if (v < 0 || v > 100) return;
        // En la explicación, los casos caen uno tras otro desde la curva
        const t = fase(0.6 * i / e.n, 0.6 * i / e.n + 0.4, 0.2 * i / e.n, 0.2 * i / e.n + 0.25);
        if (t > 0) casos += punto(sx(v), mezcla(sy(pob.f(v) * 0.5), ym, t), 4, C.azul, 'fill-opacity="0.55"');
      });
      s += capa(1, casos);
      const caida = fase(2, 3, 0.6, 1), vista = fase(1, 1.5, 0.45, 0.6);
      let marca = "";
      marca += `<path d="M${P(sx(ultima))} ${ym + 8}l6 11h-12z" fill="${C.magenta}"/>`;
      const alLado = sx(ultima) > W - 150;
      marca += texto(sx(ultima) + (alLado ? -11 : 11), ym + 19, `Media: ${num(ultima, 1)}`, alLado ? "end" : "start");
      s += capa(vista, marca);
      // Medias de todas las muestras, en el mismo eje
      y0 = ym + (chico ? 55 : 58); y1 = y0 + (chico ? 100 : 150);
      const anotadas = cae < 1 ? d.medias.slice(0, -1) : d.medias;
      const paso = [0.25, 0.5, 1, 2, 2.5, 5].find((v) => v >= d.ee / 3.6) || 5;
      const cajas = new Array(Math.ceil(100 / paso)).fill(0);
      for (const v of anotadas) { const i = Math.floor(v / paso); if (i >= 0 && i < cajas.length) cajas[i]++; }
      const dens = (c) => c / anotadas.length / paso, normal = (x) => E.dnorm(x, pob.media, d.ee);
      tope = Math.max(normal(pob.media), ...(e.total >= 30 ? cajas.map(dens) : [0]));
      sy = escala(0, tope * 1.08, y1, y0);
      s += texto(2, y0 - 14, `Medias de ${plural(e.total, "muestra", "muestras")}`, "start", 'class="df-eje"');
      if (e.total < 30) {
        // Con pocas muestras se ve cada media por separado
        const pila = {};
        let puntos = "";
        for (const [k, v] of d.medias.entries()) {
          const i = Math.round(v / 1.5), nueva = e.total === 1 || (cae < 1 && k === e.total - 1); pila[i] = (pila[i] || 0) + 1;
          const y = y1 - 6 - 10 * (pila[i] - 1);
          if (!nueva || caida > 0) puntos += punto(sx(v), nueva ? mezcla(ym + 14, y, caida) : y, 4.5, C.magenta, 'fill-opacity="0.8"');
        }
        s += capa(1, puntos);
      } else {
        // Se dibujan también las barras vacías cercanas, para que cada una conserve su lugar al crecer
        s += capa(1, cajas.map((c, i) => {
          return !c && Math.abs((i + 0.5) * paso - pob.media) > 8 * d.ee ? "" : columna(sx(i * paso) + 0.4, sy(dens(c)), sx(paso) - sx(0) - 0.8, y1 - sy(dens(c)), C.verde, 'fill-opacity="0.8"');
        }).join(""));
        s += capa(cae < 1 && caida > 0 ? 1 : 0, punto(sx(ultima), mezcla(ym + 14, y1 - 6, caida), 4.5, C.magenta, 'stroke="#fff"'));
      }
      s += capa(av === undefined ? 1 : tramo(av, 3.7, 4), camino(curva(normal, sx, sy, 0, 100, 500), C.tinta, 1.8, 'stroke-dasharray="5 4"'));
      s += ejeX(sx, y1, W < 440 ? "Valores" : "Valores (línea punteada: normal que predice el teorema)");
      if (av === undefined && !chico && e.total >= 30 && e.n >= 5) {
        const der = sx(pob.media + 3 * d.ee) < W - 200, x = pob.media + (der ? 1 : -1) * 0.95 * d.ee, t = "las medias se concentran cerca\nde la media de la población";
        if (der || sx(pob.media - 3 * d.ee) > 200) s += apunte(t, [der ? x1 : x0, y0 + 24], [sx(x), sy(normal(x))], { ancla: der ? "end" : "start", curva: der ? 0.15 : -0.15 });
      }
      return { alto: y1 + (chico ? 44 : 50), svg: s };
    },
    cifras: (e, d) => [["Media de la población", num(POBLACION[e.pob].media)], ["Media de las medias", num(d.centro, 1), C.verde],
      ["Error estándar (\u03c3/\u2060\u221an)", num(d.ee, 1)], ["Desviación de las medias", Number.isFinite(d.de) ? num(d.de, 1) : "Sin calcular", C.verde]],
    lectura(e) {
      if (e.n === 1) return "Con muestras de un solo caso, las medias se reparten igual que la población.";
      if (e.total < 30) return `Cada punto es la media de una muestra de ${e.n} casos. Al reunir muchas muestras se distingue la forma de la distribución muestral.`;
      if (e.pob === "normal") return "Si la población es normal, las medias siguen una distribución normal con cualquier tamaño de muestra.";
      return e.n < 30
        ? "La población no es normal, pero las medias se concentran alrededor de la media de la población. Al aumentar el tamaño de la muestra, su forma se acerca a la normal."
        : "Aunque la población no es normal, la distribución de las medias se parece mucho a una normal, y su dispersión disminuye al aumentar el tamaño de la muestra.";
    },
    codigo: (e) => `medias = replicate(${e.total}, {\n  muestra = ${POBLACION[e.pob].r(e.n)}\n  mean(muestra)\n})\n\nhist(medias)\nmean(medias)\nsd(medias)`,
  };

  // Intervalos de confianza ---------------------------------------------------------------------------
  const TOPE_INTERVALOS = 5000, FILAS = 100, PAIS = 34e6;
  SIMS["intervalos-confianza"] = {
    llega: 700,
    estado: { p: 0.4, n: 200, nivel: 0.95, N: PAIS, total: 100, semilla: 7 },
    controles: [
      { tipo: "rango", k: "p", nombre: "Proporción en la población", min: 0.1, max: 0.9, paso: 0.05, fmt: (v) => pct(v, 0) },
      { tipo: "rango", k: "n", nombre: "Tamaño de cada muestra (<i>n</i>)", min: 50, max: 1500, paso: 50, fmt: (v) => num(v) },
      { tipo: "opciones", k: "N", nombre: "Personas en la población", ops: [[2000, "2000"], [20000, "20\u00a0000"], [PAIS, "34 millones"]] },
      { tipo: "opciones", k: "nivel", nombre: "Nivel de confianza", ops: [[0.8, "80\u00a0%"], [0.9, "90\u00a0%"], [0.95, "95\u00a0%"], [0.99, "99\u00a0%"]] },
      { tipo: "acciones", nombre: "Muestras nuevas", ops: [
        ["1", (e, a) => a.sumar("total", 1, TOPE_INTERVALOS), "Extraer 1 muestra"],
        ["100", (e, a) => a.pasar("total", 100, TOPE_INTERVALOS), "Extraer 100 muestras"],
        ["1000", (e, a) => a.pasar("total", 1000, TOPE_INTERVALOS), "Extraer 1000 muestras"]],
        reiniciar: ["Empezar de nuevo", (e) => { e.total = 1; e.semilla++; }] },
    ],
    calcular(e) {
      // Cada muestra conserva su número aleatorio. Al mover un control se ve
      // cómo cambian los mismos intervalos, no otros.
      if (!this.memoria || this.memoria.semilla !== e.semilla || this.memoria.u.length > e.total) {
        this.memoria = { semilla: e.semilla, azar: E.azar(e.semilla * 32452843 + 2), u: [] };
      }
      const m = this.memoria;
      while (m.u.length < e.total) m.u.push(m.azar());
      const z = E.qnorm(1 - (1 - e.nivel) / 2), grande = e.N === PAIS;
      // Con una población pequeña importa que nadie se elija dos veces: el error estándar se reduce
      const valor = grande ? E.binomialInversa(e.n, e.p) : E.hipergeometricaInversa(e.N, Math.round(e.N * e.p), e.n);
      const reduce = grande ? 1 : Math.sqrt((e.N - e.n) / (e.N - 1)), sin = z * Math.sqrt(e.p * (1 - e.p) / e.n);
      let aciertos = 0;
      const lista = m.u.map((u) => {
        const est = valor(u) / e.n, margen = z * reduce * Math.sqrt(est * (1 - est) / e.n);
        const contiene = est - margen <= e.p && e.p <= est + margen;
        if (contiene) aciertos++;
        return { est, a: est - margen, b: est + margen, contiene };
      });
      return { lista, aciertos, z, margen: reduce * sin, sin };
    },
    preparar: (e, av) => ({ ...e, total: Math.round(1 + 99 * tramo(av, 3.3, 4)) }),
    pasos: [
      { titulo: "Estimación", texto: (e, d) => `Se encuesta a ${num(e.n)} personas elegidas al azar y se obtiene una proporción de ${pct(d.lista[0].est)}. Es la mejor estimación disponible, aunque otra muestra habría dado un porcentaje distinto.` },
      { titulo: "Margen de error", texto: (e, d) => `Con un nivel de confianza de ${pct(e.nivel, 0)}, el margen de error es de ${num(d.z, 2)} errores estándar. Al restarlo y sumarlo a la estimación se obtienen los dos límites del intervalo de confianza.` },
      { titulo: "Población", texto: (e, d) => `La línea vertical marca la proporción de la población. Este intervalo ${d.lista[0].contiene ? "la contiene" : "no la contiene"}. En una investigación real esa proporción no se conoce, así que no se puede hacer la comprobación.` },
      { titulo: "Cien muestras", texto: (e, d) => `Si el muestreo se repite, cada muestra da un intervalo distinto. De los 100 que se ven aquí, ${d.aciertos} contienen la proporción de la población. A esa frecuencia se refiere el nivel de confianza.` },
    ],
    dibujar(e, d, W, av) {
      const alto = this.compacto ? 310 : 420, cae = this.cae ?? 1, x0 = 20, x1 = W - 20, y0 = 34, y1 = alto - 50;
      const mitad = 0.28, ini = Math.max(0, e.p - mitad), fin = Math.min(1, e.p + mitad);
      const sx = escala(ini, fin, x0, x1), paso = (y1 - y0 - 6) / FILAS;
      // Cada intervalo conserva su fila. Desde el 101, el nuevo ocupa la del más antiguo.
      const inicio = Math.max(0, d.lista.length - FILAS), nuevo = (d.lista.length - 1) % FILAS;
      const visibles = Array.from({ length: Math.min(FILAS, d.lista.length) }, (_, k) => d.lista[inicio + ((k - inicio) % FILAS + FILAS) % FILAS]);
      let s = ejeX(sx, y1, "Proporción estimada en cada muestra", { fmt: (v) => pct(v, 0), arriba: y0 });
      // En la explicación, el primer intervalo se arma en grande y después ocupa su lugar entre los demás
      const enGrande = (k, desde, hasta) => (av === undefined || k ? 1 : tramo(av, desde, hasta)), medio = (y0 + y1) / 2;
      s += capa(1, visibles.map((i, k) => {
        const lugar = enGrande(k, 3, 3.4), m = k === nuevo && cae < 1 ? tramo(cae, 0.3, 1) : enGrande(k, 1, 2), y = mezcla(medio, y0 + 4 + paso * (k + 0.5), lugar);
        const color = i.contiene ? C.azul : tinte(C.azul, C.magenta, enGrande(k, 2.3, 2.7));
        return linea(sx(Math.max(ini, mezcla(i.est, i.a, m))), y, sx(Math.min(fin, mezcla(i.est, i.b, m))), y, color, P(k === nuevo && cae < 1 ? mezcla(6, i.contiene ? 1.5 : 2.8, tramo(cae, 0.6, 1)) : mezcla(5, i.contiene ? 1.5 : 2.8, lugar)), `stroke-linecap="round" stroke-opacity="${i.contiene && !(k === nuevo && cae < 1) ? P(mezcla(1, 0.7, lugar)) : 1}"`) +
          punto(sx(i.est), y, P(mezcla(6, i.contiene ? 1.1 : 2.4, lugar)), i.contiene ? tinte(C.tinta, "#4a5cc4", lugar) : tinte(C.tinta, C.magenta, lugar));
      }).join(""));
      if (av !== undefined) {
        // Cerca del borde, las cifras pasan debajo del intervalo y el rótulo se corre hacia adentro
        const i = d.lista[0], abajo = i.est < e.p, borde = sx(i.est) + (abajo ? 8 : -8);
        const etiqueta = texto(abajo ? Math.max(134, borde) : Math.min(W - 134, borde), medio - 16, `Muestra: ${pct(i.est)}`, abajo ? "end" : "start", 'font-weight="600" style="paint-order:stroke;stroke:var(--df-fondo, #fff);stroke-width:6px"');
        s += capa(1 - tramo(av, 3, 3.2), etiqueta +
          capa(tramo(av, 1.7, 2), (sx(i.a) > 58 ? texto(sx(i.a) - 8, medio + 4, pct(i.a), "end") : texto(Math.max(4, sx(i.a)), medio + 26, pct(i.a))) +
            (sx(i.b) < W - 58 ? texto(sx(i.b) + 8, medio + 4, pct(i.b)) : texto(Math.min(W - 4, sx(i.b)), medio + 26, pct(i.b), "end"))));
      }
      s += capa(av === undefined ? 1 : tramo(av, 2, 2.5), linea(sx(e.p), y0 - 6, sx(e.p), y1, C.tinta, 1.8) +
        texto(sx(e.p), y0 - 14, `Población: ${pct(e.p, 0)}`, "middle", 'font-weight="600"'));
      if (av === undefined && !this.compacto) {
        const xp = sx(e.p), t = Math.max(xp, W - xp) > 312 ? "en un estudio real no se conoce" : "no se conoce";
        s += W - xp > (t.length > 20 ? 312 : 180) ? apunte(t, [xp + 88, 19], [xp + 56, 16], { curva: 0.3 }) : apunte(t, [xp - 88, 19], [xp - 56, 16], { ancla: "end", curva: -0.3 });
        // El intervalo que no la contiene y deja más lugar al costado
        const lugares = visibles.map((i, k) => ({ ...i, y: y0 + 4 + paso * (k + 0.5), libre: i.est > e.p ? x1 - sx(i.b) : sx(i.a) - x0 })).filter((i) => !i.contiene && i.y > y0 + 40 && i.y < y1 - 40).sort((a, b) => b.libre - a.libre), i = lugares[0];
        if (i && i.libre > 128) s += i.est > e.p ? apunte("este intervalo\nno la contiene", [x1 - 88, i.y - 26], [sx(i.b), i.y]) : apunte("este intervalo\nno la contiene", [x0, i.y - 26], [sx(i.a), i.y], { curva: -0.22 });
      }
      return { alto, svg: s };
    },
    leyenda: [[C.azul, "Contiene la proporción de la población"], [C.magenta, "No la contiene"]],
    cifras: (e, d) => [["Intervalos", num(e.total)], ["Contienen el valor", num(d.aciertos), C.azul],
      ["Porcentaje", pct(d.aciertos / e.total)], ["Margen de error", `±${num(100 * d.margen, 1)} puntos`]],
    lectura(e, d) {
      const fuera = e.total - d.aciertos;
      if (e.total === 1) return `Este intervalo va de ${pct(d.lista[0].a)} a ${pct(d.lista[0].b)} y ${fuera ? "no contiene" : "contiene"} la proporción de la población. En una investigación real se obtiene un solo intervalo y no hay forma de saber si la contiene.`;
      const parte = e.N === PAIS ? "" : ` Cada muestra reúne a ${pct(e.n / e.N, e.n / e.N < 0.1 ? 1 : 0)} de la población. ${e.n / e.N < 0.1 ? `El margen de error es casi el mismo que con una población de 34 millones (±${num(100 * d.sin, 1)} puntos).` : `Es una parte importante, y por eso el margen de error es menor que con una población de 34 millones (±${num(100 * d.sin, 1)} puntos).`}`;
      const vistos = e.total > FILAS ? ` El gráfico muestra los últimos ${FILAS}.` : "";
      return `${num(d.aciertos)} de ${num(e.total)} intervalos (${pct(d.aciertos / e.total)}) contienen la proporción de la población. El nivel de confianza de ${pct(e.nivel, 0)} indica cuántos se espera que la contengan al repetir el muestreo muchas veces.${parte}${vistos}`;
    },
    codigo: (e) => `p = ${Number(e.p.toFixed(2))}     # proporción en la población\nn = ${e.n}     # tamaño de cada muestra\nz = qnorm(${Number((1 - (1 - e.nivel) / 2).toFixed(4))})\n\n${e.N === PAIS ? `estimada = rbinom(${e.total}, size = n, prob = p) / n\nee = sqrt(estimada * (1 - estimada) / n)` : `N = ${e.N}   # personas en la población\n\n# Muestras sin repetir personas\nestimada = rhyper(${e.total}, m = N * p, n = N * (1 - p), k = n) / n\n\n# El error estándar se reduce porque la población es finita\nee = sqrt(estimada * (1 - estimada) / n) * sqrt((N - n) / (N - 1))`}\n\n# Proporción de intervalos que contienen p\nmean(estimada - z * ee <= p & p <= estimada + z * ee)`,
  };

  // Valor p ------------------------------------------------------------------------------------------
  const H0 = 0.5, DESDE = 0.32, HASTA = 0.68, // apoyo si la hipótesis nula es cierta y límites del gráfico
    TOPE_ENCUESTAS = 10000;
  const COLAS = {
    mayor: ["Mayor", "mayor que", "greater", (z) => 1 - E.pnorm(z), (x, o) => x >= o - 1e-9],
    distinta: ["Distinta", "distinto de", "two.sided", (z) => 2 * E.pnorm(-Math.abs(z)), (x, o) => Math.abs(x - H0) >= Math.abs(o - H0) - 1e-9],
    menor: ["Menor", "menor que", "less", (z) => E.pnorm(z), (x, o) => x <= o + 1e-9],
  };
  SIMS["valor-p"] = {
    tope: TOPE_ENCUESTAS,
    llega: 600,
    estado: { obs: 0.61, n: 100, cola: "distinta", alfa: 0.05, total: 0, semilla: 9 },
    controles: [
      { tipo: "rango", k: "obs", grupo: "Encuesta", nombre: "Apoyo en la encuesta", min: 0.35, max: 0.65, paso: 0.005, fmt: (v) => pct(v) },
      { tipo: "rango", k: "n", nombre: "Personas encuestadas (<i>n</i>)", min: 50, max: 1000, paso: 50, fmt: (v) => num(v) },
      { tipo: "opciones", k: "cola", grupo: "Prueba de hipótesis", nombre: "Hipótesis alternativa", ops: Object.entries(COLAS).map(([k, v]) => [k, v[0]]) },
      { tipo: "opciones", k: "alfa", nombre: "Nivel de significancia (\u03b1)", ops: [[0.01, "1\u00a0%"], [0.05, "5\u00a0%"], [0.1, "10\u00a0%"]] },
      { tipo: "acciones", grupo: "Encuestas simuladas", nombre: "Encuestas si H\u2080 es cierta", ops: [
        ["1", (e, a) => a.sumar("total", 1, TOPE_ENCUESTAS), "Simular 1 encuesta"],
        ["100", (e, a) => a.sumar("total", 100, TOPE_ENCUESTAS), "Simular 100 encuestas"],
        ["1000", (e, a) => a.sumar("total", 1000, TOPE_ENCUESTAS), "Simular 1000 encuestas"]],
        reiniciar: ["Borrar encuestas", (e) => { e.total = 0; e.semilla++; }] },
    ],
    calcular(e) {
      if (!this.memoria || this.memoria.semilla !== e.semilla || this.memoria.u.length > e.total) {
        this.memoria = { semilla: e.semilla, azar: E.azar(e.semilla * 49979687 + 3), u: [] };
      }
      const m = this.memoria;
      while (m.u.length < e.total) m.u.push(m.azar());
      const ee = Math.sqrt(H0 * (1 - H0) / e.n), z = (e.obs - H0) / ee, cola = COLAS[e.cola], valor = E.binomialInversa(e.n, H0);
      const sims = m.u.map((u) => valor(u) / e.n), extremas = sims.filter((x) => cola[4](x, e.obs)).length;
      return { ee, z, p: cola[3](z), sims, extremas };
    },
    preparar: (e, av) => ({ ...e, total: Math.round(1000 * tramo(av, 1, 2) ** 2) }),
    pasos: [
      { titulo: "Supuesto", texto: "Se parte de que la hipótesis nula es cierta y el apoyo en la población es de 50\u00a0%. La curva muestra con qué frecuencia se obtendría cada resultado en ese caso." },
      { titulo: "Encuestas simuladas", texto: (e) => `Se simulan 1000 encuestas de ${num(e.n)} personas en una población con un apoyo de 50\u00a0%. Los resultados varían por azar, y la mayoría queda cerca de 50\u00a0%.` },
      { titulo: "Resultado observado", texto: (e) => `La encuesta que se analiza obtuvo ${pct(e.obs)}. Interesa saber qué tan frecuente sería un resultado así si el apoyo fuera de 50\u00a0%.` },
      { titulo: "Valor p", texto: (e, d) => `De las 1000 encuestas simuladas, ${num(d.extremas)} dieron un resultado igual o más extremo que el observado. Esa proporción se aproxima al valor p, que con la curva es de ${pct(d.p)}.` },
      { titulo: "Decisión", texto: (e, d) => `El valor p (${pctLimite(d.p)}) es ${d.p <= e.alfa ? "menor o igual" : "mayor"} que \u03b1 (${pct(e.alfa, 0)}). Con ese criterio, ${d.p <= e.alfa ? "se rechaza" : "no se rechaza"} H\u2080.` },
    ],
    dibujar(e, d, W, av) {
      const p = (i) => (av === undefined ? 1 : tramo(av, i, i + 1));
      const chico = this.compacto, cae = this.cae ?? 1, cayendo = tramo(cae, 0, 0.9), x0 = 12, x1 = W - 12, y0 = chico ? 48 : 64, y1 = chico ? 178 : 250, sx = escala(DESDE, HASTA, x0, x1);
      const f = (x) => E.dnorm(x, H0, d.ee), cola = COLAS[e.cola], otro = 2 * H0 - e.obs;
      // Los intervalos del histograma agrupan resultados completos: cada barra reúne m personas más
      const m = Math.max(1, Math.round(0.45 * d.ee * e.n)), paso = m / e.n, cajas = new Map();
      for (const x of d.sims) {
        const k = Math.floor((x * e.n - Math.round(H0 * e.n)) / m + 0.5 + 1e-9), c = cajas.get(k) || [0, 0];
        c[cola[4](x, e.obs) ? 1 : 0]++;
        cajas.set(k, c);
      }
      const dens = (c) => c / d.sims.length / paso;
      const tope = Math.max(f(H0), d.sims.length >= 100 ? Math.max(...[...cajas.values()].map((c) => dens(c[0] + c[1]))) : 0), sy = escala(0, tope * 1.05, y1, y0);
      let s = "";
      const extremo = (color, op) => {
        const lados = e.cola === "mayor" ? [[e.obs, 1]] : e.cola === "menor" ? [[0, e.obs]] : [[Math.max(e.obs, otro), 1], [0, Math.min(e.obs, otro)]];
        return lados.map(([a, b]) => area(f, sx, sy, a, b, color, op)).join("");
      };
      if (d.sims.length < 100) {
        s += capa(p(0), area(f, sx, sy, DESDE, HASTA, C.gris, 0.4)) + capa(p(3), extremo(C.magenta, 0.75));
        const pila = {};
        for (const [k, x] of d.sims.entries()) {
          const i = Math.round((sx(x) - x0) / 9), arriba = cae < 1 && k === d.sims.length - 1; pila[i] = (pila[i] || 0) + 1;
          if (x > DESDE && x < HASTA) s += punto(sx(x), mezcla(y0 - 10, y1 - 5 - 9 * (pila[i] - 1), arriba ? cayendo : 1), 4, cola[4](x, e.obs) ? tinte(C.tinta2, C.magenta, p(3)) : C.tinta2, 'stroke="#fff"');
        }
      } else {
        // Cada barra lleva encima la parte más extrema. Se recorren todos los intervalos, aunque estén vacíos.
        const tope = Math.ceil(0.2 / paso);
        for (let k = -tope; k <= tope; k++) {
          const c = cajas.get(k) || [0, 0], a = sx((Math.round(H0 * e.n) + (k - 0.5) * m) / e.n), w = sx(paso) - sx(0) - 1, h0 = y1 - sy(dens(c[0])), h1 = y1 - sy(dens(c[1]));
          if (a > x0 - 2 && a + w < x1 + 2) s += columna(a, y1 - h0 - h1, w, h0 + h1, C.gris, 'fill-opacity="0.75"') + columna(a, y1 - h0 - h1, w, h1, C.magenta, `fill-opacity="${P(p(3))}"`);
        }
        const x = d.sims[d.sims.length - 1];
        s += capa(cae < 1 && Math.abs(x - H0) < HASTA - H0 ? 1 : 0, punto(sx(x), mezcla(y0 - 10, y1 - 5, cayendo), 4.5, cola[4](x, e.obs) ? C.magenta : C.tinta2, 'stroke="#fff"'));
      }
      s += capa(p(0), camino(curva(f, sx, sy, DESDE, HASTA, 400), C.tinta2, 2));
      s += ejeX(sx, y1, W < 316 ? "Apoyo si H\u2080 es cierta (50\u00a0%)" : "Apoyo en encuestas simuladas con H\u2080 cierta (50\u00a0%)", { fmt: (v) => pct(v, 0) });
      const xo = sx(e.obs), izq = xo > W * 0.6;
      s += capa(p(2), (e.cola === "distinta" ? linea(sx(otro), y1, sx(otro), y0 - 12, C.tinta, 1.2, 'stroke-dasharray="3 4"') : "") +
        linea(xo, y1, xo, y0 - 22, C.tinta, 2) + tirador(xo, y1, C.tinta) + texto(xo + (izq ? -8 : 8), y0 - 22, `Encuesta: ${pct(e.obs)}`, izq ? "end" : "start", 'font-weight="600"'));
      // Comparación del valor p con el nivel de significancia
      const yb = y1 + (chico ? 86 : 88), sp = escala(0, 0.25, x0, x1), si = d.p <= e.alfa;
      s += capa(p(4), texto(x0, yb - 14, `Valor p: ${d.p < 0.001 ? "menos de 0.1\u00a0%" : pct(d.p)}`, "start", 'font-weight="600"') + barra(x0, yb, x1 - x0, 12, C.suave, 'rx="6"') +
        barra(x0, yb, Math.max(4, sp(Math.min(0.25, d.p)) - x0), 12, si ? C.magenta : C.tinta2, 'rx="6"') +
        linea(sp(e.alfa), yb - 5, sp(e.alfa), yb + 18, C.tinta, 2) + texto(sp(e.alfa) - 3, yb + 34, `\u03b1 = ${pct(e.alfa, 0)}`, "start") +
        texto(x1, yb - 14, si ? "Se rechaza H\u2080" : "No se rechaza H\u2080", "end", 'font-weight="600"'));
      if (av === undefined && !chico) {
        const arriba = e.obs >= H0, fuera = (arriba ? x1 - xo : xo - x0) > 106, dosAreas = e.cola === "distinta", vacia = (e.cola === "mayor") !== arriba && !dosAreas;
        if (Math.abs(xo - sx(H0 - 0.9 * d.ee)) > 60 && (arriba || xo < sx(H0 - 2 * d.ee))) s += apunte("resultados más\nfrecuentes si\nH0 es cierta", [x0, y0 + 6], [sx(H0 - 0.62 * d.ee), sy(f(H0 - 0.62 * d.ee))], { curva: -0.2 });
        // El área que mide el valor p, si se distingue
        if (!vacia && Math.abs(d.z) > 1.4) {
          const hacia = [xo + (arriba ? 9 : -9), y1 - Math.min(6, 0.5 * (y1 - sy(f(e.obs))))], t = dosAreas ? "el valor p es\nla suma de\nlas dos áreas" : "esta área es\nel valor p";
          if (fuera) s += apunte(t, [arriba ? xo + 22 : xo - 22, y1 - 108], hacia, { ancla: arriba ? "start" : "end", curva: arriba ? 0.2 : -0.2 });
        }
      }
      this.g = { sx };
      return { alto: yb + 42, svg: s };
    },
    arrastre: {
      empieza: (e, g, x) => Math.abs(x - g.sx(e.obs)) < 26,
      mueve(e, g, x) { e.obs = Math.round(200 * Math.max(0.35, Math.min(0.65, g.sx.inversa(x)))) / 200; },
    },
    nota: () => "El resultado de la encuesta se puede arrastrar.",
    leyenda: [[C.gris, "Menos extremos que el observado"], [C.magenta, "Igual o más extremos que el observado"]],
    cifras: (e, d) => [["Valor p", valorP(d.p), C.magenta], ["Estadístico <i>z</i>", num(d.z, 2)],
      ...(e.total ? [["Simuladas más extremas", `${num(d.extremas)} de ${num(e.total)}`]] : [])],
    lectura(e, d) {
      if (e.cola === "distinta" && Math.abs(e.obs - H0) < 1e-9) return "La encuesta obtuvo 50\u00a0%, el mismo valor de la hipótesis nula. Cualquier otro resultado estaría igual o más lejos, y por eso el valor p es 1. Los datos son compatibles con H\u2080, aunque también lo son con otros porcentajes cercanos.";
      const raro = d.p < 0.001 ? "menos de 1 de cada 1000 encuestas daría" : d.p > 0.9995 ? "casi todas las encuestas darían" : `${num(100 * d.p, 1)} de cada 100 encuestas darían`;
      return `Si el apoyo en la población fuera de 50\u00a0%, ${raro} ${{ mayor: `${pct(e.obs)} o más`, menor: `${pct(e.obs)} o menos`, distinta: `un resultado a ${num(100 * Math.abs(e.obs - H0), e.obs * 100 % 1 > 0.01 && e.obs * 100 % 1 < 0.99 ? 1 : 0)} ${Math.abs(Math.abs(e.obs - H0) - 0.01) < 1e-9 ? "punto" : "puntos"} o más de 50\u00a0%, hacia cualquier lado` }[e.cola]}. ${d.p <= e.alfa ? `Con un \u03b1 de ${pct(e.alfa, 0)}, el resultado se considera poco compatible con H\u2080 y se rechaza.` : `Con un \u03b1 de ${pct(e.alfa, 0)}, no hay evidencia suficiente para rechazar H\u2080. Esto no demuestra que sea cierta, porque los datos también son compatibles con otros porcentajes.`}`;
    },
    codigo: (e) => `# H1: el apoyo es ${COLAS[e.cola][1]} 50 %\nn = ${e.n}\nobservado = ${Number(e.obs.toFixed(3))}\n\nprop.test(x = observado * n, n = n, p = 0.50,\n          alternative = "${COLAS[e.cola][2]}", correct = FALSE)${e.total ? `\n\n# Encuestas simuladas si H0 es cierta\nsimuladas = rbinom(${e.total}, size = n, prob = 0.50) / n\nmean(${{ mayor: "simuladas >= observado", menor: "simuladas <= observado", distinta: "abs(simuladas - 0.50) >= abs(observado - 0.50)" }[e.cola]})` : ""}`,
  };

  // Distribución t y grados de libertad -----------------------------------------------------------------------------
  // La cobertura del intervalo que usa z se calcula con la distribución t: no hace falta simular muestras
  SIMS["distribucion-t"] = {
    estado: { n: 5, conf: 0.95 },
    controles: [
      { tipo: "rango", k: "n", grupo: "Muestra", nombre: "Personas (<i>n</i>)", min: 4, max: 60, paso: 1, fmt: (v) => num(v) },
      { tipo: "opciones", k: "conf", grupo: "Intervalo", nombre: "Nivel de confianza", ops: [0.9, 0.95, 0.99].map((v) => [v, pct(v, 0)]) },
    ],
    calcular(e) {
      const gl = e.n - 1, cola = (1 - e.conf) / 2, t = E.qt(1 - cola, gl), z = E.qnorm(1 - cola);
      return { gl, t, z, cubre: 1 - 2 * E.pt(-z, gl) };
    },
    preparar: (e, av) => ({ ...e, n: av <= 4 ? 5 : Math.round(mezcla(5, 40, tramo(av, 4, 4.9))) }),
    pasos: [
      { titulo: "Distribución normal", texto: (e, d) => `Si se conociera la desviación estándar de la población, el ${pct(e.conf, 0)} de las medias quedaría a menos de ${num(d.z, 2)} errores estándar de la media de la población.` },
      { titulo: "Distribución <i>t</i>", texto: (e, d) => `En la práctica se estima con la muestra. Con ${e.n} personas esa estimación varía mucho, y las medias alejadas son más frecuentes. La curva <i>t</i> con ${d.gl} grados de libertad tiene colas más gruesas.` },
      { titulo: "Valor crítico", texto: (e, d) => `En la curva <i>t</i>, el ${pct(e.conf, 0)} central llega hasta ${num(d.t, 2)} errores estándar. Ese es el número que se usa para construir el intervalo.` },
      { titulo: "Intervalo con <i>z</i>", texto: (e, d) => `Con ${num(d.z, 2)} el intervalo sería más corto. Incluiría la media de la población en ${pct(d.cubre)} de las muestras, menos de lo previsto. La zona ocre corresponde a las muestras cuya media quedaría fuera de este intervalo y dentro del que usa <i>t</i>.` },
      { titulo: "Una muestra más grande", texto: (e, d) => `Con ${e.n} personas hay ${d.gl} grados de libertad. El valor crítico baja a ${num(d.t, 2)} y las dos curvas casi coinciden.` },
    ],
    dibujar(e, d, W, av) {
      const p = (a, b) => (av === undefined ? 1 : tramo(av, a, b)), chico = this.compacto, x0 = 10, x1 = W - 10, L = 6.4;
      const y0 = chico ? 26 : 30, y1 = y0 + (chico ? 130 : 190), sx = escala(-L, L, x0, x1), sy = escala(0, 0.41, y1, y0), f = (x) => E.dt(x, d.gl), n = (x) => E.dnorm(x);
      let s = capa(p(2, 2.8), area(f, sx, sy, -L, -d.t, C.magenta, 0.75) + area(f, sx, sy, d.t, L, C.magenta, 0.75)) + capa(p(3, 3.7), area(f, sx, sy, -d.t, -d.z, C.ocre, 0.6) + area(f, sx, sy, d.z, d.t, C.ocre, 0.6));
      s += camino(curva(n, sx, sy, -L, L, 300), C.tinta2, 2, 'stroke-dasharray="6 4"') + capa(p(1, 1.8), camino(curva(f, sx, sy, -L, L, 300), C.azul, 2.8));
      s += linea(x0, y1, x1, y1, C.tinta, 1);
      // Los dos intervalos, en la misma escala que las curvas
      const paso = chico ? 36 : 42, ya = y1 + (chico ? 34 : 40), yb = ya + paso, halo = 'style="paint-order:stroke;stroke:var(--df-fondo, #fff);stroke-width:6px"';
      const fila = (y, v, color, op, nombre, cubre) => capa(op, linea(sx(-v), y1, sx(-v), y, color, 1.4, 'stroke-dasharray="3 4"') + linea(sx(v), y1, sx(v), y, color, 1.4, 'stroke-dasharray="3 4"') +
        linea(sx(-v), y, sx(v), y, color, 5, 'stroke-linecap="round"') + texto(...(this.impresa ? [sx(-Math.max(v, d.t)) - 7, y + 5] : [sx(0), y - 10]), `Con <tspan font-style="italic">${nombre}</tspan>: \u00b1${num(v, 2)}`, this.impresa ? "end" : "middle", `font-weight="600"${this.impresa ? ' style="font-size:13px"' : ""}`) + (sx(v) > W - 58 ? texto(sx(v) - 6, y - 10, cubre, "end", halo) : texto(sx(sx(Math.max(v, d.t)) > W - 58 ? v : Math.max(v, d.t)) + 10, y + 5, cubre, "start", halo)));
      s += fila(yb, d.t, C.azul, p(2, 2.6), "t", pct(e.conf, 0)) + fila(ya, d.z, C.ocre, av === undefined ? 1 : av < 1 ? tramo(av, 0.3, 0.9) : 1, "z", av !== undefined && av < 3 ? "" : pct(d.cubre));
      s += ejeX(sx, yb + 20, chico ? "Distancia en errores estándar" : "Distancia a la media de la población, en errores estándar", { lista: chico ? [-6, -3, 0, 3, 6] : [-6, -4, -2, 0, 2, 4, 6] });
      if (av === undefined && !chico && d.t - d.z > 0.35) s += apunte("el intervalo con z\nno incluye la media", [sx(3.1), sy(0.27)], [sx((d.z + d.t) / 2), sy(f((d.z + d.t) / 2)) - 5], { curva: 0.2 });
      return { alto: yb + (chico ? 62 : 66), svg: s };
    },
    leyenda: () => [[C.tinta2, "Normal", "dashed"], [C.azul, "Distribución <i>t</i>", "solid"], [C.magenta, "Fuera de los dos intervalos"], [C.ocre, "Fuera solo del intervalo con <i>z</i>"]],
    cifras: (e, d) => [["Grados de libertad", num(d.gl)], ["Valor <i>t</i>", num(d.t, 2), C.azul], ["Valor <i>z</i>", num(d.z, 2), C.ocre], ["Muestras que incluyen la media si se usa <i>z</i>", pct(d.cubre)]],
    lectura(e, d) {
      const base = `Con ${e.n} personas hay ${d.gl} grados de libertad, y el intervalo de ${pct(e.conf, 0)} suma y resta ${num(d.t, 2)} errores estándar.`;
      return e.conf - d.cubre < 0.01 ? `${base} Si se usara ${num(d.z, 2)}, el valor de la normal, el intervalo incluiría la media de la población en ${pct(d.cubre)} de las muestras. Con este tamaño de muestra, la diferencia es pequeña.`
        : `${base} Si se usara ${num(d.z, 2)}, el valor de la normal, el intervalo incluiría la media de la población en ${pct(d.cubre)} de las muestras. La confianza real sería menor que la que se informa.`;
    },
    codigo: (e, d) => `n = ${e.n}\nconfianza = ${e.conf}\n\n# Valores críticos\nt = qt(1 - (1 - confianza) / 2, df = n - 1)\nz = qnorm(1 - (1 - confianza) / 2)\nc(t = t, z = z)\n\n# Muestras cuyo intervalo incluye la media si se usa z\npt(z, df = n - 1) - pt(-z, df = n - 1)\n\n# Lo mismo con 10 000 muestras simuladas\nacierta = replicate(10000, {\n  x = rnorm(n, mean = 170, sd = 10)\n  ee = sd(x) / sqrt(n)\n  abs(mean(x) - 170) < z * ee\n})\nmean(acierta)`,
    pie: "Los porcentajes suponen una muestra aleatoria de una población con distribución normal.",
  };

  // Intervalo de una proporción --------------------------------------------------------------------------------------
  const Z95 = E.qnorm(0.975), ENCUESTAS = [30, 100, 300, 1194];
  const limitesDe = (x, n) => {
    const p = x / n, m = Z95 * Math.sqrt(p * (1 - p) / n), k = Z95 * Z95 / n, c = (p + k / 2) / (1 + k), w = Z95 * Math.sqrt(p * (1 - p) / n + k / (4 * n)) / (1 + k);
    return { normal: [p - m, p + m], wilson: [Math.max(0, c - w), Math.min(1, c + w)] };
  };
  // Parte de las muestras cuyo intervalo incluye la proporción de la población: suma binomial, sin simular
  const aciertosDe = (p, n) => {
    const de = Math.sqrt(n * p * (1 - p)), r = { normal: 0, wilson: 0 };
    for (let x = Math.max(0, Math.floor(n * p - 6 * de - 3)); x <= Math.min(n, Math.ceil(n * p + 6 * de + 3)); x++) { const l = limitesDe(x, n), b = E.dbinom(x, n, p); for (const k in r) if (l[k][0] <= p && p <= l[k][1]) r[k] += b; }
    return r;
  };
  const lineasAciertos = new Map();
  const aciertosPorProporcion = (n) => { if (!lineasAciertos.has(n)) lineasAciertos.set(n, Array.from({ length: 199 }, (_, i) => { const p = 0.005 + i * 0.0025; return [p, aciertosDe(p, n)]; })); return lineasAciertos.get(n); };
  SIMS["intervalo-proporcion"] = {
    estado: { n: 30, casos: 1, pob: 0.05 },
    controles: [
      { tipo: "opciones", k: "n", grupo: "Encuesta", nombre: "Personas encuestadas", ops: ENCUESTAS.map((v) => [v, num(v)]) },
      { tipo: "rango", k: "casos", nombre: "Personas que confían", min: 0, max: (e) => e.n / 2, paso: 1, fmt: (v, e) => num(Math.min(v, e.n / 2)) },
      { tipo: "rango", k: "pob", grupo: "Muestras repetidas", nombre: "Proporción en la población", min: 0.01, max: 0.5, paso: 0.01, fmt: (v) => pct(v, 0) },
    ],
    calcular(e) {
      const x = Math.min(e.casos, e.n / 2), l = limitesDe(x, e.n);
      return { x, p: x / e.n, ...l, cubre: aciertosDe(e.pob, e.n), linea: aciertosPorProporcion(e.n) };
    },
    preparar: () => ({ n: 30, casos: 1, pob: 0.05 }),
    pasos: [
      { titulo: "Proporción de la muestra", texto: (e, d) => `De ${num(e.n)} personas encuestadas, ${num(d.x)} confía en el Congreso: ${pct(d.p)}. Con ese dato se estima la proporción en la población.` },
      { titulo: "Intervalo con la normal", texto: (e, d) => `Al sumar y restar 1.96 errores estándar, el intervalo va de \u2212${pct(-d.normal[0])} a ${pct(d.normal[1])}. Incluye valores menores que 0\u00a0%, que una proporción no puede tener.` },
      { titulo: "Intervalo de Wilson", texto: (e, d) => `Este intervalo reúne las proporciones de la población que no se rechazarían con esta muestra. Va de ${pct(d.wilson[0])} a ${pct(d.wilson[1])} y nunca sale de 0\u00a0% a 100\u00a0%.` },
      { titulo: "Muchas muestras", texto: (e, d) => `Si en la población confía ${pct(e.pob, 0)}, el intervalo con la normal incluye ese valor en ${pct(d.cubre.normal)} de las muestras de ${num(e.n)} personas, y el de Wilson, en ${pct(d.cubre.wilson)}. Lo previsto para los dos es 95\u00a0%.` },
      { titulo: "Otras proporciones", texto: () => `Las líneas repiten el cálculo con cada proporción de la población. El intervalo con la normal se aleja más de 95\u00a0% cuando la proporción está cerca de 0\u00a0%. Las líneas tienen saltos porque el número de personas que confían es un entero.` },
    ],
    dibujar(e, d, W, av) {
      const p = (a, b) => (av === undefined ? 1 : tramo(av, a, b)), chico = this.compacto, x0 = 6, x1 = W - 16;
      const tope = [0.1, 0.2, 0.4, 0.8].find((v) => v >= 1.02 * Math.max(d.normal[1], d.wilson[1])), sx = escala(-0.22 * tope, tope, x0, x1);
      const ya = 40, yb = ya + (chico ? 46 : 52), yc = yb + 24, signo = (v) => (v < -0.0005 ? `\u2212${pct(-v)}` : pct(Math.abs(v)));
      let s = barra(x0, 8, sx(0) - x0, yc - 8, C.azul, 'rx="0" fill-opacity="0.2"') + [[ya - 8, yb - 27], [yb - 8, yc]].map(([a, b]) => linea(sx(d.p), a, sx(d.p), b, C.tinta2, 1.4, 'stroke-dasharray="4 4"')).join("");
      const fila = (y, nombre, [a, b], color, op) => {
        const izq = Math.max(x0, sx(a)), tx = Math.min(x1 - (chico ? 176 : 200), Math.max(sx(0) + 6, izq));
        return capa(op, linea(izq, y, sx(b), y, color, 6, 'stroke-linecap="round"') + punto(sx(d.p), y, 5.5, color, 'stroke="#fff" stroke-width="2"') + texto(tx, y - 13, `${nombre}: ${signo(a)} a ${pct(b)}`, "start", 'font-weight="600" style="paint-order:stroke;stroke:var(--df-fondo, #fff);stroke-width:6px"'));
      };
      s += fila(ya, "Normal", d.normal, C.ocre, p(1, 1.7)) + fila(yb, "Wilson", d.wilson, C.azul, p(2, 2.7));
      s += ejeX(sx, yc, "Personas que confían en la población", { lista: (tope === 0.1 ? [0, 0.2, 0.4, 0.6, 0.8, 1] : [0, 0.25, 0.5, 0.75, 1]).map((v) => v * tope), fmt: (v) => pct(v, 0) });
      s += capa(av <= 1 ? 1 : 0, punto(sx(d.p), ya, 6, C.tinta2) + texto(sx(d.p) + 12, ya + 5, `${pct(d.p)} en la muestra`, "start", 'font-weight="600"'));
      // Aciertos en muchas muestras, según la proporción de la población
      const t0 = yc + (chico ? 74 : 78), g0 = t0 + 18, g1 = g0 + (chico ? 120 : 150), hx0 = chico ? 42 : 46, hx = escala(0, 0.5, hx0, x1), hy = escala(0.5, 1, g1, g0);
      let q = texto(0, t0 - 4, chico ? "Muestras que la incluyen" : "Muestras cuyo intervalo incluye la proporción de la población", "start", 'class="df-eje" data-eje="vertical"');
      q += [0.5, 0.75, 0.95].map((v) => linea(hx0, hy(v), x1, hy(v), v === 0.95 ? C.tinta : C.suave, v === 0.95 ? 1.2 : 1, v === 0.95 ? 'stroke-dasharray="5 4"' : "") + texto(hx0 - 6, hy(v) + 4, pct(v, 0), "end")).join("");
      q += ejeX(hx, g1, "Proporción en la población", { lista: [0, 0.1, 0.2, 0.3, 0.4, 0.5], fmt: (v) => pct(v, 0) });
      const recta = (k, color) => camino(d.linea.filter(([, c]) => c[k] >= 0.5).map(([v, c]) => [hx(v), hy(c[k])]), color, 2.2);
      q += capa(p(4, 4.7), recta("normal", C.ocre) + recta("wilson", C.azul));
      q += linea(hx(e.pob), g0, hx(e.pob), g1, C.tinta2, 1.2, 'stroke-dasharray="3 4"') + ["normal", "wilson"].map((k) => punto(hx(e.pob), hy(Math.max(0.5, d.cubre[k])), 6, k === "normal" ? C.ocre : C.azul, 'stroke="#fff" stroke-width="2"')).join("");
      s += capa(p(3, 3.6), q);
      return { alto: g1 + 46, svg: s };
    },
    leyenda: () => [[C.ocre, "Intervalo con la normal", "solid"], [C.azul, "Intervalo de Wilson", "solid"], [tinte("#ffffff", C.azul, 0.3), "Valores imposibles"]],
    cifras: (e, d) => [["Proporción en la muestra", pct(d.p)], ["Incluyen la proporción, con la normal", pct(d.cubre.normal), C.ocre], ["Incluyen la proporción, con Wilson", pct(d.cubre.wilson), C.azul]],
    lectura(e, d) {
      const fuera = d.normal[0] < 0 ? `El intervalo con la normal incluye valores menores que 0\u00a0%. ` : d.x === 0 ? `Con ningún caso, el intervalo con la normal tiene una amplitud de 0, que no refleja la incertidumbre de la muestra. ` : "";
      const cerca = Math.abs(d.cubre.normal - d.cubre.wilson) < 0.015;
      return `${fuera}Si en la población confía ${pct(e.pob, 0)}, ${cerca ? `los dos intervalos incluyen ese valor casi en la misma parte de las muestras de ${num(e.n)} personas: ${pct(d.cubre.normal)} con la normal y ${pct(d.cubre.wilson)} con Wilson.` : `el intervalo con la normal incluye ese valor en ${pct(d.cubre.normal)} de las muestras de ${num(e.n)} personas y el de Wilson, en ${pct(d.cubre.wilson)}.`}`;
    },
    codigo: (e, d) => `casos = ${d.x}\nn = ${e.n}\np = casos / n\n\n# Intervalo con la distribución normal\np + c(-1, 1) * qnorm(0.975) * sqrt(p * (1 - p) / n)\n\n# Intervalo de Wilson, sin la corrección por continuidad\nprop.test(casos, n, correct = FALSE)$conf.int\n\n# Aciertos en 10 000 muestras de una población con ${pct(e.pob, 0).replace(/\u00a0/g, " ")}\nx = rbinom(10000, size = n, prob = ${e.pob})\npm = x / n\nee = sqrt(pm * (1 - pm) / n)\nmean(abs(pm - ${e.pob}) <= qnorm(0.975) * ee)`,
    pie: "Los porcentajes se calculan con la distribución binomial y suponen una muestra aleatoria simple. La función <code>prop.test()</code> añade una corrección por continuidad, que aquí no se aplica.",
  };

  // Intervalo de confianza y prueba t -----------------------------------------------------------------------
  const CONFIANZAS = [0.9, 0.95, 0.99], INDICE = [1.3, 2.7];
  SIMS["intervalo-prueba"] = {
    estado: { media: 1.87, s: 0.55, n: 60, h0: 2, conf: 0.95 },
    controles: [
      { tipo: "rango", k: "media", grupo: "Muestra", nombre: "Media de la muestra", min: 1.7, max: 2.3, paso: 0.01, fmt: (v) => num(v, 2) },
      { tipo: "rango", k: "s", nombre: "Desviación estándar", min: 0.3, max: 0.8, paso: 0.05, fmt: (v) => num(v, 2) },
      { tipo: "rango", k: "n", nombre: "Personas (<i>n</i>)", min: 30, max: 1200, paso: 10, fmt: (v) => num(v) },
      { tipo: "rango", k: "h0", grupo: "Prueba de hipótesis", nombre: "Media según H\u2080", min: 1.7, max: 2.3, paso: 0.01, fmt: (v) => num(v, 2) },
      { tipo: "opciones", k: "conf", nombre: "Nivel de confianza", ops: CONFIANZAS.map((v) => [v, pct(v, 0)]) },
    ],
    calcular(e) {
      const gl = e.n - 1, ee = e.s / Math.sqrt(e.n), alfa = 1 - e.conf, dif = e.media - e.h0, t = Math.abs(dif) < 1e-9 ? 0 : dif / ee;
      const critico = E.qt(1 - alfa / 2, gl), p = 2 * (1 - E.pt(Math.abs(t), gl)), margen = critico * ee;
      return { gl, ee, alfa, dif, t, critico, p, margen, li: e.media - margen, ls: e.media + margen, rechaza: Math.abs(t) > critico };
    },
    preparar: (e, av) => ({ media: 1.87, s: 0.55, conf: 0.95, h0: Math.round(100 * (2 + 0.05 * tramo(av, 4, 4.8) - 0.05 * tramo(av, 5, 5.3))) / 100, n: Math.round((60 + 1140 * tramo(av, 5.3, 6) ** 2) / 10) * 10 }),
    pasos: [
      { titulo: "Hipótesis nula", texto: (e, d) => `Se parte de que la media de la población es ${num(e.h0, 2)}. La curva muestra qué medias darían las muestras de ${num(e.n)} personas en ese caso. Su error estándar es ${num(d.ee, 3)}.` },
      { titulo: "Zona de rechazo", texto: (e, d) => `Con un \u03b1 de 5\u00a0%, se rechaza H\u2080 si la media de la muestra se aleja más de ${num(d.critico, 2)} errores estándar, es decir, ${num(d.margen, 2)} puntos.` },
      { titulo: "Media de la muestra", texto: (e, d) => `La muestra dio ${num(e.media, 2)}. Está a ${num(Math.abs(d.t), 2)} errores estándar de ${num(e.h0, 2)}, fuera de la zona de rechazo. El valor p es ${valorP(d.p)}.` },
      { titulo: "Intervalo de confianza", texto: (e, d) => `El intervalo usa la misma distancia, ${num(d.margen, 2)} puntos, a cada lado de la media de la muestra. Va de ${num(d.li, 2)} a ${num(d.ls, 2)} y contiene el valor ${num(e.h0, 2)}.` },
      { titulo: "Otra hipótesis nula", texto: (e, d) => `Con H\u2080 en ${num(e.h0, 2)}, la media de la muestra cae en la zona de rechazo. Ese valor también queda fuera del intervalo. Los dos procedimientos siempre coinciden si \u03b1 es 5\u00a0% y la confianza, 95\u00a0%.` },
      { titulo: "Una muestra mayor", texto: (e, d) => `Con ${num(e.n)} personas y la misma media, el error estándar baja a ${num(d.ee, 3)}. El intervalo es más corto y ya no contiene el valor ${num(e.h0, 2)}.` },
    ],
    dibujar(e, d, W, av) {
      const p = (i) => (av === undefined ? 1 : tramo(av, i, i + 1)), chico = this.compacto;
      const x0 = 12, x1 = W - 12, y0 = chico ? 58 : 66, y1 = chico ? 158 : 214, yi = y1 + (chico ? 34 : 40), ye = yi + (chico ? 30 : 34), sx = escala(...INDICE, x0, x1);
      const f = (x) => E.dt((x - e.h0) / d.ee, d.gl), sy = escala(0, f(e.h0) * 1.02, y1, y0), xh = sx(e.h0), xm = sx(e.media), color = C.azul;
      const [a, b] = [e.h0 - d.margen, e.h0 + d.margen];
      let s = capa(p(0), area(f, sx, sy, ...INDICE, C.gris, 0.35)) + capa(p(1), area(f, sx, sy, INDICE[0], a, C.magenta, 0.8) + area(f, sx, sy, b, INDICE[1], C.magenta, 0.8) +
        barra(sx(INDICE[0]), y1, sx(a) - sx(INDICE[0]), 5, C.magenta) + barra(sx(b), y1, sx(INDICE[1]) - sx(b), 5, C.magenta));
      s += capa(p(0), camino(curva(f, sx, sy, ...INDICE, 500), C.tinta2, 2) + linea(x0, y1, x1, y1, C.tinta2, 1));
      s += ejeX(sx, ye, "Índice de confianza (1 = ninguna, 4 = mucha)", { fmt: (v) => num(v, 1), lista: chico ? [1.5, 2, 2.5] : [1.4, 1.6, 1.8, 2, 2.2, 2.4, 2.6] });
      s += capa(p(0), linea(xh, ye, xh, 24, C.tinta, 1.4, 'stroke-dasharray="4 4"') + texto(xh, 16, `H\u2080: ${num(e.h0, 2)}`, "middle", 'font-weight="600"'));
      const izq = xm < xh || (xm === xh && e.h0 > 2);
      s += capa(p(2), linea(xm, yi, xm, 38, color, 2) + texto(xm + (izq ? -8 : 8), 46, `Muestra: ${num(e.media, 2)}`, izq ? "end" : "start", 'font-weight="600"'));
      // Un límite que quedaría sobre la línea de la hipótesis pasa al otro lado de ella
      const junto = (x, lado) => (lado * (xh - x) > -3 && lado * (xh - x) < 32 ? xh + 8 * lado : x);
      const largo = p(3), halo = 'style="paint-order:stroke;stroke:var(--df-fondo, #fff);stroke-width:6px"';
      s += capa(largo, linea(xm - (xm - sx(d.li)) * largo, yi, xm + (sx(d.ls) - xm) * largo, yi, color, 5, 'stroke-linecap="round"') +
        (sx(d.li) < 42 ? texto(sx(d.li), yi - 10, num(d.li, 2), "start") : texto(junto(sx(d.li) - 9, -1), yi + 5, num(d.li, 2), "end", halo)) +
        (sx(d.ls) > W - 42 ? texto(sx(d.ls), yi - 10, num(d.ls, 2), "end") : texto(junto(sx(d.ls) + 9, 1), yi + 5, num(d.ls, 2), "start", halo)));
      s += capa(p(2), punto(xm, yi, 7, color, 'stroke="#fff" stroke-width="2"'));
      if (av === undefined && !chico) {
        // La nota va del lado de la muestra, donde la curva ya bajó
        const lado = izq ? -1 : 1, borde = izq ? x0 : x1, curvaFin = sx(e.h0 + lado * 3.4 * d.ee);
        if (Math.abs(borde - curvaFin) > 178) s += apunte(d.rechaza ? "el intervalo no contiene\nel valor de la hipótesis" : "el intervalo contiene\nel valor de la hipótesis",
          [borde - lado * 2, y0 + 44], [sx(izq ? d.li : d.ls) + lado * 4, yi - 9], { ancla: izq ? "start" : "end", curva: izq ? 0.2 : -0.2 });
      }
      this.g = { sx };
      return { alto: ye + 47, svg: s };
    },
    arrastre: {
      empieza(e, g, x) {
        const [m, h] = [Math.abs(x - g.sx(e.media)), Math.abs(x - g.sx(e.h0))];
        g.cual = h < m ? "h0" : "media";
        return Math.min(m, h) < 24;
      },
      mueve(e, g, x) { e[this.g?.cual ?? g.cual] = Math.round(100 * Math.max(1.7, Math.min(2.3, g.sx.inversa(x)))) / 100; },
    },
    nota: () => "La media de la muestra y el valor de H\u2080 se pueden arrastrar.",
    leyenda: (e) => [[C.gris, "Medias posibles si H\u2080 es cierta"], [C.magenta, "Zona de rechazo"], [C.azul, `Intervalo de confianza de ${pct(e.conf, 0)}`, "solid"]],
    cifras: (e, d) => [["Estadístico <i>t</i>", num(d.t, 2)], ["Valor p", valorP(d.p), d.rechaza ? C.magenta : undefined], ["Intervalo", `${num(d.li, 2)} a ${num(d.ls, 2)}`]],
    lectura(e, d) {
      const base = `Con ${pct(e.conf, 0)} de confianza, el intervalo va de ${num(d.li, 2)} a ${num(d.ls, 2)}`;
      return d.rechaza
        ? `${base} y no contiene el valor ${num(e.h0, 2)}. Por eso, con un \u03b1 de ${pct(d.alfa, 0)}, la prueba rechaza que la media de la población sea ${num(e.h0, 2)}.`
        : `${base} y contiene el valor ${num(e.h0, 2)}. Por eso, con un \u03b1 de ${pct(d.alfa, 0)}, la prueba no rechaza H\u2080. Tampoco rechazaría ningún otro valor del intervalo.`;
    },
    codigo: (e) => `# Datos de la muestra\nmedia = ${e.media}\ns = ${e.s}\nn = ${e.n}\n\n# Error estándar y estadístico t\nee = s / sqrt(n)\nt = (media - ${e.h0}) / ee\nt\n\n# Valor p, a ambos lados\n2 * pt(-abs(t), df = n - 1)\n\n# Intervalo de confianza de ${Math.round(100 * e.conf)} %\nmedia + c(-1, 1) * qt(${num(1 - (1 - e.conf) / 2, 3)}, df = n - 1) * ee`,
  };

  // Revisión repetida de los datos ------------------------------------------------------------------------------------
  // Un programa sin efecto: el cambio en el puntaje de cada participante viene de una normal con media 0
  const CADA = [[0, "Al final"], [50, "Cada 50"], [20, "Cada 20"], [10, "Cada 10"]];
  // Parte de 200 000 estudios simulados con un valor p menor que 0.05 en alguna revisión, con 100, 200, 300, 400 y 500
  // participantes. pruebas/exportar.js la vuelve a simular.
  const ERROR_REVISION = { 0: [0.05, 0.05, 0.05, 0.05, 0.05], 50: [0.083, 0.127, 0.157, 0.178, 0.195], 20: [0.142, 0.195, 0.228, 0.25, 0.268], 10: [0.197, 0.252, 0.285, 0.307, 0.325] };
  const revisionesDe = (e) => (e.cada ? Array.from({ length: Math.floor(e.max / e.cada) }, (_, i) => (i + 1) * e.cada) : [e.max]);
  SIMS["revision-repetida"] = {
    estado: { cada: 20, max: 200, semilla: 6 },
    controles: [
      { tipo: "opciones", k: "cada", grupo: "Plan del estudio", nombre: "Revisión de los resultados", ops: CADA },
      { tipo: "rango", k: "max", nombre: "Participantes previstos", min: 100, max: 500, paso: 100, fmt: (v) => num(v) },
      { tipo: "acciones", ops: [["Simular otro estudio", (e) => { e.semilla++; }]] },
    ],
    calcular(e) {
      const u = E.azar(e.semilla * 86028121 + 41), datos = [], p = []; let s = 0, c = 0;
      for (let n = 1; n <= e.max; n++) { const x = 8 * E.rnorm(u); datos.push(x); s += x; c += x * x; if (n >= 5) p.push([n, 2 * E.pt(-Math.abs(s / n) / Math.sqrt((c - s * s / n) / (n - 1) / n), n - 1)]); }
      const miradas = revisionesDe(e), en = (n) => p[n - 5][1], corte = miradas.find((n) => en(n) < 0.05);
      return { datos, p, miradas, en, corte, final: en(e.max), error: ERROR_REVISION[e.cada][e.max / 100 - 1], unaVez: 0.05 };
    },
    preparar: (e, av) => ({ ...e, cada: av <= 1 ? 0 : 20, max: 200, semilla: 6 }),
    pasos: [
      { titulo: "Un programa sin efecto", texto: (e, d) => `Un equipo mide el cambio en el puntaje de ${e.max} participantes. El programa no tiene efecto. Si calcula el valor p solo al final, obtiene ${valorP(d.final)}.` },
      { titulo: "Resultados parciales", texto: (e, d) => `La línea muestra el valor p que habría obtenido con cada número de participantes. Varía por azar y en algunos momentos queda por debajo de 0.05.` },
      { titulo: "Detención del estudio", texto: (e, d) => d.corte ? `El equipo revisa cada ${e.cada} participantes y se detiene en cuanto el valor p es menor que 0.05. En este estudio ocurre con ${d.corte} participantes: ${valorP(d.en(d.corte))}.` : "" },
      { titulo: "Muchos estudios iguales", texto: (e, d) => `De cada 1000 estudios de un programa sin efecto, ${num(1000 * d.error)} obtienen un resultado significativo en alguna de las revisiones. Con una sola prueba al final serían ${num(1000 * d.unaVez)}.` },
    ],
    dibujar(e, d, W, av) {
      const p = (a, b) => (av === undefined ? 1 : tramo(av, a, b)), chico = this.compacto, x0 = chico ? 38 : 40, x1 = W - 14, y0 = 34, y1 = y0 + (chico ? 150 : 210), sx = escala(0, e.max, x0, x1);
      // La raíz cuadrada separa los valores p pequeños, que son los que importan
      const sy = (v) => y1 - Math.sqrt(v) * (y1 - y0), fin = d.corte && e.cada ? d.corte : e.max, visto = av === undefined ? 1 : p(1, 1.9);
      let s = barra(x0, sy(0.05), x1 - x0, y1 - sy(0.05), C.magenta, 'fill-opacity="0.13" rx="0"');
      s += [0.05, 0.25, 0.5, 1].map((v) => linea(x0, sy(v), x1, sy(v), v === 0.05 ? C.magenta : C.suave, v === 0.05 ? 1.4 : 1, v === 0.05 ? 'stroke-dasharray="5 4"' : "") + texto(x0 - 6, sy(v) + 4, String(v), "end")).join("") + texto(0, y0 - 18, "Valor p", "start", 'class="df-eje" data-eje="vertical"');
      s += ejeX(sx, y1, "Participantes", { lista: Array.from({ length: 5 }, (_, i) => (i + 1) * e.max / 5) });
      const puntos = d.p.map(([n, v]) => [sx(n), sy(v)]), hasta = Math.max(2, Math.round(puntos.length * visto)), corte = fin - 4;
      s += capa(av === undefined ? 0.4 : 0.4 * p(1, 1.3), camino(puntos.slice(0, hasta), C.gris, 1.6));
      s += capa(p(2, 2.3), camino(puntos.slice(0, Math.max(2, Math.round(corte * p(2, 2.8)))), C.azul, 2.6));
      // Las revisiones, hasta la que detiene el estudio
      const ver = av === undefined || av > 2 ? d.miradas.filter((n) => n <= fin && n <= 5 + corte * p(2, 2.8)) : av <= 1 ? [e.max] : [];
      s += capa(1, ver.map((n) => { const si = d.en(n) < 0.05; return punto(sx(n), sy(d.en(n)), si ? (chico ? 6 : 7.5) : ver.length > 25 ? 2.8 : chico ? 3.8 : 5, si ? C.magenta : C.azul, si ? 'stroke="#fff" stroke-width="2"' : ""); }).join(""));
      if (d.corte && ver.includes(fin)) {
        // En la franja, al lado del punto: ahí casi no pasa la línea
        const izq = sx(fin) > W * 0.55, h = 'font-weight="600" style="paint-order:stroke;stroke:var(--df-fondo, #fff);stroke-width:5px"';
        s += texto(sx(fin) + (izq ? -14 : 14), y1 - 9, `${e.cada ? "Se detiene" : "Significativo"} con ${fin}`, izq ? "end" : "start", h);
      }
      // Todos los estudios
      const by = y1 + (chico ? 90 : 92), cada = chico ? 40 : 44, h = chico ? 13 : 16, sb = escala(0, 0.4, 4, W - 60);
      let q = texto(0, by - 20, chico ? "Resultados significativos por azar" : `Estudios de un programa sin efecto que obtienen un resultado significativo`, "start", 'class="df-eje"');
      [["Una prueba al final", d.unaVez, C.gris], ...(e.cada ? [[`Revisiones cada ${e.cada} participantes`, d.error, C.magenta]] : [])].forEach(([n, v, c], i) => { const y = by + i * cada; q += texto(0, y + 4, `${n}: ${pct(v)}`, "start", 'font-weight="600"') + barra(4, y + 11, (sb(v) - 4) * p(3, 3.8), h, c, 'rx="3"'); });
      s += capa(p(3, 3.3), q);
      return { alto: by + 2 * cada - 4, svg: s };
    },
    leyenda: (e) => [[C.azul, "Revisión"], [C.magenta, "Revisión con <i>p</i> &lt; 0.05"], ...(e.cada ? [[C.gris, "Si el estudio continuara", "solid"]] : [])],
    cifras: (e, d) => [["Revisiones previstas", num(d.miradas.length)], ["Valor p al final", valorP(d.final)], ["Error tipo I", pct(d.error), C.magenta]],
    lectura(e, d) {
      const uno = !e.cada ? `El valor p se calcula una sola vez, con ${num(e.max)} participantes: ${valorP(d.final)}.` : d.corte ? `El estudio se detiene con ${num(d.corte)} participantes, porque el valor p es ${valorP(d.en(d.corte))}.${d.corte < e.max ? ` Con los ${num(e.max)} previstos habría sido ${valorP(d.final)}.` : ""}` : `Ninguna de las ${num(d.miradas.length)} revisiones da un valor p menor que 0.05, y el estudio llega a ${num(e.max)} participantes.`;
      return `${uno} Con este plan, ${pct(d.error)} de los estudios de un programa sin efecto concluye que sí lo tiene.`;
    },
    codigo: (e) => `revisiones = ${e.cada ? `seq(${e.cada}, ${e.max}, by = ${e.cada})` : e.max}\n\n# Un estudio de un programa sin efecto\ncambio = rnorm(${e.max}, mean = 0, sd = 8)\nsapply(revisiones, function(n) t.test(cambio[1:n])$p.value)\n\n# Estudios con un valor p menor que 0.05 en alguna revisión\nsignificativo = replicate(1000, {\n  cambio = rnorm(${e.max}, mean = 0, sd = 8)\n  p = sapply(revisiones, function(n) t.test(cambio[1:n])$p.value)\n  any(p < 0.05)\n})\nmean(significativo)`,
    pie: "Los datos son simulados. En cada revisión se hace una prueba t con los participantes que hay hasta ese momento.",
  };

  // Tipos de error -----------------------------------------------------------------------------------------
  const APOYO0 = 0.6, TOPE_ERRORES = 10000;
  SIMS["tipos-error"] = {
    tope: TOPE_ERRORES,
    llega: 700,
    estado: { alfa: 0.05, h1: 0.7, n: 100, total: 0, semilla: 4 },
    controles: [
      { tipo: "rango", k: "h1", nombre: "Apoyo real en la población", min: APOYO0, max: 0.8, paso: 0.01, fmt: (v) => pct(v, 0) },
      { tipo: "rango", k: "n", nombre: "Personas encuestadas (<i>n</i>)", min: 30, max: 1000, paso: 10 },
      { tipo: "rango", k: "alfa", nombre: "Nivel de significancia (\u03b1)", min: 0.005, max: 0.2, paso: 0.005, fmt: (v) => pct(v) },
      { tipo: "acciones", grupo: true, nombre: "Encuestas simuladas", ops: [
        ["1", (e, a) => a.sumar("total", 1, TOPE_ERRORES), "Simular 1 encuesta"],
        ["100", (e, a) => a.sumar("total", 100, TOPE_ERRORES), "Simular 100 encuestas"],
        ["1000", (e, a) => a.sumar("total", 1000, TOPE_ERRORES), "Simular 1000 encuestas"]],
        reiniciar: ["Borrar encuestas", (e) => { e.total = 0; e.semilla++; }] },
    ],
    calcular(e) {
      // Cada encuesta conserva su número aleatorio: al mover un control cambian las mismas encuestas
      if (!this.memoria || this.memoria.semilla !== e.semilla || this.memoria.u.length > e.total) {
        this.memoria = { semilla: e.semilla, azar: E.azar(e.semilla * 86028121 + 5), u: [] };
      }
      const m = this.memoria;
      while (m.u.length < e.total) m.u.push(m.azar());
      const d = E.erroresTipo(APOYO0, e.h1, e.n, e.alfa), valor = e.total ? E.binomialInversa(e.n, e.h1) : null, sims = m.u.map((u) => valor(u) / e.n);
      return { ...d, nula: Math.abs(e.h1 - APOYO0) < 1e-9, sims, rechazan: sims.filter((x) => x > d.critico).length };
    },
    // La explicación supone que H₀ es falsa. Si no lo es, usa el apoyo inicial.
    preparar: (e, av) => ({ ...e, h1: e.h1 < 0.605 ? 0.7 : e.h1, semilla: 4, total: Math.round(100 * tramo(av, 5, 6)) }),
    pasos: [
      { titulo: "Hipótesis nula", texto: (e) => `Si el apoyo en la población fuera de 60\u00a0%, las encuestas de ${num(e.n)} personas darían resultados como los de esta curva, que se concentra alrededor de 60\u00a0%.` },
      { titulo: "Error tipo I", texto: (e, d) => `Se rechaza H\u2080 cuando la encuesta supera ${pct(d.critico)}. Si H\u2080 es cierta, eso ocurre en ${pct(d.alfa)} de las encuestas y es un error.` },
      { titulo: "Situación real", texto: (e) => `Se supone ahora que el apoyo real es de ${pct(e.h1, 0)}. Las encuestas se concentran alrededor de ese valor y H\u2080 es falsa.` },
      { titulo: "Error tipo II", texto: (e, d) => `El ${pct(d.beta)} de esas encuestas queda por debajo del valor crítico. En ellas no se rechaza H\u2080 aunque es falsa, y eso también es un error.` },
      { titulo: "Poder", texto: (e, d) => `El resto, ${pct(d.poder)}, supera el valor crítico y permite rechazar H\u2080. Ese porcentaje es el poder de la prueba.` },
      { titulo: "Cien encuestas", texto: (e, d) => `Cada punto es una encuesta a ${num(e.n)} personas de la misma población. En ${num(d.rechazan)} de las 100 se rechaza H\u2080 y en ${num(100 - d.rechazan)} no. La población es la misma en todas, y la diferencia se debe a las personas elegidas en cada muestra.` },
    ],
    dibujar(e, d, W, av) {
      const p = (i) => (av === undefined ? 1 : tramo(av, i, i + 1)), cae = this.cae ?? 1;
      const alto = this.compacto ? 280 : 340, x0 = 12, x1 = W - 12, y0 = 62, y1 = alto - 50;
      const sx = escala(0.42, 0.98, x0, x1);
      const f0 = (x) => E.dnorm(x, APOYO0, d.ee0), f1 = (x) => E.dnorm(x, e.h1, d.ee1);
      // Con más de 100 encuestas, un histograma. Cada barra reúne resultados completos: m personas más
      const hay = e.total > 0, enBarras = e.total > 100, m = Math.max(1, Math.round(0.45 * d.ee1 * e.n)), paso = m / e.n, cajas = new Map(), centro = Math.round(e.h1 * e.n);
      if (enBarras) for (const x of d.sims) {
        const k = Math.floor((x * e.n - centro) / m + 0.5 + 1e-9), c = cajas.get(k) || [0, 0];
        c[x > d.critico ? 1 : 0]++;
        cajas.set(k, c);
      }
      const dens = (c) => c / d.sims.length / paso;
      const sy = escala(0, Math.max(f0(APOYO0), f1(e.h1), ...[...cajas.values()].map((c) => dens(c[0] + c[1]))) * 1.02, y1, y0);
      // Lo que ocurre en la población real: aciertos en verde y errores en su color
      const si = d.nula ? C.magenta : C.verde, no = d.nula ? C.gris : C.ocre, tenue = hay ? 0.4 : 1;
      let s = capa(p(1), barra(sx(d.critico), y0 - 28, x1 - sx(d.critico), y1 - y0 + 28, C.magenta, 'fill-opacity="0.05"'));
      s += capa(d.nula ? 0 : p(4), area(f1, sx, sy, d.critico, 1, C.verde, 0.4 * tenue)) + capa(d.nula ? 0 : p(3), area(f1, sx, sy, 0, d.critico, C.ocre, 0.55 * tenue));
      s += capa(p(1), area(f0, sx, sy, d.critico, 1, C.magenta, hay ? (d.nula ? 0.25 : 0.45) : 0.75));
      let casos = "";
      if (enBarras) {
        const lejos = Math.ceil(0.3 / paso);
        for (let k = -lejos; k <= lejos; k++) {
          const c = cajas.get(k) || [0, 0], a = sx((centro + (k - 0.5) * m) / e.n), w = sx(paso) - sx(0) - 1, h0 = y1 - sy(dens(c[0])), h1 = y1 - sy(dens(c[1]));
          if (a > x0 - 2 && a + w < x1 + 2) casos += columna(a, y1 - h0 - h1, w, h0 + h1, no, 'fill-opacity="0.85"') + columna(a, y1 - h0 - h1, w, h1, si, 'fill-opacity="0.9"');
        }
      } else if (hay) {
        const lugares = d.sims.map((x) => Math.round((sx(x) - x0) / 9)), alturas = {};
        for (const i of lugares) alturas[i] = (alturas[i] || 0) + 1;
        const sube = Math.min(9, (y1 - y0) / Math.max(...Object.values(alturas))), pila = {};
        d.sims.forEach((x, k) => {
          const i = lugares[k], nueva = cae < 1 && k === d.sims.length - 1; pila[i] = (pila[i] || 0) + 1;
          if (x > 0.42 && x < 0.98) casos += punto(sx(x), mezcla(y0 - 10, y1 - 6 - sube * (pila[i] - 1), nueva ? tramo(cae, 0, 0.9) : 1), 4, x > d.critico ? si : no, 'stroke="#fff"');
        });
      }
      s += capa(1, casos);
      s += capa(p(0), camino(curva(f0, sx, sy, 0.42, 0.98, 500), C.azul, 2.4)) + capa(d.nula ? 0 : p(2), camino(curva(f1, sx, sy, 0.42, 0.98, 500), C.verde, 2.4));
      // Cada rótulo queda junto a la cima, sin tocar la curva
      const junto = (ee) => 8 + sx(0.45 * ee) - sx(0);
      s += texto(Math.max(94, sx(APOYO0) - junto(d.ee0)), sy(f0(APOYO0)) + 4, d.nula ? "H\u2080 es cierta" : "Si H\u2080 es cierta", "end");
      s += capa(d.nula ? 0 : p(2), texto(Math.min(W - 112, Math.max(sx(e.h1) + junto(d.ee1), sx(d.critico) + 8)), sy(f1(e.h1)) + 4, `Apoyo real: ${pct(e.h1, 0)}`));
      s += ejeX(sx, y1, "Apoyo estimado en la encuesta", { fmt: (v) => pct(v, 0) });
      const xc = sx(d.critico);
      s += capa(p(1), linea(xc, y1, xc, y0 - 34, C.tinta, 2) + tirador(xc, y1, C.tinta) +
        texto(Math.min(xc, W - 102) - 8, 16, "No se rechaza H\u2080", "end") + texto(Math.min(xc, W - 102) + 8, 16, "Se rechaza H\u2080", "start", 'font-weight="600"'));
      this.g = { sx, d };
      if (av === undefined && !this.compacto && !hay && !d.nula) {
        const xa = sx(d.critico + 0.35 * d.ee0), xb = Math.max(sx(e.h1 + 2.3 * d.ee1) + 6, xa + 60);
        if (xb < W - 160) s += apunte("error tipo I: rechazar\nuna hipótesis cierta", [xb, y1 - 92], [xa, y1 - Math.min(9, 0.4 * (y1 - sy(f0(d.critico))))], { curva: -0.15 });
        if (d.beta > 0.04 && sx(APOYO0 - 1.2 * d.ee0) > 130) s += apunte("error tipo II:\nno rechazar una\nhipótesis falsa", [x0, y0 + 62], [sx(d.critico - 0.4 * d.ee1), y1 - Math.min(40, 0.45 * (y1 - sy(f1(d.critico - 0.4 * d.ee1))))], { curva: -0.12 });
      }
      return { alto, svg: s };
    },
    arrastre: {
      empieza: (e, g, x) => Math.abs(x - g.sx(g.d.critico)) < 26,
      mueve(e, g, x) {
        const alfa = 1 - E.pnorm(g.sx.inversa(x), APOYO0, g.d.ee0);
        e.alfa = Math.round(Math.max(0.005, Math.min(0.2, alfa)) * 200) / 200;
      },
    },
    nota: (e) => `La línea del valor crítico se puede arrastrar.${e.total >= 1000 ? " Las curvas son una aproximación: el porcentaje de encuestas simuladas puede diferir un poco del que ellas indican." : ""}`,
    cifras: (e, d) => [["Error tipo\u00a0I (\u03b1)", pct(d.alfa), C.magenta], ["Error tipo\u00a0II (\u03b2)", d.nula ? "No aplica" : pctLimite(d.beta), C.ocre],
      ["Poder (1\u00a0\u2212\u00a0\u03b2)", d.nula ? "No aplica" : pctLimite(d.poder), C.verde], e.total ? ["Rechazan H\u2080", `${num(d.rechazan)} de ${num(e.total)}`] : ["Valor crítico", pct(d.critico)]],
    lectura(e, d) {
      const cien = Math.round(100 * d.poder), quedan = e.total - d.rechazan;
      if (e.total === 1) return `Esta encuesta estimó un apoyo de ${pct(d.sims[0])} y ${d.rechazan ? "se rechaza" : "no se rechaza"} H\u2080. ${d.nula === Boolean(d.rechazan) ? `Es un error tipo\u00a0${d.nula ? "I" : "II"}` : "Es la decisión correcta"}, porque el apoyo real es de ${pct(e.h1, 0)}. En una investigación real ese valor no se conoce.`;
      if (e.total) {
        return d.nula ? `H\u2080 es cierta y ${d.rechazan === 1 ? "1 encuesta la rechaza" : `${num(d.rechazan)} encuestas la rechazan`} (${pct(d.rechazan / e.total)}). Son errores tipo\u00a0I, y pueden ocurrir aunque la encuesta esté bien hecha.`
          : `Todas las encuestas son de la misma población, donde H\u2080 es falsa. ${num(d.rechazan)} lo detectan (${pct(d.rechazan / e.total)})${quedan ? ` y ${num(quedan)} no: son errores tipo\u00a0II` : ""}.`;
      }
      if (d.nula) return `El apoyo real es de 60\u00a0%, así que H\u2080 es cierta. Por azar, ${pct(d.alfa)} de las encuestas la rechazarían.`;
      return `La hipótesis nula dice que el apoyo es de 60\u00a0% o menos. Si en realidad es de ${pct(e.h1, 0)}, ${cien === 0 ? "menos de 1 de cada 100" : cien === 100 ? "casi todas las" : `${cien} de cada 100`} encuestas de ${num(e.n)} personas lo detectarían.`;
    },
    codigo: (e, d) => `h0 = 0.60\nh1 = ${Number(e.h1.toFixed(2))}\nn = ${e.n}\nalfa = ${Number(e.alfa.toFixed(3))}\n\n# Valor crítico, si H0 es cierta\ncritico = qnorm(1 - alfa, mean = h0, sd = sqrt(h0 * (1 - h0) / n))\n${d.nula ? "critico" : "\n# Error tipo II y poder, si el apoyo real es h1\nbeta = pnorm(critico, mean = h1, sd = sqrt(h1 * (1 - h1) / n))\nc(critico = critico, beta = beta, poder = 1 - beta)"}${e.total ? `\n\n# Encuestas simuladas con el apoyo real y proporción que rechaza H0\nencuestas = rbinom(${e.total}, size = n, prob = h1) / n\nmean(encuestas > critico)` : ""}`,
  };

  // Tamaño de la muestra --------------------------------------------------------------------------------------------
  // Como en el capítulo: despeja n del margen de error, o usa la fórmula de power.prop.test() para dos grupos
  const MARGEN = [0.02, 0.1], DIFERENCIA = [0.04, 0.2], ALFA = 0.05, PUNTOS = 245;
  const paraEstimar = (p, margen, nivel, N = Infinity) => { const n = E.qnorm(1 - (1 - nivel) / 2) ** 2 * p * (1 - p) / margen ** 2; return n / (1 + (n - 1) / N); };
  const paraComparar = (p1, dif, poder) => {
    const p2 = p1 + dif, m = (p1 + p2) / 2;
    return ((E.qnorm(1 - ALFA / 2) * Math.sqrt(2 * m * (1 - m)) + E.qnorm(poder) * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2))) / dif) ** 2;
  };
  const arribaDe = (v) => Math.ceil(v - 1e-9), puntos = (v) => `${num(100 * v, Math.abs(100 * v - Math.round(100 * v)) > 0.01 ? 1 : 0)}\u00a0${Math.abs(v - 0.01) < 1e-9 ? "punto" : "puntos"}`;
  SIMS["tamano-muestra"] = {
    estado: { objetivo: "estimar", margen: 0.03, nivel: 0.95, p: 0.5, N: PAIS, dif: 0.1, poder: 0.8, deff: 1, responde: 0.8 },
    controles: [
      { tipo: "opciones", k: "objetivo", grupo: "Objetivo", nombre: "Uso de los datos", ops: [["estimar", "Estimar"], ["comparar", "Comparar grupos"]] },
      { tipo: "rango", k: "margen", si: (e) => e.objetivo === "estimar", nombre: "Margen de error", min: MARGEN[0], max: MARGEN[1], paso: 0.005, fmt: (v) => `±${puntos(v)}` },
      { tipo: "opciones", k: "nivel", si: (e) => e.objetivo === "estimar", nombre: "Nivel de confianza", ops: [[0.9, "90\u00a0%"], [0.95, "95\u00a0%"], [0.99, "99\u00a0%"]] },
      { tipo: "rango", k: "dif", si: (e) => e.objetivo === "comparar", nombre: "Diferencia por detectar", min: DIFERENCIA[0], max: DIFERENCIA[1], paso: 0.01, fmt: puntos },
      { tipo: "opciones", k: "poder", si: (e) => e.objetivo === "comparar", nombre: "Poder", ops: [[0.8, "80\u00a0%"], [0.9, "90\u00a0%"], [0.95, "95\u00a0%"]] },
      { tipo: "rango", k: "p", si: (e) => e.objetivo === "estimar", nombre: "Porcentaje esperado", min: 0.1, max: 0.9, paso: 0.05, fmt: (v) => pct(v, 0) },
      { tipo: "rango", k: "p", si: (e) => e.objetivo === "comparar", nombre: "Porcentaje del primer grupo", min: 0.1, max: 0.7, paso: 0.05, fmt: (v) => pct(v, 0) },
      { tipo: "opciones", k: "N", si: (e) => e.objetivo === "estimar", nombre: "Personas en la población", ops: [[900, "900"], [20000, "20\u00a0000"], [PAIS, "34 millones"]] },
      { tipo: "opciones", k: "deff", grupo: "Trabajo de campo", nombre: "Efecto de diseño", ops: [[1, "1"], [1.5, "1.5"], [2, "2"]] },
      { tipo: "rango", k: "responde", nombre: "Tasa de respuesta", min: 0.4, max: 1, paso: 0.05, fmt: (v) => pct(v, 0) },
    ],
    alCambiar(e) { if (e.objetivo === "comparar" && e.p > 0.7) e.p = 0.7; },
    calcular(e) {
      const compara = e.objetivo === "comparar", grupos = compara ? 2 : 1;
      const n = arribaDe(compara ? paraComparar(e.p, e.dif, e.poder) : paraEstimar(e.p, e.margen, e.nivel, e.N === PAIS ? Infinity : e.N));
      const entrevistas = grupos * arribaDe(n * e.deff), contactos = grupos * arribaDe(arribaDe(n * e.deff) / e.responde);
      return { compara, n, simple: grupos * n, entrevistas, contactos, excede: !compara && contactos > e.N };
    },
    preparar: (e, av) => ({ ...e, objetivo: "estimar", nivel: 0.95, p: 0.5, N: PAIS, margen: av > 2 && av <= 3 ? mezcla(0.03, 0.02, tramo(av, 2.1, 2.9)) : av > 3 ? mezcla(0.02, 0.03, tramo(av, 3, 3.3)) : 0.03,
      deff: av > 3.4 ? 1.5 : 1, responde: av > 4 ? 0.8 : 1 }),
    pasos: [
      { titulo: "Margen de error", texto: "Primero se decide la precisión que se necesita. Con un margen de 3 puntos, a un resultado de 50\u00a0% le corresponde un intervalo de 47\u00a0% a 53\u00a0%." },
      { titulo: "Personas necesarias", texto: "La curva indica cuántas personas requiere cada margen de error, con 95\u00a0% de confianza. Para 3 puntos hacen falta 1068." },
      { titulo: "Un margen más pequeño", texto: "Para bajar de 3 a 2 puntos se necesitan 2401 personas, más del doble. Con 1 punto serían 9604, una cantidad que supera la escala del gráfico." },
      { titulo: "Diseño de la muestra", texto: "Muchas encuestas eligen primero manzanas y luego hogares. Como los vecinos suelen parecerse, cada entrevista aporta menos información. Con un efecto de diseño de 1.5 se necesitan 1602." },
      { titulo: "No respuesta", texto: "No todas las personas elegidas responden. Si responde el 80\u00a0%, hay que contactar a 2003 para completar 1602 entrevistas." },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), chico = this.compacto, compara = d.compara;
      const x0 = 50, x1 = W - 14, y0 = 34, y1 = chico ? 150 : 218, [desde, hasta] = compara ? DIFERENCIA : MARGEN, v = compara ? e.dif : e.margen;
      const de = (x) => (compara ? paraComparar(e.p, x, e.poder) : paraEstimar(e.p, x, e.nivel, e.N === PAIS ? Infinity : e.N));
      // El eje llega hasta el caso que más personas necesita, para que los demás controles muevan la curva
      const tope = 1.06 * (compara ? paraComparar(0.5, desde, e.poder) : paraEstimar(0.5, desde, e.nivel)), sx = escala(100 * (desde - 0.005), 100 * hasta, x0, x1), sy = escala(0, tope, y1, y0);
      // En el primer paso, el margen se ve como un intervalo alrededor de un resultado de 50 %
      const si = escala(40, 60, 24, W - 24), ym = (y0 + y1) / 2, extremo = (q) => linea(si(q), ym - 9, si(q), ym + 9, C.azul, 3, 'stroke-linecap="round"') + texto(si(q), ym - 20, `${q}\u00a0%`, "middle", 'font-weight="600"');
      const ancho = 3 * t(0.4, 0.95), intervalo = !guiado ? "" : linea(si(50 - ancho), ym, si(50 + ancho), ym, C.azul, 3) + capa(t(0.8, 1), extremo(47) + extremo(53)) + punto(si(50), ym, 7, C.azul, 'stroke="#fff" stroke-width="2"') +
        texto(si(50), ym - 20, "50\u00a0%", "middle") + ejeX(si, ym + 34, "Porcentaje en la población", { lista: Object.assign([40, 45, 50, 55, 60], { decimales: 0 }), fmt: (q) => `${q}\u00a0%` });
      let s = capa(guiado ? 1 - tramo(av, 1, 1.2) : 0, intervalo), g = ejeY(sy, x0, x1, compara ? "Personas en cada grupo" : "Personas en la muestra", { cantidad: chico ? 3 : 4 });
      g += ejeX(sx, y1, compara ? `Diferencia por detectar (${W < 310 ? "puntos" : "puntos porcentuales"})` : "Margen de error (puntos porcentuales)", { lista: Object.assign((compara ? [4, 8, 12, 16, 20] : [2, 4, 6, 8, 10]), { decimales: 0 }) });
      const eje = Array.from({ length: 121 }, (_, i) => desde + (hasta - desde) * i / 120), px = sx(100 * v), n = de(v), py = sy(n);
      g += capa(t(1.1, 1.6), camino(eje.map((x) => [sx(100 * x), sy(de(x))]), C.azul, 2.6) + linea(x0, py, px, py, C.azul, 1.4, 'stroke-dasharray="3 4"'));
      g += linea(px, y1, px, guiado ? mezcla(y1, py, t(1.1, 1.7)) : py, C.azul, 1.4, 'stroke-dasharray="3 4"') + tirador(px, mezcla(y1, py, t(1.1, 1.7)), C.azul);
      s += capa(t(1.1, 1.3), g);
      s += capa(t(1.6, 1.9), texto(px + (py < y0 + 22 ? 24 : 15), py < y0 + 22 ? py + 5 : py - 9, `${num(guiado ? arribaDe(n) : d.n)}${compara ? " por grupo" : ""}`, px > W - 120 ? "end" : "start", `font-weight="600" ${px > W - 120 ? `dx="-30"` : ""}`));
      // Cada punto representa la misma cantidad de personas
      const celda = chico ? 11 : 13, columnas = Math.floor((W - 6) / celda), unidad = [10, 50, 200].find((u) => d.contactos / u <= PUNTOS), y = y1 + (chico ? 66 : 70);
      const hastaPunto = (personas) => Math.max(1, Math.round(personas / unidad)), a = hastaPunto(d.simple), b = Math.max(a, hastaPunto(d.entrevistas)), c = Math.max(b, hastaPunto(d.contactos));
      const lote = (i, f, color) => { let r = ""; for (; i < f; i++) r += `M${P(8 + celda * (i % columnas))} ${P(y + 20 + celda * Math.floor(i / columnas))}h0.01`; return trazos(r || "M0 0", color, chico ? 7.5 : 9, r ? 1 : 0); };
      s += capa(t(1.6, 2), texto(2, y, `Por contactar: ${num(d.contactos)}${chico ? "" : " personas"}`, "start", 'font-weight="600"') + texto(W - 2, y, `Cada punto: ${unidad}${W < 310 ? "" : " personas"}`, "end", 'class="df-eje"') +
        lote(0, a, C.azul) + lote(a, b, C.ocre) + lote(b, c, C.magenta));
      if (!guiado && !chico && de(desde) > tope * 0.5) {
        // La nota señala la parte empinada. Si el punto está ahí, señala el tramo que sigue
        const cerca = v < desde + (hasta - desde) * 0.24, x = cerca ? v + (hasta - desde) * 0.07 : eje.find((q) => de(q) < tope * 0.62), xs = sx(100 * x), ys = sy(de(x));
        s += apunte("con márgenes pequeños,\nla muestra aumenta mucho", cerca ? [xs + 84, Math.min(y1 - 40, ys - 4)] : [xs + 62, ys - 12], [xs + 5, ys], { curva: -0.15 });
      }
      this.g = { sx, px, py, compara };
      return { alto: y + 20 + celda * Math.ceil((this.impresa ? c : PUNTOS) / columnas), svg: s };
    },
    arrastre: {
      empieza: (e, g, x, y) => Math.hypot(x - g.px, y - g.py) < 28,
      mueve(e, g, x) {
        const v = g.sx.inversa(x) / 100, [a, b] = g.compara ? DIFERENCIA : MARGEN, paso = g.compara ? 100 : 200;
        e[g.compara ? "dif" : "margen"] = Math.round(paso * Math.max(a, Math.min(b, v))) / paso;
      },
    },
    nota: () => "El punto se puede arrastrar sobre la curva.",
    leyenda: (e) => [[C.azul, "Muestra aleatoria simple"], ...(e.deff > 1 ? [[C.ocre, "Adicionales por el diseño"]] : []), ...(e.responde < 1 ? [[C.magenta, "Adicionales por la no respuesta"]] : [])],
    cifras: (e, d) => [[d.compara ? "En cada grupo" : "Muestra aleatoria simple", num(d.n), C.azul], ["Entrevistas", num(d.entrevistas), C.ocre], ["Por contactar", num(d.contactos), C.magenta]],
    lectura(e, d) {
      const ambos = d.compara ? " en total" : "";
      const campo = `${e.deff > 1 ? ` Con un efecto de diseño de ${num(e.deff, e.deff % 1 ? 1 : 0)}, las entrevistas necesarias son ${num(d.entrevistas)}${ambos}.` : ""}${e.responde < 1 ? ` Como responde el ${pct(e.responde, 0)}, hay que contactar a ${num(d.contactos)} personas${e.deff > 1 ? "" : ambos}.` : ""}`;
      if (d.excede) return `Harían falta ${num(d.contactos)} contactos y la población tiene ${num(e.N)} personas. Se puede aceptar un margen de error mayor o invitar a toda la población.`;
      if (d.compara) return `Para detectar una diferencia de ${puntos(e.dif)} (${pct(e.p, 0)} y ${pct(e.p + e.dif, 0)}) con un poder de ${pct(e.poder, 0)} y un \u03b1 de 5\u00a0% se necesitan ${num(d.n)} personas en cada grupo.${campo}`;
      return `Para estimar un porcentaje cercano a ${pct(e.p, 0)} con un margen de ${puntos(e.margen)} y ${pct(e.nivel, 0)} de confianza se necesitan ${num(d.n)} personas elegidas al azar.${campo}`;
    },
    codigo(e) {
      const campo = `\n\n# Personas por entrevistar y por contactar${e.objetivo === "comparar" ? " en cada grupo" : ""}\nefecto_diseno = ${e.deff}\ntasa_respuesta = ${e.responde}\nentrevistas = ceiling(n * efecto_diseno)\ncontactos = ceiling(entrevistas / tasa_respuesta)\n${e.objetivo === "comparar" ? "\n# En los dos grupos\n2 * " : ""}c(entrevistas = entrevistas, contactos = contactos)`;
      if (e.objetivo === "comparar") return `resultado = power.prop.test(p1 = ${Number(e.p.toFixed(2))}, p2 = ${Number((e.p + e.dif).toFixed(2))}, power = ${e.poder})\nresultado\n\n# Personas en cada grupo\nn = ceiling(resultado$n)\nn${campo}`;
      return `p = ${Number(e.p.toFixed(2))}\nmargen = ${e.margen}\nz = qnorm(1 - (1 - ${e.nivel}) / 2)\n\nn = z^2 * p * (1 - p) / margen^2${e.N === PAIS ? "" : `\n\n# Corrección por una población de ${num(e.N)} personas\nn = n / (1 + (n - 1) / ${e.N})`}\nn = ceiling(n)\nn${campo}`;
    },
    pie: "El cálculo supone que las personas se eligen al azar. Una muestra más grande no corrige una selección sesgada.",
  };

  // Supuesto de normalidad ----------------------------------------------------------------------
  // Proporción de 20 000 muestras en que Shapiro-Wilk rechaza y en que el intervalo de 95 % incluye la media (pruebas/normalidad.R)
  const CASOS = [10, 15, 20, 30, 50, 100, 200, 500], MEDIA_VIAJE = 45, TOPE_VIAJE = 150;
  const MUESTREO = {
    normal: { nombre: "simétrica", f: (x) => E.dnorm(x, 45, 12), valor: (u) => 45 + 12 * E.rnorm(u), r: (n) => `rnorm(${n}, mean = 45, sd = 12)`,
      tabla: [[0.050, 0.950], [0.049, 0.952], [0.053, 0.950], [0.049, 0.951], [0.050, 0.949], [0.052, 0.950], [0.051, 0.952], [0.052, 0.949]] },
    leve: { nombre: "asimétrica", f: (x) => (x <= 0 ? 0 : (x / 11.25) ** 3 * Math.exp(-x / 11.25) / 67.5), valor: (u) => -11.25 * Math.log((1 - u()) * (1 - u()) * (1 - u()) * (1 - u())), r: (n) => `rgamma(${n}, shape = 4, scale = 11.25)`,
      tabla: [[0.136, 0.936], [0.211, 0.940], [0.291, 0.942], [0.446, 0.941], [0.693, 0.946], [0.957, 0.951], [1.000, 0.947], [1.000, 0.948]] },
    mucha: { nombre: "muy asimétrica", f: (x) => (x <= 0 ? 0 : E.dnorm(Math.log(x), Math.log(45) - 0.5, 1) / x), valor: (u) => Math.exp(Math.log(45) - 0.5 + E.rnorm(u)), r: (n) => `rlnorm(${n}, meanlog = log(45) - 0.5, sdlog = 1)`,
      tabla: [[0.608, 0.833], [0.826, 0.857], [0.934, 0.868], [0.992, 0.885], [1.000, 0.899], [1.000, 0.917], [1.000, 0.927], [1.000, 0.937]] },
  };
  const entero = (p) => (p >= 0.995 ? "> 99\u00a0%" : pct(p, 0));

  SIMS.normalidad = {
    estado: { forma: "mucha", i: 0, semilla: 79 },
    controles: [
      { tipo: "opciones", k: "forma", grupo: "Población", nombre: "Forma de la distribución", ops: [["normal", "Normal"], ["leve", "Asimétrica"], ["mucha", "Muy asimétrica"]] },
      { tipo: "rango", k: "i", grupo: "Muestra", nombre: "Número de casos", min: 0, max: CASOS.length - 1, paso: 1, fmt: (v) => num(CASOS[Math.round(v)]) },
      { tipo: "acciones", nombre: "Selección al azar", ops: [["Extraer otra muestra", (e) => { e.semilla++; }]] },
    ],
    calcular(e) {
      const clave = `${e.forma}|${e.semilla}`, m = MUESTREO[e.forma], i = Math.round(e.i), n = CASOS[i];
      if (!this.memoria || this.memoria.clave !== clave) { const u = E.azar(e.semilla * 7368787 + 41); this.memoria = { clave, v: Array.from({ length: 500 }, () => m.valor(u)) }; }
      const v = this.memoria.v.slice(0, n), media = E.media(v), de = E.desviacion(v), medio = E.qt(0.975, n - 1) * de / Math.sqrt(n), [rechaza, incluye] = m.tabla[i];
      return { v, n, i, media, de, bajo: media - medio, alto: media + medio, ...E.shapiro(v), rechaza, incluye, tabla: m.tabla };
    },
    preparar: (e, av) => ({ forma: av > 5 ? "leve" : "mucha", semilla: 79, i: av <= 4 ? 0 : av <= 5 ? Math.round(mezcla(0, 7, tramo(av, 4, 4.9))) : 5 }),
    pasos: [
      { titulo: "Población", texto: `La mayoría de los viajes al trabajo son cortos y unos pocos son muy largos. La distribución es muy asimétrica y su media es ${MEDIA_VIAJE} minutos. En un estudio real no se conoce.` },
      { titulo: "Una muestra de 10", texto: (e, d) => `En estas 10 personas la media es ${num(d.media, 1)} minutos. El intervalo de 95\u00a0%, calculado con la prueba t, va de ${num(d.bajo, 1)} a ${num(d.alto, 1)} y no incluye la media de la población, porque ningún viaje largo entró en la muestra.` },
      { titulo: "Prueba de Shapiro-Wilk", texto: (e, d) => `El valor p es ${valorP(d.p)}, así que ${d.p < 0.05 ? "se rechaza la normalidad" : "no se rechaza la normalidad, aunque la población es muy asimétrica. Con 10 casos la prueba tiene poca información"}.` },
      { titulo: "Muchas muestras de 10", texto: (e, d) => `La prueba rechaza la normalidad en el ${pct(d.rechaza, 0)} de las muestras de 10 casos. El intervalo incluye la media en el ${pct(d.incluye, 0)}, cuando debería hacerlo en el 95\u00a0%.` },
      { titulo: "Muestras más grandes", texto: (e, d) => `Con más casos, la prueba rechaza casi siempre. A la vez, el intervalo se acerca al 95\u00a0%: con ${num(d.n)} casos incluye la media en el ${pct(d.incluye, 0)} de las muestras.` },
      { titulo: "Una asimetría menor", texto: (e, d) => `Con ${num(d.n)} casos de una población menos asimétrica, la prueba rechaza en el ${pct(d.rechaza, 0)} de las muestras. El intervalo incluye la media en el ${pct(d.incluye, 0)}: la prueba t es adecuada.` },
    ],
    dibujar(e, d, W, av) {
      const chico = this.compacto, guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), m = MUESTREO[e.forma], x0 = 52, x1 = W - 12, y0 = 32, y1 = chico ? 138 : 186;
      const sx = escala(0, TOPE_VIAJE + 10, x0, x1), grupos = intervalos(d.v.map((x) => Math.min(x, TOPE_VIAJE + 5)), 0, TOPE_VIAJE + 10, 10), mayor = Math.max(0.42, ...grupos.map((g) => g.cuenta / d.n)), tope = Math.ceil(mayor * 5 + 0.2) / 5;
      const sy = escala(0, tope, y1, y0), ver = guiado ? t(1, 1.7) : 1;
      let s = ejeY(sy, x0, x1, "Porcentaje de casos", { lista: Object.assign(tope > 0.65 ? [0, 0.4, 0.8] : [0, 0.2, 0.4], { decimales: 0 }), fmt: (v) => pct(v, 0) });
      s += capa(ver, grupos.map((g) => { const y = sy(g.cuenta / d.n); return columna(sx(g.desde) + 1, y, sx(10) - sx(0) - 2, y1 - y, C.azul, 'fill-opacity="0.72"'); }).join(""));
      s += camino(curva((x) => 10 * m.f(x), sx, sy, 0, TOPE_VIAJE), C.tinta, 2, 'stroke-dasharray="7 5"');
      s += linea(x0, y1, x1, y1, C.gris, 1) + linea(sx(MEDIA_VIAJE), y0, sx(MEDIA_VIAJE), y1 + 14, C.tinta, 1.6);
      s += texto(sx(MEDIA_VIAJE) + 8, y0 + 20, `Media de la población: ${MEDIA_VIAJE}`);
      // Intervalo de la muestra, bajo el histograma
      const yi = y1 + 12, li = (v) => sx(Math.max(0, Math.min(TOPE_VIAJE + 10, v)));
      s += capa(guiado ? t(1.5, 2) : 1, linea(li(d.bajo), yi, li(d.alto), yi, C.petroleo, 4, 'stroke-linecap="round"') + punto(li(d.media), yi, 5.5, C.petroleo, 'stroke="#fff" stroke-width="1.5"'));
      s += ejeX(sx, y1 + 22, "Minutos de viaje al trabajo", { lista: Object.assign([0, 30, 60, 90, 120, 155], { decimales: 0 }), fmt: (v) => (v === 155 ? "> 150" : num(v)) });
      // Resultado de miles de muestras según el número de casos
      const a0 = y1 + (chico ? 106 : 118), a1 = a0 + (chico ? 92 : 136), px = (i) => x0 + 18 + i * (x1 - x0 - 36) / (CASOS.length - 1), py = escala(0, 1, a1, a0), hasta = guiado ? (av <= 3 ? -1 : av <= 4 ? 0 : av <= 5 ? 7 * tramo(av, 4, 4.9) : 7) : 7;
      s += ejeY(py, x0, x1, chico ? "Porcentaje de las muestras" : "Porcentaje de las muestras de cada tamaño", { lista: Object.assign([0, 0.5, 1], { decimales: 0 }), fmt: (v) => pct(v, 0) });
      s += linea(x0, py(0.95), x1, py(0.95), C.tinta, 1.4, 'stroke-dasharray="3 4"');
      const abre = guiado ? t(3, 3.4) : 1, franja = px(1) - px(0);
      s += capa(abre, barra(px(d.i) - franja * 0.3, a0 - 6, franja * 0.6, a1 - a0 + 6, C.suave, 'rx="6" fill-opacity="0.8"'));
      const serie = (k, color) => { const lleno = CASOS.map((_, i) => i).filter((i) => i <= hasta + 0.001);
        return camino(CASOS.map((_, i) => { const j = Math.min(i, Math.max(0, Math.floor(hasta))); return [px(j), py(d.tabla[j][k])]; }), color, 2.4) + CASOS.map((_, i) => punto(px(i), py(d.tabla[i][k]), i === d.i ? 6 : 3.6, color, `stroke="#fff" stroke-width="1.5" fill-opacity="${lleno.includes(i) ? 1 : 0}" stroke-opacity="${lleno.includes(i) ? 1 : 0}"`)).join(""); };
      s += capa(abre, serie(0, C.magenta) + serie(1, C.petroleo));
      s += linea(x0, a1, x1, a1, C.gris, 1) + CASOS.map((n, i) => (W < 310 && (d.i === 6 ? i === 5 || i === 7 : i === 6) ? "" : texto(px(i), a1 + 18, num(n), "middle", i === d.i ? 'font-weight="700"' : ""))).join("") + texto((x0 + x1) / 2, a1 + 38, "Casos en cada muestra", "middle", 'class="df-eje" data-eje="horizontal"');
      if (!guiado && !chico && e.forma === "mucha" && d.i <= 1) s += apunte("con pocos casos, menos intervalos\nincluyen la media", [px(2.2), py(0.42)], [px(d.i) + 8, py(d.incluye) + 5], { curva: -0.2 });
      return { alto: a1 + 46, svg: s };
    },
    leyenda: [[C.tinta, "Población", "dashed"], [C.petroleo, "Intervalo de 95\u00a0% que incluye la media", "solid"], [C.magenta, "Shapiro-Wilk rechaza la normalidad", "solid"], [C.tinta, "95\u00a0% previsto", "dotted", 1]],
    cifras: (e, d) => [["Valor p de Shapiro-Wilk", valorP(d.p), d.p < 0.05 ? C.magenta : undefined], ["Rechazos de la normalidad", entero(d.rechaza)], ["Intervalos con la media", entero(d.incluye), C.petroleo]],
    lectura(e, d) {
      const una = `En esta muestra ${d.p < 0.05 ? "se rechaza" : "no se rechaza"} la normalidad.`, m = MUESTREO[e.forma];
      if (e.forma === "normal") return `${una} La población es normal, así que la prueba la rechaza por error en cerca del 5\u00a0% de las muestras y el intervalo incluye la media en el 95\u00a0%, con cualquier número de casos.`;
      if (d.incluye < 0.93) return `${una} La población es ${m.nombre} y, con ${num(d.n)} casos, el intervalo incluye la media en el ${pct(d.incluye, 0)} de las muestras, menos del 95\u00a0% previsto. ${d.n < 50 ? "Conviene reunir más casos o usar un método no paramétrico." : "Con una asimetría tan marcada, la mediana puede describir mejor a la mayoría."}`;
      return `${una} La población es ${m.nombre}. Con ${num(d.n)} casos, la prueba lo detecta en ${d.rechaza >= 0.995 ? "casi todas" : `el ${pct(d.rechaza, 0)} de`} las muestras. El intervalo incluye la media en el ${pct(d.incluye, 0)}${pct(d.incluye, 0) === pct(0.95, 0) ? ", como estaba previsto" : ", cerca del 95\u00a0% previsto"}: la prueba t es adecuada para la media.`;
    },
    codigo(e) {
      const n = CASOS[Math.round(e.i)], r = MUESTREO[e.forma].r(n);
      return `minutos = ${r}\n\nhist(minutos)\nshapiro.test(minutos)\nt.test(minutos)$conf.int\n\n# Muchas muestras: rechazo de la normalidad e intervalos que incluyen la media\nresultado = replicate(1000, {\n  minutos = ${r}\n  intervalo = t.test(minutos)$conf.int\n  c(rechaza = shapiro.test(minutos)$p.value < 0.05,\n    incluye = intervalo[1] < 45 & intervalo[2] > 45)\n})\nrowMeans(resultado)`;
    },
    pie: "Los datos son simulados. Los porcentajes del gráfico inferior provienen de 20\u00a0000 muestras de cada tamaño, calculadas en R.",
  };
})();
