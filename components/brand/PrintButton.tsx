"use client";
import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-full bg-azure px-5 py-3 text-sm font-semibold text-white hover:bg-azure-2">
      <Printer className="size-4" /> Print / Save PDF
    </button>
  );
}
