# Figuras del capítulo de muestreo.
# Se carga después de configurar.R, conceptos.R, figuras.R y ampliacion.R.

# Hogares de la población que representa cada hogar entrevistado
fig_representa <- function(urbano = 20, rural = 5) {
  bloque_hogares <- function(n, y0, por_fila = 10) {
    i <- seq_len(n) - 1
    data.frame(x = 4.15 + (i %% por_fila) * 0.6, y = y0 - (i %/% por_fila) * 0.62, color = c(magenta, rep(gris, n - 1)))
  }
  lienzo(4.1) +
    casas_dibujo(bloque_hogares(urbano, 2.85), 0.44) +
    casas_dibujo(bloque_hogares(rural, 0.75), 0.44) +
    rotulo_color(3.88, 3.8, "Hogar entrevistado", magenta, h = 0) +
    rotulo_color(6.45, 3.8, "Hogares sin entrevistar", "#6B6266", h = 0) +
    rotulo(0.1, 2.95, "Zona urbana", h = 0, negrita = TRUE, tam = 3.2) +
    rotulo(0.1, 2.5, paste("Ponderador:", urbano), h = 0) +
    rotulo(0.1, 1.05, "Zona rural", h = 0, negrita = TRUE, tam = 3.2) +
    rotulo(0.1, 0.6, paste("Ponderador:", rural), h = 0)
}

# Composición de una encuesta antes y después de ponderar
fig_composicion <- function(d) {
  d$y <- reorder(d$grupo, d$ponderado)
  ggplot(d, aes(y = y)) +
    geom_segment(aes(x = muestra, xend = ponderado, yend = y), colour = gris, linewidth = 1.4, alpha = 0.6) +
    geom_point(aes(x = muestra, colour = "Muestra"), size = 3.2) +
    geom_point(aes(x = ponderado, colour = "Con ponderadores"), size = 3.2) +
    geom_text(aes(x = muestra, label = paste(round(100 * muestra), "%")), nudge_y = 0.3, size = 2.7, family = letra, colour = "#5866C9") +
    geom_text(aes(x = ponderado, label = paste(round(100 * ponderado), "%")), nudge_y = -0.3, size = 2.7, family = letra, colour = magenta) +
    scale_colour_manual(values = c("Muestra" = azul, "Con ponderadores" = magenta), breaks = c("Muestra", "Con ponderadores")) +
    scale_x_continuous(labels = function(v) paste(100 * v, "%"), limits = c(0, 0.75)) +
    labs(x = "Porcentaje de personas", y = NULL, colour = NULL) +
    theme(legend.position = "bottom")
}

# Seis manzanas con seis hogares cada una y dos manzanas elegidas
fig_manzanas <- function() {
  panel <- function(x0, titulo, cuentas, elegidas) {
    d <- do.call(rbind, lapply(seq_along(cuentas), function(m) {
      cx <- x0 + ((m - 1) %% 3) * 1.6; cy <- 3.05 - ((m - 1) %/% 3) * 1.5
      i <- 0:5
      data.frame(m = m, x = cx + 0.27 + (i %% 3) * 0.44, y = cy - (i %/% 3) * 0.52,
                 color = ifelse(i < cuentas[m], azul, gris), x1 = cx, y1 = cy)
    }))
    marcos <- unique(d[c("m", "x1", "y1")])
    marcos$color <- ifelse(marcos$m %in% elegidas, magenta, "#D9D4D6")
    marcos$grosor <- ifelse(marcos$m %in% elegidas, 1.1, 0.4)
    muestra <- d[d$m %in% elegidas, ]
    list(
      annotate("rect", xmin = marcos$x1, xmax = marcos$x1 + 1.42, ymin = marcos$y1 - 0.65, ymax = marcos$y1 + 0.52,
               fill = NA, colour = marcos$color, linewidth = marcos$grosor),
      casas_dibujo(d, 0.36),
      rotulo(x0, 4.05, titulo, h = 0, negrita = TRUE),
      rotulo_color(x0, 0.6, sprintf("Manzanas elegidas: %d de %d, %.0f %%", sum(muestra$color == azul), nrow(muestra),
                                     100 * mean(muestra$color == azul)), magenta, h = 0),
      rotulo(x0, 0.22, sprintf("Todas: %d de %d, %.0f %%", sum(cuentas), length(cuentas) * 6, 100 * sum(cuentas) / (6 * length(cuentas))), h = 0)
    )
  }
  lienzo(4.3) +
    panel(0.05, "Manzanas parecidas entre sí", c(3, 3, 4, 2, 3, 3), c(1, 3)) +
    panel(5.25, "Manzanas muy distintas", c(6, 1, 5, 0, 6, 0), c(1, 3))
}

# Estimación e intervalo según lo que se tome en cuenta de la encuesta
fig_tres_calculos <- function(d) {
  num <- function(v) paste(formatC(100 * v, format = "f", digits = 1), "%")
  d$y <- factor(d$calculo, rev(d$calculo))
  d$color <- ifelse(seq_len(nrow(d)) == nrow(d), magenta, azul)
  ggplot(d, aes(y = y)) +
    geom_segment(aes(x = bajo, xend = alto, yend = y), colour = d$color, linewidth = 4, alpha = 0.5) +
    geom_point(aes(x = p), colour = tinta, size = 2.4) +
    geom_text(aes(x = p, label = num(p)), nudge_y = 0.32, size = 2.9, fontface = "bold", family = letra, colour = tinta) +
    geom_text(aes(x = bajo, label = num(bajo)), hjust = 1.15, size = 2.6, family = letra, colour = tinta) +
    geom_text(aes(x = alto, label = num(alto)), hjust = -0.15, size = 2.6, family = letra, colour = tinta) +
    scale_x_continuous(labels = function(v) paste(round(100 * v), "%"), limits = c(0.085, 0.132)) +
    labs(x = "Personas con colesterol alto", y = NULL)
}

# Simulación de diseños ----------------------------------------------------

# Extrae muchas muestras de 200 colegios con cuatro diseños y devuelve la media
# de cada muestra. Los valores de n_estrato reparten la muestra entre niveles.
simular_disenos <- function(datos, veces = 1000, n_estrato = c(143, 33, 24), semilla = 2026) {
  y <- as.matrix(datos[c("estudiantes", "almuerzo")])
  filas <- seq_len(nrow(datos))
  niveles <- split(filas, datos$nivel)
  peso <- lengths(niveles) / nrow(datos)
  zonas <- split(filas, datos$zona)
  medias <- function(f) t(replicate(veces, f()))
  r <- withr::with_seed(semilla, list(
    "Aleatorio simple" = medias(function() colMeans(y[sample(filas, 200), ])),
    "Estratificado por nivel" = medias(function() {
      Reduce(`+`, lapply(seq_along(niveles), function(h) peso[h] * colMeans(y[sample(niveles[[h]], n_estrato[h]), ])))
    }),
    "40 zonas, 5 colegios en cada una" = medias(function() {
      colMeans(y[unlist(lapply(zonas[sample(length(zonas), 40)], function(z) z[sample(length(z), 5)])), ])
    }),
    "20 zonas, todos sus colegios" = medias(function() colMeans(y[unlist(zonas[sample(length(zonas), 20)]), ]))
  ))
  d <- do.call(rbind, lapply(names(r), function(k) data.frame(diseno = k, r[[k]])))
  d$diseno <- factor(d$diseno, names(r))
  d
}

# Medias de 300 muestras de cada diseño, con el valor de la población
fig_disenos <- function(sim, datos) {
  nombres <- c(almuerzo = "Almuerzo subsidiado (%)", estudiantes = "Estudiantes por colegio")
  d <- do.call(rbind, lapply(names(nombres), function(v) {
    data.frame(diseno = sim$diseno, valor = sim[[v]], variable = nombres[[v]])
  }))
  reales <- data.frame(variable = unname(nombres), valor = c(mean(datos$almuerzo), mean(datos$estudiantes)))
  d <- do.call(rbind, lapply(split(d, list(d$diseno, d$variable)), utils::head, 300))
  d$diseno <- factor(d$diseno, rev(levels(sim$diseno)), labels = rev(c("Aleatorio\nsimple", "Estratificado\npor nivel", "40 zonas,\n5 colegios", "20 zonas\ncompletas")))
  ggplot(d, aes(valor, diseno)) +
    geom_point(colour = azul, alpha = 0.35, size = 0.8, position = position_jitter(height = 0.27, width = 0, seed = 1)) +
    geom_vline(data = reales, aes(xintercept = valor), colour = magenta, linewidth = 0.8) +
    facet_wrap(~variable, scales = "free_x") +
    labs(x = "Media de cada muestra", y = NULL)
}

# Selección sistemática con probabilidad proporcional al tamaño
fig_ppt <- function(tamano, puntos) {
  hasta <- cumsum(tamano)
  d <- data.frame(n = seq_along(tamano), x1 = 10 * (hasta - tamano) / sum(tamano), x2 = 10 * hasta / sum(tamano))
  p <- data.frame(valor = puntos, x = 10 * puntos / sum(tamano))
  d$elegida <- vapply(seq_along(tamano), function(i) any(puntos > hasta[i] - tamano[i] & puntos <= hasta[i]), logical(1))
  lienzo(3) +
    annotate("rect", xmin = d$x1 + 0.025, xmax = d$x2 - 0.025, ymin = 0.85, ymax = 1.6,
             fill = ifelse(d$elegida, magenta, azul), alpha = ifelse(d$elegida, 1, 0.35)) +
    annotate("text", x = (d$x1 + d$x2) / 2, y = 1.225, label = d$n, family = letra, size = 3,
             fontface = "bold", colour = ifelse(d$elegida, "white", tinta)) +
    annotate("segment", x = p$x, xend = p$x, y = 2.15, yend = 1.68, colour = magenta, linewidth = 0.6,
             arrow = arrow(length = unit(1.6, "mm"), type = "closed")) +
    annotate("text", x = p$x, y = 2.35, label = p$valor, family = letra, size = 2.9, fontface = "bold", colour = magenta) +
    rotulo(0, 2.8, "Viviendas elegidas para ubicar las manzanas", h = 0) +
    rotulo(0, 0.5, "Vivienda 1", h = 0) +
    rotulo(10, 0.5, "Vivienda 1000", h = 1) +
    rotulo(5, 0.5, "Número de manzana dentro de cada bloque")
}
