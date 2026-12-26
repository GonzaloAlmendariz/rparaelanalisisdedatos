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

# Copia de personas(), porque los capítulos usan ese nombre para sus datos
dibujar_personas <- personas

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

# Esquemas de los conceptos -----------------------------------------------
# Se dibujan sobre lienzo(): el ancho va de 0 a 10.

# Tarjeta con encabezado. x e y son la esquina superior izquierda.
tarjeta <- function(x, y, ancho, alto, titulo, fondo = tono_azul, cabeza = 0.75, tam = 2.8) {
  list(
    annotate("rect", xmin = x, xmax = x + ancho, ymin = y - alto, ymax = y,
             fill = "white", colour = gris, linewidth = 0.4),
    annotate("rect", xmin = x, xmax = x + ancho, ymin = y - cabeza, ymax = y,
             fill = fondo, colour = gris, linewidth = 0.4),
    rotulo(x + ancho / 2, y - cabeza / 2, titulo, negrita = TRUE, tam = tam)
  )
}

# Curva normal pequeña. x es el centro, y la base.
#   zonas   lista de c(desde, hasta) en desviaciones estándar, con nombres iguales al color
curvita <- function(x, y, ancho, alto, zonas = list(), lim = 3.4) {
  px <- function(z) x + z / lim * ancho / 2
  py <- function(z) y + alto * exp(-z^2 / 2)
  z <- seq(-lim, lim, length.out = 200)
  areas <- lapply(seq_along(zonas), function(i) {
    s <- seq(max(zonas[[i]][1], -lim), min(zonas[[i]][2], lim), length.out = 80)
    annotate("polygon", x = px(c(s, rev(range(s)))), y = c(py(s), y, y), fill = names(zonas)[i])
  })
  c(areas, list(annotate("path", x = px(z), y = py(z), colour = tinta, linewidth = 0.6),
                annotate("segment", x = px(-lim), xend = px(lim), y = y, yend = y,
                         colour = gris, linewidth = 0.4)))
}

# Personas de un mismo color. x e y son los centros.
gente_color <- function(x, y, color, escala = 1) {
  capa <- dibujar_personas(data.frame(x = x, y = y, elegida = TRUE), escala)
  capa$aes_params$fill <- color
  capa
}

# Capítulo 6: inferencia --------------------------------------------------

# La estimación centra la curva en el valor observado y el contraste, en la hipótesis nula
fig_estimacion_contraste <- function(p = 0.6, nula = 0.5, n = 350) {
  paneles <- c("Estimación: curva centrada en el valor observado",
               "Contraste de hipótesis: curva centrada en la hipótesis nula")
  centro <- c(p, nula); ee <- sqrt(centro * (1 - centro) / n)
  x <- seq(0.38, 0.72, length.out = 1501)
  d <- do.call(rbind, lapply(1:2, function(i) {
    data.frame(panel = factor(paneles[i], paneles), x = x, y = exp(-((x - centro[i]) / ee[i])^2 / 2),
               z = (x - centro[i]) / ee[i])
  }))
  z <- qnorm(0.975)
  nota <- function(i, x, y, texto, h = 0.5, color = tinta, cara = "bold") {
    geom_text(data = data.frame(panel = factor(paneles[i], paneles), x = x, y = y, texto = texto),
              aes(label = texto), hjust = h, colour = color, fontface = cara, size = 2.8, lineheight = 1)
  }
  linea <- function(i, x, alto, color, tipo = "solid", grosor = 1) {
    geom_segment(data = data.frame(panel = factor(paneles[i], paneles), x = x),
                 aes(xend = x, y = 0, yend = alto), colour = color, linetype = tipo, linewidth = grosor)
  }
  limites <- p + c(-1, 1) * z * ee[1]
  ggplot(d, aes(x, y)) +
    geom_area(data = subset(d, panel == paneles[1] & abs(z) <= qnorm(0.975)), fill = azul, alpha = 0.45) +
    geom_area(data = subset(d, panel == paneles[2] & z <= -qnorm(0.975)), fill = magenta, alpha = 0.6) +
    geom_area(data = subset(d, panel == paneles[2] & z >= qnorm(0.975)), fill = magenta, alpha = 0.6) +
    geom_line(colour = tinta, linewidth = 0.7) +
    linea(1, p, 1.08, azul) + linea(2, p, 1.08, azul) +
    linea(2, nula, 1, tinta, "22", 0.5) +
    nota(1, p + 0.004, 1.17, "Valor observado: 60 %", 0, "#4A5BC4") +
    nota(2, p + 0.004, 1.17, "Valor observado: 60 %", 0, "#4A5BC4") +
    nota(1, 0.66, 0.5, sprintf("Intervalo de confianza:\nde %.0f %% a %.0f %%", 100 * limites[1], 100 * limites[2]), 0, cara = "plain") +
    nota(2, nula - 0.004, 1.17, "Hipótesis nula: 50 %", 1) +
    nota(2, 0.615, 0.5, "En la zona de rechazo,\nlejos de lo esperado\nsi la hipótesis nula es cierta", 0, cara = "plain") +
    facet_wrap(~panel, ncol = 1) +
    scale_x_continuous(breaks = seq(0.4, 0.7, 0.05), labels = function(v) paste0(round(100 * v), " %")) +
    coord_cartesian(xlim = c(0.38, 0.75), expand = FALSE) +
    sin_eje_y(1.28) +
    labs(x = "Proporción de votantes")
}

# Los cinco pasos del contraste, con la encuesta del 60 % como ejemplo
fig_pasos_contraste <- function() {
  ancho <- 1.84; paso <- 2.04
  x <- 0 + paso * 0:4; medio <- x + ancho / 2
  titulos <- c("1. Hipótesis", "2. Distribución\nnula", "3. Zona de\nrechazo", "4. Valor\nobservado", "5. Decisión")
  rechazo <- list("#C4608A" = c(-Inf, -1.96), "#C4608A" = c(1.96, Inf))
  p <- lienzo(4.1)
  for (i in 1:5) p <- p + tarjeta(x[i], 4.05, ancho, 4, titulos[i], if (i == 5) tono_rosa else tono_azul, 0.85, 2.6)
  observado <- medio[4:5] + 3.75 / 4.3 * 0.8
  p +
    rotulo(medio[1], 2.45, "H\u2080: p = 0.5", tam = 3) +
    rotulo(medio[1], 1.8, "H\u2081: p \u2260 0.5", tam = 3) +
    curvita(medio[2], 1.35, 1.6, 1.25, lim = 4.3) +
    curvita(medio[3], 1.35, 1.6, 1.25, rechazo, 4.3) +
    curvita(medio[4], 1.35, 1.6, 1.25, rechazo, 4.3) +
    annotate("segment", x = observado[1], xend = observado[1], y = 1.35, yend = 2.75, colour = azul, linewidth = 1.1) +
    rotulo(medio[5], 2.45, "Se rechaza", negrita = TRUE, tam = 3) +
    rotulo(medio[5], 2.0, "H[0]", formula = TRUE, tam = 3.4) +
    rotulo(medio, 0.72, c("Afirmación inicial\ny alternativa", "Resultados\nesperados con H\u2080", "5 % de resultados\nmás alejados", 
                          "60 % en la\nencuesta", "El valor cae en\nla zona de rechazo"), tam = 2.3)
}

# Partes del intervalo de confianza del 95 %
fig_partes_intervalo <- function() {
  ee <- 1.45; medio <- 5; margen <- 1.96 * ee
  lim <- medio + c(-1, 1) * margen
  corchete <- function(x1, x2, y) {
    list(annotate("segment", x = x1, xend = x2, y = y, yend = y, colour = tinta, linewidth = 0.4),
         annotate("segment", x = c(x1, x2), xend = c(x1, x2), y = y, yend = y + 0.14, colour = tinta, linewidth = 0.4))
  }
  lienzo(4.6) +
    curvita(medio, 1.95, 2 * 3.2 * ee, 2.1, list("#C1C8F8" = c(-1.96, 1.96)), 3.2) +
    annotate("segment", x = medio, xend = medio, y = 1.95, yend = 4.1, colour = tinta, linewidth = 0.7) +
    rotulo(medio, 4.35, "bar(x)", formula = TRUE, tam = 3.6) +
    rotulo(medio - 0.15, 2.45, "95 %", h = 1, negrita = TRUE, tam = 3.4) +
    annotate("segment", x = lim, xend = lim, y = 1.95, yend = 2.75, colour = tinta, linetype = "22", linewidth = 0.6) +
    rotulo(lim[1] - 0.1, 3.05, "Límite inferior", h = 1) +
    rotulo(lim[1] - 0.1, 2.68, "bar(x) - 1.96 %*% EE", h = 1, formula = TRUE) +
    rotulo(lim[2] + 0.1, 3.05, "Límite superior", h = 0) +
    rotulo(lim[2] + 0.1, 2.68, "bar(x) + 1.96 %*% EE", h = 0, formula = TRUE) +
    corchete(medio, medio + ee, 1.6) + rotulo(medio + ee / 2, 1.32, "1 EE") +
    corchete(medio + ee, medio + margen, 1.6) + rotulo(medio + ee + 0.48 * ee, 1.32, "0.96 EE") +
    corchete(medio, medio + margen, 0.85) +
    rotulo(medio + margen / 2, 0.5, "Margen de error", negrita = TRUE) +
    rotulo(medio + margen / 2, 0.15, "Valor crítico (1.96) × error estándar (EE)", tam = 2.6)
}

# El juicio con cien acusados inocentes y cien culpables
fig_juicio <- function(alfa = 5, beta = 20) {
  lado <- function(x, titulo, fondo, n, colores) {
    centros <- expand.grid(col = 0:9, fila = 0:9)
    px <- x + 0.47 + 0.42 * centros$col; py <- 4.3 - 0.4 * centros$fila
    error <- seq_len(100) <= n
    list(tarjeta(x, 5.45, 4.7, 5.4, titulo, fondo, 0.7),
         gente_color(px[!error], py[!error], colores[2], 0.72),
         gente_color(px[error], py[error], colores[1], 0.72))
  }
  clave <- function(x, y, color, texto) {
    list(annotate("rect", xmin = x, xmax = x + 0.2, ymin = y - 0.1, ymax = y + 0.1, fill = color),
         rotulo(x + 0.3, y, texto, h = 0, tam = 2.55))
  }
  lienzo(6.3) +
    rotulo(0.05, 6.05, "Cada figura es una persona acusada", h = 0) +
    lado(0, "100 personas inocentes", tono_azul, alfa, c(magenta, "#CFC5CA")) +
    lado(5.3, "100 personas culpables", tono_rosa, beta, c(ocre, verde)) +
    clave(0.3, 0.33, magenta, sprintf("Condenadas: %d", alfa)) + clave(2.4, 0.33, "#CFC5CA", sprintf("Absueltas: %d", 100 - alfa)) +
    clave(5.6, 0.33, ocre, sprintf("Absueltas: %d", beta)) + clave(7.7, 0.33, verde, sprintf("Condenadas: %d", 100 - beta))
}

# Tres supuestos de la inferencia, cumplidos y no cumplidos
fig_supuestos <- function() {
  ancho <- 2.75; x <- 1.35 + c(0, 2.95, 5.9); medio <- x + ancho / 2
  barras <- function(cx, y, alturas, color) {
    a <- 0.2; k <- length(alturas); izq <- cx - a * k / 2 + a * (seq_len(k) - 1)
    annotate("rect", xmin = izq, xmax = izq + a, ymin = y, ymax = y + alturas, fill = color, colour = "white", linewidth = 0.3)
  }
  puntos <- function(cx, y, n, color, columnas = 10) {
    i <- seq_len(n) - 1
    ancho_fila <- pmin(n, columnas)
    annotate("point", x = cx + (i %% columnas - (ancho_fila - 1) / 2) * 0.21, y = y - (i %/% columnas) * 0.23,
             colour = color, size = 1.6)
  }
  familia <- function(cx, y) {
    list(annotate("segment", x = cx - 0.35, xend = cx + 0.35, y = y, yend = y, colour = magenta, linewidth = 0.8),
         gente_color(cx + c(-0.35, 0, 0.35), rep(y, 3), magenta, 0.8))
  }
  p <- lienzo(5)
  titulos <- c("Independencia", "Tamaño de la muestra", "Normalidad")
  for (i in 1:3) p <- p + tarjeta(x[i], 4.95, ancho, 4.9, titulos[i], tono_azul, 0.55)
  p +
    annotate("segment", x = 0.05, xend = 10, y = 2.2, yend = 2.2, colour = "#E4DDE0", linewidth = 0.4) +
    rotulo_color(0.05, 3.4, "Se cumple", "#4A5BC4", h = 0, tam = 2.7) +
    rotulo_color(0.05, 1.25, "No se\ncumple", magenta, h = 0, tam = 2.7) +
    gente_color(medio[1] + rep(c(-0.9, -0.3, 0.3, 0.9), 2), rep(c(3.95, 3.25), each = 4), azul, 0.8) +
    rotulo(medio[1], 2.6, "Personas sin relación entre sí", tam = 2.3) +
    familia(medio[1] - 0.6, 1.75) + familia(medio[1] + 0.6, 1.75) + familia(medio[1], 1.15) +
    rotulo(medio[1], 0.45, "Personas de un mismo hogar", tam = 2.3) +
    puntos(medio[2], 4, 40, azul) + rotulo(medio[2], 2.6, "40 personas", tam = 2.3) +
    puntos(medio[2], 1.45, 8, magenta) + rotulo(medio[2], 0.45, "8 personas", tam = 2.3) +
    barras(medio[3], 3, c(0.08, 0.25, 0.6, 1, 1.2, 1, 0.6, 0.25, 0.08), azul) +
    rotulo(medio[3], 2.6, "Forma de campana", tam = 2.3) +
    barras(medio[3], 0.8, c(1.2, 0.95, 0.6, 0.35, 0.2, 0.1, 0.05, 0.03, 0.08), magenta) +
    rotulo(medio[3], 0.45, "Asimetría y valores extremos", tam = 2.3)
}

# Capítulo 7: comparación de grupos ---------------------------------------

# Prueba que corresponde a la variable respuesta y a los grupos
fig_elegir_prueba <- function() {
  ancho <- 1.86; x <- 2.035 * 0:4; m <- x + ancho / 2
  grupos <- c("Dos grupos", "Mismas personas,\ndos momentos", "Tres grupos\no más", "Dos grupos", "Varias\ncategorías")
  pruebas <- c("Prueba t", "Prueba t\npareada", "ANOVA", "Prueba z", "Chi-cuadrado")
  funciones <- c("t.test()", "t.test(\npaired = TRUE)", "aov()", "prop.test()", "chisq.test()")
  tronco <- function(desde, hasta, y1, y2) {
    ym <- (y1 + y2) / 2
    annotate("segment", x = c(desde, min(hasta), hasta), xend = c(desde, max(hasta), hasta),
             y = c(y1, ym, rep(ym, length(hasta))), yend = c(ym, ym, rep(y2, length(hasta))), colour = gris, linewidth = 0.5)
  }
  base <- 1.95
  campana <- function(cx, w, color) {
    z <- seq(-3, 3, length.out = 60)
    annotate("polygon", x = cx + z * w, y = base + 0.95 * exp(-z^2 / 2), fill = color, alpha = 0.6)
  }
  apilada <- function(cx, partes, colores, w = 0.36) {
    fin <- cumsum(partes) * 1.1
    annotate("rect", xmin = cx - w / 2, xmax = cx + w / 2, ymin = base + c(0, head(fin, -1)), ymax = base + fin,
             fill = colores, colour = "white", linewidth = 0.3)
  }
  p <- lienzo(6.15) +
    tronco(5, c(m[2], mean(m[4:5])), 5.65, 5.3) + tronco(m[2], m[1:3], 4.85, 4.4) + tronco(mean(m[4:5]), m[4:5], 4.85, 4.4) +
    caja(5, 5.88, 2.6, 0.48, "Variable respuesta", relleno = "#ECE7E9") +
    caja(m[2], 5.07, 2.9, 0.5, "Numérica: medias") +
    caja(mean(m[4:5]), 5.07, 3.5, 0.5, "Categórica: proporciones", relleno = tono_rosa)
  for (i in 1:5) p <- p + tarjeta(x[i], 4.4, ancho, 4.35, grupos[i], if (i < 4) tono_azul else tono_rosa, 0.85, 2.5)
  p +
    annotate("segment", x = x + 0.15, xend = x + ancho - 0.15, y = base, yend = base, colour = gris, linewidth = 0.4) +
    campana(m[1] - 0.25, 0.17, azul) + campana(m[1] + 0.25, 0.17, magenta) +
    annotate("segment", x = m[2] - 0.5, xend = m[2] + 0.5, y = base + c(0.2, 0.4, 0.6), yend = base + c(0.65, 0.95, 0.8), colour = azul, linewidth = 0.6) +
    annotate("point", x = m[2] + rep(c(-0.5, 0.5), each = 3), y = base + c(0.2, 0.4, 0.6, 0.65, 0.95, 0.8), colour = azul, size = 1.5) +
    campana(m[3] - 0.4, 0.13, azul) + campana(m[3], 0.13, magenta) + campana(m[3] + 0.4, 0.13, ocre) +
    apilada(m[4] - 0.3, c(0.35, 0.65), c(magenta, "#CFC5CA")) + apilada(m[4] + 0.3, c(0.7, 0.3), c(magenta, "#CFC5CA")) +
    apilada(m[5] - 0.5, c(0.5, 0.3, 0.2), c(magenta, ocre, azul)) + apilada(m[5], c(0.3, 0.4, 0.3), c(magenta, ocre, azul)) +
    apilada(m[5] + 0.5, c(0.2, 0.3, 0.5), c(magenta, ocre, azul)) +
    rotulo(m, 1.35, pruebas, negrita = TRUE, tam = 2.9) +
    annotate("text", x = m, y = 0.55, label = funciones, family = "mono", size = 2.2, colour = tinta, lineheight = 1)
}

# Grupos con varianzas parecidas y con varianzas distintas
fig_varianzas <- function(n = 30, semilla = 8) {
  paneles <- c("Varianzas similares", "Varianzas distintas")
  de <- list(c(1, 1.1, 0.9), c(0.4, 1.1, 2.4))
  d <- withr::with_seed(semilla, do.call(rbind, lapply(1:2, function(i) {
    do.call(rbind, lapply(1:3, function(g) {
      data.frame(panel = factor(paneles[i], paneles), g = g, x = g + runif(n, -0.22, 0.22),
                 y = 10 + as.numeric(scale(rnorm(n))) * de[[i]][g])
    }))
  })))
  r <- aggregate(y ~ g + panel, d, sd)
  ggplot(d, aes(x, y)) +
    geom_rect(data = r, aes(xmin = g - 0.36, xmax = g + 0.36, ymin = 10 - y, ymax = 10 + y), inherit.aes = FALSE,
              fill = rep(c(tono_azul, tono_rosa), each = 3), alpha = 0.8) +
    geom_point(aes(colour = panel), size = 1.1, alpha = 0.7) +
    geom_segment(data = r, aes(x = g - 0.36, xend = g + 0.36, y = 10, yend = 10), colour = tinta, linewidth = 0.8) +
    geom_text(data = r, aes(x = g, y = 17.2, label = sprintf("DE = %.1f", y)), size = 2.7) +
    facet_wrap(~panel) +
    scale_colour_manual(values = c(azul, magenta), guide = "none") +
    scale_x_continuous(breaks = 1:3, labels = paste("Grupo", c("A", "B", "C")), limits = c(0.5, 3.5)) +
    scale_y_continuous(limits = c(3, 17.8)) +
    theme(axis.text.y = element_blank(), panel.grid.major.x = element_blank()) +
    labs(x = NULL, y = "Valor de la variable")
}

# Un valor extremo cambia la media de un grupo, pero no sus rangos
fig_rangos <- function(valores = c(12, 15, 16, 18, 21, 24), extremo = 90, grupo = c("A", "A", "B", "A", "B", "B")) {
  fondo <- ifelse(grupo == "A", tono_rosa, tono_azul)
  bloque_rangos <- function(y, v, titulo) {
    b <- grupo == "B"
    list(rotulo(0.05, y + 0.62, titulo, h = 0, negrita = TRUE),
         rotulo(0.05, y, "Valores", h = 0), fichas(1.75, y, v, fondo),
         rotulo(0.05, y - 0.72, "Rangos", h = 0), fichas(1.75, y - 0.72, rank(v), "white", gris),
         rotulo(6.75, y, sprintf("Media del grupo B: %.1f", mean(v[b])), h = 0),
         rotulo(6.75, y - 0.72, sprintf("Suma de rangos de B: %.0f", sum(rank(v)[b])), h = 0))
  }
  lienzo(5.1) +
    bloque_rangos(4.1, valores, "Sin valores extremos") +
    bloque_rangos(1.75, replace(valores, length(valores), extremo), "Con un valor extremo") +
    annotate("rect", xmin = c(1.75, 3.3), xmax = c(1.98, 3.53), ymin = 0.12, ymax = 0.35, fill = c(tono_rosa, tono_azul)) +
    rotulo(c(2.1, 3.65), 0.235, c("Grupo A", "Grupo B"), h = 0, tam = 2.6)
}

# Muestras simuladas con la proporción de la hipótesis nula
fig_esquema_draw <- function(n = 10, muestras = 3, semilla = 5) {
  votos <- withr::with_seed(semilla, matrix(runif(n * muestras) < 0.5, muestras, byrow = TRUE))
  x <- 2.6 + 0.48 * (seq_len(n) - 1)
  p <- lienzo(4.35) +
    rotulo(0.05, 3.85, "Hipótesis nula", h = 0, negrita = TRUE) +
    rotulo(2.4, 3.85, "Cada persona apoya con probabilidad 0.5", h = 0) +
    flecha(4.76, 3.55, 4.76, 3.1) +
    rotulo(5, 3.32, "Generación al azar", h = 0, tam = 2.6)
  for (i in seq_len(muestras)) {
    y <- 2.65 - 0.72 * (i - 1)
    p <- p + rotulo(0.05, y, paste("Muestra simulada", i), h = 0) +
      dibujar_personas(data.frame(x = x, y = y, elegida = votos[i, ]), 1.15) +
      rotulo(7.75, y, sprintf("Proporción: %.1f", mean(votos[i, ])), h = 0)
  }
  p + rotulo(8.65, 0.62, "\u22ee", tam = 4) +
    rotulo(7.75, 0.2, "Distribución nula", h = 0, tam = 2.6) +
    dibujar_personas(data.frame(x = c(2.6, 4.2), y = 0.22, elegida = c(TRUE, FALSE)), 0.8) +
    rotulo(c(2.85, 4.45), 0.2, c("Apoya", "No apoya"), h = 0, tam = 2.6)
}

# Las cuatro funciones de infer y lo que produce cada una
fig_flujo_infer <- function() {
  ancho <- 2.15; x <- c(0, 2.61, 5.22, 7.83); m <- x + ancho / 2
  funciones <- c("specify()", "hypothesize()", "generate()", "calculate()")
  p <- lienzo(4)
  for (i in 1:4) {
    p <- p + tarjeta(x[i], 3.95, ancho, 3.9, "", if (i == 2) tono_rosa else tono_azul, 0.6) +
      annotate("text", x = m[i], y = 3.65, label = funciones[i], family = "mono", fontface = "bold", size = 2.7, colour = tinta)
  }
  for (i in 1:3) p <- p + flecha(x[i] + ancho + 0.05, 2.2, x[i + 1] - 0.05, 2.2)
  filas <- expand.grid(col = 0:4, fila = 0:3)
  tonos <- withr::with_seed(4, sample(c(azul, magenta), 20, replace = TRUE))
  alturas <- c(0.15, 0.45, 0.95, 1.35, 0.95, 0.45, 0.15)
  izq <- m[4] - 0.77 + 0.22 * 0:6
  p +
    fichas_columna(m[1], 2.95, c("172", "165", "180", "169")) +
    rotulo(m[2], 2.2, "H[0]: mu == 170", formula = TRUE, tam = 3.4) +
    annotate("rect", xmin = m[3] - 0.8, xmax = m[3] + 0.8, ymin = 2.72 - 0.4 * 0:3, ymax = 3.02 - 0.4 * 0:3, fill = "#F2F0F1") +
    annotate("point", x = m[3] + (filas$col - 2) * 0.3, y = 2.87 - 0.4 * filas$fila, colour = tonos, size = 1.8) +
    annotate("rect", xmin = izq, xmax = izq + 0.22, ymin = 1.45, ymax = 1.45 + alturas, fill = gris, colour = "white", linewidth = 0.3) +
    rotulo(m, 0.92, c("Variable", "Hipótesis nula", "Muestras\nsimuladas", "Estadístico de\ncada muestra"), negrita = TRUE, tam = 2.6) +
    rotulo(m[2], 0.4, "Solo en el contraste", tam = 2.4)
}

# Columna de valores dentro de celdas. x es el centro.
fichas_columna <- function(x, y, valores, alto = 0.38) {
  yy <- y - alto * (seq_along(valores) - 0.5) + 0.05
  list(annotate("rect", xmin = x - 0.45, xmax = x + 0.45, ymin = yy - alto / 2, ymax = yy + alto / 2,
                fill = "white", colour = gris, linewidth = 0.4),
       rotulo(x, yy, valores, tam = 2.6))
}

# Capítulo 8: regresión ---------------------------------------------------

# Forma de los residuos y su gráfico Q-Q
fig_patrones_qq <- function(n = 160, semilla = 11) {
  paneles <- c("Normal", "Asimétrica", "Con colas pesadas")
  d <- withr::with_seed(semilla, data.frame(
    panel = factor(rep(paneles, each = n), paneles),
    y = c(scale(rnorm(n)), scale(rexp(n)), scale(rt(n, 2.5)))
  ))
  d$y <- pmax(pmin(d$y, 5), -5)
  color <- scale_colour_manual(values = c(azul, magenta, magenta), guide = "none", aesthetics = c("colour", "fill"))
  arriba <- ggplot(d, aes(y, fill = panel)) +
    geom_histogram(binwidth = 0.5, boundary = 0, colour = "white", linewidth = 0.25) +
    facet_wrap(~panel) + color + sin_eje_x() +
    theme(axis.text.y = element_blank(), panel.grid.major.y = element_blank()) +
    labs(x = "Residuos", y = "Frecuencia")
  abajo <- ggplot(d, aes(sample = y, colour = panel)) +
    geom_qq(size = 0.9, alpha = 0.7) + geom_qq_line(colour = tinta, linewidth = 0.6) +
    facet_wrap(~panel) + color +
    scale_x_continuous(breaks = -2:2, labels = function(v) con_menos(v)) +
    scale_y_continuous(labels = function(v) con_menos(v)) +
    theme(strip.text = element_blank()) +
    labs(x = "Cuantiles teóricos", y = "Residuos")
  patchwork::wrap_plots(arriba, abajo, ncol = 1, heights = c(1, 1.5))
}

# Efecto de un punto sobre la recta según su posición
fig_influencia <- function(n = 22, semilla = 6) {
  paneles <- c("Lejos solo en y", "Lejos solo en x", "Lejos en x y en y")
  nota <- c("Residuo grande", "Leverage alto", "Residuo grande\ny leverage alto")
  extra <- data.frame(panel = factor(paneles, paneles), x = c(3, 11, 11), y = c(9.6, 9.6, 1.2), nota = nota)
  base <- withr::with_seed(semilla, { x <- runif(n, 0.5, 5.5); data.frame(x = x, y = 1.9 + 0.7 * x + rnorm(n, 0, 0.5)) })
  recta <- function(d) { b <- coef(lm(y ~ x, d)); data.frame(x = c(0, 11.8), y = b[1] + b[2] * c(0, 11.8)) }
  lineas <- do.call(rbind, lapply(1:3, function(i) {
    rbind(cbind(recta(base), tipo = "Sin el punto", panel = paneles[i]),
          cbind(recta(rbind(base, extra[i, c("x", "y")])), tipo = "Con el punto", panel = paneles[i]))
  }))
  lineas$panel <- factor(lineas$panel, paneles)
  ggplot(mapping = aes(x, y)) +
    geom_point(data = base, colour = gris, size = 1, alpha = 0.7) +
    geom_line(data = lineas, aes(colour = tipo, linetype = tipo), linewidth = 0.8) +
    geom_point(data = extra, colour = magenta, size = 2.6) +
    geom_text(data = transform(extra, x = 11.8, y = -0.9), aes(label = nota), hjust = 1, vjust = 0, size = 2.5, lineheight = 1) +
    facet_wrap(~panel) +
    scale_colour_manual(values = c("Con el punto" = magenta, "Sin el punto" = tinta)) +
    scale_linetype_manual(values = c("Con el punto" = "solid", "Sin el punto" = "22")) +
    coord_cartesian(ylim = c(-1, 11), xlim = c(0, 12)) +
    sin_eje_x() + theme(axis.text.y = element_blank(), panel.grid.major.y = element_blank()) +
    labs(x = "x", y = "y", colour = "Recta", linetype = "Recta")
}

# Relación que cambia de signo al controlar por el tamaño de la vivienda
fig_simpson <- function(n = 22, semilla = 9) {
  tamanos <- c("Pequeña", "Mediana", "Grande")
  d <- withr::with_seed(semilla, do.call(rbind, lapply(1:3, function(g) {
    banos <- g + runif(n, -0.9, 0.9) + 0.4
    data.frame(tamano = factor(tamanos[g], tamanos), x = banos,
               y = 100 + 75 * g - 28 * (banos - g) + rnorm(n, 0, 9))
  })))
  paneles <- c("Modelo simple", "Con el tamaño como control")
  d <- rbind(cbind(d, panel = paneles[1]), cbind(d, panel = paneles[2]))
  d$panel <- factor(d$panel, paneles)
  a <- subset(d, panel == paneles[1]); b <- subset(d, panel == paneles[2])
  rotulos <- aggregate(cbind(x, y) ~ tamano + panel, b, max)
  colores <- c(ocre, azul, magenta)
  ggplot(d, aes(x, y)) +
    geom_point(data = a, colour = gris, size = 1.2, alpha = 0.7) +
    geom_smooth(data = a, method = "lm", formula = y ~ x, se = FALSE, colour = tinta, linewidth = 0.9) +
    geom_point(data = b, aes(colour = tamano), size = 1.2, alpha = 0.6) +
    geom_smooth(data = b, aes(colour = tamano), method = "lm", formula = y ~ x, se = FALSE, linewidth = 0.9) +
    facet_wrap(~panel) +
    scale_colour_manual(values = colores) +
    sin_eje_x() + theme(axis.text.y = element_blank(), panel.grid.major.y = element_blank()) +
    labs(x = "Número de baños", y = "Precio", colour = "Vivienda")
}

# Información propia y compartida de dos variables explicativas
fig_colinealidad <- function() {
  circulo <- function(x, y, r, color) {
    t <- seq(0, 2 * pi, length.out = 120)
    annotate("polygon", x = x + r * cos(t), y = y + r * sin(t), fill = color, colour = color, alpha = 0.4, linewidth = 0.6)
  }
  caso <- function(x, separacion, titulo) {
    list(rotulo(x, 4.75, titulo, negrita = TRUE),
         circulo(x - separacion, 2.65, 1.2, azul), circulo(x + separacion, 2.65, 1.2, magenta))
  }
  lienzo(5) + caso(2.4, 0.95, "Correlación baja") + caso(7.3, 0.3, "Correlación alta") +
    rotulo(c(1.05, 3.75), 2.65, c("Aporte\nde x\u2081", "Aporte\nde x\u2082"), tam = 2.6) +
    rotulo(2.4, 0.9, "Parte compartida", tam = 2.6) + guia(2.4, 1.08, 2.4, 2.4) +
    rotulo(7.3, 2.65, "Parte\ncompartida", tam = 2.6) +
    rotulo(5.5, 0.9, "Aporte de x\u2081", tam = 2.6) + guia(5.6, 1.08, 5.95, 2.3) +
    rotulo(9.1, 0.9, "Aporte de x\u2082", tam = 2.6) + guia(9, 1.08, 8.65, 2.3) +
    rotulo(c(2.4, 7.3), 0.3, c("Efectos fáciles de separar", "Efectos difíciles de separar"))
}

# Escenas de la estimación y el contraste ---------------------------------
# Cada concepto se representa con una situación conocida: un perro con correa,
# una red de pesca, una cuenta por pagar, un paraguas.

# Dibujos -----------------------------------------------------------------

forma <- function(x, y, relleno, alfa = 1) annotate("polygon", x = x, y = y, fill = relleno, alpha = alfa)

elipse <- function(x, y, rx, ry = rx, relleno, alfa = 1) {
  t <- seq(0, 2 * pi, length.out = 40)
  forma(x + rx * cos(t), y + ry * sin(t), relleno, alfa)
}

linea <- function(x, y, color = tinta, grosor = 0.6, ...) {
  annotate("path", x = x, y = y, colour = color, linewidth = grosor, lineend = "round", ...)
}

suelo <- function(y, desde = 0.1, hasta = 9.9) linea(c(desde, hasta), c(y, y), gris, 0.6)

# Persona de cuerpo entero. x es el centro, y el suelo.
persona_pie <- function(x, y, alto = 1.5, color = azul, alfa = 1) {
  a <- alto; h <- 0.17 * a; s <- seq(0, pi, length.out = 24)
  tronco_x <- c(x + h * cos(s), x - h, x - 0.115 * a, x - 0.115 * a, x + 0.115 * a, x + 0.115 * a, x + h)
  tronco_y <- c(y + a * (0.66 + 0.1 * sin(s)), y + a * c(0.42, 0.42, 0, 0, 0.42, 0.42))
  list(elipse(x, y + 0.89 * a, 0.105 * a, relleno = color, alfa = alfa), forma(tronco_x, tronco_y, color, alfa),
       if (alfa == 1) linea(c(x, x), y + a * c(0, 0.38), "white", 0.7))
}

# Perro de perfil. lado es 1 si mira a la derecha y -1 si mira a la izquierda.
perro <- function(x, y, e = 1, color = ocre, lado = 1) {
  px <- function(v) x + lado * e * v
  py <- function(v) y + e * v
  s <- seq(0, 1, length.out = 20)
  pata <- function(v) forma(px(c(v, v + 0.09, v + 0.09, v)), py(c(0, 0, 0.35, 0.35)), color)
  list(linea(px(-0.42 - 0.2 * s), py(0.5 + 0.3 * s^1.6), color, 1.5 * e),
       pata(-0.4), pata(-0.26), pata(0.18), pata(0.31),
       forma(px(c(-0.42, -0.46, -0.4, 0.3, 0.44, 0.4)), py(c(0.28, 0.45, 0.56, 0.58, 0.48, 0.3)), color),
       forma(px(c(0.22, 0.42, 0.62, 0.42)), py(c(0.5, 0.82, 0.7, 0.36)), color),
       elipse(px(0.53), py(0.76), 0.16 * e, 0.14 * e, color), elipse(px(0.68), py(0.71), 0.12 * e, 0.075 * e, color),
       elipse(px(0.79), py(0.73), 0.028 * e, relleno = tinta), elipse(px(0.57), py(0.8), 0.02 * e, relleno = tinta),
       forma(px(c(0.4, 0.48, 0.46, 0.36)), py(c(0.88, 0.86, 0.6, 0.63)), "#7D5A0B"))
}

# Capítulo 6: inferencia --------------------------------------------------

# El perro y su correa: la media de una muestra no se aleja mucho de la media poblacional
fig_misma_distancia <- function() {
  alcance <- 2.35; persona <- 4.6; animal <- 6.2
  tramo <- function(centro, y, color, texto) {
    list(annotate("rect", xmin = centro - alcance, xmax = centro + alcance, ymin = y - 0.16, ymax = y, fill = color),
         linea(centro + c(-1, 1) * alcance, c(y - 0.36, y - 0.36), tinta, 0.4, arrow = grid::arrow(ends = "both", length = grid::unit(4, "pt"), type = "closed")),
         rotulo(centro, y - 0.58, texto, tam = 2.6))
  }
  correa <- function(y, tipo = "solid") {
    s <- seq(0, 1, length.out = 30); x1 <- persona + 0.3; x2 <- animal + 0.4
    linea(x1 + (x2 - x1) * s, y + 0.95 - 0.33 * s - 0.6 * s * (1 - s), magenta, 0.8, linetype = tipo)
  }
  a <- 4.2; b <- 0.85
  lienzo(6.5) +
    rotulo(0.05, 6.25, "Con la persona a la vista", h = 0, negrita = TRUE, tam = 3.1) +
    suelo(a) + tramo(persona, a, tono_verde, "Largo de la correa a cada lado: 1.96 errores estándar") +
    correa(a) + persona_pie(persona, a, 1.6, tinta) + perro(animal, a, 0.95) +
    rotulo(persona - 0.45, a + 1.05, "Persona: media\nde la población", h = 1) +
    rotulo(animal + 1, a + 0.65, "Perro: media\nde la muestra", h = 0) +
    rotulo(0.05, 2.95, "Con solo el perro a la vista", h = 0, negrita = TRUE, tam = 3.1) +
    suelo(b) + tramo(animal, b, "#C1C8F8", "Intervalo de confianza: el mismo largo, medido desde el perro") +
    correa(b, "22") + persona_pie(persona, b, 1.6, "#CFC5CA") + perro(animal, b, 0.95) +
    rotulo(persona, b + 0.88, "?", negrita = TRUE, tam = 5) +
    rotulo(persona - 0.55, b + 1.05, "La persona está\na una correa\nde distancia", h = 1)
}

# Redes de pesca de distinto ancho
fig_ancho_intervalo <- function(de = 10) {
  red <- function(x, y, w) {
    hondo <- 0.95; t <- seq(pi, 2 * pi, length.out = 40)
    borde <- function(u) -hondo * sqrt(pmax(0, 1 - u^2))
    malla <- lapply(seq(-0.8, 0.8, length.out = max(3, round(w * 9))), function(u) linea(x + w * c(u, u), y + c(0, borde(u)), "#A9B3EE", 0.3))
    filas <- lapply(c(0.25, 0.5, 0.75), function(v) { u <- sqrt(1 - v^2); linea(x + w * c(-u, u), y - hondo * c(v, v), "#A9B3EE", 0.3) })
    list(forma(x + w * cos(t), y + hondo * sin(t), "#EEF0FD"), malla, filas,
         linea(x + w * cos(t), y + hondo * sin(t), azul, 0.7),
         linea(x + c(-w, w), c(y, y), azul, 1.6), linea(c(x + w, x + w + 0.42), c(y, y + 0.5), "#7D5A0B", 2))
  }
  pez <- function(x, y, e = 0.2) {
    list(elipse(x, y, e, e * 0.55, magenta), forma(x + e * c(-0.8, -1.5, -1.5), y + e * c(0, 0.5, -0.5), magenta), elipse(x + e * 0.5, y + e * 0.12, 0.025, relleno = "white"))
  }
  confianza <- c(0.9, 0.95, 0.99, 0.95, 0.95, 0.95); n <- c(100, 100, 100, 25, 100, 400)
  m <- qnorm(1 - (1 - confianza) / 2) * de / sqrt(n)
  x <- rep(c(1.75, 5, 8.25), 2); y <- rep(c(5.75, 2), each = 3)
  titulos <- c("Confianza del 90 %", "Confianza del 95 %", "Confianza del 99 %", "25 personas", "100 personas", "400 personas")
  p <- lienzo(7.6) +
    rotulo(0.05, 7.35, "Más confianza, red más ancha (100 personas)", h = 0, negrita = TRUE, tam = 3.1) +
    rotulo(0.05, 3.55, "Más personas, red más angosta (confianza del 95 %)", h = 0, negrita = TRUE, tam = 3.1)
  for (i in 1:6) {
    p <- p + red(x[i], y[i], 0.36 * m[i]) + pez(x[i] + 0.03, y[i] - 0.45, if (m[i] < 1.2) 0.17 else 0.22) +
      rotulo(x[i], y[i] + 0.78, titulos[i]) +
      rotulo(x[i], y[i] - 1.2, sprintf("\u00b1 %.1f cm", m[i]), negrita = TRUE) +
      rotulo(x[i], y[i] - 1.6, sprintf("Atrapa al pez\n%.0f de cada 100 veces", 100 * confianza[i]), tam = 2.4)
  }
  p
}

# Personas de distinta altura frente a la franja del intervalo de la media
fig_ic_personas <- function(personas_n = 24, media = 170, de = 10, n = 350, semilla = 5) {
  h <- withr::with_seed(semilla, sample(media + de * qnorm(ppoints(personas_n))))
  m <- 1.96 * de / sqrt(n); py <- function(v) 0.35 + (v - 143) * 0.082
  x <- 1.05 + 0.375 * (seq_len(personas_n) - 1); dentro <- abs(h - media) <= m
  p <- lienzo(5.5)
  for (v in seq(150, 190, 10)) p <- p + linea(c(0.75, 9.95), py(c(v, v)), "#E4DDE0", 0.4) + rotulo(0.65, py(v), paste(v, "cm"), h = 1, tam = 2.4)
  for (i in seq_len(personas_n)) {
    color <- if (dentro[i]) azul else "#BDB2B7"; s <- seq(0, pi, length.out = 20); cima <- py(h[i])
    p <- p + elipse(x[i], cima - 0.15, 0.13, 0.15, color) +
      forma(c(x[i] + 0.165 * cos(s), x[i] - 0.165, x[i] + 0.165), c(cima - 0.52 + 0.17 * sin(s), 0.35, 0.35), color)
  }
  p + annotate("rect", xmin = 0.75, xmax = 9.95, ymin = py(media - m), ymax = py(media + m), fill = magenta, alpha = 0.55) +
    suelo(0.35, 0.75, 9.95) +
    rotulo_color(0.8, 5.25, sprintf("Franja magenta: intervalo de la media, de %.0f a %.0f cm", media - m, media + m), magenta, h = 0) +
    rotulo(0.8, 4.9, sprintf("En azul, las %d personas de %d cuya altura cae en la franja", sum(dentro), personas_n), h = 0)
}

# Una cuenta entre cuatro: los tres primeros eligen y el último completa
fig_grados_libertad <- function(casos = list(c(8, 13, 9), c(5, 12, 16)), cuenta = 40) {
  monedas <- function(x, y, k) lapply(seq_len(k), function(j) list(elipse(x, y + 0.058 * j, 0.2, 0.062, "#7D5A0B"), elipse(x, y + 0.058 * j + 0.018, 0.2, 0.055, "#E2B44C")))
  x <- c(2.5, 4.05, 5.6, 8.3)
  p <- lienzo(5.2) +
    annotate("rect", xmin = 7.3, xmax = 9.95, ymin = 0.1, ymax = 5.1, fill = tono_ocre, alpha = 0.55) +
    rotulo(4.2, 4.85, "Pagan lo que quieren", negrita = TRUE) + rotulo(8.62, 4.85, "Paga lo que falta", negrita = TRUE)
  for (i in seq_along(casos)) {
    y <- c(3, 0.6)[i]; pagos <- c(casos[[i]], cuenta - sum(casos[[i]]))
    p <- p + rotulo(0.05, y + 0.75, sprintf("Cena %s\nCuenta: S/ %d\nPromedio: S/ %d", c("A", "B")[i], cuenta, cuenta / 4), h = 0) +
      linea(c(1.9, 9.85), c(y, y), gris, 0.5) + flecha(6.75, y + 0.6, 7.2, y + 0.6)
    for (j in 1:4) p <- p + persona_pie(x[j], y, 1.35, if (j < 4) azul else ocre) + monedas(x[j] + 0.65, y - 0.02, pagos[j]) +
      rotulo(x[j] + 0.3, y - 0.27, sprintf("S/ %d", pagos[j]), negrita = TRUE)
  }
  p
}

# De una población dividida por la mitad a la distribución nula
fig_mundo_nulo <- function(encuestas = 100, semilla = 21) {
  x <- withr::with_seed(semilla, rbinom(encuestas, 10, 0.5)); pilas <- table(factor(x, 0:10))
  gente <- expand.grid(c = 0:6, f = 0:7); apoya <- withr::with_seed(2, sample(rep(c(TRUE, FALSE), 28)))
  filas <- withr::with_seed(9, lapply(c(4, 6, 5), function(k) sample(rep(c(TRUE, FALSE), c(k, 10 - k)))))
  altura <- 0.135; base <- 0.75; px <- function(k) 7.3 + 0.238 * k
  p <- lienzo(4.9) +
    rotulo(1.1, 4.65, "Población", negrita = TRUE) + rotulo(1.1, 4.3, "La mitad apoya", tam = 2.6) +
    rotulo(4.55, 4.65, "Encuestas", negrita = TRUE) + rotulo(4.55, 4.3, "10 personas al azar", tam = 2.6) +
    rotulo(8.49, 4.65, sprintf("%d encuestas", encuestas), negrita = TRUE) + rotulo(8.49, 4.3, "Una bola por encuesta", tam = 2.6) +
    dibujar_personas(data.frame(x = 0.2 + 0.3 * gente$c, y = 3.75 - 0.4 * gente$f, elegida = apoya), 0.68) +
    flecha(2.35, 2.4, 2.8, 2.4)
  for (i in 1:3) {
    y <- 3.45 - 1.05 * (i - 1)
    p <- p + annotate("rect", xmin = 2.95, xmax = 5.55, ymin = y - 0.27, ymax = y + 0.27, fill = "#F2F0F1") +
      dibujar_personas(data.frame(x = 3.1 + 0.255 * 0:9, y = y, elegida = filas[[i]]), 0.58) +
      elipse(5.95, y, 0.27, relleno = gris) +
      annotate("text", x = 5.95, y = y, label = paste0(10 * sum(filas[[i]]), "%"), colour = "white", size = 2.2, fontface = "bold", family = letra)
  }
  p <- p + rotulo(4.4, 0.72, "\u22ee", tam = 4) + flecha(6.4, 2.4, 6.85, 2.4) + linea(c(7.1, 9.85), c(base, base) - 0.07, tinta, 0.5)
  bolas <- do.call(rbind, lapply(0:10, function(k) if (pilas[k + 1] > 0) data.frame(x = px(k), y = base + altura * (seq_len(pilas[k + 1]) - 0.5))))
  p + annotate("point", x = bolas$x, y = bolas$y, colour = gris, size = 1.75) +
    rotulo(px(c(0, 5, 10)), base - 0.27, c("0 %", "50 %", "100 %"), tam = 2.5) +
    rotulo(8.49, 0.12, "Apoyo en la encuesta", tam = 2.6)
}

# Pasos de un error estándar desde la hipótesis nula
fig_distancia_ee <- function(observado = 0.6, nula = 0.5, n = 350) {
  ee <- sqrt(nula * (1 - nula) / n); z <- (observado - nula) / ee
  y <- 1.15; px <- function(k) 1.25 + 1.95 * k; limite <- px(1.96)
  huella <- function(k) list(elipse(px(k), y - 0.17, 0.13, 0.05, tinta), elipse(px(k) - 0.17, y - 0.17, 0.045, 0.038, tinta))
  p <- lienzo(4.45) +
    annotate("rect", xmin = limite, xmax = 9.95, ymin = y, ymax = 4.3, fill = tono_rosa, alpha = 0.55) +
    suelo(y) +
    forma(c(0.55, 0.55, 1.65, 1.65), c(y, y + 0.95, y + 0.95, y), "#CFC5CA") + forma(c(0.35, 1.1, 1.85), y + c(0.95, 1.6, 0.95), magenta) +
    forma(c(0.95, 0.95, 1.25, 1.25), c(y, y + 0.55, y + 0.55, y), tinta) +
    rotulo(1.1, y + 2.1, "Hipótesis nula:\n50 %", negrita = TRUE) +
    linea(c(limite, limite), c(y, y + 1.35), "#7D5A0B", 1.6) +
    forma(limite + c(-0.85, -0.85, 0.85, 0.85), y + c(1.25, 1.95, 1.95, 1.25), "#F3DDB5") +
    rotulo(limite, y + 1.6, "Límite:\n1.96 pasos", tam = 2.6, negrita = TRUE) +
    persona_pie(px(z), y, 1.75, azul) + rotulo_color(px(z), y + 2.12, "Encuesta: 60 %", "#4A5BC4") +
    rotulo((limite + 9.95) / 2, 4, "Zona de rechazo", negrita = TRUE)
  for (k in 1:floor(z)) {
    s <- seq(0, pi, length.out = 30)
    p <- p + huella(k) + linea(px(k - 0.5) - 0.8 * cos(s), y + 0.12 + 0.35 * sin(s), azul, 0.6) + rotulo(px(k), y - 0.43, paste(k, if (k == 1) "paso" else "pasos"), tam = 2.6)
  }
  p <- p + linea(px(3.05) + 0.52 * (1 - cos(s)), y + 0.12 + 0.24 * sin(s), azul, 0.6)
  p + rotulo(px(z), y - 0.43, sprintf("%.2f pasos", z), negrita = TRUE, tam = 2.7) +
    rotulo(5, 0.2, sprintf("Cada paso es un error estándar: %.2f puntos porcentuales", 100 * ee))
}

# El valor p como la proporción de bolas magenta en un frasco
fig_valor_p_conteo <- function(observado = 61, semilla = 99) {
  x <- withr::with_seed(semilla, rbinom(200, 100, 0.5)); d <- apilar(x, 1, 0.5); lejos <- abs(d$x - 50) >= observado - 50
  px <- function(v) 0.35 + (v - 36) * 0.196; base <- 0.75; paso <- 0.196
  tope <- base + 3.3
  filas <- expand.grid(c = 0:13, f = 0:14)[1:200, ]
  mezcla <- withr::with_seed(4, sample(rep(c(TRUE, FALSE), c(sum(lejos), 200 - sum(lejos)))))
  fx <- 7.42 + 0.153 * filas$c + 0.076 * (filas$f %% 2); fy <- 0.62 + 0.172 * filas$f
  lienzo(5) +
    rotulo(3.1, 4.8, "200 encuestas con H\u2080 cierta", negrita = TRUE) +
    linea(c(0.15, 6.2), c(base, base) - 0.02, tinta, 0.5) +
    annotate("point", x = px(d$x), y = base + paso * (d$y - 0.45), colour = ifelse(lejos, magenta, "#BDB2B7"), size = 2.15) +
    rotulo(px(c(40, 50, 60)), base - 0.27, c("40 %", "50 %", "60 %"), tam = 2.6) + rotulo(3.1, 0.12, "Apoyo en la encuesta", tam = 2.6) +
    rotulo_color(px(observado) - 0.1, 3.3, "Encuesta\nobservada: 61 %", "#4A5BC4") +
    flecha(px(observado), 2.95, px(observado), 1.3, azul) +
    flecha(6.45, 2.2, 7, 2.2) +
    rotulo(8.48, 4.8, "Las 200 en un frasco", negrita = TRUE, tam = 2.7) +
    annotate("rect", xmin = 7.2, xmax = 9.75, ymin = 0.48, ymax = 3.55, fill = "#F4F5FD", colour = gris, linewidth = 0.8) +
    annotate("rect", xmin = 7.45, xmax = 9.5, ymin = 3.55, ymax = 3.85, fill = "#7D5A0B") +
    annotate("point", x = fx, y = fy, colour = ifelse(mezcla, magenta, "#BDB2B7"), size = 1.85) +
    rotulo(8.48, 4.3, sprintf("%d de 200 son magenta", sum(lejos)), tam = 2.7) +
    rotulo_color(8.48, 0.17, sprintf("Valor p: %d / 200 = %.3f", sum(lejos), mean(lejos)), magenta)
}

# La hipótesis nula debajo o fuera del paraguas
fig_ic_contraste <- function(p = c(0.6, 0.53, 0.43), nula = 0.5, n = 350) {
  k <- 15; m <- 1.96 * sqrt(p * (1 - p) / n); quien <- c(1.1, 4.85, 8.85); base <- 1.35; alto <- 2.35
  g <- lienzo(5)
  lluvia <- expand.grid(x = seq(0.15, 9.9, 0.27), y = seq(1.6, 4.55, 0.36)); lluvia$x <- lluvia$x + 0.13 * (round(lluvia$y / 0.36) %% 2)
  centro <- quien + k * (p - nula); media <- k * m
  seco <- Reduce(`|`, lapply(1:3, function(i) abs(lluvia$x - centro[i]) < media[i] + 0.05 & lluvia$y < base + alto + 0.05))
  encima <- Reduce(`|`, lapply(1:3, function(i) abs(lluvia$x - centro[i]) < media[i] + 0.05 & lluvia$y < base + alto + 0.7 * sqrt(pmax(0, 1 - ((lluvia$x - centro[i]) / media[i])^2)) + 0.1))
  gotas <- lluvia[!(seco | encima), ]
  g <- g + annotate("segment", x = gotas$x, xend = gotas$x - 0.05, y = gotas$y, yend = gotas$y - 0.17, colour = "#B9C2F4", linewidth = 0.5) + suelo(base)
  for (i in 1:3) {
    dentro <- abs(p[i] - nula) <= m[i]; w <- media[i]; cx <- centro[i]; y <- base + alto; t <- seq(0, pi, length.out = 40)
    puntas <- lapply(1:4, function(j) { u <- seq(0, pi, length.out = 12); a <- w / 4; elipse(cx - w + a * (2 * j - 1), y, a, 0.09, "white") })
    g <- g + linea(c(cx, cx), c(base, y + 0.7), tinta, 0.9) + forma(cx + w * cos(t), y + 0.68 * sin(t), azul) + puntas +
      persona_pie(quien[i], base, 1.55, if (dentro) tinta else magenta) +
      annotate("label", x = quien[i] + c(0, -0.1, 0)[i], y = base + 1.82, label = "H\u2080: 50 %", size = 2.6, fontface = "bold", family = letra, colour = tinta, fill = "white", linewidth = 0) +
      rotulo(cx, y + 0.95, sprintf("Encuesta: %.0f %%", 100 * p[i]), negrita = TRUE, tam = 2.7) +
      rotulo((cx + quien[i]) / 2, base - 0.55, sprintf("Paraguas: %.0f a %.0f %%\n%s", 100 * (p[i] - m[i]), 100 * (p[i] + m[i]), if (dentro) "Queda debajo" else "Queda fuera"), tam = 2.6) +
      rotulo((cx + quien[i]) / 2, base - 1.12, if (dentro) "No se rechaza H\u2080" else "Se rechaza H\u2080", negrita = TRUE)
  }
  g
}

# La misma diferencia en tres fotos con distinto enfoque
fig_significancia_tamano <- function(n = c(100, 1000, 10000), nula = 50, observado = 52, semilla = 3) {
  ee <- 50 / sqrt(n); valor <- 2 * pnorm(-(observado - nula) / ee); x <- c(0, 3.45, 6.9); ancho <- 3.05
  p <- lienzo(4.75)
  for (i in 1:3) {
    copias <- if (ee[i] < 0.6) 1 else 26; m <- x[i] + ancho / 2; sd <- if (copias == 1) 0 else ee[i] * 0.066
    p <- p + annotate("rect", xmin = x[i], xmax = x[i] + ancho, ymin = 0.05, ymax = 4.15, fill = "white", colour = gris, linewidth = 0.5) +
      annotate("rect", xmin = x[i] + 0.15, xmax = x[i] + ancho - 0.15, ymin = 1.17, ymax = 4, fill = "#F4F1EC") +
      rotulo(m, 4.45, c("100 personas", "1000 personas", "10 000 personas")[i], negrita = TRUE)
    dx <- withr::with_seed(semilla, matrix(rnorm(4 * copias), copias)) * sd; dx <- pmax(pmin(dx, 0.42), -0.42)
    for (j in seq_len(copias)) {
      alfa <- if (copias == 1) 1 else 0.075
      p <- p + persona_pie(m - 0.6 + dx[j, 1] * 0.8, 1.68 + dx[j, 2] * 0.7, 1.75, tinta, alfa) + persona_pie(m + 0.6 + dx[j, 3] * 0.8, 1.68 + dx[j, 4] * 0.7, 2.05, azul, alfa)
    }
    p <- p + rotulo(m + c(-0.6, 0.6), 1.36, c("50 %", "52 %"), tam = 2.4) +
      rotulo(m, 0.88, c("Foto borrosa", "Foto algo borrosa", "Foto nítida")[i]) +
      rotulo(m, 0.42, sprintf("Valor p: %s\n%s", if (valor[i] < 0.001) "menor que 0.001" else sprintf("%.2f", valor[i]), if (valor[i] < 0.05) "Se rechaza H\u2080" else "No se rechaza H\u2080"), tam = 2.5)
  }
  p
}

# Capítulo 7: comparación de grupos ---------------------------------------

# Dos perros con correa: la distancia entre ellos varía más que cada uno
fig_diferencia_muestral <- function(medias = c(12, 15), ee = c(0.6, 0.8)) {
  k <- 1.33; centros <- c(3.2, 3.2 + k * diff(medias)); alcance <- 1.96 * ee * k; y <- c(3.75, 2.25, 0.75)
  pos <- rbind(c(0.1, -0.1), c(0.95, -1.1), c(-0.9, 1.25)); colores <- c(magenta, azul)
  p <- lienzo(5.9)
  for (g in 1:2) p <- p + annotate("rect", xmin = centros[g] - alcance[g], xmax = centros[g] + alcance[g], ymin = 0.35, ymax = 5.05, fill = c(tono_rosa, tono_azul)[g], alpha = 0.6) +
    rotulo_color(centros[g], 5.55, sprintf("Grupo %s\nMedia: %d horas", c("A", "B")[g], medias[g]), c(magenta, "#4A5BC4")[g])
  for (i in 1:3) {
    x <- centros + pos[i, ] * ee * k
    p <- p + suelo(y[i], 1.3, 9.9) + rotulo(0.05, y[i] + 0.35, paste("Muestra", i), h = 0) +
      perro(x[1], y[i], 0.72, magenta) + perro(x[2], y[i], 0.72, azul, -1) +
      linea(x + c(0.1, -0.1), rep(y[i] + 0.86, 2), tinta, 0.5, arrow = grid::arrow(ends = "both", length = grid::unit(4, "pt"), type = "closed")) +
      annotate("label", x = mean(x), y = y[i] + 0.86, label = sprintf("%.1f horas", diff(x) / k), size = 2.8, fontface = "bold", family = letra, colour = tinta, fill = "white", linewidth = 0)
  }
  p
}

# Estudios con alguna falsa alarma según el número de pruebas
fig_pruebas_multiples <- function(pruebas = c(1, 3, 10), alfa = 0.05) {
  x <- c(0, 3.45, 6.9); ancho <- 3.05; p <- lienzo(5)
  for (i in 1:3) {
    k <- round(100 * (1 - (1 - alfa)^pruebas[i])); g <- expand.grid(c = 0:9, f = 0:9)
    alarma <- withr::with_seed(i, sample(rep(c(TRUE, FALSE), c(k, 100 - k))))
    p <- p + tarjeta(x[i], 4.95, ancho, 4.9, paste(pruebas[i], if (pruebas[i] == 1) "prueba por persona" else "pruebas por persona"), tono_azul, 0.6) +
      dibujar_personas(data.frame(x = x[i] + 0.24 + 0.285 * g$c, y = 4.05 - 0.315 * g$f, elegida = alarma), 0.58) +
      rotulo_color(x[i] + ancho / 2, 0.62, sprintf("%d de 100", k), magenta, tam = 3.6) + rotulo(x[i] + ancho / 2, 0.27, "con una falsa alarma o más", tam = 2.35)
  }
  p
}

# Plataformas y personas: variación entre grupos y dentro de ellos
fig_descomposicion <- function() {
  escena <- function(x0, plataformas, alturas, titulo, notas) {
    piezas <- list(rotulo(x0 + 2.3, 5.2, titulo, negrita = TRUE, tam = 3.2))
    for (g in 1:3) {
      xg <- x0 + 0.05 + 1.55 * (g - 1); color <- c(magenta, azul, ocre)[g]
      piezas <- c(piezas, list(annotate("rect", xmin = xg, xmax = xg + 1.45, ymin = 0.95, ymax = 0.95 + plataformas[g], fill = c(tono_rosa, tono_azul, tono_ocre)[g]),
        lapply(1:3, function(j) persona_pie(xg + 0.28 + 0.45 * (j - 1), 0.95 + plataformas[g], alturas[g, j], color)),
        rotulo(xg + 0.72, 0.95 + min(plataformas[g] / 2, 0.3), paste("Grupo", c("A", "B", "C")[g]), tam = 2.5)))
    }
    c(piezas, list(suelo(0.95, x0, x0 + 4.65), rotulo(x0 + 2.3, 0.42, notas, tam = 2.6)))
  }
  iguales <- matrix(c(1.12, 1.2, 1.15, 1.18, 1.1, 1.16, 1.14, 1.2, 1.1), 3, byrow = TRUE)
  distintas <- matrix(c(0.75, 1.55, 1.15, 1.55, 0.8, 1.25, 1.1, 0.75, 1.6), 3, byrow = TRUE)
  lienzo(5.5) +
    escena(0, c(0.5, 1.5, 2.5), iguales, "F grande", "Plataformas a distinta altura\ny personas parecidas en cada una") +
    escena(5.3, c(0.8, 1, 1.2), distintas, "F pequeña", "Plataformas a altura similar\ny personas muy distintas en cada una")
}

# Sillas para las personas esperadas y personas que llegaron
fig_aporte_chi <- function(tabla, por_icono = 5) {
  esperado <- outer(rowSums(tabla), colSums(tabla)) / sum(tabla); aporte <- (tabla - esperado)^2 / esperado
  silla <- function(x, y) list(linea(c(x - 0.13, x - 0.13), c(y - 0.2, y + 0.22), gris, 0.8), linea(c(x - 0.13, x + 0.13, x + 0.13), c(y, y, y - 0.2), gris, 0.8))
  p <- lienzo(7.55); ancho <- 2.85
  for (f in seq_len(ncol(tabla))) for (g in seq_len(nrow(tabla))) {
    x0 <- 1.05 + 3.02 * (g - 1); y0 <- c(6.9, 3.75)[f]; sillas <- round(esperado[g, f] / por_icono); llegan <- round(tabla[g, f] / por_icono)
    i <- seq_len(max(sillas, llegan)) - 1; x <- x0 + 0.27 + 0.385 * (i %% 7); y <- y0 - 0.35 - 0.55 * (i %/% 7)
    p <- p + annotate("rect", xmin = x0, xmax = x0 + ancho, ymin = y0 - 2.95, ymax = y0, fill = "white", colour = gris, linewidth = 0.4)
    for (s in seq_len(sillas)) p <- p + silla(x[s], y[s])
    sentadas <- i < min(sillas, llegan); de_pie <- i >= sillas & i < llegan
    p <- p + gente_color(x[sentadas], y[sentadas] + 0.04, azul, 0.72)
    if (any(de_pie)) p <- p + gente_color(x[de_pie], y[de_pie] + 0.04, magenta, 0.72)
    p <- p + rotulo(x0 + ancho / 2, y0 - 2.13, sprintf("%.0f sillas, %d personas", esperado[g, f], tabla[g, f]), tam = 2.5) +
      rotulo(x0 + ancho / 2, y0 - 2.58, sprintf("Aporte: %.2f", aporte[g, f]), negrita = TRUE, tam = 3)
    if (f == 1) p <- p + rotulo(x0 + ancho / 2, 7.25, rownames(tabla)[g], negrita = TRUE)
    if (g == 1) p <- p + rotulo(0.02, y0 - 1.4, paste0("Empleo\n", tolower(colnames(tabla)[f])), h = 0, negrita = TRUE, tam = 2.6)
  }
  p + silla(1.25, 0.32) + rotulo(1.5, 0.32, "Silla vacía", h = 0, tam = 2.5) + gente_color(3.35, 0.32, azul, 0.72) + rotulo(3.6, 0.32, "Persona con silla", h = 0, tam = 2.5) +
    gente_color(6.15, 0.32, magenta, 0.72) + rotulo(6.4, 0.32, "Persona sin silla", h = 0, tam = 2.5) + rotulo(9.92, 0.32, sprintf("Suma: %.2f", sum(aporte)), h = 1, negrita = TRUE)
}

# Capítulo 8: regresión ---------------------------------------------------

# Cada persona visita 50 viviendas y traza su propia recta
fig_pendientes_muestras <- function(x, y, n = 50, muestras = 100, semilla = 4) {
  indices <- withr::with_seed(semilla, replicate(muestras, sample(length(x), n)))
  b <- apply(indices, 2, function(i) coef(lm(y[i] ~ x[i]))); todas <- coef(lm(y ~ x))
  ex <- function(v, x0, w) x0 + v / 6500 * w
  ey <- function(v, y0, h) y0 + (v + 8) / 36 * h
  p <- lienzo(6.6) + rotulo(5, 6.35, "Cuatro personas, cada una con 50 viviendas distintas", negrita = TRUE)
  colores <- c(azul, ocre, verde, "#0B5E90"); ancho <- 2.35; elegidas <- order(b[2, ])[c(4, 38, 66, 97)]
  for (i in 1:4) {
    x0 <- 2.55 * (i - 1); k <- indices[, elegidas[i]]; bk <- b[, elegidas[i]]; visible <- y[k] < 28
    p <- p + annotate("rect", xmin = x0 + 0.02, xmax = x0 + ancho, ymin = 3.95, ymax = 6.05, fill = "#F7F5F6") +
      annotate("point", x = ex(x[k][visible], x0 + 0.1, ancho - 0.2), y = ey(y[k][visible], 3.95, 2), colour = colores[i], size = 0.7, alpha = 0.6) +
      linea(ex(c(0, 6500), x0 + 0.1, ancho - 0.2), ey(bk[1] + bk[2] * c(0, 6500), 3.95, 2), colores[i], 1) +
      persona_pie(x0 + 0.4, 2.75, 1.05, colores[i]) +
      rotulo(x0 + 0.75, 3.25, sprintf("Pendiente:\n%s", con_menos(sprintf("%.1f", 1000 * bk[2]))), h = 0, tam = 2.6)
  }
  y1 <- b[1, ]; y2 <- b[1, ] + b[2, ] * 6500
  p <- p + rotulo(5, 2.35, "Las rectas de 100 personas juntas", negrita = TRUE) +
    annotate("segment", x = 1.2, xend = 8.8, y = ey(y1, 0.1, 2.9), yend = ey(y2, 0.1, 2.9), colour = gris, linewidth = 0.3, alpha = 0.45) +
    linea(c(1.2, 8.8), ey(todas[1] + todas[2] * c(0, 6500), 0.1, 2.9), magenta, 1.2)
  p + rotulo(1.1, 1.75, "Cerca\ndel metro", h = 1, tam = 2.6) + rotulo(8.95, 0.75, "Lejos\ndel metro", h = 0, tam = 2.6)
}
