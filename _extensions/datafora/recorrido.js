// Recorrido por las partes de la página. Cada paso señala un elemento con data-ayuda.
(function () {
  "use strict";
  const PASOS = [
    { en: "lista", titulo: "Lista de gráficos", texto: "Los gráficos están ordenados por capítulo. Junto a cada uno se indica cuántas preguntas se han resuelto." },
    { en: "resultado", titulo: "Resultado y gráfico", texto: "Las cifras y el gráfico se actualizan con cada control. En algunos también se pueden arrastrar los puntos o las líneas." },
    { en: "pestanas", titulo: "Formas de usar el gráfico", texto: "Explorar reúne los controles. Paso a paso explica cómo se obtiene el resultado. Preguntas permite comprobar si el concepto quedó claro." },
    { en: "codigo", titulo: "Código en R", texto: "Este código reproduce en R el resultado que se ve en el gráfico, con los valores elegidos. Se puede copiar." },
    { en: "controles", titulo: "Panel", texto: "Los ejemplos muestran dos resultados que conviene comparar. Si no se ven todos los controles, el panel se desplaza." },
    { en: "mas", titulo: "Más opciones", texto: "Reúne los términos, los gráficos relacionados y el libro. Con Guardar para comparar, un resultado queda a la vista junto al de los valores que se elijan después." },
  ];
  const aLaVista = (en) => [...document.querySelectorAll(`[data-ayuda="${en}"]`)].find((e) => e.getClientRects().length);

  function iniciar() {
    const lista = PASOS.filter((p) => aLaVista(p.en)), m = 8;
    if (!lista.length) return;
    const d = document.createElement("dialog");
    d.className = "df-recorrido";
    d.setAttribute("aria-labelledby", "df-recorrido-titulo");
    d.innerHTML = `<div class="df-foco"></div>
      <section class="df-globo"><div aria-live="polite"><h2 id="df-recorrido-titulo"></h2><p></p></div>
        <footer><span></span><button type="button" class="df-boton" data-ir="-1">Anterior</button><button type="button" class="df-boton df-principal" data-ir="1"></button></footer>
        <button type="button" class="df-cerrar" aria-label="Cerrar la ayuda">\u00d7</button></section>`;
    const $ = (s) => d.querySelector(s), foco = $(".df-foco"), globo = $(".df-globo"), atras = $('[data-ir="-1"]'), sigue = $('[data-ir="1"]');
    let i = 0;
    const ubicar = () => {
      const el = aLaVista(lista[i].en);
      if (!el) return;
      const r = el.getBoundingClientRect(), alto = globo.offsetHeight, ancho = globo.offsetWidth;
      const x1 = Math.max(4, r.left - m), y1 = Math.max(4, r.top - m), x2 = Math.min(innerWidth - 4, r.right + m), y2 = Math.min(innerHeight - 4, r.bottom + m);
      Object.assign(foco.style, { left: `${x1}px`, top: `${y1}px`, width: `${x2 - x1}px`, height: `${y2 - y1}px` });
      const x = Math.max(m, Math.min(x1, innerWidth - ancho - m)), y = Math.max(m, Math.min(y1, innerHeight - alto - m));
      const cabe = ([a, b]) => a >= m && b >= m && a + ancho <= innerWidth - m && b + alto <= innerHeight - m;
      const [gx, gy] = [[x, y2 + m], [x, y1 - m - alto], [x2 + m, y], [x1 - m - ancho, y]].find(cabe) || [innerWidth - ancho - m, innerHeight - alto - m];
      Object.assign(globo.style, { left: `${gx}px`, top: `${gy}px` });
    };
    const mostrar = (n) => {
      if (n >= lista.length) { d.close(); return; }
      i = Math.max(0, n);
      const el = aLaVista(lista[i].en);
      // En una ventana baja, lo señalado va arriba para que el texto quepa debajo
      if (el) el.scrollIntoView({ block: el.offsetHeight > innerHeight * 0.5 || innerHeight < 480 ? "start" : "center", behavior: "instant" });
      if (el && innerHeight < 480) window.scrollBy({ top: -m - 4, behavior: "instant" });
      $("h2").textContent = lista[i].titulo;
      $("p").textContent = lista[i].texto;
      $("footer span").textContent = `Paso ${i + 1} de ${lista.length}`;
      atras.style.visibility = i ? "visible" : "hidden";
      sigue.textContent = i === lista.length - 1 ? "Terminar" : "Siguiente";
      ubicar();
      if (!i) sigue.focus();
    };
    d.addEventListener("click", (e) => {
      if (e.target.closest(".df-cerrar")) d.close();
      const ir = e.target.closest("[data-ir]");
      if (ir) mostrar(i + Number(ir.dataset.ir));
    });
    d.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") mostrar(i + 1); if (e.key === "ArrowLeft") mostrar(i - 1); });
    window.addEventListener("resize", ubicar);
    d.addEventListener("close", () => { window.removeEventListener("resize", ubicar); panel.classList.remove("df-en-recorrido"); d.remove(); });
    // Dentro del panel, para usar sus colores y tamaños
    const panel = document.querySelector(".datafora-panel");
    panel.classList.add("df-en-recorrido");
    panel.append(d);
    d.showModal();
    mostrar(0);
  }
  window.Datafora.recorrido = { iniciar, pasos: PASOS.length };
})();
