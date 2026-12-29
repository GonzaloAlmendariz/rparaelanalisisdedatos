// Datáfora interactiva: controles, explicación paso a paso, retos y página que reúne las simulaciones.
(function () {
  "use strict";
  // Montaje --------------------------------------------------------------------------------------------------------------
  const { SIMS, RETOS, num, recorrido, lienzo, suave, escribir, dentro } = window.Datafora;
  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ORIGEN = (document.currentScript && document.currentScript.src) || document.baseURI; // las ilustraciones están junto a este archivo
  // En una computadora o una tableta horizontal, el gráfico abierto ocupa el alto de la ventana y la página no se desplaza
  const amplia = window.matchMedia("(min-width: 1000px) and (min-height: 610px)");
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

  // La primera simulación con retos pendientes, a partir de una y volviendo al inicio
  let enOrden = [];
  function conRetosPendientes(lista, desde) {
    const i = lista.findIndex((s) => s.id === desde) + 1;
    return [...lista.slice(i), ...lista.slice(0, i)].find((s) => cuantos(s.id) < (RETOS[s.id] || []).length);
  }

  function crear(etiqueta, clase, html) {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (html !== undefined) el.innerHTML = html;
    return el;
  }

  // Cambia la dirección sin agregar un paso al historial
  const ponerDireccion = (d) => { try { history.replaceState(null, "", d); } catch { /* la página no permite cambiarla */ } };

  // "valor p" y "5 %" no se cortan al final de una línea
  const juntar = (t) => t.replaceAll("valor p ", "valor\u00a0p ").replace(/(\d) %/g, "$1\u00a0%");
  // Una línea de código que no cabe continúa debajo, con más sangría que la suya. El texto que se copia no cambia
  const enLineas = (html) => {
    const lineas = html.split("\n"), cuenta = (t, x) => t.split(x).length;
    if (lineas.some((l) => cuenta(l, "<span") !== cuenta(l, "</span"))) return html;
    return lineas.map((l, i) => `<span class="df-linea" style="--df-sangria:${l.match(/^ */)[0].length + 4}ch">${l}${i < lineas.length - 1 ? "\n" : ""}</span>`).join("");
  };
  // Lo que mide cada eje, para la descripción que leen los lectores de pantalla
  const ejesDe = (svg) => {
    const titulos = { horizontal: new Set(), vertical: new Set() };
    for (const [, lado, titulo] of svg.matchAll(/<text[^>]*data-eje="(\w+)"[^>]*>([^<]*)/g)) titulos[lado].add(sinEtiquetas(titulo));
    return Object.entries(titulos).filter(([, t]) => t.size)
      .map(([lado, t]) => `${t.size > 1 ? "Ejes" : "Eje"} ${lado}${t.size > 1 ? "es" : ""}: ${[...t].reduce((x, y, i, todos) => `${x}${i < todos.length - 1 ? "," : /^h?i(?!e)/i.test(y) ? " e" : " y"} ${y}`)}. `).join("");
  };
  const sinEtiquetas = (t) => crear("p", "", t).textContent;

  // Un enlace puede llevar los valores de la simulación: #correlacion?r=0.5&n=100
  // Solo se aceptan los que sus controles permiten. "semilla" y "total" repiten el mismo azar.
  const topes = (base) => ({ semilla: 1e6, total: base.tope || 5000 });
  function escribirValores(base, estado) {
    const q = new URLSearchParams();
    const anotar = (k) => q.set(k, typeof estado[k] === "number" ? Number(estado[k].toFixed(6)) : estado[k]);
    for (const k in estado) if (estado[k] !== base.estado[k]) anotar(k);
    // Elegir una opción puede cambiar otros valores: se anotan también los que al abrir el enlace serían distintos
    const leidos = leerValores(base, q.toString());
    for (const k in estado) if (!q.has(k) && leidos[k] !== estado[k]) anotar(k);
    return q.size ? `?${q}` : "";
  }
  function leerValores(base, consulta) {
    const q = new URLSearchParams(consulta), estado = { ...base.estado }, valor = (v) => (typeof v === "function" ? v(estado) : v);
    const controles = base.controles.filter((c) => c.k && q.has(c.k));
    for (const c of controles) {
      const t = q.get(c.k), ops = c.tipo === "lista" ? c.grupos.flatMap(([, o]) => o) : c.ops;
      if (c.tipo === "interruptor") estado[c.k] = t === "true";
      else if (ops) { const op = ops.find(([v]) => String(v) === t); if (op) estado[c.k] = op[0]; } else continue;
      if (base.alCambiar) base.alCambiar(estado, c.k);
    }
    // Un control oculto también conserva su valor, salvo que otro control visible use el mismo
    const rige = (c) => !c.si || c.si(estado) || !controles.some((x) => x !== c && x.k === c.k);
    for (const c of controles) {
      const v = Number(q.get(c.k));
      if (c.tipo === "rango" && Number.isFinite(v) && rige(c)) estado[c.k] = Math.max(valor(c.min), Math.min(valor(c.max), v));
    }
    for (const [k, tope] of Object.entries(topes(base))) if (k in estado && q.has(k)) { const v = Math.round(Number(q.get(k))); if (v >= 0) estado[k] = Math.min(tope, v); }
    return estado;
  }

  function montar(caja) {
    const base = SIMS[caja.dataset.sim];
    if (!base || caja.dataset.lista) return;
    caja.dataset.lista = "1";
    const sim = Object.create(base), estado = { ...base.estado }, id = `df${++contador}`;
    // En la página de la Datáfora, recargar conserva los valores y la pestaña
    const enPagina = caja.dataset.nivel === "2", guardado = `datafora-${caja.dataset.sim}`;
    if (caja.dataset.valores) Object.assign(estado, leerValores(base, caja.dataset.valores));
    else if (enPagina) try { Object.assign(estado, JSON.parse(sessionStorage.getItem(guardado))); } catch { /* sin almacenamiento se usan los iniciales */ }
    const valor = (v) => (typeof v === "function" ? v(estado) : v);
    const llena = () => enPagina && amplia.matches;

    caja.textContent = "";
    caja.classList.add(`df-${base.tono}`);
    const cabeza = crear("div", "df-cabeza", `<div class="df-titulo" role="heading" aria-level="${caja.dataset.nivel || 3}" id="${id}-t">${caja.dataset.titulo}</div><p class="df-marca">Datáfora interactiva</p><p class="df-idea">${juntar(base.idea)}</p>`);
    // En la página de la Datáfora, la ilustración del capítulo. Dentro del libro ya está en el encabezado
    if (caja.dataset.imagen) {
      const flor = crear("img", "df-flor");
      flor.src = caja.dataset.imagen;
      flor.alt = "";
      cabeza.append(flor);
    }
    if (caja.dataset.enlace) {
      const a = crear("a", "df-enlace", caja.dataset.enlaceTexto.replace(" en el libro", "<span>&nbsp;en el libro</span>"));
      a.setAttribute("aria-label", caja.dataset.enlaceTexto);
      a.href = caja.dataset.enlace;
      cabeza.append(a);
    }
    caja.setAttribute("aria-labelledby", `${id}-t`);
    // Los términos del gráfico: los de la idea, los controles, los pasos y las preguntas, y los que aparezcan en la lectura y las cifras
    const terminos = new Set(), botonTerminos = crear("button", "df-boton df-abrir-terminos", "Términos");
    const reunirTerminos = (...textos) => { textos.forEach((t) => window.Datafora.terminosEn(t, caja.dataset.sim, terminos)); botonTerminos.hidden = !terminos.size; };
    botonTerminos.type = "button";
    botonTerminos.setAttribute("aria-haspopup", "dialog");
    botonTerminos.addEventListener("click", () => window.Datafora.abrirTerminos(caja.dataset.titulo, terminos));
    reunirTerminos(base.idea);
    // A la izquierda, el resultado y el gráfico. A la derecha, el panel con lo que se puede hacer
    const cuerpo = crear("div", "df-cuerpo"), vista = crear("div", "df-vista"), apoyo = crear("div", "df-apoyo");
    const panel = crear("div", "df-panel"), pestanas = crear("div", "df-pestanas"), hoja = crear("div", "df-hoja");
    const mandos = crear("div", "df-mandos"), guia = crear("div", "df-guia"), retos = crear("div", "df-retos");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("role", "img");
    const listar = (e = estado) => (typeof sim.leyenda === "function" ? sim.leyenda(e) : sim.leyenda || []).map(([c, t, raya]) => `<li><b class="df-color${raya ? " df-raya" : ""}" style="${raya ? `border-top:2px ${raya} ${c}` : `background:${c}`}"></b>${t}</li>`).join("");
    const leyenda = crear("ul", "df-leyenda", listar());
    const nota = crear("p", "df-nota"), cifras = crear("dl", `df-cifras${sim.cifrasLargas ? " df-cifras-largas" : ""}`), lectura = crear("p", "df-lectura");
    const aviso = crear("p", "df-oculto");
    aviso.setAttribute("aria-live", "polite");
    const marco = crear("div", "df-marco");
    marco.append(svg);
    vista.append(cifras, marco);
    if (sim.leyenda) apoyo.append(leyenda);
    apoyo.append(nota);
    const lista = RETOS[caja.dataset.sim] || [], SIM = caja.dataset.sim;
    // Los pasos y las preguntas se leen con los valores iniciales
    for (const [i, { texto }] of (sim.pasos || []).entries()) {
      const e = typeof texto === "function" ? { ...base.estado, ...(sim.preparar ? sim.preparar({ ...base.estado }, i + 1) : {}) } : null;
      reunirTerminos(e ? texto.call(sim, e, Object.create(base).calcular(e)) : texto);
    }
    for (const { texto, ops } of lista) reunirTerminos(texto, ...(ops || []));
    for (const c of base.controles) reunirTerminos(...[c.nombre, c.completo].filter((t) => typeof t === "string"));
    const modos = [["explorar", "Explorar"], ...(sim.pasos ? [["pasos", "Paso a paso"]] : []), ...(lista.length ? [["retos", "Preguntas <span></span>"]] : []), ...(enPagina ? [["codigo", "Código"]] : [])];
    const visibles = () => modos.filter(([k]) => k !== "codigo" || llena());
    pestanas.setAttribute("role", "tablist");
    pestanas.setAttribute("aria-label", "Formas de usar el gráfico");
    pestanas.innerHTML = modos.map(([k, t]) => `<button type="button" role="tab" id="${id}-${k}" data-modo="${k}" aria-controls="${id}-hoja"${k === "codigo" ? ' data-ayuda="codigo"' : ""}>${t}</button>`).join("");
    hoja.id = `${id}-hoja`;
    hoja.setAttribute("role", "tabpanel");
    // Con la ventana completa, el código es una pestaña más
    const hojaCodigo = crear("div", "df-hoja-codigo");
    hoja.append(guia, retos, mandos, ...(enPagina ? [hojaCodigo] : []));
    panel.append(pestanas, hoja);
    // Con el panel al lado, esta columna queda a la vista mientras se recorren los controles
    const lado = crear("div", "df-lado");
    lado.append(vista, apoyo, lectura, botonTerminos);
    cuerpo.append(lado, panel);
    for (const [el, k] of [[vista, "resultado"], [pestanas, "pestanas"], [hoja, "controles"]]) el.dataset.ayuda = k;
    const codigo = crear("details", "df-codigo", "<summary>Código en R</summary>");
    const pre = crear("pre"), copiar = crear("button", "df-boton", "Copiar");
    copiar.type = "button";
    const archivo = crear("div", "df-archivo");
    // Cuando el código no cabe en su columna, un botón lo muestra entero
    const ampliar = crear("button", "df-boton df-ampliar", "Ver todo el código");
    let entero = false;
    ampliar.type = "button";
    ampliar.hidden = true;
    ampliar.addEventListener("click", () => { entero = !entero; acomodar(); ampliar.focus({ preventScroll: true }); });
    codigo.append(pre, copiar, ampliar, archivo);
    codigo.dataset.ayuda = "codigo";
    caja.append(cabeza, cuerpo, aviso);
    const filaFinal = crear("div", "df-base");
    const pie = sim.pie && crear("p", "df-pie", sim.pie);
    filaFinal.append(...(pie ? [pie] : []), codigo);
    caja.append(filaFinal);
    // Si los controles ocupan más alto que el gráfico, el código va debajo del gráfico y las dos columnas terminan a la misma altura
    let abierto = null;
    const acomodar = () => {
      if (llena()) {
        if (codigo.parentNode === hojaCodigo) return;
        cuerpo.classList.remove("df-con-codigo", "df-codigo-panel");
        hojaCodigo.append(codigo);
        if (pie) hoja.append(pie);
        filaFinal.remove();
        codigo.open = true;
        codigo.classList.remove("df-resumido");
        pre.classList.remove("df-corrido");
        pre.style.maxHeight = "";
        ampliar.hidden = true;
        return;
      }
      if (codigo.parentNode === hojaCodigo) {
        filaFinal.append(...(pie ? [pie] : []), codigo);
        cuerpo.after(filaFinal);
      }
      const alto = (el) => (el.checkVisibility && !el.checkVisibility() ? 0 : el.offsetHeight), ultimo = [mandos, retos, guia].find((el) => alto(el));
      let sobra = 0;
      if (getComputedStyle(lado).display !== "contents" && ultimo) {
        const fin = ultimo === mandos && mandos.lastElementChild, previo = fin && [...mandos.children].slice(0, -1).reverse().find((el) => alto(el));
        const suelto = previo ? fin.getBoundingClientRect().top - previo.getBoundingClientRect().bottom - 26 : 0;
        sobra = ultimo.getBoundingClientRect().bottom - suelto - panel.getBoundingClientRect().top - alto(vista) - alto(apoyo) - alto(lectura) - alto(botonTerminos);
      }
      // Con mucho espacio va el código abierto. Con menos, solo la fila final. Los límites cambian según el lugar actual para no ir y volver
      const falta = panel.offsetWidth >= 440 ? -sobra : 0;
      const antes = codigo.parentNode === panel ? 3 : codigo.parentNode === lado ? 2 : filaFinal.parentNode === lado ? 1 : 0, lineas = pre.textContent.split("\n").length;
      const lugar = falta > (antes === 3 ? 150 : 190) || (falta > 110 && 90 + lineas * 25.4 < falta + (antes === 3 ? 90 : 60)) ? 3 : sobra > (antes === 2 ? 150 : 190) || (sobra > 110 && 90 + lineas * 25.4 < sobra + (antes === 2 ? 90 : 60)) ? 2 : sobra > (antes === 1 ? 50 : 70) ? 1 : 0, cabe = lugar > 1, espacio = lugar === 3 ? falta : sobra;
      if (lugar !== antes) {
        const activo = filaFinal.contains(document.activeElement) || codigo.contains(document.activeElement) ? document.activeElement : null;
        (lugar === 3 ? panel : cabe ? lado : filaFinal).append(codigo);
        if (lugar === 1) lado.append(filaFinal); else if (filaFinal.parentNode !== caja) cuerpo.after(filaFinal);
        cuerpo.classList.toggle("df-con-codigo", lugar === 1 || lugar === 2);
        cuerpo.classList.toggle("df-codigo-panel", lugar === 3);
        if (activo) activo.focus({ preventScroll: true });
      }
      codigo.open = cabe ? abierto !== false : abierto === true;
      // Un código algo más largo que el espacio se muestra entero. Uno mucho más largo se desplaza dentro de su hoja
      pre.style.maxHeight = "";
      pre.classList.remove("df-corrido");
      codigo.classList.remove("df-resumido");
      ampliar.hidden = true;
      const largo = cabe && codigo.open && codigo.offsetHeight > espacio + (lugar === 3 ? 60 : 110);
      ampliar.hidden = !largo;
      ampliar.textContent = entero ? "Ver menos código" : "Ver todo el código";
      if (largo && !entero) {
        pre.classList.add("df-corrido");
        // Sin lugar para todo, los datos del archivo también quedan para el código completo
        codigo.classList.toggle("df-resumido", espacio - (codigo.offsetHeight - pre.offsetHeight) < 120);
        pre.style.maxHeight = `${Math.max(120, Math.round(espacio - (codigo.offsetHeight - pre.offsetHeight)))}px`;
      }
    };
    codigo.firstElementChild.addEventListener("click", () => { abierto = !codigo.open; });
    new ResizeObserver(() => requestAnimationFrame(acomodar)).observe(hoja);
    // En una columna, la lectura está sobre los controles: conserva su mayor altura para que no se muevan al cambiar el texto
    let anchoLectura = 0;
    new ResizeObserver(() => {
      if (lectura.hidden) return;
      const enColumna = llena() || getComputedStyle(lado).display === "contents", cambia = lectura.offsetWidth !== anchoLectura;
      anchoLectura = lectura.offsetWidth;
      if (!enColumna || cambia) lectura.style.removeProperty("--df-alto-lectura");
      if (enColumna) lectura.style.setProperty("--df-alto-lectura", `${lectura.offsetHeight}px`);
    }).observe(lectura);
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
    // Un movimiento que se interrumpe deja los valores en su destino y no a medio camino
    let destinoPendiente = null;
    const cortar = () => { cancelAnimationFrame(cuadro); cuadro = 0; sim.cae = 1; if (destinoPendiente) Object.assign(estado, destinoPendiente); destinoPendiente = null; };
    // Duración del paso de un dibujo a otro: al mover un control, al arrastrar y al elegir una opción
    const AL_MOVER = { ms: 160, freno: true }, AL_ARRASTRAR = { ms: 90, freno: true }, AL_ELEGIR = { ms: 450 };
    // Al acumular casos, cada barra sigue a su valor sin temblar
    const ACUMULAR = { ms: 140, freno: true, entra: 160 };
    // En la explicación, cada pieza sigue de cerca al avance: así también es continuo el cambio de un paso a otro
    const SEGUIR = { ms: 110, freno: true, entra: 180 };
    let guardar, voz, paso = -1, avance = 0, tocado = false;
    // Lo que borra valores se puede deshacer con el mismo botón, hasta el cambio siguiente
    let deshacer = null;
    const olvidar = () => { if (deshacer) { deshacer.boton.textContent = deshacer.nombre; deshacer = null; } };
    function reversible(boton, hacer) {
      const nombre = boton.textContent;
      boton.type = "button";
      boton.addEventListener("click", () => {
        cortar();
        const volver = deshacer && deshacer.boton === boton ? deshacer.antes : null, antes = { ...estado };
        olvidar();
        if (volver) Object.assign(estado, volver);
        else { hacer(); deshacer = { boton, nombre, antes }; boton.textContent = "Deshacer"; }
        const giro = (sim.vista || []).filter((k) => estado[k] !== antes[k]);
        if (!giro.length) { pintar(AL_ELEGIR); return; }
        // La vista del gráfico en 3D gira hasta su lugar
        const destino = Object.fromEntries(giro.map((k) => [k, estado[k]]));
        for (const k of giro) estado[k] = antes[k];
        acciones.llevar(destino);
      });
    }
    const cambiar = (k, v, como = AL_ELEGIR) => { cortar(); olvidar(); tocado = true; estado[k] = v; if (sim.alCambiar) sim.alCambiar(estado, k); if ((sim.llegaAl || []).includes(k)) { acciones.llegar(); return; } pintar((sim.vista || []).includes(k) ? undefined : como); };
    function animar(duracion, paso, como = { entra: 160 }, destino = null) {
      cortar();
      if (quieto.matches) { paso(1); pintar(); return; }
      destinoPendiente = destino;
      let antes, pasado = 0;
      const mover = (ahora) => {
        // Si un cuadro tarda, el movimiento sigue desde donde quedó en lugar de saltar
        pasado += Math.min(34, antes === undefined ? 0 : ahora - antes);
        antes = ahora;
        const t = Math.min(1, pasado / duracion);
        paso(t);
        if (t === 1) destinoPendiente = null;
        cuadro = t < 1 ? requestAnimationFrame(mover) : 0;
        pintar(t === 1 ? { ms: sim.vista ? 0 : 260, entra: 200 } : como);
      };
      cuadro = requestAnimationFrame(mover);
    }
    // En la explicación, el texto del paso ocupa el lugar de la lectura. En una revisión sin resolver, la lectura daría la respuesta.
    const enRevision = () => modo === "retos" && verCaso === actual && !(logrados[SIM] || []).includes(actual);
    // Una pregunta se responde antes de probar: los controles aparecen después de la primera respuesta
    const porResponder = () => modo === "retos" && Boolean(lista[actual].ops) && respuestas[actual] === undefined && !(logrados[SIM] || []).includes(actual);
    const ponerLectura = () => {
      lectura.hidden = modo === "pasos" || enRevision() || porResponder();
      mandos.hidden = modo === "pasos" || modo === "codigo" || porResponder();
      hojaCodigo.hidden = modo !== "codigo";
      if (pie) pie.classList.toggle("df-aparte", modo === "pasos" || modo === "retos");
    };
    // Desplaza la página lo necesario para ver desde un elemento hasta otro, debajo del gráfico cuando este se mantiene fijo
    function dejarALaVista(desde, hasta) {
      if (!desde || desde.closest("[hidden]")) return;
      if (llena()) {
        const a = hoja.getBoundingClientRect(), inicio = desde.getBoundingClientRect().top - a.top - 4, fin = (hasta || desde).getBoundingClientRect().bottom - a.bottom + 12;
        const salto = inicio < 0 ? inicio : fin > 0 ? Math.min(fin, inicio) : 0;
        if (Math.abs(salto) > 2) hoja.scrollTo({ top: hoja.scrollTop + salto, behavior: quieto.matches ? "instant" : "smooth" });
        return;
      }
      const vista = caja.querySelector(".df-vista"), fijo = caja.classList.contains("df-fija") && getComputedStyle(vista).position === "sticky";
      const limite = (fijo ? parseFloat(getComputedStyle(vista).top) + vista.offsetHeight : 64) + 8;
      const inicio = desde.getBoundingClientRect().top, fin = (hasta || desde).getBoundingClientRect().bottom + 12;
      const salto = inicio < limite ? inicio - limite : fin > window.innerHeight ? Math.min(fin - window.innerHeight, inicio - limite) : 0;
      if (Math.abs(salto) > 2) window.scrollTo({ top: window.scrollY + salto, behavior: quieto.matches ? "instant" : "smooth" });
    }
    const mostrarHoja = () => { if (modo === "pasos") dejarALaVista(guia.querySelector(".df-navegar"), guia.querySelector(".df-guia-texto")); else if (modo === "retos") dejarALaVista(retos.querySelector(".df-lugares"), retos.querySelector(".df-alternativas") || retos.querySelector(".df-reto-nota")); };
    // Pestañas: explorar con los controles, seguir la explicación o resolver los retos
    let modo = "";
    const direccionActual = () => `#${SIM}${modo === "explorar" ? "" : `/${modo}`}`;
    function abrirModo(nuevo, enfocar) {
      if (nuevo === modo) return;
      cortar();
      caja.dataset.modo = modo = nuevo;
      hoja.scrollTop = 0;
      paso = -1;
      pestanas.querySelectorAll("button").forEach((b) => {
        const si = b.dataset.modo === modo;
        b.setAttribute("aria-selected", si);
        b.tabIndex = si ? 0 : -1;
        if (si && enfocar) b.focus({ preventScroll: true });
      });
      hoja.setAttribute("aria-labelledby", `${id}-${modo}`);
      guia.hidden = modo !== "pasos";
      retos.hidden = modo !== "retos";
      ponerLectura();
      if (enPagina && location.hash.slice(1).split(/[/?]/)[0] === SIM) ponerDireccion(direccionActual());
      if (modo === "pasos") irAlPaso(0); else pintar(ancho && medida ? AL_ELEGIR : undefined);
    }
    pestanas.addEventListener("click", (ev) => { const b = ev.target.closest("[data-modo]"); if (b) { abrirModo(b.dataset.modo); mostrarHoja(); } });
    pestanas.addEventListener("keydown", (ev) => {
      const salto = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
      if (!salto) return;
      ev.preventDefault();
      const lista = visibles();
      abrirModo(lista[(lista.findIndex(([k]) => k === modo) + salto + lista.length) % lista.length][0], true);
    });

    // Explicación paso a paso: el avance va de 0 a la cantidad de pasos y se detiene al final de cada uno
    function irAlPaso(n) {
      if (n >= sim.pasos.length) return abrirModo("explorar", true);
      const previa = paso;
      const volver = previa >= 0 && n < previa;
      paso = Math.max(0, n);
      // Al volver, el movimiento retrocede. Al avanzar, sigue desde donde está.
      const previo = paso, foco = guia.contains(document.activeElement) && document.activeElement.dataset.ir;
      const desde = volver || (n === previa + 1 && avance > n - 1 && previa >= 0) ? avance : previo;
      const hasta = paso + 1, tiempo = volver ? 900 : 1600 * (hasta - desde);
      avance = desde;
      ponerGuia();
      animar(tiempo, (t) => { avance = t === 1 ? hasta : desde + (hasta - desde) * t; }, sim.vista ? undefined : SEGUIR);
      if (foco) guia.querySelector(`[data-ir="${foco === "-1" && !paso ? "1" : foco}"]`).focus({ preventScroll: true });
    }
    function ponerGuia() {
      // Los botones van antes del texto: quedan junto al gráfico y no cambian de lugar entre pasos
      guia.innerHTML = `<div class="df-navegar"><button type="button" class="df-boton" data-ir="-1"${paso ? "" : ' style="visibility:hidden"'}>Anterior</button><span class="df-sobre">Paso ${paso + 1} de ${sim.pasos.length}</span><button type="button" class="df-boton df-principal" data-ir="1">${paso === sim.pasos.length - 1 ? "Terminar" : "Siguiente"}</button></div>
        <div class="df-tramos" aria-hidden="true">${sim.pasos.map(() => "<i><b></b></i>").join("")}</div>
        <div class="df-guia-texto" aria-live="polite"><p class="df-guia-titulo">${sim.pasos[paso].titulo}</p><p class="df-guia-detalle"></p></div>
        <button type="button" class="df-discreto" data-ir="0">Repetir este paso</button>`;
    }
    guia.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-ir]");
      if (b) { irAlPaso(paso + Number(b.dataset.ir)); mostrarHoja(); }
    });

    // Retos: preguntas para anticipar el resultado y metas que se comprueban con la simulación. Se ve uno a la vez
    const respuestas = {};
    let verCaso = -1, propios = null; // el caso que se está viendo y los valores que había antes
    let actual = Math.max(0, lista.findIndex((_, i) => !(logrados[SIM] || []).includes(i)));
    const marcaLogro = '<svg class="df-logro" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="#2e7a4f"/><path d="M4.4 8.3l2.4 2.4 4.8-5" fill="none" stroke="#fff" stroke-width="1.8"/></svg>';
    function ponerRetos() {
      const hechos = logrados[SIM] || [], reto = lista[actual], hecho = hechos.includes(actual), resp = respuestas[actual];
      pestanas.querySelector('[data-modo="retos"] span').textContent = `${lista.filter((_, i) => hechos.includes(i)).length}/${lista.length}`;
      const lugares = lista.map((_, i) => `<button type="button" data-ver="${i}" aria-label="Pregunta ${i + 1}${hechos.includes(i) ? ", resuelta" : ""}"${i === actual ? ' aria-current="true"' : ""}>${hechos.includes(i) ? marcaLogro : i + 1}</button>`).join("");
      const alternativas = reto.ops ? `<div class="df-alternativas" role="group" aria-label="Respuestas">${reto.ops.map((t, j) => {
        const vista = hecho && j === reto.correcta ? "df-correcta" : resp === j ? "df-incorrecta" : "";
        return `<button type="button" class="df-boton ${vista}" data-opcion="${j}" ${hecho ? `disabled aria-describedby="${id}-porque"` : ""}>${t}</button>`;
      }).join("")}</div>` : "";
      const estadoReto = hecho ? `<p class="df-reto-nota" id="${id}-porque"><b class="df-hecho">Correcto.</b> ${reto.porque}</p>`
        : resp !== undefined ? `<p class="df-reto-nota"><b>No es correcto.</b> ${reto.pistas[resp]}</p>`
          : reto.ops ? "" : '<p class="df-reto-nota">Se responde al ajustar los controles.</p>';
      const sigue = hecho ? lista.findIndex((_, i) => !hechos.includes(i)) : -1;
      const proxima = hecho && enPagina && sigue < 0 ? conRetosPendientes(enOrden, SIM) : undefined;
      retos.innerHTML = juntar(`<div class="df-lugares" role="group" aria-label="Preguntas">${lugares}</div>${reto.caso ? '<p class="df-reto-tipo">Revisión de una conclusión</p>' : ""}<p class="df-reto-texto">${reto.texto}</p>${reto.caso ? `<button type="button" class="df-boton df-ver-caso" data-caso>${verCaso === actual ? "Volver a mis valores" : "Ver el caso en el gráfico"}</button><p class="df-sobre df-que-responder">Evaluación de la conclusión</p>` : ""}${alternativas}${estadoReto}${sigue >= 0 ? `<button type="button" class="df-boton df-principal" data-ver="${sigue}">Siguiente pregunta</button>` : hecho && proxima ? `<a class="df-boton df-principal df-otra" href="#${proxima.id}/retos"><span>Más preguntas</span>${proxima.titulo}</a>` : ""}`);
      ponerLectura();
    }
    if (lista.length) {
      ponerRetos();
      retos.addEventListener("click", (ev) => {
        const b = ev.target.closest("button");
        if (!b) return;
        if (b.dataset.caso !== undefined) {
          cortar();
          olvidar();
          if (verCaso === actual) { Object.assign(estado, propios); verCaso = -1; } else { if (verCaso < 0) propios = { ...estado }; Object.assign(estado, base.estado, lista[actual].caso); verCaso = actual; tocado = false; }
          ponerRetos();
          retos.querySelector("[data-caso]").focus({ preventScroll: true });
          pintar(AL_ELEGIR);
          return;
        }
        if (b.dataset.ver !== undefined) {
          actual = Number(b.dataset.ver);
          ponerRetos();
          retos.querySelector("[aria-current]").focus({ preventScroll: true });
          mostrarHoja();
          return;
        }
        const j = Number(b.dataset.opcion), reto = lista[actual], bien = j === reto.correcta;
        if (bien) lograr(SIM, actual); else respuestas[actual] = j;
        ponerRetos();
        if (bien) pintar();
        mostrarNota();
        aviso.textContent = bien ? `Correcto. ${sinEtiquetas(reto.porque)}` : `No es correcto. ${sinEtiquetas(reto.pistas[j])}`;
        (retos.querySelector(`[data-opcion="${j}"]:not(:disabled)`) || retos.querySelector(".df-principal") || retos.querySelector("[aria-current]")).focus({ preventScroll: true });
      });
    }
    function comprobarRetos(d) {
      if (!tocado || cuadro || paso >= 0) return;
      let nuevo = false;
      lista.forEach((r, i) => {
        if (!r.cumple || !r.cumple(estado, d) || !lograr(SIM, i)) return;
        nuevo = true;
        if (modo !== "retos") actual = i;
      });
      if (!nuevo) return;
      clearTimeout(voz);
      aviso.textContent = "Pregunta resuelta.";
      // La explicación mueve los controles hacia abajo: espera a que se suelte el que se está usando
      if (modo === "retos" && pulsado) porMostrar = true; else { ponerRetos(); mostrarNota(); }
    }
    let pulsado = false, porMostrar = false;
    caja.addEventListener("pointerdown", () => { pulsado = true; });
    for (const tipo of ["pointerup", "pointercancel"]) window.addEventListener(tipo, () => {
      pulsado = false;
      if (porMostrar) { porMostrar = false; ponerRetos(); mostrarNota(); }
    });
    const mostrarNota = () => dejarALaVista(retos.querySelector(".df-reto-nota"), retos.querySelector(".df-principal"));

    const acciones = {
      // Agrega casos poco a poco para que se vea cómo se forma el resultado
      sumar(k, cantidad, tope) {
        cortar();
        const desde = estado[k], hasta = Math.min(tope, desde + cantidad);
        if (cantidad === 1) { if (hasta === desde) return; estado[k] = hasta; if (sim.llega) acciones.llegar(); else pintar(AL_ELEGIR); return; }
        animar(900, (t) => { estado[k] = t === 1 ? hasta : Math.max(estado[k], Math.round(desde + (hasta - desde) * t * t)); }, ACUMULAR, { [k]: hasta });
      },
      // Un caso nuevo recorre el gráfico hasta su lugar. sim.cae es el avance de esa llegada, de 0 a 1
      llegar() { animar(sim.llega, (t) => { sim.cae = t; }, ACUMULAR); },
      // Reemplaza todos los casos a la vista por otros, en un solo movimiento
      pasar(k, cantidad, tope) { cortar(); estado[k] = Math.min(tope, estado[k] + cantidad); pintar({ ms: 600 }); },
      llevar(destino) {
        cortar();
        const desde = { ...estado }, fijos = Object.fromEntries(Object.entries(destino).filter(([k]) => !(sim.vista || []).includes(k)));
        // El giro toma el camino más corto
        if ("giro" in destino) desde.giro += 360 * Math.round((destino.giro - desde.giro) / 360);
        animar(800, (t) => { for (const k in destino) estado[k] = t === 1 ? destino[k] : desde[k] + (destino[k] - desde[k]) * suave(t); }, undefined, fijos);
      },
    };

    const piezas = base.controles.map((c, i) => {
      const cid = `${id}-c${i}`;
      if (c.tipo === "rango") {
        const el = crear("div", "df-campo", `<label for="${cid}">${c.nombre}</label><output for="${cid}"></output><input type="range" id="${cid}"${c.completo ? ` aria-label="${c.completo}"` : ""}>`);
        const [, salida, entrada] = el.children;
        entrada.addEventListener("input", () => cambiar(c.k, Number(entrada.value), AL_MOVER));
        let puesto = "";
        return { c, el, poner() {
          const nuevo = [estado[c.k], valor(c.min), valor(c.max)].join();
          if (nuevo === puesto && !c.fmt) return;
          puesto = nuevo;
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
        const rotulo = crear("div", "df-rotulo", `<span class="df-nombre">${c.nombre}</span>`);
        if (c.reiniciar) {
          const b = crear("button", "df-discreto", c.reiniciar[0]);
          reversible(b, () => { tocado = true; c.reiniciar[1](estado); });
          rotulo.append(b);
        }
        el.append(rotulo);
        el.setAttribute("role", "group");
        el.setAttribute("aria-label", c.nombre);
      }
      const fila = crear("div", c.reiniciar ? "df-botones df-sumar" : "df-botones df-anchos");
      for (const [i, [t, hacer, completo]] of c.ops.entries()) {
        const b = crear("button", `df-boton${c.principal === i ? " df-principal" : ""}`, c.reiniciar ? `+${t}` : t);
        b.type = "button";
        if (completo) { b.setAttribute("aria-label", completo); if (!c.reiniciar) b.title = completo; }
        b.addEventListener("click", () => {
          olvidar();
          tocado = true;
          cortar();
          if (hacer.length < 2) { hacer(estado); pintar(AL_ELEGIR); } else hacer(estado, acciones);
        });
        fila.append(b);
      }
      el.append(fila);
      return { c, el, poner() {} };
    });
    let seccion;
    const secciones = [];
    for (const p of piezas) {
      if (!seccion || p.c.grupo) {
        seccion = crear("div", "df-seccion", typeof p.c.grupo === "string" ? `<p class="df-sobre">${p.c.grupo}</p>` : "");
        mandos.append(seccion);
        secciones.push(seccion);
      }
      seccion.append(p.el);
    }
    // En la página de la Datáfora, dos ejemplos llevan a resultados que conviene comparar.
    const ejemplos = JSON.parse(caja.dataset.ejemplos || "[]").map(([nombre, consulta]) => {
      const boton = crear("button", "df-ejemplo", nombre), valores = leerValores(base, consulta), claves = Object.keys(valores).filter((k) => k !== "semilla");
      boton.type = "button";
      boton.addEventListener("click", () => { olvidar(); tocado = true; cortar(); Object.assign(estado, valores); pintar(AL_ELEGIR); });
      return { boton, poner() { boton.setAttribute("aria-pressed", String(claves.every((k) => estado[k] === valores[k]))); } };
    });
    if (ejemplos.length) {
      const bloque = crear("div", "df-ejemplos", `<p class="df-sobre" id="${id}-ejemplos">Ejemplos</p>`);
      bloque.setAttribute("role", "group");
      bloque.setAttribute("aria-labelledby", `${id}-ejemplos`);
      bloque.append(...ejemplos.map((x) => x.boton));
      mandos.prepend(bloque);
    }
    const inicial = crear("button", "df-discreto", "Restablecer valores");
    reversible(inicial, () => { tocado = false; Object.assign(estado, base.estado); });
    const enlazar = crear("button", "df-discreto", "Copiar enlace"), final = crear("div", "df-final");
    enlazar.type = "button";
    enlazar.title = "El enlace abre el gráfico con los valores elegidos";
    enlazar.addEventListener("click", async () => {
      const pagina = enPagina ? location.href.split("#")[0] : new URL("datafora.html", location.href).href, enlace = `${pagina}#${SIM}${escribirValores(base, estado)}`;
      try { await navigator.clipboard.writeText(enlace); } catch {
        // Sin permiso para el portapapeles, se copia desde un campo de texto
        const campo = crear("textarea", "df-oculto");
        campo.value = enlace;
        mandos.append(campo);
        campo.select();
        document.execCommand("copy");
        campo.remove();
        enlazar.focus({ preventScroll: true });
      }
      enlazar.textContent = "Enlace copiado";
      setTimeout(() => { enlazar.textContent = "Copiar enlace"; }, 2000);
    });
    const guardarEste = crear("button", "df-discreto", "Guardar para comparar");
    guardarEste.type = "button";
    guardarEste.title = "El resultado queda debajo y se compara con los valores que se elijan después";
    guardarEste.addEventListener("click", () => {
      cortar();
      guardadoAntes = { estado: { ...estado } };
      pintar();
      aviso.textContent = "Resultado guardado. Al cambiar un valor se compara con el nuevo.";
      if (llena()) requestAnimationFrame(() => dejarALaVista(comparar));
      else if (comparar.getBoundingClientRect().top > window.innerHeight - 60) {
        guardarEste.textContent = "Guardado debajo";
        setTimeout(() => { guardarEste.textContent = "Guardar para comparar"; }, 2000);
      }
    });
    // En la página de la Datáfora, guardar y copiar el enlace están en el menú "Más opciones"
    final.append(...(enPagina ? [] : [guardarEste, enlazar]), inicial);
    mandos.append(final);

    // Un resultado guardado se compara con el actual: los controles que cambiaron, las cifras y el gráfico a la misma escala
    let guardadoAntes = null;
    const comparar = crear("section", "df-comparar");
    comparar.hidden = true;
    comparar.setAttribute("aria-label", "Comparación con el resultado guardado");
    cuerpo.after(comparar);
    comparar.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-comparar]");
      if (!b) return;
      cortar();
      olvidar();
      if (b.dataset.comparar === "quitar") { guardadoAntes = null; pintar(); (guardarEste.isConnected && guardarEste.offsetParent ? guardarEste : pestanas.querySelector("[aria-selected=true]")).focus({ preventScroll: true }); return; }
      // Intercambia los dos resultados
      const actual = { ...estado };
      Object.assign(estado, guardadoAntes.estado);
      guardadoAntes = { estado: actual };
      pintar(AL_ELEGIR);
      comparar.querySelector('[data-comparar="cambiar"]').focus({ preventScroll: true });
    });
    // El valor de un control como se lee en pantalla
    function leido(c, e) {
      if (c.si && !c.si(e)) return "No aplica";
      if (c.tipo === "interruptor") return e[c.k] ? "Sí" : "No";
      const ops = c.tipo === "lista" ? c.grupos.flatMap(([, o]) => o) : c.ops;
      return ops ? (ops.find(([v]) => v === e[c.k]) || ["", ""])[1] : c.fmt ? c.fmt(e[c.k], e) : num(e[c.k]);
    }
    function ponerComparacion(actuales) {
      // Con la ventana completa, la comparación sigue a los controles y el gráfico guardado toma el ancho del panel
      if (llena() !== (comparar.parentNode === hoja)) { if (llena()) mandos.after(comparar); else cuerpo.after(comparar); }
      const g = guardadoAntes, libre = modo === "explorar" || (modo === "retos" && !enRevision() && !porResponder());
      comparar.hidden = !g || !libre;
      if (comparar.hidden) return;
      // Se calcula con una copia para no perder los casos que la simulación tiene en memoria
      const medio = llena() ? Math.max(ANCHO_MINIMO, hoja.clientWidth - 8) : ancho;
      if (g.ancho !== medio) {
        const otra = Object.create(base);
        otra.compacto = medio < 480;
        const d = otra.calcular(g.estado), { alto, svg } = otra.dibujar(g.estado, d, medio);
        g.ancho = medio;
        g.cifras = otra.cifras(g.estado, d);
        g.dibujo = `<svg viewBox="0 0 ${medio} ${alto}" role="img" aria-label="Gráfico guardado. ${sinEtiquetas(otra.lectura(g.estado, d)).replaceAll('"', "&quot;")}">${dentro(svg, medio).replaceAll("df-recorte", `${id}-guardado`)}</svg>`;
      }
      const cambios = base.controles.filter((c) => c.k && leido(c, g.estado) !== leido(c, estado)).map((c) => [c.completo || c.nombre, leido(c, g.estado), leido(c, estado)]);
      const antes = new Map(g.cifras.map(([n, v]) => [n, v])), ahora = new Map(actuales.map(([n, v]) => [n, v]));
      const resultados = [...new Set([...antes.keys(), ...ahora.keys()])].map((n) => [n, antes.get(n) ?? "\u2013", ahora.get(n) ?? "\u2013"]);
      const filas = (titulo, lista) => (lista.length ? `<tbody><tr><th colspan="3" scope="colgroup">${titulo}</th></tr>${lista.map(([n, a, b]) => `<tr${a === b ? "" : ' class="df-distinto"'}><th scope="row">${n}</th>${[a, b].map((v) => `<td${sinEtiquetas(v).length < 14 ? ' class="df-corto"' : ""}>${v}</td>`).join("")}</tr>`).join("")}</tbody>` : "");
      const foco = document.activeElement?.dataset?.comparar;
      comparar.innerHTML = `<div class="df-comparar-cabeza"><p class="df-guia-titulo">Comparación</p><button type="button" class="df-discreto" data-comparar="cambiar">Intercambiar</button><button type="button" class="df-discreto" data-comparar="quitar">Quitar</button></div>
        <div class="df-comparar-cuerpo"><div class="df-comparar-grafico"><p class="df-sobre">Gráfico guardado</p><div class="df-vista">${g.dibujo}</div></div>
        <table><thead><tr><td></td><th scope="col">Guardado</th><th scope="col">Actual</th></tr></thead>${filas("Valores que cambiaron", cambios)}${filas("Resultados", resultados)}</table></div>`;
      if (foco) comparar.querySelector(`[data-comparar="${foco}"]`)?.focus({ preventScroll: true });
    }

    // Dibujo
    // En pantallas muy angostas se dibuja con el ancho mínimo y se reduce todo a la vez, para que los rótulos quepan
    const ANCHO_MINIMO = base.anchoMinimo || 284;
    // Desde este ancho el gráfico se amplía entero, con sus textos, en lugar de estirarse
    const ANCHO_MAXIMO = 820;
    // Con la ventana completa, el ancho del dibujo sale del alto disponible: así llena su lugar en las dos direcciones
    const ANCHO_LLENO = 1000;
    let ancho = 0, reduccion = 1, medida = "", rotulos = "", detalle = "", altoDibujo = 0;
    const dibujo = lienzo(svg);
    // En el celular, el gráfico queda a la vista mientras se mueven los controles, si deja lugar para ellos
    let altoVentana = window.innerHeight, anchoVentana = window.innerWidth;
    function fijar() {
      // La barra del navegador cambia la altura al desplazarse: solo se vuelve a medir si cambia el ancho
      if (window.innerWidth !== anchoVentana) { altoVentana = window.innerHeight; anchoVentana = window.innerWidth; }
      caja.classList.toggle("df-fija", anchoVentana < 768 && vista.offsetHeight <= 0.68 * altoVentana);
    }
    function medir() {
      if (llena()) {
        const w = marco.clientWidth, h = marco.clientHeight;
        if (!w || !h) return false;
        if (!altoDibujo) { const otra = Object.create(base); altoDibujo = otra.dibujar(estado, otra.calcular(estado), ANCHO_MAXIMO).alto; }
        const nuevo = Math.round(Math.max(ANCHO_MINIMO, Math.min(ANCHO_LLENO, w / Math.min(1.5, h / altoDibujo)))), escala = Math.min(w / nuevo, h / altoDibujo);
        if (nuevo === ancho && Math.abs(escala - reduccion) < 0.001) return false;
        ancho = nuevo;
        reduccion = escala;
        return true;
      }
      const real = Math.floor(marco.getBoundingClientRect().width), nuevo = real && Math.max(ANCHO_MINIMO, real > ANCHO_MAXIMO ? Math.max(ANCHO_MAXIMO, Math.round(real / 1.4)) : real);
      if (!real || (nuevo === ancho && real / nuevo === reduccion)) return false;
      ancho = nuevo;
      reduccion = real / nuevo;
      return true;
    }
    function ponerCifras(lista) {
      const nuevos = lista.map(([n, , color]) => n + color).join();
      if (nuevos !== rotulos) {
        rotulos = nuevos;
        // Un símbolo no queda solo en la última línea del rótulo: "Valor p", "Estadístico F"
        cifras.innerHTML = lista.map(([n, , color]) => [n.replace(/ (?=(<i>)?[^\s<]{1,3}(<\/i>)?$)/, "\u00a0"), color]).map(([n, color]) =>
          // El color no se separa de la primera palabra
          `<div><dt>${color ? n.replace(/^[^ <]*/, (t) => `<span class="df-junto"><b class="df-color" style="background:${color}"></b>${t}</span>`) : n}</dt><dd></dd></div>`).join("");
      }
      lista.forEach(([, v], i) => {
        const dd = cifras.children[i].lastChild;
        if (dd.dato === v) return;
        dd.dato = v;
        escribir(dd, v);
        // Mientras algo se mueve, una cifra que se acorta no desplaza a las demás
        if (!cuadro) { dd.largo = 0; dd.style.minWidth = ""; } else if (dd.textContent.length > (dd.largo || 0)) { dd.largo = dd.textContent.length; dd.style.minWidth = `${0.52 * dd.largo}em`; }
      });
    }
    function pintar(como = {}, ajustado = false) {
      if (!ancho) return;
      if (llena() && altoDibujo) {
        // Un control puede cambiar el alto del dibujo: la escala se ajusta para que siga completo
        const w = marco.clientWidth, h = marco.clientHeight;
        if (w && h) reduccion = Math.min(w / ancho, h / altoDibujo);
      }
      sim.fluye = cuadro !== 0 && !(sim.cae < 1);
      sim.compacto = ancho < 480;
      const guiado = paso >= 0, e = guiado && sim.preparar ? sim.preparar(estado, avance) : estado;
      const d = sim.calcular(e), { alto, svg: piezasSvg } = sim.dibujar(e, d, ancho, guiado ? avance : undefined);
      if (guiado) {
        guia.querySelectorAll(".df-tramos b").forEach((b, i) => { b.style.transform = `scaleX(${Math.max(0, Math.min(1, avance - i))})`; });
        const t = sim.pasos[paso].texto;
        const nuevo = cuadro ? "" : juntar(typeof t === "function" ? t(e, d) : t), lugar = guia.querySelector(".df-guia-detalle");
        if (nuevo !== detalle || !lugar.innerHTML) lugar.innerHTML = detalle = nuevo;
      }
      if (alto !== altoDibujo) {
        altoDibujo = alto;
        if (llena() && marco.clientHeight) {
          // Al terminar el movimiento también se ajusta el ancho, una sola vez: en algunos gráficos el alto depende del ancho
          if (!cuadro && !ajustado && medir()) { pintar(como, true); return; }
          reduccion = Math.min(marco.clientWidth / ancho, marco.clientHeight / alto);
        }
      }
      const nueva = `0 0 ${ancho} ${alto}`;
      if (medida !== nueva + reduccion) {
        medida = nueva + reduccion;
        svg.setAttribute("viewBox", nueva);
        svg.style.width = llena() ? `${ancho * reduccion}px` : "";
        svg.style.height = `${alto * reduccion}px`;
        // Un dibujo reducido compensa parte del tamaño de su letra
        svg.style.setProperty("--df-letra", `${Math.min(15, Math.max(13, 11.6 / reduccion)).toFixed(1)}px`);
      }
      dibujo.pintar(dentro(piezasSvg, ancho).replaceAll("df-recorte", `${id}-recorte`), quieto.matches ? {} : como);
      caja.classList.toggle("df-moviendo", cuadro !== 0);
      ponerCifras(sim.cifras(e, d));
      inicial.hidden = !(deshacer && deshacer.boton === inicial) && !Object.keys(base.estado).some((k) => estado[k] !== base.estado[k]);
      for (const p of piezas) { p.el.hidden = Boolean(p.c.si && !p.c.si(estado)); if (!p.el.hidden) p.poner(); }
      // Un grupo sin controles a la vista tampoco muestra su título
      for (const s of secciones) s.hidden = ![...s.children].some((h) => !h.hidden && !h.classList.contains("df-sobre"));
      ejemplos.forEach((x) => x.poner());
      clearTimeout(voz);
      // El texto y el código se escriben cuando el movimiento termina
      if (cuadro) return;
      fijar();
      const frase = sim.lectura(e, d), ayuda = sim.nota && !guiado ? sim.nota(estado) : "";
      lectura.innerHTML = juntar(frase);
      reunirTerminos(frase, ...sim.cifras(e, d).map(([n]) => n));
      if (typeof sim.leyenda === "function") leyenda.innerHTML = listar(e);
      nota.textContent = ayuda;
      nota.hidden = !ayuda;
      apoyo.hidden = !sim.leyenda && !ayuda;
      const codigoR = window.Datafora.conPaquetes(sim.codigo(e, d)), tabla = (codigoR.match(/"datos\/([\w-]+\.csv)"/) || [])[1];
      if (pre.textContent !== codigoR) {
        // Con más o menos líneas, el código puede cambiar de lugar
        const cambia = pre.textContent.split("\n").length !== codigoR.split("\n").length;
        pre.innerHTML = enLineas(window.Datafora.colorR(codigoR.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")));
        if (cambia) requestAnimationFrame(acomodar);
      }
      // Lo que hace falta saber al ejecutar el código: de dónde sale la tabla y si el resultado cambia
      const alAzar = /\b(rnorm|runif|rexp|rbinom|rhyper|sample|slice_sample|replicate)\(/.test(codigoR.replace(/scale\(\w+\([^)]*\)\)/g, ""));
      const clave = `${tabla || ""} ${alAzar}`;
      archivo.hidden = !tabla && !alAzar;
      if (archivo.dataset.base !== clave) {
        archivo.dataset.base = clave;
        archivo.innerHTML = (tabla ? `<a class="df-boton" href="https://github.com/gonzaloalmendariz/rparaelanalisisdedatos/blob/main/datos/${tabla}" target="_blank" rel="noopener">Obtener ${tabla}</a><span>El archivo se guarda en la carpeta <code>datos</code> del proyecto.</span>` : "") +
          (alAzar ? "<span>El código usa valores al azar y su resultado cambia en cada ejecución. Con <code>set.seed(123)</code> en la primera línea, se repite.</span>" : "");
      }
      comprobarRetos(d);
      ponerComparacion(sim.cifras(e, d));
      svg.setAttribute("aria-label", `${lectura.hidden && modo === "retos" ? (enRevision() ? "Gráfico del caso que se revisa" : "Gráfico interactivo") : "Gráfico"}. ${ejesDe(piezasSvg)}${lectura.hidden && modo === "retos" ? "" : lectura.textContent}`.trim());
      if (enPagina && !guiado) {
        clearTimeout(guardar);
        guardar = setTimeout(() => { try { sessionStorage.setItem(guardado, JSON.stringify(estado)); } catch { /* sin almacenamiento */ } }, 250);
      }
      // Los lectores de pantalla anuncian el resultado cuando el control se detiene
      voz = setTimeout(() => { if (!guiado && !lectura.hidden && caja.contains(document.activeElement)) aviso.textContent = lectura.textContent; }, 700);
    }

    // Arrastre dentro del gráfico. Cada arrastre tiene también un control.
    if (sim.arrastre) {
      let activo = false, ultimo = null, pedido = 0, rastro = [];
      const lugar = (ev) => { const r = svg.getBoundingClientRect(); return [(ev.clientX - r.left) / reduccion, (ev.clientY - r.top) / reduccion]; };
      const puede = (ev) => { if (paso >= 0) return false; const guardado = sim.g && sim.g.cual, si = sim.arrastre.empieza(estado, sim.g, ...lugar(ev)); if (sim.g && !si) sim.g.cual = guardado; return si; };
      svg.addEventListener("pointerdown", (ev) => {
        if (!puede(ev)) return;
        cortar(); olvidar(); tocado = true; activo = true; rastro = []; svg.setPointerCapture(ev.pointerId); svg.classList.add("df-arrastrando"); ev.preventDefault();
      });
      // Se dibuja una vez por cuadro, con la última posición del puntero
      const seguir = () => {
        cancelAnimationFrame(pedido);
        pedido = 0;
        if (!ultimo) return;
        const antes = sim.g;
        sim.arrastre.mueve(estado, sim.g, ...ultimo);
        ultimo = null;
        pintar(sim.arrastre.libre ? undefined : AL_ARRASTRAR);
        // El dibujo nuevo conserva qué punto se está moviendo
        if (sim.g) { sim.g.cual = antes.cual; sim.g.fijo = antes.fijo; }
      };
      svg.addEventListener("pointermove", (ev) => {
        if (!activo) { svg.style.cursor = puede(ev) ? "grab" : ""; return; }
        ultimo = lugar(ev);
        rastro = [...rastro.filter((r) => ev.timeStamp - r[0] < 90), [ev.timeStamp, ...ultimo]];
        if (!pedido) pedido = requestAnimationFrame(seguir);
      });
      const soltar = (ev) => {
        if (!activo) return;
        seguir();
        activo = false;
        svg.classList.remove("df-arrastrando");
        // Al soltarlo en movimiento, el gráfico en 3D gira un poco más y se detiene
        const [a, b] = [rastro[0], rastro[rastro.length - 1]];
        if (!sim.arrastre.impulso || quieto.matches || ev.type !== "pointerup" || !a || b[0] - a[0] < 16 || ev.timeStamp - b[0] > 60) return;
        const mover = sim.arrastre.impulso(estado, (b[1] - a[1]) / (b[0] - a[0]), (b[2] - a[2]) / (b[0] - a[0]));
        if (mover) animar(900, mover);
      };
      svg.addEventListener("pointerup", soltar);
      svg.addEventListener("pointercancel", soltar);
      // Con el dedo, la página no se desplaza solo si se toca un punto que se arrastra
      svg.addEventListener("touchstart", (ev) => { if (!sim.arrastre.libre && (activo || puede(ev.touches[0]))) ev.preventDefault(); }, { passive: false });
    }

    new ResizeObserver(() => { if (medir()) pintar(); }).observe(marco);
    acomodar();
    medir();
    abrirModo(visibles().some(([k]) => k === caja.dataset.modo) ? caja.dataset.modo : "explorar");
    // Si quedan controles por debajo, el borde del panel se desvanece
    const hayMas = () => hoja.classList.toggle("df-hay-mas", llena() && hoja.scrollHeight - hoja.clientHeight - hoja.scrollTop > 8);
    hoja.addEventListener("scroll", hayMas, { passive: true });
    const cambiaHoja = new ResizeObserver(hayMas);
    for (const el of [hoja, ...hoja.children, comparar]) cambiaHoja.observe(el);
    // Al pasar de una composición a la otra, por ejemplo al girar la tableta
    amplia.addEventListener("change", () => {
      if (!enPagina) return;
      cortar();
      ancho = 0;
      medida = "";
      lectura.style.removeProperty("--df-alto-lectura");
      if (modo === "codigo" && !llena()) abrirModo("explorar");
      acomodar();
      if (medir()) pintar();
    });
    const menu = { terminos: () => !botonTerminos.hidden && [botonTerminos], guardar: () => [guardarEste, () => { if (modo !== "explorar") abrirModo("explorar"); }], enlazar: () => [enlazar] };
    caja.datafora = { menu, estado, pintar, sim, abrirModo, mostrarHoja, direccion: direccionActual,
      llevarA(consulta) { cortar(); olvidar(); abrirModo("explorar"); Object.assign(estado, leerValores(base, consulta)); pintar(AL_ELEGIR); } };
  }

  // Al imprimir, los controles no salen: sus valores, el texto del paso o el reto pasan a un bloque que solo se ve en papel
  function valoresElegidos(caja) {
    const guia = caja.querySelector(".df-guia");
    if (guia && !guia.hidden) return `<b>${guia.querySelector(".df-guia-titulo").innerHTML}.</b> ${guia.querySelector(".df-guia-detalle").innerHTML}`;
    const retos = caja.querySelector(".df-retos");
    const reto = retos && !retos.hidden ? `<div><b>Pregunta ${retos.querySelector("[aria-current]").textContent}.</b> ${retos.querySelector(".df-reto-texto").innerHTML}</div>` +
      [...retos.querySelectorAll("[data-opcion]")].map((b, i) => `<div>${"abcd"[i]}) ${b.innerHTML}</div>`).join("") : "";
    const campos = (seccion) => [...seccion.querySelectorAll(".df-campo")].filter((c) => !c.closest("[hidden]")).map((c) => {
      const casilla = c.querySelector("input[type=checkbox]");
      if (casilla) return `${c.querySelector("label").textContent.trim()}: ${casilla.checked ? "sí" : "no"}.`;
      const elegida = c.querySelector("select")?.selectedOptions[0].textContent ?? (c.querySelector("input:checked + span") || c.querySelector("output"))?.innerHTML;
      return elegida ? `${c.querySelector("legend, label").innerHTML}: ${elegida}.` : "";
    }).filter(Boolean).join(" ");
    return reto + [...caja.querySelectorAll(".df-mandos:not([hidden]) .df-seccion")].map((seccion) => {
      const valores = campos(seccion), grupo = seccion.querySelector(".df-sobre");
      return valores && grupo ? `<b>${grupo.innerHTML}.</b> ${valores}` : valores;
    }).filter(Boolean).join(" ");
  }
  window.addEventListener("beforeprint", () => document.querySelectorAll(".datafora").forEach((caja) => {
    const lectura = caja.querySelector(".df-lectura");
    if (!lectura) return;
    const papel = caja.querySelector(".df-papel") || lectura.parentNode.insertBefore(crear("div", "df-papel"), lectura);
    papel.innerHTML = valoresElegidos(caja);
  }));

  // Página de la Datáfora: una portada y una simulación a la vez, cada una con su dirección -------------------
  // Miniatura: el mismo gráfico de la simulación, sin sus textos
  // Parte del gráfico que se ve en la portada: x, y, ancho y alto. Sin recorte sale desde arriba
  const RECORTES = {
    muestreo: [30, 14, 400, 286], medicion: [60, 34, 330, 136], "tipos-variables": [0, 4, 460, 250], "no-respuesta": [2, 34, 440, 218], "asignacion-azar": [0, 4, 460, 236], "operaciones-vectores": [0, 14, 460, 214], "seleccion-vectores": [0, 14, 460, 240], "union-tablas": [0, 18, 460, 200], "verbos-dplyr": [0, 0, 460, 250], "datos-faltantes": [35, 50, 420, 235],
    "capas-ggplot": [0, 160, 440, 260], "eleccion-grafico": [0, 50, 440, 262], "barras-dos-variables": [36, 20, 420, 262], "centro-dispersion": [5, 30, 440, 245], "division-n-1": [10, 24, 440, 330], percentiles: [6, 62, 448, 232], histograma: [30, 40, 420, 305], desigualdad: [-17, 146, 280, 168], "forma-distribucion": [95, 26, 255, 140], "graficos-escalas": [22, 62, 425, 190],
    "tablas-contingencia": [62, 32, 350, 136], correlacion: [25, 20, 435, 235], "cambio-porcentual": [0, 0, 420, 215], "valor-z": [0, 16, 440, 250], "grupos-personas": [30, 24, 425, 226], "grandes-numeros": [0, 18, 460, 187], "probabilidad-condicional": [0, 22, 460, 228],
    distribuciones: [45, 45, 412, 242], normal: [10, 40, 440, 240], "limite-central": [10, 25, 440, 345], "intervalos-confianza": [105, 28, 290, 170],
    "valor-p": [10, 36, 440, 232], "tipos-error": [10, 22, 440, 284], "distribucion-t": [40, 20, 400, 300], "intervalo-prueba": [40, 28, 400, 236], "intervalo-proporcion": [0, 190, 460, 200], "revision-repetida": [30, 60, 430, 210], "tamano-muestra": [45, 22, 410, 200], normalidad: [30, 24, 430, 190], "funciones-probabilidad": [40, 26, 420, 176], "comparar-medias": [90, 16, 290, 162], varianzas: [50, 18, 400, 256],
    "comparar-proporciones": [5, 26, 445, 200], "muestras-relacionadas": [10, 30, 440, 305], anova: [85, 12, 300, 268], "comparaciones-multiples": [130, 10, 325, 208],
    rangos: [15, 32, 440, 145], "efecto-estudios": [40, 50, 390, 230], "regresion-media": [36, 20, 400, 236], "chi-cuadrado": [0, 16, 460, 190], "prueba-fisher": [40, 164, 370, 180], bootstrap: [15, 125, 430, 250], permutacion: [90, 238, 300, 132],
    determinacion: [0, 44, 460, 220], "recta-regresion": [20, 45, 440, 230], "correlacion-pendiente": [50, 45, 405, 245], "regresion-poisson": [30, 30, 430, 250], "regresion-logistica": [34, 34, 426, 236], "regresion-polinomica": [30, 28, 430, 210], "pendiente-muestras": [20, 28, 440, 196], "valores-influyentes": [20, 28, 430, 272], residuos: [150, 212, 310, 118],
    prediccion: [28, 100, 425, 228], "plano-regresion": [80, 40, 315, 262], multicolinealidad: [20, 22, 440, 190], "variables-control": [0, 0, 460, 272],
    "variables-categoricas": [60, 18, 230, 176], "grafico-coeficientes": [0, 14, 330, 246], interaccion: [20, 22, 440, 192], "observaciones-agrupadas": [28, 36, 432, 190],
  };
  function miniatura(id) {
    const sim = Object.create(SIMS[id]), e = { ...sim.estado, ...(sim.miniatura || {}) };
    const { alto, svg } = sim.dibujar(e, sim.calcular(e), 460), clave = `dfm-${id}`;
    // El segundo <svg> corta lo que queda fuera del recorte cuando la tarjeta tiene otra proporción
    const [x, y, w, h] = RECORTES[id] || [0, 0, 460, Math.min(alto, 290)], vista = `viewBox="${x} ${y} ${w} ${h}"`;
    return `<svg ${vista} aria-hidden="true"><svg x="${x}" y="${y}" width="${w}" height="${h}" ${vista}>${svg.replaceAll("df-recorte", clave)}</svg></svg>`;
  }
  // Otros nombres con que se puede buscar cada simulación, incluidas sus funciones de R
  const ALIAS = {
    muestreo: "muestra aleatoria simple estratificado conglomerados conveniencia sistemático sesgo encuesta población",
    "tipos-variables": "variable numérica categórica continua discreta nominal ordinal binaria dicotómica factor códigos media mediana moda nivel de medición escala Stevens",
    medicion: "confiabilidad validez fiabilidad sesgo error de medición operacionalización indicador cuestionario pregunta escala likert encuesta",
    "no-respuesta": "ponderador ponderación peso factor de expansión posestratificación raking sesgo de no respuesta tasa de respuesta encuesta muestra weighted.mean calibración ponderar pesos",
    "asignacion-azar": "experimento causa causalidad confusora observacional aleatorización sesgo de selección evaluación de impacto tratamiento control variable de confusión confusora",
    "operaciones-vectores": "suma multiplicación vectorizado reciclaje longitud sum mean max TRUE FALSE lógico conteo R básico operación",
    "seleccion-vectores": "corchetes índice posición filtrar condición operadores comparación lógicos y o & | NA which TRUE FALSE R básico",
    "union-tablas": "left_join inner_join full_join anti_join join merge cruzar bases llave clave NA duplicados relationship many-to-many dplyr",
    "verbos-dplyr": "filter mutate summarise group_by select arrange tidyverse tabla filas columnas filtrar ordenar agrupar resumir seleccionar crear variables función",
    "datos-faltantes": "NA imputación valores perdidos no respuesta sesgo is.na drop_na datos ausentes datos perdidos valores perdidos eliminar imputar",
    "division-n-1": "var sd varianza desviación estándar muestral corrección de Bessel grados de libertad sesgo estimador insesgado n menos 1 calculada",
    percentiles: "cuartiles deciles mediana boxplot diagrama de caja bigotes rango intercuartílico IQR quantile atípicos posición",
    "capas-ggplot": "ggplot geom aes estética geometría facet facetas scale labs theme tema capas gramática de los gráficos visualización geom_smooth",
    "barras-dos-variables": "gráfico de barras apiladas agrupadas geom_bar position stack dodge fill variables categóricas proporción porcentaje fct_relevel",
    "eleccion-grafico": "tipos de gráficos geom_bar geom_col geom_histogram geom_line geom_boxplot geom_point barras líneas cajas dispersión cuál usar ggplot visualización",
    "centro-dispersion": "promedio varianza desviación típica atípico outlier mean median sd resumen rango",
    desigualdad: "gini lorenz concentración ingresos pobreza riqueza reparto distribución del ingreso índice",
    "forma-distribucion": "skewness kurtosis sesgo apuntamiento colas leptocúrtica platicúrtica mesocúrtica dlookr medidas de forma aportan",
    histograma: "boxplot caja y bigotes cuartiles mediana asimetría intervalos geom_histogram geom_boxplot",
    "tablas-contingencia": "tabla cruzada doble entrada bivariado categóricas frecuencias relativas prop.table margin table count porcentajes condicional",
    "graficos-escalas": "eje cortado barras torta pastel circular puntos visualización geom_col ggplot",
    correlacion: "Pearson dispersión atípico relación asociación cor scatterplot covarianza",
    "cambio-porcentual": "puntos porcentuales aumento disminución variación relativa porcentaje tasa titular",
    "valor-z": "puntaje z estandarizar tipificar scale comparar notas posición percentil",
    "grupos-personas": "falacia ecológica paradoja de Simpson agregados nivel de análisis distritos regiones multinivel datos agrupados ocultan",
    "grandes-numeros": "dado azar probabilidad proporción frecuencia equilibrado trucado",
    "probabilidad-condicional": "Bayes teorema tasa base prevalencia sensibilidad especificidad falso positivo focalización independencia prop.table pobreza hogares divididos grupos",
    distribuciones: "binomial Poisson geométrica uniforme exponencial normal t chi-cuadrado F densidad dbinom pnorm",
    normal: "campana Gauss puntaje z estandarizar percentil pnorm qnorm curva normal campana de gauss",
    "limite-central": "TLC distribución muestral error estándar media promedio muestras",
    "intervalos-confianza": "IC margen de error nivel de confianza cobertura estándar muestras",
    "valor-p": "p-valor p-value significancia hipótesis nula contraste prueba significativo estadísticamente prueba de hipótesis test de hipótesis contraste",
    "distribucion-t": "Student qt pt dt qnorm grados de libertad df valor crítico colas muestra pequeña cobertura intervalo de confianza media error estándar",
    "intervalo-prueba": "t.test prueba t una muestra media intervalo contraste significancia zona de rechazo valor crítico prueba de hipótesis test de hipótesis contraste",
    "tipos-error": "error tipo I II falso positivo negativo potencia poder alfa beta prueba de hipótesis test de hipótesis error tipo 1 error tipo 2 nivel significancia",
    "intervalo-proporcion": "porcentaje prop.test Wilson Wald binomial cobertura muestra pequeña proporción cercana a cero intervalo de confianza encuesta error estándar",
    "revision-repetida": "detener estudio antes de tiempo revisiones intermedias optional stopping p hacking error tipo I falso positivo valor p participantes secuencial error tipo 1",
    "tamano-muestra": "cuántas personas encuestar cálculo muestral margen de error muestreo no respuesta efecto de diseño deff poder power.prop.test tasa de respuesta población finita encuesta",
    "funciones-probabilidad": "dnorm pnorm qnorm rnorm densidad probabilidad acumulada función de distribución cuantil percentil área bajo la curva números aleatorios",
    normalidad: "Shapiro-Wilk shapiro.test supuestos prueba t distribución normal asimetría no paramétrica Wilcoxon wilcox.test tamaño de muestra cobertura",
    "comparar-medias": "prueba t Student Welch t.test dos grupos independientes tamaño del efecto d de Cohen poder replicación repetir estudio power.t.test prueba de hipótesis",
    "regresion-media": "regresión hacia la media Galton pretest postest antes y después grupo de control grupo de comparación efecto placebo puntajes extremos evaluación de programas",
    "efecto-estudios": "exageración sesgo de publicación replicación réplica poder estadístico estudios pequeños significativos d de Cohen magnitud",
    varianzas: "homogeneidad homocedasticidad Levene leveneTest var.equal t.test supuestos error tipo I Student",
    "comparar-proporciones": "porcentajes prueba z prop.test puntos porcentuales diferencia prueba de hipótesis",
    "muestras-relacionadas": "pareadas apareadas dependientes prueba t antes después t.test paired",
    anova: "análisis de varianza F aov tres grupos o más variación ellos",
    "comparaciones-multiples": "Tukey Bonferroni post hoc pares ajuste TukeyHSD error tipo 1",
    rangos: "no paramétrica Mann-Whitney Wilcoxon wilcox.test atípico extremo Kruskal rangos",
    "prueba-fisher": "fisher.test exacta hipergeométrica tabla 2x2 conteos pequeños no paramétrica corrección por continuidad Yates alternativa hay",
    "chi-cuadrado": "Cramér tamaño del efecto ji cuadrado tabla de contingencia categóricas independencia chisq.test V de Cramer conteos observados esperados",
    bootstrap: "remuestreo reemplazo intervalo remuestrea",
    permutacion: "aleatorización remuestreo etiquetas valor p repartidas azar",
    "recta-regresion": "regresión lineal simple mínimos cuadrados intercepto residuos lm geom_smooth suma",
    "pendiente-muestras": "error estándar coeficiente intervalo de confianza confint valor p t beta distribución muestral significancia summary Std. Error regresión lineal",
    determinacion: "R2 r cuadrado ajustado r.squared adj.r.squared variación explicada varianza suma de cuadrados TSS SSE sobreajuste ajuste del modelo regresión lineal",
    "correlacion-pendiente": "regresión coeficiente beta unidades R2 regresión lineal",
    "plano-regresion": "regresión múltiple 3D dos predictores lm R2 r cuadrado regresión lineal",
    prediccion: "predict intervalo de predicción confianza extrapolación interval prediction estimación regresión lineal",
    residuos: "diagnóstico homocedasticidad heterocedasticidad linealidad normalidad supuestos logaritmo R2 r cuadrado lm homocedasticidad heterocedasticidad revelan",
    "variables-control": "confusora mediadora intermedia causalidad regresión múltiple sesgo lm variable de confusión confusora regresión lineal",
    "variables-categoricas": "factor dummy ficticia indicadora categoría base relevel as.factor lm regresión múltiple coeficientes regresión lineal",
    "valores-influyentes": "atípico outlier apalancamiento leverage distancia de Cook cooks.distance hatvalues rstandard diagnóstico lm regresión lineal",
    multicolinealidad: "colinealidad VIF factor de inflación de la varianza car vif correlación entre predictores regresión múltiple lm comparten información",
    "grafico-coeficientes": "tidy broom geom_pointrange forest plot coefplot unidades estandarizados beta scale desviación estándar comparar coeficientes importancia lm regresión múltiple regresión lineal",
    interaccion: "moderación moderadora efecto regresión múltiple lm regresión lineal",
    "regresion-polinomica": "sobreajuste overfitting poly cuadrática cúbica curva no lineal grado validación entrenamiento prueba RMSE error de predicción casos nuevos",
    "regresion-poisson": "conteo número de eventos glm poisson quasipoisson binomial negativa sobredispersión razón de tasas irr incidence rate ratio varianza media conteos",
    "regresion-logistica": "logit odds ratio razón de odds momios binaria dicotómica probabilidad glm binomial plogis clasificación variable categorías",
    "observaciones-agrupadas": "multinivel jerárquico conglomerados colegios efectos aleatorios efectos mixtos lme correlación intraclase independencia regresión lineal",
  };
  const sinTildes = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  function montarPortada(lista, grupos, imagenes) {
    const portada = crear("div", "df-portada"), tonoDe = (g) => SIMS[lista.find((s) => s.capitulo === g).id].tono;
    // Dos capítulos seguidos con dos simulaciones comparten fila
    const cantidad = (g) => lista.filter((s) => s.capitulo === g).length;
    const mitad = (g) => { const i = grupos.indexOf(g); return cantidad(g) === 2 && [i - 1, i + 1].some((k) => grupos[k] && cantidad(grupos[k]) === 2); };
    portada.innerHTML = `<div class="df-bienvenida"><img src="${imagenes}bienvenida.webp" width="497" height="560" alt="Flor, la investigadora del libro, saluda junto a su escritorio"><div>
      <p class="df-presenta">Datáfora interactiva</p><p>Gráficos interactivos que acompañan al libro R para el análisis de datos. Muestran cómo cambia un resultado cuando cambian los datos o los supuestos, e incluyen el código para repetirlo en R. Cada uno tiene una explicación paso a paso y preguntas para comprobar lo aprendido.</p>
      <p class="df-avance"></p><a class="df-boton df-seguir"></a></div></div>
      <div class="df-buscar" role="search"><label for="df-buscar">Buscar un gráfico</label><div><input type="search" id="df-buscar" placeholder="Concepto o función de R" autocomplete="off" spellcheck="false"><button type="button" hidden>Quitar búsqueda</button><span role="status"></span></div></div>
      <nav class="df-capitulos" aria-label="Capítulos">${grupos.map((g, i) => `<button type="button" class="df-boton df-${tonoDe(g)}" data-ir="${i}">${g}</button>`).join("")}</nav>` +
      grupos.map((g) => { const s0 = lista.find((s) => s.capitulo === g); return `<section class="df-grupo df-${tonoDe(g)}${mitad(g) ? " df-mitad" : ""}" style="--df-columnas:${((n) => (n > 5 ? 3 : n))(lista.filter((s) => s.capitulo === g).length)}" data-cantidad="${lista.filter((s) => s.capitulo === g).length}"><div class="df-grupo-cabeza"><img src="${imagenes}${s0.imagen}.webp" alt="" loading="lazy"><div><h2 tabindex="-1">${g}</h2><p class="df-grupo-avance" hidden><span></span><a class="df-boton">Continuar</a></p></div>${s0.pagina ? `<a class="df-boton df-leer" href="${s0.pagina}" aria-label="Leer el capítulo ${g}">Leer el capítulo</a>` : ""}</div>
        <div class="df-tarjetas">${lista.filter((s) => s.capitulo === g).map((s) => `<a class="df-tarjeta" href="#${s.id}"><span class="df-mini" data-mini="${s.id}"></span><span class="df-tarjeta-titulo">${s.titulo}</span><span class="df-tarjeta-pie">${s.resumen}</span><span class="df-tarjeta-retos" data-retos="${s.id}"></span></a>`).join("")}</div></section>`; }).join("");
    // Las miniaturas se dibujan cuando están por verse
    const dibujarMini = (x) => { ver.unobserve(x); if (!x.firstChild) x.innerHTML = miniatura(x.dataset.mini); };
    const ver = new IntersectionObserver((entradas) => {
      for (const x of entradas) if (x.isIntersecting) dibujarMini(x.target);
    }, { rootMargin: "300px" });
    window.addEventListener("beforeprint", () => portada.querySelectorAll("[data-mini]").forEach(dibujarMini));
    portada.querySelectorAll("[data-mini]").forEach((x) => ver.observe(x));
    portada.querySelector(".df-capitulos").addEventListener("click", (ev) => {
      const boton = ev.target.closest("[data-ir]");
      if (!boton) return;
      const grupo = portada.querySelectorAll(".df-grupo")[boton.dataset.ir];
      grupo.scrollIntoView({ block: "start", behavior: quieto.matches ? "auto" : "smooth" });
      grupo.querySelector("h2").focus({ preventScroll: true });
    });
    // La búsqueda no distingue tildes ni mayúsculas, y todas las palabras tienen que aparecer
    const campo = portada.querySelector("#df-buscar"), quitar = portada.querySelector(".df-buscar button"), estado = portada.querySelector(".df-buscar [role=status]");
    const indice = lista.map((s) => [portada.querySelector(`.df-tarjeta[href="#${s.id}"]`), sinTildes([s.titulo, s.resumen, s.capitulo, ALIAS[s.id] || ""].join(" "))]);
    const filtrar = () => {
      const palabras = sinTildes(campo.value).split(/\s+/).filter(Boolean), hay = palabras.length > 0;
      let n = 0;
      for (const [tarjeta, t] of indice) { const si = palabras.every((x) => (x.length < 3 ? ` ${t} `.includes(` ${x} `) : t.includes(x))); tarjeta.hidden = !si; n += si; }
      portada.classList.toggle("df-buscando", hay);
      quitar.hidden = !hay;
      estado.textContent = !hay ? "" : n ? (n === 1 ? "1 gráfico" : `${n} gráficos`) : "Ningún gráfico coincide. Se puede buscar por concepto, por ejemplo varianza, o por función de R.";
    };
    campo.addEventListener("input", filtrar);
    campo.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && campo.value) { ev.preventDefault(); campo.value = ""; filtrar(); }
      const unica = indice.filter(([t]) => !t.hidden);
      if (ev.key === "Enter" && campo.value.trim() && unica.length) location.hash = unica[0][0].getAttribute("href");
    });
    quitar.addEventListener("click", () => { campo.value = ""; filtrar(); campo.focus(); });
    portada.actualizar = () => {
      let hechos = 0, total = 0;
      const partes = new Map(); // capítulo: [resueltos, total]
      for (const s of lista) {
        const t = (RETOS[s.id] || []).length, h = Math.min(t, cuantos(s.id));
        hechos += h; total += t;
        const [a, b] = partes.get(s.capitulo) || [0, 0];
        partes.set(s.capitulo, [a + h, b + t]);
        portada.querySelector(`[data-retos="${s.id}"]`).textContent = h ? `Preguntas resueltas: ${h} de ${t}` : "";
      }
      // El avance de un capítulo aparece desde su primer reto resuelto
      portada.querySelectorAll(".df-grupo-avance").forEach((p, i) => { const [h, t] = partes.get(grupos[i]); p.hidden = !h; p.firstChild.textContent = `Preguntas resueltas: ${h} de ${t}`;
        const s = conRetosPendientes(lista.filter((x) => x.capitulo === grupos[i])), a = p.lastChild;
        a.hidden = !s;
        if (s) { a.href = `#${s.id}/retos`; a.setAttribute("aria-label", `Continuar con las preguntas de ${s.titulo}`); }
      });
      const s = conRetosPendientes(lista), seguir = portada.querySelector(".df-seguir");
      seguir.hidden = !s;
      if (s) { seguir.href = `#${s.id}/retos`; seguir.textContent = hechos ? `Continuar con las preguntas: ${s.titulo}` : "Empezar con las preguntas"; }
      portada.querySelector(".df-avance").textContent = hechos ? `Preguntas resueltas: ${hechos} de ${total}` : `${lista.length} gráficos y ${total} preguntas`;
    };
    return portada;
  }
  function montarPanel(panel) {
    const lista = JSON.parse(panel.querySelector("script").textContent), titulo = document.title;
    enOrden = lista;
    const imagenes = panel.dataset.imagenes || new URL("flor/", ORIGEN).href;
    panel.textContent = "";
    const barraPagina = crear("nav", "df-barra"), lugar = crear("div", "df-lugar");
    barraPagina.setAttribute("aria-label", "Gráficos interactivos");
    const grupos = [...new Set(lista.map((s) => s.capitulo))];
    const retosDe = (s) => (RETOS[s.id] || []).length;
    const flecha = (d) => `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    barraPagina.innerHTML = `<a class="df-redondo df-volver" href="#inicio" aria-label="Todos los gráficos"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z" fill="currentColor"/></svg><span class="df-globito" aria-hidden="true">Todos los gráficos</span></a>
      <img class="df-flor-barra" alt="">
      <div class="df-elegir"><button type="button" class="df-elegir-boton" data-ayuda="lista" aria-expanded="false" aria-controls="df-menu"><span><small></small><b></b></span><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 5.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <div class="df-menu" id="df-menu" hidden><div>${grupos.map((g) => { const del = lista.filter((s) => s.capitulo === g); return `<section><p><img src="${imagenes}${del[0].imagen}.webp" alt="" loading="lazy">${g}</p><ul>${del.map((s) =>
        `<li><a href="#${s.id}"><span>${s.titulo}</span><small></small></a></li>`).join("")}</ul></section>`; }).join("")}</div></div></div>
      <div class="df-pasar"><a class="df-redondo" data-pasar="-1"></a><a class="df-redondo" data-pasar="1"></a></div>
      <div class="df-mas"><button type="button" class="df-mas-boton" data-ayuda="mas" aria-expanded="false" aria-controls="df-mas">Más opciones${flecha("M3 5.5l5 5 5-5")}</button><div class="df-mas-hoja" id="df-mas" hidden></div></div>`;
    // Más opciones: lo que no hace falta tener siempre a la vista. Se abre al pasar el cursor, con un clic, con el dedo o con el teclado
    const mas = barraPagina.querySelector(".df-mas"), masBoton = mas.firstElementChild, masHoja = mas.lastElementChild;
    let abierta = null, espera = 0, fijado = false;
    const enlaceLibro = (sel) => document.querySelector(`.df-cabecera ${sel}, #quarto-header ${sel}`);
    function llenarMas() {
      const { menu: acciones } = abierta.caja.datafora, s = abierta.s, pdf = enlaceLibro('a[href$=".pdf"]');
      const boton = (k, t) => `<button type="button" class="df-boton" data-mas="${k}">${t}</button>`, enlace = (h, t) => `<a class="df-boton" href="${h}">${t}</a>`;
      const cercanas = (SIMS[s.id].relacionadas || []).map((id) => lista.find((x) => x.id === id)).filter(Boolean);
      const grupo = (t, h) => (h ? `<section><p>${t}</p>${h}</section>` : "");
      masHoja.innerHTML = `<div>${grupo("Este gráfico", (acciones.terminos() ? boton("terminos", "Términos") : "") + boton("guardar", "Guardar para comparar") + boton("enlazar", "Copiar enlace") + `<button type="button" class="df-boton" data-mas="ayuda" data-recorrido="simulacion" data-pasos="${recorrido.pasos}">Ver cómo funciona</button>`)}</div>
        <div>${grupo("Gráficos relacionados", cercanas.map((x) => enlace(`#${x.id}`, x.titulo)).join(""))}${grupo("Libro", (s.enlace ? enlace(s.enlace, "Explicación en el libro") : "") + enlace("index.html", "Ir al libro") + (pdf ? boton("pdf", "Descargar el libro") : ""))}</div>`;
    }
    const mostrarMas = (si) => {
      clearTimeout(espera);
      if (!si) fijado = false;
      if (si === !masHoja.hidden || (si && !abierta)) return;
      if (si) { llenarMas(); desplegar(false); }
      masHoja.hidden = !si;
      masBoton.setAttribute("aria-expanded", si);
    };
    mas.addEventListener("pointerenter", (ev) => { if (ev.pointerType === "mouse") { clearTimeout(espera); espera = setTimeout(() => mostrarMas(true), 90); } });
    mas.addEventListener("pointerleave", (ev) => { if (ev.pointerType === "mouse" && !fijado) { clearTimeout(espera); espera = setTimeout(() => mostrarMas(false), 280); } });
    // El primer clic deja abierto lo que el cursor abrió. El siguiente lo cierra
    masBoton.addEventListener("click", () => { if (fijado) mostrarMas(false); else { mostrarMas(true); fijado = true; } });
    mas.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && !masHoja.hidden) { mostrarMas(false); masBoton.focus(); } });
    mas.addEventListener("focusout", (ev) => { if (ev.relatedTarget && !mas.contains(ev.relatedTarget)) mostrarMas(false); });
    document.addEventListener("pointerdown", (ev) => { if (!mas.contains(ev.target)) mostrarMas(false); });
    masHoja.addEventListener("click", (ev) => {
      const b = ev.target.closest("a, [data-mas]"), k = b && b.dataset.mas;
      if (!b) return;
      if (k === "enlazar") {
        // La confirmación se lee en el mismo botón
        abierta.caja.datafora.menu.enlazar()[0].click();
        b.textContent = "Enlace copiado";
        setTimeout(() => { b.textContent = "Copiar enlace"; }, 2000);
        return;
      }
      mostrarMas(false);
      masBoton.focus({ preventScroll: true });
      if (k === "ayuda") recorrido.iniciar();
      else if (k === "pdf") enlaceLibro('a[href$=".pdf"]').click();
      else if (k) { const [original, antes] = abierta.caja.datafora.menu[k](); if (antes) antes(); original.click(); }
    });
    const abridor = barraPagina.querySelector(".df-elegir-boton"), menu = barraPagina.querySelector(".df-menu"), opciones = [...menu.querySelectorAll("a")];
    const desplegar = (si) => {
      if (si === !menu.hidden) return;
      if (si) mostrarMas(false);
      menu.hidden = !si;
      abridor.setAttribute("aria-expanded", si);
      if (!si) return;
      lista.forEach((s, i) => {
        const h = Math.min(retosDe(s), cuantos(s.id)), t = opciones[i].querySelector("small");
        t.innerHTML = h ? `<span class="df-oculto">Preguntas resueltas: </span>${h}/${retosDe(s)}` : "";
      });
      // La simulación abierta queda a la vista dentro de la lista
      const actual = menu.querySelector("[aria-current]");
      if (actual) menu.scrollTop = actual.getBoundingClientRect().top - menu.getBoundingClientRect().top - menu.clientHeight / 2;
    };
    abridor.addEventListener("click", () => desplegar(menu.hidden));
    menu.addEventListener("click", (ev) => { if (ev.target.closest("a")) { desplegar(false); abridor.focus({ preventScroll: true }); } });
    barraPagina.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && !menu.hidden) { desplegar(false); abridor.focus(); return; }
      const salto = { ArrowDown: 1, ArrowUp: -1 }[ev.key], i = opciones.indexOf(document.activeElement);
      if (!salto || (i < 0 && document.activeElement !== abridor)) return;
      ev.preventDefault();
      const actual = opciones.findIndex((a) => a.hasAttribute("aria-current"));
      desplegar(true);
      opciones[i < 0 ? Math.max(0, actual) : Math.max(0, Math.min(opciones.length - 1, i + salto))].focus();
    });
    document.addEventListener("pointerdown", (ev) => { if (!abridor.parentElement.contains(ev.target)) desplegar(false); });
    abridor.parentElement.addEventListener("focusout", (ev) => { if (ev.relatedTarget && !abridor.parentElement.contains(ev.relatedTarget)) desplegar(false); });
    const portada = montarPortada(lista, grupos, imagenes);
    panel.append(barraPagina, lugar, portada);
    const cajas = {};
    let primera = true, altura = 0, anterior;
    // Una dirección mal escrita, con un % suelto, se lee tal como está
    const direccionPedida = () => { const t = location.hash.slice(1); try { return decodeURIComponent(t); } catch { return t; } };
    function abrir() {
      const [ruta, consulta] = direccionPedida().split("?"), [id, modo] = ruta.split("/"), i = lista.findIndex((x) => x.id === id), s = lista[i];
      if (s && !portada.hidden) altura = window.scrollY;
      mostrarMas(false);
      panel.classList.toggle("df-en-portada", !s);
      for (const x of lista) panel.classList.remove(`df-${SIMS[x.id].tono}`);
      if (s) panel.classList.add(`df-${SIMS[s.id].tono}`);
      document.body.classList.toggle("df-con-grafico", Boolean(s));
      portada.hidden = Boolean(s);
      // Solo la simulación abierta está en la página. Las demás conservan sus valores fuera de ella:
      // con muchas visitadas, la página tardaba el triple en responder a cada movimiento
      for (const k in cajas) if (!s || k !== s.id) cajas[k].remove();
      if (s && cajas[s.id] && !cajas[s.id].isConnected) lugar.append(cajas[s.id]);
      if (!s) {
        portada.actualizar();
        document.title = titulo;
        if (!primera) window.scrollTo({ top: altura, behavior: "instant" });
        // La tarjeta de la que se vuelve queda a la vista
        const tarjeta = anterior && portada.querySelector(`.df-tarjeta[href$="#${anterior}"]`), r = tarjeta && tarjeta.getBoundingClientRect();
        if (r && r.height && (r.top < 60 || r.bottom > window.innerHeight)) tarjeta.scrollIntoView({ block: "center", behavior: "instant" });
      } else {
        if (!cajas[s.id]) {
          const bloque = crear("div"), caja = crear("section", "datafora"), otra = lista[i + 1];
          Object.assign(caja.dataset, { sim: s.id, titulo: s.titulo, nivel: "2", ...(modo ? { modo } : {}), ...(consulta ? { valores: consulta } : {}), ...(s.ejemplos ? { ejemplos: JSON.stringify(s.ejemplos) } : {}) });
          const pie = crear("p", "df-siguiente", (i ? `<a href="#${lista[i - 1].id}"><span>Anterior</span>${lista[i - 1].titulo}</a>` : "") + (otra ? `<a class="df-derecha" href="#${otra.id}"><span>Siguiente</span>${otra.titulo}</a>` : ""));
          bloque.append(caja, pie);
          cajas[s.id] = bloque;
          lugar.append(bloque);
          montar(caja);
        } else {
          const { abrirModo, direccion, llevarA } = cajas[s.id].querySelector(".datafora").datafora;
          if (consulta) llevarA(consulta);
          if (["pasos", "retos", ...(amplia.matches ? ["codigo"] : [])].includes(modo)) abrirModo(modo);
          ponerDireccion(direccion());
        }
        document.title = `${s.titulo}. ${titulo}`;
        // Al pasar de una simulación a otra se vuelve al comienzo
        const y = panel.getBoundingClientRect().top + window.scrollY - 90;
        if (!primera && window.scrollY > y) window.scrollTo({ top: y, behavior: "instant" });
        // Un acceso a los retos termina en el enunciado, que en el teléfono queda bajo el gráfico
        if (!primera && modo) requestAnimationFrame(() => requestAnimationFrame(() => cajas[s.id].querySelector(".datafora").datafora.mostrarHoja()));
      }
      if (s) {
        abridor.querySelector("small").textContent = s.capitulo;
        abridor.querySelector("b").textContent = s.titulo;
        barraPagina.querySelector(".df-flor-barra").src = `${imagenes}${s.imagen}.webp`;
        abierta = { s, caja: cajas[s.id].querySelector(".datafora") };
        barraPagina.querySelectorAll("[data-pasar]").forEach((a) => {
          const d = Number(a.dataset.pasar), x = lista[i + d], nombre = d < 0 ? "Anterior" : "Siguiente";
          a.classList.toggle("df-sin-destino", !x);
          if (x) { a.href = `#${x.id}`; a.setAttribute("aria-label", `${nombre}: ${x.titulo}`); } else { a.removeAttribute("href"); a.removeAttribute("aria-label"); }
          a.innerHTML = flecha(d < 0 ? "M10.5 3l-5 5 5 5" : "M5.5 3l5 5-5 5") + (x ? `<span class="df-globito" aria-hidden="true"><small>${nombre}</small>${x.titulo}</span>` : "");
        });
        opciones.forEach((a, k) => { if (k === i) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
      }
      // Con el teclado, el foco sigue en la simulación abierta o vuelve a su tarjeta
      if (!primera && !document.activeElement.offsetParent) {
        const destino = s ? cajas[s.id].querySelector(".df-titulo") : portada.querySelector(`.df-tarjeta[href$="#${anterior}"]`);
        if (destino) { if (s) destino.tabIndex = -1; destino.focus({ preventScroll: true }); }
      }
      anterior = s && s.id;
      primera = false;
    }
    window.addEventListener("hashchange", abrir);
    abrir();
  }

  function iniciar() {
    document.querySelectorAll(".datafora-panel").forEach(montarPanel);
    // Un capítulo puede tener más de diez simulaciones: se arman de una en una para que la página
    // responda desde el inicio. Si se llega por un enlace a una sección, todas a la vez, porque
    // al armarse cambian de alto y moverían el lugar al que apunta el enlace.
    const cajas = [...document.querySelectorAll(".datafora[data-sim]")];
    if (location.hash) return cajas.forEach(montar);
    (function siguiente() {
      const caja = cajas.shift();
      if (!caja) return;
      montar(caja);
      setTimeout(siguiente);
    })();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
