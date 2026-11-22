import Link from "next/link";
import { Logo, LogoTint } from "./Logo";
import { Pending } from "./Pending";
import { site, streetAddress, isoLine, telHref } from "@/lib/site";
import { categories } from "@/lib/catalog";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-ink-3 text-white">
      <div className="bg-gold-metal h-[3px] w-full" aria-hidden />
      <div className="container-x relative grid gap-12 py-20 md:grid-cols-12">
        <div className="md:col-span-4">
          {/* The logo always sits on white, so it gets its own plate on the navy footer. */}
          <div className="inline-block rounded-2xl bg-white px-6 py-5 shadow-[0_20px_40px_-20px_rgb(0_0_0/0.6)]">
            <Logo layout="stacked" className="h-auto w-56" />
          </div>
          <p className="mt-6 max-w-sm text-white/70">Aviation consumables, chemicals and spares — batch-traced and shipped with the paperwork intact.</p>
          <div className="mt-8 space-y-2 font-mono text-sm">
            <a href={`mailto:${site.email.rfq}`} className="block text-white hover:text-gold-2">{site.email.rfq}</a>
            <a href={`mailto:${site.email.info}`} className="block text-white/70 hover:text-gold-2">{site.email.info}</a>
            {[site.phone.main, site.phone.alt].filter(Boolean).map((n) => (
              <a key={n} href={telHref(n!)} className="block text-white/70 hover:text-gold-2">
                {n}
              </a>
            ))}
            {site.phone.aog && (
              <a href={telHref(site.phone.aog)} className="block text-white/70 hover:text-gold-2">
                <span className="text-aog">AOG</span> {site.phone.aog}
              </a>
            )}
          </div>
        </div>

        <div className="md:col-span-3">
          <p className="eyebrow text-white/50">Consumables</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/consumables#${c.id}`} className="text-white/70 transition hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <p className="eyebrow text-white/50">Company</p>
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
                <Link href={href} className="text-white/70 transition hover:text-white">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <p className="eyebrow text-white/50">Registered</p>
          <dl className="mt-5 space-y-3 text-sm">
            <div>
              <dt className="text-white/50">Entity</dt>
              <dd>{site.legalName}</dd>
            </div>
            <div>
              <dt className="text-white/50">Address</dt>
              <dd>
                <Pending value={streetAddress} label="address" fallback="Warehouse address to be announced" />
                <br />
                {site.address.country}
              </dd>
            </div>
            {site.address.poBox && (
              <div>
                <dt className="text-white/50">PO Box</dt>
                <dd className="font-mono">{site.address.poBox}, Dubai</dd>
              </div>
            )}
            {isoLine && (
              <div>
                <dt className="text-white/50">Certified</dt>
                <dd>{isoLine}</dd>
              </div>
            )}
            <div>
              <dt className="text-white/50">Trade licence</dt>
              <dd className="font-mono">
                <Pending value={site.registration.tradeLicence} label="trade licence" />
              </dd>
            </div>
            <div>
              <dt className="text-white/50">VAT TRN</dt>
              <dd className="font-mono">
                <Pending value={site.registration.vatTrn} label="vat trn" />
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="container-x relative flex flex-col gap-3 border-t border-white/10 py-6 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
        <p>
          © {year} {site.legalName}. All rights reserved.
        </p>
        <p className="max-w-2xl md:text-right">
          Product names and trademarks belong to their respective owners. Listing does not imply OEM authorisation or affiliation.
        </p>
        <div className="flex gap-4">
          <Link href="/privacy" className="hover:text-white">Privacy</Link>
          <Link href="/terms" className="hover:text-white">Terms</Link>
        </div>
      </div>

      <LogoTint className="pointer-events-none absolute -bottom-20 -right-16 h-[26rem] text-white/[0.04]" />
    </footer>
  );
}
