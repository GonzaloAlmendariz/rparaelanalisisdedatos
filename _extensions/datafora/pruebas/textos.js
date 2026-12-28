// Revisa la lectura, las cifras, la leyenda, los pasos y los retos de todas las simulaciones con valores al azar en sus controles
// Uso, desde la carpeta del libro: node _extensions/datafora/pruebas/textos.js [semilla]
global.window = global;
const d = require("path").join(__dirname, "..") + "/";
for (const f of ["estadistica", "datos", "base", "sim-descriptiva", "sim-probabilidad", "sim-inferencia", "sim-comparacion", "sim-regresion", "sim-modelo", "textos", "glosario", "retos"]) require(d + f + ".js");
const { SIMS, RETOS, E, TERMINOS, terminosEn } = window.Datafora, u = E.azar(Number(process.argv[2]) || 9), VECES = 120, fallas = new Map();
const REGLAS = {
  "valor sin calcular": /undefined|NaN|\[object|Infinity/,
  "signo que no se usa": /[;\u2014\u00b7\u00ab\u00bb\u201c\u201d]/,
  "cero con signo": /\u22120(\.0+)?(?![\d.])/,
  "plural con 1": /(^|[^\d.,\u00a0\u2212])1[\s\u00a0](personas|veces|casos|estudios|puntos|horas|muestras|países|estudiantes|encuestas|intervalos|viviendas|soles|reuniones|comparaciones|desviaciones|tiendas|barras|grupos|hogares|filas)(?![a-zá-ú])/i,
  "supera al 100 %": /supera al (100\.0|0\.0)/,
  "espacios o puntuación": / {2}|\.\.|,,| ,|\.,/,
  "palabra repetida": /(?<![a-zá-ú])([a-zá-ú]{2,}) \1(?![a-zá-ú])/i,
};
const elegir = (v) => v[Math.floor(u() * v.length)][0], valor = (x, e) => (typeof x === "function" ? x(e) : x);
function ver(donde, t, estado) {
  if (typeof t !== "string") return;
  const limpio = t.replace(/<code>.*?<\/code>/g, "código").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&\w+;/g, "").replace(/<\/?[a-z][^>]*>/g, "");
  for (const [regla, m] of Object.entries(REGLAS)) {
    const r = limpio.match(m), clave = `${donde}, ${regla}`;
    if (r && !fallas.has(clave)) fallas.set(clave, `"${limpio.slice(Math.max(0, r.index - 50), r.index + 60)}" ${estado}`);
  }
}
let textos = 0;
const usados = new Set();
for (const [id, S] of Object.entries(SIMS)) {
  for (let k = 0; k < VECES; k++) {
    const e = { ...S.estado };
    for (const c of S.controles) {
      if (!c.k || (c.si && !c.si(e))) continue;
      if (c.tipo === "rango") {
        const a = valor(c.min, e), b = valor(c.max, e), paso = valor(c.paso, e) || 1, donde = u();
        e[c.k] = donde < 0.15 ? a : donde > 0.85 ? b : Number((a + Math.floor(u() * ((b - a) / paso + 1)) * paso).toFixed(6));
      } else if (c.tipo === "opciones") e[c.k] = elegir(valor(c.ops, e));
      else if (c.tipo === "lista") e[c.k] = elegir(valor(c.grupos, e).flatMap((g) => g[1]));
      else if (c.tipo === "interruptor") e[c.k] = u() < 0.5;
      if (S.alCambiar) S.alCambiar(e, c.k);
    }
    const estado = Object.entries(e).filter(([q, v]) => v !== S.estado[q] && typeof v !== "object").map(([q, v]) => `${q}=${v}`).join("&");
    try {
      const q = S.calcular(e), leyenda = typeof S.leyenda === "function" ? S.leyenda(e, q) : S.leyenda || [];
      ver(`${id}: lectura`, S.lectura(e, q), estado); textos++;
      S.cifras(e, q).forEach((c) => ver(`${id}: cifra`, `${c[0]}: ${c[1]}`, estado));
      for (const t of [S.idea, S.lectura(e, q), ...S.cifras(e, q).map((c) => c[0])]) terminosEn(t, id, usados);
      leyenda.forEach((l) => ver(`${id}: leyenda`, l[1], estado));
    } catch (x) { fallas.set(`${id}: error`, `${x.message} ${estado}`); }
  }
  (S.pasos || []).forEach((p, i) => {
    const e = { ...S.estado, ...(S.preparar ? S.preparar({ ...S.estado }, i + 1) : {}) };
    ver(`${id}: paso ${i + 1}`, typeof p.texto === "function" ? p.texto.call(S, e, S.calcular(e)) : p.texto, ""); textos++;
  });
  ver(`${id}: pie`, S.pie, "");
  const cerca = S.relacionadas || [];
  if (!cerca.length || cerca.length > 3 || cerca.some((x) => !SIMS[x])) fallas.set(`${id}: relacionadas`, `Debe tener de una a tres y tiene ${cerca.length}`);
  (RETOS[id] || []).forEach((r, i) => terminosEn([r.texto, ...(r.ops || [])].join(". "), id, usados));
  S.controles.forEach((c) => [c.nombre, c.completo].forEach((t) => terminosEn(typeof t === "string" ? t : "", id, usados)));
  (RETOS[id] || []).forEach((r, i) => [r.texto, r.porque, ...(r.ops || []), ...(r.pistas || [])].forEach((t) => { ver(`${id}: reto ${i + 1}`, t, ""); textos++; }));
}
// Cada término del glosario aparece en algún gráfico
for (const t of TERMINOS) {
  const [nombre, , texto] = t;
  ver(`glosario: ${nombre}`, texto, ""); textos++;
  if (!usados.has(t)) fallas.set(`glosario: ${nombre}`, "No aparece en ningún gráfico");
}
for (const [donde, t] of fallas) console.log(donde, t);
console.log(fallas.size ? `${fallas.size} textos por corregir` : `${textos} textos revisados, sin fallas`);
process.exitCode = fallas.size ? 1 : 0;
