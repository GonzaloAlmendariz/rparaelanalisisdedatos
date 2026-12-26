// Comprueba que cada reto se puede lograr y que ninguno aparece resuelto desde el inicio.
// Uso, desde la carpeta del libro: node _extensions/datafora/pruebas/retos.js
global.window = global;
const d = require("path").join(__dirname, "..") + "/";
for (const f of ["estadistica","datos","base","sim-descriptiva","sim-probabilidad","sim-inferencia","sim-comparacion","sim-regresion","retos"])require(d+f+".js");
const {SIMS,RETOS}=Datafora;
// Un estado que logra cada meta, en el orden de retos.js (el primer reto es siempre una pregunta)
const S = {muestreo:[,{metodo:"conveniencia",n:120},{metodo:"estratificado",n:90}],
  "verbos-dplyr": [,{av:6,orden:"asc"},{av:6,filtro:"africa"}],
  "centro-dispersion": [,{x7:9000},{x1:0}],
  histograma: [,{serie:"pib",ancho:5000},{ancho:20}],
correlacion:[,{r:0,n:10,atipico:true,ax:4,ay:4},{r:.9,n:20,atipico:true,ax:4,ay:-4}],
  "grandes-numeros": [,{dado:"trucado",total:1000}],
  normal: [,{zona:"x",x:63},{zona:"x",x:70,s:20}],
distribuciones: [, { dist: "normal", a: -4, b: 4, m: 0, s: 2 }],
  "limite-central": [,{n:60},{pob:"bimodal",n:30,total:1000}],
  "intervalos-confianza": [,{n:1050},{nivel:.8,total:1000}],
  "valor-p": [,{obs:.63,n:750},{total:1000}],
  "tipos-error": [,{n:150},{n:300,alfa:.045}],
"comparar-medias":[,{dif:1,n:75},{dif:3,n:5,de:5}],
  anova: [,{n:5,entre:1.2,dentro:.8},{entre:.1,dentro:1.6}],
  "chi-cuadrado": [,{a:49,b:49,c:49},{n:100,a:80,b:50,c:20}],
  bootstrap: [,{n:350}],
  permutacion: [,{n:20}],
  "recta-regresion": [,{a:13.7,b:-2}],
  "correlacion-pendiente": [,{x:"km",y:"uno"}],
  "plano-regresion": [,{giro:-26,altura:0},{fija:"tiendas",tiendas:9}]};
const fallas = [];
let total = 0;
for (const id in SIMS) if (!RETOS[id]) fallas.push(`${id} no tiene retos`);
for (const id in RETOS) RETOS[id].forEach((r, i) => {
  total++;
  if (!r.porque) fallas.push(`${id} ${i + 1}: falta la explicación`);
  if (!r.cumple) { if (!r.ops[r.correcta]) fallas.push(`${id} ${i + 1}: la respuesta no existe`); return; }
  const cumple = (e) => { const sim = Object.create(SIMS[id]); return Boolean(r.cumple(e, sim.calcular(e))); };
  const inicio = SIMS[id].estado;
  if (cumple({ ...inicio })) fallas.push(`${id} ${i + 1}: ya está resuelto al inicio`);
  if (!cumple({ ...inicio, ...S[id][i] })) fallas.push(`${id} ${i + 1}: no se logra`);
});
if (fallas.length) { console.error(fallas.join("\n")); process.exit(1); }
console.log(`${total} retos comprobados`);
