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
  variant?: "primary" | "ghost" | "dark" | "aog";
  className?: string;
}) {
  const styles = {
    primary: "bg-azure text-ink hover:bg-azure-2",
    ghost: "border border-current/25 hover:border-current/60",
    dark: "bg-ink text-cloud hover:bg-ink-3",
    aog: "bg-aog text-white hover:bg-[#ff5c5c]",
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
  tone = "dark",
  align = "left",
  className = "",
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  tone?: "dark" | "light";
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={`${align === "center" ? "mx-auto text-center" : ""} max-w-3xl ${className}`}>
      <p className={`eyebrow flex items-center gap-3 ${align === "center" ? "justify-center" : ""} ${tone === "light" ? "text-azure-3" : "text-azure"}`}>
        <span className="h-px w-8 bg-current" />
        {eyebrow}
      </p>
      <h2 className={`font-display mt-5 text-3xl font-bold leading-[1.05] tracking-tight sm:text-5xl ${tone === "light" ? "text-ink" : ""}`}>
        {title}
      </h2>
      {lead && <p className={`mt-5 text-lg leading-relaxed ${tone === "light" ? "text-ink/65" : "text-steel"}`}>{lead}</p>}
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
    <section className="relative overflow-hidden border-b border-white/10 pt-36 pb-20 sm:pt-44">
      <div className="bg-grid-dark absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" aria-hidden />
      <div className="absolute -right-40 -top-40 size-[36rem] rounded-full bg-azure/10 blur-[120px]" aria-hidden />
      <div className="container-x relative grid gap-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="eyebrow flex items-center gap-3 text-azure">
            <span className="h-px w-8 bg-current" />
            {eyebrow}
          </p>
          <h1 className="font-display mt-6 text-4xl font-bold leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">{title}</h1>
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
        tone === "light" ? "border-ink/15 bg-ink/[0.03] text-ink/80" : "border-white/15 bg-white/[0.03] text-cloud/85"
      }`}
    >
      {children}
    </span>
  );
}
