import type { ReactElement, ReactNode } from "react";

/**
 * Line-drawn plates for the 30 album cards. One drawing per card id.
 *
 * Every plate is a 200 x 200 SVG that takes its four colours from CSS variables set by the card
 * (see GACHA_CSS in GachaCard.tsx), so the same drawing works on every rarity and in dark mode:
 *   --art-ink     main lines and labels
 *   --art-faint   construction lines
 *   --art-accent  the one thing the eye should land on
 *   --art-wash    pale fill
 * No colour is written in this file. Do not add gradients, emoji or bitmap images here.
 */

const INK = "var(--art-ink)";
const FAINT = "var(--art-faint)";
const ACCENT = "var(--art-accent)";
const WASH = "var(--art-wash)";
const ACCENT_WASH = "var(--art-accent-wash)";

const TAU = Math.PI * 2;

/** Rounds to 2 decimal places so server and client print the same path strings. */
function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** A point on a circle. Angles are in degrees, 0 = east, counter-clockwise on screen. */
function polar(cx: number, cy: number, radius: number, deg: number): [number, number] {
  const a = (deg / 360) * TAU;
  return [r2(cx + radius * Math.cos(a)), r2(cy - radius * Math.sin(a))];
}

function pts(list: readonly (readonly [number, number])[]): string {
  return list.map(([x, y]) => `${r2(x)},${r2(y)}`).join(" ");
}

/** An arc from angle a0 to a1 (degrees, counter-clockwise on screen). */
function arcPath(cx: number, cy: number, radius: number, a0: number, a1: number): string {
  const [x0, y0] = polar(cx, cy, radius, a0);
  const [x1, y1] = polar(cx, cy, radius, a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const sweep = a1 > a0 ? 0 : 1;
  return `M${x0} ${y0} A${radius} ${radius} 0 ${large} ${sweep} ${x1} ${y1}`;
}

/** A filled pie wedge. */
function wedgePath(cx: number, cy: number, radius: number, a0: number, a1: number): string {
  return `${arcPath(cx, cy, radius, a0, a1)} L${cx} ${cy} Z`;
}

/** The angle (degrees, screen counter-clockwise) of the ray from p to q. */
function angleTo(p: readonly [number, number], q: readonly [number, number]): number {
  return (Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * 360) / TAU;
}

/** Stroke presets. Spread one onto any SVG shape, then override single props after it. */
const line = {
  fill: "none",
  stroke: INK,
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;
const faint = { ...line, stroke: FAINT, strokeWidth: 1.1 } as const;
const dashed = { ...faint, strokeDasharray: "3 4" } as const;
const accent = { ...line, stroke: ACCENT, strokeWidth: 2 } as const;

function Dot({
  at,
  r = 2.6,
  fill = INK,
}: {
  at: readonly [number, number];
  r?: number;
  fill?: string;
}) {
  return <circle cx={at[0]} cy={at[1]} r={r} fill={fill} stroke="none" />;
}

function Label({
  x,
  y,
  children,
  size = 12,
  upright = false,
  fill = INK,
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  upright?: boolean;
  fill?: string;
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      textAnchor="middle"
      dominantBaseline="central"
      fontFamily="KaTeX_Main, 'Times New Roman', Times, serif"
      fontStyle={upright ? "normal" : "italic"}
      fill={fill}
      stroke="none"
    >
      {children}
    </text>
  );
}

/** Two axes with small arrow heads, used by the graph plates. */
function Axes({ ox, oy }: { ox: number; oy: number }) {
  return (
    <g {...line}>
      <path d={`M22 ${oy} H178 M${ox} 178 V22`} />
      <path d={`M172 ${oy - 4} L178 ${oy} L172 ${oy + 4} M${ox - 4} 28 L${ox} 22 L${ox + 4} 28`} />
    </g>
  );
}

/* ------------------------------------------------------------ Mathematicians */

/** Elements, Book I, Proposition 1: an equilateral triangle from two circles. */
function Euclid() {
  const a: [number, number] = [70, 122];
  const b: [number, number] = [130, 122];
  const c = polar(a[0], a[1], 60, 60);
  const d = polar(a[0], a[1], 60, -60);
  return (
    <>
      <circle cx={a[0]} cy={a[1]} r={60} {...faint} />
      <circle cx={b[0]} cy={b[1]} r={60} {...faint} />
      <path d={`M${c[0]} ${c[1]} L${d[0]} ${d[1]}`} {...dashed} />
      <polygon points={pts([a, b, c])} {...line} fill={WASH} />
      <path d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} {...accent} />
      <Dot at={a} />
      <Dot at={b} />
      <Dot at={c} fill={ACCENT} r={3} />
      <Label x={62} y={132}>
        A
      </Label>
      <Label x={138} y={132}>
        B
      </Label>
      <Label x={100} y={58}>
        C
      </Label>
    </>
  );
}

/** A sphere inside its cylinder: the volumes are in the ratio 2 : 3. */
function Archimedes() {
  return (
    <>
      <ellipse cx={100} cy={45} rx={55} ry={13} {...line} fill={WASH} />
      <path d="M45 45 V155 M155 45 V155" {...line} />
      <path d="M45 155 A55 13 0 0 0 155 155" {...line} />
      <path d="M45 155 A55 13 0 0 1 155 155" {...dashed} />
      <circle cx={100} cy={100} r={55} {...accent} fill={ACCENT_WASH} />
      <path d="M45 100 A55 13 0 0 0 155 100" {...accent} strokeWidth={1.2} />
      <path d="M45 100 A55 13 0 0 1 155 100" {...dashed} stroke={ACCENT} />
      <path d="M100 100 H155" {...faint} />
      <Dot at={[100, 100]} r={2.2} />
      <Label x={128} y={92}>
        r
      </Label>
      <Label x={100} y={184} upright size={13}>
        2 : 3
      </Label>
    </>
  );
}

/** The regular 17-gon, which Gauss proved can be drawn with ruler and compasses. */
function Gauss() {
  const n = 17;
  const ring = Array.from({ length: n }, (_, i) => polar(100, 100, 74, 90 + (360 / n) * i));
  const star = Array.from({ length: n }, (_, i) => polar(100, 100, 74, 90 + (360 / n) * i * 7));
  const inner = Array.from({ length: n }, (_, i) => polar(100, 100, 74, 90 + (360 / n) * i * 4));
  return (
    <>
      <circle cx={100} cy={100} r={74} {...faint} />
      <polygon points={pts(inner)} {...faint} strokeWidth={0.7} />
      <polygon points={pts(star)} {...accent} strokeWidth={0.9} />
      <polygon points={pts(ring)} {...line} strokeWidth={2} />
      {ring.map((p, i) => (
        <Dot key={i} at={p} r={2.4} />
      ))}
      <Dot at={[100, 100]} r={2} fill={ACCENT} />
    </>
  );
}

/** Squares on the three sides of a 3-4-5 right-angled triangle. */
function Pythagoras() {
  const c: [number, number] = [75, 125];
  const b: [number, number] = [127, 125];
  const a: [number, number] = [75, 86];
  return (
    <>
      <polygon points={pts([a, b, [166, 73], [114, 34]])} {...accent} fill={ACCENT_WASH} />
      <polygon points={pts([c, b, [127, 177], [75, 177]])} {...line} />
      <polygon points={pts([a, c, [36, 125], [36, 86]])} {...line} />
      <polygon points={pts([a, b, c])} {...line} fill={WASH} />
      <path d="M75 117 H83 V125" {...faint} stroke={INK} />
      <Label x={55.5} y={105.5}>
        a²
      </Label>
      <Label x={101} y={151}>
        b²
      </Label>
      <Label x={120.5} y={79.5} fill={ACCENT}>
        c²
      </Label>
    </>
  );
}

/** Completing the square, the picture behind al-Khwarizmi's rule for x² + 10x = 39. */
function AlKhwarizmi() {
  return (
    <>
      <rect x={48} y={48} width={70} height={70} {...line} fill={WASH} />
      <rect x={118} y={48} width={35} height={70} {...line} />
      <rect x={48} y={118} width={70} height={35} {...line} />
      <rect
        x={118}
        y={118}
        width={35}
        height={35}
        {...accent}
        strokeDasharray="4 4"
        fill={ACCENT_WASH}
      />
      <Label x={83} y={83} size={15}>
        x²
      </Label>
      <Label x={135.5} y={83}>
        5x
      </Label>
      <Label x={83} y={135.5}>
        5x
      </Label>
      <Label x={135.5} y={135.5} upright fill={ACCENT}>
        25
      </Label>
      <Label x={83} y={36}>
        x
      </Label>
      <Label x={135.5} y={36} upright>
        5
      </Label>
      <Label x={36} y={83}>
        x
      </Label>
      <Label x={36} y={135.5} upright>
        5
      </Label>
    </>
  );
}

/** A curve pinned to a grid: geometry written as algebra. */
function Descartes() {
  const ox = 70;
  const oy = 140;
  const curve = Array.from({ length: 25 }, (_, i) => {
    const x = -2.2 + (i * 6.4) / 24;
    return [ox + x * 22, oy - (0.32 * x * x + 0.2) * 22] as const;
  });
  const px = ox + 3 * 22;
  const py = oy - (0.32 * 9 + 0.2) * 22;
  return (
    <>
      <g {...faint} strokeWidth={0.6}>
        {[26, 48, 92, 114, 136, 158].map((x) => (
          <path key={`v${x}`} d={`M${x} 26 V174`} />
        ))}
        {[30, 52, 74, 96, 118, 162].map((y) => (
          <path key={`h${y}`} d={`M26 ${y} H174`} />
        ))}
      </g>
      <Axes ox={ox} oy={oy} />
      <polyline points={pts(curve)} {...accent} />
      <path d={`M${px} ${oy} V${r2(py)} H${ox}`} {...dashed} stroke={INK} />
      <Dot at={[px, r2(py)]} fill={ACCENT} r={3.2} />
      <Label x={184} y={150}>
        x
      </Label>
      <Label x={60} y={22}>
        y
      </Label>
      <Label x={px + 4} y={r2(py) - 14} size={11}>
        (x, y)
      </Label>
    </>
  );
}

/** The seven bridges of Königsberg as four land areas and seven links. */
function Euler() {
  const north: [number, number] = [92, 38];
  const south: [number, number] = [92, 162];
  const island: [number, number] = [68, 100];
  const east: [number, number] = [158, 100];
  return (
    <>
      <g {...line}>
        <path d="M92 38 Q52 62 68 100" />
        <path d="M92 38 Q98 74 68 100" />
        <path d="M92 162 Q52 138 68 100" />
        <path d="M92 162 Q98 126 68 100" />
        <path d="M92 38 Q140 52 158 100" />
        <path d="M92 162 Q140 148 158 100" />
        <path d="M68 100 H158" />
      </g>
      {[north, south, island, east].map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={9} {...accent} fill={ACCENT_WASH} />
      ))}
      <Label x={92} y={38} size={10} upright>
        3
      </Label>
      <Label x={92} y={162} size={10} upright>
        3
      </Label>
      <Label x={68} y={100} size={10} upright>
        5
      </Label>
      <Label x={158} y={100} size={10} upright>
        3
      </Label>
    </>
  );
}

/** Cutting the circle: a hexagon, then a 12-sided polygon, closing in on the circle. */
function LiuHui() {
  const hex = Array.from({ length: 6 }, (_, i) => polar(100, 100, 72, 60 * i));
  const twelve = Array.from({ length: 12 }, (_, i) => polar(100, 100, 72, 30 * i));
  return (
    <>
      <circle cx={100} cy={100} r={72} {...line} fill={WASH} />
      {hex.map((p, i) => (
        <path key={i} d={`M100 100 L${p[0]} ${p[1]}`} {...faint} />
      ))}
      <polygon points={pts(twelve)} {...accent} strokeWidth={1.4} />
      <polygon points={pts(hex)} {...line} />
      {twelve.map((p, i) => (
        <Dot key={i} at={p} r={i % 2 === 0 ? 2.6 : 2.2} fill={i % 2 === 0 ? INK : ACCENT} />
      ))}
      <Dot at={[100, 100]} r={2} />
    </>
  );
}

/** The angle in a semicircle is a right angle. */
function Thales() {
  const a: [number, number] = [30, 128];
  const b: [number, number] = [170, 128];
  const c = polar(100, 128, 70, 62);
  const toA = angleTo(c, a);
  const toB = angleTo(c, b);
  const m1 = polar(c[0], c[1], 11, toA);
  const m2 = polar(c[0], c[1], 11, toB);
  const corner: [number, number] = [r2(m1[0] + m2[0] - c[0]), r2(m1[1] + m2[1] - c[1])];
  return (
    <>
      <path d={arcPath(100, 128, 70, 180, 360)} {...dashed} />
      <path d={arcPath(100, 128, 70, 0, 180)} {...line} />
      <polygon points={pts([a, b, c])} {...line} fill={WASH} />
      <polyline points={pts([m1, corner, m2])} {...accent} />
      <Dot at={[100, 128]} r={2} />
      <Dot at={a} />
      <Dot at={b} />
      <Dot at={c} fill={ACCENT} r={3} />
      <Label x={22} y={138}>
        A
      </Label>
      <Label x={178} y={138}>
        B
      </Label>
      <Label x={c[0] + 6} y={c[1] - 11}>
        C
      </Label>
    </>
  );
}

/** The sieve: cross out every multiple, and the primes are what is left. */
function Eratosthenes() {
  const primes = new Set([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31]);
  const cell = 26;
  const start = 22;
  return (
    <>
      {Array.from({ length: 36 }, (_, i) => {
        const n = i + 1;
        const x = start + (i % 6) * cell;
        const y = start + Math.floor(i / 6) * cell;
        const prime = primes.has(n);
        return (
          <g key={n}>
            <rect
              x={x + 2}
              y={y + 2}
              width={cell - 4}
              height={cell - 4}
              rx={3}
              fill={prime ? ACCENT_WASH : "none"}
              stroke={prime ? ACCENT : FAINT}
              strokeWidth={prime ? 1.5 : 0.9}
            />
            {!prime && n > 1 ? (
              <path d={`M${x + 6} ${y + cell - 6} L${x + cell - 6} ${y + 6}`} {...faint} />
            ) : null}
            <Label
              x={x + cell / 2}
              y={y + cell / 2 + 0.5}
              size={10.5}
              upright
              fill={prime ? INK : FAINT}
            >
              {n}
            </Label>
          </g>
        );
      })}
    </>
  );
}

/** A wheel rolled once along a line: three diameters and a little more. */
function ZuChongzhi() {
  const d = 38;
  const x0 = 40;
  const y = 136;
  const end = r2(x0 + Math.PI * d);
  return (
    <>
      <circle cx={x0} cy={y - d / 2} r={d / 2} {...line} fill={WASH} />
      <path d={`M${x0} ${y} V${y - d}`} {...faint} stroke={INK} />
      <circle cx={end} cy={y - d / 2} r={d / 2} {...dashed} />
      <path d={`M${x0} ${y} H${x0 + 3 * d}`} {...line} strokeWidth={2} />
      <path d={`M${x0 + 3 * d} ${y} H${end}`} {...accent} strokeWidth={3} />
      {[0, 1, 2, 3].map((k) => (
        <path key={k} d={`M${x0 + k * d} ${y - 5} V${y + 5}`} {...line} />
      ))}
      <path d={`M${end} ${y - 5} V${y + 5}`} {...accent} />
      {[0, 1, 2].map((k) => (
        <Label key={k} x={x0 + k * d + d / 2} y={y + 15} size={11}>
          d
        </Label>
      ))}
      <path d={`M${x0 + 14} 62 H${end - 14}`} {...faint} />
      <Label x={(x0 + end) / 2} y={48} upright size={17}>
        355
      </Label>
      <Label x={(x0 + end) / 2} y={76} upright size={17}>
        113
      </Label>
    </>
  );
}

/** Squares with sides 1, 1, 2, 3, 5, 8 and 13, and the spiral through them. */
function Fibonacci() {
  const u = 8.2;
  /** dir: which side of the earlier squares this one was added to. */
  type Box = { x: number; y: number; s: number; dir: "right" | "up" | "left" | "down" };
  const boxes: Box[] = [{ x: 0, y: 0, s: 1, dir: "down" }];
  let x0 = 0;
  let y0 = 0;
  let x1 = 1;
  let y1 = 1;
  for (let i = 0; i < 6; i += 1) {
    const step = i % 4;
    if (step === 0) {
      const s = y1 - y0;
      boxes.push({ x: x1, y: y0, s, dir: "right" });
      x1 += s;
    } else if (step === 1) {
      const s = x1 - x0;
      boxes.push({ x: x0, y: y0 - s, s, dir: "up" });
      y0 -= s;
    } else if (step === 2) {
      const s = y1 - y0;
      boxes.push({ x: x0 - s, y: y0, s, dir: "left" });
      x0 -= s;
    } else {
      const s = x1 - x0;
      boxes.push({ x: x0, y: y1, s, dir: "down" });
      y1 += s;
    }
  }
  const dx = 100 - ((x0 + x1) / 2) * u;
  const dy = 100 - ((y0 + y1) / 2) * u;
  // Each square holds a quarter turn. Its centre is the corner that touches the earlier squares.
  const arcs = boxes.map((b) => {
    if (b.dir === "right") return arcPath(dx + b.x * u, dy + b.y * u, b.s * u, 270, 360);
    if (b.dir === "up") return arcPath(dx + b.x * u, dy + (b.y + b.s) * u, b.s * u, 0, 90);
    if (b.dir === "left") {
      return arcPath(dx + (b.x + b.s) * u, dy + (b.y + b.s) * u, b.s * u, 90, 180);
    }
    return arcPath(dx + (b.x + b.s) * u, dy + b.y * u, b.s * u, 180, 270);
  });
  return (
    <>
      {boxes.map((b, i) => (
        <rect
          key={i}
          x={r2(dx + b.x * u)}
          y={r2(dy + b.y * u)}
          width={r2(b.s * u)}
          height={r2(b.s * u)}
          {...line}
          strokeWidth={1.2}
          fill={i % 2 === 0 ? WASH : "none"}
        />
      ))}
      {arcs.map((d, i) => (
        <path key={i} d={d} {...accent} />
      ))}
      {boxes
        .filter((b) => b.s >= 3)
        .map((b) => (
          <Label
            key={b.s}
            x={dx + (b.x + b.s / 2) * u}
            y={dy + (b.y + b.s / 2) * u}
            upright
            size={b.s >= 8 ? 13 : 10}
            fill={FAINT}
          >
            {b.s}
          </Label>
        ))}
    </>
  );
}

/** Pascal's triangle. The odd numbers are shaded. */
function Pascal() {
  const rows = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1], [1, 5, 10, 10, 5, 1]];
  const gap = 27;
  return (
    <>
      {rows.map((row, r) =>
        row.map((n, k) => {
          const x = 100 + (k - r / 2) * gap;
          const y = 33 + r * gap;
          const odd = n % 2 === 1;
          return (
            <g key={`${r}-${k}`}>
              {r < rows.length - 1 ? (
                <path
                  d={`M${x} ${y} L${x - gap / 2} ${y + gap} M${x} ${y} L${x + gap / 2} ${y + gap}`}
                  {...faint}
                  strokeWidth={0.8}
                />
              ) : null}
              <circle
                cx={x}
                cy={y}
                r={10.5}
                fill={odd ? ACCENT_WASH : "var(--art-paper)"}
                stroke={odd ? ACCENT : INK}
                strokeWidth={1.3}
              />
              <Label x={x} y={y + 0.5} upright size={n >= 10 ? 9.5 : 11}>
                {n}
              </Label>
            </g>
          );
        }),
      )}
    </>
  );
}

/** A cone cut by a tilted plane: the cut is an ellipse. */
function Hypatia() {
  return (
    <>
      <path d="M100 24 L42 160 M100 24 L158 160" {...line} />
      <path d="M42 160 A58 15 0 0 0 158 160" {...line} />
      <path d="M42 160 A58 15 0 0 1 158 160" {...dashed} />
      <path d="M100 24 V160" {...dashed} />
      <polygon points="23,124.5 135,71.5 163,83.5 51,136.5" {...faint} fill={WASH} opacity={0.7} />
      <ellipse
        cx={93.2}
        cy={104}
        rx={37.7}
        ry={9}
        transform="rotate(-25.1 93.2 104)"
        {...accent}
        fill={ACCENT_WASH}
      />
      <Dot at={[100, 24]} r={2.4} />
    </>
  );
}

/** A polar area chart: twelve equal angles, and the area of each wedge shows the amount. */
function Nightingale() {
  const outer = [34, 40, 52, 70, 78, 66, 50, 42, 36, 30, 28, 32];
  const inner = [14, 16, 20, 30, 36, 28, 22, 18, 15, 13, 12, 14];
  const cx = 86;
  const cy = 94;
  return (
    <>
      {[30, 55, 80].map((r) => (
        <circle key={r} cx={cx} cy={cy} r={r} {...faint} strokeWidth={0.6} strokeDasharray="2 4" />
      ))}
      {outer.map((r, i) => (
        <path
          key={`o${i}`}
          d={wedgePath(cx, cy, r, 90 - 30 * i - 30, 90 - 30 * i)}
          {...line}
          strokeWidth={1.2}
          fill={WASH}
        />
      ))}
      {inner.map((r, i) => (
        <path
          key={`i${i}`}
          d={wedgePath(cx, cy, r, 90 - 30 * i - 30, 90 - 30 * i)}
          {...accent}
          strokeWidth={1}
          fill={ACCENT_WASH}
        />
      ))}
    </>
  );
}

/** The seven ways to write 5 as a sum, drawn as rows of dots. */
function Ramanujan() {
  const parts: number[][] = [
    [5],
    [4, 1],
    [3, 2],
    [3, 1, 1],
    [2, 2, 1],
    [2, 1, 1, 1],
    [1, 1, 1, 1, 1],
  ];
  const step = 10;
  const origins: [number, number][] = [
    [32, 40],
    [94, 40],
    [146, 40],
    [28, 92],
    [74, 92],
    [118, 92],
    [162, 92],
  ];
  return (
    <>
      {parts.map((rows, p) => {
        const o = origins[p] ?? [0, 0];
        return rows.map((count, r) =>
          Array.from({ length: count }, (_, c) => (
            <circle
              key={`${p}-${r}-${c}`}
              cx={o[0] + c * step}
              cy={o[1] + r * step}
              r={3.2}
              fill={r === 0 ? ACCENT : INK}
              stroke="none"
            />
          )),
        );
      })}
      <path d="M18 158 H182" {...faint} />
      <Label x={100} y={174} size={13}>
        p(5) = 7
      </Label>
    </>
  );
}

/* ------------------------------------------------------------------ Formulas */

/** Zhao Shuang's diagram: four equal right-angled triangles around a tilted square. */
function FPythagoras() {
  const a = 45;
  const lo = 35;
  const hi = 165;
  const inner: [number, number][] = [
    [lo + a, lo],
    [hi, lo + a],
    [hi - a, hi],
    [lo, hi - a],
  ];
  return (
    <>
      <rect x={lo} y={lo} width={hi - lo} height={hi - lo} {...line} fill={WASH} />
      <polygon points={pts(inner)} {...accent} fill="var(--art-paper)" />
      <polygon points={pts(inner)} fill={ACCENT_WASH} stroke="none" />
      <Label x={100} y={100} size={17} fill={ACCENT}>
        c²
      </Label>
      <Label x={lo + a / 2} y={lo - 10}>
        a
      </Label>
      <Label x={(lo + a + hi) / 2} y={lo - 10}>
        b
      </Label>
      <Label x={hi + 10} y={lo + a / 2}>
        a
      </Label>
      <Label x={hi + 10} y={(lo + a + hi) / 2}>
        b
      </Label>
      <Label x={132} y={52}>
        c
      </Label>
    </>
  );
}

/** a² − b²: cut the small square off, move one strip, and a rectangle (a + b)(a − b) is left. */
function FDifferenceOfSquares() {
  return (
    <>
      <rect x={68} y={42} width={64} height={40} {...line} fill={WASH} />
      <rect x={68} y={18} width={40} height={24} {...accent} fill={ACCENT_WASH} />
      <rect x={108} y={18} width={24} height={24} {...dashed} />
      <Label x={120} y={30} size={10} fill={FAINT}>
        b²
      </Label>
      <Label x={58} y={50}>
        a
      </Label>
      <Label x={100} y={92}>
        a
      </Label>
      <path d="M100 104 V118 M95 113 L100 119 L105 113" {...line} />
      <rect x={56} y={130} width={64} height={40} {...line} fill={WASH} />
      <rect x={120} y={130} width={24} height={40} {...accent} fill={ACCENT_WASH} />
      <Label x={100} y={182}>
        a + b
      </Label>
      <Label x={166} y={150}>
        a − b
      </Label>
    </>
  );
}

/** (a + b)² as one square made of a², b² and two rectangles ab. */
function FPerfectSquare() {
  return (
    <>
      <rect x={42} y={42} width={76} height={76} {...line} fill={WASH} />
      <rect x={118} y={118} width={44} height={44} {...line} fill={WASH} />
      <rect x={118} y={42} width={44} height={76} {...accent} fill={ACCENT_WASH} />
      <rect x={42} y={118} width={76} height={44} {...accent} fill={ACCENT_WASH} />
      <Label x={80} y={80} size={15}>
        a²
      </Label>
      <Label x={140} y={140} size={13}>
        b²
      </Label>
      <Label x={140} y={80} fill={ACCENT}>
        ab
      </Label>
      <Label x={80} y={140} fill={ACCENT}>
        ab
      </Label>
      <Label x={80} y={30}>
        a
      </Label>
      <Label x={140} y={30}>
        b
      </Label>
      <Label x={30} y={80}>
        a
      </Label>
      <Label x={30} y={140}>
        b
      </Label>
    </>
  );
}

/** A line through the top vertex, parallel to the base, lines the three angles up. */
function FTriangleSum() {
  const a: [number, number] = [108, 58];
  const b: [number, number] = [34, 150];
  const c: [number, number] = [166, 150];
  const ab = angleTo(a, b);
  const ac = angleTo(a, c);
  const ba = angleTo(b, a);
  const ca = angleTo(c, a);
  return (
    <>
      <path d="M22 58 H184" {...dashed} />
      <path d={wedgePath(b[0], b[1], 26, 0, ba)} fill={WASH} stroke={INK} strokeWidth={1.2} />
      <path
        d={wedgePath(a[0], a[1], 26, 180, 360 + ab)}
        fill={WASH}
        stroke={INK}
        strokeWidth={1.2}
      />
      <path
        d={wedgePath(c[0], c[1], 26, ca, 180)}
        fill={ACCENT_WASH}
        stroke={ACCENT}
        strokeWidth={1.4}
      />
      <path
        d={wedgePath(a[0], a[1], 26, 360 + ac, 360)}
        fill={ACCENT_WASH}
        stroke={ACCENT}
        strokeWidth={1.4}
      />
      <path d={arcPath(a[0], a[1], 15, 360 + ab, 360 + ac)} {...line} strokeWidth={1.2} />
      <path d={arcPath(a[0], a[1], 19, 360 + ab, 360 + ac)} {...line} strokeWidth={1.2} />
      <polygon points={pts([a, b, c])} {...line} strokeWidth={2} />
      <path d="M92 54 L98 58 L92 62 M97 146 L103 150 L97 154" {...faint} stroke={INK} />
    </>
  );
}

/** A hexagon cut into 6 − 2 = 4 triangles from one corner. */
function FPolygonSum() {
  const p = Array.from({ length: 6 }, (_, i) => polar(100, 102, 72, 90 + 60 * i));
  const v = (i: number): [number, number] => p[i] ?? [100, 102];
  return (
    <>
      <polygon points={pts([v(0), v(1), v(2)])} fill={WASH} stroke="none" />
      <polygon points={pts([v(0), v(2), v(3)])} fill={ACCENT_WASH} stroke="none" />
      <polygon points={pts([v(0), v(3), v(4)])} fill={WASH} stroke="none" />
      <polygon points={pts([v(0), v(4), v(5)])} fill={ACCENT_WASH} stroke="none" />
      {[2, 3, 4].map((i) => (
        <path
          key={i}
          d={`M${v(0)[0]} ${v(0)[1]} L${v(i)[0]} ${v(i)[1]}`}
          {...accent}
          strokeWidth={1.3}
        />
      ))}
      <polygon points={pts(p)} {...line} strokeWidth={2} />
      <Dot at={v(0)} fill={ACCENT} r={3.2} />
      <Label x={62} y={84} upright size={11}>
        1
      </Label>
      <Label x={80} y={122} upright size={11}>
        2
      </Label>
      <Label x={120} y={122} upright size={11}>
        3
      </Label>
      <Label x={138} y={84} upright size={11}>
        4
      </Label>
    </>
  );
}

/** A length read to the nearest mark: the true value lies within half a unit either side. */
function FPercentageError() {
  const ticks = Array.from({ length: 11 }, (_, i) => 25 + i * 15);
  return (
    <>
      <rect x={25} y={62} width={93} height={20} rx={3} {...line} fill={WASH} />
      <rect x={107.5} y={50} width={15} height={96} fill={ACCENT_WASH} stroke="none" />
      <path d="M107.5 50 V146 M122.5 50 V146" {...accent} strokeWidth={1.1} strokeDasharray="3 3" />
      <rect x={18} y={112} width={164} height={34} rx={4} {...line} fill="var(--art-paper)" />
      {ticks.map((x, i) => (
        <path key={x} d={`M${x} 112 V${i % 2 === 0 ? 127 : 121}`} {...line} strokeWidth={1.2} />
      ))}
      {[0, 2, 4, 6, 8, 10].map((i) => (
        <Label key={i} x={25 + i * 15} y={137} size={9.5} upright>
          {i / 2}
        </Label>
      ))}
      <path d="M115 44 V112" {...accent} strokeWidth={1.6} />
      <path d="M107.5 164 H122.5 M107.5 160 V168 M122.5 160 V168" {...accent} strokeWidth={1.3} />
      <Label x={115} y={180} size={10.5} upright fill={ACCENT}>
        ± 0.5
      </Label>
      <Label x={71} y={72} size={10.5} upright>
        3 cm
      </Label>
    </>
  );
}

/** a(b + c) as one rectangle split into ab and ac. */
function FDistributive() {
  return (
    <>
      <rect x={34} y={66} width={84} height={72} {...line} fill={WASH} />
      <rect x={118} y={66} width={50} height={72} {...accent} fill={ACCENT_WASH} />
      <Label x={76} y={102} size={15}>
        ab
      </Label>
      <Label x={143} y={102} size={15} fill={ACCENT}>
        ac
      </Label>
      <Label x={22} y={102}>
        a
      </Label>
      <Label x={76} y={54}>
        b
      </Label>
      <Label x={143} y={54}>
        c
      </Label>
      <path d="M34 150 V156 H168 V150" {...faint} stroke={INK} />
      <Label x={101} y={170}>
        b + c
      </Label>
    </>
  );
}

/** A circle cut into 12 slices and laid head to tail: nearly a rectangle, πr wide and r tall. */
function FCircleArea() {
  const r = 36;
  const n = 12;
  const half = (Math.PI * r) / n;
  const x0 = 100 - (n * half) / 2;
  const top = 124;
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <path
          key={`c${i}`}
          d={wedgePath(100, 58, r, 30 * i, 30 * i + 30)}
          fill={i % 2 === 0 ? WASH : ACCENT_WASH}
          stroke={i % 2 === 0 ? INK : ACCENT}
          strokeWidth={1.1}
          strokeLinejoin="round"
        />
      ))}
      {Array.from({ length: n }, (_, i) => {
        const up = i % 2 === 0;
        const xa = r2(x0 + i * half);
        const xb = r2(x0 + (i + 2) * half);
        const xm = r2(x0 + (i + 1) * half);
        // Slices alternate: point up, then point down.
        const d = up
          ? `M${xm} ${top} L${xa} ${top + r} Q${xm} ${top + r + 5} ${xb} ${top + r} Z`
          : `M${xm} ${top + r} L${xa} ${top} Q${xm} ${top - 5} ${xb} ${top} Z`;
        return (
          <path
            key={`s${i}`}
            d={d}
            fill={up ? WASH : ACCENT_WASH}
            stroke={up ? INK : ACCENT}
            strokeWidth={1.1}
            strokeLinejoin="round"
          />
        );
      })}
      <Label x={100} y={180}>
        πr
      </Label>
      <Label x={r2(x0 - 10)} y={top + r / 2}>
        r
      </Label>
      <path d="M100 100 V112 M95 107 L100 113 L105 107" {...line} />
    </>
  );
}

/** Two parallel lines cut by a third: the alternate angles are equal. */
function FParallel() {
  const p: [number, number] = [118, 70];
  const q: [number, number] = [82, 134];
  const up = angleTo(q, p);
  return (
    <>
      <path d="M24 70 H176 M24 134 H176" {...line} strokeWidth={2} />
      <path d="M52 66 L58 70 L52 74 M52 130 L58 134 L52 138" {...line} strokeWidth={1.3} />
      <path
        d={wedgePath(p[0], p[1], 22, 180, 180 + up)}
        fill={ACCENT_WASH}
        stroke={ACCENT}
        strokeWidth={1.5}
      />
      <path
        d={wedgePath(q[0], q[1], 22, 0, up)}
        fill={ACCENT_WASH}
        stroke={ACCENT}
        strokeWidth={1.5}
      />
      <path d="M136 38 L64 166" {...line} strokeWidth={1.6} />
      <Dot at={p} r={2.4} />
      <Dot at={q} r={2.4} />
      <Label x={96} y={84} fill={ACCENT}>
        a
      </Label>
      <Label x={104} y={120} fill={ACCENT}>
        b
      </Label>
    </>
  );
}

/** Walk once round a pentagon: the five turns add up to one full turn. */
function FExterior() {
  const p = Array.from({ length: 5 }, (_, i) => polar(100, 104, 50, 90 - 72 * i));
  return (
    <>
      {p.map((v, i) => {
        const prev = p[(i + 4) % 5] ?? v;
        const next = p[(i + 1) % 5] ?? v;
        const ahead = angleTo(prev, v);
        const turn = angleTo(v, next);
        const end = polar(v[0], v[1], 34, ahead);
        const a1 = turn > ahead ? turn - 360 : turn;
        return (
          <g key={i}>
            <path d={`M${v[0]} ${v[1]} L${end[0]} ${end[1]}`} {...dashed} stroke={INK} />
            <path
              d={wedgePath(v[0], v[1], 17, ahead, a1)}
              fill={ACCENT_WASH}
              stroke={ACCENT}
              strokeWidth={1.4}
            />
          </g>
        );
      })}
      <polygon points={pts(p)} {...line} strokeWidth={2} fill={WASH} />
      <Label x={100} y={104} upright size={13}>
        360°
      </Label>
    </>
  );
}

/** Two straight lines: the one point on both lines solves both equations. */
function FSimultaneous() {
  const ox = 52;
  const oy = 150;
  return (
    <>
      <Axes ox={ox} oy={oy} />
      <path d="M30 138 L170 54" {...line} strokeWidth={2} />
      <path d="M40 40 L150 172" {...line} strokeWidth={2} />
      <path d={`M106 ${oy} V92.4 H${ox}`} {...dashed} stroke={ACCENT} />
      <circle cx={106} cy={92.4} r={9} fill={ACCENT_WASH} stroke="none" />
      <Dot at={[106, 92.4]} fill={ACCENT} r={3.6} />
      <Label x={184} y={160}>
        x
      </Label>
      <Label x={42} y={22}>
        y
      </Label>
    </>
  );
}

/** A right-angled triangle with its three sides named from the angle θ. */
function FTrig() {
  const a: [number, number] = [34, 150];
  const b: [number, number] = [164, 150];
  const c: [number, number] = [164, 62];
  return (
    <>
      <path
        d={wedgePath(a[0], a[1], 34, 0, angleTo(a, c))}
        fill={ACCENT_WASH}
        stroke={ACCENT}
        strokeWidth={1.5}
      />
      <polygon points={pts([a, b, c])} {...line} strokeWidth={2} />
      <path d="M154 150 V140 H164" {...line} strokeWidth={1.2} />
      <path d={`M${c[0]} ${c[1]} L${b[0]} ${b[1]}`} {...accent} strokeWidth={2.6} />
      <Label x={58} y={140} fill={ACCENT}>
        θ
      </Label>
      <Label x={99} y={164} size={11} upright>
        adjacent
      </Label>
      <Label x={180} y={106} size={11} upright>
        opp.
      </Label>
      <Label x={80} y={86} size={11} upright>
        hypotenuse
      </Label>
    </>
  );
}

/** Two triangles with the same angles: one is an enlargement of the other. */
function FSimilar() {
  const small: [number, number][] = [
    [24, 150],
    [74, 150],
    [56, 110],
  ];
  const k = 1.8;
  const large = small.map(([x, y]): [number, number] => [84 + (x - 24) * k, 150 - (150 - y) * k]);
  const marks = (t: [number, number][], radius: number) => {
    const p0 = t[0] ?? [0, 0];
    const p1 = t[1] ?? [0, 0];
    const p2 = t[2] ?? [0, 0];
    return (
      <>
        <path
          d={wedgePath(p0[0], p0[1], radius, 0, angleTo(p0, p2))}
          fill={ACCENT_WASH}
          stroke={ACCENT}
          strokeWidth={1.4}
        />
        <path
          d={arcPath(p1[0], p1[1], radius * 0.8, angleTo(p1, p2), 180)}
          {...line}
          strokeWidth={1.3}
        />
      </>
    );
  };
  return (
    <>
      <polygon points={pts(large)} fill={WASH} stroke="none" />
      {marks(small, 12)}
      {marks(large, 20)}
      <polygon points={pts(small)} {...line} strokeWidth={1.8} />
      <polygon points={pts(large)} {...line} strokeWidth={1.8} />
      <Label x={49} y={162}>
        a
      </Label>
      <Label x={129} y={162}>
        a′
      </Label>
      <Label x={33} y={126}>
        b
      </Label>
      <Label x={103} y={110}>
        b′
      </Label>
    </>
  );
}

/** A bar cut into equal parts and shared 2 : 3. */
function FRatio() {
  const x0 = 25;
  const unit = 30;
  return (
    <>
      <rect x={x0} y={80} width={unit * 2} height={38} fill={WASH} stroke="none" />
      <rect
        x={x0 + unit * 2}
        y={80}
        width={unit * 3}
        height={38}
        fill={ACCENT_WASH}
        stroke="none"
      />
      {[1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${x0 + unit * i} 80 V118`} {...(i === 2 ? line : faint)} />
      ))}
      <rect x={x0} y={80} width={unit * 5} height={38} {...line} strokeWidth={2} />
      <path d={`M${x0} 62 V56 H${x0 + unit * 5} V62`} {...faint} stroke={INK} />
      <Label x={100} y={44} size={11} upright>
        total
      </Label>
      <path d={`M${x0} 128 V134 H${x0 + unit * 2 - 3} V128`} {...line} strokeWidth={1.3} />
      <path
        d={`M${x0 + unit * 2 + 3} 128 V134 H${x0 + unit * 5} V128`}
        {...accent}
        strokeWidth={1.5}
      />
      <Label x={x0 + unit} y={148}>
        a
      </Label>
      <Label x={x0 + unit * 3.5} y={148} fill={ACCENT}>
        b
      </Label>
      <Label x={100} y={174} upright size={13}>
        2 : 3
      </Label>
    </>
  );
}

/** One drawing per card id in src/lib/gamification/cards.ts. */
const PLATES: Record<string, () => ReactElement> = {
  "card-euclid": Euclid,
  "card-archimedes": Archimedes,
  "card-gauss": Gauss,
  "card-pythagoras": Pythagoras,
  "card-al-khwarizmi": AlKhwarizmi,
  "card-descartes": Descartes,
  "card-euler": Euler,
  "card-liu-hui": LiuHui,
  "card-thales": Thales,
  "card-eratosthenes": Eratosthenes,
  "card-zu-chongzhi": ZuChongzhi,
  "card-fibonacci": Fibonacci,
  "card-pascal": Pascal,
  "card-hypatia": Hypatia,
  "card-nightingale": Nightingale,
  "card-ramanujan": Ramanujan,
  "card-f-pythagoras": FPythagoras,
  "card-f-difference-of-squares": FDifferenceOfSquares,
  "card-f-perfect-square": FPerfectSquare,
  "card-f-triangle-sum": FTriangleSum,
  "card-f-polygon-sum": FPolygonSum,
  "card-f-trig": FTrig,
  "card-f-percentage-error": FPercentageError,
  "card-f-distributive": FDistributive,
  "card-f-similar": FSimilar,
  "card-f-circle-area": FCircleArea,
  "card-f-parallel": FParallel,
  "card-f-exterior": FExterior,
  "card-f-simultaneous": FSimultaneous,
  "card-f-ratio": FRatio,
};

export const CARD_ART_IDS: readonly string[] = Object.keys(PLATES);

/** The drawing for one card. Decorative: the card itself carries the accessible name. */
export function CardArt({ id, className }: { id: string; className?: string }) {
  const Plate = PLATES[id];
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      aria-hidden="true"
      focusable="false"
      style={{ display: "block", width: "100%", height: "100%" }}
    >
      {Plate ? <Plate /> : null}
    </svg>
  );
}
