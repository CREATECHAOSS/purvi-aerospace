import L from "@/lib/logo-paths.json";

/** URL of a file in public/brand, versioned by the logo drawing so a redraw never serves a stale cached copy. */
export const brandAsset = (path: string, origin = "") => `${origin}/brand/${path}?v=${L.version}`;
