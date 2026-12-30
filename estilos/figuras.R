# Figuras conceptuales de los capítulos 1 a 4 y 9. Las carga el bloque inicial de
# cada uno de esos capítulos, después de estilos/configurar.R.
#
# Casi todas se dibujan sobre lienzo(): el ancho va de 0 a 10.

# Los capítulos llaman personas a algunos datos. Este nombre conserva la función.
dibujar_personas <- personas

# Personas de distintos colores. d tiene x, y (centro) y color.
gente <- function(d, escala = 1) dibujar_personas(d, escala)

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
                        color = poblacion$color[elegidas], tipo = elegidas)
  # La muestra repite a las mismas personas. Los mayores llevan el pelo cano.
  poblacion$mayor <- poblacion$color == ocre; muestra$mayor <- muestra$color == ocre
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
    gente(data.frame(x = c(3, 5.3), y = 0.22, color = c(azul, ocre), mayor = c(FALSE, TRUE)), 0.75) +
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
    dibujar_personas(d, 1) + leyenda_personas(2.6, 0.27)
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
  lienzo(4.25, 0.12) +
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
fig_funciones_vector <- function(casos, ancho = 0.5, x_antes = 2.5, x_despues = 6.3, paso = 0.75) {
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

# Conceptos marcados sobre el propio objeto ---------------------------------
#
# Cada figura dibuja las personas, la tabla o los puntos de los que trata el
# concepto y marca la idea encima, con pocas palabras.

# Línea, círculos y óvalo sin relleno para señalar
linea <- function(x, y, color = tinta, grosor = 0.8, tipo = "solid") {
  annotate("path", x = x, y = y, colour = color, linewidth = grosor, linetype = tipo)
}
discos <- function(x, y, r, fondo) {
  t <- seq(0, 2 * pi, length.out = 40)
  d <- data.frame(x, y, fondo)
  lapply(split(d, d$fondo), function(k) {
    p <- data.frame(x = rep(k$x, each = 40) + r * cos(t), y = rep(k$y, each = 40) + r * sin(t), grupo = rep(seq_len(nrow(k)), each = 40))
    geom_polygon(data = p, aes(x, y, group = grupo), fill = k$fondo[1])
  })
}
ovalo <- function(x, y, ancho, alto, color = magenta, grosor = 1.1) {
  t <- seq(0, 2 * pi, length.out = 80)
  linea(x + ancho / 2 * cos(t), y + alto / 2 * sin(t), color, grosor)
}
palabra <- function(x, y, texto, color = tinta, tam = 3.8, h = 0.5) {
  annotate("text", x = x, y = y, label = texto, colour = color, size = tam, hjust = h, family = letra, fontface = "bold", lineheight = 0.95)
}
doble_flecha <- function(x, y, xend, yend, color = tinta) {
  annotate("segment", x = x, y = y, xend = xend, yend = yend, colour = color, linewidth = 0.9,
           arrow = grid::arrow(length = grid::unit(6, "pt"), type = "closed", ends = "both"))
}
rejilla <- function(x, y, fondos, w, h) {
  d <- expand.grid(i = seq_len(nrow(fondos)), j = seq_len(ncol(fondos)))
  annotate("rect", xmin = x + w * (d$j - 1), xmax = x + w * d$j, ymin = y - h * d$i, ymax = y - h * (d$i - 1),
           fill = c(fondos), colour = tinta, linewidth = 0.45)
}

# Capítulo 1 --------------------------------------------------------------

# Se elige a 5 de 20 personas, se resume lo que responden y se generaliza
fig_etapas_estudio <- function() {
  pob <- expand.grid(x = 0.4 + 0.58 * 0:4, y = 0.9 + 0.68 * 3:0)
  elegidas <- c(2, 8, 10, 11, 19); tono <- c(azul, ocre, azul, azul, ocre)
  fondo <- rep("#CFC5CA", 20); fondo[elegidas] <- tono
  toda <- rep(c(azul, ocre, azul, azul, ocre), 4)[c(1:5, 8:12, 14:18, 1:5)]
  lienzo(4.2) +
    palabra(c(1.56, 5.2, 8.41), 3.95, c("Diseño", "Descripción", "Inferencia")) +
    lapply(elegidas, function(i) ovalo(pob$x[i], pob$y[i], 0.6, 0.68)) + gente(transform(pob, color = fondo)) +
    flecha(3.15, 1.95, 3.85, 1.95) +
    annotate("rect", xmin = c(4.3, 5.35), xmax = c(5.05, 6.1), ymin = 0.65, ymax = 0.65 + c(2.4, 1.6), fill = c(azul, ocre)) +
    linea(c(4.15, 6.25), c(0.65, 0.65)) + palabra(c(4.675, 5.725), 0.9 + c(2.4, 1.6), c("60 %", "40 %"), tam = 3.4) +
    rotulo(c(4.675, 5.725), 0.35, c("A favor", "En contra")) +
    flecha(6.35, 1.95, 6.85, 1.95) + gente(data.frame(x = pob$x + 6.85, y = pob$y, color = toda)) +
    palabra(8.41, 0.3, "≈ 60 % a favor", azul)
}

# Muestra tomada solo alrededor de la estación
fig_sesgo_seleccion <- function() {
  cerca <- data.frame(x = c(1.35, 2, 2.85, 3.5, 1.2, 3.65, 1.75, 2.45, 3.1), y = c(2.85, 3.15, 3.15, 2.8, 2.05, 2, 1.4, 1.25, 1.45), elegida = TRUE)
  lejos <- data.frame(x = c(5.1, 5.7, 6.35, 7.1, 7.7, 8.4, 9.1, 9.6, 5.3, 6, 6.8, 7.4, 8.1, 8.8, 9.5, 5, 5.8, 6.5, 7.2, 8, 8.7, 9.3),
                      y = c(3.3, 2.7, 3.4, 2.9, 3.45, 2.95, 3.4, 2.7, 2, 1.75, 2.15, 1.6, 2.2, 1.95, 1.7, 1.1, 0.8, 1.25, 0.6, 1.1, 0.7, 0.95), elegida = FALSE)
  lienzo(4.3) + annotate("rect", xmin = 1.72, xmax = 3.18, ymin = 1.92, ymax = 2.58, fill = tinta) +
    annotate("text", x = 2.45, y = 2.25, label = "Estación", colour = "white", family = letra, fontface = "bold", size = 3.3) +
    dibujar_personas(rbind(cerca, lejos), 1.15) + ovalo(2.43, 2.24, 3.5, 2.8) +
    palabra(2.43, 4, "Muestra", magenta) + palabra(7.35, 4, "Periferia, sin encuestar")
}

# Solo se elige a quienes son líderes
fig_intencional <- function() {
  d <- expand.grid(x = 0.65 + 1.24 * 0:7, y = 0.5 + 1.18 * 3:0)
  d$elegida <- seq_len(32) %in% c(4, 9, 14, 23, 26, 32)
  lienzo(4.75) + with(d[d$elegida, ], lapply(seq_along(x), function(i) ovalo(x[i], y[i] - 0.02, 0.82, 0.76))) + dibujar_personas(d, 1.3) +
    palabra(d$x[d$elegida], d$y[d$elegida] + 0.51, "Líder", magenta, 2.9)
}

# Capítulo 2 --------------------------------------------------------------

# Dentro del entorno se escribe el código, R lo ejecuta y devuelve el resultado
fig_r_entorno <- function() {
  lienzo(2.9) +
    annotate("rect", xmin = 0.08, xmax = 9.92, ymin = 0.08, ymax = 2.35, fill = NA, colour = azul, linewidth = 1.2) +
    palabra(5, 2.65, "RStudio o Positron", azul) +
    palabra(c(1.95, 8.6), 1.72, c("Código", "Resultado")) + mono(c(1.95, 8.6), 1.05, c("mean(c(2, 4, 6))", "[1] 4"), h = 0.5, v = 0.5, tam = 3.4) +
    flecha(3.75, 1.2, 4.35, 1.2) + annotate("rect", xmin = 4.5, xmax = 6.3, ymin = 0.45, ymax = 1.95, fill = magenta) +
    palabra(5.4, 1.2, "R", "white", 13) + flecha(6.45, 1.2, 7.35, 1.2)
}

# El paquete pasa de internet a la computadora y de ahí a la sesión
fig_instalar_cargar <- function() {
  x <- c(1.25, 5, 8.75)
  paquete <- function(x) list(annotate("rect", xmin = x - 0.62, xmax = x + 0.62, ymin = 1.35, ymax = 1.85, fill = magenta), palabra(x, 1.6, "psych", "white", 3.4))
  nube <- function(x, y) discos(x + c(-0.75, -0.3, 0.35, 0.8, 0), y + c(0, 0.35, 0.3, -0.02, -0.05), 0.45, tono_azul)
  lienzo(3.35, 0.2) +
    palabra(x, 2.85, c("Internet", "Tu computadora", "Sesión de R"), tam = 3.6) +
    nube(x[1], 1.6) +
    annotate("rect", xmin = 3.85, xmax = 6.15, ymin = 0.95, ymax = 2.4, fill = "white", colour = tinta, linewidth = 1.3) +
    annotate("polygon", x = c(3.85, 6.15, 6.5, 3.5), y = c(0.95, 0.95, 0.7, 0.7), fill = tinta) +
    annotate("rect", xmin = 7.65, xmax = 9.85, ymin = 0.7, ymax = 2.4, fill = "white", colour = tinta, linewidth = 0.8) +
    annotate("rect", xmin = 7.65, xmax = 9.85, ymin = 2.2, ymax = 2.4, fill = tinta) +
    lapply(x, paquete) + flecha(2.65, 1.6, 3.7, 1.6) + flecha(6.35, 1.6, 7.5, 1.6) +
    mono(c(3.05, 6.95), 0.38, c('install.packages("psych")', "library(psych)"), h = 0.5, v = 0.5, tam = 2.8, negrita = TRUE) +
    rotulo(c(3.05, 6.95), 0.1, c("Una vez", "En cada sesión"), tam = 2.8)
}

# Los TRUE de una condición, contados
fig_contar <- function(v, limite) {
  cumple <- v > limite; n <- length(v); w <- 1.1; x <- 0.1; centro <- x + w * (seq_len(n) - 0.5)
  lienzo(2.7) +
    celdas(v, x, 2.6, ifelse(cumple, tono_rosa, "white"), w, 0.65, tam = 4) +
    flecha(centro, 1.85, centro, 1.45, ifelse(cumple, magenta, gris)) +
    celdas(ifelse(cumple, "TRUE", "FALSE"), x, 1.35, ifelse(cumple, tono_rosa, "white"), w, 0.65, tam = 3.2) +
    lapply(centro[cumple], function(z) palabra(z, 0.35, "1", magenta, 4)) + lapply(centro[!cumple], function(z) palabra(z, 0.35, "0", gris, 4)) +
    flecha(x + w * n + 0.25, 1.03, x + w * n + 1.05, 1.03) + palabra(8.75, 1.05, sum(cumple), magenta, 13) + rotulo(8.75, 0.3, "elementos", tam = 3)
}

# Los elementos en la recta numérica. Queda lo que cae en la zona de color.
fig_y_o <- function(v) {
  px <- function(z) 0.5 + z / 14 * 9
  recta <- function(y, codigo, zonas, queda) {
    list(mono(5, y + 1.2, codigo, h = 0.5, v = 0.5, tam = 3.4, negrita = TRUE),
         lapply(zonas, function(z) annotate("rect", xmin = px(z[1]), xmax = px(z[2]), ymin = y - 0.32, ymax = y + 0.75, fill = tono_rosa)),
         linea(c(0.3, 9.7), c(y, y)), annotate("segment", x = px(c(5, 10)), xend = px(c(5, 10)), y = y - 0.32, yend = y + 0.75, colour = magenta, linewidth = 0.9),
         rotulo(px(c(5, 10)), y - 0.54, c(5, 10), tam = 3), discos(px(v), y, 0.25, ifelse(queda, magenta, "#B9ADB3")),
         annotate("text", x = px(v), y = y, label = v, colour = "white", family = letra, fontface = "bold", size = 3.2))
  }
  lienzo(5.15) + recta(3.5, "mi_vector > 5 & mi_vector < 10", list(c(5, 10)), v > 5 & v < 10) +
    recta(0.75, "mi_vector < 5 | mi_vector > 10", list(c(-0.3, 5), c(10, 14.3)), v < 5 | v > 10)
}

# Capítulo 3 --------------------------------------------------------------

# Las comas del archivo son los límites de las columnas
fig_csv <- function() {
  lineas <- c("ID,Edad,Género,Ingreso", "1,25,Femenino,1500", "2,30,Masculino,2000", "3,45,Femenino,2500")
  datos <- data.frame(ID = 1:3, Edad = c(25, 30, 45), "Género" = c("Femenino", "Masculino", "Femenino"), Ingreso = c(1500, 2000, 2500))
  letras <- caracteres(lineas, 2 - 0.55 * 0:3, ancho_caracter(3.2)); coma <- letras$letra_i == ","
  a <- c(0.6, 0.85, 1.4, 1.05); x <- 10 - sum(a) - 0.05; bordes <- x + cumsum(a)[1:3]
  lienzo(2.4) +
    annotate("text", x = letras$x[!coma], y = letras$y[!coma], label = letras$letra_i[!coma], family = "mono", size = 3.2, colour = tinta) +
    annotate("text", x = letras$x[coma], y = letras$y[coma], label = ",", family = "mono", size = 6, colour = magenta, fontface = "bold") +
    flecha(4.75, 1.18, 5.75, 1.18) + dibujar_tabla(datos, x, 2.28, a, alto = 0.55, tam = 2.8) +
    annotate("segment", x = bordes, xend = bordes, y = 0.08, yend = 2.28, colour = magenta, linewidth = 1.3)
}

# Partes de la tabla que devuelven head(), tail() y dim()
fig_funciones_resumen <- function() {
  x <- 2.7; w <- 1.35; h <- 0.4; arriba <- 4.15; fin <- x + 3 * w; abajo <- arriba - 9 * h
  fondos <- matrix("white", 9, 3); fondos[1, ] <- tinta; fondos[2:3, ] <- tono_rosa; fondos[8:9, ] <- tono_azul
  marco <- function(y0, y1, color) annotate("rect", xmin = x - 0.08, xmax = fin + 0.08, ymin = y0 - 0.05, ymax = y1 + 0.05, fill = NA, colour = color, linewidth = 1.3)
  lienzo(4.25) + rejilla(x, arriba, fondos, w, h) + marco(arriba - 3 * h, arriba - h, magenta) + marco(abajo, abajo + 2 * h, azul) +
    mono(fin + 0.3, c(arriba - 2 * h, abajo + h), c("head(datos, 2)", "tail(datos, 2)"), v = 0.5, tam = 3.5, negrita = TRUE) +
    doble_flecha(x - 0.35, abajo, x - 0.35, arriba - h) + doble_flecha(x, abajo - 0.27, fin, abajo - 0.27) +
    rotulo(x - 0.55, (abajo + arriba - h) / 2, "8 filas", h = 1, tam = 3.2) + rotulo(fin + 0.15, abajo - 0.27, "3 columnas", h = 0, tam = 3.2) +
    mono(x - 0.55, abajo - 0.27, "dim(datos)", h = 1, v = 0.5, tam = 3.5, negrita = TRUE)
}

# El ingreso de tres personas y su promedio
fig_na_cero <- function() {
  alto <- function(s) 0.75 + s / 1000
  escena <- function(x0, titulo, luis) {
    x <- x0 + c(0.85, 2.2, 3.55); s <- c(1500, luis, 2500); media <- mean(s, na.rm = TRUE); ok <- which(!is.na(s) & s > 0)
    list(palabra(x0 + 2.2, 4.05, titulo, magenta), annotate("rect", xmin = x[ok] - 0.42, xmax = x[ok] + 0.42, ymin = 0.75, ymax = alto(s[ok]), fill = tono_azul),
         if (is.na(luis)) list(annotate("rect", xmin = x[2] - 0.42, xmax = x[2] + 0.42, ymin = 0.75, ymax = 2.75, fill = NA, colour = magenta, linewidth = 0.8, linetype = "dashed"),
                               palabra(x[2], 1.55, "?", magenta, 8)) else palabra(x[2], 1, "0", magenta, 4.5),
         rotulo(x[ok], 1, s[ok], negrita = TRUE, tam = 3), linea(c(x0, x0 + 4.4), c(0.75, 0.75)),
         rotulo(x, 0.48, c("Ana", "Luis", "Rosa"), tam = 3.1),
         linea(c(x0, x0 + 4.4), rep(alto(media), 2), magenta, 1), palabra(x0 + 0.02, alto(media) + 0.22, sprintf("Media: %.0f", media), magenta, 3, 0))
  }
  lienzo(4.3) + escena(0.15, "NA", NA) + escena(5.4, "0", 0)
}

# Cada persona se ubica en la columna de su grupo de edad
fig_construir_histograma <- function() {
  v <- c(41, 44, 46, 47, 49, 51, 52, 53, 54, 56, 57, 58, 59, 59, 61, 62, 64, 66, 68, 73)
  i <- (v - 40) %/% 5; orden <- ave(v, i, FUN = seq_along); k <- as.numeric(table(i)); w <- 1.25; x0 <- 0.6; h <- 0.72
  x <- x0 + w * (i + 0.5); y <- 0.78 + h * (orden - 1) + 0.28
  lienzo(4.75) +
    annotate("rect", xmin = x0 + w * 0:6, xmax = x0 + w * 1:7, ymin = 0.7, ymax = 0.7 + h * k, fill = tono_azul, colour = "white", linewidth = 1) +
    gente(data.frame(x, y, color = azul), 1.25) +
    annotate("text", x = x, y = y - 0.16, label = v, colour = "white", family = letra, fontface = "bold", size = 2.4) +
    linea(c(x0, x0 + 7 * w), c(0.7, 0.7)) + rotulo(x0 + w * 0:7, 0.45, 40 + 5 * 0:7, tam = 3) + rotulo(x0 + 3.5 * w, 0.14, "Edad", tam = 3.1) +
    palabra(x0 + w * (0:6 + 0.5), 0.92 + h * k, k)
}

# Capítulo 4 --------------------------------------------------------------

# 1000 respuestas de 1 a 4. Cada persona representa a 50.
fig_escala <- function() {
  k <- c(600, 200, 150, 50) / 50; media <- sum(1:4 * k) / sum(k); px <- function(z) 1.35 + 2.4 * (z - 1); cols <- 2
  d <- do.call(rbind, lapply(1:4, function(i) { j <- seq_len(k[i]) - 1
    data.frame(x = px(i) + 0.5 * (j %% cols - (min(k[i], cols) - 1) / 2), y = 1.2 + 0.52 * (j %/% cols), elegida = FALSE) }))
  lienzo(4.85) + dibujar_personas(d, 1.05) + linea(c(0.4, 9.6), c(0.9, 0.9)) + palabra(px(1:4), 0.65, 1:4) +
    rotulo(px(c(1, 4)), 0.3, c("Muy insatisfecho", "Muy satisfecho"), tam = 3) +
    linea(rep(px(1), 2), c(0.9, 4.2), azul, 1.3) + linea(rep(px(media), 2), c(0.9, 4.2), magenta, 1.3) +
    palabra(px(1), 4.5, "Mediana: 1", azul) + palabra(px(media) + 0.05, 4.5, sprintf("Media: %.2f", media), magenta, h = 0.15)
}

# Países ordenados y punto que deja al 90 % por debajo. Las columnas de puntos
# miden un año y empiezan en el percentil, para que la línea las separe.
fig_percentil <- function(v, p) {
  v <- sort(v); corte <- unname(quantile(v, p)); debajo <- v <= corte; columna <- floor(v - corte)
  px <- function(z) 0.2 + (z - 38) / 50 * 9.6; y <- 0.75 + 0.215 * (ave(v, columna, FUN = seq_along) - 0.5)
  lienzo(4.1) + discos(px(corte + columna + 0.5), y, 0.09, ifelse(debajo, azul, magenta)) +
    linea(c(0.1, 9.9), c(0.75, 0.75)) + linea(rep(px(corte), 2), c(0.75, 3.6), tinta, 1) +
    rotulo(px(seq(40, 80, 10)), 0.5, seq(40, 80, 10), tam = 3) + rotulo(5, 0.17, "Esperanza de vida (años)", tam = 3) +
    palabra(px(corte), 3.85, sprintf("Percentil %.0f", 100 * p)) + palabra(px(57), 3, "90 %", azul, 7) + palabra(px(84.4), 3, "10 %", magenta, 7)
}

# Rango e IQR de los mismos datos, sin y con un valor atípico
fig_rango_iqr <- function() {
  a <- c(12, 14, 15, 17, 18, 20, 21, 23, 24, 26); b <- replace(a, 10, 48); px <- function(z) 0.4 + (z - 12) / 36 * 9.2
  escena <- function(v, y) {
    q <- unname(quantile(v, c(0.25, 0.75))); m <- range(v)
    list(annotate("rect", xmin = px(q[1]), xmax = px(q[2]), ymin = y - 0.3, ymax = y + 0.3, fill = tono_azul), linea(c(0.1, 9.9), c(y, y), gris, 0.5),
         discos(px(v), y, 0.11, ifelse(v > 40, magenta, azul)), doble_flecha(px(q[1]), y + 0.48, px(q[2]), y + 0.48, azul),
         palabra(px(mean(q)), y + 0.75, sprintf("IQR: %g", diff(q)), azul, 3.5), doble_flecha(px(m[1]), y - 0.5, px(m[2]), y - 0.5),
         palabra(px(mean(m)), y - 0.78, paste("Rango:", diff(m)), tam = 3.5))
  }
  lienzo(4.15) + escena(a, 3.1) + escena(b, 1) + palabra(px(48), 1.4, "Valor atípico", magenta, 3.2, 0.85)
}

# Un punto por país. La moda es la categoría con más puntos.
fig_frecuencias <- function(tabla) {
  k <- as.numeric(tabla); n <- sum(k); x <- c(1.7, 5, 8.3); cols <- 8; paso <- 0.27
  lienzo(4.55) + linea(c(0.3, 9.7), c(0.9, 0.9)) + lapply(seq_along(k), function(i) {
    j <- seq_len(k[i]) - 1; moda <- k[i] == max(k); arriba <- 0.95 + paso * ceiling(k[i] / cols)
    list(discos(x[i] + paso * (j %% cols - (cols - 1) / 2), 0.95 + paso * (j %/% cols + 0.5), 0.115, if (moda) magenta else azul),
         palabra(x[i], arriba + 0.25, k[i], if (moda) magenta else azul, 4.6), palabra(x[i], 0.62, names(tabla)[i]),
         rotulo(x[i], 0.24, sprintf("%.0f %%", 100 * k[i] / n), tam = 3.2), if (moda) palabra(x[i], arriba + 0.7, "Moda"))
  })
}

# La recta de una relación curva puede salir horizontal
fig_no_lineal <- function() {
  x <- seq(-3, 3, length.out = 41); ruido <- 0.55 * sin(seq_along(x) * 2.4)
  escena <- function(x0, y, titulo) {
    esc <- function(z) 0.75 + (z - min(y)) / diff(range(y)) * 2.7; px <- function(z) x0 + 0.3 + (z + 3) / 6 * 3.9
    r <- cor(x, y); recta <- coef(lm(y ~ x)); r <- if (abs(r) < 0.005) 0 else r
    list(flecha(x0, 0.5, x0 + 4.5, 0.5), flecha(x0, 0.5, x0, 3.75), discos(px(x), esc(y), 0.075, azul),
         linea(px(c(-3, 3)), esc(recta[1] + recta[2] * c(-3, 3)), magenta, 1.2), palabra(x0 + 2.25, 4.05, titulo),
         palabra(x0 + 2.25, 0.2, sprintf("r = %.2f", r), magenta))
  }
  lienzo(4.3) + escena(0.2, 1.1 * x + 2 * ruido, "Lineal") + escena(5.3, x^2 + ruido, "Curva")
}

# Capítulo 9 --------------------------------------------------------------

# Problemas de un nombre, marcados sobre el texto, y el nombre corregido
fig_limpiar_texto <- function() {
  sucio <- "LUCÍA__Huert@"; w <- 0.62; x <- 5 + w * (seq_len(nchar(sucio)) - (nchar(sucio) + 1) / 2)
  texto <- function(s, y, color) { l <- strsplit(s, "")[[1]]; annotate("text", x = 5 + w * (seq_along(l) - (length(l) + 1) / 2), y = y, label = l, family = "mono", fontface = "bold", size = 8, colour = color) }
  lienzo(4) + texto(sucio, 2.55, tinta) +
    ovalo(mean(x[2:5]), 2.5, 2.75, 1.25) + ovalo(x[4] + 0.02, 2.87, 0.34, 0.3, azul) + ovalo(mean(x[6:7]), 2.4, 1.3, 0.8, ocre) + ovalo(x[13], 2.52, 0.8, 0.95, verde) +
    palabra(x[2] - 0.35, 3.5, "Mayúsculas", magenta) + palabra(x[4] + 0.05, 3.5, "Tilde", azul) + palabra(mean(x[6:7]) + 0.3, 3.5, "Guiones", ocre) + palabra(x[13] - 0.1, 3.5, "Símbolo", verde) +
    flecha(5, 1.75, 5, 1.15) + texto("Lucia Huerta", 0.6, magenta)
}

# Tabla con lo que usa cada función y tabla que devuelve
fig_verbos <- function() {
  b <- matrix("white", 4, 3); am <- "#F5C75B"; az <- "#AEB9F6"; ro <- "#D797B0"; rampa <- c("#F6E7ED", "#E3B9CA", "#C4708F", magenta)
  con <- function(i, j, k) { m <- b; m[i, j] <- k; m }
  casos <- list(filter = list(con(c(1, 3), 1:3, am), matrix(am, 2, 3)), select = list(con(1:4, c(1, 3), am), matrix(am, 4, 2)),
    arrange = list(matrix(rampa[c(3, 1, 4, 2)], 4, 3), matrix(rampa, 4, 3)), mutate = list(cbind(az, rep("white", 4), rep(ro, 4)), cbind(az, rep("white", 4), rep(ro, 4), am)),
    summarise = list(matrix(c(az, az, ro, ro), 4, 3), matrix(c(az, ro), 2, 2)), relocate = list(con(1:4, 3, am), con(1:4, 1, am)))
  w <- 0.46; h <- 0.27; p <- lienzo(6)
  for (i in seq_along(casos)) {
    x <- 0.15 + 5.15 * ((i - 1) %% 2); y <- 5.95 - 2.03 * ((i - 1) %/% 2); k <- casos[[i]]; f <- nrow(k[[2]])
    p <- p + mono(x, y - 0.2, paste0(names(casos)[i], "()"), v = 0.5, tam = 3.6, negrita = TRUE) + rejilla(x, y - 0.45, rbind(tinta, k[[1]]), w, h) +
      flecha(x + 1.65, y - 1.12, x + 2.4, y - 1.12) + rejilla(x + 2.65, y - 1.12 + h * (f + 1) / 2, rbind(tinta, k[[2]]), w, h)
  }
  p
}
