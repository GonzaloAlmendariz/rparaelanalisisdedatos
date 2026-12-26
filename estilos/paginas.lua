-- Composición de las páginas del PDF.
--
-- Los capítulos se escriben en markdown simple y este filtro prepara lo que
-- LaTeX no puede deducir solo:
--   * un párrafo que es solo **negrita** pasa a ser un título menor
--   * una cita (>) pasa a ser un recuadro
--   * el resumen del capítulo va sobre un fondo de color
--   * los títulos y las frases que presentan un código, una tabla o una
--     fórmula quedan en la misma página que ellos
--   * todas las listas llevan el mismo espacio entre sus puntos
--
-- No actúa en los ejercicios ni en el solucionario, que tienen su propio
-- diseño (estilos/ejercicios.lua). La web y el EPUB no cambian. La apariencia
-- se define en estilos/include.tex.

if not quarto.doc.is_format("latex") then return {} end

local LINEA = 13.2          -- Alto de una línea de texto, en puntos
local LINEA_CODIGO = 13     -- Alto de una línea de código
local LETRAS_LINEA = 80     -- Letras que caben en una línea de texto
local CODIGO_JUNTO = 14     -- Un código de hasta 14 líneas no se divide
local RESULTADO_JUNTO = 150 -- Alto máximo de un código que no se separa de su resultado
local PRESENTACION = 4      -- Un párrafo de hasta 4 líneas presenta lo que sigue

local function latex(texto) return pandoc.RawBlock("latex", texto) end
local function texto_de(x) return pandoc.utils.stringify(x) end
local function es_parrafo(b) return b.t == "Para" or b.t == "Plain" end

-- Un párrafo formado solo por negrita, sin punto final
local function es_titulo_menor(b)
  if b.t ~= "Para" or #b.content ~= 1 or b.content[1].t ~= "Strong" then return false end
  return not texto_de(b):match("[%.%?]$")
end

local function es_formula(b)
  return b.t == "Para" and #b.content == 1 and b.content[1].t == "Math"
    and b.content[1].mathtype == "DisplayMath"
end

local function lineas_texto(b)
  return math.ceil((utf8.len(texto_de(b)) or 0) / LETRAS_LINEA)
end

-- Líneas del primer bloque de código, si el bloque empieza con uno
local function lineas_codigo(b)
  if b.t == "CodeBlock" then return select(2, b.text:gsub("\n", "")) + 1 end
  if b.t == "Div" and b.content[1] then return lineas_codigo(b.content[1]) end
end

-- Un punto de lista suelto, como "2. Histograma", también presenta lo que sigue
local function es_punto_suelto(b)
  return (b.t == "OrderedList" or b.t == "BulletList") and #b.content == 1
end

-- Alto de los resultados que acompañan a un código. Las figuras no se cuentan,
-- porque pueden pasar a la página siguiente.
local function alto_resultado(b)
  if b.t ~= "Div" then return 0 end
  local alto = 0
  for i = 2, #b.content do
    b.content[i]:walk({
      CodeBlock = function(c)
        alto = alto + 14 + LINEA_CODIGO * math.min(select(2, c.text:gsub("\n", "")) + 1, 6)
      end,
      RawBlock = function(c)
        if c.text:match("begin{resultado}") then
          alto = alto + 34 + 12.5 * select(2, c.text:gsub("\\\\\n", ""))
        end
      end
    })
  end
  return alto
end

-- Alto que debe quedar libre para que el bloque empiece en esta página
local function alto_inicial(b)
  if not b then return LINEA end
  local lineas = lineas_codigo(b)
  if lineas then
    if lineas > CODIGO_JUNTO then return 26 + LINEA_CODIGO * 7 end
    local alto = 26 + LINEA_CODIGO * lineas
    local completo = alto + alto_resultado(b)
    return completo <= RESULTADO_JUNTO and completo or alto
  end
  if b.t == "Table" then return 100 end
  return 2 * LINEA
end

-- Listas: un punto de un solo párrafo no lleva espacio adicional ni un salto
-- de línea al final
local function compactar(lista)
  for _, item in ipairs(lista.content) do
    local ultimo = item[1] and es_parrafo(item[1]) and item[1].content
    while ultimo and #ultimo > 0 and ultimo[#ultimo].t:match("Break$") do ultimo:remove() end
    if item[1] and item[1].t == "Para" and (#item == 1 or item[2].t:match("List$")) then
      item[1] = pandoc.Plain(item[1].content)
    end
  end
  return lista
end

local function unir_formulas(bloques)
  local salida = pandoc.List()
  for _, b in ipairs(bloques) do
    local anterior = salida[#salida]
    if es_formula(b) and anterior and anterior.t == "Para"
      and not es_titulo_menor(anterior) and not es_formula(anterior) then
      -- Sin esto LaTeX deja una línea en blanco antes de la fórmula
      anterior.content:insert(pandoc.Space())
      anterior.content:extend(b.content)
    else
      salida:insert(b)
    end
  end
  return salida
end

-- Un texto breve justo antes de un código o una tabla
local function presenta(b, siguiente)
  return siguiente and (es_parrafo(b) or es_punto_suelto(b)) and lineas_texto(b) <= PRESENTACION
    and (lineas_codigo(siguiente) or siguiente.t == "Table")
end

-- Títulos y párrafos breves que no deben separarse de lo que presentan
local function agrupar(bloques)
  local salida = pandoc.List()
  local i = 1
  while i <= #bloques do
    local j, alto = i, 0
    while bloques[j] do
      local b = bloques[j]
      if b.t == "Header" and b.level >= 2 then
        alto = alto + (b.level == 2 and 46 or 36)
      elseif es_titulo_menor(b) then
        alto = alto + 26
      elseif presenta(b, bloques[j + 1])
        or (es_punto_suelto(b) and lineas_texto(b) <= PRESENTACION and bloques[j + 1]
          and presenta(bloques[j + 1], bloques[j + 2])) then
        alto = alto + 8 + LINEA * lineas_texto(b)
      else
        break
      end
      j = j + 1
    end
    if j > i or (bloques[i] and lineas_codigo(bloques[i])) then
      salida:insert(latex(string.format("\\Needspace{%dpt}", math.floor(alto + alto_inicial(bloques[j])))))
    end
    for k = i, math.max(j - 1, i) do
      local b = bloques[k]
      if es_titulo_menor(b) then
        local contenido = pandoc.List({ pandoc.RawInline("latex", "\\titulomenor{") })
        contenido:extend(b.content[1].content)
        contenido:insert(pandoc.RawInline("latex", "}"))
        salida:insert(pandoc.Plain(contenido))
      elseif b.t == "BlockQuote" then
        salida:insert(latex("\\begin{recuadro}"))
        salida:extend(b.content)
        salida:insert(latex("\\end{recuadro}"))
      else
        salida:insert(b)
      end
    end
    -- El bloque que cierra el grupo se procesa en la vuelta siguiente, ya sin
    -- pedir espacio otra vez
    if j > i and bloques[j] and lineas_codigo(bloques[j]) then
      salida:insert(bloques[j])
      j = j + 1
    end
    i = math.max(j, i + 1)
  end
  return salida
end

local function componer(bloques)
  return agrupar(unir_formulas(bloques))
end

-- Un resumen con figuras o tablas no cabe dentro del fondo de color
local function admite_fondo(bloques)
  local admite = #bloques > 0
  pandoc.Div(bloques):walk({
    Figure = function() admite = false end,
    Image = function() admite = false end,
    Table = function() admite = false end
  })
  return admite
end

function Pandoc(doc)
  local salida = pandoc.List()
  local seccion, titulo_seccion = pandoc.List(), nil
  local propio = false -- Ejercicios y solucionario: no se tocan

  local function cerrar()
    if propio then
      salida:extend(seccion)
    else
      local compacta = pandoc.Div(seccion):walk({ BulletList = compactar, OrderedList = compactar }).content
      if titulo_seccion == "Resumen del capítulo" then
        local cabecera = table.remove(compacta, 1)
        salida:insert(cabecera)
        local fondo = admite_fondo(compacta)
        if fondo then salida:insert(latex("\\begin{resumencapitulo}")) end
        salida:extend(componer(compacta))
        if fondo then salida:insert(latex("\\end{resumencapitulo}")) end
      else
        salida:extend(componer(compacta))
      end
    end
    seccion = pandoc.List()
  end

  local solucionario = false
  for _, b in ipairs(doc.blocks) do
    if b.t == "Header" and b.level <= 2 then
      cerrar()
      titulo_seccion = texto_de(b)
      if b.level == 1 then solucionario = titulo_seccion == "Solucionario" end
      propio = solucionario or titulo_seccion == "Ejercicios"
    end
    seccion:insert(b)
  end
  cerrar()
  doc.blocks = salida
  return doc
end

return { { Pandoc = Pandoc } }
