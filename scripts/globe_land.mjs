// Land outline for the "PA + gold globe" logo: the whole world squeezed onto a dome
// (longitude halved, so the Americas through Australia all show at once).
// Writes brand-src/concepts/v5/globe-land.json: { r, d } with the globe centred on 0,0.
// Run from the repo root (works inside a worktree too: falls back to the main checkout's node_modules).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const roots = [process.cwd(), resolve(process.cwd(), "../../..")];
const base = roots.find((r) => existsSync(resolve(r, "node_modules/d3-geo")));
const nm = (p) => pathToFileURL(resolve(base, "node_modules", p)).href;
const { geoProjection, geoOrthographicRaw, geoPath } = await import(nm("d3-geo/src/index.js"));
const { feature } = await import(nm("topojson-client/src/index.js"));

const topo = JSON.parse(readFileSync(resolve(base, "node_modules/world-atlas/land-110m.json"), "utf8"));
const land = feature(topo, topo.objects.land);

const R = 100;
const proj = geoProjection((l, p) => geoOrthographicRaw(l * 0.5, p))
  .rotate([-12, -14])
  .scale(R)
  .translate([0, 0])
  .precision(0.2);
const d = geoPath(proj).digits(1)(land);

mkdirSync("brand-src/concepts/v5", { recursive: true });
writeFileSync("brand-src/concepts/v5/globe-land.json", JSON.stringify({ r: R, d }));
console.log("land path chars:", d.length);
