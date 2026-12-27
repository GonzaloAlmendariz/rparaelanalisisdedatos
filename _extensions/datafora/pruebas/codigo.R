# Ejecuta el código en R que muestra cada simulación y avisa si alguno falla.
# Uso, desde la carpeta del libro: Rscript _extensions/datafora/pruebas/codigo.R
# Necesita Node.js, R en UTF-8 y los paquetes jsonlite y tidyverse. Sin plotly se omite el plano de regresión.

ejemplos = jsonlite::fromJSON(paste(
  system2("node", "_extensions/datafora/pruebas/codigo.js", stdout = TRUE), collapse = ""))
if (!requireNamespace("plotly", quietly = TRUE)) {
  ejemplos = ejemplos[!grepl("library(plotly)", ejemplos$codigo, fixed = TRUE), ]
}

pdf(NULL)
fallas = character()
for (i in seq_len(nrow(ejemplos))) {
  # Cada fragmento se ejecuta por separado, sin los objetos de los anteriores
  resultado = try(suppressMessages(suppressWarnings(capture.output(
    source(textConnection(ejemplos$codigo[i]), local = new.env(), print.eval = TRUE)))), silent = TRUE)
  if (inherits(resultado, "try-error")) fallas = c(fallas, paste(ejemplos$id[i], resultado))
}

if (length(fallas) > 0) stop(length(fallas), " fragmentos fallan:\n", paste(fallas, collapse = "\n"))
cat(nrow(ejemplos), "fragmentos de código se ejecutan sin errores\n")
