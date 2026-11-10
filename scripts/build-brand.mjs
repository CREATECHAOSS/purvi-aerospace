// Rasterises brand SVGs (from scripts/make_logo.py) into PNGs for email, social and app icons.
// The logo always sits on white, so every logo PNG is flattened onto white.
import sharp from "sharp";
import { mkdirSync, readFileSync, copyFileSync, readdirSync, rmSync } from "node:fs";

const B = "public/brand";
for (const d of [`${B}/png`, `${B}/email`]) {
  rmSync(d, { recursive: true, force: true });
  mkdirSync(d, { recursive: true });
}

const png = (src, out, width, { white = true, height } = {}) => {
  let img = sharp(readFileSync(`${B}/${src}`), { density: 600 }).resize(height ? { width, height, fit: "contain", background: "#ffffff" } : { width });
  if (white) img = img.flatten({ background: "#ffffff" });
  return img.png({ compressionLevel: 9 }).toFile(out);
};

await Promise.all([
  png("purvi-logo.svg", `${B}/png/purvi-logo-600.png`, 600),
  png("purvi-logo.svg", `${B}/png/purvi-logo-1200.png`, 1200),
  png("purvi-logo-stacked.svg", `${B}/png/purvi-logo-stacked-1200.png`, 1200),
  png("purvi-logo-stacked-no-tagline.svg", `${B}/png/purvi-logo-stacked-no-tagline-1200.png`, 1200),
  png("purvi-aerospace-llc-logo.svg", `${B}/png/purvi-aerospace-llc-logo-3000.png`, 3000),
  png("purvi-aerospace-llc-logo-transparent.svg", `${B}/png/purvi-aerospace-llc-logo-transparent-3000.png`, 3000, { white: false }),
  png("purvi-mark.svg", `${B}/png/purvi-mark-512.png`, 512),
  png("purvi-monogram.svg", `${B}/png/purvi-monogram-512.png`, 512),
  png("purvi-app-icon.svg", `${B}/png/purvi-app-icon-512.png`, 512),
  png("purvi-app-icon.svg", `${B}/png/purvi-app-icon-192.png`, 192),
  // iOS rounds the corners itself and shows transparency as black: full-bleed white.
  png("purvi-app-icon.svg", "app/apple-icon.png", 180),
  png("business-card-front.svg", `${B}/png/business-card-front.png`, 1050),
  png("business-card-back.svg", `${B}/png/business-card-back.png`, 1050),
  // Email: 2x for retina (lib/signature.ts sets the display size). These names are already in sent
  // signatures, so they are kept; the reverse file now carries the colour logo too.
  png("purvi-logo.svg", `${B}/email/purvi-logo-email.png`, 400),
  png("purvi-logo.svg", `${B}/email/purvi-logo-reverse-email.png`, 400),
  png("purvi-logo.svg", `${B}/email/purvi-logo-tagline-email.png`, 480),
  png("purvi-mark.svg", `${B}/email/purvi-mark-email.png`, 160),
  png("og-image.svg", "app/opengraph-image.png", 1200),
]);
copyFileSync(`${B}/purvi-app-icon.svg`, "app/icon.svg");
copyFileSync("app/opengraph-image.png", "app/twitter-image.png");
console.log("brand PNGs built:", readdirSync(`${B}/png`).length + readdirSync(`${B}/email`).length);
