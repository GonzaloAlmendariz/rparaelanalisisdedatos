// Dibuja las dos vistas de cada simulación que aparecen en el PDF y el EPUB (images/datafora/).
// Los estados y sus rótulos están en vistas.json. Repetir si cambia el dibujo de una simulación.
// El fondo es blanco en todas, para que se lean bien en papel.
// Para la web de lectura dibuja cada vista por separado, sin fondo y con los tonos de su capítulo
// (images/datafora/web/). Sus cifras y su leyenda van como texto y se guardan en figuras.json.
// Las dos vistas van en columnas y se leen por secciones: cada una tiene su título, sus dos dibujos y su leyenda.
// Una simulación define sus secciones con "secciones". En las demás se toman de los títulos de su dibujo o de secciones.json:
//   secciones: [título o par de títulos, comienzo]. El comienzo es el primer texto de la sección. Con "=" ese texto
//   era el título y se quita, con ">" la sección empieza debajo de él y con "|" se separan alternativas.
//   leyenda reemplaza la de la simulación y sumar la completa: [color, texto, forma, sección].
//   ajustes: [comienzo del texto, x, y, texto nuevo, altura hasta la que se aplica, letra], para un rótulo que queda junto a otro.
// Uso, desde la carpeta del libro: node _extensions/datafora/pruebas/vistas.js [identificador...]
// Con SOLO_PAPEL=1 dibuja solo las del PDF, para revisarlas más rápido.
// Necesita Playwright con Chromium.
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const EXT = path.join(__dirname, ".."), VISTAS = require("../vistas.json"), SECCIONES = require("./secciones.json"), SALIDA = path.join("images", "datafora");
const lua = fs.readFileSync(path.join(EXT, "datafora.lua"), "utf8");
const scripts = lua.match(/scripts = \{([^}]*)\}/)[1].match(/[\w-]+\.js/g).filter((s) => !["textos.js", "glosario.js", "retos.js", "recorrido.js", "datafora.js"].includes(s));
const paginas = Object.fromEntries([...lua.matchAll(/\{ id = "([\w-]+)"[\s\S]*?pagina = "([^"]+)"/g)].map((m) => [m[1], m[2]]));
const tonos = Object.fromEntries([...lua.match(/TONOS = \{([^}]*)\}/)[1].matchAll(/\["(.+?)"\] = "(\w+)"/g)].map((m) => [m[1], m[2]]));
const ANCHA = 652, ANGOSTA = 352, PANEL = 300, HUECO = 30, MARGEN = 6, WEB = path.join(SALIDA, "web"), FIGURAS = path.join(EXT, "figuras.json");
const ESTILO = `body { margin: 0; background: none; }
  #todo.papel { --df-fondo: #fff; --df-malla: #ece7e9; --df-hondo: #e2dade; background: #fff; }
  #todo { --df-t-apoyo: 14px; --df-t-nota: 12.5px; --df-letra: 14px; min-height: 0; box-sizing: border-box; width: ${2 * (PANEL + MARGEN) + HUECO}px; margin: 0; padding: ${MARGEN}px; border: 0; border-radius: 0; box-shadow: none; font: 14px/1.35 Inter, sans-serif; color: #331723; }
  #todo .caso + .caso { margin-top: 20px; } #todo .caso .rotulo { margin-bottom: 14px; } .caso .df-vista { padding: 0; } .caso svg { display: block; }
  .fila { display: grid; grid-template-columns: ${PANEL}px ${PANEL}px; column-gap: ${HUECO}px; }
  .fila .df-vista { padding: 0; } .fila svg { display: block; overflow: hidden; } .df-halo, .df-apunte { display: none; } .df-tirador:not(:has(+ .df-claro)) { r: 5px; }
  #todo tspan[font-weight] { font-weight: 600; } #todo .df-dif { fill: #a0134f; }
  #todo .rotulo { margin: 0; padding-bottom: 8px; border-bottom: 2px solid #a0134f; font: 600 15.5px/1.3 Inter, sans-serif; text-align: center; align-self: end; }
  #todo .seccion { margin-top: 14px; } #todo .seccion + .seccion { margin-top: 13px; padding-top: 12px; border-top: 1px solid #ddd4d8; }
  #todo .titulo { margin: 0 0 9px; font: 600 14.5px/1.3 Inter, sans-serif; text-align: center; }
  #todo .leyenda { display: flex; flex-wrap: wrap; justify-content: center; gap: 3px 20px; margin: 9px 0 0; padding: 0; list-style: none; font-size: 13.5px; }
  #todo .leyenda li { display: flex; align-items: center; gap: 7px; margin: 0; }
  .leyenda i { flex: none; width: 11px; height: 11px; border-radius: 50%; } .leyenda .chico { width: 6px; height: 6px; } .leyenda .borde { box-shadow: 0 0 0 1.8px #331723; } .leyenda .cuadro { border-radius: 1px; }
  .leyenda .solid, .leyenda .dashed, .leyenda .dotted { width: 18px; height: 0; border-radius: 0; }
  .leyenda .par { width: 15px; height: 5px; border-radius: 0; background: radial-gradient(circle at 2.5px 2.5px, #c67f98 2.4px, transparent 2.7px), radial-gradient(circle at 12.5px 2.5px, #6d9ebc 2.4px, transparent 2.7px); }
  #todo .cifras { margin: 12px 0 0; padding: 6px 0 0; border-top: 1px solid #cbc2c6; }
  .cifras div { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; line-height: 21px; } .cifras span { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; } .cifras b { font-weight: 600; white-space: nowrap; }`;
(async () => {
  fs.mkdirSync(WEB, { recursive: true });
  const figuras = fs.existsSync(FIGURAS) ? JSON.parse(fs.readFileSync(FIGURAS, "utf8")) : {};
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage({ viewport: { width: 720, height: 1000 }, deviceScaleFactor: 3.3 });
  await pagina.setContent('<body><div id="todo" class="datafora papel"></div></body>');
  await pagina.addStyleTag({ path: path.join(EXT, "datafora.css") });
  await pagina.addStyleTag({ content: ESTILO });
  for (const s of scripts) await pagina.addScriptTag({ path: path.join(EXT, s) });
  // Guarda un dibujo sin fondo para la web y devuelve sus medidas
  const guardar = async (dibujo, nombre) => {
    await pagina.addStyleTag({ content: "#todo:not(.papel), #todo:not(.papel) .df-vista { background: none; }" });
    const { width, height } = await dibujo.boundingBox(), png = await dibujo.screenshot({ omitBackground: true });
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
    fs.writeFileSync(path.join(WEB, `${nombre}.webp`), Buffer.from(webp, "base64"));
    return [Math.round(width), Math.round(height)];
  };
  for (const id of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(VISTAS)) {
    // Una simulación con "apilada" ocupa todo el ancho, con un resultado debajo del otro
    const apilar = (ancho) => pagina.evaluate(([id, vistas, W]) => {
      const base = window.Datafora.SIMS[id], todo = document.getElementById("todo");
      if (!base.apilada) return false;
      const estilo = getComputedStyle(todo);
      todo.style.width = `${W + parseFloat(estilo.paddingLeft) + parseFloat(estilo.paddingRight)}px`;
      todo.innerHTML = vistas.map(([r, cambios]) => {
        const e = { ...base.estado, ...cambios }, q = base.apilada(e, base.calcular(e), W);
        return `<div class="caso" style="width:${W}px"><p class="rotulo">${r}</p><div class="df-vista"><svg viewBox="0 0 ${W} ${q.alto}" width="${W}" height="${q.alto}">${q.svg}</svg></div></div>`;
      }).join("");
      return true;
    }, [id, VISTAS[id], ancho]);
    await pagina.evaluate(() => { document.getElementById("todo").className = "datafora papel"; });
    if (await apilar(ANCHA)) {
      await pagina.locator("#todo").screenshot({ path: path.join(SALIDA, `${id}.png`) });
      if (process.env.SOLO_PAPEL) {
        await pagina.evaluate(() => { document.getElementById("todo").style.width = ""; });
        continue;
      }
      figuras[id] = { apilada: true, medidas: [] };
      for (const [ancho, sufijo] of [[ANCHA, ""], [ANGOSTA, "-angosta"]]) {
        await pagina.evaluate((tono) => { document.getElementById("todo").className = `datafora df-${tono}`; }, tonos[paginas[id]]);
        await apilar(ancho);
        for (const i of [0, 1]) figuras[id].medidas.push(await guardar(pagina.locator("#todo svg").nth(i), `${id}-${i + 1}${sufijo}`));
      }
      await pagina.evaluate(() => { document.getElementById("todo").style.width = ""; });
      continue;
    }
    figuras[id] = await pagina.evaluate(([id, vistas, W, ajuste]) => {
      const C = window.Datafora.C, conTono = (lista) => (lista || []).map(([c, ...q]) => [C[c] || c, ...q]), base = window.Datafora.SIMS[id], todo = document.getElementById("todo"), avisos = [];
      todo.className = "datafora papel";
      const casos = vistas.map(([, cambios]) => {
        const sim = Object.create(base), e = { ...base.estado, ...cambios, enPapel: true };
        sim.compacto = true;
        // Una simulación puede quitar de la imagen lo que no se leería en papel
        sim.impresa = true;
        const d = sim.calcular(e), leyenda = (typeof base.leyenda === "function" ? base.leyenda(e, d, true) : base.leyenda) || [], suma = conTono(ajuste.sumar), cifras = sim.cifras(e, d).map(([n, v]) => [n, String(v)]);
        return sim.secciones ? { secciones: sim.secciones(e, d, W), cifras: sim.cifrasAparte ? cifras : [] } : { ...sim.dibujar(e, d, W), leyenda: ajuste.leyenda ? conTono(ajuste.leyenda) : [...leyenda, ...suma], cifras };
      });
      casos.forEach((c, i) => { for (const s of c.secciones || [c]) s.svg = s.svg.replaceAll("df-recorte", `v${i}`); });
      const unicas = (lista) => [...new Map(lista.map((q) => [q[1], q])).values()];
      let secciones;
      if (casos[0].secciones) secciones = casos[0].secciones.map((s, k) => ({ titulo: s.titulo, leyenda: unicas(casos.flatMap((c) => c.secciones[k].leyenda || [])), dibujos: casos.map((c) => ({ y: 0, alto: c.secciones[k].alto, svg: c.secciones[k].svg })) }));
      else {
        // Se separa el dibujo en sus títulos: los textos sin eje del borde izquierdo y los que llevan data-seccion
        todo.innerHTML = casos.map((c) => `<svg viewBox="0 0 ${W} ${c.alto}" width="${W}" height="${c.alto}">${c.svg}</svg>`).join("");
        todo.innerHTML = `<div class="df-vista">${todo.innerHTML}</div>`;
        const visible = (x) => !x.closest('[opacity="0"], .df-apunte'), empieza = (t, q) => t.textContent.replaceAll("\u00a0", " ").startsWith(q.replaceAll("\u00a0", " "));
        for (const svg of todo.querySelectorAll("svg")) for (const [q, dx, dy, dice, hasta = 1e4, letra] of ajuste.ajustes || []) for (const t of [...svg.querySelectorAll("text")].filter((o) => visible(o) && empieza(o, q) && +o.getAttribute("y") < hasta)) {
          t.setAttribute("x", +t.getAttribute("x") + dx);
          t.setAttribute("y", +t.getAttribute("y") + dy);
          if (dice) t.textContent = dice;
          if (letra) t.style.fontSize = `${letra}px`;
        }
        const partes = [...todo.querySelectorAll("svg")].map((svg) => {
          if (ajuste.secciones) {
            const textos = [...svg.querySelectorAll("text")].filter(visible).sort((a, b) => a.getAttribute("y") - b.getAttribute("y"));
            return { svg, titulos: ajuste.secciones.map(([titulo, donde], k) => {
              const par = [].concat(titulo), dice = par[todo.querySelectorAll("svg")[0] === svg ? 0 : par.length - 1];
              if (!donde) return { y: -20, dice };
              for (const o of donde.split("|")) {
                const t = textos.find((x) => empieza(x, o.replace(/^[=>]/, ""))), b = t && t.getBBox();
                if (t) return { y: o[0] === ">" ? b.y + b.height + 5 : b.y + 4, dice, t: o[0] === "=" ? t : null };
              }
              if (dice) avisos.push(`sin comienzo: ${dice}`);
              return { y: 1e4, dice: "" };
            }) };
          }
          const titulos = [...svg.querySelectorAll("text.df-eje:not([data-eje=horizontal]), text[data-seccion]")].filter((t) => t.dataset.seccion !== undefined || (t.getAttribute("text-anchor") === "start" && +t.getAttribute("x") <= 16 && /[a-z]/i.test(t.textContent) && !t.closest('[opacity="0"]')
              // Un rótulo que comparte su fila con otro no es un título
              && ![...svg.querySelectorAll("text:not(.df-apunte text)")].some((o) => o !== t && !o.closest('[opacity="0"]') && Math.abs(o.getAttribute("y") - t.getAttribute("y")) < 6)))
            .map((t) => { const q = { y: +t.getAttribute("y"), dice: t.innerHTML, t }; return q; }).sort((a, b) => a.y - b.y);
          return { svg, titulos };
        });
        // Si una línea pasa de una parte a la siguiente, las dos quedan en la misma sección
        const cruza = (q) => q.t.dataset.seccion === undefined && partes.some(({ svg }) => [...svg.querySelectorAll("line, rect, path, circle")].some((x) => { if (x.closest('[opacity="0"], .df-apunte, clipPath, defs')) return false; const b = x.getBBox(); return b.y < q.y - 14 && b.y + b.height > q.y + 3; }));
        const comunes = ajuste.secciones ? partes[0].titulos : partes[0].titulos.filter((q) => partes[1].titulos.some((r) => r.y === q.y) && !cruza(q)), cortes = comunes.length ? comunes : [{ y: -10 }];
        if (!ajuste.secciones) for (const p of partes) for (const q of p.titulos) if (!comunes.some((r) => r.y === q.y)) avisos.push(`sin sección: ${q.dice}`);
        for (const p of partes) for (const q of p.titulos) if (ajuste.secciones || comunes.some((r) => r.y === q.y)) q.t?.remove();
        const piezas = partes.map(({ svg }) => [...svg.querySelectorAll("*")].filter((x) => !["g", "clipPath", "defs", "tspan"].includes(x.tagName) && !x.closest('[opacity="0"], .df-apunte, .df-halo, clipPath, defs') && !(x.getAttribute("fill") === "none" && !x.getAttribute("stroke")))
          .map((x) => { const b = x.getBBox(), g = (+x.getAttribute("stroke-width") || 0) / 2, nada = !b.width && !b.height; return { x, nada, a: b.y - (x.tagName === "text" ? 0 : g), z: b.y + b.height + (x.tagName === "text" ? 0 : g), i: b.x, d: b.x + b.width }; }).filter((q) => !q.nada && q.d > 0 && q.i < W));
        if (!ajuste.secciones && cortes[0].y > 30) cortes.unshift({ y: -10 });
        secciones = cortes.map((q, k) => {
          const corte = (p, i) => (ajuste.secciones ? partes[p].titulos : cortes)[i]?.y ?? 1e4;
          const dentro = piezas.map((l, p) => l.filter((r) => (r.a + r.z) / 2 >= (k ? corte(p, k) - 4 : -20) && (r.a + r.z) / 2 < corte(p, k + 1) - 4));
          // Las dos vistas comparten la altura. Si la sección empieza en el mismo lugar, también el comienzo
          const igual = corte(0, k) === corte(1, k), limites = dentro.map((l) => [Math.min(...l.map((r) => r.a)) - 1, Math.max(...l.map((r) => r.z)) + 1]), con = limites.filter(([a]) => a < 1e4);
          const [a, z] = [Math.min(...con.map((l) => l[0])), Math.max(...con.map((l) => l[1]))];
          const otros = ajuste.secciones ? partes[1].titulos[k] : partes[1].titulos.find((r) => r.y === q.y);
          return { titulo: q.dice || "", titulos: otros && otros.dice !== q.dice ? [q.dice, otros.dice] : null, dentro, dibujos: partes.map(({ svg }, p) => ({ y: igual ? a : limites[p][0] < 1e4 ? limites[p][0] : 0, alto: igual ? z - a : limites[p][0] < 1e4 ? limites[p][1] - limites[p][0] : 1, svg: limites[p][0] < 1e4 ? svg.innerHTML : "" })), leyenda: [] };
        });
        // Cada marca de la leyenda va en la primera sección donde aparece su color
        for (const q of unicas(casos.flatMap((c) => c.leyenda))) {
          const s = secciones[q[3]] || secciones.find((r) => r.dentro.flat().some(({ x }) => [x.getAttribute("fill"), x.getAttribute("stroke")].includes(q[0]) && (!q[2] || x.getAttribute("stroke") === q[0])));
          if (s) s.leyenda.push(q);
          else avisos.push(`leyenda sin color: ${q[1]}`);
        }
      }
      const marca = ([c, t, f = ""]) => `<li><i class="${f}" style="${/solid|dashed|dotted/.test(f) ? `border-top:2.5px ${f} ${c}` : c ? `background:${c}` : ""}"></i><span>${t}</span></li>`;
      todo.innerHTML = `<div class="fila">${vistas.map(([r]) => `<p class="rotulo">${r}</p>`).join("")}</div>` +
        secciones.map((s) => `<div class="seccion">${s.titulos ? `<div class="fila">${s.titulos.map((t) => `<p class="titulo">${t}</p>`).join("")}</div>` : s.titulo ? `<p class="titulo">${s.titulo}</p>` : ""}<div class="fila">${s.dibujos.map((q) =>
          `<div class="df-vista"><svg viewBox="0 ${q.y} ${W} ${q.alto}" width="${W}" height="${q.alto}">${q.svg}</svg></div>`).join("")}</div>${s.leyenda.length ? `<ul class="leyenda">${s.leyenda.map(marca).join("")}</ul>` : ""}</div>`).join("") +
        (casos[0].cifras.length ? `<div class="fila">${casos.map((c) => `<div class="cifras">${c.cifras.map(([n, v]) => `<div><span>${n}</span><b>${v}</b></div>`).join("")}</div>`).join("")}</div>` : "");
      // Un texto que pasaría del borde se corre hacia adentro y, si no cabe, se reduce
      for (const svg of todo.querySelectorAll("svg")) {
        const v = svg.viewBox.baseVal, visibles = [...svg.querySelectorAll("text")].filter((t) => !t.closest('[opacity="0"], .df-apunte') && (() => { const b = t.getBBox(); return b.width && b.y + b.height / 2 > v.y && b.y + b.height / 2 < v.y + v.height; })());
        for (const t of visibles) {
          let b = t.getBBox();
          if (b.width > W) { avisos.push(`largo: ${t.textContent}`); t.style.setProperty("font-size", `${Math.floor(10 * parseFloat(getComputedStyle(t).fontSize) * W / b.width) / 10}px`, "important"); b = t.getBBox(); }
          const corre = b.x < 0 ? -b.x : b.x + b.width > W ? W - b.x - b.width : 0;
          if (Math.abs(corre) > 0.3) { t.setAttribute("x", +t.getAttribute("x") + corre); if (Math.abs(corre) > 14) avisos.push(`corrido ${Math.round(corre)}: ${t.textContent}`); }
        }
        const cajas = visibles.map((t) => [t.getBBox(), t.textContent]);
        cajas.forEach(([a, x], i) => cajas.slice(i + 1).forEach(([b, y]) => { if (Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > -2 && Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > 5) avisos.push(`se tocan: ${x} | ${y}`); }));
      }
      // El nombre de una cifra se reduce hasta caber en una línea
      for (const n of todo.querySelectorAll(".cifras span")) for (let t = 13.5; n.scrollWidth > n.clientWidth && t >= 11.5; t -= 0.5) n.style.fontSize = `${t}px`;
      return { avisos: [...new Set(avisos)], cifras: casos.map((c) => c.cifras), secciones: secciones.map((s) => ({ titulos: s.titulos || [s.titulo], leyenda: s.leyenda.map(([c, t, f]) => [c, t, f || ""]) })) };
    }, [id, VISTAS[id], PANEL, SECCIONES[id] || {}]);
    if (figuras[id].avisos.length) console.log(`${id}: ${figuras[id].avisos.join(" / ")}`);
    delete figuras[id].avisos;
    await pagina.evaluate(() => document.fonts.ready);
    await pagina.locator("#todo").screenshot({ path: path.join(SALIDA, `${id}.png`) });
    if (process.env.SOLO_PAPEL) continue;
    await pagina.addStyleTag({ content: "#todo:not(.papel), #todo:not(.papel) .df-vista { background: none; }" });
    await pagina.evaluate((tono) => { document.getElementById("todo").className = `datafora df-${tono}`; }, tonos[paginas[id]]);
    const dibujos = pagina.locator("#todo svg");
    for (let k = 0; k < 2 * figuras[id].secciones.length; k++) {
      const i = k % 2, seccion = Math.floor(k / 2), { width, height } = await dibujos.nth(k).boundingBox();
      (figuras[id].secciones[seccion].medidas ||= []).push([Math.round(width), Math.round(height)]);
      // Un resultado puede no tener dibujo en una sección
      if (height < 3) continue;
      await guardar(dibujos.nth(k), `${id}-${i + 1}${seccion ? `-${seccion + 1}` : ""}`);
    }
  }
  if (!process.env.SOLO_PAPEL) fs.writeFileSync(FIGURAS, `${JSON.stringify(Object.fromEntries(Object.keys(VISTAS).filter((k) => figuras[k]).map((k) => [k, figuras[k]])), null, 1)}\n`);
  await navegador.close();
})();
