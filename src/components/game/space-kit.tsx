import { useId, useMemo, type CSSProperties, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { TONES, type Tone } from "@/lib/tones";
import { cn } from "@/lib/utils";

/**
 * The space kit: deep-field pieces drawn in SVG and CSS. Colours come from the tokens in
 * src/styles.css (--space-*, --star, --gold*, and the page tone --t), so everything works in
 * light and dark mode and needs no image files. The sx-* motion classes stop under
 * prefers-reduced-motion.
 */

function r1(n: number): number {
  return Math.round(n * 10) / 10;
}

/** A small seeded random generator, so a drawing is the same on every visit. */
function seeded(seed: string): () => number {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ (ch.codePointAt(0) ?? 0), 16777619) >>> 0;
  return () => {
    h = (h + 0x6d2b79f5) >>> 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Dust {
  x: number;
  y: number;
  r: number;
  o: number;
  twinkle: boolean;
}

function starDust(seed: string, width: number, height: number, count: number): Dust[] {
  const rnd = seeded(seed);
  return Array.from({ length: count }, (_, i) => ({
    x: r1(rnd() * width),
    y: r1(rnd() * height),
    r: r1(0.4 + rnd() * rnd() * 1.6),
    o: r1(0.25 + rnd() * 0.7),
    twinkle: i % 6 === 0,
  }));
}

function DustLayer({ stars }: { stars: readonly Dust[] }) {
  return (
    <g fill="var(--star)">
      {stars.map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r}
          opacity={s.o}
          className={s.twinkle ? "sx-twinkle" : undefined}
          style={s.twinkle ? { animationDelay: `${(i % 7) * 0.65}s` } : undefined}
        />
      ))}
    </g>
  );
}

/** A small four-point star, like a bright star in a telescope photo. */
function BrightStar({ x, y, size = 7 }: { x: number; y: number; size?: number }) {
  const s = size;
  return (
    <g transform={`translate(${x} ${y})`} fill="var(--star)" className="sx-twinkle">
      <path
        d={`M0 ${-s} L${s * 0.12} ${-s * 0.12} L${s} 0 L${s * 0.12} ${s * 0.12} L0 ${s} L${-s * 0.12} ${s * 0.12} L${-s} 0 L${-s * 0.12} ${-s * 0.12} Z`}
      />
      <circle r={s * 0.22} />
    </g>
  );
}

/* ------------------------------------------------------------- Progress bar */

/**
 * A slim progress track with a bright point at the leading edge. `value` is 0 to 100.
 * `caption` adds a line above it; `detail` replaces the percentage on the right of that line.
 */
export function ProgressTrack({
  value,
  label,
  tone,
  caption,
  detail,
  className,
}: {
  value: number;
  label?: string;
  tone?: Tone;
  caption?: ReactNode;
  detail?: ReactNode;
  className?: string;
}) {
  const v = Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
  const pct = Math.round(v);
  return (
    <div className={className}>
      {caption !== undefined ? (
        <div className="sx-progress-head">
          <span>{caption}</span>
          <span className="sx-progress-value">{detail ?? `${pct}%`}</span>
        </div>
      ) : null}
      <div
        className={cn("ac-bar", tone ? TONES[tone].tone : null)}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        {...(label ? { "aria-label": label } : {})}
      >
        <span style={{ width: `${r1(v)}%` }} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ Navigation */

/** A navigation ring. On the current page it turns gold and a small moon orbits it. */
export function NavOrb({
  icon: Icon,
  active = false,
  size = 44,
}: {
  icon: LucideIcon;
  active?: boolean;
  size?: number;
}) {
  return (
    <span className="sx-orb" data-active={active} style={{ width: size, height: size }}>
      <Icon aria-hidden="true" strokeWidth={1.6} />
      {active ? <span className="sx-orb-moon" aria-hidden="true" /> : null}
    </span>
  );
}

/** A small ringed planet with a moon going round it. Used as the home mark and in empty states. */
export function OrbitMark({
  size = 48,
  tone = "gold",
  className,
}: {
  size?: number;
  tone?: Tone;
  className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={cn(TONES[tone].tone, className)}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={`${uid}-planet`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" style={{ stopColor: "var(--t-hi)" }} />
          <stop offset="0.6" style={{ stopColor: "var(--t)" }} />
          <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--t) 55%, black)" }} />
        </radialGradient>
      </defs>
      <circle
        cx={32}
        cy={32}
        r={28}
        fill="none"
        stroke="var(--t)"
        strokeOpacity={0.35}
        strokeDasharray="1.5 4.5"
      />
      <path
        d="M9 32 A23 6.5 0 0 1 55 32"
        transform="rotate(-18 32 32)"
        fill="none"
        stroke="var(--t-hi)"
        strokeOpacity={0.55}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <circle cx={32} cy={32} r={12.5} fill={`url(#${uid}-planet)`} />
      <path
        d="M9 32 A23 6.5 0 0 0 55 32"
        transform="rotate(-18 32 32)"
        fill="none"
        stroke="var(--t-hi)"
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <g className="sx-orbit">
        <circle cx={32} cy={4} r={2.6} fill="var(--sky-hi)" />
      </g>
    </svg>
  );
}

/* ---------------------------------------------------------- Constellation */

/**
 * A constellation that is always the same for the same `seed` (each page passes its path).
 * Seven stars, joined nearest-neighbour from the left, with one cross line for shape.
 * Lines and stars use currentColor.
 */
export function Constellation({ seed, className }: { seed: string; className?: string }) {
  const shape = useMemo(() => {
    const rnd = seeded(`constellation|${seed}`);
    const pts: [number, number][] = [];
    let guard = 0;
    while (pts.length < 7 && guard < 400) {
      guard += 1;
      const p: [number, number] = [r1(16 + rnd() * 208), r1(14 + rnd() * 112)];
      if (pts.every(([x, y]) => Math.hypot(x - p[0], y - p[1]) > 36)) pts.push(p);
    }
    const order: number[] = [];
    const left = new Set(pts.map((_, i) => i));
    let at = pts.reduce((best, p, i) => (p[0] < (pts[best]?.[0] ?? Infinity) ? i : best), 0);
    while (left.size > 0) {
      order.push(at);
      left.delete(at);
      let next = -1;
      let dist = Infinity;
      for (const j of left) {
        const a = pts[at];
        const b = pts[j];
        if (!a || !b) continue;
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (d < dist) {
          dist = d;
          next = j;
        }
      }
      if (next < 0) break;
      at = next;
    }
    const links: [number, number][] = [];
    for (let i = 1; i < order.length; i += 1) {
      const a = order[i - 1];
      const b = order[i];
      if (a !== undefined && b !== undefined) links.push([a, b]);
    }
    const cross1 = order[1];
    const cross2 = order[4];
    if (cross1 !== undefined && cross2 !== undefined) links.push([cross1, cross2]);
    return { pts, links, bright: order[2] ?? 0 };
  }, [seed]);
  const dust = useMemo(() => starDust(`dust|${seed}`, 240, 140, 26), [seed]);

  return (
    <svg viewBox="0 0 240 140" className={className} aria-hidden="true" focusable="false">
      <DustLayer stars={dust} />
      <g stroke="currentColor" strokeWidth={0.9} strokeLinecap="round" opacity={0.42}>
        {shape.links.map(([a, b]) => {
          const p = shape.pts[a];
          const q = shape.pts[b];
          return p && q ? <line key={`${a}-${b}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} /> : null;
        })}
      </g>
      <g fill="currentColor">
        {shape.pts.map(([x, y], i) =>
          i === shape.bright ? (
            <g key={i} transform={`translate(${x} ${y})`} className="sx-twinkle">
              <path d="M0 -9 L1 -1 L9 0 L1 1 L0 9 L-1 1 L-9 0 L-1 -1 Z" />
              <circle r={2.6} />
            </g>
          ) : (
            <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2.4 : 1.7} opacity={0.9} />
          ),
        )}
      </g>
    </svg>
  );
}

/* ----------------------------------------------------------------- Scenes */

/**
 * A black hole at the bottom of a spacetime well: grid rings that sink faster near the centre,
 * an accretion disk that passes behind and in front of the hole, and a lensed arc above it.
 * Fills its box; the hole stays on the right so text can sit on the left.
 */
export function SceneDeepField({ seed = "deep-field" }: { seed?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `${uid}-${name}`;
  const dust = useMemo(() => starDust(seed, 800, 300, 110), [seed]);
  const cx = 590;
  const rings = useMemo(
    () =>
      Array.from({ length: 10 }, (_, k) => {
        const rx = 300 - k * 26;
        return { rx, ry: r1(rx * 0.2), cy: r1(96 + (6200 / rx - 20.7)) };
      }),
    [],
  );
  const spokes = useMemo(
    () =>
      Array.from({ length: 16 }, (_, s) => {
        const a = (s / 16) * Math.PI * 2;
        return rings
          .map((g) => `${r1(cx + g.rx * Math.cos(a))},${r1(g.cy + g.ry * Math.sin(a))}`)
          .join(" ");
      }),
    [rings],
  );

  return (
    <svg
      viewBox="0 0 800 300"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={id("bg")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--space-1)" }} />
          <stop offset="1" style={{ stopColor: "var(--space-0)" }} />
        </linearGradient>
        <radialGradient id={id("tint")} cx="0.74" cy="0.6" r="0.55">
          <stop offset="0" style={{ stopColor: "var(--t)", stopOpacity: 0.42 }} />
          <stop offset="1" style={{ stopColor: "var(--t)", stopOpacity: 0 }} />
        </radialGradient>
        <linearGradient id={id("disk")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: "var(--gold-hi)", stopOpacity: 0.25 }} />
          <stop offset="0.5" style={{ stopColor: "var(--gold-hi)" }} />
          <stop offset="1" style={{ stopColor: "var(--gold)", stopOpacity: 0.35 }} />
        </linearGradient>
        <radialGradient id={id("halo")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" style={{ stopColor: "var(--gold)", stopOpacity: 0.32 }} />
          <stop offset="1" style={{ stopColor: "var(--gold)", stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      <rect width={800} height={300} fill={`url(#${id("bg")})`} />
      <rect width={800} height={300} fill={`url(#${id("tint")})`} />
      <DustLayer stars={dust} />
      <BrightStar x={712} y={52} />
      <BrightStar x={468} y={36} size={5} />
      <g fill="none" stroke="var(--star)" strokeWidth={1}>
        {spokes.map((points, i) => (
          <polyline key={`s${i}`} points={points} opacity={0.1} />
        ))}
        {rings.map((g, k) => (
          <ellipse key={k} cx={cx} cy={g.cy} rx={g.rx} ry={g.ry} opacity={r1(0.08 + k * 0.035)} />
        ))}
      </g>
      <g transform={`translate(${cx} 188) rotate(-6)`}>
        <ellipse rx={96} ry={22} fill={`url(#${id("halo")})`} />
        <path
          d="M-80 0 A80 15 0 0 1 80 0"
          fill="none"
          stroke={`url(#${id("disk")})`}
          strokeWidth={3.2}
        />
        <path
          d="M-80 0 A80 15 0 0 1 80 0"
          fill="none"
          stroke="var(--gold-hi)"
          strokeWidth={1}
          strokeDasharray="3 9"
          className="sx-flow"
          opacity={0.7}
        />
        <circle r={22} fill="var(--space-void)" />
        <circle r={23.5} fill="none" stroke="var(--gold-hi)" strokeWidth={1.4} />
        <path
          d="M-34 -4 A34 30 0 0 1 34 -4"
          fill="none"
          stroke={`url(#${id("disk")})`}
          strokeWidth={1.6}
          opacity={0.8}
        />
        <path
          d="M-80 0 A80 15 0 0 0 80 0"
          fill="none"
          stroke={`url(#${id("disk")})`}
          strokeWidth={3.8}
        />
        <path
          d="M-80 0 A80 15 0 0 0 80 0"
          fill="none"
          stroke="var(--gold-hi)"
          strokeWidth={1.2}
          strokeDasharray="3 9"
          className="sx-flow"
        />
      </g>
    </svg>
  );
}

/**
 * An orbital station over the edge of a planet: a ring on spokes round a hub, a solar-panel
 * truss, lit windows that travel round the ring, and blinking docking lights. The Shop banner.
 */
export function SceneStation() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `${uid}-${name}`;
  const dust = useMemo(() => starDust("station", 800, 300, 90), []);
  const sx = 600;
  const sy = 120;
  const spokes = [0, 60, 120, 180, 240, 300].map((deg) => {
    const a = (deg / 180) * Math.PI;
    return [r1(sx + 142 * Math.cos(a)), r1(sy + 38 * Math.sin(a))] as const;
  });
  const panels = [-78, -48, 22, 52];

  return (
    <svg
      viewBox="0 0 800 300"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={id("bg")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--space-1)" }} />
          <stop offset="1" style={{ stopColor: "var(--space-0)" }} />
        </linearGradient>
        <radialGradient id={id("tint")} cx="0.78" cy="0.3" r="0.6">
          <stop offset="0" style={{ stopColor: "var(--t)", stopOpacity: 0.36 }} />
          <stop offset="1" style={{ stopColor: "var(--t)", stopOpacity: 0 }} />
        </radialGradient>
        <linearGradient id={id("planet")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--sky)" }} />
          <stop offset="0.08" style={{ stopColor: "var(--space-2)" }} />
          <stop offset="0.3" style={{ stopColor: "var(--space-0)" }} />
        </linearGradient>
      </defs>
      <rect width={800} height={300} fill={`url(#${id("bg")})`} />
      <rect width={800} height={300} fill={`url(#${id("tint")})`} />
      <DustLayer stars={dust} />
      <circle cx={440} cy={900} r={640} fill={`url(#${id("planet")})`} />
      <circle
        cx={440}
        cy={900}
        r={641}
        fill="none"
        stroke="var(--sky-hi)"
        strokeWidth={1.5}
        opacity={0.7}
      />

      <g strokeLinecap="round">
        <path
          d={`M${sx - 150} ${sy} A150 40 0 0 1 ${sx + 150} ${sy}`}
          fill="none"
          stroke="var(--space-hull)"
          strokeWidth={11}
          opacity={0.75}
        />
        {spokes.map(([x, y], i) => (
          <line key={i} x1={sx} y1={sy} x2={x} y2={y} stroke="var(--space-hull)" strokeWidth={3} />
        ))}
        <line
          x1={sx}
          y1={sy - 38}
          x2={sx}
          y2={sy - 80}
          stroke="var(--space-hull-hi)"
          strokeWidth={1.4}
        />
        <line
          x1={sx - 82}
          y1={sy - 58}
          x2={sx + 82}
          y2={sy - 58}
          stroke="var(--space-hull-hi)"
          strokeWidth={1.6}
        />
        {panels.map((dx) => (
          <g key={dx}>
            <rect
              x={sx + dx}
              y={sy - 64}
              width={26}
              height={12}
              rx={1.5}
              style={{
                fill: "color-mix(in oklab, var(--sky) 42%, var(--space-1))",
                stroke: "var(--space-hull-hi)",
                strokeWidth: 0.8,
              }}
            />
            <line
              x1={sx + dx + 13}
              y1={sy - 64}
              x2={sx + dx + 13}
              y2={sy - 52}
              stroke="var(--space-hull-hi)"
              strokeWidth={0.6}
            />
          </g>
        ))}
        <rect x={sx - 14} y={sy - 38} width={28} height={76} rx={7} fill="var(--space-hull)" />
        <rect
          x={sx - 10}
          y={sy - 34}
          width={6}
          height={68}
          rx={3}
          fill="var(--space-hull-hi)"
          opacity={0.5}
        />
        <circle cx={sx} cy={sy - 82} r={2.4} fill="var(--gold-hi)" className="sx-blink" />
        <path
          d={`M${sx - 150} ${sy} A150 40 0 0 0 ${sx + 150} ${sy}`}
          fill="none"
          stroke="var(--space-hull)"
          strokeWidth={11}
        />
        <path
          d={`M${sx - 150} ${sy} A150 40 0 0 0 ${sx + 150} ${sy}`}
          fill="none"
          stroke="var(--gold-hi)"
          strokeWidth={2}
          strokeDasharray="3 9"
          className="sx-flow"
        />
        <circle
          cx={sx - 150}
          cy={sy}
          r={3}
          fill="var(--sky-hi)"
          className="sx-blink"
          style={{ animationDelay: "0.6s" }}
        />
        <circle
          cx={sx + 150}
          cy={sy}
          r={3}
          fill="var(--gold-hi)"
          className="sx-blink"
          style={{ animationDelay: "1.2s" }}
        />
      </g>

      <line
        x1={344}
        y1={142}
        x2={424}
        y2={170}
        stroke="var(--star)"
        strokeWidth={1}
        strokeDasharray="2 4"
        opacity={0.35}
      />
      <path d="M428 168 L442 174 L428 180 L431 174 Z" fill="var(--star)" opacity={0.9} />
    </svg>
  );
}

/* --------------------------------------------------------------- Wormhole */

const TUNNEL = Array.from({ length: 11 }, (_, i) => ({
  delay: r1(-(i * 4.8) / 11),
  scale: Math.round(1.15 * 0.76 ** i * 100) / 100,
}));

/**
 * A wormhole seen head-on: rings fall toward a bent throat and a gold photon ring.
 * `fast` speeds the fall (while a draw is running). Under reduced motion the rings stand still
 * at fixed depths.
 */
export function Wormhole({ fast = false, className }: { fast?: boolean; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const dust = useMemo(() => starDust("wormhole", 240, 240, 60), []);
  return (
    <svg
      viewBox="0 0 240 240"
      className={cn("sx-wormhole", className)}
      data-fast={fast}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={`${uid}-bg`} cx="0.55" cy="0.46" r="0.6">
          <stop offset="0" style={{ stopColor: "var(--space-void)" }} />
          <stop offset="0.55" style={{ stopColor: "var(--space-1)" }} />
          <stop offset="1" style={{ stopColor: "var(--space-0)" }} />
        </radialGradient>
        <clipPath id={`${uid}-clip`}>
          <circle cx={120} cy={120} r={119} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid}-clip)`}>
        <rect width={240} height={240} fill={`url(#${uid}-bg)`} />
        <DustLayer stars={dust} />
        <g className="sx-tunnel" fill="none" strokeWidth={1.2}>
          {TUNNEL.map((t, i) => (
            <ellipse
              key={i}
              cx={120}
              cy={128}
              rx={112}
              ry={50}
              vectorEffect="non-scaling-stroke"
              stroke={i % 3 === 0 ? "var(--sky-hi)" : "var(--gold-hi)"}
              style={{ animationDelay: `${t.delay}s`, "--s": t.scale } as CSSProperties}
            />
          ))}
        </g>
        <circle cx={132} cy={110} r={12} fill="var(--space-void)" />
        <circle cx={132} cy={110} r={13.5} fill="none" stroke="var(--gold-hi)" strokeWidth={1.2} />
      </g>
      <circle cx={120} cy={120} r={119} fill="none" stroke="var(--space-line)" />
    </svg>
  );
}
