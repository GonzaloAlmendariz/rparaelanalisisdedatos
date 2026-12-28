// Comprueba que las cifras de las simulaciones que citan los capítulos siguen siendo las que ve el lector.
// Uso, desde la carpeta del libro: node _extensions/datafora/pruebas/capitulos.js
global.window = global;
const fs = require("fs"), d = require("path").join(__dirname, "..") + "/";
for (const f of ["estadistica", "datos", "base", "sim-descriptiva", "sim-probabilidad", "sim-inferencia", "sim-comparacion", "sim-regresion", "sim-modelo"]) require(d + f + ".js");
const { SIMS } = global.Datafora;
// Archivo, simulación, cambios respecto al estado inicial, texto del capítulo y cifras que debe mostrar la simulación
const CASOS = [
  ["fundamentos", "muestreo", {}, "unos 5 puntos porcentuales", ["5.0 puntos"]],
  ["fundamentos", "muestreo", { metodo: "conveniencia", n: 120 }, "más de 20, incluso con 120", ["24.4 puntos"]],
  ["statdesc", "centro-dispersion", {}, "pasa de 432 a 2855", ["1600", "432"]],
  ["statdesc", "centro-dispersion", { x7: 9000 }, "La media sube a 2571", ["2571", "1600", "2855"]],
  ["statdesc", "correlacion", { atipico: true }, "agregar uno solo la baja a 0.53", ["0.53", "0.70"]],
  ["prob", "distribuciones", { a: 5, b: 5 }, "su probabilidad es de 24.6%", ["24.6 %"]],
  ["prob", "normal", { m: 60, s: 5 }, "siempre está el 68.3%", ["68.3 %"]],
  ["prob", "normal", { zona: "2" }, "siempre es el 95.4%", ["95.4 %"]],
  ["inf", "valor-p", {}, "el valor p es 0.028", ["0.028"]],
  ["inf", "valor-p", { n: 50 }, "da un valor p de 0.120", ["0.120"]],
  ["inf", "tipos-error", {}, "reduce el poder de 66.4%", ["66.4 %"]],
  ["inf", "tipos-error", { alfa: 0.01 }, "a 38.0%", ["38.0 %"]],
  ["inf", "tipos-error", { alfa: 0.01, n: 200 }, "sube a 72.5%", ["72.5 %"]],
  ["integración", "datos-faltantes", {}, "es de 2118 soles y la real, de 2471", ["2118", "2471", "831"]],
  ["integración", "datos-faltantes", { trato: "media" }, "la desviación estándar de 645 a 538", ["2118", "538"]],
  ["integración", "datos-faltantes", {}, "estándar de 645", ["645"]],
  ["integración", "datos-faltantes", { motivo: "azar" }, "es de 2475 soles", ["2475"]],
  ["integración", "datos-faltantes", { trato: "estimar" }, "la media sube a 2296", ["2296"]],
  ["statdesc", "correlacion", { n: 20, atipico: true }, "si hay 20, baja a 0.27", ["0.27"]],
  ["comp", "comparar-medias", {}, "el valor p pasa de 0.122", ["0.122", "0.95"]],
  ["comp", "comparar-medias", { n: 40 }, "a 0.028, porque el error estándar baja de 0.95 a 0.67", ["0.028", "0.67"]],
  ["comp", "comparar-medias", { dif: 0.9 }, "un valor p de 0.349", ["0.349"]],
  ["comp", "comparar-medias", { dif: 0.9, n: 100 }, "y de 0.035 con 100", ["0.035"]],
  ["comp", "anova", {}, "F pasa de 3.4", ["3.4"]],
  ["comp", "anova", { dentro: 0.8 }, "3.4 a 10.4", ["10.4"]],
  ["comp", "comparaciones-multiples", {}, "en todo el conjunto es de 28.1%", ["10", "28.1 %"]],
  ["comp", "comparaciones-multiples", { ajuste: "tukey" }, "esa probabilidad vuelve a 5%", ["5.0 %"]],
  ["comp", "chi-cuadrado", {}, "baja de 10.28", ["10.28"]],
  ["comp", "chi-cuadrado", { n: 200 }, "a 3.72 y el valor p sube a 0.156", ["3.72", "0.156"]],
  ["comp", "permutacion", {}, "De las primeras 200 permutaciones, 13", ["13 de 200", "0.065"]],
  ["regr", "recta-regresion", {}, "da una suma de 694 y la de mínimos cuadrados, 341", ["694", "341"]],
  ["regr", "correlacion-pendiente", {}, "La pendiente pasa de -0.0022", ["−0.0022"]],
  ["regr", "correlacion-pendiente", { x: "km", y: "uno" }, "a -21 972, diez millones", ["−21 972", "−0.67"]],
  ["regr", "plano-regresion", {}, "baja 1.7 por cada kilómetro", ["−1.7"]],
  ["regr", "variables-control", {}, "la pendiente pasa de 0.09 a 0.32", ["0.09", "0.32"]],
  ["regr", "variables-control", { tercera: "consecuencia" }, "es 0.33 y al controlar cae a 0.07", ["0.33", "0.07"]],
  ["statdesc", "graficos-escalas", { inicio: 50 }, "es 1.5 veces la de África (80.7 y 54.8 años)", ["80.7", "54.8", "1.5"]],
  ["statdesc", "graficos-escalas", { inicio: 50 }, "su barra mide 6.4 veces la otra", ["6.4"]],
  ["comp", "comparar-proporciones", {}, "está entre 13.7 y 34.0 puntos porcentuales", ["13.7 y 34.0"]],
  ["comp", "comparar-proporciones", { na: 50, nb: 50 }, "el valor p es 0.015", ["0.015", "se superponen, pero el de la diferencia no incluye el 0"]],
  ["comp", "comparar-proporciones", { na: 20, nb: 20 }, "(25 puntos), pero su intervalo va de -4.6 a 54.6", ["25.0", "−4.6 a 54.6"]],
  ["comp", "rangos", {}, "aumenta de 7.2 a 17.2 horas", ["7.2", "0.019"]],
  ["comp", "rangos", { extra: 60 }, "de 0.019 a 0.196", ["17.2", "0.196"]],
  ["comp", "rangos", { extra: 60, prueba: "rangos" }, "el valor p sigue en 0.026", ["0.026"]],
  ["comp", "rangos", { prueba: "rangos" }, "el valor p sigue en 0.026", ["0.026"]],
  ["comp", "varianzas", { na: 45, nb: 10 }, "un error tipo I en 28.0% de los estudios", ["28.0 %"]],
  ["comp", "varianzas", { na: 45, nb: 10, prueba: "welch" }, "y la de Welch en 5.8%", ["5.8 %"]],
  ["statdesc", "tablas-contingencia", {}, "Los 18 países de esa celda son el 34.6% de los países de África, pero el 94.7%", ["18", "34.6 %", "94.7 %"]],
  ["statdesc", "tablas-contingencia", { baja: 60 }, "los países de África en ese nivel pasan de 34.6% a 76.9%", ["76.9 %"]],
  ["regr", "variables-categoricas", {}, "`house_age_years30 to 45 = –1.76`", ["−1.76", "53.2 %"]],
  ["regr", "variables-categoricas", { ref: "1" }, "la diferencia es de -0.17 y su intervalo incluye el 0", ["−0.17", "53.2 %"]],
  ["statdesc", "forma-distribucion", {}, "la asimetría de -0.68 a 0.49 y la curtosis de 2.16 a 7.17", ["−0.68", "2.16"]],
  ["statdesc", "forma-distribucion", { extra: 6 }, "la asimetría de -0.68 a 0.49 y la curtosis de 2.16 a 7.17", ["0.49", "7.17"]],
  ["statdesc", "forma-distribucion", { datos: "dos" }, "En los dos grupos separados la asimetría es 0", ["0.00"]],
  ["comp", "prueba-fisher", {}, "el valor p es 0.070 con la prueba de Fisher y 0.025", ["0.070", "0.025", "4.5"]],
  ["comp", "prueba-fisher", { n: 20 }, "los valores son 0.004 y 0.001", ["0.004", "0.001"]],
  ["regr", "valores-influyentes", {}, "la pendiente de 2.15 a 0.05 puntos por hora", ["2.15", "0.05"]],
  ["regr", "valores-influyentes", { x: 7, y: 98 }, "la pendiente apenas pasa a 2.26", ["2.26"]],
  ["regr", "multicolinealidad", {}, "(valores p de 0.148 y 0.135), aunque el modelo explica el 43.8%", ["5.3", "0.148", "0.135", "43.8 %"]],
  ["regr", "multicolinealidad", { r: 0.6 }, "el VIF baja a 1.6", ["1.6", "los dos coeficientes son significativos"]],
  ["regr", "multicolinealidad", { n: 300 }, "Con 300 estudiantes y la misma correlación de 0.90", ["los dos coeficientes son significativos"]],
  ["comp", "muestras-relacionadas", {}, "9.3 puntos, pero el error estándar pasa de 1.11", ["9.3", "1.11"]],
  ["comp", "muestras-relacionadas", { analisis: "grupos" }, "pasa de 1.11 a 2.56", ["9.3", "2.56"]],
  ["regr", "interaccion", { modelo: "aditivo", ref: 1 }, "es de 1.73 puntos con cualquier ingreso", ["1.73 puntos"]],
  ["regr", "interaccion", { ref: 1 }, "es de 0.38 puntos entre quienes ganan 1000", ["0.38 puntos"]],
  ["regr", "interaccion", { ref: 5 }, "de 3.13 entre quienes ganan 5000", ["3.13 puntos"]],
  ["solucionario", "datos-faltantes", { motivo: "azar", trato: "media" }, "baja de 831 a 693 soles", ["831", "693"]],
  ["solucionario", "comparaciones-multiples", { k: 6 }, "error tipo I es de 36.0%", ["36.0 %"]],
  ["solucionario", "comparar-proporciones", { b: 60.5 }, "va de -0.2 a 19.9 puntos", ["−0.2 a 19.9"]],
  ["solucionario", "tipos-error", { h1: 0.65 }, "de 73.9%", ["73.9 %"]],
  ["solucionario", "tipos-error", { h1: 0.65, n: 400 }, "a 34.2%", ["34.2 %"]],
  ["solucionario", "muestreo", { metodo: "conglomerados", n: 120 }, "| Por conglomerados | 120 | 6.3 puntos", ["6.3 puntos"]],
  ["solucionario", "muestreo", {}, "| Aleatorio simple | 60 | 5.0 puntos", ["5.0 puntos"]],
  ["solucionario", "muestreo", { metodo: "estratificado" }, "| Estratificado | 60 | 4.4 puntos", ["4.4 puntos"]],
  ["solucionario", "datos-faltantes", { motivo: "azar" }, "| Pérdida al azar | 2475 | 2469", ["2475", "2471"]],
  ["solucionario", "datos-faltantes", { motivo: "azar", trato: "estimar" }, "| Pérdida al azar | 2475 | 2469", ["2469"]],
  ["solucionario", "datos-faltantes", { motivo: "educacion" }, "| Más educación, menos respuestas | 2190 | 2460", ["2190", "2471"]],
  ["solucionario", "datos-faltantes", { motivo: "educacion", trato: "estimar" }, "| Más educación, menos respuestas | 2190 | 2460", ["2460"]],
  ["solucionario", "datos-faltantes", { motivo: "ingreso" }, "| Más ingreso, menos respuestas | 2118 | 2296", ["2118", "2471"]],
  ["solucionario", "datos-faltantes", { motivo: "ingreso", trato: "estimar" }, "| Más ingreso, menos respuestas | 2118 | 2296", ["2296"]],
  ["prob", "probabilidad-condicional", {}, "pasa de 32.1% a 79.4%", ["32.1 %", "90.0 %"]],
  ["prob", "probabilidad-condicional", { base: 0.3 }, "270 de los 340 hogares identificados", ["340", "79.4 %"]],
  ["regr", "prediccion", {}, "entre 11.4 y 12.9, y el de una vivienda, entre 6.6 y 17.7", ["11.4 a 12.9", "6.6 a 17.7"]],
  ["regr", "prediccion", { ver: "nuevas" }, "De las 364 viviendas nuevas, el 95.6%", ["364", "95.6 %"]],
  ["regr", "prediccion", { n: 200 }, "(11.7 a 12.5) y el de una vivienda casi no cambia (6.8 a 17.3)", ["11.7 a 12.5", "6.8 a 17.3"]],
  ["comp", "comparar-medias", { dif: 0.5, ver: "efecto" }, "un valor p de 0.601 con 20 personas por grupo", ["0.601", "0.17"]],
  ["comp", "comparar-medias", { dif: 0.5, n: 500, ver: "efecto" }, "de 0.009 con 500", ["0.009", "0.17"]],
  ["inf", "comparar-medias", { n: 65, ver: "repetir" }, "Con 65 personas por grupo la detectan 801 estudios", ["801 de 1000"]],
  ["inf", "comparar-medias", { ver: "repetir" }, "con 20, solo 321", ["321 de 1000"]],
  ["fundamentos", "no-respuesta", {}, "Sin ponderar, la estimación es de 51.5%", ["51.5 %"]],
  ["fundamentos", "no-respuesta", { ponderar: true }, "Con los ponderadores vuelve a 59.5%", ["59.5 %"]],
  ["fundamentos", "no-respuesta", { ponderar: true, motivo: "distinto" }, "la estimación ponderada queda en 47.9%", ["47.9 %"]],
  ["statdesc", "desigualdad", {}, "reciben el 20% del total", ["0.40", "20.0 %", "60.0 %"]],
  ["statdesc", "desigualdad", { h1: 800, h2: 800, h3: 800, h4: 800, h5: 2800 }, "el coeficiente baja de 0.40 a 0.27", ["0.27"]],
  ["statdesc", "desigualdad", { h1: 0, h2: 0, h3: 2000, h4: 2000, h5: 2000 }, "recibe el 33.3% y no el 60%", ["0.40", "33.3 %"]],
  ["statdesc", "grupos-personas", { ver: "personas" }, "Si juntamos a todas las personas sin distinguir su distrito, la pendiente es de 0.8", ["1.1", "−1.4", "0.8"]],
  ["regr", "observaciones-agrupadas", {}, "un intervalo de 2.5 a 6.2 puntos", ["2.5 a 6.2", "\u22121.4 a 10.2"]],
  ["regr", "observaciones-agrupadas", { ver: "mil" }, "solo en el 52.8% de los casos y los del multinivel, en el 95.4%", ["52.8", "95.4"]],
  ["statdesc", "percentiles", {}, "es 79.8 años y 127 de los 142 países", ["79.8", "127 de 142"]],
  ["statdesc", "percentiles", { datos: "veinte" }, "El rango pasa de 12.4 a 21", ["12.4"]],
  ["statdesc", "percentiles", { datos: "veinte", max: 22 }, "el rango intercuartílico sigue en 3.1", ["21.0", "3.1"]],
  ["fundamentos", "asignacion-azar", {}, "es de 2.2 puntos, y 1.5 de ellos", ["2.2", "1.5"]],
  ["fundamentos", "asignacion-azar", { forma: "azar" }, "Con la asignación al azar es de 0.9", ["0.9"]],
  ["fundamentos", "asignacion-azar", { ver: "mil" }, "se reparten alrededor de 2.5", ["2.5", "1.0"]],
  ["fundamentos", "medicion", { n: 200 }, "el promedio de 200 respuestas es 1299 soles", ["1299"]],
  ["fundamentos", "medicion", { fuera: 0, varia: 450, n: 8 }, "el promedio de las primeras ocho es 1516", ["1516"]],
  ["fundamentos", "medicion", { fuera: 0, varia: 450, n: 200 }, "el de las 200 es 1774", ["1774"]],
  ["regr", "determinacion", {}, "baja de 606 a 341, una reducción del 44%", ["606", "341", "44"]],
  ["regr", "determinacion", { max: 2.5 }, "o menos, la reducción es del 26%", ["26"]],
  ["regr", "determinacion", { ver: "variables", k: 20 }, "$R^2$ pasa de 43.7% a 70.8%", ["70.8 %"]],
  ["regr", "determinacion", { ver: "variables", k: 20 }, "ajustado baja de 42.2% a 36.6%", ["36.6 %"]],
  ["regr", "pendiente-muestras", {}, "la desviación estándar de las pendientes es 0.34", ["0.34"]],
  ["regr", "pendiente-muestras", { n: 200 }, "por muestra baja a 0.16", ["0.16"]],
  ["regr", "pendiente-muestras", { rel: "no" }, "en 5 de las 100 muestras el valor p", ["5"]],
  ["regr", "regresion-logistica", { ver: "recta" }, "un interés de 0 y de 107% a quien", ["107 %"]],
  ["regr", "regresion-logistica", {}, "multiplica las odds por 1.98", ["1.98"]],
  ["regr", "regresion-logistica", {}, "al pasar de 5 a 6 aumenta 16.5 puntos", ["16.5"]],
  ["regr", "regresion-logistica", { x: 8.5 }, "al pasar de 8.5 a 9.5, solo 4.1", ["4.1"]],
  ["comp", "chi-cuadrado", { n: 200 }, "La $V$ es de 0.14 en ambos casos", ["0.14"]],
  ["comp", "chi-cuadrado", {}, "con 200 personas y 0.006 con 500", ["0.006", "0.14"]],
  ["inf", "normalidad", {}, "rechaza la normalidad solo en el 61% de las muestras", ["61 %"]],
  ["inf", "normalidad", {}, "incluye la media en el 83%, lejos", ["83 %"]],
  ["inf", "normalidad", { i: 7 }, "el intervalo incluye la media en el 94%", ["94 %"]],
  ["prob", "funciones-probabilidad", {}, "acumulada hasta 180 cm es de 69.15%", ["69.15 %"]],
  ["prob", "funciones-probabilidad", { fn: "q" }, "le corresponde una altura de 187.82 cm", ["187.82"]],
  ["prob", "funciones-probabilidad", { fn: "d" }, "El valor es 0.035.", ["0.035"]],
  ["integración", "union-tablas", {}, "el promedio de satisfacción es 3.40", ["3.40"]],
  ["integración", "union-tablas", { fn: "inner" }, "el promedio sube a 3.50", ["3.50"]],
  ["integración", "union-tablas", { tabla: "repetida" }, "con Ate repetido baja a 3.14", ["3.14"]],
  ["fundamentosR", "operaciones-vectores", { con: "corto" }, "el total es 69 y no aparece", ["69"]],
  ["fundamentosR", "seleccion-vectores", {}, "devuelve 6, 9 y 12.", ["6, 9 y 12"]],
  ["fundamentosR", "seleccion-vectores", { falta: true }, "tres elementos: `NA`, 9 y 12", ["NA, 9 y 12"]],
  ["regr", "regresion-polinomica", {}, "se equivoca en 0.98 puntos con la muestra y en 1.30", ["0.98", "1.30"]],
  ["regr", "regresion-polinomica", { grado: 9 }, "baja a 0.70 y el de los casos nuevos sube a 1.99", ["0.70", "1.99"]],
  ["inf", "intervalo-prueba", {}, "el intervalo va de 1.73 a 2.01 y contiene el valor 2", ["1.73", "2.01", "0.072"]],
  ["inf", "intervalo-prueba", { n: 1200 }, "el intervalo va de 1.84 a 1.90", ["1.84", "1.90"]],
  ["statdesc", "cambio-porcentual", { a: 97, b: 24.2 }, "Disminuyó **72.8 puntos porcentuales**", ["72.8", "75.1"]],
  ["statdesc", "cambio-porcentual", {}, "el aumento es de 2 puntos porcentuales y también es del 50%", ["2 puntos", "50"]],
  ["prob", "valor-z", {}, "su nota está 1.50 desviaciones estándar por encima de la media, y en Lectura, 0.67", ["1.50", "0.67", "93.3"]],
  ["regr", "grafico-coeficientes", {}, "El coeficiente por metro es -0.0016", ["−0.0016", "−11.2"]],
  ["regr", "grafico-coeficientes", { dist: "km" }, "Por kilómetro, el coeficiente es -1.57", ["−1.57", "−11.2"]],
  ["integración", "eleccion-grafico", { ver: "grupos" }, "La barra de África llega a 2850", ["2850", "52 países"]],
  ["inf", "distribucion-t", {}, "el intervalo del 95% suma y resta 2.78 errores estándar", ["2.78", "1.96", "87.8"]],
  ["inf", "distribucion-t", { n: 30 }, "el valor $t$ baja a 2.05 y ese porcentaje sube a 94.0%", ["2.05", "94.0"]],
  ["statdesc", "division-n-1", {}, "el promedio de las varianzas es 74.7 al dividir entre $n$ y 99.6", ["74.7"]],
  ["inf", "revision-repetida", {}, "se detiene con 120 participantes y un valor p de 0.032", ["120", "0.032", "0.117", "19.5"]],
  ["inf", "intervalo-proporcion", {}, "ese valor en el 78.2% de las muestras de 30 personas, y el de Wilson, en el 93.9%", ["78.2", "93.9"]],
  ["regr", "regresion-poisson", {}, "multiplica el promedio de reuniones por 1.29", ["1.29"]],
  ["regr", "regresion-poisson", { ver: "varianza", varia: 4 }, "de 1.28 a 1.37 para la razón de tasas", ["1.32"]],
  ["comp", "efecto-estudios", {}, "Solo 161 obtienen un valor p menor que 0.05, y el promedio de esos es de 2.3 horas", ["161 de 1000", "2.3 horas", "1.0 hora"]],
  ["comp", "efecto-estudios", { ver: "sig", n: 150 }, "el promedio de los significativos baja a 1.1 horas", ["1.1 horas"]],
  ["comp", "regresion-media", {}, "Su promedio sube de 33.8 a 39.8 puntos", ["33.8", "39.8"]],
  ["comp", "regresion-media", { efecto: 5, compara: true }, "el grupo que participa mejora 11.2 puntos y el otro, 5.8", ["11.2", "5.8", "5.4"]],
  ["statdesc", "barras-dos-variables", {}, "En el nivel medio hay 27 países de África", ["Media: 27", "Baja: 94.7 %"]],
  ["fundamentos", "tipos-variables", {}, "La media de los códigos pasa de 2.55 a 2.15", ["2.55"]],
  ["fundamentos", "tipos-variables", { codigos: "b" }, "La media de los códigos pasa de 2.55 a 2.15", ["2.15"]],
  ["fundamentos", "tipos-variables", { variable: "voto" }, "la media es la proporción de personas que votaron, 0.70", ["0.70"]],
  ["inf", "tamano-muestra", {}, "Para completar 1068 entrevistas hay que contactar a 1335 personas", ["1068", "1335"]],
  ["inf", "tamano-muestra", { deff: 1.5 }, "se necesitan 1602 entrevistas y 2003 contactos", ["1602", "2003"]],
  ["inf", "tamano-muestra", { objetivo: "comparar" }, "Hacen falta 388 personas en cada zona", ["388"]],
  ["inf", "intervalos-confianza", { n: 1000 }, "el margen es de 3 puntos en una población de 34 millones", ["±3.0 puntos"]],
  ["inf", "intervalos-confianza", { n: 1000, N: 2000 }, "de 2.1 en una de 2000", ["±2.1 puntos"]],
  ["solucionario", "centro-dispersion", { x7: 3000 }, "La media pasa a 1714 y la mediana sigue en 1600", ["1714", "1600"]],
  ["solucionario", "centro-dispersion", { x1: 3000 }, "la mediana sube a 1800 y la media, a 1886", ["1800", "1886"]],
  ["solucionario", "centro-dispersion", { x1: 1400, x7: 1800 }, "La desviación estándar baja a 283", ["1600", "283"]],
  ["solucionario", "limite-central", { pob: "bimodal", n: 1 }, "desviación estándar de la población: 21.2", ["21.2", "50"]],
  ["solucionario", "limite-central", { pob: "bimodal", n: 30 }, "El error estándar baja a 3.9", ["3.9"]],
  ["solucionario", "tipos-error", { h1: 0.65 }, "El poder es de 26.1%", ["26.1 %"]],
  ["solucionario", "tipos-error", { h1: 0.65, n: 590 }, "el poder es de 80.4%", ["80.4 %"]],
  ["solucionario", "tipos-error", { h1: 0.65, n: 580 }, "Con 580 es de 79.8%", ["79.8 %"]],
  ["solucionario", "tipos-error", { h1: 0.65, n: 300 }, "Con 300 personas el poder es de 55.0%", ["55.0 %"]],
  ["solucionario", "comparar-medias", { dif: 0.5, de: 1, n: 100 }, "| A | 0.5 horas | menor que 0.001 | 0.2 a 0.8 horas", ["0.2 a 0.8"]],
  ["solucionario", "comparar-medias", { dif: 2, de: 5 }, "| B | 2 horas | 0.214 | -1.2 a 5.2 horas", ["0.214", "−1.2 a 5.2"]],
  ["solucionario", "comparar-medias", { dif: 2, de: 5, n: 100 }, "El valor p baja a 0.005 y el intervalo va de 0.6 a 3.4 horas", ["0.005", "0.6 a 3.4"]],
  ["solucionario", "correlacion-pendiente", { x: "km" }, "| A | -2.2 | -0.67", ["−2.2", "−0.67"]],
  ["solucionario", "correlacion-pendiente", { x: "km", queda: 20 }, "| B | -2.2 | -0.98", ["−2.2", "−0.98"]],
];
const fallas = [];
for (const [archivo, id, cambios, frase, cifras] of CASOS) {
  if (!fs.readFileSync(`${archivo}.qmd`, "utf8").includes(frase)) fallas.push(`${archivo}: ya no dice "${frase}"`);
  const sim = Object.create(SIMS[id]), e = { ...SIMS[id].estado, ...cambios };
  // El lector tiene que poder llegar a esos valores con los controles
  const valor = (v) => (typeof v === "function" ? v(e) : v);
  for (const k in cambios) {
    const c = sim.controles.find((x) => x.k === k), ops = c && (c.ops || (c.grupos && c.grupos.flatMap((g) => g[1])));
    const pasos = c && c.tipo === "rango" ? (cambios[k] - valor(c.min)) / (valor(c.paso) || 1) : 0;
    if (ops ? !ops.some((o) => o[0] === cambios[k]) : cambios[k] > valor(c && c.max) || pasos < 0 || Math.abs(pasos - Math.round(pasos)) > 1e-6)
      fallas.push(`${archivo}, ${id}: los controles no llegan a ${k} = ${cambios[k]}`);
  }
  const d = sim.calcular(e), vistas = sim.cifras(e, d).map((c) => String(c[1]).replaceAll("\u00a0", " ").trim());
  const lectura = sim.lectura(e, d).replaceAll("\u00a0", " ");
  for (const c of cifras) if (!vistas.includes(c) && !lectura.includes(c)) fallas.push(`${archivo}, ${id} ${JSON.stringify(cambios)}: el texto cita ${c} y la simulación muestra ${vistas.join(", ")}`);
}
// Una simulación se inserta como máximo una vez en los capítulos y tiene sus dos resultados para el PDF.
// Las que no están en un capítulo se abren desde la página de la Datáfora
const sinColocar = [];
const todo = fs.readdirSync(".").filter((f) => f.endsWith(".qmd")).map((f) => fs.readFileSync(f, "utf8")).join("\n");
for (const id in SIMS) {
  const veces = [...todo.matchAll(new RegExp(`\\{\\{< datafora ${id}(?: fijo| breve)? >\\}\\}`, "g"))].length;
  if (veces > 1) fallas.push(`${id} aparece ${veces} veces en los capítulos`);
  if (!veces) sinColocar.push(id);
  if (!fs.existsSync(`images/datafora/${id}.png`)) fallas.push(`${id} no tiene images/datafora/${id}.png`);
}
// La portada y el índice siguen el orden en que las simulaciones aparecen en cada capítulo
const paginas = {};
for (const [, id, pagina] of fs.readFileSync("_extensions/datafora/datafora.lua", "utf8").matchAll(/\{ id = "([\w-]+)"[\s\S]*?pagina = "([^"]+)"/g)) (paginas[pagina] = paginas[pagina] || []).push(id);
for (const [pagina, lista] of Object.entries(paginas)) {
  const orden = [...fs.readFileSync(`${pagina}.qmd`, "utf8").matchAll(/^\{\{< datafora ([\w-]+)(?: fijo| breve)? >\}\}/gm)].map((m) => m[1]).filter((id) => lista.includes(id));
  if (orden.length === lista.length && orden.join() !== lista.join()) fallas.push(`${pagina}.qmd sigue otro orden que datafora.lua: ${orden.join(", ")}`);
}
if (fallas.length) { console.error(fallas.join("\n")); process.exit(1); }
console.log(`${CASOS.length} cifras comprobadas en los capítulos`);
if (sinColocar.length) console.log(`${sinColocar.length} simulaciones solo en la página de la Datáfora`);
