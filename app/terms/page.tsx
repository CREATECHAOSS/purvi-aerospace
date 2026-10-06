import type { Metadata } from "next";
import { site } from "@/lib/site";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Terms", alternates: { canonical: "/terms" } };

export default function Terms() {
  return (
    <LegalPage title="Website terms & quotation conditions" updated="October 2026">
      <h2>Website content</h2>
      <p>
        Product information on this website is for general guidance only. Specification references are indicative. Always confirm suitability against the
        manufacturer&apos;s current technical data and your approved maintenance data. Product names and trademarks belong to their respective owners, and listing a
        product does not imply OEM authorisation or affiliation.
      </p>
      <h2>Quotations</h2>
      <p>
        Quotations are valid for the period stated on them and subject to prior sale. Shelf life, condition, certification and lead time are as stated on each
        quotation. Orders are subject to our full Terms of Sale, provided with every quotation.
      </p>
      <h2>Export control & sanctions</h2>
      <p>
        All supplies are subject to applicable export-control and sanctions laws. We screen customers, end-users and destinations and may decline or cancel
        orders that do not comply.
      </p>
      <h2>Dangerous goods</h2>
      <p>Hazardous materials are shipped under IATA DGR and applicable carrier rules, which may affect routing, packaging and lead times.</p>
      <h2>Contact</h2>
      <p>
        {site.legalName} · {site.address.country} · <a href={`mailto:${site.email.info}`}>{site.email.info}</a>
      </p>
      <p className="text-sm opacity-60">[Draft. Full Terms of Sale to be issued after legal review.]</p>
    </LegalPage>
  );
}
