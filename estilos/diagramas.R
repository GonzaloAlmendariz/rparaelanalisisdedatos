# Diagramas del libro: tablas pequeñas, personas, paneles de RStudio y
# resultados de R con partes señaladas. Los carga estilos/configurar.R.
#
# Las unidades son las de lienzo(): el ancho del gráfico va de 0 a 10.

tono_azul  <- "#D5DAFA"
tono_rosa  <- "#E3B9CA"
tono_verde <- "#CBE3D5"
tono_ocre  <- "#F3DDB5"

# Tablas ------------------------------------------------------------------

# Tabla dibujada celda por celda
#   datos      data.frame que se dibuja, con los nombres como encabezado
#   x, y       esquina superior izquierda
#   anchos     ancho de cada columna
#   fondos     matriz de colores, una celda por dato (NA para blanco)
#   apagadas   filas o celdas cuyo texto va en gris, como matriz lógica
dibujar_tabla <- function(datos, x, y, anchos, fondos = NULL, apagadas = NULL,
                  encabezado = tono_azul, alto = 0.5, tam = 2.6) {
  textos <- vapply(datos, as.character, character(nrow(datos)))
  textos <- matrix(textos, nrow = nrow(datos))
  textos <- rbind(names(datos), textos)
  textos[is.na(textos)] <- "NA"
  bordes <- x + c(0, cumsum(anchos))
  d <- expand.grid(fila = seq_len(nrow(textos)), col = seq_len(ncol(textos)))
  d$texto <- textos[cbind(d$fila, d$col)]
  d$x0 <- bordes[d$col]
  d$x1 <- bordes[d$col + 1]
  d$y1 <- y - (d$fila - 1) * alto
  d$fondo <- ifelse(d$fila == 1, encabezado, "white")
  d$color <- tinta
  celda <- cbind(d$fila - 1, d$col)
  if (!is.null(fondos)) {
    f <- rep(NA, nrow(d))
    f[d$fila > 1] <- fondos[celda[d$fila > 1, , drop = FALSE]]
    d$fondo[!is.na(f)] <- f[!is.na(f)]
  }
  if (!is.null(apagadas)) {
    a <- rep(FALSE, nrow(d))
    a[d$fila > 1] <- apagadas[celda[d$fila > 1, , drop = FALSE]]
    d$color[a] <- "#7F7479"
  }
  list(
    geom_rect(data = d, aes(xmin = x0, xmax = x1, ymin = y1 - alto, ymax = y1),
              fill = d$fondo, colour = gris, linewidth = 0.3),
    geom_text(data = d, aes(x = (x0 + x1) / 2, y = y1 - alto / 2, label = texto),
              size = tam, colour = d$color, family = letra,
              fontface = ifelse(d$fila == 1, "bold", "plain"))
  )
}

# Matriz de fondos o de celdas apagadas, a partir de filas o columnas
por_filas <- function(valores, columnas) matrix(valores, length(valores), columnas)
por_columnas <- function(valores, filas) matrix(valores, filas, length(valores), byrow = TRUE)

# Tabla antes y después de aplicar un verbo de dplyr
fig_verbo <- function(codigo, antes, despues, anchos_antes, anchos_despues,
                      fondos_antes = NULL, fondos_despues = NULL, apagadas = NULL) {
  alto <- 0.75 + 0.5 * (nrow(antes) + 1)
  ancho_despues <- sum(anchos_despues)
  y_despues <- (alto - 0.75) / 2 + 0.25 * (nrow(despues) + 1)
  x_flecha <- c(sum(anchos_antes) + 0.25, 9.95 - ancho_despues - 0.2)
  lienzo(alto) +
    mono(5, alto - 0.25, codigo, h = 0.5, v = 0.5, tam = 2.9, negrita = TRUE) +
    dibujar_tabla(antes, 0.05, alto - 0.75, anchos_antes, fondos_antes, apagadas) +
    flecha(x_flecha[1], (alto - 0.75) / 2, x_flecha[2], (alto - 0.75) / 2) +
    dibujar_tabla(despues, 9.95 - ancho_despues, y_despues, anchos_despues, fondos_despues)
}

# Conjunto de datos con una observación y una variable señaladas
fig_observacion <- function(nombre, valores) {
  datos <- data.frame(Edad = c(19, 56, 34, 54, 53, 26), Lugar = valores,
                      horas = c(4.5, 3, 3, 1.5, 3, 2))
  names(datos)[2:3] <- c(nombre, "Horas en transporte público")
  datos <- cbind(Persona = 1:6, datos)
  lienzo(4.6) +
    dibujar_tabla(datos, 0.05, 4.05, c(1.2, 1.1, 2.7, 3.3), alto = 0.5) +
    annotate("rect", xmin = 0, xmax = 8.4, ymin = 3.05, ymax = 3.55,
             fill = azul, alpha = 0.2, colour = azul, linewidth = 0.9) +
    annotate("rect", xmin = 5.05, xmax = 8.35, ymin = 0.5, ymax = 4.1,
             fill = magenta, alpha = 0.12, colour = magenta, linewidth = 0.9) +
    rotulo(8.55, 3.3, "Observación", h = 0, negrita = TRUE) +
    rotulo(6.7, 0.24, "Variable", negrita = TRUE)
}

# Personas ----------------------------------------------------------------

# Cada persona se dibuja con pelo, piel y ropa. El color que tiene significado va
# en la ropa. Las personas de contexto van en grises.
color_contexto <- "#CFC5CA"

# Combinaciones de peinado, piel y pelo. Se asignan por orden, para que la figura
# salga siempre igual.
aspectos <- data.frame(
  peinado = c("corto", "largo", "rizado", "melena", "corto", "mono", "corto", "largo", "raya", "melena", "rizado", "largo", "raya"),
  piel    = c("#D9A27C", "#C68A62", "#8A5638", "#EBC2A0", "#A9704B", "#D9A27C", "#EBC2A0", "#A9704B", "#C68A62", "#D9A27C", "#C68A62", "#EBC2A0", "#8A5638"),
  pelo    = c("#2E1D1A", "#2E1D1A", "#241716", "#6B4128", "#241716", "#3D2620", "#6B4128", "#241716", "#2E1D1A", "#2E1D1A", "#3D2620", "#4A2C20", "#241716")
)

# Contorno suave a partir de pocos puntos. Un punto repetido conserva la esquina.
suavizar <- function(x, y, veces = 3) {
  for (i in seq_len(veces)) {
    xs <- c(x[-1], x[1]); ys <- c(y[-1], y[1])
    x <- c(rbind(0.75 * x + 0.25 * xs, 0.25 * x + 0.75 * xs))
    y <- c(rbind(0.75 * y + 0.25 * ys, 0.25 * y + 0.75 * ys))
  }
  data.frame(x, y)
}
simetrico <- function(x, y) suavizar(c(x, -rev(x)), c(y, rev(y)))
elipse <- function(x, y, rx, ry, t = seq(0, 2 * pi, length.out = 28)) {
  data.frame(x = x + rx * cos(t), y = y + ry * sin(t))
}

# Cabeza con su pelo, centrada en (0, 0). Mide 0.19 de ancho y 0.22 de alto.
# atras se dibuja antes que el cuerpo y delante, después.
pelo_de <- function(peinado) {
  casco <- function(corte) {
    arriba <- elipse(0, 0.005, 0.106, 0.122, seq(-0.1, pi + 0.1, length.out = 24))
    rbind(arriba, corte)
  }
  curva <- function(x, y) as.data.frame(stats::spline(x, y, n = 12))
  flequillo <- casco(curva(c(-0.088, -0.05, 0.03, 0.088), c(0.01, 0.052, 0.062, 0.01)))
  raya <- casco(curva(c(-0.09, -0.055, 0.02, 0.09), c(0.0, 0.035, 0.085, 0.0)))
  medio <- casco(data.frame(x = c(-0.09, -0.075, -0.04, 0, 0.04, 0.075, 0.09), y = c(-0.02, 0.03, 0.065, 0.088, 0.065, 0.03, -0.02)))
  caida <- function(abajo, ancho) simetrico(c(0.03, 0.1, ancho, ancho, ancho * 0.8, 0.03), c(0.13, 0.11, 0.02, abajo + 0.03, abajo, abajo))
  t <- seq(-0.35, pi + 0.35, length.out = 9)
  switch(peinado,
    corto  = list(atras = NULL, delante = list(flequillo)),
    raya   = list(atras = NULL, delante = list(raya)),
    largo  = list(atras = list(caida(-0.225, 0.145)), delante = list(medio)),
    melena = list(atras = list(caida(-0.12, 0.14)), delante = list(raya)),
    mono   = list(atras = list(elipse(0, 0.145, 0.052, 0.045)), delante = list(medio)),
    rizado = list(atras = lapply(t, function(a) elipse(0.095 * cos(a), 0.025 + 0.1 * sin(a), 0.045, 0.045)), delante = list(flequillo)))
}

# Partes de una persona, de atrás hacia delante. Las medidas son para escala 1 y
# el centro está en (0, 0).
partes_persona <- function(peinado, piel, pelo, ropa, sombra) {
  mover <- function(l) lapply(l, function(p) data.frame(x = p$x, y = p$y + 0.125))
  h <- pelo_de(peinado)
  hombros <- simetrico(c(0.02, 0.07, 0.155, 0.205, 0.205, 0.205, 0.205), c(-0.025, -0.025, -0.05, -0.115, -0.23, -0.23, -0.23))
  cuello <- rbind(data.frame(x = c(-0.042, -0.042), y = c(0.06, -0.025)),
                  elipse(0, -0.028, 0.062, 0.042, seq(pi, 2 * pi, length.out = 14)),
                  data.frame(x = c(0.042, 0.042), y = c(-0.025, 0.06)))
  formas <- c(mover(h$atras), list(hombros, cuello, elipse(0, 0.125, 0.093, 0.11)), mover(h$delante))
  colores <- c(rep(pelo, length(h$atras)), ropa, sombra, piel, rep(pelo, length(h$delante)))
  list(formas = formas, colores = colores)
}

# Persona de cuerpo entero. Mide 1 de alto y los pies están en y = 0.
partes_de_pie <- function(peinado, piel, pelo, ropa, sombra, pantalon) {
  k <- 0.63   # tamaño de la cabeza respecto a la del busto
  h <- pelo_de(peinado)
  # La altura llega hasta lo más alto del pelo, también en los rizos
  tope <- 1 - k * max(sapply(c(h$atras, h$delante), function(p) max(p$y)))
  mover <- function(l) lapply(l, function(p) data.frame(x = k * p$x, y = tope + k * p$y))
  espejo <- function(p) data.frame(x = -p$x, y = p$y)
  brazo <- suavizar(c(0.07, 0.112, 0.128, 0.135, 0.108, 0.1, 0.085), c(0.815, 0.8, 0.7, 0.475, 0.475, 0.64, 0.72))
  mano <- elipse(0.121, 0.465, 0.0165, 0.026)
  pierna <- suavizar(c(0.002, 0.002, 0.088, 0.088, 0.082, 0.072, 0.072, 0.026, 0.026, 0.012), c(0.5, 0.5, 0.5, 0.5, 0.3, 0.02, 0.02, 0.02, 0.02, 0.3))
  zapato <- suavizar(c(0.022, 0.022, 0.09, 0.09, 0.07, 0.024), c(0, 0, 0, 0.012, 0.035, 0.035))
  torso <- simetrico(c(0.02, 0.05, 0.098, 0.1, 0.088, 0.092, 0.092), c(0.833, 0.833, 0.808, 0.72, 0.6, 0.465, 0.465))
  cuello <- rbind(data.frame(x = c(-0.027, -0.027), y = c(0.88, 0.832)), elipse(0, 0.832, 0.038, 0.026, seq(pi, 2 * pi, length.out = 14)),
                  data.frame(x = c(0.027, 0.027), y = c(0.832, 0.88)))
  formas <- c(mover(h$atras), list(mano, espejo(mano), zapato, espejo(zapato), pierna, espejo(pierna), brazo, espejo(brazo), torso, cuello),
              mover(c(list(elipse(0, 0, 0.093, 0.11)), h$delante)))
  colores <- c(rep(pelo, length(h$atras)), piel, piel, pelo, pelo, pantalon, pantalon, ropa, ropa, ropa, sombra, piel, rep(pelo, length(h$delante)))
  list(formas = formas, colores = colores)
}

# Une las partes de todas las personas en una sola capa
capa_personas <- function(d, partes, ancho, alto) {
  n <- nrow(d)
  color <- rep_len(d$color, n)
  gris <- color %in% c(color_contexto, "#BDB2B7", "#DDD5D9")
  a <- aspectos[(if (is.null(d$tipo)) seq_len(n) - 1 else d$tipo - 1) %% nrow(aspectos) + 1, ]
  if (!is.null(d$mayor)) a$pelo[d$mayor] <- "#D5CFD1"
  oscurecer <- function(col, k) grDevices::rgb(t(grDevices::col2rgb(col) * k), maxColorValue = 255)
  puntos <- do.call(rbind, lapply(seq_len(n), function(i) {
    p <- if (gris[i]) partes(a$peinado[i], "#E9E3E6", "#B5AAAF", color_contexto, "#DCD4D8", "#BDB2B7")
         else partes(a$peinado[i], a$piel[i], a$pelo[i], color[i], oscurecer(a$piel[i], 0.88), "#4A3A44")
    do.call(rbind, lapply(seq_along(p$formas), function(j) {
      data.frame(x = d$x[i] + ancho[i] * p$formas[[j]]$x, y = d$y[i] + alto[i] * p$formas[[j]]$y,
                 grupo = 100 * i + j, relleno = p$colores[j])
    }))
  }))
  # El borde fino del mismo color suaviza el contorno en la web
  geom_polygon(data = puntos, aes(x, y, group = grupo), fill = puntos$relleno, colour = puntos$relleno,
               linewidth = 0.1, inherit.aes = FALSE)
}

# Una figura por persona. Las seleccionadas van en magenta y las demás, en gris.
#   d       data.frame con x, y (centro) y elegida o color
#           tipo (opcional): aspecto de la persona, para repetirla en otra parte
#           mayor (opcional): TRUE si tiene el pelo cano
personas <- function(d, escala = 1) {
  if (is.null(d$color)) d$color <- ifelse(d$elegida, magenta, color_contexto)
  capa_personas(d, function(peinado, piel, pelo, ropa, sombra, pantalon) partes_persona(peinado, piel, pelo, ropa, sombra),
                rep(escala, nrow(d)), rep(escala, nrow(d)))
}

# Personas de cuerpo entero, con los pies en y y la altura indicada en unidades del
# eje. ancho = 1 conserva la proporción y un valor menor las hace más delgadas.
personas_de_pie <- function(x, y, altura, color, tipo = seq_along(x), ancho = 1) {
  d <- data.frame(x = x, y = y, color = color, tipo = tipo)
  capa_personas(d, partes_de_pie, rep_len(ancho * altura, nrow(d)), rep_len(altura, nrow(d)))
}

leyenda_personas <- function(x, y) {
  list(
    personas(data.frame(x = c(x, x + 2.3), y = y, elegida = c(TRUE, FALSE)), 0.8),
    rotulo(x + 0.3, y - 0.02, "Seleccionada", h = 0),
    rotulo(x + 2.6, y - 0.02, "No seleccionada", h = 0)
  )
}

# Código y RStudio --------------------------------------------------------

# Texto con letra de ancho fijo. Cada carácter mide 0.6 del tamaño de letra.
ancho_caracter <- function(tam) 0.6 * tam * ggplot2::.pt / (ancho_texto * 72) * 10

mono <- function(x, y, texto, tam = 2.4, h = 0, v = 1, negrita = FALSE, color = tinta) {
  annotate("text", x = x, y = y, label = texto, hjust = h, vjust = v, size = tam,
           family = "mono", colour = color, lineheight = 1.15,
           fontface = if (negrita) "bold" else "plain")
}

# Panel de RStudio con su título. Con número, se antepone un círculo.
ventana <- function(x, y, ancho, alto, titulo, numero = NULL, detalle = NULL,
                    relleno = tono_azul) {
  barra <- if (is.null(detalle)) 0.5 else 0.75
  x_titulo <- x + if (is.null(numero)) 0.15 else 0.72
  piezas <- list(
    annotate("rect", xmin = x, xmax = x + ancho, ymin = y - alto, ymax = y,
             fill = "white", colour = gris, linewidth = 0.4),
    annotate("rect", xmin = x, xmax = x + ancho, ymin = y - barra, ymax = y,
             fill = relleno, colour = gris, linewidth = 0.4),
    rotulo(x_titulo, y - if (is.null(detalle)) 0.25 else 0.24, titulo, h = 0,
           negrita = TRUE, tam = 2.7)
  )
  if (!is.null(detalle)) piezas <- c(piezas, list(rotulo(x_titulo, y - 0.53, detalle, h = 0, tam = 2.3)))
  if (!is.null(numero)) {
    piezas <- c(piezas, list(
      annotate("point", x = x + 0.36, y = y - barra / 2, size = 5.4, colour = magenta),
      annotate("text", x = x + 0.36, y = y - barra / 2, label = numero, size = 2.9,
               colour = "white", family = letra, fontface = "bold")))
  }
  piezas
}

# Botón de una barra de herramientas
boton <- function(x, y, texto, ancho, resaltado = FALSE) {
  list(
    annotate("rect", xmin = x, xmax = x + ancho, ymin = y - 0.19, ymax = y + 0.19,
             fill = if (resaltado) tono_rosa else "#F4F1F2",
             colour = if (resaltado) magenta else NA, linewidth = 0.7),
    rotulo(x + ancho / 2, y, texto, tam = 2.4, negrita = resaltado)
  )
}

# Bloque de código dentro de un documento Quarto
bloque <- function(x, y, ancho, lineas, resultado = NULL, run = FALSE) {
  n <- length(lineas)
  alto <- 0.215 * (n + 2) + 0.2
  piezas <- list(
    annotate("rect", xmin = x, xmax = x + ancho, ymin = y - alto, ymax = y, fill = "#F6F2F0"),
    mono(x + 0.12, y - 0.1, paste(c("```{r}", lineas, "```"), collapse = "\n")),
    annotate("polygon", x = x + ancho - c(0.32, 0.32, 0.12), y = y - c(0.12, 0.34, 0.23),
             fill = if (run) magenta else verde)
  )
  if (!is.null(resultado)) {
    piezas <- c(piezas, list(mono(x + 0.12, y - alto - 0.1, resultado)))
  }
  piezas
}

# Panel Environment con los objetos que se le pasan
#   datos, valores   listas con nombre: la primera va en Data y la otra en Values
fig_entorno <- function(datos = list(), valores = list(), detalle = character(), ancho = 74) {
  describir <- function(x) {
    if (is.data.frame(x)) return(sprintf("%d obs. of %d variables", nrow(x), ncol(x)))
    if (is.list(x)) return(paste("List of", length(x)))
    trimws(utils::capture.output(utils::str(x, give.attr = FALSE))[1])
  }
  filas <- function(objetos) {
    if (length(objetos) == 0) return(NULL)
    data.frame(nombre = names(objetos), valor = vapply(objetos, describir, ""), titulo = FALSE)
  }
  seccion <- function(nombre) data.frame(nombre = nombre, valor = "", titulo = TRUE)
  d <- rbind(
    if (length(datos)) seccion("Data"), filas(datos),
    if (length(detalle)) data.frame(nombre = "", valor = detalle, titulo = FALSE),
    if (length(valores)) seccion("Values"), filas(valores)
  )
  corte <- ancho - 24
  largo <- nchar(d$valor) > corte
  d$valor[largo] <- paste0(substr(d$valor[largo], 1, corte - 3), "...")
  alto <- 0.75 + 0.4 * nrow(d)
  d$y <- alto - 0.8 - 0.4 * (seq_len(nrow(d)) - 1)
  secciones <- subset(d, titulo)
  objetos <- subset(d, !titulo)
  lienzo(alto) +
    ventana(0.05, alto - 0.03, 9.9, alto - 0.08, "Entorno (Environment)") +
    geom_rect(data = secciones, aes(xmin = 0.07, xmax = 9.93, ymin = y - 0.18, ymax = y + 0.18),
              fill = "#F4F1F2") +
    geom_text(data = secciones, aes(x = 0.2, y = y, label = nombre), hjust = 0, size = 2.5,
              fontface = "bold") +
    geom_text(data = objetos, aes(x = 0.35, y = y, label = nombre), hjust = 0, size = 2.4,
              family = "mono") +
    geom_text(data = objetos, aes(x = 3.4, y = y, label = valor), hjust = 0, size = 2.4,
              family = "mono")
}

# Opciones de un menú, una debajo de otra, con la elegida señalada
#   traduccion   nombre en español de la opción elegida
opciones_menu <- function(x, y, ancho, opciones, elegida, traduccion = "") {
  y <- y - 0.42 * seq_along(opciones) + 0.21
  i <- which(opciones == elegida)
  list(
    annotate("rect", xmin = x, xmax = x + ancho, ymin = y[i] - 0.2, ymax = y[i] + 0.2,
             fill = tono_rosa, colour = magenta, linewidth = 0.7),
    rotulo(x + 0.15, y, opciones, h = 0, tam = 2.5),
    rotulo(x + ancho - 0.15, y[i], traduccion, h = 1, negrita = TRUE, tam = 2.5)
  )
}

# Panel Files con un menú abierto
#   boton_activo   "New Blank File", "More" o NULL
#   opciones       opciones del menú y elegida, la que se señala
#   traduccion     nombre en español de la opción elegida
fig_files <- function(boton_activo = NULL, opciones = NULL, elegida = NULL, traduccion = NULL) {
  botones <- c("New Folder", "New Blank File", "Delete", "Rename", "More")
  anchos <- c(1.5, 1.9, 1.1, 1.2, 0.9)
  inicio <- 0.2 + cumsum(c(0, anchos[-5] + 0.12))
  alto <- max(2.8, 1.1 + 0.4 * length(opciones) + 0.15)
  p <- lienzo(alto) +
    ventana(0.05, alto - 0.03, 9.9, alto - 0.08, "Archivos (Files)")
  for (i in seq_along(botones)) {
    p <- p + boton(inicio[i], alto - 0.8, botones[i], anchos[i], identical(botones[i], boton_activo))
  }
  p <- p + rotulo(0.3, alto - 1.3, "Documentos / MiProyectoR", h = 0, tam = 2.5, negrita = TRUE)
  archivos <- c("datos", "MiProyectoR.Rproj", "analisis.qmd")
  if (length(opciones) == 0) {
    p <- p + rotulo(0.3, alto - 1.3 - 0.36 * seq_along(archivos), archivos, h = 0, tam = 2.5)
  }
  if (length(opciones)) {
    x <- min(inicio[match(boton_activo, botones)], 9.9 - 3.4)
    y <- alto - 1.05 - 0.4 * seq_along(opciones) + 0.2
    p <- p +
      annotate("rect", xmin = x, xmax = x + 3.3, ymin = min(y) - 0.22, ymax = max(y) + 0.22,
               fill = "white", colour = gris, linewidth = 0.4) +
      annotate("rect", xmin = x, xmax = x + 3.3, ymin = y[opciones == elegida] - 0.2,
               ymax = y[opciones == elegida] + 0.2, fill = tono_rosa, colour = magenta, linewidth = 0.7) +
      rotulo(x + 0.15, y, opciones, h = 0, tam = 2.5)
    if (length(traduccion)) {
      # La traducción va al lado del menú que tiene espacio
      lado <- if (x + 3.3 < 7) list(x + 3.3, 1, 0) else list(x, -1, 1)
      altura <- y[opciones == elegida]
      p <- p + guia(lado[[1]] + 0.08 * lado[[2]], altura, lado[[1]] + 0.4 * lado[[2]], altura) +
        rotulo(lado[[1]] + 0.5 * lado[[2]], altura, traduccion, h = lado[[3]], negrita = TRUE, tam = 2.6)
    }
  }
  p
}

# Resultado de R con partes señaladas
#   lineas   texto del resultado, una línea por elemento
#   marcas   data.frame con fila, texto (lo que se señala) y color
#   notas    data.frame con fila, columna y texto
fig_salida <- function(lineas, marcas, notas = NULL, tam = 2.6) {
  paso <- 0.36
  alto <- paso * length(lineas) + 0.2
  ancho <- ancho_caracter(tam)
  y <- alto - 0.1 - paso * (seq_along(lineas) - 0.5)
  posicion <- mapply(function(fila, texto) regexpr(texto, lineas[fila], fixed = TRUE)[1],
                     marcas$fila, marcas$texto)
  marcas$x0 <- 0.15 + (posicion - 1.4) * ancho
  marcas$x1 <- 0.15 + (posicion - 0.6 + nchar(marcas$texto)) * ancho
  marcas$y <- y[marcas$fila]
  p <- lienzo(alto) +
    annotate("rect", xmin = 0, xmax = 10, ymin = 0, ymax = alto, fill = "#F9F7F6") +
    geom_rect(data = marcas, aes(xmin = x0, xmax = x1, ymin = y - 0.17, ymax = y + 0.17),
              fill = marcas$color, alpha = 0.22, colour = marcas$color, linewidth = 0.6) +
    # Se dibuja carácter por carácter para que las columnas queden alineadas
    geom_text(data = caracteres(lineas, y, ancho), aes(x, y, label = letra_i), size = tam,
              family = "mono")
  if (!is.null(notas)) {
    p <- p + geom_text(data = notas, aes(x = 0.15 + columna * ancho, y = y[fila], label = texto),
                       hjust = 0, size = 2.7, fontface = "bold")
  }
  p
}

caracteres <- function(lineas, y, ancho) {
  partes <- strsplit(lineas, "")
  d <- data.frame(letra_i = unlist(partes), x = 0.15 + (sequence(lengths(partes)) - 0.5) * ancho,
                  y = rep(y, lengths(partes)))
  d[d$letra_i != " ", ]
}

# Resultado de R arriba y su interpretación en un gráfico debajo
#   tabla   lo que devuelve fig_salida()
#   lineas  cantidad de líneas del resultado, para calcular su altura
con_interpretacion <- function(tabla, grafico, lineas) {
  alto <- (0.36 * lineas + 0.2) / 10 * ancho_texto
  patchwork::wrap_plots(patchwork::wrap_elements(full = tabla), grafico, ncol = 1) +
    patchwork::plot_layout(heights = grid::unit(c(alto, 1), c("in", "null")))
}
