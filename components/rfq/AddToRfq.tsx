"use client";
import { Check, Plus } from "lucide-react";
import type { Product } from "@/lib/catalog";
import { useRfq } from "./RfqProvider";

export function AddToRfq({
  product,
  variant = "solid",
  className = "",
}: {
  product: Pick<Product, "slug" | "name" | "specs" | "packs" | "brand">;
  variant?: "solid" | "ghost" | "icon";
  className?: string;
}) {
  const { add, has } = useRfq();
  const inBasket = has(product.slug);
  const onClick = () =>
    add({
      slug: product.slug,
      name: product.name,
      pn: product.brand,
      spec: product.specs.join(" · "),
      unit: product.packs[0] ?? "",
    });

  if (variant === "icon")
    return (
      <button
        onClick={onClick}
        aria-label={`Add ${product.name} to RFQ`}
        className={`grid size-9 shrink-0 place-items-center rounded-full border transition ${
          inBasket ? "border-signal bg-signal text-ink" : "border-current/20 hover:border-saffron hover:bg-saffron hover:text-ink"
        } ${className}`}
      >
        {inBasket ? <Check className="size-4" strokeWidth={3} /> : <Plus className="size-4" />}
      </button>
    );

  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition ${
        variant === "solid"
          ? "bg-saffron text-ink hover:bg-saffron-2"
          : "border border-current/25 hover:border-saffron hover:text-saffron"
      } ${className}`}
    >
      {inBasket ? <Check className="size-4" strokeWidth={3} /> : <Plus className="size-4" />}
      {inBasket ? "Added — add another" : "Add to RFQ"}
    </button>
  );
}
