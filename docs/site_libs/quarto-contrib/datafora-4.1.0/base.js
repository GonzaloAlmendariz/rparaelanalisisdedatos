// Datáfora interactiva: formatos y piezas de los gráficos, comunes a todas las simulaciones.
(function () {
  "use strict";
  const E = window.DataforaEstadistica;

  // Colores de los gráficos del libro (estilos/tema_libro.R)
  const C = { magenta: "#a0134f", azul: "#7486ee", ocre: "#b87a14", verde: "#4fa070",
    petroleo: "#0b5e90", gris: "#958b90", suave: "#ece7e9", tinta: "#331723", tinta2: "#6a505b" };

  // Formatos -----------------------------------------------------------------
  // Tres decimales, o cuatro si el redondeo a 0.050 ocultara de qué lado del 5 % está
  const valorP = (p) => (Number.isNaN(p) ? "\u2013" : p < 0.001 ? "&lt; 0.001" : num(p, num(p, 3) === "0.050" ? 4 : 3));
  function num(v, d = 0) {
    if (!Number.isFinite(v)) return "sin dato";
    const t = Math.abs(v).toFixed(d), signo = v < 0 && Number(t) !== 0 ? "\u2212" : "";
    let [entero, decimal] = t.split(".");
    if (entero.length > 4) entero = entero.replace(/\B(?=(\d{3})+$)/g, "\u00a0");
    return signo + entero + (decimal ? `.${decimal}` : "");
  }
  const pct = (v, d = 1) => num(100 * v, d) + "\u00a0%";
  // Una probabilidad que se redondearía a 0 o a 100 % se escribe con su límite
  const pctLimite = (v, d = 1) => {
    const t = 10 ** -(d + 2);
    return v > 0 && v < t / 2 ? `&lt; ${pct(t, d)}` : v < 1 && v > 1 - t / 2 ? `&gt; ${pct(1 - t, d)}` : pct(v, d);
  };
  // Un límite que se redondearía a 0 lleva otro decimal, para que se vea si el intervalo incluye el 0
  const numCero = (v, d = 1) => num(v, v !== 0 && Math.abs(v) < 0.5 * 10 ** -d ? d + 1 : d);
  const plural = (n, uno, varios) => `${num(n)}\u00a0${n === 1 ? uno : varios}`;

  // Piezas de los gráficos -----------------------------------------------------
  function escala(d0, d1, r0, r1) {
    const f = (v) => r0 + (v - d0) / (d1 - d0) * (r1 - r0);
    f.inversa = (p) => d0 + (p - r0) / (r1 - r0) * (d1 - d0);
    f.dominio = [d0, d1];
    f.rango = [r0, r1];
    return f;
  }
  function marcas(d0, d1, cantidad) {
    const bruto = (d1 - d0) / Math.max(1, cantidad), base = 10 ** Math.floor(Math.log10(bruto));
    const paso = [1, 2, 2.5, 5, 10].map((k) => k * base).find((k) => k >= bruto - 1e-12);
    const lista = [];
    for (let i = Math.ceil(d0 / paso - 1e-9); i * paso <= d1 + 1e-9 * paso; i++) lista.push(i * paso);
    const texto = String(Number(paso.toPrecision(3)));
    lista.decimales = texto.includes(".") ? texto.split(".")[1].length : 0;
    return lista;
  }
  const P = (v) => Math.round(v * 100) / 100;
  const linea = (x1, y1, x2, y2, color, grosor = 1, extra = "") =>
    `<line x1="${P(x1)}" y1="${P(y1)}" x2="${P(x2)}" y2="${P(y2)}" stroke="${color}" stroke-width="${grosor}" ${extra}/>`;
  const punto = (x, y, r, color, extra = "") =>
    `<circle cx="${P(x)}" cy="${P(y)}" r="${r}" fill="${color}" ${extra}/>`;
  const barra = (x, y, w, h, color, extra = "") =>
    `<rect x="${P(x)}" y="${P(y)}" width="${P(Math.max(0, w))}" height="${P(Math.max(0, h))}" fill="${color}" ${extra}/>`;
  // Columna con las esquinas de arriba redondeadas. Siempre tiene la misma forma, para que pueda crecer de a pocos.
  const columna = (x, y, w, h, color, extra = "") => {
    w = Math.max(0, w); h = Math.max(0, h);
    const r = Math.min(3, w * 0.3, h), b = P(y + h), d = P(x + w);
    return `<path d="M${P(x)} ${b}L${P(x)} ${P(y + r)}Q${P(x)} ${P(y)} ${P(x + r)} ${P(y)}L${P(x + w - r)} ${P(y)}Q${d} ${P(y)} ${d} ${P(y + r)}L${d} ${b}Z" fill="${color}" ${extra}/>`;
  };
  // El borde blanco separa el rótulo de las líneas que quedan detrás
  const texto = (x, y, t, ancla = "start", extra = "") =>
    `<text x="${P(x)}" y="${P(y)}" text-anchor="${ancla}" ${extra}>${t}</text>`;
  const trazo = (puntos) => puntos.map(([x, y], i) => `${i ? "L" : "M"}${P(x)} ${P(y)}`).join("");
  const camino = (puntos, color, grosor = 2, extra = "") =>
    `<path d="${trazo(puntos)}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-linejoin="round" ${extra}/>`;

  function curva(f, sx, sy, desde = sx.dominio[0], hasta = sx.dominio[1], n = 240) {
    const puntos = [];
    for (let i = 0; i <= n; i++) {
      const x = desde + (hasta - desde) * i / n;
      puntos.push([sx(x), sy(Math.min(f(x), sy.dominio[1]))]);
    }
    return puntos;
  }
  function area(f, sx, sy, desde, hasta, color, opacidad = 0.5) {
    desde = Math.max(desde, sx.dominio[0]);
    hasta = Math.min(hasta, sx.dominio[1]);
    if (hasta <= desde) return "";
    const p = curva(f, sx, sy, desde, hasta, 160);
    return `<path d="${trazo([[sx(desde), sy(0)], ...p, [sx(hasta), sy(0)]])}Z" fill="${color}" fill-opacity="${opacidad}"/>`;
  }
  function ejeX(sx, y, titulo, { fmt, arriba, lista } = {}) {
    const [a, b] = sx.rango;
    const m = lista || marcas(...sx.dominio, Math.max(3, (b - a) / 80));
    let s = "";
    for (const v of m) {
      if (arriba !== undefined) s += linea(sx(v), arriba, sx(v), y, C.suave);
      s += texto(sx(v), y + 20, fmt ? fmt(v) : num(v, m.decimales), "middle");
    }
    s += linea(a, y, b, y, C.tinta, 1);
    if (titulo) s += texto((a + b) / 2, y + 40, titulo, "middle", 'class="df-eje" data-eje="horizontal"');
    return capa(1, s);
  }
  function ejeY(sy, x0, x1, titulo, { fmt, cantidad = 4, lista, aire = 8, izquierda = 2 } = {}) {
    const m = lista || marcas(...sy.dominio, cantidad);
    let s = "";
    for (const v of m) {
      s += linea(x0, sy(v), x1, sy(v), C.suave);
      s += texto(x0 - aire, sy(v) + 4, fmt ? fmt(v, m.decimales) : num(v, m.decimales), "end");
    }
    if (titulo) s += texto(izquierda, sy(sy.dominio[1]) - 12, titulo, "start", 'class="df-eje" data-eje="vertical"');
    return capa(1, s);
  }
  // El halo indica que el punto se puede arrastrar
  const tirador = (x, y, color) => punto(x, y, 17, color, 'fill-opacity="0.16" class="df-halo"') +
    punto(x, y, 9, color, 'stroke="#fff" stroke-width="2.5" class="df-tirador"');

  // Avance de una parte del movimiento, de 0 a 1. Arranca y termina despacio.
  const tramo = (t, desde, hasta) => { const v = Math.max(0, Math.min(1, (t - desde) / (hasta - desde))); return v * v * (3 - 2 * v); };
  const mezcla = (a, b, t) => a + (b - a) * t;

  // Un grupo de piezas que aparece de a pocos. El grupo existe siempre, para que las demás piezas no cambien de orden.
  const capa = (opacidad, s) => (opacidad <= 0 ? '<g opacity="0"></g>' : opacidad >= 1 ? `<g>${s}</g>` : `<g opacity="${opacidad.toFixed(3)}">${s}</g>`);

  // Piezas que casi nunca cambian: si su texto es el mismo, el lienzo no las vuelve a leer
  const quieta = (s) => `<g data-quieta="1">${s}</g><!--q-->`;

  // Color intermedio entre dos colores
  const tinte = (a, b, t) => (t <= 0 ? a : t >= 1 ? b : "#" + [1, 3, 5].map((i) =>
    Math.round(mezcla(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, "0")).join(""));

  // Histograma de frecuencias, con el valor inferior de cada intervalo
  function intervalos(valores, desde, hasta, ancho) {
    const n = Math.max(1, Math.ceil((hasta - desde) / ancho - 1e-9)), cuentas = new Array(n).fill(0);
    for (const v of valores) {
      const i = Math.floor((v - desde) / ancho + 1e-9);
      if (i >= 0 && i < n) cuentas[i]++; else if (v === hasta) cuentas[n - 1]++;
    }
    return cuentas.map((cuenta, i) => ({ desde: desde + i * ancho, hasta: desde + (i + 1) * ancho, cuenta }));
  }

  // Muchos trazos en una sola pieza. Con cientos de casos, así el movimiento es continuo también en el celular.
  const trazos = (d, color, grosor, opacidad) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-opacity="${opacidad}" stroke-linecap="round"/>`;
  function nube(puntos, r) {
    // Varias piezas, para que se note dónde se acumulan los puntos
    const partes = Array(8).fill("");
    puntos.forEach(([x, y], i) => { partes[i % 8] += `M${P(x)} ${P(y)}h0.01`; });
    return partes.map((d) => trazos(d, C.azul, 2 * r, 0.62)).join("");
  }

  // Nota escrita a mano con una flecha hacia lo que señala. "en" es el lugar de la primera línea y "hacia", el punto señalado.
  // No sale en el PDF, donde la explicación está en el texto (.df-apunte en pruebas/vistas.js)
  const LETRA_NOTA = 6.7, LINEA_NOTA = 20;
  function apunte(t, en, hacia, { ancla = "start", curva = 0.22 } = {}) {
    const lineas = t.split("\n"), ancho = LETRA_NOTA * Math.max(...lineas.map((l) => l.length)), [x, y] = en;
    const izq = ancla === "end" ? x - ancho : ancla === "middle" ? x - ancho / 2 : x, der = izq + ancho, arriba = y - 15, abajo = y + LINEA_NOTA * (lineas.length - 1) + 5;
    // La flecha sale del borde del texto más cercano a lo que señala
    const [qx, qy] = hacia, dentro = qx > izq && qx < der, px = dentro ? mezcla(qx, (izq + der) / 2, 0.55) : qx < izq ? izq - 5 : der + 5, py = !dentro ? (arriba + abajo) / 2 : qy > y ? abajo + 3 : arriba - 3;
    const dx = qx - px, dy = qy - py, largo = Math.hypot(dx, dy) || 1, cx = px + dx / 2 - dy * curva, cy = py + dy / 2 + dx * curva;
    const giro = Math.atan2(qy - cy, qx - cx), fx = qx - 6 * Math.cos(giro), fy = qy - 6 * Math.sin(giro);
    const punta = (a) => `M${P(fx - 8 * Math.cos(giro + a))} ${P(fy - 8 * Math.sin(giro + a))}L${P(fx)} ${P(fy)}`;
    return `<g class="df-apunte">${largo < 16 ? "" : `<path d="M${P(px)} ${P(py)}Q${P(cx)} ${P(cy)} ${P(fx)} ${P(fy)}${punta(0.5)}${punta(-0.5)}" fill="none" stroke="${C.tinta}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`}<text x="${P(x)}" y="${P(y)}" text-anchor="${ancla}">${lineas.map((l, i) => (i ? `<tspan x="${P(x)}" dy="${LINEA_NOTA}">${l}</tspan>` : l)).join("")}</text></g>`;
  }

  // Colores del código en R, los mismos del libro. Recibe el texto ya escapado para HTML y no cambia lo que dice
  const PIEZA_R = /(#[^\n]*)|("[^"\n]*"|'[^'\n]*')|((?<![\p{L}\d_.])(?:TRUE|FALSE|NA|NULL|Inf)(?![\p{L}\d_.]))|((?<![\p{L}\d_.])(?:function|if|else|for|in|while|repeat|return)(?![\p{L}\d_.]))|([\p{L}_.][\p{L}\d_.]*(?=\())|(\p{L}[\p{L}\d_.]*)|(\d+\.?\d*(?:e-?\d+)?L?)|(%&gt;%|%\w*%|&(?:lt|gt|amp);|[=~!+\-*/^|$:<>\\]+)/gu;
  const CLASE_R = ["nota", "texto", "valor", "clave", "funcion", "", "valor", "signo"];
  const colorR = (codigo, pieza = "span") => codigo.replace(PIEZA_R, (todo, ...grupos) => {
    const clase = CLASE_R[grupos.slice(0, 8).findIndex((q) => q !== undefined)];
    return clase ? `<${pieza} class="df-r-${clase}">${todo}</${pieza}>` : todo;
  });
  const colorearR = (svg) => svg.replace(/(<text [^>]*df-mono[^>]*>)([^<]*)(<\/text>)/g, (_, a, dice, z) => a + colorR(dice, "tspan") + z);

  // En un teléfono pequeño, una etiqueta que pasaría del borde se corre hacia adentro. Las notas de varias líneas no cambian
  let pincel;
  const dentro = (svg, W) => colorearR(W >= 340 ? svg : svg.replace(/<text x="([-\d.]+)"([^>]*)>([\s\S]*?)<\/text>/g, (todo, x, resto, dice) => {
    if (dice.includes("<tspan x=")) return todo;
    const mono = resto.includes("df-mono"), letra = (resto.match(/font-size:([\d.]+)px/) || [0, mono ? 12 : 13])[1], ancla = (resto.match(/text-anchor="(\w+)"/) || [])[1];
    pincel = pincel || document.createElement("canvas").getContext("2d");
    pincel.font = `${/font-weight[:=]"?[67]00/.test(resto) ? "600 " : ""}${letra}px ${mono ? '"Source Code Pro", ui-monospace, Menlo, Consolas, monospace' : '"Inter", system-ui, sans-serif'}`;
    const largo = pincel.measureText(dice.replace(/<[^>]+>/g, "").replace(/&\w+;/g, "<").replace(/\d/g, "0")).width + 1, izq = x - largo * (ancla === "end" ? 1 : ancla === "middle" ? 0.5 : 0);
    const corre = Math.max(-izq, Math.min(0, W - izq - largo));
    return Math.abs(corre) < 0.5 || largo > W ? todo : `<text x="${P(+x + corre)}"${resto}>${dice}</text>`;
  }));

  // Los argumentos que continúan en otra línea llevan dos espacios por paréntesis abierto, para que el código quepa en una columna
  const sangrar = (codigo) => {
    let abiertos = 0, base = 0;
    return codigo.split("\n").map((l) => {
      const actual = l.match(/^ */)[0].length, texto = l.slice(actual), cierra = texto.match(/^[)}\]]*/)[0].length;
      if (!abiertos) base = actual;
      const nueva = abiertos && texto ? Math.min(actual, base + 2 * Math.max(0, abiertos - cierra)) : actual;
      for (const c of texto.replace(/"[^"]*"/g, "").replace(/#.*/, "")) abiertos += "({[".includes(c) ? 1 : ")}]".includes(c) ? -1 : 0;
      return " ".repeat(nueva) + texto;
    }).join("\n");
  };

  // Cada archivo de simulaciones agrega las suyas a SIMS
  // El código se puede copiar y ejecutar solo: incluye los paquetes que necesita
  const conPaquetes = (codigo) => sangrar(/%>%|\b(ggplot|read_csv|tibble|slice_sample)\(/.test(codigo) && !codigo.includes("library(tidyverse)") ? `library(tidyverse)\n\n${codigo}` : codigo);

  window.Datafora = { conPaquetes, E, C, P, SIMS: {}, RETOS: {}, num, pct, pctLimite, numCero, valorP, plural, escala, marcas, linea, punto, barra, columna, texto, trazo,
    camino, curva, area, ejeX, ejeY, tirador, tramo, mezcla, capa, trazos, nube, quieta, tinte, intervalos, apunte, dentro, colorR };
})();
