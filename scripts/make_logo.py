"""Purvi Aerospace LLC brand assets (v3 — "Winged globe" crest, Outfit wordmark).
Run: py scripts/make_logo.py   (needs: pip install fonttools)   then: npm run brand
Writes SVGs to public/brand and shared geometry/markup to lib/logo-paths.json.

The crest: a gold-rimmed globe carrying a front-view airliner, flanked by five-blade
aviator wings shading from royal blue to teal."""
import hashlib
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

NAVY, ROYAL, TEAL, TEAL_LT, GOLD = "#020748", "#1474DC", "#00868B", "#2CC4C4", "#C9A13B"
STEEL, SLATE, WHITE = "#A9B4D8", "#5B6694", "#FFFFFF"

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


def glyph_paths(fnt, s, size, tracking=0):
    """Per-letter paths for s (spaces skipped), positioned exactly as text_path() sets them — for the intro film."""
    gs, cmap = fnt.getGlyphSet(), fnt.getBestCmap()
    sc = size / fnt["head"].unitsPerEm
    bp, x, out = BoundsPen(gs), 0.0, []
    for i, ch in enumerate(s):
        g = gs[cmap[ord(ch)]]
        g.draw(TransformPen(bp, (sc, 0, 0, sc, x, 0)))
        if ch != " ":
            pen = SVGPathPen(gs)
            g.draw(TransformPen(pen, (sc, 0, 0, -sc, x, 0)))
            out.append((pen.getCommands(), x))
        x += g.width * sc + (tracking * size / 1000 if i < len(s) - 1 else 0)
    x0 = bp.bounds[0]
    # d is in text_path() coordinates before its translate(-x0); x = the letter's left edge after it
    return {"dx": -x0, "glyphs": [{"d": d, "x": round(gx - x0, 2)} for d, gx in out]}


def fit_tracking(fnt, s, size, width):
    """Tracking (1/1000 em) that makes s exactly `width` wide — used to justify the tagline under the name."""
    _, w0, _ = text_path(fnt, s, size, 0)
    return (width - w0) / (len(s) - 1) * 1000 / size


def f(v):
    return f"{v:.2f}".rstrip("0").rstrip(".")


def sym(cmds):
    """Right-hand path commands → (right, left) path strings, the left mirrored about x = 0."""
    def build(sign):
        return "".join(op + " ".join(f(v * sign) if i % 2 == 0 else f(v) for i, v in enumerate(pts)) for op, pts in cmds)
    return build(1), build(-1)


def circle(cx, cy, r):
    return f"M{f(cx - r)} {f(cy)}a{f(r)} {f(r)} 0 1 0 {f(2 * r)} 0a{f(r)} {f(r)} 0 1 0 {f(-2 * r)} 0Z"


# ───────── Front-view airliner (origin = fuselage centre, wingspan ±68) ─────────
_jet_halves = [
    [("M", [5, 2.2]), ("C", [24, 0.8, 48, -3.6, 64.5, -6.6]), ("C", [66.2, -6.9, 67.2, -6.2, 67, -4.8]),  # wing
     ("C", [66.8, -3.6, 66, -3.2, 64.8, -2.9]), ("C", [47, 1.4, 25, 6.6, 6, 8.6]), ("Z", [])],
    [("M", [64.2, -5.6]), ("C", [64.6, -9, 65.6, -12.4, 66.8, -14.6]), ("C", [67.4, -15.4, 68.4, -15, 68.2, -14]),  # winglet
     ("L", [67.2, -4.6]), ("Z", [])],
    [("M", [3, -6.2]), ("C", [10, -6.8, 18, -8.6, 25.2, -10.2]), ("C", [26.4, -10.4, 26.8, -9.2, 25.8, -8.6]),  # tailplane
     ("C", [18, -6.4, 10, -4.2, 3.6, -3.4]), ("Z", [])],
    [("M", [22.6, 2]), ("L", [27.4, 1]), ("L", [27.4, 7]), ("L", [22.6, 7]), ("Z", [])],  # pylon
]
JET = "".join(r + l for r, l in (sym(c) for c in _jet_halves))
JET += "M-1.9 -8C-1.9 -16 -1.5 -24 -1.1 -30.4C-1 -31.8 1 -31.8 1.1 -30.4C1.5 -24 1.9 -16 1.9 -8Z"  # fin
JET += circle(0, 0, 9.2) + circle(25, 9.6, 6.4) + circle(-25, 9.6, 6.4)  # fuselage + nacelles
# Detail knocked out of the silhouette (engine intakes, windscreen), then spinners
JET_CUT = (circle(25, 9.8, 4.3) + circle(-25, 9.8, 4.3)
           + "M-6.4 -2.6C-4.6 -4.6 -1.8 -5.1 -0.6 -5.1L-0.6 -2.3C-2.6 -2.3 -4.6 -2 -6.4 -1.2Z"
           + "M6.4 -2.6C4.6 -4.6 1.8 -5.1 0.6 -5.1L0.6 -2.3C2.6 -2.3 4.6 -2 6.4 -1.2Z")
JET_HUB = circle(25, 9.8, 1.4) + circle(-25, 9.8, 1.4)
JET_T = "translate(0 5) scale(.58)"


# ───────── Wings: five swept blades a side, longest on top, tips curling up ─────────
def _blade(i):
    L = [80, 70, 59, 47, 35][i]
    y0, t, x0 = -31 + i * 12.6, 10.8, 30
    xt, yt = 44 + L, -31 + i * 12.6 - 30 + i * 5.5
    return sym([("M", [x0, y0]),
                ("C", [x0 + L * 0.55, y0 + 1, xt - L * 0.22, yt + 9, xt - 2.4, yt + 0.6]),
                ("C", [xt - 0.4, yt - 0.6, xt + 1.6, yt + 1.4, xt + 0.2, yt + 3.4]),
                ("C", [xt - L * 0.2, yt + t + 9, x0 + L * 0.5, y0 + t + 3.5, x0, y0 + t]),
                ("Z", [])])


BLADES = [_blade(i) for i in range(5)]
R_RING, R_INNER, R_DISC = 46, 42.2, 39.5
VB = (-128, -64, 256, 112)  # crest bounds
VB_S = " ".join(f(v) for v in VB)
RVB = (-48, -48, 96, 96)  # roundel only
RVB_S = " ".join(f(v) for v in RVB)

WING_TONES = {
    "light": ["#0A4FB4", "#0B66D0", "#0A7FC8", "#0094AD", "#00A6A6"],
    "dark": ["#5FB8FF", "#2B8FF0", "#1690C4", "#14AAB0", "#29C4C0"],
}


def globe_lines():
    s = [f'<ellipse rx="{rx}" ry="{R_DISC}"/>' for rx in (13, 26)]
    s.append(f'<path d="M0 {-R_DISC}V{R_DISC}"/>')
    for y in (-22, 0, 22):
        w = math.sqrt(R_DISC ** 2 - y ** 2)
        s.append(f'<path d="M{f(-w)} {y}Q0 {y + 5} {f(w)} {y}"/>')
    return "".join(s)


def roundel(p, tone):
    """Gold-rimmed globe with the airliner. `p` prefixes gradient/clip ids so copies can share a page."""
    if tone == "mono":
        return (f'<path fill-rule="evenodd" d="{circle(0, 0, R_RING)}{circle(0, 0, R_INNER - 0.6)}"/>'
                f'<g fill="none" stroke="currentColor" stroke-opacity=".4" stroke-width="1.1" clip-path="url(#{p}clip)">{globe_lines()}</g>'
                f'<g transform="{JET_T}" mask="url(#{p}jm)"><path d="{JET}" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/>'
                f'</g><path transform="{JET_T}" d="{JET_HUB}"/>')
    return (f'<circle r="{R_RING}" fill="url(#{p}gold)"/><circle r="{R_INNER}" fill="#020B4D"/>'
            f'<circle r="{R_DISC}" fill="url(#{p}disc)"/>'
            f'<g fill="none" stroke="#9FD0FF" stroke-opacity=".28" stroke-width=".9" clip-path="url(#{p}clip)">{globe_lines()}</g>'
            f'<circle r="{R_DISC}" fill="url(#{p}sheen)"/>'
            f'<g transform="{JET_T}"><path d="{JET}" fill="#fff" stroke="#fff" stroke-width=".8" stroke-linejoin="round"/>'
            f'<path d="{JET_CUT}" fill="#0A3A8C"/><path d="{JET_HUB}" fill="#fff"/></g>')


def defs(p, tone):
    g = [f'<clipPath id="{p}clip"><circle r="{R_DISC}"/></clipPath>']
    if tone == "mono":
        g.append(f'<mask id="{p}jm" maskUnits="userSpaceOnUse" x="-80" y="-60" width="160" height="120">'
                 f'<rect x="-80" y="-60" width="160" height="120" fill="#fff"/><path d="{JET_CUT}" fill="#000"/></mask>')
    else:
        g += [f'<linearGradient id="{p}gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6E3A1"/>'
              f'<stop offset=".45" stop-color="#D4A93C"/><stop offset=".55" stop-color="#B8892A"/><stop offset="1" stop-color="#E9C66A"/></linearGradient>',
              f'<radialGradient id="{p}disc" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#1B74D6"/>'
              f'<stop offset=".55" stop-color="#0A3A8C"/><stop offset="1" stop-color="#020B4D"/></radialGradient>',
              f'<radialGradient id="{p}sheen" cx=".3" cy=".18" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".22"/>'
              f'<stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>']
        for i, c in enumerate(WING_TONES[tone]):
            for side, (a, b) in (("r", (0, 1)), ("l", (1, 0))):
                g.append(f'<linearGradient id="{p}w{side}{i}" x1="{a}" y1="0" x2="{b}" y2="0"><stop offset="0" stop-color="{c}"/>'
                         f'<stop offset="1" stop-color="{c}" stop-opacity=".72"/></linearGradient>')
    return "<defs>" + "".join(g) + "</defs>"


def crest(p, tone):
    """Full crest markup (no <svg> wrapper), centred on the globe; bounds = VB."""
    out = [defs(p, tone)]
    if tone == "mono":
        out.append(f'<path d="{"".join(r + l for r, l in BLADES)}"/>')
    else:
        for i, (r, l) in enumerate(BLADES):
            out.append(f'<path d="{r}" fill="url(#{p}wr{i})"/><path d="{l}" fill="url(#{p}wl{i})"/>')
    out.append(roundel(p, tone))
    return "".join(out)


def roundel_full(p, tone):
    return defs(p, tone) + roundel(p, tone)


# ───────── Wordmark (Outfit ExtraBold) + justified tagline (Outfit SemiBold) ─────────
NAME = "PURVI AEROSPACE LLC"
outfit_xb, outfit_sb, outfit_md = font("Outfit.ttf", 800), font("Outfit.ttf", 600), font("Outfit.ttf", 500)
WM, WM_W, WM_CAP = text_path(outfit_xb, NAME, 100, 40)
TG_SIZE = 42
TG_TRACK = fit_tracking(outfit_sb, "KEEPING FLEETS FLYING", TG_SIZE, WM_W)
TG, TG_W, TG_CAP = text_path(outfit_sb, "KEEPING FLEETS FLYING", TG_SIZE, TG_TRACK)
TG_GAP = WM_CAP * 0.42  # space between name baseline and tagline cap line

os.makedirs(os.path.join(ROOT, "lib"), exist_ok=True)
with open(os.path.join(ROOT, "lib", "logo-paths.json"), "w", encoding="utf-8") as fh:
    json.dump({
        # changes whenever the drawing does; appended to brand file URLs so caches never serve an old logo
        "version": hashlib.sha1((crest("v", "light") + WM + TG).encode()).hexdigest()[:8],
        "viewBox": VB_S, "roundelViewBox": RVB_S,
        # id prefix "__P__" is swapped for a per-instance id at render time
        "crest": {t: crest("__P__", t) for t in ("light", "dark", "mono")},
        "roundel": {t: roundel_full("__P__", t) for t in ("light", "mono")},
        "jet": JET, "jetCut": JET_CUT, "jetHub": JET_HUB, "jetTransform": JET_T,
        "blades": [[r, l] for r, l in BLADES], "wingTones": WING_TONES,
        "rRing": R_RING, "rInner": R_INNER, "rDisc": R_DISC,
        "wordmark": WM, "wordmarkGlyphs": glyph_paths(outfit_xb, NAME, 100, 40), "wordmarkWidth": WM_W, "wordmarkCap": WM_CAP,
        "tagline": TG, "taglineWidth": TG_W, "taglineCap": TG_CAP, "taglineGap": TG_GAP,
        # Top-view aircraft, kept for the orbit loader
        "plane": ("M32 4C34.2 4 35.4 6.4 35.4 10V24.5L58.5 38.2C59.6 38.9 60 39.6 60 40.8V43L35.4 36V49.5L42.6 54.6"
                  "C43.2 55 43.4 55.5 43.4 56.2V58L32 55L20.6 58V56.2C20.6 55.5 20.8 55 21.4 54.6L28.6 49.5V36"
                  "L4 43V40.8C4 39.6 4.4 38.9 5.5 38.2L28.6 24.5V10C28.6 6.4 29.8 4 32 4Z"),
    }, fh)


def svg(w, h, body, title, vb=None):
    vb = vb or f"0 0 {w:.1f} {h:.1f}"
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{w:.0f}" height="{h:.0f}" '
            f'role="img" aria-label="{title}"><title>{title}</title>{body}</svg>')


def write(name, content):
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh:
        fh.write(content)


def placed_crest(tone, x, y, height, p="c", color=None):
    """Crest with its bounding box's top-left at (x, y), scaled to `height`."""
    s = height / VB[3]
    fill = f' fill="{color}" color="{color}"' if color else ""
    return f'<g transform="translate({x - VB[0] * s:.2f} {y - VB[1] * s:.2f}) scale({s:.4f})"{fill}>{crest(p, tone)}</g>'


def crest_w(height):
    return height * VB[2] / VB[3]


def word(fill, x, baseline, scale):
    return f'<g fill="{fill}" transform="translate({x:.2f} {baseline:.2f}) scale({scale:.4f})">{WM}</g>'


def tag(fill, x, baseline, scale):
    return f'<g fill="{fill}" transform="translate({x:.2f} {baseline:.2f}) scale({scale:.4f})">{TG}</g>'


TONES = {  # name: (crest tone, crest colour for mono, name colour, tagline colour)
    "": ("light", None, NAVY, TEAL),
    "-reverse": ("dark", None, WHITE, TEAL_LT),
    "-mono-ink": ("mono", NAVY, NAVY, NAVY),
    "-mono-white": ("mono", WHITE, WHITE, WHITE),
}

# Marks (crest alone)
for suffix, (ct, cc, _, _) in TONES.items():
    fill = f' fill="{cc}" color="{cc}"' if cc else ""
    write(f"purvi-mark{suffix}.svg", f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{VB_S}" width="{VB[2]}" height="{VB[3]}" role="img" '
                                     f'aria-label="Purvi Aerospace LLC"><title>Purvi Aerospace LLC</title><g{fill}>{crest("m", ct)}</g></svg>')

# App icon / favicon: the roundel on navy
s = 380 / RVB[2]
write("purvi-app-icon.svg", svg(512, 512, f'<rect width="512" height="512" rx="112" fill="{NAVY}"/>'
                                          f'<g transform="translate(256 256) scale({s:.4f})">{roundel_full("a", "light")}</g>', "Purvi Aerospace LLC"))

# Horizontal lockup: crest height M; name cap = 0.27 M; tagline justified to the name below it
M = 120
ws = (M * 0.27) / WM_CAP
gap = M * 0.16
CW = crest_w(M)
text_h = (WM_CAP + TG_GAP + TG_CAP) * ws
b1 = (M - text_h) / 2 + WM_CAP * ws
b2 = b1 + (TG_GAP + TG_CAP) * ws
W = CW + gap + WM_W * ws
for suffix, (ct, cc, nc, tc) in TONES.items():
    if suffix in ("", "-reverse"):
        write(f"purvi-logo-tagline{suffix}.svg", svg(W, M, placed_crest(ct, 0, 0, M, color=cc) + word(nc, CW + gap, b1, ws) + tag(tc, CW + gap, b2, ws),
                                                     "Purvi Aerospace LLC — Keeping fleets flying."))
    # Name only (a little larger, as components/Logo.tsx sets it), centred on the crest
    wsn = (M * 0.3) / WM_CAP
    write(f"purvi-logo{suffix}.svg", svg(CW + gap + WM_W * wsn, M, placed_crest(ct, 0, 0, M, color=cc)
                                         + word(nc, CW + gap, M / 2 + WM_CAP * wsn / 2, wsn), "Purvi Aerospace LLC"))

# Stacked: crest over name over tagline, centred
SM = 160
sws = ws * 1.25
SW = max(crest_w(SM), WM_W * sws) + 20
SH = SM + 34 + (WM_CAP + TG_GAP + TG_CAP) * sws + 6
for suffix, (ct, cc, nc, tc) in list(TONES.items())[:2]:
    nb = SM + 34 + WM_CAP * sws
    write(f"purvi-logo-stacked{suffix}.svg",
          svg(SW, SH, placed_crest(ct, (SW - crest_w(SM)) / 2, 0, SM, color=cc) + word(nc, (SW - WM_W * sws) / 2, nb, sws)
              + tag(tc, (SW - WM_W * sws) / 2, nb + (TG_GAP + TG_CAP) * sws, sws), "Purvi Aerospace LLC"))

write("purvi-wordmark.svg", svg(WM_W * ws, WM_CAP * ws + 2, word(NAVY, 0, WM_CAP * ws, ws), "Purvi Aerospace LLC"))

# ───────── Social share image 1200×630 ─────────
og = [f'<defs><radialGradient id="g" cx=".85" cy=".15" r=".9"><stop offset="0" stop-color="{ROYAL}" stop-opacity=".45"/>'
      f'<stop offset="1" stop-color="{NAVY}" stop-opacity="0"/></radialGradient>'
      f'<linearGradient id="rule" x1="0" x2="1"><stop offset="0" stop-color="{GOLD}"/><stop offset="1" stop-color="{GOLD}" stop-opacity="0"/></linearGradient></defs>',
      f'<rect width="1200" height="630" fill="{NAVY}"/><rect width="1200" height="630" fill="url(#g)"/>',
      placed_crest("dark", 80, 70, 110),
      word(WHITE, 80 + crest_w(110) + 22, 70 + 55 - 2, ws * 1.0), tag(TEAL_LT, 80 + crest_w(110) + 22, 70 + 55 - 2 + (TG_GAP + TG_CAP) * ws, ws)]
hs = 1.02
for i, line in enumerate(["Keeping fleets", "flying."]):
    d, w, cap = text_path(outfit_xb, line, 100, -10)
    og.append(f'<g fill="{WHITE if i == 0 else "#5FB8FF"}" transform="translate(80 {370 + i * 108}) scale({hs})">{d}</g>')
og.append(f'<rect x="80" y="520" width="360" height="3" fill="url(#rule)"/>')
d, w, cap = text_path(outfit_md, "Aviation consumables, chemicals & spares · UAE", 100, 0)
og.append(f'<g fill="{STEEL}" transform="translate(80 572) scale(.27)">{d}</g>')
write("og-image.svg", svg(1200, 630, "".join(og), "Purvi Aerospace LLC — Keeping fleets flying."))

# ───────── Business cards 3.5×2 in @300dpi ─────────
CWD, CHT = 1050, 600
front = [f'<defs><radialGradient id="bg" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#0B1A6E"/><stop offset="1" stop-color="{NAVY}"/></radialGradient></defs>',
         f'<rect width="{CWD}" height="{CHT}" fill="url(#bg)"/>',
         f'<rect x="24" y="24" width="{CWD - 48}" height="{CHT - 48}" rx="10" fill="none" stroke="{GOLD}" stroke-opacity=".55" stroke-width="2"/>',
         placed_crest("dark", CWD / 2 - crest_w(170) / 2, 110, 170)]
fw = ws * 1.15
front.append(word(WHITE, CWD / 2 - WM_W * fw / 2, 380, fw))
front.append(tag(TEAL_LT, CWD / 2 - WM_W * fw / 2, 380 + (TG_GAP + TG_CAP) * fw, fw))
write("business-card-front.svg", svg(CWD, CHT, "".join(front), "Business card — front"))

back = [f'<rect width="{CWD}" height="{CHT}" fill="{WHITE}"/>',
        f'<rect y="{CHT - 14}" width="{CWD}" height="10" fill="{ROYAL}"/><rect y="{CHT - 4}" width="{CWD}" height="4" fill="{GOLD}"/>',
        placed_crest("light", 80, 64, 76), word(NAVY, 80 + crest_w(76) + 16, 64 + 38 + WM_CAP * ws * 0.62 / 2, ws * 0.62)]
y = 300
for s_, f_, sz, col in [("[Full Name]", outfit_sb, 0.42, NAVY), ("[Job Title]", outfit_md, 0.25, SLATE)]:
    d, _, _ = text_path(f_, s_, 100)
    back.append(f'<g fill="{col}" transform="translate(80 {y}) scale({sz})">{d}</g>')
    y += 100 * sz + 20
y += 20
for s_ in ["[+971 XX XXX XXXX]", "[name]@purviaero.com", "purviaero.com"]:
    d, _, _ = text_path(outfit_md, s_, 100)
    back.append(f'<g fill="{NAVY}" transform="translate(80 {y}) scale(.22)">{d}</g>')
    y += 36
write("business-card-back.svg", svg(CWD, CHT, "".join(back), "Business card — back"))
print("ok")
