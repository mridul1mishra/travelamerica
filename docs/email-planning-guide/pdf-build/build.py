import re, sys, html
from pathlib import Path
import markdown

HERE = Path(__file__).parent
# Source: content/planning-guide/guide.txt in the site repo (pass another path as the first argument).
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parents[2] / "content" / "planning-guide" / "guide.txt"
src = SOURCE.read_text(encoding="utf-8").replace("\r\n", "\n")
VERSION = "November 30, 2026"
UTM = "utm_source=planning-guide-pdf&utm_medium=pdf&utm_campaign=planning-guide"
SITE = "https://www.travelsamericas.com"
REGISTER = f"{SITE}/register?{UTM}"

# ---- 1. Strip title block (cover replaces it), map placeholders, rules
src = re.sub(r"\A# .*?\n\n.*?\n\n", "", src, flags=re.S)
src = re.sub(r"^> \*\*Map idea:\*\*.*\n\n?", "", src, flags=re.M)
src = re.sub(r"^---\n\n?", "", src, flags=re.M)

# Python-Markdown needs a blank line before a list that follows a paragraph line
lines = src.split("\n"); out = []
is_item = lambda l: bool(re.match(r"^(\s*)([-*]|\d+\.) ", l))
for l in lines:
    if is_item(l) and out and out[-1].strip() and not is_item(out[-1]) and not out[-1].startswith(("  ", "\t")):
        out.append("")
    out.append(l)
src = "\n".join(out)

# ---- 2. Part 1 at-a-glance table -> cards
m = re.search(r"### The four cities at a glance\n\n(\|.*?\n)(?=\n|\Z)", src, flags=re.S)
rows = [r for r in m.group(1).strip().split("\n")[2:]]
cards = []
for r in rows:
    c = [x.strip() for x in r.strip("|").split("|")]
    city, best, car, walk, months, mistake = c
    cards.append(f"""<div class="card">
<div class="card-city">{html.escape(city)}</div>
<dl>
<dt>Best for</dt><dd>{html.escape(best)}</dd>
<dt>Need a car?</dt><dd>{html.escape(car)}</dd>
<dt>Walkable?</dt><dd>{html.escape(walk)}</dd>
<dt>Most comfortable</dt><dd>{html.escape(months)}</dd>
<dt>Common first-timer mistake</dt><dd>{html.escape(mistake)}</dd>
</dl></div>""")
src = src.replace(m.group(0), "<h3 class=\"glance\">The four cities at a glance</h3>\n\n<div class=\"cards\">\n" + "\n".join(cards) + "\n</div>\n")

# ---- 3. Sign-up prompt at the end of each city section
cta = f"""<div class="cta"><div class="cta-title">Planning a trip here?</div>
<p>A free Travels Americas account shows our hotel ratings with live prices, and keeps the latest version of this guide in your profile.</p>
<p class="cta-link"><a href="{REGISTER}">Create your free account at travelsamericas.com/register</a></p></div>
"""
for nxt in ["## Los Angeles", "## Orlando", "## Las Vegas", "## Part 3."]:
    src = src.replace("\n" + nxt, "\n" + cta + "\n" + nxt, 1)

# ---- 4. Part 4 rewritten for readers who may not be members
p4 = src.index("## Part 4.")
src = src[:p4] + f"""## Part 4. Get more with a free account

This guide is free to share. Pass it on to anyone planning a trip to New York, Los Angeles, Orlando or Las Vegas.

If someone forwarded it to you, a free Travels Americas account adds three things:

**Hotel ratings and live prices.** When you're signed in, every hotel page shows our ratings and live prices. That's why this guide doesn't list hotel prices: the live price on the hotel page is the one to trust.

**The right guide at the right time.** Tell us which city you're planning and your trip dates, and we'll send you the guides that fit, timed to your trip.

**The latest version of this guide.** Fares, pick-up points and rules change. The copy in your profile is kept up to date, while a downloaded PDF stays as it was on the day it was made.

<div class="cta cta-big"><div class="cta-title">Create your free account</div>
<p class="cta-link"><a href="{REGISTER}">travelsamericas.com/register</a></p>
<p>Already a member? <a href="{SITE}/signin?{UTM}">Sign in</a> and find this guide, always up to date, in <a href="{SITE}/profile?{UTM}">your profile</a>.</p></div>
"""

# ---- 5. Markdown -> HTML
body = markdown.markdown(src, extensions=["tables", "md_in_html", "sane_lists"])

# empty-header key/value tables (Quick facts)
body = body.replace("<thead>\n<tr>\n<th></th>\n<th></th>\n</tr>\n</thead>", "")
body = re.sub(r"<table>\n<tbody>", '<table class="kv">\n<tbody>', body)

# utm-tag our own links; open external links normally
def tag(mo):
    url = mo.group(1)
    if "travelsamericas.com" in url and "utm_source" not in url:
        url += ("&" if "?" in url else "?") + UTM
    return f'href="{url}"'
body = re.sub(r'href="([^"]+)"', tag, body)

# keep "Read more" heading, links and sign-up prompt together
body = re.sub(r'(<h3>8\. Read more.*?</ul>\s*<div class="cta">.*?</p></div>)', r'<div class="keep">\1</div>', body, flags=re.S)

# ids for h2s and page-break classes
toc = []
def h2(mo):
    text = re.sub("<.*?>", "", mo.group(1))
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    city = text in ("New York City", "Los Angeles", "Orlando", "Las Vegas")
    cls = "city" if city else "part"
    toc.append((slug, text, city))
    return f'<h2 id="{slug}" class="{cls}">{mo.group(1)}</h2>'
body = re.sub(r"<h2>(.*?)</h2>", h2, body)

# Part 2 heading sits on the same page as New York (avoid a near-empty page)
body = body.replace('<h2 id="part-2-city-guides" class="part">', '<h2 id="part-2-city-guides" class="part part2">')

toc_html = "".join(
    f'<li class="{"toc-city" if c else "toc-part"}"><a href="#{s}">{html.escape(t)}</a></li>'
    for s, t, c in toc)

css = (HERE / "style.css").read_text()
doc = f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>Your Travels Americas Planning Guide</title><style>{css}</style></head><body>
<section class="cover">
  <div class="brand">Travels Americas</div>
  <h1>Your Travels Americas<br>Planning Guide</h1>
  <div class="cities">New York City · Los Angeles · Orlando · Las Vegas</div>
  <div class="cover-rule"></div>
  <p class="cover-lede">Where to stay, getting from the airport, getting around, staying safe and when to go: the same eight steps for each city.</p>
  <div class="cover-foot">
    <div class="version">Updated {VERSION}</div>
    <p>Fares and rules change. For the latest version and live hotel prices, create a free account at
    <a href="{REGISTER}">travelsamericas.com/register</a></p>
    <p class="share">Free to share. Forward it to anyone planning a trip.</p>
    <p class="copy">© 2026 Travels Americas. All rights reserved.</p>
  </div>
</section>
<section class="toc"><h2 class="toc-title">Contents</h2><ul>{toc_html}</ul></section>
<main>{body}
<div class="legal"><p><strong>© 2026 Travels Americas. All rights reserved.</strong></p>
<p>You're welcome to share this guide for personal, non-commercial use, as long as it isn't changed and this notice stays on it. Please don't copy, republish or sell its content, in whole or in part, without our written permission.</p>
<p>Information was checked on {VERSION}. Fares, routes and rules change, so check the official sources linked in this guide before you travel. The latest version is at <a href="{REGISTER}">travelsamericas.com</a>.</p></div>
</main></body></html>"""
(HERE / "guide.html").write_text(doc, encoding="utf-8")
print("html ok", len(doc))
