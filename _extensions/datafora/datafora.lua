-- Inserta las simulaciones de la Datáfora interactiva en el libro.
--
--   {{< datafora correlacion >}}   una simulación dentro de un capítulo
--   {{< datafora ref correlacion >}}  mención dentro de un párrafo, con enlace
--   {{< datafora lista prob >}}    las simulaciones de un capítulo, para repasar
--   {{< datafora panel >}}         la página que las reúne todas
--
-- En la web aparece la simulación. En el PDF y el EPUB, que no son
-- interactivos, aparecen su código QR, su dirección y dos resultados de la
-- simulación (images/datafora/, que se dibujan con pruebas/vistas.js).

local DIRECCION = "https://gonzaloalmendariz.github.io/rparaelanalisisdedatos/datafora.html"

-- Orden de la página de la Datáfora. El identificador es también el nombre de
-- su código QR (images/qr/) y de su simulación en los archivos sim-*.js.
-- imagen es la ilustración de Flor que acompaña al capítulo (flor/).
local SIMULACIONES = {
  { id = "tipos-variables", titulo = "Tipos de variables",
    resumen = "La media, la mediana y la moda según la variable",
    capitulo = "Fundamentos de la estadística", pagina = "fundamentos", imagen = "bienvenida" },
  { id = "medicion", titulo = "Medición confiable y válida",
    resumen = "Tres formas de preguntar por el ingreso de una persona",
    capitulo = "Fundamentos de la estadística", pagina = "fundamentos", imagen = "bienvenida", pendiente = true },
  { id = "muestreo", titulo = "Métodos de muestreo",
    resumen = "Cinco formas de elegir a quién encuestar",
    capitulo = "Fundamentos de la estadística", pagina = "fundamentos", imagen = "bienvenida" },
  { id = "no-respuesta", titulo = "No respuesta y ponderadores",
    resumen = "Corrección de una encuesta en la que un grupo responde menos",
    capitulo = "Fundamentos de la estadística", pagina = "fundamentos", imagen = "bienvenida", pendiente = true },
  { id = "asignacion-azar", titulo = "Asignación al azar y causalidad",
    resumen = "Participación voluntaria o al azar en un programa de tutorías",
    capitulo = "Fundamentos de la estadística", pagina = "fundamentos", imagen = "bienvenida", pendiente = true },
  { id = "operaciones-vectores", titulo = "Operaciones con vectores",
    resumen = "Cálculos que se aplican a cada elemento de un vector",
    capitulo = "Fundamentos de R", pagina = "fundamentosR", imagen = "poder-de-r" },
  { id = "seleccion-vectores", titulo = "Selección en vectores",
    resumen = "Elementos elegidos por su posición o por una condición",
    capitulo = "Fundamentos de R", pagina = "fundamentosR", imagen = "poder-de-r" },
  { id = "datos-faltantes", titulo = "Datos faltantes",
    resumen = "Eliminación de filas e imputación de valores",
    capitulo = "Integración", pagina = "integración", imagen = "manipula-datos" },
  { id = "union-tablas", titulo = "Unión de tablas",
    resumen = "Las filas que conserva cada función de unión",
    capitulo = "Integración", pagina = "integración", imagen = "manipula-datos" },
  { id = "verbos-dplyr", titulo = "Funciones de dplyr",
    resumen = "Filtrar, crear variables, agrupar, resumir y ordenar una tabla",
    capitulo = "Integración", pagina = "integración", imagen = "manipula-datos" },
  { id = "capas-ggplot", titulo = "Componentes de un gráfico en ggplot2",
    resumen = "El gráfico y su código, paso a paso",
    capitulo = "Integración", pagina = "integración", imagen = "pinta-graficos" },
  { id = "eleccion-grafico", titulo = "Elección del gráfico",
    resumen = "El gráfico según el tipo de variables",
    capitulo = "Integración", pagina = "integración", imagen = "pinta-graficos" },
  { id = "division-n-1", titulo = "División entre n − 1",
    resumen = "La razón de restar 1 al calcular la varianza de una muestra",
    capitulo = "Estadística descriptiva", pagina = "statdesc", imagen = "pinta-graficos" },
  { id = "centro-dispersion", titulo = "Media, mediana y desviación estándar",
    resumen = "El efecto de un ingreso muy alto sobre cada medida",
    capitulo = "Estadística descriptiva", pagina = "statdesc", imagen = "pinta-graficos" },
  { id = "percentiles", titulo = "Percentiles y diagrama de caja",
    resumen = "La posición de un valor entre los demás",
    capitulo = "Estadística descriptiva", pagina = "statdesc", imagen = "pinta-graficos" },
  { id = "desigualdad", titulo = "Curva de Lorenz y coeficiente de Gini",
    resumen = "Cinco hogares que se reparten un ingreso",
    capitulo = "Estadística descriptiva", pagina = "statdesc", imagen = "pinta-graficos", pendiente = true },
  { id = "forma-distribucion", titulo = "Asimetría y curtosis",
    resumen = "La forma de una distribución y el peso de los casos alejados",
    capitulo = "Estadística descriptiva", pagina = "statdesc", imagen = "pinta-graficos" },
  { id = "histograma", titulo = "Histograma y diagrama de caja",
    resumen = "Los mismos datos en dos gráficos",
    capitulo = "Estadística descriptiva", pagina = "statdesc", imagen = "pinta-graficos" },
  { id = "barras-dos-variables", titulo = "Barras con dos variables",
    resumen = "Barras apiladas, agrupadas y de proporción",
    capitulo = "Estadística descriptiva", pagina = "statdesc", imagen = "pinta-graficos" },
  { id = "graficos-escalas", titulo = "Gráficos y escalas",
    resumen = "Los mismos valores con otro eje, forma u orden",
    capitulo = "Estadística descriptiva", pagina = "statdesc", imagen = "pinta-graficos" },
  { id = "correlacion", titulo = "Correlación",
    resumen = "La relación lineal y los casos atípicos",
    capitulo = "Estadística descriptiva", pagina = "statdesc", imagen = "pinta-graficos" },
  { id = "tablas-contingencia", titulo = "Tablas de contingencia",
    resumen = "Porcentajes por fila, por columna y del total",
    capitulo = "Estadística descriptiva", pagina = "statdesc", imagen = "pinta-graficos" },
  { id = "cambio-porcentual", titulo = "Puntos porcentuales y cambio relativo",
    resumen = "Dos formas de expresar un aumento del desempleo",
    capitulo = "Estadística descriptiva", pagina = "statdesc", imagen = "pinta-graficos", pendiente = true },
  { id = "grupos-personas", titulo = "Relaciones entre grupos y entre personas",
    resumen = "Una relación que se invierte al pasar de distritos a personas",
    capitulo = "Estadística descriptiva", pagina = "statdesc", imagen = "pinta-graficos", pendiente = true },
  { id = "grandes-numeros", titulo = "Ley de los grandes números",
    resumen = "La proporción de un resultado al lanzar un dado muchas veces",
    capitulo = "Probabilidad", pagina = "prob", imagen = "probabilidad" },
  { id = "probabilidad-condicional", titulo = "Probabilidad condicional",
    resumen = "Los aciertos y errores de un cuestionario que identifica la pobreza extrema",
    capitulo = "Probabilidad", pagina = "prob", imagen = "probabilidad", pendiente = true },
  { id = "distribuciones", titulo = "Distribuciones de probabilidad",
    resumen = "Nueve distribuciones y sus áreas",
    capitulo = "Probabilidad", pagina = "prob", imagen = "probabilidad" },
  { id = "normal", titulo = "Distribución normal",
    resumen = "Media, desviación estándar y valor z",
    capitulo = "Probabilidad", pagina = "prob", imagen = "probabilidad" },
  { id = "funciones-probabilidad", titulo = "Funciones de probabilidad en R",
    resumen = "Densidad, probabilidad acumulada, cuantil y valores al azar",
    capitulo = "Probabilidad", pagina = "prob", imagen = "probabilidad" },
  { id = "valor-z", titulo = "Comparación con valores z",
    resumen = "Dos notas de cursos distintos en una escala común",
    capitulo = "Probabilidad", pagina = "prob", imagen = "probabilidad" },
  { id = "limite-central", titulo = "Teorema del límite central",
    resumen = "La distribución de las medias de muchas muestras",
    capitulo = "Probabilidad", pagina = "prob", imagen = "probabilidad" },
  { id = "intervalos-confianza", titulo = "Intervalos de confianza",
    resumen = "Los intervalos de cien muestras y la proporción en la población",
    capitulo = "Estadística inferencial", pagina = "inf", imagen = "tipos-de-error" },
  { id = "distribucion-t", titulo = "Distribución t y grados de libertad",
    resumen = "El valor crítico con muestras pequeñas",
    capitulo = "Estadística inferencial", pagina = "inf", imagen = "tipos-de-error" },
  { id = "intervalo-proporcion", titulo = "Intervalo de confianza de una proporción",
    resumen = "El intervalo con la normal y el de Wilson",
    capitulo = "Estadística inferencial", pagina = "inf", imagen = "tipos-de-error" },
  { id = "valor-p", titulo = "Valor p",
    resumen = "Encuestas simuladas si la hipótesis nula es cierta",
    capitulo = "Estadística inferencial", pagina = "inf", imagen = "tipos-de-error" },
  { id = "intervalo-prueba", titulo = "Intervalo de confianza y prueba t",
    resumen = "Los valores que la prueba no rechaza",
    capitulo = "Estadística inferencial", pagina = "inf", imagen = "tipos-de-error" },
  { id = "revision-repetida", titulo = "Revisión repetida de los resultados",
    resumen = "El error tipo I al detener un estudio antes de tiempo",
    capitulo = "Estadística inferencial", pagina = "inf", imagen = "tipos-de-error", pendiente = true },
  { id = "tipos-error", titulo = "Tipos de error",
    resumen = "Rechazar una hipótesis cierta o no rechazar una falsa",
    capitulo = "Estadística inferencial", pagina = "inf", imagen = "tipos-de-error" },
  { id = "tamano-muestra", titulo = "Tamaño de la muestra",
    resumen = "Las personas que requiere un margen de error o una diferencia",
    capitulo = "Estadística inferencial", pagina = "inf", imagen = "tipos-de-error" },
  { id = "normalidad", titulo = "Supuesto de normalidad",
    resumen = "La prueba de Shapiro-Wilk y la prueba t según el número de casos",
    capitulo = "Estadística inferencial", pagina = "inf", imagen = "tipos-de-error" },
  { id = "comparar-medias", titulo = "Comparación de dos medias",
    resumen = "Las horas de ocio de mujeres y hombres con la prueba t",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "comparar-proporciones", titulo = "Comparación de dos proporciones",
    resumen = "El intervalo de una diferencia de porcentajes",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "regresion-media", titulo = "Regresión a la media",
    resumen = "El cambio de un grupo elegido por sus puntajes",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos", pendiente = true },
  { id = "muestras-relacionadas", titulo = "Muestras relacionadas",
    resumen = "Dos mediciones de las mismas personas",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "anova", titulo = "ANOVA",
    resumen = "La satisfacción laboral en varios sectores",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "comparaciones-multiples", titulo = "Comparaciones múltiples",
    resumen = "El error tipo I al comparar muchos pares",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "chi-cuadrado", titulo = "Chi-cuadrado",
    resumen = "La relación entre el nivel educativo y el empleo informal",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "efecto-estudios", titulo = "Tamaño del efecto en estudios pequeños",
    resumen = "La diferencia que informan los estudios significativos",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "varianzas", titulo = "Prueba t clásica y de Welch",
    resumen = "Grupos con distinta dispersión y tamaño",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "rangos", titulo = "Prueba de Mann-Whitney",
    resumen = "La comparación de dos grupos cuando hay valores extremos",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "prueba-fisher", titulo = "Prueba exacta de Fisher",
    resumen = "La comparación de dos grupos con pocos casos",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "bootstrap", titulo = "Bootstrap",
    resumen = "La precisión de una estimación con una sola muestra",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "permutacion", titulo = "Prueba de permutación",
    resumen = "Las diferencias que se esperan si no hay relación",
    capitulo = "Comparación de grupos", pagina = "comp", imagen = "compara-grupos" },
  { id = "recta-regresion", titulo = "Recta de regresión",
    resumen = "La recta que mejor se ajusta al precio de las viviendas",
    capitulo = "Regresión", pagina = "regr", imagen = "regresion" },
  { id = "correlacion-pendiente", titulo = "Correlación y pendiente",
    resumen = "El efecto de cambiar las unidades",
    capitulo = "Regresión", pagina = "regr", imagen = "regresion" },
  { id = "determinacion", titulo = "Coeficiente de determinación",
    resumen = "El error con el promedio y con la recta",
    capitulo = "Regresión", pagina = "regr", imagen = "regresion" },
  { id = "pendiente-muestras", titulo = "Inferencia sobre la pendiente",
    resumen = "Las pendientes de muchas muestras de viviendas",
    capitulo = "Regresión", pagina = "regr", imagen = "regresion" },
  { id = "valores-influyentes", titulo = "Valores influyentes",
    resumen = "El efecto de un solo caso sobre la recta",
    capitulo = "Regresión", pagina = "regr", imagen = "regresion" },
  { id = "residuos", titulo = "Residuos y supuestos",
    resumen = "Los patrones que indican un modelo inadecuado",
    capitulo = "Regresión", pagina = "regr", imagen = "regresion" },
  { id = "plano-regresion", titulo = "Plano de regresión",
    resumen = "Dos variables explicativas en un gráfico que gira",
    capitulo = "Regresión", pagina = "regr", imagen = "regresion" },
  { id = "multicolinealidad", titulo = "Multicolinealidad",
    resumen = "La precisión de los coeficientes si dos variables se relacionan",
    capitulo = "Regresión", pagina = "regr", imagen = "regresion" },
  { id = "variables-control", titulo = "Variables de control",
    resumen = "El efecto de agregar una tercera variable",
    capitulo = "Regresión", pagina = "regr", imagen = "regresion" },
  { id = "variables-categoricas", titulo = "Variables categóricas en la regresión",
    resumen = "Coeficientes y categoría de referencia",
    capitulo = "Regresión", pagina = "regr", imagen = "regresion" },
  { id = "prediccion", titulo = "Predicción de casos nuevos",
    resumen = "El precio promedio y el de una sola vivienda",
    capitulo = "Regresión", pagina = "regr", imagen = "regresion" },
  { id = "interaccion", titulo = "Interacción entre variables",
    resumen = "Una pendiente distinta en cada grupo",
    capitulo = "Regresión", pagina = "regr", imagen = "regresion" },
  { id = "observaciones-agrupadas", titulo = "Observaciones agrupadas",
    resumen = "La comparación de estudiantes que comparten colegio",
    capitulo = "Regresión", pagina = "regr", imagen = "regresion" },
  { id = "grafico-coeficientes", titulo = "Gráfico de coeficientes",
    resumen = "Un mismo modelo con otras unidades",
    capitulo = "Regresión", pagina = "regr", imagen = "regresion", pendiente = true },
  { id = "regresion-logistica", titulo = "Regresión logística",
    resumen = "La probabilidad de votar según el interés",
    capitulo = "Regresión", pagina = "regr", imagen = "regresion" },
  { id = "regresion-polinomica", titulo = "Regresión polinómica y sobreajuste",
    resumen = "El error en la muestra y en casos nuevos",
    capitulo = "Regresión", pagina = "regr", imagen = "regresion" },
  { id = "regresion-poisson", titulo = "Regresión de Poisson",
    resumen = "El número de reuniones a las que asiste una persona",
    capitulo = "Regresión", pagina = "regr", imagen = "regresion" },
}

local function buscar(id)
  for _, s in ipairs(SIMULACIONES) do
    if s.id == id then return s end
  end
  error("La Datáfora no tiene la simulación '" .. id .. "'. Revisa _extensions/datafora/datafora.lua")
end

local function agregar_archivos()
  local ilustraciones, vistas = { { name = "letra-notas.woff2", path = "letra-notas.woff2" } }, { bienvenida = true }
  for _, s in ipairs(SIMULACIONES) do vistas[s.imagen] = true end
  for nombre in pairs(vistas) do
    local archivo = "flor/" .. nombre .. ".webp"
    ilustraciones[#ilustraciones + 1] = { name = archivo, path = archivo }
  end
  quarto.doc.add_html_dependency({
    name = "datafora",
    version = "4.1.0",
    scripts = { "estadistica.js", "datos.js", "base.js", "lienzo.js", "sim-descriptiva.js", "sim-probabilidad.js",
      "sim-inferencia.js", "sim-comparacion.js", "sim-regresion.js", "sim-modelo.js",
      "textos.js", "glosario.js", "retos.js", "recorrido.js", "datafora.js" },
    stylesheets = { "datafora.css" },
    resources = ilustraciones,
  })
end

-- Valores que lleva un enlace: ?n=50&prueba=rangos. Los lee leerValores() en datafora.js
local function consulta(valores)
  local partes = {}
  for k, v in pairs(valores or {}) do
    v = type(v) == "table" and pandoc.utils.stringify(v) or tostring(v)
    if v ~= "" then partes[#partes + 1] = k .. "=" .. v end
  end
  table.sort(partes)
  return #partes > 0 and "?" .. table.concat(partes, "&") or ""
end

local function direccion(s, valores) return DIRECCION .. "#" .. s.id .. consulta(valores) end
local function vistas(s) return "images/datafora/" .. s.id .. ".png" end
local INDICACION = "Dos resultados del gráfico interactivo. Para probar otros valores, ábrelo en el navegador."
local function qr(s) return "images/qr/" .. s.id .. ".png" end

-- Los dos resultados de la imagen, cada uno con su rótulo y sus valores (vistas.json)
local ESTADOS
local function resultados(s)
  if not ESTADOS then
    local archivo = assert(io.open(quarto.utils.resolve_path("vistas.json"), "r"))
    ESTADOS = quarto.json.decode(archivo:read("a"))
    archivo:close()
  end
  return ESTADOS[s.id]
end

-- Los dibujos de la web, con sus títulos, leyendas y cifras (figuras.json, que escribe pruebas/vistas.js)
local FIGURAS
local function figura(s)
  if not FIGURAS then
    local archivo = assert(io.open(quarto.utils.resolve_path("figuras.json"), "r"))
    FIGURAS = quarto.json.decode(archivo:read("a"))
    archivo:close()
  end
  return assert(FIGURAS[s.id], "Falta dibujar la figura de " .. s.id .. " con pruebas/vistas.js")
end

local function descripcion(s)
  local v = resultados(s)
  return string.format(figura(s).apilada and "Dos resultados del gráfico interactivo %s. Arriba: %s. Abajo: %s."
    or "Dos resultados del gráfico interactivo %s. A la izquierda: %s. A la derecha: %s.", s.titulo, v[1][1], v[2][1])
end

-- Rótulo y valores de los dos resultados, para los botones que llevan a ellos
local function ejemplos(s)
  local v = {}
  for i, r in ipairs(resultados(s)) do v[i] = { r[1], consulta(r[2]) } end
  return v
end

-- En un capítulo va la figura fija, con los dos resultados que describe el texto, y un botón
-- que abre el gráfico interactivo en otra pestaña: allí tiene toda la pantalla y el libro queda
-- abierto en el mismo lugar. Las cifras y la leyenda vienen de figuras.json (pruebas/vistas.js).
-- El color de cada capítulo es el mismo que tiene en la Datáfora
local TONOS = { ["fundamentos"] = "arena", ["fundamentosR"] = "cielo", ["integración"] = "rosa", ["statdesc"] = "arena",
  ["prob"] = "salvia", ["inf"] = "cielo", ["comp"] = "arena", ["regr"] = "rosa" }
local function web(s)
  quarto.doc.add_html_dependency({ name = "datafora-figura", version = "1.0.0", stylesheets = { "figura.css" } })
  local f, v, partes = figura(s), resultados(s), {}
  -- Una figura apilada lleva sus dos resultados uno debajo del otro, con otro dibujo para el teléfono
  if f.apilada then
    for i = 1, 2 do
      local m, n = f.medidas[i], f.medidas[i + 2]
      partes[i] = string.format('<div class="dff-apilada"><p class="dff-rotulo">%s</p><picture><source media="(max-width: 767px)" srcset="images/datafora/web/%s-%d-angosta.webp" width="%d" height="%d">' ..
        '<img src="images/datafora/web/%s-%d.webp" width="%d" height="%d" loading="lazy" alt="%s, %s"></picture></div>', v[i][1], s.id, i, n[1], n[2], s.id, i, m[1], m[2], s.titulo, v[i][1])
    end
  end
  local function fila(clase, celda) return '<div class="dff-fila' .. clase .. '">' .. celda(1) .. celda(2) .. "</div>" end
  if not f.apilada then partes[1] = fila(" dff-casos", function(i) return '<p class="dff-rotulo">' .. v[i][1] .. "</p>" end) end
  -- Cada sección lleva su título, sus dos dibujos y su leyenda. En una pantalla angosta los dibujos
  -- van uno debajo del otro, cada uno con el nombre de su resultado
  for k, q in ipairs(f.secciones or {}) do
    local titulo = q.titulos[1]
    local par = q.titulos[2] and q.titulos[2] ~= titulo
    local leyenda = {}
    for i, l in ipairs(q.leyenda) do
      local linea = l[3] == "solid" or l[3] == "dashed" or l[3] == "dotted"
      leyenda[i] = string.format('<li><span class="dff-marca %s" style="%s"></span>%s</li>', linea and "dff-linea" or l[3] ~= "" and "dff-" .. l[3] or "",
        linea and "border-top:2px " .. l[3] .. " " .. l[1] or l[1] ~= "" and "background:" .. l[1] or "", l[2])
    end
    partes[#partes + 1] = '<div class="dff-seccion">' .. (not par and titulo ~= "" and '<p class="dff-subtitulo">' .. titulo .. "</p>" or "") ..
      fila("", function(i)
        local m = q.medidas[i]
        if m[2] < 3 then return '<div class="dff-vacio"></div>' end
        return string.format('<div><p class="dff-caso">%s</p>%s<img src="images/datafora/web/%s-%d%s.webp" width="%d" height="%d" loading="lazy" alt="%s"></div>',
          v[i][1], par and '<p class="dff-subtitulo">' .. q.titulos[i] .. "</p>" or "", s.id, i, k > 1 and "-" .. k or "", m[1], m[2],
          (table.concat({ s.titulo, v[i][1], q.titulos[i] or titulo }, ", "):gsub("<[^>]+>", ""):gsub(", $", "")))
      end) .. (#leyenda > 0 and '<ul class="dff-leyenda">' .. table.concat(leyenda) .. "</ul>" or "") .. "</div>"
  end
  if f.cifras and #f.cifras[1] > 0 then
    partes[#partes + 1] = fila(" dff-cierre", function(i)
      local cifras = {}
      for _, c in ipairs(f.cifras[i]) do cifras[#cifras + 1] = string.format("<div><span>%s</span><b>%s</b></div>", c[1], c[2]) end
      return '<div class="dff-cifras"><p class="dff-caso">' .. v[i][1] .. "</p>" .. table.concat(cifras) .. "</div>"
    end)
  end
  return pandoc.RawBlock("html", string.format(
    '<figure class="dff dff-%s" id="datafora-%s"><div class="dff-cabeza"><p class="dff-titulo">%s</p>' ..
    '<a class="dff-abrir" role="button" href="datafora.html#%s" target="_blank" rel="noopener">Abrir gráfico interactivo' ..
    '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M6 3.5H4A1.5 1.5 0 0 0 2.5 5v7A1.5 1.5 0 0 0 4 13.5h7a1.5 1.5 0 0 0 1.5-1.5v-2M9 2.5h4.5V7M13.2 2.8 7.5 8.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' ..
    '<span class="visually-hidden"> de %s, en otra pestaña</span></a></div>' ..
    '%s</figure>',
    TONOS[s.pagina], s.id, s.titulo, s.id, s.titulo, table.concat(partes)))
end

-- Una simulación puede estar solo en la página de la Datáfora, sin colocarse en su capítulo
local COLOCADAS = {}
local function colocada(s)
  if COLOCADAS[s.id] == nil then
    local archivo = io.open((quarto.project.directory or ".") .. "/" .. s.pagina .. ".qmd", "r")
    local texto = archivo and archivo:read("a") or ""
    if archivo then archivo:close() end
    COLOCADAS[s.id] = texto:find("{{< datafora " .. s.id .. " ", 1, true) ~= nil
  end
  return COLOCADAS[s.id]
end

-- Las que se muestran en la página de la Datáfora. Una marcada como pendiente trata un
-- concepto que el libro todavía no explica: aparece cuando se coloca en su capítulo
local function publicadas()
  local lista = pandoc.List()
  for _, s in ipairs(SIMULACIONES) do
    if not s.pendiente or colocada(s) then lista:insert(s) end
  end
  return lista
end

-- QR a la izquierda y texto a la derecha. Dentro de un capítulo lleva además los
-- dos resultados, en un bloque que LaTeX puede pasar a la página siguiente. Con
-- {{< datafora id fijo >}} el bloque queda en su lugar si no hay figuras pendientes y
-- cabe en la página (\lugarfijo, en estilos/include.tex).
-- Con {{< datafora id breve >}} se imprime solo el QR con el nombre, sin los dos resultados.
local INDICACION_BREVE = "Gráfico interactivo para explorar en el navegador."
local function impreso_latex(s, en_capitulo, forma)
  local fijo, breve = forma == "fijo", forma == "breve"
  -- La dirección va en dos líneas para que no se corte a mitad de una palabra
  local base, pagina = direccion(s):match("^https://(.*/)([^/]*)$")
  local function latex(t) return (t:gsub("[#&%%]", "\\%0")) end
  local ficha = string.format([[
\begin{minipage}[c]{2.4cm}\href{%s}{\includegraphics[width=2.2cm]{%s}}\end{minipage}\hfill
\begin{minipage}[c]{\dimexpr\linewidth-2.7cm\relax}\raggedright
%s\textbf{%s}\par\smallskip
%s{\footnotesize\href{%s}{\nolinkurl{%s}\\\nolinkurl{%s}}}
\end{minipage}]], latex(direccion(s)), qr(s), en_capitulo and "Datáfora interactiva: " or "", s.titulo,
    "{\\footnotesize " .. (en_capitulo and (breve and INDICACION_BREVE or INDICACION) or s.capitulo .. (colocada(s) and
      string.format(", página~\\pageref{datafora-%s}", s.id) or "")) .. "\\par}\\smallskip\n",
    latex(direccion(s)), base, latex(pagina))
  if not en_capitulo then
    return pandoc.RawBlock("latex", "\\par\\medskip\\noindent\n" .. ficha .. "\n\\par\\medskip\n")
  end
  if breve then
    return pandoc.RawBlock("latex", string.format(
      "\\par\\medskip\\noindent\\phantomsection\\label{datafora-%s}%%\n%s\n\\par\\medskip\n", s.id, ficha))
  end
  -- Cada mitad de la imagen enlaza a la simulación con los valores de ese resultado
  local v = resultados(s)
  return pandoc.RawBlock("latex", string.format([[
%s
\phantomsection\label{datafora-%s}\noindent
%s
\par\medskip\noindent\sbox0{\includegraphics[width=\linewidth]{%s}}\rlap{\usebox0}%%
%s\par\vspace{6pt}
\end{figure}
]], fijo and string.format("\\sbox\\cajafija{\\includegraphics[width=\\linewidth]{%s}}\\lugarfijo\n\\edef\\abre{\\noexpand\\begin{figure}[\\lugar]}\\abre", vistas(s)) or "\\global\\datapendientetrue\\begin{figure}[!htbp]", s.id, ficha, vistas(s),
    string.format(figura(s).apilada and "\\rlap{\\raisebox{.5\\ht0}{\\href{%s}{\\rule{0pt}{.5\\ht0}\\hspace*{\\linewidth}}}}\\href{%s}{\\rule{0pt}{.5\\ht0}\\hspace*{\\linewidth}}"
      or "\\href{%s}{\\rule{0pt}{\\ht0}\\hspace*{.5\\linewidth}}\\href{%s}{\\rule{0pt}{\\ht0}\\hspace*{.5\\linewidth}}",
      latex(direccion(s, v[1][2])), latex(direccion(s, v[2][2])))))
end

local function impreso_general(s, en_capitulo, forma)
  local enlace = pandoc.Link(direccion(s), direccion(s))
  local bloques = pandoc.List({
    pandoc.Para({ pandoc.Str(en_capitulo and "Datáfora interactiva: " or ""), pandoc.Strong(s.titulo),
      pandoc.LineBreak(), pandoc.Str(en_capitulo and "" or "Capítulo: " .. s.capitulo),
      en_capitulo and pandoc.Str("") or pandoc.LineBreak(), enlace }),
    pandoc.Para({ pandoc.Image("Código QR del gráfico interactivo " .. s.titulo, qr(s), "",
      pandoc.Attr("", {}, { width = "110" })) }),
  })
  if en_capitulo and forma ~= "breve" then
    bloques:insert(2, pandoc.Para({ pandoc.Image(descripcion(s), vistas(s)) }))
    bloques:insert(2, pandoc.Para({ pandoc.Str(INDICACION) }))
    local v = resultados(s)
    bloques:insert(4, pandoc.Para({ pandoc.Str("Abrir con estos valores: "),
      pandoc.Link(v[1][1], direccion(s, v[1][2])), pandoc.Str(" o "),
      pandoc.Link(v[2][1], direccion(s, v[2][2])), pandoc.Str(".") }))
  end
  return pandoc.Div(bloques)
end

-- Mención de una simulación que está en otra parte del libro. En la web la abre en
-- otra pestaña, y en el PDF, a la página donde está su código QR. Con valores, como en
-- {{< datafora ref muestreo n=120 >}}, el enlace de la web y el EPUB la abre con ellos.
local function mencion(s, valores)
  if quarto.doc.is_format("html:js") then
    return pandoc.Link(pandoc.Emph(s.titulo), "datafora.html#" .. s.id .. consulta(valores), "",
      pandoc.Attr("", {}, { target = "_blank", rel = "noopener" }))
  elseif quarto.doc.is_format("latex") then
    return pandoc.RawInline("latex", string.format(
      "\\hyperref[datafora-%s]{\\emph{%s}} (página~\\pageref{datafora-%s})", s.id, s.titulo, s.id))
  end
  return pandoc.Link(pandoc.Emph(s.titulo), direccion(s, valores))
end

-- Las simulaciones de un capítulo en una oración, para el final de su resumen
local function lista(pagina)
  local menciones = pandoc.List()
  for _, s in ipairs(SIMULACIONES) do
    if s.pagina == pagina and colocada(s) then menciones:insert(mencion(s)) end
  end
  assert(#menciones > 0, "No hay simulaciones en " .. pagina)
  local texto = pandoc.List({ pandoc.Strong(pandoc.Inlines(
    #menciones > 1 and "Gráficos interactivos del capítulo:" or "Gráfico interactivo del capítulo:")), pandoc.Space() })
  for i, m in ipairs(menciones) do
    if i > 1 then texto:extend(i == #menciones and { pandoc.Space(), pandoc.Str("y"), pandoc.Space() }
      or { pandoc.Str(","), pandoc.Space() }) end
    texto:insert(m)
  end
  texto:insert(pandoc.Str("."))
  return pandoc.Para(texto)
end

local function panel_web()
  local lista = {}
  for _, s in ipairs(publicadas()) do
    lista[#lista + 1] = { id = s.id, titulo = s.titulo, capitulo = s.capitulo,
      resumen = s.resumen, imagen = s.imagen, pagina = s.pagina .. ".html", enlace = colocada(s) and s.pagina .. ".html#datafora-" .. s.id or nil, ejemplos = ejemplos(s) }
  end
  return pandoc.RawBlock("html",
    '<div class="datafora-panel"><script type="application/json">' .. quarto.json.encode(lista) ..
    '</script></div><noscript><p>Los gráficos interactivos necesitan JavaScript.</p></noscript>')
end

return {
  ["datafora"] = function(args, kwargs)
    local id = pandoc.utils.stringify(args[1] or "")
    local es_web = quarto.doc.is_format("html:js")

    if id == "panel" then
      if es_web then
        agregar_archivos()
        return panel_web()
      end
      local bloques = pandoc.List()
      for _, s in ipairs(publicadas()) do
        bloques:insert(quarto.doc.is_format("latex") and impreso_latex(s) or impreso_general(s))
      end
      return bloques
    end

    if id == "lista" then return lista(pandoc.utils.stringify(args[2] or "")) end
    if id == "ref" then return mencion(buscar(pandoc.utils.stringify(args[2] or "")), kwargs) end

    local s = buscar(id)
    if es_web then return web(s) end
    local forma = pandoc.utils.stringify(args[2] or "")
    assert(forma == "" or forma == "fijo" or forma == "breve", "La Datáfora no tiene el formato '" .. forma .. "'")
    if quarto.doc.is_format("latex") then return impreso_latex(s, true, forma) end
    return impreso_general(s, true, forma)
  end,
}
