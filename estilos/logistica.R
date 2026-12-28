# Figuras del capítulo de regresión logística.
# Se carga después de configurar.R y conceptos.R.

porcentaje <- function(v) paste(round(100 * v), "%")

# La recta de regresión con una respuesta de 0 y 1
fig_recta_binaria <- function(datos) {
  recta <- coef(lm(voto_si ~ statuquo, datos))
  ggplot(datos, aes(statuquo, voto_si)) +
    annotate("rect", xmin = -Inf, xmax = Inf, ymin = c(-0.32, 1), ymax = c(0, 1.32), fill = tono_ocre) +
    geom_hline(yintercept = c(0, 1), colour = tinta, linewidth = 0.3) +
    geom_point(colour = azul, alpha = 0.2, size = 0.9,
               position = position_jitter(width = 0.03, height = 0.035, seed = 1)) +
    geom_abline(intercept = recta[1], slope = recta[2], colour = magenta, linewidth = 1.1) +
    annotate("text", x = c(-1.7, 1.7), y = c(1.2, -0.2), hjust = c(0, 1), size = 2.9, family = letra,
             label = c("Más de 100 %", "Menos de 0 %"), colour = tinta) +
    scale_y_continuous(breaks = c(0, 0.5, 1), labels = porcentaje, limits = c(-0.32, 1.32), expand = c(0, 0)) +
    labs(x = "Apoyo al statu quo", y = "Probabilidad de votar Sí")
}

# Tres grupos de diez personas con distintas odds
fig_odds <- function(si = c(2, 5, 8)) {
  num <- function(v) format(round(v, 2), nsmall = 0)
  y <- c(3.35, 2.05, 0.75)
  d <- do.call(rbind, lapply(seq_along(si), function(i) {
    data.frame(x = 0.4 + (0:9) * 0.58, y = y[i], color = rep(c(magenta, gris), c(si[i], 10 - si[i])), tipo = 1:10)
  }))
  lienzo(4.6) +
    gente(d, 0.8) +
    rotulo_color(0.1, 4.3, "Votará Sí", magenta, h = 0) +
    rotulo_color(1.75, 4.3, "Votará No", "#6B6266", h = 0) +
    rotulo(7.15, 4.3, "Probabilidad", negrita = TRUE) +
    rotulo(9.1, 4.3, "Odds", negrita = TRUE) +
    lapply(seq_along(si), function(i) list(
      rotulo(7.15, y[i], sprintf("%d / 10 = %s", si[i], num(si[i] / 10))),
      rotulo(9.1, y[i], sprintf("%d / %d = %s", si[i], 10 - si[i], num(si[i] / (10 - si[i]))))
    ))
}

# La curva que convierte cualquier número en una probabilidad
fig_logit <- function(marcas = c(0.1, 0.5, 0.9)) {
  d <- data.frame(logit = seq(-5, 5, 0.05))
  m <- data.frame(p = marcas, logit = qlogis(marcas))
  ggplot(d, aes(logit, plogis(logit))) +
    geom_hline(yintercept = c(0, 1), colour = gris, linewidth = 0.4) +
    geom_segment(data = m, aes(x = logit, xend = logit, y = 0, yend = p), colour = azul, linetype = "22") +
    geom_segment(data = m, aes(x = -5, xend = logit, y = p, yend = p), colour = azul, linetype = "22") +
    geom_line(colour = magenta, linewidth = 1.1) +
    geom_point(data = m, aes(y = p), colour = magenta, size = 2.4) +
    scale_x_continuous(breaks = c(-4, round(m$logit, 1), 4), labels = con_menos, expand = c(0, 0)) +
    scale_y_continuous(breaks = c(0, marcas, 1)) +
    labs(x = "Logaritmo de las odds (logit)", y = "Probabilidad")
}

# Probabilidad que dos curvas asignan a la respuesta de ocho personas
fig_verosimilitud <- function() {
  d <- data.frame(edad = c(20, 26, 33, 40, 47, 54, 61, 68), voto = c(0, 0, 1, 0, 1, 0, 1, 1))
  curvas <- list("Curva A" = c(1.5, -0.03), "Curva B" = unname(coef(glm(voto ~ edad, binomial, d))))
  trazo <- do.call(rbind, lapply(names(curvas), function(k) {
    e <- seq(18, 70, 0.5)
    data.frame(curva = k, edad = e, p = plogis(curvas[[k]][1] + curvas[[k]][2] * e))
  }))
  puntos <- do.call(rbind, lapply(names(curvas), function(k) {
    p <- plogis(curvas[[k]][1] + curvas[[k]][2] * d$edad)
    cbind(d, curva = k, p = p, asignada = ifelse(d$voto == 1, p, 1 - p))
  }))
  total <- aggregate(asignada ~ curva, puntos, prod)
  total$texto <- sprintf("Producto de las ocho\nprobabilidades: %.4f", total$asignada)
  ggplot(puntos, aes(edad)) +
    geom_segment(aes(xend = edad, y = ifelse(voto == 1, 0, 1), yend = p), colour = azul, linewidth = 2.2, alpha = 0.45) +
    geom_line(data = trazo, aes(y = p), colour = magenta, linewidth = 1) +
    geom_point(aes(y = voto), colour = tinta, size = 1.9) +
    geom_text(aes(y = ifelse(voto == 1, 1.09, -0.09), label = sprintf("%.2f", asignada)), size = 2.5, colour = tinta, family = letra) +
    geom_text(data = total, aes(x = 44, y = -0.33, label = texto), size = 2.8, fontface = "bold", colour = tinta,
              lineheight = 0.95, family = letra) +
    facet_wrap(~curva) +
    scale_y_continuous(breaks = c(0, 1), labels = c("No", "Sí"), limits = c(-0.45, 1.13)) +
    labs(x = "Edad", y = NULL)
}

# Curva del modelo y porcentaje observado en cada grupo de edad
fig_voto_edad <- function(datos, modelo) {
  grupo <- cut(datos$edad, c(17, 29, 39, 49, 59, 70))
  obs <- aggregate(cbind(edad, voto_si) ~ grupo, data.frame(datos, grupo = grupo), mean)
  obs$n <- as.vector(table(grupo))
  malla <- data.frame(edad = 18:70)
  p <- predict(modelo, malla, se.fit = TRUE)
  malla <- transform(malla, p = plogis(p$fit), bajo = plogis(p$fit - 1.96 * p$se.fit), alto = plogis(p$fit + 1.96 * p$se.fit))
  ggplot(malla, aes(edad)) +
    geom_ribbon(aes(ymin = bajo, ymax = alto), fill = magenta, alpha = 0.14) +
    geom_line(aes(y = p), colour = magenta, linewidth = 1.1) +
    geom_point(data = obs, aes(y = voto_si, size = n), colour = azul) +
    geom_text(data = obs, aes(y = voto_si, label = porcentaje(voto_si)), vjust = c(-1.3, -1.2, -1.1, 2.1, -1.0),
              size = 2.8, family = letra, colour = tinta) +
    scale_size_area(max_size = 5, guide = "none") +
    scale_y_continuous(labels = porcentaje, limits = c(0, 1), breaks = c(0, 0.25, 0.5, 0.75, 1)) +
    labs(x = "Edad", y = "Votaría Sí")
}

# Cambio de la probabilidad con una misma razón de odds
fig_mismo_or <- function(razon = 2, inicio = c(0.05, 0.2, 0.5, 0.8, 0.95)) {
  odds <- razon * inicio / (1 - inicio)
  d <- data.frame(inicio, fin = odds / (1 + odds), y = rev(seq_along(inicio)))
  con <- function(v) paste(formatC(100 * v, format = "f", digits = 1), "%")
  ggplot(d, aes(y = y)) +
    geom_segment(aes(x = inicio, xend = fin, yend = y), colour = magenta, linewidth = 2.4, alpha = 0.4) +
    geom_point(aes(x = inicio), colour = gris, size = 2.8) +
    geom_point(aes(x = fin), colour = magenta, size = 2.8) +
    geom_text(aes(x = inicio, label = con(inicio)), nudge_y = 0.36, size = 2.6, hjust = 1, colour = "#6B6266", family = letra) +
    geom_text(aes(x = fin, label = con(fin)), nudge_y = 0.36, size = 2.6, hjust = 0, colour = magenta, family = letra) +
    geom_text(aes(x = 1.24, label = paste("+", formatC(100 * (fin - inicio), format = "f", digits = 1))), size = 3, fontface = "bold",
              colour = tinta, family = letra) +
    annotate("text", x = 1.24, y = 5.75, label = "Puntos\nporcentuales", size = 2.6, lineheight = 0.9, colour = tinta, family = letra) +
    scale_x_continuous(limits = c(-0.06, 1.34), breaks = seq(0, 1, 0.25), labels = porcentaje) +
    scale_y_continuous(limits = c(0.7, 6), breaks = NULL) +
    labs(x = "Probabilidad", y = NULL)
}

# Porcentaje estimado y observado en grupos ordenados según el modelo
fig_calibracion <- function(datos, modelo, grupos = 5) {
  p <- fitted(modelo)
  g <- dplyr::ntile(p, grupos)
  d <- data.frame(p = tapply(p, g, mean), o = tapply(datos$voto_si, g, mean), n = as.vector(table(g)))
  d$ee <- sqrt(d$o * (1 - d$o) / d$n)
  ggplot(d, aes(p, o)) +
    geom_abline(colour = tinta, linetype = "22", linewidth = 0.5) +
    geom_linerange(aes(ymin = o - 1.96 * ee, ymax = o + 1.96 * ee), colour = azul, linewidth = 0.8) +
    geom_point(colour = azul, size = 2.8) +
    annotate("text", x = 0.75, y = 0.82, label = "Coincidencia exacta", hjust = 1, size = 2.8, colour = tinta, family = letra) +
    scale_x_continuous(labels = porcentaje, limits = c(0.2, 0.85)) +
    scale_y_continuous(labels = porcentaje, limits = c(0.2, 0.85)) +
    labs(x = "Estimado por el modelo", y = "Observado")
}

# Dos cortes de una respuesta con tres categorías ordenadas
fig_cortes <- function(respuesta) {
  p <- as.vector(prop.table(table(respuesta)))
  fin <- cumsum(p)
  d <- data.frame(nivel = levels(respuesta), x0 = c(0, fin[-3]), x1 = fin)
  d <- rbind(cbind(d, y = 2, corte = 1), cbind(d, y = 1, corte = 2))
  d$orden <- rep(1:3, 2)
  d$encima <- d$orden > d$corte
  cortes <- data.frame(y = c(2, 1), x = fin[1:2])
  suma <- data.frame(y = c(2, 1), x = (fin[1:2] + 1) / 2, texto = porcentaje(1 - fin[1:2]))
  ggplot(d) +
    geom_rect(aes(xmin = x0, xmax = x1, ymin = y - 0.2, ymax = y + 0.2, fill = encima), colour = "white", linewidth = 0.8) +
    geom_text(aes(x = (x0 + x1) / 2, y = y, label = nivel, colour = encima), size = 2.7, family = letra) +
    geom_segment(data = cortes, aes(x = x, xend = x, y = y - 0.3, yend = y + 0.3), colour = tinta, linewidth = 1) +
    geom_text(data = suma, aes(x, y + 0.34, label = paste("Por encima del corte:", texto)), size = 2.7, fontface = "bold",
              colour = magenta, family = letra) +
    annotate("text", x = -0.02, y = c(2, 1), label = c("Primer corte", "Segundo corte"), hjust = 1, size = 2.8, colour = tinta, family = letra) +
    scale_fill_manual(values = c("#DDD8DA", magenta), guide = "none") +
    scale_colour_manual(values = c(tinta, "white"), guide = "none") +
    coord_cartesian(xlim = c(-0.2, 1.02), ylim = c(0.65, 2.45), clip = "off") +
    theme_void()
}

# Conteos observados y conteos esperados con una distribución de Poisson
fig_ausencias <- function(dias, ancho = 5) {
  inicio <- seq(0, 80, ancho)
  n <- length(dias)
  observado <- as.vector(table(cut(dias, c(inicio, Inf), right = FALSE)))
  esperado <- n * (ppois(c(inicio[-1], Inf) - 1, mean(dias)) - ppois(inicio - 1, mean(dias)))
  d <- data.frame(x = rep(inicio + ancho / 2, 2), n = c(observado, esperado),
                  serie = factor(rep(c("Observados", "Con una distribución de Poisson"), each = length(inicio)),
                                 levels = c("Observados", "Con una distribución de Poisson")))
  ggplot(d, aes(x, n, fill = serie)) +
    geom_col(width = ancho * 0.9) +
    facet_wrap(~serie) +
    scale_fill_manual(values = c(magenta, azul), guide = "none") +
    scale_x_continuous(breaks = seq(0, 80, 20)) +
    labs(x = "Días de ausencia", y = "Estudiantes")
}

# Curva ROC con tres puntos de corte
fig_roc <- function(y, p, cortes = c(0.4, 0.5, 0.6)) {
  punto <- function(k) data.frame(corte = k, sens = mean(p[y == 1] > k), falsos = mean(p[y == 0] > k))
  curva <- do.call(rbind, lapply(sort(unique(c(-Inf, p, Inf))), punto))
  marcas <- do.call(rbind, lapply(cortes, punto))
  marcas$texto <- sprintf("%.1f", marcas$corte)
  ggplot(curva, aes(falsos, sens)) +
    geom_abline(colour = tinta, linetype = "22", linewidth = 0.5) +
    geom_step(colour = azul, linewidth = 0.9, direction = "hv") +
    geom_point(data = marcas, colour = magenta, size = 2.8) +
    geom_text(data = marcas, aes(label = texto), hjust = 1, nudge_x = -0.03, nudge_y = 0.035, size = 2.8,
              colour = magenta, family = letra, fontface = "bold") +
    annotate("text", x = 0.6, y = 0.44, label = "Clasificación al azar", hjust = 0, size = 2.8, colour = tinta, family = letra) +
    scale_x_continuous(labels = porcentaje, limits = c(0, 1)) +
    scale_y_continuous(labels = porcentaje, limits = c(0, 1)) +
    labs(x = "Votarían No y se clasifican como Sí", y = "Votarían Sí y se clasifican como Sí")
}
