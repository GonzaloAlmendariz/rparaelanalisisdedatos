// Comprueba que cada reto se puede lograr y que ninguno aparece resuelto desde el inicio.
// Uso, desde la carpeta del libro: node _extensions/datafora/pruebas/retos.js
global.window = global;
const d = require("path").join(__dirname, "..") + "/";
for (const f of ["estadistica","datos","base","sim-descriptiva","sim-probabilidad","sim-inferencia","sim-comparacion","sim-regresion","sim-modelo","retos"])require(d+f+".js");
const {SIMS,RETOS}=Datafora;
// Media de los precios, con la precisión del control
const MEDIA = 10 + Math.round(SIMS["recta-regresion"].calcular({ a: 10, b: 0 }).res.reduce((s, r, i, v) => s + r / v.length, 0) * 10) / 10;
// Un estado que logra cada meta, en el orden de retos.js (el primer reto es una pregunta y el último, una revisión)
const S = {"no-respuesta": [, { superior: 0.3, resto: 0.3 }, { ponderar: true, motivo: "distinto" }],
  muestreo:[,{metodo:"conveniencia",n:120},{metodo:"estratificado",n:90}],
  "operaciones-vectores": [, { op: ">", k: 7 }, { con: "corto" }],
  "seleccion-vectores": [, { union: "y", v1: 2, v2: 5 }, { union: "o", op1: "<", v1: 3, op2: ">", v2: 9 }],
  "union-tablas": [, { tabla: "repetida" }, { tabla: "tilde", fn: "full" }],
  "verbos-dplyr": [,{av:6,orden:"asc"},{av:6,filtro:"africa"}],
  "datos-faltantes": [, { motivo: "educacion", trato: "estimar", falta: 0.4 }, { trato: "media", falta: 0.6 }],
  "cambio-porcentual": [, { a: 1, b: 2 }, { a: 20, b: 30 }],
  "valor-z": [, { mb: 13, sb: 2 }, { b: 16, mb: 17, a: 15 }],
  "capas-ggplot": [, { tendencia: true, color: "continente" }, { log: true, etiquetas: true }],
  "barras-dos-variables": [, { continente: "2", base: true }, { eje: "continente", forma: "proporcion", nivel: "2" }],
  "eleccion-grafico": [, { ver: "dos", grafico: "dispersion" }, { ver: "vida", grafico: "barras" }],
  "centro-dispersion": [,{x7:9000},{x1:0}],
  "asignacion-azar": [, { ver: "mil", efecto: 0, lectura: 4 }, { ver: "mil", lectura: 0 }],
  "tipos-variables": [, { variable: "voto" }, { variable: "educacion", codigos: "b", resumen: "mediana" }],
  medicion: [, { fuera: 0, varia: 400, n: 200 }, { fuera: 700 }],
  "division-n-1": [, { semilla: 3 }, { n: 30 }],
  percentiles: [, { p: 47 }, { datos: "veinte", max: 26 }],
  desigualdad: [, { h1: 1100, h2: 1100, h5: 2600 }, { h1: 0, h2: 0, h3: 2000, h4: 2000, h5: 2000 }],
  "forma-distribucion": [, { datos: "dos" }, { extra: 8 }],
  histograma: [,{serie:"pib",ancho:5000},{ancho:20}],
  "graficos-escalas": [, { inicio: 45 }, { variable: "paises", forma: "torta" }],
  "tablas-contingencia": [, { continente: "3", nivel: "2" }, { baja: 60 }],
"grupos-personas": [, { dentro: 0 }, { entre: 0.2, dentro: -1.4 }],
correlacion:[,{r:0,n:10,atipico:true,ax:4,ay:4},{r:.9,n:20,atipico:true,ax:4,ay:-4}],
  "grandes-numeros": [,{dado:"trucado",total:1000}],
  "probabilidad-condicional": [, { base: 0.15 }, { falla: 0.02 }],
  normal: [,{zona:"x",x:63},{zona:"x",x:70,s:20}],
distribuciones: [, { dist: "normal", a: -4, b: 4, m: 0, s: 2 }, { dist: "binomial", n: 10, p: 0.25, a: 5, b: 10 }],
  "funciones-probabilidad": [, { fn: "q", p: 0.95 }, { m: 170 }],
  "limite-central": [,{n:60},{pob:"bimodal",n:30,total:1000}],
  "intervalos-confianza": [,{n:1050},{nivel:.8,total:1000}],
  "valor-p": [,{obs:.55,n:450},{total:1000}],
  "distribucion-t": [, { n: 20 }, { conf: 0.99, n: 20 }],
  "intervalo-proporcion": [, { pob: 0.2 }, { pob: 0.01, n: 1194 }],
  "revision-repetida": [, { cada: 10, max: 400 }, { cada: 0, max: 500 }],
  "intervalo-prueba": [, { n: 200 }, { h0: 2.03 }],
  "tipos-error": [,{n:150},{n:300,alfa:.045},,{h1:.6,total:1000}],
"tamano-muestra": [, { margen: 0.035 }, { objetivo: "comparar", dif: 0.05 }],
normalidad: [, { semilla: 3 }, { i: 7 }],
"comparar-medias":[,{dif:1,n:75},{dif:3,n:5,de:5},,,{ver:"repetir",n:75},{dif:0.5,n:500}],
  "comparar-proporciones": [, { a: 60, b: 50, na: 200, nb: 200 }, { a: 55, b: 50, na: 1000, nb: 1000 }],
  "efecto-estudios": [, { n: 150 }, { n: 10, dif: 0.5 }],
  "regresion-media": [, { r: 1 }, { quien: "altos", efecto: 3 }],
  varianzas: [, { na: 45, nb: 10 }, { na: 10, nb: 45 }],
  "muestras-relacionadas": [, { datos: "simulados", cambio: 4, r: 0.8 }, { datos: "simulados", r: 0, n: 100, semilla: 3 }],
  anova: [,{n:5,entre:1.2,dentro:.8},{entre:.1,dentro:1.6}],
  "comparaciones-multiples": [, { k: 6 }, { ajuste: "tukey", estudio: 19 }],
  rangos: [, { extra: 40 }, ],
  "prueba-fisher": [, { n: 20 }, { a: 90 }],
  "chi-cuadrado": [,{a:49,b:49,c:49},{n:100,a:80,b:50,c:20},{n:5000,a:52,b:49,c:47}],
  bootstrap: [,{n:350}],
  permutacion: [,{n:20}],
  "pendiente-muestras": [, { n: 10, total: 60 }, { rel: "no", total: 18 }],
  "regresion-polinomica": [, { rel: "recta", grado: 1 }, { grado: 9, n: 200 }],
  "regresion-poisson": [, { x: 9 }, { ver: "varianza", varia: 4 }],
  "regresion-logistica": [, { x: 9, or: 3 }, { ver: "recta", medio: 3 }],
  determinacion: [, { queda: 45 }, { max: 2 }],
  "recta-regresion": [,{a:13.7,b:-2},{a:MEDIA,b:0}],
  "correlacion-pendiente": [,{x:"km",y:"uno"},{queda:40}],
  "plano-regresion": [,{giro:-26,altura:0},{fija:"tiendas",tiendas:9}],
  residuos: [, { escala: "log" }, { datos: "curva", fuerza: 0.6 }],
  "grafico-coeficientes": [, { tiendas: "cinco" }, { dist: "de", tiendas: "de" }],
  "variables-categoricas": [, { ref: "2" }, { ref: "1" }],
  "valores-influyentes": [, { x: 20, y: 0 }, { casos: 200 }],
  prediccion: [, { n: 200 }, { metros: 5000 }],
  multicolinealidad: [, { n: 300 }, { r: 0.95 }],
  interaccion: [, { ref: 5 }, { datos: "simulados", rural: 0.8, urbana: 0.6, n: 40 }],
  "observaciones-agrupadas": [, { ver: "mil", k: 20 }, { ver: "mil", icc: 0 }],
  "variables-control": [, { fuerza: 1, n: 300 }, { tercera: "intermedia", controla: true }]};
const fallas = [];
let total = 0;
for (const id in SIMS) if (!RETOS[id]) fallas.push(`${id} no tiene retos`); else if (RETOS[id].filter((r) => r.caso).length !== 1) fallas.push(`${id} no tiene un reto de revisión`);
for (const id in RETOS) RETOS[id].forEach((r, i) => {
  total++;
  if (!r.porque) fallas.push(`${id} ${i + 1}: falta la explicación`);
  if (r.caso) {
    // La conclusión que se revisa cita cifras de la simulación: tienen que ser las que se ven
    const sim = Object.create(SIMS[id]), e = { ...sim.estado, ...r.caso };
    for (const k in r.caso) if (!(k in sim.estado) && id !== "distribuciones") fallas.push(`${id} ${i + 1}: el caso usa ${k}, que no existe`);
    const d = sim.calcular(e), cifras = sim.cifras(e, d).map((c) => c[1]).join(" ");
    if (r.dice && !r.dice(e, d, cifras)) fallas.push(`${id} ${i + 1}: las cifras del texto no coinciden con ${cifras}`);
  }
  if (r.ops && !(r.pistas && r.pistas.length === r.ops.length && r.pistas.every((t, j) => (j === r.correcta ? t === null : Boolean(t))))) fallas.push(`${id} ${i + 1}: cada respuesta equivocada necesita su orientación`);
  if (!r.cumple) { if (!r.ops[r.correcta]) fallas.push(`${id} ${i + 1}: la respuesta no existe`); return; }
  const cumple = (e) => { const sim = Object.create(SIMS[id]); return Boolean(r.cumple(e, sim.calcular(e))); };
  const inicio = SIMS[id].estado;
  if (cumple({ ...inicio })) fallas.push(`${id} ${i + 1}: ya está resuelto al inicio`);
  if (!cumple({ ...inicio, ...S[id][i] })) fallas.push(`${id} ${i + 1}: no se logra`);
});
// La respuesta correcta no se debe adivinar por su lugar
const lugares = [0, 0, 0], preguntas = Object.values(RETOS).flat().filter((r) => r.ops && !r.caso);
preguntas.forEach((r) => lugares[r.correcta]++);
if (Math.max(...lugares) > 0.45 * preguntas.length) fallas.push(`las respuestas correctas se concentran en un lugar: ${lugares}`);
if (fallas.length) { console.error(fallas.join("\n")); process.exit(1); }
console.log(`${total} retos comprobados`);
