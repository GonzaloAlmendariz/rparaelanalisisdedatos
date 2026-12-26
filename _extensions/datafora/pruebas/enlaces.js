// Comprueba que cada enlace con valores del libro abre la simulación con esos valores.
// Revisa las menciones de los capítulos ({{< datafora ref id n=50 >}}) y los dos resultados de vistas.json.
// Uso, desde la carpeta del libro y con la web generada: node _extensions/datafora/pruebas/enlaces.js [carpeta]
// Necesita Playwright con Chromium.
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const WEB = path.resolve(process.argv[2] || "docs"), VISTAS = require("../vistas.json"), casos = [];
for (const id in VISTAS) for (const [rotulo, valores] of VISTAS[id]) casos.push([`vistas.json, ${rotulo}`, id, valores]);
for (const f of fs.readdirSync(".").filter((f) => f.endsWith(".qmd")))
  for (const [, id, resto] of fs.readFileSync(f, "utf8").matchAll(/\{\{< datafora ref ([\w-]+)((?: \w+=[^\s>]+)+) >\}\}/g))
    casos.push([f, id, Object.fromEntries(resto.trim().split(" ").map((x) => x.split("=")))]);
(async () => {
  const navegador = await chromium.launch(), pagina = await navegador.newPage(), fallas = [];
  for (const [origen, id, valores] of casos) {
    const consulta = new URLSearchParams(Object.entries(valores).sort()).toString();
    await pagina.goto("about:blank");
    await pagina.goto(`file://${path.join(WEB, "datafora.html")}#${id}${consulta && `?${consulta}`}`, { waitUntil: "domcontentloaded" });
    await pagina.waitForFunction((id) => document.querySelector(`.datafora[data-sim="${id}"]`)?.datafora, id);
    const estado = await pagina.evaluate((id) => document.querySelector(`.datafora[data-sim="${id}"]`).datafora.estado, id);
    for (const k in valores) if (String(estado[k]) !== String(valores[k])) fallas.push(`${origen}: ${id} abre con ${k} = ${estado[k]}, no ${valores[k]}`);
  }
  await navegador.close();
  console.log(fallas.length ? fallas.join("\n") : `${casos.length} enlaces con valores comprobados`);
  process.exitCode = fallas.length ? 1 : 0;
})();
