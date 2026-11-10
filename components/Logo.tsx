import { useId, type CSSProperties } from "react";
import M from "@/lib/logo-mini.json";
import { brandAsset } from "@/lib/brand-asset";

/**
 * The Purvi Aerospace LLC logo: metallic-blue PA monogram, gold globe and orbit, PURVI /
 * AEROSPACE LLC, "Keeping Fleets Flying." (scripts/make_logo.py). It always sits on white.
 *
 * Full-colour logos render as <img> of the generated SVG: one cached file instead of ~20 KB of
 * paths repeated in every page's HTML. Height comes from className; width follows the ratio.
 */
export type LogoLayout = "horizontal" | "stacked" | "stackedNoTagline" | "mark" | "monogram" | "wordmark";

const FILE: Record<LogoLayout, string> = {
  horizontal: "purvi-logo.svg",
  stacked: "purvi-logo-stacked.svg",
  stackedNoTagline: "purvi-logo-stacked-no-tagline.svg",
  mark: "purvi-mark.svg",
  monogram: "purvi-monogram.svg",
  wordmark: "purvi-wordmark.svg",
};
const MONO: Partial<Record<LogoLayout, string>> = {
  horizontal: "purvi-logo-mono-ink.svg",
  stacked: "purvi-logo-stacked-mono-ink.svg",
  mark: "purvi-mark-mono-ink.svg",
};

export function Logo({
  layout = "horizontal",
  className = "h-10 w-auto",
  alt = "Purvi Aerospace LLC",
  priority = false,
}: {
  layout?: LogoLayout;
  className?: string;
  alt?: string;
  priority?: boolean;
}) {
  const r = M.ratio[layout];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static SVG, no optimisation needed
    <img
      src={brandAsset(FILE[layout])}
      alt={alt}
      width={Math.round(120 * r)}
      height={120}
      className={className}
      decoding={priority ? "sync" : "async"}
      fetchPriority={priority ? "high" : undefined}
      draggable={false}
    />
  );
}

/** PA monogram with the gold globe and orbit. */
export function Mark(props: Omit<Parameters<typeof Logo>[0], "layout">) {
  return <Logo layout="mark" {...props} />;
}

/**
 * One-colour logo painted in currentColor (watermarks, tints). Drawn through a CSS mask of the
 * mono SVG, so it is still a single cached file. Decorative: hidden from assistive tech.
 */
export function LogoTint({ layout = "mark", className, style }: { layout?: "horizontal" | "stacked" | "mark"; className?: string; style?: CSSProperties }) {
  const url = `url("${brandAsset(MONO[layout]!)}")`;
  const mask: CSSProperties = { maskImage: url, WebkitMaskImage: url, maskSize: "contain", WebkitMaskSize: "contain", maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat", maskPosition: "center", WebkitMaskPosition: "center" };
  return <span aria-hidden className={`block bg-current ${className ?? ""}`} style={{ aspectRatio: M.ratio[layout], ...mask, ...style }} />;
}

/** PA monogram inline (small, so it can live in client components and animate). For icons and loaders. */
export function Monogram({ className, tone = "color" }: { className?: string; tone?: "color" | "mono" }) {
  const id = "m" + useId().replace(/[^a-zA-Z0-9]/g, "");
  let svg = M.monogram.svg.replaceAll("__P__", id);
  if (tone === "mono") svg = svg.replace(/fill="url\(#[^)]+\)"/g, 'fill="currentColor"');
  return (
    <svg viewBox={M.monogram.viewBox} className={`shrink-0 ${className ?? ""}`} style={{ aspectRatio: M.ratio.monogram }} aria-hidden>
      <g dangerouslySetInnerHTML={{ __html: svg }} />
    </svg>
  );
}
