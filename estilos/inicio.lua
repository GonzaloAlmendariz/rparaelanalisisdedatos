-- Página de inicio de la web (index.qmd). Agrega la portada y la lista de
-- capítulos con los títulos que tienen los archivos, para que no se desfasen.

if not quarto.doc.is_format("html") or quarto.doc.is_format("epub") then return {} end

local PDF = "R-para-el-análisis-de-datos.pdf"
local EPUB = "R-para-el-análisis-de-datos.epub"

local function leer(ruta)
  local f = io.open(pandoc.path.join({ quarto.project.directory, ruta }), "r")
  if not f then error("No se encontró " .. ruta) end
  local texto = f:read("a")
  f:close()
  return texto
end

-- Archivos de book: chapters:, en su orden
local function archivos()
  local lista, dentro = {}, false
  for linea in leer("_quarto.yml"):gmatch("[^\n]+") do
    if linea:match("^%s+chapters:") then
      dentro = true
    elseif dentro then
      local archivo = linea:match("^%s+%-%s+(%S+%.qmd)%s*$")
      if archivo then table.insert(lista, archivo) else break end
    end
  end
  return lista
end

local function limpiar(titulo)
  return (titulo:gsub("%s*{[^}]*}%s*$", ""):gsub("[`*]", ""))
end

-- Título y secciones de un capítulo. No cuenta el caso de Flor, el resumen
-- ni los ejercicios, que están en todos
local function capitulo(archivo)
  local titulo, numerado, secciones, codigo = nil, true, {}, false
  for linea in (leer(archivo) .. "\n"):gmatch("(.-)\r?\n") do
    if linea:match("^%s*```") then codigo = not codigo end
    if not codigo then
      local h1, h2 = linea:match("^#%s+(.+)"), linea:match("^##%s+(.+)")
      if h1 and not titulo then
        titulo, numerado = limpiar(h1), not h1:match("%.unnumbered")
      elseif h2 and not h2:match("^Flor ") and not h2:match("^Resumen del cap") and not h2:match("^Ejercicios") then
        table.insert(secciones, limpiar(h2))
      end
    end
  end
  return titulo, numerado, secciones
end

local function html(texto) return pandoc.RawBlock("html", texto) end
local function escapar(texto) return (texto:gsub("&", "&amp;"):gsub("<", "&lt;"):gsub(">", "&gt;")) end

local function portada(primero)
  return html(string.format([[
<header class="portada">
  <div class="portada-texto">
    <h1>R para el análisis de datos</h1>
    <p class="portada-autor">Gonzalo Almendariz Villanueva</p>
    <p class="portada-tema">Libro de acceso libre sobre estadística y programación en R para ciencias sociales, desde los fundamentos hasta la regresión.</p>
    <div class="portada-acciones">
      <a class="boton boton-principal" href="%s">Leer el capítulo 1</a>
      <a class="boton" href="%s">Descargar PDF</a>
      <a class="boton" href="%s">Descargar EPUB</a>
    </div>
  </div>
  <img src="images/web/portada.webp" width="900" height="1275" alt="Portada del libro: Flor, con lentes, trabaja en una computadora portátil rodeada de dados, un gráfico circular y letras griegas">
</header>]], primero, PDF, EPUB))
end

local function lista()
  local capitulos, otros, primero, n = {}, {}, nil, 0
  for _, archivo in ipairs(archivos()) do
    if archivo ~= "index.qmd" then
      local destino = archivo:gsub("%.qmd$", ".html")
      local titulo, numerado, secciones = capitulo(archivo)
      if numerado then
        n = n + 1
        primero = primero or destino
        table.insert(capitulos, string.format(
          '<li><a href="%s"><span class="indice-numero">%d</span><span class="indice-titulo">%s</span><span class="indice-temas">%s</span></a></li>',
          destino, n, escapar(titulo), escapar(table.concat(secciones, ", "))))
      else
        table.insert(otros, string.format('<li><a class="boton" href="%s">%s</a></li>', destino, escapar(titulo)))
      end
    end
  end
  return primero, html('<section class="indice" aria-labelledby="indice-capitulos"><h2 id="indice-capitulos">Capítulos</h2><ol>'
    .. table.concat(capitulos, "\n") .. '</ol><h2>Otras secciones</h2><ul>' .. table.concat(otros, "\n") .. '</ul></section>')
end

return { {
  Pandoc = function(doc)
    local primero, indice = lista()
    local texto = pandoc.List()
    for _, b in ipairs(doc.blocks) do
      -- El título de los agradecimientos queda debajo del título del libro
      if b.t == "Header" and b.level == 1 then b.level = 2 end
      texto:insert(b)
    end
    doc.blocks = pandoc.List({ html('<main id="contenido">'), portada(primero), indice,
      pandoc.Div(texto, pandoc.Attr("", { "agradecimientos" })), html("</main>") })
    return doc
  end
} }
