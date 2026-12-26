# Figuras conceptuales de los capítulos 5 a 8 (probabilidad, inferencia,
# comparación de grupos y regresión). Cada capítulo lo carga después de
# estilos/configurar.R, de donde salen los colores y las piezas básicas.
#
# Los colores conservan su significado en todo el libro: azul para los datos y
# el intervalo de confianza, magenta para lo que se destaca o se rechaza, verde
# para la distribución muestral y gris para el contexto.

# Piezas ------------------------------------------------------------------

sin_eje_x <- function() {
  theme(axis.text.x = element_blank(), panel.grid.major.x = element_blank())
}

# Rótulo del color de aquello que nombra
rotulo_color <- function(x, y, texto, color, h = 0.5, v = 0.5, tam = 2.9) {
  annotate("text", x = x, y = y, label = texto, hjust = h, vjust = v, size = tam,
           family = letra, colour = color, fontface = "bold", lineheight = 1)
}

con_menos <- function(texto) gsub("-", "\u2212", texto)

# Puntos apilados: a cada valor le asigna una altura dentro de su intervalo
apilar <- function(x, ancho, inicio = 0) {
  centro <- inicio + (floor((x - inicio) / ancho) + 0.5) * ancho
  data.frame(x = centro, y = ave(x, centro, FUN = seq_along))
}

# Capítulo 5: probabilidad ------------------------------------------------

# De las barras a la curva, con el mismo rango sombreado
fig_barras_a_curva <- function(media, de, rango, anchos = c(2.5, 1)) {
  lim <- media + c(-1, 1) * 10
  paneles <- c(sprintf("Barras de %s cm", anchos), "Curva")
  barras <- do.call(rbind, lapply(seq_along(anchos), function(i) {
    x <- seq(lim[1] + anchos[i] / 2, lim[2], by = anchos[i])
    area <- pnorm(x + anchos[i] / 2, media, de) - pnorm(x - anchos[i] / 2, media, de)
    data.frame(panel = paneles[i], x = x, ancho = anchos[i], y = area / anchos[i])
  }))
  x <- seq(lim[1], lim[2], length.out = 801)
  linea <- data.frame(panel = paneles[3], x = x, y = dnorm(x, media, de))
  barras$panel <- factor(barras$panel, paneles)
  linea$panel <- factor(linea$panel, paneles)
  dentro <- function(v) v > rango[1] & v < rango[2]
  ggplot(barras) +
    geom_rect(aes(xmin = x - ancho / 2, xmax = x + ancho / 2, ymin = 0, ymax = y,
                  fill = dentro(x)), colour = "white", linewidth = 0.25) +
    geom_area(data = linea, aes(x, y), fill = "#CFC5CA") +
    geom_area(data = subset(linea, x >= rango[1] & x <= rango[2]), aes(x, y), fill = "#C4608A") +
    geom_line(data = linea, aes(x, y), colour = tinta, linewidth = 0.6) +
    facet_wrap(~panel) +
    scale_fill_manual(values = c("#CFC5CA", "#C4608A"), guide = "none") +
    scale_x_continuous(breaks = c(rango[1], rango[2])) +
    sin_eje_y(dnorm(0, 0, de) * 1.08)
}

# Varias series de lanzamientos de una moneda y su número de caras
fig_series_moneda <- function(series = 6, lanzamientos = 10, semilla = 12) {
  caras <- withr::with_seed(semilla, matrix(rbinom(series * lanzamientos, 1, 0.5), series))
  d <- expand.grid(serie = seq_len(series), lanzamiento = seq_len(lanzamientos))
  d$cara <- as.vector(caras) == 1
  d$x <- 1.35 + 0.62 * (d$lanzamiento - 1)
  d$y <- 0.55 * (series - d$serie) + 0.35
  alto <- 0.55 * series + 0.55
  filas <- data.frame(y = 0.55 * (series - seq_len(series)) + 0.35, n = rowSums(caras))
  lienzo(alto) +
    geom_point(data = d, aes(x, y), shape = 21, size = 5.4, stroke = 0.4,
               fill = ifelse(d$cara, magenta, "white"), colour = ifelse(d$cara, magenta, gris)) +
    geom_text(data = d, aes(x, y, label = ifelse(cara, "C", "S")), size = 2.5,
              colour = ifelse(d$cara, "white", tinta), fontface = "bold", family = letra) +
    geom_text(data = filas, aes(0.05, y, label = paste("Serie", seq_len(series))), hjust = 0, size = 2.8) +
    geom_text(data = filas, aes(8.75, y, label = n), size = 3.6, fontface = "bold", colour = magenta) +
    rotulo(4.14, alto - 0.18, sprintf("%d lanzamientos (C: cara, S: sello)", lanzamientos), tam = 2.8) +
    rotulo(8.75, alto - 0.18, "Número de caras", negrita = TRUE, tam = 2.8)
}

# Llamadas repartidas en varias horas y su conteo
fig_llamadas <- function(horas = 6, tasa = 3, semilla = 5) {
  conteo <- withr::with_seed(semilla, rpois(horas, tasa))
  momentos <- withr::with_seed(semilla + 1, runif(sum(conteo)))
  d <- data.frame(hora = rep(seq_len(horas), conteo), x = 1.35 + 5.6 * momentos)
  altura <- function(h) 0.5 * (horas - h) + 0.8
  alto <- 0.5 * horas + 0.95
  filas <- data.frame(hora = seq_len(horas), n = conteo)
  lienzo(alto) +
    geom_segment(data = filas, aes(x = 1.35, xend = 6.95, y = altura(hora), yend = altura(hora)),
                 colour = gris, linewidth = 0.5) +
    geom_point(data = d, aes(x, altura(hora)), colour = magenta, size = 2.6) +
    geom_text(data = filas, aes(0.05, altura(hora), label = paste("Hora", hora)), hjust = 0, size = 2.8) +
    geom_text(data = filas, aes(8.75, altura(hora), label = n), size = 3.6, fontface = "bold",
              colour = magenta) +
    rotulo(8.75, alto - 0.18, "Número de llamadas", negrita = TRUE, tam = 2.8) +
    rotulo(4.14, alto - 0.18, "Cada punto es una llamada", tam = 2.8) +
    rotulo(c(1.35, 4.15, 6.95), 0.32, c("0 min", "30 min", "60 min"), tam = 2.5)
}

# Curvas normales: a la izquierda cambia la media y a la derecha, la desviación
fig_media_y_desviacion <- function(medias = c(0, 3, 10), desviaciones = c(1, 2, 5)) {
  paneles <- c("Cambia la media (DE = 2)", "Cambia la desviación estándar (media = 3)")
  casos <- data.frame(
    panel = factor(rep(paneles, each = 3), paneles), curva = rep(c("a", "b", "c"), 2),
    media = c(medias, rep(3, 3)), de = c(rep(2, 3), desviaciones))
  x <- seq(-8, 17, length.out = 900)
  d <- do.call(rbind, lapply(seq_len(6), function(i) {
    data.frame(casos[i, ], x = x, y = dnorm(x, casos$media[i], casos$de[i]), row.names = NULL)
  }))
  textos <- transform(casos, x = c(-1.4, 3, 10, 4.2, 5.3, 9.2), y = c(0.18, 0.215, 0.215, 0.36, 0.15, 0.062),
                      h = c(1, 0.5, 0.5, 0, 0, 0),
                      texto = c(paste("Media", medias), paste("DE =", desviaciones)))
  ggplot(d, aes(x, y, colour = curva, fill = curva)) +
    geom_area(alpha = 0.2, position = "identity", colour = NA) +
    geom_line(linewidth = 0.8) +
    geom_text(data = textos, aes(label = texto, hjust = h), size = 2.8, fontface = "bold") +
    facet_wrap(~panel) +
    scale_colour_manual(values = c(magenta, azul, ocre), guide = "none") +
    scale_fill_manual(values = c(magenta, azul, ocre), guide = "none") +
    sin_eje_y(0.43) +
    labs(x = "Valores")
}

# Área bajo la curva y, debajo, la probabilidad acumulada en el mismo eje
fig_acumulada <- function(x0, media, de, lim, eje_x, texto) {
  x <- seq(lim[1], lim[2], length.out = 801)
  p <- pnorm(x0, media, de)
  eje <- scale_x_continuous(limits = lim, breaks = seq(lim[1], lim[2], 10))
  tema <- theme(plot.title = element_text(size = rel(0.95)))
  arriba <- curva(function(v) dnorm(v, media, de), lim, list("#A0134F" = c(-Inf, x0))) +
    marca(x0, dnorm(x0, media, de) / dnorm(media, media, de), magenta, tipo = "22") +
    rotulo(media - 4, 0.35, sprintf("Área: %.2f %%", 100 * p), negrita = TRUE) +
    eje + labs(x = NULL, title = "Área a la izquierda de 180 cm") + tema
  abajo <- ggplot(data.frame(x = x, y = pnorm(x, media, de)), aes(x, y)) +
    annotate("segment", x = c(lim[1], x0), xend = x0, y = c(p, p), yend = c(p, 1.05),
             colour = magenta, linetype = "22", linewidth = 0.6) +
    geom_line(linewidth = 0.8, colour = tinta) +
    annotate("point", x = x0, y = p, colour = magenta, size = 2.6) +
    rotulo(x0 + 1.8, p - 0.08, texto, h = 0, negrita = TRUE) +
    scale_y_continuous(limits = c(0, 1.05), expand = c(0, 0), breaks = seq(0, 1, 0.25),
                       labels = function(v) paste(100 * v, "%")) +
    eje + labs(x = eje_x, y = NULL, title = "Probabilidad acumulada") + tema
  patchwork::wrap_plots(arriba, abajo, ncol = 1, heights = c(1, 1.1))
}

# La población, tres muestras con su media y las medias de muchas muestras
fig_muestreo_repetido <- function(media = 170, de = 10, n = 12, repeticiones = 60, semilla = 12) {
  paneles <- c("Población", paste("Muestra", 1:3), sprintf("Medias de %d muestras", repeticiones))
  en <- function(i) factor(paneles[i], paneles)
  muestras <- withr::with_seed(semilla, matrix(rnorm(n * repeticiones, media, de), n))
  medias <- colMeans(muestras)
  x <- seq(media - 3.4 * de, media + 3.4 * de, length.out = 500)
  poblacion <- data.frame(panel = en(1), x = x, y = dnorm(x, media, de) / dnorm(0, 0, de))
  puntos <- data.frame(panel = en(rep(2:4, each = n)), x = as.vector(muestras[, 1:3]), y = 0.32)
  tres <- data.frame(panel = en(2:4), x = medias[1:3])
  pila <- apilar(medias, 1.4, media)
  pila$y <- (pila$y - 0.5) / max(pila$y) * 0.95
  pila$panel <- en(5)
  ggplot() +
    geom_vline(xintercept = media, colour = tinta, linetype = "22", linewidth = 0.4) +
    geom_area(data = poblacion, aes(x, y), fill = azul, alpha = 0.45) +
    geom_line(data = poblacion, aes(x, y), colour = tinta, linewidth = 0.6) +
    geom_point(data = puntos, aes(x, y), colour = azul, size = 1.7, alpha = 0.75) +
    geom_segment(data = tres, aes(x = x, xend = x, y = 0.02, yend = 0.66), colour = verde, linewidth = 1.2) +
    geom_text(data = tres, aes(x = x, y = 0.86, label = sprintf("Media: %.1f", x),
                               hjust = ifelse(x < media, 1.08, -0.08)), 
              size = 2.7, fontface = "bold", colour = "#357552") +
    geom_point(data = pila, aes(x, y), colour = verde, size = 1.3) +
    facet_grid(rows = vars(panel), switch = "y") +
    sin_eje_y(1.1) +
    scale_x_continuous(breaks = seq(140, 200, 10)) +
    theme(strip.text.y.left = element_text(angle = 0, hjust = 0, size = rel(1)),
          panel.spacing = unit(5, "pt"))
}

# Cada punto es la media de una muestra
fig_medias_puntos <- function(medias, ancho, media) {
  d <- apilar(medias, ancho, media)
  ggplot(d, aes(x, y - 0.5)) +
    geom_vline(xintercept = media, colour = tinta, linewidth = 0.6) +
    geom_point(colour = verde, size = 2.7) +
    annotate("text", x = media + 0.1, y = Inf, label = sprintf("Media poblacional: %d cm", media),
             hjust = 0, vjust = 1.3, size = 2.9, family = letra, colour = tinta) +
    scale_y_continuous(limits = c(0, max(d$y) + 1.6), expand = c(0, 0), breaks = seq(0, 20, 2)) +
    coord_cartesian(xlim = media + c(-3.2, 3.2)) +
    labs(x = "Media de cada muestra (cm)", y = "Número de muestras")
}

# Tres poblaciones de forma distinta y las medias de muestras cada vez mayores.
# La densidad de la suma de n casos se obtiene al convolucionar la población
# consigo misma, por lo que las curvas no dependen de una simulación.
fig_tres_poblaciones <- function(tamanos = c(2, 5, 30)) {
  paso <- 0.005
  u <- seq(0, 1, by = paso)
  formas <- list("Asimétrica" = dgamma(u, 1.8, 7),
                 "Dos picos" = dnorm(u, 0.2, 0.07) + 0.75 * dnorm(u, 0.8, 0.07),
                 "Uniforme" = rep(1, length(u)))
  columnas <- c("Población", paste("Muestras de", tamanos))
  d <- do.call(rbind, lapply(names(formas), function(f) {
    p <- formas[[f]] / sum(formas[[f]])
    do.call(rbind, lapply(seq_along(columnas), function(j) {
      n <- c(1, tamanos)[j]
      suma <- p
      for (k in seq_len(n - 1)) suma <- convolve(suma, rev(p), type = "open")
      data.frame(forma = f, columna = columnas[j], x = seq(0, 1, length.out = length(suma)),
                 y = pmax(suma, 0) / max(suma), media = sum(u * p))
    }))
  }))
  d$forma <- factor(d$forma, names(formas))
  d$columna <- factor(d$columna, columnas)
  medias <- unique(d[c("forma", "columna", "media")])
  ggplot(d, aes(x, y)) +
    geom_area(aes(fill = columna == columnas[1]), alpha = 0.5) +
    geom_line(colour = tinta, linewidth = 0.6) +
    geom_segment(data = medias, aes(x = media, xend = media, y = 0, yend = 1.08),
                 linetype = "22", colour = tinta, linewidth = 0.4) +
    facet_grid(forma ~ columna, switch = "y") +
    scale_fill_manual(values = c(verde, azul), guide = "none") +
    sin_eje_y(1.12) + sin_eje_x() +
    theme(strip.text.y.left = element_text(angle = 0, hjust = 0),
          axis.title.x = element_text(margin = margin(t = 8)))
}

# Capítulo 6: inferencia --------------------------------------------------

# Distribución muestral de la media con tres tamaños de muestra
fig_error_por_muestra <- function(media, de, tamanos, eje_x) {
  ee <- de / sqrt(tamanos)
  lim <- media + c(-1, 1) * 3.4 * ee[1]
  paneles <- factor(paste("n =", tamanos), paste("n =", tamanos))
  x <- seq(lim[1], lim[2], length.out = 1201)
  d <- do.call(rbind, lapply(seq_along(tamanos), function(i) {
    data.frame(panel = paneles[i], x = x, y = dnorm(x, media, ee[i]), centro = abs(x - media) <= ee[i])
  }))
  marcas <- data.frame(panel = paneles, ee = ee, y = dnorm(ee, 0, ee))
  tope <- max(d$y)
  ggplot(d, aes(x, y)) +
    geom_area(data = subset(d, centro), fill = verde, alpha = 0.5) +
    geom_line(colour = tinta, linewidth = 0.7) +
    geom_segment(data = marcas, aes(x = media, xend = media + ee, y = y, yend = y), colour = magenta,
                 linewidth = 0.8) +
    geom_text(data = marcas, aes(x = media + ee + 0.03 * diff(lim), y = y + 0.1 * tope,
                                 label = sprintf("Error estándar: %.1f", ee)),
              hjust = 0, size = 2.9, fontface = "bold", colour = magenta) +
    facet_wrap(~panel, ncol = 1) +
    sin_eje_y(tope * 1.08) +
    labs(x = eje_x)
}

# Cien muestras, cada una con su intervalo de confianza del 95 %
fig_cien_intervalos <- function(media, de, n, semilla, eje_x) {
  muestras <- withr::with_seed(semilla, matrix(rnorm(100 * n, media, de), n))
  centro <- colMeans(muestras)
  margen <- qt(0.975, n - 1) * apply(muestras, 2, sd) / sqrt(n)
  d <- data.frame(muestra = 1:100, centro, desde = centro - margen, hasta = centro + margen)
  d$falla <- d$desde > media | d$hasta < media
  grupos <- c(sprintf("Contiene el valor de la población (%d)", sum(!d$falla)),
              sprintf("No lo contiene (%d)", sum(d$falla)))
  d$grupo <- factor(ifelse(d$falla, grupos[2], grupos[1]), grupos)
  ggplot(d, aes(x = muestra, colour = grupo)) +
    geom_linerange(aes(ymin = desde, ymax = hasta), linewidth = 0.55) +
    geom_point(aes(y = centro), size = 0.8) +
    geom_hline(yintercept = media, colour = tinta, linewidth = 0.6) +
    scale_colour_manual(values = c(azul, magenta)) +
    scale_x_continuous(breaks = c(1, 25, 50, 75, 100), expand = expansion(add = 1.5)) +
    labs(x = "Muestra", y = eje_x, colour = NULL) +
    theme(panel.grid.major.x = element_blank())
}

# Valor p de tres resultados cada vez más alejados de la hipótesis nula
fig_valor_p <- function(valores = c(0.5, 1.5, 2.5), alfa = 0.05) {
  p <- 2 * pnorm(-valores)
  decision <- ifelse(p <= alfa, "se rechaza", "no se rechaza")
  paneles <- sprintf("z = %.1f, valor p = %.3f", valores, p)
  paneles <- factor(paneles, paneles)
  x <- seq(-4, 4, length.out = 1601)
  d <- do.call(rbind, lapply(seq_along(valores), function(i) {
    data.frame(panel = paneles[i], x = x, y = dnorm(x), z = valores[i])
  }))
  marcas <- data.frame(panel = paneles, z = valores)
  ggplot(d, aes(x, y)) +
    geom_area(data = subset(d, x <= -z), fill = magenta, alpha = 0.6) +
    geom_area(data = subset(d, x >= z), fill = magenta, alpha = 0.6) +
    geom_line(colour = tinta, linewidth = 0.7) +
    geom_segment(data = marcas, aes(x = z, xend = z, y = 0, yend = 0.43), colour = azul, linewidth = 1.1) +
    geom_text(data = marcas, aes(x = z + ifelse(z > 2, -0.12, 0.12), y = 0.41, 
                                 label = "Resultado observado", hjust = ifelse(z > 2, 1, 0)),
              size = 2.7, colour = "#4A5BC4", fontface = "bold") +
    geom_text(data = marcas, aes(x = -4, y = 0.39, 
                                 label = ifelse(decision == "se rechaza", "'Se rechaza'~H[0]",
                                                "'No se rechaza'~H[0]")),
              hjust = 0, size = 3, parse = TRUE) +
    facet_wrap(~panel, ncol = 1) +
    scale_x_continuous(breaks = -4:4, labels = function(v) con_menos(v)) +
    sin_eje_y(0.45) +
    labs(x = "Estadístico de prueba (z)")
}

# Capítulo 7: comparación de grupos ---------------------------------------

# Una línea por persona y, al lado, la distribución de sus diferencias
fig_pares <- function(antes, despues, eje_y) {
  d <- data.frame(id = seq_along(antes), antes, despues, dif = despues - antes)
  sube <- c("Subió", "No subió")
  d$cambio <- factor(ifelse(d$dif > 0, sube[1], sube[2]), sube)
  medias <- c(mean(antes), mean(despues))
  colores <- setNames(c(azul, ocre), sube)
  izquierda <- ggplot(d) +
    geom_segment(aes(x = 1, xend = 2, y = antes, yend = despues, colour = cambio), 
                 linewidth = 0.45, alpha = 0.7) +
    annotate("segment", x = 1, xend = 2, y = medias[1], yend = medias[2], colour = magenta, linewidth = 1.6) +
    annotate("point", x = 1:2, y = medias, colour = magenta, size = 2.8) +
    rotulo_color(c(0.93, 2.07), medias, sprintf("%.1f", medias), magenta, h = c(1, 0)) +
    scale_colour_manual(values = colores) +
    scale_x_continuous(breaks = 1:2, labels = c("Antes", "Después"), limits = c(0.7, 2.3)) +
    labs(x = NULL, y = eje_y, colour = NULL) +
    theme(panel.grid.major.x = element_blank())
  derecha <- ggplot(d, aes(dif)) +
    geom_histogram(aes(fill = dif > 0), binwidth = 4, boundary = 0, colour = "white", linewidth = 0.3) +
    geom_vline(xintercept = 0, colour = tinta, linewidth = 0.5) +
    geom_vline(xintercept = mean(d$dif), colour = magenta, linewidth = 1.1) +
    annotate("text", x = mean(d$dif) + 0.6, y = Inf, vjust = 1.3, hjust = 0, size = 2.9, family = letra,
             fontface = "bold", colour = magenta, label = sprintf("Media: %.1f", mean(d$dif))) +
    scale_fill_manual(values = c(ocre, azul), guide = "none") +
    scale_y_continuous(expand = expansion(mult = c(0, 0.18))) +
    labs(x = "Diferencia (después menos antes)", y = "Número de estudiantes")
  patchwork::wrap_plots(izquierda, derecha, widths = c(1, 1.1))
}

# Las mismas medias con poca y con mucha variabilidad dentro de los grupos
fig_variabilidad <- function(medias = c(4.7, 5.5, 6.3), dispersion = c(0.4, 2.2), n = 12, semilla = 4) {
  z <- withr::with_seed(semilla, matrix(rnorm(n * length(medias)), n))
  z <- scale(z)   # Medias y desviaciones exactas en cada grupo
  grupos <- LETTERS[seq_along(medias)]
  casos <- lapply(dispersion, function(s) {
    data.frame(grupo = rep(grupos, each = n), y = as.vector(sweep(z * s, 2, medias, "+")))
  })
  valor_f <- vapply(casos, function(d) anova(lm(y ~ grupo, d))$`F value`[1], 1)
  paneles <- sprintf("%s variabilidad dentro\nF = %.1f", c("Poca", "Mucha"), valor_f)
  d <- do.call(rbind, lapply(seq_along(casos), function(i) data.frame(casos[[i]], panel = paneles[i])))
  d$panel <- factor(d$panel, paneles)
  d$x <- match(d$grupo, grupos) + withr::with_seed(1, runif(nrow(d), -0.2, 0.2))
  lineas <- data.frame(x = seq_along(medias), y = medias)
  ggplot(d) +
    geom_hline(yintercept = mean(medias), colour = tinta, linetype = "22", linewidth = 0.4) +
    geom_point(aes(x, y), colour = azul, alpha = 0.6, size = 1.3) +
    geom_segment(data = lineas, aes(x = x - 0.32, xend = x + 0.32, y = y, yend = y), 
                 colour = magenta, linewidth = 1.3) +
    facet_wrap(~panel) +
    scale_x_continuous(breaks = seq_along(medias), labels = paste("Grupo", grupos), 
                       limits = c(0.5, length(medias) + 0.5)) +
    labs(x = NULL, y = "Valor de la variable") +
    theme(panel.grid.major.x = element_blank(), strip.text = element_text(lineheight = 1.1))
}

# Intervalos de la prueba de Tukey, un par de grupos por fila
fig_tukey <- function(prueba, eje_x) {
  t <- as.data.frame(prueba[[1]])
  names(t) <- c("dif", "desde", "hasta", "p")
  # Cada par se escribe de modo que la diferencia sea positiva
  pares <- strsplit(rownames(t), "-", fixed = TRUE)
  invertir <- t$dif < 0
  t$par <- vapply(seq_along(pares), function(i) {
    paste(if (invertir[i]) rev(pares[[i]]) else pares[[i]], collapse = " \u2212 ")
  }, "")
  t[invertir, c("dif", "desde", "hasta")] <- -t[invertir, c("dif", "hasta", "desde")]
  grupos <- c("El intervalo no incluye el 0", "El intervalo incluye el 0")
  t$grupo <- factor(ifelse(t$desde > 0, grupos[1], grupos[2]), grupos)
  t$par <- reorder(t$par, t$dif)
  ggplot(t, aes(y = par, colour = grupo)) +
    geom_vline(xintercept = 0, colour = tinta, linewidth = 0.5) +
    geom_linerange(aes(xmin = desde, xmax = hasta), linewidth = 1) +
    geom_point(aes(x = dif), size = 2.4) +
    scale_colour_manual(values = c(magenta, gris)) +
    scale_x_continuous(labels = con_menos) +
    labs(x = eje_x, y = NULL, colour = NULL) +
    theme(panel.grid.major.y = element_blank(), legend.location = "plot")
}

# Conteos observados y esperados, y cuánto aporta cada celda a chi-cuadrado
fig_observados_esperados <- function(tabla, eje_x) {
  prueba <- chisq.test(tabla)
  d <- as.data.frame(prueba$observed, stringsAsFactors = FALSE)
  names(d) <- c("fila", "columna", "observado")
  d$esperado <- as.vector(prueba$expected)
  d$x <- match(d$fila, rownames(tabla))
  d$panel <- paste("Empleo", tolower(d$columna))
  largo <- rbind(data.frame(d[c("x", "panel")], valor = d$observado, tipo = "Observados"),
                 data.frame(d[c("x", "panel")], valor = d$esperado, tipo = "Esperados si no hay relación"))
  largo$tipo <- factor(largo$tipo, unique(largo$tipo))
  tope <- max(largo$valor)
  ggplot(largo, aes(x, valor, fill = tipo)) +
    geom_col(position = position_dodge(width = 0.76), width = 0.7) +
    geom_text(aes(label = round(valor)), position = position_dodge(width = 0.76), vjust = -0.5, size = 2.7) +
    geom_text(data = d, aes(x = x, y = tope * 1.2, 
                            label = sprintf("%s%.0f", ifelse(observado > esperado, "+", "\u2212"),
                                            abs(observado - esperado))),
              inherit.aes = FALSE, size = 3.1, fontface = "bold", colour = magenta) +
    facet_wrap(~panel) +
    scale_fill_manual(values = c(azul, "#CFC5CA")) +
    scale_x_continuous(breaks = seq_len(nrow(tabla)), labels = rownames(tabla)) +
    scale_y_continuous(limits = c(0, tope * 1.26), expand = c(0, 0), breaks = seq(0, tope, 25)) +
    labs(x = eje_x, y = "Número de personas", fill = NULL) +
    theme(panel.grid.major.x = element_blank())
}

# Fila de fichas numeradas
fichas <- function(x, y, valores, fondo, borde = NA, color = tinta, ancho = 0.72) {
  d <- data.frame(x = x + (seq_along(valores) - 1) * (ancho + 0.1), y = y, valor = valores)
  list(
    geom_tile(data = d, aes(x, y), width = ancho, height = 0.46, fill = fondo, colour = borde, linewidth = 0.5),
    geom_text(data = d, aes(x, y, label = valor), size = 2.9, colour = color, fontface = "bold", family = letra)
  )
}

# De una muestra pequeña a tres remuestras con reemplazo
fig_esquema_bootstrap <- function(muestra = c(158, 163, 167, 172, 180), remuestras = 3, semilla = 71) {
  tonos <- c("#D5DAFA", "#E3B9CA", "#F3DDB5", "#CBE3D5", "#D9D2D5")
  alto <- 4.35
  p <- lienzo(alto) +
    rotulo(0.05, 3.72, "Muestra original", h = 0, negrita = TRUE) +
    fichas(3.05, 3.72, muestra, tonos) +
    rotulo(7.95, 3.72, sprintf("Media: %.1f", mean(muestra)), h = 0, negrita = TRUE) +
    flecha(4.69, 3.36, 4.69, 2.92) +
    rotulo(4.95, 3.14, "Cinco extracciones con reemplazo", h = 0, tam = 2.6)
  elegidos <- withr::with_seed(semilla, replicate(remuestras, sort(sample(5, 5, replace = TRUE))))
  for (i in seq_len(remuestras)) {
    y <- 2.6 - 0.72 * (i - 1)
    valores <- muestra[elegidos[, i]]
    p <- p + rotulo(0.05, y, paste("Remuestra", i), h = 0) +
      fichas(3.05, y, valores, tonos[elegidos[, i]]) +
      rotulo_color(7.95, y, sprintf("Media: %.1f", mean(valores)), "#4A5BC4", h = 0)
  }
  p + rotulo(8.65, 0.6, "\u22ee", tam = 4) +
    rotulo(7.95, 0.2, "Miles de medias", h = 0, tam = 2.6)
}

# Los valores se quedan en su lugar y las etiquetas se reparten al azar
fig_esquema_permutacion <- function(valores = c(9, 11, 12, 15, 16, 18), repartos = 3, semilla = 43) {
  grupo <- c("A", "A", "A", "B", "B", "B")
  diferencia <- function(g) mean(valores[g == "B"]) - mean(valores[g == "A"])
  fondo <- function(g) ifelse(g == "A", "#E3B9CA", "#D5DAFA")
  p <- lienzo(4.35) +
    rotulo(0.05, 4.12, "Valores", h = 0) +
    fichas(2.75, 4.12, valores, "white", gris) +
    rotulo(0.05, 3.5, "Grupos observados", h = 0, negrita = TRUE) +
    fichas(2.75, 3.5, grupo, fondo(grupo)) +
    rotulo(7.75, 3.5, sprintf("Diferencia: %.1f", diferencia(grupo)), h = 0, negrita = TRUE) +
    flecha(4.8, 3.17, 4.8, 2.79) +
    rotulo(5.05, 2.98, "Etiquetas repartidas al azar", h = 0, tam = 2.6)
  azar <- withr::with_seed(semilla, replicate(repartos, sample(grupo)))
  for (i in seq_len(repartos)) {
    y <- 2.48 - 0.68 * (i - 1)
    p <- p + rotulo(0.05, y, paste("Permutación", i), h = 0) +
      fichas(2.75, y, azar[, i], fondo(azar[, i])) +
      rotulo(7.75, y, con_menos(sprintf("Diferencia: %.1f", diferencia(azar[, i]))), h = 0)
  }
  p + rotulo(8.65, 0.6, "\u22ee", tam = 4) +
    rotulo(7.75, 0.2, "Distribución nula", h = 0, tam = 2.6)
}

# Capítulo 8: regresión ---------------------------------------------------

# El cuadrado de cada error, dibujado con su tamaño real, en dos rectas
fig_cuadrados <- function(puntos, otra) {
  ols <- unname(coef(lm(y ~ x, data = puntos)))
  rectas <- rbind(otra, ols)
  suma <- apply(rectas, 1, function(b) sum((puntos$y - b[1] - b[2] * puntos$x)^2))
  paneles <- sprintf("%s\nSuma de cuadrados: %.1f", c("Otra recta", "Recta de mínimos cuadrados"), suma)
  d <- do.call(rbind, lapply(1:2, function(i) {
    ajustado <- rectas[i, 1] + rectas[i, 2] * puntos$x
    data.frame(panel = paneles[i], puntos[c("x", "y")], ajustado, error = puntos$y - ajustado)
  }))
  d$panel <- factor(d$panel, paneles)
  # El cuadrado se abre hacia el lado donde no tapa la recta
  d$lado <- d$x + ifelse(d$error > 0, -1, 1) * abs(d$error)
  lineas <- data.frame(panel = factor(paneles, paneles), a = rectas[, 1], b = rectas[, 2])
  ggplot(d) +
    geom_rect(aes(xmin = pmin(x, lado), xmax = pmax(x, lado), ymin = pmin(y, ajustado), 
                  ymax = pmax(y, ajustado)), fill = ocre, alpha = 0.35, colour = ocre, linewidth = 0.4) +
    geom_abline(data = lineas, aes(intercept = a, slope = b), colour = magenta, linewidth = 0.9) +
    geom_point(aes(x, y), colour = azul, size = 1.9) +
    facet_wrap(~panel) +
    coord_equal(xlim = c(0, 11.4), ylim = c(0.6, 8.4), expand = FALSE) +
    scale_x_continuous(breaks = seq(0, 10, 2)) +
    labs(x = "Variable independiente (x)", y = "Variable dependiente (y)") +
    theme(strip.text = element_text(lineheight = 1.1))
}

# Tres nubes de residuos: una adecuada y dos con problemas
fig_patrones_residuos <- function(n = 110, semilla = 3) {
  paneles <- c("Sin patrón", "Curva", "Embudo")
  d <- withr::with_seed(semilla, {
    x <- runif(3 * n, 0, 10)
    e <- rnorm(3 * n)
    data.frame(panel = factor(rep(paneles, each = n), paneles), x = x,
               y = c(e[1:n], 0.16 * ((x[n + 1:n] - 5)^2 - 8.3) + 0.55 * e[n + 1:n],
                     (0.15 + 0.2 * x[2 * n + 1:n]) * e[2 * n + 1:n]))
  })
  notas <- data.frame(panel = factor(paneles, paneles), 
                      texto = c("Se cumplen los supuestos", "La relación no es lineal", "La varianza no es constante"))
  ggplot(d, aes(x, y)) +
    geom_hline(yintercept = 0, colour = tinta, linetype = "22", linewidth = 0.4) +
    geom_point(aes(colour = panel == paneles[1]), size = 1.1, alpha = 0.65) +
    geom_smooth(data = subset(d, panel != paneles[3]), method = "loess", span = 1, formula = y ~ x, se = FALSE, 
                colour = tinta, linewidth = 0.8) +
    geom_line(data = data.frame(panel = factor(paneles[3], paneles), x = rep(c(0, 10), 2), 
                                y = c(0.3, 4.3, -0.3, -4.3), g = c(1, 1, 2, 2)),
              aes(group = g), colour = tinta, linewidth = 0.8) +
    geom_text(data = notas, aes(x = 5, y = 6.9, label = texto), size = 2.6) +
    facet_wrap(~panel) +
    scale_colour_manual(values = c(magenta, azul), guide = "none") +
    scale_y_continuous(limits = c(-6.8, 7.3)) +
    sin_eje_x() +
    theme(axis.text.y = element_blank(), panel.grid.major.y = element_blank()) +
    labs(x = "Valores ajustados", y = "Residuos")
}

# La misma nube de puntos con x en dos unidades
fig_unidades <- function(x, y, factor_x, unidades, eje_y) {
  dibujar <- function(v, unidad, con_y) {
    b <- unname(coef(lm(y ~ v)))
    decimales <- if (abs(b[2]) < 0.1) 4 else 2
    ggplot(data.frame(v, y), aes(v, y)) +
      geom_point(colour = azul, alpha = 0.45, size = 1) +
      geom_abline(intercept = b[1], slope = b[2], colour = magenta, linewidth = 0.9) +
      annotate("text", x = max(v), y = 33, hjust = 1, vjust = 1, size = 3, family = letra, 
               fontface = "bold", colour = magenta, lineheight = 1.15,
               label = con_menos(sprintf("Pendiente: %.*f\nCorrelación: %.2f", decimales, b[2], cor(v, y)))) +
      labs(x = unidad, y = if (con_y) eje_y)
  }
  patchwork::wrap_plots(dibujar(x, unidades[1], TRUE), dibujar(x * factor_x, unidades[2], FALSE))
}

# El modelo múltiple como rectas paralelas, una por número de tiendas
fig_rectas_control <- function(datos, multiple, simple, valores = c(0, 5, 10)) {
  b <- unname(coef(multiple))
  s <- unname(coef(simple))
  tonos <- c("#D792AE", "#BD4F7C", magenta)
  x1 <- 6500
  rectas <- data.frame(n = valores, y0 = b[1] + b[3] * valores, 
                       y1 = b[1] + b[3] * valores + b[2] * x1)
  ggplot(datos, aes(dist_to_mrt_m, price_twd_msq)) +
    geom_point(aes(colour = n_convenience), alpha = 0.35, size = 1.1) +
    scale_colour_gradient(low = "#E3B9CA", high = magenta, guide = "none") +
    annotate("segment", x = 0, xend = x1, y = s[1], yend = s[1] + s[2] * x1, colour = tinta,
             linetype = "22", linewidth = 0.7) +
    geom_segment(data = rectas, aes(x = 0, xend = x1, y = y0, yend = y1), colour = tonos, linewidth = 1) +
    annotate("text", x = x1 + 80, y = rectas$y1, label = paste(valores, "tiendas"), hjust = 0, size = 2.6,
             family = letra, fontface = "bold", colour = c("#B0527A", "#BD4F7C", magenta)) +
    rotulo(x1 + 80, s[1] + s[2] * x1 - 0.7, "Modelo simple", h = 0, tam = 2.6) +
    scale_x_continuous(breaks = seq(0, 6000, 2000), limits = c(0, 7900)) +
    coord_cartesian(ylim = c(-3, 37)) +
    labs(x = "Distancia al metro (metros)", y = "Precio (10 000 TWD/m\u00b2)")
}

# Parte de la variación que explica cada modelo
fig_r2 <- function(modelos) {
  r2 <- vapply(modelos, function(m) summary(m)$r.squared, 1)
  d <- data.frame(modelo = factor(names(modelos), rev(names(modelos))), r2)
  ggplot(d, aes(y = modelo)) +
    geom_col(aes(x = 1), fill = "#E9E4E6", width = 0.62) +
    geom_col(aes(x = r2), fill = verde, width = 0.62) +
    geom_text(aes(x = r2 - 0.015, label = sprintf("%.1f %%", 100 * r2)), hjust = 1, colour = "white",
              size = 3.1, fontface = "bold") +
    geom_text(aes(x = 0.985, label = "No explicada"), hjust = 1, size = 2.7) +
    scale_x_continuous(labels = function(v) paste(100 * v, "%"), expand = c(0, 0)) +
    labs(x = "Variación del precio que explica cada modelo", y = NULL) +
    theme(panel.grid.major.y = element_blank(), plot.margin = margin(5, 16, 5, 5))
}

# Una recta y el modelo adecuado para una respuesta binaria y para un conteo
fig_otros_modelos <- function(semilla = 11) {
  d <- withr::with_seed(semilla, {
    x <- runif(140, 0, 10)
    data.frame(x, voto = rbinom(140, 1, plogis(-5 + x)), eventos = rpois(140, exp(-0.9 + 0.32 * x)))
  })
  dibujar <- function(respuesta, familia, titulo, eje_x, eje_y, desvio) {
    d$y <- d[[respuesta]]
    malla <- data.frame(x = seq(0, 10, 0.05))
    malla$recta <- predict(lm(y ~ x, d), malla)
    malla$modelo <- predict(glm(y ~ x, familia, d), malla, type = "response")
    ggplot(d, aes(x, y)) +
      geom_hline(yintercept = 0, colour = tinta, linewidth = 0.3) +
      geom_point(colour = azul, alpha = 0.45, size = 1.1, 
                 position = position_jitter(width = 0, height = desvio, seed = 1)) +
      geom_line(data = malla, aes(y = recta, colour = "Regresión lineal"), linewidth = 0.8, linetype = "22") +
      geom_line(data = malla, aes(y = modelo, colour = "Modelo para esa variable"), linewidth = 1.1) +
      scale_colour_manual(values = c("Regresión lineal" = tinta, "Modelo para esa variable" = magenta),
                          breaks = c("Regresión lineal", "Modelo para esa variable")) +
      scale_x_continuous(breaks = c(0, 5, 10)) +
      labs(title = titulo, x = eje_x, y = eje_y, colour = NULL)
  }
  logistica <- dibujar("voto", binomial, "Respuesta binaria: logística", "Interés en la política", 
                       "Probabilidad de votar", 0.02) +
    scale_y_continuous(breaks = c(0, 0.5, 1))
  poisson <- dibujar("eventos", poisson(), "Conteo: Poisson", "Años en la organización", 
                     "Número de reuniones", 0.1)
  patchwork::wrap_plots(logistica, poisson) + patchwork::plot_layout(guides = "collect") &
    theme(legend.position = "bottom", plot.title = element_text(size = rel(0.95)))
}
