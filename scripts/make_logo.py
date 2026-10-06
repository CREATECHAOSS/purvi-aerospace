"""Purvi Aerospace brand assets (v2 — "Horizon" aircraft mark, Sora wordmark).
Run: python scripts/make_logo.py   (needs: pip install fonttools)
Writes SVGs to public/brand and shared geometry to lib/logo-paths.json."""
import json
import math
import os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, "brand-src", "fonts")
OUT = os.path.join(ROOT, "public", "brand")
os.makedirs(OUT, exist_ok=True)

NAVY, NAVY2, SKY, ICE, STEEL, WHITE = "#0B2545", "#13315C", "#3BA7F5", "#EEF4FB", "#8DA9C4", "#FFFFFF"

_fc = {}


def font(name, wght):
    if (name, wght) not in _fc:
        _fc[(name, wght)] = instantiateVariableFont(TTFont(os.path.join(FONTS, name)), {"wght": wght})
    return _fc[(name, wght)]


def text_path(fnt, s, size, tracking=0):
    """Path for s with baseline at y=0, ink starting at x=0. Returns (d, width, capHeight)."""
    gs, cmap = fnt.getGlyphSet(), fnt.getBestCmap()
    sc = size / fnt["head"].unitsPerEm
    pen, bp, x = SVGPathPen(gs), BoundsPen(gs), 0.0
    for i, ch in enumerate(s):
        g = gs[cmap[ord(ch)]]
        g.draw(TransformPen(pen, (sc, 0, 0, -sc, x, 0)))
        g.draw(TransformPen(bp, (sc, 0, 0, sc, x, 0)))
        x += g.width * sc + (tracking * size / 1000 if i < len(s) - 1 else 0)
    x0, _, x1, y1 = bp.bounds
    return f'<path transform="translate({-x0:.2f} 0)" d="{pen.getCommands()}"/>', x1 - x0, y1


# ───────── Mark: aircraft breaking out of an open circular flight path ─────────
PLANE = ("M32 4C34.2 4 35.4 6.4 35.4 10V24.5L58.5 38.2C59.6 38.9 60 39.6 60 40.8V43L35.4 36V49.5L42.6 54.6"
         "C43.2 55 43.4 55.5 43.4 56.2V58L32 55L20.6 58V56.2C20.6 55.5 20.8 55 21.4 54.6L28.6 49.5V36"
         "L4 43V40.8C4 39.6 4.4 38.9 5.5 38.2L28.6 24.5V10C28.6 6.4 29.8 4 32 4Z")
PLANE_T = "translate(43.5 21) rotate(45) scale(.6) translate(-32 -31)"
CX, CY, R = 31, 34, 23


def pt(deg):
    a = math.radians(deg)
    return CX + R * math.cos(a), CY + R * math.sin(a)


(sx, sy), (ex, ey) = pt(-64), pt(-12)
RING = f"M{sx:.2f} {sy:.2f}A{R} {R} 0 1 0 {ex:.2f} {ey:.2f}"
RING_W = 5
HALO = 6  # knock-out around the aircraft where it crosses the ring
VBX, VBY, VBS = 4, 3.5, 57
VB = f"{VBX} {VBY} {VBS} {VBS}"


def mark(plane_c, ring_c, mid):
    return (f'<defs><mask id="{mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">'
            f'<rect width="64" height="64" fill="#fff"/>'
            f'<path transform="{PLANE_T}" d="{PLANE}" fill="#000" stroke="#000" stroke-width="{HALO / .6:.1f}" stroke-linejoin="round"/></mask></defs>'
            f'<path d="{RING}" fill="none" stroke="{ring_c}" stroke-width="{RING_W}" stroke-linecap="round" mask="url(#{mid})"/>'
            f'<path transform="{PLANE_T}" d="{PLANE}" fill="{plane_c}" stroke="{plane_c}" stroke-width="2" stroke-linejoin="round"/>')


# Wordmark (Sora SemiBold) + tagline (Sora Regular)
sora_sb, sora_rg = font("Sora.ttf", 600), font("Sora.ttf", 400)
WM, WM_W, WM_CAP = text_path(sora_sb, "Purvi Aerospace", 100, -12)
TG, TG_W, TG_CAP = text_path(sora_rg, "Keeping fleets flying.", 100, 0)

os.makedirs(os.path.join(ROOT, "lib"), exist_ok=True)
with open(os.path.join(ROOT, "lib", "logo-paths.json"), "w", encoding="utf-8") as f:
    json.dump({"viewBox": VB, "plane": PLANE, "planeTransform": PLANE_T, "ring": RING, "ringWidth": RING_W,
               "halo": HALO / .6, "wordmark": WM, "wordmarkWidth": WM_W, "wordmarkCap": WM_CAP,
               "tagline": TG, "taglineWidth": TG_W, "taglineCap": TG_CAP}, f)


def svg(w, h, body, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.1f} {h:.1f}" width="{w:.0f}" height="{h:.0f}" '
            f'role="img" aria-label="{title}"><title>{title}</title>{body}</svg>')


def write(name, content):
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
        f.write(content)


def placed_mark(plane_c, ring_c, x, y, size, mid):
    s = size / VBS
    return f'<g transform="translate({x - VBX * s:.2f} {y - VBY * s:.2f}) scale({s:.4f})">{mark(plane_c, ring_c, mid)}</g>'


def word(fill, x, baseline, scale):
    return f'<g fill="{fill}" transform="translate({x:.2f} {baseline:.2f}) scale({scale:.4f})">{WM}</g>'


def tag(fill, x, baseline, scale):
    return f'<g fill="{fill}" transform="translate({x:.2f} {baseline:.2f}) scale({scale:.4f})">{TG}</g>'


# Marks
for n, pc, rc in [("purvi-mark", NAVY, SKY), ("purvi-mark-reverse", WHITE, SKY),
                  ("purvi-mark-mono-ink", NAVY, NAVY), ("purvi-mark-mono-white", WHITE, WHITE)]:
    write(f"{n}.svg", f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{VB}" width="{VBS}" height="{VBS}" role="img" aria-label="Purvi Aerospace">'
                      f'<title>Purvi Aerospace</title>{mark(pc, rc, "m")}</svg>')

write("purvi-app-icon.svg", svg(512, 512, f'<rect width="512" height="512" rx="112" fill="{NAVY}"/>' + placed_mark(WHITE, SKY, 96, 96, 320, "m"), "Purvi Aerospace"))

# Horizontal lockup: mark height M, cap height of wordmark = 0.36 M, vertically centred
M = 120
ws = (M * 0.36) / WM_CAP
gap = M * 0.22
W = M + gap + WM_W * ws
base = M / 2 + WM_CAP * ws / 2
for n, pc, rc, tc in [("purvi-logo", NAVY, SKY, NAVY), ("purvi-logo-reverse", WHITE, SKY, WHITE),
                      ("purvi-logo-mono-ink", NAVY, NAVY, NAVY), ("purvi-logo-mono-white", WHITE, WHITE, WHITE)]:
    write(f"{n}.svg", svg(W, M, placed_mark(pc, rc, 0, 0, M, "m") + word(tc, M + gap, base, ws), "Purvi Aerospace"))

# Lockup with tagline
ts = ws * 0.5
H2 = M
b1 = M / 2 - 2
b2 = b1 + WM_CAP * ws * 0.62 + TG_CAP * ts + 6
for n, pc, tc, gc in [("purvi-logo-tagline", NAVY, NAVY, "#5A7391"), ("purvi-logo-tagline-reverse", WHITE, WHITE, STEEL)]:
    write(f"{n}.svg", svg(max(W, M + gap + TG_W * ts), H2,
                          placed_mark(pc, SKY, 0, 0, M, "m") + word(tc, M + gap, b1, ws) + tag(gc, M + gap + 1, b2, ts), "Purvi Aerospace — Keeping fleets flying."))

# Stacked
SM = 160
sws = ws * 1.05
SW = max(SM, WM_W * sws)
SH = SM + 40 + WM_CAP * sws * 1.3
for n, pc, tc in [("purvi-logo-stacked", NAVY, NAVY), ("purvi-logo-stacked-reverse", WHITE, WHITE)]:
    write(f"{n}.svg", svg(SW, SH, placed_mark(pc, SKY, (SW - SM) / 2, 0, SM, "m") + word(tc, (SW - WM_W * sws) / 2, SM + 40 + WM_CAP * sws, sws), "Purvi Aerospace"))

write("purvi-wordmark.svg", svg(WM_W * ws, WM_CAP * ws + 2, word(NAVY, 0, WM_CAP * ws, ws), "Purvi Aerospace"))

# ───────── Social share image 1200×630 ─────────
og = [f'<defs><radialGradient id="g" cx=".85" cy=".2" r=".8"><stop offset="0" stop-color="{SKY}" stop-opacity=".35"/>'
      f'<stop offset="1" stop-color="{NAVY}" stop-opacity="0"/></radialGradient></defs>',
      f'<rect width="1200" height="630" fill="{NAVY}"/><rect width="1200" height="630" fill="url(#g)"/>',
      placed_mark(WHITE, SKY, 80, 80, 92, "m"), word(WHITE, 192, 80 + 46 + WM_CAP * ws * 0.62 / 2, ws * 0.62)]
hs = 1.02
for i, line in enumerate(["Keeping fleets", "flying."]):
    d, w, cap = text_path(sora_sb, line, 100, -20)
    og.append(f'<g fill="{WHITE if i == 0 else SKY}" transform="translate(80 {360 + i * 112}) scale({hs})">{d}</g>')
d, w, cap = text_path(sora_rg, "Aviation consumables, chemicals & spares · UAE", 100, 0)
og.append(f'<g fill="{STEEL}" transform="translate(80 560) scale(.26)">{d}</g>')
write("og-image.svg", svg(1200, 630, "".join(og), "Purvi Aerospace — Keeping fleets flying."))

# ───────── Business cards 3.5×2 in @300dpi ─────────
CW, CH = 1050, 600
front = [f'<rect width="{CW}" height="{CH}" fill="{NAVY}"/>',
         f'<circle cx="{CW}" cy="0" r="520" fill="{SKY}" fill-opacity=".10"/>',
         placed_mark(WHITE, SKY, CW / 2 - 90, 130, 180, "m")]
fw = ws * 1.0
front.append(word(WHITE, CW / 2 - WM_W * fw / 2, 395, fw))
front.append(tag(STEEL, CW / 2 - TG_W * fw * 0.5 / 2, 455, fw * 0.5))
write("business-card-front.svg", svg(CW, CH, "".join(front), "Business card — front"))

back = [f'<rect width="{CW}" height="{CH}" fill="{WHITE}"/>', f'<rect y="{CH - 12}" width="{CW}" height="12" fill="{SKY}"/>',
        placed_mark(NAVY, SKY, 80, 70, 70, "m"), word(NAVY, 168, 70 + 35 + WM_CAP * ws * 0.55 / 2, ws * 0.55)]
y = 300
for s, f_, sz, col in [("[Full Name]", sora_sb, 0.4, NAVY), ("[Job Title]", sora_rg, 0.24, "#5A7391")]:
    d, _, _ = text_path(f_, s, 100)
    back.append(f'<g fill="{col}" transform="translate(80 {y}) scale({sz})">{d}</g>')
    y += 100 * sz + 20
y += 20
for s in ["[+971 XX XXX XXXX]", "[name]@purviaero.com", "purviaero.com"]:
    d, _, _ = text_path(sora_rg, s, 100)
    back.append(f'<g fill="{NAVY}" transform="translate(80 {y}) scale(.21)">{d}</g>')
    y += 36
write("business-card-back.svg", svg(CW, CH, "".join(back), "Business card — back"))
print("ok")
