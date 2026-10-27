import type { Metadata } from "next";
import Link from "next/link";
import { Download, X as XIcon, Check, FileText, CircleDashed, CircleCheck } from "lucide-react";
import { Logo, Mark, Wordmark } from "@/components/Logo";
import { SignatureBuilder } from "@/components/brand/SignatureBuilder";
import { SectionHead } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Brand Guidelines & Press Kit",
  description: "Purvi Aerospace LLC brand identity: logo, colour, typography, voice, email signatures and downloadable assets.",
  alternates: { canonical: "/brand" },
};

const colours = [
  { name: "Aviation Navy", hex: "#0B2545", rgb: "11 37 69", cmyk: "84 46 0 73", role: "Primary. Backgrounds, text, the aircraft.", cls: "bg-ink text-cloud border border-white/10" },
  { name: "Sky Blue", hex: "#3BA7F5", rgb: "59 167 245", cmyk: "76 32 0 4", role: "Signature accent: the flight path, calls to action.", cls: "bg-azure text-ink" },
  { name: "Cloud", hex: "#F5F8FC", rgb: "245 248 252", cmyk: "3 2 0 1", role: "Light surfaces and documents.", cls: "bg-cloud text-ink" },
  { name: "Altitude Steel", hex: "#9DB4CC", rgb: "157 180 204", cmyk: "23 12 0 20", role: "Secondary text and data on navy.", cls: "bg-steel text-ink" },
  { name: "Signal Green", hex: "#34D27B", rgb: "52 210 123", cmyk: "75 0 41 18", role: "Status only: in stock, verified, CoC.", cls: "bg-signal text-ink" },
  { name: "AOG Red", hex: "#FF3B3B", rgb: "255 59 59", cmyk: "0 77 77 0", role: "Reserved for AOG and critical alerts.", cls: "bg-aog text-white" },
];

const downloads = [
  ["Primary logo", "purvi-logo.svg", "png/purvi-logo-1200.png"],
  ["Logo + tagline", "purvi-logo-tagline.svg", "png/purvi-logo-tagline-1200.png"],
  ["Logo + tagline — reverse", "purvi-logo-tagline-reverse.svg", null],
  ["Reverse logo", "purvi-logo-reverse.svg", "png/purvi-logo-reverse-1200.png"],
  ["Stacked logo", "purvi-logo-stacked.svg", "png/purvi-logo-stacked-800.png"],
  ["Mark", "purvi-mark.svg", "png/purvi-mark-512.png"],
  ["Mark — reverse", "purvi-mark-reverse.svg", "png/purvi-mark-reverse-512.png"],
  ["App icon", "purvi-app-icon.svg", "png/purvi-app-icon-512.png"],
  ["Mono — ink", "purvi-logo-mono-ink.svg", null],
  ["Mono — white", "purvi-logo-mono-white.svg", null],
  ["Wordmark", "purvi-wordmark.svg", null],
] as const;

export default function BrandPage() {
  const pending = [
    ["Trade licence number", site.registration.tradeLicence],
    ["Licence issuing authority", site.registration.issuingAuthority],
    ["UAE VAT TRN", site.registration.vatTrn],
    ["NCAGE code", site.registration.cage],
    ["DUNS number", site.registration.duns],
    ["Warehouse address", site.address.lines?.join(", ") ?? null],
    ["Main phone", site.phone.main],
    ["Second phone", site.phone.alt],
    ["AOG hotline", site.phone.aog],
    ["WhatsApp", site.phone.whatsapp],
    ["LinkedIn page", site.social.linkedin],
    ...site.certifications.map((c) => [`${c.name} certificate no.`, c.number] as const),
  ] as const;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden pb-24 pt-36 sm:pt-44">
        <div className="bg-grid-dark absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" aria-hidden />
        <div className="container-x relative">
          <p className="eyebrow flex items-center gap-3 text-azure">
            <span className="h-px w-8 bg-current" /> Brand guidelines · v2.0
          </p>
          <div className="mt-14 flex justify-center">
            <Logo tagline className="h-[3.6rem] sm:h-36 lg:h-44" />
          </div>
          <p className="mx-auto mt-14 max-w-2xl text-center text-lg text-steel">
            The identity system for {site.legalName}: clear, dependable and unmistakably aviation.
          </p>
          <nav className="mt-12 flex flex-wrap justify-center gap-2 text-sm">
            {["Logo", "Colour", "Type", "Voice", "Applications", "Signatures", "Downloads", "Pending"].map((s) => (
              <a key={s} href={`#${s.toLowerCase()}`} className="rounded-full border border-white/10 px-4 py-2 text-steel hover:border-azure hover:text-cloud">
                {s}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* Logo story */}
      <section id="logo" className="scroll-mt-24 bg-cloud py-24 text-ink">
        <div className="container-x grid gap-16 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHead
              tone="light"
              eyebrow="01 — The mark"
              title="Breaking out of the circle."
              lead="An aircraft climbing out of an open flight path. The ring stands for the continuous cycle of maintenance and supply. The aircraft leaving it is the result: a fleet back in the air. It is the tagline as a picture."
            />
            <ul className="mt-8 space-y-3 text-ink/70">
              <li className="flex gap-3">
                <span className="mt-2 size-2 shrink-0 rounded-full bg-ink" /> <span><b className="text-ink">Aircraft, Aviation Navy:</b> the customer's fleet, always the hero.</span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 size-2 shrink-0 rounded-full bg-azure" /> <span><b className="text-ink">Flight path, Sky Blue:</b> the supply loop that keeps it flying.</span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 size-2 shrink-0 rounded-full border border-ink/40" /> <span><b className="text-ink">Clearance gap:</b> the ring always breaks around the aircraft. Never let them touch.</span>
              </li>
            </ul>
          </div>
          {/* construction drawing */}
          <div className="relative rounded-3xl bg-white p-6 shadow-xl shadow-ink/5 sm:p-10">
            <div className="relative">
              <svg viewBox="4 3.5 57 57" className="absolute inset-0 size-full" aria-hidden>
                {Array.from({ length: 16 }, (_, i) => (
                  <g key={i} stroke="#0b2545" strokeOpacity=".07" strokeWidth=".12">
                    <line x1={4 + i * 4} y1="0" x2={4 + i * 4} y2="64" />
                    <line x1="0" y1={3.5 + i * 4} x2="64" y2={3.5 + i * 4} />
                  </g>
                ))}
                <g stroke="#3ba7f5" strokeWidth=".18" strokeDasharray=".8 .6" fill="none">
                  <circle cx="31" cy="34" r="23" strokeOpacity=".45" />
                  <line x1="31" y1="34" x2="58" y2="7" />
                </g>
                <g fontFamily="monospace" fontSize="1.7" fill="#6c87a5">
                  <text x="31.6" y="36.6">r 23</text>
                  <text x="48" y="7">045° climb</text>
                </g>
              </svg>
              <Mark tone="light" className="relative w-full" />
            </div>
            <p className="mt-4 text-center font-mono text-xs text-ink/50">Ring r = 23 · stroke 5 · 52° opening · aircraft at 045°</p>
          </div>
        </div>

        <div className="container-x mt-24">
          <p className="eyebrow text-ink/50">Lockups</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="grid min-h-64 place-items-center rounded-3xl border border-ink/10 bg-white p-6 sm:p-10">
              <Logo tone="light" className="h-9 sm:h-14 lg:h-16" />
            </div>
            <div className="grid min-h-64 place-items-center rounded-3xl bg-ink p-6 sm:p-10">
              <Logo className="h-9 sm:h-14 lg:h-16" />
            </div>
            <div className="grid min-h-64 place-items-center rounded-3xl bg-azure p-6 text-ink sm:p-10">
              <Logo tone="mono" className="h-9 sm:h-14 lg:h-16" />
            </div>
            <div className="grid min-h-64 grid-cols-2 place-items-center gap-6 rounded-3xl border border-ink/10 bg-cloud-2 p-6 sm:p-10">
              <Mark tone="light" className="h-20" />
              <div className="grid size-20 place-items-center rounded-[22%] bg-ink">
                <Mark className="h-10" />
              </div>
              <Wordmark className="col-span-2 h-6 w-auto max-w-full text-ink sm:h-7" />
            </div>
          </div>

          <div className="mt-16 grid gap-10 lg:grid-cols-3">
            <div>
              <h3 className="font-display text-xl font-bold">Clear space</h3>
              <p className="mt-2 text-ink/65">Keep a margin equal to the height of the bowl&apos;s counter (¼ of the mark height) clear on all sides.</p>
              <div className="mt-6 grid place-items-center rounded-2xl border border-dashed border-azure/60 bg-white p-8">
                <div className="outline-1 outline-offset-[16px] outline-dashed outline-ink/20">
                  <Logo tone="light" className="h-10" />
                </div>
              </div>
            </div>
            <div>
              <h3 className="font-display text-xl font-bold">Minimum size</h3>
              <p className="mt-2 text-ink/65">Logo: 24 px / 8 mm tall. Mark alone: 16 px / 5 mm. Below this, use the mark only.</p>
              <div className="mt-6 flex items-end gap-6 rounded-2xl bg-white p-8">
                <Logo tone="light" className="h-6" />
                <Mark tone="light" className="h-4" />
              </div>
            </div>
            <div>
              <h3 className="font-display text-xl font-bold">Don&apos;t</h3>
              <p className="mt-2 text-ink/65">Don&apos;t rotate, recolour, stretch, outline or add effects. Never point the arrow anywhere but east.</p>
              <div className="mt-6 grid grid-cols-4 gap-2">
                {[
                  { s: { transform: "rotate(180deg)" }, l: "Rotate" },
                  { s: { transform: "scaleX(1.6)" }, l: "Stretch" },
                  { s: { filter: "hue-rotate(140deg)" }, l: "Recolour" },
                  { s: { filter: "drop-shadow(3px 3px 2px rgba(0,0,0,.6))" }, l: "Effects" },
                ].map((x) => (
                  <div key={x.l} className="relative grid aspect-square place-items-center rounded-xl bg-white">
                    <span className="inline-block" style={x.s}>
                      <Mark tone="light" className="h-8" />
                    </span>
                    <XIcon className="absolute right-1.5 top-1.5 size-4 rounded-full bg-aog p-0.5 text-white" />
                    <span className="absolute bottom-1 font-mono text-[9px] text-ink/50">{x.l}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Colour */}
      <section id="colour" className="scroll-mt-24 py-24">
        <div className="container-x">
          <SectionHead eyebrow="02 — Colour" title="Navy, sky, cloud." lead="Navy carries the brand and Sky Blue lifts it. Keep the accent purposeful: the flight path and the action you want people to take. Green and red are status colours only, never decoration." />
          <div className="mt-10 flex h-4 overflow-hidden rounded-full">
            <span className="w-[55%] bg-ink-3" />
            <span className="w-[25%] bg-cloud" />
            <span className="w-[10%] bg-steel" />
            <span className="w-[7%] bg-azure" />
            <span className="w-[2%] bg-signal" />
            <span className="w-[1%] bg-aog" />
          </div>
          <p className="mt-2 font-mono text-xs text-steel-2">Usage ratio: 55 / 25 / 10 / 7 / 2 / 1</p>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {colours.map((c) => (
              <div key={c.hex} className="overflow-hidden rounded-2xl border border-white/10 bg-ink-2">
                <div className={`flex h-40 items-end p-5 ${c.cls}`}>
                  <p className="font-display text-xl font-bold">{c.name}</p>
                </div>
                <dl className="grid grid-cols-3 gap-2 p-5 font-mono text-xs">
                  <div>
                    <dt className="text-steel-2">HEX</dt>
                    <dd>{c.hex}</dd>
                  </div>
                  <div>
                    <dt className="text-steel-2">RGB</dt>
                    <dd>{c.rgb}</dd>
                  </div>
                  <div>
                    <dt className="text-steel-2">CMYK*</dt>
                    <dd>{c.cmyk}</dd>
                  </div>
                  <p className="col-span-3 mt-2 font-sans text-sm text-steel">{c.role}</p>
                </dl>
              </div>
            ))}
          </div>
          <p className="mt-4 font-mono text-xs text-steel-2">*CMYK values are approximate. Confirm a Pantone match with your printer before first print run.</p>
        </div>
      </section>

      {/* Type */}
      <section id="type" className="scroll-mt-24 border-t border-white/10 bg-ink-2 py-24">
        <div className="container-x">
          <SectionHead eyebrow="03 — Typography" title="Two families and a mono." />
          <div className="mt-14 grid gap-4 lg:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-ink p-8 lg:col-span-2">
              <p className="font-mono text-xs text-azure">Display · Sora 600–700</p>
              <p className="font-display mt-6 text-5xl font-semibold leading-none sm:text-7xl">Aa Bb 23699</p>
              <p className="font-display mt-6 text-2xl font-bold">Keeping fleets flying.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-ink p-8">
              <p className="font-mono text-xs text-azure">Body · Inter 400–600</p>
              <p className="mt-6 text-4xl">Aa Bb Cc</p>
              <p className="mt-6 text-steel">Every lot is recorded against its manufacturer CoC, batch number and our receiving record.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-ink p-8 lg:col-span-3">
              <p className="font-mono text-xs text-azure">Data · JetBrains Mono: part numbers, specs, codes</p>
              <p className="mt-6 font-mono text-2xl sm:text-3xl">MIL-PRF-23699 · AMS-S-8802 · LOT 26-0917 · DXB→LHR</p>
            </div>
          </div>
          <p className="mt-6 text-sm text-steel">
            Both families are free (SIL Open Font License) on Google Fonts. In Word, Outlook and email signatures use <b className="text-cloud">Arial</b> as the fallback.
          </p>
        </div>
      </section>

      {/* Voice */}
      <section id="voice" className="scroll-mt-24 bg-cloud py-24 text-ink">
        <div className="container-x">
          <SectionHead tone="light" eyebrow="04 — Voice" title="Talk like an engineer who answers the phone." lead="Specific, calm, direct. Use part numbers and specs instead of adjectives. Never overpromise. Never claim OEM authorisation you don't hold." />
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {[
              ["We'll confirm remaining shelf life on the quote.", "World-class premium solutions for all your aviation needs!"],
              ["PR-1440 B-2 Semkits, 4 in stock, expiry 03/2027.", "Huge stock of sealants available."],
              ["Sourced through authorised distribution, with manufacturer CoC.", "Authorised distributor of PPG, Shell, 3M… (unless contracted)"],
              ["Not in stock. Earliest is 10 days from the manufacturer.", "We'll get back to you ASAP!"],
            ].map(([d, n]) => (
              <div key={d} className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 rounded-2xl bg-white p-6">
                <Check className="size-5 text-[#139a52]" />
                <p className="font-medium">{d}</p>
                <XIcon className="size-5 text-aog" />
                <p className="text-ink/45 line-through decoration-aog/40">{n}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Applications */}
      <section id="applications" className="scroll-mt-24 py-24">
        <div className="container-x">
          <SectionHead eyebrow="05 — Applications" title="In the world." />
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/png/business-card-front.png" alt="Business card front" className="w-full rounded-xl shadow-2xl shadow-black/50" />
              <figcaption className="mt-3 font-mono text-xs text-steel-2">Business card, front · 3.5 × 2 in · <a className="underline" href="/brand/business-card-front.svg" download>SVG</a></figcaption>
            </figure>
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/png/business-card-back.png" alt="Business card back" className="w-full rounded-xl shadow-2xl shadow-black/50" />
              <figcaption className="mt-3 font-mono text-xs text-steel-2">Business card, back (placeholders) · <a className="underline" href="/brand/business-card-back.svg" download>SVG</a></figcaption>
            </figure>
            <figure className="lg:col-span-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/opengraph-image.png" alt="Social share image" className="w-full rounded-xl border border-white/10" />
              <figcaption className="mt-3 font-mono text-xs text-steel-2">Social / link-preview image · 1200 × 630</figcaption>
            </figure>
          </div>
          <Link href="/brand/letterhead" className="group mt-10 flex items-center justify-between rounded-2xl border border-white/10 bg-ink-2 p-8 transition hover:border-azure">
            <span className="flex items-center gap-5">
              <FileText className="size-8 text-azure" strokeWidth={1.4} />
              <span>
                <span className="font-display block text-xl font-bold">A4 letterhead</span>
                <span className="text-steel">Editable in the browser. Type your letter, then print or save as PDF.</span>
              </span>
            </span>
            <span className="text-azure transition group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </section>

      {/* Signatures */}
      <section id="signatures" className="scroll-mt-24 bg-cloud py-24 text-ink">
        <div className="container-x">
          <SectionHead
            tone="light"
            eyebrow="06 — Email signatures"
            title="Signature generator."
            lead="Fill in your details, then copy and paste into Gmail (Settings → Signature) or Outlook (Settings → Mail → Compose → Signatures). Table-based HTML that works across email clients."
          />
          <div className="mt-12">
            <SignatureBuilder />
          </div>
        </div>
      </section>

      {/* Downloads */}
      <section id="downloads" className="scroll-mt-24 py-24">
        <div className="container-x">
          <SectionHead eyebrow="07 — Downloads" title="Asset library." lead="Use SVG wherever possible: websites, print, signage. Use PNG for Office documents and email." />
          <div className="mt-12 divide-y divide-white/10 rounded-2xl border border-white/10 bg-ink-2">
            {downloads.map(([label, svg, png]) => (
              <div key={svg} className="flex flex-wrap items-center gap-4 px-6 py-4">
                <span className="grid h-12 w-20 place-items-center rounded-lg bg-white/[0.04] p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/brand/${svg}`} alt="" className="max-h-full max-w-full" />
                </span>
                <span className="flex-1 font-medium">{label}</span>
                <a href={`/brand/${svg}`} download className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 font-mono text-xs hover:border-azure">
                  <Download className="size-3.5" /> SVG
                </a>
                {png && (
                  <a href={`/brand/${png}`} download className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 font-mono text-xs hover:border-azure">
                    <Download className="size-3.5" /> PNG
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pending */}
      <section id="pending" className="scroll-mt-24 border-t border-white/10 bg-ink-2 py-24">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow="08 — Open items"
              title="Pending details."
              lead={
                <>
                  Everything still to be filled in. Add each value in <code className="rounded bg-white/10 px-1.5 font-mono text-sm text-cloud">lib/site.ts</code> and the website, footer,
                  quality page and documents update automatically.
                </>
              }
            />
          </div>
          <ul className="grid gap-2 sm:grid-cols-2 lg:col-span-7">
            {pending.map(([k, v]) => (
              <li key={k} className="flex items-center gap-3 rounded-xl border border-white/10 bg-ink px-4 py-3 text-sm">
                {v ? <CircleCheck className="size-4 text-signal" /> : <CircleDashed className="size-4 text-amber" />}
                <span className="flex-1">{k}</span>
                <span className={`font-mono text-xs ${v ? "text-signal" : "text-amber"}`}>{v ? "Set" : "Pending"}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
