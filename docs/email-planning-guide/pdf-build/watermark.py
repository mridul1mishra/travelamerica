"""Add a light diagonal travelsamericas.com watermark over every page except the cover.
The mark is drawn as outlines (not text) so it doesn't end up in copied or searched text."""
import sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from playwright.sync_api import sync_playwright
from pypdf import PdfReader, PdfWriter

HERE = Path(__file__).parent
TEXT, COLOR, OPACITY, ANGLE = "travelsamericas.com", "#1B2A5E", 0.045, -35

font = TTFont(HERE / "fonts" / "InterDisplay-SemiBold.ttf")
gs, cmap = font.getGlyphSet(), font.getBestCmap()
pen = SVGPathPen(gs); x = 0
for ch in TEXT:
    g = cmap[ord(ch)]
    gs[g].draw(TransformPen(pen, (1, 0, 0, -1, x, 0)))
    x += gs[g].width
upm = font["head"].unitsPerEm
path, width = pen.getCommands(), x

# Letter page = 612 x 792 pt. Scale the word to ~85% of the page diagonal span.
scale = 560 / width
svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="612pt" height="792pt" viewBox="0 0 612 792">
<g transform="translate(306 396) rotate({ANGLE}) scale({scale}) translate({-width/2} {upm*0.36})">
<path d="{path}" fill="{COLOR}" fill-opacity="{OPACITY}"/></g></svg>"""
html = f"<!doctype html><html><head><style>@page{{size:Letter;margin:0}}body{{margin:0}}</style></head><body>{svg}</body></html>"
(HERE / "wm.html").write_text(html)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    pg.goto((HERE / "wm.html").as_uri())
    pg.pdf(path=str(HERE / "wm.pdf"), format="Letter", print_background=True, prefer_css_page_size=True)
    b.close()

src = HERE / "Travels-Americas-Planning-Guide.pdf"
wm = PdfReader(HERE / "wm.pdf").pages[0]
w = PdfWriter(clone_from=PdfReader(src))
for page in w.pages[1:]:          # skip the cover
    page.merge_page(wm, over=True)
w.write(src)
print("watermarked", len(w.pages) - 1, "pages")
