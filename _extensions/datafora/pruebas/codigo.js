// Código en R que muestra cada simulación, con todas las opciones de sus controles. Lo usa codigo.R.
global.window = global;
for (const f of ["estadistica", "datos", "base", "sim-descriptiva", "sim-probabilidad", "sim-inferencia", "sim-comparacion", "sim-regresion", "sim-modelo"]) require(`../${f}.js`);
const { SIMS, conPaquetes } = global.Datafora, salida = [];
const opciones = (c) => (c.tipo === "opciones" ? c.ops.map((o) => o[0]) : c.tipo === "lista" ? c.grupos.flatMap((g) => g[1].map((o) => o[0])) : c.tipo === "interruptor" ? [true, false] : []);
for (const id in SIMS) {
  const casos = [{}, ...SIMS[id].controles.flatMap((c) => (c.k ? opciones(c).map((v) => ({ [c.k]: v })) : []))];
  if (id === "verbos-dplyr") for (let av = 1; av <= 6; av++) casos.push({ av });
  const vistos = new Set();
  for (const cambios of casos) {
    const sim = Object.create(SIMS[id]), e = { ...sim.estado, ...cambios };
    for (const k in cambios) if (sim.alCambiar) sim.alCambiar(e, k);
    const codigo = conPaquetes(sim.codigo(e, sim.calcular(e)));
    if (vistos.has(codigo)) continue;
    vistos.add(codigo);
    salida.push({ id: `${id} ${JSON.stringify(cambios)}`, codigo });
  }
}
console.log(JSON.stringify(salida));
