"use client";
import { useEffect, useState } from "react";
import { Plus, Trash2, Siren, CheckCircle2, Copy } from "lucide-react";
import { OrbitLoader } from "@/components/OrbitLoader";
import { useRfq } from "./RfqProvider";
import { site } from "@/lib/site";

type Line = { pn: string; alt: string; desc: string; qty: string; unit: string; condition: string };
const CONDITIONS = ["NE", "NS", "OH", "SV", "AR", "Any"];
const CERTS = ["Manufacturer CoC", "FAA 8130-3", "EASA Form 1", "Dual release", "Any / advise"];
const blank = (): Line => ({ pn: "", alt: "", desc: "", qty: "1", unit: "", condition: "NE" });

const field =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-ink outline-none transition placeholder:text-ink/35 focus:border-azure focus:ring-4 focus:ring-azure/15";
const label = "mb-1.5 block font-mono text-[11px] uppercase tracking-[0.15em] text-ink/55";

function makeRef() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `PA-${ymd}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export function RfqForm() {
  const basket = useRfq();
  const [lines, setLines] = useState<Line[]>([blank()]);
  const [aog, setAog] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "mailto" | "error">("idle");
  const [ref, setRef] = useState("");
  const [error, setError] = useState("");

  // Hydrate from basket + URL (?pn=, ?aog=1)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("aog") === "1") setAog(true);
    const pn = params.get("pn");
    const fromBasket: Line[] = basket.lines.map((l) => ({
      pn: l.name,
      alt: "",
      desc: [l.pn, l.spec].filter(Boolean).join(" · "),
      qty: String(l.qty),
      unit: l.unit,
      condition: "NE",
    }));
    const initial = [...fromBasket, ...(pn ? [{ ...blank(), pn }] : [])];
    if (initial.length) setLines(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [basket.lines.length]);

  const set = (i: number, patch: Partial<Line>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    const contact = Object.fromEntries(fd.entries()) as Record<string, string>;
    const items = lines.filter((l) => l.pn.trim());
    if (!items.length) {
      setError("Add at least one part number or product.");
      return;
    }
    const reference = makeRef();
    setRef(reference);
    setState("sending");
    const payload = { reference, aog, contact, lines: items };
    try {
      const res = await fetch("/api/rfq", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (res.ok) {
        setState("sent");
        basket.clear();
        return;
      }
      if (res.status === 503) {
        openMailto(payload);
        setState("mailto");
        return;
      }
      const j = await res.json().catch(() => ({}));
      throw new Error(j.error || "Something went wrong");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
      setState("error");
    }
  }

  function openMailto(p: { reference: string; aog: boolean; contact: Record<string, string>; lines: Line[] }) {
    const body = [
      `Reference: ${p.reference}${p.aog ? "  —  AOG PRIORITY" : ""}`,
      "",
      `Company: ${p.contact.company}`,
      `Name: ${p.contact.name}`,
      `Email: ${p.contact.email}`,
      `Phone: ${p.contact.phone}`,
      `Aircraft / platform: ${p.contact.platform}`,
      `Certification: ${p.contact.cert}`,
      `Needed by: ${p.contact.date}`,
      "",
      "LINES",
      ...p.lines.map((l, i) => `${i + 1}. ${l.pn}${l.alt ? ` (alt ${l.alt})` : ""} — qty ${l.qty} ${l.unit} — ${l.condition}${l.desc ? ` — ${l.desc}` : ""}`),
      "",
      `Notes: ${p.contact.notes || "-"}`,
    ].join("\n");
    const to = p.aog ? site.email.aog : site.email.rfq;
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(`${p.aog ? "AOG — " : ""}RFQ ${p.reference} — ${p.contact.company}`)}&body=${encodeURIComponent(body)}`;
  }

  if (state === "sent" || state === "mailto")
    return (
      <div className="rounded-3xl border border-ink/10 bg-white p-10 text-center sm:p-16">
        <CheckCircle2 className="mx-auto size-14 text-signal" strokeWidth={1.5} />
        <h2 className="font-display mt-6 text-3xl font-bold">{state === "sent" ? "RFQ received." : "Almost there."}</h2>
        <p className="mx-auto mt-3 max-w-md text-ink/65">
          {state === "sent"
            ? `Our desk will reply to you directly${aog ? " as an AOG priority" : ", usually within 24 hours"}.`
            : "Your email app should have opened with the RFQ pre-filled. Just press send."}
        </p>
        <button
          onClick={() => navigator.clipboard?.writeText(ref)}
          className="mx-auto mt-8 flex items-center gap-2 rounded-full border border-ink/15 px-5 py-2.5 font-mono text-sm hover:border-ink"
        >
          {ref} <Copy className="size-3.5" />
        </button>
        <p className="mt-2 text-xs text-ink/50">Your reference. Quote it in any follow-up.</p>
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="space-y-10">
      {/* honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <button
        type="button"
        onClick={() => setAog((a) => !a)}
        aria-pressed={aog}
        className={`flex w-full items-center gap-4 rounded-2xl border-2 p-5 text-left transition ${
          aog ? "border-aog bg-aog text-white" : "border-dashed border-ink/20 bg-white hover:border-aog/60"
        }`}
      >
        <span className={`grid size-11 shrink-0 place-items-center rounded-full ${aog ? "bg-white text-aog" : "bg-aog/10 text-aog"}`}>
          <Siren className="size-5" />
        </span>
        <span className="flex-1">
          <span className="block font-semibold">{aog ? "AOG priority ON" : "Aircraft on ground?"}</span>
          <span className={`block text-sm ${aog ? "text-white/85" : "text-ink/60"}`}>
            {aog ? "This request goes straight to the 24/7 duty desk." : "Switch on to route this to the 24/7 AOG desk."}
          </span>
        </span>
        <span className={`relative h-7 w-12 rounded-full transition ${aog ? "bg-white" : "bg-ink/15"}`}>
          <span className={`absolute top-1 size-5 rounded-full transition-all ${aog ? "left-6 bg-aog" : "left-1 bg-white"}`} />
        </span>
      </button>

      {/* Lines */}
      <fieldset>
        <legend className="font-display text-xl font-bold">Parts & products</legend>
        <p className="mt-1 text-sm text-ink/60">P/N, spec or product name all work. Paste a whole list into notes if that&apos;s easier.</p>
        <div className="mt-5 space-y-3">
          {lines.map((l, i) => (
            <div key={i} className="grid grid-cols-2 gap-3 rounded-2xl border border-ink/10 bg-white p-4 sm:grid-cols-12">
              <div className="col-span-2 sm:col-span-4">
                <label className={label} htmlFor={`pn-${i}`}>
                  P/N or product *
                </label>
                <input id={`pn-${i}`} className={field} value={l.pn} onChange={(e) => set(i, { pn: e.target.value })} placeholder="e.g. PR-1440 B-2" />
              </div>
              <div className="col-span-2 sm:col-span-3">
                <label className={label} htmlFor={`alt-${i}`}>
                  Alt P/N / spec
                </label>
                <input id={`alt-${i}`} className={field} value={l.alt} onChange={(e) => set(i, { alt: e.target.value })} placeholder="optional" />
              </div>
              <div className="sm:col-span-1">
                <label className={label} htmlFor={`qty-${i}`}>
                  Qty
                </label>
                <input id={`qty-${i}`} className={field} value={l.qty} onChange={(e) => set(i, { qty: e.target.value })} inputMode="numeric" />
              </div>
              <div className="sm:col-span-2">
                <label className={label} htmlFor={`unit-${i}`}>
                  Unit / pack
                </label>
                <input id={`unit-${i}`} className={field} value={l.unit} onChange={(e) => set(i, { unit: e.target.value })} placeholder="EA, kit…" />
              </div>
              <div className="sm:col-span-2">
                <label className={label} htmlFor={`cond-${i}`}>
                  Condition
                </label>
                <div className="flex gap-2">
                  <select id={`cond-${i}`} className={field} value={l.condition} onChange={(e) => set(i, { condition: e.target.value })}>
                    {CONDITIONS.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  {lines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}
                      className="grid w-11 shrink-0 place-items-center rounded-xl border border-ink/15 text-ink/50 hover:border-aog hover:text-aog"
                      aria-label={`Remove line ${i + 1}`}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </div>
              </div>
              {l.desc && <p className="col-span-2 font-mono text-xs text-ink/50 sm:col-span-12">{l.desc}</p>}
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setLines((ls) => [...ls, blank()])}
          className="mt-3 inline-flex items-center gap-2 rounded-full border border-dashed border-ink/25 px-5 py-2.5 text-sm font-semibold text-ink/70 hover:border-azure hover:text-ink"
        >
          <Plus className="size-4" /> Add line
        </button>
      </fieldset>

      {/* Requirements */}
      <fieldset className="grid gap-4 sm:grid-cols-3">
        <legend className="font-display mb-4 text-xl font-bold">Requirements</legend>
        <div>
          <label className={label} htmlFor="platform">
            Aircraft / platform
          </label>
          <input id="platform" name="platform" className={field} placeholder="A320-214, ATR 72-600…" />
        </div>
        <div>
          <label className={label} htmlFor="cert">
            Certification
          </label>
          <select id="cert" name="cert" className={field} defaultValue={CERTS[0]}>
            {CERTS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="date">
            Needed by
          </label>
          <input id="date" name="date" type="date" className={field} />
        </div>
      </fieldset>

      {/* Contact */}
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="font-display mb-4 text-xl font-bold">Your details</legend>
        <div>
          <label className={label} htmlFor="company">
            Company *
          </label>
          <input id="company" name="company" required className={field} autoComplete="organization" />
        </div>
        <div>
          <label className={label} htmlFor="name">
            Full name *
          </label>
          <input id="name" name="name" required className={field} autoComplete="name" />
        </div>
        <div>
          <label className={label} htmlFor="email">
            Work email *
          </label>
          <input id="email" name="email" type="email" required className={field} autoComplete="email" />
        </div>
        <div>
          <label className={label} htmlFor="phone">
            Phone / WhatsApp
          </label>
          <input id="phone" name="phone" type="tel" className={field} autoComplete="tel" />
        </div>
        <div className="sm:col-span-2">
          <label className={label} htmlFor="notes">
            Notes, trace requirements or a pasted list
          </label>
          <textarea id="notes" name="notes" rows={5} className={field} placeholder="Delivery address, Incoterms, shelf-life minimums, alternates accepted…" />
        </div>
      </fieldset>

      {error && <p className="rounded-xl bg-aog/10 px-4 py-3 text-sm text-[#b42222]">{error}</p>}

      <div className="flex flex-col gap-4 border-t border-ink/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-xs text-ink/50">
          We use your details only to answer this request. See our{" "}
          <a href="/privacy" className="underline">
            privacy notice
          </a>
          .
        </p>
        <button
          type="submit"
          disabled={state === "sending"}
          className={`inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 font-semibold transition disabled:opacity-60 ${
            aog ? "bg-aog text-white hover:bg-[#ff5c5c]" : "bg-ink text-cloud hover:bg-ink-3"
          }`}
        >
          {state === "sending" && <OrbitLoader className="size-6" plane="currentColor" ring={aog ? "#ffffff" : "#3ba7f5"} speed={1} label="Sending" />}
          {aog ? "Send AOG request" : "Submit RFQ"} →
        </button>
      </div>
    </form>
  );
}
