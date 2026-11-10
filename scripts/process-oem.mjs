// Normalises OEM logo SVGs (from Wikimedia Commons, see brand-src/oem-raw) to a single-colour
// treatment for white tiles: every colour -> logo navy, white -> tile white (keeps knockout lettering).
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";

const TILE = "#ffffff";
const INK = "#04165A";
const isWhite = (c) => /^(#fff(fff)?|white|rgb\(\s*255\s*,\s*255\s*,\s*255\s*\))$/i.test(c.trim());
const map = (c) => {
  const v = c.trim();
  if (/^(none|transparent|inherit|currentColor)$/i.test(v) || v.startsWith("url(")) return v;
  return isWhite(v) ? TILE : INK;
};

mkdirSync("public/brand/oem", { recursive: true });
for (const f of readdirSync("brand-src/oem-raw").filter((x) => x.endsWith(".svg"))) {
  let s = readFileSync(`brand-src/oem-raw/${f}`, "utf8");
  s = s.replace(/<\?xml[^>]*>/g, "").replace(/<!DOCTYPE[^[>]*\[[\s\S]*?\]\s*>/gi, "").replace(/<!DOCTYPE[^>]*>/gi, "").replace(/\s[\w:-]+="&ns_[^"]*;"/g, "").replace(/<!--[\s\S]*?-->/g, "").replace(/<metadata[\s\S]*?<\/metadata>/g, "");
  // attributes
  s = s.replace(/\b(fill|stroke|stop-color)="([^"]+)"/g, (_, a, c) => `${a}="${map(c)}"`);
  // inline styles and <style> blocks
  s = s.replace(/\b(fill|stroke|stop-color)\s*:\s*([^;"'}]+)/g, (_, a, c) => `${a}:${map(c)}`);
  // shapes with no fill anywhere default to black -> make the root fill navy
  s = s.replace(/<svg\b([^>]*)>/, (m, attrs) => {
    let a = attrs;
    if (!/viewBox=/.test(a)) {
      const w = parseFloat((a.match(/\bwidth="([\d.]+)/) || [])[1]);
      const h = parseFloat((a.match(/\bheight="([\d.]+)/) || [])[1]);
      if (w && h) a += ` viewBox="0 0 ${w} ${h}"`;
    }
    a = a.replace(/\s(width|height)="[^"]*"/g, "");
    if (!/\sfill=/.test(a)) a += ` fill="${INK}"`;
    if (!/\sxmlns=/.test(a)) a = ` xmlns="http://www.w3.org/2000/svg"` + a;
    if (/xlink:/.test(s) && !/xmlns:xlink=/.test(a)) a += ` xmlns:xlink="http://www.w3.org/1999/xlink"`;
    return `<svg${a}>`;
  });
  writeFileSync(`public/brand/oem/${f}`, s.trim());
}
console.log("processed", readdirSync("public/brand/oem").length);
