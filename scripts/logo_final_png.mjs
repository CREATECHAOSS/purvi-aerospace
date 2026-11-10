// PNG exports of the final logo (brand-src/logo-final). Uses sharp from this checkout or the main one.
import { createRequire } from "node:module";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const roots = [process.cwd(), resolve(process.cwd(), "../../..")];
const base = roots.find((r) => existsSync(resolve(r, "node_modules/sharp")));
const sharp = createRequire(resolve(base, "package.json"))("sharp");

const dir = "brand-src/logo-final";
const jobs = [
  ["purvi-aerospace-llc-logo.svg", "purvi-aerospace-llc-logo-1200.png", 1200],
  ["purvi-aerospace-llc-logo.svg", "purvi-aerospace-llc-logo-3000.png", 3000],
  ["purvi-aerospace-llc-logo-transparent.svg", "purvi-aerospace-llc-logo-transparent-3000.png", 3000],
  ["purvi-aerospace-llc-logo-no-tagline.svg", "purvi-aerospace-llc-logo-no-tagline-1600.png", 1600],
  ["purvi-aerospace-llc-header.svg", "purvi-aerospace-llc-header-1200.png", 1200],
];
for (const [src, out, width] of jobs) {
  await sharp(readFileSync(`${dir}/${src}`), { density: 300 }).resize({ width }).png({ compressionLevel: 9 }).toFile(`${dir}/${out}`);
  console.log(out);
}
