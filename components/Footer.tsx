import Link from "next/link";
import { Logo, Mark } from "./Logo";
import { Pending } from "./Pending";
import { site } from "@/lib/site";
import { categories } from "@/lib/catalog";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-ink text-paper">
      <div className="container-x relative grid gap-12 py-20 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo className="h-10" />
          <p className="mt-6 max-w-sm text-steel">{site.tagline} Aviation consumables, chemicals and spares — batch-traced and shipped with the paperwork intact.</p>
          <div className="mt-8 space-y-2 font-mono text-sm">
            <a href={`mailto:${site.email.rfq}`} className="block text-paper hover:text-saffron">{site.email.rfq}</a>
            <a href={`mailto:${site.email.info}`} className="block text-steel hover:text-saffron">{site.email.info}</a>
            <p className="text-steel">
              <Pending value={site.phone.main} label="phone main" fallback="+971 · line opening soon" />
            </p>
          </div>
        </div>

        <div className="md:col-span-3">
          <p className="eyebrow text-steel-2">Consumables</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/consumables#${c.id}`} className="text-steel transition hover:text-paper">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <p className="eyebrow text-steel-2">Company</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            {[
              ["/spares", "Spares & rotables"],
              ["/aog", "AOG desk"],
              ["/quality", "Quality"],
              ["/about", "About"],
              ["/contact", "Request a quote"],
              ["/brand", "Brand & press kit"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="text-steel transition hover:text-paper">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <p className="eyebrow text-steel-2">Registered</p>
          <dl className="mt-5 space-y-3 text-sm">
            <div>
              <dt className="text-steel-2">Entity</dt>
              <dd>{site.legalName}</dd>
            </div>
            <div>
              <dt className="text-steel-2">Address</dt>
              <dd>
                {site.address.lines ? site.address.lines.join(", ") : <Pending value={null} label="address" fallback="Warehouse address to be announced" />}
                <br />
                {site.address.country}
              </dd>
            </div>
            <div>
              <dt className="text-steel-2">Trade licence</dt>
              <dd className="font-mono">
                <Pending value={site.registration.tradeLicence} label="trade licence" />
              </dd>
            </div>
            <div>
              <dt className="text-steel-2">VAT TRN</dt>
              <dd className="font-mono">
                <Pending value={site.registration.vatTrn} label="vat trn" />
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="container-x relative flex flex-col gap-3 border-t border-white/10 py-6 text-xs text-steel-2 md:flex-row md:items-center md:justify-between">
        <p>
          © {year} {site.legalName}. All rights reserved.
        </p>
        <p className="max-w-2xl md:text-right">
          Product names and trademarks belong to their respective owners. Listing does not imply OEM authorisation or affiliation.
        </p>
        <div className="flex gap-4">
          <Link href="/privacy" className="hover:text-paper">Privacy</Link>
          <Link href="/terms" className="hover:text-paper">Terms</Link>
        </div>
      </div>

      <Mark tone="mono" className="pointer-events-none absolute -bottom-24 -right-16 h-[28rem] w-auto text-white/[0.025]" />
    </footer>
  );
}
