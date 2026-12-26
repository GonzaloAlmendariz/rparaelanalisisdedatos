// Datáfora interactiva: dibujo del gráfico y movimiento de un estado a otro.
// Las simulaciones describen el gráfico completo como texto SVG. Aquí se compara con el anterior y se
// cambia solo lo que es distinto, para que el movimiento sea continuo también en el celular.
(function () {
  "use strict";
  const SVG = "http://www.w3.org/2000/svg";
  // Atributos que pasan de un valor a otro sin saltos
  const MOVIBLES = new Set(["x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "width", "height", "d", "points", "opacity", "fill-opacity", "stroke-width"]);
  const NUMERO = /-?\d*\.?\d+(?:e-?\d+)?/g;
  const suave = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
  const frena = (t) => 1 - (1 - t) ** 3;

  // Convierte el texto en un árbol. Los rótulos se tratan como una sola pieza.
  function leer(texto) {
    const pieza = /<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g, raiz = { hijos: [] }, pila = [raiz];
    let m;
    while ((m = pieza.exec(texto))) {
      if (m[1]) { pila.pop(); continue; }
      const nodo = { tipo: m[2], crudo: m[3], hijos: [] };
      pila[pila.length - 1].hijos.push(nodo);
      if (m[4]) continue;
      if (m[3].startsWith(' data-quieta')) {
        const fin = texto.indexOf("</g><!--q-->", pieza.lastIndex);
        nodo.bloque = texto.slice(pieza.lastIndex, fin);
        pieza.lastIndex = fin + 12;
        continue;
      }
      if (m[2] === "text") {
        const fin = texto.indexOf("</text>", pieza.lastIndex);
        nodo.dentro = texto.slice(pieza.lastIndex, fin);
        pieza.lastIndex = fin + 7;
      } else pila.push(nodo);
    }
    return raiz.hijos;
  }
  function atributos(nodo) {
    if (!nodo.atributos) {
      nodo.atributos = {};
      for (const [, k, v] of nodo.crudo.matchAll(/([\w:-]+)="([^"]*)"/g)) nodo.atributos[k] = v;
    }
    return nodo.atributos;
  }
  // Función que da el valor intermedio, o nada si los dos valores no tienen la misma forma
  function entre(a, b) {
    const na = a.match(NUMERO), nb = b.match(NUMERO);
    if (!na || !nb || na.length !== nb.length) return null;
    const partes = b.split(NUMERO);
    if (a.split(NUMERO).some((p, i) => p !== partes[i])) return null;
    const va = na.map(Number), vb = nb.map(Number);
    return (t) => {
      let s = partes[0];
      for (let i = 0; i < va.length; i++) s += Math.round((va[i] + (vb[i] - va[i]) * t) * 1000) / 1000 + partes[i + 1];
      return s;
    };
  }

  // Cambiar solo las letras es más rápido que volver a leer el rótulo
  function escribir(el, dentro) {
    const solo = el.childNodes.length === 1 && el.firstChild.nodeType === 3 && !/[<&]/.test(dentro);
    if (solo) el.firstChild.data = dentro; else el.innerHTML = dentro;
  }

  function lienzo(svg) {
    let actual = [], cuadro = 0, duracion = 0, curva = suave, entrada = 0;
    const vivos = new Map(); // elemento: { atributo: { valor, inicio, duracion, curva, fin } }

    function avanzar(ahora) {
      for (const [el, lista] of vivos) {
        for (const k in lista) {
          const m = lista[k];
          const t = Math.max(0, Math.min(1, (ahora - m.inicio) / m.duracion));
          el.setAttribute(k, t < 1 ? m.valor(m.curva(t)) : m.fin);
          if (t === 1) delete lista[k];
        }
        if (!Object.keys(lista).length) vivos.delete(el);
      }
      cuadro = vivos.size ? requestAnimationFrame(avanzar) : 0;
    }
    function poner(el, k, v, antes) {
      const lista = vivos.get(el);
      if (lista) delete lista[k];
      if (duracion && MOVIBLES.has(k)) {
        const desde = el.getAttribute(k) ?? (k.endsWith("opacity") ? "1" : null), valor = desde !== null && desde !== v && entre(desde, v);
        if (valor) {
          // Empieza un cuadro adelante: así avanza también cuando el destino cambia en cada cuadro
          const paso = { valor, duracion, curva, fin: v, inicio: performance.now() - 16 };
          if (lista) lista[k] = paso; else vivos.set(el, { [k]: paso });
          return;
        }
      }
      if (v !== antes || lista) el.setAttribute(k, v);
    }
    function crear(nodo) {
      const el = nodo.el = document.createElementNS(SVG, nodo.tipo), a = atributos(nodo);
      for (const k in a) el.setAttribute(k, a[k]);
      if (nodo.dentro !== undefined) el.innerHTML = nodo.dentro;
      if (nodo.bloque !== undefined) nodo.hijos = leer(nodo.bloque);
      for (const h of nodo.hijos) el.append(crear(h));
      return el;
    }
    function insertar(padre, nodo, antesDe) {
      const el = crear(nodo);
      padre.insertBefore(el, antesDe);
      if (entrada && el.animate) el.animate([{ opacity: 0 }, {}], { duration: entrada, easing: "ease-out" });
    }
    function retirar(nodo) {
      const el = nodo.el;
      vivos.delete(el);
      if (!entrada || !el.animate) { el.remove(); return; }
      const salida = el.animate([{}, { opacity: 0 }], { duration: entrada, easing: "ease-out", fill: "forwards" });
      salida.onfinish = salida.oncancel = () => el.remove();
    }
    function igualar(viejo, nuevo) {
      const el = nuevo.el = viejo.el;
      if (nuevo.bloque !== undefined && nuevo.bloque === viejo.bloque) { nuevo.hijos = viejo.hijos; return; }
      if (nuevo.bloque !== undefined) nuevo.hijos = leer(nuevo.bloque);
      if (viejo.crudo === nuevo.crudo) nuevo.atributos = viejo.atributos;
      else {
        const a = atributos(viejo), b = atributos(nuevo);
        for (const k in b) if (a[k] !== b[k]) poner(el, k, b[k], a[k]);
        for (const k in a) if (!(k in b)) { if (vivos.has(el)) delete vivos.get(el)[k]; el.removeAttribute(k); }
      }
      if (nuevo.dentro !== undefined) { if (nuevo.dentro !== viejo.dentro) escribir(el, nuevo.dentro); } else if (viejo.hijos.length || nuevo.hijos.length) comparar(el, viejo.hijos, nuevo.hijos);
    }
    // Se emparejan por orden. Si un grupo de piezas iguales crece o se reduce, lo que sigue conserva su pareja.
    function comparar(padre, viejos, nuevos) {
      let i = 0, j = 0;
      while (i < viejos.length || j < nuevos.length) {
        const v = viejos[i], n = nuevos[j];
        if (v && n && v.tipo === n.tipo) { igualar(v, n); i++; j++; }
        else if (!v || (n && j && nuevos[j - 1].tipo === n.tipo)) { insertar(padre, n, v ? v.el : null); j++; }
        else { retirar(v); i++; }
      }
    }
    return {
      // ms es la duración del paso al dibujo nuevo. Con 0 el cambio es inmediato.
      pintar(texto, { ms = 0, freno = false, entra = 0 } = {}) {
        duracion = ms;
        curva = freno ? frena : suave;
        entrada = actual.length ? entra || ms : 0;
        const nuevos = leer(texto);
        comparar(svg, actual, nuevos);
        actual = nuevos;
        if (vivos.size && !cuadro) cuadro = requestAnimationFrame(avanzar);
      },
      get moviendo() { return vivos.size > 0; },
    };
  }
  Object.assign(window.Datafora, { lienzo, suave, escribir });
})();
