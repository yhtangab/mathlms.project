/**
 * Colour tones shared by the navigation rail, page banners, panels and chapter tiles.
 * Class names are written out in full so Tailwind can find them. The "ac-" classes are the
 * Academy layer in src/styles.css: ac-tone-* sets the colour, the others use it.
 */
export type Tone = "blue" | "green" | "gold" | "flame" | "berry" | "grape" | "sky";

export interface ToneStyle {
  /** Sets the tone's colour variables. Combine with ac-banner, ac-ribbon, ac-diamond, ac-seal. */
  tone: string;
  /** Gradient fill with readable text and a solid bottom edge. */
  solid: string;
  /** The same fill without the edge, for small tiles. */
  flat: string;
  /** Pale fill with coloured text, for badges. */
  soft: string;
  /** Coloured text on a parchment surface. */
  text: string;
  /** Gradient fill, for progress bars and small markers. */
  bar: string;
  /** Dimmed fill, for inactive items on the dark navigation rail. */
  dim: string;
}

export const TONES: Record<Tone, ToneStyle> = {
  blue: {
    tone: "ac-tone-blue",
    solid: "ac-tone-blue ac-fill ac-edge",
    flat: "ac-tone-blue ac-fill",
    soft: "bg-primary/10 text-primary-deep",
    text: "text-primary",
    bar: "ac-tone-blue ac-fillbar",
    dim: "bg-primary/40",
  },
  green: {
    tone: "ac-tone-green",
    solid: "ac-tone-green ac-fill ac-edge",
    flat: "ac-tone-green ac-fill",
    soft: "bg-success/15 text-success-deep",
    text: "text-success",
    bar: "ac-tone-green ac-fillbar",
    dim: "bg-success/40",
  },
  gold: {
    tone: "ac-tone-gold",
    solid: "ac-tone-gold ac-fill ac-edge",
    flat: "ac-tone-gold ac-fill",
    soft: "bg-gold/30 text-gold-deep",
    text: "text-gold-deep",
    bar: "ac-tone-gold ac-fillbar",
    dim: "bg-gold/40",
  },
  flame: {
    tone: "ac-tone-flame",
    solid: "ac-tone-flame ac-fill ac-edge",
    flat: "ac-tone-flame ac-fill",
    soft: "bg-flame/15 text-flame-deep",
    text: "text-flame-deep",
    bar: "ac-tone-flame ac-fillbar",
    dim: "bg-flame/40",
  },
  berry: {
    tone: "ac-tone-berry",
    solid: "ac-tone-berry ac-fill ac-edge",
    flat: "ac-tone-berry ac-fill",
    soft: "bg-berry/15 text-berry-deep",
    text: "text-berry-deep",
    bar: "ac-tone-berry ac-fillbar",
    dim: "bg-berry/40",
  },
  grape: {
    tone: "ac-tone-grape",
    solid: "ac-tone-grape ac-fill ac-edge",
    flat: "ac-tone-grape ac-fill",
    soft: "bg-grape/15 text-grape-deep",
    text: "text-grape-deep",
    bar: "ac-tone-grape ac-fillbar",
    dim: "bg-grape/40",
  },
  sky: {
    tone: "ac-tone-sky",
    solid: "ac-tone-sky ac-fill ac-edge",
    flat: "ac-tone-sky ac-fill",
    soft: "bg-sky/15 text-sky-deep",
    text: "text-sky-deep",
    bar: "ac-tone-sky ac-fillbar",
    dim: "bg-sky/40",
  },
};

/** Chapter tones. They repeat after the seventh chapter. */
const CHAPTER_TONES: readonly Tone[] = ["blue", "green", "gold", "flame", "berry", "grape", "sky"];

export function chapterTone(chapter: number): Tone {
  const n = CHAPTER_TONES.length;
  const index = (((Math.trunc(chapter) - 1) % n) + n) % n;
  return CHAPTER_TONES[index] ?? "blue";
}

/** Each page has one colour, shared by its banner and its panels. */
const ROUTE_TONES: readonly (readonly [string, Tone])[] = [
  ["/dashboard", "blue"],
  ["/courses", "green"],
  ["/homework", "flame"],
  ["/leaderboard", "blue"],
  ["/mistake-vault", "berry"],
  ["/badges", "sky"],
  ["/shop", "grape"],
  ["/gacha", "green"],
  ["/profile", "gold"],
  ["/awards", "gold"],
  ["/teacher", "grape"],
  ["/activity", "berry"],
  ["/upload", "sky"],
];

export function toneForPath(pathname: string): Tone {
  for (const [prefix, tone] of ROUTE_TONES) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return tone;
  }
  return "blue";
}

/** Kept for older callers. The rail no longer colours each link; it uses one gold medallion. */
export function navToneForPath(pathname: string): Tone {
  return toneForPath(pathname);
}
