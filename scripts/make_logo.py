"""Purvi Aerospace LLC brand files, v2: the approved PA monogram + gold globe logo (scripts/logo_final.py).

Run:  node scripts/globe_land.mjs  ->  py scripts/make_logo.py  ->  npm run brand
Writes:
  public/brand/*.svg   web + download artwork (transparent; the logo always sits on white)
  lib/logo.json        every layout as SVG markup, plus the logo's pieces for the intro animation
  lib/logo-mini.json   just what client components need (version, aspect ratios, monogram, orbit)

The master artwork the boss approved stays in brand-src/logo-final/ (full-detail globe). For the web,
the globe's land outline is simplified and anything hidden under the monogram is dropped; it is
indistinguishable at screen sizes and a fraction of the bytes.
"""
import hashlib
import json
import math
import os
import re
import shutil
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import concepts_v5 as c5  # noqa: E402
import logo_final as lf  # noqa: E402  (also switches c5 to the final, darker palette)
import concepts_v4 as c4  # noqa: E402
from concepts_v4 import n, font, measure, cap  # noqa: E402


def tidy(markup):
    """Round path coordinates to 0.1 unit (the font outlines come out with 15 decimals)."""
    num = lambda k: n(round(float(k.group()), 1))  # noqa: E731
    return re.sub(r' d="([^"]+)"', lambda m: ' d="' + re.sub(r"-?\d+(?:\.\d+)?", num, m.group(1)) + '"', markup)


def text(*a, **k):
    t, w = c4.text(*a, **k)
    return tidy(t), w


c5.text = lf.text = text  # every text outline in the logo goes through the rounding
# Fewer outline points on the orbit, base arc and gold rules: smooth at any screen size, a third of the bytes.
c5.swoosh = lambda *a, **k: c4.swoosh(*a, **{"steps": 64, **k})
c5.tapered_bezier = lf.tapered_bezier = lambda *a, **k: c4.tapered_bezier(*a, **{"steps": 24, **k})

ROOT = c5.ROOT
PUB = os.path.join(ROOT, "public", "brand")
NAVY = lf.NAVY
GOLD = "#9C6F1A"
MUTED = "#4A5578"
BLUE = "#0E4DB5"

# ---------------------------------------------------------------- web globe


def _rings(d):
    for ring in d.split("M")[1:]:
        pts = [tuple(map(float, p.split(","))) for p in ring.rstrip("Z").split("L") if p]
        if pts:
            yield pts


def _rdp(pts, eps):
    if len(pts) < 3:
        return pts
    (x0, y0), (x1, y1) = pts[0], pts[-1]
    dx, dy = x1 - x0, y1 - y0
    L = math.hypot(dx, dy)
    best, idx = 0.0, 0
    for i in range(1, len(pts) - 1):
        x, y = pts[i]
        dist = abs(dy * x - dx * y + x1 * y0 - y1 * x0) / L if L else math.hypot(x - x0, y - y0)
        if dist > best:
            best, idx = dist, i
    if best <= eps:
        return [pts[0], pts[-1]]
    return _rdp(pts[: idx + 1], eps)[:-1] + _rdp(pts[idx:], eps)


def web_land(eps=0.3, min_size=1.4):
    """Simplified land path. The globe is drawn at cy=300, r=290 and clipped at y=252, so in land
    units (r=100) only rings reaching above y = -16.5 can be seen."""
    clip_y = (252 - 300) / (290 / c5.LAND["r"])
    out = []
    for pts in _rings(c5.LAND["d"]):
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        if min(ys) > clip_y or max(max(xs) - min(xs), max(ys) - min(ys)) < min_size:
            continue
        s = _rdp(pts + [pts[0]], eps)[:-1]
        if len(s) >= 3:
            out.append("M" + "L".join(f"{n(round(x, 1))},{n(round(y, 1))}" for x, y in s) + "Z")
    return "".join(out)


FULL_LAND = c5.LAND["d"]
c5.LAND = {"r": c5.LAND["r"], "d": web_land()}
print(f"globe land: {len(FULL_LAND)} -> {len(c5.LAND['d'])} chars")

# ---------------------------------------------------------------- layouts (x, y, w, h boxes, tight)

P = "__P__"  # gradient/clip id prefix; components replace it per instance


def monogram_layout(p):
    return lf.defs(p) + c5.monogram(p), (160, 220, 1194, 360)


def mark_layout(p):
    return c5.mark_header(p, "light")[0], (150, -10, 1220, 590)


def wordmark_layout(p):
    """PURVI over AEROSPACE LLC, as in the horizontal lockup (LLC is never dropped)."""
    t1 = c5.fit_text(c5.WIDE_XB, "PURVI", 0, 640, 96, 96, f"url(#{p}w)", track=0.07)
    t2, a0, a1 = lf.aerospace_llc(0, 0, 40, NAVY)
    sc = 640 / (a1 - a0)
    t2 = f'<g transform="translate(0 164) scale({n(sc)}) translate({n(-a0)} 0)">{t2}</g>'
    return lf.defs(p) + t1 + t2, (0, 0, 650, 168)


LAYOUTS = {
    "horizontal": lambda p: lf.header(p),
    "stacked": lambda p: lf.logo(p),
    "stackedNoTagline": lambda p: lf.logo(p, tagline=False),
    "mark": mark_layout,
    "monogram": monogram_layout,
    "wordmark": wordmark_layout,
}
PAD = {"horizontal": 6, "stacked": 8, "stackedNoTagline": 8, "mark": 6, "monogram": 4, "wordmark": 2}


def padded(box, pad):
    x, y, w, h = box
    return (x - pad, y - pad, w + 2 * pad, h + 2 * pad)


def mono(markup, color="currentColor"):
    """One-colour version: every gradient and the navy become one fill."""
    markup = re.sub(r'fill="url\(#[^)]+\)"', f'fill="{color}"', markup)
    return markup.replace(f'fill="{NAVY}"', f'fill="{color}"')


def vb(box):
    return " ".join(n(v) for v in box)


def svg(box, body, title="Purvi Aerospace LLC", w=None, h=None, bg=None):
    x, y, bw, bh = box
    rect = f'<rect x="{n(x)}" y="{n(y)}" width="{n(bw)}" height="{n(bh)}" fill="{bg}"/>' if bg else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb(box)}" width="{n(w or bw)}" height="{n(h or bh)}" '
            f'role="img" aria-label="{title}"><title>{title}</title>{rect}{body}</svg>')


def write(name, content):
    with open(os.path.join(PUB, name), "w", encoding="utf-8") as fh:
        fh.write(content)


def placed(name, p, x, y, h):
    """A layout scaled to height h with its top-left at x, y. Returns (svg, width)."""
    body, box = LAYOUTS[name](p)
    bx, by, bw, bh = padded(box, PAD[name])
    s = h / bh
    return f'<g transform="translate({n(x)} {n(y)}) scale({n(s)}) translate({n(-bx)} {n(-by)})">{body}</g>', bw * s


# ---------------------------------------------------------------- lib/logo.json + lib/logo-mini.json

layouts = {}
for name, fn in LAYOUTS.items():
    body, box = fn(P)
    layouts[name] = {"viewBox": vb(padded(box, PAD[name])), "svg": body}

pieces, stacked_box = lf.logo_parts(P)
mono_parts = re.findall(r"<path[^>]*/>", pieces.pop("monogram"))
pieces.update(p=mono_parts[0], a=mono_parts[1], delta=mono_parts[2])
version = hashlib.sha1(json.dumps(layouts, sort_keys=True).encode()).hexdigest()[:8]

logo = {
    "version": version,
    "layouts": layouts,
    # The full stacked logo, piece by piece, in its own coordinates (box below). For the intro.
    "pieces": pieces,
    "piecesViewBox": vb(stacked_box),
    # Geometry the intro animates around: the globe and the orbit ellipse.
    "globe": {"cx": 680, "cy": 300, "r": 290},
    "orbit": {"cx": 655, "cy": 330, "rx": 445, "ry": 322},
}
with open(os.path.join(ROOT, "lib", "logo.json"), "w", encoding="utf-8") as fh:
    json.dump(logo, fh, separators=(",", ":"))


def ratio(name):
    _, _, w, h = padded(LAYOUTS[name](P)[1], PAD[name])
    return round(w / h, 4)


mini = {
    "version": version,
    "ratio": {k: ratio(k) for k in LAYOUTS},
    "monogram": {"viewBox": layouts["monogram"]["viewBox"], "svg": layouts["monogram"]["svg"]},
    "orbit": re.search(r'd="([^"]+)"', c5.orbit(P)).group(1),
}
with open(os.path.join(ROOT, "lib", "logo-mini.json"), "w", encoding="utf-8") as fh:
    json.dump(mini, fh, separators=(",", ":"))

# ---------------------------------------------------------------- public/brand

for f in os.listdir(PUB):
    if f.endswith(".svg"):
        os.remove(os.path.join(PUB, f))

FILES = {
    "purvi-logo.svg": "horizontal",
    "purvi-logo-stacked.svg": "stacked",
    "purvi-logo-stacked-no-tagline.svg": "stackedNoTagline",
    "purvi-mark.svg": "mark",
    "purvi-monogram.svg": "monogram",
    "purvi-wordmark.svg": "wordmark",
}
for fname, name in FILES.items():
    body, box = LAYOUTS[name]("a")
    write(fname, svg(padded(box, PAD[name]), body))
for fname, name in {"purvi-logo-mono-ink.svg": "horizontal", "purvi-logo-stacked-mono-ink.svg": "stacked",
                    "purvi-mark-mono-ink.svg": "mark"}.items():
    body, box = LAYOUTS[name]("a")
    write(fname, svg(padded(box, PAD[name]), mono(body, NAVY)))

# Master artwork (full-detail globe, white background), exactly as approved.
for f in ["purvi-aerospace-llc-logo.svg", "purvi-aerospace-llc-logo-transparent.svg"]:
    shutil.copyfile(os.path.join(ROOT, "brand-src", "logo-final", f), os.path.join(PUB, f))

# App icon / favicon: the PA monogram alone (the globe's land turns to mush below ~48 px).
body, box = monogram_layout("i")
bx, by, bw, bh = padded(box, PAD["monogram"])
s = 400 / bw
write("purvi-app-icon.svg", svg((0, 0, 512, 512),
      f'<rect width="512" height="512" rx="112" fill="#ffffff"/>'
      f'<g transform="translate(56 {n(256 - bh * s / 2)}) scale({n(s)}) translate({n(-bx)} {n(-by)})">{body}</g>'))

# ---------------------------------------------------------------- type for OG image and cards

DISPLAY = font("Archivo-VF.ttf", wght=800, wdth=112)
BODY_SB = font("Manrope.ttf", wght=600)
BODY_B = font("Manrope.ttf", wght=700)


def line(fnt, s, x, baseline, capH, fill, track=0.0):
    size = capH / cap(fnt, 1)
    t, w = text(fnt, s, size, x, baseline, fill, track * size)
    return t, w


def tapered(x0, x1, y, thick, p):
    return f'<path d="{lf.tapered_bezier((x0, y), ((2*x0+x1)/3, y), ((x0+2*x1)/3, y), (x1, y), thick, 0.6)}" fill="url(#{p}g)"/>'


# OG / Twitter card, 1200 x 630, white.
og = ['<rect width="1200" height="630" fill="#ffffff"/>', lf.defs("o")]
g, gw = placed("stacked", "o", 56, 135, 360)
og.append(g)
x = 56 + gw + 62
og.append(f'<rect x="{n(x - 26)}" y="150" width="2" height="330" fill="#E1E6F0"/>')
y = 236
for s_ in ["Aviation consumables,", "chemicals & spares."]:
    t, _ = line(DISPLAY, s_, x, y, 25, NAVY)
    og.append(t)
    y += 46
og.append(tapered(x, x + 260, y - 8, 5, "o"))
y += 44
for s_ in ["Batch-traced and shelf-life verified.", "Shipped worldwide from the UAE."]:
    t, _ = line(BODY_SB, s_, x, y, 17, MUTED)
    og.append(t)
    y += 34
t, _ = line(BODY_B, "purviaero.com", x, y + 26, 17, BLUE)
og.append(t)
write("og-image.svg", svg((0, 0, 1200, 630), "".join(og), "Purvi Aerospace LLC — Keeping Fleets Flying."))

# Business cards, 3.5 x 2 in @ 300 dpi, white.
CW, CH = 1050, 600
front = ['<rect width="1050" height="600" fill="#ffffff"/>', lf.defs("f")]
g, gw = placed("stacked", "f", 0, 70, 460)
front.append(f'<g transform="translate({n((CW - gw) / 2)} 0)">{g}</g>')
write("business-card-front.svg", svg((0, 0, CW, CH), "".join(front), "Purvi Aerospace LLC business card, front"))

back = ['<rect width="1050" height="600" fill="#ffffff"/>', lf.defs("b")]
g, _ = placed("horizontal", "b", 72, 60, 96)
back.append(g)
y = 300
for s_, fnt, ch, col in [("[Full Name]", DISPLAY, 30, NAVY), ("[Job Title]", BODY_SB, 17, MUTED)]:
    t, _ = line(fnt, s_, 80, y, ch, col)
    back.append(t)
    y += ch + 30
y += 18
for s_ in ["[+971 XX XXX XXXX]", "[name]@purviaero.com", "purviaero.com"]:
    t, _ = line(BODY_SB, s_, 80, y, 16, NAVY)
    back.append(t)
    y += 36
back.append(tapered(80, 980, 560, 6, "b"))
write("business-card-back.svg", svg((0, 0, CW, CH), "".join(back), "Purvi Aerospace LLC business card, back"))

print("version", version)
for f in ["logo.json", "logo-mini.json"]:
    print(f, os.path.getsize(os.path.join(ROOT, "lib", f)))
for f in sorted(os.listdir(PUB)):
    if f.endswith(".svg"):
        print(f, os.path.getsize(os.path.join(PUB, f)))
