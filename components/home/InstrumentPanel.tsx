"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Round so server and client render identical SVG attributes. */
const f = (n: number) => Math.round(n * 1000) / 1000;

/** Shared bezel for every instrument. */
function Bezel({ children, label, value }: { children: ReactNode; label: string; value: string }) {
  return (
    <figure className="flex flex-col items-center">
      <div className="relative aspect-square w-full max-w-[15rem] rounded-full bg-gradient-to-b from-[#d2a84a] via-[#9c6f1a] to-[#7a5410] p-[6%] shadow-[inset_0_2px_0_rgba(255,255,255,.12),0_20px_40px_-20px_rgba(4,22,90,.45)]">
        <div className="relative size-full overflow-hidden rounded-full bg-ink-3 shadow-[inset_0_0_30px_rgba(0,0,0,.8)]">
          {children}
          <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(ellipse_at_30%_20%,rgba(255,255,255,.14),transparent_45%)]" />
        </div>
        {[45, 135, 225, 315].map((a) => (
          <span
            key={a}
            className="absolute size-[5%] rounded-full bg-[#0a0e46] shadow-[inset_0_1px_1px_rgba(255,255,255,.3)]"
            style={{ left: `${f(50 + 46 * Math.cos((a * Math.PI) / 180) - 2.5)}%`, top: `${f(50 + 46 * Math.sin((a * Math.PI) / 180) - 2.5)}%` }}
          />
        ))}
      </div>
      <figcaption className="mt-5 text-center">
        <p className="font-display text-3xl font-semibold text-white">{value}</p>
        <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-[#9da6cc]">{label}</p>
      </figcaption>
    </figure>
  );
}

/** A dial with ticks 0..max over a 270° sweep and a needle that swings to `value` when `on`. */
function Dial({ max, value, on, ticks, unit, labels }: { max: number; value: number; on: boolean; ticks: number; unit: string; labels: number[] }) {
  const angle = (v: number) => -135 + (v / max) * 270;
  return (
    <svg viewBox="0 0 100 100" className="size-full">
      <path d="M 18.2 81.8 A 45 45 0 1 1 81.8 81.8" fill="none" stroke="#3b92f5" strokeOpacity=".18" strokeWidth="2" transform="scale(.94) translate(3.2 3.2)" />
      {Array.from({ length: ticks + 1 }, (_, i) => {
        const a = ((angle((i / ticks) * max) - 90) * Math.PI) / 180;
        const major = i % (ticks / (labels.length - 1)) === 0;
        const r1 = major ? 34 : 37;
        return (
          <line
            key={i}
            x1={f(50 + r1 * Math.cos(a))}
            y1={f(50 + r1 * Math.sin(a))}
            x2={f(50 + 41 * Math.cos(a))}
            y2={f(50 + 41 * Math.sin(a))}
            stroke="#e8f1fb"
            strokeOpacity={major ? 0.9 : 0.4}
            strokeWidth={major ? 1.4 : 0.7}
          />
        );
      })}
      {labels.map((l) => {
        const a = ((angle(l) - 90) * Math.PI) / 180;
        return (
          <text key={l} x={f(50 + 26 * Math.cos(a))} y={f(50 + 26 * Math.sin(a) + 2.4)} textAnchor="middle" fontSize="7" fill="#cfe2f7" className="font-mono">
            {l}
          </text>
        );
      })}
      <text x="50" y="70" textAnchor="middle" fontSize="5.5" fill="#6cadf8" className="font-mono" letterSpacing=".5">
        {unit}
      </text>
      <g style={{ transform: `rotate(${on ? angle(value) : -135}deg)`, transformOrigin: "50px 50px", transition: "transform 2.2s cubic-bezier(.34,1.56,.64,1)" }}>
        <path d="M49 54 L50 13 L51 54 Z" fill="#ffffff" />
        <path d="M49.3 54 L50 60 L50.7 54 Z" fill="#9da6cc" />
      </g>
      <circle cx="50" cy="50" r="4" fill="#0a0e46" stroke="#3b92f5" strokeWidth="1" />
    </svg>
  );
}

function Attitude({ on }: { on: boolean }) {
  const [att, setAtt] = useState({ roll: 0, pitch: 0 });
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let target = { roll: 0, pitch: 0 };
    let cur = { roll: 0, pitch: 0 };
    const onMove = (e: PointerEvent) => {
      target = { roll: ((e.clientX / window.innerWidth) * 2 - 1) * -22, pitch: ((e.clientY / window.innerHeight) * 2 - 1) * 9 };
    };
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      // gentle turbulence + mouse
      const tr = target.roll + Math.sin(t / 900) * 2;
      const tp = target.pitch + Math.sin(t / 1300) * 1.2;
      cur = { roll: cur.roll + (tr - cur.roll) * 0.06, pitch: cur.pitch + (tp - cur.pitch) * 0.06 };
      setAtt({ ...cur });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <svg viewBox="0 0 100 100" className="size-full">
      <defs>
        <clipPath id="att-clip">
          <circle cx="50" cy="50" r="47" />
        </clipPath>
      </defs>
      <g clipPath="url(#att-clip)">
        <g transform={`rotate(${att.roll} 50 50) translate(0 ${on ? att.pitch : 30})`} style={{ transition: on ? undefined : "transform 1s" }}>
          <rect x="-50" y="-100" width="200" height="150" fill="#2f80dc" />
          <rect x="-50" y="50" width="200" height="150" fill="#5a3b22" />
          <line x1="-50" y1="50" x2="150" y2="50" stroke="#fff" strokeWidth="1" />
          {[-20, -10, 10, 20].map((p) => (
            <g key={p}>
              <line x1={p % 20 === 0 ? 38 : 43} y1={f(50 + p * 1.1)} x2={p % 20 === 0 ? 62 : 57} y2={f(50 + p * 1.1)} stroke="#fff" strokeWidth=".8" />
              {p % 20 === 0 && (
                <text x="65" y={f(50 + p * 1.1 + 2)} fontSize="5" fill="#fff" className="font-mono">
                  {Math.abs(p / 2)}
                </text>
              )}
            </g>
          ))}
        </g>
      </g>
      {/* bank scale */}
      {[-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60].map((a) => {
        const r = ((a - 90) * Math.PI) / 180;
        return <line key={a} x1={f(50 + 40 * Math.cos(r))} y1={f(50 + 40 * Math.sin(r))} x2={f(50 + (a % 30 === 0 ? 46 : 44) * Math.cos(r))} y2={f(50 + (a % 30 === 0 ? 46 : 44) * Math.sin(r))} stroke="#fff" strokeWidth="1" />;
      })}
      {/* fixed aircraft symbol */}
      <path d="M24 50 H40 L43 54 M76 50 H60 L57 54" fill="none" stroke="#D2A84A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="50" cy="50" r="1.8" fill="#D2A84A" />
    </svg>
  );
}

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  // UAE time (UTC+4, no DST)
  const t = now ? new Date(now.getTime() + 4 * 3600_000) : null;
  const h = t ? t.getUTCHours() % 12 : 0, m = t ? t.getUTCMinutes() : 0, s = t ? t.getUTCSeconds() : 0;
  return (
    <svg viewBox="0 0 100 100" className="size-full">
      {Array.from({ length: 60 }, (_, i) => {
        const a = ((i * 6 - 90) * Math.PI) / 180;
        const major = i % 5 === 0;
        return <line key={i} x1={f(50 + (major ? 36 : 39) * Math.cos(a))} y1={f(50 + (major ? 36 : 39) * Math.sin(a))} x2={f(50 + 42 * Math.cos(a))} y2={f(50 + 42 * Math.sin(a))} stroke="#e8f1fb" strokeOpacity={major ? 0.9 : 0.35} strokeWidth={major ? 1.4 : 0.6} />;
      })}
      <text x="50" y="34" textAnchor="middle" fontSize="5.5" fill="#6cadf8" className="font-mono">GST</text>
      <text x="50" y="72" textAnchor="middle" fontSize="6" fill="#ff6b6b" className="font-mono" fontWeight="700">AOG 24/7</text>
      <line x1="50" y1="50" x2="50" y2="28" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" transform={`rotate(${h * 30 + m / 2} 50 50)`} />
      <line x1="50" y1="50" x2="50" y2="17" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" transform={`rotate(${m * 6 + s / 10} 50 50)`} />
      <line x1="50" y1="56" x2="50" y2="14" stroke="#3b92f5" strokeWidth=".8" transform={`rotate(${s * 6} 50 50)`} />
      <circle cx="50" cy="50" r="2.6" fill="#3b92f5" />
    </svg>
  );
}

export function InstrumentPanel({ specs }: { specs: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setOn(true), { threshold: 0.35 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-b from-ink-2 to-ink-3 px-6 py-12 shadow-2xl shadow-ink/25 sm:px-12">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
      <p className="mb-10 text-center font-mono text-[11px] uppercase tracking-[0.3em] text-[#9da6cc]">Primary flight display · Purvi Aerospace LLC</p>
      <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
        <Bezel value="< 24 h" label="Quote turnaround target">
          <Dial max={48} value={22} on={on} ticks={24} unit="HOURS" labels={[0, 12, 24, 36, 48]} />
        </Bezel>
        <Bezel value="100%" label="Lots batch-traced">
          <Attitude on={on} />
        </Bezel>
        <Bezel value="24/7" label="AOG desk monitoring">
          <Clock />
        </Bezel>
        <Bezel value={`${specs}+`} label="Specs supplied against">
          <Dial max={40} value={specs} on={on} ticks={20} unit="SPECS" labels={[0, 10, 20, 30, 40]} />
        </Bezel>
      </div>
    </div>
  );
}
