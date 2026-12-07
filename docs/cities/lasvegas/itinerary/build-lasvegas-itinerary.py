"""Build the LA 3-Day Itinerary PDF from itinerary.md, matching the Orlando itinerary's design
(A4, Helvetica, #2563eb brand blue, blue header bar, day bars, label/value rows, tip boxes)."""
import re, sys, html
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table,
                                TableStyle, KeepTogether, PageBreak, NextPageTemplate, Flowable)

SRC, OUT = sys.argv[1], sys.argv[2]
BLUE = colors.HexColor('#2563eb'); BLUE_D = colors.HexColor('#1e40af'); NAVY = colors.HexColor('#1e3a8a')
TAG = colors.HexColor('#1d4ed8'); INK = colors.HexColor('#111827'); SLATE = colors.HexColor('#334155')
TIPBG = colors.HexColor('#eff6ff'); LINE = colors.HexColor('#bfdbfe'); LIGHT = colors.HexColor('#dbeafe')
SKY = colors.HexColor('#60a5fa'); GREY = colors.HexColor('#7d8189'); ROWALT = colors.HexColor('#f8fafc')
W, H = A4
MX = 18 * mm
TITLE = 'Las Vegas 3-Day Itinerary'
FOOTER = 'Free guide from travelsamericas.com  •  2026 edition  •  Prices and hours as of December 2026'
SITE = 'https://www.travelsamericas.com'

body = ParagraphStyle('body', fontName='Helvetica', fontSize=9.2, leading=13, textColor=INK)
bullet = ParagraphStyle('bullet', parent=body, leftIndent=10, bulletIndent=1, spaceAfter=2.5)
h1 = ParagraphStyle('h1', fontName='Helvetica-Bold', fontSize=12.5, leading=16, textColor=BLUE, spaceBefore=4, spaceAfter=3)
h3 = ParagraphStyle('h3', fontName='Helvetica-Bold', fontSize=9.4, leading=13, textColor=BLUE, spaceBefore=7, spaceAfter=2)
sub = ParagraphStyle('sub', fontName='Helvetica-Bold', fontSize=9.2, leading=13, textColor=BLUE, spaceBefore=6, spaceAfter=1)
tip = ParagraphStyle('tip', parent=body, fontName='Helvetica-Oblique', fontSize=8.8, leading=12.6, textColor=SLATE)
tipb = ParagraphStyle('tipb', parent=tip, leftIndent=9, bulletIndent=0, spaceAfter=1)
lbl = ParagraphStyle('lbl', parent=body, fontName='Helvetica-Bold')
cell = ParagraphStyle('cell', parent=body, fontSize=8.8, leading=12)
cellh = ParagraphStyle('cellh', parent=cell, fontName='Helvetica-Bold', textColor=colors.white)
cellb = ParagraphStyle('cellb', parent=cell, fontName='Helvetica-Bold')
itemt = ParagraphStyle('itemt', parent=body, fontName='Helvetica-Bold', spaceBefore=4)
itemd = ParagraphStyle('itemd', parent=body, leftIndent=10)

LINKABLE = r'(https?://[^\s<)]+|travelsamericas\.com/[^\s<),]*|(?:rtcsnv\.com|lvmonorail\.com|themobmuseum\.org|usbr\.gov/lc/hooverdam|taxi\.nv\.gov/complaints|Recreation\.gov)(?![\w/]))'

def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    t = re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])', r'<i>\1</i>', t)
    def ln(m):
        u = m.group(0).rstrip('.,;:'); tail = m.group(0)[len(u):]
        HREFS = {'rtcsnv.com': 'https://www.rtcsnv.com', 'lvmonorail.com': 'https://www.lvmonorail.com',
                 'themobmuseum.org': 'https://themobmuseum.org', 'usbr.gov/lc/hooverdam': 'https://www.usbr.gov/lc/hooverdam/',
                 'taxi.nv.gov/complaints': 'https://taxi.nv.gov/complaints/', 'Recreation.gov': 'https://www.recreation.gov'}
        href = u if u.startswith('http') else HREFS.get(u, 'https://www.' + u)
        return f'<link href="{href}" color="#2563eb">{u}</link>{tail}'
    return re.sub(LINKABLE, ln, t)

class Bar(Flowable):
    """Blue filled bar with white bold text (day headings, safety heading)."""
    def __init__(self, text, center=False, size=13.5):
        super().__init__(); self.text, self.center, self.size = text, center, size
    def wrap(self, aw, ah): self.aw = aw; return aw, 30
    def draw(self):
        c = self.canv; c.setFillColor(BLUE); c.rect(0, 0, self.aw, 30, stroke=0, fill=1)
        c.setFillColor(colors.white); c.setFont('Helvetica-Bold', self.size)
        (c.drawCentredString(self.aw / 2, 10, self.text) if self.center else c.drawString(12, 10, self.text))

class Rule(Flowable):
    def wrap(self, aw, ah): self.aw = aw; return aw, 4
    def draw(self): self.canv.setStrokeColor(LINE); self.canv.setLineWidth(0.8); self.canv.line(0, 2, self.aw, 2)

def tipbox(flows):
    t = Table([[flows]], colWidths=[W - 2 * MX])
    t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), TIPBG), ('LINEBEFORE', (0, 0), (0, -1), 3, BLUE),
                           ('LEFTPADDING', (0, 0), (-1, -1), 11), ('RIGHTPADDING', (0, 0), (-1, -1), 10),
                           ('TOPPADDING', (0, 0), (-1, -1), 7), ('BOTTOMPADDING', (0, 0), (-1, -1), 8)]))
    return t

def rows_table(rows):
    data = [[Paragraph(inline(a), lbl), [Paragraph(inline(x), body) for x in b]] for a, b in rows]
    t = Table(data, colWidths=[30 * mm, W - 2 * MX - 30 * mm])
    t.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('LEFTPADDING', (0, 0), (-1, -1), 0),
                           ('RIGHTPADDING', (0, 0), (-1, -1), 4), ('TOPPADDING', (0, 0), (-1, -1), 1.5),
                           ('BOTTOMPADDING', (0, 0), (-1, -1), 2.5)]))
    return t

def md_table(lines, budget=False):
    rows = [[c.strip() for c in l.strip().strip('|').split('|')] for l in lines if not re.match(r'^\|\s*-', l)]
    data = []
    for i, r in enumerate(rows):
        st = cellh if i == 0 else (cellb if r[0].startswith('**') else cell)
        data.append([Paragraph(inline(c), st) for c in r])
    n = len(rows[0]); total = W - 2 * MX
    widths = [total * 0.37] + [total * 0.21] * 3 if budget else [total * 0.17, total * 0.36, total * 0.47]
    t = Table(data, colWidths=widths, repeatRows=1)
    style = [('BACKGROUND', (0, 0), (-1, 0), BLUE), ('GRID', (0, 0), (-1, -1), 0.5, LINE),
             ('VALIGN', (0, 0), (-1, -1), 'TOP'), ('TOPPADDING', (0, 0), (-1, -1), 3.5 if not budget else 5), ('BOTTOMPADDING', (0, 0), (-1, -1), 3.5 if not budget else 5),
             ('LEFTPADDING', (0, 0), (-1, -1), 6)]
    for i, r in enumerate(rows[1:], 1):
        if r[0].startswith('**'): style.append(('BACKGROUND', (0, i), (-1, i), TIPBG))
        elif i % 2 == 0: style.append(('BACKGROUND', (0, i), (-1, i), ROWALT))
    t.setStyle(TableStyle(style))
    return t

def cta(lines):
    head = ParagraphStyle('ch', fontName='Helvetica-Bold', fontSize=15, leading=19, textColor=colors.white, alignment=TA_CENTER)
    p = ParagraphStyle('cp', fontName='Helvetica', fontSize=9, leading=13, textColor=colors.white, alignment=TA_CENTER)
    sm = ParagraphStyle('cs', parent=p, fontSize=8.2, leading=12, textColor=LIGHT)
    url = ParagraphStyle('cu', parent=p, fontName='Helvetica-Bold', fontSize=11.5, leading=15)
    pages = {'Las Vegas hub': '', 'Best areas to stay': '/best-areas-to-stay', 'Things to do': '/things-to-do',
             'Solo trip to Las Vegas': '/solo-trip-to-lasvegas', 'Solo itinerary': '/solo-itinerary'}
    names = [n.strip() for n in lines[1].split('·')]
    linked = '  •  '.join(f'<link href="{SITE}/destination/lasvegas{pages[n]}" color="#dbeafe">{n}</link>' for n in names)
    flows = [Paragraph(lines[0].strip('*'), head), Spacer(1, 5),
             Paragraph('Full guides to where to stay, things to do and solo travel, all free.', p), Spacer(1, 5),
             Paragraph(linked, sm), Spacer(1, 7),
             Paragraph(f'<link href="{SITE}/destination/lasvegas" color="#ffffff">{lines[2].strip()}</link>', url)]
    t = Table([[flows]], colWidths=[W - 2 * MX])
    t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), BLUE), ('TOPPADDING', (0, 0), (-1, -1), 14),
                           ('BOTTOMPADDING', (0, 0), (-1, -1), 16), ('LEFTPADDING', (0, 0), (-1, -1), 16), ('RIGHTPADDING', (0, 0), (-1, -1), 16)]))
    return t

# ---------- parse ----------
text = open(SRC, encoding='utf-8').read().replace('\r\n', '\n')
sections = re.split(r'^# (?!#)', text, flags=re.M)
story = [NextPageTemplate('inner'), PageBreak()]
carry = []
for sec in sections:
    if not sec.strip(): continue
    name, _, content = sec.partition('\n')
    name = name.strip()
    if name.startswith('COVER') or name in ('Las Vegas', '3-Day Itinerary'): continue
    lines = content.split('\n')
    is_day = name.startswith('Day ')
    if name.startswith('Solo safety'):
        story += [PageBreak(), Bar('Solo Safety Notes for This Route', center=True), Spacer(1, 8)]
    elif name.startswith('Budget'):
        story += [PageBreak(), Paragraph(inline(name), h1), Rule(), Spacer(1, 4)]
    elif name.startswith('Packing'):
        story += [Spacer(1, 8), Paragraph('Packing list', h1), Rule(), Spacer(1, 4)]
    elif is_day:
        story += [Spacer(1, 10)]; carry = [Bar(name.replace(': ', ' — ', 1)), Spacer(1, 2)]
    else:
        story += [Spacer(1, 4), Paragraph(inline(name), h1), Rule(), Spacer(1, 3)]
    i = 0; budget_notes = []
    if not is_day: carry = []
    while i < len(lines):
        l = lines[i]; s = l.strip()
        if not s or s == '---' or s.startswith('*Footer'): i += 1; continue
        if s.startswith('## '):
            hdr = s[3:].split(': ', 1)
            title = ' • '.join(hdr)
            rows = []; i += 1
            while i < len(lines) and not lines[i].strip().startswith(('## ', '> ', '#')) and lines[i].strip() != '---':
                t = lines[i]; ts = t.strip()
                m = re.match(r'^\*\*(.+?)\*\* (.+)$', ts)
                if m and not ts.startswith('- '):
                    lab, txt = m.group(1), m.group(2)
                    mm_ = re.match(r'^Around sunset \((.+)\)$', lab)
                    if mm_: lab, txt = 'Around sunset', f'Sunset is {mm_.group(1)}. ' + txt
                    rows.append([lab, [txt]])
                elif ts.startswith('- **'):
                    m2 = re.match(r'^- \*\*(.+?):\*\*\s*(.*)$', ts)
                    rows.append([m2.group(1), [m2.group(2)] if m2.group(2) else []])
                elif ts.startswith('- ') and t.startswith('  '):
                    rows[-1][1].append(ts[2:])
                i += 1
            story.append(KeepTogether(carry + [Paragraph(inline(title), h3), rows_table(rows)])); carry = []
            continue
        if s.startswith('>'):
            q = []
            while i < len(lines) and lines[i].strip().startswith('>'):
                q.append(lines[i].strip()[1:].strip()); i += 1
            first = q[0]
            if first.startswith(('**Optional swap', '**Prefer the Getty', '**No car?')):
                story += [Spacer(1, 5), Paragraph(inline(' '.join(x for x in q if x)), body)]
                continue
            flows = []
            for x in q:
                if not x: flows.append(Spacer(1, 3)); continue
                if x.startswith('- '): flows.append(Paragraph(inline(x[2:]), tipb, bulletText='•'))
                else: flows.append(Paragraph(inline(x), tip))
            story += [Spacer(1, 6), tipbox(flows), Spacer(1, 2)]
            continue
        if s.startswith('|'):
            tl = []
            while i < len(lines) and lines[i].strip().startswith('|'): tl.append(lines[i]); i += 1
            story += [Spacer(1, 2), md_table(tl, budget=name.startswith('Budget'))]
            continue
        if s.startswith('**Ready to plan'):
            rest = [x.strip() for x in lines[i:] if x.strip() and not x.strip().startswith('*Footer')]
            if budget_notes: story += [Spacer(1, 8), tipbox(budget_notes[:-1])]; budget_notes = []
            story += [Spacer(1, 16), cta(rest[:3])]
            break
        if name.startswith('Solo safety'):
            if s == '**Quick reference**':
                items = []; i += 1
                while i < len(lines) and lines[i].strip().startswith('- '): items.append(lines[i].strip()[2:]); i += 1
                story += [Spacer(1, 8), Paragraph('Quick reference', h1), Rule(), Spacer(1, 3),
                          tipbox([Paragraph(inline(x), tipb, bulletText='•') for x in items])]
                continue
            if re.match(r'^\*\*[^*]+\*\*$', s):
                story.append(Paragraph(inline(s), itemt)); i += 1
                if i < len(lines) and lines[i].strip(): story.append(Paragraph(inline(lines[i].strip()), itemd)); i += 1
                continue
            story += [tipbox([Paragraph(inline(s), tip)]), Spacer(1, 2)]; i += 1; continue
        if re.match(r'^\*\*[^*]+\*\*$', s):
            story.append(Paragraph(inline(s.strip('*')), sub)); i += 1; continue
        if s.startswith('- '):
            story.append(Paragraph(inline(s[2:]), bullet, bulletText='•')); i += 1; continue
        if name.startswith('Budget'):
            budget_notes.append(Paragraph(inline(s), tip)); budget_notes.append(Spacer(1, 4)); i += 1; continue
        story += [Paragraph(inline(s), body), Spacer(1, 4)]; i += 1
    if budget_notes:
        story += [Spacer(1, 8), tipbox(budget_notes[:-1])]

# ---------- page templates ----------
def draw_cover(c, doc):
    c.saveState()
    c.setFillColor(BLUE); c.rect(0, 0, W, H, stroke=0, fill=1)
    y0 = H * 0.70
    c.setFillColor(LIGHT); c.setFont('Helvetica', 7.5); c.drawString(MX + 7 * mm, y0, 'TRAVELSAMERICAS.COM')
    c.setStrokeColor(SKY); c.setLineWidth(0.6); c.line(MX + 7 * mm, y0 - 6, W - MX - 7 * mm, y0 - 6)
    c.setFillColor(colors.white); c.setFont('Helvetica-Bold', 34); c.drawCentredString(W / 2, y0 - 46, 'Las Vegas')
    c.setFont('Helvetica', 21); c.drawCentredString(W / 2, y0 - 76, '3-Day Itinerary')
    c.setStrokeColor(LIGHT); c.line(W / 2 - 45, y0 - 88, W / 2 + 45, y0 - 88)
    c.setFont('Helvetica', 9.5); c.drawCentredString(W / 2, y0 - 106, 'First-time visitor guide')
    tags = ['Day-by-day plan', 'Packing list', 'Budget breakdown', 'Solo safety notes']
    c.setFont('Helvetica', 7.6); pad = 10; gap = 8
    widths = [c.stringWidth(t, 'Helvetica', 7.6) + 2 * pad for t in tags]
    x = W / 2 - (sum(widths) + gap * (len(tags) - 1)) / 2; ty = y0 - 134
    for t, w in zip(tags, widths):
        c.setFillColor(TAG); c.rect(x, ty, w, 16, stroke=0, fill=1)
        c.setFillColor(colors.white); c.drawCentredString(x + w / 2, ty + 5, t); x += w + gap
    c.setFillColor(LIGHT); c.setFont('Helvetica', 7.6); c.drawCentredString(W / 2, y0 - 156, '2026 Edition  •  Free guide')
    c.setFont('Helvetica-Oblique', 6.8); c.drawCentredString(W / 2, y0 - 172, 'Prices and hours as of December 2026. Check official sites before you go.')
    # skyline: desert ridge, resort towers, a Ferris wheel and palms (generic shapes, no landmarks' marks)
    band = 46
    c.setFillColor(NAVY); p = c.beginPath(); p.moveTo(0, band)
    for fx, fy in [(0.0, 70), (0.07, 105), (0.13, 82), (0.21, 128), (0.28, 96), (0.36, 138), (0.44, 102), (0.52, 120),
                   (0.60, 88), (0.69, 116), (0.78, 84), (0.87, 110), (0.95, 80), (1.0, 92)]:
        p.lineTo(W * fx, band + fy)
    p.lineTo(W, band); p.close(); c.drawPath(p, stroke=0, fill=1)
    # resort towers
    c.setFillColor(BLUE_D)
    for x, w, h in [(0.30, 30, 150), (0.36, 24, 210), (0.405, 36, 180), (0.47, 28, 250), (0.52, 40, 195), (0.585, 26, 160),
                    (0.63, 34, 225), (0.69, 30, 175)]:
        c.rect(W * x, band, w, h, stroke=0, fill=1)
    # stepped tops on two towers
    c.rect(W * 0.47 + 6, band + 250, 16, 14, stroke=0, fill=1); c.rect(W * 0.63 + 8, band + 225, 18, 12, stroke=0, fill=1)
    c.setFillColor(NAVY)
    for x, w, h in [(0.335, 20, 120), (0.445, 22, 140), (0.555, 22, 130), (0.665, 20, 120)]:
        c.rect(W * x, band, w, h, stroke=0, fill=1)
    # Ferris wheel
    cx, cy, r = W * 0.82, band + 105, 62
    c.setStrokeColor(NAVY); c.setLineWidth(3); c.circle(cx, cy, r, stroke=1, fill=0)
    import math
    c.setLineWidth(1.2)
    for k in range(12):
        a = math.pi * 2 * k / 12
        c.line(cx, cy, cx + r * math.cos(a), cy + r * math.sin(a))
        c.setFillColor(NAVY); c.circle(cx + r * math.cos(a), cy + r * math.sin(a), 5, stroke=0, fill=1)
    c.setLineWidth(4); c.line(cx, cy, cx - 34, band); c.line(cx, cy, cx + 34, band)
    # palms
    def palm(x, h, s=1):
        c.setStrokeColor(NAVY); c.setLineWidth(3.2 * s); c.setLineCap(1)
        tp = c.beginPath(); tp.moveTo(x, band); tp.curveTo(x + 4 * s, band + h * 0.4, x - 3 * s, band + h * 0.7, x + 2 * s, band + h); c.drawPath(tp)
        c.setLineWidth(2.2 * s); tx, ty2 = x + 2 * s, band + h
        for ex, ey in [(-34, -10), (-26, 8), (-12, 16), (12, 16), (26, 8), (34, -10), (-20, -22), (20, -22)]:
            fp = c.beginPath(); fp.moveTo(tx, ty2); fp.curveTo(tx + ex * s * 0.4, ty2 + abs(ey) * s * 0.6 + 6 * s, tx + ex * s * 0.8, ty2 + ey * s * 0.6 + 4 * s, tx + ex * s, ty2 + ey * s); c.drawPath(fp)
    palm(W * 0.08, 140); palm(W * 0.17, 105, 0.85); palm(W * 0.95, 120, 0.9)
    c.setFillColor(NAVY); c.rect(0, 0, W, band, stroke=0, fill=1)
    c.setFillColor(LIGHT); c.setFont('Helvetica', 7.6)
    c.drawCentredString(W / 2, band / 2 - 3, 'travelsamericas.com  •  Free Las Vegas travel guides')
    c.linkURL(SITE + '/destination/lasvegas', (0, 0, W, band), relative=0)
    c.restoreState()

def draw_inner(c, doc):
    c.saveState()
    c.setFillColor(BLUE); c.rect(0, H - 22, W, 22, stroke=0, fill=1)
    c.setFillColor(colors.white); c.setFont('Helvetica-Bold', 8)
    c.drawString(MX, H - 14.5, f'{TITLE}  •  travelsamericas.com')
    c.setFont('Helvetica', 8); c.drawRightString(W - MX, H - 14.5, f'Page {doc.page - 1}')
    c.setFillColor(GREY); c.setFont('Helvetica', 6.6); c.drawCentredString(W / 2, 14 * mm, FOOTER)
    c.restoreState()

doc = BaseDocTemplate(OUT, pagesize=A4, title=TITLE, author='Travels Americas',
                      subject='Free printable 3-day Las Vegas itinerary for first-time visitors', creator='travelsamericas.com')
cover = PageTemplate(id='cover', frames=[Frame(0, 0, W, H, id='c')], onPage=draw_cover)
inner = PageTemplate(id='inner', frames=[Frame(MX, 20 * mm, W - 2 * MX, H - 20 * mm - 16 * mm, id='f',
                                               leftPadding=0, rightPadding=0, topPadding=6, bottomPadding=0)], onPage=draw_inner)
doc.addPageTemplates([cover, inner])
doc.build(story)
print('built', OUT)
