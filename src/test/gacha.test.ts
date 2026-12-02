import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CARD_ART_IDS } from "@/components/gacha/card-art";
import { CHAPTERS } from "@/lib/data";
import {
  CARDS,
  GACHA_RULES,
  RARITY_INFO,
  pityLeft,
  rollRarity,
  simulateDraw,
  summarizeCollection,
  type DrawRow,
} from "@/lib/gamification/cards";

const EMPTY = summarizeCollection([]);

function row(seq: number, card_id: string, rarity: string): DrawRow {
  return { seq, card_id, rarity, drawn_at: `2026-12-${String(seq).padStart(2, "0")}T00:00:00Z` };
}

describe("card album", () => {
  it("has 30 cards: 5 SSR, 10 SR and 15 R, numbered 1 to 30", () => {
    expect(CARDS).toHaveLength(30);
    expect(CARDS.filter((c) => c.rarity === "SSR")).toHaveLength(5);
    expect(CARDS.filter((c) => c.rarity === "SR")).toHaveLength(10);
    expect(CARDS.filter((c) => c.rarity === "R")).toHaveLength(15);
    expect(CARDS.map((c) => c.no)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
    expect(new Set(CARDS.map((c) => c.id)).size).toBe(30);
  });

  it("has one drawing for every card and no spare drawings", () => {
    expect([...CARD_ART_IDS].sort()).toEqual(CARDS.map((c) => c.id).sort());
  });

  it("gives every formula card a formula and links only to real chapters", () => {
    for (const card of CARDS) {
      if (card.kind === "formula") expect(card.formula, card.id).toBeTruthy();
      if (card.chapter !== undefined) {
        expect(
          CHAPTERS.some((c) => c.id === card.chapter),
          card.id,
        ).toBe(true);
      }
    }
  });

  it("matches the ids and rarities seeded by supabase/sql/0019_gacha.sql", () => {
    const sql = readFileSync("supabase/sql/0019_gacha.sql", "utf8");
    for (const card of CARDS) {
      expect(sql, card.id).toContain(`('${card.id}', '${card.rarity}', ${card.no})`);
    }
  });

  it("uses odds that add up to 1", () => {
    const total = RARITY_INFO.SSR.odds + RARITY_INFO.SR.odds + RARITY_INFO.R.odds;
    expect(total).toBeCloseTo(1, 10);
  });
});

describe("draw rules", () => {
  it("turns a roll into a rarity", () => {
    const fresh = { sinceSr: 0, sinceSsr: 0 };
    expect(rollRarity(0, fresh)).toBe("SSR");
    expect(rollRarity(0.029, fresh)).toBe("SSR");
    expect(rollRarity(0.03, fresh)).toBe("SR");
    expect(rollRarity(0.199, fresh)).toBe("SR");
    expect(rollRarity(0.2, fresh)).toBe("R");
    expect(rollRarity(0.999, fresh)).toBe("R");
  });

  it("guarantees SR or better on the 10th plain draw and SSR on the 40th", () => {
    expect(rollRarity(0.999, { sinceSr: GACHA_RULES.srPity - 2, sinceSsr: 0 })).toBe("R");
    expect(rollRarity(0.999, { sinceSr: GACHA_RULES.srPity - 1, sinceSsr: 0 })).toBe("SR");
    expect(rollRarity(0.999, { sinceSr: 0, sinceSsr: GACHA_RULES.ssrPity - 2 })).toBe("R");
    expect(rollRarity(0.999, { sinceSr: 0, sinceSsr: GACHA_RULES.ssrPity - 1 })).toBe("SSR");
  });

  it("makes the last card of a 5-draw SR or better when the others were all R", () => {
    const cards = simulateDraw(GACHA_RULES.multiCount, EMPTY, () => 0.999);
    expect(cards.map((c) => c.card.rarity)).toEqual(["R", "R", "R", "R", "SR"]);
  });

  it("marks only the first copy of a card as new", () => {
    const cards = simulateDraw(3, EMPTY, () => 0.5);
    expect(cards.map((c) => c.isNew)).toEqual([true, false, false]);
  });

  it("counts copies and the draws since the last SR and SSR", () => {
    const c = summarizeCollection([
      row(3, "card-thales", "R"),
      row(1, "card-euclid", "SSR"),
      row(2, "card-euler", "SR"),
      row(4, "card-thales", "R"),
    ]);
    expect(c.owned.get("card-thales")?.copies).toBe(2);
    expect(c.owned.get("card-thales")?.firstDrawnAt).toContain("12-03");
    expect(c.sinceSr).toBe(2);
    expect(c.sinceSsr).toBe(3);
    expect(c.totalDraws).toBe(4);
    expect(pityLeft(c)).toEqual({ sr: GACHA_RULES.srPity - 2, ssr: GACHA_RULES.ssrPity - 3 });
  });
});
