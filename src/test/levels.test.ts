import { describe, expect, it } from "vitest";
import { AVATAR_GLYPH_IDS } from "@/components/game/avatar-glyphs";
import { AVATARS, FRAMES, TITLES, levelRewards } from "@/lib/gamification/catalog";
import {
  LEVEL_CAP,
  RANKS,
  expBreakdown,
  expForLevel,
  expToNext,
  levelFromExp,
  levelProgress,
  rankLabel,
  rankOfLevel,
  totalExp,
} from "@/lib/gamification/levels";

describe("level curve", () => {
  it("starts each level at 100, 240, 420 … with 40 more EXP per level", () => {
    expect([1, 2, 3, 10, 15, 20, 25, 30].map(expForLevel)).toEqual([
      0, 100, 240, 2340, 5040, 8740, 13440, 19140,
    ]);
    expect(expForLevel(5) - expForLevel(4)).toBe(expToNext(4));
  });

  it("turns EXP into a level and stops at the cap", () => {
    expect([0, 99, 100, 239, 240, 19139, 19140, 999999, -5, Number.NaN].map(levelFromExp)).toEqual([
      1, 1, 2, 2, 3, 29, 30, 30, 1, 1,
    ]);
  });

  it("reports progress inside a level", () => {
    expect(levelProgress(170)).toEqual({
      level: 2,
      into: 70,
      span: 140,
      toNext: 70,
      percent: 50,
      atCap: false,
    });
    expect(levelProgress(20000)).toMatchObject({ level: LEVEL_CAP, atCap: true, percent: 100 });
  });
});

describe("ranks", () => {
  it("cover every level once", () => {
    const covered = RANKS.reduce((t, r) => t + (r.to - r.from + 1), 0);
    expect(covered).toBe(LEVEL_CAP);
    expect([1, 4, 5, 9, 10, 14, 15, 19, 20, 24, 25, 30].map((l) => rankOfLevel(l).id)).toEqual([
      "natural",
      "natural",
      "integer",
      "integer",
      "rational",
      "rational",
      "real",
      "real",
      "complex",
      "complex",
      "quaternion",
      "quaternion",
    ]);
  });

  it("labels a level with its rank and step", () => {
    expect([1, 4, 5, 12, 30].map(rankLabel)).toEqual([
      "Natural I",
      "Natural IV",
      "Integer I",
      "Rational III",
      "Quaternion VI",
    ]);
  });
});

describe("EXP sources", () => {
  it("adds up each activity by its rule", () => {
    const rows = expBreakdown({
      quizPercents: [40, 50, 70, 85, 100],
      homeworkSubmitted: 3,
      videosWatched: 2,
      selfChecks: 4,
      chaptersComplete: 1,
      checkinDays: 6,
      mistakesMastered: 2,
      classVoice: 3,
      badgeTiers: [1, 3, 0],
      cards: { newR: 2, newSR: 1, newSSR: 1, copies: 3 },
      rankRewards: 200,
      teacherBonus: 50,
    });
    expect(rows.map((r) => r.exp)).toEqual([40, 20, 100, 45, 190, 30, 20, 30, 400, 165, 200, 50]);
    expect(totalExp(rows)).toBe(1290);
  });

  it("is zero for a student who has done nothing", () => {
    expect(totalExp(expBreakdown({}))).toBe(0);
  });
});

describe("level rewards", () => {
  const rewards = levelRewards();

  it("only uses levels 1 to 30 and ids that exist in the catalogue", () => {
    for (const r of rewards) {
      expect(r.level).toBeGreaterThanOrEqual(1);
      expect(r.level).toBeLessThanOrEqual(LEVEL_CAP);
      const list = r.kind === "avatar" ? AVATARS : r.kind === "frame" ? FRAMES : TITLES;
      expect(
        list.some((x) => x.id === r.id),
        r.id,
      ).toBe(true);
    }
  });

  it("gives every rank an emblem picture at its first level", () => {
    for (const rank of RANKS) {
      expect(
        rewards.some(
          (r) => r.kind === "avatar" && r.level === rank.from && r.id === `avatar-rank-${rank.id}`,
        ),
        rank.id,
      ).toBe(true);
    }
  });

  it("has a drawing for every glyph avatar", () => {
    for (const a of AVATARS) {
      if (a.glyph) expect(AVATAR_GLYPH_IDS, a.id).toContain(a.glyph);
    }
  });
});
