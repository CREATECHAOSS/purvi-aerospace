import type { Metadata, Viewport } from "next";
import { Inter, Archivo, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { RfqProvider } from "@/components/rfq/RfqProvider";
import { RfqDrawer } from "@/components/rfq/RfqDrawer";
import { Splash, splashHeadScript } from "@/components/Splash";
import { ContrailCursor } from "@/components/ContrailCursor";
import { site } from "@/lib/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
// Archivo is the logo's typeface (PURVI is set in it, extra-wide); the wdth axis gives the semi-expanded headings.
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", display: "swap", axes: ["wdth"] });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono-jb", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.legalName} — Keeping Fleets Flying`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "aviation consumables",
    "aircraft chemicals",
    "MRO consumables UAE",
    "aviation lubricants",
    "aerospace sealants",
    "aircraft paints and coatings",
    "MIL-PRF-23699",
    "AOG parts",
    "aircraft spares Dubai",
  ],
  openGraph: {
    type: "website",
    siteName: site.legalName,
    locale: "en_GB",
    url: site.url,
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.legalName,
  url: site.url,
  logo: `${site.url}/brand/png/purvi-logo-1200.png`,
  email: site.email.info,
  telephone: site.phone.main ?? undefined,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.lines?.join(", "),
    addressLocality: site.address.city ?? undefined,
    addressRegion: "Dubai",
    postOfficeBoxNumber: site.address.poBox ?? undefined,
    addressCountry: "AE",
  },
  hasCredential: site.certifications
    .filter((c) => c.status === "active")
    .map((c) => ({ "@type": "EducationalOccupationalCredential", credentialCategory: "certification", name: c.name })),
  contactPoint: [
    { "@type": "ContactPoint", contactType: "sales", email: site.email.rfq, telephone: site.phone.main ?? undefined, areaServed: "Worldwide" },
    { "@type": "ContactPoint", contactType: "customer support", email: site.email.aog, telephone: site.phone.aog ?? undefined, name: "AOG desk", hoursAvailable: "24/7" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${inter.variable} ${archivo.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: splashHeadScript }} />
      </head>
      <body>
        <Splash />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <a href="#main" className="sr-only z-[200] rounded bg-azure px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <RfqProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <RfqDrawer />
          <ContrailCursor />
        </RfqProvider>
      </body>
    </html>
  );
}
