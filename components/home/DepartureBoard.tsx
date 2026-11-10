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
    <div className="overflow-hidden rounded-xl border border-white/10 bg-ink-3 shadow-2xl shadow-ink/25">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
        <p className="eyebrow flex items-center gap-2 text-gold-2">
          <span className="size-1.5 animate-blink rounded-full bg-gold-2" /> Outbound lots
        </p>
        <p className="eyebrow text-[#9da6cc]">Illustrative</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full font-mono text-[11.5px] text-gold-2 sm:min-w-[640px] sm:text-[13px]">
          <thead>
            <tr className="text-left text-[10px] tracking-[0.2em] text-[#9da6cc]">
              <th className="hidden px-4 pb-1 pt-3 font-normal sm:table-cell">LOT</th>
              <th className="py-1 pl-3 pr-1 pt-3 font-normal sm:px-2">PRODUCT</th>
              <th className="hidden px-2 pb-1 pt-3 font-normal sm:table-cell">SPEC</th>
              <th className="px-1 pb-1 pt-3 font-normal sm:px-2">DEST</th>
              <th className="pb-1 pl-1 pr-3 pt-3 font-normal sm:px-4">STATUS</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r, i) => (
              <tr key={i} className="border-t border-white/[0.04]">
                <td className="hidden px-4 py-2 text-[#c3cbe6] sm:table-cell"><Flap text={r[0]} width={7} /></td>
                <td className="py-2 pl-3 pr-1 text-[#f5f8fc] sm:px-2"><Flap text={r[1]} width={13} /></td>
                <td className="hidden px-2 py-2 sm:table-cell"><Flap text={r[2]} width={13} /></td>
                <td className="px-1 py-2 text-[#f5f8fc] sm:px-2"><Flap text={r[3]} width={3} /></td>
                <td className={`py-2 pl-1 pr-3 sm:px-4 ${r[5] === "aog" ? "text-aog" : r[5] === "cold" ? "text-[#8fc3ff]" : "text-signal"}`}>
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
