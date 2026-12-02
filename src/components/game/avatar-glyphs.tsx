import type { ReactElement } from "react";
import type { RankDef } from "@/lib/gamification/levels";

/**
 * Line-drawn profile pictures and rank emblems. Each is a 100 x 100 SVG drawn in currentColor,
 * so it takes the text colour of whatever it sits on. No emoji, no bitmap images.
 */

const TAU = Math.PI * 2;

function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

function at(radius: number, deg: number, cx = 50, cy = 50): [number, number] {
  const a = (deg / 360) * TAU;
  return [r2(cx + radius * Math.cos(a)), r2(cy - radius * Math.sin(a))];
}

function pts(list: readonly (readonly [number, number])[]): string {
  return list.map(([x, y]) => `${x},${y}`).join(" ");
}

/** A closed curve from a formula, sampled at `steps` points over `turns` full turns. */
function curve(fn: (t: number) => readonly [number, number], steps: number, turns = 1): string {
  return pts(
    Array.from({ length: steps + 1 }, (_, i) => {
      const [x, y] = fn((i / steps) * TAU * turns);
      return [r2(50 + x), r2(50 - y)] as const;
    }),
  );
}

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;
const thin = { ...stroke, strokeWidth: 1.8 } as const;

/* --------------------------------------------------------------- Rank letters */

/** Double-struck capitals, drawn with lines so they look the same on every device. */
const LETTERS: Record<RankDef["letter"], () => ReactElement> = {
  N: () => (
    <path d="M34 67 V33 M40 67 V33 M34 33 L60 67 M40 33 L66 67 M34 33 H40 M60 67 H66 M66 67 V33 M34 67 H40" />
  ),
  Z: () => <path d="M34 33 H66 M34 67 H66 M60 33 L34 67 M66 33 L40 67" />,
  Q: () => (
    <>
      <circle cx={50} cy={49} r={18} />
      <path d="M39 34.8 V63.2 M57 60 L67 70 M51.5 62 L61.5 72 M61.5 72 H67 V70" />
    </>
  ),
  R: () => (
    <path d="M34 67 V33 M40 67 V33 M34 33 H54 A10 10 0 0 1 54 53 H40 M34 67 H40 M48 53 L59 67 M54 53 L65 67 M59 67 H65" />
  ),
  C: () => (
    <>
      <path d={`M${at(18, 42, 50, 50).join(" ")} A18 18 0 1 0 ${at(18, -42, 50, 50).join(" ")}`} />
      <path d="M39 35.8 V64.2" />
    </>
  ),
  H: () => (
    <path d="M34 67 V33 M40 67 V33 M60 67 V33 M66 67 V33 M40 50 H60 M34 33 H40 M34 67 H40 M60 33 H66 M60 67 H66" />
  ),
};

/**
 * A rank emblem: the rank's letter inside a polygon. The polygon gains sides with each rank
 * (3, 4, 5, 6, 8) until the last rank, which is a circle.
 */
export function RankEmblem({
  rank,
  className,
  title,
}: {
  rank: Pick<RankDef, "letter" | "sides" | "name">;
  className?: string;
  /** Read out by screen readers. Leave out when the rank name is already next to the emblem. */
  title?: string;
}) {
  const Letter = LETTERS[rank.letter];
  const shape =
    rank.sides >= 3
      ? Array.from({ length: rank.sides }, (_, i) =>
          at(
            rank.sides === 3 ? 47 : 45,
            90 + (360 / rank.sides) * i + (rank.sides === 4 ? 45 : 0),
            50,
            rank.sides === 3 ? 56 : 50,
          ),
        )
      : null;
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      focusable="false"
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
    >
      <g {...thin} strokeWidth={2.4}>
        {shape ? (
          <polygon className="lv-emblem-shape" points={pts(shape)} pathLength={1} />
        ) : (
          <circle className="lv-emblem-shape" cx={50} cy={50} r={45} pathLength={1} />
        )}
      </g>
      <g
        {...thin}
        strokeWidth={2.6}
        transform={
          rank.sides === 3
            ? "translate(50 58) scale(0.62) translate(-50 -50)"
            : "translate(50 50) scale(0.86) translate(-50 -50)"
        }
      >
        <Letter />
      </g>
    </svg>
  );
}

/* --------------------------------------------------------------------- Glyphs */

function rankGlyph(letter: RankDef["letter"]): () => ReactElement {
  const Letter = LETTERS[letter];
  return () => (
    <g {...stroke} strokeWidth={3.4} transform="translate(50 50) scale(1.15) translate(-50 -50)">
      <Letter />
    </g>
  );
}

const GLYPHS: Record<string, () => ReactElement> = {
  "rank-natural": rankGlyph("N"),
  "rank-integer": rankGlyph("Z"),
  "rank-rational": rankGlyph("Q"),
  "rank-real": rankGlyph("R"),
  "rank-complex": rankGlyph("C"),
  "rank-quaternion": rankGlyph("H"),
  /** y = sin x over two periods, on its axis. */
  sine: () => (
    <>
      <path d="M20 50 H80" {...thin} opacity={0.45} />
      <polyline
        {...stroke}
        points={pts(
          Array.from({ length: 49 }, (_, i) => [
            r2(20 + (i / 48) * 60),
            r2(50 - 17 * Math.sin((i / 48) * TAU * 2)),
          ]),
        )}
      />
    </>
  ),
  /** A cube seen corner-on. */
  cube: () => {
    const hex = Array.from({ length: 6 }, (_, i) => at(29, 30 + 60 * i));
    return (
      <>
        <polygon {...stroke} points={pts(hex)} />
        {[90, 210, 330].map((deg) => {
          const [x, y] = at(29, deg);
          return <path key={deg} {...stroke} d={`M50 50 L${x} ${y}`} />;
        })}
      </>
    );
  },
  /** r = cos 4θ: a rose with eight petals. */
  rose: () => (
    <polyline
      {...thin}
      strokeWidth={2.2}
      points={curve((t) => {
        const r = 30 * Math.cos(4 * t);
        return [r * Math.cos(t), r * Math.sin(t)];
      }, 240)}
    />
  ),
  /** x = sin 3t, y = sin 2t. */
  lissajous: () => (
    <polyline
      {...stroke}
      strokeWidth={2.6}
      points={curve((t) => [29 * Math.sin(3 * t + Math.PI / 2), 27 * Math.sin(2 * t)], 200)}
    />
  ),
  /** Sierpinski's triangle after three cuts. */
  sierpinski: () => {
    const out: [number, number, number][] = [];
    const cut = (x: number, y: number, s: number, depth: number) => {
      if (depth === 0) {
        out.push([x, y, s]);
        return;
      }
      const h = s / 2;
      cut(x, y, h, depth - 1);
      cut(x + h, y, h, depth - 1);
      cut(x + h / 2, y - (h * Math.sqrt(3)) / 2, h, depth - 1);
    };
    cut(20, 73, 60, 3);
    return (
      <>
        {out.map(([x, y, s], i) => (
          <polygon
            key={i}
            fill="currentColor"
            stroke="none"
            points={pts([
              [r2(x), r2(y)],
              [r2(x + s), r2(y)],
              [r2(x + s / 2), r2(y - (s * Math.sqrt(3)) / 2)],
            ])}
          />
        ))}
      </>
    );
  },
  /** A spiral that grows by the same factor on every turn. */
  spiral: () => (
    <polyline
      {...stroke}
      points={curve(
        (t) => {
          const r = 2.2 * Math.exp(0.153 * t);
          return [r * Math.cos(t), r * Math.sin(t)];
        },
        160,
        2.75,
      )}
    />
  ),
  /** The star {7/3}: seven points, joining every third one. */
  star: () => (
    <polygon
      {...stroke}
      strokeWidth={2.4}
      points={pts(Array.from({ length: 7 }, (_, i) => at(31, 90 + (360 / 7) * 3 * i)))}
    />
  ),
  /** A small wheel rolling inside a larger one. */
  spiro: () => (
    <polyline
      {...thin}
      strokeWidth={2}
      points={curve(
        (t) => {
          const k = 31 / 7;
          return [
            k * (2 * Math.cos(t) + 5 * Math.cos((2 / 3) * t)),
            k * (2 * Math.sin(t) - 5 * Math.sin((2 / 3) * t)),
          ];
        },
        300,
        3,
      )}
    />
  ),
  /** Three circles that touch each other and the circle round them. */
  apollonian: () => {
    const big = 31;
    const small = big / (1 + 2 / Math.sqrt(3));
    return (
      <>
        <circle {...thin} cx={50} cy={50} r={big} />
        {[90, 210, 330].map((deg) => {
          const [x, y] = at(big - small, deg);
          return <circle key={deg} {...stroke} strokeWidth={2.6} cx={x} cy={y} r={r2(small)} />;
        })}
        <circle
          fill="currentColor"
          stroke="none"
          cx={50}
          cy={50}
          r={r2(small * (2 / Math.sqrt(3) - 1))}
        />
      </>
    );
  },
};

export const AVATAR_GLYPH_IDS: readonly string[] = Object.keys(GLYPHS);

/** The drawing for an avatar whose catalogue entry has a `glyph`. Fills its parent. */
export function AvatarGlyph({ id }: { id: string }) {
  const Glyph = GLYPHS[id];
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
      style={{ display: "block", width: "100%", height: "100%" }}
    >
      {Glyph ? <Glyph /> : null}
    </svg>
  );
}
