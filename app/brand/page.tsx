import type { Metadata } from "next";
import Link from "next/link";
import { Download, X as XIcon, Check, FileText, CircleDashed, CircleCheck } from "lucide-react";
import { Logo, Mark, Roundel } from "@/components/Logo";
import { SignatureBuilder } from "@/components/brand/SignatureBuilder";
import { SectionHead } from "@/components/ui";
import { site } from "@/lib/site";
import { brandAsset } from "@/lib/brand-asset";
import L from "@/lib/logo-paths.json";

export const metadata: Metadata = {
  title: "Brand Guidelines & Press Kit",
  description: "Purvi Aerospace LLC brand identity: logo, colour, typography, voice, email signatures and downloadable assets.",
  alternates: { canonical: "/brand" },
};

const colours = [
  { name: "Royal Navy", hex: "#020748", rgb: "2 7 72", cmyk: "97 90 0 72", role: "Primary. Backgrounds, text, the globe.", cls: "bg-ink text-cloud border border-white/10" },
  { name: "Royal Blue", hex: "#1474DC", rgb: "20 116 220", cmyk: "91 47 0 14", role: "Signature accent: calls to action, links, the upper wing.", cls: "bg-azure text-white" },
  { name: "Crest Teal", hex: "#00868B", rgb: "0 134 139", cmyk: "100 4 0 45", role: "Second accent: eyebrows, the tagline, the lower wing.", cls: "bg-teal text-white" },
  { name: "Crest Gold", hex: "#C9A13B", rgb: "201 161 59", cmyk: "0 20 71 21", role: "Trim only: the crest's rim and fine rules. Never a fill.", cls: "bg-gold text-ink" },
  { name: "Cloud", hex: "#F6F8FD", rgb: "246 248 253", cmyk: "3 2 0 1", role: "Light surfaces and documents.", cls: "bg-cloud text-ink" },
  { name: "Altitude Steel", hex: "#A9B4D8", rgb: "169 180 216", cmyk: "22 17 0 15", role: "Secondary text and data on navy.", cls: "bg-steel text-ink" },
  { name: "Signal Green", hex: "#34D27B", rgb: "52 210 123", cmyk: "75 0 41 18", role: "Status only: in stock, verified, CoC.", cls: "bg-signal text-ink" },
  { name: "AOG Red", hex: "#FF3B3B", rgb: "255 59 59", cmyk: "0 77 77 0", role: "Reserved for AOG and critical alerts.", cls: "bg-aog text-white" },
];

// [label, svg, png, preview on navy?] — reverse/white artwork is previewed on navy, the rest on white
const downloads = [
  ["Primary logo", "purvi-logo.svg", "png/purvi-logo-1200.png", false],
  ["Logo + tagline", "purvi-logo-tagline.svg", "png/purvi-logo-tagline-1200.png", false],
  ["Logo + tagline — reverse", "purvi-logo-tagline-reverse.svg", null, true],
  ["Reverse logo", "purvi-logo-reverse.svg", "png/purvi-logo-reverse-1200.png", true],
  ["Stacked logo", "purvi-logo-stacked.svg", "png/purvi-logo-stacked-800.png", false],
  ["Stacked logo — reverse", "purvi-logo-stacked-reverse.svg", null, true],
  ["Mark", "purvi-mark.svg", "png/purvi-mark-512.png", false],
  ["Mark — reverse", "purvi-mark-reverse.svg", "png/purvi-mark-reverse-512.png", true],
  ["App icon", "purvi-app-icon.svg", "png/purvi-app-icon-512.png", false],
  ["Mono — ink", "purvi-logo-mono-ink.svg", null, false],
  ["Mono — white", "purvi-logo-mono-white.svg", null, true],
  ["Wordmark", "purvi-wordmark.svg", null, false],
] as const;

const fileName = (path: string) => path.split("/").pop()!;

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
          <p className="eyebrow flex items-center gap-3 text-teal-2">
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
              title="Wings, globe and airliner."
              lead="An aviator's crest. The globe is the reach of a UAE supply hub, the airliner on it is the customer's fleet, nose to camera, and the wings carry it: five blades shading from royal blue into teal. A gold rim holds it together."
            />
            <ul className="mt-8 space-y-3 text-ink/70">
              <li className="flex gap-3">
                <span className="mt-2 size-2 shrink-0 rounded-full border border-ink/30 bg-white" /> <span><b className="text-ink">Airliner, white on the globe:</b> the customer's fleet, always the hero.</span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 size-2 shrink-0 rounded-full bg-gradient-to-b from-azure to-teal" /> <span><b className="text-ink">Wings, Royal Blue into Teal:</b> the supply chain that keeps it flying.</span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 size-2 shrink-0 rounded-full bg-gold" /> <span><b className="text-ink">Rim, Crest Gold:</b> the one place gold is a solid. Everywhere else it stays a hairline.</span>
              </li>
            </ul>
          </div>
          {/* construction drawing */}
          <div className="relative rounded-3xl bg-white p-6 shadow-xl shadow-ink/5 sm:p-10">
            <div className="relative">
              <svg viewBox="-128 -64 256 112" className="absolute inset-0 size-full" aria-hidden>
                {Array.from({ length: 17 }, (_, i) => (
                  <g key={i} stroke="#020748" strokeOpacity=".07" strokeWidth=".4">
                    <line x1={-128 + i * 16} y1="-64" x2={-128 + i * 16} y2="48" />
                    {i < 8 && <line x1="-128" y1={-64 + i * 16} x2="128" y2={-64 + i * 16} />}
                  </g>
                ))}
                <g stroke="#1474dc" strokeWidth=".6" strokeDasharray="2.4 1.8" fill="none" strokeOpacity=".55">
                  <circle r="46" />
                  <circle r="39.5" />
                  <line x1="-128" y1="0" x2="128" y2="0" />
                  <line x1="0" y1="-64" x2="0" y2="48" />
                </g>
                <g fontFamily="monospace" fontSize="5" fill="#6f7cae">
                  <text x="48" y="44">r 46</text>
                  <text x="-124" y="-4">wingspan 5.5 r</text>
                </g>
              </svg>
              <Mark tone="light" className="relative w-full" />
            </div>
            <p className="mt-4 text-center font-mono text-xs text-ink/50">Rim r = 46 · globe r = 39.5 · five blades at 12.6 pitch · wingspan 5.5 × rim</p>
          </div>
        </div>

        <div className="container-x mt-24">
          <p className="eyebrow text-ink/50">Lockups</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="grid min-h-64 place-items-center rounded-3xl border border-ink/10 bg-white p-8 sm:p-12">
              <Logo tone="light" className="h-auto w-full max-w-md" />
            </div>
            <div className="grid min-h-64 place-items-center rounded-3xl bg-ink p-8 sm:p-12">
              <Logo className="h-auto w-full max-w-md" />
            </div>
            <div className="grid min-h-64 place-items-center rounded-3xl bg-azure p-8 text-white sm:p-12">
              <Logo tone="mono" className="h-auto w-full max-w-md" />
            </div>
            <div className="grid min-h-64 place-items-center rounded-3xl border border-ink/10 bg-cloud-2 p-8 sm:p-12">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={brandAsset("purvi-logo-stacked.svg")} alt="Purvi Aerospace LLC stacked logo" className="h-auto w-full max-w-[17rem]" />
            </div>
          </div>

          <div className="mt-16 grid gap-10 lg:grid-cols-3">
            <div>
              <h3 className="font-display text-xl font-bold">Clear space</h3>
              <p className="mt-2 text-ink/65">Keep a margin equal to the globe&apos;s radius (⅖ of the crest height) clear on all sides.</p>
              <div className="mt-6 grid place-items-center rounded-2xl border border-dashed border-azure/60 bg-white p-8">
                <div className="outline-1 outline-offset-[16px] outline-dashed outline-ink/20">
                  <Logo tone="light" className="h-10" />
                </div>
              </div>
            </div>
            <div>
              <h3 className="font-display text-xl font-bold">Minimum size</h3>
              <p className="mt-2 text-ink/65">Logo: 28 px / 9 mm tall. Crest alone: 24 px / 8 mm. Below that, use the globe roundel on its own.</p>
              <div className="mt-6 flex items-end gap-6 rounded-2xl bg-white p-8">
                <Logo tone="light" className="h-7" />
                <Mark tone="light" className="h-6" />
                <Roundel className="h-5" />
              </div>
            </div>
            <div>
              <h3 className="font-display text-xl font-bold">Don&apos;t</h3>
              <p className="mt-2 text-ink/65">Don&apos;t rotate, recolour, stretch, outline or add effects. Never split the wings from the globe.</p>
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
          <SectionHead eyebrow="02 — Colour" title="Navy and royal blue, trimmed in gold." lead="Royal Navy carries the brand and Royal Blue lifts it. Teal is the second voice; gold is trim, never a fill. Keep the accents purposeful: the action you want people to take. Green and red are status colours only, never decoration." />
          <div className="mt-10 flex h-4 overflow-hidden rounded-full">
            <span className="w-[55%] bg-ink-3" />
            <span className="w-[21%] bg-cloud" />
            <span className="w-[10%] bg-steel" />
            <span className="w-[7%] bg-azure" />
            <span className="w-[3%] bg-teal" />
            <span className="w-[1%] bg-gold" />
            <span className="w-[2%] bg-signal" />
            <span className="w-[1%] bg-aog" />
          </div>
          <p className="mt-2 font-mono text-xs text-steel-2">Usage ratio: 55 / 21 / 10 / 7 / 3 / 1 / 2 / 1</p>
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
          <SectionHead eyebrow="03 — Typography" title="Two families and a mono." lead="The wordmark is cut from Outfit ExtraBold and supplied as outlines. Never retype it." />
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
              <img src={brandAsset("png/business-card-front.png")} alt="Business card front" className="w-full rounded-xl shadow-2xl shadow-black/50" />
              <figcaption className="mt-3 font-mono text-xs text-steel-2">Business card, front · 3.5 × 2 in · <a className="underline" href={brandAsset("business-card-front.svg")} download="business-card-front.svg">SVG</a></figcaption>
            </figure>
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={brandAsset("png/business-card-back.png")} alt="Business card back" className="w-full rounded-xl shadow-2xl shadow-black/50" />
              <figcaption className="mt-3 font-mono text-xs text-steel-2">Business card, back (placeholders) · <a className="underline" href={brandAsset("business-card-back.svg")} download="business-card-back.svg">SVG</a></figcaption>
            </figure>
            <figure className="lg:col-span-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/opengraph-image.png?v=${L.version}`} alt="Social share image" className="w-full rounded-xl border border-white/10" />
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
            {downloads.map(([label, svg, png, onNavy]) => (
              <div key={svg} className="flex flex-wrap items-center gap-4 px-4 py-4 sm:px-6">
                <span className={`flex h-16 w-36 shrink-0 items-center justify-center rounded-xl px-3 py-2.5 sm:w-48 ${onNavy ? "border border-white/10 bg-ink" : "bg-white"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={brandAsset(svg)} alt="" className="size-full object-contain" />
                </span>
                <span className="min-w-32 flex-1 font-medium">{label}</span>
                <a href={brandAsset(svg)} download={svg} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 font-mono text-xs hover:border-azure">
                  <Download className="size-3.5" /> SVG
                </a>
                {png && (
                  <a href={brandAsset(png)} download={fileName(png)} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 font-mono text-xs hover:border-azure">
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
