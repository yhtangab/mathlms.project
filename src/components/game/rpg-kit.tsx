import { useId, type CSSProperties, type ReactNode } from "react";

/**
 * The RPG kit: hand-built vector versions of the carved-wood pieces in the teacher's reference
 * sheet. Everything here is SVG or CSS, so it scales, takes no download and works in dark mode.
 * Colours are the --rk-* tokens in src/styles.css.
 *
 * Painted artwork (characters, scenes) cannot be made in code. Where the teacher has a painted
 * image, src/lib/art.ts points to it and these pieces act as its frame or as the fallback.
 */

const OUT = "var(--rk-outline)";

function ids(raw: string) {
  const base = raw.replace(/[^a-zA-Z0-9]/g, "");
  return (name: string) => `${base}-${name}`;
}

const stop = (color: string): CSSProperties => ({ stopColor: color });

/* ------------------------------------------------------------ A. Nav medallion */

/**
 * The round carved frame for a navigation icon: a wooden ring round a dark disc.
 * Put a 100 x 100 drawing (or an <image>) inside as children; it is clipped to the disc.
 */
export function Medallion({
  children,
  size = 72,
  active = false,
  className,
}: {
  children: ReactNode;
  size?: number;
  /** A gold ring instead of a wooden one, for the current page. */
  active?: boolean;
  className?: string;
}) {
  const id = ids(useId());
  const hi = active ? "var(--rk-gold-hi)" : "var(--rk-wood-hi)";
  const mid = active ? "var(--rk-gold)" : "var(--rk-wood)";
  const lo = active ? "var(--rk-gold-lo)" : "var(--rk-wood-lo)";
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={id("ring")} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" style={stop(hi)} />
          <stop offset="0.5" style={stop(mid)} />
          <stop offset="1" style={stop(lo)} />
        </linearGradient>
        <radialGradient id={id("disc")} cx="0.5" cy="0.42" r="0.62">
          <stop offset="0" style={stop("var(--rk-disc-hi)")} />
          <stop offset="1" style={stop("var(--rk-disc-lo)")} />
        </radialGradient>
        <clipPath id={id("clip")}>
          <circle cx={60} cy={60} r={43} />
        </clipPath>
      </defs>
      <circle cx={60} cy={62} r={56} fill={OUT} opacity={0.35} />
      <circle cx={60} cy={60} r={56} fill={`url(#${id("ring")})`} stroke={OUT} strokeWidth={3} />
      <path
        d="M22 38 A44 44 0 0 1 80 12"
        fill="none"
        stroke="white"
        strokeOpacity={0.35}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <circle cx={60} cy={60} r={45} fill={`url(#${id("disc")})`} stroke={OUT} strokeWidth={3} />
      <circle
        cx={60}
        cy={60}
        r={50.5}
        fill="none"
        stroke={OUT}
        strokeOpacity={0.3}
        strokeWidth={1.2}
      />
      <g clipPath={`url(#${id("clip")})`} transform="translate(10 10)">
        {children}
      </g>
      <circle
        cx={60}
        cy={60}
        r={43.5}
        fill="none"
        stroke="black"
        strokeOpacity={0.25}
        strokeWidth={3}
      />
    </svg>
  );
}

/** Settings: a brass gear with a glowing blue core. Draw inside a Medallion. */
export function IconSettings() {
  const id = ids(useId());
  const teeth = 8;
  const pts: string[] = [];
  for (let i = 0; i < teeth; i += 1) {
    const a = (i / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    const p = (r: number, t: number) =>
      `${(50 + r * Math.cos(t)).toFixed(1)} ${(50 + r * Math.sin(t)).toFixed(1)}`;
    pts.push(
      p(22, a - step * 0.3),
      p(31, a - step * 0.18),
      p(31, a + step * 0.18),
      p(22, a + step * 0.3),
    );
  }
  return (
    <>
      <defs>
        <linearGradient id={id("g")} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" style={stop("var(--rk-gold-hi)")} />
          <stop offset="1" style={stop("var(--rk-gold-lo)")} />
        </linearGradient>
        <radialGradient id={id("c")}>
          <stop offset="0" style={stop("white")} />
          <stop offset="0.5" style={stop("var(--rk-glow-hi)")} />
          <stop offset="1" style={stop("var(--rk-glow)")} />
        </radialGradient>
      </defs>
      <circle cx={50} cy={50} r={36} fill="var(--rk-glow)" opacity={0.18} />
      <polygon
        points={pts.join(" ")}
        fill={`url(#${id("g")})`}
        stroke={OUT}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <circle
        cx={50}
        cy={50}
        r={15}
        fill="none"
        stroke={OUT}
        strokeOpacity={0.35}
        strokeWidth={2}
      />
      <circle cx={50} cy={50} r={10} fill={`url(#${id("c")})`} stroke={OUT} strokeWidth={3} />
      <path
        d="M36 37 A19 19 0 0 1 52 30"
        fill="none"
        stroke="white"
        strokeOpacity={0.6}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </>
  );
}

/** Inventory: a closed leather satchel with a brass buckle. Draw inside a Medallion. */
export function IconInventory() {
  const id = ids(useId());
  return (
    <>
      <defs>
        <linearGradient id={id("b")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop("var(--rk-leather-hi)")} />
          <stop offset="1" style={stop("var(--rk-leather)")} />
        </linearGradient>
      </defs>
      <path
        d="M32 40 C32 18 68 18 68 40"
        fill="none"
        stroke={OUT}
        strokeWidth={9}
        strokeLinecap="round"
      />
      <path
        d="M32 40 C32 18 68 18 68 40"
        fill="none"
        stroke="var(--rk-leather)"
        strokeWidth={4.5}
        strokeLinecap="round"
      />
      <path
        d="M22 42 H78 Q82 42 82 47 V72 Q82 80 74 80 H26 Q18 80 18 72 V47 Q18 42 22 42 Z"
        fill={`url(#${id("b")})`}
        stroke={OUT}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <path
        d="M18 46 Q18 42 22 42 H78 Q82 42 82 46 V52 Q82 60 72 62 L54 66 Q50 67 46 66 L28 62 Q18 60 18 52 Z"
        fill="var(--rk-leather-lo)"
        stroke={OUT}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <path
        d="M24 48 H76"
        stroke="white"
        strokeOpacity={0.25}
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray="3 4"
      />
      <rect
        x={43}
        y={58}
        width={14}
        height={15}
        rx={3}
        fill="var(--rk-gold)"
        stroke={OUT}
        strokeWidth={3}
      />
      <rect x={47.5} y={62} width={5} height={7} rx={1.5} fill={OUT} opacity={0.7} />
      <path
        d="M26 74 H38 M62 74 H74"
        stroke={OUT}
        strokeOpacity={0.4}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </>
  );
}

/** Achievements: one polished bronze shield. Draw inside a Medallion. */
export function IconAchievement() {
  const id = ids(useId());
  return (
    <>
      <defs>
        <linearGradient id={id("s")} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" style={stop("var(--rk-bronze-hi)")} />
          <stop offset="1" style={stop("var(--rk-bronze)")} />
        </linearGradient>
      </defs>
      <circle cx={50} cy={50} r={34} fill="var(--rk-gold)" opacity={0.12} />
      <path
        d="M50 16 L77 25 V48 C77 66 66 78 50 85 C34 78 23 66 23 48 V25 Z"
        fill={`url(#${id("s")})`}
        stroke={OUT}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <path
        d="M50 24 L70 30.5 V48 C70 61 62 70.5 50 76 C38 70.5 30 61 30 48 V30.5 Z"
        fill="none"
        stroke={OUT}
        strokeOpacity={0.35}
        strokeWidth={2}
      />
      <path d="M50 24 L30 30.5 V48 C30 61 38 70.5 50 76 Z" fill="white" opacity={0.16} />
      <path
        d="M50 37 L53.6 45.6 L62.8 46.4 L55.8 52.4 L58 61.4 L50 56.6 L42 61.4 L44.2 52.4 L37.2 46.4 L46.4 45.6 Z"
        fill="var(--rk-gold-hi)"
        stroke={OUT}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <path
        d="M29 30 L36 27.6"
        stroke="white"
        strokeOpacity={0.7}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </>
  );
}

/* ------------------------------------------------------------ B. Banner frame */

/** A quill resting on an open book by candle-light. The neutral scene for an empty banner. */
export function SceneBookAndQuill() {
  const id = ids(useId());
  return (
    <svg
      viewBox="0 0 800 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      style={{ display: "block", width: "100%", height: "100%" }}
    >
      <defs>
        <linearGradient id={id("room")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={stop("var(--rk-room-hi)")} />
          <stop offset="1" style={stop("var(--rk-room-lo)")} />
        </linearGradient>
        <radialGradient id={id("candle")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" style={stop("var(--rk-gold-hi)")} />
          <stop offset="0.35" stopOpacity={0.55} style={stop("var(--rk-gold)")} />
          <stop offset="1" stopOpacity={0} style={stop("var(--rk-gold)")} />
        </radialGradient>
        <linearGradient id={id("page")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop("var(--rk-paper-hi)")} />
          <stop offset="1" style={stop("var(--rk-paper)")} />
        </linearGradient>
      </defs>
      <rect width={800} height={300} fill={`url(#${id("room")})`} />
      {/* shelves in the dark */}
      <g opacity={0.28} stroke={OUT} strokeWidth={3} fill="var(--rk-wood-lo)">
        <rect x={20} y={70} width={210} height={12} />
        <rect x={20} y={160} width={210} height={12} />
        {[40, 62, 80, 108, 130, 160, 186].map((x, i) => (
          <rect
            key={x}
            x={x}
            y={i % 2 ? 26 : 34}
            width={i % 3 ? 16 : 20}
            height={i % 2 ? 44 : 36}
            fill={
              i % 3 === 0 ? "var(--rk-leather)" : i % 3 === 1 ? "var(--rk-glow)" : "var(--rk-wood)"
            }
          />
        ))}
        {[50, 84, 118, 150].map((x, i) => (
          <path
            key={x}
            d={`M${x} 160 v-22 q0 -6 5 -8 v-8 h8 v8 q5 2 5 8 v22 z`}
            fill={i % 2 ? "var(--rk-glow)" : "var(--rk-leather-hi)"}
          />
        ))}
      </g>
      <circle cx={610} cy={120} r={150} fill={`url(#${id("candle")})`} />
      {/* desk */}
      <rect
        x={0}
        y={236}
        width={800}
        height={64}
        fill="var(--rk-wood)"
        stroke={OUT}
        strokeWidth={3}
      />
      <path d="M0 250 H800 M0 274 H800" stroke={OUT} strokeOpacity={0.25} strokeWidth={2} />
      {/* candle */}
      <rect
        x={598}
        y={150}
        width={24}
        height={86}
        rx={4}
        fill="var(--rk-paper-hi)"
        stroke={OUT}
        strokeWidth={3}
      />
      <path
        className="rk-flame"
        d="M610 148 C596 132 606 118 610 104 C614 118 624 132 610 148 Z"
        fill="var(--rk-gold-hi)"
        stroke={OUT}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <ellipse
        cx={610}
        cy={238}
        rx={30}
        ry={7}
        fill="var(--rk-gold-lo)"
        stroke={OUT}
        strokeWidth={3}
      />
      {/* open book */}
      <path
        d="M250 232 L262 150 Q330 132 400 152 Q470 132 538 150 L550 232 Q470 216 400 236 Q330 216 250 232 Z"
        fill="var(--rk-leather-lo)"
        stroke={OUT}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <path
        d="M266 222 L276 148 Q336 132 400 152 V226 Q332 208 266 222 Z"
        fill={`url(#${id("page")})`}
        stroke={OUT}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <path
        d="M534 222 L524 148 Q464 132 400 152 V226 Q468 208 534 222 Z"
        fill={`url(#${id("page")})`}
        stroke={OUT}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <g stroke={OUT} strokeOpacity={0.3} strokeWidth={2.5} strokeLinecap="round" fill="none">
        <path d="M292 164 Q336 152 384 166 M290 180 Q336 168 384 182 M288 196 Q336 184 384 198" />
        <path d="M416 166 Q464 152 508 164 M416 182 Q464 168 510 180" />
      </g>
      {/* quill */}
      <path d="M430 214 L560 96" stroke={OUT} strokeWidth={5} strokeLinecap="round" />
      <path
        d="M470 180 C478 138 520 96 572 78 C566 122 538 162 492 184 Z"
        fill="var(--rk-paper-hi)"
        stroke={OUT}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <path
        d="M484 170 L556 94 M500 168 L514 150 M516 156 L530 136 M528 140 L544 118"
        stroke={OUT}
        strokeOpacity={0.35}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <path
        d="M430 214 L442 203"
        stroke="var(--rk-gold-hi)"
        strokeWidth={3}
        strokeLinecap="round"
      />
      {/* motes */}
      {[
        [330, 112, 3],
        [372, 88, 2],
        [452, 104, 2.4],
        [690, 70, 2.2],
        [706, 150, 3],
        [250, 96, 2],
      ].map(([x, y, r], i) => (
        <circle
          key={i}
          className="rk-mote"
          style={{ animationDelay: `${i * 0.5}s` }}
          cx={x}
          cy={y}
          r={r}
          fill="var(--rk-glow-hi)"
        />
      ))}
    </svg>
  );
}

/** A gold scroll for one corner of the frame, drawn for the top-left and turned for the others. */
function CornerScroll({ turn }: { turn: 0 | 1 | 2 | 3 }) {
  const place = [
    "",
    "translate(100 0) scale(-1 1)",
    "translate(100 100) scale(-1 -1)",
    "translate(0 100) scale(1 -1)",
  ][turn];
  return (
    <svg
      className="rk-corner"
      data-turn={turn}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      <g transform={place} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          id="rk-scroll"
          d="M10 92 C8 50 30 12 92 10 C70 18 58 30 60 44 C62 56 76 58 78 48 C79 42 72 40 70 45 M10 92 C18 70 30 58 44 60 C56 62 58 76 48 78 C42 79 40 72 45 70"
          stroke={OUT}
          strokeWidth={13}
        />
        <path
          d="M10 92 C8 50 30 12 92 10 C70 18 58 30 60 44 C62 56 76 58 78 48 C79 42 72 40 70 45 M10 92 C18 70 30 58 44 60 C56 62 58 76 48 78 C42 79 40 72 45 70"
          stroke="var(--rk-gold)"
          strokeWidth={7.5}
        />
        <path d="M13 70 C16 40 34 20 70 13" stroke="var(--rk-gold-hi)" strokeWidth={2.5} />
        <circle cx={22} cy={22} r={7} fill="var(--rk-gold)" stroke={OUT} strokeWidth={3} />
      </g>
    </svg>
  );
}

/**
 * The ornate wood-and-gold frame for the top of a page, with an empty title plaque.
 * `art` fills the window: a painted image, or <SceneBookAndQuill /> when there is none.
 * Text goes in `title` (the plaque) and `children` (laid over the lower part of the art).
 */
export function BannerFrame({
  art,
  title,
  children,
  className,
}: {
  art: ReactNode;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={className ? `rk-frame ${className}` : "rk-frame"}>
      <div className="rk-frame-window">
        <div className="rk-frame-art">{art}</div>
        {children ? <div className="rk-frame-body">{children}</div> : null}
      </div>
      <CornerScroll turn={0} />
      <CornerScroll turn={1} />
      <CornerScroll turn={2} />
      <CornerScroll turn={3} />
      {title !== undefined ? <div className="rk-plaque">{title}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------ C. Progress bar */

/** A wooden-framed bar with a glowing blue fill. `value` is 0 to 100. */
export function WoodBar({
  value,
  label,
  className,
}: {
  value: number;
  label?: string;
  className?: string;
}) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      className={className ? `rk-bar ${className}` : "rk-bar"}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v)}
      {...(label ? { "aria-label": label } : {})}
    >
      <span className="rk-bar-cap" />
      <span className="rk-bar-track">
        <span className="rk-bar-fill" style={{ width: `${v}%` }} />
      </span>
      <span className="rk-bar-cap" />
    </div>
  );
}

/* ------------------------------------------------------------ E. Mystery chest */

/** The mystery chest: closed, or half open with light pouring out. */
export function MysteryChest({
  open = false,
  size = 160,
  className,
}: {
  open?: boolean;
  size?: number;
  className?: string;
}) {
  const id = ids(useId());
  const lid = (
    <g>
      <path
        d="M26 78 V62 C26 36 54 26 100 26 C146 26 174 36 174 62 V78 Z"
        fill={`url(#${id("wood")})`}
        stroke={OUT}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path d="M60 29 V78 M140 29 V78" stroke={OUT} strokeOpacity={0.3} strokeWidth={2.5} />
      <path
        d="M26 66 H174 V78 H26 Z"
        fill={`url(#${id("steel")})`}
        stroke={OUT}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path
        d="M40 78 V40 C42 34 50 31 56 30 V78 Z M160 78 V40 C158 34 150 31 144 30 V78 Z"
        fill={`url(#${id("steel")})`}
        stroke={OUT}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path
        d="M34 50 C40 38 60 32 92 30"
        fill="none"
        stroke="white"
        strokeOpacity={0.4}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </g>
  );
  return (
    <svg
      viewBox="0 0 200 180"
      width={size}
      height={size * 0.9}
      className={className ? `rk-chest ${className}` : "rk-chest"}
      data-open={open}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={id("wood")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop("var(--rk-wood-hi)")} />
          <stop offset="1" style={stop("var(--rk-wood)")} />
        </linearGradient>
        <linearGradient id={id("steel")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop("var(--rk-steel-hi)")} />
          <stop offset="1" style={stop("var(--rk-steel)")} />
        </linearGradient>
        <radialGradient id={id("glow")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopOpacity={0.95} style={stop("white")} />
          <stop offset="0.3" stopOpacity={0.75} style={stop("var(--rk-glow-hi)")} />
          <stop offset="1" stopOpacity={0} style={stop("var(--rk-glow)")} />
        </radialGradient>
      </defs>
      <ellipse cx={100} cy={166} rx={78} ry={9} fill={OUT} opacity={0.22} />
      {open ? (
        <>
          <ellipse
            className="rk-chest-glow"
            cx={100}
            cy={70}
            rx={96}
            ry={66}
            fill={`url(#${id("glow")})`}
          />
          <g
            className="rk-chest-rays"
            stroke="var(--rk-glow-hi)"
            strokeLinecap="round"
            opacity={0.75}
          >
            <path d="M100 66 L100 8" strokeWidth={4} />
            <path d="M82 68 L58 18 M118 68 L142 18" strokeWidth={3} />
            <path d="M66 74 L26 40 M134 74 L174 40" strokeWidth={2.5} />
          </g>
          {/* the inside of the lid, tipped back */}
          <g transform="translate(0 -34) rotate(-16 100 78)">
            <path
              d="M26 78 V62 C26 36 54 26 100 26 C146 26 174 36 174 62 V78 Z"
              fill="var(--rk-wood-lo)"
              stroke={OUT}
              strokeWidth={4}
              strokeLinejoin="round"
            />
            <path
              d="M38 74 V62 C38 44 60 37 100 37 C140 37 162 44 162 62 V74 Z"
              fill={OUT}
              opacity={0.45}
            />
            <path
              d="M26 66 H174 V78 H26 Z"
              fill={`url(#${id("steel")})`}
              stroke={OUT}
              strokeWidth={4}
              strokeLinejoin="round"
            />
          </g>
          <path
            d="M30 84 H170 V96 H30 Z"
            fill="var(--rk-glow-hi)"
            stroke={OUT}
            strokeWidth={4}
            strokeLinejoin="round"
          />
        </>
      ) : null}
      {/* body */}
      <path
        d="M26 82 H174 V150 Q174 160 164 160 H36 Q26 160 26 150 Z"
        fill={`url(#${id("wood")})`}
        stroke={OUT}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path d="M26 106 H174 M26 132 H174" stroke={OUT} strokeOpacity={0.28} strokeWidth={2.5} />
      <path
        d="M40 82 H56 V160 H40 Z M144 82 H160 V160 H144 Z"
        fill={`url(#${id("steel")})`}
        stroke={OUT}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path
        d="M26 82 H174 V94 H26 Z"
        fill={`url(#${id("steel")})`}
        stroke={OUT}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {[48, 152].map((x) =>
        [100, 124, 148].map((y) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={2.6} fill={OUT} opacity={0.6} />
        )),
      )}
      {open ? null : <g transform="translate(0 4)">{lid}</g>}
      {/* lock plate */}
      <path
        d="M84 88 H116 V112 Q116 124 100 126 Q84 124 84 112 Z"
        fill="var(--rk-gold)"
        stroke={OUT}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path
        d="M94.5 100 c0 -7 11 -7 11 -1 c0 4 -5.5 4 -5.5 9 M100 114 v0.5"
        fill="none"
        stroke={OUT}
        strokeWidth={3.6}
        strokeLinecap="round"
      />
      {open
        ? [
            [44, 34, 4],
            [160, 26, 3],
            [128, 10, 2.6],
            [70, 12, 3],
          ].map(([x, y, r], i) => (
            <path
              key={i}
              className="rk-mote"
              style={{ animationDelay: `${i * 0.4}s` }}
              d={`M${x} ${(y ?? 0) - (r ?? 0) * 2} L${(x ?? 0) + (r ?? 0) * 0.6} ${(y ?? 0) - (r ?? 0) * 0.6} L${(x ?? 0) + (r ?? 0) * 2} ${y} L${(x ?? 0) + (r ?? 0) * 0.6} ${(y ?? 0) + (r ?? 0) * 0.6} L${x} ${(y ?? 0) + (r ?? 0) * 2} L${(x ?? 0) - (r ?? 0) * 0.6} ${(y ?? 0) + (r ?? 0) * 0.6} L${(x ?? 0) - (r ?? 0) * 2} ${y} L${(x ?? 0) - (r ?? 0) * 0.6} ${(y ?? 0) - (r ?? 0) * 0.6} Z`}
              fill="white"
            />
          ))
        : null}
    </svg>
  );
}
