-- Ilustración, color y resumen de cada página del libro en la web. Los usan
-- inicio.lua (tarjetas de la página de inicio) y apertura.lua (encabezado del
-- capítulo). Las ilustraciones son recortes cuadrados de las de images/flor/

return {
  ["fundamentos.qmd"] = { imagen = "images/web/capitulo-1.webp", fondo = "#fbecd0",
    resumen = "Definición de datos, tipos de variables, variabilidad y técnicas de muestreo.",
    alt = "Flor saluda junto a un escritorio con libros y una computadora" },
  ["fundamentosR.qmd"] = { imagen = "images/web/capitulo-2.webp", fondo = "#dfe4fd",
    resumen = "Instalación, entorno de trabajo, objetos, vectores, funciones y paquetes.",
    alt = "Flor camina con lentes oscuros y un abrigo largo entre letras griegas" },
  ["integración.qmd"] = { imagen = "images/web/capitulo-3.webp", fondo = "#f8dfe8",
    resumen = "Importación, limpieza y transformación de datos, y gráficos con ggplot2.",
    alt = "Flor suelda dos tablas con una máscara de protección" },
  ["statdesc.qmd"] = { imagen = "images/web/capitulo-4.webp", fondo = "#fbecd0",
    resumen = "Tendencia central, dispersión, posición, forma y análisis exploratorio.",
    alt = "Una máquina convierte líneas desordenadas en curvas y Flor medita encima" },
  ["prob.qmd"] = { imagen = "images/web/capitulo-5.webp", fondo = "#dde7da",
    resumen = "Distribuciones discretas y continuas, valores z y teorema del límite central.",
    alt = "Flor lanza una moneda entre dos puertas con probabilidad 0.5" },
  ["inf.qmd"] = { imagen = "images/web/capitulo-6.webp", fondo = "#dfe4fd",
    resumen = "Intervalos de confianza, contraste de hipótesis, valor p y errores tipo I y II.",
    alt = "Flor sostiene una bandera en el valor crítico, entre dos distribuciones" },
  ["comp.qmd"] = { imagen = "images/web/capitulo-7.webp", fondo = "#fbecd0",
    resumen = "Pruebas t, ANOVA, chi-cuadrado y métodos no paramétricos.",
    alt = "Flor piensa frente a una pizarra con los grupos A, B y C" },
  ["regr.qmd"] = { imagen = "images/web/capitulo-8.webp", fondo = "#f8dfe8",
    resumen = "Regresión lineal simple y múltiple, interacción e introducción a los modelos lineales generalizados.",
    alt = "Flor intenta encajar piezas de distinta forma en un molde circular" },

  -- Sin tarjeta con ilustración en la página de inicio
  ["glosariofunciones.qmd"] = { imagen = "images/web/capitulo-9.webp", fondo = "#dde7da", recurso = 1,
    resumen = "Funciones y operaciones de R por tema, con ejemplos." },
  ["solucionario.qmd"] = { recurso = 2, resumen = "Respuestas a los ejercicios de los capítulos 1 a 8." },
  ["datafora.qmd"] = { recurso = 3, resumen = "Gráficos interactivos que acompañan a los capítulos, con el código para repetirlos en R." },
  ["intro.qmd"] = { recurso = 4, resumen = "Origen y propósito del libro." },
  ["summary.qmd"] = { recurso = 5, resumen = "Contenido de cada capítulo." },
  ["references.qmd"] = { recurso = 6, resumen = "Fuentes citadas en el libro." },
}
