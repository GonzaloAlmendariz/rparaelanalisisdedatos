# R para el análisis de datos

Libro de estadística aplicada a las ciencias sociales con R, en español y de acceso libre. Está dirigido a estudiantes e investigadores sin formación matemática previa.

[![Portada del libro, con Flor frente a su computadora](edicion/portada.jpg)](https://gonzaloalmendariz.github.io/rparaelanalisisdedatos/)

- [Leer en línea](https://gonzaloalmendariz.github.io/rparaelanalisisdedatos/)
- [Descargar en PDF](https://gonzaloalmendariz.github.io/rparaelanalisisdedatos/R-para-el-análisis-de-datos.pdf)
- [Descargar en EPUB](https://gonzaloalmendariz.github.io/rparaelanalisisdedatos/R-para-el-análisis-de-datos.epub)
- [Datáfora interactiva](https://gonzaloalmendariz.github.io/rparaelanalisisdedatos/datafora.html), las simulaciones que acompañan a los capítulos

## Contenido

| Capítulo | Archivo |
| --- | --- |
| 1. Fundamentos de la estadística | `fundamentos.qmd` |
| 2. Fundamentos de R | `fundamentosR.qmd` |
| 3. Integración | `integración.qmd` |
| 4. Estadística descriptiva | `statdesc.qmd` |
| 5. Probabilidad | `prob.qmd` |
| 6. Estadística inferencial | `inf.qmd` |
| 7. Comparación de grupos | `comp.qmd` |
| 8. Regresión | `regr.qmd` |
| 9. Glosario de funciones y operaciones útiles en R | `glosariofunciones.qmd` |

Los ejercicios están resueltos en `solucionario.qmd`.

## Datos

Los ejemplos del libro usan las bases de la carpeta `datos` y otras incluidas en paquetes de R.

El estudio de Flor, que recorre los capítulos 1 al 8, usa las respuestas peruanas del Latinobarómetro 2023. Esa base no se incluye en el repositorio. Se descarga de [latinobarometro.org](https://www.latinobarometro.org/data) y se guarda como `datos/latb2023.csv`.

## Generación del libro

El libro está escrito en [Quarto](https://quarto.org/). Para generarlo se necesitan R, los paquetes que carga cada capítulo, una distribución de LaTeX para el PDF y el archivo del Latinobarómetro.

```bash
quarto render              # web, PDF y EPUB
quarto render --to html    # solo la web
```

El resultado se guarda en `docs`, la carpeta que publica GitHub Pages.

| Carpeta | Contenido |
| --- | --- |
| `_extensions/datafora` | Código de las simulaciones y sus pruebas |
| `edicion` | Portada, contraportada y página de créditos |
| `estilos` | Diseño de la web, el PDF, el EPUB y las figuras |
| `images` | Ilustraciones de Flor, imágenes de las simulaciones y códigos QR |

## Cita

> Almendariz Villanueva, G. (2025). *R para el análisis de datos*. ISBN 978-612-03-0846-2. https://gonzaloalmendariz.github.io/rparaelanalisisdedatos/

## Autor

[Gonzalo Almendariz Villanueva](https://gonzaloalmendariz.github.io/ladatafora/). Ilustraciones de Rafaela Prado.

Los errores y las sugerencias se pueden enviar en [Issues](https://github.com/GonzaloAlmendariz/rparaelanalisisdedatos/issues).
