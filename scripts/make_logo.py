"""Generates Purvi Aerospace logo SVGs + path data from Archivo (OFL) outlines.
Run: python scripts/make_logo.py  (needs fonttools)"""
import json, os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VF = os.path.join(ROOT, "brand-src", "fonts", "Archivo-VF.ttf")
OUT = os.path.join(ROOT, "public", "brand")
os.makedirs(OUT, exist_ok=True)

def inst(wght, wdth):
    return instantiateVariableFont(TTFont(VF), {"wght": wght, "wdth": wdth})

def text_path(font, text, size, tracking):
    """Return (svg path d, width, cap height) for text at baseline y=0, scaled to size."""
    gs = font.getGlyphSet(); cmap = font.getBestCmap(); upm = font["head"].unitsPerEm
    s = size / upm; x = 0; pen = SVGPathPen(gs); last_adv = 0
    for i, ch in enumerate(text):
        g = cmap[ord(ch)]
        tp = TransformPen(pen, (s, 0, 0, -s, x, 0))
        gs[g].draw(tp)
        last_adv = gs[g].width * s
        x += last_adv + (tracking * size / 1000 if i < len(text) - 1 else 0)
    # measure real ink bounds
    bp = BoundsPen(gs); x2 = 0
    for i, ch in enumerate(text):
        g = cmap[ord(ch)]
        gs[g].draw(TransformPen(bp, (s, 0, 0, s, x2, 0)))
        x2 += gs[g].width * s + (tracking * size / 1000 if i < len(text) - 1 else 0)
    xmin, ymin, xmax, ymax = bp.bounds
    return pen.getCommands(), xmin, xmax, ymax

heavy = inst(800, 125)
light = inst(560, 125)

# ---- Mark: the "Eastbound P" — stem + arrowhead bowl pointing east (Purvi = eastern)
MARK_STEM = "M8 8H20V50L8 56Z"
MARK_BOWL = "M20 8H42L54 22L42 36H20ZM28 16V28H38.6L43.6 22L38.6 16Z"
INK, SAFFRON, WHITE, NAVY = "#0A1322", "#F2661B", "#FFFFFF", "#0A1322"

# ---- Wordmark
P_D, P_x0, P_x1, P_cap = text_path(heavy, "PURVI", 100, 60)
A_D_raw = None
# size AEROSPACE so it spans exactly the PURVI ink width
target = P_x1 - P_x0
def fit():
    lo, hi = 0, 1200
    for _ in range(40):
        mid = (lo + hi) / 2
        _, a0, a1, _ = text_path(light, "AEROSPACE", 30, mid)
        if (a1 - a0) < target: lo = mid
        else: hi = mid
    return (lo + hi) / 2
trk = fit()
A_D, A_x0, A_x1, A_cap = text_path(light, "AEROSPACE", 30, trk)

GAP = 15  # vertical gap between lines
word_h = P_cap + GAP + A_cap
data = {
    "mark": {"viewBox": "0 0 64 64", "stem": MARK_STEM, "bowl": MARK_BOWL},
    "wordmark": {
        "purvi": P_D, "purviCap": P_cap, "purviX0": P_x0, "purviX1": P_x1,
        "aerospace": A_D, "aerospaceCap": A_cap, "aerospaceX0": A_x0,
        "gap": GAP, "height": word_h,
    },
}
with open(os.path.join(ROOT, "lib", "logo-paths.json"), "w", encoding="utf-8") as f:
    json.dump(data, f)

def wordmark_group(fill_top, fill_bottom, tx, ty, scale):
    # PURVI baseline at y=P_cap, AEROSPACE baseline at P_cap+GAP+A_cap
    return (f'<g transform="translate({tx:.2f} {ty:.2f}) scale({scale:.4f})">'
            f'<path fill="{fill_top}" transform="translate({-P_x0:.2f} {P_cap:.2f})" d="{P_D}"/>'
            f'<path fill="{fill_bottom}" transform="translate({-A_x0:.2f} {P_cap+GAP+A_cap:.2f})" d="{A_D}"/>'
            '</g>')

def mark_group(stem, bowl, tx=0, ty=0, scale=1):
    return (f'<g transform="translate({tx:.2f} {ty:.2f}) scale({scale:.4f})">'
            f'<path fill="{stem}" d="{MARK_STEM}"/><path fill="{bowl}" fill-rule="evenodd" d="{MARK_BOWL}"/></g>')

def svg(w, h, body, title, bg=None):
    b = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" width="{w:.0f}" height="{h:.0f}" role="img" aria-label="{title}">'
            f'<title>{title}</title>{b}{body}</svg>')

def write(name, content):
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f: f.write(content)

# Mark files (mark ink spans y 8..56 => 48 units)
for name, stem, bowl, bg in [
    ("purvi-mark.svg", INK, SAFFRON, None),
    ("purvi-mark-reverse.svg", WHITE, SAFFRON, None),
    ("purvi-mark-mono-ink.svg", INK, INK, None),
    ("purvi-mark-mono-white.svg", WHITE, WHITE, None),
]:
    write(name, svg(64, 64, mark_group(stem, bowl), "Purvi Aerospace mark", bg))

# App icon: mark on navy tile
write("purvi-app-icon.svg", svg(512, 512,
    f'<rect width="512" height="512" rx="112" fill="{NAVY}"/>' + mark_group(WHITE, SAFFRON, 64, 64, 6), "Purvi Aerospace"))

# Horizontal lockup: mark height 48 units (8..56) == wordmark height
word_w = (P_x1 - P_x0)
mark_scale = word_h / 48
mark_w = 46 * mark_scale  # stem x8 .. bowl tip x54
gap_x = 0.3 * word_h
PAD = 0
W = mark_w + gap_x + word_w; H = word_h
def horiz(stem, bowl, top, bottom):
    return mark_group(stem, bowl, -8 * mark_scale, -8 * mark_scale, mark_scale) + wordmark_group(top, bottom, mark_w + gap_x, 0, 1)
write("purvi-logo.svg", svg(W, H, horiz(INK, SAFFRON, INK, INK), "Purvi Aerospace"))
write("purvi-logo-reverse.svg", svg(W, H, horiz(WHITE, SAFFRON, WHITE, WHITE), "Purvi Aerospace"))
write("purvi-logo-mono-ink.svg", svg(W, H, horiz(INK, INK, INK, INK), "Purvi Aerospace"))
write("purvi-logo-mono-white.svg", svg(W, H, horiz(WHITE, WHITE, WHITE, WHITE), "Purvi Aerospace"))

# Stacked lockup
ms = 2.4; mw = 46 * ms; mh = 48 * ms
SW = max(word_w, mw); SH = mh + 0.55 * word_h + word_h
def stacked(stem, bowl, c):
    return (mark_group(stem, bowl, (SW - mw) / 2 - 8 * ms, -8 * ms, ms) +
            wordmark_group(c, c, (SW - word_w) / 2, mh + 0.55 * word_h, 1))
write("purvi-logo-stacked.svg", svg(SW, SH, stacked(INK, SAFFRON, INK), "Purvi Aerospace"))
write("purvi-logo-stacked-reverse.svg", svg(SW, SH, stacked(WHITE, SAFFRON, WHITE), "Purvi Aerospace"))

# Wordmark only
write("purvi-wordmark.svg", svg(word_w, word_h, wordmark_group(INK, INK, 0, 0, 1), "Purvi Aerospace"))
print("ok", round(W), round(H), "tracking", round(trk))

# ───────────────────────── Social share image (1200×630) ─────────────────────────
def line_path(font, text, size, tracking=0):
    d, x0, x1, cap = text_path(font, text, size, tracking)
    return d, x0, x1, cap

head = inst(800, 125)
body = inst(500, 100)
mono_like = inst(600, 125)
og = ['<rect width="1200" height="630" fill="#0a1322"/>']
# grid
for gx in range(0, 1200, 60):
    og.append(f'<path d="M{gx} 0V630" stroke="#ffffff" stroke-opacity=".04"/>')
for gy in range(0, 630, 60):
    og.append(f'<path d="M0 {gy}H1200" stroke="#ffffff" stroke-opacity=".04"/>')
og.append('<circle cx="1040" cy="120" r="320" fill="#f2661b" fill-opacity=".10"/>')
og.append(mark_group(WHITE, SAFFRON, 1200 - 90 - 46 * 4.6 - 8 * 4.6, 300 - 8 * 4.6, 4.6))
y = 250
for i, (txt, col) in enumerate([("Chemistry", "#f5f2ec"), ("cleared for", "#f5f2ec"), ("flight.", "#f2661b")]):
    d, x0, _, cap = line_path(head, txt, 92, 0)
    og.append(f'<path fill="{col}" transform="translate({80 - x0:.1f} {y + i * 98})" d="{d}"/>')
d, x0, _, _ = line_path(body, "Aviation consumables · chemicals · spares — UAE", 26, 10)
og.append(f'<path fill="#8ea0b8" transform="translate({80 - x0:.1f} {y + 3 * 98 - 10})" d="{d}"/>')
og.append(f'<rect x="80" y="70" width="40" height="3" fill="#f2661b"/>')
d, x0, _, _ = line_path(mono_like, "PURVIAERO.COM", 20, 300)
og.append(f'<path fill="#8ea0b8" transform="translate({140 - x0:.1f} 79)" d="{d}"/>')
write("og-image.svg", svg(1200, 630, "".join(og), "Purvi Aerospace — Chemistry cleared for flight."))

# ───────────────────────── Business card (3.5×2 in, 1050×600 @300dpi) ─────────────────────────
CW, CH = 1050, 600
front = [f'<rect width="{CW}" height="{CH}" fill="#0a1322"/>',
         f'<rect x="0" y="{CH-14}" width="{CW}" height="14" fill="#f2661b"/>',
         mark_group(WHITE, SAFFRON, CW/2 - 31*4.2, CH/2 - 32*4.2 - 20, 4.2)]
d, x0, x1, _ = line_path(light, "CHEMISTRY CLEARED FOR FLIGHT", 22, 400)
front.append(f'<path fill="#8ea0b8" transform="translate({CW/2 - (x1-x0)/2 - x0:.1f} {CH/2 + 150})" d="{d}"/>')
write("business-card-front.svg", svg(CW, CH, "".join(front), "Business card — front"))

back = [f'<rect width="{CW}" height="{CH}" fill="#f5f2ec"/>', f'<rect x="0" y="0" width="14" height="{CH}" fill="#f2661b"/>']
ls = 300 / max(word_h, 1) * 0.28
back.append(mark_group(INK, SAFFRON, 80 - 8 * (word_h * ls / 48), 70 - 8 * (word_h * ls / 48), word_h * ls / 48))
back.append(wordmark_group(INK, INK, 80 + 46 * (word_h * ls / 48) + 0.3 * word_h * ls, 70, ls))
rows = [("[FULL NAME]", head, 40, 0, "#0a1322"), ("[Job Title]", body, 24, 0, "#5d6f88")]
yy = 330
for txt, f, sz, tr, col in rows:
    d, x0, _, cap = line_path(f, txt, sz, tr)
    back.append(f'<path fill="{col}" transform="translate({80 - x0:.1f} {yy})" d="{d}"/>'); yy += sz + 22
yy += 14
for txt in ["[+971 XX XXX XXXX]", "[name]@purviaero.com", "purviaero.com"]:
    d, x0, _, _ = line_path(body, txt, 22, 20)
    back.append(f'<path fill="#0a1322" transform="translate({80 - x0:.1f} {yy})" d="{d}"/>'); yy += 34
write("business-card-back.svg", svg(CW, CH, "".join(back), "Business card — back"))
print("assets ok")
