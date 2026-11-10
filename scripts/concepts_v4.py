"""Logo options v4 (boss: v3 winged-globe crest is "too airline-ish").
Six directions away from airliners + wings. Output: brand-src/concepts/v4/*.svg
Run: py scripts/concepts_v4.py   then: node scripts/concepts_v4_png.mjs
"""
import math
import os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = os.path.join(ROOT, "brand-src", "fonts")
OUT = os.path.join(ROOT, "brand-src", "concepts", "v4")
os.makedirs(OUT, exist_ok=True)

INK, ROYAL, TEAL, TEAL_L, GOLD = "#020748", "#1474DC", "#00868B", "#2CC4C4", "#C9A13B"
SKY = "#5AA9FF"

_cache = {}


def font(name, **axes):
    k = (name, tuple(sorted(axes.items())))
    if k not in _cache:
        _cache[k] = instantiateVariableFont(TTFont(os.path.join(F, name)), axes)
    return _cache[k]


def measure(fnt, s, size, tracking=0):
    gs, cmap = fnt.getGlyphSet(), fnt.getBestCmap()
    sc = size / fnt["head"].unitsPerEm
    w = sum(gs[cmap[ord(c)]].width * sc for c in s)
    return w + tracking * (len(s) - 1)


def text(fnt, s, size, x, y, fill, tracking=0):
    """Text as outlines. tracking is in px per gap. Returns (svg, width)."""
    gs, cmap = fnt.getGlyphSet(), fnt.getBestCmap()
    sc = size / fnt["head"].unitsPerEm
    pen = SVGPathPen(gs)
    cx = x
    for c in s:
        g = gs[cmap[ord(c)]]
        g.draw(TransformPen(pen, (sc, 0, 0, -sc, cx, y)))
        cx += g.width * sc + tracking
    return f'<path fill="{fill}" d="{pen.getCommands()}"/>', cx - x - tracking


def cap(fnt, size):
    return fnt["OS/2"].sCapHeight * size / fnt["head"].unitsPerEm


def xh(fnt, size):
    return fnt["OS/2"].sxHeight * size / fnt["head"].unitsPerEm


def n(v):
    return f"{v:.2f}".rstrip("0").rstrip(".")


def pol(r, deg):
    a = math.radians(deg)
    return r * math.cos(a), r * math.sin(a)


def swoosh(cx, cy, rx, ry, rot, t0, t1, w0, w1, steps=160, ease=1.0, rs=1.0):
    """Tapered elliptical stroke as a filled outline. Angles in degrees; width eases w0 -> w1."""
    rr = math.radians(rot)
    outer, inner = [], []
    for i in range(steps + 1):
        u = i / steps
        t = math.radians(t0 + (t1 - t0) * u)
        w = w0 + (w1 - w0) * (u ** ease)
        f = rs + (1 - rs) * u
        for lst, k in ((outer, w / 2), (inner, -w / 2)):
            # offset along the ellipse normal
            px, py = rx * f * math.cos(t), ry * f * math.sin(t)
            nx, ny = ry * math.cos(t), rx * math.sin(t)
            L = math.hypot(nx, ny) or 1
            px, py = px + nx / L * k, py + ny / L * k
            lst.append((cx + px * math.cos(rr) - py * math.sin(rr), cy + px * math.sin(rr) + py * math.cos(rr)))
    pts = outer + inner[::-1]
    return "M" + " L".join(f"{n(x)} {n(y)}" for x, y in pts) + " Z"


def star4(cx, cy, r, pinch=0.28):
    """Four-point star with curved (concave) sides."""
    p = r * pinch
    return (f"M{n(cx)} {n(cy-r)} Q{n(cx+p)} {n(cy-p)} {n(cx+r)} {n(cy)} Q{n(cx+p)} {n(cy+p)} {n(cx)} {n(cy+r)} "
            f"Q{n(cx-p)} {n(cy+p)} {n(cx-r)} {n(cy)} Q{n(cx-p)} {n(cy-p)} {n(cx)} {n(cy-r)} Z")


def gold_grad(gid, vertical=True):
    x2, y2 = ("0", "1") if vertical else ("1", "0")
    return (f'<linearGradient id="{gid}" x1="0" y1="0" x2="{x2}" y2="{y2}">'
            '<stop offset="0" stop-color="#F6E3A1"/><stop offset=".45" stop-color="#D4A93C"/>'
            '<stop offset=".6" stop-color="#B8892A"/><stop offset="1" stop-color="#E9C66A"/></linearGradient>')


# ---------------------------------------------------------------- marks (box -60..60)

def mark_turbine(p, tone):
    """A · Turbine: jet-engine fan face. Says aerospace parts & engineering, not airline."""
    blades = []
    N = 16
    for i in range(N):
        a = i * 360 / N
        r0, r1 = 13, 44.5
        pts = [pol(r0, a), pol(29, a + 9), pol(r1, a + 30), pol(r1, a + 41), pol(28, a + 26), pol(r0, a + 15)]
        (x0, y0), (cx1, cy1), (x1, y1), (x2, y2), (cx2, cy2), (x3, y3) = pts
        d = (f"M{n(x0)} {n(y0)} Q{n(cx1)} {n(cy1)} {n(x1)} {n(y1)} A{r1} {r1} 0 0 1 {n(x2)} {n(y2)} "
             f"Q{n(cx2)} {n(cy2)} {n(x3)} {n(y3)} A{r0} {r0} 0 0 0 {n(x0)} {n(y0)} Z")
        blades.append(f'<path d="{d}" fill="url(#{p}bl)"/>')
    spiral = swoosh(0, 0, 7.5, 7.5, 0, 200, 470, 0.4, 3.2, ease=1.4)
    return (
        f'<defs>{gold_grad(p+"g")}'
        f'<radialGradient id="{p}d" cx=".5" cy=".5" r=".5"><stop offset=".25" stop-color="#03104F"/><stop offset="1" stop-color="{INK}"/></radialGradient>'
        f'<linearGradient id="{p}bl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7FE3E3"/><stop offset=".5" stop-color="{ROYAL}"/><stop offset="1" stop-color="#0B3E9E"/></linearGradient>'
        f'<radialGradient id="{p}h" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#D6DEEA"/><stop offset="1" stop-color="#8E9BB3"/></radialGradient></defs>'
        f'<circle r="55" fill="url(#{p}g)"/><circle r="50.5" fill="url(#{p}d)"/>'
        f'<circle r="48" fill="none" stroke="#ffffff" stroke-opacity=".18" stroke-width=".8"/>'
        + "".join(blades) +
        f'<circle r="13.5" fill="url(#{p}h)"/><path d="{spiral}" fill="{INK}"/>'
    )


def mark_orbit(p, tone):
    """B · Orbit: globe ringed by a gold orbit with a star. Aerospace (space + world), no aircraft."""
    rot = -22
    back = swoosh(0, 0, 56, 17, rot, 180, 360, 3.2, 3.2)
    front = swoosh(0, 0, 56, 17, rot, 0, 180, 4.6, 2.2, ease=0.8)
    teal = swoosh(0, 0, 47, 13, 18, 200, 330, 0.2, 2.6)
    lines = "".join(
        f'<ellipse rx="{n(36*abs(math.cos(math.radians(k))))}" ry="36" fill="none"/>' for k in (30, 60)
    ) + '<line x1="0" y1="-36" x2="0" y2="36"/>' + "".join(
        f'<ellipse cy="{n(36*math.sin(math.radians(k)))}" rx="{n(36*math.cos(math.radians(k)))}" ry="{n(5*math.cos(math.radians(k)))}" fill="none"/>' for k in (-40, 0, 40)
    )
    sx, sy = pol(1, 0)
    star_pos = (56 * math.cos(math.radians(rot)) * 0.97, 56 * math.sin(math.radians(rot)) * 0.97)
    return (
        f'<defs>{gold_grad(p+"g", False)}'
        f'<radialGradient id="{p}s" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#3B93F0"/><stop offset=".55" stop-color="#0A3A8C"/><stop offset="1" stop-color="#020B4D"/></radialGradient>'
        f'<clipPath id="{p}c"><circle r="36"/></clipPath></defs>'
        f'<path d="{back}" fill="url(#{p}g)" opacity=".85"/>'
        f'<circle r="36" fill="url(#{p}s)"/>'
        f'<g clip-path="url(#{p}c)" stroke="#ffffff" stroke-opacity=".22" stroke-width=".9">{lines}</g>'
        f'<path d="{teal}" fill="{TEAL_L}" opacity=".9"/>'
        f'<path d="{front}" fill="url(#{p}g)"/>'
        f'<path d="{star4(star_pos[0], star_pos[1]-1, 9)}" fill="#ffffff" stroke="{GOLD}" stroke-width=".8"/>'
    )


def mark_shield(p, tone):
    """C · Shield: classic crest shield; a rising trajectory and star inside. Formal, aerospace-industrial."""
    sh = "M-42 -48 Q0 -56 42 -48 L42 2 C42 30 22 46 0 57 C-22 46 -42 30 -42 2 Z"
    inner = "M-36 -42.5 Q0 -49.5 36 -42.5 L36 2 C36 26 19 40 0 50 C-19 40 -36 26 -36 2 Z"
    arc = swoosh(-46, 42, 82, 74, 0, 278, 352, 0.6, 9, ease=1.3)
    arc2 = swoosh(-46, 42, 70, 62, 0, 282, 345, 0.4, 4.5, ease=1.3)
    return (
        f'<defs>{gold_grad(p+"g")}'
        f'<linearGradient id="{p}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0F4FB0"/><stop offset="1" stop-color="{INK}"/></linearGradient>'
        f'<clipPath id="{p}c"><path d="{inner}"/></clipPath></defs>'
        f'<path d="{sh}" fill="url(#{p}g)"/><path d="{inner}" fill="url(#{p}f)"/>'
        f'<g clip-path="url(#{p}c)"><path d="{arc2}" fill="{TEAL_L}" opacity=".85"/><path d="{arc}" fill="#ffffff"/>'
        + "".join(f'<path d="{star4(x, y, r)}" fill="url(#{p}g)"/>' for x, y, r in ((-20, -30, 3.2), (-6, -21, 2.2), (-24, -12, 2.0)))
        + f'</g><path d="{star4(28, -36, 11.5)}" fill="#ffffff" stroke="url(#{p}g)" stroke-width="1.2"/>'
    )


def mark_vortex(p, tone):
    """F · Vortex: three tapered swirls (wing-tip vortex / turbine motion). Abstract, smooth."""
    cols = [ROYAL if tone == "light" else SKY, TEAL_L, f"url(#{p}g)"]
    out = [f'<defs>{gold_grad(p+"g")}</defs>']
    for i, c in enumerate(cols):
        d = swoosh(0, 0, 50, 50, i * 120, 0, 230, 0.5, 17, ease=1.5, rs=0.22)
        out.append(f'<path d="{d}" fill="{c}"/>')
    return "".join(out)


MARKS = {"turbine": mark_turbine, "orbit": mark_orbit, "shield": mark_shield, "vortex": mark_vortex}


def place(fn, p, tone, cx, cy, size):
    s = size / 120
    return f'<g transform="translate({n(cx)} {n(cy)}) scale({n(s)})">{fn(p, tone)}</g>'


# ---------------------------------------------------------------- lockups
# Each returns (svg, width, height) drawn from (0,0) top-left.

def two_line(fnt_big, fnt_small, big, small, H, c1, c2, gap_ratio=0.24):
    """Name line + justified second line at same width. H = total text block height."""
    size = 100
    cb, cs = cap(fnt_big, size), cap(fnt_small, size)
    w_big = measure(fnt_big, big, size)
    small_size = size * 0.36
    w_small0 = measure(fnt_small, small, small_size)
    tr = (w_big - w_small0) / (len(small) - 1)
    gap = cb * gap_ratio
    total = cb + gap + cap(fnt_small, small_size)
    k = H / total
    a, _ = text(fnt_big, big, size * k, 0, cb * k, c1)
    b, _ = text(fnt_small, small, small_size * k, 0, (cb + gap + cap(fnt_small, small_size)) * k, c2, tr * k)
    return a + b, w_big * k, H


def lockup_mark(mark, fnt_big, fnt_small, big, small, M, tone, p):
    c1 = INK if tone == "light" else "#ffffff"
    c2 = TEAL if tone == "light" else TEAL_L
    t, tw, th = two_line(fnt_big, fnt_small, big, small, M * 0.5, c1, c2)
    gap = M * 0.2
    body = place(mark, p, tone, M / 2, M / 2, M) + f'<g transform="translate({n(M + gap)} {n((M - th) / 2)})">{t}</g>'
    return body, M + gap + tw, M


def lockup_oneline(mark, fnt, M, tone, p):
    c1 = INK if tone == "light" else "#ffffff"
    c2 = TEAL if tone == "light" else TEAL_L
    size = 100
    capH = cap(fnt, size)
    k = (M * 0.2) / capH
    a, w1 = text(fnt, "PURVI ", size * k, 0, capH * k, c1)
    b, w2 = text(fnt, "AEROSPACE LLC", size * k, w1, capH * k, c2)
    gap = M * 0.18
    y = (M - capH * k) / 2
    return place(mark, p, tone, M / 2, M / 2, M) + f'<g transform="translate({n(M + gap)} {n(y)})">{a}{b}</g>', M + gap + w1 + w2, M


def lockup_ringword(M, tone, p):
    """D · Ring wordmark: PURVI inside a gold orbit swoosh, star at the tip. The name is the logo."""
    fb = font("Sora.ttf", wght=700)
    fs = font("Sora.ttf", wght=500)
    c1 = INK if tone == "light" else "#ffffff"
    c2 = TEAL if tone == "light" else TEAL_L
    size = M * 0.5
    capH = cap(fb, size)
    w = measure(fb, "PURVI", size, size * 0.06)
    a, _ = text(fb, "PURVI", size, 0, 0, c1, size * 0.06)
    small = M * 0.15
    ws = measure(fs, "AEROSPACE LLC", small)
    tr = (w - ws) / 12
    b, _ = text(fs, "AEROSPACE LLC", small, 0, capH * 0.62, c2, tr)
    cx, cy = w / 2, -capH / 2 + capH * 0.18
    rx, ry = w / 2 + M * 0.17, capH * 0.98
    ring = swoosh(cx, cy, rx, ry, -6, 160, 372, 0.6, M * 0.05, ease=0.9)
    tip_t = math.radians(372)
    rr = math.radians(-6)
    ex, ey = rx * math.cos(tip_t), ry * math.sin(tip_t)
    sx, sy = cx + ex * math.cos(rr) - ey * math.sin(rr), cy + ex * math.sin(rr) + ey * math.cos(rr)
    defs = f'<defs>{gold_grad(p+"g", False)}</defs>'
    star = f'<path d="{star4(sx, sy, M*0.085)}" fill="url(#{p}g)"/>'
    body = f'{defs}<path d="{ring}" fill="url(#{p}g)"/>{a}{star}{b}'
    # bounds: x -M*0.17..w+M*0.17+star, y cy-ry-..cy+ry
    x0 = cx - rx - M * 0.03
    y0 = cy - ry - M * 0.1
    W = (rx + M * 0.05) * 2 + M * 0.1
    Hh = (capH * 0.62 + small * 0.3) - y0 + M * 0.06
    Hh = max(Hh, cy + ry + M * 0.05 - y0)
    return f'<g transform="translate({n(-x0)} {n(-y0)})">{body}</g>', W, Hh


def lockup_idot(M, tone, p):
    """E · purvi with a ringed-planet i-dot. Friendly lowercase name, aerospace in the detail."""
    fb = font("PlusJakartaSans.ttf", wght=800)
    fs = font("PlusJakartaSans.ttf", wght=600)
    c1 = INK if tone == "light" else "#ffffff"
    c2 = TEAL if tone == "light" else TEAL_L
    size = M * 0.62
    xH = xh(fb, size)
    asc = xH * 1.45
    a, wp = text(fb, "purvı", size, 0, asc, c1, -size * 0.01)
    # dot position: centre over the dotless i
    wi = measure(fb, "ı", size)
    ix = wp - wi / 2 - size * 0.005
    iy = asc - xH - size * 0.13
    r = size * 0.085
    ring = swoosh(ix, iy, r * 2.1, r * 0.62, -20, 0, 180, r * 0.32, r * 0.18)
    ring_b = swoosh(ix, iy, r * 2.1, r * 0.62, -20, 180, 360, r * 0.18, r * 0.32)
    dot = (f'<defs>{gold_grad(p+"g", False)}<radialGradient id="{p}s" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#5CC9E8"/>'
           f'<stop offset="1" stop-color="{TEAL}"/></radialGradient></defs>'
           f'<path d="{ring_b}" fill="url(#{p}g)"/><circle cx="{n(ix)}" cy="{n(iy)}" r="{n(r)}" fill="url(#{p}s)"/>'
           f'<path d="{ring}" fill="url(#{p}g)"/>')
    small = size * 0.2
    ws = measure(fs, "AEROSPACE LLC", small)
    tr = (wp - ws) / 12
    b, _ = text(fs, "AEROSPACE LLC", small, 0, asc + xH * 0.62 + cap(fs, small), c2, tr)
    H = asc + xH * 0.62 + cap(fs, small) + size * 0.32  # leave room for descender of p
    top = iy - r * 1.4
    return f'<g transform="translate(0 {n(-top)})">{a}{dot}{b}</g>', wp + r * 1.2, H - top


def mark_ringword_icon(p, tone):
    """App icon for D: P-less — use the gold ring + star alone around a small 'PURVI'? Too small; use ring+star."""
    ring = swoosh(0, 0, 44, 30, -6, 160, 372, 0.6, 6)
    ex, ey = 44 * math.cos(math.radians(372)), 30 * math.sin(math.radians(372))
    rr = math.radians(-6)
    sx, sy = ex * math.cos(rr) - ey * math.sin(rr), ex * math.sin(rr) + ey * math.cos(rr)
    fb = font("Sora.ttf", wght=700)
    col = "#ffffff" if tone == "dark" else INK
    t, w = text(fb, "PURVI", 17, 0, 0, col, 0.8)
    return (f'<defs>{gold_grad(p+"g", False)}</defs><path d="{ring}" fill="url(#{p}g)"/>'
            f'<path d="{star4(sx, sy, 8)}" fill="url(#{p}g)"/>'
            f'<g transform="translate({n(-w/2)} {n(cap(fb,17)/2)})">{t}</g>')


def mark_idot_icon(p, tone):
    """App icon for E: the ringed planet on its own."""
    r = 22
    ring = swoosh(0, 0, r * 2.1, r * 0.62, -20, 0, 180, r * 0.3, r * 0.16)
    ring_b = swoosh(0, 0, r * 2.1, r * 0.62, -20, 180, 360, r * 0.16, r * 0.3)
    return (f'<defs>{gold_grad(p+"g", False)}<radialGradient id="{p}s" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#5CC9E8"/>'
            f'<stop offset="1" stop-color="{TEAL}"/></radialGradient></defs>'
            f'<path d="{ring_b}" fill="url(#{p}g)"/><circle r="{r}" fill="url(#{p}s)"/><path d="{ring}" fill="url(#{p}g)"/>')


# ---------------------------------------------------------------- option sheets

OPTIONS = [
    ("A", "Turbine", "Jet-engine fan face in a gold ring. Reads engines, parts, engineering. No airliner.",
     lambda M, t, p: lockup_mark(mark_turbine, font("Archivo-VF.ttf", wght=800, wdth=112), font("Archivo-VF.ttf", wght=600, wdth=112), "PURVI", "AEROSPACE LLC", M, t, p),
     mark_turbine),
    ("B", "Orbit", "Globe with a gold orbit ring and star. Aerospace = air and space, not an airline.",
     lambda M, t, p: lockup_oneline(mark_orbit, font("Outfit.ttf", wght=800), M, t, p),
     mark_orbit),
    ("C", "Shield", "Classic gold-rimmed shield, rising trajectory and star. Formal, crest-style, defence-industry feel.",
     lambda M, t, p: lockup_mark(mark_shield, font("Sora.ttf", wght=700), font("Sora.ttf", wght=600), "PURVI", "AEROSPACE LLC", M, t, p),
     mark_shield),
    ("D", "Orbit wordmark", "The name is the logo: PURVI inside a gold orbit swoosh ending in a star.",
     lambda M, t, p: lockup_ringword(M, t, p),
     mark_ringword_icon),
    ("E", "Planet i-dot", "Lowercase purvi; the dot on the i is a ringed planet. Friendly, memorable, name-led.",
     lambda M, t, p: lockup_idot(M, t, p),
     mark_idot_icon),
    ("F", "Vortex", "Three tapered swirls: wing-tip vortex / turbine motion. Abstract, modern-classic.",
     lambda M, t, p: lockup_mark(mark_vortex, font("Manrope.ttf", wght=800), font("Manrope.ttf", wght=700), "PURVI", "AEROSPACE LLC", M, t, p),
     mark_vortex),
]

LABEL = font("Manrope.ttf", wght=700)
LABEL_R = font("Manrope.ttf", wght=500)


def fit(svg_w, svg_h, box_w, box_h):
    return min(box_w / svg_w, box_h / svg_h)


def sheet(key, name, blurb, lock, icon):
    W, H = 1600, 1000
    p = key.lower()
    parts = [f'<rect width="{W}" height="{H}" fill="#ffffff"/>']
    t1, _ = text(LABEL, f"OPTION {key}  ·  {name.upper()}", 26, 60, 64, INK, 2)
    t2, _ = text(LABEL_R, blurb, 22, 60, 102, "#55607A")
    parts += [t1, t2]
    # main lockup on white
    body, w, h = lock(200, "light", p + "w")
    s = fit(w, h, 1300, 330)
    parts.append(f'<g transform="translate({n((W - w*s)/2)} {n(150 + (380 - h*s)/2)}) scale({n(s)})">{body}</g>')
    # reverse on navy
    parts.append(f'<rect x="0" y="580" width="1060" height="420" fill="{INK}"/>')
    body, w, h = lock(200, "dark", p + "d")
    s = fit(w, h, 880, 230)
    parts.append(f'<g transform="translate({n((1060 - w*s)/2)} {n(580 + (420 - h*s)/2)}) scale({n(s)})">{body}</g>')
    # icon + small sizes
    parts.append(f'<rect x="1060" y="580" width="540" height="420" fill="#EEF2F8"/>')
    parts.append(f'<rect x="1120" y="680" width="220" height="220" rx="48" fill="{INK}"/>')
    parts.append(place(icon, p + "i", "dark", 1230, 790, 190))
    for i, sz in enumerate((96, 48, 24)):
        cx = 1420 + [0, 70, 120][i] - 0
        parts.append(place(icon, p + f"s{i}", "light", 1440 + [0, 0, 0][i], [700, 810, 880][i], sz))
    t3, _ = text(LABEL_R, "app icon  ·  small sizes", 18, 1120, 960, "#55607A")
    parts.append(t3)
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{"".join(parts)}</svg>'
    path = os.path.join(OUT, f"option-{key}-{name.lower().replace(' ', '-')}.svg")
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(svg)
    return path


def overview(opts=None, title="PURVI AEROSPACE LLC  ·  LOGO OPTIONS A-F", fname="00-overview.svg"):
    opts = opts or OPTIONS
    """All six lockups on one page for a quick side-by-side."""
    W, cols, cw, ch = 1600, 2, 800, 340
    rows = 3
    H = 120 + rows * ch
    parts = [f'<rect width="{W}" height="{H}" fill="#ffffff"/>']
    t, _ = text(LABEL, title, 28, 60, 72, INK, 2)
    parts.append(t)
    for i, (key, name, _, lock, _) in enumerate(opts):
        x, y = (i % cols) * cw, 120 + (i // cols) * ch
        parts.append(f'<rect x="{x+20}" y="{y+10}" width="{cw-40}" height="{ch-20}" rx="18" fill="#F5F7FB"/>')
        lab, _ = text(LABEL, f"{key} · {name}", 20, x + 46, y + 50, "#55607A", 1)
        parts.append(lab)
        body, w, h = lock(200, "light", f"o{key.lower()}")
        s = fit(w, h, cw - 140, ch - 120)
        parts.append(f'<g transform="translate({n(x + (cw - w*s)/2)} {n(y + 70 + (ch - 100 - h*s)/2)}) scale({n(s)})">{body}</g>')
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{"".join(parts)}</svg>'
    path = os.path.join(OUT, fname)
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(svg)
    return path


# ---------------------------------------------------------------- round 2 (G-L)

def tapered_bezier(p0, p1, p2, p3, w0, w1, steps=120, ease=1.0):
    """Cubic bezier stroke whose width eases w0 -> w1, as a filled outline."""
    L, R = [], []
    for i in range(steps + 1):
        t = i / steps
        mt = 1 - t
        x = mt**3*p0[0] + 3*mt*mt*t*p1[0] + 3*mt*t*t*p2[0] + t**3*p3[0]
        y = mt**3*p0[1] + 3*mt*mt*t*p1[1] + 3*mt*t*t*p2[1] + t**3*p3[1]
        dx = 3*mt*mt*(p1[0]-p0[0]) + 6*mt*t*(p2[0]-p1[0]) + 3*t*t*(p3[0]-p2[0])
        dy = 3*mt*mt*(p1[1]-p0[1]) + 6*mt*t*(p2[1]-p1[1]) + 3*t*t*(p3[1]-p2[1])
        d = math.hypot(dx, dy) or 1
        nx, ny = -dy / d, dx / d
        w = (w0 + (w1 - w0) * t**ease) / 2
        L.append((x + nx*w, y + ny*w))
        R.append((x - nx*w, y - ny*w))
    pts = L + R[::-1]
    return "M" + " L".join(f"{n(a)} {n(b)}" for a, b in pts) + " Z"


def glyph(fnt, ch, size):
    gs, cmap = fnt.getGlyphSet(), fnt.getBestCmap()
    g = gs[cmap[ord(ch)]]
    sc = size / fnt["head"].unitsPerEm
    pen = SVGPathPen(gs)
    g.draw(TransformPen(pen, (sc, 0, 0, -sc, 0, 0)))
    return pen.getCommands(), g.width * sc


def arc_text(fnt, s, size, r, centre_deg, fill, tracking=0, bottom=False):
    """Glyphs set around a circle. Top text reads clockwise with baseline at r; bottom text reads
    left-to-right upright with baseline at r (letters point inward)."""
    widths = [glyph(fnt, c, size)[1] + tracking for c in s]
    total = sum(widths) - tracking
    span = math.degrees(total / r)
    out = []
    pos = 0
    for c, w in zip(s, widths):
        d, gw = glyph(fnt, c, size)
        mid = pos + gw / 2
        if not bottom:
            th = centre_deg - span / 2 + math.degrees(mid / r)
            rot = th + 90
        else:
            th = centre_deg + span / 2 - math.degrees(mid / r)
            rot = th - 90
        x, y = pol(r, th)
        if d:
            out.append(f'<path fill="{fill}" transform="translate({n(x)} {n(y)}) rotate({n(rot)}) translate({n(-gw/2)} 0)" d="{d}"/>')
        pos += w
    return "".join(out)


def split_star(r, short, a0=-90, light="#ffffff", dark="#C9D6EA"):
    """Compass points: each point split into a light and a dark half."""
    out = []
    for k in range(4):
        a = a0 + k * 90
        tx, ty = pol(r, a)
        lx, ly = pol(short, a - 45)
        rx_, ry_ = pol(short, a + 45)
        cl = pol(r * 0.42, a - 12)
        cr = pol(r * 0.42, a + 12)
        out.append(f'<path d="M0 0 L{n(lx)} {n(ly)} Q{n(cl[0])} {n(cl[1])} {n(tx)} {n(ty)} Z" fill="{light}"/>')
        out.append(f'<path d="M0 0 L{n(rx_)} {n(ry_)} Q{n(cr[0])} {n(cr[1])} {n(tx)} {n(ty)} Z" fill="{dark}"/>')
    return "".join(out)


def mark_compass(p, tone):
    """G · Compass: navigator's compass rose in a gold ring. Classic, global trade, no aircraft."""
    ticks = []
    for i in range(72):
        a = i * 5
        r0 = 45.5 if i % 2 else 43.5
        x0, y0 = pol(r0, a)
        x1, y1 = pol(48, a)
        ticks.append(f'<line x1="{n(x0)}" y1="{n(y0)}" x2="{n(x1)}" y2="{n(y1)}"/>')
    return (
        f'<defs>{gold_grad(p+"g")}'
        f'<radialGradient id="{p}d" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#0F4FB0"/><stop offset="1" stop-color="{INK}"/></radialGradient></defs>'
        f'<circle r="55" fill="url(#{p}g)"/><circle r="50.5" fill="url(#{p}d)"/>'
        f'<g stroke="#ffffff" stroke-opacity=".45" stroke-width=".8">{"".join(ticks)}</g>'
        f'<circle r="40" fill="none" stroke="{TEAL_L}" stroke-opacity=".55" stroke-width=".9"/>'
        + split_star(30, 6.5, -45, TEAL_L, TEAL)
        + split_star(41, 8.5, -90, "#ffffff", "#B9C8E0")
        + f'<circle r="5" fill="url(#{p}g)"/><circle r="2" fill="{INK}"/>'
    )


def laurel(p, side):
    """One laurel branch on the left (side=-1 mirrors to the right)."""
    out = []
    stem = swoosh(0, 0, 50, 50, 0, 95, 225, 1.6, 1.0)
    out.append(f'<path d="{stem}" fill="url(#{p}g)"/>')
    for i, a in enumerate(range(100, 228, 12)):
        for off, flip in ((4.6, 1), (-4.6, -1)):
            x, y = pol(50 + off, a + 3)
            ang = a + 90 + flip * 32  # tangent, splayed out/in
            sz = 9.6 - i * 0.42
            out.append(f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(sz)}" ry="{n(sz*0.38)}" transform="rotate({n(ang)} {n(x)} {n(y)})" fill="url(#{p}g)"/>')
    g = "".join(out)
    return g if side == 1 else f'<g transform="scale(-1 1)">{g}</g>'


def mark_laurel(p, tone):
    """H · Laurel: gold laurel wreath around a navy roundel with a white star and orbit. Ceremonial."""
    orb = swoosh(0, 0, 30, 10, -24, 0, 330, 0.5, 3.4, ease=0.9)
    return (
        f'<defs>{gold_grad(p+"g")}'
        f'<radialGradient id="{p}d" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#1B6AD0"/><stop offset="1" stop-color="{INK}"/></radialGradient></defs>'
        + laurel(p, 1) + laurel(p, -1) +
        f'<circle r="39" fill="url(#{p}g)"/><circle r="35.5" fill="url(#{p}d)"/>'
        f'<path d="{orb}" fill="{TEAL_L}"/>'
        f'<path d="{star4(0, -1, 19, 0.24)}" fill="#ffffff"/>'
        f'<path d="{star4(-17, -17, 3.4)}" fill="url(#{p}g)"/><path d="{star4(18, 14, 2.6)}" fill="url(#{p}g)"/>'
    )


def mark_droplet(p, tone):
    """I · Droplet orbit: a fluid drop ringed by an orbit. Says chemicals/consumables + aerospace."""
    drop = "M0 -50 C10 -34 33 -12 33 12 C33 31 18 44 0 44 C-18 44 -33 31 -33 12 C-33 -12 -10 -34 0 -50 Z"
    rot = -16
    back = swoosh(0, 12, 55, 15, rot, 180, 360, 3, 3)
    front = swoosh(0, 12, 55, 15, rot, 0, 180, 4.6, 2.0, ease=0.8)
    hl = "M-16 -2 C-16 -14 -8 -24 -2 -31 C-6 -20 -10 -10 -10 2 C-10 8 -12 12 -15 12 C-17 9 -16 4 -16 -2 Z"
    sx, sy = 55 * math.cos(math.radians(rot)), 12 + 55 * math.sin(math.radians(rot))
    return (
        f'<defs>{gold_grad(p+"g", False)}'
        f'<linearGradient id="{p}d" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="{TEAL_L}"/><stop offset=".55" stop-color="{ROYAL}"/><stop offset="1" stop-color="#062A7A"/></linearGradient></defs>'
        f'<path d="{back}" fill="url(#{p}g)" opacity=".85"/>'
        f'<path d="{drop}" fill="url(#{p}d)"/><path d="{hl}" fill="#ffffff" opacity=".55"/>'
        f'<path d="{front}" fill="url(#{p}g)"/>'
        f'<path d="{star4(sx, sy - 1, 8.5)}" fill="#ffffff" stroke="{GOLD}" stroke-width=".8"/>'
    )


def mark_bearing(p, tone):
    """J · Bearing: precision ball bearing in gold. Engineering, parts, reliability."""
    balls = []
    for i in range(12):
        x, y = pol(32, i * 30)
        balls.append(f'<circle cx="{n(x)}" cy="{n(y)}" r="7.4" fill="url(#{p}b)"/>')
    return (
        f'<defs>{gold_grad(p+"g")}'
        f'<radialGradient id="{p}b" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#C9D4E4"/><stop offset="1" stop-color="#6E7D99"/></radialGradient>'
        f'<radialGradient id="{p}d" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#0F4FB0"/><stop offset="1" stop-color="{INK}"/></radialGradient>'
        f'<linearGradient id="{p}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{TEAL_L}"/><stop offset="1" stop-color="{ROYAL}"/></linearGradient></defs>'
        f'<circle r="55" fill="url(#{p}g)"/><circle r="50" fill="url(#{p}d)"/>'
        f'<circle r="32" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="15"/>'
        + "".join(balls) +
        f'<circle r="22" fill="url(#{p}r)"/><circle r="12" fill="{INK}"/>'
        f'<path d="{star4(0, 0, 9.5)}" fill="url(#{p}g)"/>'
    )


def mark_seal(p, tone):
    """K · Seal: circular badge with the full name around the ring. Most traditional; the name is built in."""
    fb = font("Sora.ttf", wght=700)
    orb = swoosh(0, 2, 27, 9, -22, 0, 330, 0.4, 3, ease=0.9)
    dots = "".join(f'<circle cx="{n(pol(46.2, a)[0])}" cy="{n(pol(46.2, a)[1])}" r="1.6" fill="url(#{p}g)"/>' for a in (180, 0))
    return (
        f'<defs>{gold_grad(p+"g")}'
        f'<radialGradient id="{p}d" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#1B6AD0"/><stop offset="1" stop-color="{INK}"/></radialGradient></defs>'
        f'<circle r="58" fill="url(#{p}g)"/><circle r="55" fill="{INK}"/>'
        f'<circle r="37.5" fill="url(#{p}g)"/><circle r="35" fill="url(#{p}d)"/>'
        + arc_text(fb, "PURVI AEROSPACE", 9.2, 43, -90, "#ffffff", 0.9)
        + arc_text(fb, "LLC", 9.2, 50, 90, TEAL_L, 2.6, bottom=True)
        + dots +
        f'<path d="{orb}" fill="{TEAL_L}"/>'
        f'<path d="{star4(0, 1, 18, 0.24)}" fill="#ffffff"/>'
        f'<path d="{star4(-15, -16, 3)}" fill="url(#{p}g)"/><path d="{star4(17, 15, 2.4)}" fill="url(#{p}g)"/>'
    )


def lockup_seal(M, tone, p):
    return place(mark_seal, p, tone, M / 2, M / 2, M), M, M


def lockup_rising_v(M, tone, p):
    """L · Rising V: in PURVI the V's right stroke lifts off as a gold trajectory ending in a star."""
    fb = font("Sora.ttf", wght=700)
    fs = font("Sora.ttf", wght=500)
    c1 = INK if tone == "light" else "#ffffff"
    c2 = TEAL if tone == "light" else TEAL_L
    size = M * 0.5
    C = cap(fb, size)
    tr = size * 0.05
    a, wpur = text(fb, "PUR", size, 0, 0, c1, tr)
    _, vw = glyph(fb, "V", size)
    x0 = wpur + tr
    sw = C * 0.2
    xm = x0 + vw / 2
    left = f'M{n(x0 + vw*0.04)} {n(-C)} L{n(x0 + vw*0.04 + sw*1.1)} {n(-C)} L{n(xm + sw*0.55)} 0 L{n(xm - sw*0.55)} 0 Z'
    right = tapered_bezier((xm, -sw * 0.25), (xm + C * 0.18, -C * 0.55), (xm + C * 0.32, -C * 1.05), (x0 + vw * 1.08, -C * 1.32), sw * 1.05, sw * 0.18, ease=1.2)
    tipx, tipy = x0 + vw * 1.08, -C * 1.32
    xi = x0 + vw + tr + C * 0.14
    b, wi = text(fb, "I", size, xi, 0, c1)
    w = xi + wi
    small = M * 0.15
    ws = measure(fs, "AEROSPACE LLC", small)
    trs = (w - ws) / 12
    c, _ = text(fs, "AEROSPACE LLC", small, 0, C * 0.52, c2, trs)
    body = (f'<defs>{gold_grad(p+"g", False)}</defs>{a}<path d="{left}" fill="{c1}"/>'
            f'<path d="{right}" fill="url(#{p}g)"/><path d="{star4(tipx, tipy, M*0.07)}" fill="url(#{p}g)"/>{b}{c}')
    top = tipy - M * 0.08
    return f'<g transform="translate(0 {n(-top)})">{body}</g>', max(w, tipx + M * 0.08), C * 0.52 + small * 0.2 - top


def mark_rising_v_icon(p, tone):
    fb = font("Sora.ttf", wght=700)
    C = 46
    sw = C * 0.2
    vw = C * 0.95
    x0 = -vw / 2 - 4
    xm = x0 + vw / 2
    col = "#ffffff" if tone == "dark" else INK
    left = f'M{n(x0)} {n(-C/2)} L{n(x0 + sw*1.1)} {n(-C/2)} L{n(xm + sw*0.55)} {n(C/2)} L{n(xm - sw*0.55)} {n(C/2)} Z'
    right = tapered_bezier((xm, C/2 - sw*0.25), (xm + C*0.18, C/2 - C*0.55), (xm + C*0.32, C/2 - C*1.05), (x0 + vw*1.08, C/2 - C*1.32), sw*1.05, sw*0.18, ease=1.2)
    return (f'<defs>{gold_grad(p+"g", False)}</defs><path d="{left}" fill="{col}"/><path d="{right}" fill="url(#{p}g)"/>'
            f'<path d="{star4(x0 + vw*1.08, C/2 - C*1.32, 9)}" fill="url(#{p}g)"/>')


OPTIONS2 = [
    ("G", "Compass", "Navigator's compass rose in a gold ring. Classic, global, trustworthy. No aircraft.",
     lambda M, t, p: lockup_mark(mark_compass, font("Sora.ttf", wght=700), font("Sora.ttf", wght=600), "PURVI", "AEROSPACE LLC", M, t, p),
     mark_compass),
    ("H", "Laurel", "Gold laurel wreath around a star-and-orbit roundel. Ceremonial, premium, very 'established'.",
     lambda M, t, p: lockup_mark(mark_laurel, font("Archivo-VF.ttf", wght=800, wdth=112), font("Archivo-VF.ttf", wght=600, wdth=112), "PURVI", "AEROSPACE LLC", M, t, p),
     mark_laurel),
    ("I", "Droplet orbit", "A fluid drop ringed by an orbit: chemicals and consumables, in aerospace.",
     lambda M, t, p: lockup_mark(mark_droplet, font("Outfit.ttf", wght=800), font("Outfit.ttf", wght=600), "PURVI", "AEROSPACE LLC", M, t, p),
     mark_droplet),
    ("J", "Bearing", "Precision ball bearing in a gold ring. Engineering, parts, reliability.",
     lambda M, t, p: lockup_mark(mark_bearing, font("Manrope.ttf", wght=800), font("Manrope.ttf", wght=700), "PURVI", "AEROSPACE LLC", M, t, p),
     mark_bearing),
    ("K", "Seal", "Round badge with the full name in the ring. The most traditional; works alone as the logo.",
     lambda M, t, p: lockup_seal(M, t, p),
     mark_seal),
    ("L", "Rising V", "Name-led: the V in PURVI lifts off as a gold trajectory ending in a star.",
     lambda M, t, p: lockup_rising_v(M, t, p),
     mark_rising_v_icon),
]


if __name__ == "__main__":
    for o in OPTIONS + OPTIONS2:
        print(sheet(*o))
    print(overview())
    print(overview(OPTIONS2, "PURVI AEROSPACE LLC  ·  LOGO OPTIONS G-L", "00-overview-2.svg"))
