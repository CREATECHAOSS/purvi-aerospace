import { useId } from "react";
import L from "@/lib/logo-paths.json";

type Tone = "dark" | "light" | "mono";
const NAVY = "#0b2545";
const SKY = "#3ba7f5";

/** Aircraft breaking out of an open circular flight path. */
export function Mark({ className, tone = "dark", title }: { className?: string; tone?: Tone; title?: string }) {
  const id = useId().replace(/:/g, "");
  const plane = tone === "light" ? NAVY : tone === "mono" ? "currentColor" : "#ffffff";
  const ring = tone === "mono" ? "currentColor" : SKY;
  return (
    <svg viewBox={L.viewBox} className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <defs>
        <mask id={`m${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
          <rect width="64" height="64" fill="#fff" />
          <path transform={L.planeTransform} d={L.plane} fill="#000" stroke="#000" strokeWidth={L.halo} strokeLinejoin="round" />
        </mask>
      </defs>
      <path d={L.ring} fill="none" stroke={ring} strokeWidth={L.ringWidth} strokeLinecap="round" mask={`url(#m${id})`} />
      <path transform={L.planeTransform} d={L.plane} fill={plane} stroke={plane} strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
}

function PathGroup({ markup, color }: { markup: string; color: string }) {
  return <g fill={color} dangerouslySetInnerHTML={{ __html: markup }} />;
}

export function Wordmark({ className, color = "currentColor" }: { className?: string; color?: string }) {
  const h = L.wordmarkCap * 1.3;
  return (
    <svg viewBox={`0 ${-L.wordmarkCap} ${L.wordmarkWidth} ${h}`} className={className} aria-hidden>
      <PathGroup markup={L.wordmark} color={color} />
    </svg>
  );
}

/** Horizontal lockup. Height drives size. `tagline` adds "Keeping fleets flying." under the name. */
export function Logo({ className = "h-9", tone = "dark", tagline = false }: { className?: string; tone?: Tone; tagline?: boolean }) {
  const text = tone === "light" ? NAVY : tone === "mono" ? "currentColor" : "#ffffff";
  const sub = tone === "light" ? "#5a7391" : tone === "mono" ? "currentColor" : "#9db4cc";
  // Lay out name (+ tagline) in one SVG so it scales as a unit with the mark.
  const cap = L.wordmarkCap;
  const ts = 0.5;
  const w = Math.max(L.wordmarkWidth, L.taglineWidth * ts);
  const h = tagline ? cap * 1.25 + L.taglineCap * ts * 1.9 : cap * 1.3;
  return (
    <span className={`inline-flex items-center gap-[0.22em] ${className}`} role="img" aria-label="Purvi Aerospace LLC">
      <Mark tone={tone} className="h-full w-auto shrink-0" />
      <svg viewBox={`0 ${-cap * (tagline ? 1.08 : 1.15)} ${w} ${h}`} className={tagline ? "h-[62%] w-auto" : "h-[46%] w-auto"} aria-hidden>
        <PathGroup markup={L.wordmark} color={text} />
        {tagline && (
          <g transform={`translate(1 ${L.taglineCap * ts * 1.75}) scale(${ts})`}>
            <PathGroup markup={L.tagline} color={sub} />
          </g>
        )}
      </svg>
    </span>
  );
}
