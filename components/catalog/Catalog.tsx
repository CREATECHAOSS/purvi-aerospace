"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search, Snowflake, Flame, Hourglass, X, ArrowUpRight } from "lucide-react";
import { categories, products, searchProducts, type Product, type CategoryId } from "@/lib/catalog";
import { AddToRfq } from "@/components/rfq/AddToRfq";
import { SpecChip } from "@/components/ui";

function Flags({ p }: { p: Product }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {p.dg && (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#ffe9e0] px-2 py-0.5 text-[11px] font-medium text-saffron-3" title="Typically shipped as dangerous goods">
          <Flame className="size-3" /> DG
        </span>
      )}
      {p.shelfLife && (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#fff4d9] px-2 py-0.5 text-[11px] font-medium text-[#9a6400]" title="Shelf-life controlled">
          <Hourglass className="size-3" /> Shelf-life
        </span>
      )}
      {p.coldChain && (
        <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-medium text-sky-800" title="Temperature-controlled storage">
          <Snowflake className="size-3" /> Cold chain
        </span>
      )}
    </div>
  );
}

export function ProductRow({ p }: { p: Product }) {
  return (
    <article className="group grid gap-4 border-b border-ink/10 py-6 transition-colors hover:bg-white/60 sm:grid-cols-[1fr_auto] sm:items-center sm:px-4 lg:grid-cols-[2.2fr_1.4fr_1.2fr_auto]">
      <div className="min-w-0">
        <p className="font-mono text-[11px] uppercase tracking-wider text-ink/45">{p.brand}</p>
        <Link href={`/consumables/${p.slug}`} className="mt-1 block font-semibold text-ink decoration-saffron decoration-2 underline-offset-4 hover:underline">
          <span className="text-lg">{p.name}</span>
        </Link>
        <p className="mt-0.5 text-sm text-ink/60">{p.type}</p>
      </div>
      <div className="flex flex-wrap gap-1.5 sm:col-span-2 lg:col-span-1">
        {p.specs.map((s) => (
          <SpecChip key={s} tone="light">
            {s}
          </SpecChip>
        ))}
      </div>
      <div className="space-y-2 sm:col-span-1">
        <Flags p={p} />
        <p className="font-mono text-[11px] text-ink/50">{p.packs.slice(0, 3).join(" · ")}</p>
      </div>
      <div className="flex items-center gap-2 sm:col-start-2 sm:row-start-1 lg:col-start-auto lg:row-start-auto">
        <Link
          href={`/consumables/${p.slug}`}
          className="grid size-9 place-items-center rounded-full border border-ink/15 text-ink/60 transition hover:border-ink hover:text-ink"
          aria-label={`View ${p.name}`}
        >
          <ArrowUpRight className="size-4" />
        </Link>
        <AddToRfq product={p} variant="icon" className="text-ink" />
      </div>
    </article>
  );
}

export function Catalog() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const [flags, setFlags] = useState({ dg: false, shelfLife: false, coldChain: false });

  useEffect(() => {
    const h = window.location.hash.slice(1);
    if (categories.some((c) => c.id === h)) setTimeout(() => document.getElementById(h)?.scrollIntoView(), 50);
  }, []);

  const filtered = useMemo(() => {
    let list = searchProducts(q);
    if (cat !== "all") list = list.filter((p) => p.category === cat);
    (Object.keys(flags) as (keyof typeof flags)[]).forEach((f) => {
      if (flags[f]) list = list.filter((p) => p[f]);
    });
    return list;
  }, [q, cat, flags]);

  const filtering = q || cat !== "all" || Object.values(flags).some(Boolean);

  return (
    <div className="bg-paper text-ink">
      <div className="sticky top-[4.5rem] z-30 border-b border-ink/10 bg-paper/90 backdrop-blur-xl">
        <div className="container-x flex flex-col gap-3 py-4 lg:flex-row lg:items-center">
          <label className="flex h-11 items-center gap-3 rounded-full border border-ink/15 bg-white px-4 focus-within:border-saffron lg:w-80">
            <Search className="size-4 text-ink/50" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter by name, spec, brand…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-ink/40"
              aria-label="Filter catalogue"
            />
            {q && (
              <button onClick={() => setQ("")} aria-label="Clear filter">
                <X className="size-4 text-ink/50" />
              </button>
            )}
          </label>
          <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 lg:mx-0 lg:px-0 lg:pb-0">
            {[{ id: "all" as const, short: "All" }, ...categories].map((c) => (
              <button
                key={c.id}
                onClick={() => setCat(c.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm transition ${
                  cat === c.id ? "bg-ink text-paper" : "text-ink/65 hover:bg-ink/5 hover:text-ink"
                }`}
              >
                {c.short}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5 lg:ml-auto">
            {(
              [
                ["dg", "DG"],
                ["shelfLife", "Shelf-life"],
                ["coldChain", "Cold chain"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                onClick={() => setFlags((f) => ({ ...f, [k]: !f[k] }))}
                className={`rounded-full border px-3 py-1.5 text-xs transition ${
                  flags[k] ? "border-saffron bg-saffron text-ink" : "border-ink/15 text-ink/60 hover:border-ink/40"
                }`}
                aria-pressed={flags[k]}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container-x pb-24">
        {filtering ? (
          <section className="pt-10">
            <p className="font-mono text-xs uppercase tracking-widest text-ink/50">
              {filtered.length} result{filtered.length === 1 ? "" : "s"}
            </p>
            <div className="mt-4 border-t border-ink/10">
              {filtered.map((p) => (
                <ProductRow key={p.slug} p={p} />
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="rounded-2xl border border-dashed border-ink/20 p-10 text-center">
                <p className="font-wide text-xl font-bold">Not listed. Very likely sourceable.</p>
                <p className="mx-auto mt-2 max-w-md text-ink/60">
                  The catalogue shows common lines only. Send us the part number or spec and we&apos;ll check our supplier network.
                </p>
                <Link
                  href={`/contact?pn=${encodeURIComponent(q)}#rfq`}
                  className="mt-6 inline-flex rounded-full bg-ink px-6 py-3 text-sm font-semibold text-paper hover:bg-ink-3"
                >
                  Quote “{q || "my part"}” →
                </Link>
              </div>
            )}
          </section>
        ) : (
          categories.map((c) => {
            const list = products.filter((p) => p.category === c.id);
            return (
              <section key={c.id} id={c.id} className="scroll-mt-44 pt-20">
                <div className="grid gap-6 lg:grid-cols-[1fr_2fr] lg:items-end">
                  <div>
                    <p className="font-mono text-xs text-saffron-3">{c.code}</p>
                    <h2 className="font-wide mt-2 text-3xl font-bold leading-tight sm:text-4xl">{c.name}</h2>
                  </div>
                  <p className="max-w-2xl text-ink/65 lg:justify-self-end lg:text-right">{c.blurb}</p>
                </div>
                <div className="mt-8 border-t-2 border-ink">
                  {list.map((p) => (
                    <ProductRow key={p.slug} p={p} />
                  ))}
                </div>
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}
