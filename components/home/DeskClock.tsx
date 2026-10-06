"use client";
import { useEffect, useState } from "react";

function fmt(tz: string, d: Date) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(d);
}

export function DeskClock({ className = "" }: { className?: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className={`flex gap-6 font-mono ${className}`}>
      {[
        ["UAE · GST", "Asia/Dubai"],
        ["UTC · ZULU", "UTC"],
      ].map(([label, tz]) => (
        <div key={tz}>
          <p className="text-[10px] tracking-[0.2em] opacity-60">{label}</p>
          <p className="text-2xl tabular-nums" suppressHydrationWarning>
            {now ? fmt(tz, now) : "--:--:--"}
          </p>
        </div>
      ))}
    </div>
  );
}
