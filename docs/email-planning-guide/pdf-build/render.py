from pathlib import Path
from playwright.sync_api import sync_playwright
HERE = Path(__file__).parent
footer = """<div style="width:100%;font-family:Inter,sans-serif;font-size:7.5pt;color:#5b6478;padding:0 0.75in;display:flex;justify-content:space-between;">
<span>© 2026 Travels Americas · Planning Guide · Updated November 30, 2026 · travelsamericas.com</span>
<span><span class="pageNumber"></span></span></div>"""
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.goto((HERE / "guide.html").as_uri())
    pg.wait_for_load_state("networkidle")
    pg.pdf(path=str(HERE / "Travels-Americas-Planning-Guide.pdf"), format="Letter",
           print_background=True, prefer_css_page_size=True,
           display_header_footer=True, header_template="<div></div>", footer_template=footer,
           outline=True, tagged=True)
    b.close()
print("pdf ok")
