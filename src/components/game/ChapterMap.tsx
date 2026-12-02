import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  CONSTELLATIONS,
  MAP_LINKS,
  MAP_NODES,
  MAP_PREVIEWS,
  buildsOn,
  leadsTo,
  linkState,
  mapState,
  nextUp,
  previewsFrom,
  type MapNode,
  type MapState,
} from "@/lib/gamification/chapter-map";
import { CHAPTER_MAP_CSS } from "./chapter-map-css";

/** What the map needs to know about one chapter. */
export interface MapChapter {
  id: number;
  title: string;
  /** A shorter title for the label under the star. */
  short: string;
  /** Progress, 0 to 100. */
  percent: number;
  stars: 0 | 1 | 2 | 3;
  /** The parts of the progress bar, e.g. Videos 2 of 5. */
  parts: readonly { label: string; done: number; total: number }[];
}

const STATE_LABEL: Record<MapState, string> = {
  done: "Complete",
  started: "In progress",
  ready: "Ready to start",
  ahead: "Better after the chapters it builds on",
};

/** How long the zoom into a star lasts before the chapter opens. Matches .cm-svg in the CSS. */
const LAUNCH_MS = 520;
/** Below this width the wide chart's labels are too small to read, so the tall chart is used. */
const TALL_BELOW = 700;

/** Splits a short title into at most two lines for the label under a star. */
function twoLines(text: string): [string, string] {
  if (text.length <= 15) return [text, ""];
  const words = text.split(" ");
  let first = "";
  let i = 0;
  for (; i < words.length; i += 1) {
    const word = words[i] ?? "";
    const next = first ? `${first} ${word}` : word;
    if (next.length > 15 && first) break;
    first = next;
  }
  return [first, words.slice(i).join(" ")];
}

/** Small fixed stars, the same on every visit. */
function dust(
  width: number,
  height: number,
  count: number,
): { x: number; y: number; r: number; g: number }[] {
  let seed = 20261202;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  return Array.from({ length: count }, (_, i) => ({
    x: Math.round(rnd() * width),
    y: Math.round(rnd() * height),
    r: Math.round((0.6 + rnd() * 1.1) * 10) / 10,
    g: i % 3,
  }));
}

/**
 * The S2 syllabus as a star chart. Each chapter is a star with a progress ring; lines show which
 * chapter builds on which. Choosing a star shows its details; "Open chapter" flies into it.
 * Nothing is locked: every chapter can always be opened.
 */
export function ChapterMap({
  chapters,
  onOpen,
  tall: forceTall,
}: {
  chapters: readonly MapChapter[];
  onOpen: (chapterId: number) => void;
  /** Forces the tall or the wide chart. Without it, the chart follows the space it is given. */
  tall?: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const byId = useMemo(() => new Map(chapters.map((c) => [c.id, c])), [chapters]);
  const percentOf = (id: number) => byId.get(id)?.percent ?? 0;
  const next = nextUp(percentOf);
  const [selected, setSelected] = useState<number>(next ?? 1);
  const [launching, setLaunching] = useState<number | null>(null);
  const timer = useRef<number | null>(null);
  const wrap = useRef<HTMLDivElement | null>(null);
  const [narrow, setNarrow] = useState(false);
  const tall = forceTall ?? narrow;

  useEffect(() => {
    const el = wrap.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(() => setNarrow(el.clientWidth < TALL_BELOW));
    watch.observe(el);
    setNarrow(el.clientWidth < TALL_BELOW);
    return () => watch.disconnect();
  }, []);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const W = tall ? 400 : 1000;
  const H = tall ? 1180 : 600;
  const R = tall ? 21 : 23;
  const at = (n: MapNode): [number, number] => (tall ? [n.tx, n.ty] : [n.x, n.y]);
  const posOf = (id: number): [number, number] => {
    const n = MAP_NODES.find((x) => x.id === id);
    return n ? at(n) : [0, 0];
  };
  const stars = useMemo(() => dust(W, H, tall ? 70 : 90), [W, H, tall]);

  const open = (id: number) => {
    if (launching !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onOpen(id);
      return;
    }
    setLaunching(id);
    timer.current = window.setTimeout(() => onOpen(id), LAUNCH_MS);
  };

  /** A gently curved line between two stars, stopping at the edge of each. */
  const curve = (
    a: [number, number],
    b: [number, number],
    bend: number,
    gapA: number,
    gapB: number,
  ): string => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const sx = a[0] + ux * gapA;
    const sy = a[1] + uy * gapA;
    const ex = b[0] - ux * gapB;
    const ey = b[1] - uy * gapB;
    const cx = (sx + ex) / 2 - uy * len * bend;
    const cy = (sy + ey) / 2 + ux * len * bend;
    return `M${sx.toFixed(1)} ${sy.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  };

  const origin = posOf(launching ?? selected);
  const skyStyle = {
    "--ox": `${((origin[0] / W) * 100).toFixed(2)}%`,
    "--oy": `${((origin[1] / H) * 100).toFixed(2)}%`,
  } as CSSProperties;

  const chapter = byId.get(selected);
  const node = MAP_NODES.find((n) => n.id === selected);
  const state = mapState(selected, percentOf);

  return (
    <div className="cm" data-tall={tall}>
      <style>{CHAPTER_MAP_CSS}</style>
      <div ref={wrap}>
        <div className="cm-sky" data-launch={launching !== null} style={skyStyle}>
          <svg className="cm-svg" viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Chapter map">
            <g className="cm-chart" aria-hidden="true">
              {[0.2, 0.36, 0.52].map((k) => (
                <circle key={k} cx={W / 2} cy={H / 2} r={Math.max(W, H) * k} />
              ))}
              <ellipse cx={W / 2} cy={H / 2} rx={W * 0.52} ry={H * 0.2} />
              <path d={`M0 ${H / 2} H${W} M${W / 2} 0 V${H}`} />
            </g>
            <g aria-hidden="true">
              {stars.map((s, i) => (
                <circle key={i} className="cm-dust" data-g={s.g} cx={s.x} cy={s.y} r={s.r} />
              ))}
            </g>
            <g aria-hidden="true">
              {(Object.keys(CONSTELLATIONS) as (keyof typeof CONSTELLATIONS)[]).map((key) => {
                const c = CONSTELLATIONS[key];
                return (
                  <text key={key} className="cm-region" x={tall ? c.tx : c.x} y={tall ? c.ty : c.y}>
                    {c.name}
                  </text>
                );
              })}
            </g>

            {tall
              ? null
              : MAP_PREVIEWS.map((p) => {
                  const from = posOf(p.from);
                  const right = p.side === "right";
                  return (
                    <g key={p.id} aria-hidden="true">
                      <path
                        className="cm-preview-link"
                        d={curve(from, [p.x, p.y], 0.08, R + 8, 10)}
                      />
                      <path
                        className="cm-preview-mark"
                        d={`M${p.x} ${p.y - 6} L${p.x + 6} ${p.y} L${p.x} ${p.y + 6} L${p.x - 6} ${p.y} Z`}
                      />
                      <text
                        className="cm-preview-tag"
                        x={right ? p.x + 12 : p.x - 12}
                        y={p.y - 4}
                        textAnchor={right ? "start" : "end"}
                      >
                        NEXT YEAR
                      </text>
                      <text
                        className="cm-preview-text"
                        x={right ? p.x + 12 : p.x - 12}
                        y={p.y + 10}
                        textAnchor={right ? "start" : "end"}
                      >
                        {p.label}
                      </text>
                    </g>
                  );
                })}

            <g aria-hidden="true">
              {MAP_LINKS.map((l) => {
                const d = curve(
                  posOf(l.from),
                  posOf(l.to),
                  (l.from + l.to) % 2 === 0 ? 0.1 : -0.1,
                  R + 9,
                  R + 9,
                );
                const ls = linkState(l, percentOf);
                const on = l.from === selected || l.to === selected;
                return (
                  <g key={`${l.from}-${l.to}`}>
                    <path
                      className="cm-link"
                      data-kind={l.kind}
                      data-state={ls}
                      data-on={on}
                      d={d}
                    />
                    {ls === "lit" && l.kind === "core" ? <path className="cm-flow" d={d} /> : null}
                  </g>
                );
              })}
            </g>

            {MAP_NODES.map((n) => {
              const c = byId.get(n.id);
              const [x, y] = at(n);
              const percent = c?.percent ?? 0;
              const s = mapState(n.id, percentOf);
              const [l1, l2] = twoLines(c?.short ?? `Chapter ${n.id}`);
              const ring = R + 6;
              return (
                <g
                  key={n.id}
                  className="cm-node"
                  role="button"
                  tabIndex={0}
                  aria-pressed={selected === n.id}
                  aria-label={`Chapter ${n.id}: ${c?.title ?? ""}. ${percent}% done. ${STATE_LABEL[s]}.`}
                  data-state={s}
                  data-constellation={n.constellation}
                  data-selected={selected === n.id}
                  data-next={next === n.id}
                  onClick={() => (selected === n.id ? open(n.id) : setSelected(n.id))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      if (selected === n.id) open(n.id);
                      else setSelected(n.id);
                    }
                  }}
                >
                  <circle className="cm-halo" cx={x} cy={y} r={R + 20} />
                  <circle className="cm-select" cx={x} cy={y} r={ring + 8} />
                  <circle className="cm-track" cx={x} cy={y} r={ring} />
                  <circle
                    className="cm-ring"
                    cx={x}
                    cy={y}
                    r={ring}
                    pathLength={100}
                    strokeDasharray="100"
                    strokeDashoffset={100 - percent}
                    transform={`rotate(-90 ${x} ${y})`}
                  />
                  <circle className="cm-core" cx={x} cy={y} r={R} />
                  <text className="cm-num" x={x} y={y + 0.5}>
                    {n.id}
                  </text>
                  {next === n.id ? (
                    <text className="cm-next-tag" x={x} y={y - ring - 14}>
                      NEXT
                    </text>
                  ) : null}
                  <text className="cm-label" x={x} y={y + ring + 20}>
                    {l1}
                    {l2 ? (
                      <tspan x={x} dy={15}>
                        {l2}
                      </tspan>
                    ) : null}
                  </text>
                  {[0, 1, 2].map((i) => (
                    <circle
                      key={i}
                      className="cm-pip"
                      data-on={(c?.stars ?? 0) > i}
                      cx={x - 9 + i * 9}
                      cy={y + ring + (l2 ? 46 : 31)}
                      r={2.6}
                    />
                  ))}
                </g>
              );
            })}
          </svg>
          <span className="cm-flash" aria-hidden="true" />
        </div>
        <ul className="cm-legend" aria-label="Key">
          <li>
            <svg viewBox="0 0 26 14" aria-hidden="true">
              <circle cx={13} cy={7} r={6} fill="var(--gold)" />
            </svg>
            Complete
          </li>
          <li>
            <svg viewBox="0 0 26 14" aria-hidden="true">
              <circle
                cx={13}
                cy={7}
                r={5}
                fill="none"
                stroke="var(--muted-foreground)"
                strokeWidth={2.4}
                strokeDasharray="16 32"
              />
            </svg>
            Ring shows progress
          </li>
          <li>
            <svg viewBox="0 0 26 14" aria-hidden="true">
              <path d="M1 7 H25" stroke="var(--muted-foreground)" strokeWidth={2} />
            </svg>
            Builds on
          </li>
          <li>
            <svg viewBox="0 0 26 14" aria-hidden="true">
              <path
                d="M1 7 H25"
                stroke="var(--muted-foreground)"
                strokeWidth={2}
                strokeDasharray="4 5"
              />
            </svg>
            Helps with
          </li>
          <li>
            Three dots are your mastery stars. Every chapter is open; choose a star twice to enter.
          </li>
        </ul>
      </div>

      {chapter && node ? (
        <aside className={`ac-panel cm-detail`} style={{ padding: "20px 22px" }} aria-live="polite">
          <p className="cm-detail-eyebrow">
            Chapter {chapter.id} · {CONSTELLATIONS[node.constellation].name}
          </p>
          <p className="cm-detail-title">{chapter.title}</p>
          <p style={{ margin: "6px 0 12px", fontSize: 13, fontWeight: 600 }}>
            {STATE_LABEL[state]}
            {next === chapter.id ? " · suggested next" : ""}
          </p>
          <div className="ac-bar">
            <span
              className={`ac-tone-${state === "done" ? "gold" : "blue"}`}
              key={chapter.id}
              style={{ width: `${chapter.percent}%` }}
            />
          </div>
          <p style={{ margin: "6px 0 0", fontSize: 12.5, color: "var(--muted-foreground)" }}>
            {chapter.percent}% ·{" "}
            {chapter.parts.map((p) => `${p.label} ${p.done}/${p.total}`).join(" · ")}
          </p>

          {buildsOn(chapter.id).length > 0 ? (
            <>
              <h3>Builds on</h3>
              <ul>
                {buildsOn(chapter.id).map((l) => (
                  <li key={l.from}>
                    <button type="button" className="cm-rel" onClick={() => setSelected(l.from)}>
                      <b>
                        {l.from}. {byId.get(l.from)?.short ?? ""}
                      </b>
                      <i>{l.kind === "core" ? `${percentOf(l.from)}% done` : "helps"}</i>
                      <span>{l.why}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          {leadsTo(chapter.id).length > 0 || previewsFrom(chapter.id).length > 0 ? (
            <>
              <h3>Leads to</h3>
              <ul>
                {leadsTo(chapter.id).map((l) => (
                  <li key={l.to}>
                    <button type="button" className="cm-rel" onClick={() => setSelected(l.to)}>
                      <b>
                        {l.to}. {byId.get(l.to)?.short ?? ""}
                      </b>
                      <span>{l.why}</span>
                    </button>
                  </li>
                ))}
                {previewsFrom(chapter.id).map((p) => (
                  <li key={p.id} className="cm-rel" style={{ cursor: "default" }}>
                    <b>{p.label}</b>
                    <i>next year</i>
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          <button
            type="button"
            className="ac-btn"
            style={{
              marginTop: 20,
              width: "100%",
              height: 44,
              borderRadius: 8,
              fontWeight: 700,
              fontSize: 15,
              cursor: "pointer",
            }}
            onClick={() => open(chapter.id)}
            disabled={launching !== null}
          >
            Open Chapter {chapter.id}
          </button>
        </aside>
      ) : null}
    </div>
  );
}
