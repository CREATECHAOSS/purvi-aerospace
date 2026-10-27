import { useId } from "react";
import L from "@/lib/logo-paths.json";

type Tone = "dark" | "light" | "mono";
const NAVY = "#020748";

/** Crest markup from scripts/make_logo.py, with gradient/clip ids made unique to this instance. */
function markup(src: string, id: string) {
  return src.replaceAll("__P__", id);
}

/** Winged globe: gold-rimmed globe carrying a front-view airliner, flanked by blue-to-teal aviator wings.
 *  `dark` is for navy backgrounds, `light` for white, `mono` draws in currentColor. */
export function Mark({ className, tone = "dark", title }: { className?: string; tone?: Tone; title?: string }) {
  const id = "c" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg
      viewBox={L.viewBox}
      className={className}
      fill={tone === "mono" ? "currentColor" : undefined}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <g dangerouslySetInnerHTML={{ __html: markup(L.crest[tone], id) }} />
    </svg>
  );
}

/** The globe roundel on its own, for square spaces (icons, avatars). */
export function Roundel({ className, tone = "light" }: { className?: string; tone?: "light" | "mono" }) {
  const id = "r" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox={L.roundelViewBox} className={className} fill={tone === "mono" ? "currentColor" : undefined} aria-hidden>
      <g dangerouslySetInnerHTML={{ __html: markup(L.roundel[tone], id) }} />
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

/** Horizontal lockup. Height drives size. `tagline` sets "KEEPING FLEETS FLYING" under the name, justified to its width. */
export function Logo({ className = "h-9", tone = "dark", tagline = false }: { className?: string; tone?: Tone; tagline?: boolean }) {
  const text = tone === "light" ? NAVY : tone === "mono" ? "currentColor" : "#ffffff";
  const sub = tone === "light" ? "#00868b" : tone === "mono" ? "currentColor" : "#2cc4c4";
  // One SVG in crest units (crest height M) so the whole lockup scales from the height class.
  const id = "l" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const [vx, vy, cw, M] = L.viewBox.split(" ").map(Number);
  const s = (M * (tagline ? 0.27 : 0.3)) / L.wordmarkCap;
  const textH = (tagline ? L.wordmarkCap + L.taglineGap + L.taglineCap : L.wordmarkCap) * s;
  const base = (M - textH) / 2 + L.wordmarkCap * s;
  const x = cw + M * 0.16;
  return (
<<<<<<< HEAD
    <span className={`inline-flex items-center gap-[0.22em] ${className}`} role="img" aria-label="Purvi Aerospace LLC">
      <Mark tone={tone} className="h-full w-auto shrink-0" />
      <svg viewBox={`0 ${-cap * (tagline ? 1.08 : 1.15)} ${w} ${h}`} className={tagline ? "h-[62%] w-auto" : "h-[46%] w-auto"} aria-hidden>
=======
    <svg
      viewBox={`0 0 ${x + L.wordmarkWidth * s} ${M}`}
      className={className}
      role="img"
      aria-label="Purvi Aerospace LLC"
    >
      <g
        transform={`translate(${-vx} ${-vy})`}
        fill={tone === "mono" ? "currentColor" : undefined}
        dangerouslySetInnerHTML={{ __html: markup(L.crest[tone], id) }}
      />
      <g transform={`translate(${x} ${base}) scale(${s})`}>
>>>>>>> claude/logo-branding-redesign-02d7db
        <PathGroup markup={L.wordmark} color={text} />
        {tagline && (
          <g transform={`translate(0 ${L.taglineGap + L.taglineCap})`}>
            <PathGroup markup={L.tagline} color={sub} />
          </g>
        )}
      </g>
    </svg>
  );
}
