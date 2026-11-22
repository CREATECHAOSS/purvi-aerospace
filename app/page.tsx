import Link from "next/link";
import { ArrowUpRight, ShieldCheck, Thermometer, FileText, Search, Timer, Siren } from "lucide-react";
import { Globe } from "@/components/home/Globe";
import { DepartureBoard } from "@/components/home/DepartureBoard";
import { BatchPassport } from "@/components/home/BatchPassport";
import { DeskClock } from "@/components/home/DeskClock";
import { AircraftExplorer } from "@/components/home/AircraftExplorer";
import { InstrumentPanel } from "@/components/home/InstrumentPanel";
import { AogRadar } from "@/components/home/AogRadar";
import { PeriodicTable } from "@/components/home/PeriodicTable";
import { HeroSearch } from "@/components/HeroSearch";
import { Reveal } from "@/components/Reveal";
import { Cta, GoldArc, SectionHead } from "@/components/ui";
import { Pending } from "@/components/Pending";
import { allSpecs } from "@/lib/catalog";
import { site, telHref } from "@/lib/site";


export default function Home() {
  return (
    <>
      {/* ───────── HERO ───────── */}
      <section className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,var(--color-cloud)_100%)] pt-28 sm:pt-32">
        <div className="bg-grid-light absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_70%_40%,black_20%,transparent_70%)]" aria-hidden />
        <div className="absolute left-1/2 top-0 -z-10 h-[40rem] w-[80rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(14,77,181,0.08),transparent)]" aria-hidden />

        <div className="container-x grid items-center gap-8 lg:grid-cols-12">
          <div className="relative z-10 min-w-0 pb-6 pt-10 lg:col-span-7 lg:pb-24">
            <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-2 text-steel">
              <span className="flex items-center gap-2 whitespace-nowrap rounded-full border border-signal/30 bg-signal/10 px-2.5 py-1 text-signal">
                <span className="size-1.5 rounded-full bg-signal" /> RFQ desk open
              </span>
              <span className="whitespace-nowrap">Aviation consumables · UAE</span>
            </p>
            <h1 className="font-display mt-7 text-[2.6rem] font-bold leading-[1.02] tracking-tight text-ink sm:text-7xl xl:text-[5.4rem]">
              Keeping fleets
              <br />
              <span className="relative inline-block text-azure">
                flying.
                <GoldArc className="absolute -bottom-4 left-0 h-3 w-full" />
              </span>
            </h1>
            <p className="mt-9 max-w-xl text-lg leading-relaxed text-steel sm:text-xl">
              Aviation consumables, chemicals and spares from a UAE hub: sourced through OEM channels, shelf-life verified and shipped with CoC and SDS to hangars worldwide.
            </p>
            <div className="mt-9">
              <HeroSearch />
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Cta href="/contact">Request a quote</Cta>
              <Cta href="/consumables" variant="ghost">
                Browse the catalogue
              </Cta>
            </div>
          </div>

          <div className="relative -mx-4 aspect-square sm:mx-0 lg:col-span-5 lg:-mr-16 lg:aspect-auto lg:h-[44rem]">
            <Globe className="absolute inset-0 size-full" />
            <div className="pointer-events-none absolute bottom-[12%] left-[6%] hidden rounded-lg border border-line bg-white/85 px-3 py-2 font-mono text-[11px] text-steel shadow-card backdrop-blur sm:block">
              <span className="text-azure">●</span> Live day / night · 36 cities · drag to rotate
            </div>
          </div>
        </div>

        <div className="container-x relative z-10 -mt-4 pb-20 lg:-mt-16">
          <Reveal>
            <DepartureBoard />
          </Reveal>
        </div>
      </section>

      {/* ───────── SPEC MARQUEE ───────── */}
      <section className="bg-ink py-5" aria-label="Specifications we supply against">
        <div className="flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
          <div className="flex shrink-0 animate-marquee gap-10 pr-10 font-mono text-sm text-white/75">
            {[...allSpecs, ...allSpecs].map((s, i) => (
              <span key={i} className="flex items-center gap-10 whitespace-nowrap">
                {s}
                <span className="text-gold-2">✦</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── PERIODIC TABLE ───────── */}
      <section className="relative overflow-hidden border-t border-line bg-white py-24 sm:py-32">
        <div className="bg-grid-light absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" aria-hidden />
        <div className="absolute -right-32 top-10 size-[34rem] rounded-full bg-azure/[0.05] blur-[140px]" aria-hidden />
        <div className="container-x relative">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <SectionHead
              eyebrow="The consumables desk"
              title={<>The periodic table of aviation consumables.</>}
              lead="Six product families from the manufacturers your maintenance manuals already specify. Pick a brand to see what we source from it, or a family to light up its suppliers."
            />
            <Link href="/consumables" className="group inline-flex items-center gap-2 font-semibold text-ink">
              Full catalogue <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="mt-14">
            <PeriodicTable />
          </div>
        </div>
      </section>

      {/* ───────── AIRCRAFT EXPLORER ───────── */}
      <section className="relative overflow-hidden bg-azure-soft py-24 sm:py-32">
        <div className="bg-grid-light absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" aria-hidden />
        <div className="container-x relative">
          <SectionHead
            eyebrow="Nose to tail"
            title={<>Every zone of the aircraft. Every consumable it runs on.</>}
            lead="Pick a zone to see the oils, sealants, greases and coatings that keep it in service. Add any of them straight to your RFQ."
          />
          <div className="mt-16">
            <AircraftExplorer />
          </div>
        </div>
      </section>

      {/* ───────── BATCH PASSPORT ───────── */}
      <section className="relative overflow-hidden bg-white py-24 text-ink sm:py-32">
        <div className="bg-grid-light absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
        <div className="container-x relative">
          <SectionHead
            tone="light"
            eyebrow="Shelf-life & traceability"
            title={<>Every lot carries a passport.</>}
            lead="Chemicals expire. Sealants need cold storage. Dangerous goods need the right paperwork. We record all of it against each lot, from the manufacturer to your stores."
          />
          <div className="mt-16">
            <BatchPassport />
          </div>
        </div>
      </section>

      {/* ───────── PROMISES ───────── */}
      <section className="py-24 sm:py-32">
        <div className="container-x">
          <SectionHead
            eyebrow="How we work"
            title={<>Handled like aviation chemicals. Not like general freight.</>}
            lead="General parts brokers skip the compliance steps that chemicals need. These are the four we never skip."
          />
          <div className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Search, t: "Spec vetting", b: "Each line is matched to your manual's material spec or approved alternate before we quote." },
              { icon: Thermometer, t: "Shelf-life control", b: "Cure and expiry dates are logged on receipt. We confirm remaining life on every quote." },
              { icon: ShieldCheck, t: "DG compliant", b: "IATA DGR classification, UN-spec packaging and declarations for hazardous classes." },
              { icon: FileText, t: "Paperwork intact", b: "Manufacturer CoC and SDS with every shipment, plus TDS and 8130-3 / Form 1 for spares where applicable." },
            ].map((x, i) => (
              <Reveal key={x.t} delay={i * 80}>
                <div className="brackets h-full rounded-sm border border-line bg-white p-7 text-steel shadow-card">
                  <x.icon className="size-7 text-azure" strokeWidth={1.5} />
                  <h3 className="font-display mt-6 text-lg font-bold text-ink">{x.t}</h3>
                  <p className="mt-3 text-sm leading-relaxed">{x.b}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-20">
            <InstrumentPanel specs={allSpecs.length} />
          </div>
        </div>
      </section>

      {/* ───────── SPARES ───────── */}
      <section className="relative overflow-hidden bg-ink py-24 text-white sm:py-32">
        <div className="bg-gold-metal absolute inset-x-0 top-0 h-[3px]" aria-hidden />
        <div className="absolute -right-40 -top-40 size-[36rem] rounded-full bg-azure/30 blur-[140px]" aria-hidden />
        <div className="container-x relative grid gap-16 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHead
              tone="dark"
              eyebrow="Also from the desk"
              title={<>Spares, rotables & expendables.</>}
              lead="When consumables customers need hardware too, we source it through vetted supplier pools: rotables, LRUs, standard parts and kitted expendables, with airworthiness documentation."
            />
            <div className="mt-10">
              <Cta href="/spares" variant="white">
                Spares capability
              </Cta>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              ["Airbus", "A320 family · A330 · A350"],
              ["Boeing", "737 NG/MAX · 777 · 787"],
              ["Regional", "ATR 42/72 · Dash 8 · E-Jets"],
              ["Engines", "CFM56 · LEAP · V2500 · PW100"],
            ].map(([a, b], i) => (
              <Reveal key={a} delay={i * 80}>
                <div className="group h-full rounded-2xl border border-white/10 bg-white/[0.06] p-6 transition hover:border-gold-2/60 hover:bg-white/10">
                  <p className="font-display text-xl font-bold text-white">{a}</p>
                  <p className="mt-2 font-mono text-xs leading-relaxed text-white/65">{b}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── AOG ───────── */}
      <section className="relative overflow-hidden bg-[linear-gradient(135deg,#d92d2d_0%,#b42222_55%,#8f1a1a_100%)] py-24 text-white sm:py-28">
        <div className="hazard-stripes-white absolute inset-x-0 top-0 h-2 opacity-60" aria-hidden />
        <div className="absolute -left-20 top-1/2 size-[30rem] -translate-y-1/2 rounded-full bg-white/10 blur-[140px]" aria-hidden />
        <div className="container-x relative grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="eyebrow flex items-center gap-3 text-white/85">
              <Siren className="size-4" /> Aircraft on ground
            </p>
            <h2 className="font-display mt-5 text-4xl font-bold leading-[0.98] text-white sm:text-6xl">
              Grounded? <br />
              <span className="text-white/80">We move now.</span>
            </h2>
            <p className="mt-6 max-w-xl text-lg text-white/85">
              Mark any request AOG and it goes to the front of the queue: stock checks across our network, trace review, and next-flight-out routing.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Cta href="/aog" variant="white" className="text-aog-ink">
                Open the AOG desk
              </Cta>
              <Cta href={`mailto:${site.email.aog}?subject=AOG%20—%20`} variant="ghost" className="text-white">
                {site.email.aog}
              </Cta>
            </div>
          </div>
          <div className="lg:col-span-5">
            <AogRadar tone="red" className="mx-auto mb-8 w-full max-w-sm" />
            <div className="rounded-2xl bg-white p-7 shadow-[0_24px_48px_-24px_rgb(60_0_0/0.6)]">
              <div className="flex items-center justify-between">
                <p className="eyebrow text-aog-ink">Desk time</p>
                <Timer className="size-4 text-aog-ink" />
              </div>
              <DeskClock className="mt-4 text-ink" />
              <div className="mt-6 border-t border-line pt-5 text-sm text-steel">
                AOG hotline:{" "}
                {site.phone.aog ? (
                  <a href={telHref(site.phone.aog)} className="font-mono text-ink hover:underline">
                    {site.phone.aog}
                  </a>
                ) : (
                  <span className="font-mono text-ink">
                    <Pending value={null} label="phone aog" fallback="via email, monitored 24/7" />
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── FINAL CTA ───────── */}
      <section className="relative overflow-hidden bg-[linear-gradient(160deg,#0e4db5_0%,#0a3a8c_45%,#04165a_100%)] pb-28 pt-24 text-white sm:pb-36 sm:pt-32">
        <div className="bg-grid-dark absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" aria-hidden />
        <GoldArc className="absolute inset-x-0 bottom-8 mx-auto h-6 w-[min(72rem,92%)]" />
        <div className="container-x relative grid gap-10 lg:grid-cols-12 lg:items-end">
          <h2 className="font-display text-4xl font-bold leading-[0.95] tracking-tight sm:text-7xl lg:col-span-8">
            Send us the list. <br />
            <span className="text-gold-2">We&apos;ll send back answers.</span>
          </h2>
          <div className="lg:col-span-4">
            <p className="text-lg text-white/80">
              Part numbers, specs or product names, in any format. You get availability, remaining shelf life, documentation and pricing back, usually within a day.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Cta href="/contact" variant="white" className="text-azure">
                Start an RFQ
              </Cta>
              <Cta href={`mailto:${site.email.rfq}`} variant="ghost">
                {site.email.rfq}
              </Cta>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
