import type { Metadata } from "next";
import { Catalog } from "@/components/catalog/Catalog";
import { Cta, PageHero } from "@/components/ui";
import { catalogDisclaimer, products, allSpecs } from "@/lib/catalog";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviation Consumables Catalogue — Oils, Sealants, Coatings & MRO Chemicals",
  description:
    "Aviation-grade turbine oils, greases, hydraulic fluids, fuel-tank sealants, adhesives, primers, topcoats, cleaners, corrosion inhibitors and shop consumables — batch-traced with CoC and SDS.",
  alternates: { canonical: "/consumables" },
};

export default function ConsumablesPage() {
  return (
    <>
      <PageHero
        eyebrow="Consumables catalogue"
        title={
          <>
            Aviation-grade <span className="text-azure">chemicals</span> & consumables.
          </>
        }
        lead="Common lines are listed below. Anything else is a part number away: we source to specification across OEM and authorised distribution channels."
        aside={
          <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 text-center">
            {[
              [String(products.length), "Listed lines"],
              [String(allSpecs.length), "Specs"],
              ["CoC", "Every lot"],
            ].map(([n, l]) => (
              <div key={l} className="bg-ink-2 px-3 py-5">
                <dt className="sr-only">{l}</dt>
                <dd className="font-display text-2xl font-bold">{n}</dd>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-steel-2">{l}</p>
              </div>
            ))}
          </dl>
        }
      >
        <Cta href="/contact">Quote a list</Cta>
        <Cta href={`mailto:${site.email.rfq}`} variant="ghost">
          {site.email.rfq}
        </Cta>
      </PageHero>
      <Catalog />
      <div className="bg-cloud pb-16 text-ink">
        <p className="container-x max-w-4xl text-xs leading-relaxed text-ink/50">{catalogDisclaimer}</p>
      </div>
    </>
  );
}
