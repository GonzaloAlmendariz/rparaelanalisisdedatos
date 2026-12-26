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

# Mapas y procesos --------------------------------------------------------

# Diseño, descripción e inferencia en una misma encuesta
fig_etapas_estudio <- function() {
  barrio <- data.frame(expand.grid(x = 0.5 + 0.55 * 0:4, y = c(2.55, 1.95, 1.35)), elegida = FALSE)
  barrio$elegida[c(2, 6, 9, 10, 13)] <- TRUE
  respuestas <- data.frame(y = c(2.6, 1.95, 1.3), p = c(60, 15, 25), nombre = c("A favor", "Neutral", "En contra"),
                           color = c(azul, gris, magenta))
  todos <- data.frame(expand.grid(x = 7.25 + 0.42 * 0:5, y = c(2.65, 2.15, 1.65, 1.15)), color = azul)
  todos$color[c(2, 4, 5, 8, 12, 13, 17, 20, 21, 23)] <- "#CFC5CA"
  lienzo(4.1) +
    ventana(0.05, 4.05, 3, 4, "Diseño", detalle = "Planifica la encuesta", relleno = "#ECE7E9") +
    ventana(3.5, 4.05, 3, 4, "Descripción", detalle = "Resume las respuestas") +
    ventana(6.95, 4.05, 3, 4, "Inferencia", detalle = "Generaliza a la población", relleno = tono_rosa) +
    flecha(3.1, 2, 3.45, 2) + flecha(6.55, 2, 6.9, 2) +
    personas(barrio, 0.95) +
    rotulo(1.55, 0.55, "Personas elegidas\ny preguntas", tam = 2.6) +
    annotate("rect", xmin = 4.55, xmax = 4.55 + respuestas$p / 60 * 1.25, ymin = respuestas$y - 0.2,
             ymax = respuestas$y + 0.2, fill = respuestas$color) +
    rotulo(4.48, respuestas$y, respuestas$nombre, h = 1, tam = 2.3) +
    rotulo(4.6 + respuestas$p / 60 * 1.25, respuestas$y, paste(respuestas$p, "%"), h = 0, tam = 2.4) +
    rotulo(5, 0.55, "Porcentaje de cada\nrespuesta en la muestra", tam = 2.6) +
    gente(todos, 0.75) +
    rotulo(8.45, 0.55, "Cerca del 60 % apoyaría\nla política", tam = 2.6)
}

# Una muestra tomada solo cerca de la estación frente a una al azar.
# El tiempo de viaje aumenta 10 minutos por cada columna de distancia.
fig_sesgo_seleccion <- function() {
  d <- expand.grid(col = 0:6, y = c(2.75, 2.15, 1.55, 0.95))
  d$minutos <- 30 + 10 * d$col
  panel <- function(x0, titulo, elegidas) {
    d$x <- x0 + 0.95 + 0.6 * d$col
    d$elegida <- seq_len(nrow(d)) %in% elegidas
    list(annotate("rect", xmin = x0, xmax = x0 + 4.85, ymin = 0.6, ymax = 3.1, fill = "#F4F1F2"),
         annotate("rect", xmin = x0 + 0.08, xmax = x0 + 0.55, ymin = 0.7, ymax = 3, fill = azul),
         annotate("text", x = x0 + 0.315, y = 1.85, label = "Estación", angle = 90, colour = "white",
                  family = letra, fontface = "bold", size = 2.7),
         personas(d, 0.95),
         rotulo(x0 + 2.42, 3.72, titulo, negrita = TRUE, tam = 2.9),
         rotulo(x0 + 2.42, 3.36, sprintf("Promedio de la muestra: %.0f minutos", mean(d$minutos[d$elegida])), tam = 2.6))
  }
  lienzo(3.95) +
    panel(0.05, "Solo personas cercanas", c(1, 2, 8, 9, 15, 16, 22, 23)) +
    panel(5.1, "Personas elegidas al azar", c(3, 6, 8, 12, 19, 21, 23, 25)) +
    leyenda_personas(0.35, 0.25) +
    rotulo(9.95, 0.25, sprintf("Promedio de todas las personas: %.0f minutos", mean(d$minutos)), h = 1)
}

# Cuatro organizaciones de una comunidad, de las que se entrevista a quien las lidera
fig_intencional <- function() {
  centros <- data.frame(x = c(1.3, 3.77, 6.23, 8.7), y = 2.05)
  nombres <- c("Junta vecinal", "Comedor popular", "Club deportivo", "Asociación\nde comerciantes")
  giro <- pi / 2 + 2 * pi * (0:6 + 0.5) / 7
  vecinos <- do.call(rbind, lapply(1:4, function(i) {
    data.frame(x = centros$x[i] + 0.82 * cos(giro), y = centros$y[i] + 0.82 * sin(giro), elegida = FALSE)
  }))
  borde <- do.call(rbind, lapply(1:4, function(i) {
    t <- seq(0, 2 * pi, length.out = 80)
    data.frame(x = centros$x[i] + 1.17 * cos(t), y = centros$y[i] + 1.17 * sin(t), grupo = i)
  }))
  lienzo(3.95) +
    geom_polygon(data = borde, aes(x, y, group = grupo), fill = "#F4F1F2") +
    rotulo(centros$x, 3.6, nombres, negrita = TRUE, tam = 2.6) +
    personas(vecinos, 0.85) + personas(transform(centros, elegida = TRUE), 1.5) +
    personas(data.frame(x = c(2, 6.5), y = 0.3, elegida = c(TRUE, FALSE)), 0.8) +
    rotulo(c(2.3, 6.8), 0.28, c("Persona que lidera, seleccionada", "No seleccionada"), h = 0)
}

# El entorno de desarrollo envía el código a R y muestra el resultado
fig_r_entorno <- function() {
  lienzo(3.3) +
    ventana(0.05, 3.25, 4.9, 3.2, "RStudio o Positron", detalle = "Entorno de desarrollo") +
    annotate("rect", xmin = 0.25, xmax = 4.75, ymin = 1.45, ymax = 2.3, fill = "#F6F2F0") +
    rotulo(0.4, 2.08, "Código", h = 0, negrita = TRUE, tam = 2.4) +
    mono(0.4, 1.72, "mean(c(2, 4, 6))", v = 0.5, tam = 2.8) +
    annotate("rect", xmin = 0.25, xmax = 4.75, ymin = 0.25, ymax = 1.2, fill = tono_verde) +
    rotulo(0.4, 0.95, "Resultado", h = 0, negrita = TRUE, tam = 2.4) +
    mono(0.4, 0.55, "[1] 4", v = 0.5, tam = 2.8) +
    ventana(7.2, 3.25, 2.75, 3.2, "R", detalle = "Lenguaje", relleno = tono_rosa) +
    annotate("text", x = 8.57, y = 1.55, label = "R", family = letra, fontface = "bold", size = 17, colour = magenta) +
    rotulo(8.57, 0.5, "Hace los cálculos", tam = 2.6) +
    flecha(5.1, 1.87, 7.05, 1.87, magenta) + rotulo(6.07, 2.13, "Envía el código", tam = 2.5) +
    flecha(7.05, 0.72, 5.1, 0.72) + rotulo(6.07, 0.98, "Devuelve el valor", tam = 2.5)
}

# Instalación, carga y uso de una sola función, con la caja de herramientas del texto
fig_instalar_cargar <- function() {
  paquete <- function(x, y, nombre, fondo, ancho = 1.35) {
    list(annotate("rect", xmin = x - 0.22, xmax = x + 0.22, ymin = y + 0.24, ymax = y + 0.36, fill = NA, colour = tinta,
                  linewidth = 0.6),
         caja(x, y, ancho, 0.5, nombre, relleno = fondo, borde = gris))
  }
  estante <- function(y) annotate("segment", x = 3.85, xend = 6.15, y = y, yend = y, colour = gris, linewidth = 1)
  lienzo(4.6) +
    ventana(0.05, 4.55, 2.3, 4.5, "Tienda", detalle = "Internet", relleno = "#ECE7E9") +
    ventana(3.85, 4.55, 2.3, 4.5, "Almacén", detalle = "Tu computadora") +
    ventana(7.65, 4.55, 2.3, 4.5, "Mesa de trabajo", detalle = "Sesión de R", relleno = tono_rosa) +
    paquete(1.2, 3, "psych", tono_ocre) + paquete(1.2, 2, "dplyr", "white") + paquete(1.2, 1, "ggplot2", "white") +
    estante(2.73) + estante(1.73) + estante(0.73) +
    paquete(5, 3, "psych", tono_ocre) + paquete(5, 2, "dplyr", "white") +
    paquete(8.8, 3, "psych", tono_ocre) + caja(8.8, 1, 1.9, 0.5, "describe()", relleno = tono_ocre) +
    flecha(2.45, 3, 3.75, 3, magenta) + flecha(6.25, 3, 7.55, 3, magenta) + flecha(6.25, 1, 7.55, 1) +
    rotulo(c(3.1, 6.9, 6.9), c(3.27, 3.27, 1.27), c("Instalar", "Cargar", "Importar"), negrita = TRUE, tam = 2.6) +
    mono(c(3.1, 6.9, 6.9), c(2.72, 2.72, 0.72), c("install.\npackages()", "library()", "psych::"), h = 0.5, v = 1, tam = 2.2) +
    rotulo(c(3.1, 6.9, 6.9), c(1.95, 2.17, 0.2), c("Una vez", "En cada\nsesión", "Una función"), tam = 2.4)
}

# Conteo de los elementos que cumplen una condición
fig_contar <- function(v, limite) {
  cumple <- v > limite
  n <- length(v); x <- 3.3; fin <- x + 0.75 * n
  fondo <- ifelse(cumple, tono_verde, "#ECE7E9")
  lienzo(3.3) +
    mono(0.05, c(3, 2.05, 1.1), c("mi_vector", sprintf("mi_vector > %d", limite), sprintf("sum(mi_vector > %d)", limite)),
         v = 0.5, tam = 2.6) +
    celdas(v, x, 3.25, tono_azul) +
    flecha(x + 0.75 * seq_len(n) - 0.375, 2.7, x + 0.75 * seq_len(n) - 0.375, 2.35) +
    celdas(ifelse(cumple, "TRUE", "FALSE"), x, 2.3, fondo, tam = 2.4) +
    flecha(x + 0.75 * seq_len(n) - 0.375, 1.75, x + 0.75 * seq_len(n) - 0.375, 1.4) +
    celdas(as.integer(cumple), x, 1.35, fondo) +
    flecha(fin + 0.12, 1.1, fin + 0.6, 1.1) +
    celdas(sum(cumple), fin + 0.7, 1.4, magenta, 0.75, 0.6, color = "white", tam = 3.4) +
    rotulo(x + 0.375 * n, 0.5, "TRUE vale 1 y FALSE vale 0", tam = 2.6)
}

# Dos condiciones unidas con & y con |
fig_y_o <- function(v) {
  n <- length(v); w <- 0.72; x <- 9.95 - w * n
  fila <- function(y, codigo, cumple, final = FALSE) {
    list(mono(x - 0.2, y - 0.2, codigo, h = 1, v = 0.5, tam = 2.6, negrita = final),
         celdas(ifelse(cumple, v, ""), x, y, ifelse(cumple, if (final) tono_verde else tono_azul, "white"), w, 0.4))
  }
  lienzo(3.9) +
    rotulo(0.05, c(3.05, 0.85), c("Todas las\ncondiciones", "Al menos una\ncondición"), h = 0, negrita = TRUE, tam = 2.7) +
    fila(3.85, "mi_vector > 5", v > 5) + fila(3.35, "mi_vector < 10", v < 10) +
    fila(2.7, "mi_vector > 5 & mi_vector < 10", v > 5 & v < 10, TRUE) +
    annotate("segment", x = 0.05, xend = 9.95, y = 1.97, yend = 1.97, colour = suave) +
    fila(1.6, "mi_vector < 5", v < 5) + fila(1.1, "mi_vector > 10", v > 10) +
    fila(0.45, "mi_vector < 5 | mi_vector > 10", v < 5 | v > 10, TRUE)
}

# Capítulo 3, datos -------------------------------------------------------

# De un archivo separado por comas a una tabla
fig_csv <- function() {
  lineas <- c("ID,Edad,Género,Ingreso", "1,25,Femenino,1500", "2,30,Masculino,2000", "3,45,Femenino,2500")
  datos <- data.frame(ID = 1:3, Edad = c(25, 30, 45), "Género" = c("Femenino", "Masculino", "Femenino"),
                      Ingreso = c(1500, 2000, 2500))
  y <- 1.95 - 0.45 * 0:3
  # Letra por letra, para que el fondo de las comas coincida en la web y en el PDF
  letras <- caracteres(lineas, y, ancho_caracter(2.7))
  comas <- letras[letras$letra_i == ",", ]
  lienzo(2.9) +
    ventana(0.05, 2.85, 3.95, 2.8, "encuesta.csv") +
    annotate("rect", xmin = comas$x + 0.1 - 0.09, xmax = comas$x + 0.1 + 0.09, ymin = comas$y - 0.17, ymax = comas$y + 0.17,
             fill = tono_rosa) +
    mono(letras$x + 0.1, letras$y, letras$letra_i, h = 0.5, v = 0.5, tam = 2.7) +
    flecha(4.15, 1.35, 5.6, 1.35) + mono(4.87, 1.65, "read_csv()", h = 0.5, v = 0.5, tam = 2.5, negrita = TRUE) +
    dibujar_tabla(datos, 5.75, 2.3, c(0.6, 0.85, 1.55, 1.15))
}

# Partes de una tabla que muestran head(), tail(), colnames() y dim()
fig_funciones_resumen <- function(datos) {
  n <- nrow(datos); a <- c(1.5, 2.1, 0.9); x <- 2.75; fin <- x + sum(a); h <- 0.45
  arriba <- 0.45 * (n + 1) + 0.75
  fondos <- por_filas(c(rep(tono_rosa, 2), rep(NA, n - 4), rep(tono_ocre, 2)), 3)
  llave <- function(x, y0, y1, lado, color = tinta) {
    list(annotate("segment", x = x, xend = x, y = y0, yend = y1, colour = color, linewidth = 0.7),
         annotate("segment", x = x, xend = x - 0.12 * lado, y = c(y0, y1), yend = c(y0, y1), colour = color, linewidth = 0.7))
  }
  lienzo(arriba + 0.05) +
    dibujar_tabla(datos, x, arriba, a, fondos, alto = h) +
    llave(fin + 0.22, arriba - 3 * h + 0.04, arriba - h - 0.04, 1) + llave(fin + 0.22, 0.79, 0.71 + 2 * h, 1) +
    rotulo(fin + 0.35, c(arriba - h / 2, arriba - 1.72 * h, 0.75 + 1.28 * h), c("Nombres de las columnas", "Primeras filas", "Últimas filas"),
           h = 0, tam = 2.4) +
    mono(fin + 0.35, c(arriba - 2.3 * h, 0.75 + 0.7 * h), c("head(datos, 2)", "tail(datos, 2)"), v = 0.5, tam = 2.5, negrita = TRUE) +
    mono(x - 0.15, arriba - h / 2, "colnames(datos)", h = 1, v = 0.5, tam = 2.5, negrita = TRUE) +
    llave(x - 0.3, 0.78, arriba - h - 0.04, -1, azul) + rotulo(x - 0.45, (0.75 + arriba - h) / 2, paste(n, "filas"), h = 1) +
    annotate("segment", x = x + 0.03, xend = fin - 0.03, y = 0.55, yend = 0.55, colour = azul, linewidth = 0.7) +
    annotate("segment", x = c(x + 0.03, fin - 0.03), xend = c(x + 0.03, fin - 0.03), y = 0.55, yend = 0.67, colour = azul, linewidth = 0.7) +
    rotulo(x + sum(a) / 2, 0.25, paste(ncol(datos), "columnas")) +
    mono(x - 0.15, 0.25, "dim(datos)", h = 1, v = 0.5, tam = 2.5, negrita = TRUE)
}

# Un dato desconocido y un cero en el mismo lugar
fig_na_cero <- function() {
  panel <- function(x0, titulo, detalle, valor, fondo, nota) {
    d <- data.frame(persona = c("Ana", "Luis", "Rosa"), ingreso = c("1500", valor, "2500"))
    v <- suppressWarnings(as.numeric(d$ingreso))
    media <- mean(v, na.rm = TRUE)
    list(rotulo(x0 + 2.4, 3, titulo, negrita = TRUE, tam = 2.9), rotulo(x0 + 2.4, 2.65, detalle, tam = 2.6),
         dibujar_tabla(d, x0, 2.3, c(1.05, 1.1), rbind(NA, c(NA, fondo), NA)),
         flecha(x0 + 2.3, 1.3, x0 + 2.85, 1.3),
         rotulo(x0 + 3.85, 1.65, "Promedio", tam = 2.6), rotulo(x0 + 3.85, 1.25, round(media), negrita = TRUE, tam = 4.4),
         rotulo(x0 + 3.85, 0.75, nota, tam = 2.4))
  }
  lienzo(3.2) +
    panel(0.05, "Valor perdido (NA)", "No se conoce el ingreso de Luis", NA, tono_rosa, "Con las 2 personas\nque respondieron") +
    annotate("segment", x = 5, xend = 5, y = 0.3, yend = 3, colour = suave) +
    panel(5.2, "Cero", "Se sabe que Luis no tuvo ingreso", "0", tono_ocre, "Con las 3\npersonas")
}

# Paso de los valores a las barras de un histograma
fig_construir_histograma <- function() {
  v <- c(41, 44, 46, 47, 49, 51, 52, 53, 54, 56, 57, 58, 59, 59, 61, 62, 64, 66, 68, 73)
  k <- table(cut(v, seq(40, 75, 5), right = FALSE))
  px <- function(z, x0) x0 + (z - 40) / 35 * 4.1
  eje <- function(x0) list(annotate("segment", x = x0, xend = x0 + 4.1, y = 0.55, yend = 0.55, colour = tinta),
                           rotulo(px(seq(40, 75, 5), x0), 0.3, seq(40, 75, 5), tam = 2.4))
  i <- (v - 40) %/% 5; orden <- ave(v, i, FUN = seq_along)
  tono <- rep(c(tono_azul, "#EEF0FD"), length.out = 7)
  lienzo(3.7) +
    rotulo(c(2.25, 7.7), 3.5, c("Los 20 valores en cada intervalo", "Una barra por intervalo"), negrita = TRUE, tam = 2.8) +
    annotate("rect", xmin = px(40 + 5 * 0:6, 0.2), xmax = px(45 + 5 * 0:6, 0.2), ymin = 0.55, ymax = 3.2, fill = tono) +
    annotate("point", x = px(42.5 + 5 * i, 0.2), y = 0.55 + 0.45 * (orden - 0.5), size = 6, colour = azul) +
    annotate("text", x = px(42.5 + 5 * i, 0.2), y = 0.55 + 0.45 * (orden - 0.5), label = v, size = 2.1, colour = "white",
             family = letra, fontface = "bold") +
    eje(0.2) + flecha(4.55, 1.9, 5.35, 1.9) +
    annotate("rect", xmin = px(40 + 5 * 0:6, 5.65), xmax = px(45 + 5 * 0:6, 5.65), ymin = 0.55, ymax = 0.55 + 0.45 * as.numeric(k),
             fill = azul, colour = "white", linewidth = 0.7) +
    rotulo(px(42.5 + 5 * 0:6, 5.65), 0.73 + 0.45 * as.numeric(k), as.numeric(k), negrita = TRUE, tam = 2.6) + eje(5.65)
}

# Capítulo 4, resúmenes ---------------------------------------------------

# Media y mediana de 1000 respuestas en una escala de 1 a 4
fig_escala <- function() {
  k <- c(600, 200, 150, 50)
  media <- sum(1:4 * k) / sum(k)
  px <- function(z) 0.9 + (z - 0.5) * 2.05
  alto <- k / 600 * 2.2
  lienzo(4.1) +
    annotate("rect", xmin = px(1:4 - 0.36), xmax = px(1:4 + 0.36), ymin = 0.95, ymax = 0.95 + alto, fill = tono_azul) +
    rotulo(px(1:4) - c(0.4, 0, 0, 0), 0.95 + alto + c(-0.25, 0.2, 0.2, 0.2), k, tam = 2.7) +
    annotate("segment", x = 0.9, xend = px(4.5), y = 0.95, yend = 0.95, colour = gris) +
    rotulo(px(1:4), 0.7, 1:4, negrita = TRUE) +
    rotulo(px(c(1, 4)), 0.35, c("Muy insatisfecho", "Muy satisfecho"), tam = 2.5) +
    annotate("segment", x = px(c(1, media)), xend = px(c(1, media)), y = 0.95, yend = c(3.4, 3.4),
             colour = c(azul, magenta), linewidth = 0.9) +
    annotate("text", x = px(c(1, media)), y = 3.68, label = c("Mediana: 1", sprintf("Media: %.2f", media)), size = 2.9, hjust = c(0.8, 0.2),
             colour = c(azul, magenta), family = letra, fontface = "bold")
}

# Frecuencia, proporción y moda. Un cuadro por país
fig_frecuencias <- function(tabla) {
  k <- as.numeric(tabla); n <- sum(k); x0 <- c(0.05, 3.5, 6.95)
  tono <- ifelse(k == max(k), magenta, azul)
  piezas <- lapply(seq_along(k), function(i) {
    j <- seq_len(k[i]) - 1
    list(annotate("rect", xmin = x0[i] + 0.29 * (j %% 10), xmax = x0[i] + 0.25 + 0.29 * (j %% 10), ymin = 0.95 + 0.29 * (j %/% 10),
                  ymax = 1.2 + 0.29 * (j %/% 10), fill = tono[i]),
         rotulo(x0[i], 0.6, sprintf("%d países", k[i]), h = 0, negrita = TRUE, tam = 3),
         rotulo(x0[i], 0.22, sprintf("%d de %d (%.0f %%)", k[i], n, 100 * k[i] / n), h = 0, tam = 2.6),
         rotulo(x0[i], 3.65, paste0("Nivel ", names(tabla)[i], if (k[i] == max(k)) " (moda)"), h = 0, negrita = TRUE, tam = 2.9))
  })
  lienzo(3.85) + piezas
}

# Países por debajo y por encima de un percentil. Las columnas de puntos miden un
# año y empiezan en el percentil, para que la línea las separe.
fig_percentil <- function(v, p) {
  v <- sort(v); corte <- unname(quantile(v, p)); debajo <- v <= corte
  columna <- floor(v - corte)
  px <- function(z) 0.2 + (z - 38) / 58 * 9.6
  y <- 0.75 + 0.235 * (ave(v, columna, FUN = seq_along) - 0.5)
  alto <- max(y) + 0.6
  lienzo(alto) +
    annotate("rect", xmin = px(corte), xmax = 9.95, ymin = 0.75, ymax = alto - 0.4, fill = "#F6E7ED") +
    annotate("point", x = px(corte + columna + 0.5), y = y, size = 1.9, colour = ifelse(debajo, azul, magenta)) +
    annotate("segment", x = 0.05, xend = 9.95, y = 0.75, yend = 0.75, colour = gris) +
    annotate("segment", x = px(corte), xend = px(corte), y = 0.75, yend = alto - 0.4, colour = tinta, linewidth = 0.8) +
    rotulo(px(seq(40, 80, 10)), 0.52, seq(40, 80, 10), tam = 2.5) + rotulo(5, 0.18, "Esperanza de vida (años)", tam = 2.6) +
    rotulo(px(corte), alto - 0.17, sprintf("Percentil %.0f: %.1f años", 100 * p, corte), negrita = TRUE, tam = 2.9) +
    rotulo(c(2.6, 9.83), alto - c(1.4, 0.85), sprintf(c("%d países\npor debajo", "%d países\npor encima"), c(sum(debajo), sum(!debajo))),
           h = c(0.5, 1), tam = 2.8)
}

# Rango y rango intercuartílico con y sin un valor atípico
fig_rango_iqr <- function() {
  a <- c(12, 14, 15, 17, 18, 20, 21, 23, 24, 26); b <- replace(a, 10, 48)
  px <- function(z) 0.4 + (z - 10) / 40 * 9.2
  panel <- function(v, y, titulo) {
    q <- unname(quantile(v, c(0.25, 0.75)))
    list(rotulo(0.05, y + 1.42, titulo, h = 0, negrita = TRUE, tam = 2.8),
         annotate("rect", xmin = px(q[1]), xmax = px(q[2]), ymin = y + 0.28, ymax = y + 0.92, fill = tono_azul),
         annotate("segment", x = px(10), xend = px(50), y = y + 0.6, yend = y + 0.6, colour = gris, linewidth = 0.4),
         annotate("point", x = px(v), y = y + 0.6, size = 3, colour = ifelse(v > 40, magenta, azul)),
         rotulo(px(mean(q)), y + 1.1, sprintf("Rango intercuartílico: %g", diff(q)), tam = 2.6),
         annotate("segment", x = px(min(v)), xend = px(max(v)), y = y + 0.08, yend = y + 0.08, colour = tinta, linewidth = 0.7),
         annotate("segment", x = px(range(v)), xend = px(range(v)), y = y, yend = y + 0.16, colour = tinta, linewidth = 0.7),
         rotulo(px(mean(range(v))), y - 0.17, paste("Rango:", diff(range(v))), tam = 2.6))
  }
  lienzo(4.2) + panel(a, 2.55, "Sin valores atípicos") + panel(b, 0.35, "Con un valor atípico")
}

# Una relación lineal y otra curva, con su coeficiente de correlación
fig_no_lineal <- function() {
  x <- seq(-3, 3, length.out = 41)
  ruido <- 0.55 * sin(seq_along(x) * 2.4)
  d <- rbind(data.frame(x, y = 1.1 * x + 2 * ruido, tipo = "Relación lineal"),
             data.frame(x, y = x^2 - 3 + ruido, tipo = "Relación curva"))
  r <- vapply(split(d, d$tipo), function(k) cor(k$x, k$y), 0)
  d$panel <- sprintf("%s\nr = %s", d$tipo, formatC(abs(r[d$tipo]) * sign(round(r[d$tipo], 2)), format = "f", digits = 2))
  d$panel <- factor(d$panel, unique(d$panel))
  ggplot(d, aes(x, y)) + geom_point(colour = azul, size = 1.8) +
    geom_smooth(method = "lm", formula = y ~ x, se = FALSE, colour = magenta, linewidth = 0.9) +
    facet_wrap(~panel, scales = "free_y") + labs(x = "Variable explicativa", y = "Variable de respuesta") +
    theme(axis.text = element_blank())
}

# Capítulo 9, limpieza y verbos -------------------------------------------

# Un mismo nombre después de cada paso de limpieza
fig_limpiar_texto <- function() {
  s <- "  LUCÍA__Huert@ "
  pasos <- list(s, stringr::str_to_lower(s))
  pasos[[3]] <- stringr::str_replace_all(pasos[[2]], "í", "i")
  pasos[[4]] <- stringr::str_replace_all(stringr::str_replace_all(pasos[[3]], "@", "a"), "_", " ")
  pasos[[5]] <- stringr::str_trim(stringr::str_replace_all(pasos[[4]], "[[:space:]]+", " "))
  pasos[[6]] <- stringr::str_to_title(pasos[[5]])
  detalle <- c("Texto original", "Minúsculas", "Sin tildes", "Sin símbolos", "Sin espacios sobrantes", "Mayúscula inicial")
  codigo <- c("", "str_to_lower()", "str_replace_all()", "str_replace_all()", "str_trim()", "str_to_title()")
  w <- 0.31; x0 <- 9.95 - w * nchar(s)
  previo <- ""
  p <- lienzo(4.15)
  for (i in 1:6) {
    letras <- strsplit(pasos[[i]], "")[[1]]; antes <- strsplit(previo, "")[[1]]
    y <- 4.1 - 0.7 * (i - 1); n <- length(letras)
    cambio <- if (i > 1 && length(antes) == n) letras != antes else rep(FALSE, n)
    fondo <- ifelse(cambio, tono_verde, ifelse(letras == " ", "#ECE7E9", "white"))
    p <- p + rotulo(0.05, y - 0.22, detalle[i], h = 0, negrita = TRUE, tam = 2.6) +
      mono(2.55, y - 0.22, codigo[i], v = 0.5, tam = 2.4) + celdas(letras, x0, y, fondo, w, 0.45, tam = 2.7)
    previo <- pasos[[i]]
  }
  p
}

# Seis verbos de dplyr en tablas en miniatura
fig_verbos <- function() {
  mini <- function(x, y, fondos) {
    f <- nrow(fondos); k <- ncol(fondos); d <- expand.grid(i = seq_len(f), j = seq_len(k))
    annotate("rect", xmin = x + 0.27 * (d$j - 1), xmax = x + 0.27 * d$j, ymin = y - 0.2 * d$i, ymax = y - 0.2 * (d$i - 1),
             fill = c(fondos), colour = gris, linewidth = 0.35)
  }
  tabla <- function(cuerpo) rbind("#DAD1D5", cuerpo)
  blanco <- matrix("white", 4, 3); w <- "white"
  rampa <- c("#F6E7ED", "#E3B9CA", "#D48AA7", "#B94A7A")
  con <- function(i, j, color) { m <- blanco; m[i, j] <- color; m }
  casos <- list(
    list("filter()", "Elige filas", con(c(1, 3), 1:3, tono_rosa), matrix(tono_rosa, 2, 3)),
    list("select()", "Elige columnas", con(1:4, c(1, 3), tono_azul), matrix(tono_azul, 4, 2)),
    list("mutate()", "Crea columnas", blanco, cbind(blanco, tono_verde)),
    list("arrange()", "Ordena filas", matrix(rampa[c(3, 1, 4, 2)], 4, 3), matrix(rampa, 4, 3)),
    list("summarise()", "Resume por grupo", matrix(c(tono_azul, tono_ocre, tono_azul, tono_ocre), 4, 3),
         matrix(c(tono_azul, tono_ocre), 2, 2)),
    list("relocate()", "Mueve columnas", con(1:4, 3, tono_ocre), con(1:4, 1, tono_ocre)))
  p <- lienzo(4)
  for (i in 1:6) {
    k <- casos[[i]]; x <- 0.05 + 3.43 * ((i - 1) %% 3); y <- 3.95 - 2.05 * ((i - 1) %/% 3)
    antes <- tabla(k[[3]]); despues <- tabla(k[[4]])
    p <- p + annotate("rect", xmin = x, xmax = x + 3.04, ymin = y - 1.85, ymax = y, fill = NA, colour = gris, linewidth = 0.4) +
      mono(x + 0.15, y - 0.22, k[[1]], v = 0.5, tam = 2.7, negrita = TRUE) +
      rotulo(x + 0.15, y - 0.5, k[[2]], h = 0, tam = 2.4) +
      mini(x + 0.2, y - 0.75, antes) + flecha(x + 1.13, y - 1.25, x + 1.63, y - 1.25) +
      mini(x + 1.76, y - 1.25 + 0.1 * nrow(despues), despues)
  }
  p
}
