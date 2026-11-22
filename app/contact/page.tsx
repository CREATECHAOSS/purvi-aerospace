import type { Metadata } from "next";
import { Mail, Siren, MapPin, Clock, Phone, Award } from "lucide-react";
import { RfqForm } from "@/components/rfq/RfqForm";
import { Pending } from "@/components/Pending";
import { site, streetAddress, isoLine, telHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Request a Quote",
  description: "Send a parts or chemicals list to the Purvi Aerospace LLC RFQ desk. Availability, shelf life, documentation and pricing, usually within 24 hours.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <section className="relative overflow-hidden pb-16 pt-36 sm:pt-44">
        <div className="bg-grid-light absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" aria-hidden />
        <div className="container-x relative">
          <p className="eyebrow flex items-center gap-3 text-azure">
            <span className="h-px w-8 bg-current" /> RFQ desk
          </p>
          <h1 className="font-display mt-6 max-w-4xl text-4xl font-bold leading-[0.98] tracking-tight sm:text-7xl">
            Send the list. <span className="text-steel">We&apos;ll do the legwork.</span>
          </h1>
        </div>
      </section>

      <section id="rfq" className="scroll-mt-20 bg-cloud py-16 text-ink sm:py-24">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <aside className="space-y-8 lg:col-span-4">
            {[
              { icon: Mail, k: "RFQ desk", v: <a className="hover:underline" href={`mailto:${site.email.rfq}`}>{site.email.rfq}</a> },
              {
                icon: Siren,
                k: "AOG · 24/7",
                v: (
                  <>
                    {site.phone.aog && (
                      <a className="block hover:underline" href={telHref(site.phone.aog)}>
                        {site.phone.aog}
                      </a>
                    )}
                    <a className="block hover:underline" href={`mailto:${site.email.aog}`}>{site.email.aog}</a>
                  </>
                ),
              },
              { icon: Mail, k: "General", v: <a className="hover:underline" href={`mailto:${site.email.info}`}>{site.email.info}</a> },
              { icon: Mail, k: "Director", v: <a className="hover:underline" href={`mailto:${site.email.director}`}>{site.email.director}</a> },
              {
                icon: Phone,
                k: "Phone",
                v: (
                  <>
                    {[site.phone.main, site.phone.alt].filter(Boolean).map((n) => (
                      <a key={n} href={telHref(n!)} className="block hover:underline">
                        {n}
                      </a>
                    ))}
                  </>
                ),
              },
              { icon: Clock, k: "Office hours", v: site.hours },
              {
                icon: MapPin,
                k: "Location",
                v: (
                  <>
                    <Pending value={streetAddress} label="address" fallback="Warehouse address to be announced" />
                    <br />
                    {site.address.country}
                    {site.address.poBox && (
                      <>
                        <br />
                        PO Box {site.address.poBox}, Dubai
                      </>
                    )}
                  </>
                ),
              },
              ...(isoLine ? [{ icon: Award, k: "Certified", v: isoLine }] : []),
            ].map((x) => (
              <div key={x.k} className="flex gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-azure-soft text-azure">
                  <x.icon className="size-4" />
                </span>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-ink/50">{x.k}</p>
                  <p className="mt-1 font-medium">{x.v}</p>
                </div>
              </div>
            ))}
            <div className="rounded-2xl border border-line bg-cloud p-6 text-ink">
              <p className="font-display text-lg font-bold">What you get back</p>
              <ul className="mt-3 space-y-1.5 text-sm text-steel">
                <li>— Availability & lead time per line</li>
                <li>— Remaining shelf life on chemicals</li>
                <li>— Documentation supplied</li>
                <li>— Pricing & Incoterms</li>
              </ul>
            </div>
          </aside>
          <div className="lg:col-span-8">
            <RfqForm />
          </div>
        </div>
      </section>
    </>
  );
}
