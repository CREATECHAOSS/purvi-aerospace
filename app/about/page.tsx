import type { Metadata } from "next";
import { Cta, PageHero, SectionHead } from "@/components/ui";
import { Mark } from "@/components/Logo";
import { Reveal } from "@/components/Reveal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Company",
  description:
    "Purvi Aerospace LLC is a UAE-based supplier of aviation consumables and chemicals, built around spec vetting, shelf-life control and documentation.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Company"
        title={
          <>
            Keeping fleets <span className="text-azure">flying.</span>
          </>
        }
        lead="Purvi Aerospace LLC is a UAE-based supplier of aviation consumables, chemicals and spares, serving operators and MROs across the Gulf, Africa, South Asia and beyond. Our job is simple: the right material, in date, with the paperwork, when the work package opens."
        aside={
          <div className="relative mx-auto aspect-square w-full max-w-xs">
            <div className="absolute inset-0 rounded-full bg-azure/20 blur-3xl" aria-hidden />
            <div className="relative grid size-full place-items-center rounded-full border border-line">
              <div className="grid size-3/4 place-items-center rounded-full border border-line">
                <Mark className="h-auto w-[88%]" />
              </div>
            </div>
          </div>
        }
      />

      <section className="py-24">
        <div className="container-x grid gap-16 lg:grid-cols-2">
          <Reveal>
            <SectionHead
              eyebrow="Mission"
              title="Make the boring parts of maintenance reliable."
              lead="Missing sealant can ground an aircraft just as surely as a failed LRU. Our job is to make sure the chemicals and consumables are on the shelf, in date, to spec, with the paperwork, when the work package opens."
            />
          </Reveal>
          <Reveal delay={100}>
            <div className="space-y-px overflow-hidden rounded-2xl border border-line bg-cloud-2">
              {[
                ["Technical procurement desk", "We start from your spec, not our stock list. Every line is checked against your maintenance data and approved alternates before we quote."],
                ["Consumables first", "Chemicals, lubricants, sealants and coatings are the core business. Spares and expendables are a supporting desk for the same customers."],
                ["Built for the region", "Operators, MROs and CAMOs across the GCC, Africa, South Asia and beyond, served from a Gulf hub."],
              ].map(([t, b]) => (
                <div key={t} className="bg-cloud p-7">
                  <h3 className="font-display text-lg font-bold">{t}</h3>
                  <p className="mt-2 text-steel">{b}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-cloud py-24 text-ink">
        <div className="container-x">
          <SectionHead tone="light" eyebrow="Principles" title="Four commitments." />
          <div className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {[
              ["01", "No grey market", "If we can't trace it to the manufacturer, we don't sell it."],
              ["02", "Straight answers", "Real availability, real shelf life, real lead times, even when the answer is no."],
              ["03", "Documentation is the product", "CoC and SDS aren't extras. They ship with every order."],
              ["04", "AOG means now", "Grounded aircraft get priority, around the clock."],
            ].map(([n, t, b]) => (
              <div key={n} className="border-t-2 border-ink pt-6">
                <p className="font-mono text-sm text-azure-3">{n}</p>
                <h3 className="font-display mt-3 text-xl font-bold">{t}</h3>
                <p className="mt-2 text-ink/65">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[linear-gradient(160deg,#0e4db5_0%,#0a3a8c_45%,#04165a_100%)] py-20 text-white sm:py-24">
        <div className="container-x flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-gold-2">{site.legalName}</p>
            <h2 className="font-display mt-4 text-3xl font-bold text-white sm:text-5xl">Let&apos;s talk consumables.</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Cta href="/contact" variant="white" className="text-azure">Request a quote</Cta>
            <Cta href={`mailto:${site.email.info}`} variant="ghost">
              {site.email.info}
            </Cta>
          </div>
        </div>
      </section>
    </>
  );
}
