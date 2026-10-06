"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { products, type Product } from "@/lib/catalog";
import { AddToRfq } from "@/components/rfq/AddToRfq";
import L from "@/lib/logo-paths.json";

type Zone = {
  id: string;
  name: string;
  spot: [number, number];
  blurb: string;
  slugs: string[];
};

const ZONES: Zone[] = [
  {
    id: "avionics",
    name: "Avionics bay",
    spot: [32, 8.2],
    blurb: "Connectors, LRUs and wiring in the electronics bay: kept clean, dry and properly laced.",
    slugs: ["chemtronics-electro-wash-px", "dowsil-4-compound", "isopropyl-alcohol-tt-i-735", "lacing-tape-a-a-52081"],
  },
  {
    id: "cabin",
    name: "Cabin & interiors",
    spot: [32, 19],
    blurb: "Panel bonding, insert potting and cleaning for cabin refurbishments and line checks.",
    slugs: ["3m-scotch-weld-ec-2216", "araldite-2014-2", "isopropyl-alcohol-tt-i-735", "cheesecloth-ccc-c-440"],
  },
  {
    id: "engines",
    name: "Engines & APU",
    spot: [20.2, 31.5],
    blurb: "Turbine oil top-ups, gas-path washes and lockwire for every engine and APU shop visit.",
    slugs: ["aeroshell-turbine-oil-500", "aeroshell-turbine-oil-560", "mobil-jet-oil-ii", "engine-compressor-wash", "lockwire-ms20995"],
  },
  {
    id: "fuel",
    name: "Wing fuel tanks",
    spot: [12.5, 38.2],
    blurb: "Integral tank sealing: fillet and fastener sealing with cold-chain sealants, plus prep solvents.",
    slugs: ["ppg-pr-1440", "ppg-pr-1776m", "methyl-ethyl-ketone", "cheesecloth-ccc-c-440"],
  },
  {
    id: "hydraulics",
    name: "Hydraulic systems",
    spot: [32, 30.5],
    blurb: "Phosphate-ester and mineral hydraulic fluids for systems, actuators and ground carts.",
    slugs: ["skydrol-ld-4", "aeroshell-fluid-41", "aeroshell-fluid-31"],
  },
  {
    id: "gear",
    name: "Landing gear",
    spot: [35.6, 37.8],
    blurb: "Wheel bearings, oleos and gear hardware: greases, strut fluid and safety hardware.",
    slugs: ["aeroshell-grease-33", "aeroshell-grease-22", "mobilgrease-28", "aeroshell-fluid-41", "cotter-pins-ms24665"],
  },
  {
    id: "skin",
    name: "Fuselage skin & paint",
    spot: [32, 45],
    blurb: "Conversion coating, primers and topcoats for repairs, repaints and corrosion protection.",
    slugs: ["bonderite-m-cr-1201", "epoxy-primer-mil-prf-23377", "desothane-hs-topcoat", "3m-425-aluminium-tape", "aircraft-paint-stripper"],
  },
  {
    id: "tail",
    name: "Empennage & flight controls",
    spot: [32, 54.2],
    blurb: "Hinge and actuator lubrication, corrosion inhibitors for lap joints and control surfaces.",
    slugs: ["aeroshell-grease-33", "water-displacing-cic-mil-prf-81309", "corrosion-preventive-compound-mil-prf-16173"],
  },
];

const bySlug = Object.fromEntries(products.map((p) => [p.slug, p])) as Record<string, Product>;

/** Zone highlight shapes, drawn in the aircraft's 64-unit space (nose up). */
function ZoneShape({ id }: { id: string }) {
  const common = { className: "zone-glow", fill: "rgba(59,167,245,.28)", stroke: "#6cbcf8", strokeWidth: 0.25, vectorEffect: "non-scaling-stroke" as const };
  switch (id) {
    case "avionics":
      return <path {...common} d="M32 4.6C33.9 4.6 34.9 6.6 34.9 9.6V11.4H29.1V9.6C29.1 6.6 30.1 4.6 32 4.6Z" />;
    case "cabin":
      return <rect {...common} x="29.2" y="12" width="5.6" height="22" rx="1" />;
    case "engines":
      return (
        <g>
          <rect {...common} x="18.4" y="27.4" width="3.6" height="8.4" rx="1.6" />
          <rect {...common} x="42" y="27.4" width="3.6" height="8.4" rx="1.6" />
          <circle {...common} cx="32" cy="56.6" r="0.9" />
        </g>
      );
    case "fuel":
      return (
        <g>
          <path {...common} d="M28.4 26.6L7.2 39.2V40.8L28.4 34.8Z" />
          <path {...common} d="M35.6 26.6L56.8 39.2V40.8L35.6 34.8Z" />
        </g>
      );
    case "hydraulics":
      return (
        <g fill="none" stroke="#6cbcf8" strokeWidth={0.35} strokeDasharray="0.8 0.6" className="zone-glow">
          <path d="M32 30.5H22M32 30.5H42M32 30.5V52M32 30.5V14" />
          <circle cx="32" cy="30.5" r="1.4" fill="rgba(59,167,245,.35)" />
        </g>
      );
    case "gear":
      return (
        <g>
          <circle {...common} cx="29.6" cy="37.8" r="1.5" />
          <circle {...common} cx="34.4" cy="37.8" r="1.5" />
          <circle {...common} cx="32" cy="11.6" r="1.1" />
        </g>
      );
    case "skin":
      return <path {...common} d="M32 4C34.2 4 35.4 6.4 35.4 10V49.5H28.6V10C28.6 6.4 29.8 4 32 4Z" />;
    case "tail":
      return <path {...common} d="M35.4 49.5L42.6 54.6C43.2 55 43.4 55.5 43.4 56.2V58L32 55L20.6 58V56.2C20.6 55.5 20.8 55 21.4 54.6L28.6 49.5Z" />;
    default:
      return null;
  }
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
      {/* Blueprint */}
      <div className="relative mx-auto w-full max-w-[38rem]">
        <div className="bg-grid-dark absolute inset-0 rounded-[2rem] [mask-image:radial-gradient(closest-side,black,transparent)]" aria-hidden />
        <svg viewBox="2 1 60 60" className="relative w-full" role="img" aria-label="Top view of an airliner with selectable maintenance zones">
          <defs>
            <linearGradient id="ax-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1f4677" />
              <stop offset="1" stopColor="#13315c" />
            </linearGradient>
          </defs>
          {/* range rings */}
          {[10, 20, 29].map((r) => (
            <circle key={r} cx="32" cy="31" r={r} fill="none" stroke="#9db4cc" strokeOpacity=".08" strokeWidth=".15" strokeDasharray=".6 .8" />
          ))}
          {/* airframe */}
          <path d={L.plane} fill="url(#ax-body)" stroke="#6cbcf8" strokeOpacity=".7" strokeWidth=".22" strokeLinejoin="round" />
          {/* engines */}
          {[18.4, 42].map((x) => (
            <rect key={x} x={x} y="27.4" width="3.6" height="8.4" rx="1.6" fill="#0f2c52" stroke="#6cbcf8" strokeOpacity=".7" strokeWidth=".2" />
          ))}
          {/* cabin windows */}
          {Array.from({ length: 22 }, (_, i) => (
            <g key={i} fill="#9db4cc" fillOpacity=".35">
              <rect x="29.5" y={12.6 + i * 1.6} width=".45" height=".7" rx=".2" />
              <rect x="34.05" y={12.6 + i * 1.6} width=".45" height=".7" rx=".2" />
            </g>
          ))}
          {/* centreline + panel lines */}
          <path d="M32 6V54" stroke="#9db4cc" strokeOpacity=".15" strokeWidth=".12" strokeDasharray=".5 .5" />
          <path d="M28.6 24.5L5.5 38.2M35.4 24.5L58.5 38.2" stroke="#6cbcf8" strokeOpacity=".25" strokeWidth=".12" />

          <ZoneShape key={zone.id} id={zone.id} />

          {/* hotspots */}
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
                <circle cx={z.spot[0]} cy={z.spot[1]} r="2.6" fill="transparent" />
                {on && <circle cx={z.spot[0]} cy={z.spot[1]} r="1.2" fill="none" stroke="#3ba7f5" strokeWidth=".2" className="hotspot-ping" />}
                <circle cx={z.spot[0]} cy={z.spot[1]} r={on ? 1.15 : 0.85} fill={on ? "#3ba7f5" : "#0b2545"} stroke="#6cbcf8" strokeWidth=".25" className="transition-all duration-300" />
                <text x={z.spot[0]} y={z.spot[1] + 0.42} textAnchor="middle" fontSize="1.05" fontWeight="700" fill={on ? "#0b2545" : "#cfe3f7"} className="pointer-events-none select-none font-mono">
                  {i + 1}
                </text>
              </g>
            );
          })}
        </svg>
        <p className="mt-2 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-steel-2">Narrow-body · top view · tap a zone</p>
      </div>

      {/* Detail */}
      <div>
        <div className="flex flex-wrap gap-1.5">
          {ZONES.map((z, i) => (
            <button
              key={z.id}
              onClick={() => pick(i)}
              className={`rounded-full border px-3 py-1.5 text-xs transition ${
                i === active ? "border-azure bg-azure text-ink" : "border-white/15 text-steel hover:border-white/40 hover:text-cloud"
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
