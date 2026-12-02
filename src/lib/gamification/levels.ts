/**
 * Levels, ranks and where EXP comes from.
 *
 * EXP is worked out from things the student has really done, every time the game is published
 * (src/lib/gamification/rules.ts calls expBreakdown). Nothing here is stored on its own: change
 * a number in EXP_RULES and every student's EXP follows at the next publish.
 *
 * What each level unlocks is not in this file. It is the `unlockLevel` field on avatars, frames
 * and titles in catalog.ts; see levelRewards() there.
 */

/** EXP for each activity. Rank rewards (top 3, top 10, most improved) stay in REWARD_RULES. */
export const EXP_RULES = {
  /** A chapter video watched to the end. */
  video: 20,
  /** One self-check statement ticked. */
  selfCheck: 5,
  /** A chapter whose progress bar is at 100%. */
  chapterComplete: 100,
  /** One piece of homework handed in. */
  homework: 15,
  /** Sitting a short quiz or chapter quiz (any mark). */
  quizSat: 20,
  /** Extra for the quiz percentage: the highest step reached counts once. */
  quizBonus: [
    { min: 85, exp: 30 },
    { min: 70, exp: 20 },
    { min: 50, exp: 10 },
  ],
  /** One day's check-in question answered. */
  checkin: 5,
  /** A mistake in the Mistake Vault marked as mastered. */
  mistakeMastered: 10,
  /** Answering or taking part in class once (includes lucky-draw answers). */
  classVoice: 10,
  /** Each badge tier reached: Bronze, Silver, Gold, Diamond. Index 0 is unused. */
  badgeTier: [0, 50, 100, 200, 400],
  /** A card collected for the first time, by rarity, and any later copy. */
  cardNew: { R: 10, SR: 30, SSR: 100 },
  cardCopy: 5,
} as const;

export const LEVEL_CAP = 30;

/** EXP needed to go from `level` to the next one: 100, 140, 180, … (40 more each time). */
export function expToNext(level: number): number {
  return 100 + 40 * (Math.max(1, Math.trunc(level)) - 1);
}

/** Total EXP at which `level` begins. Level 1 begins at 0. */
export function expForLevel(level: number): number {
  const n = Math.min(LEVEL_CAP, Math.max(1, Math.trunc(level))) - 1;
  return 100 * n + 20 * n * (n - 1);
}

export function levelFromExp(exp: number): number {
  const value = Number.isFinite(exp) ? Math.max(0, exp) : 0;
  let level = 1;
  while (level < LEVEL_CAP && value >= expForLevel(level + 1)) level += 1;
  return level;
}

export interface LevelProgress {
  level: number;
  /** EXP earned inside the current level. */
  into: number;
  /** EXP the current level takes from start to finish. 0 at the level cap. */
  span: number;
  /** EXP still needed for the next level. 0 at the level cap. */
  toNext: number;
  /** 0 to 100. Always 100 at the level cap. */
  percent: number;
  atCap: boolean;
}

export function levelProgress(exp: number): LevelProgress {
  const value = Number.isFinite(exp) ? Math.max(0, Math.floor(exp)) : 0;
  const level = levelFromExp(value);
  if (level >= LEVEL_CAP) {
    return {
      level,
      into: value - expForLevel(level),
      span: 0,
      toNext: 0,
      percent: 100,
      atCap: true,
    };
  }
  const start = expForLevel(level);
  const span = expForLevel(level + 1) - start;
  const into = value - start;
  return {
    level,
    into,
    span,
    toNext: span - into,
    percent: Math.min(100, Math.round((into / span) * 100)),
    atCap: false,
  };
}

/* --------------------------------------------------------------------- Ranks */

export type RankId = "natural" | "integer" | "rational" | "real" | "complex" | "quaternion";

export interface RankDef {
  id: RankId;
  name: string;
  /** The letter mathematicians use for this set of numbers. Drawn by RankEmblem, not typed. */
  letter: "N" | "Z" | "Q" | "R" | "C" | "H";
  /** First and last level of the rank. */
  from: number;
  to: number;
  /** Sides of the emblem's polygon. 0 means a circle. */
  sides: number;
  /** One line shown under the rank name. */
  blurb: string;
}

/**
 * Six ranks, named after the number systems. Each one contains the one before it, so moving up
 * a rank means your numbers can do more.
 */
export const RANKS: readonly RankDef[] = [
  {
    id: "natural",
    name: "Natural",
    letter: "N",
    from: 1,
    to: 4,
    sides: 3,
    blurb: "The counting numbers: 1, 2, 3 and so on.",
  },
  {
    id: "integer",
    name: "Integer",
    letter: "Z",
    from: 5,
    to: 9,
    sides: 4,
    blurb: "Add zero and the negatives, and subtraction always works.",
  },
  {
    id: "rational",
    name: "Rational",
    letter: "Q",
    from: 10,
    to: 14,
    sides: 5,
    blurb: "Add fractions, and division always works.",
  },
  {
    id: "real",
    name: "Real",
    letter: "R",
    from: 15,
    to: 19,
    sides: 6,
    blurb: "Add the irrationals such as √2 and π, and the number line has no gaps.",
  },
  {
    id: "complex",
    name: "Complex",
    letter: "C",
    from: 20,
    to: 24,
    sides: 8,
    blurb: "Add i, the square root of −1, and every polynomial has a root.",
  },
  {
    id: "quaternion",
    name: "Quaternion",
    letter: "H",
    from: 25,
    to: LEVEL_CAP,
    sides: 0,
    blurb: "Hamilton's four-part numbers, used today to turn objects in 3D graphics.",
  },
];

export function rankOfLevel(level: number): RankDef {
  const n = Math.min(LEVEL_CAP, Math.max(1, Math.trunc(level)));
  for (const rank of RANKS) {
    if (n >= rank.from && n <= rank.to) return rank;
  }
  // Unreachable: the ranks cover 1 to LEVEL_CAP. Kept so the return type has no undefined.
  return {
    id: "natural",
    name: "Natural",
    letter: "N",
    from: 1,
    to: 4,
    sides: 3,
    blurb: "",
  };
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI"] as const;

/** "Rational III": the rank and how far through it the level is. */
export function rankLabel(level: number): string {
  const rank = rankOfLevel(level);
  const step = Math.min(LEVEL_CAP, Math.max(1, Math.trunc(level))) - rank.from;
  return `${rank.name} ${ROMAN[step] ?? ""}`.trim();
}

/** One thing a level unlocks. Built from the catalogue by levelRewards() in catalog.ts. */
export interface LevelReward {
  level: number;
  kind: "avatar" | "frame" | "title";
  id: string;
  name: string;
}

/* ---------------------------------------------------------------- EXP sources */

/** Counts of what one student has done. Everything missing counts as zero. */
export interface ExpInput {
  /** Quiz percentages, one for each short quiz or chapter quiz with a mark. */
  quizPercents?: readonly number[];
  homeworkSubmitted?: number;
  videosWatched?: number;
  selfChecks?: number;
  chaptersComplete?: number;
  checkinDays?: number;
  mistakesMastered?: number;
  classVoice?: number;
  /** The highest tier (1 to 4) of each badge the student holds. */
  badgeTiers?: readonly number[];
  cards?: { newR: number; newSR: number; newSSR: number; copies: number };
  /** EXP already in the reward ledger: quiz ranks and Most Improved. */
  rankRewards?: number;
  /** EXP typed in by the teacher (students.xp). */
  teacherBonus?: number;
}

export type ExpSourceId =
  | "videos"
  | "selfChecks"
  | "chapters"
  | "homework"
  | "quizzes"
  | "checkins"
  | "mistakes"
  | "classVoice"
  | "badges"
  | "cards"
  | "ranks"
  | "bonus";

export interface ExpSource {
  id: ExpSourceId;
  label: string;
  /** How it is earned, for the "How to earn EXP" list. */
  rule: string;
  /** How many times it was earned. Null where a count would not mean anything. */
  count: number | null;
  exp: number;
}

function whole(n: number | undefined): number {
  return n !== undefined && Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
}

function quizExp(percent: number): number {
  const bonus = EXP_RULES.quizBonus.find((step) => percent >= step.min)?.exp ?? 0;
  return EXP_RULES.quizSat + bonus;
}

/** One row for every source, in a fixed order, including the ones still at zero. */
export function expBreakdown(input: ExpInput): ExpSource[] {
  const quizzes = input.quizPercents ?? [];
  const tiers = input.badgeTiers ?? [];
  const badgeExp = tiers.reduce((total, tier) => {
    let sum = 0;
    for (let t = 1; t <= Math.min(4, whole(tier)); t += 1) sum += EXP_RULES.badgeTier[t] ?? 0;
    return total + sum;
  }, 0);
  const cards = input.cards ?? { newR: 0, newSR: 0, newSSR: 0, copies: 0 };
  const cardCount = whole(cards.newR) + whole(cards.newSR) + whole(cards.newSSR);
  const cardExp =
    whole(cards.newR) * EXP_RULES.cardNew.R +
    whole(cards.newSR) * EXP_RULES.cardNew.SR +
    whole(cards.newSSR) * EXP_RULES.cardNew.SSR +
    whole(cards.copies) * EXP_RULES.cardCopy;
  const row = (
    id: ExpSourceId,
    label: string,
    rule: string,
    count: number | null,
    exp: number,
  ): ExpSource => ({ id, label, rule, count, exp });
  return [
    row(
      "videos",
      "Chapter videos",
      `${EXP_RULES.video} for each video watched to the end`,
      whole(input.videosWatched),
      whole(input.videosWatched) * EXP_RULES.video,
    ),
    row(
      "selfChecks",
      "Self-check",
      `${EXP_RULES.selfCheck} for each statement you tick`,
      whole(input.selfChecks),
      whole(input.selfChecks) * EXP_RULES.selfCheck,
    ),
    row(
      "chapters",
      "Chapters completed",
      `${EXP_RULES.chapterComplete} when a chapter reaches 100%`,
      whole(input.chaptersComplete),
      whole(input.chaptersComplete) * EXP_RULES.chapterComplete,
    ),
    row(
      "homework",
      "Homework",
      `${EXP_RULES.homework} for each piece handed in`,
      whole(input.homeworkSubmitted),
      whole(input.homeworkSubmitted) * EXP_RULES.homework,
    ),
    row(
      "quizzes",
      "Quizzes",
      `${EXP_RULES.quizSat} for sitting a quiz, plus 10, 20 or 30 for 50%, 70% or 85%`,
      quizzes.length,
      quizzes.reduce((total, p) => total + quizExp(p), 0),
    ),
    row(
      "checkins",
      "Daily check-in",
      `${EXP_RULES.checkin} for each day you answer`,
      whole(input.checkinDays),
      whole(input.checkinDays) * EXP_RULES.checkin,
    ),
    row(
      "mistakes",
      "Mistake Vault",
      `${EXP_RULES.mistakeMastered} for each mistake you master`,
      whole(input.mistakesMastered),
      whole(input.mistakesMastered) * EXP_RULES.mistakeMastered,
    ),
    row(
      "classVoice",
      "Speaking up in class",
      `${EXP_RULES.classVoice} each time you answer or take part`,
      whole(input.classVoice),
      whole(input.classVoice) * EXP_RULES.classVoice,
    ),
    row(
      "badges",
      "Badges",
      "50, 100, 200 and 400 for Bronze, Silver, Gold and Diamond",
      tiers.filter((t) => t >= 1).length,
      badgeExp,
    ),
    row(
      "cards",
      "Card album",
      "10, 30 or 100 for a new R, SR or SSR card, and 5 for a copy",
      cardCount,
      cardExp,
    ),
    row(
      "ranks",
      "Quiz ranks",
      "150 for top 3, 50 for top 10, 100 for Most Improved",
      null,
      whole(input.rankRewards),
    ),
    row("bonus", "Teacher bonus", "Given by your teacher", null, whole(input.teacherBonus)),
  ];
}

export function totalExp(sources: readonly Pick<ExpSource, "exp">[]): number {
  return sources.reduce((total, s) => total + s.exp, 0);
}
