/**
 * The chapter map: where each S2 chapter sits on the star chart and which chapters it builds on.
 *
 * Nothing here locks a chapter. The map only shows what leads to what, and suggests what to
 * do next. Positions are in map units: the wide chart is 1000 x 600, the tall one 400 x 1180.
 */

export type Constellation = "algebra" | "geometry" | "data";

export interface MapNode {
  /** Chapter id, matching CHAPTERS in src/lib/data.ts. */
  id: number;
  constellation: Constellation;
  /** Position on the wide chart. */
  x: number;
  y: number;
  /** Position on the tall chart, for phones. */
  tx: number;
  ty: number;
}

export interface MapLink {
  from: number;
  to: number;
  /** "core": you need the earlier chapter. "helps": it makes the later one easier. */
  kind: "core" | "helps";
  /** Why the two are linked, in a few words. */
  why: string;
}

/** A Secondary 3 topic that an S2 chapter leads to. Shown faintly; it has no page. */
export interface MapPreview {
  id: string;
  from: number;
  label: string;
  x: number;
  y: number;
  /** Which side of its mark the label is written on. */
  side: "left" | "right";
}

export const CONSTELLATIONS: Record<
  Constellation,
  { name: string; x: number; y: number; tx: number; ty: number }
> = {
  algebra: { name: "Number and Algebra", x: 300, y: 52, tx: 200, ty: 36 },
  geometry: { name: "Shape and Measure", x: 720, y: 572, tx: 140, ty: 1130 },
  data: { name: "Data", x: 130, y: 580, tx: 330, ty: 630 },
};

export const MAP_NODES: readonly MapNode[] = [
  { id: 1, constellation: "algebra", x: 110, y: 130, tx: 70, ty: 110 },
  { id: 2, constellation: "algebra", x: 150, y: 320, tx: 290, ty: 120 },
  { id: 3, constellation: "algebra", x: 310, y: 215, tx: 300, ty: 270 },
  { id: 4, constellation: "algebra", x: 480, y: 225, tx: 290, ty: 410 },
  { id: 5, constellation: "algebra", x: 330, y: 420, tx: 170, ty: 260 },
  { id: 8, constellation: "algebra", x: 505, y: 365, tx: 180, ty: 480 },
  { id: 7, constellation: "data", x: 130, y: 490, tx: 330, ty: 540 },
  { id: 6, constellation: "geometry", x: 590, y: 490, tx: 310, ty: 700 },
  { id: 9, constellation: "geometry", x: 700, y: 340, tx: 190, ty: 690 },
  { id: 11, constellation: "geometry", x: 650, y: 150, tx: 70, ty: 560 },
  { id: 10, constellation: "geometry", x: 850, y: 470, tx: 320, ty: 880 },
  { id: 12, constellation: "geometry", x: 850, y: 240, tx: 110, ty: 840 },
  { id: 13, constellation: "geometry", x: 900, y: 90, tx: 300, ty: 1040 },
];

export const MAP_LINKS: readonly MapLink[] = [
  {
    from: 2,
    to: 3,
    kind: "core",
    why: "Identities are built by expanding and factorizing polynomials.",
  },
  { from: 3, to: 4, kind: "core", why: "Algebraic fractions are simplified by factorizing." },
  { from: 2, to: 5, kind: "core", why: "Solving equations uses the same algebra as polynomials." },
  { from: 1, to: 11, kind: "helps", why: "Irrational numbers are written as approximations." },
  { from: 8, to: 9, kind: "core", why: "Similar figures have sides in the same ratio." },
  { from: 6, to: 9, kind: "core", why: "Proofs about triangles use angles and parallel lines." },
  { from: 6, to: 10, kind: "core", why: "Angle sums of polygons come from angles of triangles." },
  {
    from: 9,
    to: 12,
    kind: "core",
    why: "Trigonometric ratios work because similar triangles share ratios.",
  },
  {
    from: 11,
    to: 12,
    kind: "core",
    why: "Pythagoras' theorem finds the third side of a right-angled triangle.",
  },
  {
    from: 11,
    to: 13,
    kind: "helps",
    why: "Slant lengths in solids come from Pythagoras' theorem.",
  },
];

export const MAP_PREVIEWS: readonly MapPreview[] = [
  {
    id: "s3-factorization",
    from: 3,
    label: "More about Factorization",
    x: 405,
    y: 322,
    side: "left",
  },
  {
    id: "s3-central-tendency",
    from: 7,
    label: "Measures of Central Tendency",
    x: 300,
    y: 548,
    side: "right",
  },
  { id: "s3-quadrilaterals", from: 9, label: "Quadrilaterals", x: 640, y: 428, side: "right" },
  {
    id: "s3-trigonometry",
    from: 12,
    label: "Applications of Trigonometry",
    x: 962,
    y: 356,
    side: "left",
  },
  { id: "s3-mensuration", from: 13, label: "Mensuration (III)", x: 748, y: 52, side: "left" },
];

export function mapNode(id: number): MapNode | undefined {
  return MAP_NODES.find((n) => n.id === id);
}

/** The chapters this one builds on, core links first. */
export function buildsOn(id: number): MapLink[] {
  return MAP_LINKS.filter((l) => l.to === id).sort((a, b) =>
    a.kind === b.kind ? a.from - b.from : a.kind === "core" ? -1 : 1,
  );
}

/** The chapters this one leads to. */
export function leadsTo(id: number): MapLink[] {
  return MAP_LINKS.filter((l) => l.from === id).sort((a, b) => a.to - b.to);
}

export function previewsFrom(id: number): MapPreview[] {
  return MAP_PREVIEWS.filter((p) => p.from === id);
}

/**
 * How a chapter is drawn.
 *  - "done": progress is 100%.
 *  - "started": some progress.
 *  - "ready": not started, and every chapter it needs is at least half done (or it needs none).
 *  - "ahead": not started, and something it needs is under half done. Still open to visit.
 */
export type MapState = "done" | "started" | "ready" | "ahead";

/** A chapter counts as a firm enough base once its progress reaches this. */
export const READY_AT = 50;

export function mapState(id: number, percentOf: (chapter: number) => number): MapState {
  const percent = percentOf(id);
  if (percent >= 100) return "done";
  if (percent > 0) return "started";
  const needs = MAP_LINKS.filter((l) => l.to === id && l.kind === "core");
  return needs.every((l) => percentOf(l.from) >= READY_AT) ? "ready" : "ahead";
}

/**
 * The chapter to suggest next: the furthest-along chapter that is started but not done; if
 * there is none, the lowest-numbered chapter that is ready. Null when everything is done.
 */
export function nextUp(percentOf: (chapter: number) => number): number | null {
  const ids = MAP_NODES.map((n) => n.id).sort((a, b) => a - b);
  const started = ids
    .filter((id) => mapState(id, percentOf) === "started")
    .sort((a, b) => percentOf(b) - percentOf(a) || a - b);
  if (started[0] !== undefined) return started[0];
  const ready = ids.find((id) => mapState(id, percentOf) === "ready");
  if (ready !== undefined) return ready;
  const ahead = ids.find((id) => mapState(id, percentOf) === "ahead");
  return ahead ?? null;
}

/** How brightly a link is drawn: lit once the earlier chapter is done, half-lit once it is a firm base. */
export function linkState(
  link: MapLink,
  percentOf: (chapter: number) => number,
): "lit" | "warm" | "dim" {
  const p = percentOf(link.from);
  return p >= 100 ? "lit" : p >= READY_AT ? "warm" : "dim";
}
