import type { Metadata } from "next";
import { Siren, Mail, Phone, MessageCircle } from "lucide-react";
import { Cta } from "@/components/ui";
import { DeskClock } from "@/components/home/DeskClock";
import { Pending } from "@/components/Pending";
import { site, telHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "AOG Support Desk — 24/7 Aircraft On Ground",
  description:
    "Priority AOG sourcing for grounded aircraft: urgent sealants, chemicals, consumables and spares with trace review and next-flight-out logistics from the UAE.",
  alternates: { canonical: "/aog" },
};

const steps = [
  ["T+0", "Request received", "Flagged AOG via the RFQ form, email or phone, then routed straight to the duty desk."],
  ["T+30m", "Stock verified", "Own stock and supplier network checked; alternates and interchangeable P/Ns considered."],
  ["T+1h", "Trace confirmed", "CoC, 8130-3 / Form 1 and shelf-life checked so nothing gets rejected at receiving."],
  ["NFO", "Next flight out", "Hand-carry, NFO counter-to-counter or express airfreight, whichever reaches you first."],
];

export default function AogPage() {
  const subject = encodeURIComponent("AOG — [Registration] — [P/N]");
  const body = encodeURIComponent(
    "Aircraft registration / type:\nStation (ICAO):\nPart number(s) & qty:\nRequired certification:\nDelivery address:\nContact phone:\n",
  );
  return (
    <>
      <section className="relative overflow-hidden bg-[linear-gradient(135deg,#d92d2d_0%,#b42222_55%,#8f1a1a_100%)] pb-24 pt-36 text-white sm:pt-44">
        <div className="hazard-stripes-white absolute inset-x-0 top-[4.5rem] h-1.5 opacity-50" aria-hidden />
        <div className="absolute -right-32 top-20 size-[40rem] rounded-full bg-white/10 blur-[160px]" aria-hidden />
        <div className="container-x relative grid gap-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow flex items-center gap-3 text-white/85">
              <span className="size-2 animate-pulse-dot rounded-full bg-white text-white" />
              AOG desk · 24/7
            </p>
            <h1 className="font-display mt-6 text-5xl font-bold leading-[0.92] tracking-tight text-white sm:text-7xl lg:text-8xl">
              Aircraft
              <br />
              on ground?
              <br />
              <span className="text-white/75">We move now.</span>
            </h1>
            <p className="mt-8 max-w-xl text-lg text-white/85">
              Every hour on the ground costs money. AOG requests skip the queue and get priority sourcing, trace review and next-flight-out logistics,
              for chemicals, consumables and spares alike.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Cta href={`mailto:${site.email.aog}?subject=${subject}&body=${body}`} variant="white" className="text-aog-ink">
                Email the AOG desk
              </Cta>
              <Cta href="/contact?aog=1#rfq" variant="ghost" className="text-white">
                AOG RFQ form
              </Cta>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white p-7 text-ink shadow-[0_24px_48px_-24px_rgb(60_0_0/0.6)]">
              <div className="flex items-center gap-2 text-aog-ink">
                <Siren className="size-4" />
                <p className="eyebrow">Duty desk</p>
              </div>
              <DeskClock className="mt-5 text-ink" />
              <ul className="mt-7 space-y-4 border-t border-line pt-6 text-sm">
                <li className="flex items-center gap-3">
                  <Mail className="size-4 text-aog" />
                  <a href={`mailto:${site.email.aog}`} className="font-mono text-ink hover:underline">
                    {site.email.aog}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="size-4 text-aog" />
                  {site.phone.aog ? (
                    <a href={telHref(site.phone.aog)} className="font-mono text-ink hover:underline">
                      {site.phone.aog}
                    </a>
                  ) : (
                    <span className="font-mono text-ink">
                      <Pending value={null} label="phone aog" fallback="Hotline opening soon" />
                    </span>
                  )}
                </li>
                <li className="flex items-center gap-3">
                  <MessageCircle className="size-4 text-aog" />
                  {site.phone.whatsapp ? (
                    <a href={`https://wa.me/${site.phone.whatsapp}`} className="font-mono text-ink hover:underline">
                      WhatsApp AOG
                    </a>
                  ) : (
                    <span className="font-mono text-ink">
                      <Pending value={null} label="whatsapp" fallback="WhatsApp line opening soon" />
                    </span>
                  )}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="container-x">
          <p className="eyebrow text-aog-ink">Response protocol</p>
          <h2 className="font-display mt-4 max-w-3xl text-3xl font-bold text-ink sm:text-5xl">From request to wheels-up.</h2>
          <ol className="relative mt-16 grid gap-10 md:grid-cols-4 md:gap-6">
            <span className="absolute left-0 right-0 top-[1.15rem] hidden h-px bg-gradient-to-r from-aog via-aog/40 to-transparent md:block" aria-hidden />
            {steps.map(([t, title, body], i) => (
              <li key={t} className="relative">
                <span className={`relative z-10 inline-flex rounded-full border px-3 py-1.5 font-mono text-xs ${i === 0 ? "border-aog bg-aog text-white" : "border-aog/30 bg-white text-aog-ink"}`}>
                  {t}
                </span>
                <h3 className="font-display mt-6 text-xl font-bold text-ink">{title}</h3>
                <p className="mt-2 text-steel">{body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-12 font-mono text-xs text-steel-2">Times shown are internal targets, not guarantees. Actual times depend on availability, customs and carrier schedules.</p>
        </div>
      </section>

      <section className="bg-cloud py-24 text-ink">
        <div className="container-x grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-bold sm:text-4xl">What to send for the fastest response.</h2>
            <p className="mt-4 text-ink/65">A complete first message can save an hour. Copy this into your email or use the form.</p>
          </div>
          <pre className="overflow-x-auto rounded-2xl border border-line bg-white p-7 font-mono shadow-card text-sm leading-7 text-ink">
{`SUBJECT: AOG — A6-XXX — P/N 123-456

Aircraft reg / type : A6-XXX / A320-214
Station (ICAO)      : OMDB
P/N & qty           : PR-1440 B-2 Semkit × 4
Alternates OK?      : Yes — per IPC
Certification       : CoC (+ 8130-3 for spares)
Deliver to          : Hangar / stores address
Contact             : Name, +971…`}
          </pre>
        </div>
      </section>
    </>
  );
}
