"use client";
import { useState } from "react";
import { Minus, Plus, Check } from "lucide-react";
import type { Product } from "@/lib/catalog";
import { useRfq } from "@/components/rfq/RfqProvider";

export function PackPicker({ product }: { product: Product }) {
  const [pack, setPack] = useState(product.packs[0] ?? "");
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState(false);
  const { add } = useRfq();

  return (
    <div>
      <p className="eyebrow text-steel-2">Pack size</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {product.packs.map((p) => (
          <button
            key={p}
            onClick={() => setPack(p)}
            className={`rounded-full border px-4 py-2 text-sm transition ${
              pack === p ? "border-saffron bg-saffron/10 text-paper" : "border-white/15 text-steel hover:border-white/40"
            }`}
            aria-pressed={pack === p}
          >
            {p}
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="flex h-12 items-center rounded-full border border-white/15">
          <button className="grid size-12 place-items-center hover:text-saffron" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease">
            <Minus className="size-4" />
          </button>
          <input
            value={qty}
            onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-12 bg-transparent text-center font-mono outline-none"
            inputMode="numeric"
            aria-label="Quantity"
          />
          <button className="grid size-12 place-items-center hover:text-saffron" onClick={() => setQty((q) => q + 1)} aria-label="Increase">
            <Plus className="size-4" />
          </button>
        </div>
        <button
          onClick={() => {
            add({
              slug: `${product.slug}::${pack}`,
              name: product.name,
              pn: product.brand,
              spec: product.specs.join(" · "),
              unit: pack,
              qty,
            });
            setDone(true);
            setTimeout(() => setDone(false), 1800);
          }}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-saffron px-7 font-semibold text-ink transition hover:bg-saffron-2"
        >
          {done ? <Check className="size-4" strokeWidth={3} /> : <Plus className="size-4" />}
          {done ? "Added to RFQ" : "Add to RFQ"}
        </button>
      </div>
    </div>
  );
}
