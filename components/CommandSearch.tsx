"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, CornerDownLeft, FileText, Package } from "lucide-react";
import { categoryById, products, searchProducts } from "@/lib/catalog";
import { useRfq } from "./rfq/RfqProvider";

const pages = [
  { href: "/consumables", label: "Consumables catalogue" },
  { href: "/spares", label: "Spares, rotables & expendables" },
  { href: "/aog", label: "AOG support desk" },
  { href: "/quality", label: "Quality & compliance" },
  { href: "/about", label: "Company" },
  { href: "/contact", label: "Request a quote" },
];

export function useCommandSearch() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "/" && !/input|textarea|select/i.test((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onOpen = (e: Event) => {
      setOpen(true);
      const q = (e as CustomEvent<string>).detail;
      if (q) setTimeout(() => window.dispatchEvent(new CustomEvent("purvi:search-query", { detail: q })), 0);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("purvi:search", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("purvi:search", onOpen);
    };
  }, []);
  return { open, setOpen };
}

export function openSearch(q?: string) {
  window.dispatchEvent(new CustomEvent("purvi:search", { detail: q }));
}

export function CommandSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { add, has } = useRfq();

  useEffect(() => {
    if (open) {
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    } else setQ("");
  }, [open]);

  useEffect(() => {
    const onQ = (e: Event) => setQ((e as CustomEvent<string>).detail);
    window.addEventListener("purvi:search-query", onQ);
    return () => window.removeEventListener("purvi:search-query", onQ);
  }, []);

  const results = useMemo(() => {
    const prods = q ? searchProducts(q).slice(0, 8) : products.slice(0, 5);
    const pg = pages.filter((p) => !q || p.label.toLowerCase().includes(q.toLowerCase()));
    return [
      ...prods.map((p) => ({ kind: "product" as const, href: `/consumables/${p.slug}`, p })),
      ...pg.map((p) => ({ kind: "page" as const, href: p.href, label: p.label })),
    ];
  }, [q]);

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center bg-ink/70 p-4 pt-[12vh] backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search catalogue"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-ink-2 text-paper shadow-2xl shadow-black/50"
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-5">
          <Search className="size-5 text-saffron" />
          <input
            ref={inputRef}
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, results.length - 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              }
              if (e.key === "Enter") {
                const r = results[active];
                if (r) go(r.href);
                else if (q) go(`/contact?pn=${encodeURIComponent(q)}#rfq`);
              }
            }}
            placeholder="Part number, spec (MIL-PRF-23699) or product…"
            className="h-16 flex-1 bg-transparent text-lg outline-none placeholder:text-steel-2"
            aria-label="Search"
          />
          <kbd className="hidden rounded border border-white/15 px-1.5 py-0.5 font-mono text-[10px] text-steel sm:block">ESC</kbd>
        </div>
        <ul className="max-h-[55vh] overflow-y-auto p-2">
          {results.map((r, i) => (
            <li key={r.href}>
              <div
                onMouseEnter={() => setActive(i)}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 ${i === active ? "bg-white/[0.06]" : ""}`}
              >
                <button onClick={() => go(r.href)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/5 text-steel">
                    {r.kind === "product" ? <Package className="size-4" /> : <FileText className="size-4" />}
                  </span>
                  {r.kind === "product" ? (
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{r.p.name}</span>
                      <span className="block truncate font-mono text-xs text-steel">
                        {r.p.specs.join(" · ")} — {categoryById[r.p.category].short}
                      </span>
                    </span>
                  ) : (
                    <span className="font-medium">{r.label}</span>
                  )}
                </button>
                {r.kind === "product" && (
                  <button
                    onClick={() =>
                      add({ slug: r.p.slug, name: r.p.name, pn: r.p.brand, spec: r.p.specs.join(" · "), unit: r.p.packs[0] ?? "" })
                    }
                    className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
                      has(r.p.slug) ? "bg-signal/15 text-signal" : "bg-saffron/15 text-saffron hover:bg-saffron hover:text-ink"
                    }`}
                  >
                    {has(r.p.slug) ? "In RFQ" : "+ RFQ"}
                  </button>
                )}
                {i === active && <CornerDownLeft className="size-4 shrink-0 text-steel-2" />}
              </div>
            </li>
          ))}
          {q && (
            <li>
              <button
                onClick={() => go(`/contact?pn=${encodeURIComponent(q)}#rfq`)}
                className="mt-1 w-full rounded-xl border border-dashed border-white/15 px-4 py-3 text-left text-sm text-steel hover:border-saffron hover:text-paper"
              >
                Can&apos;t see it? <span className="font-semibold text-saffron">Quote “{q}” directly →</span> We source beyond the
                catalogue.
              </button>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
