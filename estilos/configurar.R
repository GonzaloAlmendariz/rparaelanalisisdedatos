# Configuración común de los capítulos con gráficos.
# Cada capítulo la carga al inicio con un bloque que no se muestra al lector.

source("estilos/tema_libro.R")

# Figuras -----------------------------------------------------------------
# El ancho es el de la caja de texto del PDF (12.9 cm). Así las letras del
# gráfico salen impresas a su tamaño real. Si cambia el tamaño del libro,
# basta con cambiar este valor.
ancho_texto <- 5.1  # pulgadas

knitr::opts_chunk$set(
  fig.width = ancho_texto,
  fig.asp   = 0.56,
  fig.align = "center",
  out.width = "100%"
)

if (knitr::is_latex_output()) {
  # cairo_pdf incrusta las letras y conserva símbolos como Δ, ≈ o μ
  knitr::opts_chunk$set(dev = "cairo_pdf", fig.pos = "!htbp")
} else {
  knitr::opts_chunk$set(dev = "png", dpi = 220)
}

# Letra de los gráficos: Inter si está instalada, o la del sistema.
letra <- ""
if (requireNamespace("systemfonts", quietly = TRUE) &&
    "Inter" %in% systemfonts::system_fonts()$family) {
  letra <- "Inter"
}
options(libro.letra = letra)
theme_set(tema_libro())
update_geom_defaults("text", list(family = letra, colour = tinta))

# Gráficos de R base: márgenes ajustados, puntos llenos y la misma letra
knitr::knit_hooks$set(r_base = function(before, options, envir) {
  if (before) {
    par(mar = c(4.6, 3.8, 2, 2.2), mgp = c(2.4, 0.6, 0), tcl = -0.25, las = 1,
        pch = 16, bty = "l", family = letra, cex = 0.8,
        cex.lab = 1, cex.axis = 0.9, cex.main = 1, cex.sub = 0.9,
        fg = gris, col = adjustcolor(tinta, 0.7), col.sub = tinta,
        col.lab = tinta, col.main = tinta, col.axis = tinta)
  }
})

# dlookr activa showtext, que reduce las letras de todos los gráficos
# siguientes. Se desactiva apenas se carga el paquete.
setHook(packageEvent("dlookr", "attach"), function(...) {
  if (requireNamespace("showtext", quietly = TRUE)) showtext::showtext_auto(FALSE)
})

# Piezas para las figuras conceptuales ------------------------------------

# Curva de densidad con áreas sombreadas. La altura máxima se lleva a 1 para
# ubicar los rótulos con facilidad, por eso el eje vertical no se muestra.
#   f      función de densidad
#   lim    rango del eje horizontal
#   areas  lista de c(desde, hasta), con nombres iguales al color
curva <- function(f, lim, areas = list(), alto = 1.12) {
  x <- seq(lim[1], lim[2], length.out = 1201)
  tope <- max(f(x))
  p <- ggplot(data.frame(x = x, y = f(x) / tope), aes(x, y))
  for (i in seq_along(areas)) {
    desde <- max(areas[[i]][1], lim[1])
    hasta <- min(areas[[i]][2], lim[2])
    xs <- seq(desde, hasta, length.out = 400)
    p <- p + geom_area(data = data.frame(x = xs, y = f(xs) / tope),
                       fill = names(areas)[i], alpha = 0.45)
  }
  p + geom_line(colour = tinta, linewidth = 0.7) + sin_eje_y(alto)
}

sin_eje_y <- function(alto = 1.12) {
  list(
    scale_y_continuous(limits = c(0, alto), expand = c(0, 0)),
    labs(y = NULL),
    theme(axis.text.y = element_blank(),
          panel.grid.major.y = element_blank())
  )
}

# Línea vertical desde la base hasta una altura dada
marca <- function(x, alto = 1, color = tinta, tipo = "solid", grosor = 0.7) {
  annotate("segment", x = x, xend = x, y = 0, yend = alto,
           colour = color, linetype = tipo, linewidth = grosor)
}

# Rótulo dentro del gráfico
rotulo <- function(x, y, texto, h = 0.5, v = 0.5, negrita = FALSE,
                   formula = FALSE, tam = 2.9) {
  annotate("text", x = x, y = y, label = texto, hjust = h, vjust = v,
           family = letra, colour = tinta, size = tam, lineheight = 1,
           fontface = if (negrita) "bold" else "plain", parse = formula)
}

# Línea fina que une un rótulo con el área que nombra
guia <- function(x, y, xend, yend) {
  annotate("segment", x = x, y = y, xend = xend, yend = yend,
           colour = tinta, linewidth = 0.3)
}

# Eje horizontal en desviaciones estándar
eje_sigma <- function() {
  scale_x_continuous(
    breaks = -3:3,
    labels = c("\u22123\u03c3", "\u22122\u03c3", "\u22121\u03c3", "\u03bc",
               "1\u03c3", "2\u03c3", "3\u03c3")
  )
}

# Intervalo de confianza alrededor de un valor estimado
#   f        densidad de la distribución muestral
#   centro   valor estimado
#   ic       límites del intervalo
#   nombre   rótulo del valor estimado, en formato plotmath
fig_intervalo <- function(f, centro, ic, ee, nombre, digitos, eje_x) {
  lim <- centro + c(-1, 1) * 4.2 * ee
  num <- function(v) formatC(v, format = "f", digits = digitos)
  curva(f, lim, list("#7486EE" = ic), alto = 1.18) +
    marca(centro, 1.04) +
    marca(ic[1], 0.42, tipo = "22") +
    marca(ic[2], 0.42, tipo = "22") +
    rotulo(centro, 1.11, nombre, formula = TRUE, tam = 3.2) +
    rotulo(ic[1] - 0.12 * ee, 0.38, paste0("Límite inferior\n", num(ic[1])), h = 1) +
    rotulo(ic[2] + 0.12 * ee, 0.38, paste0("Límite superior\n", num(ic[2])), h = 0) +
    # El fondo del rótulo tapa la línea central
    annotate("label", x = centro, y = 0.3, label = "95 %", fill = "#C1C8F8",
             colour = tinta, family = letra, fontface = "bold", size = 3.4,
             linewidth = 0) +
    labs(x = eje_x)
}

# Distribución nula con las zonas de rechazo de una prueba bilateral
#   nula, observado   valores que se marcan, con sus rótulos en plotmath
fig_nula <- function(f, nula, observado, critico, ee,
                     nombre_nula, nombre_obs, digitos, eje_x) {
  lim <- c(min(nula - 4.2 * ee, observado - ee), max(nula + 4.2 * ee, observado + 1.6 * ee))
  # Espacio a la izquierda para el rótulo cuando el eje es muy largo
  if (diff(lim) > 11 * ee) lim[1] <- lim[1] - 0.12 * diff(lim)
  # Si el valor observado queda junto al límite inferior, el rótulo del
  # rechazo pasa a su izquierda para que la línea no lo cruce
  x_rechazo <- critico[1]
  if (observado < critico[1] && observado > critico[1] - 2 * ee) {
    x_rechazo <- observado
    lim[1] <- min(lim[1], observado - 2.4 * ee)
  }
  lado <- if (observado < nula) 1 else -1
  num <- function(v) formatC(v, format = "f", digits = digitos)
  curva(f, lim, list("#A0134F" = c(-Inf, critico[1]),
                     "#A0134F" = c(critico[2], Inf)), alto = 1.2) +
    marca(nula, 1.04) +
    marca(observado, 1.04, azul, grosor = 1.1) +
    marca(critico[1], 0.42, tipo = "22") +
    marca(critico[2], 0.42, tipo = "22") +
    # El rótulo de la nula va al lado opuesto del valor observado
    rotulo(nula + 0.1 * lado * ee, 1.11, nombre_nula, h = (1 - lado) / 2, 
           formula = TRUE, tam = 3.2) +
    rotulo(observado + 0.1 * ee, 1.11, nombre_obs, h = 0, formula = TRUE, tam = 3.2) +
    rotulo(x_rechazo - 0.12 * ee, 0.36,
           paste0("Rechazo:\nmenos de ", num(critico[1])), h = 1) +
    rotulo(critico[2] + 0.12 * ee, 0.36,
           paste0("Rechazo:\nmás de ", num(critico[2])), h = 0) +
    labs(x = eje_x)
}

# Error tipo I, error tipo II y poder en una prueba unilateral a la derecha
#   casos   una fila por panel: panel, h0, h1 y ee (error estándar)
fig_errores <- function(casos, alfa = 0.05, lim = c(0.36, 0.98), con_poder = TRUE) {
  casos$critico <- qnorm(1 - alfa, casos$h0, casos$ee)
  casos$pico <- dnorm(0, 0, casos$ee)
  casos$poder <- 1 - pnorm(casos$critico, casos$h1, casos$ee)
  if (nrow(casos) > 1) {
    casos$panel <- sprintf("%s: el poder es %.0f %%", casos$panel, 100 * casos$poder)
  }
  casos$panel <- factor(casos$panel, levels = casos$panel)
  datos <- do.call(rbind, lapply(seq_len(nrow(casos)), function(i) {
    x <- sort(c(seq(lim[1], lim[2], length.out = 1200), rep(casos$critico[i], 2)))
    data.frame(casos[i, ], x = x, y0 = dnorm(x, casos$h0[i], casos$ee[i]),
               y1 = dnorm(x, casos$h1[i], casos$ee[i]), row.names = NULL)
  }))
  tope <- max(datos$y0)
  zonas <- c("Error tipo I (\u03b1)", "Error tipo II (\u03b2)", "Poder (1 \u2212 \u03b2)")
  p <- ggplot(datos, aes(x))
  if (con_poder) {
    p <- p + geom_area(data = subset(datos, x >= critico),
                       aes(y = y1, fill = zonas[3]), alpha = 0.35)
  }
  p +
    geom_area(data = subset(datos, x <= critico), aes(y = y1, fill = zonas[2]), alpha = 0.6) +
    geom_area(data = subset(datos, x >= critico), aes(y = y0, fill = zonas[1]), alpha = 0.85) +
    geom_line(aes(y = y0), colour = azul, linewidth = 0.8) +
    geom_line(aes(y = y1), colour = verde, linewidth = 0.8) +
    geom_segment(aes(x = critico, xend = critico, y = 0, yend = pico), data = casos,
                 colour = tinta, linewidth = 0.4) +
    geom_text(aes(x = h0, y = pico + tope * 0.09, label = "H[0]"), data = casos,
              parse = TRUE, size = 3.2) +
    geom_text(aes(x = h1, y = pico + tope * 0.09, label = "H[1]"), data = casos,
              parse = TRUE, size = 3.2) +
    scale_fill_manual(values = setNames(c(magenta, ocre, verde), zonas),
                      breaks = zonas[seq_len(2 + con_poder)]) +
    scale_x_continuous(limits = lim, breaks = seq(0.4, 0.9, 0.1), labels = function(v) paste0(100 * v, " %")) +
    sin_eje_y(tope * 1.18) +
    labs(x = "Proporción estimada en la encuesta", fill = NULL) +
    if (nrow(casos) > 1) facet_wrap(~panel, ncol = 1)
}

# Familia de curvas con distintos grados de libertad, de menor a mayor
#   funciones   lista de densidades, con nombres para la leyenda
fig_familia <- function(funciones, lim, alto, eje_x, leyenda = "Grados de libertad") {
  tonos <- c("#DDA3BA", "#C4608A", "#A0134F", "#4A0A27")
  x <- seq(lim[1], lim[2], length.out = 1201)
  datos <- do.call(rbind, lapply(names(funciones), function(n) {
    data.frame(x = x, y = funciones[[n]](x), curva = n)
  }))
  datos$curva <- factor(datos$curva, levels = names(funciones))
  ggplot(datos[is.finite(datos$y), ], aes(x, y, colour = curva)) +
    geom_line(linewidth = 0.8) +
    coord_cartesian(ylim = c(0, alto), xlim = lim, expand = FALSE) +
    scale_colour_manual(values = tail(tonos, length(funciones))) +
    labs(x = eje_x, y = "Densidad", colour = leyenda)
}

# Diagramas ---------------------------------------------------------------

# Lienzo sin ejes. Las unidades son décimas del ancho del gráfico: el eje
# horizontal va de 0 a 10 y el vertical, de 0 a la altura indicada. 'abajo'
# agrega espacio debajo del 0, para los textos del borde inferior.
lienzo <- function(alto, abajo = 0) {
  ggplot() +
    coord_fixed(xlim = c(0, 10), ylim = c(-abajo, alto), expand = FALSE, clip = "off") +
    theme_void(base_family = letra)
}

# Caja con un título y un detalle opcional, ubicada por su centro
caja <- function(x, y, ancho, alto, titulo = "", detalle = NULL,
                 relleno = "#D5DAFA", borde = NA) {
  c(list(annotate("rect", xmin = x - ancho / 2, xmax = x + ancho / 2,
                  ymin = y - alto / 2, ymax = y + alto / 2,
                  fill = relleno, colour = borde, linewidth = 0.4),
         rotulo(x, if (is.null(detalle)) y else y + 0.2, titulo, negrita = TRUE)),
    if (!is.null(detalle)) list(rotulo(x, y - 0.2, detalle, tam = 2.6)))
}

flecha <- function(x, y, xend, yend, color = tinta) {
  annotate("segment", x = x, y = y, xend = xend, yend = yend, colour = color,
           linewidth = 0.5, arrow = grid::arrow(length = grid::unit(5, "pt"), type = "closed"))
}

# Diagramas de tablas, personas, RStudio y resultados de R
source("estilos/diagramas.R")

# Tablas para los data.frames y tibbles que devuelve el código
source("estilos/resultados.R")
