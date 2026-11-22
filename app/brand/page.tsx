import type { Metadata } from "next";
import Link from "next/link";
import { Download, X as XIcon, Check, FileText, CircleDashed, CircleCheck } from "lucide-react";
import { Logo, Mark, Monogram } from "@/components/Logo";
import { SignatureBuilder } from "@/components/brand/SignatureBuilder";
import { GoldArc, SectionHead } from "@/components/ui";
import { site, streetAddress } from "@/lib/site";
import { brandAsset } from "@/lib/brand-asset";
import M from "@/lib/logo-mini.json";

export const metadata: Metadata = {
  title: "Brand Guidelines & Press Kit",
  description: "Purvi Aerospace LLC brand identity: logo, colour, typography, voice, email signatures and downloadable assets.",
  alternates: { canonical: "/brand" },
};

const colours = [
  { name: "White", hex: "#FFFFFF", rgb: "255 255 255", cmyk: "0 0 0 0", role: "The ground for everything. The logo always sits on white.", cls: "bg-white text-ink border-b border-line" },
  { name: "Logo Navy", hex: "#04165A", rgb: "4 22 90", cmyk: "96 76 0 65", role: "Headings, text and AEROSPACE LLC in the logo.", cls: "bg-ink text-white" },
  { name: "Logo Blue", hex: "#0E4DB5", rgb: "14 77 181", cmyk: "92 57 0 29", role: "The monogram's metal, links and calls to action.", cls: "bg-azure text-white" },
  { name: "Dark Gold", hex: "#9C6F1A", rgb: "156 111 26", cmyk: "0 29 83 39", role: "Trim: the globe, orbit, rules and base arc. Never a large fill.", cls: "bg-gold-metal text-white" },
  { name: "Gold Highlight", hex: "#D2A84A", rgb: "210 168 74", cmyk: "0 20 65 18", role: "The light end of the gold gradient. Never text on white.", cls: "bg-gold-2 text-ink" },
  { name: "Cloud", hex: "#F6F8FC", rgb: "246 248 252", cmyk: "2 2 0 1", role: "Alternate sections and panels. Cool, never cream.", cls: "bg-cloud text-ink border-b border-line" },
  { name: "Slate", hex: "#4A5578", rgb: "74 85 120", cmyk: "38 29 0 53", role: "Secondary text and captions.", cls: "bg-steel text-white" },
  { name: "Signal Green", hex: "#178049", rgb: "23 128 73", cmyk: "82 0 43 50", role: "Status only: in stock, verified, CoC.", cls: "bg-signal text-white" },
  { name: "AOG Red", hex: "#D92D2D", rgb: "217 45 45", cmyk: "0 79 79 15", role: "Reserved for AOG and critical alerts.", cls: "bg-aog text-white" },
];

// [label, svg, png]
const downloads = [
  ["Primary logo: stacked, with tagline", "purvi-logo-stacked.svg", "png/purvi-logo-stacked-1200.png"],
  ["Master artwork, white background", "purvi-aerospace-llc-logo.svg", "png/purvi-aerospace-llc-logo-3000.png"],
  ["Master artwork, transparent", "purvi-aerospace-llc-logo-transparent.svg", "png/purvi-aerospace-llc-logo-transparent-3000.png"],
  ["Stacked, no tagline", "purvi-logo-stacked-no-tagline.svg", "png/purvi-logo-stacked-no-tagline-1200.png"],
  ["Horizontal logo", "purvi-logo.svg", "png/purvi-logo-1200.png"],
  ["Mark: PA, globe and orbit", "purvi-mark.svg", "png/purvi-mark-512.png"],
  ["Monogram: PA", "purvi-monogram.svg", "png/purvi-monogram-512.png"],
  ["App icon", "purvi-app-icon.svg", "png/purvi-app-icon-512.png"],
  ["One colour, navy: horizontal", "purvi-logo-mono-ink.svg", null],
  ["One colour, navy: stacked", "purvi-logo-stacked-mono-ink.svg", null],
  ["Wordmark", "purvi-wordmark.svg", null],
] as const;

const fileName = (path: string) => path.split("/").pop()!;

export default function BrandPage() {
  const pending = [
    ["Trade licence number", site.registration.tradeLicence],
    ["Licence issuing authority", site.registration.issuingAuthority],
    ["UAE VAT TRN", site.registration.vatTrn],
    ["NCAGE code", site.registration.cage],
    ["DUNS number", site.registration.duns],
    ["Warehouse address", streetAddress],
    ["PO Box", site.address.poBox],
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
        <div className="bg-grid-light absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" aria-hidden />
        <div className="container-x relative">
          <p className="eyebrow flex items-center gap-3 text-azure">
            <span className="bg-gold-metal h-0.5 w-8" /> Brand guidelines · v3.0
          </p>
          <div className="mt-12 flex justify-center">
            <Logo layout="stacked" className="h-56 w-auto sm:h-80" priority />
          </div>
          <p className="mx-auto mt-12 max-w-2xl text-center text-lg text-steel">
            The identity system for {site.legalName}: the PA monogram and gold globe, always on white.
          </p>
          <nav className="mt-12 flex flex-wrap justify-center gap-2 text-sm">
            {["Logo", "Colour", "Type", "Voice", "Applications", "Signatures", "Downloads", "Pending"].map((s) => (
              <a key={s} href={`#${s.toLowerCase()}`} className="rounded-full border border-line bg-white px-4 py-2 text-steel hover:border-azure hover:text-ink">
                {s}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* Logo story */}
      <section id="logo" className="scroll-mt-24 border-t border-line bg-cloud py-24 text-ink">
        <div className="container-x grid gap-16 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHead
              eyebrow="01 — The mark"
              title="PA, the globe and the orbit."
              lead="The monogram carries the company's initials in metallic blue, the A rising over a gold delta like a tail fin. Behind it, a gold globe held in a single orbit: worldwide reach from a UAE hub. Below sit PURVI, extra wide, and AEROSPACE LLC between gold rules."
            />
            <ul className="mt-8 space-y-3 text-steel">
              <li className="flex gap-3">
                <span className="mt-2 size-2 shrink-0 rounded-full bg-azure" /> <span><b className="text-ink">PA monogram, metallic blue:</b> the initials of {site.legalName}.</span>
              </li>
              <li className="flex gap-3">
                <span className="bg-gold-metal mt-2 size-2 shrink-0 rounded-full" /> <span><b className="text-ink">Gold globe, orbit and base arc:</b> reach, and the line that ties it together.</span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 size-2 shrink-0 rounded-full bg-ink" /> <span><b className="text-ink">AEROSPACE LLC:</b> the full legal name. LLC is never dropped.</span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 size-2 shrink-0 rounded-full border border-ink/30 bg-white" /> <span><b className="text-ink">Always on white.</b> Never on colour, navy or a photograph.</span>
              </li>
            </ul>
          </div>
          <div className="relative overflow-hidden rounded-3xl border border-line bg-white p-8 shadow-card sm:p-12">
            <div className="bg-grid-light absolute inset-0" aria-hidden />
            <Mark className="relative h-auto w-full" />
            <p className="relative mt-6 text-center font-mono text-xs text-steel-2">Monogram, globe and orbit are one drawing. Never separate or rearrange them.</p>
          </div>
        </div>

        <div className="container-x mt-24">
          <p className="eyebrow text-steel-2">Lockups</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {[
              ["Primary · stacked with tagline", <Logo key="s" layout="stacked" className="h-56 w-auto" />],
              ["Horizontal · headers and documents", <Logo key="h" className="h-auto w-full max-w-md" />],
              ["Stacked · no tagline", <Logo key="n" layout="stackedNoTagline" className="h-44 w-auto" />],
              ["One colour · navy, for single-ink print", <img key="m" src={brandAsset("purvi-logo-stacked-mono-ink.svg")} alt="Purvi Aerospace LLC one-colour logo" className="h-52 w-auto" />],
            ].map(([label, el]) => (
              <figure key={label as string} className="flex min-h-80 flex-col rounded-3xl border border-line bg-white p-8 sm:p-10">
                <div className="grid flex-1 place-items-center">{el}</div>
                <figcaption className="mt-6 font-mono text-xs text-steel-2">{label}</figcaption>
              </figure>
            ))}
          </div>

          <div className="mt-16 grid gap-10 lg:grid-cols-3">
            <div>
              <h3 className="font-display text-xl font-bold">Clear space</h3>
              <p className="mt-2 text-steel">Keep a margin equal to the height of the PURVI letters clear on all sides.</p>
              <div className="mt-6 grid place-items-center rounded-2xl border border-dashed border-azure/50 bg-white p-10">
                <div className="outline-1 outline-offset-[14px] outline-dashed outline-ink/20">
                  <Logo className="h-10 w-auto" />
                </div>
              </div>
            </div>
            <div>
              <h3 className="font-display text-xl font-bold">Minimum size</h3>
              <p className="mt-2 text-steel">Stacked: 80 px / 25 mm tall. Horizontal: 32 px / 10 mm. Smaller than that, use the PA monogram on its own.</p>
              <div className="mt-6 flex flex-wrap items-end gap-6 rounded-2xl bg-white p-8">
                <Logo layout="stacked" className="h-20 w-auto" />
                <Logo className="h-8 w-auto" />
                <Monogram className="h-6 w-auto" />
              </div>
            </div>
            <div>
              <h3 className="font-display text-xl font-bold">Don&apos;t</h3>
              <p className="mt-2 text-steel">Don&apos;t rotate, stretch, recolour, add effects or place the logo on colour. Never drop LLC.</p>
              <div className="mt-6 grid grid-cols-4 gap-2">
                {[
                  { s: { transform: "rotate(180deg)" }, l: "Rotate", bg: "bg-white" },
                  { s: { transform: "scaleX(1.6)" }, l: "Stretch", bg: "bg-white" },
                  { s: { filter: "hue-rotate(140deg)" }, l: "Recolour", bg: "bg-white" },
                  { s: {}, l: "On colour", bg: "bg-ink" },
                ].map((x) => (
                  <div key={x.l} className={`relative grid aspect-square place-items-center rounded-xl ${x.bg}`}>
                    <span className="inline-block" style={x.s}>
                      <Mark className="h-8 w-auto" />
                    </span>
                    <XIcon className="absolute right-1.5 top-1.5 size-4 rounded-full bg-aog p-0.5 text-white" />
                    <span className={`absolute bottom-1 font-mono text-[9px] ${x.bg === "bg-ink" ? "text-white/70" : "text-steel-2"}`}>{x.l}</span>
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
          <SectionHead
            eyebrow="02 — Colour"
            title="Navy, logo blue and gold, on white."
            lead="White is the ground for everything. Navy carries the words, logo blue marks the action to take, and gold is trim: rules, arcs and fine accents, never large fills. Green and red are status colours only, never decoration."
          />
          <div className="mt-10 flex h-4 overflow-hidden rounded-full border border-line">
            <span className="w-[60%] bg-white" />
            <span className="w-[15%] bg-cloud-2" />
            <span className="w-[12%] bg-ink" />
            <span className="w-[6%] bg-azure" />
            <span className="w-[3%] bg-steel" />
            <span className="bg-gold-metal w-[2%]" />
            <span className="w-[1%] bg-signal" />
            <span className="w-[1%] bg-aog" />
          </div>
          <p className="mt-2 font-mono text-xs text-steel-2">Usage ratio: white 60 / cloud 15 / navy 12 / blue 6 / slate 3 / gold 2 / status 2</p>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {colours.map((c) => (
              <div key={c.hex} className="overflow-hidden rounded-2xl border border-line bg-white">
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
          <p className="mt-4 font-mono text-xs text-steel-2">*CMYK values are approximate. Confirm a Pantone match with your printer before first print run. The logo&apos;s blue and gold are gradients; for one-colour print use navy.</p>
        </div>
      </section>

      {/* Type */}
      <section id="type" className="scroll-mt-24 border-t border-line bg-cloud py-24">
        <div className="container-x">
          <SectionHead eyebrow="03 — Typography" title="The logo's face, a workhorse and a mono." lead="PURVI is cut from Archivo Expanded ExtraBold and the tagline from Manrope Bold Italic, supplied as outlines. Never retype the logo." />
          <div className="mt-14 grid gap-4 lg:grid-cols-3">
            <div className="rounded-2xl border border-line bg-white p-8 shadow-card lg:col-span-2">
              <p className="font-mono text-xs text-azure">Display · Archivo 700–800, semi-expanded</p>
              <p className="font-display mt-6 text-5xl font-bold leading-none text-ink sm:text-7xl">Aa Bb 23699</p>
              <p className="font-display mt-6 text-2xl font-bold text-ink">Keeping Fleets Flying.</p>
            </div>
            <div className="rounded-2xl border border-line bg-white p-8 shadow-card">
              <p className="font-mono text-xs text-azure">Body · Inter 400–600</p>
              <p className="mt-6 text-4xl text-ink">Aa Bb Cc</p>
              <p className="mt-6 text-steel">Every lot is recorded against its manufacturer CoC, batch number and our receiving record.</p>
            </div>
            <div className="rounded-2xl border border-line bg-white p-8 shadow-card lg:col-span-3">
              <p className="font-mono text-xs text-azure">Data · JetBrains Mono: part numbers, specs, codes</p>
              <p className="mt-6 font-mono text-2xl text-ink sm:text-3xl">MIL-PRF-23699 · AMS-S-8802 · LOT 26-0917 · DXB→LHR</p>
            </div>
          </div>
          <p className="mt-6 text-sm text-steel">
            All four families are free (SIL Open Font License) on Google Fonts. In Word, Outlook and email signatures use <b className="text-ink">Arial</b> as the fallback.
          </p>
          <GoldArc className="mx-auto mt-16 h-5 w-full max-w-3xl" />
        </div>
      </section>

      {/* Voice */}
      <section id="voice" className="scroll-mt-24 bg-cloud py-24 text-ink">
        <div className="container-x">
          <SectionHead eyebrow="04 — Voice" title="Talk like an engineer who answers the phone." lead="Specific, calm, direct. Use part numbers and specs instead of adjectives. Never overpromise. Never claim OEM authorisation you don't hold." />
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {[
              ["We'll confirm remaining shelf life on the quote.", "World-class premium solutions for all your aviation needs!"],
              ["PR-1440 B-2 Semkits, 4 in stock, expiry 03/2027.", "Huge stock of sealants available."],
              ["Sourced through authorised distribution, with manufacturer CoC.", "Authorised distributor of PPG, Shell, 3M… (unless contracted)"],
              ["Not in stock. Earliest is 10 days from the manufacturer.", "We'll get back to you ASAP!"],
            ].map(([d, n]) => (
              <div key={d} className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 rounded-2xl border border-line bg-white p-6">
                <Check className="size-5 text-signal" />
                <p className="font-medium">{d}</p>
                <XIcon className="size-5 text-aog" />
                <p className="text-steel-2 line-through decoration-aog/40">{n}</p>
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
              <img src={brandAsset("png/business-card-front.png")} alt="Business card front" className="w-full rounded-xl shadow-2xl shadow-ink/15" />
              <figcaption className="mt-3 font-mono text-xs text-steel-2">Business card, front · 3.5 × 2 in · <a className="underline" href={brandAsset("business-card-front.svg")} download="business-card-front.svg">SVG</a></figcaption>
            </figure>
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={brandAsset("png/business-card-back.png")} alt="Business card back" className="w-full rounded-xl shadow-2xl shadow-ink/15" />
              <figcaption className="mt-3 font-mono text-xs text-steel-2">Business card, back (placeholders) · <a className="underline" href={brandAsset("business-card-back.svg")} download="business-card-back.svg">SVG</a></figcaption>
            </figure>
            <figure className="lg:col-span-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/opengraph-image.png?v=${M.version}`} alt="Social share image" className="w-full rounded-xl border border-line" />
              <figcaption className="mt-3 font-mono text-xs text-steel-2">Social / link-preview image · 1200 × 630</figcaption>
            </figure>
          </div>
          <Link href="/brand/letterhead" className="group mt-10 flex items-center justify-between rounded-2xl border border-line bg-white p-8 shadow-card transition hover:border-azure">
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
      <section id="signatures" className="scroll-mt-24 border-t border-line bg-cloud py-24 text-ink">
        <div className="container-x">
          <SectionHead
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
          <div className="mt-12 divide-y divide-line rounded-2xl border border-line bg-white">
            {downloads.map(([label, svg, png]) => (
              <div key={svg} className="flex flex-wrap items-center gap-4 px-4 py-4 sm:px-6">
                <span className="flex h-16 w-36 shrink-0 items-center justify-center rounded-xl border border-line bg-white px-3 py-2.5 sm:w-48">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={brandAsset(svg)} alt="" className="size-full object-contain" />
                </span>
                <span className="min-w-32 flex-1 font-medium">{label}</span>
                <a href={brandAsset(svg)} download={svg} className="inline-flex items-center gap-1.5 rounded-full border border-line-2 px-3.5 py-1.5 font-mono text-xs hover:border-azure">
                  <Download className="size-3.5" /> SVG
                </a>
                {png && (
                  <a href={brandAsset(png)} download={fileName(png)} className="inline-flex items-center gap-1.5 rounded-full border border-line-2 px-3.5 py-1.5 font-mono text-xs hover:border-azure">
                    <Download className="size-3.5" /> PNG
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pending */}
      <section id="pending" className="scroll-mt-24 border-t border-line bg-cloud py-24">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow="08 — Open items"
              title="Pending details."
              lead={
                <>
                  Everything still to be filled in. Add each value in <code className="rounded bg-cloud-2 px-1.5 font-mono text-sm text-ink">lib/site.ts</code> and the website, footer,
                  quality page and documents update automatically.
                </>
              }
            />
          </div>
          <ul className="grid gap-2 sm:grid-cols-2 lg:col-span-7">
            {pending.map(([k, v]) => (
              <li key={k} className="flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-sm">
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
