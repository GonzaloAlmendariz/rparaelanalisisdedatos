# Estilo de los gráficos del libro
# Uso: source("estilos/tema_libro.R") después de cargar ggplot2 o tidyverse.

library(ggplot2)

# Colores -----------------------------------------------------------------
# Salen de las ilustraciones de Flor y de la portada.
magenta  <- "#A0134F"  # el dato que se destaca
azul     <- "#7486EE"  # segundo grupo o referencia
ocre     <- "#B87A14"  # tercer grupo
verde    <- "#4FA070"  # cuarto grupo
petroleo <- "#0B5E90"  # quinto grupo
gris     <- "#958B90"  # datos de contexto
suave    <- "#ECE7E9"  # cuadrícula
tinta    <- "#331723"  # textos y líneas de referencia

colores_libro <- c(magenta, azul, ocre, verde, petroleo)

# Tema --------------------------------------------------------------------
tema_libro <- function(base_size = 9.5,
                       base_family = getOption("libro.letra", "")) {
  theme_minimal(base_size = base_size, base_family = base_family) +
    theme(
      text                  = element_text(colour = tinta),
      axis.text             = element_text(colour = tinta, size = rel(0.85)),
      # Aire entre los números de cada eje y su título
      axis.title.x          = element_text(margin = margin(t = 7)),
      axis.title.x.top      = element_text(margin = margin(b = 7)),
      axis.title.y          = element_text(margin = margin(r = 7), angle = 90),
      plot.title            = element_text(face = "bold", size = rel(1.1)),
      plot.title.position   = "plot",
      plot.caption          = element_text(size = rel(0.75), hjust = 0),
      plot.caption.position = "plot",
      panel.grid.minor      = element_blank(),
      panel.grid.major      = element_line(colour = suave, linewidth = 0.35),
      panel.spacing         = unit(10, "pt"),
      strip.text            = element_text(face = "bold", hjust = 0),
      legend.position       = "top",
      legend.justification  = "center",
      legend.key.spacing.x  = unit(12, "pt"),
      legend.title          = element_text(margin = margin(r = 14)),
      legend.key.size       = unit(11, "pt")
    )
}

# Valores por defecto de todos los gráficos -------------------------------
theme_set(tema_libro())
options(
  ggplot2.discrete.colour = colores_libro,
  ggplot2.discrete.fill   = colores_libro
)

# Colores de los gráficos de R base, como plot(modelo)
palette(c(tinta, magenta, azul, ocre, verde, petroleo, gris))
