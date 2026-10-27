"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Search, ClipboardList, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { nav } from "@/lib/site";
import { useRfq } from "./rfq/RfqProvider";
import { CommandSearch, useCommandSearch } from "./CommandSearch";
import { RunwayProgress } from "./ContrailCursor";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const { count, setOpen } = useRfq();
  const search = useCommandSearch();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setMenu(false), [pathname]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled || menu ? "border-b border-white/10 bg-ink/85 backdrop-blur-xl" : "border-b border-transparent"
        }`}
      >
        <div className="container-x flex h-[4.5rem] items-center gap-3 sm:gap-6">
<<<<<<< HEAD
          <Link href="/" className="shrink-0" aria-label="Purvi Aerospace LLC — home">
            <Logo className="h-6 sm:h-10" />
=======
          <Link href="/" className="shrink-0" aria-label="Purvi Aerospace LLC — home">
            <Logo className="h-7 sm:h-12" />
>>>>>>> claude/logo-branding-redesign-02d7db
          </Link>

          <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Primary">
            {nav.map((n) => {
              const active = pathname === n.href || pathname.startsWith(n.href + "/");
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`relative rounded-full px-3.5 py-2 text-sm transition ${
                    active ? "text-cloud" : "text-steel hover:text-cloud"
                  }`}
                >
                  {n.label}
                  {active && <span className="absolute inset-x-3.5 -bottom-[13px] h-0.5 bg-azure" />}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/aog"
              className="group hidden items-center gap-2 rounded-full border border-aog/40 bg-aog/10 px-3.5 py-2 text-xs font-semibold tracking-wide text-[#ff8080] transition hover:bg-aog hover:text-white sm:flex"
            >
              <span className="size-2 animate-pulse-dot rounded-full bg-aog text-aog group-hover:bg-white" />
              AOG 24/7
            </Link>
            <button
              onClick={() => search.setOpen(true)}
              className="flex h-10 items-center gap-2 rounded-full border border-white/10 px-3 text-steel transition hover:border-white/25 hover:text-cloud md:pr-2"
              aria-label="Search catalogue"
            >
              <Search className="size-4" />
              <span className="hidden text-sm md:inline">Search</span>
              <kbd className="hidden rounded border border-white/15 px-1.5 py-0.5 font-mono text-[10px] md:inline">Ctrl K</kbd>
            </button>
            <button
              onClick={() => setOpen(true)}
              className="relative flex h-10 items-center gap-2 rounded-full bg-azure px-4 text-sm font-semibold text-white transition hover:bg-azure-2"
              aria-label={`Open RFQ basket, ${count} lines`}
            >
              <ClipboardList className="size-4" />
              <span className="hidden sm:inline">RFQ</span>
              {count > 0 && (
                <span className="grid min-w-5 place-items-center rounded-full bg-ink px-1 font-mono text-[11px] text-cloud">{count}</span>
              )}
            </button>
            <button
              onClick={() => setMenu((m) => !m)}
              className="grid size-10 place-items-center rounded-full border border-white/10 lg:hidden"
              aria-label="Menu"
              aria-expanded={menu}
            >
              {menu ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        <RunwayProgress />
        {menu && (
          <nav className="container-x border-t border-white/10 pb-6 lg:hidden" aria-label="Mobile">
            {[...nav, { href: "/aog", label: "AOG Support 24/7" }].map((n, i) => (
              <Link
                key={n.href}
                href={n.href}
                className="font-display flex items-center justify-between border-b border-white/5 py-4 text-2xl font-bold"
              >
                {n.label}
                <span className="font-mono text-xs text-steel-2">0{i + 1}</span>
              </Link>
            ))}
          </nav>
        )}
      </header>
      <CommandSearch open={search.open} onClose={() => search.setOpen(false)} />
    </>
  );
}
