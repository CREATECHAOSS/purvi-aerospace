import { Monogram } from "./Logo";

/**
 * The brand loader: the logo's PA monogram with a gold orbit sweeping round it.
 * Pure SVG + CSS, so it works before JS hydrates.
 */
export function OrbitLoader({
  className = "size-40",
  speed = 1.6,
  label = "Loading",
}: {
  className?: string;
  speed?: number;
  label?: string;
}) {
  return (
    <div className={`relative ${className}`} role="img" aria-label={label}>
      <svg viewBox="0 0 120 120" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <linearGradient id="orbit-gold" gradientUnits="userSpaceOnUse" x1="20" y1="100" x2="60" y2="8">
            <stop offset="0" stopColor="#D2A84A" stopOpacity="0" />
            <stop offset=".6" stopColor="#9C6F1A" />
            <stop offset="1" stopColor="#D2A84A" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r="52" fill="none" stroke="#04165A" strokeOpacity=".08" strokeWidth="2.5" />
        <g className="orbit-spin" style={{ animationDuration: `${speed}s` }}>
          <path d="M23.23 96.77A52 52 0 0 1 60 8" fill="none" stroke="url(#orbit-gold)" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="60" cy="8" r="3.6" fill="#9C6F1A" />
        </g>
      </svg>
      <Monogram className="absolute left-1/2 top-1/2 w-[56%] -translate-x-1/2 -translate-y-1/2" />
    </div>
  );
}
