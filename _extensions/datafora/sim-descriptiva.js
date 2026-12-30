// Datáfora interactiva: simulaciones de los capítulos 1, 3 y 4 (muestreo, integración, datos faltantes y estadística descriptiva)
(function () {
  "use strict";
  const { E, C, P, SIMS, num, pct, plural, escala, marcas, linea, punto, barra, columna, texto, trazo, camino, curva, area,
    ejeX, ejeY, tirador, tramo, mezcla, capa, trazos, tinte, quieta, intervalos, apunte } = window.Datafora;

  const D = window.DataforaDatos;

  // Tipos de variables ------------------------------------------------------------------------------------
  // Las mismas 40 personas en cinco variables. Una variable categórica se ubica en el eje según el código de cada categoría.
  const CINCO_VARIABLES = {
    ingreso: { nombre: "Ingreso mensual", tipo: "Continua", eje: "Ingreso mensual (soles)", dom: [600, 5000] },
    hijos: { nombre: "Número de hijos", tipo: "Discreta", eje: "Número de hijos", dom: [-0.5, 5.5], cuantos: [9, 11, 12, 5, 2, 1], codigos: { a: [0, 1, 2, 3, 4, 5] } },
    distrito: { nombre: "Distrito", tipo: "Nominal", eje: "Código del distrito", cuantos: [8, 14, 6, 12], cat: ["Ate", "Comas", "Lince", "Surco"], codigos: { a: [1, 2, 3, 4], b: [3, 1, 4, 2] } },
    educacion: { nombre: "Nivel educativo", tipo: "Ordinal", eje: "Código del nivel educativo", cuantos: [7, 16, 13, 4], cat: ["Primaria", "Secundaria", "Universidad", "Posgrado"], codigos: { a: [1, 2, 3, 4], b: [1, 2, 5, 8] } },
    voto: { nombre: "Votó en la última elección", tipo: "Binaria", eje: "Código de la respuesta", cuantos: [12, 28], cat: ["No", "Sí"], codigos: { a: [0, 1], b: [1, 2] } },
  };
  const ENCUESTADAS = 40, R_RESUMEN = { media: "mean", mediana: "median" }, NOMBRE_RESUMEN = { media: "Media", mediana: "Mediana", moda: "Moda" };
  // Valor de cada persona en cada variable, repartido al azar y siempre igual. En las categóricas, el lugar de su categoría.
  const RESPUESTAS = (() => {
    const u = E.azar(90), mezclar = (v) => { for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(u() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; }, r = {};
    r.ingreso = mezclar(Array.from({ length: ENCUESTADAS }, (_, i) => Math.round(Math.exp(7.45 + 0.42 * E.qnorm((i + 0.5) / ENCUESTADAS)) / 10) * 10));
    for (const k of ["hijos", "distrito", "educacion", "voto"]) r[k] = mezclar(CINCO_VARIABLES[k].cuantos.flatMap((n, c) => Array(n).fill(c)));
    return r;
  })();
  const CATEGORICA = (e) => Boolean(CINCO_VARIABLES[e.variable].cat);
  SIMS["tipos-variables"] = {
    estado: { variable: "distrito", resumen: "media", codigos: "a" },
    controles: [
      { tipo: "lista", k: "variable", grupo: "Encuesta", nombre: "Variable", grupos: [["Numéricas", [["ingreso", "Ingreso mensual"], ["hijos", "Número de hijos"]]], ["Categóricas", [["distrito", "Distrito"], ["educacion", "Nivel educativo"], ["voto", "Votó en la última elección"]]]] },
      { tipo: "opciones", k: "codigos", si: CATEGORICA, nombre: "Códigos de las categorías", ops: [["a", "Iniciales"], ["b", "Otros"]] },
      { tipo: "opciones", k: "resumen", grupo: "Resumen", nombre: "Medida", ops: [["media", "Media"], ["mediana", "Mediana"], ["moda", "Moda"]] },
    ],
    calcular(e) {
      const V = CINCO_VARIABLES[e.variable], cods = V.codigos && (V.codigos[e.codigos] || V.codigos.a), r = RESPUESTAS[e.variable], v = r.map((x) => (cods ? cods[x] : x)), orden = [...v].sort((a, b) => a - b);
      const media = E.media(v), mediana = (orden[ENCUESTADAS / 2 - 1] + orden[ENCUESTADAS / 2]) / 2, mayor = V.cuantos ? V.cuantos.indexOf(Math.max(...V.cuantos)) : -1;
      const veces = v.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map()), repite = Math.max(...veces.values()), moda = mayor >= 0 ? cods[mayor] : NaN;
      const cual = (x) => (V.cat ? V.cat[cods.indexOf(x)] : ""), valor = { media, mediana, moda }[e.resumen];
      // Qué se puede interpretar en cada tipo
      const juicio = { Continua: { media: "Válida", mediana: "Válida", moda: "Poco útil" }, Discreta: { media: "Válida", mediana: "Válida", moda: "Válida" }, Nominal: { media: "No válida", mediana: "No válida", moda: "Válida" },
        Ordinal: { media: "Con reservas", mediana: "Válida", moda: "Válida" }, Binaria: { media: e.codigos === "a" ? "Proporción" : "Con reservas", mediana: "Poco útil", moda: "Válida" } }[V.tipo][e.resumen];
      return { V, cods, r, v, media, mediana, moda, mayor, repite, cual, valor, juicio };
    },
    preparar: (e, av) => [{ variable: "ingreso", resumen: "media", codigos: "a" }, { variable: "hijos", resumen: "media", codigos: "a" }, { variable: "distrito", resumen: "media", codigos: "a" }, { variable: "distrito", resumen: "media", codigos: "b" }, { variable: "educacion", resumen: "mediana", codigos: "a" }, { variable: "voto", resumen: "media", codigos: "a" }][Math.max(0, Math.min(5, Math.ceil(av) - 1))],
    pasos: [
      { titulo: "Una variable continua", texto: (e, d) => `Cada punto es una de las ${ENCUESTADAS} personas de una encuesta. El ingreso puede tomar cualquier valor, y por eso casi todas declaran uno distinto. La media es de ${num(d.media)} soles.` },
      { titulo: "Una variable discreta", texto: (e, d) => `Las mismas personas se ubican ahora según su número de hijos. Solo hay valores enteros, pero la media, ${num(d.media, 1)}, puede tener decimales porque resume al grupo y no corresponde a una persona.` },
      { titulo: "Una variable nominal", texto: (e, d) => `El distrito se guardó con números: 1 para Ate, 2 para Comas, 3 para Lince y 4 para Surco. R puede calcular la media de esos códigos, ${num(d.media, 2)}, pero ese resultado no corresponde a ningún distrito.` },
      { titulo: "Otros códigos", texto: (e, d) => `La asignación de números es arbitraria. Con otros códigos, las personas siguen en los mismos distritos y la media pasa de 2.55 a ${num(d.media, 2)}. Como el resultado depende del código, no describe a las personas.` },
      { titulo: "Una variable ordinal", texto: (e, d) => `El nivel educativo sí tiene un orden. La mediana es el nivel de la persona que queda en el centro: ${d.cual(d.mediana).toLowerCase()}. El resultado es el mismo con cualquier código que respete el orden.` },
      { titulo: "Una variable binaria", texto: (e, d) => `Con 0 para "No" y 1 para "Sí", la media es ${num(d.media, 2)}. Ese valor es la proporción de personas que votaron, ${pct(d.media, 0)}. Por esa razón es habitual codificar así las variables binarias.` },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, chico = this.compacto, x0 = 16, x1 = W - 16, r0 = chico ? 5 : 6.4, paso = 2 * r0 + 1.6, y0 = 44, y1 = y0 + 14 * paso;
      const lugares = (z) => {
        const V = z.V, cods = z.cods, dom = V.dom || [Math.min(...cods) - 0.6, Math.max(...cods) + 0.6], sx = escala(...dom, x0, x1), pila = {}, clase = V.cat || V.cuantos ? null : (dom[1] - dom[0]) / (chico ? 14 : 18);
        const orden = z.v.map((_, i) => i).sort((a, b) => z.v[a] - z.v[b]), xy = [];
        for (const i of orden) { const c = clase ? Math.floor((z.v[i] - dom[0]) / clase) : z.v[i], k = (pila[c] = (pila[c] || 0) + 1) - 1; xy[i] = clase ? [sx(dom[0] + (c + 0.5) * clase), y1 - r0 - 3 - k * paso] : [sx(c) + (k % 2 ? 1 : -1) * (paso / 2), y1 - r0 - 3 - Math.floor(k / 2) * paso]; }
        return { sx, xy };
      };
      const B = lugares(d), k = guiado ? Math.ceil(av) : 0, A = guiado && k > 1 ? lugares(this.calcular(this.preparar(e, k - 1))) : B, t = guiado && k > 1 ? tramo(av, k - 1, k - 0.45) : 1, ver = guiado ? (k > 1 ? tramo(av, k - 0.5, k - 0.1) : tramo(av, 0.4, 0.8)) : 1;
      const resalta = e.resumen === "moda" && d.mayor >= 0;
      let s = "";
      const { sx } = B, V = d.V, muestra = guiado && k > 1 ? tramo(t, 0.7, 1) : 1;
      if (V.cat) {
        const cerca = d.cods.map((c, i) => [c, V.cat[i]]).sort((a, b) => a[0] - b[0]);
        // En el teléfono, dos categorías con códigos seguidos van en líneas distintas si no caben juntas
        let fin = -99, baja = false;
        s += linea(x0, y1, x1, y1, C.tinta2, 1.2) + capa(muestra, cerca.map(([c, n]) => { const x = sx(c), mitad = n.length * (chico ? 3.5 : 3.8); baja = x - mitad < fin + 6 && !baja; fin = x + mitad; return texto(x, y1 + 20, num(c), "middle", 'font-weight="600"') + texto(Math.max(mitad, Math.min(W - mitad, x)), y1 + (baja ? 54 : 38), n, "middle"); }).join(""));
      } else s += capa(muestra, ejeX(sx, y1, "", V.cuantos ? { lista: Object.assign([0, 1, 2, 3, 4, 5], { decimales: 0 }) } : { lista: Object.assign([1000, 2000, 3000, 4000, 5000], { decimales: 0 }) }));
      s += texto((x0 + x1) / 2, y1 + 74, V.eje, "middle", 'class="df-eje" data-eje="horizontal"');
      const hay = Number.isFinite(d.valor), xv = hay ? sx(d.valor) : 0, dec = e.variable === "ingreso" ? 0 : e.resumen === "media" ? (V.cat ? 2 : 1) : 0, malo = d.juicio === "No válida";
      const tx = hay ? `${NOMBRE_RESUMEN[e.resumen]}: ${V.cat && e.resumen !== "media" && d.cual(d.valor) ? d.cual(d.valor) : num(d.valor, dec)}` : "Ningún valor se repite lo suficiente", mitad = tx.length * 3.9;
      s += capa(ver, (hay ? linea(xv, 30, xv, y1, malo ? C.tinta2 : C.magenta, 2.2, malo ? 'stroke-dasharray="4 4"' : "") : "") + texto(hay ? Math.max(mitad + 2, Math.min(W - mitad - 2, xv)) : W / 2, 20, tx, "middle", 'font-weight="600"'));
      s += capa(1, d.v.map((_, i) => punto(mezcla(A.xy[i][0], B.xy[i][0], t), mezcla(A.xy[i][1], B.xy[i][1], t), r0, resalta && d.r[i] === d.mayor ? C.magenta : C.azul, 'fill-opacity="0.75"')).join(""));
      if (!guiado && !chico && malo && e.resumen === "media") s += apunte("ningún distrito\ntiene este código", [e.codigos === "a" ? xv + 62 : xv + 78, 50], [xv + 6, 80], { curva: -0.2 });
      return { alto: y1 + 84, svg: s };
    },
    leyenda: (e) => [[C.azul, "Persona"], ...(e.resumen === "moda" && e.variable !== "ingreso" ? [[C.magenta, "Categoría o valor más frecuente"]] : [])],
    cifras: (e, d) => [["Tipo de variable", d.V.tipo], [e.resumen === "media" && d.V.cat ? "Media de los códigos" : NOMBRE_RESUMEN[e.resumen], e.resumen === "media" ? num(d.media, d.V.cat ? 2 : e.variable === "ingreso" ? 0 : 1) : !Number.isFinite(d.valor) ? "\u2013" : d.V.cat ? d.cual(d.valor) : num(d.valor)], ["Interpretación", d.juicio, C.magenta]],
    lectura(e, d) {
      const V = d.V, m = e.resumen, n = V.cuantos;
      if (e.variable === "ingreso") return m === "moda" ? "Casi todas las personas declaran un ingreso distinto, así que ningún valor resume al grupo por repetirse. En una variable continua se usan la media o la mediana." : m === "media" ? `La media es de ${num(d.media)} soles. Se puede calcular porque la distancia entre dos ingresos tiene un significado: una cantidad de soles.` : `La mitad de las personas gana menos de ${num(d.mediana)} soles y la otra mitad, más. A diferencia de la media, no cambia si aumenta el ingreso más alto, y por eso se usa cuando hay valores extremos.`;
      if (e.variable === "hijos") return m === "media" ? `La media es de ${num(d.media, 1)} hijos. Ninguna persona tiene ese número de hijos, porque la media es el total dividido entre las ${ENCUESTADAS} personas.` : m === "mediana" ? `Al ordenar a las personas por su número de hijos, las dos del centro tienen ${num(d.mediana)}.` : `Lo más frecuente es tener ${num(d.moda)} hijos: es el caso de ${n[d.mayor]} de las ${ENCUESTADAS} personas.`;
      if (m === "moda") return `La categoría más frecuente es ${d.cual(d.moda)}, con ${n[d.mayor]} de las ${ENCUESTADAS} personas. Este resumen sirve para cualquier variable categórica y no depende de los códigos.`;
      if (e.variable === "distrito") return m === "media" ? `La media de los códigos es ${num(d.media, 2)}. No describe a las personas, porque los números solo identifican a cada distrito. Con otros códigos el resultado cambia, aunque las personas vivan en los mismos distritos.` : `Con estos códigos, la mediana cae en ${d.cual(d.mediana)}, y con los otros, en ${e.codigos === "a" ? "Surco" : "Comas"}. Los distritos no tienen un orden, así que no hay una persona en el centro.`;
      if (e.variable === "educacion") return m === "mediana" ? `Al ordenar a las personas por su nivel educativo, las dos del centro tienen educación ${d.cual(d.mediana).toLowerCase()}. El resultado es el mismo con cualquier código que respete el orden.` : `La media es ${num(d.media, 2)} con estos códigos y ${num(E.media(d.r.map((x) => V.codigos[e.codigos === "a" ? "b" : "a"][x])), 2)} con los otros. La media supone que la distancia entre niveles es la que indican los números, y eso no se puede comprobar. En las escalas de satisfacción se calcula con frecuencia, y el informe debe declarar ese supuesto.`;
      return m === "mediana" ? `La mediana de una variable binaria es una de las dos respuestas. Aquí es "${d.cual(d.mediana)}", y no indica si la eligió el 51\u00a0% o el 99\u00a0%.` : e.codigos === "a" ? `Con 0 para "No" y 1 para "Sí", la media es la proporción de personas que votaron: ${n[1]} de ${ENCUESTADAS}, es decir, ${pct(d.media, 0)}.` : `Con 1 para "No" y 2 para "Sí", la media es ${num(d.media, 2)}. Hay que restarle 1 para obtener la proporción de personas que votaron, ${pct(d.media - 1, 0)}. Con los códigos 0 y 1 se lee directamente.`;
    },
    codigo(e, d) {
      const V = d.V, n = e.variable;
      if (n === "ingreso") return `ingreso = c(${[...d.v].sort((a, b) => a - b).join(", ").replace(/((?:\d+, ){10})/g, "$1\n            ").replace(/ +\n/g, "\n")})\n\n${e.resumen === "moda" ? "# Valores que se repiten\nsort(table(ingreso), decreasing = TRUE)[1:5]" : `${R_RESUMEN[e.resumen]}(ingreso)`}`;
      if (n === "hijos") return `hijos = rep(0:5, times = c(${V.cuantos.join(", ")}))\n\n${e.resumen === "moda" ? "# El valor más frecuente\nsort(table(hijos), decreasing = TRUE)[1]" : `${R_RESUMEN[e.resumen]}(hijos)`}`;
      const datos = `${n} = rep(c(${d.cods.join(", ")}), times = c(${V.cuantos.join(", ")}))`, factorR = `${n} = factor(${n},\n${" ".repeat(n.length + 10)}levels = c(${d.cods.join(", ")}),\n${" ".repeat(n.length + 10)}labels = c(${V.cat.map((c) => `"${c}"`).join(", ")})${n === "educacion" ? `,\n${" ".repeat(n.length + 10)}ordered = TRUE` : ""})`;
      if (e.resumen === "moda") return `${datos}\n\n# Un factor guarda el nombre de cada categoría\n${factorR}\n\nsort(table(${n}), decreasing = TRUE)[1]`;
      return `${datos}\n\n# R calcula ${e.resumen === "media" ? "la media" : "la mediana"} de los códigos aunque no tenga interpretación\n${R_RESUMEN[e.resumen]}(${n})\n\n# Un factor guarda el nombre de cada categoría y evita ese error\n${factorR}\ntable(${n})`;
    },
    pie: "Los datos son simulados. En R, una variable categórica se guarda como texto o como factor para que no se trate como un número.",
  };

  // Medición confiable y válida ------------------------------------------------------------------------------------
  // La persona del capítulo 1, con un ingreso de 1800 soles, y las tres preguntas que se le hacen
  const INGRESO_REAL = 1800, MAX_RESPUESTAS = 200;
  SIMS.medicion = {
    estado: { fuera: 500, varia: 20, n: 40, semilla: 8 },
    miniatura: { varia: 160, n: 100 },
    controles: [
      { tipo: "acciones", nombre: "Pregunta", ops: [
        ["Todos los trabajos", (e, a) => a.llevar({ fuera: 0, varia: 20 }), "¿Cuánto ganó el mes pasado en todos sus trabajos?"],
        ["Trabajo principal", (e, a) => a.llevar({ fuera: 500, varia: 20 }), "¿Cuánto gana en su trabajo principal?"],
        ["Ingreso aproximado", (e, a) => a.llevar({ fuera: 0, varia: 450 }), "Aproximadamente, ¿cuánto suele ganar?"]] },
      { tipo: "rango", k: "fuera", grupo: "Características de la pregunta", nombre: "Ingreso que deja fuera (soles)", min: 0, max: 700, paso: 50, fmt: (v) => num(v) },
      { tipo: "rango", k: "varia", nombre: "Variación entre respuestas (soles)", min: 10, max: 450, paso: 10, fmt: (v) => num(v) },
      { tipo: "rango", k: "n", grupo: "Respuestas", nombre: "Veces que se pregunta", min: 8, max: MAX_RESPUESTAS, paso: 4 },
      { tipo: "acciones", ops: [["Generar otras respuestas", (e) => { e.semilla++; }]] },
    ],
    calcular(e) {
      if (!this.memoria || this.memoria.semilla !== e.semilla) {
        const u = E.azar(e.semilla * 20996011 + 17);
        // Sin valores a más de 2.4 desviaciones, para que ningún ingreso declarado sea negativo
        this.memoria = { semilla: e.semilla, z: Array.from({ length: MAX_RESPUESTAS }, () => { let z = E.rnorm(u); while (Math.abs(z) > 2.4) z = E.rnorm(u); return z; }) };
      }
      const v = this.memoria.z.slice(0, e.n).map((z) => INGRESO_REAL - e.fuera + e.varia * z);
      let suma = 0;
      const acumulado = v.map((x, i) => (suma += x) / (i + 1)), media = acumulado[e.n - 1];
      return { v, acumulado, media, error: media - INGRESO_REAL, de: E.desviacion(v) };
    },
    preparar: (e, av) => ({ ...e, semilla: 8, ...(av <= 2 ? { fuera: 0, varia: 20, n: av <= 1 ? 8 : Math.round(mezcla(8, 200, tramo(av, 1, 1.9)) / 4) * 4 } : av <= 3 ? { fuera: 500, varia: 20, n: 200 } : { fuera: 0, varia: 450, n: av <= 4 ? 8 : Math.round(mezcla(8, 200, tramo(av, 4, 4.9)) / 4) * 4 }) }),
    pasos: [
      { titulo: "Ocho respuestas", texto: "A una persona que gana 1800 soles se le pregunta ocho veces cuánto ganó el mes pasado en todos sus trabajos. Cada punto es una respuesta." },
      { titulo: "Medición confiable y válida", texto: "Las respuestas se parecen entre sí, y por eso la medición es confiable. También se concentran cerca del ingreso real, lo que indica que es válida. El gráfico inferior muestra que el promedio casi no cambia al agregar respuestas." },
      { titulo: "Medición confiable y no válida", texto: (e, d) => `Ahora se pregunta solo por el trabajo principal. Las respuestas también se parecen, pero el promedio es ${num(d.media)} soles. La diferencia con los 1800 reales corresponde al otro trabajo, que la pregunta no recoge.` },
      { titulo: "Medición poco confiable", texto: (e, d) => `Si se pide un monto aproximado, las respuestas varían mucho de una vez a otra. El promedio de las primeras ocho es ${num(d.acumulado[7])} soles.` },
      { titulo: "Repetición de la medición", texto: (e, d) => `Con 200 respuestas, el promedio es ${num(d.media)} soles, cerca del valor real. Repetir la pregunta compensa la variación entre respuestas, pero no corrige lo que la pregunta deja fuera.` },
    ],
    dibujar(e, d, W, av) {
      const chico = this.compacto, x0 = 14, x1 = W - 22, sx = escala(0, 3000, x0, x1), y1 = chico ? 128 : 166, r0 = chico ? 3.6 : 4.8;
      // La altura de cada punto no tiene significado: solo separa las respuestas parecidas
      const alturaDe = (i) => mezcla(y1 - 12, 52, (0.5 + i * 0.618034) % 1);
      const xr = sx(INGRESO_REAL), xm = sx(d.media), izq = d.media <= INGRESO_REAL;
      let s = capa(1, d.v.map((v, i) => punto(sx(v), alturaDe(i), r0, C.azul, 'fill-opacity="0.6"')).join("")) + ejeX(sx, y1, "Ingreso declarado (soles)", { lista: Object.assign([0, 1000, 2000, 3000], { decimales: 0 }) });
      s += linea(xr, 24, xr, y1, C.tinta, 2) + texto(xr + (izq ? 8 : -8), 32, "Ingreso real: 1800", izq ? "start" : "end", 'font-weight="600"');
      // En el teléfono, el promedio va en su propia línea para no tocar el otro rótulo
      const lado = izq && xm > 112;
      s += linea(xm, chico ? 18 : 24, xm, y1 + 5, C.magenta, 2.4, 'stroke-dasharray="6 4"') + texto(xm + (chico ? (lado ? 4 : -4) : lado ? -8 : 8), chico ? 13 : 32, `Promedio: ${num(d.media)}`, lado ? "end" : "start", 'font-weight="600"');
      // Promedio acumulado
      const a = y1 + (chico ? 80 : 88), b = a + (chico ? 76 : 112), sn = escala(1, MAX_RESPUESTAS, 44, x1), // El eje incluye todos los promedios, también los de las primeras respuestas
        bajo = Math.min(800, Math.floor(Math.min(...d.acumulado) / 200) * 200), sy = escala(bajo, Math.max(2400, Math.ceil(Math.max(...d.acumulado) / 200) * 200), b, a);
      s += ejeY(sy, 44, x1, "Promedio de las respuestas (soles)", { lista: Object.assign(bajo < 600 ? [600, 1200, 1800, 2400] : [1000, 1400, 1800, 2200], { decimales: 0 }) }) + ejeX(sn, b, "Cantidad de respuestas", { lista: Object.assign([1, 50, 100, 150, 200], { decimales: 0 }) });
      s += linea(44, sy(INGRESO_REAL), x1, sy(INGRESO_REAL), C.tinta, 1.8) + capa(1, camino(d.acumulado.map((v, i) => [sn(i + 1), sy(v)]), C.magenta, 2.6) + punto(sn(e.n), sy(d.media), 5, C.magenta, 'stroke="#fff" stroke-width="1.5"'));
      if (av === undefined && !chico && e.fuera >= 300 && e.fuera <= 500 && e.varia <= 200 && e.n <= 100) s += apunte("no se acerca al ingreso\nreal aunque se repita", [sn(e.n) + 70, sy(d.media) + 6], [sn(e.n) + 8, sy(d.media)], { curva: 0.1 });
      return { alto: b + 46, svg: s };
    },
    leyenda: [[C.azul, "Respuesta"], [C.tinta, "Ingreso real", "solid"], [C.magenta, "Promedio", "dashed"]],
    cifras: (e, d) => [["Promedio", num(d.media), C.magenta], ["Diferencia con el real", num(d.error)], ["Desviación estándar", num(d.de)]],
    lectura(e, d) {
      const pocas = d.de > 100, lejos = e.fuera >= 100;
      const varia = pocas ? "Las respuestas varían mucho entre sí: la medición es poco confiable." : "Las respuestas se parecen entre sí: la medición es confiable.";
      if (lejos) return `${varia} ${pocas ? "Además, no" : "Sin embargo, no"} es válida para el ingreso total, porque la pregunta deja fuera ${num(e.fuera)} soles. Repetirla no corrige esa diferencia.`;
      return `${varia} ${pocas ? `Una sola respuesta puede alejarse cientos de soles del ingreso real. El promedio de ${num(e.n)} respuestas difiere en ${num(Math.abs(d.error))}.` : "También es válida, porque recoge casi todo el ingreso que se quiere medir."}`;
    },
    codigo: (e) => `ingreso_real = ${INGRESO_REAL}\n\n# La pregunta deja fuera ${e.fuera} soles y las respuestas varían ${e.varia}\nrespuestas = rnorm(${e.n}, mean = ingreso_real - ${e.fuera}, sd = ${e.varia})\n\nmean(respuestas)\nmean(respuestas) - ingreso_real\nsd(respuestas)\n\n# Promedio a medida que se agregan respuestas\ncumsum(respuestas) / seq_along(respuestas)`,
    pie: "Los datos son simulados. En una encuesta real no se conoce el valor verdadero de cada persona.",
  };

  // Métodos de muestreo ------------------------------------------------------------------
  // Un distrito inventado de 600 personas: 6 barrios de 100, cada uno con 10 manzanas de 10
  const BARRIOS = ["A", "B", "C", "D", "E", "F"], APOYO = [0.12, 0.25, 0.4, 0.6, 0.75, 0.88];
  const PERSONAS = (() => {
    const u = E.azar(2026), lista = [];
    BARRIOS.forEach((b, i) => {
      // En la mitad de las manzanas el apoyo es mayor que en el resto del barrio
      const mayor = [1, 1, 1, 1, 1, 0, 0, 0, 0, 0].map((v) => [u(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
      for (let m = 0; m < 10; m++) {
        // Los vecinos de una manzana se parecen entre sí
        const p = Math.max(0.02, Math.min(0.98, APOYO[i] + (mayor[m] ? 0.15 : -0.15)));
        for (let k = 0; k < 10; k++) {
          lista.push({ barrio: i, manzana: 10 * i + m, apoya: u() < p,
            x: (i % 3) * 10.8 + (m % 2) * 5 + (k % 5), y: Math.floor(i / 3) * 12 + Math.floor(m / 2) * 2 + Math.floor(k / 5) });
        }
      }
    });
    return lista;
  })();
  const REAL = PERSONAS.filter((p) => p.apoya).length / PERSONAS.length;
  const PLAZA = { x: 29.6, y: 19 }; // centro del barrio F
  const CERCANAS = PERSONAS.map((p, i) => [Math.hypot(p.x - PLAZA.x, p.y - PLAZA.y), i]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
  const elegir = (lista, n, u) => {
    const v = [...lista];
    for (let i = 0; i < n; i++) { const j = i + Math.floor(u() * (v.length - i)); [v[i], v[j]] = [v[j], v[i]]; }
    return v.slice(0, n);
  };
  const TODAS = PERSONAS.map((_, i) => i);
  const METODOS = {
    simple: { nombre: "Aleatorio simple", muestra: (n, u) => elegir(TODAS, n, u),
      dice: "Se eligen personas al azar entre todas las del distrito. Todas tienen la misma probabilidad de salir, aunque algunos barrios pueden quedar con más personas que otros.",
      r: (n) => `  slice_sample(n = ${n})` },
    estratificado: { nombre: "Estratificado", muestra: (n, u) => BARRIOS.flatMap((_, b) => elegir(TODAS.slice(100 * b, 100 * b + 100), n / 6, u)),
      dice: "De cada barrio se elige al azar la misma cantidad de personas. Como los barrios opinan distinto, asegurar la presencia de todos reduce el error.",
      r: (n) => `  group_by(barrio) %>%\n  slice_sample(n = ${n / 6}) %>%\n  ungroup()` },
    sistematico: { nombre: "Sistemático", muestra: (n, u) => { const k = 600 / n, a = u() * k; return Array.from({ length: n }, (_, i) => Math.floor(a + i * k)); },
      dice: (n) => `Se parte de una persona al azar y se avanza por la lista con un intervalo de ${num(600 / n, n === 90 ? 1 : 0)}. Como la lista está ordenada por barrio, todos los barrios quedan incluidos.`,
      r: (n) => `  filter(row_number() %in% floor(runif(1, 1, ${600 / n === Math.round(600 / n) ? 600 / n + 1 : "1 + 600 / " + n}) + 600 / ${n} * (0:${n - 1})))` },
    conglomerados: { nombre: "Por conglomerados", muestra: (n, u) => elegir(Array.from({ length: 60 }, (_, i) => i), n / 10, u).flatMap((m) => TODAS.slice(10 * m, 10 * m + 10)),
      dice: (n) => `Se eligen ${n / 10} manzanas al azar y se encuesta a todos sus vecinos. Este método reduce los traslados del trabajo de campo. A cambio, el error es mayor, porque los vecinos se parecen entre sí.`,
      r: (n) => `  filter(manzana %in% sample(1:60, ${n / 10}))` },
    conveniencia: { nombre: "Por conveniencia", muestra: (n, u) => elegir(CERCANAS.slice(0, Math.round(1.5 * n)), n, u),
      dice: "Se encuesta a quienes están cerca de la plaza del barrio F. El resto del distrito no puede salir elegido. Como ese barrio apoya más la propuesta, la estimación tiene un sesgo que no se corrige con más encuestas en el mismo lugar.",
      r: (n) => `  filter(barrio %in% c("E", "F")) %>%\n  slice_tail(n = ${n})` },
  };
  const REPETICIONES = 200;
  SIMS.muestreo = {
    llega: 1000, llegaAl: ["metodo"],
    estado: { metodo: "simple", n: 60, semilla: 4 },
    controles: [
      { tipo: "lista", k: "metodo", nombre: "Método de muestreo", grupos: [
        ["Probabilísticos", ["simple", "estratificado", "sistematico", "conglomerados"].map((k) => [k, METODOS[k].nombre])],
        ["No probabilísticos", [["conveniencia", METODOS.conveniencia.nombre]]]] },
      { tipo: "rango", k: "n", nombre: "Tamaño de la muestra", min: 30, max: 120, paso: 30 },
      { tipo: "acciones", principal: 0, ops: [["Extraer otra muestra", (e, a) => { e.semilla++; a.llegar(); }]] },
    ],
    calcular(e) {
      const prop = (m) => m.reduce((s, i) => s + PERSONAS[i].apoya, 0) / m.length;
      this.comparacion = this.comparacion || {};
      // 200 muestras con cada método, para comparar cuánto se alejan del valor real
      const todas = this.comparacion[e.n] || (this.comparacion[e.n] = Object.fromEntries(Object.keys(METODOS).map((k, j) => {
        const u = E.azar(9973 * (j + 1) + e.n);
        return [k, Array.from({ length: REPETICIONES }, () => prop(METODOS[k].muestra(e.n, u)))];
      })));
      const muestra = METODOS[e.metodo].muestra(e.n, E.azar(e.semilla * 7919 + e.n));
      const lejos = Object.fromEntries(Object.entries(todas).map(([k, v]) => [k, E.media(v.map((x) => Math.abs(x - REAL)))]));
      return { muestra, est: prop(muestra), todas, lejos };
    },
    // Para el libro: las mismas partes en secciones, cada una con su título y su leyenda
    secciones(e, d, W) {
      const elegidas = new Set(d.muestra), aire = 10, lado = (W - 2 * aire) / 3, m = 8, c = (lado - 2 * m) / 9, fila = lado + 32, lugar = (i) => [(i % 3) * (lado + aire), 20 + Math.floor(i / 3) * fila];
      const px = (q) => lugar(q.barrio)[0] + m + (q.x - (q.barrio % 3) * 10.8) * c, py = (q) => lugar(q.barrio)[1] + m + (q.y - (q.barrio > 2 ? 12 : 0)) * c;
      let mapa = "";
      BARRIOS.forEach((b, i) => { const [x, y] = lugar(i); mapa += texto(x + lado / 2, y - 7, `Barrio ${b}`, "middle") + barra(x + 0.5, y, lado - 1, lado, "none", `stroke="#c9bfc4" rx="6"`); });
      for (const si of [false, true]) PERSONAS.forEach((q, i) => { if (elegidas.has(i) === si) mapa += punto(px(q), py(q), P(c * (si ? 0.45 : 0.2)), q.apoya ? C.magenta : C.petroleo, si ? "" : 'fill-opacity="0.6"'); });
      const fin = lugar(5)[1] + lado;
      if (e.metodo === "conveniencia") {
        const [x, y] = [lugar(5)[0] + m + 8 * c, lugar(5)[1] + m + 7 * c], r = 1.65 * c;
        mapa += punto(x, y, P(r), "none", `stroke="${C.tinta}" stroke-width="2.2"`) + linea(x, y + r, x, fin + 7, C.tinta, 1.4) + texto(x - 2, fin + 20, "Plaza", "middle", 'font-weight="600"');
      }
      const izq = 134, sx = escala(0, 1, izq, W - 56), h = 20;
      let apoyo = "";
      [["Valor real", REAL, C.tinta2], ["Esta muestra", d.est, C.verde]].forEach(([t, v, color], i) => {
        const y = 28 * i;
        apoyo += texto(0, y + 15, t) + barra(izq, y, sx(1) - izq, h, C.suave) + barra(izq, y, sx(v) - izq, h, color) + texto(W, y + 15, pct(v), "end", 'font-weight="600"');
      });
      const s3 = escala(0.12, 1, izq, W), y0 = 50, paso = 27, claves = Object.keys(METODOS), fin3 = y0 + paso * claves.length, y1 = fin3 + 7;
      let rep = texto(W / 2, 12, `${num(e.n)} personas en cada encuesta`, "middle") + barra(izq, y0 + paso * claves.indexOf(e.metodo), W - izq, paso, C.suave, 'rx="4"');
      rep += ejeX(s3, y1, "", { fmt: (v) => pct(v, 0), lista: [0.25, 0.5, 0.75] }) + [0.25, 0.5, 0.75].map((v) => linea(s3(v), y1, s3(v), y1 + 5, C.tinta)).join("");
      claves.forEach((k, j) => {
        const y = y0 + paso * (j + 0.5), activo = k === e.metodo, u = E.azar(j + 1);
        rep += texto(0, y + 5, METODOS[k].nombre, "start", activo ? 'font-weight="600"' : "") + d.todas[k].map((v) => punto(s3(v), y + (u() - 0.5) * (paso - 11), 2.1, activo ? C.verde : C.gris, 'fill-opacity="0.55"')).join("");
      });
      rep += linea(s3(REAL), y0 - 4, s3(REAL), y1, C.tinta, 1.6, 'stroke-dasharray="4 3"') + texto(s3(REAL), y0 - 10, `Valor real: ${pct(REAL)}`, "middle");
      rep += punto(s3(d.est), y0 + paso * (claves.indexOf(e.metodo) + 0.5), 6, C.verde, `stroke="${C.tinta}" stroke-width="1.8"`);
      rep += linea(0, y1 + 34, W, y1 + 34, "#cbc2c6") + texto(0, y1 + 53, "Distancia media al valor real") + texto(W, y1 + 53, `${num(100 * d.lejos[e.metodo], 1)} puntos`, "end", 'font-weight="600"');
      return [
        { titulo: "Personas elegidas", alto: fin + 24, svg: mapa, leyenda: [[C.magenta, "Apoya la propuesta"], [C.petroleo, "No la apoya"], ["", "Persona no elegida", "par"]] },
        { titulo: "Porcentaje que apoya la propuesta", alto: 48, svg: apoyo },
        { titulo: `Resultados de ${REPETICIONES} encuestas con cada método`, alto: y1 + 58, svg: rep, leyenda: [[C.verde, "Esta muestra", "borde"], [C.verde, "Otras muestras del mismo método", "chico"], [C.gris, "Otros métodos", "chico"]] },
      ];
    },
    dibujar(e, d, W, av) {
      const p = (i) => (av === undefined ? 1 : tramo(av, i, i + 1));
      const chico = this.compacto, c = Math.min(chico ? 8.6 : 12, (W - 26) / 31.8), oy = chico ? 20 : 24;
      // Los barrios se separan para que el nombre de los de abajo no toque los de arriba
      const borde = 3, calle = 2 * borde, piso = chico ? 20 : 14, ox = (W - 31.6 * c - 2 * calle) / 2 + c / 2;
      const px = (p) => ox + p.x * c + (p.barrio % 3) * calle, py = (p) => oy + (p.y + 0.6) * c + (p.barrio > 2 ? piso : 0);
      // Al extraer una muestra, las personas se eligen una tras otra
      const elegidas = new Set(d.muestra.slice(0, Math.round((av === undefined ? this.cae ?? 1 : tramo(av, 1, 1.9)) * d.muestra.length)));
      let s = "";
      BARRIOS.forEach((b, i) => {
        const x = ox + (i % 3) * (10.8 * c + calle) - c / 2 - borde, y = oy + Math.floor(i / 3) * (12 * c + piso) - borde;
        s += barra(x, y, 10 * c + 2 * borde, 10.2 * c + 2 * borde, "#fff", `stroke="${C.gris}" rx="5"`) + texto(x + 1, y - 6, `Barrio ${b}`, "start", 'class="df-eje"');
      });
      if (e.metodo === "conglomerados") {
        for (const m of new Set([...elegidas].map((i) => PERSONAS[i].manzana))) {
          const p = PERSONAS[10 * m];
          s += barra(px(p) - c / 2, py(p) - c / 2, 5 * c, 2 * c, C.ocre, `fill-opacity="0.35" rx="3"`);
        }
      }
      if (e.metodo === "conveniencia") s += punto(ox + PLAZA.x * c + 2 * calle, oy + (PLAZA.y + 0.6) * c + piso, 2 * c, C.ocre, 'fill-opacity="0.55"');
      // Toda la población, en pocas piezas. En la explicación aparece barrio por barrio y se atenúa al elegir la muestra.
      BARRIOS.forEach((_, i) => {
        const grupo = PERSONAS.slice(100 * i, 100 * i + 100);
        const nube = (apoya, color) => `<path d="${grupo.filter((q) => q.apoya === apoya).map((q) => `M${P(px(q))} ${P(py(q))}h0.01`).join("")}" fill="none" stroke="${color}" stroke-width="${P(c * 0.44)}" stroke-linecap="round"/>`;
        s += capa(av === undefined ? 0.35 : mezcla(tramo(av, 0.13 * i, 0.13 * i + 0.3), 0.35, p(1)), nube(true, C.magenta) + nube(false, C.petroleo));
      });
      PERSONAS.forEach((q, i) => { s += punto(px(q), py(q), elegidas.has(i) ? P(c * 0.42) : 0, q.apoya ? C.magenta : C.petroleo, `stroke="#331723" stroke-width="${elegidas.has(i) ? 1.2 : 0}"`); });
      // Las 200 estimaciones de cada método
      const y0 = oy + 22 * c + piso + (chico ? 48 : 52), paso = chico ? 18 : 24, claves = Object.keys(METODOS), x0 = 132, x1 = W - 12;
      const sx = escala(0.1, 1, x0, x1), y1 = y0 + claves.length * paso;
      const grafico = s;
      s = texto(2, y0 - 14, W < 310 ? `${REPETICIONES} muestras con cada método` : `Estimaciones de ${REPETICIONES} muestras con cada método`, "start", 'class="df-eje"');
      s += ejeX(sx, y1, chico ? "" : "Apoyo estimado", { fmt: (v) => pct(v, 0), arriba: y0 - 4, lista: W < 310 ? [0.3, 0.6, 0.9] : [0.2, 0.4, 0.6, 0.8] });
      claves.forEach((k, j) => {
        const y = y0 + paso * (j + 0.5), activo = k === e.metodo, u = E.azar(j + 1);
        s += texto(2, y + 4, METODOS[k].nombre, "start", activo ? 'font-weight="600"' : "");
        const puntos = d.todas[k].map((v) => punto(sx(v), y + (u() - 0.5) * (paso - 9), chico ? 2 : 2.4, activo ? C.verde : C.gris, `fill-opacity="${activo ? 0.55 : 0.35}"`));
        // En la explicación, las estimaciones del método elegido llegan de veinte en veinte y las demás, después
        for (let g = 0; g < 10; g++) s += capa(activo ? tramo(av ?? 9, 3 + 0.08 * g, 3.2 + 0.08 * g) : tramo(av ?? 9, 4 + 0.12 * j, 4.4 + 0.12 * j), quieta(puntos.slice(20 * g, 20 * g + 20).join("")));
      });
      s += capa(p(2), linea(sx(REAL), y0 - 6, sx(REAL), y1, C.tinta, 1.6, 'stroke-dasharray="4 3"'));
      // El punto parte del valor real: el tramo que recorre es el error de la muestra
      const yj = y0 + paso * (claves.indexOf(e.metodo) + 0.5), xe = mezcla(sx(REAL), sx(d.est), av === undefined ? 1 : tramo(av, 2.4, 3));
      s += capa(av === undefined ? 0 : p(2) * (1 - p(3)), linea(sx(REAL), yj, xe, yj, C.verde, 3));
      s += capa(av === undefined ? 1 : tramo(av, 2, 2.4), punto(xe, yj, 6, C.verde, 'stroke="#331723" stroke-width="1.6"'));
      if (av === undefined && !chico) {
        s += apunte(W - sx(REAL) > 220 ? "apoyo real en la población" : "apoyo real", [sx(REAL) + 40, y0 - 14], [sx(REAL) + 3, y0 - 3], { curva: 0.3 });
        if (e.metodo === "conveniencia") s += apunte("alejadas por sesgo", [sx(0.67), y1 - paso / 2 + 5], [sx(0.71), y1 - paso / 2], { ancla: "end", curva: 0 });
      }
      return { alto: y1 + (chico ? 24 : 48), svg: capa(1, grafico) + capa(av === undefined ? 1 : mezcla(0.35, 1, tramo(av, 2, 2.3)), s) };
    },
    leyenda: (e) => [[C.magenta, "Apoya la propuesta"], [C.petroleo, "No la apoya"], [C.verde, "Estimación de una muestra"], ...(e.metodo === "conveniencia" ? [[C.ocre, "Plaza"]] : e.metodo === "conglomerados" ? [[C.ocre, "Manzana elegida"]] : [])],
    pasos: [
      { titulo: "Población", texto: `Cada punto es una de las 600 personas del distrito. El ${pct(REAL)} apoya la propuesta. En un estudio real, ese porcentaje no se conoce y por eso se estima con una muestra.` },
      { titulo: "Selección de la muestra", texto: (e) => { const t = METODOS[e.metodo].dice; return typeof t === "function" ? t(e.n) : t; } },
      { titulo: "Error de la estimación", texto: (e, d) => `En la muestra, ${Math.round(d.est * e.n)} de ${e.n} personas apoyan la propuesta (${pct(d.est)}). La estimación queda a ${num(100 * Math.abs(d.est - REAL), 1)} puntos porcentuales del valor real, la línea punteada.` },
      { titulo: "Repetición del muestreo", texto: (e, d) => `Otra muestra del mismo tamaño daría otra estimación. Aquí hay ${REPETICIONES}, obtenidas con el mismo método. En promedio, se alejan ${num(100 * d.lejos[e.metodo], 1)} puntos del valor real.` },
      { titulo: "Comparación de métodos", texto: (e, d) => {
        const orden = Object.keys(METODOS).sort((a, b) => d.lejos[a] - d.lejos[b]), dato = (k) => `${METODOS[k].nombre.toLowerCase()} (${num(100 * d.lejos[k], 1)} puntos)`;
        return `Con ${e.n} personas, el método con menor distancia media al valor real es el ${dato(orden[0])}. El de mayor distancia es el muestreo ${dato(orden[4])}. Sus estimaciones se concentran lejos de la línea, de modo que repetir la encuesta con ese método daría el mismo error.`;
      } },
    ],
    cifras: (e, d) => [["Apoyo en la población", pct(REAL)], ["Apoyo en esta muestra", pct(d.est), C.verde],
      ["Distancia media al valor real", `${num(100 * d.lejos[e.metodo], 1)} puntos`]],
    lectura: (e) => { const t = METODOS[e.metodo].dice; return typeof t === "function" ? t(e.n) : t; },
    codigo: (e) => `# Un distrito simulado con 6 barrios que opinan distinto\npoblacion = tibble(\n  barrio = rep(c("A", "B", "C", "D", "E", "F"), each = 100),\n  manzana = rep(1:60, each = 10),\n  apoya = rbinom(600, size = 1, prob = rep(c(0.12, 0.25, 0.40, 0.60, 0.75, 0.88), each = 100))\n)\n\nmuestra = poblacion %>%\n${METODOS[e.metodo].r(e.n)}\n\nmean(poblacion$apoya)\nmean(muestra$apoya)`,
    pie: "Los datos del distrito son simulados.",
  };

  // No respuesta y ponderadores ------------------------------------------------------------------
  // Una muestra aleatoria de 1000 personas, con el 35 % de educación superior, como en el capítulo de muestreo
  const CONTACTADAS = 1000, POR_PUNTO = 5, FRENO = 0.6, GRUPOS = [{ nombre: "Con educación superior", parte: 0.35, aprueba: 0.4 }, { nombre: "Sin educación superior", parte: 0.65, aprueba: 0.7 }];
  const REAL_APRUEBA = GRUPOS.reduce((s, g) => s + g.parte * g.aprueba, 0);
  // Orden al azar, siempre el mismo: al subir la tasa de respuesta se suman personas y no cambia ninguna de las anteriores
  const TURNOS = GRUPOS.map((g, k) => {
    const total = CONTACTADAS * g.parte / POR_PUNTO, si = Math.round(total * g.aprueba), u = E.azar(911 + k), mezclar = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(u() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
    return { total, si, turnoSi: mezclar(Array.from({ length: si }, (_, i) => i)), turnoNo: mezclar(Array.from({ length: total - si }, (_, i) => si + i)) };
  });
  SIMS["no-respuesta"] = {
    estado: { superior: 0.6, resto: 0.2, motivo: "igual", ponderar: false },
    controles: [
      { tipo: "rango", k: "superior", grupo: "Tasa de respuesta", nombre: "Con educación superior", min: 0.1, max: 0.7, paso: 0.05, fmt: (v) => pct(v, 0) },
      { tipo: "rango", k: "resto", nombre: "Sin educación superior", min: 0.1, max: 0.7, paso: 0.05, fmt: (v) => pct(v, 0) },
      { tipo: "opciones", k: "motivo", grupo: "Opinión", nombre: "Quienes no responden", ops: [["igual", "Opinan igual"], ["distinto", "Aprueban más"]] },
      { tipo: "interruptor", k: "ponderar", grupo: "Análisis", nombre: "Ponderar por nivel educativo" },
    ],
    calcular(e) {
      const freno = e.motivo === "distinto" ? FRENO : 1;
      const grupos = GRUPOS.map((g, i) => {
        // Si quienes aprueban responden menos, la tasa del grupo se mantiene y cambia quiénes la forman
        const tasa = i ? e.resto : e.superior, base = tasa / (freno * g.aprueba + 1 - g.aprueba);
        return { ...g, tasa, responden: CONTACTADAS * g.parte * tasa, si: base * freno, no: base, aprueban: freno * g.aprueba / (freno * g.aprueba + 1 - g.aprueba) };
      });
      const total = grupos[0].responden + grupos[1].responden;
      grupos.forEach((g) => { g.muestra = g.responden / total; g.peso = g.parte / g.muestra; });
      const simple = grupos.reduce((s, g) => s + g.muestra * g.aprueban, 0), ponderada = grupos.reduce((s, g) => s + g.parte * g.aprueban, 0);
      return { grupos, total, simple, ponderada, est: e.ponderar ? ponderada : simple };
    },
    preparar: (e, av) => ({ superior: 0.6, resto: 0.2, motivo: av > 4 ? "distinto" : "igual", ponderar: av > 3 }),
    pasos: [
      { titulo: "Muestra", texto: `Se eligió al azar a ${num(CONTACTADAS)} personas. El 35\u00a0% tiene educación superior y el ${pct(REAL_APRUEBA)} aprueba la gestión de su municipalidad, igual que en la población.` },
      { titulo: "Respuestas", texto: (e, d) => `Responde el 60\u00a0% de las personas con educación superior y el 20\u00a0% de las demás. Se obtienen ${num(d.total)} respuestas.` },
      { titulo: "Estimación", texto: (e, d) => `Las personas con educación superior son el ${pct(d.grupos[0].muestra)} de las respuestas y aprueban menos la gestión. Como están representadas en exceso, la estimación baja a ${pct(d.simple)}.` },
      { titulo: "Ponderadores", texto: (e, d) => `Cada respuesta recibe un ponderador para que los dos grupos recuperen su tamaño en la población: ${num(d.grupos[0].peso, 2)} con educación superior y ${num(d.grupos[1].peso, 2)} sin ella. La estimación vuelve a ${pct(d.ponderada)}.` },
      { titulo: "Límite de los ponderadores", texto: (e, d) => `Si dentro de cada grupo quienes aprueban la gestión responden menos, los ponderadores no corrigen esa diferencia, porque solo ajustan el tamaño de los grupos. La estimación es ${pct(d.ponderada)} y el valor de la población sigue en ${pct(REAL_APRUEBA)}.` },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), chico = this.compacto;
      const filas = 10, c = Math.min(chico ? 15 : 21, (W - 26) / 20.8), hueco = 0.8 * c, ancho = 20 * c + hueco, ox = chico ? (W - ancho) / 2 : 6, oy = chico ? 36 : 40;
      let s = "", x0 = ox;
      const llega = t(1, 1.8), pesa = guiado ? tramo(av, 3, 3.8) : e.ponderar ? 1 : 0;
      d.grupos.forEach((g, k) => {
        const { total, si, turnoSi, turnoNo } = TURNOS[k], columnas = total / filas, responde = new Set([...turnoSi.slice(0, Math.round(si * g.si)), ...turnoNo.slice(0, Math.round((total - si) * g.no))]);
        const px = (i) => x0 + c * (Math.floor(i / filas) + 0.5), py = (i) => oy + c * (i % filas + 0.5), r = Math.min(0.52 * c, 0.29 * c * Math.sqrt(mezcla(1, g.peso, pesa)));
        s += texto(x0, chico ? 14 : 16, !chico ? g.nombre : k ? "Sin superior" : "Superior", "start", 'font-weight="600"') + texto(x0, oy - 5, `${pct(g.parte, 0)} ${chico ? "del total" : "de la muestra"}`, "start", 'class="df-eje"');
        for (let i = 0; i < total; i++) {
          const color = i < si ? C.magenta : C.petroleo, si2 = responde.has(i);
          s += punto(px(i), py(i), P(si2 ? r : mezcla(0.29 * c, 0.17 * c, llega)), color, `fill-opacity="${P(si2 ? 0.95 : mezcla(0.95, 0.22, llega))}"`);
        }
        g.x = x0; g.fin = x0 + columnas * c; x0 = g.fin + hueco;
      });
      // Las dos estimaciones frente al valor de la población
      const y0 = oy + filas * c + (chico ? 40 : 46), paso = chico ? 24 : 28, y1 = y0 + 2 * paso + 4, ini = chico ? 116 : 132, sx = escala(0.25, 0.75, ini, W - 16);
      let g = ejeX(sx, y1, "Aprobación de la gestión", { fmt: (v) => pct(v, 0), arriba: y0 - 2, lista: W < 310 ? [0.3, 0.5, 0.7] : [0.3, 0.4, 0.5, 0.6, 0.7] });
      g += linea(sx(REAL_APRUEBA), y0 - 6, sx(REAL_APRUEBA), y1, C.tinta, 1.6, 'stroke-dasharray="4 3"') + texto(sx(REAL_APRUEBA), y0 - 12, `Población: ${pct(REAL_APRUEBA)}`, "middle", 'font-weight="600"');
      const fila = (i, nombre, v, color, op) => {
        const y = y0 + paso * (i + 0.5), der = v > REAL_APRUEBA && sx(v) + 58 < W, tapa = v > REAL_APRUEBA && !der; // sin espacio a la derecha, la cifra pasa al otro lado de la línea
        return capa(op, texto(2, y + 4, nombre) + linea(sx(REAL_APRUEBA), y, sx(v), y, color, 3) + punto(sx(v), y, 6.5, color, 'stroke="#fff" stroke-width="2"') + texto(tapa ? sx(REAL_APRUEBA) - 8 : sx(v) + (der ? 12 : -12), y + 4, pct(v), der ? "start" : "end", 'font-weight="600"'));
      };
      g += fila(0, "Sin ponderar", d.simple, C.ocre, t(2, 2.6)) + fila(1, "Ponderada", d.ponderada, C.verde, guiado ? tramo(av, 3.4, 3.9) : e.ponderar ? 1 : 0);
      s += capa(guiado ? tramo(av, 0.4, 0.9) : 1, g);
      const libre = W - x0;
      if (!guiado && !chico && libre > 150) {
        const [, b] = d.grupos, mas = b.peso > 1.15 ? b : null;
        if (e.ponderar && mas) s += apunte("cada respuesta\nrepresenta a\nmás personas", [b.fin + 34, oy + 50], [b.fin + 3, oy + 84], { curva: -0.2 });
        else if (!e.ponderar && b.tasa < 0.45) s += apunte("los puntos tenues\nno respondieron", [b.fin + 34, oy + 60], [b.fin + 3, oy + 92], { curva: -0.2 });
      }
      return { alto: y1 + (chico ? 44 : 48), svg: s };
    },
    nota: () => `Cada punto son ${POR_PUNTO} personas elegidas. Los puntos tenues no respondieron.`,
    leyenda: [[C.magenta, "Aprueba la gestión"], [C.petroleo, "No la aprueba"]],
    cifras: (e, d) => [["Respuestas", `${num(d.total)} de ${num(CONTACTADAS)}`],
      // La imagen fija muestra además la causa de la diferencia: cuánto pesa cada grupo entre las respuestas
      ...(e.enPapel ? [["Superior en el total", pct(d.grupos[0].parte)], ["Superior en las respuestas", pct(d.grupos[0].muestra)]] : []),
      ...(e.enPapel && e.ponderar ? [["Ponderador, superior", num(d.grupos[0].peso, 2)], ["Ponderador, sin superior", num(d.grupos[1].peso, 2)]] : []),
       ["Sin ponderar", pct(d.simple), C.ocre], ...(e.ponderar ? [["Ponderada", pct(d.ponderada), C.verde]] : [])],
    lectura(e, d) {
      const [a] = d.grupos, lejos = (v) => { const q = 100 * (v - REAL_APRUEBA); return Math.abs(q) < 0.05 ? "coincide con el valor de la población" : `queda ${enP(Math.abs(q))} por ${q < 0 ? "debajo" : "encima"} del valor de la población`; };
      const pareja = Math.abs(a.muestra - a.parte) < 0.005;
      if (e.ponderar) return `${pareja ? "Los dos grupos responden en la misma proporción, así que los ponderadores son iguales a 1 y no cambian el resultado." : `El ponderador de las respuestas con educación superior es ${num(a.peso, 2)} y el de las demás, ${num(d.grupos[1].peso, 2)}.`} La estimación ponderada ${lejos(d.ponderada)}.${e.motivo === "distinto" ? " Los ponderadores corrigen el nivel educativo, pero no la diferencia de opinión dentro de cada grupo." : ""}`;
      return `${pareja ? "Los dos grupos responden en la misma proporción, y las respuestas mantienen la composición de la población." : `En la población, el 35\u00a0% tiene educación superior. Entre las respuestas es el ${pct(a.muestra)}.`} La estimación sin ponderar ${lejos(d.simple)}.`;
    },
    codigo(e) {
      const d = this.calcular(e), dos = (f) => d.grupos.map(f).join(", ");
      return `encuesta = tibble(\n  educacion = c("Superior", "Sin superior"),\n  poblacion = c(0.35, 0.65),\n  respuestas = c(${dos((g) => Number(g.responden.toFixed(1)))}),\n  aprueba = c(${dos((g) => Number(g.aprueban.toFixed(4)))})\n) %>%\n  mutate(muestra = respuestas / sum(respuestas),\n         ponderador = poblacion / muestra)\n\nencuesta\n\nencuesta %>%\n  summarise(sin_ponderar = weighted.mean(aprueba, respuestas),\n            ponderada = weighted.mean(aprueba, respuestas * ponderador))`;
    },
    pie: "Los datos son simulados. En una encuesta real no se conoce la opinión de quienes no responden.",
  };

  // Asignación de los grupos --------------------------------------------------------------------------------------
  // El ejemplo del capítulo 1: un programa de tutorías, y estudiantes que leen a diario o no
  const REPARTOS_T = 1000, NOTA_BASE = 9.5, DE_NOTA = 1.6, PROGRAMA = ["Con tutorías", "Sin tutorías"];
  const conSigno = (v, d = 1) => (Number(v.toFixed(d)) > 0 ? "+" : "") + num(v, d);
  const enP = (v) => `${num(v, 1)} ${num(Math.abs(v), 1) === "1.0" ? "punto" : "puntos"}`;
  function barajar(lista, u) {
    const v = [...lista];
    for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(u() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; }
    return v;
  }
  // Los primeros n / 2 estudiantes leen a diario. Devuelve quiénes entran al programa.
  function inscritos(n, forma, inscribe, u) {
    const todos = Array.from({ length: n }, (_, i) => i);
    if (forma === "azar") return new Set(barajar(todos, u).slice(0, n / 2));
    const k = Math.round(inscribe * n / 2);
    return new Set([...barajar(todos.slice(0, n / 2), u).slice(0, k), ...barajar(todos.slice(n / 2), u).slice(0, n / 2 - k)]);
  }
  SIMS["asignacion-azar"] = {
    estado: { ver: "uno", forma: "voluntaria", efecto: 1, lectura: 3, inscribe: 0.75, n: 24, semilla: 2 },
    controles: [
      { tipo: "opciones", k: "ver", grupo: "Gráfico", nombre: "Estudios", ops: [["uno", "Un estudio"], ["mil", "1000 estudios"]] },
      { tipo: "opciones", k: "forma", nombre: "Formación de los grupos", ops: [["voluntaria", "Voluntaria"], ["azar", "Al azar"]], si: (e) => e.ver === "uno" },
      { tipo: "rango", k: "efecto", grupo: "Influencia en la nota", nombre: "Tutorías", min: 0, max: 4, paso: 0.5, fmt: (v) => enP(v) },
      { tipo: "rango", k: "lectura", nombre: "Lectura diaria", min: 0, max: 4, paso: 0.5, fmt: (v) => enP(v) },
      { tipo: "rango", k: "inscribe", grupo: "Estudiantes", nombre: "Lectores que se inscriben", min: 0.5, max: 1, paso: 0.05, fmt: (v) => pct(v, 0), si: (e) => e.ver === "mil" || e.forma === "voluntaria" },
      { tipo: "rango", k: "n", nombre: "Cantidad", min: 24, max: 120, paso: 8 },
      { tipo: "acciones", ops: [["Generar otros datos", (e) => { e.semilla++; }]] },
    ],
    calcular(e) {
      const { n } = e, u = E.azar(e.semilla * 67867967 + 9), ruido = Array.from({ length: n }, () => DE_NOTA * E.rnorm(u));
      const nota = (i, dentro) => NOTA_BASE + (i < n / 2 ? e.lectura : 0) + (dentro ? e.efecto : 0) + ruido[i];
      const estudio = (forma) => {
        const quienes = inscritos(n, forma, e.inscribe, E.azar(e.semilla * 15487469 + (forma === "azar" ? 4 : 2)));
        const grupos = [true, false].map((si) => Array.from({ length: n }, (_, i) => i).filter((i) => quienes.has(i) === si).map((i) => ({ i, lee: i < n / 2, y: nota(i, si) })));
        const medias = grupos.map((g) => E.media(g.map((q) => q.y))), leen = grupos.map((g) => g.filter((q) => q.lee).length), dif = medias[0] - medias[1], porLectura = e.lectura * (leen[0] - leen[1]) / (n / 2);
        return { grupos, medias, leen, dif, porLectura, otras: dif - e.efecto - porLectura };
      };
      const d = { voluntaria: estudio("voluntaria"), azar: estudio("azar") };
      d.visto = d[e.forma];
      if (e.ver === "mil") {
        const clave = [n, e.efecto, e.lectura, e.inscribe, e.semilla].join();
        if (this.mil?.clave !== clave) {
          // Cada estudio reúne a otros estudiantes. La cantidad de lectores en el programa basta para obtener la diferencia.
          const w = E.azar(e.semilla * 32416187 + 1), ee = DE_NOTA * Math.sqrt(4 / n), res = {};
          for (const forma of ["voluntaria", "azar"]) {
            res[forma] = Array.from({ length: REPARTOS_T }, () => {
              let k = Math.round(e.inscribe * n / 2);
              if (forma === "azar") { let quedan = n / 2; k = 0; for (let i = 0; i < n / 2; i++) if (w() < quedan / (n - i)) { k++; quedan--; } }
              return e.efecto + e.lectura * (2 * k - n / 2) / (n / 2) + ee * E.rnorm(w);
            });
          }
          this.mil = { clave, ...res, medias: { voluntaria: E.media(res.voluntaria), azar: E.media(res.azar) } };
        }
        d.mil = this.mil;
      }
      return d;
    },
    preparar: (e, av) => ({ ...e, efecto: 1, lectura: 3, inscribe: 0.75, n: 24, semilla: 2, forma: av > 4 ? "azar" : "voluntaria", ver: av > 5 ? "mil" : "uno" }),
    pasos: [
      { titulo: "Inscripción voluntaria", texto: (e, d) => `Cada punto es un estudiante, ubicado según su nota. En ocre están quienes leen a diario: ${d.voluntaria.leen[0]} de ${e.n / 2} en el programa y ${d.voluntaria.leen[1]} de ${e.n / 2} fuera de él.` },
      { titulo: "Diferencia observada", texto: (e, d) => `Quienes recibieron tutorías tienen en promedio ${enP(d.voluntaria.dif)} más. Con estos datos no se puede saber cuánto se debe al programa.` },
      { titulo: "Influencia del programa", texto: "Como los datos son simulados, se conoce el efecto de las tutorías: suben la nota 1.0 punto." },
      { titulo: "Influencia de la lectura", texto: (e, d) => `Leer a diario sube la nota 3.0 puntos. Como en el programa hay más lectores, su promedio sería ${enP(d.voluntaria.porLectura)} mayor aunque las tutorías no tuvieran ningún efecto. La lectura es una variable confusora, porque influye en la nota y también en quién participa.` },
      { titulo: "Asignación al azar", texto: (e, d) => `Los mismos ${e.n} estudiantes se reparten al azar. Ahora leen a diario ${d.azar.leen[0]} en un grupo y ${d.azar.leen[1]} en el otro. La diferencia, ${enP(d.azar.dif)}, está más cerca de la influencia del programa.` },
      { titulo: "Mil estudios", texto: (e, d) => `Al repetir el estudio, las diferencias con asignación al azar se reparten alrededor de 1.0. Con inscripción voluntaria se reparten alrededor de ${num(d.mil?.medias.voluntaria ?? 2.5, 1)}, un error que no se corrige al repetir el estudio.` },
    ],
    dibujar(e, d, W, av) { return e.ver === "mil" ? this.dibujarMil(e, d, W, av) : this.dibujarUno(e, d, W, av); },
    dibujarUno(e, d, W, av) {
      const guiado = av !== undefined, chico = this.compacto, t = (a, b) => (guiado ? tramo(av, a, b) : 1), V = d.visto;
      const x0 = 14, x1 = W - 14, sx = escala(4, 20, x0, x1), alto = chico ? 60 : 84, rp = Math.min(chico ? 4 : 7, (chico ? 4 : 7) * Math.sqrt(40 / Math.max(40, e.n))), sep = 2 * rp + 1, ys = [20 + alto, 20 + 2 * alto + (chico ? 26 : 32)];
      const cambia = guiado ? tramo(av, 4, 4.8) : 1, lugar = (est) => {
        const donde = {};
        est.grupos.forEach((g, k) => {
          const filas = [];
          [...g].sort((a, b) => a.y - b.y).forEach((q) => { const x = sx(Math.max(4.2, Math.min(19.8, q.y))); let m = 0; while (filas[m] !== undefined && x - filas[m] < sep) m++; filas[m] = x; donde[q.i] = [x, ys[k] - rp - 2 - m * sep]; });
        });
        return donde;
      };
      const fin = lugar(V), ini = guiado && av > 4 ? lugar(d.voluntaria) : fin;
      let s = "";
      PROGRAMA.forEach((nombre, k) => {
        s += texto(2, ys[k] - alto + 6, nombre, "start", 'font-weight="600"') + texto(W - 2, ys[k] - alto + 6, `Leen a diario: ${V.leen[k]} de ${e.n / 2}`, "end") + linea(x0, ys[k], x1, ys[k], C.tinta, 1);
      });
      s += capa(1, Array.from({ length: e.n }, (_, i) => punto(mezcla(ini[i][0], fin[i][0], cambia), mezcla(ini[i][1], fin[i][1], cambia), P(rp), i < e.n / 2 ? C.ocre : C.azul)).join(""));
      const medias = guiado && av > 4 ? [0, 1].map((k) => mezcla(d.voluntaria.medias[k], V.medias[k], cambia)) : V.medias;
      s += capa(t(1, 1.5), medias.map((m, k) => linea(sx(m), ys[k] - alto + 16, sx(m), ys[k] + 5, C.magenta, 2.6, 'stroke-linecap="round"')).join(""));
      s += ejeX(sx, ys[1], "Nota (0 a 20)", { lista: Object.assign([5, 10, 15, 20], { decimales: 0 }) });
      // De qué se compone la diferencia
      const yb = ys[1] + (chico ? 84 : 88), cada = chico ? 20 : 25, izq = chico ? 104 : 148, lim = Math.max(3, Math.ceil(Math.max(V.dif, e.efecto + V.porLectura, e.efecto) + 0.6)), bajo = Math.min(-1, Math.floor(Math.min(V.dif, e.efecto + V.porLectura) - 0.3)), sb = escala(bajo, lim, izq, W - 40);
      const partes = [["Tutorías", 0, e.efecto, C.verde, 2], ["Lectura", e.efecto, e.efecto + V.porLectura, C.ocre, 3], [chico ? "Otras" : "Otras diferencias", e.efecto + V.porLectura, V.dif, C.gris, 3.5]];
      s += capa(t(1, 1.4), texto(2, yb - 12, "Partes de la diferencia (puntos)", "start", 'class="df-eje"') + linea(sb(0), yb - 4, sb(0), yb + 4 * cada, C.tinta, 1.2));
      const vuelve = guiado && av > 4 ? 1 : 0;
      partes.forEach(([nombre, a, b, color, paso], i) => {
        const y = yb + i * cada, ve = vuelve ? 1 : t(paso, paso + 0.6), h = a + (b - a) * ve;
        s += capa(ve > 0 ? 1 : 0, texto(2, y + 13, nombre) + barra(Math.min(sb(a), sb(h)), y + 1, Math.abs(sb(h) - sb(a)), cada - 6, color, 'rx="3"') + texto(W - 2, y + 13, conSigno(b - a), "end"));
      });
      const y = yb + 3 * cada;
      s += capa(t(1, 1.4), texto(2, y + 13, "Observada", "start", 'font-weight="600"') + barra(Math.min(sb(0), sb(V.dif)), y + 1, Math.abs(sb(V.dif) - sb(0)), cada - 6, C.magenta, 'rx="3"') + texto(W - 2, y + 13, conSigno(V.dif), "end", 'font-weight="600"'));
      return { alto: yb + 4 * cada + 6, svg: s };
    },
    dibujarMil(e, d, W, av) {
      const chico = this.compacto, crece = av === undefined ? 1 : tramo(av, 5, 5.9), x0 = 12, x1 = W - 12, todos = [...d.mil.voluntaria, ...d.mil.azar, e.efecto];
      const min = Math.floor(Math.min(...todos) * 2) / 2, max = Math.ceil(Math.max(...todos) * 2) / 2, sx = escala(min, max, x0, x1), ancho = Math.max(0.1, Math.ceil((max - min) / 40 * 10) / 10), alto = chico ? 96 : 130;
      const cajas = ["voluntaria", "azar"].map((f) => intervalos(d.mil[f], min, max, ancho)), tope = Math.max(...cajas.flat().map((c) => c.cuenta)), ys = [44 + alto, 44 + 2 * alto + (chico ? 34 : 44)];
      let s = "";
      ["Inscripción voluntaria", "Asignación al azar"].forEach((nombre, k) => {
        const f = ["voluntaria", "azar"][k], m = d.mil.medias[f];
        s += texto(2, ys[k] - alto - 4, nombre, "start", 'font-weight="600"') + texto(W - 2, ys[k] - alto - 4, `Promedio: ${num(m, 1)}`, "end");
        s += capa(1, cajas[k].map((c) => { const h = c.cuenta / tope * (alto - 14) * crece; return columna(sx(c.desde) + 0.5, ys[k] - h, sx(ancho) - sx(0) - 1, h, k ? C.azul : C.ocre, 'fill-opacity="0.85"'); }).join("") + linea(x0, ys[k], x1, ys[k], C.tinta, 1));
        s += linea(sx(m), ys[k] - alto + 6, sx(m), ys[k], C.magenta, 2.4);
      });
      s += ys.map((y) => linea(sx(e.efecto), y - alto + 4, sx(e.efecto), y, C.tinta, 1.8, 'stroke-dasharray="5 4"')).join("") + texto(Math.max(70, Math.min(W - 80, sx(e.efecto))), 14, `Efecto de las tutorías: ${num(e.efecto, 1)}`, sx(e.efecto) < 90 ? "start" : "middle", 'font-weight="600"');
      s += ejeX(sx, ys[1], W < 316 ? "Diferencia en cada estudio (puntos)" : "Diferencia entre los grupos en cada estudio (puntos)");
      return { alto: ys[1] + 48, svg: s };
    },
    leyenda: (e) => (e.ver === "mil" ? [[C.magenta, "Promedio de los 1000 estudios", "solid"], [C.tinta, "Efecto de las tutorías", "dashed"]] : [[C.ocre, "Lee a diario"], [C.azul, "No lee a diario"], [C.magenta, "Promedio del grupo", "solid"]]),
    cifras: (e, d) => (e.ver === "mil" ? [["Efecto de las tutorías", num(e.efecto, 1)], ["Promedio, voluntaria", num(d.mil.medias.voluntaria, 1)], ["Promedio, al azar", num(d.mil.medias.azar, 1)]]
      : [["Diferencia observada", num(d.visto.dif, 1), C.magenta], ["Efecto de las tutorías", num(e.efecto, 1), C.verde]]),
    lectura(e, d) {
      if (e.ver === "mil") {
        const sesgo = d.mil.medias.voluntaria - e.efecto;
        return `Con asignación al azar, las diferencias se reparten a ambos lados del efecto real y su promedio coincide con él. ${sesgo > 0.15 ? `Con inscripción voluntaria, la diferencia es en promedio ${enP(sesgo)} mayor que el efecto real, también con más estudiantes.` : "Aquí también ocurre con la inscripción voluntaria, porque la lectura no influye en la nota o no influye en quién se inscribe."}`;
      }
      const V = d.visto, l = V.porLectura;
      if (Math.abs(l) < 0.05) return `La lectura no aporta a la diferencia: ${e.lectura ? "los dos grupos tienen la misma cantidad de lectores" : "en esta población no influye en la nota"}. La distancia con el efecto real se debe a otras diferencias entre los estudiantes.`;
      return e.forma === "voluntaria" ? Math.abs(V.dif) < 0.05 ? "En este estudio los dos grupos tienen el mismo promedio, aunque en el programa hay más lectores. En un estudio real no se sabría cuántos hay en cada grupo." : `La diferencia es de ${enP(V.dif)}. La lectura aporta ${num(l, 1)}, porque en el programa hay más lectores. En un estudio real solo se conocería la diferencia total, y se podría atribuir por error a las tutorías.`
        : `La asignación al azar no forma grupos idénticos. En este estudio la lectura aporta ${conSigno(l)} a la diferencia. Esa parte cambia de signo de un estudio a otro y se reduce al aumentar la cantidad de estudiantes.`;
    },
    codigo: (e) => `estudiantes = tibble(\n  lee = rep(c(1, 0), each = ${e.n / 2}),\n  # Inscripción voluntaria: se inscribe el ${num(100 * e.inscribe)} % de quienes leen a diario\n  voluntaria = c(sample(rep(c(1, 0), c(${Math.round(e.inscribe * e.n / 2)}, ${e.n / 2 - Math.round(e.inscribe * e.n / 2)}))),\n                 sample(rep(c(1, 0), c(${e.n / 2 - Math.round(e.inscribe * e.n / 2)}, ${Math.round(e.inscribe * e.n / 2)})))),\n  # Asignación al azar: cualquiera puede quedar en cualquier grupo\n  azar = sample(rep(c(1, 0), each = ${e.n / 2})),\n  base = ${NOTA_BASE} + ${e.lectura} * lee + rnorm(${e.n}, sd = ${DE_NOTA})\n)\n\n# Diferencia entre los grupos. El efecto real es ${e.efecto}\nestudiantes %>%\n  summarise(\n    voluntaria = mean((base + ${e.efecto})[voluntaria == 1]) - mean(base[voluntaria == 0]),\n    azar = mean((base + ${e.efecto})[azar == 1]) - mean(base[azar == 0])\n  )`,
    pie: "Los datos son simulados. En un estudio real no se conoce el efecto del programa.",
  };

  // Vectores: operaciones y selección de elementos -----------------------------------------------------------------
  const VECTOR = [2, 4, 6, 3, 9, 12], OTRO = [1, 2, 3, 4, 14, 7], enR = (v) => (v === null ? "NA" : v === true ? "TRUE" : v === false ? "FALSE" : String(Number(Number(v).toFixed(2))));
  const COMPARA = { ">": (a, b) => a > b, ">=": (a, b) => a >= b, "<": (a, b) => a < b, "<=": (a, b) => a <= b, "==": (a, b) => a === b, "!=": (a, b) => a !== b };
  const sinSignos = (q) => q.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  // Medidas de una fila de seis celdas
  const medidas = (W, chico) => { const aire = chico ? 5 : 6, w = Math.min(104, (W - 2 - 5 * aire) / 6), h = chico ? 31 : 42; return { aire, w, h, x: (i) => 1 + i * (w + aire), paso: chico ? 60 : 82 }; };
  const rotuloR = (x, y, q, chico) => `<text x="${P(x)}" y="${P(y)}" class="df-mono" style="font-size:${chico ? 12.5 : 15}px" font-weight="600">${sinSignos(q)}</text>`;
  function celdaR(x, y, m, v, { fondo = "#fff", fuerza = 1, borde = C.suave, op = 1, corte = false } = {}) {
    // Solo llevan línea las celdas blancas, las repetidas y los valores NA
    const linea = v === null ? C.magenta : corte || fondo === "#fff" ? borde : "none";
    const letra = v === null || typeof v === "boolean" ? (m.h < 35 ? 12 : 14) : m.h < 35 ? 15 : 19, color = v === null ? C.magenta : C.tinta;
    return capa(op, barra(x, y, m.w, m.h, fondo, `fill-opacity="${fuerza}" stroke="${linea}" stroke-width="1.4" ${v === null || corte ? 'stroke-dasharray="4 3"' : ""} rx="${m.h < 35 ? 9 : 13}"`) + texto(x + m.w / 2, y + m.h / 2 + letra * 0.35, enR(v), "middle", `style="fill:${color};stroke-width:0;font-size:${letra}px;font-weight:600"`));
  }
  const tonoLogico = (v) => (v === true ? { fondo: C.verde, fuerza: 0.32, borde: C.verde } : v === false ? { fondo: C.gris, fuerza: 0.18, borde: C.gris } : {});

  const OPERA = { "+": ["Suma", (a, b) => a + b], "*": ["Producto", (a, b) => a * b], ">": ["Mayor que", (a, b) => a > b] };
  const RESUME = { sum: (v) => v.reduce((s, q) => s + Number(q), 0), mean: (v) => E.media(v.map(Number)), max: (v) => Math.max(...v.map(Number)) };
  const segundoR = (e) => (e.con === "numero" ? String(e.k) : e.con === "vector" ? "otro_vector" : "c(1, 10)");

  SIMS["operaciones-vectores"] = {
    estado: { op: "+", con: "numero", k: 1, resumen: "sum" },
    controles: [
      { tipo: "opciones", k: "op", grupo: "Operación", nombre: "Operador", ops: Object.entries(OPERA).map(([k, v]) => [k, v[0]]) },
      { tipo: "opciones", k: "con", nombre: "Segundo elemento", ops: [["numero", "Un número"], ["vector", "Vector de 6"], ["corto", "Vector de 2"]] },
      { tipo: "rango", k: "k", si: (e) => e.con === "numero", nombre: "Número", min: 1, max: 10, paso: 1, fmt: num },
      { tipo: "opciones", k: "resumen", grupo: "Función", nombre: "Resumen del resultado", ops: Object.keys(RESUME).map((k) => [k, `${k}()`]) },
    ],
    calcular(e) {
      const b = VECTOR.map((_, i) => (e.con === "numero" ? e.k : e.con === "vector" ? OTRO[i] : [1, 10][i % 2])), r = VECTOR.map((v, i) => OPERA[e.op][1](v, b[i]));
      return { b, r, resumen: RESUME[e.resumen](r) };
    },
    preparar(e, av) {
      const k = Math.max(1, Math.ceil(av - 0.001));
      return { ...e, k: k >= 4 ? 3 : 1, op: k >= 4 ? ">" : "+", con: k === 2 ? "vector" : k === 3 ? "corto" : "numero", resumen: "sum" };
    },
    pasos: [
      { titulo: "Un número", texto: "R suma 1 a cada elemento del vector. La operación se escribe una vez y se aplica a todo el vector." },
      { titulo: "Otro vector", texto: "Con dos vectores del mismo tamaño, R suma los elementos que están en la misma posición: el primero con el primero, el segundo con el segundo." },
      { titulo: "Un vector más corto", texto: "Si el segundo vector tiene solo dos elementos, R los repite hasta completar seis. En este caso no muestra ninguna advertencia, por lo que conviene revisar el tamaño de los vectores antes de operar." },
      { titulo: "Una comparación", texto: "La comparación también se hace elemento por elemento. El resultado es un vector lógico, con <code>TRUE</code> donde la condición se cumple." },
      { titulo: "Conteo de casos", texto: (e, d) => `Para R, <code>TRUE</code> vale 1 y <code>FALSE</code> vale 0. Por eso <code>sum()</code> cuenta cuántos elementos son mayores que ${e.k}: son ${d.resumen}.` },
    ],
    dibujar(e, d, W, av) {
      const chico = this.compacto, m = medidas(W, chico), guiado = av !== undefined, k = guiado ? Math.max(1, Math.ceil(av - 0.001)) : 0, y = (i) => 22 + i * (m.paso + (chico ? 6 : 8)), medio = (i) => m.x(i) + m.w / 2;
      // Cada resultado aparece después de su par de elementos
      const sale = (i) => (guiado && k <= 4 ? tramo(av - k + 1, 0.2 + i * 0.1, 0.35 + i * 0.1) : 1), propio = (i) => (e.con === "vector" ? true : e.con === "corto" ? i < 2 : i === 0);
      let s = rotuloR(0, 13, "mi_vector", chico) + rotuloR(0, y(1) - 9, `${e.op} ${segundoR(e)}`, chico) + rotuloR(0, y(2) - 9, `mi_vector ${e.op} ${segundoR(e)}`, chico);
      VECTOR.forEach((v, i) => {
        s += celdaR(m.x(i), y(0), m, v, { fondo: C.azul, fuerza: 0.28, borde: C.azul });
        // Los elementos que R repite van con borde punteado
        s += celdaR(m.x(i), y(1), m, d.b[i], { fondo: C.ocre, fuerza: propio(i) ? 0.3 : 0.1, borde: C.ocre, corte: !propio(i) });
        const q = d.r[i];
        s += capa(sale(i), celdaR(m.x(i), y(2), m, q, typeof q === "boolean" ? tonoLogico(q) : { fondo: C.magenta, fuerza: 0.16, borde: C.magenta }));
      });
      const ys = y(2) + m.h + 12, yt = ys + (chico ? 34 : 42), ver = guiado ? (k === 5 ? tramo(av, 4.1, 4.6) : 0) : 1, x1 = m.x(5) + m.w, centro = x1 / 2;
      s += capa(ver, `<path d="M4 ${P(ys)}v6H${P(x1 - 4)}v-6M${P(centro)} ${P(ys + 6)}v8" fill="none" stroke="${C.tinta2}" stroke-width="1.4"/>` + (typeof d.r[0] === "boolean" ? d.r.map((q, i) => texto(medio(i), ys + 1, q ? "1" : "0", "middle", 'style="font-size:12px"')).join("") : "") +
        `<text x="${P(centro)}" y="${P(yt)}" text-anchor="middle" class="df-mono" style="font-size:${chico ? 12.5 : 15}px" font-weight="600">${sinSignos(`${e.resumen}(mi_vector ${e.op} ${segundoR(e)})`)} = ${enR(d.resumen)}</text>`);
      return { alto: yt + 14, svg: s };
    },
    cifras: (e, d) => [["Elementos del resultado", num(d.r.length)], [e.op === ">" ? "Elementos con TRUE" : "Tipo de resultado", e.op === ">" ? num(d.r.filter(Boolean).length) : "Numérico"], [`${e.resumen}()`, num(d.resumen, Number.isInteger(d.resumen) ? 0 : 2)]],
    lectura(e, d) {
      const n = d.r.filter(Boolean).length;
      if (e.op === ">") {
        const que = e.resumen === "sum" ? `<code>sum()</code> cuenta los <code>TRUE</code>: son ${n}.` : e.resumen === "mean" ? `<code>mean()</code> da la proporción de <code>TRUE</code>: ${num(d.resumen, 2)}, el ${pct(d.resumen)} de los elementos.` : `<code>max()</code> da ${num(d.resumen)}, así que ${n ? "al menos un elemento cumple" : "ningún elemento cumple"} la condición.`;
        return `La comparación devuelve un <code>TRUE</code> o un <code>FALSE</code> por elemento. ${que}`;
      }
      if (e.con === "corto") return "R repite los valores 1 y 10 hasta completar seis elementos y no lo advierte. Solo muestra una advertencia si el vector más corto no cabe un número exacto de veces en el otro.";
      return e.con === "numero" ? `El número ${e.k} se usa con cada uno de los seis elementos.` : "Cada elemento se combina con el que está en la misma posición del otro vector.";
    },
    codigo: (e) => `mi_vector = c(2, 4, 6, 3, 9, 12)\n${e.con === "vector" ? "otro_vector = c(1, 2, 3, 4, 14, 7)\n" : ""}\nresultado = mi_vector ${e.op} ${segundoR(e)}\nresultado\n\n${e.resumen}(resultado)`,
    pie: "Los dos vectores de seis elementos son los del capítulo 2.",
  };

  const LUGARES = { tres: ["3", [2]], salto: ["c(1, 4)", [0, 3]], rango: ["2:5", [1, 2, 3, 4]], menos: ["-1", [1, 2, 3, 4, 5]] };
  const LOGICO = { y: "&", o: "|" };
  SIMS["seleccion-vectores"] = {
    estado: { modo: "condicion", pos: "rango", op1: ">", v1: 5, union: "no", op2: "<", v2: 10, falta: false },
    controles: [
      { tipo: "opciones", k: "modo", grupo: "Selección", nombre: "Forma de elegir", ops: [["posicion", "Por posición"], ["condicion", "Por condición"]] },
      { tipo: "opciones", k: "pos", si: (e) => e.modo === "posicion", nombre: "Posiciones", ops: Object.entries(LUGARES).map(([k, v]) => [k, v[0]]) },
      { tipo: "lista", k: "op1", si: (e) => e.modo === "condicion", nombre: "Operador", grupos: [[null, Object.keys(COMPARA).map((k) => [k, sinSignos(k)])]] },
      { tipo: "rango", k: "v1", si: (e) => e.modo === "condicion", nombre: "Valor", min: 1, max: 13, paso: 1, fmt: num },
      { tipo: "opciones", k: "union", grupo: "Segunda condición", si: (e) => e.modo === "condicion", nombre: "Operador lógico", ops: [["no", "Ninguno"], ["y", "&amp; (y)"], ["o", "| (o)"]] },
      { tipo: "lista", k: "op2", si: (e) => e.modo === "condicion" && e.union !== "no", nombre: "Segundo operador", grupos: [[null, Object.keys(COMPARA).map((k) => [k, sinSignos(k)])]] },
      { tipo: "rango", k: "v2", si: (e) => e.modo === "condicion" && e.union !== "no", nombre: "Segundo valor", min: 1, max: 13, paso: 1, fmt: num },
      { tipo: "interruptor", k: "falta", grupo: "Datos", nombre: "Reemplazar el 6 por NA" },
    ],
    calcular(e) {
      const v = VECTOR.map((q, i) => (e.falta && i === 2 ? null : q));
      if (e.modo === "posicion") { const elige = LUGARES[e.pos][1]; return { v, filas: [], elige, valores: elige.map((i) => v[i]), dentro: LUGARES[e.pos][0] }; }
      const prueba = (op, w) => v.map((q) => (q === null ? null : COMPARA[op](q, w))), uno = prueba(e.op1, e.v1), a = `mi_vector ${e.op1} ${e.v1}`, filas = [[a, uno]];
      let dentro = a;
      if (e.union !== "no") {
        const dos = prueba(e.op2, e.v2), b = `mi_vector ${e.op2} ${e.v2}`;
        dentro = `${a} ${LOGICO[e.union]} ${b}`;
        filas.push([b, dos], [`${e.op1} ${e.v1} ${LOGICO[e.union]} ${e.op2} ${e.v2}`, uno.map((q, i) => (q === null ? null : e.union === "y" ? q && dos[i] : q || dos[i]))]);
      }
      const fin = filas[filas.length - 1][1], elige = fin.flatMap((q, i) => (q === false ? [] : [i]));
      return { v, filas, elige, valores: elige.map((i) => v[i]), dentro };
    },
    preparar(e, av) {
      const base = { modo: "condicion", pos: "rango", op1: ">", v1: 5, union: "no", op2: "<", v2: 10, falta: false }, k = Math.max(1, Math.ceil(av - 0.001));
      return { ...base, ...[{}, { modo: "posicion" }, {}, {}, { union: "y" }, { union: "o", op1: "<", op2: ">" }, { falta: true }][k] };
    },
    pasos: [
      { titulo: "Selección por posición", texto: "Entre corchetes se escriben las posiciones. <code>2:5</code> elige desde el segundo hasta el quinto elemento. En R, la primera posición es 1." },
      { titulo: "Una condición", texto: "<code>mi_vector > 5</code> devuelve un <code>TRUE</code> o un <code>FALSE</code> por cada elemento. Todavía no selecciona ningún valor." },
      { titulo: "Selección", texto: "Al escribir la condición entre corchetes, R conserva los elementos que tienen <code>TRUE</code>: 6, 9 y 12." },
      { titulo: "Dos condiciones con &", texto: "Con <code>&</code>, un elemento queda solo si cumple las dos condiciones. El 12 es mayor que 5, pero no es menor que 10." },
      { titulo: "Dos condiciones con |", texto: "Con <code>|</code>, un elemento queda si cumple al menos una de las dos. Quedan los menores que 5 y los mayores que 10." },
      { titulo: "Un dato faltante", texto: "Si falta un valor, no se puede determinar si cumple la condición y el resultado es <code>NA</code>. Ese <code>NA</code> aparece también entre los elementos seleccionados y puede afectar los cálculos siguientes." },
    ],
    dibujar(e, d, W, av) {
      const chico = this.compacto, m = medidas(W, chico), guiado = av !== undefined, k = guiado ? Math.max(1, Math.ceil(av - 0.001)) : 0, t = (a, b) => (guiado ? tramo(av - k + 1, a, b) : 1), sub = chico ? 14 : 18, y = (i) => 22 + i * m.paso + (i ? sub : 0), n = d.filas.length;
      const eligeCelda = (i) => d.elige.includes(i), nueva = k === 3 ? 1 : t(0, 0.4), ver = k === 2 ? 0 : t(0.45, 0.9), medio = (i) => m.x(i) + m.w / 2;
      let s = rotuloR(0, 13, "mi_vector", chico);
      d.v.forEach((v, i) => { s += celdaR(m.x(i), y(0), m, v, eligeCelda(i) && (k !== 2) ? { fondo: C.azul, fuerza: 0.32, borde: C.azul } : {}) + texto(medio(i), y(0) + m.h + (chico ? 13 : 16), `[${i + 1}]`, "middle", 'class="df-eje"'); });
      for (let f = 0; f < 3; f++) {
        const [nombre, valores] = d.filas[f] || ["", VECTOR.map(() => false)], yf = y(Math.min(f, Math.max(0, n - 1)) + 1);
        s += capa(f < n ? nueva : 0, rotuloR(0, yf - 9, nombre, chico) + valores.map((v, i) => celdaR(m.x(i), yf, m, v, tonoLogico(v))).join(""));
      }
      // Los elementos elegidos bajan y se juntan en el resultado
      const de = y(n) + m.h + (n ? 0 : sub + 2), hasta = y(n + 1) + (chico ? 14 : 18), yr = mezcla(de + 6, hasta, ver);
      VECTOR.forEach((_, i) => {
        const j = d.elige.indexOf(i), x = m.x(j < 0 ? i : mezcla(i, j, ver)), si = j >= 0 ? 1 : 0, x0 = medio(i), x2 = x + m.w / 2, my = (de + hasta) / 2;
        s += capa(si * (ver > 0 ? 1 : 0), `<path d="M${P(x0)} ${P(de + 2)}C${P(x0)} ${P(my)} ${P(x2)} ${P(my - 8)} ${P(x2)} ${P(yr - 2)}" fill="none" stroke="${d.v[i] === null ? C.magenta : C.azul}" stroke-width="1.8" stroke-opacity="0.65"/>` + celdaR(x, yr, m, d.v[i], { fondo: C.azul, fuerza: 0.32, borde: C.azul }));
      });
      // Dos condiciones no entran en una línea en un teléfono pequeño
      const orden = `mi_vector[${d.dentro}]`, partes = W < 325 && orden.length * 7.3 > W ? orden.split(/(?<=[&|]) /) : [orden];
      s += capa(ver, partes.map((q, i) => rotuloR(i ? 14 : 0, hasta + m.h + (chico ? 18 : 22) + i * 15, q, chico)).join("") + (d.elige.length ? "" : texto(0, hasta + m.h / 2 + 5, "Ningún elemento cumple la condición")));
      return { alto: hasta + m.h + (chico ? (W < 325 ? 43 : 28) : 34), svg: s };
    },
    cifras: (e, d) => [["Elementos elegidos", `${d.elige.length} de 6`], ["Valores NA elegidos", num(d.valores.filter((v) => v === null).length)]],
    lectura(e, d) {
      const v = d.valores.map(enR), lista = v.length > 1 ? `${v.slice(0, -1).join(", ")} y ${v[v.length - 1]}` : v[0];
      if (!v.length) return "Ningún elemento cumple la condición. R devuelve un vector vacío: <code>numeric(0)</code>.";
      if (e.modo === "posicion") return e.pos === "menos" ? `El signo menos retira la primera posición y conserva las demás: ${lista}.` : `${v.length === 1 ? "Se elige el elemento" : "Se eligen los elementos"} por su lugar en el vector: ${lista}.`;
      if (e.falta) return `El resultado es ${lista}. El <code>NA</code> no cumple la condición ni la incumple, así que R lo conserva como un dato desconocido. Con <code>which()</code> quedan solo los elementos que la cumplen.`;
      return `${["", "Un elemento tiene", "Dos elementos tienen", "Tres elementos tienen", "Cuatro elementos tienen", "Cinco elementos tienen", "Los seis elementos tienen"][v.length]} <code>TRUE</code>${e.union === "no" ? "" : e.union === "y" ? " en las dos condiciones" : " en al menos una condición"}: ${lista}.`;
    },
    codigo: (e, d) => `mi_vector = c(${d.v.map(enR).join(", ")})\n\n${e.modo === "posicion" ? "" : `# Un valor lógico por cada elemento\n${d.dentro}\n\n`}# Elementos seleccionados\nmi_vector[${d.dentro}]${e.falta && e.modo !== "posicion" ? `\n\n# Sin los valores NA\nmi_vector[which(${d.dentro})]` : ""}`,
    pie: "El vector es el del capítulo 2.",
  };

  // Texto, código y letra dentro de un círculo para las imágenes fijas que ocupan todo el ancho
  const FIJA = {
    t: (x, y, q, extra = "") => `<text x="${P(x)}" y="${P(y)}" ${extra} style="font-size:13px;stroke-width:0">${q}</text>`,
    mono: (x, y, q, peso = 600) => `<text x="${P(x)}" y="${P(y)}" class="df-mono" style="font-size:12.5px" font-weight="${peso}">${q}</text>`,
    marca: (x, y, q) => punto(x, y, 8.5, C.tinta) + `<text x="${P(x)}" y="${P(y + 4.2)}" class="df-claro" text-anchor="middle" style="font-size:11.5px">${q}</text>`,
  };

  // Funciones de dplyr -----------------------------------------------------------------------
  const FILTROS = {
    vida50: ["lifeExp > 50", (p) => p[2] > 50], vida70: ["lifeExp > 70", (p) => p[2] > 70],
    africa: ['continent != "Africa"', (p) => p[1] !== "Africa"],
  };
  const RESUMENES = {
    media: ["Media", "media", "mean(lifeExp)", (g) => E.media(g.map((p) => p[2])), 1],
    maximo: ["Máximo", "maximo", "max(lifeExp)", (g) => Math.max(...g.map((p) => p[2])), 1],
    conteo: ["Conteo", "paises", "n()", (g) => g.length, 0],
  };
  const TONO = { Africa: C.ocre, Americas: C.magenta, Asia: C.azul, Europe: C.verde };
  const lineasDplyr = (e) => {
    const [, col, fun] = RESUMENES[e.resumen];
    return ["paises", `filter(${FILTROS[e.filtro][0]})`, "mutate(pib_miles = gdpPercap / 1000)", "select(-gdpPercap)", "group_by(continent)",
      `summarise(${col} = ${fun})`, `arrange(${e.orden === "desc" ? `desc(${col})` : col})`];
  };
  // Efecto de cada función sobre la tabla. La posición 0 es la tabla inicial.
  const efectoDplyr = (d, k) => {
    const [, col, fun] = d.res, primero = d.ordenados[0];
    return ["La tabla tiene nueve países de gapminder en 2007. Cada función recibe la tabla que dejó la anterior.",
      `<code>filter()</code> conserva las filas que cumplen la condición y retira ${plural(9 - d.filas.length, "país", "países")}.`,
      "<code>mutate()</code> agrega una columna calculada a partir de otra. Las filas no cambian.",
      "<code>select()</code> elige columnas. El signo menos retira <code>gdpPercap</code>.",
      `<code>group_by()</code> indica a qué grupo pertenece cada fila y no modifica los valores. Aquí hay ${d.grupos.length} grupos.`,
      `<code>summarise()</code> reduce cada grupo a una fila con <code>${fun}</code>. Las columnas que no son el grupo ni el resumen desaparecen.`,
      `<code>arrange()</code> ordena las filas por <code>${col}</code>. La primera es ${primero.g}.`][k];
  };
  SIMS["verbos-dplyr"] = {
    anchoMinimo: 326,
    miniatura: { av: 4, soloTabla: true },
    estado: { av: 0, filtro: "vida50", resumen: "media", orden: "desc" },
    controles: [
      { tipo: "rango", k: "av", nombre: "Funciones aplicadas", min: 0, max: 6, paso: 1, fmt: (v) => `${num(Math.round(v))} de 6` },
      { tipo: "lista", k: "filtro", grupo: "Opciones de las funciones", nombre: "Condición de filter()", grupos: [[null, Object.entries(FILTROS).map(([k, v]) => [k, v[0].replaceAll('"', "&quot;")])]] },
      { tipo: "opciones", k: "resumen", nombre: "Resumen de summarise()", ops: Object.entries(RESUMENES).map(([k, v]) => [k, v[0]]) },
      { tipo: "opciones", k: "orden", nombre: "Orden de arrange()", ops: [["asc", "Ascendente"], ["desc", "Descendente"]] },
    ],
    // Al cambiar una opción, la tabla avanza hasta su función para que se vea el efecto
    alCambiar(e, k) { e.av = Math.max(e.av, { filtro: 1, resumen: 5, orden: 6 }[k] || 0); },
    preparar: (e, av) => ({ ...e, av }),
    pasos: ["Filtro de filas", "Columna nueva", "Selección de columnas", "Grupos", "Resumen por grupo", "Orden de las filas"].map((titulo, i) =>
      ({ titulo, texto: (e, d) => (i ? "" : `${efectoDplyr(d, 0)} `) + efectoDplyr(d, i + 1) })),
    calcular(e) {
      const filas = D.paises.filter(FILTROS[e.filtro][1]), res = RESUMENES[e.resumen];
      const grupos = [...new Set(filas.map((p) => p[1]))].sort().map((g) => ({ g, valor: res[3](filas.filter((p) => p[1] === g)) }));
      const ordenados = [...grupos].sort((a, b) => (e.orden === "desc" ? b.valor - a.valor : a.valor - b.valor));
      return { filas, grupos, ordenados, res };
    },
    // En la imagen fija, primero las funciones que cambian filas y columnas y después las que resumen.
    // Cada una lleva una letra que se repite en el lugar de la tabla que cambia
    apilada(e, d, W) {
      const { t, mono, marca } = FIJA, angosta = W < 500, h = 22, resumen = e.av > 3, lineas = lineasDplyr(e);
      const [desde, letras, notas] = resumen ? [4, "DEF", ["Agrupa las filas por continente", "Reduce cada continente a una fila", "Ordena de mayor a menor media"]] : [1, "ABC", ["Retira a Nigeria, con 46.9 años", "Agrega la columna pib_miles", "Retira la columna gdpPercap"]];
      let s = resumen ? "" : mono(0, 11, "paises %&gt;%"), y = resumen ? 14 : 32;
      letras.split("").forEach((q, i) => {
        const k = desde + i;
        s += marca(9, y - 4, q) + mono(25, y, lineas[k].replaceAll(">", "&gt;") + (k < 6 ? " %&gt;%" : ""), 500) + t(angosta ? 25 : W - 266, y + (angosta ? 18 : 0), notas[i]);
        y += angosta ? 42 : 22;
      });
      // Tabla con el color de cada continente
      const COL = { country: 68, continent: 78, lifeExp: 54, gdpPercap: 66, pib_miles: 66, media: 54 }, base = ["country", "continent", "lifeExp"];
      const tabla = (x, y, cols, filas, colorea) => {
        const w = cols.reduce((a, c) => a + COL[c], 0), der = (c) => c !== "country" && c !== "continent";
        const celda = (c, i) => { const a = x + cols.slice(0, i).reduce((q, n) => q + COL[n], 0); return der(c) ? [a + COL[c] - 6, "end"] : [a + 6, "start"]; };
        return barra(x, y, w, h, C.tinta, 'rx="5"') + cols.map((c, i) => { const [a, b] = celda(c, i); return `<text x="${P(a)}" y="${P(y + 16)}" text-anchor="${b}" class="df-claro" style="font-size:11.5px">${c}</text>`; }).join("") +
          filas.map((p, k) => { const b = y + h + 3 + k * h; return (colorea ? barra(x, b + 1, w, h - 2, TONO[p.continent], 'fill-opacity="0.22" rx="4"') : linea(x, b + h, x + w, b + h, C.suave)) + cols.map((c, i) => { const [a, q] = celda(c, i); return t(a, b + 16, p[c], `text-anchor="${q}"${c === "media" ? ' font-weight="600"' : ""}`); }).join(""); }).join("");
      };
      const dato = (p) => ({ country: p[0], continent: p[1], lifeExp: num(p[2], 1), gdpPercap: num(p[3]), pib_miles: num(p[3] / 1000, 1) });
      const w = 266, y1 = y + 16, fila = (y0, k) => y0 + 10 + h + 3 + k * h + h / 2, cuenta = (x, y, filas, columnas) => t(x, y, `${filas} filas y ${columnas} columnas`, 'font-weight="600"');
      const izquierda = resumen ? d.filas : D.paises, x2 = resumen ? (angosta ? 0 : 346) : angosta ? 0 : W - w;
      const y2 = angosta ? y1 + 10 + h + 3 + izquierda.length * h + 58 : y1, une = (a, b, k, j, tono) => {
        const p = fila(y1, k), q = fila(y2, j), m = (a + b) / 2;
        return `<path d="M${P(a)} ${P(p)}C${P(m)} ${P(p)} ${P(m)} ${P(q)} ${P(b)} ${P(q)}" fill="none" stroke="${tono}" stroke-width="1.8"/>` + punto(a, p, 2.6, tono) + punto(b, q, 2.6, tono);
      };
      s += (resumen ? t(0, y1, "Tabla después de select()", 'font-weight="600"') : mono(0, y1, "paises")) + tabla(0, y1 + 10, [...base, resumen ? "pib_miles" : "gdpPercap"], izquierda.map(dato), resumen);
      s += t(x2, y2, resumen ? "Tabla final" : "Tabla después de select()", 'font-weight="600"') + cuenta(0, y1 + 10 + h + 3 + izquierda.length * h + 20, izquierda.length, 4);
      if (!resumen) {
        s += tabla(x2, y2 + 10, [...base, "pib_miles"], d.filas.map(dato)) + cuenta(x2, y2 + 10 + h + 3 + d.filas.length * h + 20, d.filas.length, 4);
        if (!angosta) D.paises.forEach((p, k) => { const j = d.filas.indexOf(p); if (j >= 0) s += une(w + 5, x2 - 5, k, j, C.gris); });
        D.paises.forEach((p, k) => { if (!d.filas.includes(p)) s += `<rect x="1" y="${P(fila(y1, k) - h / 2 + 1.5)}" width="${w - 2}" height="${h - 3}" fill="none" rx="4" stroke="${C.magenta}" stroke-width="1.3" stroke-dasharray="4 3"/>` + marca(w + 15, fila(y1, k), "A"); });
        s += marca(w - 14, y1 - 4, "C") + marca(x2 + w - 14, y2 - 4, "B");
        return { alto: Math.max(y1 + 10 + h + 3 + 9 * h + 20, y2 + 10 + h + 3 + d.filas.length * h + 20) + 8, svg: s };
      }
      // Cada media con los valores de los que sale
      s += tabla(x2, y2 + 10, ["continent", "media"], d.ordenados.map((g) => ({ continent: g.g, media: num(g.valor, 1) })), true) + t(x2 + 148, y2 + 26, "Cálculo de la media", 'font-weight="600"') + cuenta(x2, y2 + 10 + h + 3 + 4 * h + 20, 4, 2);
      d.ordenados.forEach((g, j) => {
        const v = d.filas.filter((p) => p[1] === g.g).map((p) => num(p[2], 1));
        s += t(x2 + 148, fila(y2, j) + 4.5, v.length > 1 ? `(${v.join(" + ")}) / ${v.length}` : `${v[0]}, un solo país`);
        if (!angosta) d.filas.forEach((p, k) => { if (p[1] === g.g) s += une(w + 5, x2 - 5, k, j, TONO[g.g]); });
      });
      return { alto: Math.max(y1 + 10 + h + 3 + d.filas.length * h + 20, y2 + 10 + h + 3 + 4 * h + 20) + 8, svg: s };
    },
    dibujar(e, d, W, av) {
      const lineas = lineasDplyr(e), lado = W >= 690, hoy = av === undefined ? Math.round(e.av) : Math.min(6, Math.ceil(av - 0.001)), chico = this.compacto, alto1 = chico ? 17 : 21, letra = P(Math.min(12, (W - 24) / 25));
      let s = "";
      // Código, con la función que se está aplicando
      if (!e.soloTabla) lineas.forEach((t, i) => {
        const y = (chico ? 14 : 18) + i * alto1, op = i <= hoy ? 1 : 0.35;
        if (i === hoy) s += barra(0, y - (chico ? 12.5 : 14.5), lado ? 334 : W, alto1, C.suave, 'rx="4"');
        s += `<text x="${i ? 22 : 6}" y="${y}" class="df-mono" style="font-size:${letra}px" opacity="${op}" ${i === hoy ? 'font-weight="600"' : ""}>${t.replaceAll("<", "&lt;")}${i < 6 ? " %&gt;%" : ""}</text>`;
      });
      const x0 = lado ? 344 : 0, y0 = lado || e.soloTabla ? 0 : (chico ? 10 : 20) + 7 * alto1, ancho = W - x0, hf = chico ? 22 : 27, ht = hf / 2 + 4.5;
      // Estado de la tabla en el paso k: lugar y opacidad de cada columna y cada fila
      const COLS = ["country", "continent", "lifeExp", "gdpPercap", "pib_miles", d.res[1]];
      const PESO = [1.02, 1.02, 0.85, 1.12, 1, 1];
      const visibles = [[0, 1, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3, 4], [0, 1, 2, 4], [0, 1, 2, 4], [1, 5], [1, 5]];
      const columna = (k, c) => {
        // Las columnas con nombres largos son más anchas
        const v = visibles[k], pesos = v.map((q) => PESO[q]), uno = Math.min(ancho / pesos.reduce((a, b) => a + b, 0), 120), i = v.indexOf(c);
        return { x: v.reduce((x, q, j) => (q < c ? x + pesos[j] * uno : x), 0), w: PESO[c] * uno, op: i >= 0 ? 1 : 0 };
      };
      const lugar = (k, p) => {
        const dentro = d.filas.includes(p);
        if (k === 0) return { fila: D.paises.indexOf(p), op: 1 };
        if (k <= 4) return { fila: dentro ? d.filas.indexOf(p) : D.paises.indexOf(p), op: dentro ? 1 : 0 };
        return { fila: Math.max(0, d.grupos.findIndex((g) => g.g === p[1])), op: 0 };
      };
      const k0 = Math.floor(e.av), k1 = Math.min(6, k0 + 1), t = e.av - k0;
      const mover = tramo(t, 0.35, 1), salir = tramo(t, 0, 0.45), entrar = tramo(t, 0.55, 1);
      const col = (c) => {
        const a = columna(k0, c), b = columna(k1, c);
        const op = a.op === b.op ? a.op : a.op ? 1 - salir : entrar;
        return { x: x0 + (a.op ? (b.op ? mezcla(a.x, b.x, mover) : a.x) : b.x), w: mezcla(a.w, b.w, mover), op };
      };
      const cols = COLS.map((_, c) => col(c));
      const celda = (c, y, t, extra = "") => (cols[c].op <= 0 ? "" : capa(cols[c].op, texto(cols[c].x + (c > 1 ? cols[c].w - 8 : 6), y + ht - 1, t, c > 1 ? "end" : "start", extra)));
      s += barra(x0, y0, ancho, hf, C.tinta, 'rx="4"');
      COLS.forEach((n, c) => { if (cols[c].op > 0) s += capa(cols[c].op, `<text x="${P(cols[c].x + (c > 1 ? cols[c].w - 8 : 6))}" y="${y0 + ht}" text-anchor="${c > 1 ? "end" : "start"}" class="df-claro">${n}</text>`); });
      const tono = e.av <= 3 ? 0 : tramo(e.av, 3, 4) * 0.22;
      for (const p of D.paises) {
        const a = lugar(k0, p), b = lugar(k1, p);
        const fila = mezcla(a.fila, b.op || k1 === 5 ? b.fila : a.fila, mover), op = k1 === 5 && k0 === 4 ? a.op * (1 - tramo(t, 0.6, 1)) : a.op === b.op ? a.op : 1 - salir;
        if (op <= 0) continue;
        const y = y0 + hf + 2 + fila * hf, fuera = k0 === 0 && t > 0 && !b.op;
        s += capa(op, barra(x0, y, ancho, hf - 2, fuera ? C.magenta : TONO[p[1]], `fill-opacity="${fuera ? 0.18 : tono.toFixed(2)}" rx="3"`) +
          celda(0, y, p[0]) + celda(1, y, p[1]) + celda(2, y, num(p[2], 1)) + celda(3, y, num(p[3])) + celda(4, y, num(p[3] / 1000, 1)) + linea(x0, y + hf - 1, x0 + ancho, y + hf - 1, C.suave));
      }
      if (e.av > 4) {
        const op = e.av >= 5 ? 1 : tramo(t, 0.6, 1), t6 = e.av > 5 ? tramo(e.av, 5, 6) : 0;
        d.grupos.forEach((g, i) => {
          const y = y0 + hf + 2 + mezcla(i, d.ordenados.indexOf(g), t6) * hf;
          s += capa(op, barra(x0, y, ancho, hf - 2, TONO[g.g], 'fill-opacity="0.22" rx="3"') + celda(1, y, g.g) + celda(5, y, num(g.valor, d.res[4]), 'font-weight="600"'));
        });
      }
      if (av === undefined && !lado && W > 540 && !e.soloTabla) {
        const arriba = hoy > 3, y = 18 + hoy * alto1;
        s += apunte("la tabla muestra el resultado\nhasta esta línea", [W - 206, arriba ? 18 : 102], [W - 120, y + (arriba ? -14 : 7)], { curva: -0.15 });
      }
      return { alto: Math.max(y0 + hf * 10 + 6, lado ? 170 : 0), svg: s };
    },
    cifras(e, d) {
      const k = Math.round(e.av);
      return [["Filas", num(k === 0 ? 9 : k < 5 ? d.filas.length : d.grupos.length)], ["Columnas", num([4, 4, 5, 4, 4, 2, 2][k])]];
    },
    lectura: (e, d) => efectoDplyr(d, Math.round(e.av)),
    codigo(e) {
      const l = lineasDplyr(e).slice(0, Math.round(e.av) + 1);
      return `paises = read_csv("datos/gapminder.csv") %>%\n  filter(year == 2007,\n         country %in% c("Peru", "India", "Germany", "Nigeria", "Chile",\n                        "Japan", "France", "Kenya", "Brazil")) %>%\n  select(country, continent, lifeExp, gdpPercap)\n\n${l.join(" %>%\n  ")}`;
    },
  };

  // Unión de tablas ------------------------------------------------------------------------------------------------
  const ENCUESTA = [[1, "Ate", 3], [2, "Comas", 4], [3, "Ate", 2], [4, "Lince", 5], [5, "Rímac", 3]];
  const ZONAS = [["Ate", "Este"], ["Ate", "Lima Este"], ["Comas", "Norte"], ["Lince", "Centro"], ["Rimac", "Centro"], ["Surco", "Sur"]];
  const SEGUNDA = { sin: ["Sin repetir", [0, 2, 3, 5]], repetida: ["Ate dos veces", [0, 1, 2, 3, 5]], tilde: ["Sin tilde", [0, 2, 3, 4, 5]] };
  const TONO_DISTRITO = { Ate: C.azul, Comas: C.verde, Lince: C.ocre };
  // Filas del resultado, en el orden de dplyr: [persona, fila de la segunda tabla], con -1 si no hay pareja
  function unir({ fn, tabla }) {
    const zonas = SEGUNDA[tabla][1], filas = [];
    ENCUESTA.forEach(([, distrito], i) => {
      const parejas = zonas.filter((j) => ZONAS[j][0] === distrito);
      if (fn !== "anti") parejas.forEach((j) => filas.push([i, j]));
      if (!parejas.length && fn !== "inner") filas.push([i, -1]);
    });
    if (fn === "full") zonas.filter((j) => !ENCUESTA.some((p) => p[1] === ZONAS[j][0])).forEach((j) => filas.push([-1, j]));
    return filas;
  }
  const PAREJAS = ENCUESTA.flatMap((p, i) => ZONAS.flatMap((z, j) => (z[0] === p[1] ? [[i, j]] : [])));
  const POSIBLES = [...PAREJAS, [4, -1], [-1, 4], [-1, 5]];

  SIMS["union-tablas"] = {
    estado: { fn: "left", tabla: "sin" },
    controles: [
      { tipo: "opciones", k: "fn", grupo: "Unión", nombre: "Función, terminada en _join()", ops: [["left", "left"], ["inner", "inner"], ["full", "full"], ["anti", "anti"]] },
      { tipo: "opciones", k: "tabla", grupo: "Segunda tabla", nombre: "Distritos", ops: Object.entries(SEGUNDA).map(([k, v]) => [k, v[0]]) },
    ],
    calcular(e) {
      const filas = unir(e), notas = filas.filter(([i]) => i >= 0).map(([i]) => ENCUESTA[i][2]);
      return { filas, media: E.media(notas), sinZona: e.fn === "anti" ? 0 : filas.filter(([, j]) => j < 0).length, personas: new Set(filas.filter(([i]) => i >= 0).map(([i]) => i)).size };
    },
    preparar(e, av) {
      const orden = [null, null, { fn: "left", tabla: "sin" }, { fn: "inner", tabla: "sin" }, { fn: "full", tabla: "sin" }, { fn: "anti", tabla: "sin" }, { fn: "left", tabla: "repetida" }], k = Math.max(1, Math.min(6, Math.ceil(av - 0.001)));
      return { ...(orden[k] || orden[2]), antes: orden[k - 1], vacio: k === 1 };
    },
    pasos: [
      { titulo: "Llave", texto: "La primera tabla tiene cinco personas y la segunda, la zona de cada distrito. Las dos comparten la columna <code>distrito</code>, que es la llave. Cada línea une una persona con su distrito." },
      { titulo: "left_join()", texto: "Conserva las cinco personas y agrega la zona. Rímac no está en la segunda tabla, así que su zona queda como <code>NA</code>. Surco no aparece, porque ninguna persona vive ahí." },
      { titulo: "inner_join()", texto: "Conserva solo las filas que tienen pareja en las dos tablas. La persona de Rímac queda fuera del resultado, y por eso cambia el promedio de satisfacción." },
      { titulo: "full_join()", texto: "Conserva todas las filas de las dos tablas. Vuelve la persona de Rímac y se agrega Surco, sin datos de ninguna persona." },
      { titulo: "anti_join()", texto: "Muestra las personas que no tienen pareja y no agrega columnas. Permite revisar, antes de unir las tablas, qué filas se quedarán sin datos." },
      { titulo: "Una llave repetida", texto: (e, d) => `Si Ate está dos veces en la segunda tabla, <code>left_join()</code> repite a quienes viven ahí. Hay ${d.filas.length} filas para cinco personas y el promedio de satisfacción pasa de 3.40 a ${num(d.media, 2)}.` },
    ],
    // En la imagen fija, los dos resultados van uno debajo del otro, y cada uno se lee de izquierda a derecha:
    // las dos tablas, la unión y el resultado. En una pantalla angosta el resultado va debajo de las tablas
    apilada(e, d, W) {
      const angosta = W < 500, h = 24, cols = { persona: 55, satisfaccion: 77, distrito: 58 }, w1 = 190, k2 = 58, w2 = 126, w3 = w1 + 68;
      const x2 = angosta ? W - w2 : w1 + 54, x3 = angosta ? 0 : W - w3, filas2 = SEGUNDA[e.tabla][1], repetida = e.tabla === "repetida";
      const { t, mono, marca } = FIJA;
      const cabeza = (x, y, w, lista) => barra(x, y, w, h, C.tinta, 'rx="5"') + lista.map(([cx, q]) => `<text x="${P(x + cx + 5)}" y="${P(y + 16.5)}" class="df-claro" style="font-size:11.5px">${q}</text>`).join("");
      const llave = (x, y, q) => (TONO_DISTRITO[q] ? barra(x, y + 2.5, 54, h - 5, TONO_DISTRITO[q], 'fill-opacity="0.3" rx="5"') : barra(x + 0.6, y + 3, 53, h - 6, "none", `stroke="${C.magenta}" stroke-width="1.3" stroke-dasharray="4 3" rx="5"`)) + t(x + 6, y + 16.5, q);
      const raya = (x, y, w) => linea(x, y + h, x + w, y + h, C.suave);
      const personas = (x, y, [n, distrito, nota]) => t(x + 5, y + 16.5, n) + t(x + cols.persona + 5, y + 16.5, nota) + llave(x + cols.persona + cols.satisfaccion, y, distrito);
      const titulos = [[0, "persona"], [cols.persona, "satisfaccion"], [cols.persona + cols.satisfaccion, "distrito"]], y0 = 20, fila = (k) => y0 + h + 3 + k * h;
      let s = mono(0, 11, "personas") + mono(x2, 11, "distritos") + cabeza(0, y0, w1, titulos) + cabeza(x2, y0, w2, [[0, "distrito"], [k2, "zona"]]);
      // Cada línea sale del distrito de una persona y llega a la fila del mismo distrito en la otra tabla
      ENCUESTA.forEach(([, distrito], i) => filas2.forEach((j, k) => {
        if (ZONAS[j][0] !== distrito) return;
        const a = [w1 - 3, fila(i) + h / 2], b = [x2 - 1, fila(k) + h / 2], m = (a[0] + b[0]) / 2;
        s += `<path d="M${P(a[0])} ${P(a[1])}C${P(m)} ${P(a[1])} ${P(m)} ${P(b[1])} ${P(b[0])} ${P(b[1])}" fill="none" stroke="${TONO_DISTRITO[distrito]}" stroke-width="2"/>` + punto(...a, 3, TONO_DISTRITO[distrito]) + punto(...b, 3, TONO_DISTRITO[distrito]);
      }));
      ENCUESTA.forEach((q, i) => { s += personas(0, fila(i), q) + raya(0, fila(i), w1); });
      filas2.forEach((j, k) => { s += llave(x2, fila(k), ZONAS[j][0]) + t(x2 + k2 + 5, fila(k) + 16.5, ZONAS[j][1]) + raya(x2, fila(k), w2); });
      // Resultado
      const yr = angosta ? fila(5) + 24 : 0, dy = yr + y0 + h + 3;
      s += mono(x3, yr + 11, "left_join(personas, distritos)") + cabeza(x3, yr + y0, w3, [...titulos, [w1, "zona"]]);
      d.filas.forEach(([i, j], k) => {
        const y = dy + k * h, copia = d.filas.filter(([a]) => a === i).length > 1;
        s += (copia ? barra(x3, y + 1, w3, h - 1, C.magenta, 'fill-opacity="0.12"') : "") + personas(x3, y, ENCUESTA[i]) + t(x3 + w1 + 5, y + 16.5, j < 0 ? "NA" : ZONAS[j][1], j < 0 ? `font-weight="600" fill="${C.magenta}"` : "") + raya(x3, y, w3);
        if (j < 0 && !repetida) s += marca(x3 + w1 + 46, y + h / 2, "A");
      });
      if (repetida) {
        const x = x2 + w2 + 6, a = fila(0) + 5, b = fila(1) + h - 5;
        s += angosta ? marca(x2 + w2 - 12, fila(0) + h / 2, "A") : `<path d="M${x} ${a}h5V${b}h-5" fill="none" stroke="${C.tinta}" stroke-width="1.4"/>` + marca(x + 5, (a + b) / 2, "A");
      } else s += marca(x2 + w2 - 14, fila(3) + h / 2, "B");
      // Explicación de las filas marcadas y cifras del resultado
      const notas = repetida ? [["Ate tiene dos filas en <tspan font-weight='600'>distritos</tspan>. Las personas", "1 y 3 se repiten, una vez por cada zona."], ["Su satisfacción también se cuenta dos veces.", `El promedio pasa de 3.40 a ${num(d.media, 2)}.`]]
        : [["Rímac no está en <tspan font-weight='600'>distritos</tspan>. La persona 5 se", "conserva y su zona queda en <tspan font-weight='600'>NA</tspan>."], ["Surco no corresponde a ninguna persona.", "Por eso no aparece en el resultado."]];
      const finR = dy + d.filas.length * h, yc = finR + 22;
      const cifras = [["Filas", num(d.filas.length)], ["Personas", num(d.personas)], ["Promedio de satisfacción", num(d.media, 2)]];
      cifras.forEach(([n, v], k) => { s += t(x3, yc + k * 21, n) + t(x3 + w3, yc + k * 21, v, 'text-anchor="end" font-weight="600"'); });
      if (repetida) s += marca(x3 + w3 - 44, yc + 42 - 4.5, "B");
      const yn = angosta ? yc + 42 + 28 : fila(5) + 24;
      notas.forEach((l, k) => { s += marca(9, yn + k * 44 + 4, "AB"[k]) + l.map((q, i) => t(27, yn + k * 44 + i * 18, q)).join(""); });
      return { alto: Math.max(yc + 42, yn + 44 + 18) + 6, svg: s };
    },
    dibujar(e, d, W, av) {
      const chico = this.compacto, guiado = av !== undefined, t = guiado ? tramo(av - Math.ceil(av - 0.001) + 1, 0.1, 0.8) : 1, h = chico ? 19 : 25, y0 = 24, ht = h / 2 + 4.5, angosto = W < 310, m0 = angosto ? 3 : chico ? 4 : 6, w1 = W * (angosto ? 0.61 : chico ? 0.565 : 0.5), w2 = W * (angosto ? 0.36 : chico ? 0.385 : 0.3), x2 = W - w2, borde = 5;
      const c1 = (angosto ? [0, 0.69, 0.28] : chico ? [0, 0.685, 0.285] : [0, 0.65, 0.25]).map((q) => q * w1), kw = w1 - c1[1] - (chico ? 2 : 4), xz = w1, wz = W * (chico ? 0.24 : 0.2), k2 = w2 * (chico && !angosto ? 0.48 : 0.45);
      const dato = (x, y, q, ancla = "start", extra = "") => texto(x, y, q, ancla, `${extra} style="stroke-width:0${this.impresa ? ";font-size:12.2px" : ""}"`), letra = chico ? 'style="font-size:11.5px"' : "";
      const mono = (x, y, q) => `<text x="${P(x)}" y="${P(y)}" class="df-mono" style="font-size:${chico ? 12 : 13}px" font-weight="600">${q}</text>`;
      const cabeza = (x, y, w, cols) => barra(x, y, w, h, C.tinta, `rx="${borde}"`) + cols.map(([cx, n]) => `<text x="${P(cx)}" y="${P(y + ht)}" class="df-claro" ${letra}>${n}</text>`).join("");
      // La celda de la llave lleva el color de su distrito. Si no tiene pareja, solo un borde
      const llave = (x, y, w, nombre) => (TONO_DISTRITO[nombre] ? barra(x, y + 2, w, h - 4, TONO_DISTRITO[nombre], 'fill-opacity="0.3" rx="5"') : barra(x, y + 2, w, h - 4, "none", `stroke="${C.magenta}" stroke-width="1.3" stroke-dasharray="4 3" rx="5"`)) + dato(x + m0, y + ht, nombre);
      const raya = (x, y, w) => linea(x, y + h, x + w, y + h, C.suave);
      // Lugar y opacidad entre el estado anterior y el actual
      const estados = [e.antes || e, e], entre = (a, b) => ({ y: mezcla(a < 0 ? b : a, b < 0 ? a : b, t), op: a < 0 && b < 0 ? 0 : mezcla(a < 0 ? 0 : 1, b < 0 ? 0 : 1, t) });
      let s = mono(0, 14, "personas") + mono(x2, 14, "distritos") + cabeza(0, y0, w1, [[c1[0] + m0, "persona"], [c1[1] + m0, "distrito"], [c1[2] + m0, "satisfaccion"]]) + cabeza(x2, y0, w2, [[x2 + m0, "distrito"], [x2 + k2 + (chico ? 2 : 6), "zona"]]);
      const y1 = (i) => y0 + h * (i + 1) + 2, segunda = ZONAS.map((_, j) => entre(...estados.map((q) => SEGUNDA[q.tabla][1].indexOf(j))));
      PAREJAS.forEach(([i, j], n) => {
        const q = segunda[j], sale = guiado && av <= 1 ? tramo(av, 0.25 + n * 0.09, 0.45 + n * 0.09) : 1, a = [w1 - (chico ? 2 : 4), y1(i) + h / 2], b = [x2, y1(q.y) + h / 2], m = (a[0] + b[0]) / 2;
        s += capa(q.op * (sale > 0 ? 1 : 0), `<path d="M${P(a[0])} ${P(a[1])}C${P(m)} ${P(a[1])} ${P(m)} ${P(b[1])} ${P(b[0])} ${P(b[1])}" fill="none" stroke="${TONO_DISTRITO[ENCUESTA[i][1]]}" stroke-width="2.2" pathLength="1" stroke-dasharray="${P(sale)} 1"/>`);
      });
      ENCUESTA.forEach(([n, distrito, nota], i) => { const y = y1(i); s += dato(c1[0] + m0, y + ht, n) + llave(c1[1], y, kw, distrito) + dato(c1[2] + m0, y + ht, nota) + raya(0, y, w1); });
      ZONAS.forEach(([distrito, zona], j) => { const y = y1(segunda[j].y); s += capa(segunda[j].op, llave(x2, y, k2 - 4, distrito) + dato(x2 + k2 + (chico ? 2 : 6), y + ht, zona) + raya(x2, y, w2)); });
      // Resultado, con las columnas de la primera tabla en el mismo lugar
      const r0 = y0 + h * 7 + (chico ? 8 : 12), ver = guiado && e.vacio ? 0 : e.antes ? 1 : t, columna = entre(...estados.map((q) => (q.fn === "anti" ? -1 : 0))).op;
      const lista = estados.map((q) => unir(q)), ancho = w1 + wz * columna;
      s += capa(ver, mono(0, r0, `${e.fn}_join()`) + cabeza(0, r0 + 9, ancho, [[c1[0] + m0, "persona"], [c1[1] + m0, "distrito"], [c1[2] + m0, "satisfaccion"]]) + capa(columna, `<text x="${P(xz + m0)}" y="${P(r0 + 9 + ht)}" class="df-claro" ${letra}>zona</text>`));
      const na = (x, y) => dato(x, y, "NA", "start", `font-weight="600" fill="${C.magenta}"`), lugares = {};
      for (const [i, j] of POSIBLES) {
        const q = entre(...lista.map((l) => l.findIndex(([a, b]) => a === i && b === j))), y = r0 + 11 + h * (q.y + 1), distrito = i >= 0 ? ENCUESTA[i][1] : ZONAS[j][0];
        // Una persona que se repite en el resultado
        const copia = i >= 0 && lista[1].filter(([a]) => a === i).length > 1;
        lugares[`${i},${j}`] = y;
        s += capa(q.op * ver, (copia ? barra(0, y + 1, ancho, h - 2, C.magenta, 'fill-opacity="0.1" rx="5"') : "") + (i >= 0 ? dato(c1[0] + m0, y + ht, ENCUESTA[i][0]) + dato(c1[2] + m0, y + ht, ENCUESTA[i][2]) : na(c1[0] + m0, y + ht) + na(c1[2] + m0, y + ht)) +
          llave(c1[1], y, kw, distrito) + capa(columna, j >= 0 ? dato(xz + m0, y + ht, ZONAS[j][1]) : na(xz + m0, y + ht)) + raya(0, y, ancho));
      }
      if (!guiado && !chico && e.fn !== "anti" && xz + wz + 24 + 22 * 6.7 < W) {
        const xn = xz + wz + 24;
        if (e.tabla === "repetida") s += apunte("quienes viven en Ate\naparecen dos veces", [xn, r0 + 36], [xz + wz + 2, lugares["0,1"] + 6], { curva: 0.2 });
        else if (e.fn !== "inner") s += apunte(e.tabla === "tilde" ? "para R, Rimac y Rímac\nson textos distintos" : "Rímac no está en\nla segunda tabla", [xn, r0 + 60], [xz + 34, lugares["4,-1"] + h / 2], { curva: -0.2 });
      }
      // El alto no cambia con la función, para que los controles no se muevan
      return { alto: r0 + 18 + h * 9, svg: s };
    },
    cifras: (e, d) => [["Filas del resultado", num(d.filas.length)], ["Personas en el resultado", num(d.personas)], ["Promedio de satisfacción", num(d.media, 2)]],
    lectura(e, d) {
      const n = d.filas.length;
      if (e.fn === "anti") return `Una persona no tiene pareja en la segunda tabla: la que vive en Rímac.${e.tabla === "tilde" ? " La segunda tabla dice Rimac, sin tilde. Hay que corregir el nombre antes de unir las tablas." : " Conviene revisarla antes de unir las tablas."}`;
      if (e.tabla === "repetida") return `El resultado tiene ${n} filas, pero solo ${d.personas} personas. Quienes viven en Ate se cuentan dos veces y el promedio de satisfacción es ${num(d.media, 2)} en lugar de ${e.fn === "inner" ? "3.50" : "3.40"}.`;
      if (e.fn === "inner") return `Quedan las ${n} personas con pareja en la segunda tabla. Sin la persona de Rímac, el promedio de satisfacción es ${num(d.media, 2)} en lugar de 3.40.`;
      if (e.fn === "full") return `Quedan todas las filas de las dos tablas: las cinco personas y ${n - 5 === 1 ? "un distrito" : `${n - 5} distritos`} sin personas encuestadas${e.tabla === "tilde" ? ". Rimac, sin tilde, queda separado de Rímac" : ""}.`;
      return `Quedan las cinco personas. La de Rímac no tiene zona, porque ${e.tabla === "tilde" ? "en la segunda tabla su distrito está escrito sin tilde" : "su distrito no está en la segunda tabla"}.`;
    },
    codigo(e) {
      const z = SEGUNDA[e.tabla][1].map((j) => ZONAS[j]), lista = (i) => z.map((q) => `"${q[i]}"`).join(", ");
      return `personas = data.frame(\n  persona = 1:5,\n  satisfaccion = c(3, 4, 2, 5, 3),\n  distrito = c("Ate", "Comas", "Ate", "Lince", "Rímac")\n)\ndistritos = data.frame(\n  distrito = c(${lista(0)}),\n  zona = c(${lista(1)})\n)\n\nunidas = personas %>%\n  ${e.fn}_join(distritos, by = "distrito"${e.tabla === "repetida" && e.fn !== "anti" ? `,\n${" ".repeat(e.fn.length + 8)}relationship = "many-to-many"` : ""})\nunidas\n\n# Comprobación del número de filas\nnrow(unidas)\nmean(unidas$satisfaccion, na.rm = TRUE)`;
    },
    pie: "Datos de ejemplo del capítulo 3, con Surco como un distrito más en la segunda tabla.",
  };

  // Datos faltantes ------------------------------------------------------------------------------------------------
  // Personas simuladas, para poder comparar cada tratamiento con los ingresos que en una encuesta no se conocen
  const MOTIVOS = {
    azar: { nombre: "Pérdida al azar", pesa: () => 0 },
    educacion: { nombre: "Más educación, menos respuestas", pesa: (x) => (x - 11) / 3 },
    ingreso: { nombre: "Más ingreso, menos respuestas", pesa: (x, y) => (y - 2400) / 900 },
  };
  const TRATOS = { eliminar: "Eliminar", media: "Media", estimar: "Regresión" };
  function encuestados(e) {
    const u = E.azar(e.semilla * 15485863 + 11), acota = (v, a, b) => Math.max(a, Math.min(b, v)), x = [], y = [], clave = [], ruido = [];
    for (let i = 0; i < e.n; i++) {
      x.push(acota(11 + 3 * E.rnorm(u), 2, 20));
      y.push(acota(2400 + 230 * (x[i] - 11) + 580 * E.rnorm(u), 300, 5000));
      // La persona con la clave más alta es la primera que deja de responder
      clave.push(2.2 * MOTIVOS[e.motivo].pesa(x[i], y[i]) - Math.log(-Math.log(u())));
      ruido.push(E.rnorm(u));
    }
    const faltan = new Set(clave.map((_, i) => i).sort((a, b) => clave[b] - clave[a]).slice(0, Math.round(e.n * e.falta)));
    return { x, y, ruido, falta: x.map((_, i) => faltan.has(i)), nf: faltan.size };
  }
  SIMS["datos-faltantes"] = {
    estado: { motivo: "ingreso", trato: "eliminar", falta: 0.3, n: 120, semilla: 3 },
    miniatura: { trato: "estimar" },
    controles: [
      { tipo: "lista", k: "motivo", nombre: "Motivo de los datos faltantes", grupos: [[null, Object.entries(MOTIVOS).map(([k, v]) => [k, v.nombre])]] },
      { tipo: "rango", k: "falta", nombre: "Personas sin ingreso registrado", min: 0.05, max: 0.6, paso: 0.05, fmt: (v) => pct(v, 0) },
      { tipo: "rango", k: "n", nombre: "Personas encuestadas", min: 60, max: 300, paso: 20 },
      { tipo: "opciones", k: "trato", nombre: "Tratamiento", ops: Object.entries(TRATOS) },
      { tipo: "acciones", ops: [["Generar otros datos", (e) => { e.semilla++; }]] },
    ],
    calcular(e) {
      const p = encuestados(e), hay = (v) => v.filter((_, i) => !p.falta[i]), xo = hay(p.x), yo = hay(p.y), m = E.media(yo);
      const r = E.regresion(xo, yo), s = Math.sqrt(r.sce / (xo.length - 2));
      // Al ingreso esperado se le suma un residuo al azar, para que las personas estimadas varíen como las demás
      const puesto = p.y.map((v, i) => (!p.falta[i] ? v : e.trato === "estimar" ? r.intercepto + r.pendiente * p.x[i] + s * p.ruido[i] : m));
      const final = e.trato === "eliminar" ? yo : puesto;
      return { ...p, r, puesto, observada: m, deObservada: E.desviacion(yo), real: E.media(p.y), deReal: E.desviacion(p.y), media: E.media(final), de: E.desviacion(final), filas: final.length };
    },
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, chico = W < 600, t = (a, b) => (guiado ? tramo(av, a, b) : 1);
      const alto = chico ? 330 : 380, x0 = 46, lado = chico ? 116 : 190, x1 = W - lado, y0 = 34, y1 = alto - 52;
      const sx = escala(0, 20, x0, x1), sy = escala(0, 5000, y1, y0), dentro = (v) => sy(Math.max(0, Math.min(5000, v)));
      const vacio = t(1, 1.6), medias = t(2, 2.6), cambia = t(3, 3.8), pone = e.trato !== "eliminar";
      let s = ejeY(sy, x0, x1, "Ingreso mensual (soles)", { lista: [0, 1000, 2000, 3000, 4000, 5000] }) + ejeX(sx, y1, "Años de educación", { lista: chico ? [0, 10, 20] : [0, 5, 10, 15, 20] });
      const r = chico ? 3 : 3.8;
      // Primero quienes respondieron. Quienes no respondieron conservan un círculo vacío en su ingreso real.
      s += capa(1, d.x.map((v, i) => (d.falta[i] ? "" : punto(sx(v), dentro(d.y[i]), r, C.azul, 'fill-opacity="0.75"'))).join(""));
      const quedan = 1 - 0.45 * cambia;
      s += capa(1, d.x.map((v, i) => (!d.falta[i] ? "" : punto(sx(v), dentro(d.y[i]), r, window.Datafora.tinte(C.azul, "#FFFFFF", vacio), `fill-opacity="${P(0.75 * (1 - vacio))}" stroke="${C.gris}" stroke-width="1.4" stroke-opacity="${P(vacio * Math.min(1, quedan))}"`))).join(""));
      // Los valores que pone cada tratamiento salen de la media de quienes respondieron
      s += capa(pone ? t(3, 3.2) : 0, d.x.map((v, i) => (d.falta[i] ? punto(sx(v), dentro(mezcla(d.observada, d.puesto[i], cambia)), r, C.ocre, 'fill-opacity="0.9"') : "")).join(""));
      const actual = guiado ? mezcla(d.observada, d.media, cambia) : d.media;
      s += linea(x0, sy(d.real), x1, sy(d.real), C.tinta, 2, 'stroke-dasharray="6 5"');
      s += capa(medias, linea(x0, sy(actual), x1, sy(actual), C.magenta, 2.6));

      // Media y desviación estándar, en la misma escala del gráfico
      const c1 = x1 + lado * (chico ? 0.26 : 0.32), c2 = x1 + lado * (chico ? 0.72 : 0.76), am = chico ? 11 : 15;
      const banda = (cx, m, de, color, v) => barra(cx - am, sy(m + de), 2 * am, sy(m - de) - sy(m + de), color, 'fill-opacity="0.2" rx="4"')
        + linea(cx - am, sy(m), cx + am, sy(m), color, 3) + texto(cx, sy(m + de) - 8, num(m, 0), "middle", 'font-weight="600"')
        + texto(cx, sy(m - de) + 17, `\u00b1\u00a0${num(de, 0)}`, "middle", 'class="df-eje"');
      const deActual = guiado ? mezcla(d.deObservada, d.de, cambia) : d.de;
      s += capa(medias, banda(c2, actual, deActual, C.magenta) + texto(c2, y1 + 18, "Obtenida", "middle"));
      s += capa(1, banda(c1, d.real, d.deReal, C.tinta) + texto(c1, y1 + 18, "Real", "middle")
        + texto((c1 + c2) / 2, y1 + 40, chico ? "Media ± DE" : "Media ± desv. estándar", "middle", 'class="df-eje"'));
      if (!guiado && !chico) {
        const faltan = d.x.map((v, i) => [v, d.y[i]]).filter(([v, y], i) => d.falta[i] && y < 4300 && v > 6).sort((a, b) => Math.hypot(a[0] - 8, (a[1] - 3700) / 250) - Math.hypot(b[0] - 8, (b[1] - 3700) / 250));
        if (faltan.length) s += apunte("ingreso que no\nse registró", [x0 + 14, sy(4600)], [sx(faltan[0][0]) - 3, sy(faltan[0][1]) - 3]);
      }
      return { alto, svg: s };
    },
    leyenda: (e) => [[C.azul, "Respondió"], [C.gris, "No respondió"], ...(e.trato === "eliminar" ? [] : [[C.ocre, "Valor imputado"]]), [C.tinta, "Media real"], [C.magenta, "Media obtenida"]],
    pasos: [
      { titulo: "Datos completos", texto: (e, d) => `Cada punto es una de las ${e.n} personas encuestadas, ubicada según sus años de educación y su ingreso. La línea punteada marca el ingreso medio de todas: ${num(d.real, 0)} soles.` },
      { titulo: "Datos faltantes", texto: (e, d) => `Hay ${d.nf} personas que no declararon su ingreso. Los círculos vacíos muestran cuánto ganan, un dato que en una encuesta real no se conoce.${{ azar: " Se reparten por todo el gráfico, porque la falta de respuesta no se relaciona con ninguna de las dos variables.", educacion: " La mayoría está a la derecha, entre las personas con más años de educación.", ingreso: " La mayoría está en la parte superior, entre las personas con ingresos más altos." }[e.motivo]}` },
      { titulo: "Media de quienes respondieron", texto: (e, d) => `La media de las ${e.n - d.nf} personas que respondieron es ${num(d.observada, 0)} soles, mientras que la de todas es ${num(d.real, 0)}. ${{ azar: "La diferencia se debe al azar.", educacion: "La diferencia aparece porque faltan sobre todo personas con más estudios, que suelen ganar más.", ingreso: "La diferencia aparece porque los ingresos altos son los que más faltan." }[e.motivo]}` },
      { titulo: "Tratamiento", texto: (e, d) => ({ eliminar: `Se eliminan las ${d.nf} filas sin ingreso. Es lo que hacen funciones como <code>lm()</code> si no se indica otra cosa. La media sigue siendo la de quienes respondieron.`, media: `A las ${d.nf} personas se les asigna la media de quienes respondieron. La base queda completa, pero la media es la misma y los ingresos parecen variar menos de lo que varían.`,
        estimar: `A cada persona se le asigna el ingreso que corresponde a sus años de educación, más una variación al azar. La media pasa a ${num(d.media, 0)} soles.` })[e.trato] },
      { titulo: "Comparación", texto: (e, d) => `La media obtenida es ${num(d.media, 0)} soles y la real, ${num(d.real, 0)}. La desviación estándar obtenida es ${num(d.de, 0)} y la real, ${num(d.deReal, 0)}. En una encuesta no se puede hacer esta comparación, y por eso el informe debe indicar cuántos datos faltan y cómo se trataron.` },
    ],
    cifras: (e, d) => [["Media real", num(d.real, 0)], ["Media obtenida", num(d.media, 0), C.magenta], ["Desv. est. real", num(d.deReal, 0)], ["Desv. est. obtenida", num(d.de, 0), C.magenta]],
    lectura(e, d) {
      const l = distancia(d.media - d.real), junto = " Completar con la media no corrige esa diferencia y reduce la desviación estándar, porque a todas se les asigna el mismo ingreso.";
      if (e.motivo === "azar") return e.trato === "estimar" ? `${l} Quienes no respondieron se parecen a los demás, y asignarles un ingreso según su educación conserva la variación de los datos.`
        : `Quienes no respondieron se parecen a los demás, así que la diferencia con la media real se debe al azar. ${l}${e.trato === "media" ? junto : ""}`;
      if (e.trato !== "estimar") return `${e.motivo === "educacion" ? "Las personas con más estudios suelen ganar más y son las que menos responden." : "Las personas con ingresos altos son las que menos los declaran, y la media de quienes responden las representa poco."} ${l}${e.trato === "media" ? junto : ""}`;
      return e.motivo === "educacion" ? `Los años de educación explican por qué faltan los datos y se conocen para todas las personas. Al usarlos para estimar el ingreso, el sesgo suele reducirse. ${l}`
        : `La regresión corrige una parte del sesgo. Entre personas con los mismos años de educación también faltan los ingresos más altos, y la educación no permite saberlo. ${l}`;
    },
    codigo(e) {
      const pesa = { azar: "0", educacion: "2.2 * (educacion - 11) / 3", ingreso: "2.2 * (ingreso - 2400) / 900" }[e.motivo];
      const trato = {
        eliminar: "resultado = drop_na(encuesta, ingreso)",
        media: "resultado = encuesta %>%\n  mutate(ingreso = replace_na(ingreso, mean(ingreso, na.rm = TRUE)))",
        estimar: "modelo = lm(ingreso ~ educacion, data = encuesta)\nresultado = encuesta %>%\n  mutate(estimado = predict(modelo, encuesta) + rnorm(n(), sd = sigma(modelo)),\n         ingreso = coalesce(ingreso, estimado))",
      }[e.trato];
      return `library(tidyverse)\n\npersonas = tibble(\n  educacion = rnorm(${e.n}, mean = 11, sd = 3),\n  ingreso = 2400 + 230 * (educacion - 11) + rnorm(${e.n}, sd = 580)\n)\n\n# ${MOTIVOS[e.motivo].nombre}. runif() agrega una parte al azar\nencuesta = personas %>%\n  mutate(orden = rank(-(${pesa} - log(-log(runif(n()))))),\n         ingreso = if_else(orden <= ${Math.round(e.n * e.falta)}, NA, ingreso))\n\n${trato}\n\n# Media y desviación estándar reales y obtenidas\nc(media = mean(personas$ingreso), de = sd(personas$ingreso))\nc(media = mean(resultado$ingreso), de = sd(resultado$ingreso))`;
    },
    pie: "Los datos son simulados, por eso se conocen los ingresos que faltan. En una encuesta, el motivo se evalúa al comparar a quienes respondieron con quienes no lo hicieron en las variables que sí se conocen.",
  };
  function distancia(dif) {
    const v = Math.round(Math.abs(dif));
    return v === 0 ? "La media coincide con la real." : `La media queda ${plural(v, "sol", "soles")} por ${dif < 0 ? "debajo" : "encima"} de la real.`;
  }

  // Media, mediana y desviación estándar ------------------------------------------------------------
  const INGRESOS = [1000, 1200, 1400, 1600, 1800, 2000, 2200], CASOS = [1, 2, 3, 4, 5, 6, 7];
  SIMS["centro-dispersion"] = {
    miniatura: { x7: 9000 },
    estado: { caso: "7", ...Object.fromEntries(INGRESOS.map((v, i) => [`x${i + 1}`, v])) },
    controles: [
      { tipo: "lista", k: "caso", nombre: "Persona", grupos: [[null, CASOS.map((i) => [String(i), `Persona ${i}`])]] },
      ...CASOS.map((i) => ({ tipo: "rango", k: `x${i}`, nombre: "Ingreso mensual (soles)", completo: `Ingreso mensual (soles), persona ${i}`, min: 0, max: 10000, paso: 100, si: (e) => e.caso === String(i) })),
      { tipo: "acciones", ops: [
        ["Ingreso de 9000 soles", (e, a) => { e.caso = "7"; a.llevar({ x7: 9000 }); }]] },
    ],
    calcular(e) {
      const v = CASOS.map((i) => e[`x${i}`]);
      return { v, media: E.media(v), mediana: E.cuantil(v, 0.5), de: E.desviacion(v) };
    },
    // Para el libro: las mismas partes en secciones, con un solo eje para los ingresos y las distancias
    secciones(e, d, W) {
      const x0 = 28, x1 = W - 30, sx = escala(0, 10000, x0, x1), xm = sx(d.media), xd = sx(d.mediana), y = 92, r = 8.5, puestos = [], lista = [0, 5000, 10000];
      const color = (i) => (i === 6 ? C.ocre : C.gris), num7 = (x, yy, i) => punto(x, yy, r, color(i)) + `<text x="${P(x)}" y="${P(yy + 4.5)}" text-anchor="middle" class="df-claro" style="font-size:12px">${i + 1}</text>`;
      let a = "";
      d.v.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]).forEach(([v, i]) => {
        let n = 0;
        while (puestos.some((q) => q[1] === n && Math.abs(q[0] - sx(v)) < 18)) n++;
        puestos.push([sx(v), n]);
        a += num7(sx(v), y - 11 - 18 * n, i);
      });
      a = ejeX(sx, y, "", { lista }) + a;
      const marca = (x, yy, t, v, c) => linea(x, y, x, yy, c, 2) + punto(x, y, 4, c) + texto(x + 8, yy + 1, `${t}: <tspan font-weight="600">${num(v)}</tspan>`);
      a += Math.abs(xm - xd) < 3 ? marca(xm, y + 42, "Media y mediana", d.media, C.tinta) : marca(xd, y + 64, "Mediana", d.mediana, C.azul) + marca(xm, y + 42, "Media", d.media, C.magenta);
      const paso = 21;
      let b = linea(xm, 0, xm, 7 * paso, C.magenta, 2);
      d.v.forEach((v, i) => {
        const yy = paso * (i + 0.5), dif = v - d.media, der = dif >= 0;
        b += barra(Math.min(xm, sx(v)), yy - 5, Math.abs(sx(v) - xm), 10, color(i)) + num7(9, yy, i) + texto(W, yy + 5, dif > 0 ? `+${num(dif)}` : num(dif), "end");
      });
      // La escala y el lugar de cada cuadrado son los mismos en los dos casos
      const k = 60 / 6500, base = 64, xp = 252, l = d.de * k, ym = base - l - 9;
      let s = "";
      d.v.forEach((v, i) => { const q = Math.abs(v - d.media) * k, x = i < 6 ? 9 + 29 * i : 190; s += barra(x - q / 2, base - q, q, q, color(i)) + texto(x, base + 18, i + 1, "middle"); });
      s += linea(0, base + 0.5, W, base + 0.5, "#cbc2c6") + barra(xp - l / 2, base - l, l, l, C.petroleo) + texto(xp, base + 18, "Promedio", "middle");
      // Medida del lado del cuadrado promedio
      s += linea(xp - l / 2, ym, xp + l / 2, ym, C.tinta, 1.4) + [-1, 1].map((q) => linea(xp + q * l / 2, ym - 4, xp + q * l / 2, ym + 4, C.tinta, 1.4)).join("") + texto(xp, ym - 9, num(d.de), "middle", 'font-weight="600"');
      s += linea(0, base + 34, W, base + 34, "#cbc2c6") + texto(0, base + 53, "Desviación estándar") + texto(W, base + 53, `${num(d.de)} soles`, "end", 'font-weight="600"');
      return [
        { titulo: "Ingreso mensual de siete personas (soles)", alto: y + 70, svg: a },
        { titulo: "Distancia de cada persona a la media (soles)", alto: 7 * paso + 2, svg: b, leyenda: [[C.magenta, "Media", "solid"], [C.gris, "Personas 1 a 6"], [C.ocre, "Persona 7"]] },
        { titulo: "Cuadrado de cada distancia", alto: base + 58, svg: s, leyenda: [[C.petroleo, "Cuadrado promedio, cuyo lado es la desviación estándar", "cuadro"]] },
      ];
    },
    dibujar(e, d, W, av) {
      const p = (i) => (av === undefined ? 1 : tramo(av, i, i + 1));
      const x0 = 14, x1 = W - 24, sx = escala(0, 10000, x0, x1), chico = this.compacto, y = chico ? 110 : 124;
      let s = texto(x0 - 12, 14, "Ingresos de siete personas", "start", 'class="df-eje"');
      // Los casos sobre una viga. La media es el punto donde la viga queda en equilibrio.
      s += ejeX(sx, y + 8, "", { lista: marcas(0, 10000, W < 420 ? 3 : 5).filter((v) => Math.abs(sx(v) - sx(d.media)) > 32) });
      s += barra(x0, y, x1 - x0, 8, C.tinta, 'rx="4"');
      const xm = sx(d.media), xd = sx(d.mediana);
      const niveles = [];
      d.v.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]).forEach(([v, i]) => {
        let n = 0;
        while (niveles.some((q) => q.n === n && Math.abs(q.x - sx(v)) < 17)) n++;
        niveles.push({ x: sx(v), n, i });
      });
      // Con muchos ingresos parecidos, la pila se comprime para no pasar del título
      const alza = Math.min(17, (y - 54) / Math.max(1, ...niveles.map((q) => q.n)));
      // El rótulo de la mediana se corre si la pila de personas llega a su altura
      const libre = Math.max(xd + 6, ...niveles.filter((q) => y - 26 - alza * q.n < 42 && Math.abs(q.x - xd) < 60).map((q) => q.x + 13));
      s += linea(xd, 28, xd, Math.min(y, ...niveles.filter((q) => Math.abs(q.x - xd) < 11).map((q) => y - 9 - alza * q.n - 10)), C.verde, 2, 'stroke-dasharray="4 3"') + texto(xd > W - 130 ? xd - 6 : libre, 38, `Mediana: ${num(d.mediana)}`, xd > W - 130 ? "end" : "start");
      const punta = {};
      for (const q of niveles) {
        const cy = y - 9 - alza * q.n, elegido = String(q.i + 1) === e.caso;
        punta[q.i] = [q.x, cy];
        s += punto(q.x, cy, 8.5, elegido ? C.magenta : C.azul, 'stroke="#fff" stroke-width="1.5" class="df-tirador"');
        s += `<text x="${P(q.x)}" y="${P(cy + 4)}" text-anchor="middle" class="df-claro df-chico" pointer-events="none">${q.i + 1}</text>`;
      }
      this.g = { sx, punta };
      const ym = y + 34;
      s += capa(p(0), `<path d="M${P(xm)} ${y + 9}l11 19h-22z" fill="${C.ocre}"/>` + texto(xm + (xm > W - 120 ? -16 : 16), ym + 10, `Media: ${num(d.media)}`, xm > W - 120 ? "end" : "start", 'font-weight="600"'));
      // Distancia de cada caso a la media
      const y2 = ym + (chico ? 40 : 48), hilo = chico ? 8 : 10.5;
      let dev = texto(x0 - 12, y2 - 8, "Distancia de cada persona a la media", "start", 'class="df-eje"') + linea(xm, y2, xm, y2 + 7.4 * hilo, C.ocre, 1.6);
      d.v.forEach((v, i) => {
        const yy = y2 + 7 + i * hilo;
        dev += linea(xm, yy, mezcla(xm, sx(v), p(1)), yy, String(i + 1) === e.caso ? C.magenta : C.azul, 4, 'stroke-linecap="round"');
      });
      s += capa(p(1), dev);
      // Cada distancia se eleva al cuadrado. El lado del cuadrado promedio es la desviación estándar.
      const y3 = y2 + (chico ? 82 : 112), caben = chico ? 66 : 104, ds = d.v.map((v) => Math.abs(v - d.media)), sep = 5, izq = 2;
      const suma = ds.reduce((a, b) => a + b, 0) + d.de, k = suma ? Math.min((W - 40 - sep * 8) / suma, caben / Math.max(...ds)) : 0, base = y3 + caben + 8;
      let cu = texto(x0 - 12, y3 - 6, "Esas distancias al cuadrado", "start", 'class="df-eje"'), x = izq;
      ds.forEach((v, i) => {
        const l = v * k < 1.5 ? 0 : v * k; // quien coincide con la media no tiene cuadrado
        cu += capa(p(2), barra(x, base - l, l, l, String(i + 1) === e.caso ? C.magenta : C.azul, 'fill-opacity="0.75" rx="2"'));
        x += l ? l + sep : 0;
      });
      x += 22;
      const l = d.de * k;
      cu += capa(p(3), barra(x, base - l, l, l, C.petroleo, 'fill-opacity="0.9" rx="2"') + linea(x, base + 6, x + l, base + 6, C.petroleo, 2.5) +
        texto(Math.min(x + l, W - 2), base + 24, `Lado del cuadrado promedio: ${num(d.de)}`, "end", 'font-weight="600"'));
      s += capa(p(2), cu);
      if (av === undefined) {
        const [x7, y7] = punta[6];
        if (d.v[6] > 2050 && d.v[6] < 3500 && e.caso === "7" && (!chico || y7 > 62)) s += apunte(chico ? "arrastra a la 7" : "se puede arrastrar", [x7 + (chico ? 40 : 52), y7 + (chico ? 4 : -14)], [x7 + 9, y7 - (chico ? 1 : 4)], { curva: chico ? 0 : 0.2 });
        if (!chico) s += xm < W - 330 ? apunte("las distancias a cada\nlado se compensan", [xm + 146, ym + 11], [xm + 108, ym + 6], { curva: 0 }) : apunte("las distancias a cada\nlado se compensan", [xm - 146, ym + 11], [xm - 112, ym + 6], { ancla: "end", curva: 0 });
      }
      return { alto: base + 32, svg: s };
    },
    arrastre: {
      empieza(e, g, x, y) {
        const [i, c] = Object.entries(g.punta).map(([i, q]) => [i, Math.hypot(x - q[0], y - q[1])]).sort((a, b) => a[1] - b[1])[0];
        if (c > 22) return false;
        g.cual = String(Number(i) + 1);
        return true;
      },
      mueve(e, g, x) { e.caso = g.cual; e[`x${g.cual}`] = Math.round(Math.max(0, Math.min(10000, g.sx.inversa(x))) / 100) * 100; },
    },
    nota: () => "Cada persona se puede arrastrar.",
    pasos: [
      { titulo: "Media", texto: (e, d) => `La media, ${num(d.media)} soles, es la suma de los ingresos dividida entre las siete personas. La mediana, ${num(d.mediana)} soles, es el ingreso de la persona del centro, con tres a cada lado.` },
      { titulo: "Distancias", texto: "Cada línea es la distancia entre una persona y la media. Las distancias hacia la izquierda y hacia la derecha suman lo mismo, así que promediarlas con su signo daría siempre 0 y no serviría para medir la dispersión." },
      { titulo: "Cuadrados", texto: "Elevar cada distancia al cuadrado resuelve ese problema, porque todas quedan positivas. También da más peso a las personas que están más lejos de la media." },
      { titulo: "Desviación estándar", texto: (e, d) => `La varianza es la suma de los cuadrados dividida entre <i>n</i> \u2212 1, que aquí es 6. Su raíz es la desviación estándar, ${num(d.de)} soles. Está en la misma unidad que los ingresos y por eso es la que se suele informar.` },
    ],
    cifras: (e, d) => [["Media", num(d.media), C.ocre], ["Mediana", num(d.mediana), C.verde], ["Desviación estándar", num(d.de), C.petroleo]],
    lectura(e, d) {
      const dif = d.media - d.mediana;
      if (d.de === 0) return "Todas las personas ganan lo mismo. La media y la mediana coinciden, y la desviación estándar es 0 porque no hay dispersión.";
      if (Math.abs(dif) < 60) return "La media y la mediana son similares porque los ingresos se reparten de forma parecida a ambos lados. En ese caso cualquiera de las dos resume bien al grupo.";
      return `La media queda ${num(Math.abs(dif))} soles por ${dif > 0 ? "encima" : "debajo"} de la mediana. La diferencia se debe a los ingresos más ${dif > 0 ? "altos" : "bajos"}, que cuentan en la media por su monto y en la mediana solo por su posición. En ese caso conviene informar las dos.`;
    },
    codigo: (e, d) => `ingresos = c(${d.v.map(Math.round).join(", ")})\n\nmean(ingresos)\nmedian(ingresos)\nsd(ingresos)`,
  };

  // Percentiles y diagrama de caja ----------------------------------------------------------------------
  const VEINTE = [1, 2.2, 3, 3.6, 4.1, 4.6, 4.9, 5.2, 5.5, 5.7, 6, 6.2, 6.5, 6.9, 7.4, 8, 8.9, 10, 11.6], VIDA_PERU = 71.421;
  const POSICION = {
    paises: { valores: () => window.DataforaDatos.vida, dominio: [35, 85], eje: "Esperanza de vida en 2007 (años)", unidad: "\u00a0años", casos: "países" },
    veinte: { valores: (e) => [...VEINTE, e.max], dominio: [0, 30], eje: "Valor", unidad: "", casos: "datos" },
  };
  SIMS.percentiles = {
    estado: { datos: "paises", p: 90, max: 13.4 },
    controles: [
      { tipo: "opciones", k: "datos", nombre: "Datos", ops: [["paises", "142 países"], ["veinte", "20 datos"]] },
      { tipo: "rango", k: "max", nombre: "Dato más alto", min: 12, max: 29, paso: 0.1, fmt: (v) => num(v, 1), si: (e) => e.datos === "veinte" },
      { tipo: "rango", k: "p", grupo: "Posición", nombre: "Percentil", min: 1, max: 99, paso: 1 },
      { tipo: "acciones", ops: [["Q1", (e, a) => a.llevar({ p: 25 }), "Primer cuartil"], ["Mediana", (e, a) => a.llevar({ p: 50 })], ["Q3", (e, a) => a.llevar({ p: 75 }), "Tercer cuartil"]] },
    ],
    calcular(e) {
      const v = [...POSICION[e.datos].valores(e)].sort((a, b) => a - b), q = [25, 50, 75].map((p) => E.cuantil(v, p / 100)), iqr = q[2] - q[0];
      const dentro = v.filter((x) => x >= q[0] - 1.5 * iqr && x <= q[2] + 1.5 * iqr), valor = E.cuantil(v, e.p / 100);
      return { v, q, iqr, rango: v[v.length - 1] - v[0], valor, previo: E.cuantil(v, (e.p - 1) / 100), debajo: v.filter((x) => x < valor).length, bigotes: [dentro[0], dentro[dentro.length - 1]], atipicos: v.filter((x) => x < dentro[0] || x > dentro[dentro.length - 1]) };
    },
    preparar: (e, av) => ({ ...e, datos: "paises", p: Math.round(mezcla(1, 50, tramo(av, 1, 1.9))) }),
    pasos: [
      { titulo: "Datos ordenados", texto: "Cada punto es un país, ubicado según su esperanza de vida en 2007." },
      { titulo: "Percentil 50", texto: (e, d) => `La línea deja por debajo a la mitad de los países. Ese valor, ${num(d.valor, 1)} años, es el percentil 50 o mediana.` },
      { titulo: "Cuartiles", texto: (e, d) => `Los percentiles 25, 50 y 75 forman cuatro grupos con la misma cantidad de países. El primer grupo abarca de ${num(d.v[0], 1)} a ${num(d.q[0], 1)} años y el último, de ${num(d.q[2], 1)} a ${num(d.v[d.v.length - 1], 1)}. Los grupos más cortos corresponden a las zonas donde los países tienen valores más parecidos.` },
      { titulo: "Caja", texto: (e, d) => `La caja va del primer al tercer cuartil y contiene a la mitad central de los países. Su largo es el rango intercuartílico, ${num(d.iqr, 1)} años. La línea interior es la mediana.` },
      { titulo: "Bigotes", texto: (e, d) => `Cada bigote llega hasta el último país que no se aleja de la caja más de 1.5 veces su largo. ${d.atipicos.length ? "Los que quedan más lejos se dibujan como puntos." : "Aquí llegan a los dos extremos, porque ningún país queda más lejos."}` },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), chico = this.compacto, S = POSICION[e.datos], x0 = 14, x1 = W - 14, sx = escala(...S.dominio, x0, x1);
      const rp = e.datos === "veinte" ? (chico ? 5.5 : 7.5) : chico ? 3.3 : 5.6, sep = 2 * rp + 1, base = chico ? 176 : 226, yc = base + (chico ? 34 : 46), hc = chico ? 26 : 34, y1 = yc + hc / 2 + (chico ? 18 : 22);
      // Cada punto conserva su valor exacto. Si se toca con otro, sube
      const filas = [], lugares = d.v.map((v) => {
        const x = sx(v); let n = 0;
        while (filas[n] !== undefined && x - filas[n] < sep) n++;
        filas[n] = x;
        return [x, base - rp - 2 - n * sep, v];
      });
      const grupos = guiado ? tramo(av, 2, 2.5) : 0, linP = guiado ? tramo(av, 1, 1.1) * (1 - grupos) : 1, xv = sx(d.valor);
      let s = capa(1, d.q.map((q, i) => linea(sx(q), 44, sx(q), yc - hc / 2, C.gris, 1.2, 'stroke-dasharray="4 4"' + ` opacity="${guiado ? grupos.toFixed(2) : e.datos === "veinte" || !chico ? 0.55 : 0.4}"`)).join(""));
      s += capa(1, lugares.map(([x, y, v]) => {
        const abajo = v < d.valor && linP > 0, g = d.q.filter((q) => v > q).length;
        return punto(x, y, rp, grupos > 0.5 ? [C.azul, C.petroleo, C.azul, C.petroleo][g] : abajo ? C.azul : guiado && av <= 1 ? C.gris : "#BDB1B8");
      }).join("") + linea(x0, base, x1, base, C.tinta, 1));
      s += capa(grupos, [d.v[0], ...d.q, d.v[d.v.length - 1]].slice(0, 4).map((a, i, l) => texto((sx(a) + (i < 3 ? sx(l[i + 1]) : x1)) / 2, 40, "25\u00a0%", "middle", `font-weight="600"${chico ? ' class="df-chico"' : ""}`)).join(""));
      // Diagrama de caja en la misma escala
      const caja = t(3, 3.7), big = t(4, 4.8), medio = sx(d.q[1]);
      s += capa(big, linea(mezcla(sx(d.q[0]), sx(d.bigotes[0]), big), yc, sx(d.q[0]), yc, C.tinta, 2) + linea(sx(d.q[2]), yc, mezcla(sx(d.q[2]), sx(d.bigotes[1]), big), yc, C.tinta, 2) + d.atipicos.map((v) => punto(sx(v), yc, chico ? 4 : 5, C.ocre)).join(""));
      const c0 = mezcla(medio, sx(d.q[0]), caja), c1 = mezcla(medio, sx(d.q[2]), caja);
      s += capa(caja, barra(c0, yc - hc / 2, c1 - c0, hc, "#D5DAFA", `rx="4" stroke="${C.tinta}" stroke-width="2"`) + linea(medio, yc - hc / 2, medio, yc + hc / 2, C.tinta, 3));
      s += ejeX(sx, y1, S.eje, { lista: Object.assign(e.datos === "paises" ? [40, 50, 60, 70, 80] : [0, 5, 10, 15, 20, 25, 30], { decimales: 0 }) });
      // El valor que corresponde al percentil elegido
      const der = xv > W * 0.58 || xv > W - 172, rot = `Percentil ${e.p}: ${num(d.valor, 1)}${S.unidad}`;
      s += capa(linP, linea(xv, 24, xv, guiado ? base : y1, C.magenta, 2) + texto(xv + (der ? -8 : 8), 20, rot, der ? "end" : "start", 'font-weight="600"') + (guiado ? "" : tirador(xv, base, C.magenta)));
      if (!guiado && !chico && e.datos === "paises" && e.p > 60 && e.p < 97) s += apunte(`${d.debajo} países quedan\npor debajo`, [sx(38), 66], [sx(56), 128], { curva: 0.2 });
      if (!guiado && !chico && e.datos === "veinte" && d.atipicos.length === 1 && e.max > 17 && xv < sx(e.max) - 150) s += apunte("dato atípico", [sx(e.max) - 122, yc - 30], [sx(e.max) - 7, yc - 4], { curva: 0.1 });
      this.g = { sx, d };
      return { alto: y1 + 46, svg: s };
    },
    arrastre: {
      empieza: (e, g, x) => Math.abs(x - g.sx(g.d.valor)) < 24,
      mueve(e, g, x) {
        const v = g.sx.inversa(x);
        let mejor = 1;
        for (let p = 1; p < 100; p++) if (Math.abs(E.cuantil(g.d.v, p / 100) - v) < Math.abs(E.cuantil(g.d.v, mejor / 100) - v)) mejor = p;
        e.p = mejor;
      },
    },
    nota: () => "La línea del percentil se puede arrastrar.",
    leyenda: (e) => [[C.azul, "Por debajo del percentil"], ...(e.datos === "veinte" && SIMS.percentiles.calcular(e).atipicos.length ? [[C.ocre, "Dato atípico"]] : [])],
    cifras: (e, d) => [[`Percentil ${e.p}`, `${num(d.valor, 1)}${POSICION[e.datos].unidad}`, C.magenta], ["Por debajo", `${d.debajo} de ${d.v.length}`, C.azul], ["Rango intercuartílico", num(d.iqr, 1)], ["Rango", num(d.rango, 1)]],
    lectura(e, d) {
      const S = POSICION[e.datos], nombre = { 25: " Es también el primer cuartil.", 50: " Es también la mediana.", 75: " Es también el tercer cuartil." }[e.p] || "";
      const inicio = `El ${e.p}\u00a0% de los ${S.casos} tiene un valor menor que ${num(d.valor, 1)}${S.unidad}, aproximadamente.${nombre}`;
      if (e.datos === "paises") return `${inicio} El Perú, con ${num(VIDA_PERU, 1)} años, está por ${VIDA_PERU < d.valor ? "debajo" : "encima"}.`;
      return `${inicio} ${d.atipicos.length ? `El dato más alto, ${num(e.max, 1)}, está lejos de los demás: aumenta el rango a ${num(d.rango, 1)}, pero el rango intercuartílico sigue en ${num(d.iqr, 1)}.` : `La mitad central de los datos ocupa ${num(d.iqr, 1)} de las ${num(d.rango, 1)} unidades que hay entre el menor y el mayor.`}`;
    },
    codigo: (e) => `${e.datos === "paises" ? 'gapminder = read_csv("datos/gapminder.csv")\nvalores = gapminder %>%\n  filter(year == 2007) %>%\n  pull(lifeExp)' : `valores = c(${VEINTE.join(", ")}, ${Number(e.max.toFixed(1))})`}\n\n# Percentil ${e.p}\nquantile(valores, ${e.p / 100})\n\n# Cuartiles, rango intercuartílico y rango\nquantile(valores)\nIQR(valores)\ndiff(range(valores))\n\nggplot(tibble(valores), aes(x = valores)) +\n  geom_boxplot(fill = "#D5DAFA")`,
  };

  // Curva de Lorenz y coeficiente de Gini --------------------------------------------------------------
  // Los repartos del capítulo 4: cinco hogares con el mismo ingreso total
  const HOGARES5 = ["A", "B", "C", "D", "E"], REPARTOS = { uno: [600, 600, 600, 600, 3600], dos: [0, 0, 2000, 2000, 2000], iguales: [1200, 1200, 1200, 1200, 1200], extremo: [0, 0, 0, 0, 6000] };
  const enHogares = (v) => Object.fromEntries(v.map((x, i) => [`h${i + 1}`, x]));
  function lorenz(v) {
    const orden = v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), total = v.reduce((a, b) => a + b, 0), puntos = [[0, 0]];
    let s = 0;
    orden.forEach(([x], i) => { s += x; puntos.push([(i + 1) / v.length, total ? s / total : 0]); });
    // Promedio de las diferencias entre todas las parejas, dividido entre el doble de la media
    let dif = 0;
    for (const a of v) for (const b of v) dif += Math.abs(a - b);
    return { orden: orden.map((o) => o[1]), total, puntos, gini: total ? dif / v.length ** 2 / (2 * total / v.length) : 0 };
  }
  SIMS.desigualdad = {
    miniatura: { compara: false },
    estado: { hogar: "5", ...enHogares(REPARTOS.uno), compara: false },
    controles: [
      { tipo: "acciones", grupo: "Reparto del ingreso", ops: [["Hogares iguales", (e, a) => a.llevar(enHogares(REPARTOS.iguales))], ["Grupo B", (e, a) => a.llevar(enHogares(REPARTOS.dos))], ["Un solo hogar", (e, a) => a.llevar(enHogares(REPARTOS.extremo))]] },
      { tipo: "opciones", k: "hogar", grupo: "Ingreso de un hogar", nombre: "Hogar", ops: HOGARES5.map((h, i) => [String(i + 1), h]) },
      ...HOGARES5.map((h, i) => ({ tipo: "rango", k: `h${i + 1}`, nombre: "Ingreso mensual (soles)", completo: `Ingreso mensual (soles), hogar ${h}`, min: 0, max: 6000, paso: 100, si: (e) => e.hogar === String(i + 1) })),
      { tipo: "acciones", ops: [["Pasar 200 soles del mayor al menor", (e, a) => {
        const v = HOGARES5.map((_, i) => e[`h${i + 1}`]), alto = v.indexOf(Math.max(...v)), bajo = v.indexOf(Math.min(...v)), monto = Math.min(200, 50 * Math.floor((v[alto] - v[bajo]) / 100));
        if (monto > 0) a.llevar({ [`h${alto + 1}`]: v[alto] - monto, [`h${bajo + 1}`]: v[bajo] + monto });
      }]] },
      { tipo: "interruptor", k: "compara", grupo: "Comparación", nombre: "Mostrar la curva del grupo A" },
    ],
    calcular(e) {
      const v = HOGARES5.map((_, i) => e[`h${i + 1}`]), l = lorenz(v);
      return { v, ...l, bajo: l.puntos[2][1], alto: l.total ? 1 - l.puntos[4][1] : 0 };
    },
    preparar(e, av) { const t = tramo(av, 4.1, 4.8); return { hogar: "5", compara: av > 4, ...enHogares(REPARTOS.uno.map((x, i) => mezcla(x, REPARTOS.dos[i], t))) }; },
    pasos: [
      { titulo: "Ingresos", texto: "Estos son los ingresos mensuales de cinco hogares. En total suman 6000 soles." },
      { titulo: "Curva de Lorenz", texto: "Los hogares se ordenan del ingreso más bajo al más alto y se suma lo que reciben. El primero, que representa al 20\u00a0% de los hogares, recibe el 10\u00a0% del total. Los cuatro primeros reúnen el 40\u00a0%." },
      { titulo: "Línea de igualdad", texto: "Si todos los hogares ganaran lo mismo, el 20\u00a0% recibiría el 20\u00a0% del ingreso, el 40\u00a0% recibiría el 40\u00a0% y la curva coincidiría con la diagonal." },
      { titulo: "Coeficiente de Gini", texto: "Es la parte del triángulo bajo la diagonal que ocupa el área sombreada. Aquí es 0.40, y sería mayor si la curva estuviera más lejos de la diagonal." },
      { titulo: "Curvas distintas con el mismo coeficiente", texto: "En este otro grupo, dos hogares no tienen ingresos y tres ganan 2000 soles. El coeficiente también es 0.40, aunque el reparto es distinto. Por eso conviene mostrar la curva y no informar solo el coeficiente." },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), chico = W < 560;
      // Ingresos de los hogares. En el teléfono van encima de la curva
      const anchoB = chico ? W - 8 : Math.min(250, W * 0.4), b0 = 4, altoB = chico ? 58 : 230, yb = 42 + altoB, sy = escala(0, 6000, yb, 42), paso = anchoB / 5, ancho = Math.min(38, paso * 0.68);
      let s = texto(2, 14, "Ingreso de cada hogar (soles)", "start", 'class="df-eje" data-eje="vertical"');
      const cimas = d.v.map((v, i) => {
        const x = b0 + paso * (i + 0.5), y = sy(v), elegido = !guiado && String(i + 1) === e.hogar;
        s += barra(x - ancho / 2, y, ancho, yb - y, elegido ? C.magenta : C.azul, 'rx="3"') + texto(x, y - 7, num(Math.round(v)), "middle", elegido ? 'font-weight="600"' : "") + texto(x, yb + 18, HOGARES5[i], "middle");
        return [x, y];
      });
      s += linea(b0, yb, b0 + anchoB, yb, C.tinta);
      // Curva de Lorenz
      const lado = chico ? Math.min(146, W - 150) : Math.min(262, W - anchoB - 96), x0 = chico ? 50 : anchoB + 74, y1 = chico ? yb + 58 + lado : 42 + lado, sx = escala(0, 1, x0, x0 + lado), sl = escala(0, 1, y1, y1 - lado), pc = { fmt: (v) => pct(v, 0) };
      let g = texto(chico ? 2 : x0 - 44, y1 - lado - (chico ? 14 : 28), "Ingreso acumulado", "start", 'class="df-eje" data-eje="vertical"') + ejeY(sl, x0, x0 + lado, "", { ...pc, lista: chico ? [0, 0.5, 1] : [0, 0.2, 0.4, 0.6, 0.8, 1] });
      g += ejeX(sx, y1, chico ? "" : "Hogares, del menor al mayor ingreso", { ...pc, lista: chico ? [0, 0.4, 0.8] : [0, 0.2, 0.4, 0.6, 0.8, 1] });
      if (chico) g += texto(x0 + lado / 2, y1 + 36, "Hogares, del menor al mayor ingreso", "middle", 'class="df-eje" data-eje="horizontal"');
      const pts = d.puntos.map(([a, b]) => [sx(a), sl(b)]);
      g += capa(t(3, 3.7), `<path d="${trazo([...pts, pts[0]])}Z" fill="${C.azul}" fill-opacity="0.24"/>`);
      g += capa(t(2, 2.6), linea(sx(0), sl(0), sx(1), sl(1), C.tinta, 1.4, 'stroke-dasharray="4 4"'));
      const otra = lorenz(REPARTOS.uno);
      g += capa(e.compara ? t(4, 4.3) : 0, camino(otra.puntos.map(([a, b]) => [sx(a), sl(b)]), C.ocre, 2.2, 'stroke-dasharray="6 4"'));
      // En la explicación, la curva se arma hogar por hogar
      for (let i = 0; i < 5; i++) {
        const q = t(1 + 0.16 * i, 1.16 + 0.16 * i), [a, b] = [pts[i], pts[i + 1]], elegido = !guiado && String(d.orden[i] + 1) === e.hogar;
        g += linea(a[0], a[1], mezcla(a[0], b[0], q), mezcla(a[1], b[1], q), elegido ? C.magenta : C.azul, q ? 3 : 0, 'stroke-linecap="round"') + punto(b[0], b[1], q > 0.95 ? 4.2 : 0, elegido ? C.magenta : C.azul, 'stroke="#fff" stroke-width="1.5"');
      }
      g += capa(t(3.5, 3.9), texto(chico ? x0 + lado + 14 : sx(0.03), chico ? y1 - lado / 2 : sl(0.92), `Gini: ${num(d.gini, 2)}`, "start", 'font-weight="600"'));
      s += capa(t(1, 1.3), g);
      if (!guiado && !chico && d.gini > 0.25 && !e.compara && W > 600) {
        const q = [0.6, (0.6 + d.puntos[3][1]) / 2];
        s += apunte("el área aumenta con\nla desigualdad", [sx(0.1), sl(0.66)], [sx(q[0]) - 6, sl(q[1]) - 2], { curva: 0.2 });
      }
      this.g = { cimas, sy, paso, b0, yb };
      return { alto: y1 + (chico ? 44 : 50), svg: s };
    },
    arrastre: {
      empieza(e, g, x, y) {
        const i = Math.floor((x - g.b0) / g.paso);
        if (i < 0 || i > 4 || y > g.yb + 6 || Math.abs(y - g.cimas[i][1]) > 26) return false;
        g.cual = String(i + 1);
        return true;
      },
      mueve(e, g, x, y) { e.hogar = g.cual; e[`h${g.cual}`] = 100 * Math.round(Math.max(0, Math.min(6000, g.sy.inversa(y))) / 100); },
    },
    nota: () => "El borde superior de cada barra se puede arrastrar.",
    leyenda: (e) => [[C.azul, "Reparto actual"], [C.magenta, "Hogar elegido"], ...(e.compara ? [[C.ocre, "Curva del grupo A"]] : [])],
    cifras: (e, d) => [["Coeficiente de Gini", num(d.gini, 2), C.azul], ["40\u00a0% más pobre", d.total ? pct(d.bajo) : "Sin calcular"], ["20\u00a0% más rico", d.total ? pct(d.alto) : "Sin calcular"]],
    lectura(e, d) {
      if (!d.total) return "Ningún hogar tiene ingresos, de modo que el coeficiente no se puede calcular.";
      if (d.gini < 0.005) return "Todos los hogares ganan lo mismo. La curva coincide con la diagonal y el coeficiente es 0.";
      const cruza = e.compara && (() => { const o = lorenz(REPARTOS.uno).puntos.map((q, i) => d.puntos[i][1] - q[1]); return Math.min(...o) < -0.001 && Math.max(...o) > 0.001; })();
      return `Los dos hogares con menos ingresos ${d.bajo ? `reciben el ${pct(d.bajo)} del total` : "no reciben nada"} y el de mayor ingreso${d.bajo ? "," : " recibe"} el ${pct(d.alto)}${d.bajo ? "" : " del total"}.${d.alto > 0.9999 ? " Con cinco hogares el coeficiente llega como máximo a 0.80. Con más hogares se acerca a 1." : ""}${cruza ? " Las dos curvas se cruzan, de modo que un reparto es más desigual en una parte de la población y el otro, en la otra." : ""}`;
    },
    codigo: (e, d) => `ingresos = c(${d.v.map(Math.round).join(", ")})\n\n# Promedio de las diferencias entre todas las parejas\ngini = function(x) {\n  diferencias = abs(outer(x, x, "-"))\n  mean(diferencias) / (2 * mean(x))\n}\ngini(ingresos)\n\n# Puntos de la curva de Lorenz\ntibble(ingreso = sort(ingresos)) %>%\n  mutate(hogares = row_number() / n() * 100,\n         acumulado = cumsum(ingreso) / sum(ingreso) * 100)`,
    pie: "El coeficiente de Gini va de 0, cuando todos reciben lo mismo, a valores cercanos a 1, cuando casi todo lo recibe una persona. Los datos son simulados.",
  };

  // Histograma y diagrama de caja ---------------------------------------------------------------------------
  const SERIES = {
    vida: { nombre: "Esperanza de vida", datos: D.vida, dom: [35, 85], ancho: 5, anchos: [1, 20, 1], eje: "Esperanza de vida en 2007 (años)", uno: "países", dec: 1,
      r: 'read_csv("datos/gapminder.csv") %>%\n  filter(year == 2007) %>%\n  mutate(valor = lifeExp)' },
    pib: { nombre: "PIB per cápita", datos: D.pib, dom: [0, 50000], ancho: 5000, anchos: [1000, 20000, 1000], eje: "PIB per cápita en 2007 (dólares)", uno: "países", dec: 0,
      r: 'read_csv("datos/gapminder.csv") %>%\n  filter(year == 2007) %>%\n  mutate(valor = gdpPercap)' },
    alturas: { nombre: "Estatura", datos: D.alturas, dom: [145, 205], ancho: 5, anchos: [1, 20, 1], eje: "Estatura (centímetros)", uno: "personas", dec: 1,
      r: 'read_csv("datos/alturas.csv") %>%\n  mutate(valor = alturas)' },
  };
  SIMS.histograma = {
    estado: { serie: "vida", ancho: 5 },
    alCambiar(e, k) { if (k === "serie") e.ancho = SERIES[e.serie].ancho; },
    controles: [
      { tipo: "lista", k: "serie", nombre: "Variable", grupos: [[null, Object.entries(SERIES).map(([k, v]) => [k, v.nombre])]] },
      { tipo: "rango", k: "ancho", nombre: "Ancho de cada intervalo", min: (e) => SERIES[e.serie].anchos[0], max: (e) => SERIES[e.serie].anchos[1], paso: (e) => SERIES[e.serie].anchos[2] },
    ],
    calcular(e) {
      const { datos: v, dom } = SERIES[e.serie], [q1, q2, q3] = [0.25, 0.5, 0.75].map((p) => E.cuantil(v, p)), ric = q3 - q1;
      const dentro = v.filter((x) => x >= q1 - 1.5 * ric && x <= q3 + 1.5 * ric);
      return { v, q1, q2, q3, ric, media: E.media(v), bajo: Math.min(...dentro), alto: Math.max(...dentro),
        fuera: v.filter((x) => x < q1 - 1.5 * ric || x > q3 + 1.5 * ric), barras: intervalos(v, dom[0], dom[1], e.ancho) };
    },
    dibujar(e, d, W, av) {
      const p = (i) => (av === undefined ? 1 : tramo(av, i, i + 1));
      const S = SERIES[e.serie], chico = this.compacto, x0 = 40, x1 = W - 22, y0 = chico ? 34 : 40, y1 = chico ? 190 : 260, sx = escala(...S.dom, x0, x1);
      const tope = Math.max(...d.barras.map((b) => b.cuenta)), sy = escala(0, tope * 1.08, y1, y0);
      let s = ejeY(sy, x0, x1, `Número de ${S.uno}`);
      const cajas = d.barras.map((b) => { const a = sx(b.desde), f = Math.min(x1, sx(b.hasta)); return columna(a + 0.7, sy(b.cuenta), f - a - 1.4, y1 - sy(b.cuenta), C.azul, 'fill-opacity="0.8"'); }).join("");
      s += capa(av === undefined ? 1 : tramo(av, 1.7, 2), cajas);
      if (av !== undefined && av < 2) {
        // Cada punto es un caso que sube hasta su intervalo
        const cuenta = d.barras.map(() => 0), u = E.azar(3), sube = p(1);
        s += capa(1 - tramo(av, 1.8, 2), d.v.map((v) => {
          const i = Math.min(cuenta.length - 1, Math.floor((v - S.dom[0]) / e.ancho + 1e-9)), r = cuenta[i]++;
          return punto(sx(v), mezcla(y1 - 5 - 14 * u(), sy(r + 0.5), sube), 3, C.azul, `fill-opacity="${(0.6 * p(0)).toFixed(2)}"`);
        }).join(""));
      }
      const yc = y1 + (chico ? 44 : 60), h = chico ? 24 : 30, corte = (v, t, ancla, dx) => linea(sx(v), y0, sx(v), yc + h / 2, C.magenta, 1.4, 'stroke-dasharray="4 3"') + (t ? texto(sx(v) + dx, y0 + (dx > 0 && sx(v) < x0 + 110 ? 10 : -6), t, ancla) : "");
      s += ejeX(sx, y1, "", { fmt: (v) => num(v) });
      s += capa(p(2), corte(d.q1) + corte(d.q2, "Mediana", d.q2 > (S.dom[0] + S.dom[1]) / 2 ? "end" : "start", d.q2 > (S.dom[0] + S.dom[1]) / 2 ? -5 : 5) + corte(d.q3));
      let caja = barra(sx(d.q1), yc - h / 2, sx(d.q3) - sx(d.q1), h, C.magenta, `fill-opacity="0.22" stroke="${C.magenta}" stroke-width="1.6" rx="3"`);
      caja += linea(sx(d.q2), yc - h / 2, sx(d.q2), yc + h / 2, C.magenta, 3);
      const b = p(3);
      caja += linea(sx(d.q1), yc, mezcla(sx(d.q1), sx(d.bajo), b), yc, C.magenta, 1.8) + linea(sx(d.q3), yc, mezcla(sx(d.q3), sx(d.alto), b), yc, C.magenta, 1.8);
      caja += capa(b, linea(sx(d.bajo), yc - 7, sx(d.bajo), yc + 7, C.magenta, 1.8) + linea(sx(d.alto), yc - 7, sx(d.alto), yc + 7, C.magenta, 1.8) + d.fuera.map((v) => punto(sx(v), yc, 3.4, C.tinta, 'fill-opacity="0.6"')).join(""));
      s += capa(p(2), caja) + capa(p(2), punto(sx(d.media), yc, 5, C.ocre, 'stroke="#fff" stroke-width="1.5"'));
      s += texto((x0 + x1) / 2, yc + h / 2 + 24, S.eje, "middle", 'class="df-eje" data-eje="horizontal"');
      if (av === undefined && !chico) {
        const t = "entre estas líneas está\nla mitad de los casos", y = y0 + 44;
        if (sx(d.q1) - x0 > 186) s += apunte(t, [x0 + 12, y0 + 24], [sx(d.q1) - 1, y + 10], { curva: 0.2 });
        else if (x1 - sx(d.q3) > 210) s += apunte(t, [sx(d.q3) + 50, y0 + 24], [sx(d.q3) + 1, y + 10], { curva: -0.2 });
      }
      return { alto: yc + h / 2 + 34, svg: s };
    },
    leyenda: [[C.azul, "Histograma"], [C.magenta, "Diagrama de caja"], [C.ocre, "Media"]],
    pasos: [
      { titulo: "Casos", texto: (e, d) => `Cada punto es uno de los ${d.v.length} casos, ubicado según su valor.` },
      { titulo: "Intervalos", texto: (e, d) => `El eje se divide en intervalos de ${num(e.ancho)}. La altura de cada barra es el número de casos que caen en el intervalo.` },
      { titulo: "Cuartiles", texto: "Tres valores dividen a los casos ordenados en cuatro partes con la misma cantidad. La caja va del primer cuartil al tercero y contiene a la mitad central." },
      { titulo: "Bigotes y valores atípicos", texto: "Cada bigote llega al último caso que no se aleja de la caja más de 1.5 veces su largo. Los que quedan más lejos se dibujan como atípicos." },
    ],
    cifras: (e, d) => { const f = (v) => num(v, SERIES[e.serie].dec); return [["Primer cuartil", f(d.q1), C.magenta], ["Mediana", f(d.q2), C.magenta], ["Tercer cuartil", f(d.q3), C.magenta], ["Media", f(d.media), C.ocre], ["Atípicos", num(d.fuera.length)]]; },
    lectura(e, d) {
      const n = d.barras.length, forma = { vida: "La media queda a la izquierda de la mediana, porque la reducen los países con una esperanza de vida baja.", pib: "La media queda muy a la derecha de la mediana, porque pocos países concentran los valores altos.", alturas: "La distribución es casi simétrica, por eso la media y la mediana están muy cerca." }[e.serie];
      const vista = n <= 4 ? "Con tan pocos intervalos no se distingue la forma de la distribución. " : n >= 40 ? "Con intervalos tan angostos caen pocos casos en cada uno, y las barras suben y bajan sin mostrar la forma general. " : "";
      return `${vista}${forma} El diagrama de caja no cambia con el ancho de los intervalos.`;
    },
    codigo: (e) => { const S = SERIES[e.serie]; return `datos = ${S.r}\n\nggplot(datos, aes(x = valor)) +\n  geom_histogram(binwidth = ${e.ancho}, boundary = ${S.dom[0]})\n\nggplot(datos, aes(x = valor)) +\n  geom_boxplot()\n\nquantile(datos$valor)`; },
  };

  // Asimetría y curtosis -------------------------------------------------------------------------------------------
  // Valores igualmente repartidos en cada distribución, los mismos que da ppoints(1000) en R
  const REPARTO = Array.from({ length: 1000 }, (_, i) => (i + 0.5) / 1000), MEDIOS = Array.from({ length: 500 }, (_, i) => (i + 0.5) / 500);
  const SIMULADA = (nombre, datos, r) => ({ nombre, datos, uno: "valores", dec: 2, r: `tibble(valor = ${r})`, simulada: true });
  const MOLDES = {
    vida: SERIES.vida, pib: SERIES.pib, alturas: SERIES.alturas,
    normal: SIMULADA("Normal", REPARTO.map((p) => E.qnorm(p)), "qnorm(ppoints(1000))"),
    uniforme: SIMULADA("Uniforme", REPARTO, "ppoints(1000)"),
    exponencial: SIMULADA("Exponencial", REPARTO.map((p) => -Math.log(1 - p)), "qexp(ppoints(1000))"),
    colas: SIMULADA("t con 5 grados de libertad", REPARTO.map((p) => E.qt(p, 5)), "qt(ppoints(1000), df = 5)"),
    dos: SIMULADA("Dos grupos separados", [...MEDIOS.map((p) => E.qnorm(p) - 2), ...MEDIOS.map((p) => E.qnorm(p) + 2)], "c(qnorm(ppoints(500), mean = -2),\n                         qnorm(ppoints(500), mean = 2))"),
  };
  const formaDe = (v) => {
    const m = E.media(v), s = Math.sqrt(v.reduce((t, x) => t + (x - m) ** 2, 0) / v.length), z = v.map((x) => (x - m) / s);
    return { m, s, z, A: z.reduce((t, x) => t + x ** 3, 0) / v.length, K: z.reduce((t, x) => t + x ** 4, 0) / v.length };
  };
  const BORDES = Array.from({ length: 64 }, (_, i) => -8 + i * 0.25);
  SIMS["forma-distribucion"] = {
    estado: { datos: "vida", medida: "asimetria", extra: 0 },
    controles: [
      { tipo: "lista", k: "datos", nombre: "Datos", grupos: [["Bases del libro", ["vida", "pib", "alturas"]], ["Distribuciones simuladas", ["normal", "uniforme", "exponencial", "colas", "dos"]]].map(([t, l]) => [t, l.map((k) => [k, MOLDES[k].nombre])]) },
      { tipo: "opciones", k: "medida", nombre: "Medida", ops: [["asimetria", "Asimetría"], ["curtosis", "Curtosis"]] },
      { tipo: "rango", k: "extra", nombre: "Caso agregado", min: -8, max: 8, paso: 1, fmt: (v) => (v ? `${num(v)} ${Math.abs(v) === 1 ? "desviación" : "desviaciones"}` : "Ninguno") },
    ],
    calcular(e) {
      const S = MOLDES[e.datos], base = formaDe(S.datos), v = e.extra ? [...S.datos, base.m + e.extra * base.s] : S.datos, f = e.extra ? formaDe(v) : base, n = v.length;
      const barras = BORDES.map(() => ({ n: 0, c3: 0, c4: 0 }));
      let izq = 0, der = 0, lejos = 0, ap = 0;
      f.z.forEach((z) => {
        const b = barras[Math.max(0, Math.min(63, Math.floor((z + 8) / 0.25 + 1e-9)))], c3 = z ** 3 / n, c4 = z ** 4 / n;
        b.n++; b.c3 += c3; b.c4 += c4;
        if (z < 0) izq += c3; else der += c3;
        if (Math.abs(z) > 2) { lejos++; ap += c4; }
      });
      return { S, base, f, n, barras, izq, der, lejos, aporte: ap / f.K, mediana: E.cuantil(v, 0.5), zx: e.extra ? f.z[n - 1] : 0, lim: Math.max(4, Math.max(...f.z.map(Math.abs)) + 0.3) };
    },
    preparar: (e, av) => ({ ...e, medida: av > 3 ? "curtosis" : "asimetria", extra: av > 4 ? 6 * tramo(av, 4.1, 4.9) : 0 }),
    pasos: [
      { titulo: "Distancia a la media", texto: (e, d) => `El eje mide cuántas desviaciones estándar separan a cada caso de la media. La media de ${d.S.simulada ? "estos valores" : "estos datos"} es ${num(d.f.m, d.S.dec)} y queda en 0.` },
      { titulo: "Aporte de cada caso", texto: "Para la asimetría, cada distancia se eleva al cubo. Los casos por debajo de la media restan, los que están por encima suman, y los más alejados cuentan mucho más." },
      { titulo: "Asimetría", texto: (e, d) => `Los casos por debajo de la media aportan ${num(d.izq, 2)} y los que están por encima, ${num(d.der, 2)}. La suma es la asimetría: ${num(d.f.A, 2)}.` },
      { titulo: "Curtosis", texto: (e, d) => `Para la curtosis, la distancia se eleva a la cuarta potencia y todos los casos suman. Los que están a más de 2 desviaciones son el ${pct(d.lejos / d.n)} y aportan el ${pct(d.aporte)} del total, que es ${num(d.f.K, 2)}.` },
      { titulo: "Un caso agregado", texto: (e, d) => `Se agrega un solo caso, a 6 desviaciones estándar de la media. La curtosis pasa de ${num(d.base.K, 2)} a ${num(d.f.K, 2)}, aunque los demás casos son los mismos.` },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), g = guiado ? tramo(av, 3, 3.8) : e.medida === "curtosis" ? 1 : 0, chico = this.compacto;
      const x0 = 48, x1 = W - 12, sx = escala(-d.lim, d.lim, x0, x1), y0 = chico ? 26 : 34, y1 = y0 + (chico ? 84 : 124), y2 = y1 + (chico ? 60 : 78), y3 = y2 + (chico ? 96 : 134);
      const tope = Math.max(...d.barras.map((b) => b.n)) / d.n, sy = escala(0, tope * 1.08, y1, y0);
      const m3 = Math.max(...d.barras.map((b) => Math.abs(b.c3))) * 1.42, m4 = Math.max(...d.barras.map((b) => b.c4)) * 1.12, sc = escala(mezcla(-m3, 0, g), mezcla(m3, m4, g), y3, y2);
      const ticks = [-8, -6, -4, -2, 0, 2, 4, 6, 8].filter((v) => Math.abs(v) <= d.lim);
      let s = ejeY(sy, x0, x1, `Porcentaje de los ${d.S.uno}`, { cantidad: 3, fmt: (v) => pct(v, 0) });
      let arriba = "", abajo = "";
      const tono = (z) => window.Datafora.tinte(z < 0 ? C.azul : C.magenta, Math.abs(z) > 2 ? C.magenta : C.gris, g);
      d.barras.forEach((b, i) => {
        const z = BORDES[i], a = Math.max(x0, sx(z)), f = Math.min(x1, sx(z + 0.25)), w = Math.max(0, f - a - 1), ve = w > 0 && b.n > 0, c = guiado && av < 1 ? window.Datafora.tinte(C.gris, tono(z + 0.1), tramo(av, 0.8, 1)) : tono(z + 0.1);
        arriba += ve ? barra(a + 0.5, sy(b.n / d.n), w, y1 - sy(b.n / d.n), c, 'fill-opacity="0.75"') : barra(sx(0), y1, 0, 0, c, 'fill-opacity="0.75"');
        const v = mezcla(b.c3, b.c4, g) * t(1, 1.8), h = sc(v), cero = sc(0);
        abajo += ve ? barra(a + 0.5, Math.min(h, cero), w, Math.abs(h - cero), c) : barra(sx(0), cero, 0, 0, c);
      });
      s += capa(1, arriba) + capa(1, linea(sx(0), y0 - 4, sx(0), y1, C.tinta, 1.6, 'stroke-dasharray="5 4"') + texto(sx(0) + 6, y0 + 4, "Media"));
      s += capa(d.zx ? 1 : 0, punto(sx(d.zx), y1 - 6, 5.5, C.tinta, 'stroke="#fff" stroke-width="1.5"') + (this.impresa ? "" : texto(sx(d.zx), y1 - 18, "Caso agregado", d.zx > 0 ? "end" : "start")));
      s += ejeX(sx, y1, "", { lista: ticks });
      // Aporte de cada intervalo
      s += capa(t(1, 1.3), ejeY(sc, x0, x1, g > 0.5 ? "Aporte a la curtosis" : "Aporte a la asimetría", { cantidad: 4 }) + capa(1, abajo) + linea(x0, sc(0), x1, sc(0), C.tinta, 1.2));
      s += capa(t(2, 2.6) * (1 - g), texto(x0 + 8, y2 + 12, `Izquierda: ${num(d.izq, 2)}`, "start", 'font-weight="600"') + texto(x1 - 2, y2 + 12, `Derecha: ${num(d.der, 2)}`, "end", 'font-weight="600"'));
      s += capa(g * (guiado ? tramo(av, 3.6, 3.95) : 1), [-2, 2].map((v) => linea(sx(v), y2 + 8, sx(v), y3, C.tinta, 1.2, 'stroke-dasharray="3 4"')).join("") + texto(x1 - 2, y2 + 4, `A más de 2 desviaciones: ${pct(d.aporte)}`, "end", 'font-weight="600"'));
      s += ejeX(sx, y3, chico ? "Desviaciones estándar desde la media" : "Distancia a la media, en desviaciones estándar", { lista: ticks });
      if (!guiado && !chico) {
        // El intervalo que más aporta
        const c = d.barras.map((b) => (g ? b.c4 : b.c3)), i = c.reduce((m, v, k) => (Math.abs(v) > Math.abs(c[m]) ? k : m), 0), z = BORDES[i], izq = z < 0, borde = sx(izq ? z : z + 0.25), t = "los extremos\naportan más";
        if (g === 0 && (izq ? sx(BORDES[c.findIndex((v) => v)]) - x0 : x1 - sx(BORDES[c.findLastIndex((v) => v)] + 0.25)) > 90) s += izq ? apunte(t, [x0 + 8, y3 - 36], [borde, mezcla(sc(0), sc(c[i]), 0.6)]) : apunte(t, [x1 - 4, y2 + 36], [borde, mezcla(sc(0), sc(c[i]), 0.6)], { ancla: "end", curva: -0.22 });
      }
      return { alto: y3 + 48, svg: s };
    },
    leyenda: (e, d, impresa) => [...(e.medida === "curtosis" ? [[C.gris, "Hasta 2 desviaciones estándar"], [C.magenta, "Más de 2"]] : [[C.azul, "Debajo de la media"], [C.magenta, "Encima de la media"]]), ...(impresa && e.extra ? [[C.tinta, "Caso agregado"]] : [])],
    cifras: (e, d) => [["Asimetría", num(d.f.A, 2)], ["Curtosis", num(d.f.K, 2)], ["Media", num(d.f.m, d.S.dec)], ["Mediana", num(d.mediana, d.S.dec)]],
    lectura(e, d) {
      const { A, K } = d.f, k = e.medida === "curtosis", antes = num(k ? d.base.K : d.base.A, 2), hoy = num(k ? K : A, 2);
      const caso = !e.extra ? "" : antes === hoy ? ` El caso agregado casi no cambia la ${k ? "curtosis" : "asimetría"}.` : ` Un solo caso agregado cambia la ${k ? "curtosis" : "asimetría"} de ${antes} a ${hoy}.`;
      if (k) return `Los casos a más de 2 desviaciones estándar son el ${pct(d.lejos / d.n)} y aportan el ${pct(d.aporte)} de la curtosis. ${K > 3.3 ? "Es mayor que 3, el valor de una distribución normal: hay casos más alejados de la media." : K < 2.7 ? "Es menor que 3, el valor de una distribución normal: hay pocos casos muy alejados de la media." : "Es cercana a 3, el valor de una distribución normal."}${caso}`;
      if (Math.abs(A) < 0.1) return `La asimetría es casi 0 porque los dos lados se compensan. Eso no significa que los casos se concentren cerca de la media, y por eso conviene revisar también el gráfico.${caso}`;
      const dif = d.f.m - d.mediana, clara = Math.abs(dif) > 0.02 * d.f.s;
      return `La asimetría es ${Math.abs(A) < 0.5 ? "ligeramente " : ""}${A > 0 ? "positiva: los casos más alejados están por encima de la media" : "negativa: los casos más alejados están por debajo de la media"}.${clara ? ` ${dif > 0 === A > 0 ? "La" : "Sin embargo, la"} media queda por ${dif > 0 ? "encima" : "debajo"} de la mediana.` : ""}${caso}`;
    },
    codigo: (e, d) => `datos = ${d.S.r}\n\nx = datos$valor\n${e.extra ? `# Un caso a ${e.extra} desviaciones estándar de la media\nx = c(x, mean(x) + ${e.extra} * sqrt(mean((x - mean(x))^2)))\n` : ""}\n# Distancia a la media, en desviaciones estándar\nz = (x - mean(x)) / sqrt(mean((x - mean(x))^2))\n\nmean(z^3)  # asimetría, igual que skewness() de dlookr\nmean(z^4)  # curtosis, igual que kurtosis() de dlookr`,
    pie: "Las distribuciones simuladas tienen 1000 valores. La desviación estándar divide entre el número de casos, como en las fórmulas de estas dos medidas. El caso agregado puede tomar un valor imposible, como ocurre con un error de registro.",
  };

  // Gráficos y escalas -----------------------------------------------------------------------------------------
  // Resumen de gapminder.csv por continente en 2007
  const CONTINENTES = ["África", "América", "Asia", "Europa", "Oceanía"];
  const CUADROS = {
    vida: { nombre: "Esperanza de vida", valores: [54.8060385, 73.60812, 70.7284848, 77.6486, 80.7195], dec: 1, eje: "Esperanza de vida media en 2007 (años)", tope: 90, corte: [50, 5], que: "La esperanza de vida", y: "mean(lifeExp)", total: false },
    pib: { nombre: "PIB per cápita", valores: [3089.03260, 11003.0316, 12473.0269, 25054.4816, 29810.1882], dec: 0, eje: "PIB per cápita medio en 2007 (dólares)", tope: 35000, corte: [3000, 500], que: "El PIB per cápita", y: "mean(gdpPercap)", total: false },
    paises: { nombre: "Número de países", valores: [52, 25, 33, 30, 2], dec: 0, eje: "Países de la base en 2007", tope: 60, corte: [0, 1], que: "El número de países", y: "n()", total: true },
  };
  const FORMAS = { barras: "Barras", puntos: "Puntos", torta: "Torta" }, COLOR_T = [C.azul, C.verde, C.petroleo, C.gris, C.tinta];
  SIMS["graficos-escalas"] = {
    estado: { variable: "vida", forma: "barras", inicio: 0, orden: "nombre" },
    miniatura: { inicio: 40, orden: "valor" },
    alCambiar(e, k) { if (k === "variable") e.inicio = 0; },
    controles: [
      { tipo: "lista", k: "variable", nombre: "Variable", grupos: [[null, Object.entries(CUADROS).map(([k, v]) => [k, v.nombre])]] },
      { tipo: "opciones", k: "forma", nombre: "Gráfico", ops: Object.entries(FORMAS) },
      { tipo: "rango", k: "inicio", nombre: "Inicio del eje vertical", min: 0, max: (e) => CUADROS[e.variable].corte[0], paso: (e) => CUADROS[e.variable].corte[1], fmt: (v) => num(v, 0), si: (e) => e.forma !== "torta" && CUADROS[e.variable].corte[0] > 0 },
      { tipo: "opciones", k: "orden", nombre: "Orden de los continentes", ops: [["nombre", "Alfabético"], ["valor", "Por valor"]] },
    ],
    calcular(e) {
      const V = CUADROS[e.variable], v = V.valores, mayor = v.indexOf(Math.max(...v)), menor = v.indexOf(Math.min(...v));
      const indices = v.map((_, i) => i), orden = e.orden === "valor" ? [...indices].sort((a, b) => v[b] - v[a]) : indices, total = v.reduce((s, x) => s + x, 0);
      const razon = v[mayor] / v[menor], dibujo = e.forma === "barras" ? (v[mayor] - e.inicio) / (v[menor] - e.inicio) : razon;
      return { V, v, mayor, menor, orden, lugar: indices.map((i) => orden.indexOf(i)), total, razon, dibujo };
    },
    preparar(e, av) {
      const corte = CUADROS[e.variable].corte[0] || 1;
      return { ...e, variable: corte > 1 ? e.variable : "vida", forma: av > 4 ? "torta" : av > 2 ? "puntos" : "barras", inicio: av > 1 && av <= 4 ? (corte > 1 ? corte : 50) * 0.8 : 0, orden: av > 3 ? "valor" : "nombre" };
    },
    pasos: [
      { titulo: "Valores", texto: (e, d) => `La altura de cada barra representa un valor. ${CONTINENTES[d.mayor]} tiene ${num(d.razon, 1)} veces el valor de ${CONTINENTES[d.menor]}, y su barra mide también ${num(d.razon, 1)} veces la otra.` },
      { titulo: "Eje recortado", texto: (e, d) => `Los datos son los mismos, pero el eje empieza en ${num(e.inicio, 0)}. Ahora la barra de ${CONTINENTES[d.mayor]} mide ${num(d.dibujo, 1)} veces la de ${CONTINENTES[d.menor]}.` },
      { titulo: "Puntos", texto: "Un punto se compara por su posición en el eje y no por su altura. Por eso el eje puede empezar en otro valor, siempre que sus números se lean con claridad." },
      { titulo: "Orden", texto: "Ordenar por valor permite ver el primero, el último y las distancias entre continentes. El orden alfabético es útil para ubicar un nombre en una lista larga." },
      { titulo: "Torta", texto: (e, d) => `Una torta muestra las partes de un total. ${d.V.que} no se suma entre continentes, así que el círculo completo no representa ningún total y las partes no se pueden interpretar.` },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, t = (a, b) => tramo(av, a, b), chico = W < 600, V = d.V, v = d.v;
      const x0 = V.tope > 999 ? 58 : 34, x1 = chico ? W - 6 : Math.round(W * 0.68), y0 = 34, y1 = chico ? 246 : 316;
      const inicio = guiado ? (av <= 2 ? e.inicio * t(1, 1.8) : e.inicio) : e.inicio, sy = escala(inicio, V.tope, y1, y0), cada = (x1 - x0) / 5, an = cada * 0.62;
      const sinOrden = v.map((_, i) => i), pos = v.map((_, i) => mezcla(sinOrden[i], [...sinOrden].sort((a, b) => v[b] - v[a]).indexOf(i), guiado ? t(3, 3.8) : e.orden === "valor" ? 1 : 0));
      const cx = (i) => x0 + cada * (pos[i] + 0.5), color = (i) => (i === d.mayor ? C.magenta : i === d.menor ? C.ocre : C.azul);
      const torta = guiado ? t(4, 4.5) : e.forma === "torta" ? 1 : 0, puntos = guiado ? t(2, 2.6) : e.forma === "puntos" ? 1 : 0;
      const lista = [inicio, ...marcas(inicio, V.tope, 5).filter((m) => m > inicio + (V.tope - inicio) * 0.07)];
      let g = ejeY(sy, x0, x1, V.eje, { lista });
      g += capa(1 - puntos, v.map((q, i) => columna(cx(i) - an / 2, sy(Math.max(q, inicio)), an, y1 - sy(Math.max(q, inicio)), color(i), 'fill-opacity="0.85"')).join(""));
      g += capa(puntos, v.map((q, i) => punto(cx(i), sy(q), chico ? 7 : 8, color(i))).join(""));
      g += capa(1, v.map((q, i) => texto(cx(i), sy(q) - (puntos > 0.5 ? 14 : 8), num(q, V.dec), "middle", 'font-weight="600"') + texto(cx(i), y1 + 18, CONTINENTES[i], "middle", W < 310 ? 'style="font-size:12px"' : "")).join(""));
      g += linea(x0, y1, x1, y1, C.tinta, 1);
      // Dos trazos en el eje avisan que no empieza en 0
      g += capa(inicio > 0 ? 1 : 0, linea(x0 - 6, y1 - 6, x0 + 6, y1 - 12, C.tinta, 2) + linea(x0 - 6, y1 - 12, x0 + 6, y1 - 18, C.tinta, 2));
      let s = capa(1 - torta, g), p = "";
      // Torta
      const R = chico ? 74 : 112, ox = chico ? W / 2 : (x0 + x1) / 2, oy = (y0 + y1) / 2 + 8;
      const angulos = v.map((q, i) => { const antes = v.reduce((a, w, j) => a + (pos[j] < pos[i] ? w : 0), 0); return [antes / d.total, (antes + q) / d.total].map((f) => 2 * Math.PI * f - Math.PI / 2); });
      p += texto(2, y0 - 12, V.eje, "start", 'class="df-eje" data-eje="vertical"');
      p += angulos.map(([a, b], i) => `<path d="M${P(ox)} ${P(oy)}L${P(ox + R * Math.cos(a))} ${P(oy + R * Math.sin(a))}A${R} ${R} 0 ${b - a > Math.PI ? 1 : 0} 1 ${P(ox + R * Math.cos(b))} ${P(oy + R * Math.sin(b))}Z" fill="${i === d.mayor ? C.magenta : i === d.menor ? C.ocre : COLOR_T[i]}" fill-opacity="0.85" stroke="#fff" stroke-width="2"/>`).join("");
      p += angulos.map(([a, b], i) => {
        const m = (a + b) / 2, lx = ox + (R + 12) * Math.cos(m), ly = oy + (R + 14) * Math.sin(m), c = Math.cos(m); const ancla = c > 0.2 ? "start" : c < -0.2 ? "end" : "middle", sube = Math.sin(m) < -0.5 ? 12 : 0;
        return texto(lx, ly + 2 - sube, CONTINENTES[i], ancla) + texto(lx, ly + 17 - sube, num(v[i], V.dec), ancla, 'font-weight="600"'); }).join("");
      s += capa(torta, p);

      // Cuántas veces mayor es un valor y cuántas veces lo parece
      const rx0 = chico ? 2 : x1 + 34, rx1 = W - 6, ry = chico ? y1 + 61 : y0 + 40, alto1 = chico ? 38 : 62, vista = (v[d.mayor] - inicio) / (v[d.menor] - inicio);
      const barrasNo = guiado ? tramo(av, 2, 2.4) : e.forma === "barras" ? 0 : 1, largo = (q) => ((rx1 - rx0 - 80) * q) / Math.max(4, d.razon, barrasNo < 1 ? vista : 0);
      let q = texto(rx0, ry - (chico ? 21 : 44), chico ? `${CONTINENTES[d.mayor]} respecto de ${CONTINENTES[d.menor]}` : CONTINENTES[d.mayor], "start", 'class="df-eje"') + (chico ? "" : texto(rx0, ry - 27, `respecto de ${CONTINENTES[d.menor]}`, "start", 'class="df-eje"'));
      const fila = (i, nombre, valor, c) => { const y = ry + i * alto1 + (chico ? 0 : 6); return texto(rx0, y + (chico ? 0 : -2), nombre) + barra(rx0, y + 6, largo(valor), 13, c, 'rx="3"') + texto(rx0 + largo(valor) + 7, y + 17, `${num(valor, 1)} veces`, "start", 'font-weight="600"'); };
      q += fila(0, "Según los valores", d.razon, C.petroleo) + capa(1 - barrasNo, fila(1, "Según las barras", vista, C.magenta));
      s += capa(1, q);
      if (!guiado && !chico && e.forma === "barras") {
        const y = ry + 2 * alto1 + 34, exagera = vista > 1.12 * d.razon;
        if (exagera || vista < 1.005 * d.razon) s += apunte(exagera ? "más diferencia que\nentre los valores" : "con el eje desde 0,\nlas dos coinciden", [rx0 + 24, y], [rx0 + 16, ry + alto1 + 28], { curva: -0.3 });
      }
      return { alto: chico ? ry + alto1 + 28 : y1 + 36, svg: s };
    },
    leyenda: [[C.magenta, "Valor más alto"], [C.ocre, "Valor más bajo"]],
    cifras: (e, d) => [["Valor más alto", num(d.v[d.mayor], d.V.dec), C.magenta], ["Valor más bajo", num(d.v[d.menor], d.V.dec), C.ocre], ["Razón de los valores", num(d.razon, 1)], ["Razón de las barras", e.forma === "barras" ? num(d.dibujo, 1) : "\u2013"]],
    lectura(e, d) {
      const [a, b] = [CONTINENTES[d.mayor], CONTINENTES[d.menor]];
      if (e.forma === "torta") return d.V.total ? `Los países suman ${num(d.total)} y cada parte es una proporción de ese total, de modo que se puede usar una torta. Las partes parecidas, como Asia y Europa, se comparan mejor con barras.`
        : `${d.V.que} no se suma entre continentes. El círculo completo no representa ningún total, y las partes se ven más parecidas o más distintas según cuántos continentes se incluyan.`;
      if (e.forma === "puntos") return e.inicio > 0 ? `Los puntos se comparan por su posición, y el eje puede empezar en ${num(e.inicio, 0)}. Los números del eje indican que la distancia entre ${a} y ${b} es de ${num(d.v[d.mayor] - d.v[d.menor], d.V.dec)}.` : `Los puntos se comparan por su posición. Con el eje desde 0 queda espacio sin usar, y las diferencias entre continentes se distinguen menos.`;
      return e.inicio > 0 ? `El valor de ${a} es ${num(d.razon, 1)} veces el de ${b}, pero su barra mide ${num(d.dibujo, 1)} veces la otra. Un eje que no empieza en 0 exagera las diferencias entre barras.` : `El eje empieza en 0, y la altura de las barras guarda la misma proporción que los valores: ${a} tiene ${num(d.razon, 1)} veces el valor de ${b}.`;
    },
    codigo(e, d) {
      const x = e.orden === "valor" ? "reorder(continent, -valor)" : "continent", datos = `resumen = read_csv("datos/gapminder.csv") %>%\n  filter(year == 2007) %>%\n  group_by(continent) %>%\n  summarise(valor = ${d.V.y})\n\n`, eje = `labs(x = NULL, y = "${d.V.eje}")`;
      if (e.forma === "torta") return `${datos}ggplot(resumen, aes(x = "", y = valor, fill = ${x})) +\n  geom_col(colour = "white") +\n  coord_polar(theta = "y") +\n  labs(x = NULL, y = NULL, fill = NULL)`;
      const desde = e.inicio > 0 ? ` +\n  coord_cartesian(ylim = c(${e.inicio}, NA))` : e.forma === "puntos" ? " +\n  expand_limits(y = 0)" : "";
      return `${datos}ggplot(resumen, aes(x = ${x}, y = valor)) +\n  ${e.forma === "barras" ? "geom_col()" : "geom_point(size = 4)"} +\n  ${eje}${desde}`;
    },
    pie: "Los valores salen de datos/gapminder.csv. Las medias por continente dan el mismo peso a cada país, sin importar su población.",
  };

  // Tablas de contingencia -------------------------------------------------------------------------------------
  // Los niveles y sus límites son los del capítulo: hasta 50 años, hasta 70 y más de 70
  const GRADOS = ["Baja", "Media", "Alta"], TODO = D.vidaPorContinente.reduce((s, v) => s + v.length, 0);
  const NIVEL = ["bajo", "medio", "alto"], DEL = ["de África", "de América", "de Asia", "de Europa", "de Oceanía"];
  SIMS["tablas-contingencia"] = {
    estado: { base: "fila", continente: "0", nivel: "0", baja: 50, alta: 70 },
    controles: [
      { tipo: "opciones", k: "base", nombre: "Contenido de la tabla", ops: [["conteo", "Conteo"], ["total", "% total"], ["fila", "% fila"], ["columna", "% columna"]] },
      { tipo: "lista", k: "continente", grupo: "Celda", nombre: "Continente", grupos: [["Continentes", CONTINENTES.map((c, i) => [String(i), c])]] },
      { tipo: "opciones", k: "nivel", nombre: "Esperanza de vida", ops: GRADOS.map((g, j) => [String(j), g]) },
      { tipo: "rango", k: "baja", grupo: "Límites de los niveles", nombre: "Baja, hasta", min: 45, max: 60, paso: 5, fmt: (v) => `${num(v)} años` },
      { tipo: "rango", k: "alta", nombre: "Alta, más de", min: 65, max: 80, paso: 5, fmt: (v) => `${num(v)} años` },
    ],
    calcular(e) {
      const tabla = D.vidaPorContinente.map((v) => { const f = [0, 0, 0]; for (const x of v) f[x <= e.baja ? 0 : x <= e.alta ? 1 : 2]++; return f; });
      const filas = tabla.map((f) => f.reduce((a, b) => a + b, 0)), columnas = [0, 1, 2].map((j) => tabla.reduce((s, f) => s + f[j], 0));
      const i = Number(e.continente), j = Number(e.nivel), n = tabla[i][j], entre = { conteo: TODO, total: TODO, fila: filas[i], columna: columnas[j] };
      const base = (a, b) => ({ conteo: TODO, total: TODO, fila: filas[a], columna: columnas[b] })[e.base];
      return { tabla, filas, columnas, i, j, n, entre, parte: tabla.map((f, a) => f.map((c, b) => c / base(a, b))), v: n / entre[e.base] };
    },
    preparar(e, av) {
      const celda = this.calcular(e).n ? {} : { continente: "0", nivel: "0" };
      return { ...e, ...celda, base: av <= 1 ? "conteo" : av <= 2 ? "total" : av <= 3 ? "fila" : "columna" };
    },
    pasos: [
      { titulo: "Conteos", texto: (e, d) => `Cada celda cuenta los países de un continente con un nivel de esperanza de vida. ${plural(d.n, "país", "países")} ${DEL[d.i]} ${d.n === 1 ? "tiene" : "tienen"} un nivel ${NIVEL[d.j]}.` },
      { titulo: "Porcentaje del total", texto: (e, d) => `Cada conteo se divide entre los ${TODO} países. Las 15 celdas suman 100\u00a0%, y la elegida es ${pct(d.n / TODO)}.` },
      { titulo: "Porcentaje por fila", texto: (e, d) => `Ahora cada conteo se divide entre los países de su continente. De los ${d.filas[d.i]} ${DEL[d.i]}, ${pct(d.n / d.filas[d.i])} tiene un nivel ${NIVEL[d.j]}. Cada fila suma 100\u00a0%.` },
      { titulo: "Porcentaje por columna", texto: (e, d) => `Aquí cada conteo se divide entre los países de su nivel. De los ${d.columnas[d.j]} con nivel ${NIVEL[d.j]}, ${pct(d.n / d.columnas[d.j])} está en ${CONTINENTES[d.i]}. Cada columna suma 100\u00a0%.` },
      { titulo: "Base del porcentaje", texto: (e, d) => `La parte coloreada de las tres barras es la misma: ${plural(d.n, "país", "países")}. El porcentaje cambia porque se calcula sobre un grupo distinto, y por eso siempre se informa con su base.` },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, t = (a, b) => (guiado ? tramo(av, a, b) : 1), chico = W < 480, fila = chico ? 25 : 32, y0 = chico ? 38 : 44, xa = chico ? 70 : 96, xt = W - (chico ? 58 : 84), ancho = (xt - xa) / 3;
      const parte = (v) => pct(v, v === 0 || v === 1 ? 0 : 1), dice = (n, base) => (e.base === "conteo" ? num(n) : parte(n / base)), cy = (a) => y0 + a * fila, cx = (b) => xa + b * ancho, medio = fila / 2 + 4.5;
      let s = texto((xa + xt) / 2, chico ? 13 : 15, "Esperanza de vida en 2007", "middle", 'class="df-eje"');
      GRADOS.forEach((g, b) => { s += texto(cx(b) + ancho / 2, y0 - 8, g, "middle", b === d.j ? 'font-weight="600"' : ""); });
      s += texto((xt + W) / 2, y0 - 8, "Total", "middle", 'class="df-eje"');
      d.tabla.forEach((f, a) => {
        s += texto(2, cy(a) + medio, CONTINENTES[a], "start", a === d.i ? 'font-weight="600"' : "");
        f.forEach((n, b) => {
          s += barra(cx(b) + 1, cy(a) + 1, ancho - 2, fila - 2, C.magenta, `rx="4" fill-opacity="${P(0.04 + 0.5 * d.parte[a][b])}"`) + texto(cx(b) + ancho / 2, cy(a) + medio, e.base === "conteo" ? num(n) : parte(d.parte[a][b]), "middle", `style="stroke-width:0"${a === d.i && b === d.j ? ' font-weight="600"' : ""}`);
        });
        s += texto((xt + W) / 2, cy(a) + medio, dice(d.filas[a], e.base === "fila" ? d.filas[a] : TODO), "middle", 'class="df-eje"');
      });
      const yt = cy(5) + 2;
      s += linea(2, yt, W - 2, yt, C.suave) + texto(2, yt + medio, "Total", "start", 'class="df-eje"');
      d.columnas.forEach((n, b) => { s += texto(cx(b) + ancho / 2, yt + medio, dice(n, e.base === "columna" ? n : TODO), "middle", 'class="df-eje"'); });
      s += texto((xt + W) / 2, yt + medio, dice(TODO, TODO), "middle", 'class="df-eje"');
      // El grupo que vale 100 % y, dentro de él, la celda elegida
      const marco = { conteo: [d.i, d.i + 1, d.j, d.j + 1], total: [0, 5, 0, 3], fila: [d.i, d.i + 1, 0, 3], columna: [0, 5, d.j, d.j + 1] }[e.base];
      s += `<rect x="${P(cx(marco[2]))}" y="${P(cy(marco[0]))}" width="${P((marco[3] - marco[2]) * ancho)}" height="${P((marco[1] - marco[0]) * fila)}" fill="none" stroke="${C.tinta}" stroke-width="1.6" rx="5"/>`;
      s += `<rect x="${P(cx(d.j) + 2)}" y="${P(cy(d.i) + 2)}" width="${P(ancho - 4)}" height="${P(fila - 4)}" fill="none" stroke="${C.magenta}" stroke-width="2.4" rx="4"/>`;
      // El mismo conteo comparado con tres grupos distintos
      const yb = yt + fila + (chico ? 26 : 36), cada = chico ? 37 : 44, grueso = chico ? 13 : 16, sx = escala(0, TODO, 2, W - (chico ? 52 : 66));
      const grupo = NIVEL[d.j], tres = [["total", `${d.n} de los ${TODO} países`, TODO, t(1, 1.8)], ["fila", `${d.n} de los ${d.filas[d.i]} países ${DEL[d.i]}`, d.filas[d.i], t(2, 2.8)], ["columna", d.columnas[d.j] === 1 ? `El país con nivel ${grupo}` : `${d.n} de los ${d.columnas[d.j]} países con nivel ${grupo}`, d.columnas[d.j], t(3, 3.8)]];
      tres.forEach(([k, nombre, n, ve], q) => {
        const y = yb + q * cada, activa = k === e.base;
        s += capa(ve, texto(2, y - 5, nombre, "start", activa ? 'font-weight="600"' : "") + barra(2, y, sx(n) - 2, grueso, C.gris, 'rx="3" fill-opacity="0.35"') + barra(2, y, Math.max(0.5, sx(d.n) - 2), grueso, C.magenta, `rx="3" fill-opacity="${activa || e.base === "conteo" ? 1 : 0.55}"`) + texto(sx(n) + 7, y + grueso - 2.5, parte(d.n / n), "start", activa ? 'font-weight="600"' : ""));
      });
      if (!guiado && !chico && d.n && sx(d.columnas[d.j]) < 170) s += apunte("los mismos países, comparados\ncon tres grupos distintos", [272, yb + 2 * cada + 1], [Math.max(sx(d.columnas[d.j]) + 62, 80), yb + 2 * cada + grueso - 6], { curva: 0 });
      return { alto: yb + 3 * cada - (chico ? 16 : 18), svg: s };
    },
    leyenda: [[C.magenta, "Celda elegida"], [C.gris, "Resto del grupo"]],
    cifras: (e, d) => [["Países en la celda", num(d.n), C.magenta], ["Del total", pct(d.n / TODO)], ["De la fila", pct(d.n / d.filas[d.i])], ["De la columna", pct(d.n / d.columnas[d.j])]],
    lectura(e, d) {
      const nivel = `esperanza de vida ${GRADOS[d.j].toLowerCase()}`, paises = plural(d.n, "país", "países"), parte = d.n ? pct(d.v) : "ninguno";
      if (e.base === "conteo") return `${paises} ${DEL[d.i]} ${d.n === 1 ? "tiene" : "tienen"} una ${nivel}. Con los conteos es difícil comparar continentes, porque no tienen la misma cantidad de países: África tiene ${d.filas[0]} y Oceanía, ${d.filas[4]}.`;
      if (e.base === "total") return `De los ${TODO} países, ${parte} está en ${CONTINENTES[d.i]} y tiene una ${nivel}. Este porcentaje también depende de cuántos países tiene el continente.`;
      if (e.base === "fila") return `De los ${d.filas[d.i]} países ${DEL[d.i]}, ${parte} tiene una ${nivel}. Los porcentajes por fila permiten comparar los continentes entre sí.`;
      return `De los ${d.columnas[d.j]} países con ${nivel}, ${parte} está en ${CONTINENTES[d.i]}.${d.n ? ` Ese porcentaje es distinto de la parte de ${CONTINENTES[d.i]} con ese nivel, que es ${pct(d.n / d.filas[d.i])}.` : ""}`;
    },
    codigo: (e) => `paises = read_csv("datos/gapminder.csv") %>%\n  filter(year == 2007) %>%\n  mutate(nivel = cut(lifeExp,\n                     breaks = c(0, ${e.baja}, ${e.alta}, Inf),\n                     labels = c("Baja", "Media", "Alta")))\n\ntabla = table(paises$continent, paises$nivel)\n${{ conteo: "addmargins(tabla)", total: "round(100 * prop.table(tabla), 1)", fila: "round(100 * prop.table(tabla, margin = 1), 1)", columna: "round(100 * prop.table(tabla, margin = 2), 1)" }[e.base]}`,
    pie: "Los límites iniciales son los del capítulo 4. Los datos salen de datos/gapminder.csv.",
  };

  // Barras con dos variables categóricas -----------------------------------------------------------------------
  // Los 142 países, con los mismos niveles del capítulo. Cada rectángulo es un continente en un nivel, y pasa de un gráfico a otro.
  const TONO_CONTINENTE = [C.magenta, C.azul, C.ocre, C.verde, C.petroleo], TONO_NIVEL = ["#e3b9ca", "#c4608a", "#a0134f"], INGLES = ["Africa", "Americas", "Asia", "Europe", "Oceania"];
  const POR_NIVEL = (e) => e.eje === "nivel", POSICION_GG = { apiladas: "stack", agrupadas: "dodge", proporcion: "fill" };
  SIMS["barras-dos-variables"] = {
    estado: { forma: "apiladas", eje: "nivel", continente: "0", nivel: "0", base: false },
    controles: [
      { tipo: "opciones", k: "forma", grupo: "Gráfico", nombre: "Tipo de barras", ops: [["apiladas", "Apiladas"], ["agrupadas", "Agrupadas"], ["proporcion", "Proporción"]] },
      { tipo: "opciones", k: "eje", nombre: "Variable del eje horizontal", ops: [["nivel", "Nivel"], ["continente", "Continente"]] },
      { tipo: "lista", k: "continente", si: POR_NIVEL, grupo: "Comparación", nombre: "Continente por comparar", grupos: [[null, CONTINENTES.map((c, i) => [String(i), c])]] },
      { tipo: "opciones", k: "nivel", si: (e) => !POR_NIVEL(e), nombre: "Nivel por comparar", ops: GRADOS.map((g, j) => [String(j), g]) },
      { tipo: "interruptor", k: "base", si: (e) => e.forma !== "agrupadas", nombre: "Colocarlo en la base" },
    ],
    calcular(e) {
      const porNivel = POR_NIVEL(e), tabla = D.vidaPorContinente.map((v) => { const f = [0, 0, 0]; for (const x of v) f[x <= 50 ? 0 : x <= 70 ? 1 : 2]++; return f; });
      const barras = porNivel ? GRADOS : CONTINENTES, partes = porNivel ? CONTINENTES : GRADOS, n = barras.map((_, b) => partes.map((_, c) => (porNivel ? tabla[c][b] : tabla[b][c])));
      const total = n.map((f) => f.reduce((a, b) => a + b, 0)), elegida = Number(porNivel ? e.continente : e.nivel), cuenta = n.map((f) => f[elegida]), parte = cuenta.map((v, b) => v / total[b]), mayor = (v) => v.indexOf(Math.max(...v));
      return { porNivel, barras, partes, n, total, elegida, cuenta, parte, mayorCuenta: mayor(cuenta), mayorParte: mayor(parte), suma: cuenta.reduce((a, b) => a + b, 0),
        quien: porNivel ? CONTINENTES[elegida] : `nivel ${NIVEL[elegida]}`, donde: (b) => (porNivel ? `nivel ${NIVEL[b]}` : CONTINENTES[b]) };
    },
    preparar: (e, av) => ({ eje: "nivel", continente: "0", nivel: "0", forma: av <= 2 ? "apiladas" : av <= 3 ? "agrupadas" : "proporcion", base: av > 4 }),
    pasos: [
      { titulo: "Una variable", texto: (e, d) => `Los ${TODO} países se reparten en tres niveles de esperanza de vida: ${d.total.slice(0, 2).join(", ")} y ${d.total[2]}. La altura de cada barra es su número de países.` },
      { titulo: "Barras apiladas", texto: () => "El color agrega una segunda variable, el continente. Cada barra conserva su altura y se divide en segmentos. El total de cada nivel se lee con facilidad. Los segmentos, en cambio, empiezan a alturas distintas y son difíciles de comparar." },
      { titulo: "Barras agrupadas", texto: (e, d) => `Los segmentos se colocan uno al lado del otro y todos parten de 0. Así se comparan los conteos: la mayor cantidad de países de África, ${d.cuenta[d.mayorCuenta]}, está en el nivel ${NIVEL[d.mayorCuenta]}.` },
      { titulo: "Barras de proporción", texto: (e, d) => `Cada barra pasa a medir 100\u00a0% y muestra cómo se compone cada nivel. África reúne ${pct(d.parte[0])} del nivel bajo y ${pct(d.parte[1])} del medio, aunque en el medio tiene más países.` },
      { titulo: "Segmento en la base", texto: () => "El segmento que está en la base es el único que parte de 0 en las tres barras. Conviene colocar ahí la categoría que interesa comparar." },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, chico = this.compacto, x0 = 52, x1 = W - 4, y0 = 26, y1 = y0 + (chico ? 210 : 260), B = d.barras.length, K = d.partes.length, ancho = (x1 - x0) / B, util = ancho * (B > 3 && chico ? 0.86 : 0.72);
      const techo = { apiladas: Math.max(...d.total) * 1.04, agrupadas: Math.max(...d.n.flat()) * 1.1, proporcion: 1.08 };
      // Lugar de cada rectángulo en cada gráfico: x, y, ancho y alto. ggplot apila el primer nivel arriba y el último en la base.
      const lugar = (forma, base) => d.n.map((f, b) => {
        const x = x0 + ancho * b + (ancho - util) / 2, alto = (v) => ((y1 - y0) * v) / techo[forma], orden = [...Array(K).keys()].reverse(), r = [];
        if (base) orden.sort((p, q) => (q === d.elegida) - (p === d.elegida));
        let suma = 0;
        for (const c of orden) {
          const v = forma === "proporcion" ? f[c] / d.total[b] : f[c];
          if (forma === "agrupadas") r[c] = [x + (util * c) / K, y1 - alto(v), util / K, alto(v)];
          else { r[c] = [x, y1 - alto(suma + v), util, alto(v)]; suma += v; }
        }
        return r;
      });
      const [de, a, t] = !guiado ? [null, lugar(e.forma, e.base && e.forma !== "agrupadas"), 1] : av <= 2 ? [null, lugar("apiladas", false), 1] : av <= 3 ? [lugar("apiladas", false), lugar("agrupadas", false), tramo(av, 2, 2.9)] : av <= 4 ? [lugar("agrupadas", false), lugar("proporcion", false), tramo(av, 3, 3.9)] : [lugar("proporcion", false), lugar("proporcion", true), tramo(av, 4, 4.9)];
      const tonos = d.porNivel ? TONO_CONTINENTE : TONO_NIVEL, color = guiado ? tramo(av, 1, 1.6) : 1, dice = (b) => (e.forma === "proporcion" ? pct(d.parte[b], chico || B > 3 ? 0 : 1) : num(d.cuenta[b]));
      const sy = escala(0, techo[e.forma], y1, y0), llega = guiado && av > 2 && av <= 4 ? tramo(av - Math.ceil(av) + 1, 0.4, 0.8) : 1;
      let s = capa(llega, ejeY(sy, x0, x1, e.forma === "proporcion" ? "Proporción de los países de cada barra" : "Número de países", e.forma === "proporcion" ? { lista: [0, 0.25, 0.5, 0.75, 1], fmt: (v) => pct(v, 0) } : { cantidad: 4 }));
      const caja = (b, c) => { const q = a[b][c]; return de ? q.map((v, i) => mezcla(de[b][c][i], v, t)) : q; };
      let encima = "", cifras = "";
      d.barras.forEach((nombre, b) => {
        for (let c = 0; c < K; c++) {
          const [x, y, w, h] = caja(b, c), propia = c === d.elegida;
          s += `<rect x="${P(x)}" y="${P(y)}" width="${P(w)}" height="${P(Math.max(0, h))}" fill="${tinte(C.gris, tonos[c], color)}" stroke="var(--df-fondo, #fff)" stroke-width="${h > 3 ? P(1.2 * color) : 0}"/>`;
          if (propia && (h > 0.5 || e.forma === "agrupadas")) {
            const dentro = h > 14.5 && w > 30, claro = d.porNivel ? c === 0 || c === 4 : c > 0;
            encima += `<rect x="${P(x)}" y="${P(y)}" width="${P(w)}" height="${P(Math.max(0, h))}" fill="none" stroke="${C.tinta}" stroke-width="${h > 0.5 ? P(2.2 * color) : 0}"/>`;
            cifras += texto(x + w / 2, dentro ? y + h / 2 + 5 : y - 6, dice(b), "middle", `font-weight="600" ${dentro ? `fill="${claro ? "#fff" : C.tinta}" style="stroke-width:0;fill:${claro ? "#fff" : C.tinta}"` : 'style="paint-order:stroke;stroke:var(--df-fondo, #fff);stroke-width:5px"'}`);
          }
        }
        s += texto(x0 + ancho * (b + 0.5), y1 + 20, nombre, "middle");
      });
      s += capa(1, encima) + capa(guiado ? (av <= 1 ? 0 : av <= 2 ? tramo(av, 1.5, 1.9) : tramo(av - Math.ceil(av) + 1, 0.85, 1)) : 1, cifras);
      if (guiado && av <= 2) s += capa(1 - tramo(av, 1, 1.4), d.total.map((v, b) => texto(x0 + ancho * (b + 0.5), sy(v) - 7, num(v), "middle", 'font-weight="600"')).join(""));
      s += linea(x0, y1, x1, y1, C.tinta2, 1.2) + texto((x0 + x1) / 2, y1 + 42, d.porNivel ? "Nivel de esperanza de vida" : "Continente", "middle", 'class="df-eje" data-eje="horizontal"');
      return { alto: y1 + 50, svg: s };
    },
    leyenda: (e) => (POR_NIVEL(e) ? CONTINENTES.map((c, i) => [TONO_CONTINENTE[i], c]) : GRADOS.map((g, i) => [TONO_NIVEL[i], `Nivel ${NIVEL[i]}`])),
    cifras: (e, d) => [[d.porNivel ? `Países ${DEL[d.elegida]}` : `Países de ${d.quien}`, num(d.suma)], ["Mayor cantidad", `${d.barras[d.mayorCuenta]}: ${num(d.cuenta[d.mayorCuenta])}`], ["Mayor proporción", `${d.barras[d.mayorParte]}: ${pct(d.parte[d.mayorParte])}`, C.magenta]],
    lectura(e, d) {
      const [a, b] = [d.mayorCuenta, d.mayorParte], otra = a !== b ? ` La mayor cantidad está en ${d.porNivel ? "el " : ""}${d.donde(a)} y la mayor proporción, en ${d.porNivel ? "el " : ""}${d.donde(b)}.` : "";
      if (e.forma === "agrupadas") return `Todas las barras parten de 0, así que los conteos se comparan con facilidad. En cambio, no se ve cuántos países suma cada ${d.porNivel ? "nivel" : "continente"}.${otra}`;
      const de = d.porNivel ? DEL[d.elegida] : `del ${d.quien}`, con = d.cuenta.flatMap((v, b) => (v ? [b] : []));
      // Altura en que empieza el segmento de cada barra que lo tiene. Las categorías posteriores se apilan debajo
      const inicios = con.map((b) => (e.base ? 0 : d.n[b].slice(d.elegida + 1).reduce((x, y) => x + y, 0) / (e.forma === "proporcion" ? d.total[b] : 1)));
      const sitio = con.length === 1 ? `Los países ${de}, con contorno, están todos en una sola barra.`
        : inicios.every((v) => v === 0) ? `Los segmentos ${de}, con contorno, están en la base y parten de 0. Por eso se pueden comparar entre barras.`
          : `Los segmentos ${de}, con contorno, empiezan a alturas distintas, y eso dificulta compararlos entre barras.`;
      if (e.forma === "apiladas") return `La altura de cada barra es su total de países. ${sitio}${otra}`;
      const menor = d.total.indexOf(Math.min(...d.total)), mas = d.total.indexOf(Math.max(...d.total));
      return `Todas las barras miden 100\u00a0% y muestran su composición. No indican que ${d.porNivel ? "el " : ""}${d.donde(menor)} reúne ${plural(d.total[menor], "país", "países")} y ${d.porNivel ? "el " : ""}${d.donde(mas)}, ${d.total[mas]}. ${sitio}`;
    },
    codigo(e, d) {
      const pone = e.base && e.forma !== "agrupadas", quien = d.porNivel ? INGLES[d.elegida] : GRADOS[d.elegida], v = d.porNivel ? "continent" : "nivel", color = pone ? `fct_relevel(${v}, "${quien}", after = Inf)` : v;
      return `paises = read_csv("datos/gapminder.csv") %>%\n  filter(year == 2007) %>%\n  mutate(nivel = cut(lifeExp,\n                     breaks = c(0, 50, 70, Inf),\n                     labels = c("Baja", "Media", "Alta")))\n\n${pone ? "# El último nivel de la variable se dibuja en la base\n" : ""}ggplot(paises, aes(x = ${d.porNivel ? "nivel" : "continent"},\n                   fill = ${color})) +\n  geom_bar(position = "${POSICION_GG[e.forma]}") +\n  labs(x = NULL, y = "${e.forma === "proporcion" ? "Proporción" : "Número de países"}", fill = NULL)`;
    },
    pie: "Los datos son los 142 países de datos/gapminder.csv en 2007. El nivel es bajo hasta 50 años, medio hasta 70 y alto por encima de 70.",
  };

  // Correlación ------------------------------------------------------------------
  SIMS.correlacion = {
    estado: { forma: "lineal", r: 0.7, n: 60, atipico: false, ax: 2.6, ay: -2.6, semilla: 12 },
    controles: [
      { tipo: "opciones", k: "forma", nombre: "Relación", ops: [["lineal", "Lineal"], ["curva", "Curva"]] },
      { tipo: "rango", k: "r", nombre: "Correlación (<i>r</i>)", min: -1, max: 1, paso: 0.05, fmt: (v) => num(v, 2), si: (e) => e.forma === "lineal" },
      { tipo: "rango", k: "n", nombre: "Número de casos", min: 10, max: 200, paso: 5 },
      { tipo: "acciones", ops: [["Generar otros datos", (e) => { e.semilla++; }]] },
      { tipo: "interruptor", k: "atipico", grupo: true, nombre: "Caso atípico" },
      { tipo: "rango", k: "ax", nombre: "Valor de X", min: -4, max: 4, paso: 0.1, fmt: (v) => num(v, 1), si: (e) => e.atipico },
      { tipo: "rango", k: "ay", nombre: "Valor de Y", min: -4, max: 4, paso: 0.1, fmt: (v) => num(v, 1), si: (e) => e.atipico },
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
    dibujar(e, d, W, av) {
      const alto = this.compacto ? 296 : Math.min(412, Math.max(312, W * 0.62)), x0 = 34, x1 = W - 10, y0 = 28, y1 = alto - 50;
      const sx = escala(-4.2, 4.2, x0, x1), sy = escala(-4.2, 4.2, y1, y0);
      let s = ejeX(sx, y1, "Variable X", { arriba: y0, lista: [-4, -2, 0, 2, 4] }) + ejeY(sy, x0, x1, "", { lista: [-4, -2, 0, 2, 4] });
      s += texto(2, y0 - 14, "Variable Y", "start", 'class="df-eje" data-eje="vertical"');
      const recta = (g, color, extra) => {
        // Extremos de la recta dentro del gráfico
        const y = (x) => g.intercepto + g.pendiente * x, cruces = g.pendiente ? [-4.2, 4.2].map((v) => (v - g.intercepto) / g.pendiente).sort((a, b) => a - b) : [-4.2, 4.2];
        const a = Math.max(-4.2, cruces[0]), b = Math.min(4.2, cruces[1]);
        return a < b ? camino([[sx(a), sy(y(a))], [sx(b), sy(y(b))]], color, 2, extra) : "";
      };
      if (av !== undefined) {
        // Cada caso forma un rectángulo con las dos medias. Su área es el producto de las desviaciones.
        const mx = E.media(d.x), my = E.media(d.y), n = d.x.length;
        const rect = (i, op) => {
          const signo = (d.x[i] - mx) * (d.y[i] - my) >= 0, xa = sx(mx), xb = sx(d.x[i]), ya = sy(my), yb = sy(d.y[i]);
          return barra(Math.min(xa, xb), Math.min(ya, yb), Math.abs(xa - xb), Math.abs(ya - yb), signo ? C.verde : C.ocre, `fill-opacity="${op}" stroke="${signo ? C.verde : C.ocre}" stroke-opacity="${Math.min(1, op * 4)}"`);
        };
        let uno = 0;
        d.x.forEach((v, i) => { if (v * d.y[i] > d.x[uno] * d.y[uno]) uno = i; });
        s += capa(tramo(av, 0, 0.6), linea(sx(mx), y0, sx(mx), y1, C.tinta2, 1.5, 'stroke-dasharray="5 4"') + linea(x0, sy(my), x1, sy(my), C.tinta2, 1.5, 'stroke-dasharray="5 4"') +
          texto(sx(mx) + 5, y1 - 6, "Media de X") + texto(x1 - 2, sy(my) - 6, "Media de Y", "end"));
        s += capa(tramo(av, 1, 1.8), rect(uno, 0.3));
        let otros = "";
        for (let i = 0; i < n; i++) if (i !== uno) otros += rect(i, P(0.08 * tramo(av, 2 + 0.7 * i / n, 2.3 + 0.7 * i / n)));
        s += capa(av > 2 ? 1 : 0, otros);
      }
      for (let i = 0; i < d.x.length; i++) {
        s += punto(sx(d.x[i]), sy(Math.max(-4.2, Math.min(4.2, d.y[i]))), 4, C.azul, 'fill-opacity="0.7" stroke="#fff" stroke-width="0.8"');
      }
      if (e.atipico) s += recta(d.base, C.tinta2, 'stroke-dasharray="4 5"');
      s += capa(av === undefined ? 1 : tramo(av, 3, 4), recta(d.todo, C.magenta, 'stroke-linecap="round"'));
      if (e.atipico) {
        s += tirador(sx(e.ax), sy(e.ay), C.magenta);
        this.g = { sx, sy };
      }
      if (av === undefined && !e.atipico && Math.abs(d.todo.pendiente) > 0.25) {
        const sube = d.todo.pendiente > 0, t = this.compacto ? "r indica qué tan cerca\nestán de la recta" : "mientras más cerca de 1 o \u22121 está r,\nmenos se alejan los casos de la recta", v = sube ? -1.7 : 1.7;
        s += apunte(t, [sube ? x0 + 14 : x1 - 8, y0 + (this.compacto ? 32 : 44)], [sx(v), sy(d.todo.intercepto + d.todo.pendiente * v) - 2], { ancla: sube ? "start" : "end", curva: sube ? -0.12 : 0.12 });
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
    preparar: (e) => ({ ...e, atipico: false }),
    pasos: [
      { titulo: "Medias", texto: "Las líneas punteadas marcan la media de cada variable y dividen el gráfico en cuatro partes. Sirven de referencia para ubicar cada caso." },
      { titulo: "Un caso", texto: "El caso señalado y las dos medias forman un rectángulo, cuya área es el producto de sus distancias a cada media. El área es positiva (verde) cuando el caso está por encima o por debajo de la media en las dos variables a la vez." },
      { titulo: "Todos los casos", texto: "El área es negativa (ocre) cuando un caso está por encima de la media en una variable y por debajo en la otra. Con todos los casos se puede comparar cuánta área hay de cada tipo." },
      { titulo: "Correlación", texto: (e, d) => `La correlación es el promedio de esas áreas cuando las dos variables se miden en desviaciones estándar. Aquí es ${num(d.todo.r, 2)}, porque ${Math.abs(d.todo.r) < 0.1 ? "las áreas positivas y negativas se compensan" : d.todo.r > 0 ? "predominan las áreas positivas" : "predominan las áreas negativas"}.` },
    ],
    nota: (e) => (e.atipico ? "El caso atípico se puede arrastrar." : ""),
    cifras: (e, d) => [["Correlación (<i>r</i>)", num(d.todo.r, 2), C.magenta],
      ...(e.atipico ? [["Sin el caso atípico", num(d.base.r, 2)]] : [])],
    lectura(e, d) {
      const r = d.todo.r;
      if (e.atipico) return `Un solo caso cambia la correlación de ${num(d.base.r, 2)} a ${num(r, 2)}. La línea punteada es la recta que se obtiene sin él. Antes de informar el coeficiente conviene revisar si ese caso es un error o un dato real.`;
      if (e.forma === "curva") return `X e Y están relacionadas y, sin embargo, la correlación es ${num(r, 2)}. El coeficiente mide relaciones lineales y esta es una curva, por lo que un valor cercano a 0 no permite descartar una relación.`;
      if (Math.abs(r) > 0.995) return "Todos los puntos están sobre la recta. Con el valor de X se puede calcular exactamente el de Y, algo que no ocurre con datos de encuestas.";
      if (Math.abs(r) < 0.025) return "No hay una relación lineal. Conocer el valor de X no ayuda a estimar el de Y con una recta.";
      return `Cuando X aumenta, Y tiende a ${r > 0 ? "aumentar" : "disminuir"}. Mientras más cerca está <i>r</i> de ${r > 0 ? "1" : "\u22121"}, menos se alejan los casos de la recta. El coeficiente describe la relación, pero no indica que una variable cause la otra.`;
    },
    codigo: (e) => e.forma === "lineal"
      ? `x = rnorm(${e.n})\ny = ${e.r.toFixed(2)} * x + sqrt(1 - ${e.r < 0 ? `(${e.r.toFixed(2)})` : e.r.toFixed(2)}^2) * rnorm(${e.n})\n${e.atipico ? `\n# Caso atípico\nx = c(x, ${e.ax})\ny = c(y, ${e.ay})\n` : ""}\ncor(x, y)\nplot(x, y)`
      : `x = seq(-2.4, 2.4, length.out = ${e.n})\ny = 0.95 * x^2 - 2.3 + rnorm(${e.n}, sd = 0.35)\n${e.atipico ? `\n# Caso atípico\nx = c(x, ${e.ax})\ny = c(y, ${e.ay})\n` : ""}\ncor(x, y)\nplot(x, y)`,
  };

  // Relaciones entre grupos y entre personas ------------------------------------------------------------
  // Como la figura del capítulo 4: tres distritos y 40 personas en cada uno
  const DISTRITOS = [1.8, 3.2, 4.6], POR_DISTRITO = 40, CENTRO_Y = 5.2, TONO_D = [C.azul, C.gris, C.magenta];
  const sentido = (b) => (Math.abs(b) < 0.05 ? 0 : Math.sign(b));
  SIMS["grupos-personas"] = {
    estado: { entre: 1.1, dentro: -1.4, ver: "distritos", todas: false, semilla: 3 },
    controles: [
      { tipo: "opciones", k: "ver", grupo: "Gráfico", nombre: "Cada punto representa", ops: [["distritos", "Un distrito"], ["personas", "Una persona"]] },
      { tipo: "interruptor", k: "todas", si: (e) => e.ver === "personas", nombre: "Recta con todas las personas" },
      { tipo: "rango", k: "entre", grupo: "Pendientes", nombre: "Entre los distritos", min: -1.5, max: 1.5, paso: 0.1, fmt: (v) => num(v, 1) },
      { tipo: "rango", k: "dentro", nombre: "Dentro de cada distrito", min: -1.5, max: 1.5, paso: 0.1, fmt: (v) => num(v, 1) },
      { tipo: "acciones", ops: [["Generar otras personas", (e) => { e.semilla++; }]] },
    ],
    calcular(e) {
      if (!this.memoria || this.memoria.semilla !== e.semilla) {
        // En cada distrito se quita del ruido lo que comparte con el ingreso: así la pendiente es exactamente la elegida
        const u = E.azar(e.semilla * 15485863 + 11), est = (v) => { const m = E.media(v), s = E.desviacion(v); return v.map((a) => (a - m) / s); };
        this.memoria = { semilla: e.semilla, partes: DISTRITOS.map(() => {
          const z = est(Array.from({ length: POR_DISTRITO }, () => E.rnorm(u))), r = z.map(() => E.rnorm(u)), g = E.regresion(z, r);
          return { z, r: est(r.map((v, i) => v - g.intercepto - g.pendiente * z[i])) };
        }) };
      }
      const centros = DISTRITOS.map((x) => [x, CENTRO_Y + e.entre * (x - DISTRITOS[1])]);
      const personas = this.memoria.partes.map((q, k) => q.z.map((z, i) => [centros[k][0] + 0.45 * z, centros[k][1] + e.dentro * 0.45 * z + 0.45 * q.r[i]]));
      const juntas = personas.flat(), todas = E.regresion(juntas.map((q) => q[0]), juntas.map((q) => q[1]));
      return { centros, personas, todas };
    },
    preparar: (e, av) => ({ ...e, entre: 1.1, dentro: -1.4, ver: av > 2 ? "personas" : "distritos", todas: false }),
    pasos: [
      { titulo: "Distritos", texto: "Cada punto es el promedio de un distrito: su ingreso y su apoyo a un programa social." },
      { titulo: "Relación entre los distritos", texto: "La recta es creciente. Por cada mil soles más de ingreso promedio, el apoyo del distrito es 1.1 puntos mayor." },
      { titulo: "Personas", texto: `Cada distrito resume a ${POR_DISTRITO} personas. Ahora cada una tiene su propio punto, con los mismos datos.` },
      { titulo: "Relación dentro de cada distrito", texto: "Las tres rectas son decrecientes. En un mismo distrito, quienes ganan mil soles más apoyan el programa 1.4 puntos menos." },
      { titulo: "Falacia ecológica", texto: "Con los datos por distrito se podría concluir, por error, que las personas con más ingresos apoyan más el programa. Atribuir a las personas una relación observada entre grupos se llama falacia ecológica." },
    ],
    dibujar(e, d, W, av) {
      const guiado = av !== undefined, chico = this.compacto, alto = chico ? 292 : 390, x0 = 34, x1 = W - 12, y0 = 34, y1 = alto - 50, sx = escala(0.4, 6, x0, x1), sy = escala(0, 10, y1, y0), gente = e.ver === "personas";
      const sale = guiado ? tramo(av, 2.1, 2.9) : gente ? 1 : 0, id = "df-recorte-distritos";
      let s = ejeY(sy, x0, x1, "Apoyo al programa (0 a 10)", { lista: Object.assign([0, 2, 4, 6, 8, 10], { decimales: 0 }) }) + ejeX(sx, y1, "Ingreso mensual (miles de soles)", { lista: Object.assign([1, 2, 3, 4, 5, 6], { decimales: 0 }) });
      s += `<clipPath id="${id}"><rect x="${x0}" y="${y0 - 6}" width="${x1 - x0}" height="${y1 - y0 + 6}"/></clipPath><g clip-path="url(#${id})">`;
      const tira = (b, x, y, a, h, color, grosor, extra) => linea(sx(a), sy(y + b * (a - x)), sx(h), sy(y + b * (h - x)), color, grosor, `stroke-linecap="round" ${extra || ""}`);
      // Las personas salen del promedio de su distrito
      d.personas.forEach((lista, k) => {
        const [cx, cy] = d.centros[k];
        s += capa(sale ? 1 : 0, lista.map(([a, b]) => punto(sx(mezcla(cx, a, sale)), sy(mezcla(cy, b, sale)), chico ? 3 : 3.8, TONO_D[k], 'fill-opacity="0.5"')).join(""));
      });
      const verDistritos = guiado ? tramo(av, 1, 1.7) * (1 - 0.72 * tramo(av, 2, 2.4)) : gente ? 0 : 1, largo = guiado ? tramo(av, 1, 1.8) : 1;
      s += capa(verDistritos, tira(e.entre, DISTRITOS[1], CENTRO_Y, 1, mezcla(1, 5.4, largo), C.tinta, 2.2));
      const dentro = guiado ? tramo(av, 3, 3.8) : gente ? 1 : 0;
      d.centros.forEach(([cx, cy], k) => { s += capa(dentro, tira(e.dentro, cx, cy, cx - 0.95, mezcla(cx - 0.95, cx + 0.95, dentro), TONO_D[k], 4)); });
      s += capa(!guiado && gente && e.todas ? 1 : 0, tira(d.todas.pendiente, DISTRITOS[1], CENTRO_Y, 0.6, 5.8, C.tinta, 2, 'stroke-dasharray="6 5"')) + "</g>";
      d.centros.forEach(([cx, cy], k) => {
        const y = sy(cy), abajo = e.entre >= 0;
        s += capa(1 - sale, punto(sx(cx), y, 10, TONO_D[k], 'stroke="#fff" stroke-width="2"') + texto(sx(cx) + 15, y + (abajo ? 18 : -10), `Distrito ${k + 1}`, "start", 'font-weight="600"'));
        if (!this.impresa) s += capa(sale, texto(sx(cx), y1 - 9, `Distrito ${k + 1}`, "middle", 'font-weight="600"'));
      });
      if (!guiado && !chico && !gente && sentido(e.entre) * sentido(e.dentro) < 0) s += apunte("dentro de un distrito, la\nrelación puede ser la contraria", [sx(0.75), sy(e.entre > 0 ? 8.7 : 2.6)], [sx(2.6) - 4, sy(CENTRO_Y - 0.6 * e.entre) + (e.entre > 0 ? -5 : 5)], { curva: e.entre > 0 ? -0.15 : 0.15 });
      this.g = { sx, sy, centros: d.centros, activo: !gente };
      return { alto, svg: s };
    },
    arrastre: {
      empieza(e, g, x, y) {
        const k = [0, 2].find((i) => g.activo && Math.hypot(x - g.sx(g.centros[i][0]), y - g.sy(g.centros[i][1])) < 26);
        if (k === undefined) return false;
        g.cual = k;
        return true;
      },
      mueve(e, g, x, y) { e.entre = Math.round(10 * Math.max(-1.5, Math.min(1.5, (g.sy.inversa(y) - CENTRO_Y) / (DISTRITOS[g.cual] - DISTRITOS[1])))) / 10; },
    },
    nota: (e) => (e.ver === "distritos" ? "Los distritos 1 y 3 se pueden arrastrar." : `Cada distrito tiene ${POR_DISTRITO} personas.`),
    leyenda: (e) => (e.ver === "distritos" ? [[C.tinta, "Recta entre los distritos"]] : [...TONO_D.map((c, k) => [c, `Distrito ${k + 1}`]), ...(e.todas ? [[C.tinta, "Recta con todas las personas"]] : [])]),
    cifras: (e, d) => [["Entre los distritos", num(e.entre, 1)], ...(e.ver === "personas" ? [["Dentro de cada distrito", num(e.dentro, 1)], ["Todas las personas", num(d.todas.pendiente, 1)]] : [])],
    lectura(e, d) {
      const a = sentido(e.entre), b = sentido(e.dentro), mas = (v) => (v > 0 ? "más" : "menos"), pts = (v) => `${num(Math.abs(v), 1)} ${num(Math.abs(v), 1) === "1.0" ? "punto" : "puntos"}`;
      const entre = a ? `Los distritos con más ingresos apoyan ${mas(a)} el programa: ${pts(e.entre)} por cada mil soles.` : "El apoyo es el mismo en los tres distritos.";
      if (e.ver === "distritos") return `${entre} Estos datos no indican qué ocurre entre las personas de un mismo distrito.`;
      const dentro = b ? `dentro de cada uno, quienes ganan más lo apoyan ${mas(b)}: ${pts(e.dentro)} por cada mil soles.` : "dentro de cada uno, el apoyo no depende del ingreso.";
      return `${entre} ${a === b ? "También" : "En cambio,"} ${dentro}${a && b && a !== b ? " Una conclusión sobre las personas a partir de los distritos sería falsa." : ""}`;
    },
    codigo: (e) => `# Tres distritos con ${POR_DISTRITO} personas en cada uno\npersonas = tibble(\n  distrito = rep(1:3, each = ${POR_DISTRITO}),\n  centro = c(1.8, 3.2, 4.6)[distrito],\n  ingreso = centro + rnorm(${3 * POR_DISTRITO}, 0, 0.45),\n  apoyo = 5.2 + ${Number(e.entre.toFixed(1))} * (centro - 3.2) +\n    ${Number(e.dentro.toFixed(1))} * (ingreso - centro) + rnorm(${3 * POR_DISTRITO}, 0, 0.45)\n)\n\n# Relación entre los distritos\npromedios = personas %>%\n  group_by(distrito) %>%\n  summarise(ingreso = mean(ingreso), apoyo = mean(apoyo))\ncoef(lm(apoyo ~ ingreso, data = promedios))\n\n# Relación dentro de cada distrito\ncoef(lm(apoyo ~ ingreso + factor(distrito), data = personas))\n\n# Todas las personas, sin distinguir su distrito\ncoef(lm(apoyo ~ ingreso, data = personas))`,
    pie: "Los datos son simulados. Las pendientes están en puntos de apoyo por cada mil soles de ingreso.",
  };

  // Capas de un gráfico de ggplot2 ------------------------------------------------------------------------------
  const PAISES_GG = D.pib.map((x, i) => [x, D.vida[i], Number(D.continente[i])]), COLOR_GG = [C.ocre, C.magenta, C.azul, C.verde, C.petroleo], NOMBRE_GG = ["África", "América", "Asia", "Europa", "Oceanía"];
  const COLOR_FIJO = "#A0134F", TEMA_GG = { gris: ["Gris", ""], minimal: ["Minimal", "theme_minimal()"], clasico: ["Clásico", "theme_classic()"] };
  const EJES_GG = { x: "PIB per cápita (dólares)", y: "Esperanza de vida (años)" };
  // Cada fila: componente, si está en el gráfico y su código. Las filas partidas son las del teléfono.
  const filasR = (e, chico) => {
    const porContinente = e.color === "continente";
    return [["Datos", true, ["ggplot(paises)"]],
      ["Estética", e.ejes, chico ? ["aes(x = gdpPercap,", `  y = lifeExp${porContinente ? ", color = continent" : ""})`] : [`aes(x = gdpPercap, y = lifeExp${porContinente ? ", color = continent" : ""})`]],
      ["Geometría", e.ejes && e.puntos, [e.color === "fijo" ? `geom_point(color = "${COLOR_FIJO}")` : "geom_point()"]],
      ["Estadística", e.ejes && e.tendencia, chico ? ['geom_smooth(method = "lm",', "  se = FALSE)"] : ['geom_smooth(method = "lm", se = FALSE)']],
      ["Escala", e.ejes && e.log, ["scale_x_log10()"]],
      ["Facetas", e.ejes && e.facetas, ["facet_wrap(~ continent)"]],
      ["Etiquetas", e.ejes && e.etiquetas, chico ? [`labs(x = "${EJES_GG.x}",`, `  y = "${EJES_GG.y}")`] : [`labs(x = "${EJES_GG.x}", y = "${EJES_GG.y}")`]],
      ["Tema", e.tema !== "gris", [TEMA_GG[e.tema][1]]]];
  };
  SIMS["capas-ggplot"] = {
    estado: { ejes: true, puntos: true, tendencia: false, color: "ninguno", log: false, facetas: false, etiquetas: false, tema: "gris" },
    miniatura: { color: "continente", log: true, tema: "minimal" },
    controles: [
      { tipo: "interruptor", k: "ejes", grupo: "Estética", nombre: "Variables en los ejes" },
      { tipo: "opciones", k: "color", si: (e) => e.ejes, nombre: "Color de los puntos", ops: [["ninguno", "Ninguno"], ["fijo", "Fijo"], ["continente", "Continente"]] },
      { tipo: "interruptor", k: "puntos", si: (e) => e.ejes, grupo: "Geometría y estadística", nombre: "Puntos" },
      { tipo: "interruptor", k: "tendencia", si: (e) => e.ejes, nombre: "Recta de tendencia" },
      { tipo: "interruptor", k: "log", si: (e) => e.ejes, grupo: "Otros componentes", nombre: "Escala logarítmica del PIB" },
      { tipo: "interruptor", k: "facetas", si: (e) => e.ejes, nombre: "Un panel por continente" },
      { tipo: "interruptor", k: "etiquetas", si: (e) => e.ejes, nombre: "Etiquetas de los ejes" },
      { tipo: "opciones", k: "tema", nombre: "Tema", ops: Object.entries(TEMA_GG).map(([k, v]) => [k, v[0]]) },
    ],
    calcular(e) {
      const f = e.log ? Math.log10 : (x) => x, porGrupo = e.color === "continente" || e.facetas;
      const rectas = (porGrupo ? [0, 1, 2, 3, 4] : [-1]).map((g) => {
        const q = PAISES_GG.filter((v) => g < 0 || v[2] === g), x = q.map((v) => v[0]), m = E.regresion(x.map(f), q.map((v) => v[1]));
        return { g, desde: Math.min(...x), hasta: Math.max(...x), a: m.intercepto, b: m.pendiente, en: (v) => m.intercepto + m.pendiente * f(v) };
      });
      const capas = filasR(e).filter((q) => q[1]).length, xs = D.pib.slice().sort((a, b) => a - b);
      return { rectas, capas, variables: e.ejes ? 2 + (porGrupo ? 1 : 0) : 0, paneles: e.ejes && e.facetas ? 5 : 1, mediana: (xs[70] + xs[71]) / 2 };
    },
    preparar(e, av) {
      const hay = (i) => av > i + 0.02;
      return { ...e, ejes: hay(1), puntos: hay(2), tendencia: false, log: hay(3), color: hay(4) ? "continente" : "ninguno", facetas: hay(5), etiquetas: hay(6), tema: hay(6) ? "minimal" : "gris" };
    },
    pasos: [
      { titulo: "Datos", texto: "<code>ggplot()</code> recibe la tabla con 142 países de 2007. El gráfico está vacío porque todavía no se indicó qué variables representar." },
      { titulo: "Estética", texto: "<code>aes()</code> asigna una variable a cada eje: el PIB per cápita al horizontal y la esperanza de vida al vertical." },
      { titulo: "Geometría", texto: "<code>geom_point()</code> dibuja un punto por cada país, en el lugar que indican sus dos variables." },
      { titulo: "Escala", texto: "<code>scale_x_log10()</code> cambia la escala del eje horizontal. Los países con un PIB bajo, que estaban muy juntos, se distinguen mejor." },
      { titulo: "Una variable más", texto: "<code>color = continent</code> va dentro de <code>aes()</code>, porque el color representa una variable de la tabla." },
      { titulo: "Facetas", texto: "<code>facet_wrap()</code> separa los países en un panel por continente. Los ejes son iguales, así que los paneles se pueden comparar." },
      { titulo: "Etiquetas y tema", texto: "<code>labs()</code> da a cada eje un nombre y una unidad. <code>theme_minimal()</code> cambia el aspecto. Los datos son los mismos." },
    ],
    dibujar(e, d, W, av) {
      const chico = this.compacto, guiado = av !== undefined, k = (i, v) => (guiado ? tramo(av, i, i + 0.8) : v ? 1 : 0);
      const [kEjes, kPuntos, kLog, kColor, kFac, kEti] = [k(1, e.ejes), k(2, e.ejes && e.puntos), k(3, e.log), k(4, e.color === "continente"), k(5, e.ejes && e.facetas), k(6, e.etiquetas)];
      // El código, con una fila por componente
      const angosto = W < 660, filas = filasR(e, angosto), alto = chico ? 15 : 18, xc = chico ? 74 : 104, letra = chico ? Math.min(12, (W - xc) / 22) : 13, ultima = filas.reduce((u, q, i) => (q[1] ? i : u), 0), sale = [1, kEjes, kPuntos, 1, kLog, kFac, kEti, kEti];
      let s = "", y = 12;
      // En papel van solo los nombres, en dos columnas: el código está en el capítulo
      if (this.impresa) filas.forEach(([nombre, si], i) => { s += texto(i > 3 ? 120 : 0, 12 + (i % 4) * 19, nombre, "start", `style="font-size:13px;font-weight:${si ? 600 : 400};opacity:${si ? 1 : 0.5}"`); });
      else filas.forEach(([nombre, si, codigo], i) => {
        s += texto(0, y, nombre, "start", `style="font-size:${chico ? 12 : 13}px;font-weight:${si ? 600 : 400};opacity:${si ? 1 : 0.55}"`);
        s += capa(si ? (guiado ? sale[i] : 1) : 0, codigo.map((q, j) => `<text x="${xc}" y="${P(y + j * alto)}" class="df-mono" style="font-size:${letra}px;white-space:pre">${sinSignos(q)}${i < ultima && j === codigo.length - 1 ? " +" : ""}</text>`).join(""));
        y += alto * (si ? codigo.length : 1);
      });
      // El gráfico
      const x0 = chico ? 24 : 30, x1 = W - 4, y0 = (this.impresa ? 88 : 12 + alto * (angosto ? 11 : 8)) + (chico ? 16 : 22), y1 = y0 + (chico ? 176 : 262), aire = chico ? 8 : 14, franja = chico ? 15 : 19, w = (x1 - x0 - 2 * aire) / 3, h = (y1 - y0 - aire - 2 * franja) / 2;
      const caja = (g) => { const c = g % 3, f = Math.floor(g / 3), b = y0 + franja + f * (h + franja + aire); return [x0 + c * (w + aire), x0 + c * (w + aire) + w, b, b + h]; };
      const VIDA = [35, 95], lineal = (v) => (v + 1500) / 53000, loga = (v) => (Math.log10(v) - Math.log10(200)) / (Math.log10(75000) - Math.log10(200)), parte = (v) => mezcla(lineal(v), loga(v), kLog);
      const enCaja = (b, x, v) => [b[0] + parte(x) * (b[1] - b[0]), b[3] - (v - VIDA[0]) / (VIDA[1] - VIDA[0]) * (b[3] - b[2])], todo = [x0, x1, y0, y1];
      const lugar = (g, x, v) => { const a = enCaja(todo, x, v), b = enCaja(caja(g), x, v); return [mezcla(a[0], b[0], kFac), mezcla(a[1], b[1], kFac)]; };
      const gris = e.tema === "gris" ? 1 : 0, malla = e.tema === "clasico" ? 0 : 1;
      const panel = (b, { nombre, ejeX: conX, ejeY: conY, pocos }) => {
        const marcasX = (log) => (log ? (pocos ? [1000, chico ? 20000 : 10000] : [1000, 3000, 10000, 30000]) : pocos ? [0, 40000] : angosto ? [0, 20000, 40000] : [0, 10000, 20000, 30000, 40000, 50000]), marcasY = [40, 60, 80];
        const enX = (v, log) => b[0] + (log ? loga(v) : lineal(v)) * (b[1] - b[0]), enY = (v) => enCaja(b, 1000, v)[1];
        const trama = gris ? "#fff" : C.suave;
        let q = capa(gris, barra(b[0], b[2], b[1] - b[0], b[3] - b[2], "#e4dde0", 'rx="0"'));
        q += capa(kEjes * malla, marcasY.map((v) => linea(b[0], enY(v), b[1], enY(v), trama, 1.2)).join(""));
        for (const log of [false, true]) {
          const op = kEjes * (log ? kLog : 1 - kLog);
          q += capa(op, (malla ? marcasX(log).map((v) => linea(enX(v, log), b[2], enX(v, log), b[3], trama, 1.2)).join("") : "") +
            (conX ? marcasX(log).map((v) => texto(enX(v, log), b[3] + 15, num(v), "middle", `style="font-size:12px"`)).join("") : ""));
        }
        if (conY) q += capa(kEjes, marcasY.map((v) => texto(b[0] - 5, enY(v) + 4, num(v), "end", `style="font-size:12px"`)).join(""));
        q += capa(kEjes * (e.tema === "clasico" ? 1 : 0), linea(b[0], b[3], b[1], b[3], C.tinta, 1.4) + linea(b[0], b[2], b[0], b[3], C.tinta, 1.4));
        return q + (nombre ? texto((b[0] + b[1]) / 2, b[2] - 5, nombre, "middle", `style="font-size:${chico ? 12 : 12.5}px;font-weight:600"`) : "");
      };
      s += capa(1 - kFac, panel(todo, { ejeX: true, ejeY: true }));
      s += capa(kFac, [0, 1, 2, 3, 4].map((g) => panel(caja(g), { nombre: ["Africa", "Americas", "Asia", "Europe", "Oceania"][g], ejeX: g >= 2, ejeY: g % 3 === 0, pocos: true })).join(""));
      const base = e.color === "fijo" ? COLOR_FIJO.toLowerCase() : C.tinta2;
      s += capa(kPuntos, [0, 1, 2, 3, 4].map((g) => trazos(PAISES_GG.filter((q) => q[2] === g).map((q) => { const [a, b] = lugar(g, q[0], q[1]); return `M${P(a)} ${P(b)}h0.01`; }).join(""), tinte(base, COLOR_GG[g], kColor), chico ? 5.5 : 7.5, 0.75)).join(""));
      const recta = (r) => { const q = []; for (let i = 0; i <= 40; i++) { const x = e.log ? r.desde * (r.hasta / r.desde) ** (i / 40) : mezcla(r.desde, r.hasta, i / 40), v = r.en(x); if (v >= VIDA[0] && v <= VIDA[1]) q.push(lugar(Math.max(0, r.g), x, v)); } return camino(q, e.color === "continente" ? COLOR_GG[r.g] : e.color === "fijo" ? C.azul : C.azul, chico ? 2.2 : 3); };
      s += capa(e.ejes && e.tendencia ? 1 : 0, d.rectas.map(recta).join(""));
      for (const [op, tx, ty] of [[kEjes * (1 - kEti), "gdpPercap", "lifeExp"], [kEjes * kEti, EJES_GG.x, EJES_GG.y]]) {
        s += capa(op, texto((x0 + x1) / 2, y1 + (chico ? 31 : 34), tx, "middle", 'class="df-eje" data-eje="horizontal"') + texto(0, y0 - (chico ? 5 : 8), ty, "start", 'class="df-eje" data-eje="vertical"'));
      }
      if (!guiado && !chico && e.ejes && e.puntos && !e.log && !e.facetas && !e.tendencia) {
        const [ax, ay] = enCaja(todo, 26000, 50), [bx, by] = enCaja(todo, d.mediana + 1200, 47);
        s += apunte("la mitad de los países\nestá en esta franja", [ax, ay], [bx, by], { curva: 0.2 });
      }
      return { alto: y1 + (chico ? 38 : 42), svg: s };
    },
    leyenda: (e) => (e.ejes && e.color === "continente" && (e.puntos || e.tendencia) ? NOMBRE_GG.map((q, i) => [COLOR_GG[i], q]) : []),
    cifras: (e, d) => [["Componentes", num(d.capas)], ["Variables", num(d.variables)], ["Paneles", num(d.paneles)]],
    lectura(e, d) {
      if (!e.ejes) return "Solo con los datos, el gráfico queda vacío. Falta <code>aes()</code>, que indica qué variable va en cada eje.";
      if (!e.puntos && !e.tendencia) return "Los ejes ya tienen sus variables, pero todavía falta una geometría que represente los datos, como <code>geom_point()</code>.";
      const uno = e.log ? "En la escala logarítmica, cada distancia igual del eje multiplica el PIB por un mismo número. Los países con un PIB bajo se distinguen mejor." : `La mitad de los países tiene un PIB per cápita menor que ${num(Math.round(d.mediana / 10) * 10)} dólares. Por eso se juntan a la izquierda.`;
      const dos = e.facetas ? "Cada continente tiene su panel, con los mismos ejes." : e.color === "continente" ? `El color representa una variable y va dentro de <code>aes()</code>.${e.tendencia ? " Por eso hay una recta por continente." : ""}` : e.color === "fijo" ? "El color fijo no representa ninguna variable y va fuera de <code>aes()</code>." : e.tendencia ? "La recta resume los 142 países." : "";
      return `${uno} ${dos}`.trim();
    },
    codigo(e) {
      const estetica = filasR(e)[1], resto = filasR(e).slice(2).filter((q) => q[1]).map((q) => q[2][0].replace('", y = "', '",\n       y = "'));
      return `# Países en 2007\npaises = read_csv("datos/gapminder.csv") %>%\n  filter(year == 2007)\n\n${[estetica[1] ? `ggplot(paises, ${estetica[2][0].replace(", y =", ",\n                   y =").replace(", color =", ",\n                   color =")})` : "ggplot(paises)", ...resto].join(" +\n  ")}`;
    },
    pie: "Los datos son los de 2007 en datos/gapminder.csv. En R, el signo + une los componentes.",
  };

  // Elección del gráfico ------------------------------------------------------------------------------------------
  // Para cada par de variables y gráfico: qué tan adecuado es y por qué. Los que no se dibujan devuelven un error en ggplot2.
  const ANIOS = D.vidaPorAnio.map((v, i) => [1952 + 5 * i, v]), GRAFICOS = { barras: "Barras", histograma: "Histograma", lineas: "Líneas", cajas: "Cajas", dispersion: "Dispersión" };
  const FALTA_Y = (f) => `R devuelve un error: <code>${f}()</code> necesita una variable en cada eje y aquí hay una sola.`;
  const PREGUNTAS = {
    continente: { nombre: "Continente", tipo: "Una categórica", x: "continent", ejes: ["Continente", "Países"], graficos: {
      barras: ["Adecuado", "Cada barra cuenta los países de un continente. Es un gráfico habitual para una variable categórica."],
      histograma: ["Con error", "R devuelve un error: el histograma agrupa números en intervalos, y el continente es una categoría."],
      lineas: ["Con error", FALTA_Y("geom_line")],
      cajas: ["Inadecuado", "R reemplaza los continentes por los números 1 a 5 y calcula su mediana. Ese resultado depende del orden alfabético y no describe los datos."],
      dispersion: ["Con error", FALTA_Y("geom_point")] } },
    vida: { nombre: "Esperanza de vida", tipo: "Una numérica", x: "lifeExp", ejes: ["Esperanza de vida (años)", "Países"], graficos: {
      barras: ["Inadecuado", "Hay una barra por cada valor distinto. Ningún país repite su esperanza de vida, así que las 142 barras miden 1."],
      histograma: ["Adecuado", "Cada barra cuenta los países de un intervalo de 5 años. Se ve la forma de la distribución: la mayor parte de los países está entre 70 y 85 años."],
      lineas: ["Con error", FALTA_Y("geom_line")],
      cajas: ["Posible", "La caja resume la mediana y los cuartiles. No muestra cuántos países hay en cada intervalo, y para eso es preferible el histograma."],
      dispersion: ["Con error", FALTA_Y("geom_point")] } },
    tiempo: { nombre: "Esperanza de vida promedio de cada año", tipo: "Numérica en el tiempo", x: "year", y: "lifeExp", ejes: ["Año", "Esperanza de vida promedio (años)"], graficos: {
      barras: ["Posible", "Las barras empiezan en 0 y permiten comparar los años. El cambio entre un año y otro se distingue mejor con una línea."],
      histograma: ["Con error", "R devuelve un error: el histograma usa una sola variable, porque la altura de las barras es el conteo."],
      lineas: ["Adecuado", "La línea une en orden los valores de una misma serie. Su inclinación indica en qué años el aumento fue más rápido."],
      cajas: ["Inadecuado", "La caja reúne los 12 años sin conservar su orden, de modo que no se puede saber si la esperanza de vida aumentó o disminuyó."],
      dispersion: ["Posible", "Se ven los 12 valores y su orden. La línea ayuda a seguirlos como una sola serie."] } },
    grupos: { nombre: "Esperanza de vida y continente", tipo: "Numérica y categórica", x: "continent", y: "lifeExp", ejes: ["Continente", "Esperanza de vida (años)"], graficos: {
      barras: ["Inadecuado", "<code>geom_col()</code> suma los valores de cada continente. La barra de África llega a 2850 porque reúne 52 países, aunque sea el continente con la esperanza de vida más baja."],
      histograma: ["Con error", "R devuelve un error: el histograma usa una sola variable. Con <code>facet_wrap()</code> se puede hacer uno por continente."],
      lineas: ["Inadecuado", "La línea une países distintos de un mismo continente. Solo se distinguen el valor más bajo y el más alto."],
      cajas: ["Adecuado", "Cada caja resume un continente, y todas usan el mismo eje. Se pueden comparar sus medianas y su dispersión."],
      dispersion: ["Posible", "Hay un punto por país, pero muchos se superponen. <code>geom_jitter()</code> los separa un poco."] } },
    dos: { nombre: "PIB per cápita y esperanza de vida", tipo: "Dos numéricas", x: "gdpPercap", y: "lifeExp", ejes: ["PIB per cápita (dólares)", "Esperanza de vida (años)"], graficos: {
      barras: ["Inadecuado", "Hay una barra por país y muchas se superponen. La relación entre las dos variables se distingue con dificultad."],
      histograma: ["Con error", "R devuelve un error: el histograma usa una sola variable. Se puede hacer uno para el PIB y otro para la esperanza de vida."],
      lineas: ["Inadecuado", "La línea une países distintos según su PIB. Las subidas y bajadas son diferencias entre un país y el siguiente."],
      cajas: ["Inadecuado", "La caja resume solo la esperanza de vida. El PIB está en el eje, pero no se usa."],
      dispersion: ["Adecuado", "Cada punto es un país. La esperanza de vida es mayor en los países con un PIB más alto, y la diferencia es más marcada entre los países con un PIB bajo."] } },
  };
  const GEOM = (p, g) => ({ barras: PREGUNTAS[p].y ? "geom_col()" : "geom_bar()", histograma: "geom_histogram(binwidth = 5, boundary = 0)", lineas: "geom_line()", cajas: "geom_boxplot()", dispersion: "geom_point()" })[g];
  const AES = (p) => { const q = PREGUNTAS[p]; return `aes(x = ${q.x}${q.y ? `, y = ${q.y}` : ""})`; };
  const RECUENTO = [0, 1, 2, 3, 4].map((g) => PAISES_GG.filter((q) => q[2] === g).length), SUMAS = [0, 1, 2, 3, 4].map((g) => PAISES_GG.reduce((s, q) => s + (q[2] === g ? q[1] : 0), 0));
  // Intervalos de 5 años que incluyen su límite superior, como en geom_histogram()
  const INTERVALOS = Array.from({ length: 10 }, (_, i) => D.vida.filter((v) => v > 35 + 5 * i && v <= 40 + 5 * i).length);
  const cajaDe = (v) => {
    const o = v.slice().sort((a, b) => a - b), [q1, m, q3] = [0.25, 0.5, 0.75].map((p) => E.cuantil(o, p)), l = 1.5 * (q3 - q1), dentro = o.filter((x) => x >= q1 - l && x <= q3 + l);
    return { q1, m, q3, a: dentro[0], b: dentro[dentro.length - 1], fuera: o.filter((x) => x < q1 - l || x > q3 + l) };
  };
  SIMS["eleccion-grafico"] = {
    estado: { ver: "continente", grafico: "barras" },
    miniatura: { ver: "grupos", grafico: "cajas" },
    controles: [
      { tipo: "lista", k: "ver", nombre: "Variables", grupos: [["Una variable", ["continente", "vida"].map((k) => [k, PREGUNTAS[k].nombre])], ["Dos variables", ["tiempo", "grupos", "dos"].map((k) => [k, PREGUNTAS[k].nombre])]] },
      { tipo: "lista", k: "grafico", nombre: "Gráfico", grupos: [[null, Object.entries(GRAFICOS)]] },
    ],
    calcular(e) {
      const [nivel, motivo] = PREGUNTAS[e.ver].graficos[e.grafico];
      return { nivel, motivo, filas: e.ver === "tiempo" ? 12 : 142, recuento: RECUENTO, sumas: SUMAS, intervalos: INTERVALOS, cajas: [0, 1, 2, 3, 4].map((g) => cajaDe(PAISES_GG.filter((q) => q[2] === g).map((q) => q[1]))), caja: cajaDe(e.ver === "tiempo" ? ANIOS.map((q) => q[1]) : D.vida) };
    },
    preparar(e, av) { const [ver, grafico] = [["continente", "barras"], ["vida", "histograma"], ["tiempo", "lineas"], ["grupos", "cajas"], ["dos", "dispersion"], ["grupos", "barras"]][Math.max(0, Math.min(5, Math.ceil(av) - 1))]; return { ...e, ver, grafico }; },
    pasos: [
      { titulo: "Una variable categórica", texto: "El continente es una categoría. Las barras cuentan cuántos países hay en cada una." },
      { titulo: "Una variable numérica", texto: "La esperanza de vida es un número. El histograma cuenta los países en intervalos de 5 años y muestra la forma de la distribución." },
      { titulo: "Una variable en el tiempo", texto: "Hay un promedio por año, de 1952 a 2007. La línea une los valores en orden y muestra cómo cambian." },
      { titulo: "Una numérica en varios grupos", texto: "Para comparar la esperanza de vida entre continentes, cada caja resume los países de uno de ellos." },
      { titulo: "Dos variables numéricas", texto: "Cada punto es un país. La dispersión muestra si la esperanza de vida cambia con el PIB per cápita y qué forma tiene esa relación." },
      { titulo: "Un gráfico que no responde la pregunta", texto: (e, d) => `Con las mismas variables que las cajas, estas barras suman la esperanza de vida de los países. África llega a ${num(d.sumas[0])} porque tiene 52. R no muestra ninguna advertencia, así que la elección del gráfico depende de quien analiza.` },
    ],
    dibujar(e, d, W, av) {
      const chico = this.compacto, guiado = av !== undefined, q = PREGUNTAS[e.ver], g = e.grafico, sin = d.nivel === "Con error", t = guiado ? tramo(av % 1 || 1, 0, 0.7) : 1;
      const letra = chico ? 12 : 13.5, y0 = chico ? 62 : 76, y1 = y0 + (chico ? 170 : 250), x0 = chico ? 42 : 44, x1 = W - 8;
      let s = [`${AES(e.ver)} +`, GEOM(e.ver, g).replace("(binwidth = 5, boundary = 0)", "(binwidth = 5)")].map((c, i) => `<text x="0" y="${P(12 + i * (chico ? 17 : 20))}" class="df-mono" style="font-size:${letra}px;white-space:pre">${c}</text>`).join("");
      const cat = e.ver === "continente" || e.ver === "grupos", suma = e.ver === "grupos" && g === "barras", lista = (a, b, paso) => Array.from({ length: Math.round((b - a) / paso) + 1 }, (_, i) => a + i * paso);
      const acostada = e.ver === "vida" && g === "cajas" || e.ver === "continente" && g === "cajas";
      const rx = cat ? [-0.6, 4.6] : e.ver === "vida" ? [35, 85] : e.ver === "tiempo" ? [1949, 2010] : [-1500, 51500];
      const [ry, my] = acostada ? [[-1, 1], []] : e.ver === "continente" ? [[0, 56], lista(0, 50, chico ? 25 : 10)] : e.ver === "vida" ? (g === "barras" ? [[0, 1.12], [0, 1]] : [[0, 42], lista(0, 40, 10)]) : suma ? [[0, 3200], lista(0, 2000, 1000)] : g === "barras" ? [[0, 90], lista(0, 80, 20)] : e.ver === "tiempo" ? [[47, 72], [50, 60, 70]] : [[37, 85], [40, 60, 80]];
      const sx = escala(...rx, x0, x1), sy = escala(...ry, y1, y0), mx = e.ver === "vida" ? lista(40, 80, 10) : e.ver === "tiempo" ? lista(1952, 2002, chico ? 25 : 10) : [0, 20000, 40000], ancho = (sx(1) - sx(0)) * 0.72;
      // Ejes. En un gráfico muy angosto, los nombres de los continentes van en dos líneas
      const baja = W < 310 ? 14 : 0;
      s += capa(sin ? 0.35 : 1, (sin ? [] : my).map((v) => linea(x0, sy(v), x1, sy(v), C.suave) + texto(x0 - 6, sy(v) + 4, num(v), "end")).join("") + linea(x0, y1, x1, y1, C.tinta, 1));
      s += capa(1, cat ? NOMBRE_GG.map((n, i) => texto(sx(i), y1 + 17 + (i % 2) * baja, n, "middle")).join("") : mx.map((v) => texto(sx(v), y1 + 17, e.ver === "tiempo" ? String(v) : num(v), "middle")).join(""));
      s += texto((x0 + x1) / 2, y1 + (chico ? 35 : 38) + baja, q.ejes[0], "middle", 'class="df-eje" data-eje="horizontal"') + capa(sin || acostada ? 0 : 1, texto(0, y0 - 10, suma ? "Suma de la esperanza de vida (años)" : q.ejes[1], "start", 'class="df-eje" data-eje="vertical"'));
      // Un grupo por tipo de gráfico, siempre en el mismo orden
      const va = (k) => (!sin && g === k ? 1 : 0), azul = C.azul;
      const alto = (v) => mezcla(y1, sy(v), t), columna = (x, v, w, extra = 'rx="2"') => barra(x - w / 2, alto(v), w, y1 - alto(v), azul, extra);
      const barras = () => (cat ? (suma ? d.sumas : d.recuento).map((v, i) => columna(sx(i), v, ancho) + texto(sx(i), alto(v) - 6, num(v), "middle", 'font-weight="600"')).join("") : e.ver === "tiempo" ? ANIOS.map(([a, v]) => columna(sx(a), v, (sx(5) - sx(0)) * 0.72)).join("") : trazos((e.ver === "vida" ? D.vida.map((v) => [v, 1]) : PAISES_GG).map(([a, b]) => `M${P(sx(a))} ${P(y1)}V${P(alto(b))}`).join(""), azul, e.ver === "vida" ? 1.4 : chico ? 2 : 3, e.ver === "vida" ? 0.9 : 0.45));
      s += capa(va("barras"), va("barras") ? barras() : "");
      s += capa(va("histograma"), va("histograma") ? d.intervalos.map((v, i) => barra(sx(35 + 5 * i) + 0.8, alto(v), sx(5) - sx(0) - 1.6, y1 - alto(v), azul, 'rx="2"')).join("") : "");
      const orden = e.ver === "grupos" ? [] : (e.ver === "tiempo" ? ANIOS : PAISES_GG.slice().sort((a, b) => a[0] - b[0]));
      const hasta = Math.max(2, Math.round(orden.length * t));
      s += capa(va("lineas"), !va("lineas") ? "" : e.ver === "grupos" ? d.cajas.map((c, i) => linea(sx(i), sy(Math.min(c.a, ...c.fuera)), sx(i), sy(Math.max(c.b, ...c.fuera)), azul, 2.4)).join("") : camino(orden.slice(0, hasta).map((p) => [sx(p[0]), sy(p[1])]), azul, e.ver === "tiempo" ? 3 : 1.6));
      const vertical = (c, x, w) => linea(x, sy(c.a), x, sy(c.q1), C.tinta, 1.4) + linea(x, sy(c.q3), x, sy(c.b), C.tinta, 1.4) + barra(x - w / 2, sy(c.q3), w, sy(c.q1) - sy(c.q3), "#d5dafa", `rx="3" stroke="${C.tinta}" stroke-width="1.4"`) + linea(x - w / 2, sy(c.m), x + w / 2, sy(c.m), C.tinta, 3) + c.fuera.map((v) => punto(x, sy(v), 3, C.tinta)).join("");
      const horizontal = (c, y, h) => linea(sx(c.a), y, sx(c.q1), y, C.tinta, 1.4) + linea(sx(c.q3), y, sx(c.b), y, C.tinta, 1.4) + barra(sx(c.q1), y - h / 2, sx(c.q3) - sx(c.q1), h, "#d5dafa", `rx="3" stroke="${C.tinta}" stroke-width="1.4"`) + linea(sx(c.m), y - h / 2, sx(c.m), y + h / 2, C.tinta, 3);
      s += capa(va("cajas") * t, !va("cajas") ? "" : acostada ? horizontal(cat ? cajaDe(PAISES_GG.map((p) => p[2])) : d.caja, (y0 + y1) / 2, chico ? 70 : 100) : e.ver === "grupos" ? d.cajas.map((c, i) => vertical(c, sx(i), ancho)).join("") : vertical(d.caja, (x0 + x1) / 2, (x1 - x0) * 0.6));
      const puntos = e.ver === "tiempo" ? ANIOS : e.ver === "grupos" ? PAISES_GG.map((p) => [p[2], p[1]]) : PAISES_GG;
      s += capa(va("dispersion") * t, va("dispersion") ? trazos(puntos.map((p) => `M${P(sx(p[0]))} ${P(sy(p[1]))}h0.01`).join(""), azul, (chico ? 6 : 8) + (e.ver === "tiempo" ? 2 : 0), e.ver === "tiempo" ? 1 : 0.6) : "");
      s += capa(sin ? 1 : 0, texto((x0 + x1) / 2, (y0 + y1) / 2 - 4, "R devuelve un error", "middle", `font-weight="600" style="font-size:${chico ? 15 : 18}px"`) + texto((x0 + x1) / 2, (y0 + y1) / 2 + 18, "y no dibuja el gráfico", "middle"));
      if (!guiado && !chico && suma) s += apunte("suma de 52 países", [sx(0.75), sy(2790)], [sx(0.4), sy(2650)], { curva: -0.15 });
      return { alto: y1 + (chico ? 42 : 46) + baja, svg: s };
    },
    leyenda: () => [],
    cifras: (e, d) => [["Variables", PREGUNTAS[e.ver].tipo], ["Gráfico", d.nivel, d.nivel === "Adecuado" ? C.verde : d.nivel === "Posible" ? C.ocre : C.magenta], ["Filas", num(d.filas)]],
    lectura: (e, d) => d.motivo,
    codigo(e) {
      const q = PREGUNTAS[e.ver], sin = q.graficos[e.grafico][0] === "Con error", datos = e.ver === "tiempo" ? 'promedios = read_csv("datos/gapminder.csv") %>%\n  group_by(year) %>%\n  summarise(lifeExp = mean(lifeExp))' : 'paises = read_csv("datos/gapminder.csv") %>%\n  filter(year == 2007)';
      const grafico = `ggplot(${e.ver === "tiempo" ? "promedios" : "paises"}, ${AES(e.ver)}) +\n  ${GEOM(e.ver, e.grafico)}`;
      return `${datos}\n\n${sin ? `# Este gráfico devuelve un error\n${grafico.split("\n").map((l) => `# ${l}`).join("\n")}` : grafico}`;
    },
    pie: "Los datos son los de datos/gapminder.csv: 142 países en 2007 y, para la serie, el promedio de los países en cada año.",
  };

  // División entre n - 1 -------------------------------------------------------------------------------------------
  // Alturas de una población normal con media 170 y desviación estándar 10, como en el capítulo 5: su varianza es 100
  const VARIAS = 20000, sumaDe = (v, c) => v.reduce((s, x) => s + (x - c) ** 2, 0);
  SIMS["division-n-1"] = {
    estado: { n: 4, semilla: 1 },
    controles: [
      { tipo: "rango", k: "n", grupo: "Muestra", nombre: "Personas (<i>n</i>)", min: 2, max: 40, paso: 1, fmt: (v) => num(v) },
      { tipo: "acciones", ops: [["Tomar otra muestra", (e) => { e.semilla++; }]] },
    ],
    promedio(n) {
      this.memoria = this.memoria || new Map();
      if (!this.memoria.has(n)) {
        const u = E.azar(n * 15485863 + 11); let total = 0;
        for (let i = 0; i < VARIAS; i++) { let s = 0, c = 0; for (let j = 0; j < n; j++) { const x = 10 * E.rnorm(u); s += x; c += x * x; } total += c - s * s / n; }
        this.memoria.set(n, total / VARIAS);
      }
      return this.memoria.get(n);
    },
    calcular(e) {
      const u = E.azar(e.semilla * 86028121 + 17), v = Array.from({ length: e.n }, () => Math.max(141, Math.min(199, 170 + 10 * E.rnorm(u)))), m = E.media(v), propia = sumaDe(v, m), real = sumaDe(v, 170), media = this.promedio(e.n);
      return { v, m, propia, real, conN: propia / e.n, conN1: propia / (e.n - 1), promN: media / e.n, promN1: media / (e.n - 1) };
    },
    preparar: (e, av) => ({ ...e, n: av <= 4 ? 4 : Math.round(mezcla(4, 30, tramo(av, 4, 4.9))) }),
    pasos: [
      { titulo: "Media de la muestra", texto: (e, d) => `La media de la población es 170 cm. Estas ${e.n} personas tienen una media de ${num(d.m, 1)}, y las distancias se miden desde ella.` },
      { titulo: "Distancias", texto: (e, d) => `La suma de las distancias al cuadrado es ${num(d.propia)}. Medida desde 170, sería ${num(d.real)}. La suma es siempre menor desde la media de la propia muestra que desde cualquier otro valor.` },
      { titulo: "División entre <i>n</i>", texto: (e, d) => `En la población, la varianza es 100. Con muchas muestras de ${e.n} personas, el promedio de las varianzas divididas entre <i>n</i> es ${num(d.promN, 1)}. Es menor que la varianza real.` },
      { titulo: "División entre <i>n</i> \u2212 1", texto: (e, d) => `Al dividir entre ${e.n - 1} en lugar de ${e.n}, el promedio es ${num(d.promN1, 1)}. La diferencia con la varianza de la población casi desaparece.` },
      { titulo: "Una muestra más grande", texto: (e, d) => `Con ${e.n} personas, los dos promedios son parecidos: ${num(d.promN, 1)} y ${num(d.promN1, 1)}. Dividir entre <i>n</i> \u2212 1 cambia el resultado sobre todo en las muestras pequeñas.` },
    ],
    dibujar(e, d, W, av) {
      const p = (a, b) => (av === undefined ? 1 : tramo(av, a, b)), chico = this.compacto, x0 = 10, x1 = W - 10, sx = escala(140, 200, x0, x1);
      const y0 = chico ? 44 : 50, alto = chico ? 96 : 130, y1 = y0 + alto, r = Math.max(2.6, Math.min(chico ? 5 : 6.5, alto / e.n / 1.6)), xm = sx(d.m), xp = sx(170);
      let s = "";
      d.v.forEach((v, i) => { const y = y0 + (i + 0.5) * alto / e.n; s += capa(p(0.5, 1), linea(xm, y, mezcla(xm, sx(v), p(0.5, 1)), y, C.verde, Math.max(1.2, Math.min(3, r / 2)))); });
      d.v.forEach((v, i) => { s += punto(sx(v), y0 + (i + 0.5) * alto / e.n, r, C.azul); });
      const izq = d.m <= 170;
      s += linea(xp, y0 - 14, xp, y1, C.tinta, 1.6, 'stroke-dasharray="5 4"') + linea(xm, y0 - 14, xm, y1, C.verde, 2.6);
      s += texto(xp + (izq ? 4 : -4), y0 - 21, "Población: 170", izq ? "start" : "end", 'font-weight="600"') + texto(xm + (izq ? -4 : 4), y0 - 21, `Muestra: ${num(d.m, 1)}`, izq ? "end" : "start", 'font-weight="600"');
      s += ejeX(sx, y1, "Altura (cm)", { lista: chico ? [150, 170, 190] : [150, 160, 170, 180, 190] });
      // Promedio de las varianzas de muchas muestras
      const by = y1 + (chico ? 90 : 94), cada = chico ? 42 : 46, sb = escala(0, 125, x0, x1), h = chico ? 14 : 17, yb = by + 2 * cada - 8;
      s += capa(p(2, 2.4), texto(0, by - (chico ? 18 : 20), chico ? "Promedio de 20\u00a0000 varianzas" : "Promedio de las varianzas de 20\u00a0000 muestras", "start", 'class="df-eje" data-eje="vertical"'));
      [["Entre <tspan font-style=\"italic\">n</tspan>", d.promN, C.gris, p(2, 2.9)], ["Entre <tspan font-style=\"italic\">n</tspan> \u2212 1", d.promN1, C.magenta, p(3, 3.9)]].forEach(([n, v, c, t], i) => {
        const y = by + i * cada; s += capa(t, texto(0, y + 4, `${n}: ${num(v, 1)}`, "start", 'font-weight="600"') + barra(x0, y + 11, (sb(v) - x0) * t, h, c, 'rx="3"'));
      });
      s += capa(p(2, 2.4), linea(sb(100), by, sb(100), yb, C.tinta, 1.6, 'stroke-dasharray="5 4"') + texto(sb(100), yb + 17, chico ? "Población: 100" : "Varianza de la población: 100", "middle", 'font-weight="600"'));
      if (av === undefined && W > 600 && e.n < 7) s += apunte("diferencia con la\nvarianza real", [sb(103), by + 8], [sb((d.promN + 100) / 2), by + 11 + h / 2], { curva: 0.2 });
      return { alto: yb + 26, svg: s };
    },
    leyenda: () => [[C.verde, "Distancia a la media de la muestra", "solid"], [C.tinta, "Población", "dashed"]],
    cifras: (e, d) => [["Varianza con <i>n</i>", num(d.conN, 1), C.gris], ["Varianza con <i>n</i>\u00a0\u2212\u00a01", num(d.conN1, 1), C.magenta], ["Desviación estándar", num(Math.sqrt(d.conN1), 1)]],
    lectura: (e, d) => `En esta muestra, la suma de las distancias al cuadrado es ${num(d.propia)} desde su propia media y ${num(d.real)} desde la media de la población. La primera nunca es mayor, y por eso dividir entre <i>n</i> da en promedio una varianza menor que la real: ${num(d.promN, 1)} en lugar de 100.`,
    codigo: (e) => `# Muchas muestras de una población con varianza 100\nn = ${e.n}\nvarianzas = replicate(20000, {\n  alturas = rnorm(n, mean = 170, sd = 10)\n  suma = sum((alturas - mean(alturas))^2)\n  c(con_n = suma / n, con_n_menos_1 = suma / (n - 1))\n})\nrowMeans(varianzas)\n\n# var() y sd() dividen entre n - 1\nalturas = rnorm(n, mean = 170, sd = 10)\nvar(alturas)\nsum((alturas - mean(alturas))^2) / (n - 1)`,
    pie: "Las alturas son simuladas, de una población con media de 170 cm y desviación estándar de 10 cm.",
  };

  // Puntos porcentuales y cambio relativo -------------------------------------------------------------------------
  const MIL = 1000, pctCorto = (v) => pct(v / 100, Math.abs(v - Math.round(v)) < 1e-6 ? 0 : 1), relativoCorto = (v) => pctCorto(Math.round(1000 * v) / 10), corto = (v) => num(v, Math.abs(v - Math.round(v)) < 0.05 ? 0 : 1);
  SIMS["cambio-porcentual"] = {
    estado: { a: 4, b: 6 },
    miniatura: { a: 20, b: 34 },
    controles: [
      { tipo: "rango", k: "a", nombre: "Porcentaje inicial", min: 1, max: 99, paso: 0.1, fmt: pctCorto },
      { tipo: "rango", k: "b", nombre: "Porcentaje final", min: 1, max: 99, paso: 0.1, fmt: pctCorto },
      { tipo: "acciones", nombre: "Cambio inverso", ops: [["Intercambiar los porcentajes", (e, a) => a.llevar({ a: e.b, b: e.a })]] },
    ],
    calcular(e) {
      const puntos = Math.round(10 * (e.b - e.a)) / 10;
      return { puntos, relativo: puntos / e.a, personas: Math.round(10 * puntos), antes: Math.round(10 * e.a), despues: Math.round(10 * e.b) };
    },
    preparar: (e, av) => { const k = tramo(av, 4, 4.6); return { a: mezcla(4, 6, k), b: mezcla(6, 4, k) }; },
    pasos: [
      { titulo: "Dos porcentajes", texto: "El desempleo de un distrito pasa de 4\u00a0% a 6\u00a0%. Las dos barras se leen en la misma escala, de 0 a 100\u00a0%." },
      { titulo: "Puntos porcentuales", texto: "La resta de los dos porcentajes es 2. Se expresa en puntos porcentuales, la unidad que se usa para la diferencia entre dos porcentajes." },
      { titulo: "Cambio relativo", texto: "Aquí la diferencia se divide entre el valor inicial. Como 2 es la mitad de 4, el desempleo aumentó un 50\u00a0%." },
      { titulo: "Personas", texto: "De cada 1000 personas que trabajan o buscan empleo, antes 40 estaban desempleadas y ahora 60. Son 20 más por cada 1000." },
      { titulo: "Cambio inverso", texto: "De 6\u00a0% a 4\u00a0% también hay 2 puntos, pero la disminución es de 33.3\u00a0%. El cambio relativo se calcula sobre el valor inicial, que ahora es 6\u00a0%." },
    ],
    dibujar(e, d, W, av) {
      const p = (i) => (av === undefined ? 1 : tramo(av, i, i + 0.8)), chico = this.compacto, xr = chico ? 46 : 60, x1 = W - 4, ancho = x1 - xr, h = chico ? 14 : 18, sube = d.puntos >= 0;
      // Dos barras y la diferencia, en una escala que termina en "tope"
      const par = (y, titulo, tope, frase, op, opDif) => {
        const w = (v) => ancho * v / tope, m = Math.min(e.a, e.b), M = Math.max(e.a, e.b), yb = y + 12, y2 = yb + h + 5, yd = sube ? y2 : yb, medio = xr + (w(m) + w(M)) / 2, largo = frase.length * (chico ? 6.6 : 7.4), derecha = xr + w(M) + 10 + largo < x1;
        return capa(op, texto(0, y, titulo, "start", 'font-weight="600"') + texto(0, yb + h - (chico ? 3 : 4), "Inicial", "start", 'style="font-size:12px"') + texto(0, y2 + h - (chico ? 3 : 4), "Final", "start", 'style="font-size:12px"') +
          barra(xr, yb, ancho, h, C.suave, 'rx="4"') + barra(xr, y2, ancho, h, C.suave, 'rx="4"') + barra(xr, yb, w(e.a), h, C.azul, 'rx="4"') + barra(xr, y2, w(e.b), h, C.azul, 'rx="4"')) +
          capa(opDif, barra(xr + w(m), yd, w(M) - w(m), h, sube ? C.magenta : "#fff", `rx="2"${sube ? "" : ` fill-opacity="0.75" stroke="${C.magenta}" stroke-width="1.6" stroke-dasharray="4 3"`}`) +
            linea(xr + w(m), yb - 2, xr + w(m), y2 + h + 3, C.magenta, 1.4) + linea(xr + w(M), yb - 2, xr + w(M), y2 + h + 3, C.magenta, 1.4) +
            texto(derecha ? Math.max(xr + w(M) + 10, 0) : Math.min(x1, Math.max(xr + largo, medio + largo / 2)), y2 + h + 18, frase, derecha ? "start" : "end", `style="fill:${C.magenta};font-weight:600"`));
      };
      const paso = 12 + 2 * h + 5 + (chico ? 42 : 52), n = num(Math.abs(d.puntos), d.puntos % 1 ? 1 : 0), signo = d.puntos === 0 ? "" : sube ? "más" : "menos";
      let s = par(14, "En la escala de 0 a 100\u00a0%", 100, d.puntos ? `${n} ${n === "1" ? "punto" : "puntos"} ${signo}` : "Sin cambio", 1, p(1));
      s += par(14 + paso, "Respecto del valor inicial", Math.max(e.a, e.b), d.puntos ? `${relativoCorto(Math.abs(d.relativo))} ${signo}` : "Sin cambio", p(2), p(2));
      // Mil personas: las que ya estaban, las que se agregan o las que dejan de estar
      const y = 14 + 2 * paso, col = chico ? 50 : 100, r = W / col, filas = MIL / col, m = Math.min(d.antes, d.despues), M = Math.max(d.antes, d.despues), partes = ["", "", ""];
      for (let i = 0; i < MIL; i++) partes[i < m ? 0 : i < M ? 1 : 2] += `M${P((i % col + 0.5) * r)} ${P(y + 14 + (Math.floor(i / col) + 0.5) * r)}h0.01`;
      const g = r * 0.7;
      s += capa(p(3), texto(0, y, "De cada 1000 personas", "start", 'font-weight="600"') + trazos(partes[2] || "M0 -9h0", C.gris, g, 0.28) + trazos(partes[0] || "M0 -9h0", C.azul, g, 1) + trazos(partes[1] || "M0 -9h0", C.magenta, g, 1) + (sube ? "" : trazos(partes[1] || "M0 -9h0", "#fff", g * 0.5, 1)) +
        texto(W, y, d.personas ? `${num(Math.abs(d.personas))} ${signo}` : "Sin cambio", "end", `style="fill:${C.magenta};font-weight:600"`));
      if (av === undefined && !chico && sube && d.puntos && e.b <= (W > 600 ? 25 : 12)) s += apunte("la misma diferencia", [xr + ancho * 0.45, paso - 6], [xr + ancho * (1 + e.a / e.b) / 2, paso + 22], { curva: -0.15 });
      return { alto: y + 14 + filas * r + 8, svg: s };
    },
    leyenda: (e) => [[C.azul, "Porcentaje inicial y final"], e.b >= e.a ? [C.magenta, "Aumento"] : [C.magenta, "Disminución", "dashed"]],
    cifras: (e, d) => [["Diferencia", `${d.puntos > 0 ? "+" : ""}${corto(d.puntos)} ${Math.abs(d.puntos) === 1 ? "punto" : "puntos"}`], ["Cambio relativo", `${d.relativo > 0 ? "+" : ""}${relativoCorto(d.relativo)}`, C.magenta], ["Por cada 1000", `${d.personas > 0 ? "+" : ""}${num(d.personas)}`]],
    lectura(e, d) {
      if (!d.puntos) return `El porcentaje no cambia. Sigue en ${pctCorto(e.a)}.`;
      const verbo = d.puntos > 0 ? "aumenta" : "disminuye", n = Math.abs(d.puntos);
      return `De ${pctCorto(e.a)} a ${pctCorto(e.b)}, el porcentaje ${verbo} ${corto(n)} ${n === 1 ? "punto porcentual" : "puntos porcentuales"}. Respecto del valor inicial, ${verbo} un ${relativoCorto(Math.abs(d.relativo))}.${e.a < 10 && Math.abs(d.relativo) >= 0.25 ? " Como el valor inicial es bajo, una diferencia de pocos puntos da un cambio relativo alto." : ""}`;
    },
    codigo: (e) => `inicial = ${Number(e.a.toFixed(1))}\nfinal = ${Number(e.b.toFixed(1))}\n\n# Diferencia en puntos porcentuales\nfinal - inicial\n\n# Cambio relativo, en porcentaje del valor inicial\n(final - inicial) / inicial * 100\n\n# Diferencia por cada 1000 personas\n(final - inicial) * 10`,
    pie: "Los dos ejemplos son los del capítulo 4.",
  };
})();
