// Rasterises brand SVGs (from scripts/make_logo.py) into PNGs for email, social and app icons.
import sharp from "sharp";
import { mkdirSync, readFileSync, copyFileSync } from "node:fs";

const B = "public/brand";
mkdirSync(`${B}/png`, { recursive: true });
mkdirSync(`${B}/email`, { recursive: true });

const png = (src, out, width, opts = {}) =>
  sharp(readFileSync(`${B}/${src}`), { density: 600 })
    .resize({ width, ...opts })
    .png({ compressionLevel: 9 })
    .toFile(out);

await Promise.all([
  png("purvi-logo.svg", `${B}/png/purvi-logo-600.png`, 600),
  png("purvi-logo.svg", `${B}/png/purvi-logo-1200.png`, 1200),
  png("purvi-logo-reverse.svg", `${B}/png/purvi-logo-reverse-1200.png`, 1200),
  png("purvi-logo-tagline.svg", `${B}/png/purvi-logo-tagline-1200.png`, 1200),
  png("purvi-logo-tagline.svg", `${B}/email/purvi-logo-tagline-email.png`, 480),
  png("purvi-logo-stacked.svg", `${B}/png/purvi-logo-stacked-800.png`, 800),
  png("purvi-mark.svg", `${B}/png/purvi-mark-512.png`, 512),
  png("purvi-mark-reverse.svg", `${B}/png/purvi-mark-reverse-512.png`, 512),
  png("purvi-app-icon.svg", `${B}/png/purvi-app-icon-512.png`, 512),
  png("purvi-app-icon.svg", `${B}/png/purvi-app-icon-192.png`, 192),
  png("purvi-app-icon.svg", "app/apple-icon.png", 180),
  png("business-card-front.svg", `${B}/png/business-card-front.png`, 1050),
  png("business-card-back.svg", `${B}/png/business-card-back.png`, 1050),
  // Email: 2× density for crisp retina rendering (displayed at half width)
  png("purvi-logo.svg", `${B}/email/purvi-logo-email.png`, 400),
  png("purvi-logo-reverse.svg", `${B}/email/purvi-logo-reverse-email.png`, 400),
  png("purvi-mark.svg", `${B}/email/purvi-mark-email.png`, 160),
  png("og-image.svg", "app/opengraph-image.png", 1200),
]);
copyFileSync(`${B}/purvi-app-icon.svg`, "app/icon.svg");
copyFileSync("app/opengraph-image.png", "app/twitter-image.png");
console.log("brand PNGs built");
