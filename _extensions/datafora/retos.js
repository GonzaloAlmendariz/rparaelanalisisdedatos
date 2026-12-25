// Retos de cada simulación. Los que tienen alternativas piden anticipar un resultado.
// Los demás son metas que se comprueban con el estado de la simulación (cumple).
(function () {
  "use strict";
  const R = window.Datafora.RETOS;
  const igual = (a, b) => Math.abs(a - b) < 1e-6;

  R.muestreo = [
    { texto: "Antes de probarlos: ¿con qué método las estimaciones se alejan más del valor real?", ops: ["Por conglomerados", "Por conveniencia", "Sistemático"], correcta: 1,
      porque: "La muestra por conveniencia solo llega a quienes están cerca de la plaza, y ellos no opinan como el resto." },
    { texto: "Con el método por conveniencia, sube la muestra a 120 personas y observa si se corrige el error.", cumple: (e) => e.metodo === "conveniencia" && e.n === 120,
      porque: "El error apenas disminuye. El sesgo viene de cómo se elige a las personas y no de cuántas son." },
    { texto: "Consigue una distancia media de 4 puntos o menos.", cumple: (e, d) => d.lejos[e.metodo] <= 0.04,
      porque: "Se logra con un método probabilístico y una muestra más grande." },
  ];
  R["verbos-dplyr"] = [
    { texto: "Con los datos iniciales, ¿cuántas filas deja <code>summarise()</code> después de <code>group_by(continent)</code>?", ops: ["Una por país", "Una por continente", "Una sola"], correcta: 1,
      porque: "Cada grupo se resume en una fila, y aquí los grupos son los continentes." },
    { texto: "Llega a una tabla final con África en la primera fila.", cumple: (e, d) => e.av === 6 && d.ordenados[0].g === "Africa",
      porque: "Con el orden ascendente, el valor más bajo queda primero." },
    { texto: "Llega a una tabla final con solo tres continentes.", cumple: (e, d) => e.av === 6 && d.grupos.length === 3,
      porque: "Un continente sin filas después de <code>filter()</code> ya no forma un grupo." },
  ];
  R["centro-dispersion"] = [
    { texto: "La persona 7 pasa de ganar 2200 soles a ganar 9000. ¿Qué medida cambia?", ops: ["Solo la media", "Solo la mediana", "Ambas por igual"], correcta: 0,
      porque: "La mediana es el valor de la persona del medio, que sigue siendo la misma. La media usa todos los valores." },
    { texto: "Mueve los ingresos hasta que la media quede 900 soles o más por encima de la mediana.", cumple: (e, d) => d.media - d.mediana >= 900,
      porque: "Basta con un ingreso muy alto. Por eso los ingresos suelen describirse con la mediana." },
    { texto: "Consigue que la media quede por debajo de la mediana.", cumple: (e, d) => d.media < d.mediana,
      porque: "Un valor muy bajo arrastra a la media hacia la izquierda." },
  ];
  R.histograma = [
    { texto: "Si cambias el ancho de los intervalos, ¿cambia el diagrama de caja?", ops: ["Sí", "No"], correcta: 1,
      porque: "La caja se construye con los cuartiles, que se calculan con los valores y no con los intervalos." },
    { texto: "Encuentra la variable con más casos atípicos.", cumple: (e) => e.serie === "pib",
      porque: "Pocos países tienen un PIB per cápita muy por encima del resto." },
    { texto: "Elige un ancho que deje el histograma en tres barras o menos.", cumple: (e, d) => d.barras.length <= 3,
      porque: "Con intervalos tan anchos ya no se distinguen los grupos ni la asimetría." },
  ];
  R.correlacion = [
    { texto: "Si los puntos forman una U, ¿cuánto vale la correlación?", ops: ["Cerca de 1", "Cerca de 0", "Cerca de \u22121"], correcta: 1,
      porque: "La correlación solo mide la relación lineal. Compruébalo con la relación curva." },
    { texto: "Parte de una correlación lineal de 0 y consigue más de 0.30 con un solo caso atípico.", cumple: (e, d) => e.forma === "lineal" && Math.abs(e.r) < 0.01 && e.atipico && d.todo.r > 0.3,
      porque: "Cuantos menos casos hay, más pesa uno solo." },
    { texto: "Parte de una correlación de 0.90 o más y bájala a menos de 0.50 con un solo caso atípico.", cumple: (e, d) => e.forma === "lineal" && e.r >= 0.9 && e.atipico && d.todo.r < 0.5,
      porque: "Un caso muy alejado de la recta la oculta. Conviene mirar el gráfico antes de reportar el número." },
  ];
  R["grandes-numeros"] = [
    { texto: "El 3 no ha salido en los últimos diez lanzamientos de un dado justo. ¿Qué pasa con su probabilidad en el siguiente?", ops: ["Sube", "Sigue siendo 1 de 6", "Baja"], correcta: 1,
      porque: "El dado no tiene memoria. La proporción se acerca a su valor porque cada racha pesa menos entre muchos lanzamientos." },
    { texto: "Lanza el dado trucado las veces necesarias para distinguirlo del justo: 1000 o más.", cumple: (e) => e.dado === "trucado" && e.total >= 1000,
      porque: "Con pocos lanzamientos, los dos dados se confunden. Con muchos, el 3 se acerca a 25\u00a0%." },
  ];
  R.distribuciones = [
    { texto: "¿Qué distribución describe cuántas veces se acierta en 10 intentos independientes con la misma probabilidad?", ops: ["Poisson", "Binomial", "Exponencial"], correcta: 1,
      porque: "La binomial cuenta los éxitos en un número fijo de intentos." },
    { texto: "Elige los límites de una distribución normal de modo que contengan entre 94 y 96\u00a0% de los valores.", cumple: (e, d) => e.dist === "normal" && d.p >= 0.94 && d.p <= 0.96,
      porque: "En una normal, ese porcentaje queda a unas dos desviaciones estándar de la media." },
  ];
  R.normal = [
    { texto: "¿Qué parte de los valores queda a menos de una desviación estándar de la media?", ops: ["Cerca de 50\u00a0%", "Cerca de 68\u00a0%", "Cerca de 95\u00a0%"], correcta: 1,
      porque: "Se cumple en toda distribución normal, con cualquier media y desviación estándar." },
    { texto: "Con un puntaje, supera entre 89 y 91\u00a0% de los casos.", cumple: (e, d) => e.zona === "x" && d.p >= 0.89 && d.p <= 0.91,
      porque: "Corresponde a un valor z cercano a 1.28." },
    { texto: "Consigue que un puntaje de 70 esté a una desviación estándar o menos de la media.", cumple: (e, d) => e.zona === "x" && e.x === 70 && Math.abs(d.z) <= 1,
      porque: "El mismo puntaje puede ser alto o habitual. Depende de la media y de la dispersión del grupo." },
  ];
  R["limite-central"] = [
    { texto: "Si cada muestra pasa de 5 a 20 casos, ¿qué ocurre con el error estándar?", ops: ["Se reduce a la mitad", "Se reduce a la cuarta parte", "No cambia"], correcta: 0,
      porque: "El error estándar se divide entre la raíz de <i>n</i>. Para reducirlo a la mitad hacen falta cuatro veces más casos." },
    { texto: "Con la población asimétrica, consigue un error estándar de 2 o menos.", cumple: (e, d) => e.pob === "asimetrica" && d.ee <= 2,
      porque: "Con muestras más grandes, las medias quedan más cerca de la media de la población." },
    { texto: "Reúne 1000 medias de una población bimodal con muestras de 30 casos o más.", cumple: (e) => e.pob === "bimodal" && e.n >= 30 && e.total >= 1000,
      porque: "Las medias forman una sola cima entre los dos grupos, aunque casi nadie en la población tenga ese valor." },
  ];
  R["intervalos-confianza"] = [
    { texto: "Con la misma muestra, ¿qué pasa con el intervalo si la confianza sube de 90 a 99\u00a0%?", ops: ["Es más ancho", "Es más angosto", "No cambia"], correcta: 0,
      porque: "Para acertar más veces, el intervalo tiene que abarcar más valores." },
    { texto: "Con una confianza de 95\u00a0%, consigue un margen de error de 3 puntos o menos.", cumple: (e, d) => igual(e.nivel, 0.95) && d.margen <= 0.03,
      porque: "Hacen falta alrededor de 1000 personas. Por eso muchas encuestas nacionales usan muestras de ese tamaño." },
    { texto: "Reúne 1000 intervalos con una confianza de 80\u00a0% y compara el porcentaje que contiene el valor.", cumple: (e) => igual(e.nivel, 0.8) && e.total >= 1000,
      porque: "Alrededor de 800 lo contienen: el nivel de confianza describe al procedimiento repetido." },
  ];
  R["valor-p"] = [
    { texto: "¿Qué significa un valor p de 0.04?", ops: ["H\u2080 tiene 4\u00a0% de probabilidad de ser cierta", "Si H\u2080 fuera cierta, 4 de cada 100 muestras darían un resultado así o más extremo", "Hay 4\u00a0% de probabilidad de que el resultado se repita"], correcta: 1,
      porque: "El valor p parte de que H\u2080 es cierta y mide qué tan raro sería el resultado. No es la probabilidad de H\u2080." },
    { texto: "Con un apoyo de 63\u00a0% en la encuesta, un \u03b1 de 5\u00a0% y la alternativa mayor, rechaza H\u2080.", cumple: (e, d) => igual(e.obs, 0.63) && igual(e.alfa, 0.05) && e.cola === "mayor" && d.p <= 0.05,
      porque: "La misma diferencia de 3 puntos resulta significativa si la muestra es más grande." },
    { texto: "Reúne 1000 encuestas simuladas y compara su proporción de casos extremos con el valor p.", cumple: (e) => e.total >= 1000,
      porque: "Las dos cifras se parecen porque la curva describe lo que ocurre al repetir la encuesta muchas veces." },
  ];
  R["tipos-error"] = [
    { texto: "Si reduces \u03b1 sin cambiar nada más, ¿qué ocurre con el error tipo II?", ops: ["Aumenta", "Disminuye", "No cambia"], correcta: 0,
      porque: "Al exigir más evidencia para rechazar H\u2080, se dejan pasar más diferencias reales." },
    { texto: "Con un \u03b1 de 5\u00a0% y un apoyo real de 70\u00a0%, consigue un poder de 80\u00a0% o más.", cumple: (e, d) => igual(e.alfa, 0.05) && igual(e.h1, 0.7) && d.poder >= 0.8,
      porque: "Con más personas, las dos curvas se angostan y se superponen menos." },
    { texto: "Deja \u03b1 y el error tipo II por debajo de 5\u00a0% al mismo tiempo.", cumple: (e, d) => d.alfa < 0.05 && d.beta < 0.05,
      porque: "Reducir los dos errores a la vez exige más personas o una diferencia real más grande." },
  ];
  R["comparar-medias"] = [
    { texto: "Si la diferencia observada es la misma y hay más personas por grupo, ¿qué pasa con <i>t</i>?", ops: ["Aumenta", "Disminuye", "No cambia"], correcta: 0,
      porque: "El error estándar disminuye y la diferencia queda a más errores estándar de 0." },
    { texto: "Con una diferencia de 1 hora o menos, rechaza H\u2080.", cumple: (e, d) => e.dif <= 1.001 && d.p <= 0.05,
      porque: "Una diferencia pequeña puede ser significativa. Significativa no quiere decir importante." },
    { texto: "Con una diferencia de 3 horas o más, consigue que no se rechace H\u2080.", cumple: (e, d) => e.dif >= 2.999 && d.p > 0.05,
      porque: "Con pocas personas y mucha dispersión, ni una diferencia grande se distingue del azar." },
  ];
  R.anova = [
    { texto: "Si disminuye la variación dentro de los sectores, ¿qué ocurre con F?", ops: ["Aumenta", "Disminuye", "No cambia"], correcta: 0,
      porque: "La variación dentro de los grupos es el denominador de F." },
    { texto: "Con 5 personas por sector, rechaza la hipótesis de medias iguales.", cumple: (e, d) => e.n === 5 && d.p <= 0.05,
      porque: "Con muestras pequeñas hace falta una diferencia grande entre sectores o poca variación dentro de ellos." },
    { texto: "Con alguna diferencia entre sectores, consigue un F menor que 1.", cumple: (e, d) => e.entre > 0 && d.f < 1,
      porque: "La diferencia entre las medias es menor que la que produciría el azar con esa variación." },
  ];
  R["chi-cuadrado"] = [
    { texto: "Si se duplica el número de personas y los porcentajes se mantienen, ¿qué pasa con \u03c7²?", ops: ["No cambia", "Se duplica aproximadamente", "Se reduce a la mitad"], correcta: 1,
      porque: "\u03c7² crece con el tamaño de la muestra. Por eso no mide qué tan fuerte es la relación." },
    { texto: "Con 500 personas, baja \u03c7² a menos de 1.", cumple: (e, d) => Math.round(e.n) === 500 && d.chi < 1,
      porque: "Ocurre cuando los tres niveles tienen casi el mismo porcentaje de empleo informal." },
    { texto: "Con 100 personas, rechaza la independencia.", cumple: (e, d) => Math.round(e.n) === 100 && d.p <= 0.05,
      porque: "Con pocas personas, solo se detectan diferencias grandes." },
  ];
  R.bootstrap = [
    { texto: "¿Por qué algunas personas salen más de una vez en una remuestra?", ops: ["Porque el sorteo es con reemplazo", "Porque hay personas con la misma estatura", "Porque la muestra es pequeña"], correcta: 0,
      porque: "Cada persona vuelve al grupo después del sorteo. Sin reemplazo, todas las remuestras serían iguales a la muestra." },
    { texto: "Consigue un intervalo para la media de menos de 3 cm de ancho.", cumple: (e, d) => e.est === "media" && e.total >= 100 && d.alto - d.bajo < 3,
      porque: "Depende de cuántas personas hay en la muestra original. Agregar remuestras no lo hace más angosto." },
  ];
  R.permutacion = [
    { texto: "Si las dos medias fueran iguales, ¿cuánto valdría el valor p?", ops: ["0", "0.5", "1"], correcta: 2,
      porque: "Toda permutación daría una diferencia igual o mayor que 0. Compruébalo con una diferencia de 0." },
    { texto: "Con una diferencia de 2 horas o menos y 100 permutaciones o más, consigue un valor p de 0.05 o menos.", cumple: (e, d) => e.dif <= 2.001 && e.total >= 100 && d.p <= 0.05,
      porque: "Con más personas por grupo, las permutaciones dan diferencias más pequeñas." },
  ];
  R["recta-regresion"] = [
    { texto: "¿Qué recta es la de mínimos cuadrados?", ops: ["La que pasa por más puntos", "La que hace menor la suma de los residuos al cuadrado", "La que une el primer punto con el último"], correcta: 1,
      porque: "Puede no pasar por ningún punto." },
    { texto: "Ajusta la recta a mano hasta que la suma de cuadrados supere a la mínima en 5\u00a0% o menos.", cumple: (e, d) => { const x = d.sce / d.minima - 1; return x < 0.05 && x > 1e-9; },
      porque: "Hay muchas rectas casi tan buenas como la mejor. El intervalo de confianza de la pendiente describe esa incertidumbre." },
  ];
  R["correlacion-pendiente"] = [
    { texto: "Si la distancia pasa de metros a kilómetros, ¿qué ocurre con la pendiente?", ops: ["Se multiplica por 1000", "Se divide entre 1000", "No cambia"], correcta: 0,
      porque: "Un kilómetro más equivale a mil metros más. La correlación no cambia porque no tiene unidades." },
    { texto: "Elige las unidades con las que la pendiente es más grande.", cumple: (e) => e.x === "km" && e.y === "uno",
      porque: "Una pendiente grande no indica una relación más fuerte: depende de las unidades." },
  ];
  R["plano-regresion"] = [
    { texto: "En el modelo simple, el precio baja 2.2 por kilómetro. Al agregar las tiendas, baja 1.7. ¿Por qué cambia?", ops: ["Las viviendas alejadas también tienen menos tiendas", "Hay menos viviendas en el modelo", "Cambia la unidad de la distancia"], correcta: 0,
      porque: "El modelo simple atribuye a la distancia una parte de la diferencia que corresponde a las tiendas." },
    { texto: "Gira el gráfico hasta que el plano se vea como una recta.", cumple: (e, d) => Math.abs(d.frente) < 0.035,
      porque: "Desde ese lado, los residuos se ven como en la regresión simple: son distancias verticales a una recta." },
    { texto: "Mantén constantes las tiendas y mueve su número a 9 o más. ¿Qué cambia en la línea?", cumple: (e) => e.fija === "tiendas" && e.tiendas >= 9,
      porque: "Cambia su altura, pero no su pendiente. El coeficiente de la distancia es el mismo con cualquier número de tiendas." },
  ];
})();
