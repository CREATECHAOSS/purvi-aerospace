import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileCheck2, Flame, Hourglass, Snowflake, CheckCircle2 } from "lucide-react";
import { categoryById, catalogDisclaimer, products } from "@/lib/catalog";
import { PackPicker } from "@/components/catalog/PackPicker";
import { ProductRow } from "@/components/catalog/Catalog";
import { SpecChip } from "@/components/ui";
import { Mark } from "@/components/Logo";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = products.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: `${p.name} — ${p.specs[0]}`,
    description: `${p.name} (${p.brand}): ${p.summary} Supplied batch-traced with CoC and SDS by ${site.legalName}.`,
    alternates: { canonical: `/consumables/${p.slug}` },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = products.find((x) => x.slug === slug);
  if (!p) notFound();
  const cat = categoryById[p.category];
  const related = products.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    brand: { "@type": "Brand", name: p.brand },
    category: cat.name,
    description: p.summary,
    additionalProperty: p.specs.map((s) => ({ "@type": "PropertyValue", name: "Specification", value: s })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="relative overflow-hidden pb-20 pt-32 sm:pt-36">
        <div className="bg-grid-dark absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" aria-hidden />
        <div className="container-x relative">
          <nav className="flex items-center gap-2 font-mono text-xs text-steel-2" aria-label="Breadcrumb">
            <Link href="/consumables" className="inline-flex items-center gap-1.5 hover:text-paper">
              <ArrowLeft className="size-3.5" /> Catalogue
            </Link>
            <span>/</span>
            <Link href={`/consumables#${cat.id}`} className="hover:text-paper">
              {cat.short}
            </Link>
          </nav>

          <div className="mt-10 grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="eyebrow text-saffron">{p.brand}</p>
              <h1 className="font-wide mt-4 text-4xl font-extrabold leading-[1] tracking-tight sm:text-6xl">{p.name}</h1>
              <p className="mt-4 text-lg text-steel">{p.type}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {p.specs.map((s) => (
                  <SpecChip key={s}>{s}</SpecChip>
                ))}
              </div>
              <p className="mt-8 max-w-2xl text-lg leading-relaxed text-paper/85">{p.summary}</p>

              <div className="mt-10 rounded-2xl border border-white/10 bg-ink-2 p-6 sm:p-8">
                <PackPicker product={p} />
                <p className="mt-5 text-xs text-steel-2">
                  Not the pack you need? Add it anyway and note the size. We&apos;ll quote what&apos;s available.
                </p>
              </div>
            </div>

            {/* Technical label */}
            <div className="lg:col-span-5">
              <div className="brackets relative overflow-hidden rounded-sm border border-white/15 bg-paper p-7 text-ink shadow-2xl shadow-black/40">
                <div className="flex items-start justify-between">
                  <Mark tone="light" className="h-9 w-auto" />
                  <span className="font-mono text-[10px] tracking-[0.2em] text-ink/50">{cat.code}</span>
                </div>
                <p className="mt-8 font-mono text-[10px] tracking-[0.2em] text-ink/50">PRODUCT</p>
                <p className="font-wide text-2xl font-bold leading-tight">{p.name}</p>
                <div className="mt-6 grid grid-cols-2 gap-4 border-t border-ink/15 pt-5 font-mono text-xs">
                  <div>
                    <p className="text-[10px] tracking-[0.2em] text-ink/50">SPEC</p>
                    <p className="mt-1">{p.specs.join(", ")}</p>
                  </div>
                  <div>
                    <p className="text-[10px] tracking-[0.2em] text-ink/50">BATCH</p>
                    <p className="mt-1">Per lot · traced</p>
                  </div>
                  <div>
                    <p className="text-[10px] tracking-[0.2em] text-ink/50">SHELF LIFE</p>
                    <p className="mt-1">{p.shelfLife ? "Controlled · logged" : "Per manufacturer"}</p>
                  </div>
                  <div>
                    <p className="text-[10px] tracking-[0.2em] text-ink/50">STORAGE</p>
                    <p className="mt-1">{p.coldChain ? "Cold chain" : "Ambient · per TDS"}</p>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap gap-1.5">
                  {p.dg && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-saffron px-2.5 py-1 text-[11px] font-semibold text-ink">
                      <Flame className="size-3" /> Dangerous goods
                    </span>
                  )}
                  {p.shelfLife && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber px-2.5 py-1 text-[11px] font-semibold text-ink">
                      <Hourglass className="size-3" /> Shelf-life item
                    </span>
                  )}
                  {p.coldChain && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-300 px-2.5 py-1 text-[11px] font-semibold text-ink">
                      <Snowflake className="size-3" /> Cold chain
                    </span>
                  )}
                </div>
                <div className="mt-8 flex h-10 items-end gap-[3px]" aria-hidden>
                  {Array.from({ length: 48 }, (_, i) => (
                    <span key={i} className="bg-ink" style={{ width: (i * 7) % 3 === 0 ? 3 : 1, height: `${60 + ((i * 13) % 40)}%` }} />
                  ))}
                </div>
              </div>

              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <div>
                  <p className="eyebrow text-steel-2">Typical uses</p>
                  <ul className="mt-3 space-y-2 text-sm">
                    {p.uses.map((u) => (
                      <li key={u} className="flex gap-2">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-signal" /> {u}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="eyebrow text-steel-2">Supplied with</p>
                  <ul className="mt-3 space-y-2 text-sm">
                    {["Manufacturer CoC", "Safety Data Sheet", "Technical Data Sheet", ...(p.dg ? ["DG declaration"] : [])].map((d) => (
                      <li key={d} className="flex gap-2">
                        <FileCheck2 className="mt-0.5 size-4 shrink-0 text-saffron" /> {d}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-paper py-20 text-ink">
          <div className="container-x">
            <h2 className="font-wide text-2xl font-bold">More in {cat.name}</h2>
            <div className="mt-6 border-t-2 border-ink">
              {related.map((r) => (
                <ProductRow key={r.slug} p={r} />
              ))}
            </div>
            <p className="mt-10 max-w-4xl text-xs leading-relaxed text-ink/50">{catalogDisclaimer}</p>
          </div>
        </section>
      )}
    </>
  );
}
