import L from "@/lib/logo-paths.json";

/**
 * The brand loader: the logo's aircraft flying laps around its flight-path ring,
 * trailing a contrail. Pure SVG + CSS, so it works before JS hydrates.
 */
export function OrbitLoader({
  className = "size-40",
  plane = "#ffffff",
  ring = "#3b92f5",
  speed = 1.6,
  label = "Loading",
}: {
  className?: string;
  plane?: string;
  ring?: string;
  speed?: number;
  label?: string;
}) {
  const gid = `orbit-trail-${ring.replace(/[^a-z0-9]/gi, "")}`;
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label={label}>
      <defs>
        <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1="38" y1="96" x2="60" y2="18">
          <stop offset="0" stopColor={ring} stopOpacity="0" />
          <stop offset="1" stopColor={ring} />
        </linearGradient>
      </defs>
      {/* track */}
      <circle cx="60" cy="60" r="42" fill="none" stroke={ring} strokeOpacity=".16" strokeWidth="4" />
      <g className="orbit-spin" style={{ animationDuration: `${speed}s` }}>
        {/* contrail: 150° arc ending at the aircraft (top of the circle) */}
        <path d="M39 96.37A42 42 0 0 1 60 18" fill="none" stroke={`url(#${gid})`} strokeWidth="6" strokeLinecap="round" />
        {/* aircraft at 12 o'clock, heading clockwise */}
        <g transform="translate(60 18) rotate(90) scale(.5) translate(-32 -31)">
          <path d={L.plane} fill={plane} stroke={plane} strokeWidth="2" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}
