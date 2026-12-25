-- Inserta las simulaciones de la Datáfora interactiva en el libro.
--
--   {{< datafora correlacion >}}   una simulación dentro de un capítulo
--   {{< datafora panel >}}         la página que las reúne todas
--
-- En la web aparece la simulación. En el PDF y el EPUB, que no son
-- interactivos, aparecen su código QR y su dirección.

local DIRECCION = "https://gonzaloalmendariz.github.io/rparaelanalisisdedatos/datafora.html"

-- Orden de la página de la Datáfora. El identificador es también el nombre de
-- su código QR (images/qr/) y de su simulación en datafora.js.
local SIMULACIONES = {
  { id = "correlacion", titulo = "Correlación",
    capitulo = "Estadística descriptiva", pagina = "statdesc" },
  { id = "grandes-numeros", titulo = "Ley de los grandes números",
    capitulo = "Probabilidad", pagina = "prob" },
  { id = "distribuciones", titulo = "Distribuciones de probabilidad",
    capitulo = "Probabilidad", pagina = "prob" },
  { id = "normal", titulo = "Distribución normal",
    capitulo = "Probabilidad", pagina = "prob" },
  { id = "limite-central", titulo = "Teorema del límite central",
    capitulo = "Estadística inferencial", pagina = "inf" },
  { id = "intervalos-confianza", titulo = "Intervalos de confianza",
    capitulo = "Estadística inferencial", pagina = "inf" },
  { id = "tipos-error", titulo = "Tipos de error",
    capitulo = "Estadística inferencial", pagina = "inf" },
  { id = "recta-regresion", titulo = "Recta de regresión",
    capitulo = "Regresión lineal", pagina = "regr" },
  { id = "correlacion-pendiente", titulo = "Correlación y pendiente",
    capitulo = "Regresión lineal", pagina = "regr" },
}

local function buscar(id)
  for _, s in ipairs(SIMULACIONES) do
    if s.id == id then return s end
  end
  error("La Datáfora no tiene la simulación '" .. id .. "'. Revisa _extensions/datafora/datafora.lua")
end

local function agregar_archivos()
  quarto.doc.add_html_dependency({
    name = "datafora",
    version = "2.0.0",
    scripts = { "estadistica.js", "datafora.js" },
    stylesheets = { "datafora.css" },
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
      enlace = s.pagina .. ".html#datafora-" .. s.id }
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
