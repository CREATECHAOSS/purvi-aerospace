"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type RfqLine = {
  id: string;
  slug?: string;
  name: string;
  pn: string;
  qty: number;
  unit: string;
  spec?: string;
};

type Ctx = {
  lines: RfqLine[];
  count: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (line: Omit<RfqLine, "id" | "qty"> & { qty?: number }) => void;
  update: (id: string, patch: Partial<RfqLine>) => void;
  remove: (id: string) => void;
  clear: () => void;
  has: (slug: string) => boolean;
  toast: string | null;
};

const RfqContext = createContext<Ctx | null>(null);
const KEY = "purvi.rfq.v1";
const uid = () => Math.random().toString(36).slice(2, 10);

export function RfqProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<RfqLine[]>([]);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setLines(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {}
  }, [lines, loaded]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const add: Ctx["add"] = useCallback((line) => {
    setLines((prev) => {
      const existing = line.slug ? prev.find((l) => l.slug === line.slug) : undefined;
      if (existing) return prev.map((l) => (l === existing ? { ...l, qty: l.qty + (line.qty ?? 1) } : l));
      return [...prev, { ...line, id: uid(), qty: line.qty ?? 1 }];
    });
    setToast(`${line.name} added to your RFQ`);
  }, []);

  const update: Ctx["update"] = useCallback(
    (id, patch) => setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l))),
    [],
  );
  const remove: Ctx["remove"] = useCallback((id) => setLines((prev) => prev.filter((l) => l.id !== id)), []);
  const clear = useCallback(() => setLines([]), []);
  const has = useCallback((slug: string) => lines.some((l) => l.slug === slug), [lines]);

  const value = useMemo(
    () => ({ lines, count: lines.length, open, setOpen, add, update, remove, clear, has, toast }),
    [lines, open, add, update, remove, clear, has, toast],
  );
  return <RfqContext.Provider value={value}>{children}</RfqContext.Provider>;
}

export function useRfq() {
  const ctx = useContext(RfqContext);
  if (!ctx) throw new Error("useRfq must be used within RfqProvider");
  return ctx;
}
