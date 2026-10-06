import type { Metadata } from "next";
import { site } from "@/lib/site";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Privacy Notice", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <LegalPage title="Privacy notice" updated="October 2026">
      <p>
        {site.legalName} (&ldquo;we&rdquo;) collects only the information you send us, such as your name, company, email, phone and the details of your
        request, so we can answer quotes and supply orders. This notice is written to reflect the UAE Personal Data Protection Law (Federal Decree-Law No. 45 of
        2021).
      </p>
      <h2>What we collect</h2>
      <p>Contact and company details you give us, the content of RFQs and correspondence, and basic technical logs (e.g. IP address) kept by our hosting provider for security.</p>
      <h2>How we use it</h2>
      <p>To respond to enquiries, prepare quotations, fulfil orders, meet legal, tax, export-control and sanctions-screening duties, and keep business records.</p>
      <h2>Sharing</h2>
      <p>We share data only with service providers who help us operate (email delivery, hosting, logistics carriers) or where the law requires it. We do not sell personal data.</p>
      <h2>Your basket</h2>
      <p>Your RFQ basket is stored in your own browser (local storage) and is not sent to us until you submit the form.</p>
      <h2>Retention & rights</h2>
      <p>
        We keep records for as long as needed for the purposes above and for statutory periods. You may ask for access to, correction of or deletion of your data
        by writing to <a href={`mailto:${site.email.info}`}>{site.email.info}</a>.
      </p>
      <p className="text-sm opacity-60">[Draft for legal review before launch.]</p>
    </LegalPage>
  );
}
