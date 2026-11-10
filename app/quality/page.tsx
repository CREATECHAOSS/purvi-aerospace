import type { Metadata } from "next";
import { ShieldCheck, FileText, Thermometer, ScanSearch, Ban, Scale, Award } from "lucide-react";
import { Cta, PageHero, SectionHead } from "@/components/ui";
import { Pending } from "@/components/Pending";
import { Reveal } from "@/components/Reveal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Quality & Compliance",
  description:
    "How Purvi Aerospace LLC controls aviation consumables: source verification, batch traceability, shelf-life management, dangerous goods handling and export compliance.",
  alternates: { canonical: "/quality" },
};

const statusLabel: Record<string, string> = { planned: "In progress", active: "Certified" };

export default function QualityPage() {
  return (
    <>
      <PageHero
        eyebrow="Quality & compliance"
        title={
          <>
            Quality is the <span className="text-azure">product.</span>
          </>
        }
        lead="With chemicals, the paperwork is part of what you're buying. An expired sealant or a lot with no CoC is scrap. These are the controls that prevent it."
      >
        <Cta href={`mailto:${site.email.quality}`}>Request our QMS documents</Cta>
      </PageHero>

      <section className="py-24">
        <div className="container-x grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: ScanSearch, t: "Source verification", b: "We buy from manufacturers and their authorised distributors. Every supplier is assessed and kept on an approved list." },
            { icon: FileText, t: "Batch traceability", b: "Every lot is linked to its manufacturer CoC, batch number and our receiving record, from receipt to dispatch." },
            { icon: Thermometer, t: "Shelf-life management", b: "Manufacture and expiry dates are logged on receipt. Stock rotates FEFO, and remaining life is stated on quotes." },
            { icon: ShieldCheck, t: "Dangerous goods", b: "Classification, packing, marking and declarations follow IATA DGR and are handled by trained staff." },
            { icon: Ban, t: "Suspect-part prevention", b: "Unclear trace, altered labels or a mismatched CoC means quarantine and supplier escalation. We don't ship it." },
            { icon: Scale, t: "Export & sanctions", b: "Customers and destinations are screened against applicable sanctions and export-control lists before we ship." },
          ].map((x, i) => (
            <Reveal key={x.t} delay={(i % 3) * 80}>
              <div className="brackets h-full rounded-sm border border-line bg-cloud p-8">
                <x.icon className="size-7 text-azure" strokeWidth={1.5} />
                <h2 className="font-display mt-6 text-xl font-bold">{x.t}</h2>
                <p className="mt-3 text-steel">{x.b}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-cloud py-24 text-ink">
        <div className="container-x">
          <SectionHead
            tone="light"
            eyebrow="Certifications & registrations"
            title="Credentials."
            lead="Status is shown as it stands today. Certificate numbers are published here once they are issued."
          />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {site.certifications.map((c) => (
              <div key={c.id} className="flex flex-col rounded-2xl border border-ink/10 bg-white p-7">
                <Award className="size-8 text-azure-3" strokeWidth={1.4} />
                <p className="font-display mt-6 text-xl font-bold">{c.name}</p>
                <p className="mt-1 text-sm text-ink/60">{c.scope}</p>
                <div className="mt-auto flex items-center justify-between border-t border-ink/10 pt-4 text-xs">
                  <span className={`rounded-full px-2.5 py-1 font-semibold ${c.status === "active" ? "bg-signal/10 text-signal" : "bg-amber/10 text-amber"}`}>
                    {statusLabel[c.status] ?? c.status}
                  </span>
                  <span className="font-mono text-ink/60">
                    <Pending value={c.number} label={`${c.id} cert no`} fallback="—" />
                  </span>
                </div>
              </div>
            ))}
          </div>

          <dl className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ["Legal entity", site.legalName, "legal name"],
              ["Trade licence", site.registration.tradeLicence, "trade licence"],
              ["Issuing authority", site.registration.issuingAuthority, "issuing authority"],
              ["VAT TRN", site.registration.vatTrn, "vat trn"],
              ["NCAGE / DUNS", site.registration.cage || site.registration.duns, "cage duns"],
            ].map(([k, v, label]) => (
              <div key={k} className="bg-cloud p-6">
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/50">{k}</dt>
                <dd className="mt-2 font-mono text-sm">
                  <Pending value={v} label={label as string} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="relative bg-ink py-24 text-white">
        <div className="bg-gold-metal absolute inset-x-0 top-0 h-[3px]" aria-hidden />
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:items-center">
          <SectionHead
            tone="dark"
            eyebrow="Documentation"
            title="What arrives with your order."
            lead="If a document is missing, the shipment isn't ready. Ask for samples before your first order."
          />
          <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.05]">
            {[
              ["CoC", "Manufacturer Certificate of Conformance", "Every consumable lot"],
              ["SDS", "Safety Data Sheet (GHS)", "Every chemical"],
              ["TDS", "Technical Data Sheet", "On request / per line"],
              ["DGD", "Shipper's Declaration for Dangerous Goods", "Hazardous classes"],
              ["8130-3 / F1", "Authorized Release Certificate", "Spares where applicable"],
              ["C/O", "Certificate of Origin", "On request"],
            ].map(([code, name, when]) => (
              <div key={code} className="grid grid-cols-[6.5rem_1fr] gap-4 px-6 py-4 sm:grid-cols-[7rem_1fr_auto]">
                <span className="font-mono text-sm text-gold-2">{code}</span>
                <span className="text-white">{name}</span>
                <span className="col-start-2 text-sm text-white/55 sm:col-start-auto">{when}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
