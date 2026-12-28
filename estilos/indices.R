# Figuras del capítulo de construcción de índices.
# Se carga después de configurar.R, conceptos.R, figuras.R y ampliacion.R.

# Alfa de Cronbach según el número de preguntas y la correlación promedio
fig_alfa_preguntas <- function() {
  d <- expand.grid(k = 2:30, r = c(0.1, 0.3, 0.5))
  d$alfa <- d$k * d$r / (1 + (d$k - 1) * d$r)
  fin <- d[d$k == 30, ]
  fin$y <- fin$alfa + c(0, -0.025, 0.025)
  fin$texto <- paste("Correlación", formatC(fin$r, format = "f", digits = 1))
  puntos <- d[d$r == 0.1 & d$k %in% c(5, 10, 20, 30), ]
  ggplot(d, aes(k, alfa, group = r)) +
    geom_line(aes(colour = factor(r)), linewidth = 1) +
    geom_point(data = puntos, colour = magenta, size = 2.4) +
    geom_text(data = puntos, aes(label = formatC(alfa, format = "f", digits = 2)), nudge_y = -0.06, nudge_x = 0.4,
              size = 2.8, family = letra, colour = magenta) +
    geom_text(data = fin, aes(y = y, label = texto), hjust = 0, nudge_x = 0.6, size = 2.8, family = letra, colour = tinta) +
    scale_colour_manual(values = c("0.1" = magenta, "0.3" = azul, "0.5" = gris), guide = "none") +
    scale_x_continuous(breaks = c(2, 5, 10, 20, 30), limits = c(2, 38)) +
    scale_y_continuous(limits = c(0, 1), breaks = seq(0, 1, 0.25)) +
    labs(x = "Número de preguntas", y = "Alfa de Cronbach")
}

# Matriz de correlaciones con un recuadro en cada bloque de preguntas
fig_bloques <- function(m, bloques) {
  k <- ncol(m)
  d <- expand.grid(fila = seq_len(k), columna = seq_len(k))
  d$r <- m[cbind(d$fila, d$columna)]
  d <- d[d$fila != d$columna, ]
  fin <- cumsum(bloques)
  marcos <- data.frame(a = c(0, head(fin, -1)) + 0.5, b = fin + 0.5)
  ggplot(d, aes(columna, fila)) +
    geom_tile(aes(fill = r), colour = "white", linewidth = 0.8) +
    geom_text(aes(label = formatC(r, format = "f", digits = 2)), size = 2.6, family = letra,
              colour = ifelse(d$r > 0.45, "white", tinta)) +
    geom_rect(data = marcos, aes(xmin = a, xmax = b, ymin = a, ymax = b), inherit.aes = FALSE,
              fill = NA, colour = magenta, linewidth = 1) +
    scale_fill_gradient(low = "#F6F7FE", high = "#4C5CC4", guide = "none") +
    scale_x_continuous(breaks = seq_len(k), labels = colnames(m), position = "top", expand = c(0, 0.1)) +
    scale_y_reverse(breaks = seq_len(k), labels = colnames(m), expand = c(0, 0.1)) +
    coord_equal() +
    labs(x = NULL, y = NULL) +
    theme(panel.grid.major = element_blank(), axis.ticks = element_blank())
}

# Puesto de cada país con distintos pesos
fig_puestos <- function(d, destacado = "Peru") {
  d$criterio <- factor(d$criterio, unique(d$criterio))
  d$elegido <- d$pais == destacado
  nombres <- c(Brazil = "Brasil", Mexico = "México", Panama = "Panamá", Peru = "Perú", Belize = "Belice", Suriname = "Surinam")
  d$nombre <- ifelse(d$pais %in% names(nombres), nombres[d$pais], d$pais)
  izq <- d[as.integer(d$criterio) == 1, ]
  der <- d[as.integer(d$criterio) == nlevels(d$criterio), ]
  ggplot(d, aes(criterio, puesto, group = pais)) +
    geom_line(aes(colour = elegido, linewidth = elegido)) +
    geom_point(aes(colour = elegido), size = 6) +
    geom_text(aes(label = puesto), colour = "white", size = 2.7, fontface = "bold", family = letra) +
    geom_text(data = izq, aes(label = nombre), hjust = 1, nudge_x = -0.13, size = 2.8, family = letra, colour = tinta) +
    geom_text(data = der, aes(label = nombre), hjust = 0, nudge_x = 0.13, size = 2.8, family = letra, colour = tinta) +
    scale_colour_manual(values = c("FALSE" = gris, "TRUE" = magenta), guide = "none") +
    scale_linewidth_manual(values = c("FALSE" = 0.6, "TRUE" = 1.3), guide = "none") +
    scale_x_discrete(position = "top", expand = expansion(add = 0.75)) +
    scale_y_reverse(breaks = NULL) +
    labs(x = NULL, y = NULL) +
    theme(panel.grid = element_blank(), axis.ticks = element_blank())
}

# Promedio de mujeres y hombres en cada institución
fig_sexo_instituciones <- function(d) {
  d$institucion <- reorder(d$institucion, d$Mujer - d$Hombre)
  d$color <- ifelse(d$Mujer > d$Hombre, magenta, gris)
  largo <- rbind(data.frame(institucion = d$institucion, sexo = "Mujeres", media = d$Mujer),
                 data.frame(institucion = d$institucion, sexo = "Hombres", media = d$Hombre))
  ggplot(d, aes(y = institucion)) +
    geom_segment(aes(x = Hombre, xend = Mujer, yend = institucion), colour = d$color, linewidth = 1.4, alpha = 0.7) +
    geom_point(data = largo, aes(x = media, colour = sexo), size = 3.2) +
    scale_colour_manual(values = c("Mujeres" = magenta, "Hombres" = azul), breaks = c("Mujeres", "Hombres")) +
    scale_x_continuous(limits = c(1, 3.1), breaks = 1:3, labels = c("1\nNinguna", "2\nPoca", "3\nAlgo")) +
    labs(x = "Confianza promedio", y = NULL, colour = NULL) +
    theme(legend.position = "bottom")
}
