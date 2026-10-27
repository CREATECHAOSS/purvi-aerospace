"use client";
import { Search } from "lucide-react";
import { openSearch } from "./CommandSearch";

const tries = ["MIL-PRF-23699", "PR-1440", "Skydrol", "MS20995", "AMS 1428"];

export function HeroSearch() {
  return (
    <div>
      <button
        onClick={() => openSearch()}
        className="group flex w-full max-w-xl items-center gap-3 rounded-full border border-white/15 bg-white/[0.04] py-2 pl-5 pr-2 text-left backdrop-blur transition hover:border-azure/60 hover:bg-white/[0.07]"
      >
        <Search className="size-5 text-azure" />
        <span className="flex-1 truncate text-steel">Search P/N, spec or product…</span>
        <span className="rounded-full bg-cloud px-4 py-2 text-sm font-semibold text-ink transition group-hover:bg-azure group-hover:text-white">Search</span>
      </button>
      <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-steel-2">
        Try
        {tries.map((t) => (
          <button key={t} onClick={() => openSearch(t)} className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-steel transition hover:border-azure hover:text-cloud">
            {t}
          </button>
        ))}
      </p>
    </div>
  );
}
