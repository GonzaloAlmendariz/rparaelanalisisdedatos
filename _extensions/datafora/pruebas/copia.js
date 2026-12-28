// Comprueba que un enlace copiado abre la simulación con los mismos valores.
// Mueve controles al azar, escribe el enlace, lo lee y compara los controles visibles.
// Uso, desde la carpeta del libro: node _extensions/datafora/pruebas/copia.js
const fs = require("fs"), path = require("path"), vm = require("vm");
global.window = global;
const leer = (f) => fs.readFileSync(path.join(__dirname, "..", `${f}.js`), "utf8");
for (const f of ["estadistica", "datos", "base", "sim-descriptiva", "sim-probabilidad", "sim-inferencia", "sim-comparacion", "sim-regresion", "sim-modelo"]) vm.runInThisContext(leer(f), f);
// Las dos funciones del enlace están dentro de datafora.js, que necesita un navegador
const fuente = leer("datafora"), desde = fuente.indexOf("  const topes ="), hasta = fuente.indexOf("  function montar(");
const { escribirValores, leerValores } = vm.runInThisContext(`(() => {${fuente.slice(desde, hasta)}; return { escribirValores, leerValores }; })()`);
const azar = (n) => Math.floor(Math.random() * n), fallas = [];
let enlaces = 0;
for (const [id, base] of Object.entries(Datafora.SIMS)) {
  for (let i = 0; i < 100; i++) {
    const e = { ...base.estado }, valor = (v) => (typeof v === "function" ? v(e) : v);
    const visibles = () => base.controles.filter((c) => c.k && (!c.si || c.si(e)));
    for (let j = 0; j < 6 && visibles().length; j++) {
      const v = visibles(), c = v[azar(v.length)], ops = c.tipo === "lista" ? c.grupos.flatMap(([, o]) => o) : c.ops;
      if (c.tipo === "interruptor") e[c.k] = !e[c.k];
      else if (ops) e[c.k] = ops[azar(ops.length)][0];
      else if (c.tipo === "rango") {
        const min = valor(c.min), max = valor(c.max), paso = valor(c.paso) || 1;
        e[c.k] = Number((min + paso * azar(Math.floor((max - min) / paso) + 1)).toFixed(6));
      } else continue;
      if (base.alCambiar) base.alCambiar(e, c.k);
      for (const x of visibles()) if (x.tipo === "rango") e[x.k] = Math.max(valor(x.min), Math.min(valor(x.max), e[x.k]));
    }
    const enlace = escribirValores(base, e), f = leerValores(base, enlace.slice(1));
    enlaces++;
    for (const { k } of visibles()) if (e[k] !== f[k] && !(Math.abs(e[k] - f[k]) < 1e-5)) fallas.push(`${id}${enlace}: ${k} es ${e[k]} y abre con ${f[k]}`);
  }
}
console.log(fallas.length ? fallas.slice(0, 20).join("\n") : `${enlaces} enlaces copiados abren con los mismos valores`);
process.exitCode = fallas.length ? 1 : 0;
