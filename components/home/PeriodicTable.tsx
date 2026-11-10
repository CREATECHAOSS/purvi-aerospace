"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { categories, products, type CategoryId, type Product } from "@/lib/catalog";
import { AddToRfq } from "@/components/rfq/AddToRfq";

/** Family colours, used only inside this table. */
export const FAMILY: Record<CategoryId, { color: string; label: string }> = {
  lubricants: { color: "#9c6f1a", label: "Oils & hydraulics" },
  adhesives: { color: "#5b47c2", label: "Adhesives & sealants" },
  cleaning: { color: "#0f7c80", label: "Cleaners & solvents" },
  paints: { color: "#b8325f", label: "Paints & coatings" },
  general: { color: "#0e4db5", label: "MRO chemicals" },
  shop: { color: "#5b6584", label: "Shop consumables" },
};

type Brand = { id: string; name: string; sym: string; logo?: string; h?: string; match: string[]; exclude?: string[] };

// Logos: Wikimedia Commons (see brand-src/oem-raw), normalised to mono by scripts/process-oem.mjs.
const BRANDS: Brand[] = [
  { id: "shell", name: "Shell Aviation", sym: "Sh", logo: "shell", h: "h-6", match: ["Shell"] },
  { id: "exxonmobil", name: "ExxonMobil", sym: "Xm", logo: "exxonmobil", h: "h-5", match: ["ExxonMobil"] },
  { id: "eastman", name: "Eastman", sym: "Ea", logo: "eastman", h: "h-4", match: ["Eastman"] },
  { id: "ppg", name: "PPG Aerospace", sym: "Pp", logo: "ppg", h: "h-9", match: ["PPG"] },
  { id: "henkel", name: "Henkel", sym: "Hk", logo: "henkel", h: "h-9", match: ["Henkel", "Turco"], exclude: ["Loctite"] },
  { id: "loctite", name: "Loctite", sym: "Lc", logo: "loctite", h: "h-5", match: ["Loctite"] },
  { id: "3m", name: "3M", sym: "3m", logo: "3m", h: "h-9", match: ["3M"] },
  { id: "huntsman", name: "Huntsman", sym: "Hu", logo: "huntsman", h: "h-4", match: ["Huntsman"] },
  { id: "dow", name: "Dow", sym: "Dw", logo: "dow", h: "h-7", match: ["Dow"] },
  { id: "akzonobel", name: "AkzoNobel", sym: "Ak", logo: "akzonobel", h: "h-5", match: ["AkzoNobel"] },
  { id: "sherwin", name: "Sherwin-Williams", sym: "Sw", logo: "sherwin", h: "h-9", match: ["Sherwin"] },
  { id: "clariant", name: "Clariant", sym: "Cl", logo: "clariant", h: "h-5", match: ["Clariant"] },
  { id: "chemtronics", name: "Chemtronics", sym: "Ct", match: ["Chemtronics"] },
  { id: "zipchem", name: "Zip-Chem", sym: "Zc", match: ["Zip-Chem"] },
  { id: "brulin", name: "Brulin", sym: "Br", match: ["Brulin"] },
  { id: "ardrox", name: "Ardrox", sym: "Ad", match: ["Ardrox"] },
  { id: "kilfrost", name: "Kilfrost", sym: "Kf", match: ["Kilfrost"] },
  { id: "lps", name: "LPS", sym: "Lp", match: ["LPS"] },
];

function lines(b: Brand): Product[] {
  return products.filter((p) => {
    const hay = `${p.brand} ${p.name}`;
    return b.match.some((m) => hay.includes(m)) && !(b.exclude ?? []).some((x) => hay.includes(x));
  });
}

function FamilyBars({ fams, className = "" }: { fams: CategoryId[]; className?: string }) {
  return (
    <div className={`flex gap-1 ${className}`}>
      {fams.map((f) => (
        <span key={f} className="h-1 flex-1 rounded-full" style={{ background: FAMILY[f].color }} />
      ))}
    </div>
  );
}

function BrandMark({ b, big = false }: { b: Brand; big?: boolean }) {
  if (b.logo)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={`/brand/oem/${b.logo}.svg`} alt={b.name} className={`${big ? "h-14 max-w-[85%]" : `${b.h} max-w-[78%]`} w-auto object-contain`} draggable={false} />;
  return <span className={`font-display font-semibold tracking-tight text-ink ${big ? "text-4xl" : "text-[15px] sm:text-base"}`}>{b.name}</span>;
}

export function PeriodicTable() {
  const data = useMemo(
    () =>
      BRANDS.map((b, i) => {
        const ls = lines(b);
        const fams = Array.from(new Set(ls.map((p) => p.category))) as CategoryId[];
        return { ...b, n: i + 1, lines: ls, fams };
      }),
    [],
  );
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [fam, setFam] = useState<CategoryId | null>(null);

  useEffect(() => {
    // Auto-cycle on desktop only; on phones the card sits below the grid and would jump the page.
    if (!auto || !window.matchMedia("(min-width: 1024px)").matches) return;
    const id = setInterval(() => setActive((a) => (a + 1) % data.length), 3200);
    return () => clearInterval(id);
  }, [auto, data.length]);

  const pick = (i: number) => {
    setActive(i);
    setAuto(false);
  };
  const cur = data[active];

  return (
    <div>
      {/* Key */}
      <div
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
        onMouseLeave={() => setFam(null)}
      >
        {categories.map((c) => {
          const count = products.filter((p) => p.category === c.id).length;
          const on = fam === c.id;
          return (
            <button
              key={c.id}
              onMouseEnter={() => setFam(c.id)}
              onFocus={() => setFam(c.id)}
              onClick={() => setFam(on ? null : c.id)}
              className={`group flex shrink-0 items-center gap-2.5 rounded-full border px-3.5 py-2 text-sm transition ${
                on ? "border-ink/25 bg-cloud-2 text-ink" : "border-line bg-white text-steel hover:text-ink"
              }`}
            >
              <span className="size-2.5 rounded-full" style={{ background: FAMILY[c.id].color, boxShadow: `0 0 0 3px ${FAMILY[c.id].color}22` }} />
              {FAMILY[c.id].label}
              <span className="font-mono text-[11px] text-steel-2">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,22rem)_1fr]">
        {/* Featured element */}
        <div key={cur.id} className="zone-panel relative order-2 flex flex-col overflow-hidden rounded-2xl border border-line bg-white p-6 shadow-card lg:order-1 lg:sticky lg:top-28 lg:min-h-[34rem] lg:self-start">
          <div className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full opacity-[0.08] blur-3xl" style={{ background: FAMILY[cur.fams[0] ?? "general"].color }} />
          <div className="flex items-start justify-between font-mono">
            <span className="text-2xl text-ink">{cur.n}</span>
            <span className="text-right text-xs leading-5 text-steel">
              {cur.lines.length} line{cur.lines.length === 1 ? "" : "s"}
              <br />
              listed
            </span>
          </div>
          <div className="grid h-32 place-items-center">
            <BrandMark b={cur} big />
          </div>
          <div className="flex items-baseline justify-between">
            <p className="font-display text-xl font-semibold text-ink">{cur.name}</p>
            <p className="font-display text-3xl font-semibold text-ink/20">{cur.sym}</p>
          </div>
          <FamilyBars fams={cur.fams} className="mt-3" />
          <ul className="mt-5 divide-y divide-line border-t border-line">
            {cur.lines.slice(0, 5).map((p) => (
              <li key={p.slug} className="flex items-center gap-3 py-2.5">
                <span className="size-1.5 shrink-0 rounded-full" style={{ background: FAMILY[p.category].color }} />
                <Link href={`/consumables/${p.slug}`} className="group min-w-0 flex-1">
                  <span className="flex items-center gap-1 truncate text-sm font-medium group-hover:text-azure">
                    {p.name} <ArrowUpRight className="size-3 opacity-0 transition group-hover:opacity-100" />
                  </span>
                  <span className="block truncate font-mono text-[10px] text-steel-2">{p.specs.join(" · ")}</span>
                </Link>
                <AddToRfq product={p} variant="icon" className="size-8 text-ink" />
              </li>
            ))}
          </ul>
          {cur.lines.length > 5 && <p className="mt-2 font-mono text-[11px] text-steel-2">+ {cur.lines.length - 5} more in the catalogue</p>}
        </div>

        {/* Table */}
        <div className="order-1 grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-2.5 lg:order-2 xl:grid-cols-6">
          {data.map((b, i) => {
            const on = i === active;
            const dim = fam !== null && !b.fams.includes(fam);
            const glow = FAMILY[b.fams[0] ?? "general"].color;
            return (
              <button
                key={b.id}
                onMouseEnter={() => pick(i)}
                onFocus={() => pick(i)}
                onClick={() => pick(i)}
                aria-label={`${b.name}: ${b.lines.length} lines`}
                aria-pressed={on}
                className={`group relative flex aspect-[4/5] flex-col rounded-xl border bg-white p-2.5 text-left transition duration-300 ${
                  on ? "-translate-y-1 border-ink/25" : "border-line hover:-translate-y-1 hover:border-line-2 hover:shadow-card"
                } ${dim ? "opacity-25" : "opacity-100"}`}
                style={on ? { boxShadow: `0 18px 36px -20px ${glow}aa, inset 0 0 0 1px ${glow}66` } : undefined}
              >
                <span className="flex justify-between font-mono text-[10px] leading-none text-steel">
                  <span>{b.n}</span>
                  <span className="text-ink/40">{b.sym}</span>
                </span>
                <span className="grid flex-1 place-items-center">
                  <BrandMark b={b} />
                </span>
                <FamilyBars fams={b.fams} />
              </button>
            );
          })}
          <Link
            href="/consumables"
            className="col-span-full flex items-center justify-between rounded-xl border border-dashed border-line-2 px-5 py-4 text-sm text-steel transition hover:border-azure hover:text-ink"
          >
            <span>
              <span className="font-display text-base font-semibold text-ink">{products.length} listed lines</span> · many more brands and part numbers on request
            </span>
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
      <p className="mt-8 max-w-3xl text-xs leading-relaxed text-steel-2">
        Brand names and logos are trademarks of their respective owners and are shown to identify the products we source. Purvi Aerospace LLC is an
        independent supplier; no affiliation, endorsement or OEM authorisation is implied.
      </p>
    </div>
  );
}
