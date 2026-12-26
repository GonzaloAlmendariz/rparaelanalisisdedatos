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
    fila.setAttribute("aria-label", `Resultados de la simulación ${caja.dataset.titulo}`);
    rotulo.textContent = "Ver en la simulación:";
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
  const iniciar = () => document.querySelectorAll(".datafora[data-resultados]").forEach(agregar);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
