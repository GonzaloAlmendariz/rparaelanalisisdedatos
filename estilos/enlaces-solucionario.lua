-- Enlaces entre los ejercicios de cada capítulo y sus respuestas, al terminar
-- de generar las páginas: la palabra "solucionario" lleva a las respuestas del
-- capítulo y cada parte del solucionario, a los ejercicios.

local carpeta = os.getenv("QUARTO_PROJECT_OUTPUT_DIR") or "docs"
local PAGINAS = dofile("estilos/capitulos.lua")

local function leer(ruta)
  local archivo = io.open(ruta, "rb")
  if not archivo then return nil end
  local datos = archivo:read("a")
  archivo:close()
  return datos
end

local function guardar(ruta, datos)
  local archivo = assert(io.open(ruta, "wb"))
  archivo:write(datos)
  archivo:close()
end

local ruta_soluciones = carpeta .. "/solucionario.html"
local soluciones = leer(ruta_soluciones)
if not soluciones then return end

local respuestas = {} -- Número de capítulo y dirección de sus respuestas
for id, numero in soluciones:gmatch('<section id="(capítulo%-(%d+)%-[^"]*)"') do respuestas[numero] = id end

local cambio = false
for nombre in pairs(PAGINAS) do
  local direccion = nombre:gsub("%.qmd$", ".html")
  local ruta = carpeta .. "/" .. direccion
  local pagina = leer(ruta)
  local desde, _, numero = (pagina or ""):find('<section id="ejercicios"[^>]*data%-number="(%d+)%.')
  local id = numero and respuestas[numero]
  if id then
    -- Solo la presentación de los ejercicios, que está antes del primer nivel
    local hasta = pagina:find('<div class="nivel', desde, true) or #pagina + 1
    local presentacion = pagina:sub(desde, hasta - 1)
    if not presentacion:find("solucionario.html", 1, true) then
      local nueva, veces = presentacion:gsub("solucionario",
        function(palabra) return '<a href="solucionario.html#' .. id .. '">' .. palabra .. "</a>" end, 1)
      if veces > 0 then guardar(ruta, pagina:sub(1, desde - 1) .. nueva .. pagina:sub(hasta)) end
    end
    local vuelta = '<p class="vuelta-ejercicios"><a href="' .. direccion .. '#ejercicios">Ejercicios del capítulo ' .. numero .. "</a></p>"
    if not soluciones:find(vuelta, 1, true) then
      local _, seccion = soluciones:find('<section id="' .. id .. '"', 1, true)
      local _, titulo = soluciones:find("</h2>", seccion, true)
      if titulo then
        soluciones = soluciones:sub(1, titulo) .. "\n" .. vuelta .. soluciones:sub(titulo + 1)
        cambio = true
      end
    end
  end
end
if cambio then guardar(ruta_soluciones, soluciones) end
