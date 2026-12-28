// Valores de estadistica.js que datafora.R compara con los de R
const E = require("../estadistica.js");
const casos = [];
const probar = (r, js) => casos.push({ r, js });
for (const x of [-3.2, -1, 0, 0.4, 1.96, 4]) {
  probar(`dnorm(${x}, 1, 2)`, E.dnorm(x, 1, 2));
  probar(`pnorm(${x}, 1, 2)`, E.pnorm(x, 1, 2));
  for (const gl of [1, 4, 29, 60]) {
    probar(`dt(${x}, ${gl})`, E.dt(x, gl));
    probar(`pt(${x}, ${gl})`, E.pt(x, gl));
  }
}
for (const p of [0.005, 0.1, 0.5, 0.95, 0.995]) probar(`qnorm(${p})`, E.qnorm(p));
for (const x of [0.05, 0.8, 2.8, 5.9, 11, 38]) {
  for (const gl of [1, 2, 5, 20]) {
    probar(`dchisq(${x}, ${gl})`, E.dchisq(x, gl));
    probar(`pchisq(${x}, ${gl})`, E.pchisq(x, gl));
    for (const gl2 of [5, 40, 100]) {
      probar(`df(${x}, ${gl}, ${gl2})`, E.df(x, gl, gl2));
      probar(`pf(${x}, ${gl}, ${gl2})`, E.pf(x, gl, gl2));
    }
  }
  probar(`dexp(${x}, 0.5)`, E.dexp(x, 0.5));
  probar(`pexp(${x}, 0.5)`, E.pexp(x, 0.5));
  probar(`punif(${x}, 2, 8)`, E.punif(x, 2, 8));
}
for (const k of [0, 1, 4, 10, 25]) {
  probar(`dbinom(${k}, 50, 0.3)`, E.dbinom(k, 50, 0.3));
  probar(`dbinom(${k}, 10, 0.95)`, E.dbinom(k, 10, 0.95));
  probar(`dpois(${k}, 3.5)`, E.dpois(k, 3.5));
  probar(`dgeom(${k}, 0.3)`, E.dgeom(k, 0.3));
}
for (const u of [0.001, 0.2, 0.5, 0.975]) probar(`qbinom(${u}, 1500, 0.4)`, E.binomialInversa(1500, 0.4)(u));
for (const u of [0.001, 0.2, 0.5, 0.975]) for (const [N, n] of [[2000, 1500], [20000, 200]]) probar(`qhyper(${u}, ${0.4 * N}, ${0.6 * N}, ${n})`, E.hipergeometricaInversa(N, 0.4 * N, n)(u));
const x = [1, 2, 4, 7, 9], y = [3, 2, 6, 5, 11], g = E.regresion(x, y);
const xy = `x = c(${x}); y = c(${y}); `;
probar(`${xy}unname(coef(lm(y ~ x))[1])`, g.intercepto);
probar(`${xy}unname(coef(lm(y ~ x))[2])`, g.pendiente);
probar(`${xy}cor(x, y)`, g.r);
probar(`${xy}sum(resid(lm(y ~ x))^2)`, g.sce);
probar(`${xy}sd(y)`, E.desviacion(y));
const w = [4, 1, 3, 2, 6], pl = E.plano(x, w, y);
["a", "b1", "b2"].forEach((k, i) => probar(`${xy}w = c(${w}); unname(coef(lm(y ~ x + w))[${i + 1}])`, pl[k]));
probar(`${xy}w = c(${w}); summary(lm(y ~ x + w))$r.squared`, pl.r2);
for (const p of [0, 0.1, 0.25, 0.5, 0.75, 1]) probar(`${xy}unname(quantile(y, ${p}))`, E.cuantil(y, p));
for (const gl of [3, 19.4, 198]) probar(`qt(0.975, ${gl})`, E.qt(0.975, gl));
const t = E.pruebaT(y, x);
probar(`${xy}unname(t.test(y, x)$statistic)`, t.t);
probar(`${xy}unname(t.test(y, x)$parameter)`, t.gl);
probar(`${xy}t.test(y, x)$p.value`, t.p);
probar(`${xy}t.test(y, x)$conf.int[1]`, t.desde);
const z = [6, 8, 9, 12], a = E.anova([x, y, z]);
const xyz = `${xy}z = c(${z}); a = summary(aov(c(x, y, z) ~ rep(c("x", "y", "z"), c(5, 5, 4))))[[1]]; `;
probar(`${xyz}a[1, "F value"]`, a.f);
probar(`${xyz}a[1, "Pr(>F)"]`, a.p);
probar(`${xyz}a[2, "Mean Sq"]`, a.cmDentro);
const c = E.chiCuadrado([[94, 66], [94, 103], [58, 85]]);
const tabla = "chisq.test(matrix(c(94, 66, 94, 103, 58, 85), ncol = 2, byrow = TRUE), correct = FALSE)";
probar(`unname(${tabla}$statistic)`, c.chi);
probar(`${tabla}$p.value`, c.p);
probar(`${tabla}$expected[3, 2]`, c.esperados[2][1]);
probar(`${xy}scale(y)[4, 1]`, E.estandarizar(y)[3]);
// Residuos y supuestos, con la base completa de viviendas (la web guarda la distancia con un decimal y el precio con dos)
global.window = global;
for (const f of ["datos", "base", "sim-descriptiva", "sim-probabilidad", "sim-inferencia", "sim-regresion", "sim-modelo"]) require(`../${f}.js`);
const { SIMS } = global.Datafora, calcular = (id, cambios) => SIMS[id].calcular({ ...SIMS[id].estado, ...cambios });
const base = 'v = read.csv("datos/taiwan_casas.csv"); v = data.frame(x = round(v$dist_to_mrt_m, 1), y = round(v$price_twd_msq, 2)); ';
for (const [escala, x] of [["original", "x"], ["log", "log(x)"]]) {
  const m = calcular("residuos", { escala });
  probar(`${base}summary(lm(y ~ ${x}, v))$r.squared`, m.r2);
  probar(`${base}unname(predict(lm(y ~ ${x}, v), data.frame(x = 6488)))`, m.estimado);
}
// Variables de control: la pendiente que resulta de restar el promedio de cada grupo es la del modelo con la variable
for (const tercera of ["confusora", "intermedia", "consecuencia"]) {
  const m = calcular("variables-control", { tercera, n: 60 });
  const d = `x = c(${m.x}); y = c(${m.y}); g = factor(c(${m.g})); `;
  probar(`${d}unname(coef(lm(y ~ x))[2])`, m.simple.pendiente);
  probar(`${d}unname(coef(lm(y ~ x + g))[2])`, m.dentro.pendiente);
  probar(`${d}summary(lm(y ~ x))$adj.r.squared`, m.r2[0]);
  probar(`${d}summary(lm(y ~ x + g))$adj.r.squared`, m.r2[1]);
}
// Datos faltantes: media, desviación estándar y recta con quienes respondieron
require("../sim-descriptiva.js");
for (const motivo of ["azar", "educacion", "ingreso"]) {
  const m = calcular("datos-faltantes", { motivo, trato: "media", n: 60 }), z = calcular("datos-faltantes", { motivo, trato: "estimar", n: 60 });
  const d = `x = c(${m.x}); y = c(${m.y}); y[c(${m.falta.map((f) => (f ? "TRUE" : "FALSE"))})] = NA; `;
  probar(`${d}mean(y, na.rm = TRUE)`, m.observada);
  probar(`${d}sd(ifelse(is.na(y), mean(y, na.rm = TRUE), y))`, m.de);
  const estima = `${d}m = lm(y ~ x); w = ifelse(is.na(y), predict(m, data.frame(x)) + sigma(m) * c(${m.ruido}), y); `;
  probar(`${estima}mean(w)`, z.media);
  probar(`${estima}sd(w)`, z.de);
}
// Comparaciones múltiples: valores críticos y probabilidad de al menos un error. La integral se compara con seis decimales.
require("../sim-comparacion.js");
for (const [k, n] of [[3, 10], [4, 30], [5, 20], [6, 60]]) {
  const [m] = ["ninguno", "bonferroni", "tukey"].map((ajuste) => calcular("comparaciones-multiples", { k, n, ajuste })), seis = (v) => Math.round(v * 1e6) / 1e6, est = m.actual;
  probar(`round(ptukey(qt(0.975, ${m.gl}) * sqrt(2), ${k}, ${m.gl}), 6)`, seis(1 - m.alguno.ninguno));
  probar(`round(qtukey(0.95, ${k}, ${m.gl}) / sqrt(2), 6)`, seis(m.critico.tukey));
  probar(`qt(1 - 0.025 / choose(${k}, 2), ${m.gl})`, m.critico.bonferroni);
  probar(`round(ptukey(qt(1 - 0.025 / choose(${k}, 2), ${m.gl}) * sqrt(2), ${k}, ${m.gl}), 6)`, seis(1 - m.alguno.bonferroni));
  probar(`y = c(${est.grupos.flat()}); g = factor(rep(1:${k}, each = ${n})); sigma(lm(y ~ g)) * sqrt(2 / ${n})`, est.ee);
}
// Interacción: los tres modelos con la base del capítulo 8 y con datos simulados
for (const datos of ["libro", "simulados"]) for (const [modelo, f] of [["una", "i"], ["aditivo", "i + z"], ["interaccion", "i * z"]]) {
  const m = calcular("interaccion", { datos, modelo, ref: 2, n: 80 }), A = m.ajuste[modelo];
  const d = `d = data.frame(i = c(${m.x}), y = c(${m.y}), z = factor(c(${m.z}))); m = lm(y ~ ${f}, d); `;
  probar(`${d}unname(diff(predict(m, data.frame(i = 2, z = factor(0:1)))))`, m.brecha);
  probar(`${d}summary(m)$adj.r.squared`, A.r2);
  probar(`${d}summary(m)$coefficients["i", 1]`, m.R[0].b);
  probar(`${d}summary(m)$coefficients["i", 2]`, A.ee[0]);
  if (modelo === "interaccion") { probar(`${d}summary(m)$coefficients["i:z1", 2]`, m.eeInter); probar(`${d}summary(m)$coefficients["i:z1", 4]`, m.p); }
}
// Muestras relacionadas: las dos pruebas t
for (const datos of ["libro", "simulados"]) {
  const m = calcular("muestras-relacionadas", { datos }), d = `t.test(c(${m.despues}), c(${m.antes}), paired = `;
  for (const [k, v] of [["pares", "TRUE"], ["grupos", "FALSE"]]) {
    probar(`unname(${d}${v})$statistic)`, m[k].t);
    probar(`${d}${v})$p.value`, m[k].p);
    probar(`${d}${v})$conf.int[1]`, m[k].desde);
    probar(`${d}${v})$stderr`, m[k].ee);
  }
}
// Gráficos y escalas: los valores guardados son los de gapminder.csv
for (const [variable, f] of [["vida", "tapply(g$lifeExp, g$continent, mean)"], ["pib", "tapply(g$gdpPercap, g$continent, mean)"], ["paises", "table(g$continent)"]])
  calcular("graficos-escalas", { variable }).v.forEach((v, i) => probar(`g = subset(read.csv("datos/gapminder.csv"), year == 2007); signif(unname(c(${f})[${i + 1}]), 7)`, Number(v.toPrecision(7))));
// Valores y rangos
for (const n of [3, 6, 10]) for (const [dif, extra] of [[0, 0], [6, 0], [6, 40], [12, 60]]) {
  const { a, b, t, u } = calcular("rangos", { n, dif, extra }), va = `c(${a})`, vb = `c(${b})`;
  probar(`wilcox.test(${vb}, ${va})$p.value`, u.p); probar(`unname(wilcox.test(${vb}, ${va})$statistic)`, u.w); probar(`t.test(${vb}, ${va})$p.value`, t.p);
}
// Comparación de proporciones
probar('with(read.csv("datos/votantes.csv"), sum(zona == "urbana" & apoyo != "no"))', calcular("comparar-proporciones", {}).u.x);
probar('with(read.csv("datos/votantes.csv"), sum(zona == "rural" & apoyo != "no"))', calcular("comparar-proporciones", {}).r.x);
for (const caso of [{}, { a: 60, b: 50, na: 200, nb: 200 }, { a: 30, b: 45, na: 60, nb: 900 }, { a: 50, b: 50, na: 100, nb: 100 }]) {
  const d = calcular("comparar-proporciones", caso), prueba = `prop.test(c(${d.u.x}, ${d.r.x}), c(${d.u.n}, ${d.r.n}), correct = FALSE)`;
  probar(`${prueba}$p.value`, d.p); probar(`${prueba}$conf.int[1]`, d.desde); probar(`${prueba}$conf.int[2]`, d.hasta);
}
// Variables categóricas: los coeficientes con cada referencia. Los datos de la simulación están redondeados.
require("../sim-modelo.js");
for (const [modelo, x] of [["simple", ""], ["control", "x + n_convenience + "]]) for (const ref of ["0", "1", "2"]) {
  const d = calcular("variables-categoricas", { modelo, ref });
  const m = `h = read.csv("datos/taiwan_casas.csv"); h$x = round(h$dist_to_mrt_m, 1); h$y = round(h$price_twd_msq, 2); h$a = relevel(factor(h$house_age_years), ref = ${Number(ref) + 1}); m = lm(y ~ ${x}a, h); `;
  d.filas.forEach((f, i) => { const k = `nrow(coef(summary(m))) - ${1 - i}`; probar(`${m}coef(summary(m))[${k}, 1]`, f.v); probar(`${m}coef(summary(m))[${k}, 2]`, f.ee); probar(`${m}coef(summary(m))[${k}, 4]`, f.p); probar(`${m}confint(m)[${k}, 1]`, f.desde); });
  probar(`${m}summary(m)$adj.r.squared`, d.m.r2);
}
// Gráfico de coeficientes: el mismo modelo con otras unidades
for (const [dist, x] of [["m", "x"], ["hm", "I(x / 100)"], ["km", "I(x / 1000)"], ["de", "scale(x)"]]) for (const [tiendas, z] of [["una", "n_convenience"], ["cinco", "I(n_convenience / 5)"], ["de", "scale(n_convenience)"]]) {
  const d = calcular("grafico-coeficientes", { dist, tiendas });
  const m = `h = read.csv("datos/taiwan_casas.csv"); h$x = round(h$dist_to_mrt_m, 1); h$y = round(h$price_twd_msq, 2); m = lm(y ~ ${x} + ${z} + house_age_years, h); `;
  d.filas.forEach((f, i) => { if (i > 1 && dist !== "m") return; probar(`${m}coef(m)[${i + 2}]`, f.v); probar(`${m}coef(summary(m))[${i + 2}, 3]`, f.t); probar(`${m}confint(m)[${i + 2}, 1]`, f.desde); probar(`${m}confint(m)[${i + 2}, 2]`, f.hasta); });
}
// Asimetría y curtosis, con y sin un caso agregado
for (const [datos, x] of [["vida", 'subset(read.csv("datos/gapminder.csv"), year == 2007)$lifeExp'], ["pib", 'subset(read.csv("datos/gapminder.csv"), year == 2007)$gdpPercap'], ["exponencial", "qexp(ppoints(1000))"], ["colas", "qt(ppoints(1000), 5)"], ["dos", "c(qnorm(ppoints(500), -2), qnorm(ppoints(500), 2))"]]) for (const extra of [0, -5]) {
  const d = calcular("forma-distribucion", { datos, extra, medida: "asimetria" });
  const m = `x = ${x}; ${datos === "pib" ? "x = round(x); " : ""}s = sqrt(mean((x - mean(x))^2)); ${extra ? `x = c(x, mean(x) + ${extra} * s); ` : ""}z = (x - mean(x)) / sqrt(mean((x - mean(x))^2)); `;
  probar(`${m}mean(z^3)`, d.f.A); probar(`${m}mean(z^4)`, d.f.K); probar(`${m}sum(z[z < 0]^3) / length(z)`, d.izq); probar(`${m}sum(z[abs(z) > 2]^4) / sum(z^4)`, d.aporte);
}
// Prueba exacta de Fisher y la aproximación del chi-cuadrado
for (const [a, b, n] of [[80, 30, 10], [90, 30, 10], [40, 40, 10], [10, 0, 30], [60, 50, 100], [80, 30, 50], [20, 40, 100]]) {
  const d = calcular("prueba-fisher", { a, b, n }), m = `m = matrix(c(${d.a}, ${n - d.a}, ${d.b}, ${n - d.b}), 2, byrow = TRUE); `;
  probar(`${m}fisher.test(m)$p.value`, d.fisher); probar(`${m}suppressWarnings(chisq.test(m, correct = FALSE)$p.value)`, d.chi); probar(`${m}suppressWarnings(chisq.test(m)$p.value)`, d.corregido); probar(`${m}min(suppressWarnings(chisq.test(m))$expected)`, d.minimo);
}
// Valores influyentes: apalancamiento, residuo estandarizado y distancia de Cook
for (const [x, y, casos] of [[19, 30, 20], [7, 98, 10], [0, 40, 50]]) {
  const d = calcular("valores-influyentes", { x, y, casos, semilla: 4 }), m = `x = c(${[...d.x, x].join(",")}); y = c(${[...d.y, y].join(",")}); m = lm(y ~ x); `;
  probar(`${m}coef(m)[2]`, d.con.pendiente); probar(`${m}tail(hatvalues(m), 1)`, d.h); probar(`${m}tail(rstandard(m), 1)`, d.res); probar(`${m}tail(cooks.distance(m), 1)`, d.cook);
}
// Multicolinealidad: coeficientes, errores, valores p y VIF con los datos simulados
for (const [r, n, semilla] of [[0.9, 60, 1], [0, 30, 2], [0.95, 90, 3]]) {
  const s = Datafora.SIMS.multicolinealidad, d = calcular("multicolinealidad", { r, n, semilla }), y = d.x1.map((v, i) => 20 + 2 * v + 2 * d.x2[i] + s.memoria.ruido[i]);
  const m = `a = c(${d.x1.join(",")}); b = c(${d.x2.join(",")}); y = c(${y.join(",")}); m = lm(y ~ a + b); k = coef(summary(m)); `;
  probar(`${m}k[2, 1]`, d.b1); probar(`${m}k[3, 1]`, d.b2); probar(`${m}k[2, 2]`, d.ee); probar(`${m}k[2, 4]`, d.p1); probar(`${m}summary(m)$r.squared`, d.r2); probar(`${m}1 / (1 - cor(a, b)^2)`, d.vif); probar(`${m}sqrt(sum(vcov(m)[2:3, 2:3]))`, d.eeSuma);
}
// Tablas de contingencia: conteos y porcentajes con varios límites
for (const [baja, alta] of [[50, 70], [45, 80], [60, 65], [55, 75]]) {
  const d = calcular("tablas-contingencia", { baja, alta, continente: "2", nivel: "1" });
  const t = `g = read.csv("datos/gapminder.csv"); g = g[g$year == 2007, ]; t = table(g$continent, cut(g$lifeExp, c(0, ${baja}, ${alta}, Inf))); `;
  d.tabla.forEach((f, i) => f.forEach((n, j) => probar(`${t}t[${i + 1}, ${j + 1}]`, n)));
  probar(`${t}prop.table(t)[3, 2]`, d.n / d.entre.total); probar(`${t}prop.table(t, 1)[3, 2]`, d.n / d.entre.fila); probar(`${t}prop.table(t, 2)[3, 2]`, d.n / d.entre.columna);
}
// Predicción: intervalos del promedio y de un caso, y viviendas nuevas dentro del segundo
for (const caso of [{}, { metros: 50, n: 20 }, { metros: 6450, n: 100, semilla: 4 }, { metros: 1500, n: 200, semilla: 2 }]) {
  const d = calcular("prediccion", caso), base = (l) => `data.frame(x = c(${l.map((c) => c[0])}), y = c(${l.map((c) => c[1])}))`, x = caso.metros || 500;
  const t = `m = lm(y ~ log(x), data = ${base(d.m.muestra)}); `, v = `data.frame(x = ${x})`;
  [d.centro, ...d.media].forEach((q, i) => probar(`${t}predict(m, ${v}, interval = "confidence")[1, ${i + 1}]`, q));
  d.una.forEach((q, i) => probar(`${t}predict(m, ${v}, interval = "prediction")[1, ${i + 2}]`, q));
  probar(`${t}n = ${base(d.m.nuevas)}; l = predict(m, n, interval = "prediction"); sum(n$y >= l[, 2] & n$y <= l[, 3])`, d.m.enUna);
}
// Desigualdad: coeficiente de Gini, como en el capítulo, y puntos de la curva de Lorenz
for (const v of [[600, 600, 600, 600, 3600], [0, 0, 2000, 2000, 2000], [0, 0, 0, 0, 6000], [1500, 300, 2700, 100, 900]]) {
  const d = calcular("desigualdad", Object.fromEntries(v.map((x, i) => [`h${i + 1}`, x]))), t = `x = c(${v}); a = cumsum(sort(x)) / sum(x); `;
  probar(`${t}mean(abs(outer(x, x, "-"))) / (2 * mean(x))`, d.gini); probar(`${t}1 - sum((a + c(0, a[-5])) / 5)`, d.gini); probar(`${t}a[2]`, d.bajo); probar(`${t}1 - a[4]`, d.alto);
}
// Grupos y personas: pendiente entre los distritos, dentro de ellos y con todas las personas
for (const caso of [{}, { entre: -0.7, dentro: 0.5, semilla: 8 }, { entre: 0.2 }]) {
  const e = { ...SIMS["grupos-personas"].estado, ...caso }, d = calcular("grupos-personas", caso), q = d.personas.flat(), t = `g = rep(1:3, each = 40); x = c(${q.map((v) => v[0])}); y = c(${q.map((v) => v[1])}); `;
  probar(`${t}coef(lm(tapply(y, g, mean) ~ tapply(x, g, mean)))[[2]]`, e.entre); probar(`${t}coef(lm(y ~ x + factor(g)))[[2]]`, e.dentro); probar(`${t}coef(lm(y ~ x))[[2]]`, d.todas.pendiente);
}
// Observaciones agrupadas: con datos balanceados, el modelo multinivel equivale a comparar los promedios de los colegios
for (const caso of [{}, { k: 4, m: 5, icc: 0.5, semilla: 2 }, { k: 20, m: 60, dif: 5, icc: 0.3 }]) {
  const d = calcular("observaciones-agrupadas", caso), q = d.grupos.flatMap((g, i) => g.map((c, j) => [i, i * 100 + j, c.y])).flatMap(([g, c, y]) => y.map((v) => [g, c, v]));
  const t = `g = c(${q.map((v) => v[0])}); cole = c(${q.map((v) => v[1])}); y = c(${q.map((v) => v[2])}); `;
  probar(`${t}confint(lm(y ~ g))[2, 1]`, d.lineal.bajo); probar(`${t}confint(lm(y ~ g))[2, 2]`, d.lineal.alto);
  const p = `${t}p = tapply(y, cole, mean); r = t.test(p[as.numeric(names(p)) >= 100], p[as.numeric(names(p)) < 100], var.equal = TRUE); `;
  probar(`${p}r$conf.int[1]`, d.multinivel.bajo); probar(`${p}r$conf.int[2]`, d.multinivel.alto);
  probar(`${t}m = nlme::lme(y ~ g, random = ~ 1 | cole); as.numeric(abs(nlme::intervals(m, which = "fixed")$fixed[2, 1] - ${d.multinivel.bajo}) < 1e-3)`, 1);
  probar(`${t}v = as.numeric(nlme::VarCorr(nlme::lme(y ~ g, random = ~ 1 | cole))[, 1]); as.numeric(abs(v[1] / sum(v) - ${d.icc}) < 1e-3)`, 1);
}
// Percentiles y diagrama de caja: cuartiles, bigotes y datos atípicos con el criterio de geom_boxplot()
for (const caso of [{}, { p: 33 }, { datos: "veinte", max: 22, p: 75 }, { datos: "veinte", max: 12, p: 7 }]) {
  const e = { ...global.Datafora.SIMS.percentiles.estado, ...caso }, d = calcular("percentiles", caso), t = `v = c(${d.v}); q = quantile(v, c(0.25, 0.75), names = FALSE); dentro = v[v >= q[1] - 1.5 * IQR(v) & v <= q[2] + 1.5 * IQR(v)]; `;
  probar(`${t}quantile(v, ${e.p / 100}, names = FALSE)`, d.valor); probar(`${t}IQR(v)`, d.iqr); probar(`${t}diff(range(v))`, d.rango);
  probar(`${t}min(dentro)`, d.bigotes[0]); probar(`${t}max(dentro)`, d.bigotes[1]); probar(`${t}length(v) - length(dentro)`, d.atipicos.length);
}
// Asignación al azar: la diferencia y sus partes, y el promedio de mil estudios frente a su valor teórico
for (const caso of [{}, { n: 80, efecto: 2, lectura: 1.5, semilla: 5 }]) {
  const e = { ...global.Datafora.SIMS["asignacion-azar"].estado, ...caso }, d = calcular("asignacion-azar", { ...caso, ver: "mil" });
  for (const forma of ["voluntaria", "azar"]) {
    const q = d[forma].grupos.flatMap((g, k) => g.map((c) => [1 - k, c.lee ? 1 : 0, c.y])), t = `g = c(${q.map((v) => v[0])}); l = c(${q.map((v) => v[1])}); y = c(${q.map((v) => v[2])}); `;
    probar(`${t}coef(lm(y ~ g))[[2]]`, d[forma].dif); probar(`${t}${e.lectura} * (mean(l[g == 1]) - mean(l[g == 0]))`, d[forma].porLectura);
  }
  probar(`as.numeric(abs(${d.mil.medias.voluntaria} - (${e.efecto} + ${e.lectura} * (2 * round(${e.inscribe * e.n / 2}) / ${e.n / 2} - 1))) < 0.1)`, 1); probar(`as.numeric(abs(${d.mil.medias.azar} - ${e.efecto}) < 0.15)`, 1);
}
// Medición: promedio, promedio acumulado y desviación estándar de las respuestas
for (const caso of [{}, { fuera: 0, varia: 450, n: 200 }]) {
  const d = calcular("medicion", caso), t = `v = c(${d.v}); `;
  probar(`${t}mean(v)`, d.media); probar(`${t}sd(v)`, d.de); probar(`${t}(cumsum(v) / seq_along(v))[8]`, d.acumulado[7]);
}
// Coeficiente de determinación: sumas de cuadrados, y R² con variables al azar
for (const caso of [{}, { queda: 60 }, { max: 2.5 }, { queda: 25, max: 1.5 }]) {
  const d = calcular("determinacion", caso), t = `x = c(${d.x}); y = c(${d.y}); m = lm(y ~ x); `;
  probar(`${t}sum((y - mean(y))^2)`, d.sct); probar(`${t}sum(resid(m)^2)`, d.recta.sce); probar(`${t}summary(m)$r.squared`, d.r2); probar(`${t}coef(m)[[2]]`, d.recta.pendiente);
}
for (const [k, semilla] of [[1, 13], [20, 13], [25, 9]]) {
  const d = calcular("determinacion", { ver: "variables", k, semilla }), t = `x = c(${d.x}); y = c(${d.y}); m = lm(y ~ x + matrix(c(${d.azar.slice(0, k).flat()}), nrow = 40)); `;
  probar(`${t}summary(m)$r.squared`, d.total); probar(`${t}summary(m)$adj.r.squared`, d.ajustado);
}
// Pendientes de muchas muestras: la última, con su error estándar, valor p e intervalo
for (const caso of [{}, { n: 10, total: 20 }, { rel: "no", n: 80, total: 60 }]) {
  const d = calcular("pendiente-muestras", caso), q = d.ultima, t = `x = c(${q.x}); y = c(${q.y}); m = lm(y ~ x); k = summary(m)$coefficients; `;
  probar(`${t}k[2, 1]`, q.b); probar(`${t}k[2, 2]`, q.ee); probar(`${t}k[2, 4]`, q.p); probar(`${t}confint(m)[2, 1]`, q.bajo); probar(`${t}confint(m)[2, 2]`, q.alto);
  probar(`sd(c(${d.lista.map((r) => r.b)}))`, d.de);
}
// Regresión logística: coeficientes de glm() y recta de lm()
for (const caso of [{}, { or: 1.2, n: 100, medio: 3 }, { or: 3, n: 500, x: 8 }]) {
  const e = { x: 5, ...caso }, d = calcular("regresion-logistica", caso), t = `x = c(${d.x}); y = c(${d.y}); m = glm(y ~ x, family = binomial, control = list(epsilon = 1e-14, maxit = 100)); `;
  probar(`${t}exp(coef(m)[[2]])`, d.or); probar(`${t}coef(m)[[1]]`, d.curva.a); probar(`${t}predict(m, data.frame(x = ${e.x}), type = "response")[[1]]`, d.p0); probar(`${t}predict(m, data.frame(x = ${e.x + 1}), type = "response")[[1]]`, d.p1);
  probar(`${t}predict(lm(y ~ x), data.frame(x = 10))[[1]]`, d.enRecta(10));
}
// Tamaño del efecto: V de Cramér y eta cuadrado
for (const caso of [{}, { n: 200 }, { n: 5000, a: 52, b: 49, c: 47 }]) {
  const d = calcular("chi-cuadrado", caso), t = `m = matrix(c(${d.tabla.flat()}), ncol = 2, byrow = TRUE); q = chisq.test(m, correct = FALSE); `;
  probar(`${t}sqrt(q$statistic[[1]] / sum(m))`, d.v); probar(`${t}q$p.value`, d.p);
}
for (const caso of [{}, { dentro: 0.8 }]) {
  const d = calcular("anova", caso);
  probar(`y = c(${d.grupos.flat()}); g = factor(rep(1:5, each = ${d.grupos[0].length})); summary(lm(y ~ g))$r.squared`, d.eta);
}
// Supuesto de normalidad: Shapiro-Wilk e intervalo de la prueba t
for (const caso of [{}, { i: 1 }, { i: 7 }, { forma: "leve", i: 3 }, { forma: "leve", i: 6 }, { forma: "normal", i: 4 }]) {
  const d = calcular("normalidad", caso), t = `v = c(${d.v}); `;
  probar(`${t}shapiro.test(v)$statistic[[1]]`, d.w); probar(`${t}shapiro.test(v)$p.value`, d.p); probar(`${t}t.test(v)$conf.int[1]`, d.bajo); probar(`${t}t.test(v)$conf.int[2]`, d.alto);
}
// Funciones de la distribución normal
for (const caso of [{}, { fn: "d" }, { x: 140, m: 182, s: 7 }, { fn: "q" }, { fn: "q", p: 0.03, s: 15 }, { fn: "r", n: 500 }]) {
  const e = { m: 175, s: 10, p: 0.9, ...caso }, d = calcular("funciones-probabilidad", caso), r = `${e.m}, ${e.s}`;
  probar(`dnorm(${d.x}, ${r})`, d.densidad); probar(`pnorm(${d.x}, ${r})`, d.p); probar(`pnorm(${d.x} + 0.5, ${r}) - pnorm(${d.x} - 0.5, ${r})`, d.franja);
  if (e.fn === "q") probar(`qnorm(${e.p}, ${r})`, d.x);
  if (e.fn === "r") probar(`sum(c(${d.v}) <= ${d.x})`, d.hasta);
}
// Unión de tablas: las mismas filas y en el mismo orden que dplyr
for (const fn of ["left", "inner", "full", "anti"]) for (const tabla of ["sin", "repetida", "tilde"]) {
  const e = { fn, tabla }, d = calcular("union-tablas", e), t = `suppressPackageStartupMessages(library(dplyr)); ${SIMS["union-tablas"].codigo(e).split("unidas\n\n#")[0]}`;
  probar(`${t}nrow(unidas)`, d.filas.length); probar(`${t}mean(unidas$satisfaccion, na.rm = TRUE)`, d.media);
  probar(`${t}sum(seq_len(nrow(unidas)) * coalesce(unidas$persona, 0L))`, d.filas.reduce((s, [i], k) => s + (k + 1) * (i + 1), 0));
}
// Vectores: operaciones y selección. Los valores NA cuentan como -99
for (const op of ["+", "*", ">"]) for (const con of ["numero", "vector", "corto"]) for (const resumen of ["sum", "mean", "max"]) {
  const e = { op, con, k: 4, resumen }, d = calcular("operaciones-vectores", e), t = `${SIMS["operaciones-vectores"].codigo(e)}; `;
  probar(`${t}sum(resultado * 1:6)`, d.r.reduce((s, v, i) => s + v * (i + 1), 0)); probar(`${t}as.numeric(${resumen}(resultado))`, d.resumen);
}
const sumaPosiciones = (v) => v.reduce((s, q, i) => s + (q === null ? -99 : q) * (i + 1), 0);
for (const caso of [{ modo: "posicion", pos: "tres" }, { modo: "posicion", pos: "salto" }, { modo: "posicion", pos: "rango" }, { modo: "posicion", pos: "menos" }, {}, { falta: true }, { op1: "<=", v1: 6 }, { op1: "==", v1: 9 }, { op1: "!=", v1: 12 }, { union: "y" }, { union: "y", falta: true }, { union: "o", op1: "<", op2: ">=", falta: true }]) {
  const d = calcular("seleccion-vectores", caso), v = d.v.map((q) => (q === null ? "NA" : q));
  probar(`mi_vector = c(${v}); s = mi_vector[${d.dentro}]; s[is.na(s)] = -99; sum(s * seq_along(s))`, sumaPosiciones(d.valores)); probar(`mi_vector = c(${v}); length(mi_vector[${d.dentro}])`, d.elige.length);
}
// Regresión polinómica: errores en la muestra y en los casos nuevos
for (const caso of [{}, { grado: 9 }, { grado: 1, rel: "recta" }, { grado: 5, n: 200 }]) {
  const d = calcular("regresion-polinomica", caso), t = `m = lm(y ~ poly(x, ${d.g}), data = data.frame(x = c(${d.x}), y = c(${d.y}))); `;
  probar(`${t}sqrt(mean(resid(m)^2))`, d.dentro[d.g]); probar(`${t}summary(m)$r.squared`, d.r2); probar(`${t}unname(predict(m, data.frame(x = 33)))`, d.en(33));
  probar(`${t}n = c(${d.otros.map((q) => q[0])}); sqrt(mean((c(${d.otros.map((q) => q[1])}) - predict(m, data.frame(x = n)))^2))`, d.fuera[d.g]);
}
// Intervalo de confianza y prueba t para una media
for (const caso of [{}, { n: 1200 }, { media: 2.1, s: 0.8, n: 30, conf: 0.99 }, { h0: 1.8, conf: 0.9, n: 150 }]) {
  const e = { ...SIMS["intervalo-prueba"].estado, ...caso }, d = calcular("intervalo-prueba", caso), t = `ee = ${e.s} / sqrt(${e.n}); t = (${e.media} - ${e.h0}) / ee; `;
  probar(`${t}t`, d.t); probar(`${t}2 * pt(-abs(t), ${e.n - 1})`, d.p);
  probar(`${t}${e.media} - qt(${1 - (1 - e.conf) / 2}, ${e.n - 1}) * ee`, d.li); probar(`${t}${e.media} + qt(${1 - (1 - e.conf) / 2}, ${e.n - 1}) * ee`, d.ls);
}
// Componentes de ggplot2: rectas de tendencia por continente, con y sin escala logarítmica
for (const log of [false, true]) {
  const d = calcular("capas-ggplot", { log, color: "continente", tendencia: true }), t = `x = c(${global.DataforaDatos.pib}); y = c(${global.DataforaDatos.vida}); g = strsplit("${global.DataforaDatos.continente}", "")[[1]]; `;
  for (const r of d.rectas) probar(`${t}unname(coef(lm(y ~ ${log ? "log10(x)" : "x"}, subset = g == "${r.g}")))[2]`, r.b);
  probar(`${t}median(x)`, d.mediana);
}
// Puntos porcentuales y cambio relativo
for (const [a, b] of [[4, 6], [97, 24.2], [6, 4], [12.3, 45.6]]) {
  const d = calcular("cambio-porcentual", { a, b });
  probar(`${b} - ${a}`, d.puntos); probar(`(${b} - ${a}) / ${a}`, d.relativo); probar(`round((${b} - ${a}) * 10)`, d.personas);
}
// Elección del gráfico: conteos, sumas, intervalos y cajas como los calcula ggplot2
{
  const d = calcular("eleccion-grafico", {}), h = 'h = subset(read.csv("datos/gapminder.csv"), year == 2007); ';
  ["Africa", "Americas", "Asia", "Europe", "Oceania"].forEach((c, i) => {
    const v = `${h}v = h$lifeExp[h$continent == "${c}"]; `, b = d.cajas[i];
    probar(`${v}length(v)`, d.recuento[i]); probar(`${v}sum(v)`, d.sumas[i]); probar(`${v}median(v)`, b.m); probar(`${v}unname(quantile(v, 0.25))`, b.q1); probar(`${v}unname(quantile(v, 0.75))`, b.q3);
    probar(`${v}l = 1.5 * IQR(v); min(v[v >= quantile(v, 0.25) - l])`, b.a); probar(`${v}l = 1.5 * IQR(v); max(v[v <= quantile(v, 0.75) + l])`, b.b);
  });
  d.intervalos.forEach((n, i) => probar(`${h}hist(h$lifeExp, breaks = seq(35, 85, 5), plot = FALSE)$counts[${i + 1}]`, n));
  global.DataforaDatos.vidaPorAnio.forEach((v, i) => probar(`g = read.csv("datos/gapminder.csv"); round(mean(g$lifeExp[g$year == ${1952 + 5 * i}]), 5)`, v));
}
// Distribución t: valores críticos y cobertura del intervalo con z
for (const n of [4, 5, 8, 20, 60]) for (const conf of [0.9, 0.95, 0.99]) {
  const d = calcular("distribucion-t", { n, conf }), q = 1 - (1 - conf) / 2;
  probar(`qt(${q}, ${n - 1})`, d.t); probar(`qnorm(${q})`, d.z); probar(`2 * pt(qnorm(${q}), ${n - 1}) - 1`, d.cubre);
}
// División entre n - 1: las dos varianzas de cada muestra. El promedio de muchas se compara con el valor exacto, con margen por el azar.
for (const n of [2, 4, 10, 40]) for (const semilla of [1, 7]) {
  const d = calcular("division-n-1", { n, semilla }), x = `x = c(${d.v}); `;
  probar(`${x}var(x)`, d.conN1); probar(`${x}mean((x - mean(x))^2)`, d.conN); probar(`${x}sum((x - 170)^2)`, d.real);
  if (Math.abs(d.promN1 - 100) > 2.5) throw new Error(`división entre n - 1: promedio ${d.promN1} con ${n} personas`);
}
// Revisión repetida: el valor p de cada revisión y la tabla del error tipo I, simulada otra vez con margen por el azar
for (const semilla of [1, 6]) {
  const d = calcular("revision-repetida", { cada: 50, semilla });
  for (const n of d.miradas) probar(`t.test(c(${d.datos.slice(0, n)}))$p.value`, d.en(n));
}
for (const cada of [0, 50, 20, 10]) for (const max of [100, 300, 500]) {
  const u = E.azar(7 + cada + max), d = calcular("revision-repetida", { cada, max }), criticos = d.miradas.map((n) => E.qt(0.975, n - 1)); let total = 0;
  for (let i = 0; i < 6000; i++) {
    let s = 0, c = 0, j = 0;
    for (let n = 1; n <= max; n++) { const x = E.rnorm(u); s += x; c += x * x; if (n === d.miradas[j]) { if (Math.abs(s / n) / Math.sqrt((c - s * s / n) / (n - 1) / n) > criticos[j]) { total++; break; } j++; } }
  }
  if (Math.abs(total / 6000 - d.error) > 0.02) throw new Error(`revisión repetida: ${total / 6000} con revisiones cada ${cada} y ${max} participantes`);
}
// Intervalo de una proporción: límites y aciertos exactos
for (const [n, casos, pob] of [[30, 1, 0.05], [30, 0, 0.2], [100, 1, 0.01], [300, 90, 0.33], [1194, 60, 0.05]]) {
  const d = calcular("intervalo-proporcion", { n, casos, pob }), prop = `x = 0:${n}; p = x / ${n}; `;
  if (casos) for (const i of [0, 1]) probar(`suppressWarnings(prop.test(${casos}, ${n}, correct = FALSE))$conf.int[${i + 1}]`, d.wilson[i]);
  probar(`${prop}sum(dbinom(x, ${n}, ${pob})[abs(p - ${pob}) <= qnorm(0.975) * sqrt(p * (1 - p) / ${n})])`, d.cubre.normal);
  probar(`${prop}k = qnorm(0.975)^2 / ${n}; sum(dbinom(x, ${n}, ${pob})[abs((p + k / 2) / (1 + k) - ${pob}) <= sqrt(k * (p * (1 - p) + k / 4)) / (1 + k)])`, d.cubre.wilson);
}
// Regresión de Poisson: coeficientes, dispersión, intervalos y conteos. El error estándar se calcula con los valores
// ajustados finales, porque vcov() usa los pesos de la iteración anterior
for (const caso of [{}, { varia: 4 }, { razon: 1.35, varia: 4, n: 300, semilla: 9 }, { razon: 1, n: 50 }]) {
  const e = { x: 4, ...caso }, d = calcular("regresion-poisson", caso), t = `x = c(${d.x}); y = c(${d.y}); m = glm(y ~ x, family = poisson, control = list(epsilon = 1e-14, maxit = 100)); phi = sum(residuals(m, "pearson")^2) / df.residual(m); X = cbind(1, x); ee = sqrt(solve(crossprod(X * fitted(m), X))[2, 2]); `;
  probar(`${t}exp(coef(m)[[2]])`, d.razon); probar(`${t}predict(m, data.frame(x = ${e.x}), type = "response")[[1]]`, d.m0); probar(`${t}phi`, d.f.dispersion);
  for (const i of [0, 1]) { probar(`${t}exp(coef(m)[[2]] + c(-1, 1)[${i + 1}] * qnorm(0.975) * ee)`, d.icPoisson[i]); probar(`${t}exp(coef(m)[[2]] + c(-1, 1)[${i + 1}] * qnorm(0.975) * sqrt(phi) * ee)`, d.icAjustado[i]); }
  probar(`${t}qpois(0.975, exp(coef(m)[[1]] + 5 * coef(m)[[2]]))`, d.franja[50][2]);
}
// Tamaño del efecto en muchos estudios: el valor crítico y la parte de estudios significativos, con margen por el azar
for (const [n, dif] of [[20, 1], [100, 1], [50, 1.5], [150, 0]]) {
  const d = calcular("efecto-estudios", { n, dif });
  probar(`qt(0.975, ${2 * n - 2})`, d.t);
  probar(`abs(${d.cuantos / 1000} - ${dif ? `power.t.test(n = ${n}, delta = ${dif}, sd = 3)$power` : 0.05}) < 0.04`, true);
}
// Regresión a la media: los cambios se calculan en R con los mismos puntajes, y se comparan con lo que predice la teoría
for (const c of [{}, { quien: "altos", r: 0.3 }, { efecto: 5, compara: true }, { quien: "azar", efecto: 4 }]) {
  const e = { ...SIMS["regresion-media"].estado, ...c }, d = calcular("regresion-media", c), v = (q) => `c(${q.join(",")})`, base = `x = ${v(d.x)}; y = ${v(d.y)}; g = ${v(d.estado)}; `;
  probar(`${base}mean(y[g == 2] - x[g == 2])`, d.programa.cambio); probar(`${base}mean(x[g == 2])`, d.programa.antes);
  if (e.compara) probar(`${base}mean((y - x)[g == 2]) - mean((y - x)[g == 1])`, d.diferencia);
  else if (e.quien !== "azar") {
    probar(`${base}setequal(which(g == 2), order(x${e.quien === "altos" ? ", decreasing = TRUE" : ""})[1:100])`, true);
    probar(`abs(${d.programa.cambio} - ${e.quien === "altos" ? "-1" : "1"} * (1 - ${e.r}) * 12 * dnorm(qnorm(0.2)) / 0.2) < 3`, true);
  }
}
// Barras con dos variables: conteos y proporciones de los mismos cortes
for (const c of [{}, { continente: "2" }, { eje: "continente", nivel: "1" }]) {
  const d = calcular("barras-dos-variables", c), h = 'h = subset(read.csv("datos/gapminder.csv"), year == 2007); m = table(h$continent, cut(h$lifeExp, c(0, 50, 70, Inf))); ', col = d.porNivel ? `m[${d.elegida + 1}, ]` : `m[, ${d.elegida + 1}]`, tot = d.porNivel ? "colSums(m)" : "rowSums(m)";
  d.cuenta.forEach((v, i) => { probar(`${h}${col}[[${i + 1}]]`, v); probar(`${h}(${col} / ${tot})[[${i + 1}]]`, d.parte[i]); });
}
// Tipos de variables: media, mediana y moda de cada columna con cada código
for (const variable of ["ingreso", "hijos", "distrito", "educacion", "voto"]) for (const codigos of ["a", "b"]) {
  const d = calcular("tipos-variables", { variable, codigos }), v = `c(${d.v.join(",")})`;
  probar(`mean(${v})`, d.media); probar(`median(${v})`, d.mediana);
  if (variable !== "ingreso") probar(`as.numeric(names(which.max(table(${v}))))`, d.moda);
}
// Valores z
for (const c of [{}, { a: 9.5, ma: 13, sa: 2.5, b: 20, mb: 8, sb: 1.5 }]) {
  const e = { ...SIMS["valor-z"].estado, ...c }, d = calcular("valor-z", c);
  probar(`(${e.a} - ${e.ma}) / ${e.sa}`, d.q[0].z); probar(`pnorm(${e.a}, ${e.ma}, ${e.sa})`, d.q[0].p); probar(`pnorm(${e.b}, ${e.mb}, ${e.sb})`, d.q[1].p);
}
// No respuesta: estimación con y sin ponderadores, a partir de cuántas personas de cada opinión responden
for (const caso of [{}, { superior: 0.7, resto: 0.1, motivo: "distinto" }, { superior: 0.35, resto: 0.35 }, { superior: 0.1, resto: 0.7, motivo: "distinto" }]) {
  const d = calcular("no-respuesta", caso), [a, b] = d.grupos;
  const t = `n = c(350 * 0.4 * ${a.si}, 350 * 0.6 * ${a.no}, 650 * 0.7 * ${b.si}, 650 * 0.3 * ${b.no}); y = c(1, 0, 1, 0); g = c(1, 1, 2, 2); w = (c(0.35, 0.65) / (tapply(n, g, sum) / sum(n)))[g]; `;
  probar(`${t}sum(n)`, d.total); probar(`${t}weighted.mean(y, n)`, d.simple); probar(`${t}weighted.mean(y, n * w)`, d.ponderada); probar(`${t}w[[1]]`, a.peso); probar(`${t}w[[3]]`, b.peso);
}
// Tamaño de la muestra: margen de error, población pequeña y poder de una comparación
for (const caso of [{}, { margen: 0.02, nivel: 0.99 }, { margen: 0.05, p: 0.2, deff: 1.5 }, { N: 900, margen: 0.045, deff: 2, responde: 0.65 }, { N: 20000, nivel: 0.9 }]) {
  const e = { ...global.Datafora.SIMS["tamano-muestra"].estado, ...caso }, d = calcular("tamano-muestra", caso);
  const t = `n = qnorm(1 - (1 - ${e.nivel}) / 2)^2 * ${e.p} * (1 - ${e.p}) / ${e.margen}^2; n = ceiling(n / (1 + (n - 1) / ${e.N > 1e6 ? "Inf" : e.N})); `;
  probar(`${t}n`, d.n); probar(`${t}ceiling(n * ${e.deff})`, d.entrevistas); probar(`${t}ceiling(ceiling(n * ${e.deff}) / ${e.responde})`, d.contactos);
}
for (const [p, dif, poder] of [[0.5, 0.1, 0.8], [0.5, 0.05, 0.8], [0.1, 0.04, 0.95], [0.7, 0.2, 0.9]])
  probar(`ceiling(power.prop.test(p1 = ${p}, p2 = ${p} + ${dif}, power = ${poder})$n)`, calcular("tamano-muestra", { objetivo: "comparar", p, dif, poder }).n);
// Tamaño del efecto en la comparación de medias
for (const caso of [{}, { dif: 0.5, n: 500 }, { dif: 5, de: 1.4, n: 5 }]) {
  const d = calcular("comparar-medias", { ...caso, ver: "efecto" }), t = `h = c(${d.hombres}); m = c(${d.mujeres}); `;
  probar(`${t}(mean(h) - mean(m)) / sqrt((var(h) + var(m)) / 2)`, d.cohen); probar(`${t}pnorm((mean(h) - mean(m)) / sqrt(var(h) + var(m)))`, d.supera); probar(`${t}t.test(h, m)$p.value`, d.p);
}
// Prueba t clásica y de Welch en el estudio a la vista
for (const caso of [{}, { na: 45, nb: 10, semilla: 3 }, { na: 5, nb: 60, da: 4, db: 20 }]) {
  const d = calcular("varianzas", caso), datos = `c(${d.a}), c(${d.b})`;
  probar(`t.test(${datos}, var.equal = TRUE)$p.value`, d.visto.clasica.p); probar(`t.test(${datos}, var.equal = TRUE)$stderr`, d.visto.clasica.ee);
  probar(`t.test(${datos})$p.value`, d.visto.welch.p); probar(`t.test(${datos})$stderr`, d.visto.welch.ee);
}
// Resultados que las simulaciones muestran con las bases del libro
{
  const g = 'g = read.csv("datos/gapminder.csv"); g = g[g$year == 2007, ]; ', c = 'c = read.csv("datos/taiwan_casas.csv"); c$km = round(c$dist_to_mrt_m, 1) / 1000; c$price_twd_msq = round(c$price_twd_msq, 2); ';
  const D = global.DataforaDatos, orden = [...D.vida].sort((a, b) => a - b);
  probar(`${g}mean(g$lifeExp)`, E.media(D.vida)); probar(`${g}median(g$lifeExp)`, (orden[70] + orden[71]) / 2);
  const p = calcular("correlacion-pendiente", { x: "km" });
  probar(`${c}coef(lm(price_twd_msq ~ km, c))[[2]]`, p.pendiente); probar(`${c}cor(c$km, c$price_twd_msq)`, p.r);
  const m = E.plano(D.casas.map((v) => v[0] / 1000), D.casasTiendas, D.casas.map((v) => v[1]));
  probar(`${c}coef(lm(price_twd_msq ~ km + n_convenience, c))[[2]]`, m.b1); probar(`${c}coef(lm(price_twd_msq ~ km + n_convenience, c))[[3]]`, m.b2);
  probar(`${c}summary(lm(price_twd_msq ~ km + n_convenience, c))$r.squared`, m.r2);
}
console.log(JSON.stringify(casos));
