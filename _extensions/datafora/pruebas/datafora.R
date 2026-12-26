# Compara los cálculos de la Datáfora interactiva con los de R.
# Uso, desde la carpeta del libro: Rscript _extensions/datafora/pruebas/datafora.R
# Necesita Node.js y el paquete jsonlite.

casos = jsonlite::fromJSON(paste(
  system2("node", "_extensions/datafora/pruebas/exportar.js", stdout = TRUE), collapse = ""))

en_r = sapply(casos$r, function(codigo) eval(parse(text = codigo)), USE.NAMES = FALSE)
diferencia = abs(en_r - casos$js)
fallas = which(is.na(diferencia) | diferencia > 1e-9)

if (length(fallas) > 0) {
  print(data.frame(codigo = casos$r, r = en_r, web = casos$js)[fallas, ])
  stop(length(fallas), " de ", nrow(casos), " cálculos no coinciden con R")
}
cat(nrow(casos), "cálculos coinciden con R. Diferencia máxima:", max(diferencia), "\n")
