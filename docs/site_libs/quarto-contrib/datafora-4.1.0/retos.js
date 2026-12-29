// Retos de cada simulación. Los que tienen alternativas piden anticipar un resultado.
// Otros son metas que se comprueban con el estado de la simulación (cumple).
(function () {
  "use strict";
  const R = window.Datafora.RETOS;
  const igual = (a, b) => Math.abs(a - b) < 1e-6;

  R.muestreo = [
    { texto: "¿Con qué método de muestreo las estimaciones se alejan más del valor de la población?", ops: ["Por conglomerados", "Sistemático", "Por conveniencia"], correcta: 2,
      porque: "La muestra por conveniencia reúne solo a quienes están cerca de la plaza, que apoyan la propuesta más que el resto del distrito." },
    { texto: "En el muestreo por conveniencia, ¿se corrige el error al encuestar a 120 personas?", cumple: (e) => e.metodo === "conveniencia" && e.n === 120,
      porque: "El error es prácticamente el mismo. El sesgo proviene de la forma de elegir a las personas, y una muestra más grande no lo reduce." },
    { texto: "¿Con qué método y qué tamaño de muestra las estimaciones se alejan en promedio 4 puntos o menos del valor de la población?", cumple: (e, d) => d.lejos[e.metodo] <= 0.04,
      porque: "Con un método probabilístico y una muestra grande. Las dos condiciones importan: la primera evita el sesgo y la segunda reduce la variación entre muestras." },
  ];
  const seis = (d, v) => d.valores.length === v.length && d.valores.every((q, i) => q === v[i]);
  R["operaciones-vectores"] = [
    { texto: "¿Qué calcula <code>mean(mi_vector > 3)</code>?", ops: ["La proporción de elementos mayores que 3", "El promedio de los elementos mayores que 3", "La cantidad de elementos mayores que 3"], correcta: 0,
      porque: "La comparación da un TRUE por cada elemento que la cumple. Como TRUE vale 1 y FALSE vale 0, el promedio es la proporción: 4 de 6, es decir 0.67." },
    { texto: "¿Con qué número la comparación <code>mi_vector ></code> se cumple exactamente en 2 elementos?", cumple: (e, d) => e.op === ">" && e.con === "numero" && d.r.filter(Boolean).length === 2,
      porque: "Con 6, 7 u 8, porque solo el 9 y el 12 son mayores. Con 6, el propio 6 no cumple la condición, ya que el operador > excluye el valor con el que se compara." },
    { texto: "Al sumar un vector más corto, R repite sus elementos. ¿En qué caso la suma del resultado es 69?", cumple: (e, d) => e.op === "+" && e.con === "corto" && e.resumen === "sum" && d.resumen === 69,
      porque: "Al sumar el vector con 1 y 10. R usa cada uno tres veces, y el total es 36 + 3 + 30. No muestra ninguna advertencia porque 6 es múltiplo de 2, así que conviene revisar el largo de los vectores." },
  ];
  R["seleccion-vectores"] = [
    { texto: "¿Qué devuelve <code>mi_vector > 5</code>, sin corchetes?", ops: ["Un valor lógico por cada elemento", "Los elementos mayores que 5", "La cantidad de elementos mayores que 5"], correcta: 0,
      porque: "Devuelve seis valores, cada uno TRUE o FALSE. Para obtener los elementos que cumplen la condición hay que escribirla entre corchetes." },
    { texto: "¿Con qué par de condiciones se seleccionan solo el 4 y el 3?", cumple: (e, d) => e.modo === "condicion" && e.union !== "no" && seis(d, [4, 3]),
      porque: "Una posibilidad es mi_vector > 2 & mi_vector < 5. Con el operador &, cada elemento debe cumplir las dos condiciones." },
    { texto: "¿Con qué par de condiciones se seleccionan solo el 2 y el 12?", cumple: (e, d) => e.modo === "condicion" && e.union !== "no" && seis(d, [2, 12]),
      porque: "Una posibilidad es mi_vector < 3 | mi_vector > 9. Con & no quedaría ninguno, porque un número no puede ser menor que 3 y mayor que 9." },
  ];
  R["union-tablas"] = [
    { texto: "Antes de unir dos tablas se quiere saber qué personas quedarán sin zona. ¿Qué función conviene usar?", ops: ["anti_join()", "inner_join()", "full_join()"], correcta: 0,
      porque: "La función anti_join() muestra solo las filas sin pareja en la otra tabla. En este ejemplo es la persona de Rímac." },
    { texto: "¿Con qué unión el promedio de satisfacción baja de 3.40 a 3.14?", cumple: (e, d) => Math.abs(d.media - 22 / 7) < 0.001,
      porque: "Con la tabla que incluye Ate dos veces. Las dos personas de ese distrito, con 3 y 2 puntos, aparecen repetidas y cuentan el doble en el promedio. Conviene comparar el número de filas antes y después de unir." },
    { texto: "En la segunda tabla, Rímac está escrito sin tilde. ¿Con qué función quedan en el resultado las dos formas del nombre?", cumple: (e) => e.tabla === "tilde" && e.fn === "full",
      porque: "Con full_join(), que conserva las filas sin pareja de las dos tablas. Al ver los dos nombres juntos se advierte el error de escritura." },
  ];
  R["verbos-dplyr"] = [
    { texto: "Con los datos iniciales, ¿cuántas filas deja <code>summarise()</code> después de <code>group_by(continent)</code>?", ops: ["Una sola", "Una por país", "Una por continente"], correcta: 2,
      porque: "Cada grupo se resume en una fila, y aquí los grupos son los continentes." },
    { texto: "¿Con qué orden África queda en la primera fila de la tabla final?", cumple: (e, d) => e.av === 6 && d.ordenados[0].g === "Africa",
      porque: "Con el orden ascendente, el valor más bajo aparece primero." },
    { texto: "¿Con qué filtro la tabla final tiene solo tres continentes?", cumple: (e, d) => e.av === 6 && d.grupos.length === 3,
      porque: "Con uno que retire a todos los países de algún continente. Un grupo sin filas después de <code>filter()</code> desaparece del resumen, y la tabla final no lo advierte." },
  ];
  R["tipos-variables"] = [
    { texto: "En una base, el distrito se guardó con los códigos 1, 2, 3 y 4, y la media de esa columna es 2.55. ¿Qué indica?", ops: ["Que la mayoría vive en el distrito 3", "Que el distrito típico está entre el 2 y el 3", "Nada sobre las características de las personas"], correcta: 2,
      porque: "Los códigos solo identifican a los distritos. Con otra numeración la media sería distinta, aunque las personas fueran las mismas." },
    { texto: "¿En qué caso la media de una variable categórica es igual a una proporción?", cumple: (e) => e.variable === "voto" && e.resumen === "media" && e.codigos === "a",
      porque: "Cuando tiene dos categorías con los códigos 0 y 1. La suma cuenta a quienes respondieron que sí, y al dividirla entre el total se obtiene su proporción." },
    { texto: "Para el nivel educativo con los otros códigos, ¿qué resumen respeta el orden de las categorías sin depender de la distancia entre ellas?", cumple: (e) => e.variable === "educacion" && e.codigos === "b" && e.resumen === "mediana",
      porque: "La mediana, que solo usa el orden de las personas. La moda tampoco cambia con los códigos, pero no considera que las categorías están ordenadas." },
  ];
  R.medicion = [
    { texto: "La pregunta por el trabajo principal deja fuera 500 soles. Si se repite 200 veces en vez de 8, ¿a qué valor se acerca el promedio?", ops: ["A 1800 soles", "A 1300 soles", "A un valor que no se puede anticipar"], correcta: 1,
      porque: "Repetir la pregunta reduce la variación, pero en todas las respuestas falta el mismo ingreso." },
    { texto: "Las respuestas varían 400 soles o más. ¿Qué debe cumplir la pregunta para que el promedio quede a menos de 40 soles del ingreso real?", cumple: (e, d) => e.varia >= 400 && Math.abs(d.error) < 40,
      porque: "Debe recoger todo el concepto y repetirse muchas veces. En ese caso, los errores hacia arriba y hacia abajo se compensan en el promedio." },
    { texto: "¿En qué caso las respuestas se parecen mucho entre sí, con una desviación estándar menor que 30, y el promedio se aleja 600 soles o más del ingreso real?", cumple: (e, d) => d.de < 30 && Math.abs(d.error) >= 600,
      porque: "Cuando la medición es confiable y no es válida. La coincidencia entre las respuestas no garantiza que midan el concepto que interesa." },
  ];
  R["no-respuesta"] = [
    { texto: "Responde solo el 30\u00a0% de cada grupo. ¿Qué efecto tienen los ponderadores en la estimación?", ops: ["La acercan al valor de la población", "Ninguno", "La alejan del valor de la población"], correcta: 1,
      porque: "Si los dos grupos responden en la misma proporción, las respuestas ya tienen la composición de la población y todos los ponderadores son iguales a 1." },
    { texto: "Responde menos de la mitad de las personas y no se usan ponderadores. ¿En qué caso la estimación queda a menos de 1 punto del valor de la población?", cumple: (e, d) => !e.ponderar && Math.abs(d.simple - 0.595) < 0.01 && d.total < 500,
      porque: "Cuando quienes responden se parecen a quienes no lo hacen. Una tasa de respuesta baja aumenta el riesgo de error, pero no lo determina por sí sola." },
    { texto: "¿En qué caso la estimación ponderada queda a más de 5 puntos del valor de la población?", cumple: (e, d) => e.ponderar && Math.abs(d.ponderada - 0.595) > 0.05,
      porque: "Cuando, dentro de cada nivel educativo, responden menos las personas que aprueban la gestión. Los ponderadores igualan el tamaño de los grupos y no pueden corregir diferencias que ocurren dentro de ellos." },
  ];
  R["asignacion-azar"] = [
    { texto: "Con inscripción voluntaria, la diferencia observada es mayor que el efecto de las tutorías. ¿Se corrige al estudiar a 120 estudiantes en vez de 24?", ops: ["No, porque en el programa seguiría habiendo más lectores", "Sí, porque el azar se reduce", "Sí, siempre que se repita el estudio"], correcta: 0,
      porque: "Con más estudiantes la estimación varía menos, pero se concentra alrededor de un valor equivocado. El sesgo proviene de quién se inscribe." },
    { texto: "Las tutorías no tienen ningún efecto. ¿En qué caso la diferencia promedio de mil estudios con inscripción voluntaria es de 2 puntos o más?", cumple: (e, d) => e.ver === "mil" && e.efecto === 0 && d.mil.medias.voluntaria >= 1.995,
      porque: "Cuando la lectura influye en la nota y también en quién se inscribe. Es una de las razones por las que una asociación no demuestra una causa." },
    { texto: "Los lectores se inscriben más que el resto. ¿En qué caso los estudios con inscripción voluntaria estiman bien el efecto, con un error promedio menor que 0.15?", cumple: (e, d) => e.ver === "mil" && e.inscribe > 0.52 && Math.abs(d.mil.medias.voluntaria - e.efecto) < 0.15,
      porque: "Cuando la lectura no influye en la nota. Una variable es confusora solo si se relaciona a la vez con entrar al programa y con el resultado." },
  ];
  R["datos-faltantes"] = [
    { texto: "Las personas con ingresos más altos no los declaran. Si se completan los datos faltantes con la media de quienes respondieron, ¿qué ocurre con la media?", ops: ["Se acerca más a la media real", "Se aleja más de la media real", "Es la misma que al eliminar las filas"], correcta: 2,
      porque: "Agregar valores iguales a la media no la modifica, por lo que el sesgo se mantiene. Además, la desviación estándar se reduce y los ingresos parecen más homogéneos de lo que son." },
    { texto: "Falta 40\u00a0% o más de los ingresos, sobre todo de las personas con más estudios. ¿Con qué tratamiento se obtiene una media a 100 soles o menos de la real?", cumple: (e, d) => e.motivo === "educacion" && e.falta >= 0.395 && Math.abs(d.media - d.real) <= 100,
      porque: "Con la regresión. Los años de educación se conocen para todas las personas y explican por qué faltan los datos, así que sirven para estimar los ingresos que no se declararon." },
    { texto: "¿En qué caso la desviación estándar obtenida es menos de la mitad de la real?", cumple: (e, d) => d.de < d.deReal / 2,
      porque: "Ocurre al completar con la media cuando faltan muchos datos. Todas esas personas quedan con el mismo ingreso, y cualquier cálculo que use la desviación estándar parecerá más preciso de lo que es." },
  ];
  R["capas-ggplot"] = [
    { texto: "Se quiere que los puntos de cada continente tengan un color distinto. ¿Dónde se escribe?", ops: ["En labs(), como color = \"Continente\"", "En geom_point(), como color = \"red\"", "Dentro de aes(), como color = continent"], correcta: 2,
      porque: "aes() asigna las variables de la tabla a los elementos del gráfico. Un color escrito fuera de aes() se aplica por igual a todos los puntos." },
    { texto: "¿Cómo se obtiene una recta de tendencia por continente, todas en el mismo panel?", cumple: (e) => e.ejes && e.tendencia && e.color === "continente" && !e.facetas,
      porque: "Al asignar el continente al color. ggplot2 forma entonces un grupo por continente y ajusta una recta en cada uno." },
    { texto: "El gráfico se incluirá en un informe. ¿Qué componentes permiten distinguir a los países con un PIB bajo y entender los ejes sin conocer la tabla?", cumple: (e) => e.ejes && e.puntos && e.log && e.etiquetas,
      porque: "La escala logarítmica separa los puntos que estaban juntos, y labs() reemplaza los nombres de las columnas por un nombre y una unidad." },
  ];
  R["barras-dos-variables"] = [
    { texto: "Se quiere saber en qué nivel de esperanza de vida es mayor la parte de países africanos, y cada nivel reúne una cantidad distinta de países. ¿Qué gráfico conviene?", ops: ["Barras de proporción", "Barras agrupadas", "Barras apiladas"], correcta: 0,
      porque: "En las barras de proporción, todas miden 100\u00a0%. Así se compara la parte de África sin que influya cuántos países tiene cada nivel." },
    { texto: "¿En qué gráfico los segmentos de Asia parten de 0 en las tres barras y además se ve el total de cada nivel?", cumple: (e) => e.eje === "nivel" && e.forma === "apiladas" && e.continente === "2" && e.base,
      porque: "En las barras apiladas con Asia en la base. Las agrupadas también parten de 0, pero no muestran el total." },
    { texto: "¿Qué gráfico permite comparar entre continentes la parte de países con un nivel alto?", cumple: (e) => e.eje === "continente" && e.forma === "proporcion" && e.nivel === "2",
      porque: "Las barras de proporción con el continente en el eje horizontal. La variable de ese eje define los grupos que suman 100\u00a0%." },
  ];
  R["eleccion-grafico"] = [
    { texto: "En un gráfico de barras con la esperanza de vida de los países, la barra de África llega a 2850. ¿A qué se debe?", ops: ["África tiene la esperanza de vida más alta", "Hay un error en los datos de un país", "La barra suma los valores de sus 52 países"], correcta: 2,
      porque: "<code>geom_col()</code> suma las filas que comparten un mismo valor en el eje horizontal. Para comparar continentes conviene usar cajas o calcular antes el promedio." },
    { texto: "Se quiere saber si la esperanza de vida cambia con el PIB per cápita. ¿Qué gráfico es adecuado?", cumple: (e, d) => e.ver === "dos" && d.nivel === "Adecuado",
      porque: "El de dispersión, que conserva los dos valores de cada país. La relación se reconoce en la forma que toman los puntos." },
    { texto: "¿Qué gráfico dibuja R sin ningún aviso, aunque todas las barras midan lo mismo?", cumple: (e) => e.ver === "vida" && e.grafico === "barras",
      porque: "El de barras con una variable numérica. <code>geom_bar()</code> cuenta cuántas veces aparece cada valor, y casi todos aparecen una sola vez. El histograma los agrupa en intervalos y permite ver la distribución." },
  ];
  R["centro-dispersion"] = [
    { texto: "En un grupo de siete personas, una pasa de ganar 2200 soles a ganar 9000. ¿Qué medida cambia?", ops: ["Solo la media", "Solo la mediana", "Ambas por igual"], correcta: 0,
      porque: "La mediana es el ingreso de la persona del centro, que sigue siendo la misma. La media se calcula con todos los montos y aumenta." },
    { texto: "¿Con qué ingresos la media supera a la mediana en 900 soles o más?", cumple: (e, d) => d.media - d.mediana >= 900,
      porque: "Es suficiente con que una persona gane mucho más que las demás. Como en casi todos los países los ingresos se distribuyen así, suelen describirse con la mediana." },
    { texto: "¿Con qué ingresos la media queda por debajo de la mediana?", cumple: (e, d) => d.media < d.mediana,
      porque: "Ocurre cuando una o más personas ganan mucho menos que el resto. Comparar las dos medidas permite saber hacia qué lado se alejan los valores extremos." },
  ];
  R["division-n-1"] = [
    { texto: "Se toman muchas muestras de 4 personas y en cada una la varianza se divide entre n. ¿Cómo es el promedio de esas varianzas?", ops: ["Menor que la varianza de la población", "Igual a la varianza de la población", "Mayor que la varianza de la población"], correcta: 0,
      porque: "Las distancias se miden desde la media de la propia muestra, que siempre está cerca de sus datos. Con 4 personas, el promedio es unas tres cuartas partes de la varianza de la población." },
    { texto: "La varianza de la población es 100. ¿Puede una muestra de 4 personas tener una varianza mayor que 200, calculada con <i>n</i> \u2212 1?", cumple: (e, d) => e.n === 4 && d.conN1 > 200,
      porque: "Sí. Con tan pocas personas la varianza cambia mucho de una muestra a otra. Dividir entre <i>n</i> \u2212 1 corrige el promedio de muchas muestras, pero cada una puede alejarse de 100." },
    { texto: "¿Desde cuántas personas dividir entre <i>n</i> da un promedio a menos de 5 puntos de la varianza de la población?", cumple: (e, d) => Math.abs(d.promN - 100) < 5,
      porque: "Desde unas 20. En muestras más grandes, la diferencia entre dividir entre <i>n</i> y entre <i>n</i> \u2212 1 es menor que 5\u00a0% y no suele cambiar las conclusiones." },
  ];
  R.percentiles = [
    { texto: "Una estudiante obtuvo un puntaje en el percentil 90 de su promoción. ¿Qué significa?", ops: ["Respondió bien el 90\u00a0% de las preguntas", "Su puntaje fue 90", "Superó a cerca del 90\u00a0% de la promoción"], correcta: 2,
      porque: "Un percentil indica la posición frente a los demás casos. Un mismo percentil puede corresponder a un puntaje alto o bajo, según el grupo." },
    { texto: "La esperanza de vida del Perú en 2007 era de 71.4 años. ¿Cuál es el percentil más bajo con un valor mayor?", cumple: (e, d) => e.datos === "paises" && d.valor > 71.421 && d.previo <= 71.421,
      porque: "Está cerca del 50, lo que indica que alrededor de la mitad de los países tenía una esperanza de vida menor que la del Perú." },
    { texto: "Con los 20 datos, ¿qué cambio aumenta el rango a más de 24 y mantiene el rango intercuartílico?", cumple: (e, d) => e.datos === "veinte" && d.rango > 24,
      porque: "Aumentar el dato más alto. El rango depende solo de los dos valores extremos, mientras que el rango intercuartílico depende de la mitad central." },
  ];
  R.desigualdad = [
    { texto: "Si el ingreso de todos los hogares se duplica, ¿qué ocurre con el coeficiente de Gini?", ops: ["Se duplica", "Se reduce a la mitad", "No cambia"], correcta: 2,
      porque: "Cada hogar sigue recibiendo la misma parte del total. El coeficiente mide cómo se reparte el ingreso y no qué tan alto es." },
    { texto: "El grupo A reúne 6000 soles y tiene un coeficiente de 0.40. ¿Con qué reparto del mismo total el coeficiente baja a 0.30 o menos?", cumple: (e, d) => d.total === 6000 && d.gini <= 0.3001 && d.gini > 0.01,
      porque: "Con uno que traslade ingreso del hogar que más recibe al que menos recibe. La curva se acerca entonces a la diagonal." },
    { texto: "¿En qué otro reparto con un coeficiente de 0.40 los dos hogares con menos ingresos reciben menos del 5\u00a0% del total?", cumple: (e, d) => Math.abs(d.gini - 0.4) < 0.005 && d.bajo < 0.05,
      porque: "El grupo B es un ejemplo. Tiene el mismo coeficiente que el grupo A, pero los dos hogares más pobres no reciben nada. Por eso el coeficiente suele presentarse junto con la parte que reciben los más pobres y los más ricos." },
  ];
  R["forma-distribucion"] = [
    { texto: "La asimetría de los ingresos de una ciudad es 2.5. ¿Qué indica?", ops: ["La mayoría gana más que la media", "El ingreso medio es 2.5 veces la mediana", "Unos pocos ingresos son mucho más altos que los demás"], correcta: 2,
      porque: "Los casos más alejados están por encima de la media y la elevan, de modo que la mayoría de las personas suele ganar menos que la media." },
    { texto: "¿Qué datos tienen una asimetría cercana a 0 sin que los casos se concentren alrededor de la media?", cumple: (e, d) => Math.abs(d.f.A) < 0.1 && d.f.K < 2,
      porque: "Los de una distribución uniforme o con dos grupos separados. La asimetría compara los dos lados, y no indica dónde se concentran los casos." },
    { texto: "En la esperanza de vida, ¿qué caso agregado haría que la asimetría fuera positiva?", cumple: (e, d) => e.datos === "vida" && e.extra !== 0 && d.f.A > 0,
      porque: "Un valor muy por encima de los demás. Como un solo caso puede cambiar el signo, antes de interpretar la medida conviene revisar el gráfico y los valores extremos." },
  ];
  R.histograma = [
    { texto: "En un histograma con su diagrama de caja se cambia el ancho de los intervalos. ¿Qué parte del gráfico cambia?", ops: ["El histograma y el diagrama de caja", "Solo el diagrama de caja", "Solo el histograma"], correcta: 2,
      porque: "La caja se construye con los cuartiles, que se calculan con los valores originales y no con los intervalos." },
    { texto: "¿Qué variable tiene más casos atípicos?", cumple: (e) => e.serie === "pib",
      porque: "El PIB per cápita. Unos pocos países tienen valores muy superiores al resto, algo habitual en las variables económicas." },
    { texto: "¿Con qué ancho el histograma queda en tres barras o menos?", cumple: (e, d) => d.barras.length <= 3,
      porque: "Con intervalos muy anchos, que ocultan los grupos y la asimetría. El ancho es una decisión de quien analiza y conviene probar varios." },
  ];
  R["graficos-escalas"] = [
    { texto: "En 2007 la esperanza de vida media fue de 80.7 años en Oceanía y de 54.8 en África. Si el eje de un gráfico de barras empieza en 50, ¿cuántas veces mide la barra de Oceanía la de África?", ops: ["1.5 veces", "Cerca de 3 veces", "Más de 6 veces"], correcta: 2,
      porque: "Desde 50, las barras miden 30.7 y 4.8 años. La proporción entre ellas ya no corresponde a la que hay entre los valores." },
    { texto: "Con barras y la esperanza de vida, ¿en qué valor debe empezar el eje para que la barra más alta mida entre 3 y 5 veces la más baja?", cumple: (e, d) => e.variable === "vida" && e.forma === "barras" && d.dibujo >= 3 && d.dibujo <= 5,
      porque: "En un valor cercano al del continente con la esperanza de vida más baja. Los datos son los mismos, y la diferencia que percibe el lector depende del inicio del eje." },
    { texto: "¿Con qué variable tiene sentido un gráfico circular?", cumple: (e, d) => e.forma === "torta" && d.V.total,
      porque: "Con el número de países, porque los de cada continente suman un total de 142. Los promedios por continente no se suman, así que no forman las partes de un todo." },
  ];
  R["tablas-contingencia"] = [
    { texto: "En una encuesta, 80\u00a0% de quienes usan bicicleta tiene menos de 40 años. ¿Qué indica ese porcentaje?", ops: ["De cada 10 personas menores de 40 años, 8 usan bicicleta", "De cada 10 personas encuestadas, 8 usan bicicleta y tienen menos de 40", "De cada 10 personas que usan bicicleta, 8 tienen menos de 40 años"], correcta: 2,
      porque: "La base del porcentaje son quienes usan bicicleta. Para saber qué parte de las personas jóvenes la usa habría que dividir entre las personas jóvenes." },
    { texto: "Con los porcentajes por fila, ¿en qué continente todos los países tienen el mismo nivel?", cumple: (e, d) => e.base === "fila" && d.v === 1,
      porque: "Con los límites iniciales, en Europa y en Oceanía. El primero reúne 30 países y el segundo, 2, por lo que un 100\u00a0% debe leerse junto con el número de casos." },
    { texto: "Con los porcentajes por fila, ¿con qué límites 70\u00a0% o más de los países de África tiene un nivel bajo?", cumple: (e, d) => e.base === "fila" && d.i === 0 && d.j === 0 && d.v >= 0.7,
      porque: "Al subir el límite del nivel bajo. Los países son los mismos, pero el resultado depende de cómo se definieron los niveles, y por eso el informe debe indicarlo." },
  ];
  R["cambio-porcentual"] = [
    { texto: "La asistencia a un programa pasa de 20\u00a0% a 30\u00a0%. ¿Qué frase es correcta?", ops: ["La asistencia aumentó un 10\u00a0%", "La asistencia aumentó 10 puntos porcentuales", "La asistencia aumentó 50 puntos porcentuales"], correcta: 1,
      porque: "La resta de los porcentajes es 10 y se expresa en puntos porcentuales. En términos relativos, el aumento es de 50\u00a0%." },
    { texto: "¿En qué caso un aumento de un punto porcentual equivale a duplicar el porcentaje?", cumple: (e, d) => d.puntos === 1 && Math.abs(d.relativo - 1) < 1e-6,
      porque: "De 1\u00a0% a 2\u00a0%. Un cambio pequeño en puntos puede ser grande en términos relativos, y por eso conviene presentar siempre los dos porcentajes." },
    { texto: "Un porcentaje de 40\u00a0% disminuye a la mitad y después aumenta un 50\u00a0%. ¿Cuáles son los valores inicial y final de ese segundo cambio?", cumple: (e) => Math.abs(e.a - 20) < 0.01 && Math.abs(e.b - 30) < 0.01,
      porque: "De 20\u00a0% a 30\u00a0%. El porcentaje no regresa a 40\u00a0% porque el segundo cambio se calcula sobre 20." },
  ];
  R["grupos-personas"] = [
    { texto: "En los distritos con más ingresos hay más apoyo al programa. Con estos datos, ¿qué se puede afirmar sobre las personas de un mismo distrito?", ops: ["Las que ganan más lo apoyan más", "Las que ganan más lo apoyan menos", "No se puede afirmar nada"], correcta: 2,
      porque: "Los promedios de los distritos no contienen información sobre las diferencias entre sus habitantes. Para eso hacen falta datos de personas." },
    { texto: "¿En qué caso los distritos con más ingresos apoyan más el programa, aunque dentro de cada uno el ingreso no se relacione con el apoyo?", cumple: (e) => e.entre >= 0.3 && Math.abs(e.dentro) < 0.05,
      porque: "Cuando la pendiente dentro de cada distrito es 0. La diferencia entre distritos podría deberse a características del lugar, como sus servicios públicos, y no al ingreso de cada persona." },
    { texto: "Dentro de cada distrito, la pendiente es de \u22121.4 o menos. ¿Con qué relación entre los distritos la recta con todas las personas es casi horizontal, entre \u22120.05 y 0.05?", cumple: (e, d) => e.dentro <= -1.35 && Math.abs(d.todas.pendiente) <= 0.05,
      porque: "Con una relación positiva que compense la negativa. La recta general indicaría que no hay relación, aunque en cada distrito sí la hay. Por eso conviene analizar también los grupos por separado." },
  ];
  R.correlacion = [
    { texto: "Los casos forman una curva con forma de U simétrica. ¿Cuánto vale la correlación?", ops: ["Cerca de 1", "Cerca de 0", "Cerca de \u22121"], correcta: 1,
      porque: "En la mitad izquierda la relación es descendente y en la derecha, ascendente, por lo que se compensan. El coeficiente solo describe relaciones lineales, y por eso se acompaña con un gráfico de dispersión." },
    { texto: "Con una correlación lineal de 0 en los demás casos, ¿dónde tendría que estar el caso atípico para que el coeficiente pase de 0.30?", cumple: (e, d) => e.forma === "lineal" && Math.abs(e.r) < 0.01 && e.atipico && d.todo.r > 0.3,
      porque: "Debe alejarse de la media hacia el mismo lado en las dos variables. Su efecto es mayor cuando hay pocos casos, porque cada uno cuenta más en el promedio." },
    { texto: "Con una correlación de 0.90 o más en los demás casos, ¿dónde tendría que estar el caso atípico para que el coeficiente baje de 0.50?", cumple: (e, d) => e.forma === "lineal" && e.r >= 0.9 && e.atipico && d.todo.r < 0.5,
      porque: "Debe estar lejos de la recta que siguen los demás. La relación existe en casi todos los casos y el coeficiente no la refleja, algo que solo se advierte al revisar el gráfico." },
  ];
  R["grandes-numeros"] = [
    { texto: "Un dado justo no ha mostrado el 3 en los últimos diez lanzamientos. ¿Cuál es la probabilidad de obtenerlo en el siguiente?", ops: ["Es mayor, porque el 3 no ha salido", "Es 1 de 6, como en todos", "Es menor, porque la racha continúa"], correcta: 1,
      porque: "Cada lanzamiento es independiente de los anteriores. La proporción se acerca a su probabilidad porque una racha pesa cada vez menos entre muchos lanzamientos." },
    { texto: "¿Con cuántos lanzamientos se distingue el dado trucado del justo?", cumple: (e) => e.dado === "trucado" && e.total >= 1000,
      porque: "Con 1000 o más. Con pocos lanzamientos los dos dados dan resultados parecidos, y con muchos el 3 se acerca a 25\u00a0% en el trucado." },
    { texto: "Se lanza un dado justo 10\u00a0000 veces. ¿Cuántas veces saldrá el 3?", ops: ["Exactamente 1667, porque son muchos lanzamientos", "Cerca de 1667, con una diferencia de decenas", "Cualquier cantidad entre 1000 y 2500 es posible"], correcta: 1,
      pistas: ["La proporción se acerca a 16.7\u00a0%, pero siempre queda una parte de azar. Al repetir los 10\u00a0000 lanzamientos se obtiene otra cantidad.", null, "Sería una proporción de 10 a 25\u00a0%, demasiado amplia para tantos lanzamientos. En el gráfico, la línea varía mucho menos después de los primeros 1000."],
      porque: "La cantidad suele diferir de 1667 en unas 37 unidades. Entre 10\u00a0000 lanzamientos, eso modifica la proporción en menos de medio punto." },
    { texto: "Un dado justo pasa de 100 a 10\u00a0000 lanzamientos. ¿Qué suele ocurrir con la diferencia entre las veces que salió el 3 y las esperadas?", ops: ["Se acerca a 0, porque los resultados se compensan", "Crece en número de veces y se reduce como proporción", "Se mantiene igual, porque el dado no cambia"], correcta: 1,
      pistas: ["La que se acerca a su valor es la proporción. En el gráfico de la secuencia, la opción Diferencia muestra el número de veces.", null, "El dado no cambia, pero las diferencias por azar se acumulan. La opción Diferencia del gráfico de la secuencia lo muestra al agregar lanzamientos."],
      porque: "Con 100 lanzamientos suele ser de unas 4 veces y con 10\u00a0000, de unas 37. Como proporción, baja de 4 puntos a 0.4." },
  ];
  R["probabilidad-condicional"] = [
    { texto: "Un cuestionario identifica a 90\u00a0% de los hogares en pobreza extrema. Si identifica a un hogar, ¿qué probabilidad hay de que esté en pobreza extrema?", ops: ["90\u00a0%, porque el cuestionario acierta en ese porcentaje", "10\u00a0%, el porcentaje de hogares que no identifica", "No se puede saber solo con ese dato"], correcta: 2,
      porque: "Falta saber cuántos hogares están en pobreza extrema y a cuántos de los demás clasifica mal. Con los valores iniciales, la probabilidad es de 32.1\u00a0%." },
    { texto: "Con el mismo cuestionario, ¿en qué población más de la mitad de los hogares identificados está en pobreza extrema?", cumple: (e, d) => igual(e.acierta, 0.9) && igual(e.falla, 0.1) && d.inversa > 0.5,
      porque: "En una donde la pobreza extrema sea más frecuente. El cuestionario es el mismo y su resultado se interpreta de otra forma, así que un instrumento evaluado en una zona pobre puede identificar mal a más hogares en otra." },
    { texto: "Con 5\u00a0% de hogares en pobreza extrema, ¿qué debe mejorar en el cuestionario para que 60\u00a0% o más de los identificados lo esté?", cumple: (e, d) => igual(e.base, 0.05) && d.inversa >= 0.6,
      porque: "Debe clasificar mal a menos hogares que no están en pobreza extrema. Identificar a todos los que sí lo están solo subiría la probabilidad de 32.1 a 34.5\u00a0%, porque son pocos." },
  ];
  R.distribuciones = [
    { texto: "¿Qué distribución describe cuántas veces se acierta en 10 intentos independientes con la misma probabilidad?", ops: ["Binomial", "Poisson", "Exponencial"], correcta: 0,
      porque: "La binomial cuenta los éxitos en un número fijo de intentos." },
    { texto: "En una distribución normal, ¿entre qué límites está cerca de 95\u00a0% de los valores?", cumple: (e, d) => e.dist === "normal" && d.p >= 0.94 && d.p <= 0.96,
      porque: "A unas dos desviaciones estándar a cada lado de la media. Esta referencia permite reconocer con rapidez un valor poco habitual." },
    { texto: "Una prueba tiene 10 preguntas con 4 alternativas. ¿Cuál es la probabilidad de responder bien 5 o más al azar?", cumple: (e) => e.dist === "binomial" && e.n === 10 && Math.abs(e.p - 0.25) < 0.001 && e.a === 5 && e.b === 10,
      porque: "Es de 7.8\u00a0%. En un grupo de 100 personas que responden al azar, cerca de 8 llegarían a ese puntaje sin conocer el tema." },
  ];
  R.normal = [
    { texto: "¿Qué parte de los valores queda a menos de dos desviaciones estándar de la media?", ops: ["Cerca de 68\u00a0%", "Cerca de 95\u00a0%", "Todos"], correcta: 1,
      porque: "Se cumple en toda distribución normal, con cualquier media y desviación estándar." },
    { texto: "¿Qué puntaje supera a cerca de 90\u00a0% de los casos?", cumple: (e, d) => e.zona === "x" && d.p >= 0.89 && d.p <= 0.91,
      porque: "El que tiene un valor z cercano a 1.28, es decir, 1.28 desviaciones estándar por encima de la media." },
    { texto: "¿En qué grupo un puntaje de 70 está a una desviación estándar o menos de la media?", cumple: (e, d) => e.zona === "x" && e.x === 70 && Math.abs(d.z) <= 1,
      porque: "En uno con una media cercana a 70 o con mucha dispersión. El mismo puntaje puede ser destacado en un grupo y habitual en otro." },
  ];
  R["funciones-probabilidad"] = [
    { texto: "En la media, dnorm() da 0.040. ¿Qué indica ese valor?", ops: ["Las alturas se concentran más alrededor de 175\u00a0cm que en otros valores", "El 4\u00a0% de los hombres mide exactamente 175\u00a0cm", "El 4\u00a0% de los hombres mide 175\u00a0cm o menos"], correcta: 0,
      porque: "La densidad sirve para comparar unas alturas con otras. Los porcentajes de personas son áreas y se obtienen con pnorm()." },
    { texto: "Con una media de 175 cm y una desviación estándar de 10, ¿qué altura solo supera el 5\u00a0% de los hombres?", cumple: (e, d) => e.m === 175 && e.s === 10 && e.fn !== "r" && Math.abs(d.p - 0.95) < 0.002,
      porque: "191.45 cm, que en R se obtiene con qnorm(0.95). Si el 5\u00a0% la supera, el 95\u00a0% mide eso o menos." },
    { texto: "Con una desviación estándar de 10 cm, ¿con qué media el 84\u00a0% de los hombres mide 180 cm o menos?", cumple: (e, d) => e.s === 10 && e.fn === "p" && e.x === 180 && Math.abs(d.p - 0.84) < 0.005,
      porque: "Con 170 cm. En ese caso, 180 está a una desviación estándar por encima de la media, y por debajo queda el 84.13\u00a0% de cualquier distribución normal." },
  ];
  R["valor-z"] = [
    { texto: "La nota de un estudiante es igual a la media de su curso. ¿Cuál es su valor z?", ops: ["1", "0", "Depende de la desviación estándar"], correcta: 1,
      porque: "La diferencia con la media es 0, y al dividirla entre cualquier desviación estándar el resultado sigue siendo 0." },
    { texto: "¿En qué caso una nota de 15 y una de 16 tienen el mismo valor z?", cumple: (e, d) => e.a === 15 && e.b === 16 && Math.abs(d.q[0].z - d.q[1].z) < 0.005,
      porque: "Cuando las dos están a la misma cantidad de desviaciones estándar de la media de su curso. En términos relativos, los dos estudiantes tienen la misma posición." },
    { texto: "¿En qué caso la nota más alta de las dos queda por debajo de la media de su curso y la otra, por encima?", cumple: (e, d) => (d.q[0].x - d.q[1].x) * (d.q[0].z - d.q[1].z) < 0 && d.q[0].z * d.q[1].z < 0,
      porque: "Cuando el curso de la nota más alta tiene una media todavía mayor. El valor z depende del grupo con el que se compara." },
  ];
  R["limite-central"] = [
    { texto: "Si cada muestra pasa de 5 a 20 casos, ¿qué ocurre con el error estándar?", ops: ["Se reduce a la mitad", "Se reduce a la cuarta parte", "No cambia"], correcta: 0,
      porque: "El error estándar se obtiene al dividir entre la raíz de <i>n</i>. Para reducirlo a la mitad hay que multiplicar por cuatro el número de casos, lo que encarece cada mejora de la precisión." },
    { texto: "Con la población asimétrica, ¿con qué tamaño de muestra el error estándar es de 2 o menos?", cumple: (e, d) => e.pob === "asimetrica" && d.ee <= 2,
      porque: "El error estándar depende del tamaño de la muestra y de la dispersión de la población. La forma de la población no interviene en su cálculo." },
    { texto: "Una población bimodal tiene dos grupos separados. ¿Qué forma tienen las medias de 1000 muestras de 30 casos o más?", cumple: (e) => e.pob === "bimodal" && e.n >= 30 && e.total >= 1000,
      porque: "Se concentran entre los dos grupos y forman una sola cima, aunque casi nadie en la población tenga ese valor. La media puede describir un punto donde no hay casos." },
  ];
  R["intervalos-confianza"] = [
    { texto: "Con la misma muestra, el nivel de confianza pasa de 90 a 99\u00a0%. ¿Qué ocurre con el intervalo?", ops: ["Es más ancho", "Es más angosto", "No cambia"], correcta: 0,
      porque: "Para que una mayor parte de los intervalos contenga la proporción de la población, cada uno debe abarcar más valores. A cambio, la estimación es menos precisa." },
    { texto: "¿Con cuántas personas se obtiene un margen de error de 3 puntos o menos, con una confianza de 95\u00a0%?", cumple: (e, d) => igual(e.nivel, 0.95) && d.margen <= 0.03,
      porque: "Con alrededor de 1000 personas. Muchas encuestas nacionales tienen ese tamaño porque reducir más el margen exige entrevistar a muchas más personas." },
    { texto: "Al reunir 1000 intervalos con una confianza de 80\u00a0%, ¿qué parte contiene la proporción de la población?", cumple: (e) => igual(e.nivel, 0.8) && e.total >= 1000,
      porque: "Alrededor de 800. El nivel de confianza describe lo que ocurre al repetir el procedimiento, no la probabilidad de que un intervalo ya calculado contenga la proporción." },
    { texto: "Una encuesta a 1000 personas de una ciudad de 100\u00a0000 habitantes tiene un margen de error de 3 puntos. ¿A cuántas hay que encuestar en un país de 30 millones para tener el mismo margen?", ops: ["A 300\u00a0000, para mantener el 1\u00a0% de la población", "A cerca de 1000", "A 30\u00a0000, porque el país es mucho más grande"], correcta: 1,
      pistas: ["Se puede comprobar con dos poblaciones, una de 20\u00a0000 personas y otra de 34 millones, y la misma muestra.", null, "El margen depende sobre todo de cuántas personas se encuesta. Conviene mantener fija la muestra y cambiar el tamaño de la población."],
      porque: "El margen de error depende del número de personas encuestadas. El tamaño de la población solo influye cuando la muestra es una parte considerable de ella, por ejemplo la mitad." },
  ];
  R["valor-p"] = [
    { texto: "¿Qué indica un valor p de 0.04?", ops: ["Según los datos de la muestra, H\u2080 tiene 4\u00a0% de probabilidad de ser cierta", "Hay 4\u00a0% de probabilidad de obtener el mismo resultado en otra encuesta", "Si H\u2080 fuera cierta, 4 de cada 100 muestras darían un resultado así o más extremo"], correcta: 2,
      porque: "El valor p se calcula suponiendo que H\u2080 es cierta e indica qué tan poco frecuente sería el resultado en ese caso. No es la probabilidad de que H\u2080 sea cierta, una confusión habitual en los informes." },
    { texto: "Una encuesta obtiene 55\u00a0% de apoyo. Con un \u03b1 de 5\u00a0% y la hipótesis alternativa de que el apoyo es distinto de 50\u00a0%, ¿con cuántas personas se rechaza H\u2080?", cumple: (e, d) => igual(e.obs, 0.55) && igual(e.alfa, 0.05) && e.cola === "distinta" && d.p <= 0.05,
      porque: "Con unas 400 personas o más. La diferencia es siempre de 5 puntos, pero en una muestra grande es menos frecuente que aparezca por azar." },
    { texto: "Al reunir 1000 encuestas simuladas, ¿qué parte es igual o más extrema que la observada?", cumple: (e) => e.total >= 1000,
      porque: "Una proporción muy cercana al valor p. La curva y la simulación describen lo mismo: los resultados que se obtendrían al repetir la encuesta si H\u2080 fuera cierta." },
  ];
  R["distribucion-t"] = [
    { texto: "Con 5 personas se calcula un intervalo de 95\u00a0% para la media, pero con 1.96 en lugar del valor t. ¿Qué ocurre?", ops: ["Incluye la media de la población en más de 95\u00a0% de las muestras", "Incluye la media de la población en menos de 95\u00a0% de las muestras", "Incluye la media de la población en 95\u00a0% de las muestras"], correcta: 1,
      porque: "Con 1.96 el intervalo es más corto de lo necesario y contiene la media en 87.8\u00a0% de las muestras. Ese valor no considera que la desviación estándar también se estimó." },
    { texto: "¿Cuál es el menor número de personas con el que el valor t de un intervalo de 95\u00a0% es menor que 2.1?", cumple: (e, d) => e.conf === 0.95 && e.n === 20,
      porque: "Con 20 personas hay 19 grados de libertad y el valor es 2.09. Disminuye rápido en las muestras pequeñas y después se acerca lentamente a 1.96." },
    { texto: "Con un nivel de 99\u00a0%, ¿desde cuántas personas el intervalo calculado con z contiene la media en 98\u00a0% de las muestras o más?", cumple: (e, d) => e.conf === 0.99 && d.cubre >= 0.98,
      porque: "Desde unas 18. En muestras más grandes, usar z o t cambia muy poco el resultado." },
  ];
  R["intervalo-proporcion"] = [
    { texto: "De 30 personas encuestadas, ninguna confía en el Congreso. ¿Qué intervalo de confianza da la fórmula con la normal?", ops: ["De 0\u00a0% a 0\u00a0%", "De 0\u00a0% a 11.4\u00a0%", "De \u22123.1\u00a0% a 3.1\u00a0%"], correcta: 0,
      porque: "Con una proporción de 0, el error estándar también es 0 y el intervalo indicaría que no hay incertidumbre. El de Wilson va de 0\u00a0% a 11.4\u00a0%." },
    { texto: "Con 30 personas, ¿con qué proporción de la población el intervalo con la normal la contiene en 94\u00a0% de las muestras o más?", cumple: (e, d) => e.n === 30 && d.cubre.normal >= 0.94,
      porque: "Con algunas de las que están lejos de 0\u00a0% y de 100\u00a0%. Entre 20\u00a0% y 50\u00a0%, el intervalo contiene la proporción en 88.8\u00a0% a 95.7\u00a0% de las muestras, según el valor exacto." },
    { texto: "En la población confía 1\u00a0%. ¿Con qué tamaño de muestra el intervalo con la normal contiene ese valor en 94\u00a0% de las muestras o más?", cumple: (e, d) => e.pob === 0.01 && d.cubre.normal >= 0.94,
      porque: "De los tamaños disponibles, solo con 1194 personas. Con 300, el intervalo contiene la proporción en 79.9\u00a0% de las muestras, muy por debajo del nivel previsto." },
  ];
  R["revision-repetida"] = [
    { texto: "Un programa no tiene efecto. El equipo calcula el valor p cada 20 participantes y se detiene en cuanto es menor que 0.05. ¿Cuál es la probabilidad de concluir que el programa sí tiene efecto?", ops: ["Menos de 5\u00a0%", "Exactamente 5\u00a0%", "Más de 5\u00a0%"], correcta: 2,
      porque: "Cada revisión es otra oportunidad de obtener por azar un valor p menor que 0.05. Con diez revisiones ocurre en 19.5\u00a0% de los estudios." },
    { texto: "¿Con qué plan más de 30\u00a0% de los estudios concluye, por error, que el programa tiene efecto?", cumple: (e, d) => d.error > 0.3,
      porque: "Con 40 revisiones o más. Casi uno de cada tres estudios obtiene entonces un resultado significativo sin que exista un efecto." },
    { texto: "Con 500 participantes, ¿con qué plan la probabilidad de un error tipo I es de 5\u00a0%?", cumple: (e, d) => e.max === 500 && d.error === 0.05,
      porque: "Con una sola prueba al final. En ese caso, la probabilidad es el nivel de significancia elegido, con cualquier número de participantes." },
  ];
  R["intervalo-prueba"] = [
    { texto: "Un intervalo de confianza de 95\u00a0% va de 1.73 a 2.01. Con un \u03b1 de 5\u00a0%, ¿qué hipótesis nula se rechaza?", ops: ["Que la media es 1.80", "Que la media es 2.00", "Que la media es 2.10"], correcta: 2,
      porque: "El intervalo reúne los valores que la prueba no rechaza. De los tres, solo 2.10 queda fuera." },
    { texto: "La media es 1.87 y la desviación estándar, 0.55. Con 95\u00a0% de confianza, ¿con cuántas personas se rechaza que la media de la población sea 2.00?", cumple: (e, d) => e.media === 1.87 && e.s === 0.55 && e.h0 === 2 && e.conf === 0.95 && d.rechaza,
      porque: "El error estándar disminuye al aumentar la muestra. La misma diferencia de 0.13 puntos equivale entonces a más errores estándar y deja de ser compatible con H\u2080." },
    { texto: "¿En qué caso H\u2080 se rechaza con un \u03b1 de 5\u00a0% y no con uno de 1\u00a0%?", cumple: (e, d) => d.p < 0.05 && d.p >= 0.01,
      porque: "Cuando el valor p está entre 1\u00a0% y 5\u00a0%. El intervalo de 99\u00a0% es más ancho que el de 95\u00a0% y sí contiene el valor de H\u2080. Por eso el \u03b1 se fija antes de ver los datos." },
  ];
  R["tipos-error"] = [
    { texto: "Si se reduce \u03b1 sin cambiar nada más, ¿qué ocurre con el error tipo II?", ops: ["Aumenta", "Disminuye", "No cambia"], correcta: 0,
      porque: "Aumenta. Al exigir más evidencia para rechazar H\u2080, también se dejan de detectar más diferencias reales." },
    { texto: "Con un \u03b1 de 5\u00a0% y un apoyo real de 70\u00a0%, ¿con cuántas personas el poder es de 80\u00a0% o más?", cumple: (e, d) => igual(e.alfa, 0.05) && igual(e.h1, 0.7) && d.poder >= 0.8,
      porque: "Al aumentar la muestra, las dos curvas se superponen menos. Este cálculo se hace antes del estudio para saber si podrá detectar la diferencia que interesa." },
    { texto: "¿En qué caso \u03b1 y el error tipo II son menores que 5\u00a0% al mismo tiempo?", cumple: (e, d) => d.alfa < 0.05 && d.beta < 0.05,
      porque: "Con una muestra más grande o con una diferencia real mayor. Mover el valor crítico reduce un error y aumenta el otro." },
    { texto: "Dos equipos encuestan a la misma población con muestras de 100 personas y el mismo \u03b1. Uno rechaza H\u2080 y el otro no. ¿Qué indica eso?", ops: ["Uno de los dos cometió un error de cálculo", "La opinión de la población cambió entre las dos encuestas", "Puede deberse solo a qué personas salieron elegidas"], correcta: 2,
      pistas: ["Puede ocurrir sin que haya un error. Al simular varias encuestas de una en una, con los mismos valores, algunas rechazan H\u2080 y otras no.", "Es posible, pero no es necesario suponerlo. Al simular varias encuestas con el mismo apoyo real, las decisiones también difieren.", null],
      porque: "Con un poder de 66\u00a0%, cerca de 34 de cada 100 encuestas bien hechas no rechazan H\u2080. Para saber si dos estudios difieren se comparan sus estimaciones, no sus decisiones." },
    { texto: "Si H\u2080 es cierta, ¿cuántas encuestas hay que simular para reunir 20 errores tipo I?", cumple: (e, d) => d.nula && d.rechazan >= 20,
      porque: "Con un \u03b1 de 5\u00a0%, unas 400 en promedio. La cantidad exacta varía de una simulación a otra. El error tipo I solo puede ocurrir cuando H\u2080 es cierta." },
  ];
  R["tamano-muestra"] = [
    { texto: "En un distrito de 20\u00a0000 habitantes hacen falta 1014 personas para un margen de error de 3 puntos. ¿Cuántas se necesitan en un país de 34 millones?", ops: ["Casi las mismas", "Unas 10 veces más", "El mismo porcentaje de la población"], correcta: 0,
      porque: "Se necesitan 1068. El margen de error depende sobre todo de cuántas personas se encuestan, y el tamaño de la población solo importa cuando la muestra es una parte considerable de ella." },
    { texto: "Hay presupuesto para contactar a 1000 personas y se espera que responda el 80\u00a0%. ¿Cuál es el menor margen de error posible para un porcentaje cercano a 50\u00a0%, con 95\u00a0% de confianza y un efecto de diseño de 1?",
      cumple: (e, d) => e.objetivo === "estimar" && igual(e.p, 0.5) && igual(e.nivel, 0.95) && igual(e.responde, 0.8) && e.deff === 1 && e.N > 1e6 && d.contactos <= 1000 && e.margen < 0.036,
      porque: "Es de 3.5 puntos: se contacta a 980 personas y se completan 784 entrevistas. Con un margen de 3 puntos habría que contactar a 1335." },
    { texto: "Se sospecha que el apoyo a una política es de 50\u00a0% en una zona y de 55\u00a0% en otra. ¿Cuántas personas hacen falta en cada una para detectar esa diferencia con un poder de 80\u00a0%?",
      cumple: (e) => e.objetivo === "comparar" && igual(e.p, 0.5) && igual(e.dif, 0.05) && igual(e.poder, 0.8),
      porque: "Hacen falta 1565 en cada zona. Para una diferencia de 10 puntos son suficientes 388. Al reducir la diferencia a la mitad, el número de personas se multiplica por cuatro, aproximadamente." },
  ];
  R.normalidad = [
    { texto: "Si la población es asimétrica y la muestra pasa de 10 a 100 casos, ¿qué ocurre con la prueba de Shapiro-Wilk?", ops: ["Rechaza la normalidad en más muestras", "Rechaza la normalidad en menos muestras", "Rechaza la normalidad en las mismas muestras"], correcta: 0,
      porque: "Pasa del 14\u00a0% al 96\u00a0% de las muestras. La población es la misma, y con más casos la prueba detecta mejor su asimetría." },
    { texto: "La población es muy asimétrica y la muestra tiene 15 casos o menos. ¿Puede Shapiro-Wilk rechazar la normalidad?", cumple: (e, d) => e.forma === "mucha" && d.n <= 15 && d.p < 0.05,
      porque: "Sí, aunque no siempre. Con 10 casos la rechaza en 61 de cada 100 muestras, y en las demás el valor p no permite advertir que la población es muy asimétrica." },
    { texto: "Con la población muy asimétrica, ¿cuál es el menor número de casos con el que el intervalo contiene la media en más del 93\u00a0% de las muestras?", cumple: (e, d) => e.forma === "mucha" && d.incluye > 0.93,
      porque: "Hacen falta 500 casos. La referencia habitual de 30 casos es adecuada cuando la asimetría es moderada." },
  ];
  R["comparar-medias"] = [
    { texto: "La diferencia observada es la misma y aumenta la desviación estándar de cada grupo. ¿Qué ocurre con <i>t</i>?", ops: ["Aumenta", "Disminuye", "No cambia"], correcta: 1,
      porque: "El error estándar aumenta, y la misma diferencia equivale a menos errores estándar." },
    { texto: "¿Con cuántas personas y qué dispersión una diferencia de 1 hora o menos lleva a rechazar H\u2080?", cumple: (e, d) => e.dif <= 1.001 && d.p <= 0.05,
      porque: "Con muestras grandes o con poca dispersión. Un resultado significativo indica que una diferencia así sería poco frecuente si en la población no hubiera ninguna. Si es importante depende de su tamaño y del tema que se estudia." },
    { texto: "¿En qué caso no se rechaza H\u2080 con una diferencia de 3 horas o más?", cumple: (e, d) => e.dif >= 2.999 && d.p > 0.05,
      porque: "Con pocas personas y mucha dispersión. Un resultado no significativo puede indicar que la muestra era pequeña, no que los grupos sean iguales." },
    { texto: "Se observa la misma diferencia con 20 y con 500 personas por grupo, y todo lo demás es igual. ¿En qué se distinguen el valor p y la <i>d</i> de Cohen?", ops: ["Los dos disminuyen", "El valor p no cambia y la <i>d</i> aumenta", "El valor p disminuye y la <i>d</i> no cambia"], correcta: 2,
      pistas: ["La <i>d</i> compara la diferencia con la desviación estándar de los grupos, y ninguna de las dos cambió.", "Con más personas el error estándar es menor, y la misma diferencia equivale a más errores estándar.", null],
      porque: "El valor p depende del tamaño de la diferencia y del número de personas. La <i>d</i> de Cohen describe solo el tamaño, y por eso se informan los dos." },
    { texto: "Si en la población no hay ninguna diferencia y el estudio se repite 1000 veces, ¿qué valores p son los más frecuentes?", ops: ["Los cercanos a 1", "Los cercanos a 0.5", "Todos son igual de frecuentes"], correcta: 2,
      pistas: ["Con una diferencia de 0, los estudios repetidos muestran cuántos valores p caen en cada intervalo.", "Con una diferencia de 0, los estudios repetidos muestran cuántos valores p caen en cada intervalo.", null],
      porque: "Cuando H\u2080 es cierta, un valor p de 0.02 es tan probable como uno de 0.52 o de 0.92. Por eso cerca de 5 de cada 100 estudios quedan por debajo de 0.05 solo por azar." },
    { texto: "La diferencia es de 1.5 horas y la desviación estándar, 3. ¿Con cuántas personas por grupo 800 o más de los 1000 estudios repetidos rechazan H\u2080?", cumple: (e, d) => Math.abs(e.dif - 1.5) < 0.001 && Math.abs(e.de - 3) < 0.001 && d.rechazan >= 800,
      porque: "Con cerca de 65. En R se calcula con power.t.test() antes de recoger los datos, para no iniciar un estudio que difícilmente detectaría la diferencia." },
    { texto: "¿Con cuántas personas resulta significativa una diferencia menor que 0.2 desviaciones estándar?", cumple: (e, d) => e.dif > 0 && d.cohen < 0.1999 && d.p <= 0.05,
      porque: "Con varios cientos por grupo. En muestras grandes también son significativas diferencias muy pequeñas, y por eso el valor p se informa junto con el tamaño del efecto." },
  ];
  R["comparar-proporciones"] = [
    { texto: "El apoyo es de 50 % en una zona y de 40 % en otra. ¿Cómo se expresa la diferencia?", ops: ["10 puntos porcentuales", "10 %", "25 puntos porcentuales"], correcta: 0,
      porque: "La resta de dos porcentajes se expresa en puntos porcentuales. En términos relativos, 50 es 25\u00a0% más que 40." },
    { texto: "¿Pueden superponerse los intervalos de las dos zonas y, sin embargo, rechazarse la igualdad con un \u03b1 de 5\u00a0%?", cumple: (e, d) => d.juntos && d.p <= 0.05,
      porque: "Sí. El margen de error de la diferencia es menor que la suma de los márgenes de cada zona, así que la superposición no es suficiente para decidir." },
    { texto: "El apoyo es de 55\u00a0% en una zona y de 50\u00a0% en la otra. ¿Con cuántas personas por zona la diferencia es estadísticamente significativa?", cumple: (e, d) => e.a === 55 && e.b === 50 && d.p <= 0.05,
      porque: "Con cerca de 770. Una muestra grande detecta diferencias pequeñas, y queda por evaluar si 5 puntos son relevantes en la práctica." },
  ];
  R["efecto-estudios"] = [
    { texto: "La diferencia real es de 1 hora y se hacen mil estudios con 20 personas por grupo. ¿Cómo es la diferencia promedio de los estudios significativos?", ops: ["Mayor que 1 hora", "Cercana a 1 hora", "Menor que 1 hora"], correcta: 0,
      porque: "Con 20 personas por grupo, solo las muestras con una diferencia de casi 2 horas o más resultan significativas, y su promedio es de unas 2.3 horas. Si solo se publican esas, el efecto se exagera." },
    { texto: "La diferencia real es de 1 hora. ¿Con cuántas personas por grupo el promedio de los estudios significativos es menor que 1.2 horas?", cumple: (e, d) => e.dif === 1 && d.promedioSig < 1.2,
      porque: "Con muestras grandes casi todos los estudios detectan la diferencia, y los significativos ya no son solo los que obtuvieron un valor alto por azar." },
    { texto: "¿En qué caso el promedio de los estudios significativos supera en más de 4 veces la diferencia real?", cumple: (e, d) => e.dif > 0 && d.cuantos > 0 && d.veces > 4,
      porque: "Cuando la diferencia real y la muestra son pequeñas. En ese caso, algunos resultados significativos tienen incluso el signo contrario." },
  ];
  R["regresion-media"] = [
    { texto: "Se eligen los 100 puntajes más bajos de un examen y ese grupo rinde otro equivalente, sin ningún programa. ¿Qué ocurre con su promedio?", ops: ["Baja", "Se mantiene", "Sube"], correcta: 2,
      porque: "Una parte de esos puntajes fue baja por circunstancias de ese día que no se repiten. En el segundo examen, el grupo se acerca a la media de todos." },
    { texto: "Se eligen los puntajes más bajos y no hay ningún programa. ¿En qué caso el promedio cambia menos de 2 puntos?", cumple: (e, d) => e.quien === "bajos" && e.efecto === 0 && !e.compara && Math.abs(d.programa.cambio) < 2,
      porque: "Cuando la correlación entre los dos exámenes es alta. Las circunstancias de cada día influyen poco y la regresión a la media es menor." },
    { texto: "¿En qué caso el programa tiene efecto y, sin embargo, el promedio de quienes lo reciben baja?", cumple: (e, d) => e.efecto > 0 && d.programa.cambio < 0,
      porque: "Cuando se eligen los puntajes más altos. La regresión a la media reduce el promedio y puede ocultar el efecto, que se advierte al incluir un grupo de comparación." },
  ];
  R.varianzas = [
    { texto: "La prueba t clásica supone varianzas iguales. Si no lo son, ¿cuándo comete más errores tipo I que el 5\u00a0% elegido?", ops: ["Cuando los dos grupos tienen el mismo tamaño", "Cuando el grupo más disperso es el más grande", "Cuando el grupo más disperso es el más pequeño"], correcta: 2,
      porque: "La varianza combinada se parece a la del grupo grande, que aquí es la menor. El error estándar queda subestimado y se rechaza H\u2080 con demasiada frecuencia." },
    { texto: "¿En qué caso la prueba clásica comete el error tipo I en más de 20\u00a0% de los estudios?", cumple: (e, d) => e.prueba === "clasica" && d.clasica > 0.2,
      porque: "Cuando el grupo pequeño es mucho más disperso que el grande. El \u03b1 elegido sigue siendo 5\u00a0%, pero esa probabilidad solo se cumple si las varianzas son iguales." },
    { texto: "¿En qué caso la prueba clásica comete el error tipo I en menos de 1\u00a0% de los estudios?", cumple: (e, d) => e.prueba === "clasica" && d.clasica < 0.01,
      porque: "Cuando el grupo grande es el más disperso. El error estándar queda sobrestimado y la prueba también deja de detectar diferencias que sí existen." },
  ];
  R["muestras-relacionadas"] = [
    { texto: "Los mismos 50 estudiantes rinden una prueba antes y después de un programa. Si se analizan como si fueran dos grupos distintos, ¿qué cambia?", ops: ["El error estándar", "La diferencia de medias", "Los dos valores"], correcta: 0,
      porque: "La diferencia de medias es la misma. El error estándar aumenta porque incluye las diferencias entre estudiantes, que al comparar a cada uno consigo mismo no intervienen." },
    { texto: "Con datos simulados, ¿en qué caso la prueba para muestras relacionadas rechaza la hipótesis nula y la de muestras independientes no?", cumple: (e, d) => e.datos === "simulados" && d.pares.p <= 0.05 && d.grupos.p > 0.05,
      porque: "Cuando las dos mediciones están muy correlacionadas. Con la prueba equivocada, un cambio real puede quedar sin detectar." },
    { texto: "Con datos simulados, ¿en qué caso los dos errores estándar difieren en menos de 5\u00a0%?", cumple: (e, d) => e.datos === "simulados" && Math.abs(d.grupos.ee / d.pares.ee - 1) < 0.05,
      porque: "Cuando no hay correlación entre las mediciones. En ese caso, comparar a cada estudiante consigo mismo no reduce la variación." },
  ];
  R.anova = [
    { texto: "Si aumenta la variación dentro de los sectores, ¿qué ocurre con F?", ops: ["Aumenta", "Disminuye", "No cambia"], correcta: 1,
      porque: "La variación dentro de los grupos es el denominador de F. Si aumenta, el cociente es menor." },
    { texto: "Con 5 personas por sector, ¿en qué caso se rechaza que las medias sean iguales?", cumple: (e, d) => e.n === 5 && d.p <= 0.05,
      porque: "Cuando los sectores difieren mucho o hay poca variación dentro de ellos. Con muestras pequeñas solo se detectan diferencias grandes." },
    { texto: "Los sectores tienen medias distintas. ¿En qué caso F es menor que 1?", cumple: (e, d) => e.entre > 0 && d.f < 1,
      porque: "Cuando la variación dentro de los sectores es alta. Las medias difieren menos de lo que se esperaría por azar con esa variación." },
  ];
  R["comparaciones-multiples"] = [
    { texto: "Cinco sectores tienen la misma media en la población. Si se comparan los 10 pares, cada uno con un \u03b1 de 5\u00a0%, ¿cuál es la probabilidad de cometer al menos un error tipo I?", ops: ["5\u00a0%", "Cerca de 28\u00a0%", "50\u00a0%"], correcta: 1,
      porque: "Cada comparación agrega otra posibilidad de error. Las probabilidades no se suman por completo porque los pares comparten sectores y los errores pueden coincidir en un mismo estudio." },
    { texto: "Sin ajuste, ¿con cuántos sectores la probabilidad de cometer al menos un error tipo I supera 35\u00a0%?", cumple: (e, d) => e.ajuste === "ninguno" && d.prob > 0.35,
      porque: "Con seis sectores, que forman 15 pares. El riesgo depende de cuántas comparaciones se hacen y muy poco del número de personas." },
    { texto: "¿Puede haber algún error tipo I en un estudio que usa la prueba de Tukey?", cumple: (e, d) => e.ajuste === "tukey" && d.propios > 0,
      porque: "Sí. Tukey reduce la probabilidad a 5\u00a0%, pero no la elimina. En 100 estudios se esperan cerca de 5 con algún error." },
  ];
  R.rangos = [
    { texto: "El valor más alto del grupo B aumenta 60 horas y la diferencia de medias crece. ¿Qué ocurre con el valor p de la prueba t?", ops: ["Baja, porque la diferencia es mayor", "No cambia, porque solo cambió una persona", "Sube, porque también crece la dispersión"], correcta: 2,
      porque: "El error estándar aumenta más, en proporción, que la diferencia de medias. El estadístico t disminuye y el valor p sube." },
    { texto: "¿En qué caso la prueba de Mann-Whitney rechaza la igualdad y la prueba t no, con un \u03b1 de 5\u00a0%?", cumple: (e, d) => d.u.p <= 0.05 && d.t.p > 0.05,
      porque: "Cuando hay un valor extremo que aumenta la dispersión. Las dos pruebas usan los mismos datos y responden a preguntas distintas: una compara medias y la otra, el orden de los valores." },
    { texto: "Con 3 personas por grupo, todos los valores de B son mayores que los de A. ¿Cuál es el valor p de Mann-Whitney?", ops: ["0.10", "0.01", "Menos de 0.001"], correcta: 0,
      pistas: [null, "Seis rangos se pueden repartir en dos grupos de tres de un número limitado de formas. El valor p depende de cuántas son.", "Con tan pocas personas hay pocos resultados posibles, y eso limita lo bajo que puede ser el valor p."],
      porque: "Hay 20 formas de repartir seis rangos entre dos grupos de tres. Las dos más extremas dan 2/20 = 0.10, el menor valor p posible. Con ese tamaño, la prueba nunca sería significativa al 5\u00a0%." },
  ];
  R["prueba-fisher"] = [
    { texto: "¿Qué probabilidades suma el valor p de la prueba de Fisher?", ops: ["Solo la de la tabla que se observó", "Las de las tablas con conteos esperados menores que 5", "La de la tabla observada y las que son igual o menos probables"], correcta: 2,
      porque: "El valor p siempre se define así: la probabilidad de un resultado como el observado o más extremo, si la zona no influye." },
    { texto: "El apoyo es de 80\u00a0% en la zona urbana y de 30\u00a0% en la rural. ¿Con cuántas personas las dos pruebas son significativas al 5\u00a0%?", cumple: (e, d) => e.a === 80 && e.b === 30 && d.fisher < 0.05 && d.chi < 0.05,
      porque: "La diferencia es la misma, pero con más personas es menos probable que aparezca por azar. Además, los resultados de las dos pruebas se acercan." },
    { texto: "Con 10 personas por zona, ¿qué diferencia hace que la prueba de Fisher sea significativa al 5\u00a0%?", cumple: (e, d) => e.n === 10 && d.fisher < 0.05,
      porque: "Una de 50 puntos o más, según el caso. Con tan pocas personas, una diferencia menor es compatible con el azar." },
  ];
  R["chi-cuadrado"] = [
    { texto: "Si se duplica el número de personas y los porcentajes se mantienen, ¿qué pasa con \u03c7²?", ops: ["No cambia", "Se duplica", "Se reduce a la mitad"], correcta: 1,
      porque: "\u03c7² aumenta con el tamaño de la muestra aunque los porcentajes sean los mismos. Por eso no mide la fuerza de la relación." },
    { texto: "Con 500 personas, ¿en qué caso \u03c7² es menor que 1?", cumple: (e, d) => Math.round(e.n) === 500 && d.chi < 1,
      porque: "Cuando los tres niveles educativos tienen casi el mismo porcentaje de empleo informal, que es lo que se espera si las variables no están relacionadas." },
    { texto: "Con 100 personas, ¿en qué caso se rechaza la independencia?", cumple: (e, d) => Math.round(e.n) === 100 && d.p <= 0.05,
      porque: "Cuando los porcentajes de los grupos difieren mucho. Con pocas personas, las diferencias pequeñas no se distinguen del azar." },
    { texto: "¿En qué caso se rechaza la independencia con una <i>V</i> de Cramér de 0.05 o menos?", cumple: (e, d) => d.p <= 0.05 && d.v <= 0.05,
      porque: "Con miles de personas, porque unos pocos puntos de diferencia ya dan un valor p bajo. La <i>V</i> indica que la asociación es muy débil." },
  ];
  R.bootstrap = [
    { texto: "¿Por qué algunas personas salen más de una vez en una remuestra?", ops: ["Porque la selección es con reemplazo", "Porque hay personas con la misma estatura", "Porque la muestra es pequeña"], correcta: 0,
      porque: "Cada persona vuelve a estar disponible después de cada selección. Sin reemplazo, todas las remuestras serían iguales a la muestra." },
    { texto: "¿Con cuántas personas el intervalo de la media mide menos de 3 cm?", cumple: (e, d) => e.est === "media" && e.total >= 100 && d.alto - d.bajo < 3,
      porque: "El ancho depende de cuántas personas hay en la muestra original. Agregar remuestras describe mejor el intervalo, pero no lo hace más angosto." },
    { texto: "Las personas de la muestra se eligieron solo en equipos de baloncesto. ¿Qué ocurre con el intervalo bootstrap de la estatura media de la población?", ops: ["Corrige el sesgo si se hacen muchas remuestras", "Es más ancho y por eso incluye la media de la población", "Repite el sesgo, porque solo usa a esas personas"], correcta: 2,
      pistas: ["Cada remuestra se obtiene de las mismas personas. Entre ellas no hay nadie que represente a quienes son más bajos.", "El ancho depende de cuánto varían las estaturas de la muestra. No informa si la muestra representa a la población.", null],
      porque: "El bootstrap estima cuánto varía el resultado entre muestras elegidas de la misma forma. No corrige los problemas de esa selección." },
  ];
  R.permutacion = [
    { texto: "Las medias de los dos grupos son iguales. ¿Cuánto vale el valor p?", ops: ["0", "0.5", "1"], correcta: 2,
      porque: "Todas las permutaciones dan una diferencia igual o mayor que 0, de modo que el valor p es 1." },
    { texto: "Con una diferencia de 2 horas o menos y 100 permutaciones o más, ¿con cuántas personas el valor p es de 0.05 o menos?", cumple: (e, d) => e.dif <= 2.001 && e.total >= 100 && d.p <= 0.05,
      porque: "Al aumentar las personas por grupo, las diferencias que aparecen al permutar son más pequeñas, y la observada resulta menos frecuente." },
    { texto: "¿Por qué se reparten de nuevo las etiquetas de los grupos?", ops: ["Para que los dos grupos queden con la misma media de horas", "Para reunir más datos sin tener que encuestar a más personas", "Porque, si H\u2080 es cierta, la etiqueta no se relaciona con las horas"], correcta: 2,
      pistas: ["Las medias cambian en cada permutación y rara vez son iguales.", "Las horas de cada persona no cambian. Solo se modifica el grupo que se le asigna.", null],
      porque: "Cada permutación muestra una diferencia que podría aparecer si el grupo no se relacionara con las horas. La diferencia observada se compara con todas ellas." },
  ];
  R.determinacion = [
    { texto: "Al modelo se le agregan 20 variables con números al azar, sin relación con el precio. ¿Qué ocurre con <i>R</i>²?", ops: ["Baja", "No cambia", "Sube"], correcta: 2,
      porque: "Cada variable nueva coincide por azar con una parte de los precios, y por eso <i>R</i>² nunca disminuye al agregar variables." },
    { texto: "Sin agregar variables, ¿en qué caso <i>R</i>² llega a 75\u00a0% o más?", cumple: (e, d) => e.ver === "errores" && d.r2 >= 0.75,
      porque: "Cuando las viviendas están más cerca de la recta. La relación es la misma, pero queda menos variación sin explicar." },
    { texto: "Con los residuos reales, ¿en qué grupo de viviendas <i>R</i>² es menor que 20\u00a0%?", cumple: (e, d) => e.ver === "errores" && e.queda === 100 && d.r2 < 0.2,
      porque: "Entre las cercanas al metro, donde las distancias se parecen más. Un <i>R</i>² bajo puede deberse a que los datos cubren un rango reducido y no a que la relación sea distinta." },
  ];
  R["recta-regresion"] = [
    { texto: "¿Qué recta es la de mínimos cuadrados?", ops: ["La que pasa por la mayor cantidad de puntos", "La que deja la misma cantidad de puntos a cada lado", "La que hace menor la suma de los residuos al cuadrado"], correcta: 2,
      porque: "La recta de mínimos cuadrados puede no pasar por ningún punto. Al elevar los residuos al cuadrado, los errores grandes cuentan más que los pequeños." },
    { texto: "¿Qué recta trazada a mano tiene una suma de cuadrados que supera a la mínima en 5\u00a0% o menos?", cumple: (e, d) => { const x = d.sce / d.minima - 1; return x < 0.05 && x > 1e-9; },
      porque: "Hay muchas rectas cercanas a la mejor. El intervalo de confianza de la pendiente describe esa incertidumbre." },
    { texto: "Con una pendiente de 0, ¿qué intercepto da la menor suma de cuadrados?", cumple: (e, d) => Math.abs(e.b) < 0.001 && Math.abs(d.res.reduce((s, r) => s + r, 0) / d.res.length) <= 0.051,
      porque: "La media de los precios. Es la mejor estimación posible sin conocer la distancia, y <i>R</i>² indica cuánto se reduce la suma de cuadrados al usarla." },
  ];
  R["correlacion-pendiente"] = [
    { texto: "Si la distancia pasa de metros a kilómetros, ¿qué ocurre con la pendiente?", ops: ["Se multiplica por 1000", "Se divide entre 1000", "No cambia"], correcta: 0,
      porque: "Un kilómetro equivale a mil metros, y el cambio del precio es mil veces mayor. La correlación no cambia porque no tiene unidades." },
    { texto: "¿Con qué unidades la pendiente es más grande?", cumple: (e) => e.x === "km" && e.y === "uno",
      porque: "Con kilómetros y precios en TWD. Una pendiente grande no indica una relación más fuerte, porque su valor depende de las unidades." },
    { texto: "¿En qué caso la correlación es de \u22120.90 o más cercana a \u22121 sin que cambie la pendiente?", cumple: (e, d) => d.r <= -0.895,
      porque: "Cuando los residuos son más pequeños. La distancia permite entonces estimar mejor el precio, aunque la recta sea la misma." },
  ];
  R.prediccion = [
    { texto: "El modelo se ajusta con 200 viviendas en lugar de 50. ¿Qué ocurre con los dos intervalos?", ops: ["Los dos se reducen a la mitad", "El de una vivienda se reduce y el del promedio casi no cambia", "El del promedio se reduce y el de una vivienda casi no cambia"], correcta: 2,
      porque: "Con más viviendas se conoce mejor el promedio. El intervalo de una sola vivienda depende sobre todo de cuánto varían los precios entre viviendas parecidas, y eso no cambia con la muestra." },
    { texto: "¿Con cuántas viviendas y a qué distancia el intervalo del precio promedio mide menos de 1 unidad?", cumple: (e, d) => d.anchoMedia < 1,
      porque: "Con muestras grandes y a una distancia frecuente entre los datos. El promedio se puede estimar con precisión aunque el precio de cada vivienda siga siendo incierto." },
    { texto: "¿A qué distancia la estimación ya no se basa en ninguna vivienda de la muestra?", cumple: (e, d) => d.fuera,
      porque: "A una mayor que la de la vivienda más lejana. R calcula el resultado sin ningún aviso. Esto se llama extrapolar y supone que la relación es la misma donde no hay datos." },
  ];
  R["plano-regresion"] = [
    { texto: "En el modelo simple, el precio baja 2.2 decenas de miles de TWD por kilómetro. Al agregar las tiendas, baja 1.7. ¿Por qué cambia?", ops: ["Las viviendas alejadas también tienen menos tiendas", "Hay menos viviendas en el modelo", "La distancia se mide en otra unidad en el segundo modelo"], correcta: 0,
      porque: "El modelo simple atribuye a la distancia una parte de la diferencia que corresponde a las tiendas." },
    { texto: "¿Desde qué ángulo el plano se ve como una recta?", cumple: (e, d) => Math.abs(d.frente) < 0.035,
      porque: "Desde el lado en que coinciden sus bordes. Así, los residuos se ven como en la regresión simple: distancias verticales entre cada vivienda y el modelo." },
    { texto: "Al mantener constante el número de tiendas y llevarlo a 9 o más, ¿qué cambia en la línea?", cumple: (e) => e.fija === "tiendas" && e.tiendas >= 9,
      porque: "Cambia su altura y no su pendiente. El coeficiente de la distancia es el mismo con cualquier número de tiendas, porque el modelo no incluye una interacción." },
  ];
  R.residuos = [
    { texto: "El valor p de la pendiente es casi 0. ¿Qué indica?", ops: ["Una recta describe bien la forma de los datos", "Las dos variables están relacionadas", "Los residuos son pequeños"], correcta: 1,
      porque: "El valor p da evidencia de que existe una relación, que puede no ser una recta. La forma se revisa con los residuos." },
    { texto: "Con las viviendas, ¿qué variable explicativa elimina la curva de los residuos?", cumple: (e) => e.datos === "viviendas" && e.escala === "log",
      porque: "El logaritmo de la distancia. El precio disminuye rápido cerca del metro y más despacio lejos de él, y el logaritmo describe esa forma." },
    { texto: "Con la relación curva y la variable original, ¿en qué caso <i>R</i>² llega a 65\u00a0% o más y los residuos siguen formando una curva?", cumple: (e, d) => e.datos === "curva" && e.escala === "original" && d.r2 >= 0.65 && d.curvo,
      porque: "Cuando hay poca variación alrededor de la curva. Un <i>R</i>² alto no garantiza que la forma del modelo sea adecuada, y por eso siempre se revisan los residuos." },
  ];
  R["pendiente-muestras"] = [
    { texto: "Si cada muestra pasa de 50 a 200 viviendas, ¿qué ocurre con la desviación estándar de las pendientes?", ops: ["Se reduce a cerca de la mitad", "Se reduce a la cuarta parte", "No cambia"], correcta: 0,
      porque: "La variación entre muestras disminuye con la raíz cuadrada del tamaño. Al multiplicar por cuatro el número de viviendas se reduce a la mitad, aproximadamente." },
    { texto: "Con los datos reales, ¿con qué tamaño alguna de 50 muestras o más no detecta la relación?", cumple: (e, d) => e.rel === "si" && d.lista.length >= 50 && d.rechazan < d.lista.length,
      porque: "Con pocas viviendas. La relación existe en la población, pero una muestra pequeña puede dar un valor p de 0.05 o más. Es un error tipo II." },
    { texto: "En la población no hay relación. ¿Puede una muestra dar un valor p menor que 0.05?", cumple: (e, d) => e.rel === "no" && d.ultima.p < 0.05,
      porque: "Sí, y es un error tipo I. Ocurre en unas 5 de cada 100 muestras, y con una sola no se puede saber si es una de ellas." },
  ];
  R["valores-influyentes"] = [
    { texto: "Un caso tiene muchas más horas de estudio que el resto y su puntaje está sobre la recta. ¿Qué ocurre al quitarlo?", ops: ["La pendiente casi no cambia", "La pendiente cambia de signo", "La recta deja de ser válida"], correcta: 0,
      porque: "Un apalancamiento alto indica que el caso podría modificar la recta. Lo hace solo si además se aleja de la relación que siguen los demás." },
    { texto: "¿Dónde tendría que estar el caso agregado para que la pendiente fuera negativa?", cumple: (e, d) => d.con.pendiente < 0,
      porque: "Lejos de los demás en las horas y con un puntaje muy distinto del que indica la recta. Un solo caso puede invertir la relación, y al informar solo la pendiente eso no se advierte." },
    { texto: "Un caso tiene 19 horas y 30 puntos. ¿Con cuántos casos más la pendiente vuelve a ser de 1.5 o más?", cumple: (e, d) => e.x === 19 && e.y === 30 && d.con.pendiente >= 1.5,
      porque: "Al aumentar la muestra, cada caso influye menos en la recta. La distancia de Cook sigue siendo alta porque ese caso todavía es muy distinto del resto." },
  ];
  R["variables-control"] = [
    { texto: "Interesa toda la relación entre la educación y la participación. ¿Por cuál variable conviene controlar?", ops: ["Edad", "Interés político", "Conocimiento de los resultados"], correcta: 0,
      porque: "La edad influye en las otras dos variables. El interés es parte de la relación que se estudia, y el conocimiento de los resultados es una consecuencia de ambas." },
    { texto: "Con la edad como tercera variable, ¿en qué caso la pendiente sin controlar es negativa?", cumple: (e, d) => e.tercera === "confusora" && d.simple.pendiente <= -0.05,
      porque: "Cuando la edad influye mucho y en sentidos opuestos en las otras dos. Una variable confusora puede invertir el signo de una relación." },
    { texto: "¿Con qué variable de control la estimación se aleja del valor real en 0.15 o más?", cumple: (e, d) => e.controla && Math.abs(d.dentro.pendiente - 0.32) >= 0.15,
      porque: "Con una que sea parte de la relación o consecuencia de ella. Agregar controles no siempre mejora la estimación, y por eso se eligen a partir de lo que se sabe del tema." },
  ];

  R.multicolinealidad = [
    { texto: "El VIF de una variable es 4. ¿Qué indica?", ops: ["Su efecto es 4 veces mayor que el de las demás variables", "La variable explica un 4 % de la variación del resultado", "La varianza de su coeficiente es 4 veces la que tendría sin correlación"], correcta: 2,
      porque: "El VIF mide la precisión que se pierde porque las variables comparten información. No mide la importancia de una variable." },
    { texto: "Con una correlación de 0.90, ¿en qué caso los dos coeficientes son significativos al 5\u00a0%?", cumple: (e, d) => e.r === 0.9 && d.p1 < 0.05 && d.p2 < 0.05,
      porque: "Con una muestra más grande, que reduce el error estándar aunque el VIF sea el mismo. La correlación entre las variables no impide estimarlas, pero exige más datos." },
    { texto: "Con un VIF mayor que 10, ¿qué ocurre con el intervalo de la suma de los dos coeficientes?", cumple: (e, d) => d.vif > 10,
      porque: "Casi no cambia, mientras que el de cada coeficiente se amplía. El modelo sigue siendo útil para estimar el puntaje, aunque no permita separar el aporte de cada variable." },
  ];
  R["variables-categoricas"] = [
    { texto: "En una regresión, la categoría de referencia es 0 a 15 años. ¿Qué indica el coeficiente de 15 a 30 años?", ops: ["La diferencia de precio con las viviendas de 0 a 15 años", "El precio medio de las viviendas de 15 a 30 años", "La diferencia de precio con todas las demás viviendas"], correcta: 0,
      porque: "Cada coeficiente compara una categoría con la de referencia, que no aparece en la tabla de resultados." },
    { texto: "¿Con qué categoría de referencia los dos coeficientes son positivos?", cumple: (e, d) => d.filas.every((f) => f.v > 0),
      porque: "Con la de menor precio esperado. Los signos cambian con la referencia, pero las diferencias entre los grupos son las mismas." },
    { texto: "¿Qué comparación tiene un intervalo que incluye el 0?", cumple: (e, d) => d.filas.some((f) => f.desde <= 0 && f.hasta >= 0),
      porque: "La de las viviendas de 15 a 30 y de 30 a 45 años. Con la misma distancia y las mismas tiendas, sus precios esperados son casi iguales." },
  ];
  R["grafico-coeficientes"] = [
    { texto: "La distancia pasa de medirse en kilómetros a medirse en metros. ¿Qué ocurre con su coeficiente y su valor p?", ops: ["El coeficiente se divide entre 1000 y el valor p no cambia", "Los dos se dividen entre 1000", "El coeficiente no cambia y el valor p aumenta"], correcta: 0,
      porque: "El coeficiente y su error estándar se dividen entre el mismo número. El valor t es el cociente de los dos y no cambia, igual que el valor p." },
    { texto: "¿Con qué unidades el coeficiente de las tiendas es el más alejado de 0?", cumple: (e, d) => d.lejos === 1,
      porque: "Con aumentos de cinco tiendas, el coeficiente llega a 1.99. El modelo es el mismo que con una tienda, así que el orden de los coeficientes en el gráfico depende de las unidades." },
    { texto: "¿Con qué unidades se pueden comparar la distancia y las tiendas en esta base?", cumple: (e) => e.dist === "de" && e.tiendas === "de",
      porque: "Con aumentos de una desviación estándar. El cambio es de \u22121.98 para la distancia y de 1.17 para las tiendas. La comparación vale para estas viviendas, porque en otra base las desviaciones serían distintas." },
  ];
  R.interaccion = [
    { texto: "En los datos del capítulo, la satisfacción aumenta más con el ingreso en la zona rural que en la urbana. ¿Qué muestra un modelo aditivo con el ingreso y la zona?", ops: ["Dos rectas con pendientes distintas", "Una sola recta", "Dos rectas paralelas"], correcta: 2,
      porque: "El modelo aditivo permite que cada zona tenga una altura distinta, pero les asigna la misma pendiente aunque los datos indiquen lo contrario." },
    { texto: "Con los datos del capítulo y el modelo con interacción, ¿con qué ingreso la diferencia entre las zonas supera 2.5 puntos?", cumple: (e, d) => e.datos === "libro" && e.modelo === "interaccion" && Math.abs(d.brecha) > 2.5,
      porque: "Con los más altos, porque las rectas se separan a medida que aumenta el ingreso. Por eso la diferencia se informa junto con el ingreso en que se calculó." },
    { texto: "Con datos simulados, las pendientes reales difieren en 0.2 o más. ¿En qué caso la interacción no es significativa?", cumple: (e, d) => e.datos === "simulados" && e.modelo === "interaccion" && Math.abs(e.rural - e.urbana) >= 0.195 && d.p > 0.05,
      porque: "Con pocas personas. Un valor p alto no demuestra que las pendientes sean iguales, y detectar una interacción suele requerir muestras grandes." },
  ];
  R["regresion-polinomica"] = [
    { texto: "Con 30 personas y una relación curva, el grado del modelo pasa de 2 a 9. ¿Qué ocurre con el error?", ops: ["Baja en la muestra y sube en los casos nuevos", "Baja en la muestra y en los casos nuevos", "Sube en la muestra y baja en los casos nuevos"], correcta: 0,
      porque: "Los términos adicionales describen variaciones que solo están en esa muestra y no se repiten en otras personas de la misma población." },
    { texto: "En la población la relación es una recta. ¿Con qué grado el error es menor en los casos nuevos?", cumple: (e, d) => e.rel === "recta" && d.g === d.mejor,
      porque: "Habitualmente, con el grado 1. Un modelo más flexible que la relación real suele agregar solo variaciones del azar." },
    { texto: "Con un modelo de grado 9, ¿en qué caso el error en los casos nuevos supera al de la muestra en menos de 0.2 puntos?", cumple: (e, d) => d.g === 9 && d.fuera[9] - d.dentro[9] < 0.2,
      porque: "Con muestras más grandes. Cada término se estima con más precisión y el sobreajuste se reduce." },
  ];
  R["regresion-poisson"] = [
    { texto: "La razón de tasas es 1.29 por cada año en la organización. ¿Cuánto aumenta el promedio de reuniones con un año más?", ops: ["Siempre 1.29 reuniones", "El 29\u00a0% del promedio inicial", "Siempre 0.29 reuniones"], correcta: 1,
      porque: "En el modelo de Poisson, cada año multiplica el promedio. De 4 a 5 años el promedio aumenta 0.5 reuniones y de 8 a 9, 1.5, con la misma razón de tasas." },
    { texto: "Con una razón de tasas de 1.25 en la población, ¿desde qué año el promedio aumenta más de una reunión?", cumple: (e, d) => e.ver !== "varianza" && e.razon === 1.25 && d.m1 - d.m0 > 1,
      porque: "Desde los años en que el promedio ya es alto. El aumento en reuniones crece con el promedio inicial, aunque la razón de tasas sea la misma." },
    { texto: "¿En qué caso más de 20 personas quedan fuera de la franja que espera el modelo de Poisson?", cumple: (e, d) => e.ver === "varianza" && d.afuera > 20,
      porque: "Cuando la varianza es varias veces mayor que la media. Los conteos muy bajos y muy altos son entonces más frecuentes de lo que supone el modelo." },
  ];
  R["regresion-logistica"] = [
    { texto: "Un punto más de interés multiplica las odds siempre por lo mismo. ¿Ocurre igual con el aumento de la probabilidad?", ops: ["Sí, la probabilidad aumenta siempre lo mismo", "No, aumenta más cuando está cerca de 50\u00a0%", "No, aumenta más cuando está cerca de 100\u00a0%"], correcta: 1,
      porque: "La curva tiene más pendiente en el centro. Cerca de 0\u00a0% y de 100\u00a0%, la probabilidad ya no puede cambiar mucho." },
    { texto: "Con una razón de odds de 2 o más en la muestra, ¿desde qué interés la probabilidad aumenta menos de 2 puntos porcentuales?", cumple: (e, d) => e.ver !== "recta" && d.or >= 2 && d.p1 - d.p0 < 0.02,
      porque: "Desde los valores más altos o más bajos. Las odds se duplican y la probabilidad casi no cambia, por lo que conviene informar también las probabilidades." },
    { texto: "¿En qué caso el modelo lineal estima una probabilidad de 115\u00a0% o más para una persona con un interés de 10?", cumple: (e, d) => e.ver !== "curva" && d.enRecta(10) >= 1.15,
      porque: "Cuando el interés se relaciona mucho con el voto. La recta crece siempre al mismo ritmo, mientras que la curva logística se acerca a 100\u00a0% sin superarlo." },
  ];
  R["observaciones-agrupadas"] = [
    { texto: "Con ocho colegios en cada grupo, se duplica la cantidad de estudiantes por colegio, de 30 a 60. ¿Qué ocurre con la amplitud del intervalo del modelo multinivel?", ops: ["Se reduce a la mitad", "Casi no cambia", "Se duplica"], correcta: 1,
      porque: "Con más estudiantes se conoce mejor el promedio de cada colegio, pero siguen siendo 16 colegios. De esa cantidad depende la precisión." },
    { texto: "Con una correlación intraclase de 0.20 y mil estudios, ¿en qué caso la amplitud media del intervalo multinivel es menor que 7 puntos?", cumple: (e, d) => e.ver === "mil" && Math.abs(e.icc - 0.2) < 1e-9 && d.mil.ancho.multinivel < 7,
      porque: "Al incluir más colegios. Si el presupuesto es limitado, suele convenir visitar más colegios y encuestar a menos estudiantes en cada uno." },
    { texto: "¿En qué caso los intervalos del modelo lineal contienen la diferencia real en al menos 93\u00a0% de mil estudios?", cumple: (e, d) => e.ver === "mil" && d.mil.bien.lineal >= 930,
      porque: "Cuando los estudiantes de un mismo colegio no se parecen más entre sí que a los demás. Con una correlación de 0.05, sus intervalos ya contienen la diferencia menos veces de lo previsto." },
  ];

  // Revisión: una conclusión que se debe evaluar con el caso a la vista (caso: valores que se ponen en la simulación).
  // Algunas conclusiones son válidas. Las cifras de cada texto se comprueban en pruebas/retos.js (dice).
  const VALIDA = "La conclusión es válida";
  const revision = (id, caso, texto, ops, correcta, porque, dice) => R[id].push({ caso, texto, ops, correcta, porque, dice });
  revision("muestreo", { metodo: "conveniencia", n: 120 },
    "Un informe encuestó a 120 personas en la plaza del barrio F y concluye que 77.5\u00a0% del distrito apoya la propuesta.",
    ["Hace falta encuestar a más personas de esa misma plaza", "La muestra solo representa a quienes están cerca de la plaza", VALIDA], 1,
    "En el distrito el apoyo es de 50.5\u00a0%. Encuestar a más personas en el mismo lugar repetiría el error, porque quienes no pasan por la plaza seguirían sin tener posibilidad de responder.", (e, d, c) => c.includes("77.5"));
  revision("operaciones-vectores", { con: "corto", op: "*" },
    "Se multiplican seis ingresos por un vector con dos tipos de cambio y R no muestra ninguna advertencia. El informe concluye que cada ingreso se convirtió con el tipo de cambio que le correspondía.",
    [VALIDA, "R repitió los dos tipos de cambio en orden, sin saber a qué ingreso corresponde cada uno", "R multiplicó solo los dos primeros ingresos"], 1,
    "R alterna los dos valores según la posición. La falta de una advertencia solo indica que 6 es múltiplo de 2, no que la conversión sea correcta.", (e, d) => d.r.length === 6);
  revision("seleccion-vectores", { falta: true },
    "Una de seis personas no respondió. <code>length(mi_vector[mi_vector > 5])</code> da 3 y el informe afirma que tres personas tienen un valor mayor que 5.",
    [VALIDA, "Uno de los tres elementos es NA y no se conoce su valor", "La condición también incluye a quienes tienen exactamente 5"], 1,
    "Solo el 9 y el 12 cumplen la condición. Con sum(mi_vector > 5, na.rm = TRUE) se obtiene 2.", (e, d) => d.elige.length === 3);
  revision("union-tablas", { fn: "inner" },
    "Se une la encuesta con la tabla de distritos mediante inner_join(). El informe dice que se encuestó a 4 personas y que su satisfacción promedio es 3.50.",
    [VALIDA, "La unión retiró a una persona encuestada, la de Rímac", "La unión contó dos veces a las personas de Ate"], 1,
    "Se encuestó a 5 personas y su promedio es 3.40. Con left_join() se conservan todas, aunque a una le falte la zona.", (e, d) => d.filas.length === 4);
  revision("verbos-dplyr", { av: 6, filtro: "vida50", resumen: "media", orden: "desc" },
    "Con esta tabla se informa que la esperanza de vida media de los países africanos de la base es de 54.1 años.",
    ["El filtro quitó a un país africano antes de calcular la media", "La media solo se puede calcular después de ordenar los países", VALIDA], 0,
    "Nigeria tiene 46.9 años y no pasa el filtro <code>lifeExp &gt; 50</code>. La cifra describe solo a Kenia. Conviene revisar qué casos quedan fuera antes de resumir.");
  revision("tipos-variables", { variable: "hijos", resumen: "media", codigos: "a" },
    "La media es de 1.6 hijos por persona. Un informe la descarta, porque el número de hijos es una variable discreta y nadie puede tener 1.6 hijos.",
    ["La media describe al grupo y puede tener decimales aunque la variable sea discreta", VALIDA, "El número de hijos es una variable categórica y se debe resumir con la moda"], 0,
    "Una media de 1.6 indica que 100 personas de este grupo tienen unos 160 hijos en total. Las diferencias entre números de hijos tienen sentido, así que se pueden sumar y promediar.", (e, d) => d.media.toFixed(1) === "1.6");
  revision("medicion", { n: 200 },
    "Una pregunta se repitió 200 veces y las respuestas casi no cambiaron: su promedio es 1300 soles. El informe concluye que la pregunta mide bien el ingreso total.",
    ["Que las respuestas coincidan muestra que es confiable, no que sea válida", VALIDA, "Hacían falta más de 200 respuestas"], 0,
    "La pregunta solo recoge el trabajo principal. Para evaluar su validez hay que revisar qué parte del concepto deja fuera, y eso no se obtiene al repetirla.", (e, d) => Math.abs(d.media - 1300) < 5 && d.de < 30);
  revision("no-respuesta", { ponderar: true },
    "Respondió el 34\u00a0% de las personas elegidas. El informe afirma que los ponderadores por nivel educativo eliminaron todo el error por no respuesta.",
    ["Con menos de la mitad de respuestas, los resultados no se pueden analizar", VALIDA, "Eso solo ocurre si, en cada nivel educativo, quienes no respondieron opinan igual que quienes sí"], 2,
    "Ese supuesto no se puede comprobar con los datos de la encuesta, porque falta la opinión de quienes no respondieron. Lo adecuado es declararlo en el informe.", (e, d, c) => c.includes("340") && Math.abs(d.ponderada - 0.595) < 1e-9);
  revision("asignacion-azar", { forma: "azar" },
    "Los 24 estudiantes de un colegio se repartieron al azar, 12 a las tutorías y 12 al grupo de comparación. Se obtuvo una diferencia de 0.9 puntos y se concluye que ese es el efecto en todos los colegios del país.",
    [VALIDA, "Asignar al azar no permite generalizar a otros colegios: eso depende de cómo se eligió la muestra", "La asignación debió ser voluntaria para que participaran los interesados"], 1,
    "La asignación al azar permite atribuir la diferencia al programa en las personas que participaron. Además, con 24 estudiantes la estimación es poco precisa.", (e, d) => Math.abs(d.azar.dif - 0.9) < 0.05 && e.n === 24);
  revision("datos-faltantes", { motivo: "ingreso", trato: "eliminar", falta: 0.3, n: 120, semilla: 3 },
    "En una encuesta, 36 de 120 personas no declararon su ingreso. El informe elimina esas filas e indica que el ingreso medio es de 2118 soles.",
    ["Debió completar los datos con la media", "Falta comparar a quienes respondieron con quienes no respondieron", VALIDA], 1,
    "Aquí faltan sobre todo los ingresos altos, y la media real es de 2471 soles. En una encuesta ese dato no se conoce, pero comparar a los dos grupos en otras variables permite saber si se diferencian.", (e, d, c) => d.nf === 36 && c.replace(/\s/g, "").includes("2118") && c.replace(/\s/g, "").includes("2471"));
  revision("capas-ggplot", { log: true },
    "En el eje horizontal hay la misma distancia entre 1000 y 10\u00a0000 dólares que entre 3000 y 30\u00a0000. El informe concluye que ambas diferencias son de la misma cantidad de dólares.",
    [VALIDA, "En una escala logarítmica, distancias iguales indican que el valor se multiplica por el mismo número", "La escala logarítmica cambia el PIB per cápita de los países"], 1,
    "Las dos distancias equivalen a multiplicar el PIB por 10. La primera es de 9000 dólares y la segunda, de 27\u00a0000.", (e) => e.log);
  revision("barras-dos-variables", { forma: "proporcion", eje: "nivel", continente: "0", base: true },
    "En un gráfico de barras de proporción, el segmento de África es más alto en el nivel bajo que en el medio. Un informe concluye que hay más países africanos en el nivel bajo que en el medio.",
    [VALIDA, "Las barras de proporción no sirven para variables con un orden", "El gráfico muestra la parte de cada nivel, no la cantidad de países"], 2,
    "En el nivel bajo hay 18 países africanos de 19, y en el medio, 27 de 40. La proporción es mayor en el bajo y la cantidad, en el medio.", (e, d) => d.cuenta[0] === 18 && d.total[0] === 19 && d.cuenta[1] === 27 && d.total[1] === 40);
  revision("eleccion-grafico", { ver: "dos", grafico: "lineas" },
    "La línea une los 142 países según su PIB per cápita de 2007. Se concluye que, cuando la economía de un país crece, su esperanza de vida sube y baja varias veces.",
    ["La línea une países distintos en un mismo año", VALIDA, "La esperanza de vida es una categoría y necesita barras"], 0,
    "Cada subida o bajada compara un país con el siguiente de la lista. Para conocer la evolución de un país hacen falta sus datos de varios años.");
  revision("centro-dispersion", { caso: "7", x7: 9000 },
    "El ingreso medio de siete personas es de 2571 soles. El informe concluye que una persona típica de este grupo gana cerca de esa cantidad.",
    [VALIDA, "Falta la desviación estándar para calcular la media", "Seis de las siete personas ganan menos que eso"], 2,
    "La media aumenta por un solo ingreso de 9000 soles. La mediana, de 1600, describe mejor lo que gana la mayoría del grupo.", (e, d, c) => c.includes("2571") && c.includes("1600"));
  revision("division-n-1", { n: 4, semilla: 1 },
    "Una muestra de 4 personas tiene una varianza de 37.1, calculada con <i>n</i> \u2212 1. La de la población es 100. El informe concluye que dividir entre <i>n</i> \u2212 1 no corrige nada.",
    ["La corrección se refiere al promedio de muchas muestras", VALIDA, "Había que dividir entre n"], 0,
    "El promedio de 20\u00a0000 muestras de 4 personas es 99.6 con n \u2212 1 y 74.7 con n. Una sola muestra puede estar por encima o por debajo.", (e, d) => d.conN1.toFixed(1) === "37.1" && d.promN1.toFixed(1) === "99.6" && d.promN.toFixed(1) === "74.7");
  revision("percentiles", { datos: "veinte", max: 28, p: 50 },
    "Los 20 datos van de 1 a 28. Un informe usa el rango, de 27, para afirmar que los datos están muy dispersos.",
    ["El rango debería calcularse sin el dato más bajo", VALIDA, "El rango depende de un solo dato que está lejos de los demás"], 2,
    "La mitad central de los datos ocupa 3.1 unidades. Conviene informar también el rango intercuartílico y revisar si el dato atípico es un error.", (e, d) => Math.abs(d.rango - 27) < 1e-9 && Math.abs(d.iqr - 3.1) < 0.05);
  revision("desigualdad", { ...{ h1: 0, h2: 0, h3: 2000, h4: 2000, h5: 2000 }, compara: true },
    "Dos distritos tienen un coeficiente de Gini de 0.40. El informe concluye que el ingreso se reparte de la misma forma en los dos.",
    ["Repartos distintos pueden tener el mismo coeficiente", VALIDA, "Un coeficiente de 0.40 solo se puede comparar con el de un país"], 0,
    "Las dos curvas dejan la misma área bajo la diagonal, pero no son iguales. En una, los dos hogares con menos ingresos reciben el 20\u00a0% del total. En la otra no reciben nada.", (e, d, c) => c.includes("0.40") && d.bajo === 0);
  revision("forma-distribucion", { datos: "vida", medida: "asimetria", extra: 0 },
    "La asimetría de la esperanza de vida es \u22120.68. El informe concluye que los países más alejados de la media tienen una esperanza de vida baja.",
    ["Una asimetría negativa indica que la esperanza de vida está bajando", "Una asimetría negativa indica que la mayoría está debajo de la media", VALIDA], 2,
    "El signo indica de qué lado están los casos más alejados. Aquí es el izquierdo, el de los valores bajos.", (e, d, c) => c.includes("\u22120.68"));
  revision("histograma", { serie: "vida", ancho: 20 },
    "A partir de este histograma, un informe concluye que los países se concentran en una sola zona de esperanza de vida.",
    ["Los intervalos son muy anchos y pueden ocultar otra concentración", "Un histograma no sirve para ver la forma de una distribución", VALIDA], 0,
    "Con intervalos de 5 años o menos se distingue un segundo grupo de países con esperanza de vida baja. Conviene probar varios anchos antes de describir la forma.");
  revision("graficos-escalas", { variable: "pib", forma: "barras", inicio: 2500, orden: "nombre" },
    "Un informe muestra este gráfico y concluye que el PIB per cápita medio de Oceanía es más de 40 veces el de África.",
    [VALIDA, "La conclusión se basa en la altura de las barras, y el eje no empieza en 0", "Los continentes debían ordenarse de mayor a menor para comparar sus valores"], 1,
    "Los valores son 29 810 y 3089 dólares: el de Oceanía es 9.7 veces el de África.", (e, d) => d.dibujo > 40 && Math.abs(d.razon - 9.65) < 0.05);
  revision("tablas-contingencia", { base: "columna", continente: "0", nivel: "0", baja: 50, alta: 70 },
    "Con esta tabla se informa que 94.7\u00a0% de los países de África tiene una esperanza de vida baja.",
    ["El porcentaje se calculó sobre los países con nivel bajo, no sobre los de África", "El porcentaje debía calcularse sobre el total de los 142 países de la base", VALIDA], 0,
    "De los países con nivel bajo, 94.7\u00a0% está en África. De los países de África, 34.6\u00a0% tiene un nivel bajo.", (e, d, c) => c.includes("94.7") && c.includes("34.6"));
  revision("cambio-porcentual", { a: 4, b: 6 },
    "El desempleo de un distrito pasó de 4\u00a0% a 6\u00a0%. El informe afirma que aumentó un 2\u00a0%.",
    [VALIDA, "Con porcentajes tan bajos no se puede calcular el aumento", "El aumento es de 2 puntos porcentuales, que equivalen a un 50\u00a0%"], 2,
    "Un aumento de 2\u00a0% sobre 4\u00a0% daría 4.08\u00a0%. La forma más clara es incluir los dos porcentajes: de 4\u00a0% a 6\u00a0%.", (e, d) => d.puntos === 2);
  revision("grupos-personas", {},
    "Con promedios por distrito, un análisis encuentra una pendiente de 1.1 puntos por cada mil soles. El informe concluye que las personas con más ingresos apoyan más el programa.",
    [VALIDA, "La pendiente es demasiado pequeña para concluirlo", "Los datos describen distritos y la conclusión se refiere a las personas"], 2,
    "La conclusión debe referirse a lo que representa cada fila de la base. Con estos datos solo se puede afirmar que los distritos con más ingresos apoyan más el programa.", (e, d, c) => c.includes("1.1") && e.ver === "distritos");
  revision("correlacion", { forma: "lineal", r: 0, n: 10, atipico: true, ax: 4, ay: 4 },
    "La correlación es de 0.62. El informe concluye que las dos variables aumentan juntas.",
    [VALIDA, "El resultado depende de un solo caso", "Una correlación de 0.62 es muy baja para concluir algo"], 1,
    "Sin el caso atípico, la correlación es 0. El coeficiente no permite saber de cuántos casos depende, y por eso se presenta junto con el gráfico.", (e, d, c) => c.includes("0.62"));
  revision("grandes-numeros", { dado: "justo", total: 10 },
    "El 3 salió en 30\u00a0% de los lanzamientos, casi el doble de lo esperado. El informe concluye que el dado está trucado.",
    ["Son muy pocos lanzamientos para distinguirlo de un dado justo", "Lo esperado para el 3 es 50\u00a0% de los lanzamientos y no 16.7\u00a0%", VALIDA], 0,
    "Con 10 lanzamientos de un dado justo, el 3 sale tres veces o más en 22 de cada 100 intentos. Es un resultado frecuente y no permite concluir nada sobre el dado.", (e, d, c) => c.includes("30.0"));
  revision("probabilidad-condicional", { grupo: "situacion" },
    "El cuestionario identificó a un hogar. Como identifica a 90\u00a0% de los hogares en pobreza extrema, el informe concluye que ese hogar tiene 90\u00a0% de probabilidad de estarlo.",
    [VALIDA, "El 90\u00a0% se calculó entre los hogares en pobreza extrema, no entre los identificados", "El cuestionario tendría que identificar a todos para llegar a una conclusión"], 1,
    "De los 140 hogares identificados, 45 están en pobreza extrema: 32.1\u00a0%. Es el mismo error que confundir la probabilidad de los datos si una hipótesis es cierta con la probabilidad de esa hipótesis.", (e, d) => d.identificados === 140 && d.vp === 45);
  revision("distribuciones", { dist: "normal", m: 2, s: 2, a: -12, b: 0 },
    "El tiempo de espera en una clínica se describe con una distribución normal de media 2 horas y desviación estándar 2 horas.",
    ["Una distribución normal no puede tener la media igual a la desviación", VALIDA, "El modelo asigna 15.9\u00a0% de probabilidad a tiempos negativos"], 2,
    "Un modelo tiene que ser compatible con los valores posibles. Para tiempos de espera suele servir la distribución exponencial.", (e, d, c) => c.includes("15.9"));
  revision("normal", { m: 60, s: 20, zona: "x", x: 70 },
    "Dos personas obtuvieron 70 puntos, cada una en una prueba distinta. Esta prueba tiene media 60 y desviación 20. La otra, media 50 y desviación 10. Se concluye que tuvo mejor posición quien rindió la otra prueba.",
    ["Tienen el mismo puntaje, así que su posición es la misma", VALIDA, "La mejor posición es la de quien rindió esta prueba, porque su media es mayor"], 1,
    "Aquí 70 supera a 69.1\u00a0% de los puntajes, con un valor z de 0.5. En la otra prueba supera a 97.7\u00a0%, con un valor z de 2.", (e, d, c) => c.includes("69.1"));
  revision("funciones-probabilidad", { fn: "q", p: 0.25 },
    "En R, qnorm(0.25, mean = 175, sd = 10) da 168.26. El informe concluye que el 25\u00a0% de los hombres mide más de 168.26\u00a0cm.",
    [VALIDA, "El 25\u00a0% mide 168.26\u00a0cm o menos, y el 75\u00a0% mide más", "El resultado de qnorm() es una probabilidad, no una altura"], 1,
    "La probabilidad que recibe qnorm() es la acumulada desde la izquierda. Para obtener la altura que supera el 25\u00a0% se usa qnorm(0.75).", (e, d) => Math.abs(d.x - 168.255) < 0.01);
  revision("valor-z", {},
    "Un estudiante obtuvo 15 en Matemática y 16 en Lectura. El informe concluye que, en comparación con su curso, le fue mejor en Lectura.",
    [VALIDA, "Las dos notas no se pueden comparar porque son de cursos distintos", "Falta considerar la media y la desviación estándar de cada curso"], 2,
    "En Matemática está 1.50 desviaciones estándar por encima de la media y en Lectura, 0.67. Su mejor posición es en Matemática.", (e, d) => d.q[0].z > d.q[1].z);
  revision("limite-central", { pob: "asimetrica", n: 60, total: 1000 },
    "La población es asimétrica y cada muestra tiene 60 casos. El informe concluye que las medias de las muestras siguen una distribución cercana a la normal.",
    ["La población no es normal, así que las medias tampoco pueden serlo", "Los que siguen una distribución normal son los valores de la población", VALIDA], 2,
    "Es lo que describe el teorema del límite central. La población sigue siendo asimétrica. El tamaño de la muestra influye en la distribución de las medias, no en la de la población.");
  revision("intervalos-confianza", { nivel: 0.95, p: 0.4, n: 200, total: 1 },
    "El intervalo de 95\u00a0% va de 38.6 a 52.4\u00a0%. El informe concluye que un apoyo de 50\u00a0% en la población es compatible con estos datos.",
    [VALIDA, "El 50\u00a0% queda lejos del centro del intervalo y por eso se descarta", "El intervalo indica entre qué valores está la opinión de 95\u00a0% de las personas"], 0,
    "El intervalo reúne los valores compatibles con la muestra, y 50\u00a0% es uno de ellos. El 95\u00a0% se refiere al procedimiento. De cada 100 muestras, se espera que 95 den un intervalo que contiene la proporción de la población.", (e, d) => Math.abs(d.lista[0].a - 0.386) < 0.0005 && Math.abs(d.lista[0].b - 0.524) < 0.0005);
  revision("valor-p", { obs: 0.55, n: 100, cola: "distinta", alfa: 0.05, total: 0 },
    "El valor p es 0.317. El informe concluye que los datos son compatibles con un apoyo de 50\u00a0% en la población.",
    ["El valor p es alto, así que se debe rechazar H\u2080", VALIDA, "Se debe concluir que el apoyo es exactamente de 50\u00a0%"], 1,
    "Los datos también son compatibles con 55 o 60\u00a0%, de modo que no rechazar H\u2080 no demuestra que sea cierta. Con una muestra más grande se podría distinguir entre esos valores.", (e, d, c) => c.includes("0.317"));
  revision("distribucion-t", { n: 8, conf: 0.95 },
    "En un estudio con 8 personas, el intervalo se calcula como la media \u00b1 1.96 errores estándar. En el informe se escribe que es un intervalo de 95\u00a0% de confianza.",
    [VALIDA, "Con 8 personas no se puede calcular un intervalo", "El nivel de confianza real es menor que 95\u00a0%"], 2,
    "Con 7 grados de libertad corresponde 2.36. Con 1.96, el intervalo incluye la media de la población en 90.9\u00a0% de las muestras.", (e, d) => (100 * d.cubre).toFixed(1) === "90.9");
  revision("intervalo-proporcion", { n: 100, casos: 1, pob: 0.01 },
    "En una encuesta a 100 personas, 1 confía en el Congreso. El informe calcula el intervalo con la normal y escribe que, con 95\u00a0% de confianza, la proporción en la población está entre \u22121.0\u00a0% y 3.0\u00a0%.",
    [VALIDA, "El intervalo incluye valores imposibles y convenía usar el de Wilson", "El intervalo debió calcularse con el valor crítico de la distribución t"], 1,
    "Una proporción no puede ser negativa. Con 100 personas y una proporción de 1\u00a0%, este intervalo la contiene en 63.3\u00a0% de las muestras. El de Wilson va de 0.2\u00a0% a 5.4\u00a0%.", (e, d) => (100 * d.cubre.normal).toFixed(1) === "63.3" && (100 * d.normal[0]).toFixed(1) === "-1.0" && (100 * d.normal[1]).toFixed(1) === "3.0" && (100 * d.wilson[1]).toFixed(1) === "5.4");
  revision("revision-repetida", { cada: 50, max: 200 },
    "Un equipo previó 200 participantes. Calculó el valor p cada 50 y terminó el estudio en cuanto fue menor que 0.05. En el informe escribe que la probabilidad de un error tipo I era de 5\u00a0%.",
    [VALIDA, "La probabilidad de un error tipo I era mayor que 5\u00a0%", "El error tipo I sería de 5\u00a0% solo con más de 200 participantes"], 1,
    "Con cuatro revisiones, el error tipo I es de 12.7\u00a0%. El informe debe decir cuántas veces se revisaron los datos y cómo se decidió terminar.", (e, d) => (100 * d.error).toFixed(1) === "12.7");
  revision("intervalo-prueba", { n: 1200 },
    "En una encuesta a 1200 personas, el índice medio de confianza fue 1.87. Como el valor p es menor que 0.001, el informe concluye que la confianza está muy por debajo de 2.",
    [VALIDA, "El intervalo de confianza contiene el valor 2", "Un valor p pequeño no indica que la diferencia sea grande"], 2,
    "La prueba muestra que la media es distinta de 2. La diferencia es de 0.13 puntos en una escala de 1 a 4, y el intervalo de confianza permite ver su tamaño.", (e, d) => d.rechaza && Math.abs(d.dif) < 0.2);
  revision("tipos-error", { n: 50, h1: 0.65, alfa: 0.05 },
    "Con 50 personas, un estudio no encontró evidencia de que el apoyo supere 60\u00a0%. El informe concluye que no lo supera.",
    ["La muestra era demasiado pequeña para detectarlo", "El nivel de significancia debía ser menor", VALIDA], 0,
    "Si el apoyo real fuera de 65\u00a0%, solo 17 de cada 100 encuestas como esta lo detectarían. El tamaño de la muestra se decide antes, a partir del poder.", (e, d) => Math.round(100 * d.poder) === 17);
  revision("tamano-muestra", { margen: 0.1, responde: 1 },
    "Una encuesta a 1068 personas tiene un margen de error de 3 puntos. El informe usa ese mismo margen para describir a las 97 personas mayores de 70 años que respondieron.",
    [VALIDA, "El margen de error de un grupo depende de cuántas personas de ese grupo respondieron", "El margen de error de 3 puntos es demasiado amplio para una encuesta"], 1,
    "Con 97 personas el margen es de 10 puntos. Si interesa describir a un grupo, se decide antes de la encuesta y se entrevista a más personas de ese grupo.", (e, d) => d.n === 97);
  revision("normalidad", { forma: "leve", i: 6 },
    "Con 200 casos, Shapiro-Wilk da un valor p menor que 0.001 y el histograma muestra una asimetría moderada. El informe descarta la prueba t para la media.",
    [VALIDA, "Con 200 casos no se puede usar Shapiro-Wilk", "La prueba t es adecuada: con 200 casos, el intervalo incluye la media cerca del 95\u00a0% de las veces"], 2,
    "Con muchos casos, Shapiro-Wilk detecta desviaciones que casi no afectan a la media. Su resultado se interpreta junto con el histograma y el número de casos.", (e, d) => d.p < 0.001);
  revision("comparar-medias", { dif: 0.5, de: 1, n: 100 },
    "El valor p es menor que 0.001. El informe concluye que la diferencia de horas de ocio entre hombres y mujeres es muy grande.",
    ["El valor p debe ser mayor que 0.05 para concluir que hay una diferencia", VALIDA, "La diferencia es de media hora por semana, aunque sea significativa"], 2,
    "El valor p depende también del número de personas. La importancia de una diferencia se evalúa con su tamaño y su intervalo, que aquí va de 0.2 a 0.8 horas.", (e, d, c) => c.includes("0.001"));
  revision("comparar-proporciones", { a: 60, b: 50, na: 200, nb: 200 },
    "Un informe observa que los intervalos de confianza de las dos zonas se superponen y concluye que no hay una diferencia significativa.",
    ["La diferencia se evalúa con su propio intervalo, y ese no incluye el 0", VALIDA, "Las muestras tienen el mismo tamaño y sus intervalos no se pueden comparar"], 0,
    "El intervalo de la diferencia va de 0.3 a 19.7 puntos porcentuales. Está muy cerca de 0, de modo que la diferencia podría ser casi nula o muy grande, y el informe debe indicarlo.", (e, d) => d.juntos && Math.abs(d.desde - 0.003) < 0.0005 && Math.abs(d.hasta - 0.197) < 0.0005);
  revision("efecto-estudios", { ver: "sig", n: 20, dif: 1 },
    "Un estudio con 20 personas por grupo obtuvo una diferencia significativa de 2.3 horas. Otro equipo quiere repetirlo y calcula cuántas personas necesita suponiendo que la diferencia real es de 2.3 horas.",
    [VALIDA, "La diferencia real puede ser menor, y la muestra resultaría pequeña", "Un estudio con 20 personas por grupo no permite hacer una prueba t"], 1,
    "Con 20 personas por grupo, los resultados significativos suelen exagerar la diferencia. Aquí la real es de 1 hora, y para detectarla hacen falta unas 142 personas por grupo.", (e, d) => d.promedioSig.toFixed(1) === "2.3");
  revision("regresion-media", { quien: "bajos", r: 0.6, efecto: 0, compara: false, semilla: 508 },
    "Los 100 estudiantes con las notas más bajas recibieron tutorías y su promedio subió en el segundo examen. Un informe concluye que las tutorías funcionaron.",
    ["El grupo es demasiado pequeño para comparar promedios", "Un grupo elegido por sus notas bajas suele subir aunque no reciba tutorías", VALIDA], 1,
    "En este ejemplo el programa no tiene ningún efecto y el promedio sube de todos modos. Hace falta comparar con otros estudiantes de notas bajas que no hayan recibido las tutorías.", (e, d) => d.programa.cambio > 5);
  revision("varianzas", { da: 6, db: 18, na: 45, nb: 10, prueba: "clasica", semilla: 3 },
    "Con la prueba t clásica, el valor p es 0.022. Un informe concluye que los dos grupos tienen medias distintas en la población.",
    ["La prueba supone varianzas iguales, y el grupo pequeño es mucho más disperso", "Los grupos tienen tamaños distintos y no se pueden comparar con una prueba t", VALIDA], 0,
    "Con la prueba de Welch, el valor p de los mismos datos es 0.246 y no se rechaza la igualdad. En R, t.test() usa esa prueba si no se indica otra.", (e, d, c) => c.includes("0.022") && Math.abs(d.visto.welch.p - 0.246) < 0.0005);
  revision("muestras-relacionadas", { datos: "libro", analisis: "pares" },
    "El puntaje medio sube 9.3 puntos y el valor p es menor que 0.001. El informe concluye que el programa causó la mejora.",
    ["Falta comparar con estudiantes que no recibieron el programa", "Debió usarse la prueba t para muestras independientes", VALIDA], 0,
    "La prueba indica que el cambio es mayor que el esperado por azar, no su causa. Los puntajes también pueden subir por la práctica o el paso del tiempo.", (e, d, c) => c.includes("9.3") && d.pares.p < 0.001);
  revision("anova", { entre: 0.5, dentro: 1.4, n: 15 },
    "El valor p es 0.013. El informe concluye que al menos un sector tiene una satisfacción media distinta, y que falta otra prueba para saber cuál.",
    [VALIDA, "El resultado indica que todos los sectores son distintos entre sí", "Con cinco sectores no se puede usar ANOVA"], 0,
    "El ANOVA evalúa si todas las medias son iguales. Para saber qué sectores difieren se hacen comparaciones posteriores.", (e, d, c) => c.includes("0.013"));
  revision("comparaciones-multiples", { k: 5, n: 20, ajuste: "ninguno", estudio: 1, semilla: 5 },
    "Un informe compara 10 pares de sectores sin ajuste. Solo un par resulta significativo, y concluye que esos dos sectores tienen una satisfacción distinta en la población.",
    [VALIDA, "Con 10 comparaciones, un resultado así puede aparecer solo por azar", "Con un ANOVA significativo, los 10 pares deberían diferir"], 1,
    "Aquí las medias son iguales en la población. Al aplicar Tukey o Bonferroni, ese par deja de ser significativo.", (e, d) => d.propios === 1 && d.m === 10 && Math.abs(d.prob - 0.28) < 0.01);
  revision("rangos", { dif: 6, extra: 40, n: 6, prueba: "rangos" },
    "Un informe aplica la prueba de Mann-Whitney a estos datos y concluye que el grupo B tiene, en promedio, 14 horas libres más que el grupo A.",
    [VALIDA, "La prueba no evalúa las medias, y la diferencia de 14 horas depende sobre todo de una persona", "El valor p es mayor que 0.05, así que no se puede afirmar que los grupos sean distintos"], 1,
    "La prueba indica que los valores de B tienden a ser mayores. Sin las 40 horas agregadas a una persona, la diferencia de medias sería de 7 horas.", (e, d) => d.u.p <= 0.05 && Math.round(d.t.diferencia) === 14);
  revision("prueba-fisher", { a: 80, b: 30, n: 10 },
    "Se encuestó a 10 personas por zona. El chi-cuadrado sin corrección da un valor p de 0.025, y se concluye que el apoyo depende de la zona.",
    ["El valor p debe ser mayor que 0.05 para rechazar la hipótesis nula", "Con conteos esperados menores que 5, esa aproximación no es confiable", VALIDA], 1,
    "El menor conteo esperado es 4.5. La prueba exacta da 0.070, que no permite rechazar la hipótesis nula con un nivel de 5 %.", (e, d, c) => c.includes("0.025") && d.minimo < 5 && d.fisher.toFixed(3) === "0.070");
  revision("chi-cuadrado", { a: 58.5, b: 47.5, c: 40.5, n: 500 },
    "El valor p es 0.006. El informe concluye que estudiar más hace que una persona consiga un empleo formal.",
    ["El valor p es demasiado bajo para afirmar que hay una relación", "La prueba muestra una relación, no que una variable cause la otra", VALIDA], 1,
    "Otras variables, como la edad o el lugar donde vive cada persona, pueden influir en su educación y en su empleo. La prueba no las considera.", (e, d, c) => c.includes("0.006"));
  revision("bootstrap", { n: 12, est: "media", total: 10000 },
    "Se hicieron 10\u00a0000 remuestras. El informe concluye que la estimación es tan precisa como la de una encuesta a 10\u00a0000 personas.",
    [VALIDA, "La información sigue siendo la de 12 personas", "Las remuestras debían hacerse sin reemplazo"], 1,
    "Más remuestras describen mejor la forma de la distribución, pero no agregan datos. El intervalo va de 167.1 a 177.0 cm, bastante amplio para una estatura media.", (e, d, c) => c.includes("167.1 a 177.0"));
  revision("permutacion", { dif: 4, n: 10, total: 100 },
    "Ninguna de las 100 permutaciones dio una diferencia tan grande como la observada. El informe indica que el valor p es exactamente 0.",
    ["Con 100 permutaciones no se distingue entre 0 y un valor pequeño, como 0.005", "Un valor p de 0 demuestra que las medias son distintas en la población", VALIDA], 0,
    "Lo correcto es informar que es menor que 0.01. Con más permutaciones podría aparecer alguna diferencia igual o mayor que la observada.", (e, d) => d.extremas === 0);
  revision("determinacion", { ver: "variables", k: 20 },
    "Un modelo del precio incluye la distancia y otras 20 variables. El informe lo recomienda porque su <i>R</i>² es mucho mayor que el del modelo que usa solo la distancia.",
    [VALIDA, "<i>R</i>² siempre sube al agregar variables: conviene comparar el ajustado", "Dos modelos solo se pueden comparar si tienen las mismas variables"], 1,
    "El <i>R</i>² ajustado no es mayor que el del modelo con solo la distancia. Las 20 variables no ayudan a predecir el precio de otras viviendas.", (e, d) => d.ajustado <= d.curva[0][1] && d.total > 0.65);
  revision("recta-regresion", { a: 13.9, b: -2.2 },
    "Con la recta de mínimos cuadrados se estima que una vivienda a 8 km del metro cuesta \u22123.7 decenas de miles de TWD por metro cuadrado.",
    ["La recta está mal calculada, porque un precio no es negativo", VALIDA, "La recta se usa a una distancia que los datos no incluyen"], 2,
    "La vivienda más lejana de la muestra está a 4.1 km. Fuera de ese rango no hay datos que respalden la recta, y aquí da un precio imposible.");
  revision("correlacion-pendiente", { x: "km", y: "diez" },
    "En metros la pendiente es \u22120.0022 y en kilómetros es \u22122.2. El informe concluye que la relación es igual de fuerte en ambos casos.",
    ["La relación es mil veces más fuerte en kilómetros", VALIDA, "No se puede saber sin el intercepto"], 1,
    "Cambia la unidad de la pendiente, pero la correlación es la misma: \u22120.67. Las viviendas y sus precios son los mismos.", (e, d, c) => c.includes("2.2") && c.includes("0.67"));
  revision("plano-regresion", { fija: "tiendas", tiendas: 5 },
    "El informe concluye que, entre viviendas con el mismo número de tiendas cercanas, el precio esperado baja 1.7 decenas de miles de TWD por cada kilómetro más.",
    [VALIDA, "Falta sumar el coeficiente de las tiendas", "El 1.7 se cumple solo en las viviendas sin tiendas"], 0,
    "Así se interpreta un coeficiente en la regresión múltiple: el cambio esperado cuando las demás variables del modelo no cambian.", (e, d, c) => c.includes("1.7"));
  revision("residuos", { datos: "viviendas", escala: "original", donde: 0.15 },
    "La recta tiene un <i>R</i>² de 45.4\u00a0% y un valor p menor que 0.001. El informe concluye que sus errores se deben solo al azar.",
    ["El <i>R</i>² debe superar 50\u00a0% para concluir eso", "Los residuos siguen una curva, así que parte del error viene de la forma del modelo", VALIDA], 1,
    "Entre 1000 y 2000 metros la recta estima precios mayores que los reales en la mayoría de las viviendas. Un error debido al azar no tendría ese orden.", (e, d, c) => c.includes("45.4"));
  revision("prediccion", { metros: 500, n: 50, ver: "muestra", semilla: 9 },
    "El intervalo de confianza va de 11.4 a 12.9. El informe concluye que una vivienda a 500 metros del metro se venderá a un precio entre esos dos valores.",
    ["Para una sola vivienda se usa el intervalo de predicción, que es más ancho", VALIDA, "El intervalo de confianza solo se puede calcular con las 414 viviendas"], 0,
    "El intervalo de confianza se refiere al promedio de las viviendas que están a esa distancia. El precio de una sola podría estar entre 6.6 y 17.7.", (e, d, c) => c.includes("11.4") && c.includes("17.7"));
  revision("pendiente-muestras", { total: 1 },
    "En una muestra de 50 viviendas, el valor p de la pendiente es menor que 0.001. El informe concluye que la distancia permite predecir con exactitud el precio de una vivienda.",
    [VALIDA, "Con 50 viviendas no se puede calcular un valor p", "El valor p indica que hay una relación, no cuánto se acercan los precios a la recta"], 2,
    "Los puntos siguen lejos de la recta. Qué tan cerca están se evalúa con <i>R</i>² o con el tamaño de los residuos.", (e, d) => d.ultima.p < 0.001);
  revision("valores-influyentes", { x: 19, y: 30, casos: 20, semilla: 4 },
    "Un caso tiene una distancia de Cook mayor que 1. Se elimina de la base y se reporta solo la pendiente sin él, porque así el modelo se ajusta mejor.",
    ["La distancia de Cook debe ser mayor que 5 para eliminar un caso", "Falta revisar por qué es distinto y mostrar el resultado con él", VALIDA], 1,
    "La distancia de Cook indica qué caso revisar. Un error de registro se corrige, y un dato real se conserva o se informa su exclusión, porque quitarlo sin decirlo oculta información.", (e, d) => d.cook > 1);
  revision("variables-control", { tercera: "consecuencia", controla: true, fuerza: 0.8 },
    "Al agregar el conocimiento de los resultados, el <i>R</i>² ajustado sube y la pendiente de la educación queda cerca de 0. El informe concluye que la educación casi no se relaciona con la participación.",
    [VALIDA, "El <i>R</i>² ajustado debía bajar", "Se controló por una consecuencia de las dos variables"], 2,
    "El valor real es 0.32. El <i>R</i>² ajustado indica qué tan bien se predice la participación, no qué variables hacen falta para interpretar una pendiente.", (e, d) => d.r2[1] > d.r2[0] && d.dentro.pendiente < 0.12);

  revision("multicolinealidad", { r: 0.9, n: 60, semilla: 8 },
    "Ningún coeficiente es significativo al 5\u00a0%. El informe concluye que ni las horas de estudio ni las de clase se relacionan con el puntaje.",
    ["Las dos comparten información y el modelo no separa sus efectos", "Un coeficiente que no es significativo demuestra que el efecto es 0", VALIDA], 0,
    "Juntas explican una parte importante del puntaje. Con un VIF de 5.3, los intervalos de cada una son demasiado amplios para distinguir sus efectos.", (e, d) => d.p1 > 0.05 && d.p2 > 0.05 && d.f < 0.001 && d.vif.toFixed(1) === "5.3");
  revision("variables-categoricas", { modelo: "control", ref: "0" },
    "Los coeficientes son \u22121.59 para 15 a 30 años y \u22121.76 para 30 a 45, y los dos son significativos. El informe concluye que las viviendas de 30 a 45 años son más baratas que las de 15 a 30.",
    ["Un coeficiente negativo indica que el modelo estima precios negativos", "Cada coeficiente se compara con la referencia, no con el otro grupo", VALIDA], 1,
    "La diferencia entre esos dos grupos es de 0.17, con un valor p de 0.66. Que dos coeficientes sean significativos no indica que difieran entre sí.", (e, d, c) => c.includes("\u22121.59") && c.includes("\u22121.76"));
  revision("grafico-coeficientes", { dist: "m", tiendas: "una" },
    "El coeficiente de la distancia es \u22120.0016 y el de 30 a 45 años de antigüedad es \u22121.76. El informe concluye que la antigüedad se relaciona con el precio mucho más que la distancia.",
    [VALIDA, "La distancia no es significativa, porque su coeficiente está cerca de 0", "Un metro más y otro grupo de antigüedad no son cambios equivalentes"], 2,
    "Con la distancia por kilómetro, el coeficiente es \u22121.57, casi el mismo que el de 15 a 30 años. Sin igualar las unidades solo se pueden comparar la dirección de cada relación y su precisión.", (e, d, c) => c.includes("\u22120.0016") && d.filas[3].v.toFixed(2) === "-1.76");
  revision("interaccion", { datos: "libro", modelo: "interaccion", ref: 0 },
    "En el modelo con interacción, el coeficiente de la zona urbana es 0.31. El informe concluye que, con el mismo ingreso, las personas de zonas urbanas están 0.31 puntos más satisfechas que las de zonas rurales.",
    [VALIDA, "Ese coeficiente es la diferencia cuando el ingreso es 0", "El 0.31 es la pendiente del ingreso en la zona urbana"], 1,
    "Con 3000 soles la diferencia es de 1.75 puntos a favor de la zona rural. Además, ninguna persona de la base tiene un ingreso cercano a 0.", (e, d) => Math.abs(d.brecha - 0.31) < 0.005 && Math.abs(d.en("interaccion", 3) + 1.75) < 0.006);
  revision("regresion-polinomica", { grado: 9 },
    "Con 30 personas, el modelo de grado 9 tiene un <i>R</i>² mayor que el de grado 2. El informe lo recomienda para estimar la satisfacción de otras personas.",
    [VALIDA, "El <i>R</i>² de la muestra aumenta con cada término y no indica cómo estima el modelo casos nuevos", "Un modelo de grado 9 no se puede ajustar con 30 personas"], 1,
    "Con casos nuevos, el error del modelo de grado 9 es mayor que el del grado 2. Los modelos se comparan con datos que no se usaron en el ajuste.", (e, d) => d.fuera[9] > d.fuera[2]);
  revision("regresion-poisson", { ver: "varianza", varia: 4 },
    "Con 150 personas, un informe ajusta un modelo de Poisson. La razón de tasas es 1.32 y el informe da un intervalo de 95\u00a0% de 1.28 a 1.37. No dice cuánto vale la varianza de los conteos.",
    [VALIDA, "Con 150 personas no se puede ajustar un modelo de Poisson", "La varianza es mayor que la media y el intervalo es demasiado corto"], 2,
    "La varianza es 3.9 veces la media. Con ese dato, el intervalo va de 1.23 a 1.42. También se puede usar una regresión binomial negativa.", (e, d) => d.razon.toFixed(2) === "1.32" && d.icPoisson.map((v) => v.toFixed(2)).join() === "1.28,1.37" && d.icAjustado.map((v) => v.toFixed(2)).join() === "1.23,1.42" && d.f.dispersion.toFixed(1) === "3.9");
  revision("regresion-logistica", {},
    "La razón de odds del interés en la política es 1.98. El informe afirma que, por cada punto más de interés, la probabilidad de votar es casi el doble.",
    ["Se duplican las odds, no la probabilidad", VALIDA, "La razón de odds debía ser menor que 1"], 0,
    "Al pasar de 5 a 6, la probabilidad sube de 49\u00a0% a 66\u00a0%, que no es el doble. La razón de odds y el cociente de probabilidades solo se parecen cuando el evento es poco frecuente.", (e, d) => Math.abs(d.or - 1.98) < 0.005 && Math.round(100 * d.p0) === 49 && Math.round(100 * d.p1) === 66);
  revision("observaciones-agrupadas", {},
    "Un estudio evaluó a 240 estudiantes de ocho colegios con tutoría y a 240 de ocho colegios sin ella. Con un modelo lineal, el intervalo de la diferencia no incluye el 0, y el informe concluye que el puntaje es mayor en los colegios con tutoría.",
    [VALIDA, "Hacen falta más estudiantes en cada colegio", "El modelo trata como independientes a estudiantes del mismo colegio"], 2,
    "Con el modelo multinivel, el intervalo incluye el 0. La diferencia puede deberse a qué colegios entraron en la muestra.", (e, d) => e.k * e.m === 240 && d.lineal.bajo > 0 && d.multinivel.bajo < 0);

  // Orientación para cada respuesta equivocada: dice en qué falla, sin dar la correcta. Sigue el orden de las alternativas, con null en la correcta.
  const pistas = (id, pregunta, conclusion) => { const [a, ...resto] = R[id]; a.pistas = pregunta; resto[resto.length - 1].pistas = conclusion; };
  pistas("muestreo",
    ["Los vecinos se parecen entre sí y el error es mayor que con otros métodos, pero las manzanas se eligen al azar en todo el distrito.", "El método recorre la lista de todos los barrios, así que ninguno queda fuera.", null],
    ["Una muestra más grande en el mismo lugar mantiene el mismo sesgo.", null, "El apoyo no es igual en todos los barrios, y el del barrio F es de los más altos."]);
  pistas("operaciones-vectores",
    [null, "mean() recibe los valores TRUE y FALSE, no los números del vector.", "Para contar los casos que cumplen la condición se usa sum(). En el gráfico se pueden comparar los dos resultados."],
    ["El gráfico muestra qué valor del segundo vector se usa en cada posición.", null, "El resultado tiene seis elementos, y los cuatro últimos también provienen de una multiplicación."]);
  pistas("seleccion-vectores",
    [null, "El gráfico muestra el resultado de la condición debajo del vector: un valor por elemento.", "Para contar se usa sum(). La condición sola da un valor por elemento."],
    ["Entre los tres elementos del resultado hay uno que no es un número.", null, "El operador > no incluye el valor con el que se compara. Además, ningún elemento es 5."]);
  pistas("union-tablas",
    [null, "inner_join() conserva a quienes tienen pareja en la otra tabla. Aquí interesan los demás.", "full_join() conserva todas las filas. Hace falta una función que deje solo las que no tienen pareja."],
    ["Al comparar la primera tabla con el resultado, falta una persona.", null, "Ate aparece dos veces porque viven ahí dos personas distintas, como indica la columna persona."]);
  pistas("verbos-dplyr",
    ["Eso ocurriría sin <code>group_by()</code>, porque toda la tabla sería un solo grupo.", "<code>summarise()</code> no conserva las filas originales. Las reemplaza por el resumen de cada grupo.", null],
    [null, "<code>arrange()</code> solo cambia el orden de las filas. La media es la misma antes y después.", "En la tabla inicial hay más países africanos que después de <code>filter()</code>."]);
  pistas("tipos-variables",
    ["La medida que indica el distrito más frecuente es la moda.", "Con los otros códigos, la misma media queda entre distritos distintos.", null],
    [null, "La media describe al grupo, y no tiene que coincidir con el valor de alguna persona.", "Una variable es categórica si sus valores son nombres de grupos. Aquí son cantidades."]);
  pistas("medicion",
    ["Para eso, la pregunta tendría que incluir el otro trabajo. En el gráfico inferior, el promedio se estabiliza por debajo del ingreso real.", null, "Cada respuesta varía, pero todas se concentran alrededor de un mismo valor."],
    [null, "Que las respuestas coincidan entre sí no garantiza que coincidan con el ingreso real.", "El promedio casi no cambia desde las primeras respuestas, como muestra el gráfico inferior."]);
  pistas("no-respuesta",
    ["Se puede comprobar con las dos tasas de respuesta en 30\u00a0% y los ponderadores activados.", null, "Se puede comprobar con las dos tasas de respuesta en 30\u00a0%, al comparar la estimación con ponderadores y sin ellos."],
    ["Se pueden analizar. La tasa de respuesta no indica por sí sola cuánto error hay.", "Si quienes no responden opinan distinto dentro de cada nivel educativo, la estimación ponderada sigue lejos del valor de la población.", null]);
  pistas("asignacion-azar",
    [null, "La variación por azar se reduce, pero la parte de la diferencia que corresponde a la lectura se mantiene.", "Los mil estudios se reparten alrededor de un valor mayor que el efecto real."],
    ["La conclusión se refiere a todos los colegios del país, y el estudio se hizo en uno.", null, "Con inscripción voluntaria aparecería la influencia de la lectura."]);
  pistas("datos-faltantes",
    ["La media de quienes respondieron ya es menor que la real, y agregar ese mismo valor no aporta información sobre los ingresos que faltan.", "Para que se alejara más, los valores agregados tendrían que ser menores que la media de quienes respondieron.", null],
    ["El resultado sería la misma media, 2118 soles, con una desviación estándar menor.", null, "El gráfico muestra con círculos vacíos cuánto ganan las personas que no respondieron."]);
  pistas("capas-ggplot",
    ["labs() solo modifica los textos del gráfico.", "De esa forma todos los puntos quedan del mismo color.", null],
    ["De 1000 a 10\u00a0000 dólares hay 9000 de diferencia. Conviene hacer la misma resta entre 3000 y 30\u00a0000.", null, "La escala modifica la posición de los puntos en el gráfico. Los datos de los países son los mismos."]);
  pistas("barras-dos-variables",
    [null, "Las barras agrupadas comparan cantidades, y los tres niveles no tienen el mismo total de países.", "En las barras apiladas la altura depende del total de países de cada nivel."],
    ["Las barras agrupadas muestran cuántos países africanos hay en cada nivel, algo que las de proporción no indican.", "Los niveles sí se pueden comparar por su composición. Lo que importa es qué mide el eje vertical.", null]);
  pistas("eleccion-grafico",
    ["El diagrama de caja muestra que la mediana de África es la más baja.", "Todos los valores están entre 39 y 83 años. Para llegar a 2850 hay que combinar los de muchos países.", null],
    [null, "Los datos son de un solo año, y el crecimiento de una economía ocurre a lo largo del tiempo.", "La esperanza de vida se mide en años y es numérica."]);
  pistas("centro-dispersion",
    [null, "La mediana solo cambia si otra persona pasa a ocupar el centro.", "Una de las dos se calcula con todos los montos y la otra depende solo del orden."],
    ["La media se puede comparar con el ingreso de cada persona del gráfico. ¿Cuántas ganan 2571 soles o más?", "La media se calcula con los ingresos. La desviación estándar se obtiene después, a partir de la media.", null]);
  pistas("division-n-1",
    [null, "El gráfico compara el promedio de las varianzas divididas entre <i>n</i> con la de la población.", "La media de la muestra es el punto más cercano a sus propios datos, y desde ahí se miden las distancias."],
    [null, "El gráfico muestra el promedio de 20\u00a0000 muestras con cada división.", "Al dividir entre <i>n</i>, la varianza de esta muestra sería 27.9, todavía más lejos de 100."]);
  pistas("percentiles",
    ["El percentil no cuenta respuestas correctas. Indica qué parte de la promoción obtuvo un puntaje menor.", "El percentil y el puntaje son dos números distintos, como muestran las dos primeras cifras.", null],
    ["El dato más bajo está cerca de los demás. El que se aleja está en el otro extremo.", "Casi todos los puntos están concentrados en una parte reducida del rango.", null]);
  pistas("desigualdad",
    ["Se puede comprobar con los hogares en 300, 300, 300, 300 y 1800, la mitad del grupo A, que tienen el mismo coeficiente.", "Se puede comprobar con los hogares en 300, 300, 300, 300 y 1800, la mitad del grupo A, que tienen el mismo coeficiente.", null],
    [null, "La curva del grupo A tiene el mismo coeficiente y otra forma.", "El coeficiente se puede calcular para cualquier grupo de hogares. Lo que distingue a estos dos es la forma de sus curvas."]);
  pistas("forma-distribucion",
    ["La distribución exponencial también tiene asimetría positiva, y en ella la media supera a la mediana.", "La asimetría no es una razón entre la media y la mediana. Resume en qué lado están los casos más alejados.", null],
    ["Los datos son de un solo año, así que no muestran un cambio en el tiempo.", "La mediana es mayor que la media, y la mitad de los países la supera.", null]);
  pistas("histograma",
    ["Los cuartiles son los mismos con cualquier ancho de los intervalos.", "La caja usa los cuartiles de los datos. Las barras, en cambio, cuentan los casos de cada intervalo.", null],
    [null, "El histograma sí permite ver la forma, pero esta depende del ancho elegido.", "Con un ancho de 5 años, la forma es distinta."]);
  pistas("graficos-escalas",
    ["Esa es la proporción entre los valores. Las barras, en cambio, se miden desde el inicio del eje.", "Al restar 50 a cada valor, quedan 30.7 y 4.8 años.", null],
    ["Los dos valores aparecen sobre las barras, y su división no da 40.", null, "El orden facilita la lectura, pero no modifica la altura de las barras."]);
  pistas("tablas-contingencia",
    ["Ese porcentaje se calcularía entre las personas menores de 40 años, y la frase se refiere a quienes usan bicicleta.", "Ese porcentaje se calcularía entre todas las personas encuestadas, y la frase se refiere a quienes usan bicicleta.", null],
    [null, "Ese sería el porcentaje del total, que responde a otra pregunta. La frase se refiere solo a los países de África.", "La clave es qué celdas suman 100\u00a0% y si corresponden al grupo que nombra la frase."]);
  pistas("cambio-porcentual",
    ["Un aumento de 10\u00a0% sobre 20\u00a0% daría 22\u00a0%.", null, "La resta entre los dos porcentajes es 10. El 50 aparece al dividir esa diferencia entre el valor inicial."],
    ["El 2\u00a0% de 4 es 0.08, muy poco para explicar el cambio.", "El aumento se calcula al dividir la diferencia entre el valor inicial, y eso es posible con cualquier porcentaje mayor que 0.", null]);
  pistas("grupos-personas",
    ["Eso describe a los distritos. Al mostrar a las personas, la relación dentro de cada uno puede ser otra.", "Ocurre con los valores iniciales, pero los promedios serían los mismos con otra pendiente dentro de cada distrito.", null],
    ["Al mostrar a las personas, la recta de cada distrito tiene otra dirección.", "Cada punto representa a un distrito, y eso no cambia con el tamaño de la pendiente.", null]);
  pistas("correlacion",
    ["Para eso, los casos tendrían que subir a lo largo de una recta. En una U, la mitad desciende.", null, "Para eso, los casos tendrían que bajar a lo largo de una recta. En una U, la mitad asciende."],
    ["Al quitar el caso atípico se puede ver cuánto vale la correlación entre los demás.", null, "Una correlación de 0.62 suele considerarse alta en ciencias sociales. Lo que conviene revisar es de qué casos proviene."]);
  pistas("grandes-numeros",
    ["Esa idea supone que el dado compensa los resultados anteriores, y cada lanzamiento es independiente.", null, "Esa idea supone que la racha continúa, y cada lanzamiento es independiente."],
    [null, "Con un dado justo, cada una de las seis caras tiene la misma probabilidad: 1 de 6.", "Al repetir los 10 lanzamientos con el dado justo, el porcentaje cambia mucho de una vez a otra."]);
  pistas("probabilidad-condicional",
    ["Ese porcentaje se calcula entre los hogares en pobreza extrema, y la pregunta se refiere a los hogares identificados.", "Esa es la parte de los hogares en pobreza extrema que no identifica, y responde a otra pregunta.", null],
    ["Al agrupar los hogares por resultado se ve qué parte de los identificados está en pobreza extrema.", null, "Eso no sería suficiente, porque los demás hogares también pueden ser identificados por error."]);
  pistas("distribuciones",
    [null, "Esa distribución cuenta eventos en un periodo o un lugar, sin un número fijo de intentos.", "Esa distribución describe el tiempo hasta un evento, no un conteo."],
    ["Puede tenerla, porque la media y la desviación estándar son independientes.", "El área sombreada incluye valores que un tiempo de espera no puede tomar.", null]);
  pistas("normal",
    ["Es el porcentaje que queda a menos de una desviación estándar.", null, "Las colas de la curva no terminan, así que siempre hay una parte más lejos."],
    ["La diferencia con la media es de 10 puntos en una prueba y de 20 en la otra, y la dispersión también es distinta.", null, "En esta prueba, 70 está a media desviación estándar de la media. En la otra está a dos."]);
  pistas("funciones-probabilidad",
    [null, "En una variable continua, la probabilidad de un valor exacto es 0.", "La función que da ese porcentaje es pnorm(). Para 175 cm el resultado es 0.5, no 0.040."],
    ["En el gráfico, el área de 25\u00a0% queda a la izquierda de 168.26 cm.", null, "El resultado está en centímetros. La probabilidad es el valor que recibe la función."]);
  pistas("valor-z",
    ["Un valor z de 1 indica una desviación estándar por encima de la media.", null, "Con una nota igual a la media, el valor z es el mismo con cualquier desviación estándar."],
    ["Los valores z ubican las dos notas en una misma escala.", "El valor z permite compararlas porque las ubica en una misma escala.", null]);
  pistas("limite-central",
    [null, "El error estándar se divide entre la raíz de <i>n</i>, no entre <i>n</i>.", "Con más casos, las medias varían menos de una muestra a otra."],
    ["El gráfico superior muestra la población y el inferior, las medias. Sus formas son distintas.", "Aumentar el tamaño de la muestra no modifica la forma de la población.", null]);
  pistas("intervalos-confianza",
    [null, "Un intervalo más angosto deja fuera más valores, y contendría la proporción de la población con menos frecuencia.", "El nivel de confianza interviene en el cálculo del margen de error, que aparece entre las cifras."],
    [null, "Lo que importa es si 50\u00a0% está entre los dos límites. La distancia al centro no lo descarta.", "El intervalo se refiere a la proporción de la población. Cada persona apoya la propuesta o no la apoya."]);
  pistas("valor-p",
    ["El valor p se calcula suponiendo que H\u2080 es cierta, de modo que no puede medir su probabilidad.", "El cálculo no se refiere a estudios futuros, sino a los resultados que se obtendrían si H\u2080 fuera cierta.", null],
    ["H\u2080 se rechaza cuando el valor p es bajo. Un valor alto indica que los datos son compatibles con ella.", null, "Un resultado de 55\u00a0% también es compatible con otros porcentajes, como 52 o 58\u00a0%. No permite afirmar que sea exactamente uno de ellos."]);
  pistas("distribucion-t",
    ["En el gráfico, el intervalo que usa z es más corto que el que usa t.", null, "Eso ocurriría si se conociera la desviación estándar de la población, y aquí se estimó con 5 personas."],
    ["Se puede calcular con el valor t de 7 grados de libertad. El problema está en el 1.96.", "Se puede calcular, con el valor t de 7 grados de libertad. Busca el error en el 1.96.", null]);
  pistas("intervalo-proporcion",
    [null, "Ese es el intervalo de Wilson. El de la normal depende del error estándar, que aquí es 0.", "El error estándar depende de la proporción, y con ninguna persona es 0."],
    ["El límite inferior es menor que 0\u00a0%, algo imposible en una proporción.", null, "El valor crítico no es el problema, porque para una proporción se usa la normal. Lo que llama la atención es el límite inferior."]);
  pistas("revision-repetida",
    ["Sería 5\u00a0% con una sola prueba al final. En el gráfico, la barra de las revisiones es mayor.", "Sería 5\u00a0% con una sola prueba. En el gráfico, la barra de las revisiones cada 20 participantes es mayor.", null],
    ["La cifra del error tipo I indica la probabilidad cuando se revisa cada 50 participantes.", null, "El número de participantes no es la causa. Con 500 y varias revisiones, la probabilidad también supera 5\u00a0%."]);
  pistas("intervalo-prueba",
    ["El valor 1.80 está entre 1.73 y 2.01, y un valor dentro del intervalo no se rechaza.", "El valor 2.00 está dentro del intervalo, aunque cerca de su límite.", null],
    ["El valor p indica qué tan compatible es la muestra con H\u2080. El tamaño se aprecia al comparar 1.87 con 2.00 en la escala de 1 a 4.", "El límite superior del intervalo es menor que 2.", null]);
  pistas("tipos-error",
    [null, "Con un \u03b1 menor, la línea del valor crítico se aleja y una parte mayor de la otra curva queda detrás.", "Los dos errores comparten la línea del valor crítico. Al moverla cambian ambos, en sentidos opuestos."],
    [null, "Un \u03b1 menor exigiría todavía más evidencia.", "El poder indica con qué frecuencia lo detectaría un estudio como este si el apoyo fuera de 65\u00a0%."]);
  pistas("tamano-muestra",
    [null, "Se puede comprobar al elegir 34 millones de personas en la población y comparar el resultado con 1014.", "Con 20\u00a0000 habitantes se encuesta a cerca del 5\u00a0%. El 5\u00a0% de 34 millones sería más de un millón y medio de personas."],
    ["El margen de 3 puntos corresponde a las 1068 personas de toda la encuesta.", null, "Un margen de 3 puntos es habitual en las encuestas nacionales. Lo que importa es a cuántas personas se refiere cada resultado."]);
  pistas("normalidad",
    [null, "Con la población asimétrica, el porcentaje de rechazos es distinto con 10 y con 100 casos.", "La forma de la población es la misma, pero con más casos la prueba tiene más información."],
    ["El valor p indica que la población no es normal. El gráfico inferior muestra con qué frecuencia el intervalo incluye la media.", "Se puede calcular con 200 casos. Con tantos, la prueba detecta desviaciones muy pequeñas.", null]);
  pistas("comparar-medias",
    ["<i>t</i> es la diferencia dividida entre el error estándar, que depende de la dispersión.", null, "La diferencia es la misma, pero cambia el error estándar entre el que se divide."],
    ["Un valor p mayor indicaría menos evidencia de una diferencia.", "El valor p no mide el tamaño de la diferencia, que en este caso se expresa en horas.", null]);
  pistas("comparar-proporciones",
    [null, "Un aumento de 10\u00a0% sobre 40 daría 44, no 50.", "25\u00a0% es cuánto crece 40 para llegar a 50, no la resta entre los dos porcentajes."],
    [null, "La diferencia tiene su propio intervalo, que aparece en la parte inferior del gráfico.", "El cálculo admite muestras de igual o distinto tamaño."]);
  pistas("efecto-estudios",
    [null, "Eso ocurre con el promedio de todos los estudios. Los significativos son solo una parte de ellos.", "Al mostrar solo los estudios significativos, las dos líneas verticales quedan separadas."],
    ["El promedio de los estudios significativos no coincide con la diferencia real.", null, "Con 20 personas también se puede hacer la prueba t. El problema es qué diferencias llegan a ser significativas."]);
  pistas("regresion-media",
    ["Eso ocurre cuando se eligen los puntajes más altos.", "Se mantendría si cada estudiante repitiera su puntaje, es decir, con una correlación de 1.", null],
    ["100 estudiantes son suficientes para comparar promedios. Lo que importa es cómo fueron elegidos.", null, "El efecto real del programa aparece en los controles y no coincide con el cambio del promedio."]);
  pistas("varianzas",
    ["Con 25 personas en cada grupo y desviaciones de 6 y 18, el error tipo I sigue cerca de 5\u00a0%.", "En ese caso la varianza combinada resulta demasiado grande, y H\u2080 se rechaza menos de lo debido.", null],
    [null, "Las dos pruebas t admiten grupos de distinto tamaño. El problema está en las desviaciones estándar.", "El grupo pequeño tiene una desviación estándar mucho mayor, y la prueba de Welch considera esa diferencia."]);
  pistas("muestras-relacionadas",
    [null, "Las medias de antes y de después son las mismas en los dos análisis.", "Uno de los dos no cambia, porque las medias de antes y de después son las mismas."],
    [null, "Son los mismos estudiantes en dos momentos, así que las muestras están relacionadas.", "Un valor p tan bajo indica que el azar explica mal el cambio. Entre las dos pruebas, sin embargo, pudieron cambiar otras cosas además del programa."]);
  pistas("anova",
    ["F divide la variación entre los grupos por la variación dentro de ellos. Aquí aumenta la segunda.", null, "F usa en su cálculo la variación dentro de los grupos."],
    [null, "Si un solo sector tiene otra media, ya es falso que todas sean iguales, y el valor p puede ser bajo.", "El ANOVA se usa con tres grupos o más."]);
  pistas("comparaciones-multiples",
    ["Ese es el riesgo de una sola comparación, y aquí se hacen 10.", null, "Sumar 5\u00a0% por cada par supone que los errores nunca coinciden en un mismo estudio."],
    ["Con un ajuste por comparaciones múltiples, ese par podría dejar de ser significativo.", null, "Un ANOVA significativo indica que al menos una media difiere, no que todas difieran."]);
  pistas("rangos",
    ["La diferencia aumenta, pero el estadístico t la divide entre el error estándar, que también aumenta.", "La prueba t usa todos los valores, y uno solo puede cambiar la media y la dispersión.", null],
    ["Las 14 horas son una diferencia de medias, y esta prueba compara posiciones.", null, "El valor p de Mann-Whitney aparece en las cifras y es menor que 0.05."]);
  pistas("prueba-fisher",
    ["Faltan los repartos menos probables. En el gráfico, el valor p suma todas las barras con color.", "Los conteos esperados ayudan a elegir la prueba, pero no intervienen en este valor p.", null],
    ["Es al revés. La hipótesis nula se rechaza cuando el valor p es menor que el nivel de significancia.", null, "La prueba exacta da otro valor p, y el menor conteo esperado no llega a 5."]);
  pistas("chi-cuadrado",
    ["Los porcentajes son iguales, pero la diferencia en número de personas entre lo observado y lo esperado se duplica.", null, "Con más personas hay más evidencia, no menos."],
    ["Un valor p bajo sí indica una relación. Falta determinar de qué tipo.", null, "Otra característica de las personas puede influir en su educación y en su empleo."]);
  pistas("bootstrap",
    [null, "Los puntos señalados son la misma persona, no otra con la misma estatura.", "Ocurre con muestras de cualquier tamaño, también con 350 personas."],
    ["Cada remuestra se obtiene de las mismas 12 personas.", null, "Sin reemplazo, todas las remuestras tendrían a las mismas 12 personas y la misma media."]);
  pistas("permutacion",
    ["Un valor p de 0 indicaría que ninguna permutación iguala lo observado. Aquí ocurre lo contrario.", "La mitad de las permutaciones da una diferencia positiva, pero se cuentan las de los dos lados.", null],
    [null, "Que ninguna aparezca en 100 no significa que no exista. Hay muchas más permutaciones posibles.", "Al agregar 1000 permutaciones, el conteo puede dejar de ser 0."]);
  pistas("determinacion",
    ["Con la opción \"Más variables\" se ve cómo cambia <i>R</i>² al aumentar su cantidad.", "Con la opción \"Más variables\" se puede comparar <i>R</i>² con 0 y con 20 variables.", null],
    ["En el gráfico hay dos curvas: una sube y la otra no.", null, "Se pueden comparar si explican los mismos datos, con una medida que considere cuántas variables tiene cada uno."]);
  pistas("recta-regresion",
    ["El criterio usa las distancias de todos los puntos a la recta, no cuántos toca.", "Muchas rectas dejan la mitad de los puntos a cada lado, y casi todas tienen residuos grandes.", null],
    ["La recta es la correcta para estos datos. El problema es la distancia en la que se usa.", "Un precio no puede ser negativo. En el eje horizontal se ve hasta dónde llegan los datos.", null]);
  pistas("correlacion-pendiente",
    [null, "La pendiente es el cambio del precio por cada unidad de distancia. Un kilómetro es más distancia que un metro.", "La recta no se mueve, pero la pendiente se expresa por cada unidad de distancia."],
    ["Las viviendas y la recta son las mismas. Solo cambió la unidad.", null, "El intercepto es el precio esperado a distancia 0, y no indica qué tan cerca están los puntos de la recta."]);
  pistas("plano-regresion",
    [null, "Los dos modelos usan las mismas viviendas.", "La distancia está en kilómetros en los dos modelos."],
    [null, "Ese coeficiente interviene cuando cambia el número de tiendas, y aquí es el mismo.", "La pendiente de la línea es la misma con cualquier número de tiendas."]);
  pistas("residuos",
    ["Un valor p bajo da evidencia de que la pendiente es distinta de 0. Los residuos muestran si la forma es la adecuada.", null, "Con muchos casos, el valor p puede ser casi 0 aunque los residuos sean grandes."],
    ["No existe un <i>R</i>² mínimo que lo garantice. Eso se evalúa con el gráfico de residuos.", null, "Si se debieran solo al azar, los residuos no seguirían un patrón."]);
  pistas("prediccion",
    ["El ancho de cada intervalo cambia de forma distinta al pasar de 50 a 200 viviendas.", "Una muestra más grande no hace que las viviendas se parezcan más entre sí.", null],
    [null, "De las viviendas nuevas, pocas tienen un precio dentro de la franja oscura.", "Se calcula con cualquier muestra. Lo que importa es a qué se refiere cada uno de los dos intervalos."]);
  pistas("pendiente-muestras",
    [null, "La desviación estándar de las pendientes no es la misma con 50 que con 200 viviendas.", "En el gráfico inferior, los puntos se separan menos con 200 viviendas que con 50."],
    ["Una predicción exacta requeriría que los puntos estuvieran sobre la recta.", "Se puede calcular desde tres viviendas, aunque con pocas el intervalo es muy amplio.", null]);
  pistas("valores-influyentes",
    [null, "Eso puede ocurrir si el caso se aleja de la recta que siguen los demás.", "La recta se puede calcular con el caso o sin él. Lo que importa es cuánto difieren las dos pendientes."],
    ["No hay un valor que obligue a eliminar un caso. Los límites de 0.5 y 1 indican cuáles revisar.", null, "Un mejor ajuste no justifica quitar un dato. A quien lee el resultado le faltaría saber que ese caso existe."]);
  pistas("variables-control",
    [null, "La educación influye en el interés, y el interés, en la participación. Controlarlo quita una parte de la relación.", "Es una consecuencia de las otras dos. Controlarlo altera la relación que se quiere medir."],
    ["La pendiente que se obtiene se aleja del valor real.", "El <i>R</i>² ajustado puede subir aunque la pendiente quede mal estimada.", null]);
  pistas("multicolinealidad",
    ["El VIF no compara los efectos. Depende de cuánto se relaciona la variable con las demás explicativas.", "Eso lo mide el <i>R</i>², que se calcula con el resultado. El VIF solo usa las variables explicativas.", null],
    [null, "Un valor p alto indica que los datos no bastan para descartar el 0. No demuestra que el efecto sea 0.", "Los dos valores p son altos, pero <i>R</i>² y el intervalo de la suma indican que las variables sí explican el puntaje."]);
  pistas("variables-categoricas",
    [null, "El precio medio de ese grupo se obtiene al sumar el coeficiente al de la referencia.", "La comparación es con una sola categoría, la que se eligió como referencia."],
    ["Es una diferencia: el precio esperado de esos grupos es menor que el de la referencia, pero sigue siendo positivo.", null, "Con la referencia en 15 a 30 años, el coeficiente de las viviendas de 30 a 45 compara esos dos grupos."]);
  pistas("grafico-coeficientes",
    [null, "El valor p depende del valor t, que no cambia con la unidad.", "El coeficiente indica el cambio por cada unidad, y un metro es mucho menos que un kilómetro."],
    ["Con la distancia por kilómetro, los dos coeficientes son parecidos.", "El intervalo de la distancia no incluye el 0, aunque en el gráfico quede muy cerca.", null]);
  pistas("interaccion",
    ["Para eso hace falta incluir la interacción entre el ingreso y la zona.", "Sería el resultado de un modelo que no incluye la zona.", null],
    ["La diferencia entre las zonas cambia con el ingreso y no se mantiene en 0.31.", null, "La pendiente urbana se obtiene al sumar el coeficiente del ingreso y el de la interacción: 0.40."]);
  pistas("regresion-polinomica",
    [null, "En el gráfico inferior, las líneas de la muestra y de los casos nuevos siguen direcciones distintas.", "Un término más nunca aumenta el error en la muestra, como indica la línea azul."],
    ["El modelo de grado 9 tiene un error distinto en los casos nuevos.", null, "Se puede ajustar mientras haya más personas que coeficientes, y un modelo de grado 9 tiene 10."]);
  pistas("regresion-poisson",
    ["El aumento de 4 a 5 años no es igual al de 8 a 9.", null, "1.29 es un número por el que se multiplica, no una cantidad que se suma."],
    ["El número de personas es suficiente. Falta saber cuánto vale la varianza en relación con la media.", "El número de personas es suficiente. Falta saber cuánto vale la varianza en relación con la media.", null]);
  pistas("regresion-logistica",
    ["El aumento desde un interés de 5 no es igual al que se obtiene desde 9.", null, "Con un interés inicial de 9, el aumento de la probabilidad es pequeño."],
    [null, "La probabilidad con un interés de 6 no es el doble que con uno de 5.", "Una razón de odds mayor que 1 indica que las odds aumentan con el interés."]);
  pistas("observaciones-agrupadas",
    ["Al pasar de 30 a 60 estudiantes por colegio, la amplitud media en mil estudios es muy parecida.", null, "Más estudiantes no reducen la precisión. La amplitud media es muy parecida con 30 y con 60."],
    ["La cantidad de estudiantes no es el problema. Lo que importa es cuántos colegios hay en cada grupo.", "La cantidad de estudiantes no es el problema. Lo que importa es cuántos colegios hay en cada grupo.", null]);
})();
