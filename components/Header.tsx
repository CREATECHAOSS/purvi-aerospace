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
          // Always solid white: the logo only ever sits on white, even over the red AOG hero.
          scrolled || menu ? "border-b border-line bg-white shadow-[0_8px_24px_-18px_rgb(4_22_90/0.35)]" : "border-b border-line/60 bg-white"
        }`}
      >
        <div className="container-x flex h-[4.5rem] items-center gap-3 sm:gap-6">
          <Link href="/" className="shrink-0" aria-label="Purvi Aerospace LLC — home">
            <Logo className="h-9 w-auto sm:h-12" priority />
          </Link>

          <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Primary">
            {nav.map((n) => {
              const active = pathname === n.href || pathname.startsWith(n.href + "/");
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`relative rounded-full px-3.5 py-2 text-sm transition ${
                    active ? "text-ink" : "text-steel hover:text-ink"
                  }`}
                >
                  {n.label}
                  {active && <span className="bg-gold-metal absolute inset-x-3.5 -bottom-[13px] h-0.5" />}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/aog"
              className="group hidden items-center gap-2 rounded-full border border-aog/30 bg-aog/[0.06] px-3.5 py-2 text-xs font-semibold tracking-wide text-aog-ink transition hover:bg-aog hover:text-white sm:flex"
            >
              <span className="size-2 animate-pulse-dot rounded-full bg-aog text-aog group-hover:bg-white" />
              AOG 24/7
            </Link>
            <button
              onClick={() => search.setOpen(true)}
              className="flex h-10 items-center gap-2 rounded-full border border-line-2 bg-white px-3 text-steel transition hover:border-ink/30 hover:text-ink md:pr-2"
              aria-label="Search catalogue"
            >
              <Search className="size-4" />
              <span className="hidden text-sm md:inline">Search</span>
              <kbd className="hidden rounded border border-line bg-cloud px-1.5 py-0.5 font-mono text-[10px] md:inline">Ctrl K</kbd>
            </button>
            <button
              onClick={() => setOpen(true)}
              className="relative flex h-10 items-center gap-2 rounded-full bg-azure px-4 text-sm font-semibold text-white transition hover:bg-azure-2"
              aria-label={`Open RFQ basket, ${count} lines`}
            >
              <ClipboardList className="size-4" />
              <span className="hidden sm:inline">RFQ</span>
              {count > 0 && (
                <span className="grid min-w-5 place-items-center rounded-full bg-white px-1 font-mono text-[11px] text-azure">{count}</span>
              )}
            </button>
            <button
              onClick={() => setMenu((m) => !m)}
              className="grid size-10 place-items-center rounded-full border border-line-2 text-ink lg:hidden"
              aria-label="Menu"
              aria-expanded={menu}
            >
              {menu ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        <RunwayProgress />
        {menu && (
          <nav className="container-x border-t border-line pb-6 lg:hidden" aria-label="Mobile">
            {[...nav, { href: "/aog", label: "AOG Support 24/7" }].map((n, i) => (
              <Link
                key={n.href}
                href={n.href}
                className="font-display flex items-center justify-between border-b border-line py-4 text-2xl font-bold text-ink"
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
