"use client";
import { useMemo, useState } from "react";
import { Copy, Download, Check, Code2 } from "lucide-react";
import { renderSignature, type SignatureData } from "@/lib/signature";
import { site } from "@/lib/site";

const input =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm text-ink outline-none focus:border-azure focus:ring-4 focus:ring-azure/15";

export function SignatureBuilder() {
  const [d, setD] = useState<SignatureData>({ name: "", title: "", mobile: "", email: "", variant: "full" });
  const [copied, setCopied] = useState<"rich" | "html" | null>(null);
  const html = useMemo(() => renderSignature(d), [d]);

  const flash = (k: "rich" | "html") => {
    setCopied(k);
    setTimeout(() => setCopied(null), 1800);
  };

  async function copyRich() {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([html.replace(/<[^>]+>/g, " ")], { type: "text/plain" }),
        }),
      ]);
    } catch {
      // Fallback: select rendered preview
      const el = document.getElementById("sig-preview");
      if (el) {
        const r = document.createRange();
        r.selectNodeContents(el);
        const s = window.getSelection();
        s?.removeAllRanges();
        s?.addRange(r);
        document.execCommand("copy");
        s?.removeAllRanges();
      }
    }
    flash("rich");
  }

  function download() {
    const doc = `<!doctype html><html><head><meta charset="utf-8"><title>Signature — ${d.name || "Purvi Aerospace LLC"}</title></head><body>${html}</body></html>`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([doc], { type: "text/html" }));
    a.download = `purvi-signature-${(d.name || "template").toLowerCase().replace(/\s+/g, "-")}.html`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.3fr]">
      <div className="space-y-4">
        <div className="flex gap-1 rounded-full bg-ink/5 p-1">
          {(["full", "compact", "aog"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setD((x) => ({ ...x, variant: v }))}
              className={`flex-1 rounded-full px-4 py-2 text-sm font-medium capitalize transition ${d.variant === v ? "bg-ink text-cloud" : "text-ink/60 hover:text-ink"}`}
            >
              {v === "aog" ? "AOG desk" : v}
            </button>
          ))}
        </div>
        {(
          [
            ["name", "Full name", "Priya Sharma"],
            ["title", "Job title", "Sales Manager — Consumables"],
            ["mobile", "Mobile", "+971 50 000 0000"],
            ["email", "Email", "priya@purviaero.com"],
          ] as const
        ).map(([k, l, ph]) => (
          <label key={k} className="block">
            <span className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.15em] text-ink/55">{l}</span>
            <input className={input} placeholder={ph} value={d[k]} onChange={(e) => setD((x) => ({ ...x, [k]: e.target.value }))} />
          </label>
        ))}
        <p className="text-xs text-ink/50">Empty fields stay as [placeholders]. The logo image is served from purviaero.com, so it shows once the site is live.</p>
      </div>

      <div className="flex flex-col">
        <div className="flex-1 rounded-2xl border border-ink/10 bg-white shadow-xl shadow-ink/5">
          <div className="flex items-center gap-1.5 border-b border-ink/10 px-4 py-3">
            <span className="size-2.5 rounded-full bg-ink/15" />
            <span className="size-2.5 rounded-full bg-ink/15" />
            <span className="size-2.5 rounded-full bg-ink/15" />
            <span className="ml-3 font-mono text-[11px] text-ink/40">New message</span>
          </div>
          <div className="p-6 text-sm text-ink/70">
            <p>Dear Procurement Team,</p>
            <p className="mt-3">Please find our quotation attached. All lots ship with manufacturer CoC and SDS.</p>
            <p className="mt-3 mb-6">Kind regards,</p>
            <div id="sig-preview" dangerouslySetInnerHTML={{ __html: html.replaceAll(`${site.url}/brand/email`, "/brand/email") }} />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={copyRich} className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-cloud hover:bg-ink-3">
            {copied === "rich" ? <Check className="size-4" /> : <Copy className="size-4" />} Copy signature
          </button>
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(html);
              flash("html");
            }}
            className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-5 py-3 text-sm font-semibold text-ink hover:border-ink"
          >
            {copied === "html" ? <Check className="size-4" /> : <Code2 className="size-4" />} Copy HTML
          </button>
          <button onClick={download} className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-5 py-3 text-sm font-semibold text-ink hover:border-ink">
            <Download className="size-4" /> Download .html
          </button>
        </div>
      </div>
    </div>
  );
}
