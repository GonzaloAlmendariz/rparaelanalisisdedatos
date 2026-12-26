"""Genera la cubierta del libro: contraportada, lomo y portada en un solo PDF.

Uso, desde la raíz del repositorio:
    python edicion/cubierta/generar.py --opcion A --paginas 530 --salida carpeta

El lomo es (páginas / 2) x grosor de la hoja. El grosor lo confirma la imprenta.
Requiere Google Chrome o Chromium, pdftoppm y el paquete pypdf.
"""
import argparse
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

from pypdf import PdfReader, PdfWriter
from pypdf.generic import RectangleObject

AQUI = Path(__file__).resolve().parent
MM = 72 / 25.4
SANGRE, ANCHO, ALTO = 3, 170, 240

p = argparse.ArgumentParser()
p.add_argument("--opcion", choices="ABC", default="A")
p.add_argument("--paginas", type=int, default=530)
p.add_argument("--grosor", type=float, default=0.106, help="milímetros por hoja")
p.add_argument("--salida", type=Path, default=Path("."))
a = p.parse_args()

lomo = round(a.paginas / 2 * a.grosor, 1)
a.salida.mkdir(parents=True, exist_ok=True)
pdf = a.salida / f"cubierta-{a.opcion}.pdf"
chrome = os.environ.get("CHROME") or next(
    filter(None, map(shutil.which, ["google-chrome", "chromium", "chrome"])))

# El tamaño de página depende del lomo, así que se escribe en una copia del HTML
html = (AQUI / "cubierta.html").read_text(encoding="utf-8")
html = html.replace("--lomo: 28mm", f"--lomo: {lomo}mm").replace(
    "size: calc(346mm + var(--lomo)) 246mm", f"size: {346 + lomo}mm 246mm")
with tempfile.NamedTemporaryFile("w", suffix=".html", dir=AQUI, delete=False,
                                 encoding="utf-8") as f:
    f.write(html)
try:
    subprocess.run([chrome, "--headless", "--no-sandbox", "--no-pdf-header-footer",
                    "--virtual-time-budget=5000", f"--print-to-pdf={pdf}",
                    f"{Path(f.name).as_uri()}?opcion={a.opcion}"],
                   check=True, stderr=subprocess.DEVNULL)
finally:
    os.unlink(f.name)

# Marca de corte: 3 mm hacia adentro en cada lado
lector = PdfReader(pdf)
assert len(lector.pages) == 1, "La cubierta ocupa más de una página"
w = PdfWriter()
hoja = lector.pages[0]
total, alto = float(hoja.mediabox.width), float(hoja.mediabox.height)
s = SANGRE * MM
hoja.trimbox = RectangleObject((s, s, total - s, alto - s))
hoja.bleedbox = RectangleObject((0, 0, total, alto))
w.add_page(hoja)
w.add_metadata({"/Title": "R para el análisis de datos. Cubierta",
                "/Author": "Gonzalo Almendariz Villanueva"})
w.write(pdf)

# Portada sola, ya cortada, para el EPUB y la web
ppp = 254  # 10 píxeles por milímetro
x = round((SANGRE + ANCHO + lomo) * 10)
subprocess.run(["pdftoppm", "-jpeg", "-jpegopt", "quality=90", "-r", str(ppp), "-singlefile",
                "-x", str(x), "-y", "30", "-W", "1700", "-H", "2400",
                str(pdf), str(a.salida / f"portada-{a.opcion}")], check=True)
print(f"{pdf}: lomo de {lomo} mm, {total / MM:.1f} x {alto / MM:.1f} mm con sangre")
