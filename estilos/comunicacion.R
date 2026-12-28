# Figuras del capítulo de comunicación de resultados.
# Se carga después de configurar.R, conceptos.R, figuras.R y ampliacion.R.

# Una oración con código y el texto que produce con dos versiones de la base
fig_documento_cifras <- function() {
  documento <- function(x, titulo, casos, porcentaje) {
    list(
      ventana(x, 2.35, 4.6, 1.75, titulo, relleno = tono_rosa),
      rotulo(x + 0.2, 1.45, "De las", h = 0, tam = 2.6),
      annotate("text", x = x + 0.86, y = 1.45, label = casos, hjust = 0, size = 2.6, family = letra,
               fontface = "bold", colour = magenta),
      rotulo(x + 1.45, 1.45, "personas que respondieron,", h = 0, tam = 2.6),
      rotulo(x + 0.2, 1, "el", h = 0, tam = 2.6),
      annotate("text", x = x + 0.45, y = 1, label = porcentaje, hjust = 0, size = 2.6, family = letra,
               fontface = "bold", colour = magenta),
      rotulo(x + 1.17, 1, "votaría por el Sí.", h = 0, tam = 2.6))
  }
  lienzo(4.6) + coord_fixed(xlim = c(0, 10), ylim = c(0.55, 4.6), expand = FALSE, clip = "off") +
    ventana(0.05, 4.55, 9.9, 1.5, "Documento Quarto") +
    mono(0.25, 3.82, "De las `r base` personas que respondieron,\nel `r round(porcentaje_si, 1)`% votaría por el Sí.", tam = 2.6) +
    flecha(2.35, 3, 2.35, 2.42, magenta) +
    flecha(7.65, 3, 7.65, 2.42, magenta) +
    documento(0.05, "Con la base original", "2532", "34.3%") +
    documento(5.35, "Con la base corregida", "2512", "34.1%")
}
