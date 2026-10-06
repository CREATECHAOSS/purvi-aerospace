"""Brand direction boards (v2). Output: brand-src/concepts/*.svg"""
import os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = os.path.join(ROOT, "brand-src", "fonts")
OUT = os.path.join(ROOT, "brand-src", "concepts")
os.makedirs(OUT, exist_ok=True)
_cache = {}


def font(name, wght):
    k = (name, wght)
    if k not in _cache:
        _cache[k] = instantiateVariableFont(TTFont(os.path.join(F, name)), {"wght": wght})
    return _cache[k]


def text(fnt, s, size, x, y, fill, tracking=0, anchor="start"):
    gs = fnt.getGlyphSet()
    cmap = fnt.getBestCmap()
    sc = size / fnt["head"].unitsPerEm
    adv = []
    total = 0
    for i, ch in enumerate(s):
        w = gs[cmap[ord(ch)]].width * sc
        adv.append(w)
        total += w + (tracking * size / 1000 if i < len(s) - 1 else 0)
    if anchor == "middle":
        x -= total / 2
    pen = SVGPathPen(gs)
    cx = x
    for i, ch in enumerate(s):
        gs[cmap[ord(ch)]].draw(TransformPen(pen, (sc, 0, 0, -sc, cx, y)))
        cx += adv[i] + tracking * size / 1000
    return f'<path fill="{fill}" d="{pen.getCommands()}"/>', total


# Marks on a 64-unit grid; visual box ~ x 8..56, y 8..56
def mark_a(c1, c2, gid):
    """Contrail: italic stem + one continuous bowl stroke whose tail streams out as a contrail."""
    return (
        f'<defs><linearGradient id="{gid}" gradientUnits="userSpaceOnUse" x1="4" y1="0" x2="52" y2="0">'
        f'<stop offset="0" stop-color="{c2}" stop-opacity="0"/><stop offset=".45" stop-color="{c2}"/></linearGradient></defs>'
        f'<path d="M4 39.5 H36 C45.5 39.5 51 33.5 51 26.5 C51 19.5 45.5 13.5 36 13.5 H24" fill="none" stroke="url(#{gid})" stroke-width="7" stroke-linecap="round"/>'
        f'<path d="M24 13.5 L19.5 53" fill="none" stroke="{c1}" stroke-width="7.4" stroke-linecap="round"/>'
    )


def mark_b(c1, c2, gid):
    """Droplet: rounded stem + liquid-drop bowl with a round counter."""
    return (
        f'<rect x="12" y="8" width="11" height="48" rx="5.5" fill="{c1}"/>'
        f'<path fill="{c2}" fill-rule="evenodd" d="M25 8 H38 C47.4 8 55 15.6 55 25 C55 34.4 47.4 42 38 42 C31 42 25 36.5 25 29 Z '
        f'M38 18.5 A6.5 6.5 0 1 0 38 31.5 A6.5 6.5 0 1 0 38 18.5 Z"/>'
    )


def mark_c(c1, c2, gid):
    """Orbit: stem + tilted flight-path ring forming the bowl, passing behind then in front of the stem."""
    ring = f'<ellipse cx="36" cy="25" rx="20" ry="11.5" fill="none" stroke="url(#{gid})" stroke-width="5.5"/>'
    return (
        f'<defs><linearGradient id="{gid}" gradientUnits="userSpaceOnUse" x1="16" y1="0" x2="56" y2="0">'
        f'<stop offset="0" stop-color="{c2}"/><stop offset="1" stop-color="#5fd4ff"/></linearGradient>'
        f'<clipPath id="{gid}f"><rect x="0" y="25" width="64" height="40"/></clipPath></defs>'
        f'<g transform="rotate(-18 36 25)">{ring}</g>'
        f'<rect x="13" y="7" width="10" height="50" rx="5" fill="{c1}"/>'
        f'<g transform="rotate(-18 36 25)"><g clip-path="url(#{gid}f)">{ring}</g></g>'
        f'<circle cx="55" cy="13.5" r="3.2" fill="{c1}"/>'
    )


DIRS = [
    dict(key="a", title="A  CONTRAIL", mood="Aviation blue · open sky · motion",
         font=("Sora.ttf", 600), word="Purvi Aerospace", case="title",
         dark="#0B2545", dark2="#13315C", accent="#3BA7F5", light="#EEF4FB", mid="#8DA9C4",
         ink="#0B2545", mark=mark_a, tagline="Keeping fleets flying."),
    dict(key="b", title="B  DROPLET", mood="Petrol teal · chemistry · precision",
         font=("PlusJakartaSans.ttf", 700), word="purvi", sub="AEROSPACE", case="lower",
         dark="#0C3440", dark2="#124553", accent="#2EC4B6", light="#EEF6F5", mid="#9DB7BD",
         ink="#0C3440", mark=mark_b, tagline="The chemistry of flight."),
    dict(key="c", title="C  ORBIT", mood="Midnight · cobalt · global reach",
         font=("Manrope.ttf", 800), word="PURVI", sub="AEROSPACE", case="upper",
         dark="#0E1735", dark2="#18234A", accent="#3D63FF", light="#F1F3FA", mid="#9AA6C8",
         ink="#0E1735", mark=mark_c, tagline="Supplied for every departure."),
]


def lockup(d, x, y, h, on_dark, gid):
    s = h / 48
    c1 = "#FFFFFF" if on_dark else d["ink"]
    parts = [f'<g transform="translate({x - 8 * s:.1f} {y - 8 * s:.1f}) scale({s:.4f})">{d["mark"](c1, d["accent"], gid)}</g>']
    tx = x + 54 * s
    fn = font(*d["font"])
    if d["case"] == "title":
        p, w = text(fn, d["word"], h * 0.46, tx, y + h * 0.66, c1, tracking=-10)
        parts.append(p)
        return "".join(parts), tx - x + w
    big = 0.62 if d["case"] == "lower" else 0.54
    p, w = text(fn, d["word"], h * big, tx, y + h * 0.58, c1, tracking=(-20 if d["case"] == "lower" else 80))
    parts.append(p)
    p2, w2 = text(font(d["font"][0], 600), d["sub"], h * 0.16, tx + 2, y + h * 0.9,
                  d["accent"] if on_dark else d["mid"], tracking=(560 if d["case"] == "lower" else 600))
    parts.append(p2)
    return "".join(parts), tx - x + max(w, w2)


def board(d):
    W, H = 1600, 900
    lab = font("Manrope.ttf", 600)
    reg = font("Manrope.ttf", 500)
    g = [f'<rect width="{W}" height="{H}" fill="{d["light"]}"/>',
         f'<rect x="0" y="0" width="1000" height="900" fill="{d["dark"]}"/>',
         f'<circle cx="900" cy="80" r="420" fill="{d["accent"]}" fill-opacity=".10"/>',
         f'<circle cx="900" cy="80" r="260" fill="{d["accent"]}" fill-opacity=".07"/>']
    for t in [text(lab, d["title"], 18, 70, 90, d["accent"], tracking=200), text(reg, d["mood"], 18, 70, 122, d["mid"])]:
        g.append(t[0])
    g.append(lockup(d, 70, 290, 150, True, f'g{d["key"]}1')[0])
    g.append(text(font(d["font"][0], 400), d["tagline"], 42, 72, 560, "#FFFFFF")[0])
    g.append(f'<rect x="72" y="592" width="56" height="4" rx="2" fill="{d["accent"]}"/>')
    g.append(f'<rect x="72" y="700" width="230" height="58" rx="29" fill="{d["accent"]}"/>')
    g.append(text(lab, "Request a quote", 20, 187, 736, d["dark"], anchor="middle")[0])
    g.append(f'<rect x="318" y="700" width="230" height="58" rx="29" fill="none" stroke="#FFFFFF" stroke-opacity=".3"/>')
    g.append(text(lab, "Browse catalogue", 20, 433, 736, "#FFFFFF", anchor="middle")[0])
    g.append(f'<rect x="572" y="711" width="170" height="36" rx="8" fill="#FFFFFF" fill-opacity=".06" stroke="#FFFFFF" stroke-opacity=".15"/>')
    g.append(text(reg, "MIL-PRF-23699", 16, 657, 735, d["mid"], anchor="middle")[0])
    # light side
    g.append(lockup(d, 1080, 120, 64, False, f'g{d["key"]}2')[0])
    for i, (bg, c1, c2) in enumerate([(d["dark"], "#FFFFFF", d["accent"]), (d["accent"], "#FFFFFF", d["dark"])]):
        x0 = 1080 + i * 180
        g.append(f'<rect x="{x0}" y="270" width="150" height="150" rx="34" fill="{bg}"/>')
        g.append(f'<g transform="translate({x0 + 75 - 32 * 1.9:.1f} {270 + 75 - 32 * 1.9:.1f}) scale(1.9)">{d["mark"](c1, c2, "g" + d["key"] + "i" + str(i))}</g>')
    for i, sz in enumerate([40, 24, 16]):
        sc = sz / 48
        g.append(f'<g transform="translate({1450 + i * 46 - 8 * sc:.1f} {325 - 8 * sc:.1f}) scale({sc:.3f})">{d["mark"](d["ink"], d["accent"], "g" + d["key"] + "s" + str(i))}</g>')
    for i, (c, n) in enumerate([(d["dark"], "Primary"), (d["dark2"], "Deep"), (d["accent"], "Accent"), (d["mid"], "Steel"), ("#FFFFFF", "White")]):
        xx = 1080 + i * 98
        g.append(f'<rect x="{xx}" y="500" width="86" height="120" rx="14" fill="{c}" stroke="#000" stroke-opacity=".08"/>')
        g.append(text(lab, n, 14, xx, 645, d["ink"])[0])
        g.append(text(reg, c.upper(), 13, xx, 665, d["mid"])[0])
    g.append(text(lab, "TYPE", 14, 1080, 730, d["mid"], tracking=200)[0])
    nm = d["font"][0].split(".")[0].replace("PlusJakartaSans", "Plus Jakarta Sans")
    g.append(text(font(*d["font"]), "Aa  " + nm, 38, 1080, 785, d["ink"])[0])
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{"".join(g)}</svg>'
    with open(os.path.join(OUT, f'direction-{d["key"]}.svg'), "w", encoding="utf-8") as f:
        f.write(svg)


for d in DIRS:
    board(d)
print("ok")
