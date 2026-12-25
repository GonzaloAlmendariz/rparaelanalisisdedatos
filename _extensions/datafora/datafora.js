// Datáfora interactiva: controles, explicación paso a paso, retos y página que reúne las simulaciones.
(function () {
  "use strict";
  // Montaje --------------------------------------------------------------------------------------------------------------
  const { SIMS, RETOS, num } = window.Datafora;
  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ORIGEN = (document.currentScript && document.currentScript.src) || document.baseURI; // las ilustraciones están junto a este archivo
  let contador = 0;

  // Retos logrados, guardados en el navegador si este lo permite
  const CLAVE = "datafora-retos";
  let logrados = {};
  try { logrados = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { /* sin almacenamiento, duran hasta cerrar la página */ }
  const cuantos = (id) => (logrados[id] || []).length;
  function lograr(id, i) {
    if ((logrados[id] || []).includes(i)) return false;
    logrados[id] = [...(logrados[id] || []), i];
    try { localStorage.setItem(CLAVE, JSON.stringify(logrados)); } catch { /* igual que arriba */ }
    return true;
  }

  function crear(etiqueta, clase, html) {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (html !== undefined) el.innerHTML = html;
    return el;
  }

  // "valor p" no se corta al final de una línea
  const juntar = (t) => t.replaceAll("valor p ", "valor\u00a0p ");
  const sinEtiquetas = (t) => crear("p", "", t).textContent;

  function montar(caja) {
    const base = SIMS[caja.dataset.sim];
    if (!base || caja.dataset.lista) return;
    caja.dataset.lista = "1";
    const sim = Object.create(base), estado = { ...base.estado }, id = `df${++contador}`;
    const valor = (v) => (typeof v === "function" ? v(estado) : v);

    caja.textContent = "";
    const cabeza = crear("div", "df-cabeza", `<p class="df-marca">Datáfora interactiva</p><div class="df-titulo" role="heading" aria-level="${caja.dataset.nivel || 3}" id="${id}-t">${caja.dataset.titulo}</div>`);
    if (caja.dataset.enlace) {
      const a = crear("a", "df-enlace", caja.dataset.enlaceTexto);
      a.href = caja.dataset.enlace;
      cabeza.append(a);
    }
    caja.setAttribute("aria-labelledby", `${id}-t`);
    const cuerpo = crear("div", "df-cuerpo"), vista = crear("div", "df-vista"), mandos = crear("div", "df-mandos");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("role", "img");
    const leyenda = crear("ul", "df-leyenda", (sim.leyenda || []).map(([c, t]) => `<li><b class="df-color" style="background:${c}"></b>${t}</li>`).join(""));
    const nota = crear("p", "df-nota"), cifras = crear("dl", "df-cifras"), lectura = crear("p", "df-lectura");
    const aviso = crear("p", "df-oculto");
    aviso.setAttribute("aria-live", "polite");
    vista.append(svg);
    if (sim.leyenda) vista.append(leyenda);
    vista.append(nota);
    const resultado = crear("div", "df-resultado"), guia = crear("div", "df-guia");
    resultado.append(cifras, lectura);
    cuerpo.append(vista, mandos, resultado);
    if (sim.pasos) vista.after(guia);
    const codigo = crear("details", "df-codigo", "<summary>Código en R</summary>");
    const pre = crear("pre"), copiar = crear("button", "df-boton", "Copiar");
    copiar.type = "button";
    codigo.append(pre, copiar);
    caja.append(cabeza, cuerpo, aviso);
    if (sim.pie) caja.append(crear("p", "df-pie", sim.pie));
    const retos = crear("details", "df-retos");
    if (RETOS[caja.dataset.sim]) caja.append(retos);
    caja.append(codigo);
    copiar.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent);
        copiar.textContent = "Copiado";
      } catch {
        // Sin permiso para el portapapeles, el código queda seleccionado
        window.getSelection().selectAllChildren(pre);
        copiar.textContent = "Código seleccionado";
      }
      setTimeout(() => { copiar.textContent = "Copiar"; }, 2000);
    });

    // Controles
    let cuadro = 0;
    const cortar = () => { cancelAnimationFrame(cuadro); cuadro = 0; };
    let voz, paso = -1, avance = 0, tocado = false;
    const cambiar = (k, v) => { terminar(); tocado = true; estado[k] = v; if (sim.alCambiar) sim.alCambiar(estado, k); pintar(); };
    function animar(duracion, paso) {
      cortar();
      if (quieto.matches) { paso(1); pintar(); return; }
      const inicio = performance.now();
      const mover = (ahora) => {
        const t = Math.max(0, Math.min(1, (ahora - inicio) / duracion));
        paso(t);
        cuadro = t < 1 ? requestAnimationFrame(mover) : 0;
        pintar();
      };
      cuadro = requestAnimationFrame(mover);
    }
    // Explicación paso a paso: el avance va de 0 a la cantidad de pasos y se detiene al final de cada uno
    function terminar(enfocar) {
      cortar();
      if (paso < 0) return;
      paso = -1;
      ponerGuia();
      pintar();
      if (enfocar) guia.querySelector("button").focus();
    }
    function irAlPaso(n) {
      if (n >= sim.pasos.length) return terminar(true);
      paso = Math.max(0, n);
      const desde = paso, foco = document.activeElement && document.activeElement.dataset.ir;
      avance = desde;
      ponerGuia();
      animar(1600, (t) => { avance = desde + t; });
      const boton = guia.querySelector(`[data-ir="${foco === "-1" && paso > 0 ? "-1" : foco === "0" ? "0" : "1"}"]`);
      if (boton) boton.focus({ preventScroll: true });
    }
    function ponerGuia() {
      guia.classList.toggle("df-abierta", paso >= 0);
      if (paso < 0) {
        guia.innerHTML = '<button type="button" class="df-boton df-iniciar" data-ir="inicio">Ver paso a paso</button>';
        return;
      }
      guia.innerHTML = `<div class="df-guia-texto" aria-live="polite"><p class="df-guia-titulo"><b>${sim.pasos[paso].titulo}</b><span>Paso ${paso + 1} de ${sim.pasos.length}</span></p><p class="df-guia-detalle"></p></div>
        <div class="df-botones"><button type="button" class="df-boton" data-ir="-1"${paso ? "" : ' style="visibility:hidden"'}>Anterior</button><button type="button" class="df-boton" data-ir="0">Repetir</button><button type="button" class="df-boton df-principal" data-ir="1">${paso === sim.pasos.length - 1 ? "Terminar" : "Siguiente"}</button></div>`;
    }
    if (sim.pasos) {
      ponerGuia();
      guia.addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-ir]");
        if (b) irAlPaso(b.dataset.ir === "inicio" ? 0 : paso + Number(b.dataset.ir));
      });
      guia.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && paso >= 0) { ev.stopPropagation(); terminar(true); } });
    }

    // Retos: preguntas para anticipar el resultado y metas que se comprueban con la simulación
    const lista = RETOS[caja.dataset.sim] || [], SIM = caja.dataset.sim;
    const respuestas = {};
    const marcaLogro = '<svg class="df-logro" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="#2e7a4f"/><path d="M4.4 8.3l2.4 2.4 4.8-5" fill="none" stroke="#fff" stroke-width="1.8"/></svg>';
    function ponerRetos() {
      const hechos = logrados[SIM] || [], abierto = retos.open || caja.dataset.nivel === "2" && !retos.innerHTML;
      retos.innerHTML = `<summary>Retos <span>${lista.filter((_, i) => hechos.includes(i)).length} de ${lista.length} resueltos</span></summary><ol>${lista.map((r, i) => {
        const hecho = hechos.includes(i), resp = respuestas[i];
        const cuerpoReto = r.ops ? `<div class="df-alternativas" role="group" aria-label="Respuestas">${r.ops.map((t, j) => {
          const vista = hecho && j === r.correcta ? "df-correcta" : resp === j ? "df-incorrecta" : "";
          return `<button type="button" class="df-boton ${vista}" data-reto="${i}" data-opcion="${j}" ${hecho ? "disabled" : ""}>${t}</button>`;
        }).join("")}</div>${resp !== undefined && !hecho ? '<p class="df-reto-nota">Esa no es la respuesta. Compruébalo en la simulación y vuelve a intentarlo.</p>' : ""}` : "";
        return `<li><p>${hecho ? `${marcaLogro}<b class="df-hecho">Resuelto</b> ` : ""}${r.texto}</p>${cuerpoReto}${hecho ? `<p class="df-reto-nota">${r.porque}</p>` : ""}</li>`;
      }).join("")}</ol>`;
      retos.innerHTML = juntar(retos.innerHTML);
      retos.open = abierto;
    }
    if (lista.length) {
      ponerRetos();
      retos.addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-reto]");
        if (!b) return;
        const i = Number(b.dataset.reto), j = Number(b.dataset.opcion);
        if (j === lista[i].correcta) lograr(SIM, i); else respuestas[i] = j;
        ponerRetos();
        aviso.textContent = j === lista[i].correcta ? `Correcto. ${sinEtiquetas(lista[i].porque)}` : "Esa no es la respuesta.";
        const foco = retos.querySelector(`[data-reto="${i}"][data-opcion="${j}"]:not(:disabled)`) || retos.querySelector("summary");
        foco.focus({ preventScroll: true });
      });
    }
    function comprobarRetos(d) {
      if (!tocado || cuadro || paso >= 0) return;
      let nuevo = false;
      lista.forEach((r, i) => { if (r.cumple && r.cumple(estado, d) && lograr(SIM, i)) nuevo = true; });
      if (nuevo) { ponerRetos(); retos.open = true; clearTimeout(voz); aviso.textContent = "Reto resuelto."; }
    }

    const acciones = {
      // Agrega casos poco a poco para que se vea cómo se forma el resultado
      sumar(k, cantidad, tope) {
        const desde = estado[k], hasta = Math.min(tope, desde + cantidad);
        if (cantidad === 1) { cortar(); estado[k] = hasta; pintar(); return; }
        animar(900, (t) => { estado[k] = t === 1 ? hasta : Math.max(estado[k], Math.round(desde + (hasta - desde) * t * t)); });
      },
      llevar(destino) {
        const desde = { ...estado };
        animar(700, (t) => { for (const k in destino) estado[k] = desde[k] + (destino[k] - desde[k]) * (1 - (1 - t) ** 3); });
      },
    };

    const piezas = base.controles.map((c, i) => {
      const cid = `${id}-c${i}`;
      if (c.tipo === "rango") {
        const el = crear("div", "df-campo", `<label for="${cid}">${c.nombre}</label><output for="${cid}"></output><input type="range" id="${cid}">`);
        const [, salida, entrada] = el.children;
        entrada.addEventListener("input", () => cambiar(c.k, Number(entrada.value)));
        return { c, el, poner() {
          const mn = valor(c.min), mx = valor(c.max), t = c.fmt ? c.fmt(estado[c.k], estado) : num(estado[c.k]);
          entrada.min = mn; entrada.max = mx; entrada.step = valor(c.paso); entrada.value = estado[c.k];
          entrada.style.setProperty("--df-lleno", `${100 * (estado[c.k] - mn) / (mx - mn)}%`);
          salida.textContent = t; entrada.setAttribute("aria-valuetext", t);
        } };
      }
      if (c.tipo === "opciones") {
        const el = crear("fieldset", "df-campo", `<legend>${c.nombre}</legend><div class="df-opciones">${c.ops.map(([, t], j) =>
          `<label><input type="radio" name="${cid}" value="${j}"><span>${t}</span></label>`).join("")}</div>`);
        el.addEventListener("change", (ev) => cambiar(c.k, c.ops[Number(ev.target.value)][0]));
        const radios = el.querySelectorAll("input");
        return { c, el, poner() { c.ops.forEach(([v], j) => { radios[j].checked = v === estado[c.k]; }); } };
      }
      if (c.tipo === "lista") {
        const opcion = ([v, t]) => `<option value="${v}">${t}</option>`;
        const el = crear("div", "df-campo", `<label for="${cid}">${c.nombre}</label><select id="${cid}">${c.grupos.map(([g, ops]) =>
          (g ? `<optgroup label="${g}">${ops.map(opcion).join("")}</optgroup>` : ops.map(opcion).join(""))).join("")}</select>`);
        const lista = el.querySelector("select");
        lista.addEventListener("change", () => cambiar(c.k, lista.value));
        return { c, el, poner() { lista.value = estado[c.k]; } };
      }
      if (c.tipo === "interruptor") {
        const el = crear("div", "df-campo df-marcar", `<label><input type="checkbox"> ${c.nombre}</label>`);
        const casilla = el.querySelector("input");
        casilla.addEventListener("change", () => cambiar(c.k, casilla.checked));
        return { c, el, poner() { casilla.checked = estado[c.k]; } };
      }
      const el = crear("div", "df-campo");
      if (c.nombre) {
        el.append(crear("span", "df-nombre", c.nombre));
        el.setAttribute("role", "group");
        el.setAttribute("aria-label", c.nombre);
      }
      const fila = crear("div", "df-botones");
      for (const [t, hacer, completo] of c.ops) {
        const b = crear("button", "df-boton", c.nombre ? `+${t}` : t);
        b.type = "button";
        if (completo) b.setAttribute("aria-label", completo);
        b.addEventListener("click", () => {
          terminar();
          tocado = true;
          if (hacer.length < 2) { cortar(); hacer(estado); pintar(); } else hacer(estado, acciones);
        });
        fila.append(b);
      }
      el.append(fila);
      return { c, el, poner() {} };
    });
    mandos.append(...piezas.map((p) => p.el));

    // Dibujo
    let ancho = 0;
    function pintar() {
      if (!ancho) return;
      const guiado = paso >= 0, e = guiado && sim.preparar ? sim.preparar(estado, avance) : estado;
      const d = sim.calcular(e), { alto, svg: dibujo } = sim.dibujar(e, d, ancho, guiado ? avance : undefined);
      if (guiado) {
        const t = sim.pasos[paso].texto;
        guia.querySelector(".df-guia-detalle").innerHTML = juntar(typeof t === "function" ? t(e, d) : t);
      }
      svg.setAttribute("viewBox", `0 0 ${ancho} ${alto}`);
      svg.style.height = `${alto}px`;
      svg.innerHTML = dibujo.replaceAll("df-recorte", `${id}-recorte`);
      for (const p of piezas) { p.el.hidden = Boolean(p.c.si && !p.c.si(estado)); if (!p.el.hidden) p.poner(); }
      cifras.innerHTML = sim.cifras(e, d).map(([n, v, color]) =>
        `<div><dt>${color ? `<b class="df-color" style="background:${color}"></b>` : ""}<span>${n}</span></dt><dd>${v}</dd></div>`).join("");
      const frase = sim.lectura(e, d), ayuda = sim.nota && !guiado ? sim.nota(estado) : "";
      lectura.innerHTML = juntar(frase);
      nota.textContent = ayuda;
      nota.hidden = !ayuda;
      pre.textContent = sim.codigo(e, d);
      comprobarRetos(d);
      svg.setAttribute("aria-label", `Gráfico. ${lectura.textContent}`);
      caja.classList.toggle("df-moviendo", cuadro !== 0);
      clearTimeout(voz);
      // Los lectores de pantalla anuncian el resultado cuando el control se detiene
      voz = setTimeout(() => { if (!guiado && caja.contains(document.activeElement)) aviso.textContent = lectura.textContent; }, 700);
    }

    // Arrastre dentro del gráfico. Cada arrastre tiene también un control.
    if (sim.arrastre) {
      let activo = false;
      const lugar = (ev) => { const r = svg.getBoundingClientRect(); return [(ev.clientX - r.left) * ancho / r.width, ev.clientY - r.top]; };
      const puede = (ev) => { if (paso >= 0) return false; const guardado = sim.g && sim.g.cual, si = sim.arrastre.empieza(estado, sim.g, ...lugar(ev)); if (sim.g && !si) sim.g.cual = guardado; return si; };
      svg.addEventListener("pointerdown", (ev) => {
        if (!puede(ev)) return;
        terminar(); tocado = true; activo = true; svg.setPointerCapture(ev.pointerId); svg.classList.add("df-arrastrando"); ev.preventDefault();
      });
      svg.addEventListener("pointermove", (ev) => {
        if (!activo) { svg.style.cursor = puede(ev) ? "grab" : ""; return; }
        const antes = sim.g;
        sim.arrastre.mueve(estado, sim.g, ...lugar(ev));
        pintar();
        // El dibujo nuevo conserva qué punto se está moviendo
        if (sim.g) { sim.g.cual = antes.cual; sim.g.fijo = antes.fijo; }
      });
      const soltar = () => { activo = false; svg.classList.remove("df-arrastrando"); };
      svg.addEventListener("pointerup", soltar);
      svg.addEventListener("pointercancel", soltar);
      // Con el dedo, la página no se desplaza solo si se toca un punto que se arrastra
      svg.addEventListener("touchstart", (ev) => { if (activo || puede(ev.touches[0])) ev.preventDefault(); }, { passive: false });
    }

    new ResizeObserver(() => {
      const nuevo = Math.floor(vista.clientWidth);
      if (nuevo && nuevo !== ancho) { ancho = nuevo; pintar(); }
    }).observe(vista);
    ancho = Math.floor(vista.clientWidth);
    pintar();
    caja.datafora = { estado, pintar, sim };
  }

  // Página de la Datáfora: una portada y una simulación a la vez, cada una con su dirección -------------------
  // Miniatura: el mismo gráfico de la simulación, sin sus textos
  function miniatura(id) {
    const sim = Object.create(SIMS[id]), e = { ...sim.estado, ...(sim.miniatura || {}) };
    const { alto, svg } = sim.dibujar(e, sim.calcular(e), 460), clave = `dfm-${id}`;
    return `<svg viewBox="0 0 460 ${Math.min(alto, 300)}" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${svg.replaceAll("df-recorte", clave)}</svg>`;
  }
  function montarPortada(lista, grupos, imagenes) {
    const portada = crear("div", "df-portada");
    portada.innerHTML = `<div class="df-bienvenida"><img src="${imagenes}bienvenida.webp" width="497" height="560" alt="Flor, la investigadora del libro, saluda junto a su escritorio"><div>
      <p>Cambia un valor y observa qué ocurre. Muchas simulaciones incluyen una explicación paso a paso, y todas tienen retos que se comprueban al resolverlos.</p>
      <p class="df-avance"></p></div></div>` +
      grupos.map((g) => { const s0 = lista.find((s) => s.capitulo === g); return `<section class="df-grupo"><div class="df-grupo-cabeza"><img src="${imagenes}${s0.imagen}.webp" alt="" loading="lazy"><h2>${g}</h2></div>
        <div class="df-tarjetas">${lista.filter((s) => s.capitulo === g).map((s) => `<a class="df-tarjeta" href="#${s.id}"><span class="df-mini" data-mini="${s.id}"></span><span class="df-tarjeta-titulo">${s.titulo}</span><span class="df-tarjeta-pie">${s.resumen}</span><span class="df-tarjeta-retos" data-retos="${s.id}"></span></a>`).join("")}</div></section>`; }).join("");
    // Las miniaturas se dibujan cuando están por verse
    const ver = new IntersectionObserver((entradas) => {
      for (const x of entradas) if (x.isIntersecting) { ver.unobserve(x.target); x.target.innerHTML = miniatura(x.target.dataset.mini); }
    }, { rootMargin: "300px" });
    portada.querySelectorAll("[data-mini]").forEach((x) => ver.observe(x));
    portada.actualizar = () => {
      let hechos = 0, total = 0;
      for (const s of lista) {
        const t = (RETOS[s.id] || []).length, h = Math.min(t, cuantos(s.id));
        hechos += h; total += t;
        portada.querySelector(`[data-retos="${s.id}"]`).textContent = h ? `Retos: ${h} de ${t}` : `${t} retos`;
      }
      portada.querySelector(".df-avance").textContent = `${lista.length} simulaciones. Retos resueltos: ${hechos} de ${total}.`;
    };
    return portada;
  }
  function montarPanel(panel) {
    const lista = JSON.parse(panel.querySelector("script").textContent), titulo = document.title;
    const imagenes = panel.dataset.imagenes || new URL("flor/", ORIGEN).href;
    panel.textContent = "";
    const nav = crear("nav", "df-indice"), eleccion = crear("div", "df-campo df-eleccion"), lugar = crear("div", "df-lugar");
    nav.setAttribute("aria-label", "Simulaciones");
    const grupos = [...new Set(lista.map((s) => s.capitulo))];
    nav.innerHTML = `<ul><li><a href="#inicio">Todas las simulaciones</a></li></ul>` + grupos.map((g) => `<p>${g}</p><ul>${lista.filter((s) => s.capitulo === g).map((s) =>
      `<li><a href="#${s.id}">${s.titulo}</a></li>`).join("")}</ul>`).join("");
    eleccion.innerHTML = `<label for="df-elegir">Simulación</label><select id="df-elegir"><option value="inicio">Todas las simulaciones</option>${grupos.map((g) =>
      `<optgroup label="${g}">${lista.filter((s) => s.capitulo === g).map((s) => `<option value="${s.id}">${s.titulo}</option>`).join("")}</optgroup>`).join("")}</select>`;
    const portada = montarPortada(lista, grupos, imagenes);
    panel.append(nav, eleccion, lugar, portada);
    const select = eleccion.querySelector("select");
    select.addEventListener("change", () => { location.hash = select.value; });
    const cajas = {};
    let primera = true, altura = 0;
    function abrir() {
      const id = decodeURIComponent(location.hash.slice(1)), i = lista.findIndex((x) => x.id === id), s = lista[i];
      if (s && !portada.hidden) altura = window.scrollY;
      panel.classList.toggle("df-en-portada", !s);
      portada.hidden = Boolean(s);
      for (const k in cajas) cajas[k].hidden = !s || k !== s.id;
      if (!s) {
        portada.actualizar();
        document.title = titulo;
        if (!primera) window.scrollTo(0, altura);
      } else {
        if (!cajas[s.id]) {
          const bloque = crear("div"), caja = crear("section", "datafora"), otra = lista[i + 1];
          Object.assign(caja.dataset, { sim: s.id, titulo: s.titulo, nivel: "2", ...(s.enlace ? { enlace: s.enlace, enlaceTexto: "Explicación en el libro" } : {}) });
          const pie = crear("p", "df-siguiente", (i ? `<a href="#${lista[i - 1].id}"><span>Anterior</span>${lista[i - 1].titulo}</a>` : "") + (otra ? `<a class="df-derecha" href="#${otra.id}"><span>Siguiente</span>${otra.titulo}</a>` : ""));
          bloque.append(caja, pie);
          cajas[s.id] = bloque;
          lugar.append(bloque);
          montar(caja);
        }
        document.title = `${s.titulo}. ${titulo}`;
        // Al pasar de una simulación a otra se vuelve al comienzo
        const y = panel.getBoundingClientRect().top + window.scrollY - 90;
        if (!primera && window.scrollY > y) window.scrollTo(0, y);
      }
      nav.querySelectorAll("a").forEach((a) => {
        if (s && a.getAttribute("href") === `#${s.id}`) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      });
      select.value = s ? s.id : "inicio";
      primera = false;
    }
    window.addEventListener("hashchange", abrir);
    abrir();
  }

  function iniciar() {
    document.querySelectorAll(".datafora-panel").forEach(montarPanel);
    document.querySelectorAll(".datafora[data-sim]").forEach(montar);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
