"""Aircraft mark explorations. Output: brand-src/concepts/marks.svg"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "brand-src", "concepts")

# Top-view airliner, nose up, centred on x=32, 64-unit box.
PLANE = (
    "M32 4 C34.2 4 35.4 6.4 35.4 10 V24.5 L58.5 38.2 C59.6 38.9 60 39.6 60 40.8 V43 L35.4 36 V49.5 L42.6 54.6 "
    "C43.2 55 43.4 55.5 43.4 56.2 V58 L32 55 L20.6 58 V56.2 C20.6 55.5 20.8 55 21.4 54.6 L28.6 49.5 V36 "
    "L4 43 V40.8 C4 39.6 4.4 38.9 5.5 38.2 L28.6 24.5 V10 C28.6 6.4 29.8 4 32 4 Z"
)


def plane(fill, cx=32, cy=32, scale=1.0, rot=45):
    return (f'<g transform="translate({cx} {cy}) rotate({rot}) scale({scale}) translate(-32 -31)">'
            f'<path d="{PLANE}" fill="{fill}" stroke="{fill}" stroke-width="1.2" stroke-linejoin="round"/></g>')


def v1(c_plane, c_acc, gid):
    """Climb: plane heading NE with two tapered contrails from the wings."""
    return (f'<defs><linearGradient id="{gid}" gradientUnits="userSpaceOnUse" x1="4" y1="60" x2="30" y2="34">'
            f'<stop offset="0" stop-color="{c_acc}" stop-opacity="0"/><stop offset="1" stop-color="{c_acc}"/></linearGradient></defs>'
            f'<path d="M6 50 L25 31" stroke="url(#{gid})" stroke-width="3.2" stroke-linecap="round"/>'
            f'<path d="M14 58 L33 39" stroke="url(#{gid})" stroke-width="3.2" stroke-linecap="round"/>'
            + plane(c_plane, 38, 26, 0.62))


def v2(c_plane, c_acc, gid):
    """Horizon ring: open circular flight path with the aircraft breaking out of it."""
    return (f'<path d="M50.5 13.5 A26 26 0 1 0 57.9 34" fill="none" stroke="{c_acc}" stroke-width="4.6" stroke-linecap="round"/>'
            + plane(c_plane, 40, 23, 0.56))


def v3(c_plane, c_acc, gid):
    """Flight path: a smooth climbing swoosh that ends in the aircraft."""
    return (f'<defs><linearGradient id="{gid}" gradientUnits="userSpaceOnUse" x1="4" y1="0" x2="44" y2="0">'
            f'<stop offset="0" stop-color="{c_acc}" stop-opacity=".15"/><stop offset="1" stop-color="{c_acc}"/></linearGradient></defs>'
            f'<path d="M4 54 C18 54 30 46 40 32" fill="none" stroke="url(#{gid})" stroke-width="5" stroke-linecap="round"/>'
            + plane(c_plane, 44, 22, 0.58, 40))


NAVY, SKY, ICE = "#0B2545", "#3BA7F5", "#EEF4FB"
marks = [("Climb", v1), ("Horizon", v2), ("Flight path", v3)]
cells = []
for i, (name, fn) in enumerate(marks):
    x = 40 + i * 420
    cells.append(f'<rect x="{x}" y="40" width="380" height="380" rx="40" fill="{ICE}"/>')
    cells.append(f'<g transform="translate({x + 60} 100) scale(4.1)">{fn(NAVY, SKY, f"l{i}")}</g>')
    cells.append(f'<rect x="{x}" y="440" width="180" height="180" rx="40" fill="{NAVY}"/>')
    cells.append(f'<g transform="translate({x + 26} 466) scale(2)">{fn("#FFFFFF", SKY, f"d{i}")}</g>')
    cells.append(f'<g transform="translate({x + 210} 470) scale(1)">{fn(NAVY, SKY, f"s{i}")}</g>')
    cells.append(f'<g transform="translate({x + 290} 490) scale(.5)">{fn(NAVY, SKY, f"t{i}")}</g>')
    cells.append(f'<g transform="translate({x + 330} 500) scale(.25)">{fn(NAVY, SKY, f"u{i}")}</g>')
    cells.append(f'<text x="{x + 210}" y="600" font-family="Arial" font-size="26" font-weight="bold" fill="{NAVY}">{i + 1}. {name}</text>')
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1300 660" width="1300" height="660"><rect width="1300" height="660" fill="#fff"/>{"".join(cells)}</svg>'
with open(os.path.join(OUT, "marks.svg"), "w", encoding="utf-8") as f:
    f.write(svg)
print("ok")
