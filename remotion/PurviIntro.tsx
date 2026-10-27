/**
 * "Wheels up": the Purvi Aerospace LLC landing intro.
 *
 * One Remotion composition, two outputs:
 *  - variant "web":  plays over the site on a visitor's first page view (via @remotion/player) and
 *                    ends by diving through the crest's globe onto the live page underneath.
 *                    Everything outside the scene is transparent, so the site shows through the portal.
 *  - variant "film": the same sequence as a standalone video with an end card, for social / LinkedIn.
 *                    Preview and render it in Remotion Studio (`npm run motion`).
 *
 * Every measurement derives from the composition's width/height, so the site renders it at the
 * visitor's exact viewport size, from portrait phones up to ultrawide.
 *
 * Beats: night takeoff roll with HUD → rotate and climb over the city → punch up through the
 * cloud layer → the crest assembles: globe and gold rim, wings unfurl, the airliner flies in →
 * wordmark and tagline → portal through the globe (web) or end card (film).
 */
import { useMemo, type CSSProperties, type ReactNode } from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import L from "../lib/logo-paths.json";

export type IntroVariant = "web" | "film";
export type IntroProps = { variant: IntroVariant };

/** Timeline, in seconds. */
export const T = {
  fps: 60,
  v1: 1.2,
  rotate: 1.45,
  liftoff: 1.62,
  posRate: 1.92,
  clouds: 1.95,
  whiteout: 2.5,
  ring: 2.7,
  ringEnd: 3.7,
  word: 3.12,
  tagline: 3.62,
  portal: 4.5,
  end: { web: 5.3, film: 7 } as Record<IntroVariant, number>,
};
export const introFrames = (v: IntroVariant) => Math.round(T.end[v] * T.fps);

const C = {
  ink: "#0a0e46",
  azure: "#3b92f5",
  hud: "#7cb7fa",
  cloud: "#f5f8fc",
  steel: "#9da6cc",
  signal: "#34d27b",
  red: "#ff3b3b",
  gold: "#e9c66a",
  teal: "#2cc4c4",
};
// next/font exposes the site's fonts as CSS variables; Remotion Studio loads them by family name.
const SORA = "var(--font-sora, Sora), ui-sans-serif, system-ui, sans-serif";
const MONO = "var(--font-mono-jb, 'JetBrains Mono'), ui-monospace, monospace";

/* ───────────── easing ───────────── */
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
const eOut3 = (x: number) => 1 - (1 - x) ** 3;
const eIn = (x: number, p = 2.2) => x ** p;
const eInOut3 = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const eInOutSine = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;
const smooth = (x: number) => x * x * (3 - 2 * x);
const rad = (d: number) => (d * Math.PI) / 180;

/* ───────────── flight model ───────────── */
const VR_KT = 160;
const VIS = 2.4; // ground speed exaggeration: real runway lights pass too slowly to read as speed
const VR_MS = VR_KT * 0.5144 * VIS;

function flight(t: number) {
  const x = clamp(t / T.rotate);
  const d = Math.max(0, t - T.rotate);
  const kt = t <= T.rotate ? VR_KT * (0.12 * x + 0.88 * x * x) : VR_KT + 24 * eOut3(clamp(d / 1.2));
  // ∫ speed dt, closed form for the roll; roughly constant speed after rotation
  const dist = T.rotate * VR_MS * (0.06 * x * x + 0.2933 * x ** 3) + VR_MS * d;
  const pitch = 14 * eInOutSine(prog(t, T.rotate, T.rotate + 0.6));
  const camH = 6 + 1300 * prog(t, T.liftoff, 2.7) ** 2.2;
  const gamma = Math.max(0, pitch - 5) * eOut3(prog(t, T.liftoff, T.liftoff + 0.5)); // flight-path angle
  const bank = Math.sin(Math.PI * prog(t, 1.8, 2.9));
  return {
    kt,
    dist,
    pitch,
    camH,
    gamma,
    roll: 6 * bank, // left bank: the world rotates clockwise
    hdg: 120 - 5 * eInOutSine(prog(t, 1.8, 2.9)),
    alt: (camH - 6) * 2.6,
    ms: kt * 0.5144 * VIS,
  };
}
type Flight = ReturnType<typeof flight>;

/* ───────────── layout, from the composition size ───────────── */
function layout(W: number, H: number) {
  const portrait = H > W * 1.05;
  const m = Math.min(W, H);
  const u = m / 100;
  const cx = W / 2;
  const cy = H * (portrait ? 0.45 : 0.5);
  const f = Math.max(W * 0.48, H * 0.36); // focal length
  // Brand lockup: crest, wordmark, tagline (stacked, centred). Crest units: see lib/logo-paths.json.
  const [, cvy, cvw, cvh] = L.viewBox.split(" ").map(Number);
  const SH = Math.min((W * 0.72 * cvh) / cvw, H * 0.24); // crest height, px
  const k = SH / cvh; // crest units → px
  const ws = Math.min(W * 0.84, cvw * k * 1.2) / L.wordmarkWidth; // wordmark units → px
  const F = L.wordmarkCap * ws; // wordmark cap height, px
  const TG = Math.max(13, F * 0.45);
  const g1 = SH * 0.16;
  const g2 = (L.taglineGap + L.taglineCap) * ws;
  const lockH = SH + g1 + F + g2;
  const lockCy = H * 0.47;
  const markY = lockCy - lockH / 2;
  const ringX = cx; // globe centre
  const ringY = markY - cvy * k;
  const reach = Math.hypot(Math.max(ringX, W - ringX), Math.max(ringY, H - ringY));
  return {
    W,
    H,
    portrait,
    m,
    u,
    cx,
    cy,
    f,
    ppd: Math.max(f * 0.01745, H * 0.012), // px per degree of pitch
    ppdH: f * 0.01745, // px per degree of heading
    hw: Math.min(W * 0.4, u * 50), // HUD half-width
    tapeH: portrait ? H * 0.22 : u * 34,
    fs: Math.max(10, u * 1.45),
    sw: Math.max(1.1, u * 0.15),
    k,
    ws,
    F,
    TG,
    g2,
    lockCy,
    ringX,
    ringY,
    wordY: markY + SH + g1 + F, // wordmark baseline
    zEnd: (reach / (L.rInner * k)) * 1.12, // zoom at which the globe's hole clears every corner
  };
}
type Layout = ReturnType<typeof layout>;

/* ───────────── deterministic scenery ───────────── */
function scenery(W: number, H: number) {
  const stars = Array.from({ length: 70 }, (_, i) => ({
    x: (random(`sx${i}`) * 2 - 1) * W * 0.85,
    y: -H * (0.06 + random(`sy${i}`) ** 0.8 * 1.25),
    r: 0.4 + random(`sr${i}`) * 0.9,
    o: 0.2 + random(`so${i}`) * 0.6,
    ph: random(`sp${i}`) * 6.28,
  }));
  // The city: clusters of lights plus chains of street lights, bucketed by colour so each
  // bucket renders as one <path> (hundreds of lights, four DOM nodes: cheap on phones)
  const city: { X: number; Z: number; b: number }[] = [];
  for (let i = 0; i < 300; i++) {
    const c = i % 16;
    const spreadX = 160 + random(`ls${c}`) * 620;
    city.push({
      X: (random(`tx${c}`) * 2 - 1) * 5200 + (random(`lx${i}`) * 2 - 1) * spreadX,
      Z: 700 + random(`tz${c}`) ** 0.8 * 8000 + (random(`lz${i}`) * 2 - 1) * spreadX * 0.8,
      b: Math.floor(random(`lc${i}`) * 4),
    });
  }
  for (let r = 0; r < 9; r++) {
    const x0 = (random(`rx${r}`) * 2 - 1) * 4000;
    const z0 = 600 + random(`rz${r}`) * 2500;
    const ang = (random(`ra${r}`) - 0.5) * Math.PI * 0.9;
    for (let i = 0; i < 26; i++) {
      const d = i * (90 + random(`rd${r}`) * 60);
      city.push({ X: x0 + Math.sin(ang) * d, Z: z0 + Math.cos(ang) * d, b: r % 2 });
    }
  }
  const sky = Array.from({ length: 80 }, (_, i) => ({
    x: random(`kx${i}`) * W,
    y: random(`ky${i}`) ** 1.4 * H * 0.6,
    r: 0.4 + random(`kr${i}`) * 1,
    o: 0.15 + random(`ko${i}`) * 0.6,
    ph: random(`kp${i}`) * 6.28,
  }));
  const puffs = Array.from({ length: 18 }, (_, i) => ({
    a: random(`pa${i}`) * Math.PI * 2,
    s: 0.25 + random(`ps${i}`) * 0.75,
    r: 0.16 + random(`pr${i}`) * 0.16,
    o: 0.35 + random(`po${i}`) * 0.35,
  }));
  return { stars, city, sky, puffs };
}
type Scenery = ReturnType<typeof scenery>;

/* ═════════════════════════ composition ═════════════════════════ */
export const PurviIntro = ({ variant }: IntroProps) => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const t = frame / fps;
  const G = useMemo(() => layout(W, H), [W, H]);
  const S = useMemo(() => scenery(W, H), [W, H]);
  const fl = flight(t);
  const web = variant === "web";

  const showGround = t < 2.62;
  const showCruise = t > 2.4;
  const hudA = 1 - prog(t, 2.22, 2.48);
  const whiteout = t < T.whiteout ? 0.92 * prog(t, 2.22, T.whiteout) ** 1.6 : 0.92 * (1 - eOut3(prog(t, T.whiteout, 2.82)));
  const fadeIn = eOut3(prog(t, 0, 0.4));

  // Portal (web): the globe inside the gold rim becomes a hole onto the page and the camera flies through it
  const pp = web ? prog(t, T.portal, T.end.web) : 0;
  const zoom = Math.exp(Math.log(G.zEnd) * eIn(pp));
  const hole = pp > 0 ? L.rInner * G.k * zoom * eOut3(prog(t, T.portal, T.portal + 0.3)) : 0;
  const portalMask: CSSProperties =
    hole > 0
      ? (() => {
          const g = `radial-gradient(circle at ${G.ringX}px ${G.ringY}px, transparent ${hole}px, #000 ${hole + 1}px)`;
          return { WebkitMaskImage: g, maskImage: g };
        })()
      : {};
  // Film: a slow push-in while the end card holds
  const push = web ? 1 : 1 + 0.035 * eInOutSine(prog(t, 3.7, T.end.film));
  const pushStyle: CSSProperties = { transform: `scale(${push})`, transformOrigin: `${G.cx}px ${G.lockCy}px` };

  const world = `translate(${G.cx} ${G.cy + shake(t, fl, G)}) rotate(${fl.roll}) translate(0 ${fl.pitch * G.ppd})`;

  return (
    <AbsoluteFill style={{ overflow: "hidden", fontFamily: SORA }}>
      <AbsoluteFill style={portalMask}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <Defs />
          {showGround && <Ground t={t} G={G} S={S} fl={fl} world={world} />}
          {showGround && hudA > 0 && <Hud t={t} frame={frame} G={G} fl={fl} world={world} a={hudA} />}
          {showCruise && <Cruise t={t} G={G} S={S} a={prog(t, 2.4, 2.5)} />}
          <Clouds t={t} G={G} S={S} />
          {whiteout > 0.002 && <rect width={W} height={H} fill="#dce8f6" opacity={whiteout} />}
          {fadeIn < 1 && <rect width={W} height={H} fill={C.ink} opacity={1 - fadeIn} />}
        </svg>
        <div style={{ position: "absolute", inset: 0, ...pushStyle }}>
          <Lockup t={t} G={G} out={web ? prog(t, T.portal, T.portal + 0.2) : 0} />
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, ...pushStyle }}>
        <MarkLayer t={t} G={G} zoom={zoom} pp={pp} hole={hole} />
      </div>
      {!web && <EndCard t={t} G={G} />}
    </AbsoluteFill>
  );
};

function shake(t: number, fl: Flight, G: Layout) {
  if (t > T.liftoff + 0.2) return 0;
  const amp = G.u * 0.16 * clamp(fl.kt / VR_KT) * (1 - prog(t, T.liftoff, T.liftoff + 0.2));
  return amp * (Math.sin(t * 61) + 0.6 * Math.sin(t * 113 + 1.7));
}

/* ───────────── shared gradients ───────────── */
function Defs() {
  return (
    <defs>
      <radialGradient id="pi-glow">
        <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
        <stop offset=".3" stopColor="#cfe5ff" stopOpacity=".55" />
        <stop offset="1" stopColor={C.azure} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="pi-glow-a">
        <stop offset="0" stopColor={C.hud} stopOpacity=".9" />
        <stop offset="1" stopColor={C.azure} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="pi-pool">
        <stop offset="0" stopColor="#cfe2f7" stopOpacity=".3" />
        <stop offset="1" stopColor="#cfe2f7" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="pi-puff">
        <stop offset="0" stopColor="#eef4fb" stopOpacity="1" />
        <stop offset=".55" stopColor="#e3edf8" stopOpacity=".45" />
        <stop offset="1" stopColor="#e3edf8" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="pi-deck">
        <stop offset="0" stopColor="#bcd6f3" stopOpacity="1" />
        <stop offset="1" stopColor="#bcd6f3" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="pi-hglow">
        <stop offset="0" stopColor={C.azure} stopOpacity=".55" />
        <stop offset="1" stopColor={C.azure} stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/* ═════════════════════════ 1. the runway at night ═════════════════════════ */
const CITY_COLS = ["#ffffff", "#dceafb", "#9da6cc", "#6cadf8"];

type LightRow = { X: number; sp: number; zMax: number; col: string; size: number; glow: boolean };
const ROWS: LightRow[] = [
  { X: 0, sp: 15, zMax: 650, col: "#f5f8fc", size: 0.22, glow: true }, // centreline
  { X: -23, sp: 30, zMax: 1300, col: "#e6f2ff", size: 0.3, glow: true }, // edge lights
  { X: 23, sp: 30, zMax: 1300, col: "#e6f2ff", size: 0.3, glow: true },
  { X: -95, sp: 30, zMax: 700, col: C.azure, size: 0.28, glow: false }, // taxiway edge lights are blue
  { X: 125, sp: 45, zMax: 700, col: C.azure, size: 0.28, glow: false },
];

function Ground({ t, G, S, fl, world }: { t: number; G: Layout; S: Scenery; fl: Flight; world: string }) {
  const { W, H, f, u } = G;
  const { camH, dist, ms } = fl;
  const P = (X: number, Z: number) => [(X * f) / Z, (camH * f) / Z] as const;
  const pts = (...p: (readonly [number, number])[]) => p.map((q) => q.join(",")).join(" ");
  const pool = clamp(1 - (camH - 6) / 40);
  const yMax = H * 1.6;

  const city = ["", "", "", ""];
  const dotScale = Math.max(1, u / 8);
  for (const c of S.city) {
    const Z = c.Z - dist;
    if (Z < 50) continue;
    const [x, y] = P(c.X, Z);
    if (Math.abs(x) > W * 1.4 || y > yMax) continue;
    const r = clamp(1700 / Z, 0.55, 1.7) * dotScale;
    city[c.b] += `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2 * r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2 * r).toFixed(2)} 0`;
  }

  const lights: ReactNode[] = [];
  for (const [ri, r] of ROWS.entries()) {
    const i0 = Math.ceil((dist + 1.2) / r.sp);
    const i1 = Math.floor((dist + r.zMax) / r.sp);
    for (let i = i0; i <= i1; i++) {
      const Z = i * r.sp - dist;
      const [x, y] = P(r.X, Z);
      if (y > yMax || Math.abs(x) > W * 1.6) continue;
      const [x0, y0] = P(r.X, Z + ms * 0.04); // where it was 40 ms ago: a motion streak
      const w = clamp((r.size * f) / Z, 0.8, u * 1.05);
      const a = clamp(1.25 - Z / r.zMax) * clamp((Z - 1.2) / 2);
      lights.push(
        <line key={`${ri}-${i}`} x1={x0} y1={y0} x2={x} y2={y} stroke={r.col} strokeWidth={w} strokeLinecap="round" opacity={a} />,
      );
      if (r.glow && Z < 120) {
        lights.push(<circle key={`g${ri}-${i}`} cx={x} cy={y} r={w * 2.6} fill="url(#pi-glow)" opacity={a * 0.5} />);
      }
    }
  }

  // Painted centreline stripes, only visible inside the landing-light pool
  const stripes: ReactNode[] = [];
  if (pool > 0) {
    for (let j = Math.floor(dist / 50); j < Math.floor(dist / 50) + 3; j++) {
      const z1 = Math.max(2, j * 50 - dist);
      const z2 = j * 50 + 30 - dist;
      if (z2 <= 2) continue;
      stripes.push(
        <polygon
          key={j}
          points={pts(P(-0.45, z1), P(0.45, z1), P(0.45, z2), P(-0.45, z2))}
          fill="#c4ccea"
          opacity={0.3 * pool * clamp(1 - z1 / 90)}
        />,
      );
    }
  }

  const zEndRwy = 3500 - dist;
  return (
    <g transform={world}>
      {/* sky */}
      <linearGradient id="pi-sky" gradientUnits="userSpaceOnUse" x1="0" y1={-H} x2="0" y2="0">
        <stop offset="0" stopColor="#020313" />
        <stop offset=".62" stopColor="#06082b" />
        <stop offset=".9" stopColor="#0c1050" />
        <stop offset="1" stopColor="#131a84" />
      </linearGradient>
      <linearGradient id="pi-ground" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={H}>
        <stop offset="0" stopColor="#080b38" />
        <stop offset="1" stopColor="#030414" />
      </linearGradient>
      <rect x={-W * 2} y={-H * 3} width={W * 4} height={H * 3} fill="url(#pi-sky)" />
      {S.stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#dceafb" opacity={s.o * (0.7 + 0.3 * Math.sin(t * 5 + s.ph))} />
      ))}
      <rect x={-W * 2} y={0} width={W * 4} height={H * 3} fill="url(#pi-ground)" />
      <ellipse cx={0} cy={0} rx={W * 0.9} ry={H * 0.07} fill="url(#pi-hglow)" opacity=".75" />

      {/* the city, spreading out below as we climb */}
      {city.map((d, b) => (
        <path key={b} d={d} fill={CITY_COLS[b]} opacity={[0.95, 0.8, 0.6, 0.75][b] * (0.85 + 0.15 * Math.sin(t * 9 + b))} />
      ))}

      {/* runway surface, markings, landing-light pool */}
      <polygon points={pts(P(-25, 1.5), P(25, 1.5), P(25, zEndRwy), P(-25, zEndRwy))} fill="#090c3c" opacity=".85" />
      {pool > 0 && (
        <>
          <ellipse cx={0} cy={(camH * f) / 24} rx={(17 * f) / 24} ry={((camH * f) / 24) * 0.5} fill="url(#pi-pool)" opacity={pool} />
          <polygon points={pts(P(-21.6, 2), P(-21, 2), P(-21, 90), P(-21.6, 90))} fill="#c4ccea" opacity={0.12 * pool} />
          <polygon points={pts(P(21, 2), P(21.6, 2), P(21.6, 90), P(21, 90))} fill="#c4ccea" opacity={0.12 * pool} />
        </>
      )}
      {stripes}
      {/* runway end lights */}
      {Array.from({ length: 8 }, (_, i) => {
        const [x, y] = P(-21 + i * 6, zEndRwy);
        return <circle key={i} cx={x} cy={y} r={Math.max(0.8, u * 0.12)} fill={C.red} opacity=".8" />;
      })}
      {lights}
    </g>
  );
}

/* ═════════════════════════ 2. head-up display ═════════════════════════ */
function Hud({ t, frame, G, fl, world, a }: { t: number; frame: number; G: Layout; fl: Flight; world: string; a: number }) {
  const { cx, cy, u, hw, tapeH, fs, sw, ppd, ppdH } = G;
  // Boot sequence: each group powers up in turn, with a little flicker
  const on = (i: number) => {
    const p = prog(t, 0.12 + i * 0.06, 0.34 + i * 0.06);
    if (p <= 0) return 0;
    return p < 1 && random(`hud${frame}-${i}`) < 0.35 ? 0.25 * a : p * a;
  };
  const stroke = { stroke: C.hud, strokeWidth: sw, fill: "none" } as const;
  const txt = (size = fs) => ({ fill: C.hud, fontFamily: MONO, fontSize: size }) as const;

  // ── conformal: horizon line, heading scale, pitch ladder (move with the world)
  const gap = u * 9;
  const heading: ReactNode[] = [];
  for (let h = Math.ceil((fl.hdg - 30) / 5) * 5; h <= fl.hdg + 30; h += 5) {
    const x = (h - fl.hdg) * ppdH;
    if (Math.abs(x) > hw * 0.92 || Math.abs(x) < gap) continue;
    const major = h % 10 === 0;
    heading.push(<line key={h} x1={x} x2={x} y1={0} y2={-(major ? 1.1 : 0.6) * u} {...stroke} />);
    if (major) {
      heading.push(
        <text key={`h${h}`} x={x} y={-1.9 * u} textAnchor="middle" {...txt(fs * 0.8)}>
          {String(((h % 360) + 360) % 360 / 10).padStart(2, "0")}
        </text>,
      );
    }
  }
  const ladder: ReactNode[] = [];
  const screenY0 = fl.pitch * ppd; // horizon offset from centre
  for (const deg of [-5, 5, 10, 15, 20]) {
    const y = -deg * ppd;
    const fade = clamp(1 - (Math.abs(y + screenY0) / (tapeH * 0.62)) ** 3);
    if (fade <= 0) continue;
    const x0 = u * 6;
    const x1 = u * 15;
    const tick = deg > 0 ? u * 1.1 : -u * 1.1;
    const dash = deg < 0 ? `${u * 1.2} ${u * 0.8}` : undefined;
    ladder.push(
      <g key={deg} opacity={fade}>
        <polyline points={`${-x0},${y} ${-x1},${y} ${-x1},${y + tick}`} {...stroke} strokeDasharray={dash} />
        <polyline points={`${x0},${y} ${x1},${y} ${x1},${y + tick}`} {...stroke} strokeDasharray={dash} />
        <text x={-x1 - u * 0.8} y={y} textAnchor="end" dominantBaseline="central" {...txt(fs * 0.8)}>
          {Math.abs(deg)}
        </text>
        <text x={x1 + u * 0.8} y={y} dominantBaseline="central" {...txt(fs * 0.8)}>
          {Math.abs(deg)}
        </text>
      </g>,
    );
  }

  // ── screen-fixed: tapes, symbols, mode annunciators, callouts
  const fpvY = cy + (fl.pitch - fl.gamma) * ppd;
  const modeChanged = t > 1.95;
  const boxed = t > 1.95 && t < 2.45;
  const slot = Math.min(u * 17, G.W * 0.27);
  const fmaY = cy - tapeH / 2 - u * 6;
  const modes = ["THR REF", modeChanged ? "LNAV" : "RWY", modeChanged ? "VNAV SPD" : "TO/GA"];

  return (
    <g>
      <g transform={world} opacity={on(1)}>
        <line x1={-G.W * 1.5} x2={-gap} y1={0} y2={0} {...stroke} />
        <line x1={gap} x2={G.W * 1.5} y1={0} y2={0} {...stroke} />
        {heading}
      </g>
      <g transform={world} opacity={on(2)}>
        {ladder}
      </g>

      <g opacity={on(0)}>
        {/* aircraft reference ("gull wing") */}
        <path
          d={`M${cx - u * 7} ${cy}H${cx - u * 2.6}L${cx - u * 1.3} ${cy + u * 1.3}L${cx} ${cy}L${cx + u * 1.3} ${cy + u * 1.3}L${cx + u * 2.6} ${cy}H${cx + u * 7}`}
          {...stroke}
          strokeWidth={sw * 1.3}
          strokeLinejoin="round"
        />
      </g>
      <g opacity={on(2)}>
        {/* flight path vector */}
        <circle cx={cx} cy={fpvY} r={u * 1.1} {...stroke} />
        <path d={`M${cx - u * 3.4} ${fpvY}H${cx - u * 1.1}M${cx + u * 1.1} ${fpvY}H${cx + u * 3.4}M${cx} ${fpvY - u * 1.1}V${fpvY - u * 2.4}`} {...stroke} />
      </g>

      <g opacity={on(3)}>
        <Tape
          G={G}
          x={cx - hw}
          side={-1}
          value={fl.kt}
          range={90}
          step={10}
          major={20}
          label="KT"
          readout={String(Math.round(fl.kt)).padStart(3, "0")}
          bugs={[
            [150, "V1"],
            [160, "VR"],
            [172, "V2"],
          ]}
        />
      </g>
      <g opacity={on(4)}>
        <Tape
          G={G}
          x={cx + hw}
          side={1}
          value={fl.alt}
          range={1200}
          step={100}
          major={500}
          label="FT"
          readout={String(Math.round(fl.alt / 10) * 10).padStart(4, "0")}
        />
      </g>

      <g opacity={on(5)}>
        {modes.map((md, i) => {
          const x = cx + (i - 1) * slot;
          return (
            <g key={i}>
              {boxed && i > 0 && (
                <rect x={x - slot * 0.42} y={fmaY - fs * 0.95} width={slot * 0.84} height={fs * 1.6} {...stroke} strokeWidth={sw * 0.8} />
              )}
              <text x={x} y={fmaY} textAnchor="middle" dominantBaseline="central" letterSpacing={fs * 0.08} {...txt(fs * 0.86)}>
                {md}
              </text>
              {i > 0 && <line x1={x - slot / 2} x2={x - slot / 2} y1={fmaY - fs * 0.7} y2={fmaY + fs * 0.7} {...stroke} opacity=".5" />}
            </g>
          );
        })}
      </g>

      <g opacity={on(6) * 0.85}>
        <text x={u * 5} y={u * 5 + fs} {...txt(fs * 0.8)} fill={C.steel} letterSpacing={fs * 0.1}>
          OMDB · RWY 12R
        </text>
        <text x={G.W - u * 5} y={u * 5 + fs} textAnchor="end" {...txt(fs * 0.8)} fill={C.steel} letterSpacing={fs * 0.1}>
          N25°15′ E055°22′
        </text>
      </g>

      <Callout t={t} frame={frame} G={G} a={a} text="V1" t0={T.v1} t1={T.rotate} />
      <Callout t={t} frame={frame} G={G} a={a} text="ROTATE" t0={T.rotate} t1={T.rotate + 0.36} />
      <Callout t={t} frame={frame} G={G} a={a} text="POSITIVE RATE" t0={T.posRate} t1={T.posRate + 0.4} />
    </g>
  );
}

function Tape({
  G,
  x,
  side,
  value,
  range,
  step,
  major,
  label,
  readout,
  bugs = [],
}: {
  G: Layout;
  x: number;
  side: -1 | 1; // -1: left tape, ticks point right
  value: number;
  range: number;
  step: number;
  major: number;
  label: string;
  readout: string;
  bugs?: [number, string][];
}) {
  const { cy, u, tapeH: h, fs, sw } = G;
  const pp = h / range;
  const items: ReactNode[] = [];
  const fade = (y: number) => clamp(1 - (Math.abs(y - cy) / (h / 2)) ** 4);
  for (let v = Math.ceil((value - range / 2) / step) * step; v <= value + range / 2; v += step) {
    if (v < 0) continue;
    const y = cy - (v - value) * pp;
    const isMajor = v % major === 0;
    items.push(
      <line key={v} x1={x} x2={x - side * (isMajor ? 1.5 : 0.8) * u} y1={y} y2={y} stroke={C.hud} strokeWidth={sw} opacity={fade(y)} />,
    );
    if (isMajor) {
      items.push(
        <text key={`l${v}`} x={x + side * u * 0.9} y={y} textAnchor={side < 0 ? "end" : "start"} dominantBaseline="central" fill={C.hud} fontFamily={MONO} fontSize={fs * 0.9} opacity={fade(y)}>
          {v}
        </text>,
      );
    }
  }
  for (const [v, name] of bugs) {
    const y = cy - (v - value) * pp;
    if (Math.abs(y - cy) > h / 2) continue;
    items.push(
      <g key={name} opacity={fade(y)}>
        <line x1={x - side * u * 0.2} x2={x - side * u * 2.2} y1={y} y2={y} stroke={C.signal} strokeWidth={sw * 1.4} />
        <text x={x - side * u * 2.7} y={y} textAnchor={side < 0 ? "start" : "end"} dominantBaseline="central" fill={C.signal} fontFamily={MONO} fontSize={fs * 0.8}>
          {name}
        </text>
      </g>,
    );
  }
  const bw = fs * 0.62 * readout.length + u * 1.6;
  const bh = fs * 1.9;
  const bx = side < 0 ? x - u * 0.6 - bw : x + u * 0.6;
  return (
    <g>
      <line x1={x} x2={x} y1={cy - h / 2} y2={cy + h / 2} stroke={C.hud} strokeWidth={sw} opacity=".55" />
      {items}
      <rect x={bx} y={cy - bh / 2} width={bw} height={bh} fill="#04061f" fillOpacity=".88" stroke={C.hud} strokeWidth={sw} />
      <text x={bx + bw / 2} y={cy} textAnchor="middle" dominantBaseline="central" fill="#ffffff" fontFamily={MONO} fontWeight={600} fontSize={fs * 1.1}>
        {readout}
      </text>
      <text x={x} y={cy - h / 2 - fs * 0.9} textAnchor="middle" fill={C.hud} fontFamily={MONO} fontSize={fs * 0.75} opacity=".8">
        {label}
      </text>
    </g>
  );
}

function Callout({ t, frame, G, a, text, t0, t1 }: { t: number; frame: number; G: Layout; a: number; text: string; t0: number; t1: number }) {
  if (t < t0 || t > t1) return null;
  const { cx, cy, tapeH, u, fs, sw } = G;
  let al = prog(t, t0, t0 + 0.06) * (1 - prog(t, t1 - 0.12, t1)) * a;
  if (t - t0 < 0.1 && random(`co${frame}${text}`) < 0.4) al *= 0.3;
  const F = fs * 1.45;
  const ls = F * 0.3;
  const w = text.length * F * 0.6 + (text.length - 1) * ls + u * 3;
  const y = cy + tapeH * 0.36;
  return (
    <g opacity={al}>
      <rect x={cx - w / 2} y={y - F * 0.95} width={w} height={F * 1.9} fill="#04061f" fillOpacity=".55" stroke={C.hud} strokeWidth={sw} />
      <text x={cx + ls / 2} y={y} textAnchor="middle" dominantBaseline="central" fill="#ffffff" fontFamily={MONO} fontWeight={600} fontSize={F} letterSpacing={ls}>
        {text}
      </text>
    </g>
  );
}

/* ═════════════════════════ 3. through the clouds ═════════════════════════ */
function Clouds({ t, G, S }: { t: number; G: Layout; S: Scenery }) {
  if (t < T.clouds || t > 3.1) return null;
  return (
    <g>
      {S.puffs.map((p, i) => {
        const t0 = T.clouds + i * 0.034;
        const q = prog(t, t0, t0 + 0.52);
        if (q <= 0 || q >= 1) return null;
        const sc = 0.25 + 5.5 * q ** 2.2; // rushing toward the camera
        const d = p.s * sc * G.m * 0.45;
        const r = G.m * p.r * sc;
        return (
          <ellipse
            key={i}
            cx={G.cx + Math.cos(p.a) * d}
            cy={G.cy + Math.sin(p.a) * d * 0.75}
            rx={r * 1.5}
            ry={r}
            fill="url(#pi-puff)"
            opacity={Math.sin(q * Math.PI) ** 1.3 * p.o}
          />
        );
      })}
    </g>
  );
}

/* ═════════════════════════ 4. above the clouds ═════════════════════════ */
function Cruise({ t, G, S, a }: { t: number; G: Layout; S: Scenery; a: number }) {
  const { W, H, cx, portrait } = G;
  const hy = H * (portrait ? 0.78 : 0.8) - H * 0.035 * eOut3(prog(t, 2.5, 4.6));
  const spread = Math.max(W, H * 0.75) * 0.32;
  // Rows of cloud tops on the deck below, drifting toward the camera
  const dZ = 0.55;
  const shift = (0.32 * (t - 2.4)) / dZ;
  const base = Math.floor(shift);
  const puffs: ReactNode[] = [];
  for (let j = 10; j >= 0; j--) {
    const Z = 0.55 + (j - (shift - base)) * dZ;
    if (Z < 0.3) continue;
    const row = j + base;
    const y = hy + (H * 0.13) / Z;
    const fade = clamp((5.8 - Z) / 2) * clamp((Z - 0.3) / 0.45);
    for (let i = 0; i < 7; i++) {
      const X = (i - 3) * 1.15 + (random(`dx${row}-${i}`) - 0.5) * 0.9;
      const rx = ((0.55 + random(`dr${row}-${i}`) * 0.5) * spread) / Z;
      puffs.push(
        <ellipse
          key={`${row}-${i}`}
          cx={cx + (X * spread) / Z}
          cy={y}
          rx={rx}
          ry={rx * (0.2 + random(`dy${row}-${i}`) * 0.1)}
          fill="url(#pi-deck)"
          opacity={fade * (0.1 + random(`do${row}-${i}`) * 0.16)}
        />,
      );
    }
  }
  return (
    <g opacity={a}>
      <linearGradient id="pi-sky-c" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={H}>
        <stop offset="0" stopColor="#020316" />
        <stop offset={(hy / H) * 0.55} stopColor="#070a3a" />
        <stop offset={(hy / H) * 0.9} stopColor="#0f156b" />
        <stop offset={hy / H} stopColor="#2c6db8" />
        <stop offset={hy / H + 0.012} stopColor="#151d90" />
        <stop offset="1" stopColor="#090d41" />
      </linearGradient>
      <rect width={W} height={H} fill="url(#pi-sky-c)" />
      {S.sky.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y * (hy / (H * 0.8))} r={s.r} fill="#e6f2ff" opacity={s.o * (0.65 + 0.35 * Math.sin(t * 4 + s.ph))} />
      ))}
      <ellipse cx={cx} cy={hy} rx={W * 0.8} ry={H * 0.07} fill="url(#pi-hglow)" />
      {puffs}
    </g>
  );
}

/* ───────────── brand lockup: wordmark + tagline ───────────── */
const WM = L.wordmarkGlyphs;

function Lockup({ t, G, out }: { t: number; G: Layout; out: number }) {
  if (t < T.word - 0.05) return null;
  const { W, H, F, ws, wordY, g2 } = G;
  const spread = lerp(0.42, 0, eOut3(prog(t, T.word, T.word + 1))) * L.wordmarkCap; // extra letter-spacing, wordmark units
  const rule = eOut3(prog(t, 3.5, 4.05));
  const tg = eOut3(prog(t, T.tagline, T.tagline + 0.5));
  const fade = 1 - out;
  const grow = 1 + 0.18 * eIn(out, 2);
  const n = WM.glyphs.length;
  const x0 = G.cx - (L.wordmarkWidth * ws) / 2;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: fade, transform: `scale(${grow})`, transformOrigin: `${G.cx}px ${G.lockCy}px` }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="pi-word-clip">
            <rect x={0} y={wordY - F * 1.25} width={W} height={F * 1.32} />
          </clipPath>
          <linearGradient id="pi-rule" x1="0" x2="1">
            <stop offset="0" stopColor={C.gold} stopOpacity="0" />
            <stop offset=".3" stopColor={C.gold} />
            <stop offset=".7" stopColor={C.gold} />
            <stop offset="1" stopColor={C.gold} stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* letters rise into place while the tracking closes up */}
        <g clipPath="url(#pi-word-clip)">
          <g transform={`translate(${x0} ${wordY}) scale(${ws})`} fill="#ffffff">
            {WM.glyphs.map((g, i) => {
              const p = eOut3(prog(t, T.word + i * 0.03, T.word + i * 0.03 + 0.5));
              return (
                <path
                  key={i}
                  d={g.d}
                  opacity={p}
                  transform={`translate(${WM.dx + (i - (n - 1) / 2) * spread} ${(1 - p) * L.wordmarkCap * 1.1})`}
                />
              );
            })}
          </g>
        </g>
        <g
          transform={`translate(${x0} ${wordY + g2 + (1 - tg) * F * 0.4}) scale(${ws})`}
          fill={C.teal}
          opacity={tg}
          dangerouslySetInnerHTML={{ __html: L.tagline }}
        />
        <rect
          x={G.cx - (L.wordmarkWidth * ws * 1.06 * rule) / 2}
          y={wordY + g2 + F * 0.42}
          width={L.wordmarkWidth * ws * 1.06 * rule}
          height={Math.max(1, G.u * 0.12)}
          fill="url(#pi-rule)"
          opacity={0.85}
        />
      </svg>
    </div>
  );
}

/* ───────────── the crest assembles: globe and gold rim, wings unfurl, the airliner flies in ───────────── */
// Gradients (gold rim, globe, wing blades) come from the generated crest markup.
const CREST_DEFS = L.crest.dark.slice(0, L.crest.dark.indexOf("</defs>") + 7).replaceAll("__P__", "pi-");
const BLADE_ROOT = { x: 30, h: 10.8 }; // see _blade() in scripts/make_logo.py
const bladeRootY = (i: number) => -31 + i * 12.6 + BLADE_ROOT.h / 2;

function MarkLayer({ t, G, zoom, pp, hole }: { t: number; G: Layout; zoom: number; pp: number; hole: number }) {
  if (t < T.ring - 0.05) return null;
  const { W, H, k, ringX, ringY } = G;
  const at = (a: number, b: number) => prog(t, T.ring + a, T.ring + b);
  const appear = eOut3(at(0, 0.2));
  const disc = eOut3(at(0, 0.32)); // globe swells in
  const rim = eInOut3(at(0.04, 0.6)); // gold rim draws round it
  const lines = at(0.22, 0.75);
  const blade = (i: number) => eOut3(at(0.32 + i * 0.07, 0.82 + i * 0.07)); // top blade first
  const fly = eOut3(at(0.12, 0.9)); // the airliner closes in from far ahead

  const lock = prog(t, T.ringEnd - 0.05, T.ringEnd + 0.6);
  const flare = Math.sin(Math.PI * prog(t, T.ringEnd - 0.08, T.ringEnd + 0.5));
  // Portal: the globe clears to a hole inside the rim and the airliner flies past the camera
  const clear = 1 - prog(t, T.portal, T.portal + 0.14);
  const ex = eIn(prog(t, T.portal - 0.04, T.portal + 0.55), 2.2);
  const jetSc = 0.58 * lerp(0.08, 1, fly) * (1 + 7 * ex);

  return (
    <>
      {flare > 0 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: ringY - 1,
            width: W,
            height: Math.max(1.5, G.u * 0.14),
            background: `linear-gradient(90deg, transparent, rgba(233,198,106,.9) 50%, transparent)`,
            opacity: flare * 0.75,
            transform: `scaleX(${0.3 + 0.7 * eOut3(lock)})`,
          }}
        />
      )}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g dangerouslySetInnerHTML={{ __html: CREST_DEFS }} />
        <g transform={`translate(${ringX} ${ringY}) scale(${zoom * k})`}>
          {L.blades.map(([r, l], i) => {
            const b = blade(i);
            if (b <= 0) return null;
            const y = bladeRootY(i);
            const s = 0.2 + 0.8 * b;
            return (
              <g key={i} opacity={Math.min(1, b * 1.6)}>
                <path
                  d={r}
                  fill={`url(#pi-wr${i})`}
                  transform={`translate(${BLADE_ROOT.x} ${y}) rotate(${(1 - b) * 34}) scale(${s}) translate(${-BLADE_ROOT.x} ${-y})`}
                />
                <path
                  d={l}
                  fill={`url(#pi-wl${i})`}
                  transform={`translate(${-BLADE_ROOT.x} ${y}) rotate(${-(1 - b) * 34}) scale(${s}) translate(${BLADE_ROOT.x} ${-y})`}
                />
              </g>
            );
          })}
          {/* gold rim, drawn round from twelve o'clock */}
          <circle
            r={(L.rRing + L.rInner) / 2}
            fill="none"
            stroke="url(#pi-gold)"
            strokeWidth={L.rRing - L.rInner}
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - rim}
            transform="rotate(-90)"
          />
          {clear > 0 && (
            <g opacity={clear * appear} transform={`scale(${lerp(0.6, 1, disc)})`}>
              <circle r={L.rInner} fill="#020B4D" />
              <circle r={L.rDisc} fill="url(#pi-disc)" />
              <g fill="none" stroke="#9FD0FF" strokeOpacity={0.28 * lines} strokeWidth={0.9} clipPath="url(#pi-clip)">
                <ellipse rx={13} ry={L.rDisc} />
                <ellipse rx={26} ry={L.rDisc} />
                <path d={`M0 ${-L.rDisc}V${L.rDisc}`} />
                {[-22, 0, 22].map((y) => {
                  const w = Math.sqrt(L.rDisc ** 2 - y ** 2);
                  return <path key={y} d={`M${-w} ${y}Q0 ${y + 5} ${w} ${y}`} />;
                })}
              </g>
              <circle r={L.rDisc} fill="url(#pi-sheen)" />
            </g>
          )}
          {lock > 0 && lock < 1 && pp === 0 && (
            <circle r={L.rRing * (1 + 0.6 * eOut3(lock))} fill="none" stroke={C.gold} strokeWidth={0.6} opacity={(1 - lock) * 0.6} />
          )}
        </g>
        {hole > 0 && pp < 1 && (
          <circle cx={ringX} cy={ringY} r={hole} fill="none" stroke="#e6f2ff" strokeWidth={Math.max(1, G.u * 0.14)} opacity={0.7 * (1 - pp)} />
        )}
        {ex < 1 && fly > 0 && (
          <g
            transform={`translate(${ringX} ${ringY + 5 * k * zoom - (1 - fly) * 14 * k}) scale(${k * zoom * jetSc})`}
            opacity={Math.min(1, fly * 2) * (1 - ex)}
          >
            <path d={L.jet} fill="#fff" stroke="#fff" strokeWidth={0.8} strokeLinejoin="round" />
            <path d={L.jetCut} fill="#0A3A8C" opacity={clear} />
            <path d={L.jetHub} fill="#fff" />
          </g>
        )}
      </svg>
    </>
  );
}

/* ───────────── film end card ───────────── */
function EndCard({ t, G }: { t: number; G: Layout }) {
  const a = eOut3(prog(t, 4.2, 4.8));
  const out = prog(t, T.end.film - 0.55, T.end.film);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          width: G.W,
          top: G.H * (G.portrait ? 0.86 : 0.84),
          textAlign: "center",
          fontFamily: MONO,
          fontSize: Math.max(12, G.TG * 0.62),
          letterSpacing: "0.32em",
          color: C.steel,
          opacity: a,
        }}
      >
        WWW.PURVIAERO.COM
      </div>
      {out > 0 && <AbsoluteFill style={{ background: C.ink, opacity: out }} />}
    </>
  );
}
