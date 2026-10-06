"use client";
import { useEffect, useState } from "react";
import { FileCheck2, Factory, Warehouse, Thermometer, PackageCheck, Plane } from "lucide-react";

const STAGES = [
  {
    icon: Factory,
    title: "Sourced",
    body: "Bought from the manufacturer or its authorised distribution — never grey market. The manufacturer's CoC is captured against the lot.",
    field: "source",
  },
  {
    icon: Warehouse,
    title: "Received & inspected",
    body: "Packaging, labels, batch number and cure / manufacture date are checked against the CoC before the lot is accepted.",
    field: "batch",
  },
  {
    icon: Thermometer,
    title: "Stored to spec",
    body: "Temperature-controlled bays for sealants and adhesives; FEFO rotation so the oldest compliant stock ships first.",
    field: "storage",
  },
  {
    icon: PackageCheck,
    title: "Packed to DGR",
    body: "Dangerous goods are classified, packed, marked and declared by trained staff under IATA DGR.",
    field: "dg",
  },
  {
    icon: Plane,
    title: "Dispatched",
    body: "Shipped with a document pack: CoC, SDS, TDS, packing list and, where applicable, the Shipper's Declaration.",
    field: "docs",
  },
] as const;

export function BatchPassport() {
  const [stage, setStage] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => setStage((s) => (s + 1) % STAGES.length), 3600);
    return () => clearInterval(id);
  }, [auto]);

  const remaining = 0.87;
  const C = 2 * Math.PI * 52;
  const lit = (f: string) => STAGES.findIndex((s) => s.field === f) <= stage;
  const row = (f: string) =>
    `transition-all duration-500 ${lit(f) ? "opacity-100" : "opacity-25 blur-[1px]"} ${
      STAGES[stage].field === f ? "bg-saffron/10 -mx-3 px-3 rounded-md" : ""
    }`;

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
      <ol className="relative space-y-1">
        <span className="absolute bottom-6 left-[1.35rem] top-6 w-px bg-ink/15" aria-hidden />
        {STAGES.map((s, i) => {
          const Icon = s.icon;
          const active = i === stage;
          return (
            <li key={s.title}>
              <button
                onClick={() => {
                  setStage(i);
                  setAuto(false);
                }}
                className={`relative flex w-full gap-5 rounded-2xl p-3 text-left transition ${active ? "bg-white shadow-xl shadow-ink/5" : "hover:bg-white/50"}`}
                aria-current={active}
              >
                <span
                  className={`relative z-10 grid size-11 shrink-0 place-items-center rounded-full border transition ${
                    i <= stage ? "border-saffron bg-saffron text-ink" : "border-ink/15 bg-paper text-steel-2"
                  }`}
                >
                  <Icon className="size-5" strokeWidth={1.75} />
                </span>
                <span className="pt-1">
                  <span className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-steel-2">0{i + 1}</span>
                    <span className="font-semibold text-ink">{s.title}</span>
                  </span>
                  <span
                    className={`grid text-sm text-ink/70 transition-all duration-500 ${active ? "mt-1.5 grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                  >
                    <span className="overflow-hidden">{s.body}</span>
                  </span>
                </span>
                {active && auto && (
                  <span className="absolute inset-x-4 bottom-0 h-0.5 overflow-hidden rounded bg-ink/5">
                    <span key={stage} className="block h-full origin-left animate-[grow_3.6s_linear] bg-saffron" />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>

      {/* The passport */}
      <div className="brackets relative self-start rounded-sm bg-ink p-6 text-paper shadow-2xl shadow-ink/30 sm:p-8">
        <div className="flex items-start justify-between gap-6 border-b border-white/10 pb-6">
          <div>
            <p className="eyebrow text-saffron">Lot passport</p>
            <p className="font-wide mt-2 text-2xl font-bold">PR-1440 B-2</p>
            <p className="font-mono text-xs text-steel">Fuel-tank sealant · AMS-S-8802 · Semkit 6 oz</p>
          </div>
          <div className="relative size-28 shrink-0">
            <svg viewBox="0 0 120 120" className="size-full -rotate-90">
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="8" />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="#34d27b"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={lit("batch") ? C * (1 - remaining) : C}
                className="transition-[stroke-dashoffset] duration-1000 ease-out-expo"
              />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="font-wide text-2xl font-bold">{lit("batch") ? "87%" : "—"}</p>
                <p className="eyebrow text-[9px] text-steel">Shelf life</p>
              </div>
            </div>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 font-mono text-[13px]">
          <div className={row("source")}>
            <dt className="text-[10px] tracking-[0.2em] text-steel-2">MANUFACTURER</dt>
            <dd>PPG Aerospace</dd>
          </div>
          <div className={row("source")}>
            <dt className="text-[10px] tracking-[0.2em] text-steel-2">MFR CoC</dt>
            <dd className="text-signal">Captured ✓</dd>
          </div>
          <div className={row("batch")}>
            <dt className="text-[10px] tracking-[0.2em] text-steel-2">BATCH</dt>
            <dd>B-2 · 0485-1172</dd>
          </div>
          <div className={row("batch")}>
            <dt className="text-[10px] tracking-[0.2em] text-steel-2">EXPIRY</dt>
            <dd>Logged on receipt</dd>
          </div>
          <div className={row("storage")}>
            <dt className="text-[10px] tracking-[0.2em] text-steel-2">STORAGE</dt>
            <dd className="text-sky-300">Cold bay · per TDS</dd>
          </div>
          <div className={row("storage")}>
            <dt className="text-[10px] tracking-[0.2em] text-steel-2">ROTATION</dt>
            <dd>FEFO</dd>
          </div>
          <div className={row("dg")}>
            <dt className="text-[10px] tracking-[0.2em] text-steel-2">DG REVIEW</dt>
            <dd>Classified per SDS</dd>
          </div>
          <div className={row("dg")}>
            <dt className="text-[10px] tracking-[0.2em] text-steel-2">PACKED BY</dt>
            <dd>DGR-trained staff</dd>
          </div>
        </dl>

        <div className={`mt-6 border-t border-white/10 pt-5 ${row("docs")}`}>
          <p className="text-[10px] tracking-[0.2em] text-steel-2 font-mono">DOCUMENT PACK</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {["CoC", "SDS", "TDS", "Packing list", "DGD*"].map((d) => (
              <span key={d} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-xs">
                <FileCheck2 className="size-3.5 text-signal" /> {d}
              </span>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-steel-2">*Shipper&apos;s Declaration for Dangerous Goods, where applicable. Sample record for illustration.</p>
        </div>
      </div>
    </div>
  );
}
