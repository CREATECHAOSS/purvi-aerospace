import type { Metadata } from "next";
import { Cog, Wrench, Package, FileBadge, Timer, Globe2, CheckCircle2 } from "lucide-react";
import { Cta, PageHero, SectionHead } from "@/components/ui";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Aircraft Spares, Rotables & Expendables",
  description:
    "Rotables, LRUs, standard hardware and kitted expendables for Airbus, Boeing, ATR, Dash 8 and Embraer fleets, with FAA 8130-3 / EASA Form 1 documentation where applicable.",
  alternates: { canonical: "/spares" },
};

const conditions = [
  ["NE", "New", "Factory new, with manufacturer certification."],
  ["NS", "New surplus", "Unused, from surplus inventory with traceability."],
  ["OH", "Overhauled", "Returned to service by an approved repair station."],
  ["SV", "Serviceable", "Inspected / tested and released to service."],
  ["AR", "As removed", "Removed from aircraft. Core or exchange use."],
];

export default function SparesPage() {
  return (
    <>
      <PageHero
        eyebrow="Spares desk"
        title={
          <>
            Spares, rotables <br className="hidden sm:block" />& <span className="text-azure">expendables.</span>
          </>
        }
        lead="Consumables are our core. When the same customers need hardware, our spares desk sources it through vetted supplier pools, with the same focus on documentation."
      >
        <Cta href="/contact">Submit a spares RFQ</Cta>
        <Cta href="/aog" variant="ghost">
          AOG requirement?
        </Cta>
      </PageHero>

      <section className="py-24">
        <div className="container-x grid gap-6 lg:grid-cols-2">
          {[
            {
              icon: Cog,
              tag: "Rotables & LRUs",
              title: "Line-replaceable units, outright or exchange.",
              items: [
                "Engine & APU accessories",
                "Flight-control & landing-gear components",
                "Avionics & communications LRUs",
                "Cabin, galley & interior parts",
                "Alternate part-number (interchangeability) checks",
                "FAA 8130-3 / EASA Form 1 where applicable",
              ],
            },
            {
              icon: Package,
              tag: "Expendables & hardware",
              title: "High-turn hardware, kitted for the check.",
              items: [
                "AN, MS, NAS & OEM standard fasteners",
                "O-rings, seals & gaskets",
                "Hydraulic, fuel & pneumatic filter elements",
                "Bearings, bushings & clamps",
                "Kitting for A- / C-check work packages",
                "Manufacturer CoC on every line",
              ],
            },
          ].map((b, i) => (
            <Reveal key={b.tag} delay={i * 100}>
              <article className="brackets h-full rounded-sm border border-line bg-cloud p-8 sm:p-10">
                <b.icon className="size-8 text-azure" strokeWidth={1.4} />
                <p className="eyebrow mt-8 text-steel-2">{b.tag}</p>
                <h2 className="font-display mt-3 text-2xl font-bold sm:text-3xl">{b.title}</h2>
                <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                  {b.items.map((it) => (
                    <li key={it} className="flex gap-2.5 text-sm text-steel">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-signal" /> {it}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative bg-ink py-24 text-white">
        <div className="bg-gold-metal absolute inset-x-0 top-0 h-[3px]" aria-hidden />
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHead tone="dark" eyebrow="Condition codes" title="Know what you're buying." lead="Every quote states condition and certification up front." />
          </div>
          <div className="lg:col-span-8">
            <div className="border-t-2 border-gold-2">
              {conditions.map(([code, name, desc]) => (
                <div key={code} className="grid grid-cols-[4.5rem_1fr] items-baseline gap-4 border-b border-white/10 py-5 sm:grid-cols-[5rem_12rem_1fr]">
                  <span className="font-display text-3xl font-bold text-gold-2">{code}</span>
                  <span className="font-semibold">{name}</span>
                  <span className="col-span-2 text-white/65 sm:col-span-1">{desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="container-x">
          <SectionHead eyebrow="Fleet coverage" title="Sourcing support for the world's most-flown types." />
          <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-cloud-2 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Airbus", ["A320ceo / neo family", "A330", "A350"]],
              ["Boeing", ["737 Classic / NG / MAX", "777", "787"]],
              ["Regional", ["ATR 42 / 72", "De Havilland Dash 8", "Embraer E-Jets"]],
              ["Powerplants", ["CFM56 / LEAP", "IAE V2500", "PW100 / PW150", "APS3200 / GTCP131"]],
            ].map(([t, list]) => (
              <div key={t as string} className="bg-white p-8">
                <p className="font-display text-2xl font-bold">{t}</p>
                <ul className="mt-5 space-y-1.5 font-mono text-sm text-steel">
                  {(list as string[]).map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-20 grid gap-10 md:grid-cols-3">
            {[
              { icon: FileBadge, t: "Paperwork first", b: "Back-to-birth or last-operator trace reviewed before we quote, not after you've raised the PO." },
              { icon: Timer, t: "Fast bids", b: "Standard spares RFQs are targeted for a response within 24 hours." },
              { icon: Globe2, t: "Routed from the UAE", b: "A Gulf hub between Europe, Africa and Asia, with short transit to most of the operators we serve." },
            ].map((x) => (
              <div key={x.t}>
                <x.icon className="size-7 text-azure" strokeWidth={1.5} />
                <h3 className="font-display mt-5 text-lg font-bold">{x.t}</h3>
                <p className="mt-2 text-steel">{x.b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[linear-gradient(160deg,#0e4db5_0%,#0a3a8c_45%,#04165a_100%)] py-20 text-white">
        <div className="container-x flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">Need a part sourced?</h2>
            <p className="mt-3 max-w-xl text-white/80">Send the P/N, alternate P/N, condition and certification you need. Every line is checked for accuracy and trace.</p>
          </div>
          <div className="flex gap-3">
            <Cta href="/contact" variant="white" className="text-azure">Submit RFQ</Cta>
            <Cta href="/contact" variant="ghost">
              <Wrench className="size-4" /> Kitting enquiry
            </Cta>
          </div>
        </div>
      </section>
    </>
  );
}
