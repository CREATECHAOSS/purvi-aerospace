"use client";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { OrbitLoader } from "./OrbitLoader";
import type { IntroPlayerProps } from "./intro/IntroPlayer";

const KEY = "purvi.intro.v3";

type Phase = "cover" | "playing" | "portal" | "leaving" | "done";

/**
 * First-visit intro: the "From the hub" Remotion film (remotion/PurviIntro.tsx): a gold globe with
 * flights out of the UAE settles into the logo, which then flies through its orbit onto the page.
 *
 * The cover is server-rendered so it hides the page from the first paint. The Remotion runtime is
 * fetched only when the intro actually plays. Fallbacks:
 *  - repeat visit in the same session: an inline <head> script hides the cover before paint
 *  - reduced motion: hidden by CSS, never plays
 *  - no JS / slow hydration: a CSS failsafe fades the cover out after 6 s
 *  - slow network: if playback hasn't started 4 s after hydration, the cover simply fades out
 * Skip with the button or Esc.
 */
export function Splash() {
  const [phase, setPhase] = useState<Phase>("cover");
  const [live, setLive] = useState(false);
  const [Intro, setIntro] = useState<ComponentType<IntroPlayerProps> | null>(null);
  const started = useRef(false);

  const leave = useCallback(() => {
    document.documentElement.classList.add("intro-open");
    setPhase((p) => (p === "done" ? p : "leaving"));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (root.classList.contains("no-splash") || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("done");
      return;
    }
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}
    if (performance.now() > 5000) {
      // Hydrated too late: the CSS failsafe is already taking the cover away.
      setPhase("done");
      return;
    }
    setLive(true);
    root.classList.add("intro-active");
    let alive = true;
    let giveUp: ReturnType<typeof setTimeout> | undefined;
    const begin = () => {
      import("./intro/IntroPlayer")
        .then((m) => alive && setIntro(() => m.IntroPlayer))
        .catch(() => alive && leave());
      giveUp = setTimeout(() => !started.current && leave(), 4000);
    };
    // Opened in a background tab (middle-click from search): hold the intro until the tab is
    // viewed, or it would play out unseen.
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", onVisible);
      begin();
    };
    if (document.visibilityState === "visible") begin();
    else document.addEventListener("visibilitychange", onVisible);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && leave();
    window.addEventListener("keydown", onKey);
    return () => {
      alive = false;
      clearTimeout(giveUp);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("keydown", onKey);
    };
  }, [leave]);

  useEffect(() => {
    if (phase === "leaving") {
      const t = setTimeout(() => setPhase("done"), 450);
      return () => clearTimeout(t);
    }
    if (phase === "done") {
      // Let the page finish settling (see .intro-open in globals.css), then drop the intro classes.
      const t = setTimeout(() => document.documentElement.classList.remove("intro-active", "intro-open"), 1200);
      return () => clearTimeout(t);
    }
  }, [phase]);

  if (phase === "done") return null;
  return (
    <div
      id="splash"
      className={`intro-cover fixed inset-0 z-[300] ${live ? "is-live" : ""} ${phase === "portal" ? "is-portal" : ""} ${
        phase === "leaving" ? "is-leaving" : ""
      }`}
    >
      {phase === "cover" && (
        <div className="intro-loader absolute inset-0 grid place-items-center">
          <OrbitLoader className="size-24" speed={1.5} />
        </div>
      )}
      {Intro && (
        <div className="absolute inset-0" aria-hidden>
          <Intro
            onStart={() => {
              started.current = true;
              setPhase((p) => (p === "cover" ? "playing" : p));
            }}
            onPortal={() => {
              document.documentElement.classList.add("intro-open");
              setPhase((p) => (p === "playing" ? "portal" : p));
            }}
            onEnd={() => {
              document.documentElement.classList.add("intro-open");
              setPhase("done");
            }}
          />
        </div>
      )}
      <button
        type="button"
        onClick={leave}
        className="intro-skip absolute right-4 rounded-full border border-line-2 bg-white/85 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-steel backdrop-blur transition hover:border-ink/30 hover:text-ink sm:right-6"
      >
        Skip intro
      </button>
    </div>
  );
}

export const splashHeadScript = `try{if(sessionStorage.getItem("${KEY}"))document.documentElement.classList.add("no-splash")}catch(e){}`;
