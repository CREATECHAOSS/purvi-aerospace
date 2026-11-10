/**
 * "From the hub": the Purvi Aerospace LLC landing intro. Bright, on white, like the site.
 *
 * One Remotion composition, two outputs:
 *  - variant "web":  plays over the site on a visitor's first page view (via @remotion/player) and
 *                    ends by flying through the logo's orbit while the white fades into the live page.
 *  - variant "film": the same sequence as a standalone video with an end card, for social / LinkedIn.
 *                    Preview and render it in Remotion Studio (`npm run motion`).
 *
 * Every measurement derives from the composition's width/height, so the site renders it at the
 * visitor's exact viewport size, from portrait phones up to ultrawide.
 *
 * Beats: a gold dotted globe turns to the UAE → flights launch from the hub to cities across
 * Europe, Africa and Asia while "Consumables. Chemicals. Spares." set in → the globe settles into
 * the logo's gold globe → the orbit sweeps round, P and A slide together over the gold delta →
 * PURVI, AEROSPACE LLC between gold rules, the tagline and the base arc → through the orbit onto
 * the page (web) or end card (film). The logo always sits on white (boss's rule).
 */
import { useMemo, type CSSProperties } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import L from "../lib/logo.json";
import landDots from "../lib/land-dots.json";

export type IntroVariant = "web" | "film";
export type IntroProps = { variant: IntroVariant };

/** Timeline, in seconds. */
export const T = {
  fps: 60,
  words: 0.55, // first of the three words
  settle: 2.25, // the globe starts moving into the logo
  ring: 2.7, // logo build starts
  word: 3.12, // PURVI
  tagline: 3.62,
  portal: 4.5,
  end: { web: 5.3, film: 7 } as Record<IntroVariant, number>,
};
export const introFrames = (v: IntroVariant) => Math.round(T.end[v] * T.fps);

const C = {
  navy: "#04165a",
  blue: "#0e4db5",
  gold: "#9c6f1a",
  goldHi: "#d2a84a",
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
const D = Math.PI / 180;

/* ───────────── the world ───────────── */
const LAND = landDots as number[];
const DOTS: [number, number][] = [];
for (let i = 0; i < LAND.length; i += 2) DOTS.push([LAND[i], LAND[i + 1]]);

const HUB = { lat: 25.25, lon: 55.36 }; // DXB
const CITIES = [
  { code: "LHR", lat: 51.47, lon: -0.45 },
  { code: "BOM", lat: 19.09, lon: 72.87 },
  { code: "NBO", lat: -1.32, lon: 36.93 },
  { code: "SIN", lat: 1.36, lon: 103.99 },
  { code: "IST", lat: 41.26, lon: 28.74 },
  { code: "JNB", lat: -26.14, lon: 28.25 },
  { code: "HKG", lat: 22.31, lon: 113.91 },
  { code: "FRA", lat: 50.03, lon: 8.57 },
  { code: "CAI", lat: 30.12, lon: 31.41 },
];
type V3 = [number, number, number];
const vec = (lat: number, lon: number): V3 => [Math.cos(lat * D) * Math.cos(lon * D), Math.cos(lat * D) * Math.sin(lon * D), Math.sin(lat * D)];

/** Great-circle points from the hub, lifted into an arc. */
function route(c: { lat: number; lon: number }) {
  const a = vec(HUB.lat, HUB.lon);
  const b = vec(c.lat, c.lon);
  const om = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));
  const pts: V3[] = [];
  for (let i = 0; i <= 40; i++) {
    const f = i / 40;
    const s1 = Math.sin((1 - f) * om) / Math.sin(om);
    const s2 = Math.sin(f * om) / Math.sin(om);
    const h = 1 + 0.16 * Math.sin(Math.PI * f) * Math.min(1, om / 0.9);
    pts.push([(a[0] * s1 + b[0] * s2) * h, (a[1] * s1 + b[1] * s2) * h, (a[2] * s1 + b[2] * s2) * h]);
  }
  return pts;
}
const ROUTES = CITIES.map((c, i) => ({ ...c, pts: route(c), t0: 0.35 + i * 0.16 }));

/** Orthographic camera looking at (lat0, lon0): screen offsets at unit radius (y down) and depth. */
function camera(lat0: number, lon0: number) {
  const sl = Math.sin(lat0 * D);
  const cl = Math.cos(lat0 * D);
  const so = Math.sin(lon0 * D);
  const co = Math.cos(lon0 * D);
  return ([x, y, z]: V3) => {
    const x1 = x * co + y * so; // toward the viewer at lon0
    const y1 = -x * so + y * co; // east
    return { x: y1, y: -(-x1 * sl + z * cl), z: x1 * cl + z * sl };
  };
}

/* ───────────── layout, from the composition size ───────────── */
function layout(W: number, H: number) {
  const portrait = H > W * 1.05;
  const m = Math.min(W, H);
  const u = m / 100;
  const cx = W / 2;
  // The full stacked logo (lib/logo.json pieces, in their own units), centred.
  const [, , LVW, LVH] = L.piecesViewBox.split(" ").map(Number);
  const LW = Math.min(W * (portrait ? 0.86 : 0.62), H * 0.64 * (LVW / LVH)); // logo width, px
  const k = LW / LVW; // logo units → px
  const LH = LVH * k;
  const lockCy = H * 0.47;
  const ox = cx - LW / 2; // logo origin, px
  const oy = lockCy - LH / 2;
  const orbX = ox + L.orbit.cx * k; // the camera flies through the orbit
  const orbY = oy + L.orbit.cy * k;
  const reach = Math.hypot(Math.max(orbX, W - orbX), Math.max(orbY, H - orbY));
  // The opening globe, and where it lands: the logo's own globe.
  const g0 = portrait ? { x: cx, y: H * 0.36, r: W * 0.4 } : { x: W * 0.67, y: H * 0.5, r: H * 0.39 };
  const g1 = { x: ox + L.globe.cx * k, y: oy + L.globe.cy * k, r: L.globe.r * k };
  return {
    W,
    H,
    portrait,
    u,
    cx,
    k,
    LW,
    LH,
    ox,
    oy,
    orbX,
    orbY,
    lockCy,
    g0,
    g1,
    TG: Math.max(13, LH * 0.05),
    zEnd: (reach / (L.orbit.ry * k)) * 1.15, // zoom at which the orbit clears every corner
  };
}
type Layout = ReturnType<typeof layout>;

/* ═════════════════════════ composition ═════════════════════════ */
export const PurviIntro = ({ variant }: IntroProps) => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const t = frame / fps;
  const G = useMemo(() => layout(W, H), [W, H]);
  const web = variant === "web";

  // Web: the camera flies through the logo's orbit while the white fades onto the page.
  const pp = web ? prog(t, T.portal, T.end.web) : 0;
  const zoom = Math.exp(Math.log(G.zEnd) * eIn(pp));
  const plate = web ? 1 - eOut3(prog(t, T.portal + 0.05, T.end.web - 0.1)) : 1;
  // Film: a slow push-in while the end card holds
  const push = web ? 1 : 1 + 0.035 * eInOutSine(prog(t, 3.7, T.end.film));
  const pushStyle: CSSProperties = { transform: `scale(${push})`, transformOrigin: `${G.cx}px ${G.lockCy}px` };

  return (
    <AbsoluteFill style={{ overflow: "hidden", fontFamily: DISPLAY }}>
      <AbsoluteFill style={{ background: "#ffffff", opacity: plate }} />
      <Backdrop t={t} G={G} a={plate} />
      {t < 3.05 && <Hub t={t} G={G} />}
      {t < 2.6 && <Words t={t} G={G} />}
      <div style={{ position: "absolute", inset: 0, ...pushStyle }}>
        <LogoBuild t={t} G={G} zoom={zoom} pp={pp} />
      </div>
      {!web && <EndCard t={t} G={G} />}
    </AbsoluteFill>
  );
};

/* ───────────── a faint drafting grid and a soft blue glow, so the white isn't flat ───────────── */
function Backdrop({ t, G, a }: { t: number; G: Layout; a: number }) {
  const { W, H, u } = G;
  const s = Math.max(40, u * 6);
  const drift = (t * s * 0.25) % s;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: a }}>
      <defs>
        <pattern id="pi-grid" width={s} height={s} patternUnits="userSpaceOnUse" patternTransform={`translate(${-drift} 0)`}>
          <path d={`M${s} 0H0V${s}`} fill="none" stroke={C.navy} strokeOpacity=".05" strokeWidth="1" />
        </pattern>
        <radialGradient id="pi-vignette" cx=".5" cy=".45" r=".6">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="1" />
        </radialGradient>
        <radialGradient id="pi-blue" cx=".62" cy=".45" r=".5">
          <stop offset="0" stopColor={C.blue} stopOpacity=".07" />
          <stop offset="1" stopColor={C.blue} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#pi-grid)" />
      <rect width={W} height={H} fill="url(#pi-vignette)" />
      <rect width={W} height={H} fill="url(#pi-blue)" />
    </svg>
  );
}

/* ═════════════════════════ 1. the hub: a gold globe and flights out of the UAE ═════════════════════════ */
function Hub({ t, G }: { t: number; G: Layout }) {
  const { W, H, g0, g1 } = G;
  const appear = eOut3(prog(t, 0, 0.6));
  const settle = eInOut3(prog(t, T.settle, 2.85)); // into the logo's globe
  const gx = lerp(g0.x, g1.x, settle);
  const gy = lerp(g0.y, g1.y, settle);
  const R = lerp(g0.r, g1.r, settle) * lerp(0.86, 1, appear);
  // Turns to bring the Gulf to the front, then on toward the logo globe's Europe-and-Africa view.
  const lon0 = lerp(95, 52, eOut3(prog(t, 0, 1.6))) - 26 * eInOut3(prog(t, 1.9, 2.85));
  const lat0 = lerp(8, 20, eOut3(prog(t, 0, 1.6)));
  const cam = camera(lat0, lon0);
  const dotsA = appear * (1 - prog(t, 2.5, 2.85)); // hand over to the logo's globe
  const routesA = 1 - prog(t, 2.2, 2.5);

  // Land dots, bucketed by depth so each bucket is one path.
  const buckets = ["", "", ""];
  const r0 = Math.max(0.8, R * 0.0055);
  for (const [lat, lon] of DOTS) {
    const p = cam(vec(lat, lon));
    if (p.z <= 0) continue;
    const b = p.z > 0.66 ? 2 : p.z > 0.33 ? 1 : 0;
    const x = gx + p.x * R;
    const y = gy + p.y * R;
    const r = (r0 * (0.7 + 0.5 * p.z)).toFixed(2);
    buckets[b] += `M${(x - +r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${(2 * +r).toFixed(2)} 0a${r} ${r} 0 1 0 ${(-2 * +r).toFixed(2)} 0`;
  }

  const hub = cam(vec(HUB.lat, HUB.lon));
  const hubX = gx + hub.x * R;
  const hubY = gy + hub.y * R;
  const sw = Math.max(1.2, R * 0.006);

  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="pi-sphere" cx=".38" cy=".32" r=".75">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e6ecf6" />
        </radialGradient>
        <linearGradient id="pi-dots" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.goldHi} />
          <stop offset=".55" stopColor={C.gold} />
          <stop offset="1" stopColor="#7a5410" />
        </linearGradient>
      </defs>
      <g opacity={dotsA}>
        <circle cx={gx} cy={gy} r={R} fill="url(#pi-sphere)" stroke={C.navy} strokeOpacity=".12" strokeWidth={Math.max(1, R * 0.004)} />
        {/* a meridian and the equator, drafted */}
        <ellipse cx={gx} cy={gy} rx={R * 0.42} ry={R} fill="none" stroke={C.navy} strokeOpacity=".06" />
        <ellipse cx={gx} cy={gy} rx={R} ry={R * 0.3} fill="none" stroke={C.navy} strokeOpacity=".06" />
        {buckets.map((d, i) => (
          <path key={i} d={d} fill="url(#pi-dots)" opacity={[0.35, 0.65, 1][i]} />
        ))}
      </g>
      <g opacity={routesA * appear}>
        {ROUTES.map((r) => {
          const head = eOut3(prog(t, r.t0, r.t0 + 0.75));
          if (head <= 0) return null;
          const n = Math.max(2, Math.round(head * (r.pts.length - 1)) + 1);
          let d = "";
          let last = { x: 0, y: 0, vis: false };
          for (let i = 0; i < n; i++) {
            const p = cam(r.pts[i]);
            const vis = p.z > -0.05;
            const x = gx + p.x * R;
            const y = gy + p.y * R;
            if (vis) d += `${last.vis ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
            last = { x, y, vis };
          }
          const landed = prog(t, r.t0 + 0.75, r.t0 + 1.25);
          const end = cam(vec(r.lat, r.lon));
          const ex = gx + end.x * R;
          const ey = gy + end.y * R;
          return (
            <g key={r.code}>
              <path d={d} fill="none" stroke={C.navy} strokeOpacity={lerp(0.85, 0.35, landed)} strokeWidth={sw} strokeLinecap="round" />
              {head < 1 && last.vis && (
                <>
                  <circle cx={last.x} cy={last.y} r={Math.max(4, R * 0.022)} fill={C.blue} opacity=".18" />
                  <circle cx={last.x} cy={last.y} r={Math.max(1.8, R * 0.009)} fill={C.navy} />
                </>
              )}
              {head >= 1 && end.z > 0 && landed < 1 && (
                <circle cx={ex} cy={ey} r={Math.max(2, R * 0.01) + landed * R * 0.06} fill="none" stroke={C.gold} strokeWidth={Math.max(1, R * 0.004)} opacity={1 - landed} />
              )}
              {head >= 1 && end.z > 0.2 && (
                <text x={ex + R * 0.025} y={ey - R * 0.02} fontFamily={MONO} fontSize={Math.max(10, R * 0.034)} fill={C.slate} opacity={Math.min(1, landed * 3)}>
                  {r.code}
                </text>
              )}
            </g>
          );
        })}
        {hub.z > 0 && (
          <g>
            {[0, 0.5].map((o) => {
              const pulse = (t * 0.9 + o) % 1;
              return <circle key={o} cx={hubX} cy={hubY} r={Math.max(4, R * 0.02) + pulse * R * 0.09} fill="none" stroke={C.gold} strokeWidth={Math.max(1.2, R * 0.005)} opacity={1 - pulse} />;
            })}
            <circle cx={hubX} cy={hubY} r={Math.max(3.5, R * 0.017)} fill={C.gold} />
            <circle cx={hubX} cy={hubY} r={Math.max(1.4, R * 0.007)} fill="#ffffff" />
            <text x={hubX + R * 0.035} y={hubY + R * 0.06} fontFamily={MONO} fontWeight={600} fontSize={Math.max(11, R * 0.04)} fill={C.navy} letterSpacing=".08em">
              UAE HUB
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}

/* ───────────── what we move: three words, set in one after another ───────────── */
function Words({ t, G }: { t: number; G: Layout }) {
  const { W, H, portrait, u } = G;
  const words = ["Consumables.", "Chemicals.", "Spares."];
  const fs = portrait ? W * 0.1 : Math.min(H * 0.085, W * 0.055);
  const out = 1 - eOut3(prog(t, 2.05, 2.4));
  const x = portrait ? 0 : W * 0.08;
  const y0 = portrait ? H * 0.68 : H * 0.5 - fs * 1.6;
  const sub = eOut3(prog(t, 1.5, 1.95));
  const col: CSSProperties = { position: "absolute", left: x, width: portrait ? W : undefined, textAlign: portrait ? "center" : "left" };
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out }}>
      {words.map((w, i) => {
        const a = eOut3(prog(t, T.words + i * 0.28, T.words + i * 0.28 + 0.45));
        return (
          <div
            key={w}
            style={{
              ...col,
              top: y0 + i * fs * 1.08,
              fontFamily: DISPLAY,
              fontStretch: "112%",
              fontWeight: 800,
              fontSize: fs,
              lineHeight: 1,
              letterSpacing: "-0.02em",
              color: i === 2 ? C.blue : C.navy,
              opacity: a,
              transform: `translateY(${(1 - a) * fs * 0.5}px)`,
            }}
          >
            {w}
          </div>
        );
      })}
      <div
        style={{
          ...col,
          top: y0 + 3 * fs * 1.08 + fs * 0.35,
          fontFamily: MONO,
          fontSize: Math.max(12, u * 1.7),
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          color: C.gold,
          opacity: sub,
        }}
      >
        Shipped worldwide from the UAE
      </div>
    </div>
  );
}

/* ═════════════════════════ 2. the logo builds on white ═════════════════════════ */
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

function Piece({ html, a, x = 0, y = 0, clip }: { html: string; a: number; x?: number; y?: number; clip?: string }) {
  if (a <= 0) return null;
  return <g opacity={Math.min(1, a)} transform={`translate(${x} ${y})`} clipPath={clip ? `url(#${clip})` : undefined} dangerouslySetInnerHTML={{ __html: html }} />;
}

function LogoBuild({ t, G, zoom, pp }: { t: number; G: Layout; zoom: number; pp: number }) {
  if (t < 2.5) return null;
  const { W, H, k, ox, oy, orbX, orbY } = G;
  const at = (a: number, b: number) => eOut3(prog(t, a, b));
  const globe = at(2.55, 2.95); // takes over from the dotted globe, which has flown into place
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
  // Zoom about the orbit centre for the fly-through
  const zx = orbX - ox;
  const zy = orbY - oy;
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
        <Piece html={PIECES.globe} a={globe} />
        {glint > 0 && glint < 1 && (
          <g clipPath="url(#pi-globe-clip)">
            <rect x={L.globe.cx - L.globe.r + lerp(-200, 2 * L.globe.r, glint)} y={0} width={160} height={260} fill="url(#pi-glint)" transform="skewX(-20)" opacity={Math.sin(glint * Math.PI) * 0.6} />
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
