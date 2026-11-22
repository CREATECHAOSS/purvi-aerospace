/**
 * Single source of truth for company details.
 * `null` = pending. Public pages render a graceful fallback; set
 * NEXT_PUBLIC_SHOW_PLACEHOLDERS=1 to highlight every pending value for review.
 */
export const site = {
  name: "Purvi Aerospace LLC",
  legalName: "Purvi Aerospace LLC",
  domain: "purviaero.com",
  url: "https://www.purviaero.com",
  tagline: "Keeping fleets flying.",
  description:
    "Purvi Aerospace LLC supplies aviation consumables, chemicals, lubricants, sealants and coatings — batch-traced, shelf-life verified and shipped with full documentation from the UAE to operators and MROs worldwide.",

  email: {
    rfq: "rfq@purviaero.com",
    info: "info@purviaero.com",
    aog: "aog@purviaero.com",
    quality: "quality@purviaero.com",
    director: "mahesh@purviaero.com", // Mahesh K Gupta, Director
  },

  phone: {
    main: "+971 58 960 3693" as string | null,
    alt: null as string | null,
    aog: "+971 50 120 9264" as string | null, // 24/7 AOG line
    whatsapp: null as string | null, // digits only, e.g. "971500000000"
  },

  address: {
    lines: ["Warehouse No. 6, Street 1", "Plot No. 599–607, Jebel Ali Industrial 1"] as string[] | null,
    city: "Dubai" as string | null,
    country: "United Arab Emirates",
    poBox: "282224" as string | null, // Emirate: Dubai
  },

  registration: {
    tradeLicence: null as string | null,
    issuingAuthority: null as string | null, // e.g. "Dubai Economy & Tourism"
    vatTrn: null as string | null, // UAE VAT Tax Registration Number
    cage: null as string | null, // NCAGE code
    duns: null as string | null,
  },

  certifications: [
    { id: "iso9001", name: "ISO 9001:2015", scope: "Quality management system", number: null as string | null, status: "active" as "planned" | "active" },
    { id: "iso45001", name: "ISO 45001:2018", scope: "Occupational health & safety", number: null as string | null, status: "active" as "planned" | "active" },
    { id: "iso14001", name: "ISO 14001:2015", scope: "Environmental management system", number: null as string | null, status: "active" as "planned" | "active" },
    { id: "as9120", name: "AS9120B", scope: "Aerospace distributor QMS", number: null as string | null, status: "planned" as "planned" | "active" },
    { id: "dgr", name: "IATA DGR", scope: "Dangerous goods — trained shipping staff", number: null as string | null, status: "planned" as "planned" | "active" },
    { id: "asa100", name: "ASA-100 / AC 00-56", scope: "Voluntary industry accreditation", number: null as string | null, status: "planned" as "planned" | "active" },
  ],

  social: {
    linkedin: null as string | null,
  },

  hours: "Sun–Thu · 08:00–18:00 GST",
  timezone: "Asia/Dubai",
} as const;

/** Street address on one line, e.g. "Warehouse No. 6, …, Dubai". */
export const streetAddress = site.address.lines ? [...site.address.lines, site.address.city].filter(Boolean).join(", ") : null;

/** The ISO certificates currently held, as one line: "ISO 9001:2015 · ISO 45001:2018 · …". */
export const isoLine = site.certifications
  .filter((c) => c.status === "active" && c.name.startsWith("ISO"))
  .map((c) => c.name)
  .join(" · ");

export const telHref = (n: string) => `tel:${n.replace(/[^\d+]/g, "")}`;

export const showPlaceholders = process.env.NEXT_PUBLIC_SHOW_PLACEHOLDERS === "1";

export const nav = [
  { href: "/consumables", label: "Consumables" },
  { href: "/spares", label: "Spares" },
  { href: "/quality", label: "Quality" },
  { href: "/about", label: "Company" },
  { href: "/contact", label: "Contact" },
] as const;
