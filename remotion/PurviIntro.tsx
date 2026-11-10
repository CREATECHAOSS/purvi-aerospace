/**
 * "Wheels up": the Purvi Aerospace LLC landing intro.
 *
 * One Remotion composition, two outputs:
 *  - variant "web":  plays over the site on a visitor's first page view (via @remotion/player) and
 *                    ends by flying through the logo's orbit while the white fades into the live page
 *                    underneath (the site is white too, so the hand-over is seamless).
 *  - variant "film": the same sequence as a standalone video with an end card, for social / LinkedIn.
 *                    Preview and render it in Remotion Studio (`npm run motion`).
 *
 * Every measurement derives from the composition's width/height, so the site renders it at the
 * visitor's exact viewport size, from portrait phones up to ultrawide.
 *
 * Beats: night takeoff roll with HUD → rotate and climb over the city → punch up through the
 * cloud layer into white → the logo builds on white: the gold globe rises, the orbit sweeps round,
 * P and A slide together over the gold delta → PURVI, AEROSPACE LLC between gold rules, the
 * tagline and the base arc → through the orbit onto the page (web) or end card (film).
 * The logo always sits on white (boss's rule), so the brand beat never plays over the night scene.
 */
import { useMemo, type CSSProperties, type ReactNode } from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import L from "../lib/logo.json";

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
  gold: "#9c6f1a",
  navy: "#04165a",
  slate: "#4a5578",
};
// next/font exposes the site's fonts as CSS variables; Remotion Studio loads them by family name.
const DISPLAY = "var(--font-archivo, Archivo), ui-sans-serif, system-ui, sans-serif";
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
  // Brand lockup: the full stacked logo (lib/logo.json pieces, in their own units), centred.
  const [, , LVW, LVH] = L.piecesViewBox.split(" ").map(Number);
  const LW = Math.min(W * (portrait ? 0.86 : 0.62), H * 0.64 * (LVW / LVH)); // logo width, px
  const k = LW / LVW; // logo units → px
  const LH = LVH * k;
  const lockCy = H * 0.47;
  const ox = cx - LW / 2; // logo origin, px
  const oy = lockCy - LH / 2;
  const orbX = ox + L.orbit.cx * k; // orbit centre: the camera flies through it
  const orbY = oy + L.orbit.cy * k;
  const reach = Math.hypot(Math.max(orbX, W - orbX), Math.max(orbY, H - orbY));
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
    LW,
    LH,
    ox,
    oy,
    orbX,
    orbY,
    lockCy,
    TG: Math.max(13, LH * 0.05),
    zEnd: (reach / (L.orbit.ry * k)) * 1.15, // zoom at which the orbit clears every corner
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
  const puffs = Array.from({ length: 18 }, (_, i) => ({
    a: random(`pa${i}`) * Math.PI * 2,
    s: 0.25 + random(`ps${i}`) * 0.75,
    r: 0.16 + random(`pr${i}`) * 0.16,
    o: 0.35 + random(`po${i}`) * 0.35,
  }));
  return { stars, city, puffs };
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
  const hudA = 1 - prog(t, 2.22, 2.48);
  // Punching through the cloud deck turns the whole frame white, and it stays white for the logo.
  const white = prog(t, 2.22, T.whiteout) ** 1.6;
  const fadeIn = eOut3(prog(t, 0, 0.4));

  // Web: the camera flies through the logo's orbit while the white plate fades onto the page.
  const pp = web ? prog(t, T.portal, T.end.web) : 0;
  const zoom = Math.exp(Math.log(G.zEnd) * eIn(pp));
  const plate = web ? 1 - eOut3(prog(t, T.portal + 0.05, T.end.web - 0.1)) : 1;
  // Film: a slow push-in while the end card holds
  const push = web ? 1 : 1 + 0.035 * eInOutSine(prog(t, 3.7, T.end.film));
  const pushStyle: CSSProperties = { transform: `scale(${push})`, transformOrigin: `${G.cx}px ${G.lockCy}px` };

  const world = `translate(${G.cx} ${G.cy + shake(t, fl, G)}) rotate(${fl.roll}) translate(0 ${fl.pitch * G.ppd})`;

  return (
    <AbsoluteFill style={{ overflow: "hidden", fontFamily: DISPLAY }}>
      {t < 2.62 && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <Defs />
          {showGround && <Ground t={t} G={G} S={S} fl={fl} world={world} />}
          {showGround && hudA > 0 && <Hud t={t} frame={frame} G={G} fl={fl} world={world} a={hudA} />}
          <Clouds t={t} G={G} S={S} />
          {/* fades in from the white loading cover */}
          {fadeIn < 1 && <rect width={W} height={H} fill="#ffffff" opacity={1 - fadeIn} />}
        </svg>
      )}
      {white > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: white * plate }} />}
      <div style={{ position: "absolute", inset: 0, ...pushStyle }}>
        <LogoBuild t={t} G={G} zoom={zoom} pp={pp} />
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

/* ═════════════════════════ 4. the logo builds on white ═════════════════════════ */
// Gradients and the globe's clip come from the generated logo markup (scripts/make_logo.py).
const LOGO_DEFS = L.pieces.defs.replaceAll("__P__", "pi-");
const piece = (k: keyof typeof L.pieces) => L.pieces[k].replaceAll("__P__", "pi-");
const PIECES = {
  globe: piece("globe"),
  orbit: piece("orbit"),
  p: piece("p"),
  a: piece("a"),
  delta: piece("delta"),
  purvi: piece("purvi"),
  aerospace: piece("aerospace"),
  rules: piece("ruleL") + piece("ruleR"),
  tagline: piece("tagline"),
  baseArc: piece("baseArc"),
};
const [, , LVW, LVH] = L.piecesViewBox.split(" ").map(Number);

function Piece({ html, a, x = 0, y = 0, s = 1, ox = 0, oy = 0, clip }: { html: string; a: number; x?: number; y?: number; s?: number; ox?: number; oy?: number; clip?: string }) {
  if (a <= 0) return null;
  return (
    <g
      opacity={Math.min(1, a)}
      transform={`translate(${x} ${y}) translate(${ox} ${oy}) scale(${s}) translate(${-ox} ${-oy})`}
      clipPath={clip ? `url(#${clip})` : undefined}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function LogoBuild({ t, G, zoom, pp }: { t: number; G: Layout; zoom: number; pp: number }) {
  if (t < T.ring - 0.1) return null;
  const { W, H, k, ox, oy, orbX, orbY } = G;
  const at = (a: number, b: number) => eOut3(prog(t, a, b));
  const globe = at(2.62, 3.25); // the gold globe rises into place
  const orbit = eInOut3(prog(t, 2.78, 3.4)); // the orbit sweeps on from the left
  const p = at(2.92, 3.38); // P slides in from the left
  const a = at(2.98, 3.44); // A from the right
  const delta = at(3.18, 3.55); // the gold delta drops under the A
  const word = at(T.word, T.word + 0.5); // PURVI rises out of a line
  const aero = at(3.36, 3.8);
  const rules = eInOut3(prog(t, 3.5, 4.0)); // gold rules draw outward
  const tag = at(T.tagline, T.tagline + 0.5);
  const arc = eInOut3(prog(t, 3.78, 4.3)); // base arc draws from the centre
  const glint = prog(t, 3.9, 4.45); // light runs across the globe once everything has landed
  const fade = 1 - eOut3(prog(t, T.portal + 0.2, T.end.web));
  // Zoom about the orbit centre (screen px) for the fly-through
  const zx = orbX - ox * 1;
  const zy = orbY - oy * 1;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }} opacity={pp > 0 ? fade : 1}>
      <g dangerouslySetInnerHTML={{ __html: LOGO_DEFS }} />
      <defs>
        <clipPath id="pi-orbit-wipe">
          <rect x={0} y={-60} width={LVW * orbit} height={LVH} />
        </clipPath>
        <clipPath id="pi-word-line">
          <rect x={0} y={560} width={LVW} height={180} />
        </clipPath>
        <clipPath id="pi-rules-wipe">
          <rect x={768 - 740 * rules} y={700} width={1480 * rules} height={200} />
        </clipPath>
        <clipPath id="pi-arc-wipe">
          <rect x={785 - 600 * arc} y={900} width={1200 * arc} height={LVH} />
        </clipPath>
        <clipPath id="pi-globe-clip">
          <rect x={0} y={-400} width={2000} height={652} />
        </clipPath>
        <linearGradient id="pi-glint" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".75" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g transform={`translate(${ox} ${oy}) translate(${zx} ${zy}) scale(${k * zoom}) translate(${-zx / k} ${-zy / k})`}>
        <Piece html={PIECES.orbit} a={orbit * 4} clip="pi-orbit-wipe" />
        <Piece html={PIECES.globe} a={globe} y={(1 - globe) * 90} s={lerp(0.86, 1, globe)} ox={L.globe.cx} oy={L.globe.cy} />
        {glint > 0 && glint < 1 && (
          <g clipPath="url(#pi-globe-clip)">
            <rect x={L.globe.cx - L.globe.r + lerp(-200, 2 * L.globe.r, glint)} y={0} width={160} height={260} fill="url(#pi-glint)" transform={`skewX(-20)`} opacity={Math.sin(glint * Math.PI) * 0.6} />
          </g>
        )}
        <Piece html={PIECES.p} a={p * 1.4} x={(1 - p) * -170} />
        <Piece html={PIECES.a} a={a * 1.4} x={(1 - a) * 170} />
        <Piece html={PIECES.delta} a={delta * 1.4} y={(1 - delta) * -70} />
        <g clipPath="url(#pi-word-line)">
          <Piece html={PIECES.purvi} a={word * 1.3} y={(1 - word) * 150} />
        </g>
        <Piece html={PIECES.aerospace} a={aero} y={(1 - aero) * 26} />
        <Piece html={PIECES.rules} a={rules > 0 ? 1 : 0} clip="pi-rules-wipe" />
        <Piece html={PIECES.tagline} a={tag} y={(1 - tag) * 22} />
        <Piece html={PIECES.baseArc} a={arc > 0 ? 1 : 0} clip="pi-arc-wipe" />
      </g>
    </svg>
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
          top: G.oy + G.LH + G.H * 0.04,
          textAlign: "center",
          fontFamily: MONO,
          fontSize: Math.max(12, G.TG * 0.62),
          letterSpacing: "0.32em",
          color: C.slate,
          opacity: a,
        }}
      >
        WWW.PURVIAERO.COM
      </div>
      {out > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: out }} />}
    </>
  );
}
