import type { MetadataRoute } from "next";
import { brandAsset } from "@/lib/brand-asset";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Purvi Aerospace LLC",
    short_name: "Purvi",
    start_url: "/",
    display: "standalone",
    background_color: "#020748",
    theme_color: "#020748",
    icons: [
      { src: brandAsset("png/purvi-app-icon-192.png"), sizes: "192x192", type: "image/png" },
      { src: brandAsset("png/purvi-app-icon-512.png"), sizes: "512x512", type: "image/png" },
    ],
  };
}
