import type { Tone } from "@/lib/tones";
import type { LevelReward } from "./levels";
import type { GameProfile, RadarAxis, Strand, Unlocks } from "./types";

/* ------------------------------------------------------------------ Avatars */

export type AvatarEffect = "none" | "flame" | "prism" | "spark" | "glow" | "float";

export interface AvatarDef {
  id: string;
  name: string;
  emoji: string;
  tone: Tone;
  /** Free avatars need no purchase. The others are sold in Looks. */
  free: boolean;
  effect: AvatarEffect;
  /** Drawn by AvatarGlyph (src/components/game/avatar-glyphs.tsx) instead of an emoji. */
  glyph?: string;
  /** Unlocked by reaching this level. These are never sold in the Shop. */
  unlockLevel?: number;
}

export const AVATARS: AvatarDef[] = [
  {
    id: "avatar-owl",
    name: "Math Wizard Owl",
    emoji: "🦉",
    tone: "grape",
    free: true,
    effect: "none",
  },
  { id: "avatar-shiba", name: "Cyber Shiba", emoji: "🐕", tone: "sky", free: true, effect: "none" },
  {
    id: "avatar-fox",
    name: "Geometry Fox",
    emoji: "🦊",
    tone: "flame",
    free: true,
    effect: "none",
  },
  { id: "avatar-cat", name: "Einstein Cat", emoji: "🐱", tone: "gold", free: true, effect: "none" },
  { id: "avatar-robot", name: "Pi Robot", emoji: "🤖", tone: "blue", free: false, effect: "glow" },
  {
    id: "avatar-astronaut",
    name: "Calculus Astronaut",
    emoji: "🧑‍🚀",
    tone: "grape",
    free: false,
    effect: "float",
  },
  {
    id: "avatar-panda",
    name: "Prime Panda",
    emoji: "🐼",
    tone: "green",
    free: false,
    effect: "none",
  },
  {
    id: "avatar-penguin",
    name: "Proof Penguin",
    emoji: "🐧",
    tone: "sky",
    free: false,
    effect: "float",
  },
  {
    id: "avatar-dragon",
    name: "Fractal Dragon",
    emoji: "🐉",
    tone: "green",
    free: false,
    effect: "flame",
  },
  {
    id: "avatar-octopus",
    name: "Octagon Octopus",
    emoji: "🐙",
    tone: "berry",
    free: false,
    effect: "prism",
  },
  {
    id: "avatar-phoenix",
    name: "Ember Phoenix",
    emoji: "🔥",
    tone: "flame",
    free: false,
    effect: "flame",
  },
  {
    id: "avatar-unicorn",
    name: "Prism Unicorn",
    emoji: "🦄",
    tone: "grape",
    free: false,
    effect: "prism",
  },
  {
    id: "avatar-crystal",
    name: "Crystal Golem",
    emoji: "💎",
    tone: "sky",
    free: false,
    effect: "spark",
  },
  {
    id: "avatar-whale",
    name: "Aurora Whale",
    emoji: "🐳",
    tone: "sky",
    free: false,
    effect: "glow",
  },
  {
    id: "avatar-hare",
    name: "Comet Hare",
    emoji: "🐇",
    tone: "gold",
    free: false,
    effect: "float",
  },
  {
    id: "avatar-rank-natural",
    name: "Natural Emblem",
    emoji: "",
    tone: "blue",
    free: false,
    effect: "none",
    glyph: "rank-natural",
    unlockLevel: 1,
  },
  {
    id: "avatar-sine",
    name: "Sine Wave",
    emoji: "",
    tone: "sky",
    free: false,
    effect: "none",
    glyph: "sine",
    unlockLevel: 2,
  },
  {
    id: "avatar-rank-integer",
    name: "Integer Emblem",
    emoji: "",
    tone: "green",
    free: false,
    effect: "none",
    glyph: "rank-integer",
    unlockLevel: 5,
  },
  {
    id: "avatar-cube",
    name: "Cube",
    emoji: "",
    tone: "flame",
    free: false,
    effect: "none",
    glyph: "cube",
    unlockLevel: 6,
  },
  {
    id: "avatar-rose",
    name: "Rose Curve",
    emoji: "",
    tone: "berry",
    free: false,
    effect: "none",
    glyph: "rose",
    unlockLevel: 8,
  },
  {
    id: "avatar-rank-rational",
    name: "Rational Emblem",
    emoji: "",
    tone: "gold",
    free: false,
    effect: "none",
    glyph: "rank-rational",
    unlockLevel: 10,
  },
  {
    id: "avatar-lissajous",
    name: "Lissajous Curve",
    emoji: "",
    tone: "grape",
    free: false,
    effect: "none",
    glyph: "lissajous",
    unlockLevel: 11,
  },
  {
    id: "avatar-sierpinski",
    name: "Sierpinski Triangle",
    emoji: "",
    tone: "green",
    free: false,
    effect: "none",
    glyph: "sierpinski",
    unlockLevel: 13,
  },
  {
    id: "avatar-rank-real",
    name: "Real Emblem",
    emoji: "",
    tone: "flame",
    free: false,
    effect: "none",
    glyph: "rank-real",
    unlockLevel: 15,
  },
  {
    id: "avatar-spiral",
    name: "Growth Spiral",
    emoji: "",
    tone: "gold",
    free: false,
    effect: "none",
    glyph: "spiral",
    unlockLevel: 16,
  },
  {
    id: "avatar-star",
    name: "Seven-Point Star",
    emoji: "",
    tone: "blue",
    free: false,
    effect: "none",
    glyph: "star",
    unlockLevel: 18,
  },
  {
    id: "avatar-rank-complex",
    name: "Complex Emblem",
    emoji: "",
    tone: "grape",
    free: false,
    effect: "none",
    glyph: "rank-complex",
    unlockLevel: 20,
  },
  {
    id: "avatar-spiro",
    name: "Spirograph",
    emoji: "",
    tone: "sky",
    free: false,
    effect: "none",
    glyph: "spiro",
    unlockLevel: 22,
  },
  {
    id: "avatar-rank-quaternion",
    name: "Quaternion Emblem",
    emoji: "",
    tone: "berry",
    free: false,
    effect: "none",
    glyph: "rank-quaternion",
    unlockLevel: 25,
  },
  {
    id: "avatar-apollonian",
    name: "Apollonian Circles",
    emoji: "",
    tone: "grape",
    free: false,
    effect: "none",
    glyph: "apollonian",
    unlockLevel: 28,
  },
];

export const DEFAULT_AVATAR_ID = "avatar-owl";

export function avatarById(id: string | null | undefined): AvatarDef {
  return (
    AVATARS.find((a) => a.id === id) ??
    AVATARS[0] ?? {
      id: DEFAULT_AVATAR_ID,
      name: "Math Wizard Owl",
      emoji: "🦉",
      tone: "grape",
      free: true,
      effect: "none",
    }
  );
}

/* ------------------------------------------------------------- Unlock rules */

/** What the unlock rules look at. Worked out from the student's own game profile. */
export interface UnlockContext {
  profile: GameProfile;
  radar: readonly RadarAxis[];
  /** Average quiz percentage for each chapter (index 0 = Chapter 1); null when no quiz yet. */
  chapterAverages: readonly (number | null)[];
}

function strand(ctx: UnlockContext, s: Strand): number | null {
  return ctx.radar.find((a) => a.strand === s)?.mine ?? null;
}

function bestSettledRank(ctx: UnlockContext): number | null {
  const ranks = ctx.profile.standings
    .filter((s) => !s.provisional && s.rank !== null)
    .map((s) => s.rank ?? 99);
  return ranks.length ? Math.min(...ranks) : null;
}

const hasMostImproved = (ctx: UnlockContext) =>
  ctx.profile.quizHistory.some((q) => q.isMostImproved);

/* -------------------------------------------------------------------- Frames */

export type FrameStyle =
  | "default"
  | "gold"
  | "neon"
  | "prism"
  | "poly"
  | "orbit"
  | "spark"
  | "wave"
  | "comet"
  | "aurora"
  | "halo"
  | "rule"
  | "ticks"
  | "rosette"
  | "quad";

export const FRAME_STYLES: readonly FrameStyle[] = ["default", "gold", "neon", "prism", "poly"];

export function isFrameStyle(value: string | null | undefined): value is FrameStyle {
  return FRAME_STYLES.some((style) => style === value);
}

export interface FrameDef {
  id: string;
  name: string;
  style: FrameStyle;
  /** How to unlock it, shown to the student. */
  requirement: string;
  /** Unlocked by reaching this level. Shop frames leave this unset. */
  unlockLevel?: number;
  isUnlocked: (ctx: UnlockContext) => boolean;
}

export const DEFAULT_FRAME_ID = "frame-default";

export const FRAMES: FrameDef[] = [
  {
    id: DEFAULT_FRAME_ID,
    name: "Classic",
    style: "default",
    requirement: "Everyone has this frame.",
    isUnlocked: () => true,
  },
  {
    id: "frame-gold",
    name: "Golden Compass",
    style: "gold",
    requirement: "Reach Level 12, or buy it in the Shop.",
    unlockLevel: 12,
    isUnlocked: (ctx) => ctx.profile.level >= 12,
  },
  {
    id: "frame-neon",
    name: "Calculus Master Neon",
    style: "neon",
    requirement: "Finish in the top 3 of any quiz in your set, or buy it in the Shop.",
    isUnlocked: (ctx) => (bestSettledRank(ctx) ?? 99) <= 3,
  },
  {
    id: "frame-prism",
    name: "Prism Rainbow",
    style: "prism",
    requirement: "Win a Most Improved award (+15 points on a chapter quiz).",
    isUnlocked: hasMostImproved,
  },
  {
    id: "frame-poly",
    name: "3D Polyhedron",
    style: "poly",
    requirement: "Hand in 20 pieces of homework in a row.",
    isUnlocked: (ctx) => ctx.profile.bestHomeworkStreak >= 20,
  },
  {
    id: "frame-orbit",
    name: "Orbit Ring",
    style: "orbit",
    requirement: "Buy it in the Shop.",
    isUnlocked: () => false,
  },
  {
    id: "frame-spark",
    name: "Spark Ring",
    style: "spark",
    requirement: "Buy it in the Shop.",
    isUnlocked: () => false,
  },
  {
    id: "frame-wave",
    name: "Wave Ring",
    style: "wave",
    requirement: "Buy it in the Shop.",
    isUnlocked: () => false,
  },
  {
    id: "frame-comet",
    name: "Comet Ring",
    style: "comet",
    requirement: "Buy it in the Shop.",
    isUnlocked: () => false,
  },
  {
    id: "frame-aurora",
    name: "Aurora Ring",
    style: "aurora",
    requirement: "Buy it in the Shop.",
    isUnlocked: () => false,
  },
  {
    id: "frame-halo",
    name: "Halo Ring",
    style: "halo",
    requirement: "Buy it in the Shop.",
    isUnlocked: () => false,
  },
  {
    id: "frame-rule",
    name: "Fine Rule",
    style: "rule",
    requirement: "Reach Level 3.",
    unlockLevel: 3,
    isUnlocked: (ctx) => ctx.profile.level >= 3,
  },
  {
    id: "frame-ticks",
    name: "Protractor",
    style: "ticks",
    requirement: "Reach Level 7.",
    unlockLevel: 7,
    isUnlocked: (ctx) => ctx.profile.level >= 7,
  },
  {
    id: "frame-rosette",
    name: "Rosette",
    style: "rosette",
    requirement: "Reach Level 17.",
    unlockLevel: 17,
    isUnlocked: (ctx) => ctx.profile.level >= 17,
  },
  {
    id: "frame-quad",
    name: "Four Units",
    style: "quad",
    requirement: "Reach Level 25.",
    unlockLevel: 25,
    isUnlocked: (ctx) => ctx.profile.level >= 25,
  },
];

export function frameById(id: string | null | undefined): FrameDef {
  return (
    FRAMES.find((f) => f.id === id) ??
    FRAMES[0] ?? {
      id: DEFAULT_FRAME_ID,
      name: "Classic",
      style: "default",
      requirement: "",
      isUnlocked: () => true,
    }
  );
}

/* -------------------------------------------------------------------- Titles */

export type TitleMotion = "none" | "shimmer" | "glow" | "bounce" | "float" | "flash";

export interface TitleDef {
  id: string;
  label: string;
  requirement: string;
  motion: TitleMotion;
  /** Unlocked by reaching this level. Shop titles leave this unset. */
  unlockLevel?: number;
  isUnlocked: (ctx: UnlockContext) => boolean;
}

export const TITLES: TitleDef[] = [
  {
    id: "title-pythagoras",
    label: "Pythagoras' Heir",
    requirement: "Come 1st in any quiz in your set.",
    motion: "none",
    isUnlocked: (ctx) => bestSettledRank(ctx) === 1,
  },
  {
    id: "title-algebra-ace",
    label: "Algebra Ace",
    requirement: "Average 80% or more in Number & Algebra quizzes.",
    motion: "none",
    isUnlocked: (ctx) => (strand(ctx, "number_algebra") ?? 0) >= 80,
  },
  {
    id: "title-factor-finder",
    label: "Factor Finder",
    requirement: "Average 80% or more in Chapter 2 quizzes.",
    motion: "none",
    isUnlocked: (ctx) => (ctx.chapterAverages[1] ?? 0) >= 80,
  },
  {
    id: "title-angle-hunter",
    label: "Angle Hunter",
    requirement: "Average 80% or more in Geometry quizzes.",
    motion: "none",
    isUnlocked: (ctx) => (strand(ctx, "geometry") ?? 0) >= 80,
  },
  {
    id: "title-data-detective",
    label: "Data Detective",
    requirement: "Average 80% or more in Data Handling quizzes.",
    motion: "none",
    isUnlocked: (ctx) => (strand(ctx, "data_handling") ?? 0) >= 80,
  },
  {
    id: "title-homework-hero",
    label: "Homework Hero",
    requirement: "Hand in 10 pieces of homework in a row.",
    motion: "none",
    isUnlocked: (ctx) => ctx.profile.bestHomeworkStreak >= 10,
  },
  {
    id: "title-comeback-kid",
    label: "Comeback Kid",
    requirement: "Win a Most Improved award.",
    motion: "none",
    isUnlocked: hasMostImproved,
  },
  {
    id: "title-curious-mind",
    label: "Curious Mind",
    requirement: "Answer or take part in class 10 times.",
    motion: "none",
    isUnlocked: (ctx) => ctx.profile.activeVoiceCount >= 10,
  },
  {
    id: "title-rising-star",
    label: "Rising Star",
    requirement: "Reach Level 4.",
    motion: "none",
    unlockLevel: 4,
    isUnlocked: (ctx) => ctx.profile.level >= 4,
  },
  {
    id: "title-rank-integer",
    label: "Integer",
    requirement: "Reach Level 5.",
    motion: "none",
    unlockLevel: 5,
    isUnlocked: (ctx) => ctx.profile.level >= 5,
  },
  {
    id: "title-rank-rational",
    label: "Rational",
    requirement: "Reach Level 10.",
    motion: "none",
    unlockLevel: 10,
    isUnlocked: (ctx) => ctx.profile.level >= 10,
  },
  {
    id: "title-rank-real",
    label: "Real",
    requirement: "Reach Level 15.",
    motion: "none",
    unlockLevel: 15,
    isUnlocked: (ctx) => ctx.profile.level >= 15,
  },
  {
    id: "title-rank-complex",
    label: "Complex",
    requirement: "Reach Level 20.",
    motion: "glow",
    unlockLevel: 20,
    isUnlocked: (ctx) => ctx.profile.level >= 20,
  },
  {
    id: "title-rank-quaternion",
    label: "Quaternion",
    requirement: "Reach Level 25.",
    motion: "glow",
    unlockLevel: 25,
    isUnlocked: (ctx) => ctx.profile.level >= 25,
  },
  {
    id: "title-qed",
    label: "Q.E.D.",
    requirement: "Reach Level 30.",
    motion: "shimmer",
    unlockLevel: 30,
    isUnlocked: (ctx) => ctx.profile.level >= 30,
  },
  {
    id: "title-formula-fan",
    label: "Formula Fanatic",
    requirement: "Buy it in the Shop.",
    motion: "shimmer",
    isUnlocked: () => false,
  },
  {
    id: "title-graph-guru",
    label: "Graph Guru",
    requirement: "Buy it in the Shop.",
    motion: "glow",
    isUnlocked: () => false,
  },
  {
    id: "title-sigma-scholar",
    label: "Sigma Scholar",
    requirement: "Buy it in the Shop.",
    motion: "bounce",
    isUnlocked: () => false,
  },
  {
    id: "title-equation-explorer",
    label: "Equation Explorer",
    requirement: "Buy it in the Shop.",
    motion: "float",
    isUnlocked: () => false,
  },
  {
    id: "title-pi-pioneer",
    label: "Pi Pioneer",
    requirement: "Buy it in the Shop.",
    motion: "flash",
    isUnlocked: () => false,
  },
  {
    id: "title-vector-voyager",
    label: "Vector Voyager",
    requirement: "Buy it in the Shop.",
    motion: "shimmer",
    isUnlocked: () => false,
  },
  {
    id: "title-proof-pilot",
    label: "Proof Pilot",
    requirement: "Buy it in the Shop.",
    motion: "glow",
    isUnlocked: () => false,
  },
  {
    id: "title-radian-ranger",
    label: "Radian Ranger",
    requirement: "Buy it in the Shop.",
    motion: "float",
    isUnlocked: () => false,
  },
];

/** Finds a title by its id, or by its label (older sandbox data stores the label). */
export function titleById(id: string | null | undefined): TitleDef | null {
  if (!id) return null;
  return TITLES.find((t) => t.id === id || t.label === id) ?? null;
}

/** A Shop row the look helpers can read. Extra columns are missing until 0015 is run. */
export interface ShopLook {
  id?: string;
  name: string;
  grants: readonly string[];
  kind?: string;
  style?: string | null;
  ink?: string;
  paper?: string;
  emoji?: string;
  active?: boolean;
}

export function itemKind(item: ShopLook): "avatar" | "frame" | "title" {
  const grant = item.grants.find((id) => id.length > 0) ?? "";
  if (grant.startsWith("avatar-")) return "avatar";
  if (grant.startsWith("title-")) return "title";
  if (grant.startsWith("frame-")) return "frame";
  if (item.kind === "avatar" || item.kind === "frame" || item.kind === "title") return item.kind;
  return "frame";
}

export function lookForGrant(items: readonly ShopLook[], grantId: string): ShopLook | null {
  return items.find((item) => item.grants.includes(grantId)) ?? null;
}

/** A Shop frame uses the style the teacher picked. Other frames use the built-in look. */
export function frameFromLooks(
  id: string | null | undefined,
  items: readonly ShopLook[],
): FrameDef {
  const look = id ? lookForGrant(items, id) : null;
  if (look && itemKind(look) === "frame" && isFrameStyle(look.style)) {
    return {
      id: id ?? DEFAULT_FRAME_ID,
      name: look.name,
      style: look.style,
      requirement: "Buy it in the Shop.",
      isUnlocked: () => false,
    };
  }
  const built = FRAMES.find((f) => f.id === id);
  if (built) return built;
  return (
    FRAMES[0] ?? {
      id: DEFAULT_FRAME_ID,
      name: "Classic",
      style: "default",
      requirement: "",
      isUnlocked: () => true,
    }
  );
}

export function titleAppearance(
  id: string | null | undefined,
  items: readonly ShopLook[],
): { label: string; motion: TitleMotion; ink?: string; paper?: string } | null {
  if (!id) return null;
  const motion = titleById(id)?.motion ?? "none";
  const look = lookForGrant(items, id);
  if (look && itemKind(look) === "title") {
    return {
      label: look.name,
      motion,
      ...(look.ink ? { ink: look.ink } : {}),
      ...(look.paper ? { paper: look.paper } : {}),
    };
  }
  const title = titleById(id);
  return title ? { label: title.label, motion: title.motion } : null;
}

/** Achievement and level unlocks, plus everything the student has bought in the Shop. */
export function mergeUnlocks(earned: Unlocks | null, boughtGrants: readonly string[]): Unlocks {
  const frames = new Set([DEFAULT_FRAME_ID, ...(earned?.frames ?? [])]);
  const titles = new Set(earned?.titles ?? []);
  const avatars = new Set(earned?.avatars ?? []);
  for (const g of boughtGrants) {
    if (g.startsWith("frame-")) frames.add(g);
    if (g.startsWith("title-")) titles.add(g);
    if (g.startsWith("avatar-")) avatars.add(g);
  }
  return { frames: [...frames], titles: [...titles], avatars: [...avatars] };
}

export function computeUnlocks(ctx: UnlockContext): Unlocks {
  return {
    frames: FRAMES.filter((f) => f.isUnlocked(ctx)).map((f) => f.id),
    titles: TITLES.filter((t) => t.isUnlocked(ctx)).map((t) => t.id),
    avatars: AVATARS.filter(
      (a) => a.unlockLevel !== undefined && ctx.profile.level >= a.unlockLevel,
    ).map((a) => a.id),
  };
}

const REWARD_ORDER: Record<LevelReward["kind"], number> = { avatar: 0, frame: 1, title: 2 };

/** Everything a level unlocks, lowest level first. Read from `unlockLevel` in this file. */
export function levelRewards(): LevelReward[] {
  const out: LevelReward[] = [];
  for (const a of AVATARS) {
    if (a.unlockLevel !== undefined) {
      out.push({ level: a.unlockLevel, kind: "avatar", id: a.id, name: a.name });
    }
  }
  for (const f of FRAMES) {
    if (f.unlockLevel !== undefined) {
      out.push({ level: f.unlockLevel, kind: "frame", id: f.id, name: f.name });
    }
  }
  for (const t of TITLES) {
    if (t.unlockLevel !== undefined) {
      out.push({ level: t.unlockLevel, kind: "title", id: t.id, name: t.label });
    }
  }
  return out.sort((x, y) => x.level - y.level || REWARD_ORDER[x.kind] - REWARD_ORDER[y.kind]);
}

/* ------------------------------------------------------- Strands and chapters */

export const STRANDS: { id: Strand; label: string }[] = [
  { id: "number_algebra", label: "Number & Algebra" },
  { id: "geometry", label: "Geometry" },
  { id: "mensuration", label: "Mensuration" },
  { id: "trigonometry", label: "Trigonometry" },
  { id: "data_handling", label: "Data Handling" },
  { id: "attitude", label: "Learning Attitude" },
];

/** Which radar area each chapter's quizzes count towards (OUP S2, Chapters 1–13). */
export function strandOfChapter(chapter: number): { id: Strand; label: string } | null {
  const id = CHAPTER_STRANDS[chapter];
  if (!id) return null;
  return STRANDS.find((s) => s.id === id) ?? null;
}

export const CHAPTER_STRANDS: Record<number, Strand> = {
  1: "number_algebra",
  2: "number_algebra",
  3: "number_algebra",
  4: "number_algebra",
  5: "number_algebra",
  6: "geometry",
  7: "data_handling",
  8: "number_algebra",
  9: "geometry",
  10: "geometry",
  11: "geometry",
  12: "trigonometry",
  13: "mensuration",
};

export interface Objective {
  id: string;
  chapter: number;
  text: string;
}

/** "I can…" statements for each chapter's self-check. */
export const CHAPTER_OBJECTIVES: Objective[] = [
  {
    id: "ch1-round",
    chapter: 1,
    text: "I can round numbers to decimal places and significant figures.",
  },
  { id: "ch1-scientific", chapter: 1, text: "I can write numbers in scientific notation." },
  { id: "ch1-estimate", chapter: 1, text: "I can estimate answers by rounding." },
  { id: "ch1-limits", chapter: 1, text: "I can find the upper and lower limits of a measurement." },
  { id: "ch1-errors", chapter: 1, text: "I can find absolute, relative and percentage errors." },
  {
    id: "ch2-terms",
    chapter: 2,
    text: "I can name the terms, degree and coefficients of a polynomial.",
  },
  { id: "ch2-add", chapter: 2, text: "I can add and subtract polynomials." },
  { id: "ch2-multiply", chapter: 2, text: "I can multiply polynomials." },
  { id: "ch2-common", chapter: 2, text: "I can factorize by taking out common factors." },
  { id: "ch2-grouping", chapter: 2, text: "I can factorize by grouping terms." },
  { id: "ch3-tell", chapter: 3, text: "I can tell an identity from an equation." },
  {
    id: "ch3-expand",
    chapter: 3,
    text: "I can expand using the difference of squares and perfect square identities.",
  },
  { id: "ch3-factorize", chapter: 3, text: "I can factorize using identities." },
  { id: "ch3-calculate", chapter: 3, text: "I can use identities to make calculations easier." },
  { id: "ch4-simplify", chapter: 4, text: "I can simplify algebraic fractions." },
  { id: "ch4-multiply", chapter: 4, text: "I can multiply and divide algebraic fractions." },
  {
    id: "ch4-add",
    chapter: 4,
    text: "I can add and subtract algebraic fractions with different denominators.",
  },
  { id: "ch4-substitute", chapter: 4, text: "I can substitute values into a formula." },
  { id: "ch4-subject", chapter: 4, text: "I can change the subject of a formula." },
  {
    id: "ch5-graph",
    chapter: 5,
    text: "I can draw the graph of a linear equation in two unknowns.",
  },
  { id: "ch5-graphical", chapter: 5, text: "I can solve simultaneous equations with graphs." },
  {
    id: "ch5-substitution",
    chapter: 5,
    text: "I can solve simultaneous equations by substitution.",
  },
  { id: "ch5-elimination", chapter: 5, text: "I can solve simultaneous equations by elimination." },
  {
    id: "ch5-problems",
    chapter: 5,
    text: "I can set up and solve word problems with two unknowns.",
  },
  { id: "ch6-angles", chapter: 6, text: "I can use corresponding, alternate and interior angles." },
  { id: "ch6-parallel", chapter: 6, text: "I can prove that two lines are parallel." },
  { id: "ch6-polygon", chapter: 6, text: "I can find interior and exterior angles of polygons." },
  {
    id: "ch6-reasons",
    chapter: 6,
    text: "I can give reasons for each step in a geometry problem.",
  },
  { id: "ch7-stem", chapter: 7, text: "I can draw and read stem-and-leaf diagrams." },
  { id: "ch7-polygon", chapter: 7, text: "I can draw frequency polygons and frequency curves." },
  { id: "ch7-cumulative", chapter: 7, text: "I can draw and read cumulative frequency polygons." },
  { id: "ch7-choose", chapter: 7, text: "I can choose a suitable diagram for a set of data." },
  { id: "ch7-misleading", chapter: 7, text: "I can spot misleading graphs." },
  {
    id: "ch8-rate",
    chapter: 8,
    text: "I can find and compare rates, such as speed and unit price.",
  },
  {
    id: "ch8-ratio",
    chapter: 8,
    text: "I can simplify ratios and divide a quantity in a given ratio.",
  },
  { id: "ch8-three", chapter: 8, text: "I can work with ratios of three quantities, a : b : c." },
  {
    id: "ch8-proportion",
    chapter: 8,
    text: "I can solve problems on direct and inverse proportion.",
  },
  { id: "ch8-scale", chapter: 8, text: "I can use the scale of a map or a drawing." },
  {
    id: "ch9-congruent",
    chapter: 9,
    text: "I can prove that two triangles are congruent (SSS, SAS, ASA, AAS, RHS).",
  },
  {
    id: "ch9-similar",
    chapter: 9,
    text: "I can prove that two triangles are similar (AAA, 3 sides proportional, ratio of 2 sides and included angle).",
  },
  {
    id: "ch9-sides",
    chapter: 9,
    text: "I can find unknown sides and angles in congruent and similar triangles.",
  },
  { id: "ch9-isosceles", chapter: 9, text: "I can use the properties of isosceles triangles." },
  {
    id: "ch9-construct",
    chapter: 9,
    text: "I can construct angle bisectors and perpendicular bisectors.",
  },
  {
    id: "ch10-interior",
    chapter: 10,
    text: "I can find the sum of the interior angles of a polygon.",
  },
  {
    id: "ch10-exterior",
    chapter: 10,
    text: "I can use the fact that the exterior angles of a convex polygon add up to 360°.",
  },
  {
    id: "ch10-regular",
    chapter: 10,
    text: "I can find each angle of a regular polygon, and the number of sides from an angle.",
  },
  { id: "ch10-tessellate", chapter: 10, text: "I can explain which regular polygons tessellate." },
  {
    id: "ch11-theorem",
    chapter: 11,
    text: "I can use Pythagoras' theorem to find a side of a right-angled triangle.",
  },
  {
    id: "ch11-converse",
    chapter: 11,
    text: "I can use the converse of Pythagoras' theorem to test for a right angle.",
  },
  {
    id: "ch11-problems",
    chapter: 11,
    text: "I can solve practical problems with Pythagoras' theorem.",
  },
  { id: "ch11-irrational", chapter: 11, text: "I can tell rational and irrational numbers apart." },
  {
    id: "ch11-surds",
    chapter: 11,
    text: "I can simplify square roots and do simple operations with surds.",
  },
  {
    id: "ch12-ratios",
    chapter: 12,
    text: "I can name the opposite side, adjacent side and hypotenuse and write sin, cos and tan.",
  },
  {
    id: "ch12-calculator",
    chapter: 12,
    text: "I can use a calculator to find trigonometric ratios and angles.",
  },
  {
    id: "ch12-sides",
    chapter: 12,
    text: "I can find unknown sides and angles of right-angled triangles.",
  },
  { id: "ch12-special", chapter: 12, text: "I know the trigonometric ratios of 30°, 45° and 60°." },
  {
    id: "ch12-problems",
    chapter: 12,
    text: "I can solve simple practical problems with trigonometric ratios.",
  },
  { id: "ch13-arc", chapter: 13, text: "I can find the length of an arc." },
  { id: "ch13-sector", chapter: 13, text: "I can find the area of a sector." },
  { id: "ch13-cylinder-volume", chapter: 13, text: "I can find the volume of a cylinder." },
  {
    id: "ch13-cylinder-area",
    chapter: 13,
    text: "I can find the curved and total surface area of a cylinder.",
  },
  {
    id: "ch13-composite",
    chapter: 13,
    text: "I can solve problems on solids made of prisms and cylinders.",
  },
];

export function objectivesFor(chapter: number): Objective[] {
  return CHAPTER_OBJECTIVES.filter((o) => o.chapter === chapter);
}

/* ------------------------------------------------------ Chapter completion */

export const COMPLETION_WEIGHTS = { videos: 40, selfCheck: 40, chapterQuiz: 20 } as const;

export interface CompletionInput {
  videosTotal: number;
  videosWatched: number;
  objectivesTotal: number;
  objectivesChecked: number;
  chapterQuizDone: boolean;
}

export interface Completion {
  /** 0 to 100. */
  percent: number;
  parts: {
    id: "videos" | "selfCheck" | "chapterQuiz";
    label: string;
    done: number;
    total: number;
    weight: number;
  }[];
}

/**
 * Videos 40%, self-check 40%, chapter quiz 20%. When a chapter has no videos yet, the other
 * two parts share the whole 100% so the bar can still reach the end.
 */
export function chapterCompletion(input: CompletionInput): Completion {
  const parts = [
    {
      id: "videos" as const,
      label: "Videos",
      done: Math.min(input.videosWatched, input.videosTotal),
      total: input.videosTotal,
      weight: COMPLETION_WEIGHTS.videos,
    },
    {
      id: "selfCheck" as const,
      label: "Self-check",
      done: Math.min(input.objectivesChecked, input.objectivesTotal),
      total: input.objectivesTotal,
      weight: COMPLETION_WEIGHTS.selfCheck,
    },
    {
      id: "chapterQuiz" as const,
      label: "Chapter quiz",
      done: input.chapterQuizDone ? 1 : 0,
      total: 1,
      weight: COMPLETION_WEIGHTS.chapterQuiz,
    },
  ].filter((p) => p.total > 0);
  const totalWeight = parts.reduce((t, p) => t + p.weight, 0);
  const earned = parts.reduce((t, p) => t + (p.done / p.total) * p.weight, 0);
  return { percent: totalWeight ? Math.round((earned / totalWeight) * 100) : 0, parts };
}

/** Mastery stars from the chapter score: 50% one star, 70% two, 85% three. */
export function chapterStars(score: number | null): 0 | 1 | 2 | 3 {
  if (score === null) return 0;
  if (score >= 85) return 3;
  if (score >= 70) return 2;
  if (score >= 50) return 1;
  return 0;
}
