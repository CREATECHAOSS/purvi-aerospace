// Rasterises brand-src/concepts/v4/*.svg to PNG next to them.
// Uses sharp from this checkout, or from the main checkout when run inside a worktree.
import { createRequire } from "node:module";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const roots = [process.cwd(), resolve(process.cwd(), "../../..")];
const base = roots.find((r) => existsSync(resolve(r, "node_modules/sharp")));
const sharp = createRequire(resolve(base, "package.json"))("sharp");

const dir = `brand-src/concepts/${process.argv[2] || "v4"}`;
for (const f of readdirSync(dir).filter((f) => f.endsWith(".svg"))) {
  await sharp(readFileSync(`${dir}/${f}`), { density: 144 })
    .resize({ width: 1600 })
    .png({ compressionLevel: 9 })
    .toFile(`${dir}/${f.replace(".svg", ".png")}`);
  console.log(f);
}
