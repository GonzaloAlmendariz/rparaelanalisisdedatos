// En los capítulos, bajo la explicación que sigue a cada simulación, dos botones la ponen
// en los resultados que describe el texto. Sus rótulos y valores vienen de vistas.json.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  function agregar(caja) {
    const parrafo = caja.nextElementSibling;
    if (!parrafo || parrafo.tagName !== "P") return;
    const fila = document.createElement("div"), rotulo = document.createElement("span");
    fila.className = "df-resultados";
    fila.setAttribute("role", "group");
    fila.setAttribute("aria-label", `Resultados del gráfico interactivo ${caja.dataset.titulo}`);
    rotulo.textContent = "Ver en el gráfico interactivo:";
    fila.append(rotulo);
    for (const [texto, consulta] of JSON.parse(caja.dataset.resultados)) {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.textContent = texto;
      boton.addEventListener("click", () => {
        if (!caja.datafora) return;
        caja.datafora.llevarA(consulta);
        // La simulación queda justo bajo la barra superior, que es fija
        const barra = document.querySelector("#quarto-header.fixed-top");
        window.scrollTo({ top: scrollY + caja.getBoundingClientRect().top - (barra ? barra.offsetHeight : 0) - 12,
          behavior: quieto.matches ? "instant" : "smooth" });
      });
      fila.append(boton);
    }
    parrafo.after(fila);
  }
  // Las simulaciones cambian de alto al armarse y mueven el lugar al que apunta un enlace.
  // Mientras la página termina de cargar se mantiene ese lugar a la vista, salvo que el lector se desplace.
  function sostener() {
    const meta = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!meta || performance.getEntriesByType("navigation")[0]?.type !== "navigate") return;
    const vigia = new ResizeObserver(() => meta.scrollIntoView({ behavior: "instant" }));
    const gestos = ["wheel", "touchstart", "pointerdown", "keydown"];
    const soltar = () => { vigia.disconnect(); gestos.forEach((g) => removeEventListener(g, soltar)); };
    gestos.forEach((g) => addEventListener(g, soltar, { passive: true }));
    vigia.observe(document.body);
    if (document.readyState === "complete") setTimeout(soltar, 1500);
    else addEventListener("load", () => setTimeout(soltar, 1500));
  }
  function iniciar() {
    const cajas = document.querySelectorAll(".datafora[data-resultados]");
    if (!cajas.length) return;
    cajas.forEach(agregar);
    sostener();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
