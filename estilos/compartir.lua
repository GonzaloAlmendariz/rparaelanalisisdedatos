-- Descripción e imagen de cada página de la web, para los buscadores y para la
-- vista previa al compartir un enlace. La descripción sale de capitulos.lua. Cada
-- capítulo tiene su imagen, images/web/compartir-capitulo-N.jpg, y las demás
-- páginas usan la del libro

local SITIO = "https://gonzaloalmendariz.github.io/rparaelanalisisdedatos/"
local LIBRO = "R para el análisis de datos"
local PAGINAS = dofile("estilos/capitulos.lua")
PAGINAS["index.qmd"] = { resumen = "Libro de acceso libre sobre estadística y programación en R para ciencias sociales, desde los fundamentos hasta la regresión." }

local PORTADA = "Portada del libro R para el análisis de datos, de Gonzalo Almendariz Villanueva"
local AUTOR = '{"@type":"Person","name":"Gonzalo Almendariz Villanueva","url":"https://gonzaloalmendariz.github.io/ladatafora/"}'

-- Datos del libro en el formato que leen los buscadores (schema.org)
local function datos_libro(resumen)
  return '{"@context":"https://schema.org","@type":"Book","name":"' .. LIBRO .. '","description":"' .. resumen
    .. '","author":' .. AUTOR .. ',"illustrator":{"@type":"Person","name":"Rafaela Prado"},"isbn":"978-612-03-0846-2","datePublished":"2025","inLanguage":"es","isAccessibleForFree":true,"url":"'
    .. SITIO .. '","image":"' .. SITIO .. 'images/web/portada.webp"}'
end
local function datos_capitulo(numero, titulo, resumen, direccion, imagen)
  return '{"@context":"https://schema.org","@type":"Chapter","position":' .. numero .. ',"name":"' .. titulo .. '","description":"' .. resumen
    .. '","author":' .. AUTOR .. ',"inLanguage":"es","isAccessibleForFree":true,"url":"' .. direccion .. '","image":"' .. imagen
    .. '","isPartOf":{"@type":"Book","name":"' .. LIBRO .. '","isbn":"978-612-03-0846-2","url":"' .. SITIO .. '"}}'
end

local function en_direccion(nombre)
  return (nombre:gsub("[^%w%-_%.]", function(c) return string.format("%%%02X", c:byte()) end))
end

for ruta in (os.getenv("QUARTO_PROJECT_OUTPUT_FILES") or ""):gmatch("[^\r\n]+") do
  local nombre = ruta:match("([^/\\]+)%.html$")
  local archivo = nombre and io.open(ruta, "rb")
  if archivo then
    local pagina = archivo:read("a")
    archivo:close()
    local ficha = PAGINAS[nombre .. ".qmd"]
    local titulo = pagina:match("<title>(.-)</title>")
    if ficha and ficha.resumen and titulo and not pagina:find('property="og:title"', 1, true) then
      titulo = titulo:gsub("^%w+&nbsp;%s*", ""):gsub("%s*–%s*" .. LIBRO .. "$", "")
      local nombre_pagina = titulo
      if titulo ~= LIBRO then titulo = titulo .. ", " .. LIBRO end
      local direccion = SITIO .. (nombre == "index" and "" or en_direccion(nombre) .. ".html")
      local numero = ficha.imagen and ficha.imagen:match("capitulo%-(%d+)")
      local propia = numero and "capitulo-" .. numero or (nombre == "datafora" and nombre)
      local imagen = SITIO .. "images/web/compartir" .. (propia and "-" .. propia or "") .. ".jpg"
      local alt = numero and "Capítulo " .. numero .. ", " .. nombre_pagina .. (ficha.alt and ". " .. ficha.alt or "")
        or propia and "Gráfico interactivo sobre los tipos de error" or PORTADA
      local estructura = numero and datos_capitulo(numero, nombre_pagina, ficha.resumen, direccion, imagen)
        or nombre == "index" and datos_libro(ficha.resumen)
      local datos = table.concat({
        "",
        '<meta name="description" content="' .. ficha.resumen .. '">',
        '<link rel="canonical" href="' .. direccion .. '">',
        '<meta property="og:type" content="website">',
        '<meta property="og:locale" content="es_PE">',
        '<meta property="og:site_name" content="' .. LIBRO .. '">',
        '<meta property="og:title" content="' .. titulo .. '">',
        '<meta property="og:description" content="' .. ficha.resumen .. '">',
        '<meta property="og:url" content="' .. direccion .. '">',
        '<meta property="og:image" content="' .. imagen .. '">',
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        '<meta property="og:image:alt" content="' .. alt .. '">',
        '<meta name="twitter:card" content="summary_large_image">',
        estructura and '<script type="application/ld+json">' .. estructura .. '</script>' or nil,
      }, "\n")
      local fin = select(2, pagina:find("</title>", 1, true))
      archivo = assert(io.open(ruta, "wb"))
      archivo:write(pagina:sub(1, fin), datos, pagina:sub(fin + 1))
      archivo:close()
    end
  end
end
