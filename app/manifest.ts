import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Purvi Aerospace",
    short_name: "Purvi",
    start_url: "/",
    display: "standalone",
    background_color: "#0a1322",
    theme_color: "#0a1322",
    icons: [
      { src: "/brand/png/purvi-app-icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/png/purvi-app-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
