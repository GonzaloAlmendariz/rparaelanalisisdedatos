-- Inserta las simulaciones de la Datáfora interactiva en el libro.
--
--   {{< datafora correlacion >}}   una simulación dentro de un capítulo
--   {{< datafora panel >}}         la página que las reúne todas
--
-- En la web aparece la simulación. En el PDF y el EPUB, que no son
-- interactivos, aparecen su código QR y su dirección.

local DIRECCION = "https://gonzaloalmendariz.github.io/rparaelanalisisdedatos/datafora.html"

-- Orden de la página de la Datáfora. El identificador es también el nombre de
-- su código QR (images/qr/) y de su simulación en los archivos sim-*.js.
-- imagen es la ilustración de Flor que acompaña al capítulo (flor/).
local SIMULACIONES = {
  { id = "muestreo", titulo = "Métodos de muestreo",
    resumen = "Cinco formas de elegir a quién encuestar",
    capitulo = "Fundamentos de la estadística", pagina = "fundamentos", imagen = "poder-de-r" },
  { id = "verbos-dplyr", titulo = "Funciones de dplyr",
    resumen = "Una tabla que cambia con cada función",
    capitulo = "Integración", pagina = "integración", imagen = "manipula-datos" },
  { id = "datos-faltantes", titulo = "Datos faltantes",
    resumen = "Eliminar filas o imputar sus valores",
    capitulo = "Integración", pagina = "integración", imagen = "manipula-datos" },
  { id = "centro-dispersion", titulo = "Media, mediana y desviación estándar",
    resumen = "El efecto de un ingreso muy alto",
    capitulo = "Estadística descriptiva", pagina = "statdesc", imagen = "pinta-graficos" },
  { id = "histograma", titulo = "Histograma y diagrama de caja",
    resumen = "Los mismos datos en dos gráficos",
    capitulo = "Estadística descriptiva", pagina = "statdesc", imagen = "pinta-graficos" },
  { id = "forma-distribucion", titulo = "Asimetría y curtosis",
    resumen = "Lo que aportan los casos alejados",
    capitulo = "Estadística descriptiva", pagina = "statdesc", imagen = "pinta-graficos" },
  { id = "graficos-escalas", titulo = "Gráficos y escalas",
    resumen = "Los mismos valores con otro eje, forma u orden",
    capitulo = "Estadística descriptiva", pagina = "statdesc", imagen = "pinta-graficos" },
  { id = "correlacion", titulo = "Correlación",
    resumen = "La relación lineal y los casos atípicos",
    capitulo = "Estadística descriptiva", pagina = "statdesc", imagen = "pinta-graficos" },
  { id = "tablas-contingencia", titulo = "Tablas de contingencia",
    resumen = "Porcentajes por fila, por columna y del total",
    capitulo = "Estadística descriptiva", pagina = "statdesc", imagen = "pinta-graficos" },
  { id = "grandes-numeros", titulo = "Ley de los grandes números",
    resumen = "Un dado justo y uno trucado",
    capitulo = "Probabilidad", pagina = "prob", imagen = "probabilidad" },
  { id = "distribuciones", titulo = "Distribuciones de probabilidad",
    resumen = "Nueve distribuciones y sus áreas",
    capitulo = "Probabilidad", pagina = "prob", imagen = "probabilidad" },
  { id = "normal", titulo = "Distribución normal",
    resumen = "Media, desviación estándar y valor z",
    capitulo = "Probabilidad", pagina = "prob", imagen = "probabilidad" },
  { id = "limite-central", titulo = "Teorema del límite central",
    resumen = "La distribución de las medias",
    capitulo = "Estadística inferencial", pagina = "inf", imagen = "tipos-de-error" },
  { id = "intervalos-confianza", titulo = "Intervalos de confianza",
    resumen = "Cien muestras y sus intervalos",
    capitulo = "Estadística inferencial", pagina = "inf", imagen = "tipos-de-error" },
  { id = "valor-p", titulo = "Valor p",
    resumen = "Encuestas simuladas si la hipótesis nula es cierta",
    capitulo = "Estadística inferencial", pagina = "inf", imagen = "tipos-de-error" },
  { id = "tipos-error", titulo = "Tipos de error",
    resumen = "El nivel de significancia y el poder",
    capitulo = "Estadística inferencial", pagina = "inf", imagen = "tipos-de-error" },
  { id = "comparar-medias", titulo = "Comparación de dos medias",
    resumen = "La prueba t con dos grupos",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "varianzas", titulo = "Prueba t clásica y de Welch",
    resumen = "Grupos con distinta dispersión y tamaño",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "comparar-proporciones", titulo = "Comparación de dos proporciones",
    resumen = "El intervalo de una diferencia de porcentajes",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "muestras-relacionadas", titulo = "Muestras relacionadas",
    resumen = "Las mismas personas, antes y después",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "anova", titulo = "ANOVA",
    resumen = "La variación entre grupos y dentro de ellos",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "comparaciones-multiples", titulo = "Comparaciones múltiples",
    resumen = "El error tipo I al comparar muchos pares",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "rangos", titulo = "Valores y rangos",
    resumen = "La prueba de Mann-Whitney y los valores extremos",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "chi-cuadrado", titulo = "Chi-cuadrado",
    resumen = "Conteos observados y esperados",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "prueba-fisher", titulo = "Prueba exacta de Fisher",
    resumen = "Una alternativa cuando hay pocos casos",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "bootstrap", titulo = "Bootstrap",
    resumen = "Una muestra que se remuestrea",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "permutacion", titulo = "Prueba de permutación",
    resumen = "Etiquetas repartidas al azar",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "recta-regresion", titulo = "Recta de regresión",
    resumen = "La suma de los residuos al cuadrado",
    capitulo = "Regresión lineal", pagina = "regr", imagen = "regresion" },
  { id = "correlacion-pendiente", titulo = "Correlación y pendiente",
    resumen = "El efecto de cambiar las unidades",
    capitulo = "Regresión lineal", pagina = "regr", imagen = "regresion" },
  { id = "plano-regresion", titulo = "Plano de regresión",
    resumen = "Dos variables explicativas en un gráfico que gira",
    capitulo = "Regresión lineal", pagina = "regr", imagen = "regresion" },
  { id = "residuos", titulo = "Residuos y supuestos",
    resumen = "Los patrones que revelan un modelo inadecuado",
    capitulo = "Regresión lineal", pagina = "regr", imagen = "regresion" },
  { id = "valores-influyentes", titulo = "Valores influyentes",
    resumen = "El efecto de un solo caso sobre la recta",
    capitulo = "Regresión lineal", pagina = "regr", imagen = "regresion" },
  { id = "variables-control", titulo = "Variables de control",
    resumen = "El efecto de agregar una tercera variable",
    capitulo = "Regresión lineal", pagina = "regr", imagen = "regresion" },
  { id = "multicolinealidad", titulo = "Multicolinealidad",
    resumen = "Dos variables que comparten información",
    capitulo = "Regresión lineal", pagina = "regr", imagen = "regresion" },
  { id = "variables-categoricas", titulo = "Variables categóricas en la regresión",
    resumen = "Coeficientes y categoría de referencia",
    capitulo = "Regresión lineal", pagina = "regr", imagen = "regresion" },
  { id = "interaccion", titulo = "Interacción entre variables",
    resumen = "Una pendiente distinta en cada grupo",
    capitulo = "Regresión lineal", pagina = "regr", imagen = "regresion" },
}

local function buscar(id)
  for _, s in ipairs(SIMULACIONES) do
    if s.id == id then return s end
  end
  error("La Datáfora no tiene la simulación '" .. id .. "'. Revisa _extensions/datafora/datafora.lua")
end

local function agregar_archivos()
  local ilustraciones, vistas = {}, { bienvenida = true }
  for _, s in ipairs(SIMULACIONES) do vistas[s.imagen] = true end
  for nombre in pairs(vistas) do
    local archivo = "flor/" .. nombre .. ".webp"
    ilustraciones[#ilustraciones + 1] = { name = archivo, path = archivo }
  end
  quarto.doc.add_html_dependency({
    name = "datafora",
    version = "3.5.0",
    scripts = { "estadistica.js", "datos.js", "base.js", "lienzo.js", "sim-descriptiva.js", "sim-probabilidad.js",
      "sim-inferencia.js", "sim-comparacion.js", "sim-regresion.js", "sim-modelo.js",
      "retos.js", "recorrido.js", "datafora.js" },
    stylesheets = { "datafora.css" },
    resources = ilustraciones,
  })
end

local function direccion(s) return DIRECCION .. "#" .. s.id end
local function qr(s) return "images/qr/" .. s.id .. ".png" end

local function web(s)
  return pandoc.RawBlock("html", string.format(
    '<section class="datafora" id="datafora-%s" data-sim="%s" data-titulo="%s">' ..
    '<p>Datáfora interactiva: %s. Esta simulación necesita JavaScript.</p></section>',
    s.id, s.id, s.titulo, s.titulo))
end

-- QR a la izquierda y texto a la derecha
local function impreso_latex(s, introduccion)
  -- La dirección va en dos líneas para que no se corte a mitad de una palabra
  local base, pagina = direccion(s):match("^https://(.*/)([^/]*)$")
  local function latex(t) return (t:gsub("#", "\\#")) end
  return pandoc.RawBlock("latex", string.format([[
\par\medskip\noindent
\begin{minipage}[c]{2.4cm}\includegraphics[width=2.2cm]{%s}\end{minipage}\hfill
\begin{minipage}[c]{\dimexpr\linewidth-2.7cm\relax}\raggedright
%s\textbf{%s}\par\smallskip
{\footnotesize\href{%s}{\nolinkurl{%s}\\\nolinkurl{%s}}}
\end{minipage}
\par\medskip
]], qr(s), introduccion, s.titulo, latex(direccion(s)), base, latex(pagina)))
end

local function impreso_general(s, introduccion)
  local enlace = pandoc.Link(direccion(s), direccion(s))
  return pandoc.Div({
    pandoc.Para({ pandoc.Str(introduccion), pandoc.Strong(s.titulo), pandoc.LineBreak(), enlace }),
    pandoc.Para({ pandoc.Image("Código QR de la simulación " .. s.titulo, qr(s), "",
      pandoc.Attr("", {}, { width = "110" })) }),
  })
end

local function panel_web()
  local lista = {}
  for _, s in ipairs(SIMULACIONES) do
    lista[#lista + 1] = { id = s.id, titulo = s.titulo, capitulo = s.capitulo,
      resumen = s.resumen, imagen = s.imagen, enlace = s.pagina .. ".html#datafora-" .. s.id }
  end
  return pandoc.RawBlock("html",
    '<div class="datafora-panel"><script type="application/json">' .. quarto.json.encode(lista) ..
    '</script></div><noscript><p>Las simulaciones necesitan JavaScript.</p></noscript>')
end

return {
  ["datafora"] = function(args)
    local id = pandoc.utils.stringify(args[1] or "")
    local es_web = quarto.doc.is_format("html:js")
    if es_web then agregar_archivos() end

    if id == "panel" then
      if es_web then return panel_web() end
      local bloques = pandoc.List()
      for _, s in ipairs(SIMULACIONES) do
        bloques:insert(quarto.doc.is_format("latex") and impreso_latex(s, "") or impreso_general(s, ""))
      end
      return bloques
    end

    local s = buscar(id)
    if es_web then return web(s) end
    if quarto.doc.is_format("latex") then return impreso_latex(s, "Datáfora interactiva: ") end
    return impreso_general(s, "Datáfora interactiva: ")
  end,
}
