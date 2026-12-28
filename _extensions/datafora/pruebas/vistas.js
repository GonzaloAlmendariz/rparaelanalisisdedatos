// Dibuja las dos vistas de cada simulación que aparecen en el PDF y el EPUB (images/datafora/).
// Los estados y sus rótulos están en vistas.json. Repetir si cambia el dibujo de una simulación.
// El fondo es blanco en todas, para que se lean bien en papel.
// Uso, desde la carpeta del libro: node _extensions/datafora/pruebas/vistas.js [identificador...]
// Necesita Playwright con Chromium.
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const EXT = path.join(__dirname, ".."), VISTAS = require("../vistas.json"), SALIDA = path.join("images", "datafora");
const lua = fs.readFileSync(path.join(EXT, "datafora.lua"), "utf8");
const scripts = lua.match(/scripts = \{([^}]*)\}/)[1].match(/[\w-]+\.js/g).filter((s) => !["textos.js", "glosario.js", "retos.js", "recorrido.js", "datafora.js", "resultados.js"].includes(s));
const PANEL = 326;
(async () => {
  fs.mkdirSync(SALIDA, { recursive: true });
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage({ viewport: { width: 720, height: 900 }, deviceScaleFactor: 3 });
  await pagina.setContent('<body><div id="todo" class="datafora"></div></body>');
  await pagina.addStyleTag({ path: path.join(EXT, "datafora.css") });
  await pagina.addStyleTag({ content: `body { margin: 0; background: #fff; }
    #todo { --df-fondo: #fff; --df-malla: #ece7e9; --df-hondo: #e2dade; min-height: 0; width: ${2 * PANEL + 28}px; margin: 0; border: 0; border-radius: 0; box-shadow: none; font-family: Inter, sans-serif; }
    .dos { display: grid; grid-template-columns: ${PANEL}px ${PANEL}px; column-gap: 28px; }
    .dos .df-vista { padding: 0; } .dos svg { overflow: hidden; } .df-halo, .df-apunte { display: none; } .df-tirador:not(:has(+ .df-claro)) { r: 5px; }
    .rotulo { margin: 0 0 9px; padding-bottom: 6px; border-bottom: 2px solid #a0134f; font: 600 14.5px Inter, sans-serif; }
    .cifras { display: flex; flex-wrap: wrap; gap: 3px 14px; margin: 0 0 12px; font: 13px Inter, sans-serif; align-content: start; }
    .cifras span { white-space: nowrap; } .cifras b { font-weight: 600; }
    #todo .df-leyenda { justify-content: center; margin: 6px 0 0; padding: 0; }` });
  for (const s of scripts) await pagina.addScriptTag({ path: path.join(EXT, s) });
  for (const id of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(VISTAS)) {
    await pagina.evaluate(([id, vistas, W]) => {
      const base = window.Datafora.SIMS[id], partes = [[], [], []];
      vistas.forEach(([rotulo, cambios], i) => {
        const sim = Object.create(base), e = { ...base.estado, ...cambios };
        sim.compacto = true;
        // Una simulación puede quitar de la imagen lo que no se leería en papel
        sim.impresa = true;
        const d = sim.calcular(e), { alto, svg } = sim.dibujar(e, d, W);
        partes[0].push(`<p class="rotulo">${rotulo}</p>`);
        partes[1].push(`<div class="cifras">${sim.cifras(e, d).map(([n, v]) => `<span>${n}: <b>${v}</b></span>`).join("")}</div>`);
        partes[2].push(`<div class="df-vista"><svg viewBox="0 0 ${W} ${alto}" width="${W}" height="${alto}">${svg.replaceAll("df-recorte", `v${i}`)}</svg></div>`);
      });
      const leyenda = [...new Map([0, 1].flatMap((k) => ((typeof base.leyenda === "function" ? base.leyenda({ ...base.estado, ...vistas[k][1] }) : base.leyenda) || []).map((q) => [q[1], q]))).values()]
        .filter(([c]) => partes[2].join("").includes(c)).map(([c, t, raya]) => `<li><b class="df-color${raya ? " df-raya" : ""}" style="${raya ? `border-top:2px ${raya} ${c}` : `background:${c}`}"></b>${t}</li>`).join("");
      document.getElementById("todo").innerHTML = `<div class="dos">${partes.flat().join("")}</div>${leyenda ? `<ul class="df-leyenda">${leyenda}</ul>` : ""}`;
    }, [id, VISTAS[id], PANEL]);
    await pagina.locator("#todo").screenshot({ path: path.join(SALIDA, `${id}.png`) });
  }
  await navegador.close();
})();
