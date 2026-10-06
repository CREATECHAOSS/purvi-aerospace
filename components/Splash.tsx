"use client";
import { useEffect, useState } from "react";
import { OrbitLoader } from "./OrbitLoader";

const KEY = "purvi.splash.v1";

/**
 * First-visit intro. Rendered on the server so it covers the page from the first paint;
 * it fades out by itself via CSS (no JS needed). An inline script in <head> adds
 * `.no-splash` to <html> on repeat visits in the same session so it never shows twice.
 */
export function Splash() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    // Repeat visits are hidden from first paint by the <head> script; here we just mark this one as seen.
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}
    const t = setTimeout(() => setGone(true), 3200);
    return () => clearTimeout(t);
  }, []);

  if (gone) return null;
  return (
    <div id="splash" aria-hidden className="splash fixed inset-0 z-[300] grid place-items-center bg-ink">
      <div className="absolute inset-0 bg-[radial-gradient(closest-side,rgba(59,167,245,0.18),transparent)]" />
      <div className="relative flex flex-col items-center">
        <OrbitLoader className="size-56 sm:size-72" speed={1.5} />
        <p className="splash-word font-display mt-8 text-3xl font-semibold tracking-[0.06em] text-white sm:text-5xl">PURVI AEROSPACE</p>
        <p className="splash-tag mt-3 text-lg text-steel sm:text-xl">Keeping fleets flying.</p>
      </div>
    </div>
  );
}

export const splashHeadScript = `try{if(sessionStorage.getItem("${KEY}"))document.documentElement.classList.add("no-splash")}catch(e){}`;
