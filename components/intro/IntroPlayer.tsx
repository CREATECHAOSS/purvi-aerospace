"use client";
import { Player, type PlayerRef } from "@remotion/player";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PurviIntro, T, introFrames } from "@/remotion/PurviIntro";

export type IntroPlayerProps = {
  /** First frame actually advanced: the intro is playing. */
  onStart: () => void;
  /** The camera starts flying through the ring: the page is about to show. */
  onPortal: () => void;
  onEnd: () => void;
};

const PROPS = { variant: "web" } as const;

/**
 * Plays the Remotion intro at the container's exact pixel size, so the composition lays itself
 * out for this viewport (portrait phone, tablet, desktop) and renders at scale 1.
 * Loaded on demand by <Splash>, so the Remotion runtime never ships to repeat visitors.
 */
export function IntroPlayer({ onStart, onPortal, onEnd }: IntroPlayerProps) {
  const box = useRef<HTMLDivElement>(null);
  const player = useRef<PlayerRef>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const cb = useRef({ onStart, onPortal, onEnd });
  cb.current = { onStart, onPortal, onEnd };

  useLayoutEffect(() => {
    const el = box.current!;
    const measure = () => {
      const w = Math.max(1, Math.round(el.clientWidth));
      const h = Math.max(1, Math.round(el.clientHeight));
      setSize((s) => (s && s.w === w && s.h === h ? s : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const mounted = size !== null;
  useEffect(() => {
    const p = player.current;
    if (!p) return;
    const portalAt = Math.round(T.portal * T.fps);
    let started = false;
    let portaled = false;
    const onFrame = ({ detail }: { detail: { frame: number } }) => {
      if (!started) {
        started = true;
        cb.current.onStart();
      }
      if (!portaled && detail.frame >= portalAt) {
        portaled = true;
        cb.current.onPortal();
      }
    };
    const onEnded = () => cb.current.onEnd();
    p.addEventListener("frameupdate", onFrame);
    p.addEventListener("ended", onEnded);
    p.addEventListener("error", onEnded);
    return () => {
      p.removeEventListener("frameupdate", onFrame);
      p.removeEventListener("ended", onEnded);
      p.removeEventListener("error", onEnded);
    };
  }, [mounted]);

  return (
    <div ref={box} className="absolute inset-0">
      {size && (
        <Player
          ref={player}
          component={PurviIntro}
          inputProps={PROPS}
          durationInFrames={introFrames("web")}
          fps={T.fps}
          compositionWidth={size.w}
          compositionHeight={size.h}
          style={{ width: "100%", height: "100%" }}
          autoPlay
          controls={false}
          loop={false}
          clickToPlay={false}
          doubleClickToFullscreen={false}
          spaceKeyToPlayOrPause={false}
          allowFullscreen={false}
          moveToBeginningWhenEnded={false}
          errorFallback={() => null}
          acknowledgeRemotionLicense
        />
      )}
    </div>
  );
}
