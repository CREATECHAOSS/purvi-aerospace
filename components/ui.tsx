import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

export function Cta({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost" | "dark" | "aog" | "white";
  className?: string;
}) {
  const styles = {
    primary: "bg-azure text-white hover:bg-azure-2",
    ghost: "border border-current/25 hover:border-current/60",
    dark: "bg-ink text-white hover:bg-ink-2",
    aog: "bg-aog text-white hover:bg-aog-ink",
    // on a coloured band: a white pill; set the text colour to the band's with className
    white: "bg-white text-ink shadow-[0_8px_24px_-12px_rgb(0_0_0/0.35)] hover:bg-cloud",
  }[variant];
  const external = href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("http");
  const Icon = external ? ArrowUpRight : ArrowRight;
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-3 rounded-full px-6 py-3.5 text-sm font-semibold transition ${styles} ${className}`}
    >
      {children}
      <Icon className="size-4 transition group-hover:translate-x-0.5" />
    </Link>
  );
}

export function SectionHead({
  eyebrow,
  title,
  lead,
  align = "left",
  tone = "light",
  className = "",
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  /** "light" on white (default); "dark" on a navy, blue or red band */
  tone?: "dark" | "light";
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={`${align === "center" ? "mx-auto text-center" : ""} max-w-3xl ${className}`}>
      <p className={`eyebrow flex items-center gap-3 ${align === "center" ? "justify-center" : ""} ${tone === "dark" ? "text-gold-2" : "text-azure"}`}>
        <span className="bg-gold-metal h-0.5 w-8" />
        {eyebrow}
      </p>
      <h2 className={`font-display mt-5 text-3xl font-bold leading-[1.05] tracking-tight ${tone === "dark" ? "text-white" : "text-ink"} sm:text-5xl`}>
        {title}
      </h2>
      {lead && <p className={`mt-5 text-lg leading-relaxed ${tone === "dark" ? "text-white/75" : "text-steel"}`}>{lead}</p>}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  lead,
  children,
  aside,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line pt-36 pb-20 sm:pt-44">
      <div className="bg-grid-light absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" aria-hidden />
      <div className="absolute -right-40 -top-40 size-[36rem] rounded-full bg-azure/[0.06] blur-[120px]" aria-hidden />
      <div className="container-x relative grid gap-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="eyebrow flex items-center gap-3 text-azure">
            <span className="bg-gold-metal h-0.5 w-8" />
            {eyebrow}
          </p>
          <h1 className="font-display mt-6 text-4xl font-bold leading-[0.98] tracking-tight text-ink sm:text-6xl lg:text-7xl">{title}</h1>
          {lead && <p className="mt-7 max-w-2xl text-lg leading-relaxed text-steel sm:text-xl">{lead}</p>}
          {children && <div className="mt-10 flex flex-wrap gap-3">{children}</div>}
        </div>
        {aside && <div className="lg:col-span-4">{aside}</div>}
      </div>
    </section>
  );
}

export function SpecChip({ children, tone = "dark" }: { children: ReactNode; tone?: "dark" | "light" }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[11px] ${
        tone === "light" ? "border-ink/15 bg-ink/[0.03] text-ink/80" : "border-line-2 bg-cloud text-ink/85"
      }`}
    >
      {children}
    </span>
  );
}

/** The logo's gold base arc: thick in the middle, tapering to points. A section divider. */
export function GoldArc({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className={className} aria-hidden>
      <defs>
        <linearGradient id="gold-arc" x1="0" x2="1">
          <stop offset="0" stopColor="#D2A84A" stopOpacity="0" />
          <stop offset=".2" stopColor="#D2A84A" />
          <stop offset=".45" stopColor="#9C6F1A" />
          <stop offset=".6" stopColor="#7A5410" />
          <stop offset=".8" stopColor="#B88A2E" />
          <stop offset="1" stopColor="#B88A2E" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 58 Q600 -6 1200 58 Q600 6 0 58Z" fill="url(#gold-arc)" />
    </svg>
  );
}
