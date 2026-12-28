-- Carga de las páginas de la web, al terminar de generarlas: el texto se muestra
-- antes de cargar los programas, que se ejecutan después y en el mismo orden.

local function leer(ruta)
  local archivo = io.open(ruta, "rb")
  if not archivo then return nil end
  local datos = archivo:read("a")
  archivo:close()
  return datos
end

local function diferir(etiqueta)
  if etiqueta:match("%sdefer") or etiqueta:match("%sasync") or etiqueta:match('type="module"') then return nil end
  return (etiqueta:gsub("^<script", "<script defer", 1))
end

for ruta in (os.getenv("QUARTO_PROJECT_OUTPUT_FILES") or ""):gmatch("[^\r\n]+") do
  local pagina = ruta:match("%.html$") and leer(ruta)
  local fin = pagina and pagina:find("</head>", 1, true)
  if fin then
    local cabeza = pagina:sub(1, fin - 1):gsub('<script%s[^>]*src="site_libs/[^>]*>', diferir)
    local archivo = assert(io.open(ruta, "wb"))
    archivo:write(cabeza, pagina:sub(fin))
    archivo:close()
  end
end
