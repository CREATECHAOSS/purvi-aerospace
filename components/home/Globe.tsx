"use client";
import { useEffect, useRef } from "react";
import landDots from "@/lib/land-dots.json";

const D = Math.PI / 180;
const HUB = { code: "DXB", lat: 25.25, lon: 55.36 };
const DESTS = [
  { code: "LHR", lat: 51.47, lon: -0.45 },
  { code: "FRA", lat: 50.03, lon: 8.56 },
  { code: "MAD", lat: 40.47, lon: -3.56 },
  { code: "IST", lat: 41.26, lon: 28.74 },
  { code: "CAI", lat: 30.12, lon: 31.41 },
  { code: "LOS", lat: 6.58, lon: 3.32 },
  { code: "NBO", lat: -1.32, lon: 36.93 },
  { code: "JNB", lat: -26.14, lon: 28.24 },
  { code: "RUH", lat: 24.96, lon: 46.7 },
  { code: "ALA", lat: 43.35, lon: 77.04 },
  { code: "DEL", lat: 28.56, lon: 77.1 },
  { code: "BOM", lat: 19.09, lon: 72.87 },
  { code: "CMB", lat: 7.18, lon: 79.88 },
  { code: "SIN", lat: 1.36, lon: 103.99 },
  { code: "CGK", lat: -6.13, lon: 106.66 },
  { code: "HKG", lat: 22.31, lon: 113.92 },
  { code: "PER", lat: -31.94, lon: 115.97 },
];

type V3 = [number, number, number];
const toV = (lat: number, lon: number): V3 => [Math.cos(lat * D) * Math.cos(lon * D), Math.cos(lat * D) * Math.sin(lon * D), Math.sin(lat * D)];

function arcPoints(a: { lat: number; lon: number }, b: { lat: number; lon: number }, n = 72) {
  const va = toV(a.lat, a.lon), vb = toV(b.lat, b.lon);
  const dot = Math.min(1, Math.max(-1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
  const om = Math.acos(dot);
  const lift = 0.08 + om * 0.16;
  const pts: { lat: number; lon: number; r: number }[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const s1 = Math.sin((1 - t) * om) / Math.sin(om), s2 = Math.sin(t * om) / Math.sin(om);
    const v = [va[0] * s1 + vb[0] * s2, va[1] * s1 + vb[1] * s2, va[2] * s1 + vb[2] * s2];
    pts.push({ lat: Math.asin(v[2]) / D, lon: Math.atan2(v[1], v[0]) / D, r: 1 + Math.sin(Math.PI * t) * lift });
  }
  return pts;
}

export function Globe({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const arcs = DESTS.map((d, i) => ({ d, pts: arcPoints(HUB, d), offset: (i * 0.137) % 1, speed: 0.1 + ((i * 37) % 10) / 100 }));
    const dots = landDots as number[];

    let W = 0, H = 0, dpr = 1, raf = 0, visible = true;
    let lon0 = HUB.lon, tilt = 18, dragLon = 0, dragTilt = 0, vel = 0, dragging = false, lastX = 0, lastY = 0;
    const start = performance.now();

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    const project = (lat: number, lon: number, r: number, R: number, cx: number, cy: number, l0: number, ph: number) => {
      const la = lat * D, dl = (lon - l0) * D, p = ph * D;
      const x = Math.cos(la) * Math.sin(dl);
      const y = Math.cos(p) * Math.sin(la) - Math.sin(p) * Math.cos(la) * Math.cos(dl);
      const z = Math.sin(p) * Math.sin(la) + Math.cos(p) * Math.cos(la) * Math.cos(dl);
      const sx = x * r, sy = y * r;
      const vis = z >= 0 || sx * sx + sy * sy > 1;
      return { x: cx + sx * R, y: cy - sy * R, z, vis };
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const t = (now - start) / 1000;
      if (!dragging) {
        dragLon += vel; vel *= 0.94;
        dragTilt *= 0.97;
      }
      const l0 = lon0 + (reduce ? 0 : Math.sin(t * 0.06) * 48) - 8 + dragLon;
      const ph = tilt + dragTilt;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const R = Math.min(W, H) * 0.44, cx = W / 2, cy = H / 2;

      // atmosphere
      const glow = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.25);
      glow.addColorStop(0, "rgba(59,167,245,0.10)");
      glow.addColorStop(1, "rgba(59,167,245,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.25, 0, Math.PI * 2); ctx.fill();
      // sphere body
      const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      body.addColorStop(0, "#1b2d4a");
      body.addColorStop(1, "#0b1424");
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(142,160,184,0.18)"; ctx.lineWidth = 1; ctx.stroke();

      // graticule
      ctx.strokeStyle = "rgba(142,160,184,0.07)";
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath(); let pen = false;
        for (let lon = -180; lon <= 180; lon += 4) {
          const p = project(lat, lon, 1, R, cx, cy, l0, ph);
          if (p.z > 0) { if (pen) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); pen = true; } else pen = false;
        }
        ctx.stroke();
      }

      // land dots
      for (let i = 0; i < dots.length; i += 2) {
        const p = project(dots[i], dots[i + 1], 1, R, cx, cy, l0, ph);
        if (p.z <= 0) continue;
        ctx.fillStyle = `rgba(200,212,228,${0.16 + p.z * 0.7})`;
        const s = 1 + p.z * 1.5;
        ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      }

      // arcs
      ctx.lineCap = "round";
      for (const a of arcs) {
        const proj = a.pts.map((q) => project(q.lat, q.lon, q.r, R, cx, cy, l0, ph));
        ctx.lineWidth = 1;
        ctx.strokeStyle = "rgba(59,167,245,0.28)";
        ctx.beginPath(); let pen = false;
        for (const p of proj) { if (p.vis) { if (pen) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); pen = true; } else pen = false; }
        ctx.stroke();
        // travelling comet
        const head = ((reduce ? 0.6 : t * a.speed) + a.offset) % 1;
        const hi = Math.floor(head * (proj.length - 1));
        const tail = 14;
        for (let k = 0; k < tail; k++) {
          const i0 = hi - k, i1 = hi - k - 1;
          if (i1 < 0) break;
          const p0 = proj[i0], p1 = proj[i1];
          if (!p0.vis || !p1.vis) continue;
          ctx.strokeStyle = `rgba(140,206,255,${1 - k / tail})`;
          ctx.lineWidth = 2.2 - (k / tail) * 1.6;
          ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p0.x, p0.y); ctx.stroke();
        }
        // destination
        const dp = project(a.d.lat, a.d.lon, 1, R, cx, cy, l0, ph);
        if (dp.z > 0.05) {
          ctx.fillStyle = `rgba(245,242,236,${0.4 + dp.z * 0.6})`;
          ctx.beginPath(); ctx.arc(dp.x, dp.y, 2.2, 0, Math.PI * 2); ctx.fill();
          if (dp.z > 0.35) {
            ctx.font = "500 10px ui-monospace, monospace";
            ctx.fillStyle = `rgba(142,160,184,${dp.z})`;
            ctx.fillText(a.d.code, dp.x + 6, dp.y + 3.5);
          }
        }
      }

      // hub
      const h = project(HUB.lat, HUB.lon, 1, R, cx, cy, l0, ph);
      if (h.z > 0) {
        const pulse = (t * 0.7) % 1;
        ctx.strokeStyle = `rgba(59,167,245,${1 - pulse})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(h.x, h.y, 4 + pulse * 22, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#3ba7f5";
        ctx.beginPath(); ctx.arc(h.x, h.y, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(h.x, h.y, 1.6, 0, Math.PI * 2); ctx.fill();
        ctx.font = "600 11px ui-monospace, monospace";
        ctx.fillStyle = "#f5f8fc";
        ctx.fillText("UAE HUB", h.x + 10, h.y - 8);
      }
    };
    raf = requestAnimationFrame(frame);

    const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      vel = -dx * 0.25; dragLon += vel;
      dragTilt = Math.max(-30, Math.min(40, dragTilt + dy * 0.2));
    };
    const up = () => (dragging = false);
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className={`cursor-grab touch-pan-y active:cursor-grabbing ${className}`}
      aria-label="Animated globe showing shipping lanes from the Purvi Aerospace UAE hub to operators across Europe, Africa and Asia"
      role="img"
    />
  );
}
