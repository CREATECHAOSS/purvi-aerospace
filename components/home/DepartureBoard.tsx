"use client";
import { useEffect, useRef, useState } from "react";

const CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-·%";

function Flap({ text, width }: { text: string; width: number }) {
  const target = text.toUpperCase().padEnd(width).slice(0, width);
  const [shown, setShown] = useState(target);
  const prev = useRef(target);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(target);
      return;
    }
    const from = prev.current;
    prev.current = target;
    let step = 0;
    const id = setInterval(() => {
      step++;
      let done = true;
      const next = target
        .split("")
        .map((ch, i) => {
          const settleAt = 4 + i * 1.2;
          if (step >= settleAt || from[i] === ch) return ch;
          done = false;
          return CHARS[(CHARS.indexOf(from[i] ?? " ") + step * 3 + i) % CHARS.length];
        })
        .join("");
      setShown(next);
      if (done) clearInterval(id);
    }, 45);
    return () => clearInterval(id);
  }, [target]);

  return (
    <span className="inline-flex">
      {shown.split("").map((c, i) => (
        <span key={i} className="flap mx-[1px] rounded-[2px] bg-white/[0.04] py-0.5">
          {c === " " ? " " : c}
        </span>
      ))}
    </span>
  );
}

const ROWS = [
  ["26-0917", "AEROSHELL 500", "MIL-PRF-23699", "LHR", "DISPATCHED", "ok"],
  ["26-0922", "PR-1440 B-2", "AMS-S-8802", "SIN", "COLD CHAIN", "cold"],
  ["26-0931", "SKYDROL LD-4", "AS1241 IV", "NBO", "PACKED", "ok"],
  ["26-0934", "MOBIL JET II", "MIL-PRF-23699", "BOM", "SHELF 92%", "ok"],
  ["26-0940", "ALODINE 1201", "MIL-DTL-5541", "IST", "DG DOCS OK", "ok"],
  ["26-0948", "GREASE 33", "MIL-PRF-23827", "JNB", "AOG PRIORITY", "aog"],
  ["26-0951", "IPA 99", "TT-I-735", "CAI", "AT GATE", "ok"],
  ["26-0957", "EA 9394", "SEE TDS", "HKG", "COLD CHAIN", "cold"],
] as const;

export function DepartureBoard() {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setOffset((o) => (o + 1) % ROWS.length), 3200);
    return () => clearInterval(id);
  }, []);
  const visible = Array.from({ length: 4 }, (_, i) => ROWS[(offset + i) % ROWS.length]);

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#070d18] shadow-2xl shadow-black/40">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
        <p className="eyebrow flex items-center gap-2 text-amber">
          <span className="size-1.5 animate-blink rounded-full bg-amber" /> Outbound lots
        </p>
        <p className="eyebrow text-steel-2">Illustrative</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] font-mono text-[13px] text-amber">
          <thead>
            <tr className="text-left text-[10px] tracking-[0.2em] text-steel-2">
              <th className="px-4 pb-1 pt-3 font-normal">LOT</th>
              <th className="px-2 pb-1 pt-3 font-normal">PRODUCT</th>
              <th className="px-2 pb-1 pt-3 font-normal">SPEC</th>
              <th className="px-2 pb-1 pt-3 font-normal">DEST</th>
              <th className="px-4 pb-1 pt-3 font-normal">STATUS</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r, i) => (
              <tr key={i} className="border-t border-white/[0.04]">
                <td className="px-4 py-2 text-steel"><Flap text={r[0]} width={7} /></td>
                <td className="px-2 py-2 text-paper"><Flap text={r[1]} width={13} /></td>
                <td className="px-2 py-2"><Flap text={r[2]} width={13} /></td>
                <td className="px-2 py-2 text-paper"><Flap text={r[3]} width={3} /></td>
                <td className={`px-4 py-2 ${r[5] === "aog" ? "text-aog" : r[5] === "cold" ? "text-sky-300" : "text-signal"}`}>
                  <Flap text={r[4]} width={12} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
