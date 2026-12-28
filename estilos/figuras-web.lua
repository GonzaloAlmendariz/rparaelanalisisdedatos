-- Figuras de la web, al terminar de generar las páginas: cargan al acercarse,
-- reservan su espacio y llevan una descripción para los lectores de pantalla.
-- Las descripciones están en descripciones.lua

local carpeta = os.getenv("QUARTO_PROJECT_OUTPUT_DIR") or "docs"
local DESCRIPCIONES = dofile("estilos/descripciones.lua")

local function leer(ruta, bytes)
  local archivo = io.open(ruta, "rb")
  if not archivo then return nil end
  local datos = archivo:read(bytes or "a")
  archivo:close()
  return datos
end

-- Ancho y alto de un PNG, que están al inicio del archivo
local function medidas(ruta)
  local inicio = leer(ruta, 24)
  if not inicio or #inicio < 24 or inicio:sub(2, 4) ~= "PNG" then return nil end
  return string.unpack(">I4I4", inicio, 17)
end

local function sin_codigos(direccion)
  return (direccion:gsub("%%(%x%x)", function(h) return string.char(tonumber(h, 16)) end))
end

local function figura(etiqueta)
  local direccion = etiqueta:match('%ssrc="([^"]+)"')
  if not direccion or direccion:match("^%a+:") then return nil end
  local nuevos = ""
  if not etiqueta:match("%sloading=") then nuevos = nuevos .. ' loading="lazy"' end
  if not etiqueta:match("%swidth=") and not etiqueta:match("%sheight=") then
    local ancho, alto = medidas(carpeta .. "/" .. sin_codigos(direccion))
    if ancho then nuevos = nuevos .. string.format(' width="%d" height="%d"', ancho, alto) end
  end
  if not etiqueta:match("%salt=") then
    local nombre = direccion:match("([^/]+)%.%a+$")
    local texto = nombre and DESCRIPCIONES[nombre]
    if texto then
      nuevos = nuevos .. ' alt="' .. texto:gsub("&", "&amp;"):gsub('"', "&quot;"):gsub("<", "&lt;") .. '"'
    end
  end
  -- Las ilustraciones originales pesan de 3 a 6 MB: el PDF las usa y la web, su copia liviana
  local ilustracion = direccion:match("^images/flor/([^/]+)%.png$")
  local liviana = ilustracion and "images/web/flor/" .. ilustracion .. ".webp"
  if liviana and leer(liviana, 1) then
    etiqueta = etiqueta:gsub('(%ssrc=")[^"]+', function(inicio) return inicio .. liviana end, 1)
  end
  return "<img" .. nuevos .. etiqueta:sub(5)
end

for ruta in (os.getenv("QUARTO_PROJECT_OUTPUT_FILES") or ""):gmatch("[^\r\n]+") do
  if ruta:match("%.html$") then
    local pagina = leer(ruta)
    if pagina then
      -- Solo las figuras del contenido: las del encabezado y el menú se ven desde el inicio
      local desde = pagina:find("<main", 1, true) or 1
      local contenido = pagina:sub(desde):gsub("<img%s[^>]*>", figura)
      local archivo = assert(io.open(ruta, "wb"))
      archivo:write(pagina:sub(1, desde - 1), contenido)
      archivo:close()
    end
  end
end
