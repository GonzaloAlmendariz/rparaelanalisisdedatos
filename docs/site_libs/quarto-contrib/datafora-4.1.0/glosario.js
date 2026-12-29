// Datáfora interactiva: significado de los términos que usa cada gráfico. Se abren con el botón Términos.
(function () {
  "use strict";
  const REGRESION = ["recta-regresion", "determinacion", "correlacion-pendiente", "pendiente-muestras", "plano-regresion", "residuos", "prediccion", "valores-influyentes", "variables-control", "multicolinealidad", "variables-categoricas", "grafico-coeficientes", "interaccion"];
  // [nombre, formas en que se escribe, significado, { en: solo en estos gráficos, salvo: excepto en estos }]
  // Si dos coinciden en un mismo lugar, vale el que está antes
  const TERMINOS = [
    ["Rango intercuartílico", "rango intercuartílico", "Diferencia entre el tercer y el primer cuartil. Es el ancho de la zona donde está el 50 % central de los casos."],
    ["Primer cuartil", "primer cuartil", "Valor que supera al 25 % de los casos cuando se ordenan de menor a mayor."],
    ["Tercer cuartil", "tercer cuartil", "Valor que supera al 75 % de los casos cuando se ordenan de menor a mayor."],
    ["Casos atípicos", "atípicos?", "Casos alejados del resto. El diagrama de caja marca los que están a más de 1.5 rangos intercuartílicos de la caja.", { en: ["histograma"] }],
    ["Mediana", "mediana", "Valor que queda en el centro cuando los casos se ordenan de menor a mayor. Si el número de casos es par, es el promedio de los dos centrales."],
    ["Coeficiente de Gini", "coeficiente de gini", "Medida de la desigualdad. Vale 0 cuando todos reciben lo mismo y se acerca a 1 cuando casi todo lo recibe una sola persona u hogar."],
    ["Confiabilidad", "confiabilidad|confiable", "Grado en que una medición da resultados parecidos cuando se repite en las mismas condiciones.", { en: ["medicion"] }],
    ["Validez", "validez|válida", "Grado en que una medición recoge el concepto que se quiere estudiar.", { en: ["medicion"] }],
    ["Ponderador", "ponderadores|ponderador|sin ponderar", "Peso que recibe cada respuesta para que la composición de la muestra se parezca a la de la población."],
    ["Punto porcentual", "puntos? porcentual(?:es)?", "Unidad de la diferencia entre dos porcentajes. De 40 % a 45 % hay 5 puntos porcentuales.", { salvo: ["cambio-porcentual"] }],
    ["Valor lógico", "valor lógico", "Resultado que solo puede ser TRUE (verdadero) o FALSE (falso)."],
    ["NA", "valores na", "Marca con que R señala un dato que falta."],
    ["dplyr", "dplyr", "Paquete de R con funciones para filtrar, ordenar, transformar y resumir tablas."],
    ["ggplot2", "ggplot2", "Paquete de R para construir gráficos por componentes."],
    ["Densidad", "densidad", "Altura de la curva de una distribución. La probabilidad de un intervalo es el área que queda debajo de la curva."],
    ["Cuantil", "cuantil", "Valor que tiene por debajo una proporción dada de la distribución. El cuantil 0.90 es el percentil 90."],
    ["Error estándar", "error(?:es)? estándar", "Desviación estándar que tendría una estimación, como una media, si se calculara con muchas muestras del mismo tamaño. Mientras menor es, más precisa es la estimación."],
    ["Desviación estándar", "desviación estándar|desv\\. est\\.", "Medida de cuánto se alejan los casos de su media. Un valor mayor indica más dispersión."],
    ["Varianza", "varianzas?", "Medida de dispersión basada en las distancias a la media elevadas al cuadrado. Su raíz cuadrada es la desviación estándar."],
    ["Nivel de confianza", "nivel de confianza", "Porcentaje de las muestras posibles cuyo intervalo contiene el valor de la población."],
    ["Intervalo de confianza", "intervalos? de confianza", "Rango de valores calculado con una muestra para estimar un valor de la población. Con 95 % de confianza, cerca de 95 de cada 100 muestras dan un intervalo que lo contiene."],
    ["Margen de error", "margen de error", "Cantidad que se suma y se resta a la estimación para obtener el intervalo de confianza."],
    ["Error tipo I", "error tipo i(?!i)", "Rechazar una hipótesis nula que es cierta, es decir, concluir que hay un efecto que no existe. Su probabilidad se representa con α."],
    ["Error tipo II", "error tipo ii", "No rechazar una hipótesis nula que es falsa, es decir, no detectar un efecto que existe. Su probabilidad se representa con β."],
    ["Poder", "poder(?= \\(1)|poder(?=$)", "Probabilidad de detectar un efecto que existe. Aumenta con el número de casos y con el tamaño del efecto."],
    ["Hipótesis alternativa", "hipótesis alternativa", "Afirmación que se acepta como más compatible con los datos cuando se rechaza la hipótesis nula. Puede señalar una dirección (mayor o menor) o solo una diferencia."],
    ["Valor crítico", "valor crítico", "Límite a partir del cual se rechaza la hipótesis nula."],
    ["Hipótesis nula (H₀)", "hipótesis nula|h₀", "Afirmación que se evalúa con la prueba. Suele decir que no hay diferencia o que no hay relación."],
    ["Nivel de significancia (α)", "nivel de significancia|α", "Probabilidad de rechazar la hipótesis nula cuando es cierta. Se elige antes de analizar los datos y suele ser de 5 %.", { salvo: ["recta-regresion"] }],
    ["Intercepto (α)", "intercepto", "Valor que estima la recta cuando la variable explicativa es 0.", { en: ["recta-regresion"] }],
    ["Valor p", "valor p", "Probabilidad de obtener un resultado igual o más extremo que el observado si la hipótesis nula fuera cierta.", { salvo: ["valor-p"] }],
    ["Resultado significativo", "significativ[oa]s?", "Resultado con un valor p menor que el α elegido. Un resultado significativo puede corresponder a un efecto pequeño."],
    ["Grados de libertad", "grados de libertad", "Cantidad de información disponible para estimar la dispersión. Dependen del número de casos o de categorías y definen la forma de la distribución que se usa en la prueba."],
    ["Estadístico t", "estadístico t|valor t", "Distancia entre el resultado y el valor de la hipótesis nula, medida en errores estándar.", { salvo: ["distribucion-t"] }],
    ["Valor t", "valor t", "Número de errores estándar que se suman y se restan en el intervalo cuando la desviación estándar se estima con la muestra.", { en: ["distribucion-t"] }],
    ["Valor z", "valor z", "Número de errores estándar que se suman y se restan en el intervalo según la distribución normal.", { en: ["distribucion-t"] }],
    ["Estadístico z", "estadístico z", "Distancia entre el resultado y el valor de la hipótesis nula, medida en errores estándar."],
    ["Estadístico F", "estadístico f", "Variación entre los grupos dividida entre la variación dentro de ellos. Suele estar cerca de 1 cuando las medias son iguales en la población.", { en: ["anova"] }],
    ["Cuadrado medio", "cuadrados? medios?", "Suma de distancias al cuadrado dividida entre sus grados de libertad. Mide la variación entre los grupos o dentro de ellos."],
    ["Eta cuadrado", "eta cuadrado", "Proporción de la variación total que se explica por el grupo. Va de 0 a 1."],
    ["Ajuste de Bonferroni", "bonferroni", "Ajuste que divide α entre el número de comparaciones."],
    ["Ajuste de Tukey", "tukey", "Ajuste para comparar todos los pares de medias y mantener en el nivel elegido la probabilidad de cometer algún error tipo I."],
    ["Prueba de Welch", "welch", "Versión de la prueba t que no supone que los grupos tienen la misma varianza."],
    ["Prueba de Shapiro-Wilk", "shapiro-wilk", "Prueba cuya hipótesis nula es que los datos provienen de una distribución normal."],
    ["Método no paramétrico", "no paramétricos?", "Método que no supone una distribución determinada, como la normal, para los datos."],
    ["Chi-cuadrado (χ²)", "χ²", "Medida de la distancia entre los conteos observados y los que se esperarían si las dos variables no estuvieran relacionadas."],
    ["V de Cramér", "v de cramér", "Medida de la intensidad de la relación entre dos variables categóricas. Va de 0 a 1."],
    ["Conteo esperado", "conteos? esperados?|mínimo esperado", "Número de casos que tendría una celda de la tabla si las dos variables no estuvieran relacionadas."],
    ["Remuestra", "remuestras?", "Muestra del mismo tamaño que la original que se extrae al azar de sus propios casos. Un mismo caso puede salir más de una vez."],
    ["Suma de cuadrados", "suma de cuadrados", "Suma de los residuos elevados al cuadrado. Mientras menor es, mejor se ajusta la recta a los datos.", { en: ["recta-regresion"] }],
    ["Residuo", "residuos?", "Diferencia entre el valor observado y el que estima el modelo.", { salvo: ["residuos"] }],
    ["R² ajustado", "r² ajustado", "Versión de R² que considera el número de variables del modelo. Permite comparar modelos con distinta cantidad de variables."],
    ["R²", "r²", "Proporción de la variación de la respuesta que se explica con el modelo. Va de 0 a 1. También se llama coeficiente de determinación.", { salvo: ["determinacion"] }],
    ["Correlación (r)", "correlación(?= \\()", "Medida de la dirección y la intensidad de una relación lineal entre dos variables numéricas. Va de −1 a 1.", { salvo: ["correlacion"] }],
    ["Pendiente", "pendientes?", "Cambio esperado en la respuesta cuando la variable explicativa aumenta en una unidad.", { en: REGRESION }],
    ["Variable explicativa", "variables? explicativas?", "Variable con la que se estima o se explica la respuesta. También se llama variable predictora o independiente."],
    ["Muestras relacionadas", "muestras relacionadas|dos veces a las mismas personas", "Mediciones de los mismos casos en dos momentos o condiciones. También se llaman muestras pareadas."],
    ["Coeficiente", "coeficientes?", "Cambio esperado en la respuesta cuando una variable aumenta en una unidad y las demás no cambian.", { en: ["plano-regresion", "variables-control", "multicolinealidad", "grafico-coeficientes"] }],
    ["Coeficiente", "coeficientes?", "En una variable categórica, diferencia esperada en la respuesta entre una categoría y la de referencia.", { en: ["variables-categoricas"] }],
    ["VIF", "vif", "Factor de inflación de la varianza. Indica por cuánto se multiplica la varianza de un coeficiente debido a la relación de su variable con las demás."],
    ["Apalancamiento", "apalancamiento", "Medida de qué tan lejos está un caso de los demás en la variable explicativa. Mientras mayor es, más puede influir el caso en la recta."],
    ["Distancia de Cook", "distancia de cook", "Medida de cuánto cambian las estimaciones del modelo cuando se retira un caso."],
    ["Razón de odds", "razón de odds", "Número por el que se multiplican las odds cuando la variable explicativa aumenta en una unidad."],
    ["Odds", "odds", "Probabilidad de que algo ocurra dividida entre la probabilidad de que no ocurra. Con una probabilidad de 75 %, las odds son 3."],
    ["Razón de tasas", "razón de tasas", "Número por el que se multiplica el promedio esperado cuando la variable explicativa aumenta en una unidad."],
    ["Modelo multinivel", "multinivel", "Modelo para casos que pertenecen a grupos, como los estudiantes de un colegio. Considera que los casos de un mismo grupo se parecen."],
    ["Correlación intraclase", "correlación intraclase", "Medida de cuánto se parecen los casos de un mismo grupo. Va de 0, cuando no se parecen más que los de otros grupos, a 1."],
    ["Efecto de diseño", "efecto de diseño", "Número por el que se multiplica el tamaño de una muestra aleatoria simple cuando se usa otro diseño, como el muestreo por conglomerados."],
    ["Tasa de respuesta", "tasa de respuesta", "Porcentaje de las personas contactadas que responde la encuesta."],
    ["TWD", "twd", "Dólar taiwanés, la moneda de los precios de esta base de datos."],
  ];
  const buscadores = {};
  function buscador(sim) {
    if (!buscadores[sim]) {
      const lista = TERMINOS.filter(([, , , cuando = {}]) => (!cuando.en || cuando.en.includes(sim)) && !(cuando.salvo || []).includes(sim));
      const partes = lista.map(([, formas]) => `(${formas.replace(/ /g, "[ \\u00a0]")})`).join("|");
      buscadores[sim] = { lista, patron: new RegExp(`(?<![\\p{L}\\p{N}])(?:${partes})(?![\\p{L}\\p{N}])`, "giu") };
    }
    return buscadores[sim];
  }
  // Agrega a un conjunto los términos que aparecen en un texto, en el orden en que se leen
  function terminosEn(texto, sim, hallados = new Set()) {
    const { lista, patron } = buscador(sim);
    for (const [, ...grupos] of String(texto || "").replace(/<[^>]+>/g, "").matchAll(patron)) hallados.add(lista[grupos.findIndex((g) => g !== undefined)]);
    return hallados;
  }

  // Una sola ventana para toda la página: a la derecha en la computadora y desde abajo en el teléfono
  let ventana = null;
  function abrirTerminos(titulo, terminos) {
    if (!ventana) {
      ventana = document.createElement("dialog");
      ventana.className = "df-terminos";
      ventana.setAttribute("aria-labelledby", "df-terminos-titulo");
      ventana.innerHTML = '<div class="df-terminos-cabeza"><div><h2 id="df-terminos-titulo">Términos</h2><p></p></div><button type="button" class="df-boton" autofocus>Cerrar</button></div><dl tabindex="0"></dl>';
      ventana.addEventListener("click", (ev) => { if (ev.target === ventana || ev.target.closest("button")) ventana.close(); });
      document.body.append(ventana);
    }
    ventana.querySelector("p").textContent = titulo;
    ventana.querySelector("dl").innerHTML = [...terminos].map(([nombre, , texto]) => `<div><dt>${nombre}</dt><dd>${texto.replace(/(\d) %/g, "$1\u00a0%")}</dd></div>`).join("");
    ventana.showModal();
    ventana.querySelector("dl").scrollTop = 0;
  }
  Object.assign(window.Datafora, { TERMINOS, terminosEn, abrirTerminos });
})();
