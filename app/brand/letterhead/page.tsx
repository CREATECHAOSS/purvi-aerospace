import type { Metadata } from "next";
import { Logo } from "@/components/Logo";
import { PrintButton } from "@/components/brand/PrintButton";
import { site, streetAddress } from "@/lib/site";

export const metadata: Metadata = {
  title: "Letterhead",
  robots: { index: false },
};

const ph = (v: string | null | undefined, label: string) => v ?? `[${label}]`;

export default function LetterheadPage() {
  const today = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date());
  return (
    <div className="letterhead-wrap min-h-screen bg-cloud-2 pb-24 pt-28 print:bg-white print:p-0">
      <div className="no-print container-x mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow text-azure">A4 letterhead</p>
          <p className="mt-1 text-sm text-steel">Click any text on the page to edit it, then print or save as PDF. Turn off browser headers and footers in the print dialog.</p>
        </div>
        <PrintButton />
      </div>

      <article
        className="a4 relative mx-auto flex flex-col bg-white text-ink shadow-2xl shadow-ink/15 print:shadow-none"
        style={{ width: "210mm", minHeight: "297mm", padding: "16mm 18mm 14mm" }}
      >
        <span className="bg-gold-metal absolute inset-x-0 top-0 h-[2mm]" aria-hidden />
        <header className="flex items-start justify-between">
          <Logo className="h-[15mm] w-auto" />
          <div className="text-right font-mono text-[8pt] leading-[1.6] text-ink/60">
            <p>{site.email.info}</p>
            <p>{[site.phone.main, site.phone.alt].filter(Boolean).join(" · ") || "[+971 X XXX XXXX]"}</p>
            <p>{site.domain}</p>
          </div>
        </header>
        <div className="bg-gold-metal mt-[6mm] h-[0.4mm]" />

        <div contentEditable suppressContentEditableWarning className="mt-[12mm] flex-1 text-[10.5pt] leading-[1.6] outline-none">
          <p>{today}</p>
          <p className="mt-[8mm]">
            [Recipient Name]
            <br />
            [Company]
            <br />
            [Address line]
            <br />
            [City, Country]
          </p>
          <p className="mt-[8mm] font-bold">Subject: [Subject line]</p>
          <p className="mt-[5mm]">Dear [Name],</p>
          <p className="mt-[4mm]">
            [Body text. Click here to start typing. Archivo and Inter are used on screen; in Word or Google Docs use Arial 10.5 pt with 1.5 line spacing.]
          </p>
          <p className="mt-[4mm]">Yours sincerely,</p>
          <p className="mt-[16mm] font-bold">[Full Name]</p>
          <p className="text-ink/60">[Job Title], {site.legalName}</p>
        </div>

        <footer className="mt-[10mm] border-t border-ink/15 pt-[4mm] font-mono text-[7pt] leading-[1.7] text-ink/55">
          <div className="flex justify-between gap-6">
            <p>
              <b className="text-ink">{site.legalName}</b>
              <br />
              {streetAddress ?? "[Warehouse address]"}, {site.address.country}{site.address.poBox && ` · PO Box ${site.address.poBox}`}
            </p>
            <p className="text-right">
              Trade Licence {ph(site.registration.tradeLicence, "XXXXXX")} · {ph(site.registration.issuingAuthority, "Issuing authority")}
              <br />
              VAT TRN {ph(site.registration.vatTrn, "XXXXXXXXXXXXXXX")} · RFQ {site.email.rfq}
            </p>
          </div>
        </footer>
      </article>

      <style>{`
        @page { size: A4; margin: 0; }
        @media print {
          body > a, header:not(.a4 header), footer:not(.a4 footer), aside, .no-print { display: none !important; }
          body { background: #fff !important; }
          .a4 { margin: 0 !important; width: 210mm !important; height: 297mm !important; }
        }
      `}</style>
    </div>
  );
}
