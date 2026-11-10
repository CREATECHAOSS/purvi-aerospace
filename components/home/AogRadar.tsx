import type { CSSProperties } from "react";

// Blips placed by bearing (deg, 0 = north, clockwise) and range (0..1). Each one flashes as the sweep passes.
const BLIPS = [
  { b: 28, r: 0.62, tag: "A6-•••  OMDB" },
  { b: 74, r: 0.38, tag: "VT-•••  VABB" },
  { b: 131, r: 0.78, tag: "5Y-•••  HKJK" },
  { b: 203, r: 0.55, tag: "ZS-•••  FAOR" },
  { b: 252, r: 0.84, tag: "G-•••  EGLL" },
  { b: 300, r: 0.47, tag: "TC-•••  LTFM" },
  { b: 338, r: 0.7, tag: "9V-•••  WSSS" },
];
const PERIOD = 4; // seconds per revolution

/** `navy` for white pages; `red` sits on the red AOG band (a deep crimson scope). */
export function AogRadar({ className = "", tone = "navy" }: { className?: string; tone?: "navy" | "red" }) {
  const scope =
    tone === "red"
      ? "border-white/30 bg-[radial-gradient(circle,#6a1010_0%,#2e0505_74%)] shadow-[0_24px_60px_-20px_rgba(40,0,0,.7),inset_0_0_40px_rgba(0,0,0,.7)]"
      : "border-aog/40 bg-[radial-gradient(circle,#0a2370_0%,#03114a_72%)] shadow-[0_0_60px_rgba(255,59,59,.15),inset_0_0_40px_rgba(0,0,0,.8)]";
  return (
    <div className={`relative aspect-square ${className}`} aria-hidden>
      <div className={`absolute inset-0 overflow-hidden rounded-full border ${scope}`}>
        {/* range rings + crosshair */}
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
          {[16, 32, 48].map((r) => (
            <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="#ff3b3b" strokeOpacity=".22" strokeWidth=".3" />
          ))}
          <path d="M50 2V98M2 50H98" stroke="#ff3b3b" strokeOpacity=".16" strokeWidth=".3" />
          {Array.from({ length: 36 }, (_, i) => {
            const a = (i * 10 * Math.PI) / 180;
            return <line key={i} x1={50 + 46 * Math.sin(a)} y1={50 - 46 * Math.cos(a)} x2={50 + (i % 3 ? 47.5 : 49) * Math.sin(a)} y2={50 - (i % 3 ? 47.5 : 49) * Math.cos(a)} stroke="#ff8080" strokeOpacity=".5" strokeWidth=".3" />;
          })}
        </svg>
        {/* sweep */}
        <div
          className="radar-sweep absolute inset-0 rounded-full"
          style={{
            background: "conic-gradient(from 0deg, rgba(255,59,59,0) 0deg, rgba(255,59,59,0) 300deg, rgba(255,90,90,.12) 330deg, rgba(255,120,120,.55) 359deg, rgba(255,160,160,.9) 360deg)",
            animationDuration: `${PERIOD}s`,
          }}
        />
        {/* blips */}
        {BLIPS.map((p) => {
          const a = (p.b * Math.PI) / 180;
          const x = 50 + 46 * p.r * Math.sin(a), y = 50 - 46 * p.r * Math.cos(a);
          return (
            <div
              key={p.tag}
              className="radar-blip absolute"
              style={{ left: `${x}%`, top: `${y}%`, animationDuration: `${PERIOD}s`, animationDelay: `${(p.b / 360) * PERIOD - PERIOD}s` } as CSSProperties}
            >
              <span className="absolute -left-1 -top-1 size-2 rounded-full bg-[#ff6b6b] shadow-[0_0_10px_#ff3b3b]" />
              <span className="absolute left-2.5 -top-2 whitespace-nowrap font-mono text-[9px] text-[#ffb3b3]">{p.tag}</span>
            </div>
          );
        })}
        <span className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_12px_#fff]" />
      </div>
    </div>
  );
}
