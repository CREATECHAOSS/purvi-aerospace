import paths from "@/lib/logo-paths.json";

const { mark, wordmark: w } = paths;
const wordW = w.purviX1 - w.purviX0;

type Tone = "dark" | "light" | "mono";

/** The "Eastbound P" mark. Stem + arrowhead bowl pointing east (Purvi = eastern). */
export function Mark({ className, tone = "dark", title }: { className?: string; tone?: Tone; title?: string }) {
  const stem = tone === "light" ? "#0a1322" : tone === "mono" ? "currentColor" : "#ffffff";
  const bowl = tone === "mono" ? "currentColor" : "#f2661b";
  return (
    <svg viewBox="8 8 46 48" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <path d={mark.stem} fill={stem} />
      <path d={mark.bowl} fill={bowl} fillRule="evenodd" />
    </svg>
  );
}

export function Wordmark({ className, color = "currentColor" }: { className?: string; color?: string }) {
  return (
    <svg viewBox={`0 0 ${wordW} ${w.height}`} className={className} aria-hidden>
      <path fill={color} transform={`translate(${-w.purviX0} ${w.purviCap})`} d={w.purvi} />
      <path fill={color} transform={`translate(${-w.aerospaceX0} ${w.purviCap + w.gap + w.aerospaceCap})`} d={w.aerospace} />
    </svg>
  );
}

/** Horizontal lockup. Height drives size. */
export function Logo({ className = "h-9", tone = "dark" }: { className?: string; tone?: Tone }) {
  const text = tone === "light" ? "#0a1322" : tone === "mono" ? "currentColor" : "#ffffff";
  return (
    <span className={`inline-flex items-center gap-[0.32em] ${className}`} role="img" aria-label="Purvi Aerospace">
      <Mark tone={tone} className="h-full w-auto" />
      <Wordmark color={text} className="h-full w-auto" />
    </span>
  );
}
