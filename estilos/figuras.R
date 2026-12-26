# Figuras conceptuales de los capítulos 1 a 4 y 9. Las carga el bloque inicial de
# cada uno de esos capítulos, después de estilos/configurar.R.
#
# Casi todas se dibujan sobre lienzo(): el ancho va de 0 a 10.

# Personas de distintos colores. d tiene x, y (centro) y color.
gente <- function(d, escala = 1) {
  lapply(unique(d$color), function(color) {
    capa <- personas(transform(d[d$color == color, ], elegida = TRUE), escala)
    capa$aes_params$fill <- color
    capa
  })
}

# Capítulo 1 --------------------------------------------------------------

# Esquema de los tipos de variables, con un dibujo y un ejemplo de cada uno
fig_tipos_variables <- function() {
  x <- c(1, 3, 5, 7, 9)
  nombres <- c("Continua", "Discreta", "Nominal", "Binaria", "Ordinal")
  detalle <- c("Cualquier valor,\ncon decimales", "Valores contables,\nsin decimales",
               "Categorías\nsin orden", "Solo dos\ncategorías", "Categorías\ncon orden")
  ejemplo <- c("Ingreso de\nun hogar", "Delitos en\nuna ciudad", "Nacionalidad",
               "Respuesta\nsí o no", "Nivel\neducativo")
  tono <- c(tono_azul, tono_azul, tono_rosa, tono_rosa, tono_rosa)
  rama <- function(desde, hasta, y1, y2) {
    medio <- (y1 + y2) / 2
    list(annotate("segment", x = desde, xend = desde, y = y1, yend = medio, colour = gris),
         annotate("segment", x = min(hasta), xend = max(hasta), y = medio, yend = medio, colour = gris),
         annotate("segment", x = hasta, xend = hasta, y = medio, yend = y2, colour = gris))
  }
  escalones <- data.frame(x = 8.45 + 0.37 * 0:3, alto = 0.22 * 1:4)
  lienzo(6) +
    rama(5, c(2, 7), 5.5, 5.05) + rama(2, x[1:2], 4.5, 4.05) + rama(7, x[3:5], 4.5, 4.05) +
    caja(5, 5.72, 2.2, 0.5, "Variable", relleno = "#ECE7E9") +
    caja(2, 4.77, 2.4, 0.55, "Numérica") +
    caja(7, 4.77, 2.4, 0.55, "Categórica", relleno = tono_rosa) +
    annotate("rect", xmin = x - 0.93, xmax = x + 0.93, ymin = 0.05, ymax = 4.05,
             fill = "white", colour = gris, linewidth = 0.4) +
    annotate("rect", xmin = x - 0.93, xmax = x + 0.93, ymin = 3.55, ymax = 4.05,
             fill = tono, colour = gris, linewidth = 0.4) +
    rotulo(x, 3.8, nombres, negrita = TRUE) +
    # Continua: todo el tramo es posible
    annotate("segment", x = 0.25, xend = 1.75, y = 2.65, yend = 2.65, colour = azul, linewidth = 2.2) +
    annotate("segment", x = 0.25 + 0.5 * 0:3, xend = 0.25 + 0.5 * 0:3, y = 2.5, yend = 2.8,
             colour = tinta, linewidth = 0.4) +
    annotate("point", x = 1.09, y = 2.65, size = 2.6, colour = magenta) +
    rotulo(1.09, 3.08, "2000.50", tam = 2.5) +
    # Discreta: solo los valores enteros
    annotate("segment", x = 2.25, xend = 3.75, y = 2.65, yend = 2.65, colour = gris, linewidth = 0.4) +
    annotate("point", x = 2.25 + 0.5 * 0:3, y = 2.65, size = 2.6, colour = azul) +
    rotulo(2.25 + 0.5 * 0:3, 3.08, 0:3, tam = 2.5) +
    # Nominal: tres categorías que se pueden cambiar de lugar
    annotate("point", x = c(4.5, 5.45, 4.95), y = c(2.95, 2.8, 2.35), size = 5,
             colour = c(magenta, azul, ocre)) +
    # Binaria
    annotate("rect", xmin = c(6.25, 7.07), xmax = c(6.93, 7.75), ymin = 2.4, ymax = 2.95,
             fill = c(magenta, "#CFC5CA")) +
    annotate("text", x = c(6.59, 7.41), y = 2.675, label = c("Sí", "No"), size = 2.9,
             colour = c("white", tinta), family = letra, fontface = "bold") +
    # Ordinal: cada categoría está un escalón más arriba
    annotate("rect", xmin = escalones$x - 0.16, xmax = escalones$x + 0.16, ymin = 2.25,
             ymax = 2.25 + escalones$alto, fill = c("#E3B9CA", "#D48AA7", "#C4608A", magenta)) +
    rotulo(x, 1.65, detalle, tam = 2.45) +
    annotate("segment", x = x - 0.7, xend = x + 0.7, y = 1.13, yend = 1.13, colour = suave) +
    rotulo(x, 0.6, ejemplo, tam = 2.6, negrita = TRUE)
}

# Población y muestra con la misma composición: 60 % de jóvenes y 40 % de mayores
fig_poblacion_muestra <- function() {
  poblacion <- expand.grid(x = 0.5 + 0.56 * 0:7, y = 0.98 + 0.6 * 4:0)
  # Orden fijo que mezcla los dos grupos: 24 jóvenes y 16 mayores
  mayores <- c(2, 5, 8, 11, 13, 16, 18, 22, 24, 25, 28, 31, 33, 36, 38, 39)
  poblacion$color <- ifelse(seq_len(40) %in% mayores, ocre, azul)
  # La muestra: 6 jóvenes y 4 mayores
  elegidas <- c(3, 5, 9, 14, 18, 20, 27, 31, 36, 40)
  muestra <- data.frame(expand.grid(x = 7.35 + 0.56 * 0:4, y = c(2.5, 1.9)),
                        color = poblacion$color[elegidas])
  lienzo(4.6) +
    annotate("rect", xmin = 0.05, xmax = 4.85, ymin = 0.55, ymax = 3.8, fill = "#F4F1F2") +
    annotate("rect", xmin = 6.9, xmax = 9.95, ymin = 1.45, ymax = 2.9, fill = "#F4F1F2",
             colour = magenta, linewidth = 0.8) +
    annotate("point", x = poblacion$x[elegidas], y = poblacion$y[elegidas], shape = 21,
             size = 7, colour = magenta, stroke = 0.7) +
    gente(poblacion, 0.9) + gente(muestra, 0.9) +
    rotulo(2.45, 4.32, "Población", negrita = TRUE, tam = 3.2) +
    rotulo(2.45, 4, "60 % jóvenes y 40 % mayores", tam = 2.6) +
    rotulo(8.42, 3.42, "Muestra", negrita = TRUE, tam = 3.2) +
    rotulo(8.42, 3.1, "60 % jóvenes y 40 % mayores", tam = 2.6) +
    flecha(5, 2.5, 6.75, 2.5, magenta) + rotulo(5.87, 2.78, "Selección al azar", tam = 2.6) +
    flecha(6.75, 1.85, 5, 1.85, tinta) + rotulo(5.87, 1.57, "Generalización", tam = 2.6) +
    gente(data.frame(x = c(3, 5.3), y = 0.22, color = c(azul, ocre)), 0.75) +
    rotulo(c(3.3, 5.6), 0.2, c("Adulto joven", "Adulto mayor"), h = 0)
}

# Personas de un barrio, de las que solo participan las que están en el mercado
fig_conveniencia <- function() {
  d <- expand.grid(x = 0.55 + 0.81 * 0:11, y = 0.98 + 0.7 * 3:0)
  dentro <- d$x > 3.5 & d$x < 6.5
  d$elegida <- FALSE
  d$elegida[which(dentro)[c(2, 5, 8, 11, 13, 14)]] <- TRUE
  lienzo(4) +
    annotate("rect", xmin = 3.42, xmax = 6.58, ymin = 0.62, ymax = 3.92, fill = tono_ocre) +
    annotate("rect", xmin = 0.05, xmax = 9.95, ymin = 0.62, ymax = 3.92, fill = NA,
             colour = gris, linewidth = 0.4) +
    rotulo(5, 3.67, "Mercado", negrita = TRUE) +
    rotulo(c(1.75, 8.25), 3.67, "Resto del distrito") +
    personas(d, 1) + leyenda_personas(2.6, 0.27)
}

# La descriptiva resume la muestra y la inferencial estima la población
fig_descriptiva_inferencial <- function() {
  cuadros <- expand.grid(col = 0:9, fila = 0:9)
  cuadros$apoya <- seq_len(100) <= 60
  x_de <- function(p) 5.9 + (p - 50) * 0.175   # de 50 % a 70 %
  lienzo(4.7) +
    ventana(0.05, 4.67, 4.6, 4.62, "Estadística descriptiva", detalle = "Resume la muestra") +
    ventana(5.35, 4.67, 4.6, 4.62, "Estadística inferencial", detalle = "Estima la población",
            relleno = tono_rosa) +
    annotate("rect", xmin = 0.35 + 0.25 * cuadros$col, xmax = 0.57 + 0.25 * cuadros$col,
             ymin = 0.95 + 0.25 * cuadros$fila, ymax = 1.17 + 0.25 * cuadros$fila,
             fill = ifelse(cuadros$apoya, azul, "#DDD5D9")) +
    rotulo(3, 1.7, "60 %", h = 0, negrita = TRUE, tam = 4.6) +
    rotulo(3, 1.15, "apoya la\npolítica", h = 0, tam = 2.7) +
    rotulo(2.35, 0.45, "Personas encuestadas", tam = 2.6) +
    annotate("rect", xmin = x_de(57), xmax = x_de(63), ymin = 1.45, ymax = 2.5, fill = tono_azul) +
    annotate("segment", x = x_de(50), xend = x_de(70), y = 1.45, yend = 1.45, colour = gris) +
    annotate("segment", x = x_de(57), xend = x_de(63), y = 1.97, yend = 1.97,
             colour = azul, linewidth = 1.6) +
    annotate("segment", x = x_de(c(57, 63)), xend = x_de(c(57, 63)), y = 1.77, yend = 2.17,
             colour = azul, linewidth = 1) +
    annotate("point", x = x_de(60), y = 1.97, colour = magenta, size = 2.8) +
    rotulo(x_de(60), 3.15, "Entre 57 % y 63 %", negrita = TRUE, tam = 3.6) +
    rotulo(x_de(60), 2.75, "apoyaría la política", tam = 2.7) +
    rotulo(x_de(c(50, 57, 63, 70)), 1.22, paste(c(50, 57, 63, 70), "%"), tam = 2.5) +
    rotulo(7.65, 0.45, "Todas las personas de la población", tam = 2.6)
}

# Capítulo 2 --------------------------------------------------------------

# Fila de celdas. x e y son la esquina superior izquierda.
celdas <- function(valores, x, y, fondo = "white", ancho = 0.75, alto = 0.5,
                   color = tinta, tam = 2.8) {
  xs <- x + ancho * (seq_along(valores) - 1)
  list(
    annotate("rect", xmin = xs, xmax = xs + ancho, ymin = y - alto, ymax = y,
             fill = fondo, colour = gris, linewidth = 0.4),
    annotate("text", x = xs + ancho / 2, y = y - alto / 2, label = valores,
             size = tam, colour = color, family = letra)
  )
}

# Forma de los cinco tipos de objetos, con los ejemplos del capítulo
fig_tipos_objetos <- function() {
  num <- tono_azul; txt <- tono_rosa; niv <- tono_ocre
  a <- 0.46
  p <- function(...) celdas(..., ancho = a, alto = 0.42, tam = 2.5)
  titulo <- function(x, y, nombre, detalle) {
    list(rotulo(x, y, nombre, h = 0, negrita = TRUE, tam = 3.1),
         rotulo(x, y - 0.33, detalle, h = 0, tam = 2.5))
  }
  tabla <- function(x, y, ...) lapply(1:3, function(i) p(c(i, i + 3, i + 6), x, y - 0.42 * (i - 1), ...))
  temperaturas <- c("Alta", "Baja", "Alta", "Media", "Baja")
  lienzo(6.5) +
    titulo(0.05, 6.3, "Vector", "Una fila de elementos del mismo tipo") +
    p(1:5, 0.05, 5.6, num) +
    titulo(5.3, 6.3, "Factor", "Categorías con niveles definidos") +
    celdas(temperaturas, 5.3, 5.6, niv, ancho = 0.72, alto = 0.42, tam = 2.5) +
    rotulo(5.3, 4.95, "Niveles: Baja < Media < Alta", h = 0, tam = 2.5) +
    titulo(0.05, 4.3, "Matriz", "Filas y columnas del mismo tipo") +
    tabla(0.05, 3.6, num) +
    titulo(5.3, 4.3, "Data frame", "Columnas que pueden ser de tipos distintos") +
    dibujar_tabla(data.frame(numeros = 1:3, letras = letters[1:3], temperaturas = temperaturas[1:3]),
                  5.3, 3.63, c(1.1, 1, 1.5), por_columnas(c(num, txt, niv), 3),
                  encabezado = "#ECE7E9", alto = 0.4, tam = 2.5) +
    titulo(0.05, 1.9, "Lista", "Objetos de cualquier tipo y tamaño") +
    annotate("rect", xmin = 0.05, xmax = 7.95, ymin = 0.05, ymax = 1.35, fill = NA,
             colour = tinta, linewidth = 0.5, linetype = "22") +
    p(1:5, 0.25, 0.91, num) + p(letters[1:5], 3.05, 0.91, txt) +
    lapply(1:3, function(i) celdas(c(i, i + 3, i + 6), 6.1, 1.25 - 0.36 * (i - 1), num,
                                   ancho = a, alto = 0.36, tam = 2.4)) +
    annotate("rect", xmin = 8.35, xmax = 8.6, ymin = c(1.1, 0.6, 0.1), ymax = c(1.35, 0.85, 0.35),
             fill = c(num, txt, niv), colour = gris, linewidth = 0.3) +
    rotulo(8.72, c(1.225, 0.725, 0.225), c("Número", "Texto", "Factor"), h = 0, tam = 2.6)
}

# Operaciones elemento por elemento: con un número y con otro vector
fig_suma_vectores <- function(a, b) {
  x <- 2.35; ancho <- 0.95
  fila <- function(v, y, fondo, texto, signo = "") {
    c(celdas(v, x, y, fondo, ancho), list(mono(x - 0.55, y - 0.25, texto, h = 1, v = 0.5, tam = 2.6),
                                          rotulo(x - 0.28, y - 0.25, signo, negrita = TRUE, tam = 3.6)))
  }
  linea <- function(y) annotate("segment", x = x, xend = x + 6 * ancho, y = y, yend = y, linewidth = 0.7)
  lienzo(4.9) +
    fila(a, 4.85, tono_azul, "mi_vector") +
    fila(rep(1, 6), 4.25, "#F4F1F2", "1", "+") + linea(3.68) +
    fila(a + 1, 3.6, tono_verde, "", "=") +
    rotulo(8.25, 4, "El número se repite\nen cada posición", h = 0, tam = 2.4) +
    fila(a, 2.25, tono_azul, "mi_vector") +
    fila(b, 1.65, tono_rosa, "otro_vector", "+") + linea(1.08) +
    fila(a + b, 1, tono_verde, "", "=") +
    rotulo(8.25, 1.4, "Se suman las\nposiciones iguales", h = 0, tam = 2.4)
}

# Elementos que devuelve un índice
#   casos   lista con nombre: el código y las posiciones que selecciona
fig_seleccion <- function(v, casos) {
  alto <- 0.95 + 0.95 * length(casos)
  x <- 3.1; ancho <- 0.72
  p <- lienzo(alto) +
    rotulo(x + ancho * (seq_along(v) - 0.5), alto - 0.2, paste0("[", seq_along(v), "]"), tam = 2.6) +
    rotulo(x - 0.25, alto - 0.2, "Posición", h = 1, tam = 2.6)
  for (i in seq_along(casos)) {
    y <- alto - 0.5 - 0.95 * (i - 1)
    dentro <- seq_along(v) %in% casos[[i]]
    p <- p +
      mono(x - 0.25, y - 0.25, names(casos)[i], h = 1, v = 0.5, tam = 2.5) +
      celdas(v, x, y, ifelse(dentro, tono_rosa, "white"), ancho,
             color = ifelse(dentro, tinta, "#7F7479")) +
      flecha(x + 6 * ancho + 0.15, y - 0.25, x + 6 * ancho + 0.6, y - 0.25, magenta) +
      celdas(v[dentro], x + 6 * ancho + 0.75, y, tono_rosa, 0.45, tam = 2.6)
  }
  p
}

# Vector, resultado de la comparación y elementos que quedan
fig_condicion <- function(v, limite) {
  x <- 3.1; ancho <- 1.05
  cumple <- v > limite
  centro <- x + ancho * (which(cumple) - 0.5)
  lienzo(3.3) +
    celdas(v, x, 3.2, ifelse(cumple, tono_rosa, "white"), ancho) +
    celdas(cumple, x, 2.1, ifelse(cumple, tono_rosa, "white"), ancho,
           color = ifelse(cumple, tinta, "#7F7479"), tam = 2.6) +
    celdas(v[cumple], centro[1] - ancho / 2, 1, tono_rosa, ancho) +
    flecha(x + ancho * (seq_along(v) - 0.5), 2.62, x + ancho * (seq_along(v) - 0.5), 2.18, gris) +
    flecha(centro, 1.52, centro, 1.08, magenta) +
    mono(x - 0.25, c(2.95, 1.85), c("mi_vector", sprintf("mi_vector > %s", limite)), h = 1, v = 0.5, tam = 2.5) +
    mono(0.05, 0.75, sprintf("mi_vector[mi_vector > %s]", limite), v = 0.5, tam = 2.5)
}

# Capítulo 3 --------------------------------------------------------------

# group_by() y summarise() en tres pasos: la tabla, los grupos y el resumen
fig_grupos <- function(datos, resumen, tonos, anchos) {
  grupos <- split(datos, datos$year)
  ancho <- sum(anchos)
  x2 <- 3.85; x3 <- 8.15
  lienzo(4.1) +
    rotulo(c(ancho / 2 + 0.05, x2 + ancho / 2, x3 + 0.9), 3.9,
           c("Tabla original", "Un grupo por año", "Resumen"), negrita = TRUE, tam = 2.7) +
    dibujar_tabla(datos, 0.05, 3.1, anchos, por_filas(tonos[as.character(datos$year)], 3), alto = 0.46, tam = 2.5) +
    dibujar_tabla(grupos[[1]], x2, 3.5, anchos, por_filas(rep(tonos[1], 2), 3), alto = 0.46, tam = 2.5) +
    dibujar_tabla(grupos[[2]], x2, 1.65, anchos, por_filas(rep(tonos[2], 2), 3), alto = 0.46, tam = 2.5) +
    dibujar_tabla(resumen, x3, 2.65, c(0.8, 1), por_filas(tonos, 2), alto = 0.46, tam = 2.5) +
    flecha(ancho + 0.12, 2.1, x2 - 0.08, 2.75) + flecha(ancho + 0.12, 1.8, x2 - 0.08, 1.1) +
    flecha(x2 + ancho + 0.08, 2.75, x3 - 0.08, 2.05) + flecha(x2 + ancho + 0.08, 0.9, x3 - 0.08, 1.5) +
    mono(c(1.6, x3 + 0.9), 0.15, c("group_by(year)", "summarise(...)"), h = 0.5, v = 0.5, tam = 2.6)
}

# Capas de ggplot2 como láminas apiladas, cada una con lo que aporta
fig_capas <- function() {
  x0 <- 2.7; ancho <- 3.7; sesgo <- 0.95; alto <- 0.8
  base <- 0.12 + 1.03 * 0:6
  # Pasa de la lámina (u y v de 0 a 1) al lienzo
  en <- function(i, u, v) data.frame(x = x0 + ancho * u + sesgo * v, y = base[i] + alto * v)
  lamina <- function(i, u = c(0, 1), v = c(0, 1), fill = "white", colour = gris, alpha = 0.93) {
    d <- en(i, u[c(1, 2, 2, 1)], v[c(1, 1, 2, 2)])
    annotate("polygon", x = d$x, y = d$y, fill = fill, colour = colour, alpha = alpha, linewidth = 0.4)
  }
  linea <- function(i, u, v, u2, v2, color = tinta, grosor = 0.5, ...) {
    a <- en(i, u, v); b <- en(i, u2, v2)
    annotate("segment", x = a$x, y = a$y, xend = b$x, yend = b$y, colour = color, linewidth = grosor, ...)
  }
  punta <- grid::arrow(length = grid::unit(4, "pt"), type = "closed")
  u <- c(0.14, 0.2, 0.27, 0.31, 0.38, 0.44, 0.56, 0.62, 0.68, 0.75, 0.82, 0.9)
  v <- c(0.2, 0.36, 0.24, 0.46, 0.38, 0.56, 0.48, 0.7, 0.58, 0.8, 0.66, 0.84)
  puntos <- function(i, color, tam = 1.3) {
    d <- en(i, u, v)
    annotate("point", x = d$x, y = d$y, colour = color, size = tam)
  }
  ejes <- en(2, c(0.9, 0.14), c(0.34, 0.84))
  lienzo(7.3) +
    # Datos: una tabla
    lamina(1) + lamina(1, v = c(0.78, 1), fill = tono_azul) +
    linea(1, 0, c(0.26, 0.52), 1, c(0.26, 0.52), gris, 0.3) +
    linea(1, 1:3 / 4, 0, 1:3 / 4, 1, gris, 0.3) +
    # Estética: qué variable va en cada eje
    lamina(2) + linea(2, 0.08, 0.12, 0.95, 0.12, arrow = punta) + linea(2, 0.08, 0.12, 0.08, 0.92, arrow = punta) +
    rotulo(ejes$x, ejes$y, c("x", "y"), tam = 2.9, negrita = TRUE) +
    # Geometría, facetas, estadísticas y coordenadas
    lamina(3) + puntos(3, magenta) +
    lamina(4, fill = "#F4F1F2", colour = NA) + lamina(4, c(0, 0.48), alpha = 1) + lamina(4, c(0.52, 1), alpha = 1) +
    puntos(4, magenta, 1) +
    lamina(5) + puntos(5, "#D9C9D0", 1) + linea(5, 0.08, 0.2, 0.94, 0.84, azul, 1.1) +
    lamina(6) + linea(6, 0, 1:3 / 4, 1, 1:3 / 4, gris, 0.4) + linea(6, 1:5 / 6, 0, 1:5 / 6, 1, gris, 0.4) +
    # Tema: el fondo, los márgenes y el título
    lamina(7, fill = tono_azul) + lamina(7, c(0.08, 0.95), c(0.14, 0.7), colour = NA) +
    linea(7, 0.08, 0.85, 0.5, 0.85, tinta, 1.2) +
    rotulo(2.45, base + alto / 2, c("Datos", "Estética", "Geometría", "Facetas", "Estadísticas",
                                    "Coordenadas", "Tema"), h = 1, negrita = TRUE, tam = 3.1) +
    mono(7.55, base + alto / 2, c("ggplot(datos)", "aes()", "geom_*()", "facet_*()", "stat_*()",
                                  "coord_*()", "theme()"), v = 0.5, tam = 2.7)
}

# Gráfico que corresponde a cada pregunta
fig_elegir_grafico <- function() {
  x <- c(1, 3, 5, 7, 9)
  izq <- x - 0.7; piso <- 1.6
  nube <- withr::with_seed(4, {
    a <- runif(18); data.frame(a, b = 0.12 + 0.76 * a + rnorm(18, 0, 0.09))
  })
  altos <- c(0.2, 0.45, 0.8, 1.1, 0.85, 0.5, 0.2)
  tiempo <- c(0.2, 0.42, 0.55, 0.85, 0.95, 1.15)
  mitad <- c(0.35, 0.7, 0.95)   # medianas de los tres grupos
  xc <- izq[4] + c(0.2, 0.7, 1.2)
  lienzo(4.4) +
    annotate("rect", xmin = x - 0.93, xmax = x + 0.93, ymin = 0.05, ymax = 4.35, fill = "white",
             colour = gris, linewidth = 0.4) +
    annotate("rect", xmin = x - 0.93, xmax = x + 0.93, ymin = 3.3, ymax = 4.35, fill = tono_azul,
             colour = gris, linewidth = 0.4) +
    rotulo(x, 3.83, c("Una variable\ncategórica", "Una variable\nnumérica", "Una variable\nen el tiempo",
                      "Una numérica\nen varios grupos", "Dos variables\nnuméricas"), tam = 2.4) +
    annotate("segment", x = izq, xend = izq + 1.4, y = piso, yend = piso, colour = gris) +
    # Barras
    annotate("rect", xmin = izq[1] + c(0.08, 0.53, 0.98), xmax = izq[1] + c(0.42, 0.87, 1.32), ymin = piso,
             ymax = piso + c(1.2, 0.8, 0.45), fill = magenta) +
    # Histograma
    annotate("rect", xmin = izq[2] + 0.2 * 0:6, xmax = izq[2] + 0.2 * 1:7, ymin = piso, ymax = piso + altos,
             fill = azul, colour = "white", linewidth = 0.3) +
    # Líneas
    annotate("path", x = izq[3] + 0.1 + 0.24 * 0:5, y = piso + tiempo, colour = magenta, linewidth = 0.8) +
    annotate("point", x = izq[3] + 0.1 + 0.24 * 0:5, y = piso + tiempo, colour = magenta, size = 1.3) +
    # Cajas
    annotate("segment", x = xc, xend = xc, y = piso + mitad - 0.3, yend = piso + mitad + 0.4) +
    annotate("rect", xmin = xc - 0.15, xmax = xc + 0.15, ymin = piso + mitad - 0.15, ymax = piso + mitad + 0.2,
             fill = tono_azul, colour = tinta, linewidth = 0.4) +
    annotate("segment", x = xc - 0.15, xend = xc + 0.15, y = piso + mitad, yend = piso + mitad, linewidth = 0.8) +
    # Dispersión
    annotate("segment", x = izq[5], xend = izq[5], y = piso, yend = piso + 1.4, colour = gris) +
    annotate("point", x = izq[5] + 0.1 + 1.2 * nube$a, y = piso + 0.05 + 1.25 * nube$b, colour = magenta, size = 1) +
    rotulo(x, 1.1, c("Barras", "Histograma", "Líneas", "Cajas", "Dispersión"), negrita = TRUE) +
    mono(x, 0.55, c("geom_bar()", "geom_histogram()", "geom_line()", "geom_boxplot()", "geom_point()"),
         h = 0.5, v = 0.5, tam = 2)
}

# Capítulo 4 --------------------------------------------------------------

# Histograma con los países separados en dos grupos por el color
histo_grupos <- function(datos, grupo, colores, alto = 47, bajo = 0) {
  ggplot(datos, aes(x = lifeExp)) +
    geom_histogram(aes(fill = {{ grupo }}), binwidth = 5, boundary = 40, color = "white") +
    scale_fill_manual(values = colores, guide = "none") +
    scale_y_continuous(limits = c(bajo, alto), expand = c(0, 0), breaks = seq(0, 40, 10)) +
    labs(x = "Esperanza de vida (años)", y = "Número de países")
}

# La media como punto de apoyo: las distancias de cada lado suman lo mismo
fig_equilibrio <- function(datos) {
  media <- mean(datos$lifeExp)
  datos$lado <- datos$lifeExp > media
  suma <- tapply(abs(datos$lifeExp - media), datos$lado, sum)
  texto <- sprintf("%d países que\nsuman %s%.0f años\nde distancia", table(datos$lado),
                   c("\u2212", "+"), suma)
  histo_grupos(datos, lado, c("#CFC5CA", gris), bajo = -5.5) +
    annotate("segment", x = 33, xend = 101, y = 0, yend = 0, colour = tinta, linewidth = 1.2) +
    annotate("polygon", x = media + c(0, -1.7, 1.7), y = c(-0.3, -5.2, -5.2), fill = magenta) +
    marca(media, 47, magenta, grosor = 1) +
    rotulo(media - 0.8, 44, sprintf("Media: %.1f años", media), h = 1, negrita = TRUE) +
    rotulo(c(34, 86.3), 30, texto, h = 0) +
    scale_x_continuous(limits = c(32, 102), breaks = seq(40, 80, 10), expand = c(0, 0))
}

# La mediana como división en dos mitades con la misma cantidad de países
fig_mitades <- function(datos) {
  mediana <- median(datos$lifeExp)
  datos$lado <- datos$lifeExp > mediana
  n <- table(datos$lado)
  histo_grupos(datos, lado, c("#CFC5CA", gris)) +
    marca(mediana, 47, azul, grosor = 1) +
    rotulo(mediana - 0.8, 44, sprintf("Mediana: %.1f años", mediana), h = 1, negrita = TRUE) +
    rotulo(c(45, 86.3), 27, sprintf("%d países\n%.0f %% de los datos", n, 100 * n / sum(n)), h = 0) +
    scale_x_continuous(limits = c(32, 102), breaks = seq(40, 80, 10), expand = c(0, 0))
}

# Países a menos de una desviación estándar de la media
fig_desviacion <- function(datos) {
  media <- mean(datos$lifeExp); de <- sd(datos$lifeExp)
  datos$cerca <- abs(datos$lifeExp - media) < de
  n <- sum(datos$cerca)
  tramo <- function(signo) {
    list(annotate("segment", x = media, xend = media + signo * de, y = 47, yend = 47, colour = tinta,
                  linewidth = 0.5, arrow = grid::arrow(length = grid::unit(5, "pt"), type = "closed")),
         rotulo(media + signo * de / 2, 49.6, sprintf("%s%.1f años", if (signo > 0) "+" else "\u2212", de)))
  }
  p <- histo_grupos(datos, cerca, c("#CFC5CA", azul), alto = 58)
  # La franja va detrás de las barras
  p$layers <- c(annotate("rect", xmin = media - de, xmax = media + de, ymin = 0, ymax = 53,
                         fill = tono_azul, alpha = 0.6), p$layers)
  p + marca(media, 53, magenta, grosor = 1) + tramo(-1) + tramo(1) +
    rotulo(media, 55.6, sprintf("Media: %.1f", media), negrita = TRUE) +
    rotulo(81, 40, sprintf("%d de los %d países\n(%.0f %%) están a menos\nde una desviación\nestándar de la media",
                           n, nrow(datos), 100 * n / nrow(datos)), h = 0) +
    scale_x_continuous(limits = c(35, 102), breaks = seq(40, 80, 10), expand = c(0, 0))
}

# Diagrama de caja debajo de los datos de los que sale
fig_partes_caja <- function(valores) {
  q <- quantile(valores, c(0.25, 0.5, 0.75), names = FALSE)
  lejos <- valores < q[1] - 1.5 * (q[3] - q[1]) | valores > q[3] + 1.5 * (q[3] - q[1])
  bigotes <- range(valores[!lejos])
  datos <- 2.35   # altura de la fila de datos
  corchete <- function(x1, x2, y) {
    list(annotate("segment", x = x1, xend = x2, y = y, yend = y),
         annotate("segment", x = c(x1, x2), xend = c(x1, x2), y = y, yend = y - 0.13))
  }
  ggplot() +
    annotate("segment", x = c(bigotes, q), xend = c(bigotes, q), y = datos - 0.15, yend = 0.5,
             colour = gris, linetype = "22", linewidth = 0.35) +
    annotate("point", x = valores, y = datos, colour = ifelse(lejos, magenta, azul), size = 2.2) +
    rotulo(0.4, datos + 0.42, "Datos", h = 0, negrita = TRUE) +
    corchete(q[1], q[3], datos + 0.42) +
    rotulo(mean(q[c(1, 3)]), datos + 0.72, "50 % central de los datos (IQR)") +
    annotate("segment", x = c(bigotes[1], q[3]), xend = c(q[1], bigotes[2]), y = 0, yend = 0) +
    annotate("segment", x = bigotes, xend = bigotes, y = -0.2, yend = 0.2) +
    annotate("rect", xmin = q[1], xmax = q[3], ymin = -0.45, ymax = 0.45, fill = "#D5DAFA", colour = tinta) +
    annotate("segment", x = q[2], xend = q[2], y = -0.45, yend = 0.45, linewidth = 1.2) +
    annotate("point", x = valores[lejos], y = 0, colour = magenta, size = 2.2) +
    rotulo(q[1] - 0.1, -0.75, "Q1\nPercentil 25", h = 1, v = 1) +
    rotulo(q[2], -0.75, "Mediana", v = 1, negrita = TRUE) +
    rotulo(q[3] + 0.1, -0.75, "Q3\nPercentil 75", h = 0, v = 1) +
    rotulo(bigotes[1], 1.3, "Bigote: dato más lejano\nhasta Q1 \u2212 1.5 × IQR", h = 0) +
    guia(bigotes[1] + 0.5, 0.95, bigotes[1] + 0.12, 0.25) +
    rotulo(bigotes[2] - 0.15, 1.3, "Bigote: dato más lejano\nhasta Q3 + 1.5 × IQR", h = 1) +
    guia(bigotes[2] - 0.5, 0.95, bigotes[2] - 0.12, 0.25) +
    rotulo(valores[lejos], -0.75, "Valor\natípico", v = 1) +
    guia(valores[lejos], -0.68, valores[lejos], -0.2) +
    coord_cartesian(xlim = c(0.3, 14.1), ylim = c(-1.45, 3.3), expand = FALSE) +
    theme_void()
}

# Una tercera variable explica la correlación entre otras dos
fig_variable_oculta <- function() {
  lienzo(3.9) +
    caja(5, 3.2, 3, 1.1, "Verano", "Variable oculta", relleno = tono_ocre) +
    caja(1.9, 0.75, 3.5, 1.1, "Venta de helado", "Aumenta") +
    caja(8.1, 0.75, 3.5, 1.1, "Accidentes en la playa", "Aumentan") +
    flecha(3.9, 2.55, 2.4, 1.42) + flecha(6.1, 2.55, 7.6, 1.42) +
    rotulo(2.85, 2.15, "Causa", h = 1, negrita = TRUE) + rotulo(7.15, 2.15, "Causa", h = 0, negrita = TRUE) +
    annotate("segment", x = 3.8, xend = 6.2, y = 0.75, yend = 0.75, colour = magenta,
             linetype = "22", linewidth = 0.7) +
    rotulo(5, 1.03, "Correlación") + rotulo(5, 0.45, "sin causalidad")
}

# Proporciones sobre el total y por fila de una tabla de contingencia
fig_proporciones <- function(tabla) {
  paneles <- c("Sobre el total: toda la tabla suma 1", "Por fila: cada continente suma 1")
  partes <- list(prop.table(tabla), prop.table(tabla, margin = 1))
  d <- do.call(rbind, lapply(1:2, function(i) {
    data.frame(as.data.frame(partes[[i]], responseName = "p"), panel = paneles[i])
  }))
  suma <- aggregate(p ~ Var1 + panel, d, sum)
  d$panel <- factor(d$panel, paneles); suma$panel <- factor(suma$panel, paneles)
  d$Var1 <- factor(d$Var1, rev(rownames(tabla)))
  columnas <- c(colnames(tabla), "Suma")
  ggplot(d, aes(factor(Var2, columnas), Var1)) +
    geom_tile(aes(fill = p), colour = "white", linewidth = 0.8) +
    geom_text(aes(label = sprintf("%.2f", p), colour = p > 0.55), size = 2.7) +
    geom_text(data = suma, aes(x = "Suma", label = sprintf("%.2f", p)), size = 2.7, fontface = "bold") +
    facet_wrap(~panel) +
    scale_fill_gradient(low = "#FBF5F7", high = magenta, limits = c(0, 1), guide = "none") +
    scale_colour_manual(values = c(tinta, "white"), guide = "none") +
    scale_x_discrete(limits = columnas, position = "top") +
    labs(x = NULL, y = NULL) +
    theme(panel.grid.major = element_blank(), strip.placement = "outside",
          strip.text = element_text(size = 7.5))
}

# Capítulo 9 --------------------------------------------------------------

# Vector antes y después de una función, una fila por función
#   casos   lista con codigo, antes y despues, y los fondos de las celdas
fig_funciones_vector <- function(casos, ancho = 0.5, x_antes = 2.35, x_despues = 6.3, paso = 0.75) {
  alto <- paso * length(casos)
  fondo <- function(f) if (is.null(f)) tono_azul else f
  p <- lienzo(alto)
  for (i in seq_along(casos)) {
    k <- casos[[i]]
    y <- alto - 0.12 - paso * (i - 1)
    fin <- x_antes + ancho * length(k$antes)
    p <- p + mono(0.05, y - 0.25, k$codigo, v = 0.5, tam = 2.4) +
      celdas(k$antes, x_antes, y, fondo(k$fondo_antes), ancho, tam = 2.6) +
      flecha(fin + 0.12, y - 0.25, x_despues - 0.12, y - 0.25) +
      celdas(k$despues, x_despues, y, fondo(k$fondo_despues), ancho, tam = 2.6)
  }
  p
}

# Lo que devuelven los corchetes en un data frame
fig_corchetes <- function(datos) {
  anchos <- c(0.85, 0.6, 0.95)
  casos <- list("[2, ]" = list(2, 1:3, "Una fila"),
                "[, c(1, 3)]" = list(seq_len(nrow(datos)), c(1, 3), "Dos columnas"),
                "[2, 3]" = list(2, 3, "Una celda"))
  alto <- 0.95 + 0.45 * (nrow(datos) + 1)
  p <- lienzo(alto)
  for (i in 1:3) {
    k <- casos[[i]]; x <- 0.1 + 3.7 * (i - 1)
    fondos <- matrix(NA, nrow(datos), 3); fondos[k[[1]], k[[2]]] <- tono_rosa
    p <- p + mono(x + 1.2, alto - 0.2, names(casos)[i], h = 0.5, v = 0.5, tam = 2.9, negrita = TRUE) +
      rotulo(x + 1.2, alto - 0.55, k[[3]], tam = 2.6) +
      dibujar_tabla(datos, x, alto - 0.85, anchos, fondos, is.na(fondos), alto = 0.45, tam = 2.5)
  }
  p
}

# rbind() agrega filas y cbind() agrega columnas
fig_unir_tablas <- function() {
  base <- data.frame(Nombre = c("Ana", "Luis"), Edad = c(23, 36))
  tabla <- function(d, x, y, anchos, fondo, ...) {
    dibujar_tabla(d, x, y, anchos, matrix(fondo, nrow(d), ncol(d)), encabezado = fondo, alto = 0.45, tam = 2.5)
  }
  a <- c(0.95, 0.7)
  signo <- function(x, y, s) rotulo(x, y, s, negrita = TRUE, tam = 4)
  juntas <- c(tono_azul, tono_azul, tono_rosa)
  oscar <- data.frame(Nombre = "Oscar", Edad = 28)
  salario <- data.frame(Salario = c(1200, 2340))
  lienzo(4.1) +
    mono(c(2.4, 7.6), 3.9, c("rbind()", "cbind()"), h = 0.5, v = 0.5, tam = 2.9, negrita = TRUE) +
    rotulo(c(2.4, 7.6), 3.55, c("Agrega filas", "Agrega columnas"), tam = 2.6) +
    annotate("segment", x = 5, xend = 5, y = 0.05, yend = 3.7, colour = suave) +
    # Filas: una tabla debajo de la otra
    tabla(base, 0.1, 3.1, a, tono_azul) + signo(0.92, 1.5, "+") +
    tabla(oscar, 0.1, 1.25, a, tono_rosa) + flecha(2, 1.72, 2.75, 1.72) +
    dibujar_tabla(rbind(base, oscar), 3, 2.62, a, por_filas(juntas, 2), alto = 0.45, tam = 2.5) +
    # Columnas: una tabla al lado de la otra
    tabla(base, 5.95, 3.25, a, tono_azul) + signo(7.9, 2.57, "+") +
    tabla(salario, 8.2, 3.25, 1.05, tono_rosa) + flecha(7.6, 1.83, 7.6, 1.47) +
    dibujar_tabla(cbind(base, salario), 6.25, 1.4, c(a, 1.05), por_columnas(juntas, 2), alto = 0.45, tam = 2.5)
}

# Eliminar las filas con valores perdidos o imputarlos
fig_perdidos <- function() {
  d <- data.frame(edad = c("25", "31", NA, "42"), ingreso = c("1500", NA, "2000", "2500"))
  a <- c(0.9, 1.1)
  vacias <- matrix(NA, 4, 2); vacias[is.na(as.matrix(d))] <- tono_rosa
  lleno <- d; lleno$edad[3] <- "34"; lleno$ingreso[2] <- "1800"
  puestas <- vacias; puestas[!is.na(puestas)] <- tono_verde
  lienzo(3.6) +
    rotulo(1.05, 3.35, "Datos con NA", negrita = TRUE) + dibujar_tabla(d, 0.05, 2.85, a, vacias, alto = 0.45) +
    flecha(2.2, 2.05, 3.4, 2.55) + flecha(2.2, 1.35, 3.4, 0.95) +
    mono(3.6, c(2.75, 1.08), c("drop_na()", "mice()"), v = 0.5, tam = 2.9, negrita = TRUE) +
    rotulo(3.6, c(2.4, 0.73), c("Quita las filas\nincompletas", "Completa los valores\nperdidos"), h = 0, v = 0.8, tam = 2.6) +
    flecha(5.9, 2.6, 6.6, 2.6) + flecha(5.9, 0.95, 6.6, 0.95) +
    dibujar_tabla(d[c(1, 4), ], 6.8, 3.4, a, alto = 0.4) +
    dibujar_tabla(lleno, 6.8, 2.05, a, puestas, alto = 0.4) +
    rotulo(9, c(2.8, 1.05), c("2 filas", "4 filas"), h = 0, negrita = TRUE)
}

# Una columna de texto separada en dos
fig_separar <- function() {
  d <- data.frame(nombre_completo = c("Ana Perez", "Mario Vargas", "Lucia Huerta"))
  partes <- data.frame(nombre = c("Ana", "Mario", "Lucia"), apellido = c("Perez", "Vargas", "Huerta"))
  lienzo(2.1) +
    dibujar_tabla(d, 0.05, 2.05, 2.7) + flecha(2.95, 1.05, 5.6, 1.05) +
    mono(4.27, 1.35, "separate()", h = 0.5, v = 0.5, tam = 2.9, negrita = TRUE) +
    dibujar_tabla(partes, 5.8, 2.05, c(1.9, 1.9), por_columnas(c(tono_azul, tono_rosa), 3))
}

# De una columna por pregunta a una fila por pregunta
fig_formato_largo <- function() {
  ancho <- data.frame(nombre = c("Ana", "Mario"), puntaje_1 = c(4, 2), puntaje_2 = c(5, 3), puntaje_3 = c(3, 4))
  largo <- data.frame(nombre = rep(ancho$nombre, each = 3), pregunta = rep(names(ancho)[-1], 2),
                      puntaje = c(t(ancho[-1])))
  tonos <- c(tono_azul, tono_rosa, tono_ocre)
  fondos <- cbind(NA, rep(tonos, 2), rep(tonos, 2))
  lienzo(3.75) +
    rotulo(2.3, 3.55, "Formato ancho: una fila por persona", negrita = TRUE, tam = 2.6) +
    dibujar_tabla(ancho, 0.05, 2.55, c(0.95, 1.18, 1.18, 1.18), por_columnas(c(NA, tonos), 2), encabezado = "#ECE7E9",
                  alto = 0.45, tam = 2.4) +
    flecha(4.7, 1.9, 5.9, 1.9) + mono(4.55, 0.85, "pivot_longer()", h = 0.5, v = 0.5, tam = 2.7, negrita = TRUE) +
    guia(5.05, 1.05, 5.3, 1.75) +
    rotulo(8, 3.55, "Formato largo: una fila por respuesta", negrita = TRUE, tam = 2.6) +
    dibujar_tabla(largo, 6.1, 3.3, c(1.1, 1.5, 1.2), fondos, encabezado = "#ECE7E9", alto = 0.45, tam = 2.4)
}

# distinct(), count() y slice() sobre la misma tabla
fig_otros_verbos <- function() {
  d <- data.frame(ID = c(1, 2, 2, 3), Educacion = c("Primaria", "Superior", "Superior", "Superior"))
  a <- c(0.6, 1.4); n <- 0.42
  y <- c(4.75, 2.75, 1.25)
  lienzo(4.85) +
    rotulo(1.05, 3.85, "Datos", negrita = TRUE) +
    dibujar_tabla(d, 0.05, 3.55, a, por_filas(c(NA, tono_rosa, tono_rosa, NA), 2), alto = 0.46) +
    flecha(2.2, 2.9, 3.05, 3.8) + flecha(2.2, 2.4, 3.05, 2.2) + flecha(2.2, 1.9, 3.05, 0.75) +
    mono(3.2, c(4.05, 2.3, 0.8), c("distinct()", "count(Educacion)", "slice(1:2)"), v = 0.5, tam = 2.6, negrita = TRUE) +
    rotulo(3.2, c(3.7, 1.95, 0.45), c("Quita las filas repetidas", "Cuenta las filas por categoría", "Toma filas por su posición"),
           h = 0, tam = 2.6) +
    dibujar_tabla(d[-3, ], 7.6, y[1], a, por_filas(c(NA, tono_rosa, NA), 2), alto = n) +
    dibujar_tabla(data.frame(Educacion = c("Primaria", "Superior"), n = c(1, 3)), 7.6, y[2], c(1.4, 0.6), alto = n) +
    dibujar_tabla(d[1:2, ], 7.6, y[3], a, por_filas(c(NA, tono_rosa), 2), alto = 0.4)
}

# Condiciones de case_when() evaluadas en orden para cada valor
fig_casos <- function() {
  x <- 3.2 + 1.3 * 0:4
  grupo <- c("Baja", "Baja", "Media", "Alta", "Alta")
  tono <- c(Baja = "#F6E7ED", Media = "#E3B9CA", Alta = "#C4708F")[grupo]
  lienzo(2.6) +
    rotulo(2.9, c(2.25, 0.35), c("Satisfaccion", "Satisfaccion_Categoria"), h = 1, negrita = TRUE, tam = 2.6) +
    celdas(1:5, x[1], 2.5, tono, 1.3) +
    flecha(c(3.2 + 1.3, x[3] + 0.65, x[4] + 1.3), 1.95, c(3.2 + 1.3, x[3] + 0.65, x[4] + 1.3), 0.7) +
    annotate("label", x = c(4.5, 6.45, 8.4), y = 1.38, label = c("TRUE", "== 3", ">= 4"), family = "mono",
             size = 2.6, colour = tinta, fill = "white", linewidth = 0) +
    annotate("rect", xmin = c(3.2, x[3], x[4]), xmax = c(x[3], x[4], 9.7), ymin = 0.1, ymax = 0.6,
             fill = unique(tono), colour = gris, linewidth = 0.4) +
    rotulo(c(4.5, 6.45, 8.4), 0.35, unique(grupo), negrita = TRUE)
}

# Efecto de cada argumento visual de ggplot2, con tres valores de ejemplo
fig_argumentos <- function() {
  nombres <- c("color", "fill", "alpha", "size", "linewidth", "shape", "linetype", "stroke")
  valores <- list(c("magenta", "azul", "ocre"), c("magenta", "azul", "ocre"), c("0.2", "0.5", "1"), c("1", "3", "5"),
                  c("0.3", "1", "2"), c("16", "17", "15"), c("solid", "dashed", "dotted"), c("0.3", "1", "2"))
  tres <- c(magenta, azul, ocre)
  col <- (seq_along(nombres) - 1) %/% 4; fila <- (seq_along(nombres) - 1) %% 4
  x0 <- 0.05 + 5.05 * col; y0 <- 4.75 - 1.2 * fila
  px <- function(i) x0[i] + c(1.95, 3.05, 4.15); py <- function(i) rep(y0[i] - 0.42, 3)
  punto <- function(i, ...) annotate("point", x = px(i), y = py(i), ...)
  trazo <- function(i, ...) annotate("segment", x = px(i) - 0.38, xend = px(i) + 0.38, y = py(i), yend = py(i), ...)
  barra <- function(i, ...) annotate("rect", xmin = px(i) - 0.26, xmax = px(i) + 0.26, ymin = py(i) - 0.22, ymax = py(i) + 0.22, ...)
  lienzo(4.8) +
    annotate("rect", xmin = x0, xmax = x0 + 4.8, ymin = y0 - 1.1, ymax = y0, fill = "white", colour = gris, linewidth = 0.4) +
    mono(x0 + 0.12, y0 - 0.55, nombres, v = 0.5, tam = 2.8, negrita = TRUE) +
    barra(1, fill = "white", colour = tres, linewidth = 1) + barra(2, fill = tres) +
    punto(3, colour = magenta, alpha = c(0.2, 0.5, 1), size = 5) + punto(4, colour = magenta, size = c(1, 3, 5)) +
    trazo(5, colour = magenta, linewidth = c(0.3, 1, 2)) + punto(6, colour = magenta, shape = c(16, 17, 15), size = 3.4) +
    trazo(7, colour = magenta, linewidth = 0.8, linetype = c("solid", "dashed", "dotted")) +
    punto(8, colour = magenta, fill = tono_rosa, shape = 21, size = 4, stroke = c(0.3, 1, 2)) +
    lapply(seq_along(nombres), function(i) rotulo(px(i), y0[i] - 0.88, valores[[i]], tam = 2.4))
}

# Combinación de gráficos con los operadores de patchwork
fig_operadores <- function() {
  panel <- function(x, y, ancho, alto, nombre, fondo) caja(x + ancho / 2, y + alto / 2, ancho, alto, nombre, relleno = fondo)
  x <- c(0.05, 3.6, 7.15); w <- 2.8
  lienzo(2.95) +
    mono(x + w / 2, 2.75, c("p1 | p2", "p1 / p2", "(p1 | p2) / p3"), h = 0.5, v = 0.5, tam = 2.9, negrita = TRUE) +
    panel(x[1], 0.05, 1.35, 2.4, "p1", tono_azul) + panel(x[1] + 1.45, 0.05, 1.35, 2.4, "p2", tono_rosa) +
    panel(x[2], 1.3, w, 1.15, "p1", tono_azul) + panel(x[2], 0.05, w, 1.15, "p2", tono_rosa) +
    panel(x[3], 1.3, 1.35, 1.15, "p1", tono_azul) + panel(x[3] + 1.45, 1.3, 1.35, 1.15, "p2", tono_rosa) +
    panel(x[3], 0.05, w, 1.15, "p3", tono_ocre)
}

# Escenas ------------------------------------------------------------------
#
# Cada concepto se dibuja con una situación o un objeto cotidiano. Estas son
# las piezas que se repiten.

# Polígono, línea, círculos y rectángulo de esquinas redondeadas
forma <- function(x, y, fondo, borde = NA, grosor = 0.5) {
  annotate("polygon", x = x, y = y, fill = fondo, colour = borde, linewidth = grosor)
}
linea <- function(x, y, color = tinta, grosor = 0.6, tipo = "solid") {
  annotate("path", x = x, y = y, colour = color, linewidth = grosor, linetype = tipo, lineend = "round", linejoin = "round")
}
discos <- function(x, y, r, fondo, borde = NA, grosor = 0.4) {
  d <- data.frame(x, y, r, fondo, borde)
  t <- seq(0, 2 * pi, length.out = 40)
  lapply(split(d, paste(d$fondo, d$borde)), function(k) {
    p <- data.frame(x = rep(k$x, each = 40) + rep(k$r, each = 40) * cos(t), y = rep(k$y, each = 40) + rep(k$r, each = 40) * sin(t),
                    grupo = rep(seq_len(nrow(k)), each = 40))
    geom_polygon(data = p, aes(x, y, group = grupo), fill = k$fondo[1], colour = k$borde[1], linewidth = grosor)
  })
}
redondo <- function(x0, x1, y0, y1, r, fondo, borde = NA, grosor = 0.5) {
  t <- seq(0, pi / 2, length.out = 10)
  forma(c(x1 - r + r * cos(t), x0 + r - r * sin(t), x0 + r - r * cos(t), x1 - r + r * sin(t)),
        c(y1 - r + r * sin(t), y1 - r + r * cos(t), y0 + r - r * sin(t), y0 + r - r * cos(t)), fondo, borde, grosor)
}

# Persona de pie, con la base en y
de_pie <- function(x, y, alto, color, ancho = 0.36) {
  r <- ancho * 0.36
  lapply(seq_along(x), function(i) {
    a <- rep(alto, length.out = length(x))[i]; k <- rep(color, length.out = length(x))[i]
    list(redondo(x[i] - ancho / 2, x[i] + ancho / 2, y, y + a - 2 * r - 0.04, min(ancho / 2.1, (a - 2 * r - 0.04) / 2.1), k),
         annotate("rect", xmin = x[i] - ancho / 2, xmax = x[i] + ancho / 2, ymin = y, ymax = y + (a - 2 * r) / 2, fill = k),
         discos(x[i], y + a - r, r, k))
  })
}

# Globo de diálogo con la punta hacia abajo
globo <- function(x, y, ancho, alto, texto, fondo = "white", tam = 2.6) {
  list(forma(x + c(-0.12, 0.12, -0.05), y - alto / 2 + c(0.03, 0.03, -0.2), fondo, tinta),
       redondo(x - ancho / 2, x + ancho / 2, y - alto / 2, y + alto / 2, min(alto / 2.2, 0.2), fondo, tinta),
       annotate("segment", x = x - 0.1, xend = x + 0.1, y = y - alto / 2, yend = y - alto / 2, colour = fondo, linewidth = 1.1),
       rotulo(x, y, texto, tam = tam))
}

# Capítulo 1, escenas -----------------------------------------------------

# Probar una sopa: se remueve, se mira la cucharada y se sabe cómo está la olla.
# Tanto en la cucharada como en la olla, el 60 % son arvejas (verde).
fig_etapas_estudio <- function() {
  olla <- function(x, y) {
    t <- seq(0, 2 * pi, length.out = 80)
    list(redondo(x - 1.45, x - 1.05, y - 0.55, y - 0.3, 0.1, NA, tinta, 1.4), redondo(x + 1.05, x + 1.45, y - 0.55, y - 0.3, 0.1, NA, tinta, 1.4),
         forma(c(x - 1.2, x - 1.2, x - 1 + 0.2 * cos(seq(pi, 1.5 * pi, length.out = 10)), x + 1 + 0.2 * cos(seq(1.5 * pi, 2 * pi, length.out = 10)), x + 1.2),
               c(y, y - 1.3, y - 1.3 + 0.2 * sin(seq(pi, 1.5 * pi, length.out = 10)), y - 1.3 + 0.2 * sin(seq(1.5 * pi, 2 * pi, length.out = 10)), y), "#CFC5CA", tinta),
         forma(x + 1.2 * cos(t), y + 0.42 * sin(t), tono_ocre, tinta, 0.8))
  }
  set.seed(4)
  verduras <- expand.grid(i = 1:10, j = 1:4)
  verduras$x <- -0.95 + 0.21 * (verduras$i - 1) + rep(c(0, 0.08), length.out = 4)[verduras$j]
  verduras$y <- -0.24 + 0.16 * (verduras$j - 1)
  dentro <- (verduras$x / 1.1)^2 + (verduras$y / 0.36)^2 < 1
  verduras <- verduras[dentro, ]
  verduras$color <- sample(rep(c(verde, magenta), round(nrow(verduras) * c(0.6, 0.4))))[seq_len(nrow(verduras))]
  t <- seq(0, 2 * pi, length.out = 80)
  cuchara <- data.frame(x = 5 + c(-0.55, -0.18, 0.2, 0.56, -0.7, -0.33, 0.05, 0.42, -0.15, 0.25), y = 2.12 + c(rep(0.22, 4), rep(-0.03, 4), -0.28, -0.28),
                        color = c(verde, magenta, verde, verde, magenta, verde, verde, magenta, verde, magenta))
  vapor <- function(x) lapply(c(-0.4, 0, 0.4), function(d) linea(x + d + 0.06 * sin(seq(0, 2 * pi, length.out = 20)), seq(2.95, 3.3, length.out = 20), gris))
  lienzo(4.45) +
    rotulo(c(1.55, 5, 8.45), 4.25, c("Diseño", "Descripción", "Inferencia"), negrita = TRUE, tam = 3.4) +
    # Diseño: remover antes de sacar la cucharada
    olla(1.55, 2.3) + discos(1.55 + verduras$x, 2.3 + verduras$y, 0.065, verduras$color) +
    linea(c(1.7, 2.5), c(2.35, 3.75), tinta, 2.6) +
    annotate("curve", x = 1.05, y = 2.95, xend = 1.95, yend = 2.95, curvature = -0.6, colour = magenta, linewidth = 0.8,
             arrow = grid::arrow(length = grid::unit(5, "pt"), type = "closed")) +
    # Descripción: lo que hay en la cucharada
    linea(c(5.9, 6.6), c(2.3, 3.55), tinta, 3.4) +
    forma(5 + 1.02 * cos(t), 2.1 + 0.62 * sin(t), tono_ocre, tinta, 1) + discos(cuchara$x, cuchara$y, 0.12, cuchara$color) +
    # Inferencia: la olla completa
    vapor(8.45) + olla(8.45, 2.3) + discos(8.45 + verduras$x, 2.3 + verduras$y, 0.065, verduras$color) +
    flecha(3.15, 1.6, 3.75, 1.6) + flecha(6.25, 1.6, 6.85, 1.6) +
    rotulo(c(1.55, 5, 8.45), 0.45, c("Remover y sacar\nuna cucharada", "6 de cada 10 trozos\nson arvejas", "Cerca del 60 % de la olla\nserán arvejas"), tam = 2.8)
}

# Ruta de bus: el viaje toma 10 minutos más en cada paradero
fig_sesgo_seleccion <- function() {
  x <- 2.35 + 0.82 * 0:8; minutos <- 10 * 1:9
  sube <- function(z) 0.55 * ((z - 1.6) / 8.2)^2.2
  escena <- function(y, titulo, elegidas) {
    z <- seq(0, 10, length.out = 80)
    casa <- function(cx, cy, k) list(annotate("rect", xmin = cx - 0.16, xmax = cx + 0.16, ymin = cy, ymax = cy + 0.24, fill = k),
                                     forma(cx + c(-0.22, 0.22, 0), cy + c(0.24, 0.24, 0.44), "#B9ADB3"))
    list(forma(c(5.6, 6.6, 7.6, 8.6, 9.4, 10, 10), y + c(0.2, 0.75, 0.62, 1.12, 1.02, 1.3, 0.2), "#F1ECEE"),
         casa(7.55, y + 0.6, "#DDD5D9"), casa(8.62, y + 1.12, "#DDD5D9"), casa(9.5, y + 1.05, "#DDD5D9"),
         linea(z, y + sube(pmax(z, 1.6)), "#CFC5CA", 5), linea(z, y + sube(pmax(z, 1.6)), "white", 0.5, "dashed"),
         # Bus
         redondo(0.25, 1.75, y + 0.12, y + 0.82, 0.12, azul),
         annotate("rect", xmin = 0.4 + 0.42 * 0:2, xmax = 0.72 + 0.42 * 0:2, ymin = y + 0.45, ymax = y + 0.7, fill = "white"),
         discos(c(0.6, 1.4), y + 0.12, 0.14, tinta), discos(c(0.6, 1.4), y + 0.12, 0.05, "white"),
         lapply(seq_along(x), function(i) de_pie(x[i], y + 0.08 + sube(x[i]), 0.72, if (i %in% elegidas) magenta else "#CFC5CA", 0.34)),
         rotulo(x, y - 0.23 + sube(x) * 0.85, paste0(minutos, "'"), tam = 2.3),
         rotulo(0.1, y + 1.42, titulo, h = 0, negrita = TRUE, tam = 3),
         rotulo(0.1, y + 1.12, sprintf("Viaje promedio: %.0f minutos", mean(minutos[elegidas])), h = 0, tam = 2.7))
  }
  lienzo(4.45) + escena(2.75, "Encuesta cerca de la estación", 1:3) + escena(0.45, "Encuesta en toda la ruta", c(2, 5, 8))
}

# En cada organización se entrevista a la persona que la lidera
fig_intencional <- function() {
  x <- c(1.7, 5, 8.3); nombres <- c("Junta vecinal", "Comedor popular", "Club deportivo")
  p <- lienzo(3.3)
  for (i in 1:3) {
    fila <- data.frame(x = x[i] + c(-1.02, -0.51, 0, 0.51, 1.02, -0.76, -0.25, 0.26, 0.77), y = c(rep(0.95, 5), rep(0.55, 4)), elegida = FALSE)
    p <- p + redondo(x[i] - 1.5, x[i] + 1.5, 0.2, 2.35, 0.3, "#F4F1F2") +
      annotate("rect", xmin = x[i] - 0.45, xmax = x[i] + 0.45, ymin = 1.28, ymax = 1.45, fill = ocre) +
      de_pie(x[i], 1.45, 0.98, magenta, 0.5) + personas(fila, 1.05) +
      globo(x[i] + 0.1, 2.98, 2.2, 0.42, nombres[i], tam = 2.9)
  }
  p
}

# Capítulo 2, escenas -----------------------------------------------------

# R es el motor del auto y el entorno de desarrollo, el tablero
fig_r_entorno <- function() {
  rueda <- function(x) list(discos(x, 0.75, 0.55, tinta), discos(x, 0.75, 0.27, "#CFC5CA"))
  lienzo(4.1) +
    linea(c(0.1, 9.9), c(0.18, 0.18), gris, 1) +
    # Carrocería y ventanas
    forma(c(0.9, 0.95, 1.5, 2.4, 3.1, 5.2, 6.2, 8.4, 9.05, 9.15, 9.15), c(0.7, 1.75, 1.98, 2.1, 3.25, 3.25, 2.1, 1.9, 1.6, 1.2, 0.7), tono_azul, tinta, 0.8) +
    forma(c(2.75, 3.32, 4.1, 4.1), c(2.1, 3.05, 3.05, 2.1), "white", tinta) + forma(c(4.3, 4.3, 5.08, 5.85), c(2.1, 3.05, 3.05, 2.1), "white", tinta) +
    # Quien conduce, el tablero y el volante
    discos(4.62, 2.66, 0.2, ocre) + forma(c(4.35, 4.35, 4.5, 4.75, 4.9, 4.9), c(2.1, 2.3, 2.42, 2.42, 2.3, 2.1), ocre) +
    linea(c(5.12, 5.38), c(2.16, 2.55), tinta, 1.6) +
    # Motor
    redondo(6.35, 8.15, 0.95, 1.8, 0.12, magenta) + annotate("rect", xmin = 6.55 + 0.42 * 0:3, xmax = 6.8 + 0.42 * 0:3, ymin = 1.8, ymax = 1.94, fill = magenta) +
    annotate("text", x = 7.25, y = 1.37, label = "R", colour = "white", family = letra, fontface = "bold", size = 8) +
    rueda(2.45) + rueda(8.62 - 0.1) +
    guia(5.35, 2.62, 6.2, 3.35) + rotulo(6.3, 3.55, "El tablero: RStudio o Positron", h = 0, negrita = TRUE, tam = 2.9) +
    rotulo(6.3, 3.24, "Donde escribes y ves los resultados", h = 0, tam = 2.5) +
    guia(7.9, 1.85, 8.05, 2.42) + rotulo(9.95, 2.78, "El motor: R", h = 1, negrita = TRUE, tam = 2.9) + rotulo(9.95, 2.5, "Hace los cálculos", h = 1, tam = 2.5) +
    guia(4.45, 2.85, 2.75, 3.6) + rotulo(2.65, 3.68, "Tú conduces", h = 1, negrita = TRUE, tam = 2.9)
}

# Martillo, llave y destornillador que salen de una caja de herramientas
herramientas <- function(x, y, k = 1) {
  list(linea(x + k * c(-0.42, -0.42), y + k * c(0, 0.5), ocre, 2.4 * k),
       redondo(x - k * 0.62, x - k * 0.2, y + k * 0.46, y + k * 0.64, 0.04, tinta),
       linea(x + k * c(0.02, 0.02), y + k * c(0, 0.42), gris, 2.6 * k),
       discos(x + k * 0.02, y + k * 0.55, k * 0.15, gris), forma(x + k * c(-0.04, 0.08, 0.08, -0.04), y + k * c(0.55, 0.55, 0.75, 0.75), "white"),
       linea(x + k * c(0.44, 0.44), y + k * c(0, 0.38), gris, 1.3 * k), redondo(x + k * 0.36, x + k * 0.52, y + k * 0.34, y + k * 0.72, 0.06, azul))
}
maletin <- function(x, y, nombre, fondo = magenta, abierto = FALSE, w = 0.75) {
  list(if (abierto) herramientas(x, y + 0.5) else redondo(x - 0.24, x + 0.24, y + 0.45, y + 0.72, 0.08, NA, tinta, 1),
       redondo(x - w, x + w, y, y + 0.58, 0.07, fondo),
       annotate("text", x = x, y = y + 0.29, label = nombre, colour = "white", family = letra, fontface = "bold", size = 2.9))
}

fig_instalar_cargar <- function() {
  toldo <- 0.12 + 0.44 * 0:5
  lienzo(4.5) +
    rotulo(c(1.42, 5, 8.55), 4.3, c("Tienda", "Tu almacén", "Tu mesa de trabajo"), negrita = TRUE, tam = 3.1) +
    rotulo(c(1.42, 5, 8.55), 4, c("Internet", "La computadora", "La sesión de R"), tam = 2.6) +
    # Tienda con toldo
    annotate("rect", xmin = 0.25, xmax = 2.6, ymin = 0.95, ymax = 3.4, fill = "#F4F1F2", colour = gris, linewidth = 0.4) +
    lapply(1:6, function(i) {
      t <- seq(pi, 2 * pi, length.out = 15)
      forma(c(toldo[i], toldo[i] + 0.44, toldo[i] + 0.22 - 0.22 * cos(t)), c(3.65, 3.65, 3.2 + 0.18 * sin(t)), if (i %% 2) magenta else "white", magenta, 0.3)
    }) +
    maletin(1.42, 2.05, "psych") + annotate("segment", x = 0.4, xend = 2.45, y = 2.02, yend = 2.02, colour = gris, linewidth = 1) +
    maletin(1.42, 1.02, "dplyr", petroleo) +
    # Almacén con techo y estantes
    forma(c(3.65, 5, 6.35), c(3.2, 3.8, 3.2), "#CFC5CA") + annotate("rect", xmin = 3.85, xmax = 6.15, ymin = 0.95, ymax = 3.2, fill = "#F4F1F2", colour = gris, linewidth = 0.4) +
    annotate("segment", x = 3.85, xend = 6.15, y = 2.02, yend = 2.02, colour = gris, linewidth = 1) +
    maletin(5, 2.05, "psych") + maletin(5, 1.02, "dplyr", petroleo) +
    # Mesa
    maletin(8.55, 2.02, "psych", abierto = TRUE) +
    annotate("rect", xmin = 7.25, xmax = 9.85, ymin = 1.86, ymax = 2.02, fill = ocre) +
    annotate("rect", xmin = c(7.4, 9.5), xmax = c(7.6, 9.7), ymin = 0.95, ymax = 1.86, fill = ocre) +
    flecha(2.75, 2.35, 3.7, 2.35, magenta) + flecha(6.3, 2.35, 7.2, 2.35, magenta) +
    rotulo(c(3.1, 6.5, 8.98), 0.6, c("Instalar, una sola vez", "Cargar, en cada sesión", "Usar una función"), negrita = TRUE, tam = 2.6) +
    mono(c(3.1, 6.5, 8.98), 0.27, c('install.packages("psych")', "library(psych)", "psych::describe()"), h = 0.5, v = 0.5, tam = 2.4)
}

# Un foco por elemento: se enciende si cumple la condición
fig_contar <- function(v, limite) {
  cumple <- v > limite; n <- length(v); x <- 0.75 + 1.22 * (seq_len(n) - 1); y <- 1.95
  foco <- function(x, prendido) {
    k <- if (prendido) "#F5C75B" else "#E4DDE0"; a <- seq(-0.15, 1.15, length.out = 7) * pi
    list(if (prendido) lapply(a, function(t) linea(x + c(0.5, 0.59) * cos(t), y + c(0.5, 0.59) * sin(t), ocre, 0.8)),
         forma(x + c(-0.17, 0.17, 0.24, -0.24), y + c(-0.55, -0.55, -0.25, -0.25), k), discos(x, y, 0.43, k),
         redondo(x - 0.17, x + 0.17, y - 0.78, y - 0.5, 0.05, gris), linea(x + c(-0.17, 0.17), y - c(0.64, 0.64), "white", 0.5))
  }
  lienzo(3.2) + lapply(seq_len(n), function(i) foco(x[i], cumple[i])) +
    rotulo(x, y, v, negrita = TRUE, tam = 4) +
    rotulo(x, 0.88, ifelse(cumple, "TRUE", "FALSE"), tam = 2.6) + rotulo(x, 0.45, as.integer(cumple), negrita = TRUE, tam = 3.6) +
    rotulo(x[-n] + 0.61, 0.45, "+", tam = 3.2) + rotulo(x[n] + 0.68, 0.45, "=", tam = 3.4) +
    discos(8.75, 0.5, 0.45, magenta) + annotate("text", x = 8.75, y = 0.5, label = sum(cumple), colour = "white", family = letra, fontface = "bold", size = 6) +
    rotulo(8.75, 1.4, "focos\nencendidos", tam = 2.8) + mono(0.3, 3.02, sprintf("¿mi_vector > %s?", limite), v = 0.5, tam = 2.9, negrita = TRUE)
}

# Bolas que ruedan por una tubería con compuertas
fig_y_o <- function(v) {
  bolas <- function(x, y, w, k = azul) if (length(w)) list(discos(x + 0.36 * (seq_along(w) - 1), y, 0.17, k),
    annotate("text", x = x + 0.36 * (seq_along(w) - 1), y = y, label = w, colour = "white", family = letra, fontface = "bold", size = 2.5))
  tubo <- function(x, y) list(linea(x, y, gris, 13.5), linea(x, y, "#F4F1F2", 11.8))
  compuerta <- function(x, y, texto) list(redondo(x - 0.1, x + 0.1, y - 0.4, y + 0.4, 0.05, ocre), redondo(x - 0.48, x + 0.48, y + 0.42, y + 0.86, 0.1, tono_ocre),
                                          mono(x, y + 0.64, texto, h = 0.5, v = 0.5, tam = 2.9, negrita = TRUE))
  a <- v[v > 5]
  lienzo(5.5) +
    mono(0.1, 5.28, "&", v = 0.5, tam = 4, negrita = TRUE) + rotulo(0.5, 5.28, "Hay que pasar las dos compuertas", h = 0, negrita = TRUE, tam = 3) +
    tubo(c(0.55, 9.45), c(4, 4)) + bolas(0.5, 4, v) + compuerta(2.95, 4, "> 5") + bolas(3.6, 4, a) + compuerta(5.75, 4, "< 10") +
    bolas(8.3, 4, a[a < 10], magenta) +
    annotate("segment", x = 0.1, xend = 9.9, y = 3.3, yend = 3.3, colour = suave) +
    mono(0.1, 2.95, "|", v = 0.5, tam = 4, negrita = TRUE) + rotulo(0.5, 2.95, "Basta con pasar una compuerta", h = 0, negrita = TRUE, tam = 3) +
    lapply(list(c(gris, 13.5), c("#F4F1F2", 11.8)), function(k) lapply(c(1.85, 0.45), function(q)
      linea(c(0.55, 2.8, 3.35, 6.3, 6.85, 9.45), c(1.2, 1.2, q, q, 1.2, 1.2), k[1], as.numeric(k[2])))) +
    bolas(0.5, 1.2, v) + compuerta(4.05, 1.85, "< 5") + compuerta(4.05, 0.45, "> 10") +
    bolas(4.7, 1.85, v[v < 5]) + bolas(4.7, 0.45, v[v > 10]) + bolas(7.7, 1.2, v[v < 5 | v > 10], magenta)
}

# Capítulo 3, escenas -----------------------------------------------------

# Una tira de papel que se corta en cada coma. Cada trozo cae en su casillero.
fig_csv <- function() {
  x <- c(0.2, 2, 4, 7.3, 9.8); centro <- (x[-1] + x[-5]) / 2
  tijera <- function(x, y) list(linea(x + c(-0.1, 0.13), y + c(-0.42, 0.28), tinta, 1.3), linea(x + c(0.1, -0.13), y + c(-0.42, 0.28), tinta, 1.3),
                                discos(x + c(0.2, -0.2), y + 0.4, 0.13, "white", magenta, 1.4))
  ondas <- function(x0, x1, y) { z <- seq(x0, x1, length.out = 30); linea(z, y + 0.03 * sin(20 * z), gris, 0.4) }
  previas <- list(c("2", "3"), c("30", "45"), c("Masculino", "Femenino"), c("2000", "2500"))
  lienzo(4.6) +
    annotate("rect", xmin = 0.2, xmax = 9.8, ymin = 3.1, ymax = 3.7, fill = tono_ocre) +
    rotulo(centro, 3.4, c("1", "25", "Femenino", "1500"), negrita = TRUE, tam = 4) +
    rotulo(x[2:4], 3.45, ",", negrita = TRUE, tam = 7) + tijera(x[2], 3.97) + tijera(x[3], 3.97) + tijera(x[4], 3.97) +
    flecha(centro, 2.98, centro, 2.42, magenta) +
    lapply(1:4, function(i) {
      a <- c(0.6, 0.65, 1.15, 0.85)[i]
      list(forma(centro[i] + a * c(-1, -1, 1, 1), c(2.02, 0.45, 0.45, 2.02), "#F4F1F2"), linea(centro[i] + a * c(-1, -1, 1, 1), c(2.02, 0.45, 0.45, 2.02), tinta, 1.1),
           annotate("rect", xmin = centro[i] - a + 0.12, xmax = centro[i] + a - 0.12, ymin = c(1.55, 1.05, 0.55), ymax = c(1.97, 1.47, 0.97), fill = c(tono_ocre, tono_azul, tono_azul)),
           rotulo(centro[i], c(1.76, 1.26, 0.76), c(c("1", "25", "Femenino", "1500")[i], previas[[i]]), tam = 2.8),
           rotulo(centro[i], 0.2, c("ID", "Edad", "Género", "Ingreso")[i], negrita = TRUE, tam = 3))
    })
}

# head() es la cabeza, tail() es la cola y cada franja del cuerpo es una fila
fig_funciones_resumen <- function(n = 8) {
  x0 <- 2.6; w <- 0.62; x <- x0 + w * (0:(n - 1)); fin <- x0 + w * n
  tono <- c(rep(tono_rosa, 2), rep("#F4F1F2", n - 4), rep(tono_ocre, 2))
  pata <- function(x) redondo(x - 0.17, x + 0.17, 0.95, 1.75, 0.1, "#B9ADB3")
  lienzo(4.1) +
    pata(x0 + 0.35) + pata(x0 + 0.85) + pata(fin - 0.95) + pata(fin - 0.4) +
    # Cola
    { t <- seq(0, 1, length.out = 20); linea(fin - 0.05 + 1.25 * t, 2.35 + 0.95 * t^2, ocre, 5) } +
    redondo(x0 - 0.18, fin + 0.18, 1.55, 2.65, 0.3, "#B9ADB3") +
    annotate("rect", xmin = x, xmax = x + w, ymin = 1.55, ymax = 2.65, fill = tono, colour = gris, linewidth = 0.4) +
    rotulo(x + w / 2, 2.1, seq_len(n), negrita = TRUE, tam = 3.2) +
    # Cabeza, oreja, ojo y nariz
    forma(c(2.6, 2.6, 2.05, 1.95), c(1.95, 2.65, 3.1, 2.45), magenta) + discos(1.98, 2.88, 0.45, magenta) + redondo(0.95, 2, 2.53, 2.93, 0.18, magenta) +
    discos(0.98, 2.85, 0.1, tinta) + discos(1.75, 3.05, 0.06, "white") + redondo(2.05, 2.42, 2.3, 3.05, 0.17, "#7C0F3D") +
    mono(c(1.7, 9.2), 3.68, c("head()", "tail()"), h = 0.5, v = 0.5, tam = 3.4, negrita = TRUE) +
    rotulo(c(2.35, 8.55), 3.7, c("la cabeza, las primeras filas", "la cola, las últimas filas"), h = c(0, 1), tam = 2.7) +
    # Regla que mide el cuerpo
    annotate("rect", xmin = x0, xmax = fin, ymin = 0.4, ymax = 0.75, fill = tono_azul, colour = azul, linewidth = 0.5) +
    annotate("segment", x = x0 + w / 2 * 0:(2 * n), xend = x0 + w / 2 * 0:(2 * n), y = 0.75, yend = rep(c(0.55, 0.65), length.out = 2 * n + 1), colour = azul, linewidth = 0.5) +
    mono(x0 - 0.15, 0.57, "dim()", h = 1, v = 0.5, tam = 3.4, negrita = TRUE) + rotulo(fin + 0.15, 0.57, sprintf("%d filas de largo", n), h = 0, tam = 2.7)
}

# Una caja cerrada no es una caja vacía. Cada moneda vale 500 soles.
fig_na_cero <- function() {
  caja_abierta <- function(x, y, monedas) {
    f <- c(-0.27, 0, 0.27, -0.14, 0.14)
    list(forma(x + c(-0.45, 0.45, 0.34, -0.34), y + c(0.55, 0.55, 0.72, 0.72), "#8A6D3F"), if (monedas) discos(x + f[seq_len(monedas)], y + c(0.62, 0.62, 0.62, 0.84, 0.84)[seq_len(monedas)], 0.14, "#F5C75B", ocre),
         forma(x + c(-0.45, 0.45, 0.45, -0.45), y + c(0, 0, 0.55, 0.55), "#DDC7A0"),
         forma(x + c(-0.45, -0.72, -0.62), y + c(0.55, 0.42, 0.72), "#C9AE80"), forma(x + c(0.45, 0.72, 0.62), y + c(0.55, 0.42, 0.72), "#C9AE80"))
  }
  cerrada <- function(x, y) list(annotate("rect", xmin = x - 0.45, xmax = x + 0.45, ymin = y, ymax = y + 0.62, fill = "#DDC7A0"),
    annotate("rect", xmin = x - 0.5, xmax = x + 0.5, ymin = y + 0.52, ymax = y + 0.72, fill = "#C9AE80"), rotulo(x, y + 0.27, "?", negrita = TRUE, tam = 5.5))
  escena <- function(x0, titulo, luis, media, base) {
    x <- x0 + c(0.75, 2.35, 3.95)
    list(rotulo(x0 + 2.35, 4.2, titulo, negrita = TRUE, tam = 3.1), de_pie(x, 2.05, 1.35, c(azul, magenta, azul), 0.62),
         rotulo(x, 3.68, c("Ana", "Luis", "Rosa"), tam = 2.7), caja_abierta(x[1], 1.45, 3), caja_abierta(x[3], 1.45, 5),
         if (is.na(luis)) cerrada(x[2], 1.45) else caja_abierta(x[2], 1.45, 0),
         rotulo(x, 1.18, c("1500", if (is.na(luis)) "NA" else "0", "2500"), negrita = TRUE, tam = 3),
         rotulo(x0 + 2.35, 0.62, sprintf("Promedio de %d personas: %d", base, media), tam = 2.9))
  }
  lienzo(4.4) + escena(0.1, "Valor perdido: caja cerrada", NA, 2000, 2) + annotate("segment", x = 5, xend = 5, y = 0.4, yend = 4.3, colour = suave) +
    escena(5.2, "Cero: caja vacía", 0, 1333, 3)
}

# Las personas forman una columna por cada grupo de edad
fig_construir_histograma <- function() {
  v <- c(41, 44, 46, 47, 49, 51, 52, 53, 54, 56, 57, 58, 59, 59, 61, 62, 64, 66, 68, 73)
  i <- (v - 40) %/% 5; orden <- ave(v, i, FUN = seq_along); k <- as.numeric(table(i)); w <- 1.15; x0 <- 0.95; h <- 0.72
  x <- x0 + w * (i + 0.5); y <- 0.75 + h * (orden - 1)
  lienzo(5) +
    annotate("rect", xmin = x0 + w * 0:6, xmax = x0 + w * 1:7, ymin = 0.7, ymax = 0.7 + h * k, fill = tono_azul, colour = "white", linewidth = 1) +
    lapply(seq_along(v), function(j) de_pie(x[j], y[j], 0.62, azul, 0.5)) +
    annotate("text", x = x, y = y + 0.13, label = v, colour = "white", family = letra, fontface = "bold", size = 2.4) +
    linea(c(x0, x0 + 7 * w), c(0.7, 0.7), tinta, 0.8) + rotulo(x0 + w * 0:7, 0.45, 40 + 5 * 0:7, tam = 2.7) + rotulo(5, 0.17, "Edad", tam = 2.9) +
    rotulo(x0 + w * (0:6 + 0.5), 0.88 + h * k, k, negrita = TRUE, tam = 3.2) +
    guia(x0 + 4 * w - 0.02, 4.1, x0 + 4.45 * w, 4.4) + rotulo(x0 + 4.5 * w, 4.45, "5 personas tienen\nentre 55 y 59 años", h = 0, tam = 2.8)
}

# Capítulo 4, escenas -----------------------------------------------------

# Caras de una escala de satisfacción. Cada cara son 50 de las 1000 personas.
cara <- function(x, y, r, nivel) {
  tono <- c("#C4708F", "#E3B9CA", tono_ocre, "#A9D3B9")[nivel]; curva <- c(-0.3, -0.12, 0.14, 0.34)[nivel]
  lapply(seq_along(x), function(i) {
    z <- seq(-0.42, 0.42, length.out = 12); a <- rep(curva, length.out = length(x))[i]
    list(discos(x[i], y[i], r, rep(tono, length.out = length(x))[i]), discos(x[i] + c(-0.32, 0.32) * r, y[i] + 0.22 * r, 0.1 * r, tinta),
         linea(x[i] + z * r, y[i] + r * (-0.36 + a * ((z / 0.42)^2 - 0.5)), tinta, 0.55))
  })
}
fig_escala <- function() {
  k <- c(600, 200, 150, 50) / 50; media <- sum(1:4 * k) / sum(k); nivel <- rep(1:4, k); px <- function(z) 1.3 + 2.45 * (z - 1)
  f <- 0.29 + 0.496 * (seq_along(nivel) - 1); orden <- sequence(k)
  p <- lienzo(5.55) +
    rotulo(0.05, 5.35, "Mediana: la persona que está en la mitad de la fila", h = 0, negrita = TRUE, tam = 3) + cara(f, rep(4.5, 20), 0.22, nivel) +
    linea(rep(mean(f[10:11]), 2), c(4.12, 4.9), azul, 1.3) + rotulo(mean(f[10:11]), 3.9, "La mediana es 1", negrita = TRUE, tam = 2.8) +
    annotate("segment", x = 0.05, xend = 9.95, y = 3.55, yend = 3.55, colour = suave) +
    rotulo(0.05, 3.25, "Media: el punto en el que la tabla queda en equilibrio", h = 0, negrita = TRUE, tam = 3)
  columnas <- c(6, 4, 3, 1)
  for (i in 1:4) {
    j <- seq_len(k[i]) - 1; cols <- min(columnas[i], 4)
    p <- p + cara(px(i) - 0.23 * (cols - 1) + 0.46 * (j %% cols), 1.42 + 0.46 * (j %/% cols), 0.21, rep(i, k[i]))
  }
  p + redondo(0.25, 9.6, 1.03, 1.19, 0.06, ocre) + forma(px(media) + c(-0.28, 0.28, 0), c(0.5, 0.5, 1.03), magenta) +
    rotulo(px(1:4) + c(0, 0.15, 0, 0), 0.82, 1:4, negrita = TRUE, tam = 3) + rotulo(px(media), 0.25, sprintf("La media es %.2f", media), negrita = TRUE, tam = 2.8) +
    rotulo(c(0.3, 9.6), 0.42, c("Muy insatisfecho", "Muy satisfecho"), h = c(0, 1), tam = 2.6) +
    rotulo(9.95, 5.35, "Cada cara son 50 personas", h = 1, tam = 2.6)
}

# Los países en fila, del menor al mayor. Cada persona es la décima parte de ellos.
fig_percentil <- function(v, p) {
  v <- sort(v); decimo <- ceiling(10 * seq_along(v) / length(v)); m <- tapply(v, decimo, mean); corte <- unname(quantile(v, p))
  x <- 0.65 + 0.93 * 0:9; alto <- 0.8 + (m - 40) / 42 * 2.1
  xc <- mean(x[9:10])
  lienzo(4.65) +
    de_pie(x, 0.75, alto, ifelse(1:10 <= 10 * p, azul, magenta), 0.6) + linea(c(0.1, 9.75), c(0.75, 0.75), tinta, 0.8) +
    rotulo(x, 0.52, round(m), tam = 2.7) + rotulo(4.4, 0.18, "Esperanza de vida promedio de cada décima parte de los países (años)", tam = 2.6) +
    linea(rep(xc, 2), c(0.75, 4.2), tinta, 1) + rotulo(xc, 4.43, sprintf("Percentil %.0f: %.1f años", 100 * p, corte), negrita = TRUE, tam = 3) +
    annotate("segment", x = xc - 0.12, xend = 0.3, y = 3.98, yend = 3.98, colour = azul, linewidth = 0.8, arrow = grid::arrow(length = grid::unit(5, "pt"), type = "closed")) +
    rotulo(3.3, 3.7, "90 % de los países", negrita = TRUE, tam = 3) + rotulo(xc + 0.12, 3.98, "10 %", h = 0, negrita = TRUE, tam = 3)
}

# Una cinta mide de la primera a la última persona. El rango intercuartílico es
# el espacio que ocupa la mitad central.
fig_rango_iqr <- function() {
  a <- c(12, 14, 15, 17, 18, 20, 21, 23, 24, 26); b <- replace(a, 10, 48)
  px <- function(z) 0.45 + (z - 12) / 36 * 8.95
  escena <- function(v, y, titulo) {
    q <- unname(quantile(v, c(0.25, 0.75))); m <- range(v); marcas <- seq(px(m[1]), px(m[2]), by = 0.249)
    list(rotulo(0.05, y + 1.85, titulo, h = 0, negrita = TRUE, tam = 3),
         redondo(px(q[1]), px(q[2]), y + 0.3, y + 1.35, 0.12, tono_verde), rotulo(px(mean(q)), y + 1.5, sprintf("Rango intercuartílico: %g", diff(q)), tam = 2.7),
         de_pie(px(v), y + 0.42, 0.74, ifelse(v > 40, magenta, azul), 0.235),
         annotate("rect", xmin = px(m[1]), xmax = px(m[2]), ymin = y, ymax = y + 0.2, fill = "#F5C75B"),
         annotate("segment", x = marcas, xend = marcas, y = y + 0.2, yend = y + rep(c(0.06, 0.12), length.out = length(marcas)), colour = tinta, linewidth = 0.35),
         annotate("rect", xmin = px(m) - 0.05, xmax = px(m) + 0.05, ymin = y - 0.05, ymax = y + 0.25, fill = tinta),
         rotulo(px(mean(m)), y - 0.2, paste("Rango:", diff(m)), tam = 2.7))
  }
  lienzo(4.75) + escena(a, 2.75, "Todos están cerca") + escena(b, 0.4, "Una persona se aleja")
}

# Un frasco por categoría y una bolita por país
fig_frecuencias <- function(tabla) {
  k <- as.numeric(tabla); n <- sum(k); x <- c(1.7, 5, 8.3); r <- 0.125; porfila <- c(9, 8)
  bolitas <- function(m, cx) {
    fila <- rep(1:20, times = rep(porfila, 10))[seq_len(m)]; pos <- ave(fila, fila, FUN = seq_along); por <- porfila[2 - fila %% 2]
    data.frame(x = cx + 2 * r * (pos - (por + 1) / 2), y = 0.98 + r + 1.75 * r * (fila - 1))
  }
  lienzo(4.15) + lapply(seq_along(k), function(i) {
    b <- bolitas(k[i], x[i])
    list(redondo(x[i] - 1.24, x[i] + 1.24, 0.9, 3.35, 0.2, "#F8F6F7", gris, 1), discos(b$x, b$y, r * 0.95, if (k[i] == max(k)) magenta else azul),
         redondo(x[i] - 1.02, x[i] + 1.02, 3.35, 3.6, 0.06, ocre),
         rotulo(x[i], 3.88, paste("Nivel", names(tabla)[i]), negrita = TRUE, tam = 3.1),
         rotulo(x[i], 0.6, sprintf("%d países%s", k[i], if (k[i] == max(k)) ", la moda" else ""), negrita = TRUE, tam = 3),
         rotulo(x[i], 0.25, sprintf("%.0f %% del total", 100 * k[i] / n), tam = 2.7))
  })
}

# Altura de una planta según el agua que recibe: poca o demasiada la marchitan
fig_no_lineal <- function() {
  agua <- 1:9; altura <- 2.35 - 0.125 * (agua - 5)^2; r <- cor(agua, altura); x <- 0.85 + 0.95 * (agua - 1)
  planta <- function(x, h, i) {
    vivo <- c("#C2A05A", "#A9AD62", verde)[1 + (h > 0.8) + (h > 1.5)]; t <- seq(0, 2 * pi, length.out = 30)
    hoja <- function(y, lado, k) { a <- 0.55 * lado; u <- 0.2 * k * cos(t); w <- 0.08 * k * sin(t)
      forma(x + lado * 0.19 * k + u * cos(a) - w * sin(a), y + 0.08 + u * sin(a) + w * cos(a), vivo) }
    ys <- 1.2 + h * seq(0.35, 0.95, length.out = max(1, round(h * 2)))
    list(linea(c(x, x), c(1.2, 1.2 + h), vivo, 1.3), Map(function(y, j) hoja(y, if (j %% 2) 1 else -1, 0.8 + h / 5), ys, seq_along(ys)),
         if (h > 1.5) list(discos(x + 0.13 * cos(2 * pi * 1:5 / 5), 1.2 + h + 0.13 * sin(2 * pi * 1:5 / 5), 0.095, magenta), discos(x, 1.2 + h, 0.08, "#F5C75B")),
         forma(x + c(-0.24, 0.24, 0.17, -0.17), c(1.25, 1.25, 0.82, 0.82), ocre))
  }
  gota <- function(x, y, k) forma(x + k * c(0, 0.09 * sin(seq(0.5, 2 * pi - 0.5, length.out = 20))), y + k * c(0.24, 0.09 * cos(seq(0.5, 2 * pi - 0.5, length.out = 20))), azul)
  lienzo(4.4) +
    Map(planta, x, altura, agua) + linea(c(0.35, 9), 1.2 + rep(mean(altura), 2), azul, 1.2, "longdash") +
    rotulo(9.95, 1.52 + mean(altura), sprintf("Recta: r = %.2f", abs(r)), h = 1, negrita = TRUE, tam = 2.9) +
    Map(function(x, a) gota(x, 0.45, 0.5 + a * 0.13), x, agua) + rotulo(5, 0.13, "Agua que recibe cada planta", tam = 2.9) +
    rotulo(c(0.35, 9.95), 4.1, c("Poca agua", "Demasiada agua"), h = c(0, 1), tam = 2.7) + rotulo(x[5], 4.15, "La cantidad justa", tam = 2.7)
}

# Capítulo 9, escenas -----------------------------------------------------

# Etiqueta con un nombre que avanza por una faja y pierde una suciedad en cada paso
fig_limpiar_texto <- function() {
  s <- "  LUCÍA__Huert@ "
  p1 <- stringr::str_to_lower(s); p2 <- stringr::str_replace_all(p1, "í", "i")
  p3 <- stringr::str_replace_all(stringr::str_replace_all(p2, "@", "a"), "_", " ")
  p4 <- stringr::str_trim(stringr::str_replace_all(p3, "[[:space:]]+", " ")); p5 <- stringr::str_to_title(p4)
  textos <- c(s, p1, p2, p3, p4, p5)
  paso <- c("Como llegó", "Todo en minúsculas", "Sin tildes", "Sin símbolos", "Sin espacios de más", "Con mayúsculas al inicio")
  codigo <- c("", "str_to_lower()", "str_replace_all()", "str_replace_all()", "str_trim()", "str_to_title()")
  x <- rep(c(1.75, 5.05, 8.35), 2); y <- rep(c(3.15, 0.75), each = 3); a <- 0.165
  p <- lienzo(4.45)
  for (f in c(2.7, 0.3)) p <- p + redondo(0.1, 9.9, f - 0.14, f + 0.1, 0.12, "#CFC5CA") + discos(0.35 + 0.66 * 0:14, f - 0.02, 0.07, tinta)
  for (i in 1:6) {
    letras <- strsplit(textos[i], "")[[1]]; n <- length(letras); xs <- x[i] + a * (seq_len(n) - (n + 1) / 2)
    sucias <- max(0, 5 - i)
    p <- p + redondo(x[i] - 1.45, x[i] + 1.45, y[i] - 0.32, y[i] + 0.42, 0.12, "white", tinta, 0.7) +
      (if (sucias) discos(x[i] + c(-1.22, 1.2, 0.5, -0.55)[seq_len(sucias)], y[i] + c(0.27, -0.18, 0.27, -0.2)[seq_len(sucias)], c(0.1, 0.11, 0.08, 0.08)[seq_len(sucias)], "#D9C39A")) +
      annotate("text", x = xs, y = y[i] + 0.05, label = letras, family = letra, size = 3.3, colour = if (i == 6) magenta else tinta, fontface = "bold") +
      rotulo(x[i], y[i] + 0.92, paste0(i, ". ", paso[i]), negrita = TRUE, tam = 2.7) + mono(x[i], y[i] + 0.63, codigo[i], h = 0.5, v = 0.5, tam = 2.3)
    if (i == 6) for (q in 1:3) { cx <- x[i] + c(1.42, 1.25, -1.45)[q]; cy <- y[i] + c(0.5, 0.2, 0.42)[q]; g <- c(0.2, 0.12, 0.14)[q]
      p <- p + forma(cx + g * c(0, 0.22, 1, 0.22, 0, -0.22, -1, -0.22), cy + g * c(1, 0.22, 0, -0.22, -1, -0.22, 0, 0.22), "#F5C75B") }
  }
  p
}

# Cada fila de la tabla es una persona
fig_verbos <- function() {
  gorro <- function(x, y, k = verde) list(redondo(x - 0.13, x + 0.13, y, y + 0.18, 0.08, k), redondo(x - 0.2, x + 0.2, y - 0.05, y + 0.04, 0.03, k))
  fila <- function(x, y, altos, tonos, gorros = FALSE) list(de_pie(x, y, altos, tonos, 0.3), if (gorros) Map(function(x, a) gorro(x, y + a - 0.04), x, altos))
  altos <- c(0.75, 1.05, 0.6, 0.9); tonos <- c(azul, ocre, azul, ocre); xs <- 0.42 * 0:3
  marco <- function(i) c(0.05 + 5.05 * ((i - 1) %% 2), 6.2 - 2.1 * ((i - 1) %/% 2))
  nombres <- c("filter()", "arrange()", "mutate()", "select()", "group_by()", "summarise()")
  detalle <- c("Solo quienes cumplen", "En orden", "Una característica nueva", "Solo una característica", "En grupos", "Un dato por grupo")
  p <- lienzo(6.25)
  for (i in 1:6) {
    m <- marco(i); b <- m[2] - 1.8; x <- m[1] + 0.35; z <- m[1] + 2.95
    p <- p + redondo(m[1], m[1] + 4.8, m[2] - 1.98, m[2], 0.12, "#F8F6F7") + mono(m[1] + 0.18, m[2] - 0.25, nombres[i], v = 0.5, tam = 3, negrita = TRUE) +
      rotulo(m[1] + 4.65, m[2] - 0.25, detalle[i], h = 1, tam = 2.6) + flecha(m[1] + 2.05, b + 0.5, m[1] + 2.6, b + 0.5, magenta) +
      fila(x + xs, b, altos, tonos, i == 4) +
      switch(i, fila(z + xs[1:2] + 0.3, b, altos[c(1, 3)], tonos[c(1, 3)]),
             { o <- order(altos); fila(z + xs, b, altos[o], tonos[o]) },
             fila(z + xs, b, altos, tonos, TRUE), Map(function(x) gorro(x, b + 0.4), z + xs + 0.05 * 0:3),
             list(redondo(z - 0.28, z + 0.68, b - 0.08, b + 1.15, 0.12, tono_azul), redondo(z + 0.77, z + 1.73, b - 0.08, b + 1.15, 0.12, tono_ocre),
                  fila(z + c(0, 0.42), b, altos[c(1, 3)], azul), fila(z + c(1.05, 1.47), b, altos[c(2, 4)], ocre)),
             list(fila(z + c(0, 1.04), b, c(mean(altos[c(1, 3)]), mean(altos[c(2, 4)])), c(azul, ocre)), 
                  linea(c(z + 0.27, z + 0.27), b + c(0, mean(altos[c(1, 3)])), tinta, 0.7), linea(c(z + 1.31, z + 1.31), b + c(0, mean(altos[c(2, 4)])), tinta, 0.7),
                  rotulo(z + c(0.32, 1.36), b + 0.3, "media", h = 0, tam = 2)))
  }
  p
}
