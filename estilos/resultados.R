# Presentación de los data.frames y tibbles que devuelve el código. En lugar
# del texto de la consola se muestra una tabla con el nombre y el tipo de cada
# columna. Lo carga estilos/configurar.R.
#
# print(datos) sigue mostrando el texto de la consola.

# Ancho de la consola: los resultados de texto caben en la página
options(width = 74, pillar.width = 74, cli.width = 74)

FILAS_MAXIMO <- 20    # Con más filas se muestran solo las primeras
FILAS_MUESTRA <- 10
TEXTO_MAXIMO <- 38    # Caracteres por celda

# Valores de una columna como texto
valores_columna <- function(x) {
  if (is.list(x)) return(rep("<lista>", length(x)))
  if (!is.numeric(x) || inherits(x, c("Date", "POSIXct", "difftime"))) {
    x <- as.character(x)
    largo <- !is.na(x) & nchar(x) > TEXTO_MAXIMO
    x[largo] <- paste0(substr(x[largo], 1, TEXTO_MAXIMO - 3), "...")
    return(ifelse(is.na(x), "NA", x))
  }
  # Las columnas con etiquetas (haven, dlookr) se tratan como números simples
  x <- as.numeric(x)
  texto <- rep("NA", length(x))
  texto[is.nan(x)] <- "NaN"
  texto[is.infinite(x)] <- ifelse(x[is.infinite(x)] > 0, "Inf", "-Inf")
  finitos <- is.finite(x)
  minimos <- finitos & x != 0 & abs(x) < 1e-4
  texto[minimos] <- formatC(x[minimos], format = "e", digits = 2)
  normales <- finitos & !minimos
  if (any(normales)) {
    v <- x[normales]
    # Tres cifras significativas para el valor más grande y dos para el menor,
    # con la misma cantidad de decimales en toda la columna
    decimales <- 0
    if (any(abs(v - round(v)) > 1e-9)) {
      w <- abs(v[v != 0])
      orden <- function(n) floor(log10(n))
      decimales <- max(2 - orden(max(w)), (if (max(w) < 1) 2 else 1) - orden(min(w)), 1)
      decimales <- min(decimales, 5)
      while (decimales > 1 && all(abs(v - round(v, decimales - 1)) < 1e-9)) decimales <- decimales - 1
    }
    # Si hay valores muy grandes junto a otros pequeños, cada uno lleva los suyos
    if (decimales > 0 && max(abs(v)) >= 1e5) {
      propios <- ifelse(v == 0, 0, 2 - floor(log10(pmax(abs(v), 1e-4))))
      decimales <- pmin(pmax(propios, 0), 5)
    }
    texto[normales] <- mapply(formatC, v, digits = decimales, MoreArgs = list(format = "f"))
  }
  texto
}

es_numero <- function(x) is.numeric(x) && !inherits(x, c("Date", "POSIXct"))

plural <- function(n, uno, varios) paste(n, if (n == 1) uno else varios)

# Columnas que caben en el ancho de la página, en puntos de LaTeX
columnas_que_caben <- function(textos, nombres, tipos, disponible = 352) {
  letras <- mapply(function(t, n, k) max(nchar(t), nchar(n) * 1.08, nchar(k), 2), textos, nombres, tipos)
  acumulado <- cumsum(letras * 4.05 + 11)
  max(1, sum(acumulado <= disponible))
}

knit_print_datos <- function(x, options, ...) {
  agrupado <- if (inherits(x, "grouped_df")) dplyr::group_vars(x)
  filas <- nrow(x)
  columnas <- ncol(x)
  if (columnas == 0) return(knitr::asis_output(""))
  # Los nombres de fila se muestran solo cuando identifican algo
  con_nombres <- !inherits(x, "tbl_df") && .row_names_info(x) > 0
  nombres_fila <- rownames(x)
  x <- as.data.frame(x, optional = TRUE)
  mostrar <- if (filas > FILAS_MAXIMO) FILAS_MUESTRA else filas
  tipos <- paste0("<", vapply(x, function(v) pillar::type_sum(v)[1], ""), ">")
  derecha <- vapply(x, es_numero, TRUE)
  nombres <- names(x)
  textos <- lapply(x, function(v) valores_columna(utils::head(v, mostrar)))
  if (con_nombres) {
    textos <- c(list(utils::head(nombres_fila, mostrar)), textos)
    nombres <- c("", nombres); tipos <- c("", tipos); derecha <- c(FALSE, derecha)
  }
  caben <- columnas_que_caben(textos, nombres, tipos)
  latex <- knitr::is_latex_output()

  if (filas == 1 && caben < length(nombres)) {
    largos <- lapply(x, function(v) if (is.character(v)) v else valores_columna(v))
    return(knitr::asis_output(ficha(nombres[nzchar(nombres)], unlist(largos), latex)))
  }

  nota <- if (filas > mostrar) {
    sprintf("Se muestran %d de %s y %s", mostrar, plural(filas, "fila", "filas"),
            plural(columnas, "columna", "columnas"))
  } else {
    paste(plural(filas, "fila", "filas"), "y", plural(columnas, "columna", "columnas"))
  }
  if (length(agrupado)) nota <- paste0(nota, ". Agrupado por ", paste(agrupado, collapse = ", "))
  ocultas <- nombres[-seq_len(caben)]
  if (length(ocultas) > 0) {
    lista <- if (length(ocultas) > 12) c(ocultas[1:12], "...") else ocultas
    nota <- paste0(nota, ". Otras columnas: ", paste(lista, collapse = ", "))
  }
  i <- seq_len(caben)
  celdas <- matrix(unlist(textos[i]), ncol = caben)
  knitr::asis_output(tabla_resultado(celdas, nombres[i], tipos[i], derecha[i], nota, latex))
}

escapar_latex <- function(t) {
  t <- gsub("\\", "\u0001", t, fixed = TRUE)
  t <- gsub("([#$%&_{}])", "\\\\\\1", t)
  t <- gsub("~", "\\textasciitilde{}", t, fixed = TRUE)
  t <- gsub("^", "\\textasciicircum{}", t, fixed = TRUE)
  t <- gsub("<", "\\textless{}", t, fixed = TRUE)
  t <- gsub(">", "\\textgreater{}", t, fixed = TRUE)
  t <- gsub("^-(?=[0-9I])", "\\\\ensuremath{-}", t, perl = TRUE)
  gsub("\u0001", "\\textbackslash{}", t, fixed = TRUE)
}

bloque_crudo <- function(texto, latex) {
  if (latex) return(paste0("\n\n```{=latex}\n", texto, "\n```\n\n"))
  paste0("\n\n```{=html}\n", texto, "\n```\n\n")
}

tabla_resultado <- function(celdas, nombres, tipos, derecha, nota, latex) {
  if (latex) {
    e <- escapar_latex
    alinear <- ifelse(derecha, "r", "l")
    unir <- function(v) paste0(paste(v, collapse = " & "), " \\\\")
    cuerpo <- if (nrow(celdas)) apply(matrix(e(celdas), nrow = nrow(celdas)), 1, unir)
    return(bloque_crudo(paste(c(
      sprintf("\\begin{resultado}{@{}%s@{}}", paste(alinear, collapse = "")),
      unir(sprintf("\\textbf{%s}", e(nombres))),
      unir(sprintf("\\tiporesultado{%s}", e(tipos))),
      "\\lineaencabezado", cuerpo,
      sprintf("\\end{resultado}\\notaresultado{%s}", e(nota))
    ), collapse = "\n"), TRUE))
  }
  e <- knitr:::escape_html
  clase <- ifelse(derecha, " class=\"num\"", "")
  fila <- function(v, etiqueta) {
    paste0("<tr>", paste0("<", etiqueta, clase, ">", v, "</", etiqueta, ">", collapse = ""), "</tr>")
  }
  cuerpo <- if (nrow(celdas)) apply(matrix(e(celdas), nrow = nrow(celdas)), 1, fila, etiqueta = "td")
  bloque_crudo(paste(c(
    "<div class=\"resultado\"><table data-quarto-disable-processing=\"true\"><thead>",
    fila(sprintf("%s<span>%s</span>", e(nombres), e(tipos)), "th"), "</thead><tbody>", cuerpo,
    "</tbody></table>", sprintf("<p>%s</p></div>", e(nota))
  ), collapse = "\n"), FALSE)
}

# Una sola fila con muchas columnas: cada nombre junto a su valor
ficha <- function(nombres, valores, latex) {
  valores <- gsub("\\s+", " ", valores)
  mitad <- ceiling(length(nombres) / 2)
  izquierda <- seq_len(mitad)
  par <- function(v) c(v, "")[pmin(izquierda + mitad, length(v) + 1)]
  if (latex) {
    e <- escapar_latex
    filas <- sprintf("\\textbf{%s} & %s & \\textbf{%s} & %s \\\\", e(nombres[izquierda]),
                     e(valores[izquierda]), e(par(nombres)), e(par(valores)))
    return(bloque_crudo(paste(c("\\begin{resultado}{@{}l>{\\raggedright\\arraybackslash}p{0.27\\linewidth}l>{\\raggedright\\arraybackslash}p{0.33\\linewidth}@{}}",
                                filas,
                                sprintf("\\end{resultado}\\notaresultado{1 fila y %d columnas}",
                                        length(nombres))), collapse = "\n"), TRUE))
  }
  e <- knitr:::escape_html
  filas <- sprintf("<tr><th>%s</th><td>%s</td><th>%s</th><td>%s</td></tr>", e(nombres[izquierda]),
                   e(valores[izquierda]), e(par(nombres)), e(par(valores)))
  bloque_crudo(paste(c("<div class=\"resultado ficha\"><table data-quarto-disable-processing=\"true\"><tbody>",
                       filas, "</tbody></table>",
                       sprintf("<p>1 fila y %d columnas</p></div>", length(nombres))), collapse = "\n"), FALSE)
}

for (clase in c("data.frame", "tbl_df", "grouped_df")) {
  registerS3method("knit_print", clase, knit_print_datos, envir = asNamespace("knitr"))
}

# Resultados formados por varias tablas: una debajo de otra, con su nombre
unir_tablas <- function(tablas, titulos, options) {
  # En el PDF, el nombre queda en la misma página que su tabla
  juntos <- if (knitr::is_latex_output()) bloque_crudo("\\Needspace{80pt}", TRUE) else ""
  partes <- mapply(function(tabla, titulo) {
    paste0(juntos, "\n\n", titulo, "\n\n", as.character(knit_print_datos(tabla, options)))
  }, tablas, titulos)
  knitr::asis_output(paste(partes, collapse = "\n\n"))
}

# skim(): una tabla por tipo de variable, sin el histograma de caracteres
knit_print_skim <- function(x, options, ...) {
  tipos <- unique(x$skim_type)
  tablas <- lapply(tipos, function(tipo) {
    d <- as.data.frame(x)[x$skim_type == tipo, ]
    propias <- startsWith(names(d), paste0(tipo, "."))
    d <- d[names(d) == "skim_variable" | names(d) == "n_missing" | propias]
    names(d) <- sub(paste0("^", tipo, "\\."), "", names(d))
    tibble::as_tibble(d[setdiff(names(d), c("hist", "ordered", "whitespace"))])
  })
  unir_tablas(tablas, sprintf("Variables de tipo `%s`:", tipos), options)
}
registrar_skim <- function(...) {
  registerS3method("knit_print", "skim_df", knit_print_skim, envir = asNamespace("knitr"))
}
registrar_skim()
# skimr registra su propia presentación al cargarse: se repite el registro después
setHook(packageEvent("skimr", "onLoad"), registrar_skim)

# univar_category(): una tabla por variable
knit_print_univar <- function(x, options, ...) {
  unir_tablas(unclass(x)[names(x)], sprintf("Variable `%s`:", names(x)), options)
}
registerS3method("knit_print", "univar_category", knit_print_univar, envir = asNamespace("knitr"))
