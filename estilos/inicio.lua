-- Página de inicio de la web (index.qmd). Agrega la portada y la lista de
-- capítulos con los títulos que tienen los archivos, para que no se desfasen.
-- La ilustración, el color y el resumen de cada uno están en capitulos.lua.

if not quarto.doc.is_format("html") or quarto.doc.is_format("epub") then return {} end

local PDF = "R-para-el-análisis-de-datos.pdf"
local EPUB = "R-para-el-análisis-de-datos.epub"
local PAGINAS = dofile(pandoc.path.join({ quarto.project.directory, "estilos", "capitulos.lua" }))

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

-- Título de un archivo, y si su capítulo lleva número
local function capitulo(archivo)
  local codigo = false
  for linea in (leer(archivo) .. "\n"):gmatch("(.-)\r?\n") do
    if linea:match("^%s*```") then codigo = not codigo end
    local h1 = not codigo and linea:match("^#%s+(.+)")
    if h1 then return limpiar(h1), not h1:match("%.unnumbered") end
  end
end

local function html(texto) return pandoc.RawBlock("html", texto) end
local function escapar(texto) return (texto:gsub("&", "&amp;"):gsub("<", "&lt;"):gsub(">", "&gt;")) end

local function portada(primero)
  return html(string.format([[
<header class="portada">
  <div class="portada-texto">
    <h1>R para el análisis de datos</h1>
    <p class="portada-autor"><a href="https://gonzaloalmendariz.github.io/ladatafora/">Gonzalo Almendariz Villanueva</a></p>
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
  local capitulos, recursos, primero, n = {}, {}, nil, 0
  for _, archivo in ipairs(archivos()) do
    if archivo ~= "index.qmd" then
      local destino = archivo:gsub("%.qmd$", ".html")
      local titulo, numerado = capitulo(archivo)
      local pagina = PAGINAS[archivo]
      if not pagina then error("Falta " .. archivo .. " en estilos/capitulos.lua") end
      local numero = ""
      if numerado then
        n = n + 1
        primero = primero or destino
        numero = string.format('<span class="tarjeta-numero">Capítulo %d</span>', n)
      end
      local texto = string.format('<span class="tarjeta-texto">%s<span class="tarjeta-titulo">%s</span><span class="tarjeta-resumen">%s</span></span>',
        numero, escapar(titulo), escapar(pagina.resumen))
      if pagina.recurso then
        recursos[pagina.recurso] = string.format('<li><a class="tarjeta" href="%s">%s</a></li>', destino, texto)
      else
        table.insert(capitulos, string.format(
          '<li><a class="tarjeta" href="%s" style="--fondo: %s"><img src="%s" width="800" height="800" alt="%s" loading="lazy">%s</a></li>',
          destino, pagina.fondo, pagina.imagen, escapar(pagina.alt), texto))
      end
    end
  end
  return primero, html('<section class="indice" aria-labelledby="indice-capitulos"><h2 id="indice-capitulos">Capítulos</h2><ol>'
    .. table.concat(capitulos, "\n") .. '</ol><h2>Recursos</h2><ul>' .. table.concat(recursos, "\n") .. '</ul></section>')
end

-- Los nombres de la lista de agradecimientos: párrafos cortos y sin punto final
local function es_nombre(bloque)
  local texto = bloque.t == "Para" and pandoc.utils.stringify(bloque) or ""
  return texto ~= "" and #texto < 60 and not texto:match("[%.:]$")
end

return { {
  Pandoc = function(doc)
    local primero, indice = lista()
    local texto, nombres = pandoc.List(), nil
    for _, b in ipairs(doc.blocks) do
      -- El título de los agradecimientos queda debajo del título del libro
      if b.t == "Header" and b.level == 1 then b.level = 2 end
      if es_nombre(b) then
        if not nombres then
          nombres = pandoc.Div({}, pandoc.Attr("", { "nombres" }))
          texto:insert(nombres)
        end
        texto[#texto].content:insert(b)
      else
        nombres = nil
        texto:insert(b)
      end
    end
    doc.blocks = pandoc.List({ html('<main id="contenido">'), portada(primero), indice,
      pandoc.Div(texto, pandoc.Attr("", { "agradecimientos" })), html("</main>") })
    return doc
  end
} }
