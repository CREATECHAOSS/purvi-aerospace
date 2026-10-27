"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { products, type Product } from "@/lib/catalog";
import { AddToRfq } from "@/components/rfq/AddToRfq";

/* ───────────── Airframe geometry: narrow-body, top view, nose up, 200 × 220 units ───────────── */
const FUSELAGE = "M100 10C105.6 10 108 22 108 40V172C108 186 104.2 202 101.6 210H98.4C95.8 202 92 186 92 172V40C92 22 94.4 10 100 10Z";
const WING_R = "M108 88L188 124Q191 125 191 128L190.5 133Q190 135.5 187.5 135.5L150 128.5L108 123Z";
const WING_L = "M92 88L12 124Q9 125 9 128L9.5 133Q10 135.5 12.5 135.5L50 128.5L92 123Z";
const STAB_R = "M105.5 176L139 192Q141.5 193 141.5 195.5L141 199Q140.5 201 138 201L104.8 194Z";
const STAB_L = "M94.5 176L61 192Q58.5 193 58.5 195.5L59 199Q59.5 201 62 201L95.2 194Z";
const ENGINES = [60, 140];
const FUEL_R = "M110 93L180 125.5L180 130.5L150 125.6L110 120Z";
const FUEL_L = "M90 93L20 125.5L20 130.5L50 125.6L90 120Z";
const NOSE = "M100 10C105.6 10 108 22 108 34H92C92 22 94.4 10 100 10Z";

type Zone = { id: string; name: string; spots: [number, number][]; blurb: string; slugs: string[] };

const ZONES: Zone[] = [
  {
    id: "avionics",
    name: "Avionics bay",
    spots: [[100, 25]],
    blurb: "Connectors, LRUs and wiring in the electronics bay: kept clean, dry and properly laced.",
    slugs: ["chemtronics-electro-wash-px", "dowsil-4-compound", "isopropyl-alcohol-tt-i-735", "lacing-tape-a-a-52081"],
  },
  {
    id: "cabin",
    name: "Cabin & interiors",
    spots: [[100, 64]],
    blurb: "Panel bonding, insert potting and cleaning for cabin refurbishments and line checks.",
    slugs: ["3m-scotch-weld-ec-2216", "araldite-2014-2", "isopropyl-alcohol-tt-i-735", "cheesecloth-ccc-c-440"],
  },
  {
    id: "engines",
    name: "Engines & APU",
    spots: [[60, 91], [140, 91]],
    blurb: "Turbine oil top-ups, gas-path washes and lockwire for every engine and APU shop visit.",
    slugs: ["aeroshell-turbine-oil-500", "aeroshell-turbine-oil-560", "mobil-jet-oil-ii", "engine-compressor-wash", "lockwire-ms20995"],
  },
  {
    id: "fuel",
    name: "Wing fuel tanks",
    spots: [[30, 123], [170, 123]],
    blurb: "Integral tank sealing: fillet and fastener sealing with cold-chain sealants, plus prep solvents.",
    slugs: ["ppg-pr-1440", "ppg-pr-1776m", "methyl-ethyl-ketone", "cheesecloth-ccc-c-440"],
  },
  {
    id: "hydraulics",
    name: "Hydraulic systems",
    spots: [[100, 142]],
    blurb: "Phosphate-ester and mineral hydraulic fluids for systems, actuators and ground carts.",
    slugs: ["skydrol-ld-4", "aeroshell-fluid-41", "aeroshell-fluid-31"],
  },
  {
    id: "gear",
    name: "Landing gear",
    spots: [[84, 113], [116, 113]],
    blurb: "Wheel bearings, oleos and gear hardware: greases, strut fluid and safety hardware.",
    slugs: ["aeroshell-grease-33", "aeroshell-grease-22", "mobilgrease-28", "aeroshell-fluid-41", "cotter-pins-ms24665"],
  },
  {
    id: "skin",
    name: "Fuselage skin & paint",
    spots: [[100, 164]],
    blurb: "Conversion coating, primers and topcoats for repairs, repaints and corrosion protection.",
    slugs: ["bonderite-m-cr-1201", "epoxy-primer-mil-prf-23377", "desothane-hs-topcoat", "3m-425-aluminium-tape", "aircraft-paint-stripper"],
  },
  {
    id: "tail",
    name: "Empennage & flight controls",
    spots: [[73, 194], [127, 194]],
    blurb: "Hinge and actuator lubrication, corrosion inhibitors for lap joints and control surfaces.",
    slugs: ["aeroshell-grease-33", "water-displacing-cic-mil-prf-81309", "corrosion-preventive-compound-mil-prf-16173"],
  },
];

const bySlug = Object.fromEntries(products.map((p) => [p.slug, p])) as Record<string, Product>;

const hl = { className: "zone-glow", fill: "rgba(59,146,245,.3)", stroke: "#8fc3ff", strokeWidth: 1, vectorEffect: "non-scaling-stroke" as const };

function ZoneShape({ id }: { id: string }) {
  switch (id) {
    case "avionics":
      return <path {...hl} d={NOSE} />;
    case "cabin":
      return <rect {...hl} x="93.5" y="40" width="13" height="128" rx="3" />;
    case "engines":
      return (
        <g>
          {ENGINES.map((x) => (
            <rect key={x} {...hl} x={x - 6.5} y="78" width="13" height="32" rx="6" />
          ))}
        </g>
      );
    case "fuel":
      return (
        <g>
          <path {...hl} d={FUEL_L} />
          <path {...hl} d={FUEL_R} />
        </g>
      );
    case "hydraulics":
      return (
        <g className="zone-glow" fill="none" stroke="#8fc3ff" strokeWidth={1.2} strokeDasharray="3 2.4" vectorEffect="non-scaling-stroke">
          <path d="M100 142L140 108M100 142L60 108M100 142V196M100 142L116 113M100 142L84 113" vectorEffect="non-scaling-stroke" />
        </g>
      );
    case "gear":
      return (
        <g>
          {[[84, 113], [116, 113], [100, 42]].map(([x, y]) => (
            <rect key={`${x}${y}`} {...hl} x={x - 3.5} y={y - 6} width="7" height="12" rx="3" />
          ))}
        </g>
      );
    case "skin":
      return <path {...hl} d={FUSELAGE} />;
    case "tail":
      return (
        <g>
          <path {...hl} d={STAB_L} />
          <path {...hl} d={STAB_R} />
          <rect {...hl} x="98.8" y="168" width="2.4" height="38" rx="1.2" />
        </g>
      );
    default:
      return null;
  }
}

function Airframe() {
  const skin = { fill: "url(#ax-body)", stroke: "#6cadf8", strokeOpacity: 0.75, strokeWidth: 1, strokeLinejoin: "round" as const, vectorEffect: "non-scaling-stroke" as const };
  const line = { fill: "none", stroke: "#9da6cc", strokeWidth: 1, vectorEffect: "non-scaling-stroke" as const };
  return (
    <g>
      {/* engines sit under the wing; the inlet shows ahead of the leading edge */}
      {ENGINES.map((x) => (
        <g key={x}>
          <rect x={x - 6.5} y="78" width="13" height="32" rx="6" fill="#0c1155" stroke="#6cadf8" strokeOpacity=".75" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <ellipse cx={x} cy="80.5" rx="4.6" ry="1.6" fill="#070a34" stroke="#6cadf8" strokeOpacity=".5" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </g>
      ))}
      <path d={WING_L} {...skin} />
      <path d={WING_R} {...skin} />
      {/* flaps + ailerons */}
      <path d="M92 118.5L130 123.6M108 118.5L70 123.6" {...line} strokeOpacity=".25" strokeDasharray="2 2" />
      <path d="M150 126.4L183 131.5M50 126.4L17 131.5" {...line} strokeOpacity=".3" />
      <path d={STAB_L} {...skin} />
      <path d={STAB_R} {...skin} />
      <path d={FUSELAGE} {...skin} />
      {/* fin (seen edge-on from above) */}
      <rect x="98.8" y="168" width="2.4" height="38" rx="1.2" fill="#131a83" stroke="#6cadf8" strokeOpacity=".6" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      {/* cockpit glazing */}
      <path d="M95 27.5Q100 21.5 105 27.5L103.5 29.5Q100 26.6 96.5 29.5Z" fill="#070a34" stroke="#6cadf8" strokeOpacity=".6" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      {/* cabin windows */}
      {Array.from({ length: 30 }, (_, i) => (
        <g key={i} fill="#9da6cc" fillOpacity=".4">
          <rect x="93.4" y={44 + i * 4.1} width="1.3" height="2" rx=".6" />
          <rect x="105.3" y={44 + i * 4.1} width="1.3" height="2" rx=".6" />
        </g>
      ))}
      {/* doors */}
      {[38, 168].map((y) => (
        <g key={y} fill="none" stroke="#9da6cc" strokeOpacity=".35" strokeWidth="1" vectorEffect="non-scaling-stroke">
          <rect x="92.6" y={y} width="2.2" height="5" rx=".8" />
          <rect x="105.2" y={y} width="2.2" height="5" rx=".8" />
        </g>
      ))}
      {/* wing-to-body fairing + centreline */}
      <ellipse cx="100" cy="107" rx="9.5" ry="20" fill="none" stroke="#6cadf8" strokeOpacity=".22" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <path d="M100 32V166" {...line} strokeOpacity=".12" strokeDasharray="2 3" />
    </g>
  );
}

export function AircraftExplorer() {
  const [active, setActive] = useState(2);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => setActive((a) => (a + 1) % ZONES.length), 4200);
    return () => clearInterval(id);
  }, [auto]);

  const pick = (i: number) => {
    setActive(i);
    setAuto(false);
  };
  const zone = ZONES[active];

  return (
    <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
      <div className="relative mx-auto w-full max-w-[38rem]">
        <div className="bg-grid-dark absolute inset-0 rounded-[2rem] [mask-image:radial-gradient(closest-side,black,transparent)]" aria-hidden />
        <svg viewBox="0 2 200 214" className="relative w-full" role="img" aria-label="Top view of a narrow-body airliner with selectable maintenance zones">
          <defs>
            <linearGradient id="ax-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#141b89" />
              <stop offset="1" stopColor="#0e135e" />
            </linearGradient>
          </defs>
          {[34, 66, 96].map((r) => (
            <circle key={r} cx="100" cy="112" r={r} fill="none" stroke="#9da6cc" strokeOpacity=".08" strokeWidth="1" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
          ))}

          <Airframe />
          <ZoneShape key={zone.id} id={zone.id} />

          {ZONES.map((z, i) => {
            const on = i === active;
            return (
              <g
                key={z.id}
                onClick={() => pick(i)}
                onMouseEnter={() => pick(i)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={z.name}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && pick(i)}
              >
                {z.spots.map(([x, y]) => (
                  <g key={`${x}-${y}`}>
                    <circle cx={x} cy={y} r="9" fill="transparent" />
                    {on && <circle cx={x} cy={y} r="4.6" fill="none" stroke="#3b92f5" strokeWidth="1" vectorEffect="non-scaling-stroke" className="hotspot-ping" />}
                    <circle
                      cx={x}
                      cy={y}
                      r={on ? 4.8 : 4}
                      fill={on ? "#3b92f5" : "#0a0e46"}
                      stroke="#8fc3ff"
                      strokeWidth="1.2"
                      vectorEffect="non-scaling-stroke"
                      className="transition-all duration-300"
                    />
                    <text x={x} y={y + 1.75} textAnchor="middle" fontSize="5" fontWeight="700" fill={on ? "#0a0e46" : "#e3effc"} className="pointer-events-none select-none font-mono">
                      {i + 1}
                    </text>
                  </g>
                ))}
              </g>
            );
          })}
        </svg>
        <p className="mt-2 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-steel-2">Narrow-body · top view · tap a zone</p>
      </div>

      <div>
        <div className="flex flex-wrap gap-1.5">
          {ZONES.map((z, i) => (
            <button
              key={z.id}
              onClick={() => pick(i)}
              className={`rounded-full border px-3 py-1.5 text-xs transition ${
                i === active ? "border-azure bg-azure text-white" : "border-white/15 text-steel hover:border-white/40 hover:text-cloud"
              }`}
            >
              <span className="font-mono">{i + 1}</span> · {z.name}
            </button>
          ))}
        </div>

        <div key={zone.id} className="zone-panel mt-8 rounded-2xl border border-white/10 bg-ink-2/80 p-7 backdrop-blur">
          <p className="font-mono text-xs text-azure">ZONE {String(active + 1).padStart(2, "0")}</p>
          <h3 className="font-display mt-2 text-3xl font-semibold">{zone.name}</h3>
          <p className="mt-3 text-steel">{zone.blurb}</p>
          <ul className="mt-6 divide-y divide-white/10 border-t border-white/10">
            {zone.slugs
              .map((s) => bySlug[s])
              .filter(Boolean)
              .map((p) => (
                <li key={p.slug} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <Link href={`/consumables/${p.slug}`} className="group flex items-center gap-1 font-medium hover:text-azure">
                      <span className="truncate">{p.name}</span>
                      <ArrowUpRight className="size-3.5 shrink-0 opacity-0 transition group-hover:opacity-100" />
                    </Link>
                    <p className="truncate font-mono text-[11px] text-steel-2">{p.specs.join(" · ")}</p>
                  </div>
                  <AddToRfq product={p} variant="icon" className="text-cloud" />
                </li>
              ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
