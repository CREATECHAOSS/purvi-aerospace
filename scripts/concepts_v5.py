"""Logo options v5: built to the boss's reference (PA monogram + gold globe + orbit, wide PURVI,
AEROSPACE LLC between gold rules, italic tagline, gold base arc), plus his feathered-wing sketch.
Run: node scripts/globe_land.mjs  ->  py scripts/concepts_v5.py  ->  node scripts/concepts_v4_png.mjs v5
Coordinates follow the reference artwork (about 1536 x 1000 units).
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import concepts_v4 as v4  # noqa: E402  (shared text/shape helpers)
from concepts_v4 import n, font, text, measure, cap, swoosh, tapered_bezier, gold_grad, INK  # noqa: E402

ROOT = v4.ROOT
OUT = os.path.join(ROOT, "brand-src", "concepts", "v5")
LAND = json.load(open(os.path.join(OUT, "globe-land.json"), encoding="utf-8"))

WIDE_XB = font("Archivo-VF.ttf", wght=800, wdth=125)
WIDE_MD = font("Archivo-VF.ttf", wght=500, wdth=125)
TAG = font("Manrope.ttf", wght=600)
TAGLINE = "Keeping Fleets Flying."


# ---------------------------------------------------------------- paint

def defs(p, tone):
    if tone == "light":
        blue = [("0", "#0A2C8F"), (".32", "#1C78E6"), (".52", "#0A2A86"), (".74", "#2386EE"), ("1", "#08206E")]
        word = [("0", "#0B2F96"), (".45", "#1B6FDB"), ("1", "#071E6A")]
    else:
        blue = [("0", "#2E7BEA"), (".32", "#7CC2FF"), (".52", "#2B74E2"), (".74", "#8ACBFF"), ("1", "#2463D6")]
        word = [("0", "#FFFFFF"), (".5", "#E4EEFB"), ("1", "#B9CDEA")]
    st = lambda s: "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in s)
    return (f'<defs>{gold_grad(p+"g", False)}{gold_grad(p+"gv")}'
            f'<linearGradient id="{p}b" x1="0" y1="0" x2="1" y2="1">{st(blue)}</linearGradient>'
            f'<linearGradient id="{p}w" x1="0" y1="0" x2="0" y2="1">{st(word)}</linearGradient>'
            f'<clipPath id="{p}top"><rect x="0" y="-400" width="2000" height="652"/></clipPath></defs>')


# ---------------------------------------------------------------- pieces (reference coordinates)

P_PATH = ("M282 250 L720 250 C800 250 856 287 850 338 C844 402 788 455 718 455 L425 455 L332 548 L172 566 "
          "L366 382 L716 382 C742 382 760 370 761 355 C762 341 746 330 720 330 L333 330 Z")
A_PATH = ("M1020 232 L1342 566 L1238 566 L1020 372 L906 470 C842 526 700 550 508 568 "
          "C762 500 902 382 1020 232 Z")
DELTA = "M1020 398 L1182 560 C1080 522 950 522 834 556 Z"


def globe(p, cx=680, cy=300, r=290, clip=True):
    s = r / LAND["r"]
    g = f'<path d="{LAND["d"]}" fill="url(#{p}gv)" transform="translate({cx} {cy}) scale({n(s)})"/>'
    return f'<g clip-path="url(#{p}top)">{g}</g>' if clip else g


def orbit(p):
    return f'<path d="{swoosh(655, 330, 445, 322, 0, 148, 333, 11, 1.5, ease=0.9)}" fill="url(#{p}g)"/>'


def monogram(p):
    return (f'<path d="{P_PATH}" fill="url(#{p}b)"/><path d="{A_PATH}" fill="url(#{p}b)"/>'
            f'<path d="{DELTA}" fill="url(#{p}gv)"/>')


def wing(p, root, scale=1.0, mirror=False):
    """Feathered wing from the boss's sketch: separated curved feathers, longest on top, gold leading edge."""
    out = []
    for i in range(6):
        rx, ry = -i * 17 - i * i * 2, i * 52
        L = 380 - i * 50
        a = math.radians(-30 + i * 3)
        ex, ey = rx + L * math.cos(a), ry + L * math.sin(a)
        c1 = (rx + L * 0.35 * math.cos(a - 0.22), ry + L * 0.35 * math.sin(a - 0.22))
        c2 = (rx + L * 0.75 * math.cos(a - 0.12), ry + L * 0.75 * math.sin(a - 0.12))
        d = tapered_bezier((rx, ry), c1, c2, (ex, ey), 44 - i * 2, 18, ease=0.8)
        d += f" M{n(ex)} {n(ey)} m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0"
        out.append(f'<path d="{d}" fill="url(#{p}{"g" if i == 0 else "b"})"/>')
    tf = f'translate({n(root[0])} {n(root[1])}) scale({n(-scale if mirror else scale)} {n(scale)})'
    return f'<g transform="{tf}">{"".join(out)}</g>'


def gold_rule(p, x0, x1, y, thick=6):
    """Line that tapers to a point at its outer end."""
    outer, inner = (x0, x1) if x0 < x1 else (x0, x1)
    return f'<path d="{tapered_bezier((x0, y), ((2*x0+x1)/3, y), ((x0+2*x1)/3, y), (x1, y), 0.6, thick)}" fill="url(#{p}g)"/>'


def base_arc(p, cx=785, top=912, half=560, drop=78):
    rx = half / math.cos(math.radians(24))
    ry = drop / (1 - math.sin(math.radians(24)))
    cy = top + ry
    left = swoosh(cx, cy, rx, ry, 0, 204, 270, 0.6, 7)
    right = swoosh(cx, cy, rx, ry, 0, 270, 336, 7, 0.6)
    return f'<path d="{left}" fill="url(#{p}g)"/><path d="{right}" fill="url(#{p}g)"/>'


def fit_text(fnt, s, x0, x1, baseline, capH, fill, justify=True, skew=0, track=None):
    """justify: spread letters to fill x0..x1. track (em): keep that spacing and stretch the
    letters horizontally to fill instead, like an extended face."""
    size = capH / cap(fnt, 1)
    if track is not None:
        w = measure(fnt, s, size, track * size)
        sx = (x1 - x0) / w
        t, _ = text(fnt, s, size, 0, 0, fill, track * size)
        return f'<g transform="translate({n(x0)} {n(baseline)}) scale({n(sx)} 1)">{t}</g>'
    w = measure(fnt, s, size)
    tr = (x1 - x0 - w) / (len(s) - 1) if justify else 0
    if not justify:
        x0 = (x0 + x1) / 2 - w / 2
    t, _ = text(fnt, s, size, x0, baseline, fill, tr)
    if skew:
        cx = (x0 + x1) / 2
        t = f'<g transform="translate({n(cx)} {baseline}) skewX({skew}) translate({n(-cx)} {-baseline})">{t}</g>'
    return t


def name_block(p, tone, tagline=True, rules=True, y0=595):
    sub = INK if tone == "light" else "#ffffff"
    tag = "#0A1F7A" if tone == "light" else "#BFE3FF"
    parts = [fit_text(WIDE_XB, "PURVI", 200, 1336, y0 + 135, 135, f"url(#{p}w)", track=0.07)]
    parts.append(fit_text(WIDE_MD, "AEROSPACE LLC", 268, 1282, y0 + 205, 42, sub, track=0.42))
    if rules:
        parts += [gold_rule(p, 238, 24, y0 + 186), gold_rule(p, 1310, 1512, y0 + 186)]
    if tagline:
        parts.append(fit_text(TAG, TAGLINE, 200, 1336, y0 + 282, 44, tag, justify=False, skew=-12))
        parts.append(base_arc(p, top=y0 + 318))
    return "".join(parts)


# ---------------------------------------------------------------- versions

def v_reference(p, tone):
    """1 · As per the boss's reference, with LLC and our tagline."""
    body = defs(p, tone) + orbit(p) + globe(p) + monogram(p) + name_block(p, tone)
    return body, (0, 0, 1536, 1010)


def v_wings(p, tone):
    """2 · Reference + the sketched feathered wings rising either side of the globe."""
    body = (defs(p, tone) + wing(p, (1060, 60), 0.78) + wing(p, (300, 60), 0.78, mirror=True)
            + globe(p) + monogram(p) + name_block(p, tone))
    return body, (0, -160, 1536, 1170)


def v_clean(p, tone):
    """3 · Cleaner cut: same PA + globe + orbit, no tagline or base arc, for everyday use."""
    body = defs(p, tone) + orbit(p) + globe(p) + monogram(p) + name_block(p, tone, tagline=False)
    return body, (0, 0, 1536, 830)


def v_wing_globe(p, tone):
    """4 · No monogram: full gold globe held by the feathered wings, wide PURVI below."""
    ring = f'<circle cx="768" cy="330" r="214" fill="none" stroke="url(#{p}g)" stroke-width="7"/>'
    disc = f'<circle cx="768" cy="330" r="210" fill="url(#{p}b)"/>'
    body = (defs(p, tone) + wing(p, (955, 250), 0.95) + wing(p, (581, 250), 0.95, mirror=True)
            + disc + globe(p, 768, 330, 196, clip=False) + ring
            + name_block(p, tone, y0=600))
    return body, (0, 0, 1536, 1020)


def mark_header(p, tone):
    """PA monogram with globe + orbit only (for the header / icon)."""
    return defs(p, tone) + orbit(p) + globe(p) + monogram(p), (150, -10, 1220, 590)


def mark_wing_globe(p, tone):
    ring = f'<circle cx="768" cy="330" r="214" fill="none" stroke="url(#{p}g)" stroke-width="7"/>'
    disc = f'<circle cx="768" cy="330" r="210" fill="url(#{p}b)"/>'
    return (defs(p, tone) + wing(p, (955, 250), 0.95) + wing(p, (581, 250), 0.95, mirror=True)
            + disc + globe(p, 768, 330, 196, clip=False) + ring), (250, 50, 1036, 500)


def lockup_header(p, tone, markfn=None):
    """Horizontal header lockup: mark left, PURVI / AEROSPACE LLC right."""
    mark, (mx, my, mw, mh) = (markfn or mark_header)(p, tone)
    s = 300 / mh
    sub = INK if tone == "light" else "#ffffff"
    x = mw * s + 40
    t1 = fit_text(WIDE_XB, "PURVI", x, x + 620, 165, 92, f"url(#{p}w)", track=0.07)
    t2 = fit_text(WIDE_MD, "AEROSPACE LLC", x, x + 620, 225, 30, sub, track=0.3)
    body = f'<g transform="scale({n(s)}) translate({-mx} {-my})">{mark}</g>{t1}{t2}'
    return body, (0, 0, x + 640, 300)


VERSIONS = [
    ("1", "As per reference", "The boss's layout, rebuilt cleanly. LLP corrected to LLC; tagline set to ours (can swap).", v_reference),
    ("2", "Reference + wings", "Same, with the feathered wings from the sketch rising either side of the globe.", v_wings),
    ("3", "Clean cut", "PA, globe and orbit without the tagline and base arc: easier on letterheads and the website.", v_clean),
    ("4", "Wings + globe", "No monogram: a gold world globe held by the sketched wings, wide PURVI below.", v_wing_globe),
]


def place(fn, p, tone, x, y, w, h):
    body, (vx, vy, vw, vh) = fn(p, tone)
    s = min(w / vw, h / vh)
    ox, oy = x + (w - vw * s) / 2, y + (h - vh * s) / 2
    return f'<g transform="translate({n(ox)} {n(oy)}) scale({n(s)}) translate({-vx} {-vy})">{body}</g>'


def sheet(key, name, blurb, fn):
    W, H = 1600, 1300
    p = "v" + key
    parts = [f'<rect width="{W}" height="{H}" fill="#ffffff"/>']
    t1, _ = text(v4.LABEL, f"VERSION {key}  ·  {name.upper()}", 26, 60, 64, INK, 2)
    t2, _ = text(v4.LABEL_R, blurb, 22, 60, 102, "#55607A")
    parts += [t1, t2, place(fn, p + "w", "light", 140, 140, 1320, 720)]
    parts.append(f'<rect x="0" y="900" width="800" height="400" fill="{INK}"/>')
    parts.append(place(fn, p + "d", "dark", 60, 940, 680, 320))
    parts.append(f'<rect x="800" y="900" width="800" height="400" fill="#EEF2F8"/>')
    hdr = (lambda q, t: lockup_header(q, t, mark_wing_globe)) if fn is v_wing_globe else lockup_header
    parts.append(place(hdr, p + "h", "light", 850, 950, 700, 120))
    parts.append(f'<rect x="850" y="1110" width="700" height="130" rx="14" fill="{INK}"/>')
    parts.append(place(hdr, p + "k", "dark", 880, 1125, 640, 100))
    t3, _ = text(v4.LABEL_R, "website header lockup  ·  on white and navy", 18, 850, 1275, "#55607A")
    parts.append(t3)
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{"".join(parts)}</svg>'
    path = os.path.join(OUT, f"version-{key}-{name.lower().replace(' ', '-').replace('+', 'and')}.svg")
    open(path, "w", encoding="utf-8").write(svg)
    return path


def overview():
    W, cw, ch = 1600, 800, 560
    H = 120 + 2 * ch
    parts = [f'<rect width="{W}" height="{H}" fill="#ffffff"/>']
    t, _ = text(v4.LABEL, "PURVI AEROSPACE LLC  ·  LOGO VERSIONS IN THE REFERENCE STYLE", 28, 60, 72, INK, 2)
    parts.append(t)
    for i, (key, name, _, fn) in enumerate(VERSIONS):
        x, y = (i % 2) * cw, 120 + (i // 2) * ch
        parts.append(f'<rect x="{x+20}" y="{y+10}" width="{cw-40}" height="{ch-20}" rx="18" fill="#F5F7FB"/>')
        lab, _ = text(v4.LABEL, f"{key} · {name}", 20, x + 46, y + 50, "#55607A", 1)
        parts += [lab, place(fn, f"o{key}", "light", x + 60, y + 70, cw - 120, ch - 110)]
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{"".join(parts)}</svg>'
    path = os.path.join(OUT, "00-overview.svg")
    open(path, "w", encoding="utf-8").write(svg)
    return path


if __name__ == "__main__":
    for v in VERSIONS:
        print(sheet(*v))
    print(overview())
