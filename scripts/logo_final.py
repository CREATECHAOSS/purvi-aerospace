"""Chosen logo: v5 version 1 (boss's PA + gold globe reference), refined per feedback 2026-11-10:
darker gold, deeper blue, AEROSPACE LLC bigger/bolder and set tight. White background.
Run: node scripts/globe_land.mjs -> py scripts/logo_final.py -> node scripts/logo_final_png.mjs
Output: brand-src/logo-final/
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import concepts_v5 as c5  # noqa: E402
from concepts_v4 import n, font, text, measure, cap, tapered_bezier  # noqa: E402

OUT = os.path.join(c5.ROOT, "brand-src", "logo-final")
os.makedirs(OUT, exist_ok=True)

BOLD = font("Archivo-VF.ttf", wght=800, wdth=125)
TAG = font("Manrope.ttf", wght=700)
NAVY = "#04165A"


def stops(s):
    return "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in s)


GOLD = [("0", "#D2A84A"), (".45", "#9C6F1A"), (".6", "#7A5410"), ("1", "#B88A2E")]
BLUE = [("0", "#05196A"), (".32", "#0E4DB5"), (".52", "#04165E"), (".74", "#125BC4"), ("1", "#03114A")]
WORD = [("0", "#072581"), (".45", "#0D47AC"), ("1", "#03124F")]


def defs(p, tone="light"):
    return (f'<defs><linearGradient id="{p}g" x1="0" y1="0" x2="1" y2="0">{stops(GOLD)}</linearGradient>'
            f'<linearGradient id="{p}gv" x1="0" y1="0" x2="0" y2="1">{stops(GOLD)}</linearGradient>'
            f'<linearGradient id="{p}b" x1="0" y1="0" x2="1" y2="1">{stops(BLUE)}</linearGradient>'
            f'<linearGradient id="{p}w" x1="0" y1="0" x2="0" y2="1">{stops(WORD)}</linearGradient>'
            f'<clipPath id="{p}top"><rect x="0" y="-400" width="2000" height="652"/></clipPath></defs>')


c5.defs = defs  # header mark etc. pick up the darker palette


def aerospace_llc(cx, baseline, capH, fill, track=0.1, gap=0.6):
    """AEROSPACE LLC as one tight, heavy line, centred on cx. Returns (svg, x0, x1)."""
    size = capH / cap(BOLD, 1)
    w1 = measure(BOLD, "AEROSPACE", size, track * size)
    w2 = measure(BOLD, "LLC", size, track * size)
    total = w1 + gap * size + w2
    x0 = cx - total / 2
    a, _ = text(BOLD, "AEROSPACE", size, x0, baseline, fill, track * size)
    b, _ = text(BOLD, "LLC", size, x0 + w1 + gap * size, baseline, fill, track * size)
    return a + b, x0, x0 + total


def rule(p, x0, x1, y, thick=8):
    return f'<path d="{tapered_bezier((x0, y), ((2*x0+x1)/3, y), ((x0+2*x1)/3, y), (x1, y), 0.8, thick)}" fill="url(#{p}g)"/>'


def logo_parts(p, tagline=True):
    """The full logo as named pieces, in drawing order (the site's intro animates them one by one)."""
    parts = {"defs": defs(p), "orbit": c5.orbit(p), "globe": c5.globe(p), "monogram": c5.monogram(p)}
    parts["purvi"] = c5.fit_text(c5.WIDE_XB, "PURVI", 200, 1336, 730, 135, f"url(#{p}w)", track=0.07)
    capH = 58
    base = 730 + 34 + capH
    t, x0, x1 = aerospace_llc(768, base, capH, NAVY)
    mid = base - capH / 2
    parts.update(aerospace=t, ruleL=rule(p, x0 - 30, 40, mid), ruleR=rule(p, x1 + 30, 1496, mid))
    h = base + 40
    if tagline:
        tb = base + 88
        parts["tagline"] = c5.fit_text(TAG, c5.TAGLINE, 200, 1336, tb, 46, NAVY, justify=False, skew=-12)
        parts["baseArc"] = c5.base_arc(p, top=tb + 38)
        h = tb + 38 + 90
    return parts, (0, 0, 1536, h)


def logo(p, tagline=True):
    parts, box = logo_parts(p, tagline)
    return "".join(parts.values()), box


def header(p):
    mark, (mx, my, mw, mh) = c5.mark_header(p, "light")
    s = 300 / mh
    x = mw * s + 40
    t1 = c5.fit_text(c5.WIDE_XB, "PURVI", x, x + 640, 168, 96, f"url(#{p}w)", track=0.07)
    t2, a0, a1 = aerospace_llc(0, 0, 40, NAVY)
    sc = 640 / (a1 - a0)
    t2 = f'<g transform="translate({n(x)} 236) scale({n(sc)}) translate({n(-a0)} 0)">{t2}</g>'
    return f'<g transform="scale({n(s)}) translate({-mx} {-my})">{mark}</g>{t1}{t2}', (0, 0, x + 660, 300)


def write(name, body, box, bg=True, pad=40):
    vx, vy, vw, vh = box
    vx, vy, vw, vh = vx - pad, vy - pad, vw + 2 * pad, vh + 2 * pad
    rect = f'<rect x="{n(vx)}" y="{n(vy)}" width="{n(vw)}" height="{n(vh)}" fill="#ffffff"/>' if bg else ""
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{n(vx)} {n(vy)} {n(vw)} {n(vh)}" '
           f'width="{n(vw)}" height="{n(vh)}" role="img" aria-label="Purvi Aerospace LLC">'
           f'<title>Purvi Aerospace LLC</title>{rect}{body}</svg>')
    path = os.path.join(OUT, name)
    open(path, "w", encoding="utf-8").write(svg)
    print(path)


if __name__ == "__main__":
    write("purvi-aerospace-llc-logo.svg", *logo("f"))
    write("purvi-aerospace-llc-logo-transparent.svg", *logo("t"), bg=False)
    write("purvi-aerospace-llc-logo-no-tagline.svg", *logo("n", tagline=False))
    write("purvi-aerospace-llc-header.svg", *header("h"), pad=24)
