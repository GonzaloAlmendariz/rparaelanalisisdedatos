-- Encabezado de los capítulos en la web: el color y la ilustración que tienen
-- en la página de inicio, y el resumen de sus temas. El diseño está en tema.scss

if not quarto.doc.is_format("html") or quarto.doc.is_format("epub") then return {} end

local PAGINAS = dofile(pandoc.path.join({ quarto.project.directory, "estilos", "capitulos.lua" }))

return { {
  Meta = function(meta)
    local pagina = PAGINAS[pandoc.path.filename(quarto.doc.input_file)]
    if pagina and pagina.imagen then
      -- La dirección de la imagen va aquí y no en tema.scss, que está en otra carpeta
      quarto.doc.include_text("in-header", string.format(
        '<style>#title-block-header { --fondo: %s; } #title-block-header::after { background-image: url("%s") !important; } @media (max-width: 767.98px) { #title-block-header::after { background-image: url("%s") !important; } }</style>',
        pagina.fondo, pagina.imagen, (pagina.imagen:gsub("%.webp$", "-s.webp"))))
      meta.subtitle = pandoc.Inlines(pagina.resumen)
      return meta
    end
  end
} }
