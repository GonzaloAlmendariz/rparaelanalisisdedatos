// Datáfora interactiva: la idea de cada simulación en una oración y el color del capítulo al que pertenece.
(function () {
  "use strict";
  // Los mismos fondos de los encabezados de capítulo (estilos/capitulos.lua). Sus tonos están en datafora.css
  const CAPITULOS = [
    ["arena", {
      medicion: "Una pregunta puede dar siempre la misma respuesta y no medir lo que se quiere estudiar.",
      muestreo: "La forma de elegir a las personas determina cuánto se parece la muestra a la población.",
      "no-respuesta": "Si un grupo responde menos que otro, la estimación puede alejarse de la población. Los ponderadores corrigen una parte de ese error.",
      "asignacion-azar": "La diferencia entre dos grupos puede deberse a un programa o a quiénes se inscribieron en él.",
    }],
    ["cielo", {
      "operaciones-vectores": "R aplica una operación a todos los elementos de un vector a la vez.",
      "seleccion-vectores": "Una condición produce un valor lógico por elemento. Entre corchetes, R conserva los que tienen TRUE.",
    }],
    ["rosa", {
      "datos-faltantes": "Cuando faltan respuestas, eliminar filas o imputar valores puede cambiar el resultado.",
      "union-tablas": "Dos tablas se unen a partir de una columna que comparten. La función decide qué filas quedan.",
      "verbos-dplyr": "Cada función de dplyr recibe una tabla, la transforma y devuelve otra.",
    }],
    ["arena", {
      "capas-ggplot": "Un gráfico de ggplot2 se construye sumando componentes, y cada uno tiene su función.",
      "centro-dispersion": "Una sola persona con un ingreso muy alto mueve la media y casi no cambia la mediana.",
      percentiles: "El percentil 90 es el valor que deja por debajo a nueve de cada diez casos.",
      desigualdad: "La curva de Lorenz muestra qué parte del ingreso recibe cada parte de la población. El coeficiente de Gini la resume en un número.",
      "forma-distribucion": "La asimetría indica hacia qué lado se alargan los datos. La curtosis, cuánto pesan los valores alejados.",
      histograma: "Los mismos datos se pueden resumir por la cantidad de casos en cada intervalo o por sus cuartiles.",
      "graficos-escalas": "Un eje recortado o una forma inadecuada puede exagerar u ocultar la diferencia entre las mismas cifras.",
      correlacion: "El coeficiente <i>r</i> resume cuánto se acercan los puntos a una línea recta.",
      "cambio-porcentual": "Un mismo cambio puede ser de 2 puntos porcentuales y de 50\u00a0%, según con qué se compare.",
      "grupos-personas": "Una relación que se observa entre distritos puede ser distinta, o incluso contraria, entre las personas que viven en ellos.",
      "tablas-contingencia": "Un mismo conteo da tres porcentajes distintos según el total entre el que se divide.",
    }],
    ["salvia", {
      "grandes-numeros": "Con pocos lanzamientos la proporción varía mucho. Con miles, se acerca a la probabilidad.",
      "probabilidad-condicional": "La probabilidad cambia según el grupo de hogares que se toma como total.",
      distribuciones: "Una distribución indica qué valores puede tomar una variable y qué tan probables son.",
      normal: "En una distribución normal, la media y la desviación estándar bastan para calcular cualquier probabilidad.",
      "funciones-probabilidad": "La densidad, la probabilidad acumulada y el cuantil describen una misma curva desde tres preguntas distintas.",
      "valor-z": "El valor z permite comparar resultados de grupos con distinta media y dispersión.",
      "limite-central": "Las medias de muchas muestras siguen una distribución casi normal, aunque los datos no la sigan.",
    }],
    ["cielo", {
      "intervalos-confianza": "Cada muestra da una estimación distinta. El intervalo indica entre qué valores podría estar la proporción de la población.",
      "valor-p": "El valor p indica con qué frecuencia el azar daría un resultado como el observado si la hipótesis nula fuera cierta.",
      "intervalo-prueba": "El intervalo de confianza reúne los valores que la prueba t no rechaza.",
      "tipos-error": "Una prueba puede señalar una diferencia que no existe o pasar por alto una que sí existe.",
      "tamano-muestra": "Cuántas personas encuestar depende de la precisión que se necesita, del diseño de la muestra y de la tasa de respuesta.",
      normalidad: "Shapiro-Wilk depende mucho del número de casos. Con muchos casos rechaza la normalidad aunque la prueba t sea adecuada.",
    }],
    ["arena", {
      "comparar-medias": "La prueba t evalúa si la diferencia entre dos grupos es mayor que la que produciría el azar del muestreo.",
      "comparar-proporciones": "La diferencia entre dos porcentajes de una encuesta también tiene un margen de error.",
      "muestras-relacionadas": "Al medir dos veces a las mismas personas, cada una se compara consigo misma.",
      anova: "El ANOVA compara cuánto difieren los grupos entre sí con cuánto varían las personas dentro de cada grupo.",
      "comparaciones-multiples": "Cuantos más pares de grupos se comparan, más probable es hallar una diferencia solo por azar.",
      "chi-cuadrado": "La prueba compara los conteos observados con los que se esperarían si las dos variables no tuvieran relación.",
      varianzas: "Cuando los grupos difieren en dispersión y en tamaño, la prueba t clásica puede equivocarse más de lo previsto.",
      rangos: "Al reemplazar cada valor por su posición en el orden, un caso extremo deja de pesar tanto.",
      "prueba-fisher": "Con pocos casos, la prueba de Fisher calcula la probabilidad exacta de cada tabla posible.",
      bootstrap: "Al extraer muchas muestras de la propia muestra se estima cuánto podría variar un resultado.",
      permutacion: "Si el grupo no influyera, repartir las etiquetas al azar daría diferencias como la observada.",
    }],
    ["rosa", {
      determinacion: "R² indica qué parte del error se reduce al predecir con el modelo en lugar del promedio.",
      "recta-regresion": "La recta de regresión es la que da la menor suma de errores al cuadrado.",
      "correlacion-pendiente": "La pendiente depende de las unidades de medida. La correlación, no.",
      "pendiente-muestras": "Con otra muestra de viviendas la pendiente sería distinta. El error estándar estima cuánto cambia.",
      "valores-influyentes": "Un solo caso alejado puede cambiar la pendiente de toda la recta.",
      residuos: "Los residuos muestran lo que el modelo no explica. Si forman un patrón, el modelo no es adecuado.",
      prediccion: "Estimar el precio promedio de muchas viviendas es más preciso que predecir el de una sola.",
      "plano-regresion": "Con dos variables explicativas, el modelo deja de ser una recta y pasa a ser un plano.",
      multicolinealidad: "Cuando dos variables explicativas se parecen mucho, el modelo no puede separar con precisión el efecto de cada una.",
      "variables-control": "Al agregar una tercera variable, el efecto estimado puede reducirse, desaparecer o cambiar de signo.",
      "variables-categoricas": "Cada coeficiente es la diferencia entre una categoría y la que se toma como referencia.",
      "grafico-coeficientes": "El tamaño de un coeficiente depende de la unidad en que se mide su variable.",
      interaccion: "Hay interacción cuando el efecto de una variable depende del valor de otra.",
      "regresion-polinomica": "Un modelo con más términos siempre se acerca más a la muestra, pero puede equivocarse más con casos nuevos.",
      "regresion-logistica": "Cuando la respuesta es sí o no, el modelo logístico estima una probabilidad que siempre está entre 0 y 100\u00a0%.",
      "observaciones-agrupadas": "Dos estudiantes del mismo colegio suelen parecerse más entre sí que dos elegidos al azar, y el modelo debe tenerlo en cuenta.",
    }],
  ];
  for (const [tono, ideas] of CAPITULOS) for (const id in ideas) Object.assign(window.Datafora.SIMS[id], { tono, idea: ideas[id] });
})();
