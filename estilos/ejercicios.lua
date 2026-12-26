-- Diseño de los ejercicios y del solucionario.
--
-- Los capítulos se escriben en markdown simple y este filtro les da formato:
--   ### Comprensión, Código, Aplicación,
--       Caso, Revisión o Simulación              título del nivel
--   **1.** Enunciado                             número del ejercicio
--   a)  b)  c)  d)                               opciones de respuesta
--   **1. a.** Explicación                        respuesta correcta (solucionario)
--   > Párrafo                                    respuesta de ejemplo (solucionario)
--
-- Se aplica desde el título "Ejercicios" hasta el final del capítulo y en las
-- secciones "Capítulo N: ..." del solucionario. La apariencia se define en
-- estilos/include.tex (PDF) y estilos/styles.css (web). El EPUB no cambia.

local es_latex = quarto.doc.is_format("latex")
local es_html = quarto.doc.is_format("html") and not quarto.doc.is_format("epub")

local NIVELES = {
  ["Comprensión"] = "comprension",
  ["Código"] = "codigo",
  ["Aplicación"] = "codigo",
  ["Caso"] = "caso",
  ["Revisión"] = "codigo",
  ["Simulación"] = "codigo"
}
local LARGO_CORTO = 30 -- Opciones de hasta 30 caracteres: dos columnas

local function latex(texto) return pandoc.RawBlock("latex", texto) end
local function texto_de(x) return pandoc.utils.stringify(x) end

-- Número y letra de un párrafo que empieza con **1.** o **1. a.**
local function numero(bloque)
  if bloque.t ~= "Para" and bloque.t ~= "Plain" then return nil end
  local primero = bloque.content[1]
  if not primero or primero.t ~= "Strong" then return nil end
  local marca = texto_de(primero):gsub("\u{a0}", " ")
  local n, letra = marca:match("^(%d+)%.%s*(%l?)%.?$")
  return n, letra
end

local function sin_marca(bloque)
  local resto = pandoc.List(bloque.content)
  resto:remove(1)
  while resto[1] and (resto[1].t == "Space" or resto[1].t == "SoftBreak") do resto:remove(1) end
  return resto
end

local function son_cortas(lista)
  for _, item in ipairs(lista.content) do
    if #item ~= 1 or (item[1].t ~= "Plain" and item[1].t ~= "Para") then return false end
    if utf8.len(texto_de(item[1])) > LARGO_CORTO then return false end
  end
  return true
end

local function opciones(lista)
  local cortas = son_cortas(lista)
  if es_html then
    local clases = cortas and { "opciones", "opciones-cortas" } or { "opciones" }
    return { pandoc.Div({ lista }, pandoc.Attr("", clases)) }
  end
  local salida = pandoc.List({ latex(cortas and "\\begin{opcionescortas}" or "\\begin{opciones}") })
  for _, item in ipairs(lista.content) do
    if item[1] and item[1].t == "CodeBlock" then
      salida:insert(latex("\\item\\begin{opcioncodigo}"))
      salida:extend(item)
      salida:insert(latex("\\end{opcioncodigo}"))
    else
      salida:insert(latex("\\item"))
      salida:extend(item)
    end
  end
  salida:insert(latex(cortas and "\\end{opcionescortas}" or "\\end{opciones}"))
  return salida
end

-- LaTeX no admite estas tablas en un bloque indivisible, y las opciones con
-- código pueden ocupar casi una página
local function se_puede_dividir(bloques)
  for _, b in ipairs(bloques) do
    if b.t == "Table" then return true end
    if b.t == "OrderedList" and b.content[1][1].t == "CodeBlock" then return true end
  end
  return false
end

local function incisos(lista)
  if es_html then return { pandoc.Div({ lista }, pandoc.Attr("", { "incisos" })) } end
  local salida = pandoc.List({ latex("\\begin{incisos}") })
  for _, item in ipairs(lista.content) do
    salida:insert(latex("\\item"))
    salida:extend(item)
  end
  salida:insert(latex("\\end{incisos}"))
  return salida
end

local function cita(bloque)
  if es_html then
    local titulo = pandoc.Div({ pandoc.Plain({ pandoc.Str("Respuesta de ejemplo") }) },
      pandoc.Attr("", { "respuesta-titulo" }))
    local contenido = pandoc.List({ titulo })
    contenido:extend(bloque.content)
    return { pandoc.Div(contenido, pandoc.Attr("", { "respuesta-ejemplo" })) }
  end
  local salida = pandoc.List({ latex("\\begin{respuestaejemplo}") })
  salida:extend(bloque.content)
  salida:insert(latex("\\end{respuestaejemplo}"))
  return salida
end

local function dar_formato(bloques, solucion)
  local salida = pandoc.List()
  for _, b in ipairs(bloques) do
    if b.t == "OrderedList" and b.listAttributes.style == "LowerAlpha" then
      salida:extend(opciones(b))
    elseif b.t == "OrderedList" and b.listAttributes.style == "LowerRoman" then
      salida:extend(incisos(b))
    elseif b.t == "BlockQuote" and solucion then
      salida:extend(cita(b))
    else
      salida:insert(b)
    end
  end
  return salida
end

-- Espacio que necesita el inicio de una respuesta, en puntos. La frase que
-- presenta una tabla o un bloque de código no se separa de ellos.
local function espacio(bloques)
  local siguiente = bloques[2]
  if not siguiente then return 50 end
  if siguiente.t == "Table" then return 220 end
  local lineas
  pandoc.Div({ siguiente }):walk({
    CodeBlock = function(c)
      if not lineas then lineas = select(2, c.text:gsub("\n", "")) + 1 end
    end
  })
  return lineas and math.min(65 + 13 * lineas, 330) or 120
end

local function ejercicio(n, letra, bloques, nivel, solucion)
  local cuerpo = dar_formato(bloques, solucion)
  local con_letra = letra and letra ~= ""
  if es_html then
    if con_letra then
      cuerpo[1].content:insert(1, pandoc.Space())
      cuerpo[1].content:insert(1, pandoc.Span({ pandoc.Str("Respuesta "), pandoc.Strong({ pandoc.Str(letra) }) },
        pandoc.Attr("", { "respuesta-letra" })))
    end
    local clases = { "ejercicio", "nivel-" .. nivel }
    if solucion then table.insert(clases, "solucion") end
    return { pandoc.Div({
      pandoc.Div({ pandoc.Plain({ pandoc.Str(n) }) }, pandoc.Attr("", { "ejercicio-numero" })),
      pandoc.Div(cuerpo, pandoc.Attr("", { "ejercicio-cuerpo" }))
    }, pandoc.Attr("", clases)) }
  end
  local entorno = solucion and "solucion" or (nivel == "caso" and "caso" or "ejercicio")
  if nivel ~= "caso" and not solucion and not se_puede_dividir(bloques) then
    entorno = "ejerciciojunto"
  end
  local inicio = string.format("\\begin{%s}{%s}", entorno, nivel)
  if solucion then inicio = "\\Needspace{" .. espacio(bloques) .. "pt}" .. inicio end
  local salida = pandoc.List({ latex(inicio) })
  if con_letra then
    cuerpo[1].content:insert(1, pandoc.RawInline("latex", "\\respuestaletra{" .. letra .. "}"))
  end
  if entorno ~= "caso" then
    cuerpo[1].content:insert(1, pandoc.RawInline("latex", "\\numeroejercicio{" .. n .. "}"))
  end
  salida:extend(cuerpo)
  salida:insert(latex("\\end{" .. entorno .. "}"))
  return salida
end

local function encabezado(titulo, nivel, primero, ultimo, solucion)
  local rango = ""
  if not solucion and primero then
    rango = primero == ultimo and "Ejercicio " .. primero
      or "Ejercicios " .. primero .. " a " .. ultimo
  end
  if es_html then
    local contenido = { pandoc.Span({ pandoc.Str(titulo) }) }
    if rango ~= "" then
      table.insert(contenido, pandoc.Span({ pandoc.Str(rango) }, pandoc.Attr("", { "nivel-rango" })))
    end
    local clases = { "nivel", "nivel-" .. nivel }
    if solucion then table.insert(clases, "nivel-solucion") end
    return pandoc.Div({ pandoc.Plain(contenido) }, pandoc.Attr("", clases))
  end
  if solucion then return latex(string.format("\\nivelsolucion{%s}{%s}", nivel, titulo)) end
  return latex(string.format("\\nivel{%s}{%s}{%s}", nivel, titulo, rango))
end

local function procesar(bloques)
  local salida = pandoc.List()
  local modo, nivel = nil, nil
  local ligero = false -- Diseño ligero del código y las tablas (PDF)
  local i = 1
  while i <= #bloques do
    local b = bloques[i]
    if b.t == "Header" and b.level <= 2 then
      local titulo = texto_de(b)
      modo, nivel = nil, nil
      if b.level == 2 and titulo == "Ejercicios" then modo = "ejercicios" end
      if b.level == 2 and titulo:match("^Capítulo %d+: ") then modo = "solucionario" end
      if modo == "ejercicios" and es_latex then salida:insert(latex("\\clearpage")) end
      local es_seccion = modo ~= nil or (b.level == 1 and titulo == "Solucionario")
      if es_latex and ligero and not es_seccion then
        salida:insert(latex("\\par\\endgroup"))
        ligero = false
      elseif es_latex and es_seccion and not ligero then
        salida:insert(latex("\\begingroup\\disenoligero"))
        ligero = true
      end
      if modo == "solucionario" and es_latex then salida:insert(latex("\\Needspace{235pt}")) end
      salida:insert(b)
      i = i + 1
    elseif modo and b.t == "Header" and b.level == 3 and NIVELES[texto_de(b)] then
      nivel = NIVELES[texto_de(b)]
      local primero, ultimo
      for j = i + 1, #bloques do
        if bloques[j].t == "Header" then break end
        local n = numero(bloques[j])
        if n then primero = primero or n; ultimo = n end
      end
      if es_latex and modo == "solucionario" and numero(bloques[i + 1]) then
        salida:insert(latex("\\Needspace{" .. 55 + espacio({ bloques[i + 1], bloques[i + 2] }) .. "pt}"))
      end
      -- El título de estos niveles no se separa de su primer ejercicio, que es largo
      if es_latex and modo == "ejercicios" and (texto_de(b) == "Revisión" or texto_de(b) == "Simulación") then
        salida:insert(latex("\\Needspace{260pt}"))
      end
      salida:insert(encabezado(texto_de(b), nivel, primero, ultimo, modo == "solucionario"))
      i = i + 1
    elseif modo and nivel and numero(b) then
      local n, letra = numero(b)
      local cuerpo = pandoc.List({ pandoc.Para(sin_marca(b)) })
      i = i + 1
      while i <= #bloques and bloques[i].t ~= "Header" and not numero(bloques[i]) do
        cuerpo:insert(bloques[i])
        i = i + 1
      end
      salida:extend(ejercicio(n, letra, cuerpo, nivel, modo == "solucionario"))
    else
      salida:insert(b)
      i = i + 1
    end
  end
  if ligero then salida:insert(latex("\\par\\endgroup")) end
  return salida
end

if not es_latex and not es_html then return {} end

return { {
  Pandoc = function(doc)
    doc.blocks = procesar(doc.blocks)
    return doc
  end
} }
