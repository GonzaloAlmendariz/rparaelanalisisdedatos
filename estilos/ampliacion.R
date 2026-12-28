# Figuras de las secciones agregadas en la segunda edición.
# Cada capítulo que las usa carga este archivo en su bloque inicial, después
# de configurar.R y conceptos.R.

# Distribución de una variable en dos grupos con distintas diferencias entre
# sus medias, medidas en desviaciones estándar
#   base   media del primer grupo
#   de     desviación estándar común
#   d      diferencias estandarizadas, una por panel
fig_d_cohen <- function(base = 12.1, de = 2.39, d = c(0.2, 0.5, 0.8, 1.5), eje_x) {
  x <- seq(base - 3.2 * de, base + (max(d) + 3.2) * de, length.out = 600)
  coma <- function(v, k = 1) formatC(v, format = "f", digits = k)
  nombres <- sprintf("d = %s: diferencia de %s horas", coma(d), coma(d * de))
  datos <- do.call(rbind, lapply(seq_along(d), function(i) {
    rbind(data.frame(panel = nombres[i], x = x, y = dnorm(x, base, de), grupo = "Mujeres"),
          data.frame(panel = nombres[i], x = x, y = dnorm(x, base + d[i] * de, de), grupo = "Hombres"))
  }))
  medias <- rbind(data.frame(panel = nombres, x = base, grupo = "Mujeres"),
                  data.frame(panel = nombres, x = base + d * de, grupo = "Hombres"))
  datos$panel <- factor(datos$panel, nombres)
  medias$panel <- factor(medias$panel, nombres)
  tope <- dnorm(0, 0, de)
  ggplot(datos, aes(x, y)) +
    geom_area(aes(fill = grupo), position = "identity", alpha = 0.45) +
    geom_segment(data = medias, aes(x = x, xend = x, y = 0, yend = tope, colour = grupo),
                 linewidth = 0.7) +
    facet_wrap(~panel, ncol = 2) +
    scale_fill_manual(values = c(Hombres = azul, Mujeres = magenta)) +
    scale_colour_manual(values = c(Hombres = azul, Mujeres = magenta), guide = "none") +
    sin_eje_y(tope * 1.08) +
    labs(x = eje_x, fill = NULL)
}

# Cuadrícula de personas con un grupo destacado y su rótulo
#   total, elegidas   número de personas y cuántas van en color
#   tipos             aspectos permitidos (filas de la tabla aspectos)
fig_cien_personas <- function(total, elegidas, por_fila, texto_elegidas, texto_resto, escala = 0.8, tipos = NULL) {
  filas <- ceiling(total / por_fila)
  d <- expand.grid(columna = seq_len(por_fila), fila = seq_len(filas))[seq_len(total), ]
  d$x <- 0.35 + (d$columna - 1) * 9.3 / (por_fila - 1)
  d$y <- 0.35 + (filas - d$fila) * 0.62
  d$elegida <- seq_len(total) <= elegidas
  if (!is.null(tipos)) d$tipo <- rep_len(tipos, total)
  alto <- filas * 0.62 + 0.75
  lienzo(alto) +
    personas(d, escala) +
    rotulo_color(0.1, alto - 0.22, texto_elegidas, magenta, h = 0) +
    rotulo_color(9.9, alto - 0.22, texto_resto, "#6B6266", h = 1)
}

# Intervalo de confianza de una misma proporción con distintos tamaños de muestra
fig_ic_muestras <- function(p, n, nula) {
  d <- data.frame(n = n, ee = sqrt(p * (1 - p) / n))
  d$bajo <- p - 1.96 * d$ee
  d$alto <- p + 1.96 * d$ee
  d$y <- factor(paste(n, "personas"), rev(paste(n, "personas")))
  num <- function(v) paste(formatC(100 * v, format = "f", digits = 1), "%")
  ggplot(d, aes(y = y)) +
    geom_vline(xintercept = nula, colour = tinta, linewidth = 0.5, linetype = "22") +
    geom_segment(aes(x = bajo, xend = alto, yend = y), colour = azul, linewidth = 4, alpha = 0.55) +
    geom_point(aes(x = p), colour = tinta, size = 2.4) +
    geom_text(aes(x = bajo, label = num(bajo), hjust = ifelse(bajo < nula, 0.75, 0)), vjust = -1.3, size = 2.9) +
    geom_text(aes(x = alto, label = num(alto)), hjust = 1, vjust = -1.3, size = 2.9) +
    scale_x_continuous(limits = c(0.4, 0.8), breaks = seq(0.4, 0.8, 0.1),
                       labels = function(v) paste(round(100 * v), "%")) +
    labs(x = "Apoyo en la población", y = NULL) +
    theme(panel.grid.major.y = element_blank())
}

# Margen de error de una proporción de 50 % según el tamaño de la muestra
fig_margen_muestra <- function(marcas = c(100, 385, 1068, 2401)) {
  margen <- function(n) 100 * 1.96 * sqrt(0.25 / n)
  curva_n <- data.frame(n = seq(60, 3900, 10))
  puntos <- data.frame(n = marcas)
  ggplot(curva_n, aes(n, margen(n))) +
    geom_line(colour = azul, linewidth = 0.9) +
    geom_segment(data = puntos, aes(xend = n, yend = 0), colour = gris, linewidth = 0.4, linetype = "22") +
    geom_point(data = puntos, colour = magenta, size = 2.4) +
    geom_text(data = puntos, hjust = 0, vjust = 0, nudge_x = 40, nudge_y = 0.35, size = 2.8,
              aes(label = sprintf("%s personas: %s puntos",
                                  format(n, big.mark = " ", trim = TRUE),
                                  formatC(margen(n), format = "f", digits = 1)))) +
    scale_x_continuous(limits = c(0, 3900), breaks = seq(0, 3000, 1000), expand = c(0, 0)) +
    scale_y_continuous(limits = c(0, 13), expand = c(0, 0)) +
    labs(x = "Personas encuestadas", y = "Margen de error (puntos)")
}

# Capítulo 5: probabilidad condicional ------------------------------------

# Dos grupos de comparación para las mismas personas: quienes tienen educación
# superior y quienes tienen empleo formal
fig_condicional <- function(por_figura = 5) {
  panel <- function(x0, total, ambos, titulo, resultado) {
    n <- round(total / por_figura)
    k <- round(ambos / por_figura)
    d <- data.frame(i = seq_len(n) - 1)
    d$x <- x0 + 0.42 + (d$i %% 9) * 0.49
    d$y <- 4.05 - (d$i %/% 9) * 0.5
    d$elegida <- d$i < k
    list(
      annotate("rect", xmin = x0, xmax = x0 + 4.75, ymin = 0.55, ymax = 4.95, fill = "#F4F1F2"),
      rotulo(x0 + 2.37, 4.65, titulo, negrita = TRUE),
      personas(d, 0.68),
      rotulo(x0 + 2.37, 0.82, resultado, tam = 2.8)
    )
  }
  lienzo(5.6) +
    panel(0.05, 143, 85, "143 con educación superior", "85 de 143 tienen empleo formal: 59.4 %") +
    panel(5.2, 254, 85, "254 con empleo formal", "85 de 254 tienen educación superior: 33.5 %") +
    rotulo_color(5, 5.3, "En magenta, las mismas 85 personas: educación superior y empleo formal", magenta)
}

# Casas pequeñas. d tiene x, y (centro de la base) y color
casas_dibujo <- function(d, ancho = 0.36) {
  a <- ancho / 2
  pared <- do.call(rbind, lapply(seq_len(nrow(d)), function(i) {
    data.frame(id = i, color = d$color[i],
               x = d$x[i] + a * c(-0.8, 0.8, 0.8, 1.05, 0, -1.05, -0.8),
               y = d$y[i] + a * c(0, 0, 1.05, 1.05, 2, 1.05, 1.05))
  }))
  puerta <- data.frame(xmin = d$x - a * 0.22, xmax = d$x + a * 0.22, ymin = d$y, ymax = d$y + a * 0.7)
  list(
    geom_polygon(data = pared, aes(x, y, group = id), fill = pared$color),
    geom_rect(data = puerta, aes(xmin = xmin, xmax = xmax, ymin = ymin, ymax = ymax), fill = "white")
  )
}

# Hogares clasificados en pobreza extrema: aciertos y errores
fig_clasificados <- function(aciertos = 45, errores = 95) {
  bloque_casas <- function(n, x0, columnas, color) {
    i <- seq_len(n) - 1
    data.frame(x = x0 + (i %% columnas) * 0.47, y = 3.35 - (i %/% columnas) * 0.47, color = color)
  }
  lienzo(5) +
    casas_dibujo(bloque_casas(aciertos, 0.35, 6, magenta)) +
    casas_dibujo(bloque_casas(errores, 3.85, 13, gris)) +
    rotulo_color(0.12, 4.65, paste(aciertos, "hogares"), magenta, h = 0, tam = 3.4) +
    rotulo_color(0.12, 4.25, "en pobreza extrema", magenta, h = 0) +
    rotulo_color(3.62, 4.65, paste(errores, "hogares"), "#6B6266", h = 0, tam = 3.4) +
    rotulo_color(3.62, 4.25, "que no están en pobreza extrema", "#6B6266", h = 0)
}

# Capítulo 1: medición, errores de una encuesta y causalidad --------------

# Respuestas repetidas de una misma persona a tres preguntas sobre su ingreso
fig_medicion <- function(real = 1800) {
  d <- rbind(
    data.frame(pregunta = "Confiable y válida", y = 3,
               x = c(1780, 1800, 1815, 1795, 1825, 1790, 1810, 1770)),
    data.frame(pregunta = "Confiable, pero no válida", y = 2,
               x = c(1290, 1310, 1300, 1325, 1285, 1305, 1315, 1275)),
    data.frame(pregunta = "Poco confiable", y = 1,
               x = c(1180, 2450, 1520, 2120, 1390, 2280, 1950, 1660))
  )
  d$altura <- d$y + rep(c(-0.13, 0.13, 0, -0.06, 0.07, 0.17, -0.17, 0.02), 3)
  filas <- c("\u201cAproximadamente,\n\u00bfcuánto suele ganar?\u201d", "\u201c\u00bfCuánto gana en su\ntrabajo principal?\u201d",
             "\u201c\u00bfCuánto ganó el mes pasado\nen todos sus trabajos?\u201d")
  rotulos <- unique(d[c("pregunta", "y")])
  ggplot(d, aes(x, altura)) +
    geom_vline(xintercept = real, colour = tinta, linewidth = 0.6) +
    geom_point(colour = magenta, alpha = 0.7, size = 2.6) +
    geom_text(data = rotulos, aes(x = 1050, y = y + 0.38, label = pregunta), hjust = 0,
              fontface = "bold", size = 2.9) +
    scale_y_continuous(breaks = 1:3, labels = filas, limits = c(0.7, 3.5)) +
    scale_x_continuous(limits = c(1050, 2500), breaks = c(1200, 1500, 1800, 2100, 2400)) +
    labs(x = "Ingreso declarado (soles)", y = NULL) +
    theme(panel.grid.major.y = element_blank())
}

# Etapas de una encuesta telefónica: en cada una queda menos gente
fig_errores_encuesta <- function() {
  n <- 20
  x <- 0.42 + 0.482 * (seq_len(n) - 1)
  mayor <- seq_len(n) %in% c(3, 6, 9, 12, 15, 18, 20)
  lista <- !seq_len(n) %in% c(3, 5, 9, 12, 18)
  elegida <- lista & !seq_len(n) %in% c(2, 8, 11, 16)
  responde <- elegida & !seq_len(n) %in% c(4, 15, 20)
  etapas <- list(rep(TRUE, n), lista, elegida, responde)
  titulos <- c("Población del distrito", "Personas en la lista de teléfonos",
               "Personas elegidas al azar", "Personas que responden")
  notas <- c("", "Error de cobertura: 5 personas no están en la lista",
             "Error muestral: solo se elige a una parte",
             "No respuesta: 3 personas no contestan")
  p <- lienzo(6.6)
  for (i in seq_along(etapas)) {
    y <- 5.62 - (i - 1) * 1.62
    d <- data.frame(x = x, y = y, tipo = seq_len(n), mayor = mayor,
                    color = ifelse(mayor, ocre, azul))[etapas[[i]], ]
    p <- p + rotulo(0.15, y + 0.62, titulos[i], h = 0, negrita = TRUE) +
      rotulo_color(9.85, y + 0.62, notas[i], magenta, h = 1, tam = 2.6) +
      dibujar_personas(d, 0.8)
  }
  p + rotulo(0.15, 0.12, "En ocre, personas mayores de 60 años", h = 0, tam = 2.6)
}

# Formación de los grupos por decisión propia y al azar
fig_asignacion <- function() {
  grupo <- function(x0, y0, titulo, lectores) {
    d <- expand.grid(x = x0 + 0.42 + 0.72 * 0:5, y = y0 + c(1.05, 0.38))
    d$color <- ifelse(seq_len(12) <= lectores, ocre, color_contexto)
    d$tipo <- seq_len(12)
    list(annotate("rect", xmin = x0, xmax = x0 + 4.45, ymin = y0, ymax = y0 + 1.95, fill = "#F4F1F2"),
         rotulo(x0 + 0.15, y0 + 1.68, titulo, h = 0, negrita = TRUE, tam = 2.7),
         rotulo(x0 + 4.3, y0 + 1.68, paste(lectores, "leen a diario"), h = 1, tam = 2.6),
         dibujar_personas(d, 0.95))
  }
  lienzo(6.2) +
    rotulo(0.3, 5.9, "Inscripción voluntaria", h = 0, negrita = TRUE, tam = 3.3) +
    grupo(0.3, 3.65, "Con tutorías", 9) + grupo(5.2, 3.65, "Sin tutorías", 3) +
    rotulo(0.3, 2.85, "Asignación al azar", h = 0, negrita = TRUE, tam = 3.3) +
    grupo(0.3, 0.6, "Con tutorías", 7) + grupo(5.2, 0.6, "Sin tutorías", 5)
}

# Capítulo 3: unión de tablas ---------------------------------------------

fig_left_join <- function() {
  a <- data.frame(persona = 1:5, distrito = c("Ate", "Comas", "Ate", "Lince", "Rímac"))
  b <- data.frame(distrito = c("Ate", "Comas", "Lince"), zona = c("Este", "Norte", "Centro"))
  junto <- cbind(a, zona = c("Este", "Norte", "Este", "Centro", NA))
  tonos <- c(Ate = "#F1D3DE", Comas = "#D5DAFA", Lince = "#F5E3C4", "Rímac" = "white")
  de <- function(d, columnas) matrix(tonos[d$distrito], nrow(d), columnas)
  lienzo(4.6) +
    rotulo(c(1.1, 4.35, 8.2), 4.3, c("Primera tabla", "Segunda tabla", "Resultado"), negrita = TRUE) +
    dibujar_tabla(a, 0.05, 3.95, c(1.05, 1.05), de(a, 2)) +
    rotulo(2.62, 2.45, "+", negrita = TRUE, tam = 4.5) +
    dibujar_tabla(b, 3.25, 3.45, c(1.1, 1.1), de(b, 2)) +
    flecha(5.75, 2.45, 6.45, 2.45) +
    dibujar_tabla(junto, 6.7, 3.95, c(1.05, 1.05, 1.05), de(junto, 3)) +
    rotulo(8.25, 0.55, "Rímac no está en la segunda tabla", tam = 2.6)
}

# Capítulo 8: predicción --------------------------------------------------

# Franjas de confianza y de predicción según la distancia al metro
fig_prediccion <- function(datos, modelo) {
  x <- data.frame(dist_to_mrt_m = seq(50, 4500, 25), n_convenience = 5, house_age_years = "0 to 15")
  ic <- cbind(x, predict(modelo, x, interval = "confidence"))
  ip <- cbind(x, predict(modelo, x, interval = "prediction"))
  nuevos <- subset(datos, house_age_years == "0 to 15" & dist_to_mrt_m <= 4500)
  caso <- subset(ic, dist_to_mrt_m == 500)
  limites <- subset(ip, dist_to_mrt_m == 500)
  ggplot(ic, aes(dist_to_mrt_m)) +
    geom_ribbon(data = ip, aes(ymin = lwr, ymax = upr), fill = azul, alpha = 0.18) +
    geom_ribbon(aes(ymin = lwr, ymax = upr), fill = azul, alpha = 0.55) +
    geom_point(data = nuevos, aes(y = price_twd_msq), colour = gris, alpha = 0.5, size = 1.1) +
    geom_line(aes(y = fit), colour = tinta, linewidth = 0.6) +
    geom_segment(data = limites, aes(xend = 500, y = lwr, yend = upr), colour = magenta, linewidth = 0.7) +
    geom_point(data = caso, aes(y = fit), colour = magenta, size = 2.6) +
    annotate("text", x = 640, y = limites$upr + 2.4, hjust = 0, size = 2.9, colour = magenta,
             fontface = "bold", family = letra,
             label = sprintf("Vivienda a 500 metros: %.1f\nEntre %.1f y %.1f", caso$fit, limites$lwr, limites$upr)) +
    coord_cartesian(ylim = c(-2, 25)) +
    labs(x = "Distancia al metro (metros)", y = "Precio (10 000 TWD/m²)")
}

# Porcentaje de países de África con esperanza de vida baja y parte que
# representan entre todos los países en esa situación
fig_dos_totales <- function(datos, corte = 65) {
  d <- do.call(rbind, lapply(split(datos, datos$year), function(a) {
    bajo <- a$lifeExp < corte
    africa <- a$continent == "Africa"
    data.frame(year = a$year[1], valor = 100 * c(mean(bajo[africa]), sum(bajo & africa) / sum(bajo)),
               medida = c("propio", "parte"))
  }))
  textos <- data.frame(
    x = c(1953, 1976), y = c(107, 45), medida = c("propio", "parte"),
    texto = c("De los países de África, porcentaje con esperanza de vida baja",
              "De los países con esperanza de vida baja,\nporcentaje que está en África"))
  inicio <- d[d$year == min(d$year), ]
  ggplot(d, aes(year, valor, colour = medida)) +
    geom_line(linewidth = 1.1) +
    geom_point(size = 2) +
    geom_text(data = textos, aes(x, y, label = texto), hjust = 0, size = 2.8, family = letra, fontface = "bold") +
    geom_text(data = inicio, aes(label = paste(formatC(valor, format = "f", digits = 1), "%")), hjust = 1, nudge_x = -1.2,
              size = 2.8, family = letra) +
    annotate("text", x = 2008.5, y = 82.7, label = "82.7 %", hjust = 0, size = 2.8, family = letra, colour = tinta) +
    scale_colour_manual(values = c(propio = azul, parte = magenta), guide = "none") +
    scale_x_continuous(breaks = seq(1952, 2007, 11), limits = c(1946, 2013)) +
    scale_y_continuous(limits = c(0, 112), breaks = seq(0, 100, 25), labels = function(v) paste(v, "%")) +
    labs(x = NULL, y = NULL)
}

# Relación entre los promedios de tres distritos y relación entre las personas
fig_grupos_personas <- function(por_distrito = 40) {
  centros <- data.frame(distrito = c("Distrito 1", "Distrito 2", "Distrito 3"), x = c(1.8, 3.2, 4.6), y = c(3.6, 5.2, 6.8))
  personas <- withr::with_seed(7, do.call(rbind, lapply(seq_len(3), function(i) {
    u <- as.numeric(scale(stats::rnorm(por_distrito)))
    e <- as.numeric(scale(stats::resid(stats::lm(stats::rnorm(por_distrito) ~ u))))
    data.frame(distrito = centros$distrito[i], x = centros$x[i] + 0.45 * u, y = centros$y[i] - 0.65 * u + 0.45 * e)
  })))
  paneles <- c("Cada punto es un distrito", "Cada punto es una persona")
  colores <- c("Distrito 1" = azul, "Distrito 2" = gris, "Distrito 3" = magenta)
  centros$panel <- paneles[1]
  personas$panel <- paneles[2]
  ggplot(centros, aes(x, y, colour = distrito)) +
    geom_smooth(aes(group = 1), method = "lm", formula = y ~ x, se = FALSE, colour = tinta, linewidth = 0.7) +
    geom_point(size = 4.5) +
    geom_text(aes(label = distrito), nudge_x = 0.25, nudge_y = -0.35, hjust = 0, size = 2.8, family = letra, fontface = "bold") +
    geom_point(data = personas, size = 1.2, alpha = 0.55) +
    geom_smooth(data = personas, method = "lm", formula = y ~ x, se = FALSE, linewidth = 1) +
    facet_wrap(~panel) +
    scale_colour_manual(values = colores, guide = "none") +
    coord_cartesian(xlim = c(0.5, 5.9), ylim = c(1, 9)) +
    labs(x = "Ingreso mensual (miles de soles)", y = "Apoyo al programa (0 a 10)")
}

# Valor de cada objeto después de ejecutar cada línea del ejemplo de las edades
fig_orden_ejecucion <- function() {
  codigo <- c("edades = c(23, 35, 41, 29)", "promedio = mean(edades)", "edades = c(23, 35, 41, 29, 62)", "promedio = mean(edades)")
  edades <- c("4 edades", "4 edades", "5 edades", "5 edades")
  promedio <- c("", "32", "32", "38")
  y <- c(3.2, 2.4, 1.6, 0.8)
  lienzo(4.5) +
    ventana(0.05, 4.45, 4.9, 4.4, "Código") +
    ventana(5.45, 4.45, 4.5, 4.4, "Entorno después de cada línea") +
    annotate("rect", xmin = 5.45, xmax = 9.95, ymin = y[3] - 0.36, ymax = y[3] + 0.36, fill = tono_rosa) +
    mono(0.25, y, codigo, v = 0.5, tam = 2.3) +
    annotate("segment", x = 5.02, xend = 5.38, y = y, yend = y, colour = gris, linewidth = 0.4,
             arrow = grid::arrow(length = grid::unit(4, "pt"), type = "closed")) +
    mono(c(6.3, 8.5), 3.72, c("edades", "promedio"), v = 0.5, h = 0.5, negrita = TRUE) +
    rotulo(6.3, y, edades, tam = 2.6) +
    annotate("text", x = 8.5, y = y, label = promedio, family = letra, size = 2.8, fontface = "bold",
             colour = c(tinta, tinta, magenta, tinta))
}

# Curva de Lorenz: porcentaje acumulado de trabajadores y de salarios
fig_lorenz <- function(datos) {
  d <- rbind(data.frame(x = 0, y = 0), data.frame(x = datos$trabajadores, y = datos$acumulado))
  puntos <- do.call(rbind, lapply(c(20, 80), function(p) d[max(which(d$x <= p)), ]))
  puntos$texto <- sprintf("El %.0f %% de los trabajadores\nrecibe el %.1f %% de los salarios", puntos$x, puntos$y)
  ggplot(d, aes(x, y)) +
    geom_ribbon(aes(ymin = y, ymax = x), fill = "#D5DAFA") +
    annotate("segment", x = 0, y = 0, xend = 100, yend = 100, colour = gris, linewidth = 0.8) +
    geom_line(colour = azul, linewidth = 1.1) +
    geom_point(data = puntos, colour = magenta, size = 2.6) +
    annotate("text", x = puntos$x + c(6, 3), y = puntos$y + c(-5, -14), label = puntos$texto, hjust = 0,
             size = 2.8, family = letra, colour = magenta, fontface = "bold", lineheight = 1) +
    annotate("text", x = 47, y = 56, label = "Todos ganan lo mismo", hjust = 1, size = 2.8, family = letra, colour = tinta) +
    scale_x_continuous(breaks = seq(0, 100, 20), labels = function(v) paste(v, "%"), limits = c(0, 140)) +
    scale_y_continuous(breaks = seq(0, 100, 20), labels = function(v) paste(v, "%")) +
    labs(x = "Trabajadores, del salario más bajo al más alto", y = "Salarios acumulados")
}

# Ingresos de dos grupos con el mismo coeficiente de Gini
fig_mismo_gini <- function(a, b) {
  d <- data.frame(hogar = factor(rep(seq_along(a), 2)), ingreso = c(a, b),
                  grupo = rep(c("Grupo A: Gini 0.4", "Grupo B: Gini 0.4"), each = length(a)))
  ggplot(d, aes(hogar, ingreso)) +
    geom_col(aes(fill = grupo), width = 0.65) +
    geom_text(aes(label = ingreso), vjust = -0.5, size = 2.8, family = letra, colour = tinta) +
    facet_wrap(~grupo) +
    scale_fill_manual(values = c(azul, magenta), guide = "none") +
    scale_y_continuous(limits = c(0, 4000)) +
    labs(x = "Hogar", y = "Ingreso mensual (soles)")
}

# Promedio de cada colegio y promedio de los estudiantes de cada tipo
fig_colegios <- function(datos) {
  d <- aggregate(matematica ~ colegio + tipo, datos, mean)
  # Los colegios con un promedio parecido se apilan para que no se tapen
  d$tramo <- round(d$matematica / 0.4) * 0.4
  d$puesto <- ave(d$tramo, d$tipo, d$tramo, FUN = seq_along)
  d$base <- as.integer(d$tipo)
  medias <- aggregate(matematica ~ tipo, datos, mean)
  medias$base <- as.integer(medias$tipo)
  ggplot(d, aes(tramo, base + 0.075 * (puesto - 1))) +
    geom_point(colour = azul, size = 1.9) +
    geom_segment(data = medias, aes(x = matematica, xend = matematica, y = base - 0.12, yend = base + 0.72),
                 colour = magenta, linewidth = 1) +
    geom_text(data = medias, aes(x = matematica, y = base + 0.8, label = paste("Promedio:", sprintf("%.1f", matematica))),
              size = 2.8, fontface = "bold", colour = magenta, family = letra) +
    scale_y_continuous(breaks = medias$base, labels = medias$tipo, limits = c(0.85, 2.85)) +
    labs(x = "Puntaje promedio del colegio en matemática", y = NULL)
}

# Valores p de varias pruebas en una línea de 0 a 1, con el nivel de
# significancia marcado y en magenta las que quedan por debajo
#   p       valores p, uno por pregunta
#   nivel   nivel de significancia
fig_varios_p <- function(p, nivel = 0.05) {
  d <- data.frame(p = p, pregunta = seq_along(p))
  d <- d[order(d$p), ]
  d$y <- rev(seq_len(nrow(d)))
  d$sig <- d$p < nivel
  ggplot(d, aes(p, y)) +
    annotate("rect", xmin = 0, xmax = nivel, ymin = 0.2, ymax = nrow(d) + 0.8, fill = magenta, alpha = 0.12) +
    geom_segment(aes(x = 0, xend = p, yend = y), colour = "#DDD6D9", linewidth = 0.4) +
    geom_point(aes(colour = sig), size = 2.3) +
    geom_text(data = d[d$sig, ], aes(label = sprintf("Pregunta %d: p = %.3f", pregunta, p)),
              hjust = 0, nudge_x = 0.045, colour = magenta, fontface = "bold", size = 3) +
    scale_colour_manual(values = c(`TRUE` = magenta, `FALSE` = azul), guide = "none") +
    scale_x_continuous(limits = c(0, 1), breaks = c(nivel, 0.25, 0.5, 0.75, 1), expand = expansion(mult = c(0, 0.02))) +
    scale_y_continuous(breaks = NULL, limits = c(0.2, nrow(d) + 0.8), expand = c(0, 0)) +
    labs(x = "Valor p", y = "Las 20 preguntas") +
    theme(panel.grid.major.y = element_blank())
}
