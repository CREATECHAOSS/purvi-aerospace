import type { MetadataRoute } from "next";
import { products } from "@/lib/catalog";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "/consumables", "/spares", "/aog", "/quality", "/about", "/contact", "/brand", "/privacy", "/terms"];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}`, lastModified: now, priority: p === "" ? 1 : p === "/consumables" ? 0.9 : 0.6 })),
    ...products.map((p) => ({ url: `${site.url}/consumables/${p.slug}`, lastModified: now, priority: 0.7 })),
  ];
}
