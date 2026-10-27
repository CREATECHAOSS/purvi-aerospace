"use client";
import { useEffect, useRef } from "react";
import landDots from "@/lib/land-dots.json";

const D = Math.PI / 180;
type City = { code: string; lat: number; lon: number };

const C: Record<string, City> = Object.fromEntries(
  (
    [
      ["DXB", 25.25, 55.36],
      // Europe
      ["LHR", 51.47, -0.45], ["CDG", 49.01, 2.55], ["FRA", 50.03, 8.56], ["MAD", 40.47, -3.56], ["IST", 41.26, 28.74], ["SVO", 55.97, 37.41],
      // Africa
      ["CAI", 30.12, 31.41], ["LOS", 6.58, 3.32], ["NBO", -1.32, 36.93], ["JNB", -26.14, 28.24], ["ADD", 8.98, 38.8],
      // Middle East & Asia
      ["RUH", 24.96, 46.7], ["ALA", 43.35, 77.04], ["DEL", 28.56, 77.1], ["BOM", 19.09, 72.87], ["CMB", 7.18, 79.88], ["SIN", 1.36, 103.99],
      ["CGK", -6.13, 106.66], ["HKG", 22.31, 113.92], ["PEK", 40.08, 116.58], ["ICN", 37.46, 126.44], ["NRT", 35.77, 140.39],
      // Oceania
      ["SYD", -33.94, 151.18], ["PER", -31.94, 115.97], ["AKL", -37.01, 174.79],
      // North America
      ["JFK", 40.64, -73.78], ["ORD", 41.98, -87.9], ["LAX", 33.94, -118.41], ["YYZ", 43.68, -79.63], ["MIA", 25.8, -80.29], ["MEX", 19.44, -99.07],
      // South America
      ["GRU", -23.43, -46.47], ["EZE", -34.82, -58.54], ["BOG", 4.7, -74.15], ["SCL", -33.39, -70.79], ["LIM", -12.02, -77.11],
    ] as const
  ).map(([code, lat, lon]) => [code, { code, lat, lon }]),
);

// Routes out of the UAE hub, plus city-to-city lanes that make the network read as global.
const SPOKES = [
  "LHR", "CDG", "FRA", "MAD", "IST", "SVO", "CAI", "LOS", "NBO", "JNB", "ADD", "RUH", "ALA", "DEL", "BOM", "CMB",
  "SIN", "CGK", "HKG", "PEK", "ICN", "NRT", "SYD", "PER", "AKL", "JFK", "ORD", "LAX", "YYZ", "MIA", "GRU", "EZE", "BOG",
];
const LINKS: [string, string][] = [
  ["LHR", "JFK"], ["CDG", "YYZ"], ["FRA", "ORD"], ["MAD", "MEX"], ["MAD", "GRU"], ["JFK", "GRU"], ["MIA", "BOG"], ["BOG", "LIM"],
  ["LIM", "SCL"], ["EZE", "SCL"], ["GRU", "EZE"], ["LAX", "NRT"], ["LAX", "MEX"], ["ORD", "LAX"], ["JFK", "MIA"], ["YYZ", "LHR"],
  ["SIN", "SYD"], ["HKG", "SYD"], ["SYD", "AKL"], ["SIN", "HKG"], ["ICN", "LAX"], ["NRT", "SIN"], ["PEK", "SVO"], ["JNB", "GRU"],
  ["LOS", "LHR"], ["NBO", "JNB"], ["CAI", "IST"], ["DEL", "SIN"], ["PER", "SIN"], ["ADD", "FRA"],
];

type Pt = { lat: number; lon: number; r: number };
type Route = { a: City; b: City; pts: Pt[]; hub: boolean; len: number };
type Flight = { route: Route; start: number; dur: number; landed: boolean };
type Ripple = { city: City; start: number };

const toV = (c: { lat: number; lon: number }) =>
  [Math.cos(c.lat * D) * Math.cos(c.lon * D), Math.cos(c.lat * D) * Math.sin(c.lon * D), Math.sin(c.lat * D)] as const;

function buildRoute(a: City, b: City, hub: boolean): Route {
  const va = toV(a), vb = toV(b);
  const om = Math.acos(Math.min(1, Math.max(-1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2])));
  const lift = Math.min(0.3, 0.05 + om * 0.13);
  const n = Math.max(40, Math.round(om * 90));
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const s1 = Math.sin((1 - t) * om) / Math.sin(om), s2 = Math.sin(t * om) / Math.sin(om);
    const x = va[0] * s1 + vb[0] * s2, y = va[1] * s1 + vb[1] * s2, z = va[2] * s1 + vb[2] * s2;
    pts.push({ lat: Math.asin(z) / D, lon: Math.atan2(y, x) / D, r: 1 + Math.sin(Math.PI * t) * lift });
  }
  return { a, b, pts, hub, len: om };
}

/** Sub-solar point (where the sun is overhead) for a given time. */
function sunVector(d: Date) {
  const start = Date.UTC(d.getUTCFullYear(), 0, 0);
  const n = (d.getTime() - start) / 86400000;
  const decl = -23.44 * Math.cos(((2 * Math.PI) / 365) * (n + 10));
  const hours = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
  const lon = -15 * (hours - 12);
  return { lat: decl, lon, v: toV({ lat: decl, lon }) };
}
const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function Globe({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dots = landDots as number[];
    const dotV = new Float32Array((dots.length / 2) * 3);
    const lit = new Uint8Array(dots.length / 2); // which dots glow as city lights at night
    for (let i = 0, j = 0; i < dots.length; i += 2, j++) {
      const v = toV({ lat: dots[i], lon: dots[i + 1] });
      dotV[j * 3] = v[0]; dotV[j * 3 + 1] = v[1]; dotV[j * 3 + 2] = v[2];
      lit[j] = Math.abs(Math.sin(dots[i] * 12.9898 + dots[i + 1] * 78.233) * 43758.5453) % 1 < 0.38 ? 1 : 0;
    }
    let sun = sunVector(new Date()), sunAt = 0;
    const routes: Route[] = [
      ...SPOKES.map((c) => buildRoute(C.DXB, C[c], true)),
      ...LINKS.map(([a, b]) => buildRoute(C[a], C[b], false)),
    ];

    let W = 0, H = 0, dpr = 1, raf = 0, visible = true, last = performance.now();
    let rot = 0; // auto-rotation in degrees
    let dragLon = 0, dragTilt = 0, vel = 0, dragging = false, lastX = 0, lastY = 0;
    const flights: Flight[] = [];
    const ripples: Ripple[] = [];
    const MAX_FLIGHTS = 16;
    let nextSpawn = 0, spawnCount = 0;

    const spawn = (now: number) => {
      // Alternate hub departures with city-to-city lanes.
      const wantHub = spawnCount++ % 2 === 0;
      const pool = routes.filter((r) => r.hub === wantHub && !flights.some((f) => f.route === r));
      const route = pool[Math.floor(Math.random() * pool.length)];
      if (route) flights.push({ route, start: now, dur: 1600 + route.len * 1700, landed: false });
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    // View state, updated once per frame
    let sinP = 0, cosP = 1, l0 = 0, R = 1, cx = 0, cy = 0;
    const project = (lat: number, lon: number, r: number) => {
      const la = lat * D, dl = (lon - l0) * D;
      const cl = Math.cos(la), sl = Math.sin(la), cd = Math.cos(dl);
      const x = cl * Math.sin(dl);
      const y = cosP * sl - sinP * cl * cd;
      const z = sinP * sl + cosP * cl * cd;
      const sx = x * r, sy = y * r;
      return { x: cx + sx * R, y: cy - sy * R, z, vis: z >= 0 || sx * sx + sy * sy > 1 };
    };

    // Smooth position at fractional t along a route (interpolated between samples)
    const at = (pts: Pt[], t: number) => {
      const f = Math.min(Math.max(t, 0), 1) * (pts.length - 1);
      const i = Math.floor(f), k = f - i;
      const p = pts[i], q = pts[Math.min(i + 1, pts.length - 1)];
      const dLon = Math.abs(q.lon - p.lon) > 180 ? 0 : (q.lon - p.lon) * k;
      return project(p.lat + (q.lat - p.lat) * k, p.lon + dLon, p.r + (q.r - p.r) * k);
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(64, now - last);
      last = now;
      if (!visible) return;
      if (now - sunAt > 1000) { sun = sunVector(new Date()); sunAt = now; }

      if (!dragging) {
        dragLon += vel * (dt / 16);
        vel *= Math.pow(0.95, dt / 16);
        dragTilt *= Math.pow(0.97, dt / 16);
        if (!reduce) rot += dt * 0.0042; // ~85 s per revolution
      }
      // Start centred on the UAE, then drift west over Africa, the Atlantic and the Americas.
      l0 = 50 - rot + dragLon;
      const ph = (16 + dragTilt) * D;
      sinP = Math.sin(ph); cosP = Math.cos(ph);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      R = Math.min(W, H) * 0.44; cx = W / 2; cy = H / 2;

      // atmosphere + sphere
      const glow = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.28);
      glow.addColorStop(0, "rgba(59,146,245,0.16)");
      glow.addColorStop(1, "rgba(59,146,245,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.28, 0, Math.PI * 2); ctx.fill();
      const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      body.addColorStop(0, "#12197c");
      body.addColorStop(1, "#090d41");
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(157,166,204,0.2)"; ctx.lineWidth = 1; ctx.stroke();

      // night side: shade centred on the anti-solar point
      {
        const a = project(-sun.lat, sun.lon + 180, 1);
        const ax = (a.x - cx) / R, ay = (a.y - cy) / R;
        const k = a.z >= 0 ? 1 : 1 / Math.max(0.35, Math.hypot(ax, ay));
        const nx = cx + ax * R * k * 0.9, ny = cy + ay * R * k * 0.9;
        const shade = ctx.createRadialGradient(nx, ny, 0, nx, ny, R * 1.55);
        shade.addColorStop(0, "rgba(2,3,20,0.78)");
        shade.addColorStop(0.55, "rgba(2,3,20,0.55)");
        shade.addColorStop(1, "rgba(2,3,20,0)");
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
        ctx.fillStyle = shade;
        ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
        ctx.restore();
      }

      // land
      const [sx, sy, sz] = sun.v;
      for (let i = 0, j = 0; i < dots.length; i += 2, j++) {
        const p = project(dots[i], dots[i + 1], 1);
        if (p.z <= 0) continue;
        const day = smooth(-0.1, 0.12, dotV[j * 3] * sx + dotV[j * 3 + 1] * sy + dotV[j * 3 + 2] * sz);
        const s = 0.9 + p.z * 1.4;
        if (day > 0.02) {
          ctx.fillStyle = `rgba(205,221,240,${(0.14 + p.z * 0.62) * day})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, s / 2, 0, Math.PI * 2); ctx.fill();
        }
        if (day < 0.98) {
          const n = 1 - day;
          ctx.fillStyle = lit[j]
            ? `rgba(255,200,120,${(0.25 + p.z * 0.65) * n})`
            : `rgba(120,134,190,${(0.06 + p.z * 0.16) * n})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, (lit[j] ? s * 0.62 : s * 0.45), 0, Math.PI * 2); ctx.fill();
        }
      }

      // faint permanent network
      ctx.lineWidth = 0.8;
      for (const r of routes) {
        ctx.strokeStyle = r.hub ? "rgba(59,146,245,0.13)" : "rgba(157,166,204,0.08)";
        ctx.beginPath();
        let pen = false;
        for (let i = 0; i < r.pts.length; i += 2) {
          const q = r.pts[i], p = project(q.lat, q.lon, q.r);
          if (p.vis) { if (pen) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); pen = true; } else pen = false;
        }
        ctx.stroke();
      }

      // live flights: line draws on, travels, then the tail catches up and fades
      if (now >= nextSpawn && flights.length < MAX_FLIGHTS) {
        spawn(now);
        nextSpawn = now + (reduce ? 1500 : 260 + Math.random() * 260);
      }
      ctx.lineCap = "round";
      for (let fi = flights.length - 1; fi >= 0; fi--) {
        const f = flights[fi];
        const life = (now - f.start) / f.dur; // 0 → 1.45
        if (life > 1.45) { flights.splice(fi, 1); continue; }
        const head = ease(Math.min(life, 1));
        const tail = life < 0.45 ? 0 : ease(Math.min(life - 0.45, 1));
        const SEG = 28;
        const color = f.route.hub ? "59,167,245" : "170,215,255";
        let prev = at(f.route.pts, tail);
        for (let s = 1; s <= SEG; s++) {
          const p = at(f.route.pts, tail + ((head - tail) * s) / SEG);
          if (p.vis && prev.vis) {
            const k = s / SEG;
            ctx.strokeStyle = `rgba(${color},${0.08 + k * 0.85})`;
            ctx.lineWidth = 0.6 + k * 1.6;
            ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(p.x, p.y); ctx.stroke();
          }
          prev = p;
        }
        if (life < 1) {
          const h = at(f.route.pts, head);
          if (h.vis) {
            ctx.fillStyle = `rgba(${color},0.25)`;
            ctx.beginPath(); ctx.arc(h.x, h.y, 5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "rgba(255,255,255,0.95)";
            ctx.beginPath(); ctx.arc(h.x, h.y, 1.9, 0, Math.PI * 2); ctx.fill();
          }
        } else if (!f.landed) {
          f.landed = true;
          ripples.push({ city: f.route.b, start: now });
        }
      }

      // cities
      ctx.font = "500 10px ui-monospace, SFMono-Regular, monospace";
      for (const c of Object.values(C)) {
        if (c.code === "DXB") continue;
        const p = project(c.lat, c.lon, 1);
        if (p.z <= 0.04) continue;
        ctx.fillStyle = `rgba(245,248,252,${0.35 + p.z * 0.6})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.9, 0, Math.PI * 2); ctx.fill();
        if (p.z > 0.4) {
          ctx.fillStyle = `rgba(157,166,204,${Math.min(1, (p.z - 0.4) * 1.6)})`;
          ctx.fillText(c.code, p.x + 6, p.y + 3.5);
        }
      }

      // landing ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i], k = (now - rp.start) / 900;
        if (k > 1) { ripples.splice(i, 1); continue; }
        const p = project(rp.city.lat, rp.city.lon, 1);
        if (p.z <= 0) continue;
        ctx.strokeStyle = `rgba(108,173,248,${(1 - k) * 0.9})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(p.x, p.y, 2 + k * 12, 0, Math.PI * 2); ctx.stroke();
      }

      // UAE hub
      const h = project(C.DXB.lat, C.DXB.lon, 1);
      if (h.z > 0) {
        for (let k = 0; k < 2; k++) {
          const pulse = ((now / 1000) * 0.6 + k * 0.5) % 1;
          ctx.strokeStyle = `rgba(59,146,245,${(1 - pulse) * h.z})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(h.x, h.y, 4 + pulse * 24, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillStyle = "#3b92f5";
        ctx.beginPath(); ctx.arc(h.x, h.y, 4.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(h.x, h.y, 1.8, 0, Math.PI * 2); ctx.fill();
        if (h.z > 0.25) {
          ctx.font = "600 11px ui-monospace, SFMono-Regular, monospace";
          ctx.fillStyle = `rgba(245,248,252,${Math.min(1, h.z * 1.5)})`;
          ctx.fillText("UAE HUB", h.x + 10, h.y - 9);
        }
      }
    };
    raf = requestAnimationFrame(frame);

    const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; lastY = e.clientY; vel = 0; canvas.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      vel = -dx * 0.28; dragLon += vel;
      dragTilt = Math.max(-35, Math.min(45, dragTilt + dy * 0.22));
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
      aria-label="Animated globe showing Purvi Aerospace LLC supply routes from the UAE hub to operators across the Americas, Europe, Africa, Asia and Oceania"
      role="img"
    />
  );
}
