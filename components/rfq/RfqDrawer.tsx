"use client";
import Link from "next/link";
import { useEffect } from "react";
import { Minus, Plus, Trash2, X, ClipboardList, ArrowRight, Check } from "lucide-react";
import { useRfq } from "./RfqProvider";

export function RfqDrawer() {
  const { lines, open, setOpen, update, remove, clear, toast } = useRfq();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, setOpen]);

  return (
    <>
      {/* toast */}
      <div
        aria-live="polite"
        className={`fixed bottom-5 left-1/2 z-[70] -translate-x-1/2 transition-all duration-500 ease-out-expo ${
          toast ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        {toast && (
          <button
            onClick={() => setOpen(true)}
            className="flex items-center gap-3 rounded-full border border-white/10 bg-ink-3/95 py-2 pl-2 pr-5 text-sm text-paper shadow-2xl shadow-black/40 backdrop-blur"
          >
            <span className="grid size-7 place-items-center rounded-full bg-signal text-ink">
              <Check className="size-4" strokeWidth={3} />
            </span>
            {toast}
            <span className="eyebrow text-saffron">View</span>
          </button>
        )}
      </div>

      <div
        className={`fixed inset-0 z-[80] bg-ink/60 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setOpen(false)}
        aria-hidden
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Request for quote basket"
        className={`fixed inset-y-0 right-0 z-[90] flex w-full max-w-md flex-col border-l border-white/10 bg-ink-2 text-paper shadow-2xl transition-transform duration-500 ease-out-expo ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <p className="eyebrow text-saffron">RFQ basket</p>
            <h2 className="font-wide mt-1 text-xl font-bold">
              {lines.length} line{lines.length === 1 ? "" : "s"}
            </h2>
          </div>
          <button onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full hover:bg-white/5" aria-label="Close">
            <X className="size-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ClipboardList className="size-10 text-steel-2" strokeWidth={1.25} />
              <p className="mt-4 font-semibold">Your RFQ is empty</p>
              <p className="mt-1 max-w-64 text-sm text-steel">
                Add products from the catalogue, or go straight to the form and type your part numbers.
              </p>
              <Link
                href="/consumables"
                onClick={() => setOpen(false)}
                className="mt-6 text-sm font-semibold text-saffron hover:underline"
              >
                Browse consumables →
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-white/10">
              {lines.map((l) => (
                <li key={l.id} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{l.name}</p>
                      <p className="mt-0.5 truncate font-mono text-xs text-steel">{l.spec || l.pn}</p>
                    </div>
                    <button onClick={() => remove(l.id)} className="text-steel-2 hover:text-aog" aria-label={`Remove ${l.name}`}>
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex items-center rounded-full border border-white/15">
                      <button
                        className="grid size-8 place-items-center hover:text-saffron"
                        onClick={() => update(l.id, { qty: Math.max(1, l.qty - 1) })}
                        aria-label="Decrease quantity"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <input
                        value={l.qty}
                        onChange={(e) => update(l.id, { qty: Math.max(1, parseInt(e.target.value) || 1) })}
                        className="w-10 bg-transparent text-center font-mono text-sm outline-none"
                        inputMode="numeric"
                        aria-label="Quantity"
                      />
                      <button
                        className="grid size-8 place-items-center hover:text-saffron"
                        onClick={() => update(l.id, { qty: l.qty + 1 })}
                        aria-label="Increase quantity"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                    <input
                      value={l.unit}
                      onChange={(e) => update(l.id, { unit: e.target.value })}
                      className="min-w-0 flex-1 rounded-full border border-white/15 bg-transparent px-3 py-1.5 text-xs outline-none focus:border-saffron"
                      aria-label="Unit / pack size"
                      placeholder="Unit / pack size"
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <footer className="border-t border-white/10 p-6">
            <Link
              href="/contact#rfq"
              onClick={() => setOpen(false)}
              className="group flex w-full items-center justify-between rounded-full bg-saffron px-6 py-4 font-semibold text-ink transition hover:bg-saffron-2"
            >
              Continue to request
              <ArrowRight className="size-5 transition group-hover:translate-x-1" />
            </Link>
            <button onClick={clear} className="mt-3 w-full text-center text-xs text-steel hover:text-paper">
              Clear basket
            </button>
          </footer>
        )}
      </aside>
    </>
  );
}
