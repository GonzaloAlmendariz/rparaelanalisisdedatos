// Dibuja las dos vistas de cada simulación que aparecen en el PDF y el EPUB (images/datafora/).
// Los estados y sus rótulos están en vistas.json. Repetir si cambia el dibujo de una simulación.
// El fondo es blanco en todas, para que se lean bien en papel.
// Para la web de lectura dibuja cada vista por separado, sin fondo y con los tonos de su capítulo
// (images/datafora/web/). Sus cifras y su leyenda van como texto y se guardan en figuras.json.
// Uso, desde la carpeta del libro: node _extensions/datafora/pruebas/vistas.js [identificador...]
// Necesita Playwright con Chromium.
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const EXT = path.join(__dirname, ".."), VISTAS = require("../vistas.json"), SALIDA = path.join("images", "datafora");
const lua = fs.readFileSync(path.join(EXT, "datafora.lua"), "utf8");
const scripts = lua.match(/scripts = \{([^}]*)\}/)[1].match(/[\w-]+\.js/g).filter((s) => !["textos.js", "glosario.js", "retos.js", "recorrido.js", "datafora.js"].includes(s));
const paginas = Object.fromEntries([...lua.matchAll(/\{ id = "([\w-]+)"[\s\S]*?pagina = "([^"]+)"/g)].map((m) => [m[1], m[2]]));
const tonos = Object.fromEntries([...lua.match(/TONOS = \{([^}]*)\}/)[1].matchAll(/\["(.+?)"\] = "(\w+)"/g)].map((m) => [m[1], m[2]]));
const PANEL = 326, WEB = path.join(SALIDA, "web"), FIGURAS = path.join(EXT, "figuras.json");
(async () => {
  fs.mkdirSync(WEB, { recursive: true });
  const figuras = fs.existsSync(FIGURAS) ? JSON.parse(fs.readFileSync(FIGURAS, "utf8")) : {};
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage({ viewport: { width: 720, height: 900 }, deviceScaleFactor: 3 });
  await pagina.setContent('<body><div id="todo" class="datafora"></div></body>');
  await pagina.addStyleTag({ path: path.join(EXT, "datafora.css") });
  await pagina.addStyleTag({ content: `body { margin: 0; background: none; }
    #todo.papel { --df-fondo: #fff; --df-malla: #ece7e9; --df-hondo: #e2dade; background: #fff; }
    #todo { min-height: 0; box-sizing: border-box; width: ${2 * PANEL + 40}px; margin: 0; padding: 4px 6px; border: 0; border-radius: 0; box-shadow: none; font-family: Inter, sans-serif; }
    .dos { display: grid; grid-template-columns: ${PANEL}px ${PANEL}px; column-gap: 28px; }
    .dos .df-vista { padding: 0; } .dos svg { overflow: hidden; } .df-halo, .df-apunte { display: none; } .df-tirador:not(:has(+ .df-claro)) { r: 5px; }
    #todo .rotulo { margin: 0 0 8px; padding-bottom: 7px; border-bottom: 1.5px solid #a0134f; font: 600 14.5px/1.3 Inter, sans-serif; }
    .cifras { display: flex; flex-wrap: wrap; gap: 3px 14px; margin: 0 0 16px; font: 13px/1.4 Inter, sans-serif; align-content: start; }
    .cifras span { white-space: nowrap; } .cifras b { font-weight: 600; }
    #todo .df-leyenda { justify-content: center; margin: 12px 0 2px; padding: 0; }` });
  for (const s of scripts) await pagina.addScriptTag({ path: path.join(EXT, s) });
  for (const id of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(VISTAS)) {
    figuras[id] = await pagina.evaluate(([id, vistas, W]) => {
      const base = window.Datafora.SIMS[id], partes = [[], [], []], cifras = [];
      vistas.forEach(([rotulo, cambios], i) => {
        const sim = Object.create(base), e = { ...base.estado, ...cambios };
        sim.compacto = true;
        // Una simulación puede quitar de la imagen lo que no se leería en papel
        sim.impresa = true;
        const d = sim.calcular(e), { alto, svg } = sim.dibujar(e, d, W);
        partes[0].push(`<p class="rotulo">${rotulo}</p>`);
        cifras.push(sim.cifras(e, d).map(([n, v]) => [n, String(v)]));
        partes[1].push(`<div class="cifras">${cifras[i].map(([n, v]) => `<span>${n}: <b>${v}</b></span>`).join("")}</div>`);
        partes[2].push(`<div class="df-vista"><svg viewBox="0 0 ${W} ${alto}" width="${W}" height="${alto}">${svg.replaceAll("df-recorte", `v${i}`)}</svg></div>`);
      });
      const leyenda = [...new Map([0, 1].flatMap((k) => ((typeof base.leyenda === "function" ? base.leyenda({ ...base.estado, ...vistas[k][1] }) : base.leyenda) || []).map((q) => [q[1], q]))).values()]
        .filter(([c]) => partes[2].join("").includes(c));
      const lista = leyenda.map(([c, t, raya]) => `<li><b class="df-color${raya ? " df-raya" : ""}" style="${raya ? `border-top:2px ${raya} ${c}` : `background:${c}`}"></b>${t}</li>`).join("");
      document.getElementById("todo").innerHTML = `<div class="dos">${partes.flat().join("")}</div>${lista ? `<ul class="df-leyenda">${lista}</ul>` : ""}`;
      document.getElementById("todo").className = "datafora papel";
      return { cifras, leyenda: leyenda.map(([c, t, raya]) => [c, t, raya || ""]) };
    }, [id, VISTAS[id], PANEL]);
    await pagina.locator("#todo").screenshot({ path: path.join(SALIDA, `${id}.png`) });
    await pagina.addStyleTag({ content: "#todo:not(.papel), #todo:not(.papel) .df-vista { background: none; }" });
    await pagina.evaluate((tono) => { document.getElementById("todo").className = `datafora df-${tono}`; }, tonos[paginas[id]]);
    const dibujos = pagina.locator("#todo svg");
    figuras[id].medidas = [];
    for (const i of [0, 1]) {
      const { width, height } = await dibujos.nth(i).boundingBox(), png = await dibujos.nth(i).screenshot({ omitBackground: true });
      const webp = await pagina.evaluate(async (datos) => {
        const imagen = new Image();
        imagen.src = `data:image/png;base64,${datos}`;
        await imagen.decode();
        const lienzo = document.createElement("canvas");
        lienzo.width = imagen.naturalWidth;
        lienzo.height = imagen.naturalHeight;
        lienzo.getContext("2d").drawImage(imagen, 0, 0);
        return lienzo.toDataURL("image/webp", 0.88).split(",")[1];
      }, png.toString("base64"));
      fs.writeFileSync(path.join(WEB, `${id}-${i + 1}.webp`), Buffer.from(webp, "base64"));
      figuras[id].medidas.push([Math.round(width), Math.round(height)]);
    }
  }
  fs.writeFileSync(FIGURAS, `${JSON.stringify(Object.fromEntries(Object.keys(VISTAS).filter((k) => figuras[k]).map((k) => [k, figuras[k]])), null, 1)}\n`);
  await navegador.close();
})();
