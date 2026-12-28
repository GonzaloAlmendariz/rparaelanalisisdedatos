-- Descripción e imagen de cada página de la web, para los buscadores y para la
-- vista previa al compartir un enlace. La descripción sale de capitulos.lua

local SITIO = "https://gonzaloalmendariz.github.io/rparaelanalisisdedatos/"
local LIBRO = "R para el análisis de datos"
local PAGINAS = dofile("estilos/capitulos.lua")
PAGINAS["index.qmd"] = { resumen = "Libro de acceso libre sobre estadística y programación en R para ciencias sociales, desde los fundamentos hasta la regresión." }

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
      if titulo ~= LIBRO then titulo = titulo .. ", " .. LIBRO end
      local direccion = SITIO .. (nombre == "index" and "" or en_direccion(nombre) .. ".html")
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
        '<meta property="og:image" content="' .. SITIO .. 'images/web/compartir.jpg">',
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        '<meta name="twitter:card" content="summary_large_image">',
      }, "\n")
      local fin = select(2, pagina:find("</title>", 1, true))
      archivo = assert(io.open(ruta, "wb"))
      archivo:write(pagina:sub(1, fin), datos, pagina:sub(fin + 1))
      archivo:close()
    end
  end
end
