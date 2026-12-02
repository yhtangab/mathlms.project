/**
 * The first card album: 16 mathematicians and 14 formulas. The formulas follow S2 Chapters 1 to 13.
 *
 * The database (supabase/sql/0019_gacha.sql) only knows each card's id and rarity and does the
 * drawing. Names, stories and formulas live here, and the drawings live in
 * src/components/gacha/card-art.tsx. The ids and rarities in the three places must match;
 * src/test/gacha.test.ts checks this file against the drawings.
 */

export type CardRarity = "SSR" | "SR" | "R";
export type CardKind = "mathematician" | "formula";

export interface CardDef {
  /** Matches gacha_cards.id. Never rename an id after students have drawn it. */
  id: string;
  /** Album number, 1 to 30. */
  no: number;
  name: string;
  kind: CardKind;
  rarity: CardRarity;
  /** Dates and place for a person; the topic for a formula. */
  caption: string;
  /** KaTeX source, without the $ signs. */
  formula?: string;
  /** Two short sentences shown when the card is opened. */
  story: string;
  /** The S2 chapter this card links to, when there is one. */
  chapter?: number;
}

export const RARITY_ORDER: readonly CardRarity[] = ["SSR", "SR", "R"];

export const RARITY_INFO: Record<CardRarity, { label: string; odds: number }> = {
  SSR: { label: "Supernova", odds: 0.03 },
  SR: { label: "Nebula", odds: 0.17 },
  R: { label: "Star", odds: 0.8 },
};

/** The same numbers as draw_gacha() in supabase/sql/0019_gacha.sql. Change both together. */
export const GACHA_RULES = {
  /** A draw is SR or better when the previous 9 draws were all R. */
  srPity: 10,
  /** A draw is SSR when the previous 39 draws had no SSR. */
  ssrPity: 40,
  /** Cards in a multi-draw. The last card is SR or better if none came before it. */
  multiCount: 5,
  defaultPrice: 2,
} as const;

export const CARDS: readonly CardDef[] = [
  {
    id: "card-euclid",
    no: 1,
    name: "Euclid",
    kind: "mathematician",
    rarity: "SSR",
    caption: "c. 300 BC · Alexandria",
    story:
      "Wrote the Elements, thirteen books that build geometry step by step from a few starting rules. The drawing is its very first proof: an equilateral triangle made with two circles.",
    chapter: 6,
  },
  {
    id: "card-archimedes",
    no: 2,
    name: "Archimedes",
    kind: "mathematician",
    rarity: "SSR",
    caption: "c. 287–212 BC · Syracuse",
    formula: "\\dfrac{V_{\\text{sphere}}}{V_{\\text{cylinder}}} = \\dfrac{2}{3}",
    story:
      "Proved that a sphere fills exactly two thirds of the cylinder that just encloses it. He was so proud of the result that he asked for this figure to be carved on his tomb.",
    chapter: 13,
  },
  {
    id: "card-gauss",
    no: 3,
    name: "Carl Friedrich Gauss",
    kind: "mathematician",
    rarity: "SSR",
    caption: "1777–1855 · Germany",
    story:
      "At 18 he proved that a regular polygon with 17 sides can be drawn using only a ruler and compasses. It was the first new construction of its kind in about 2,000 years.",
  },
  {
    id: "card-f-pythagoras",
    no: 4,
    name: "Pythagoras' Theorem",
    kind: "formula",
    rarity: "SSR",
    caption: "Right-angled triangles",
    formula: "a^2 + b^2 = c^2",
    story:
      "In a right-angled triangle, the squares on the two shorter sides add up to the square on the longest side. The drawing follows a proof by Zhao Shuang, a Chinese mathematician of the 3rd century.",
    chapter: 11,
  },
  {
    id: "card-f-difference-of-squares",
    no: 5,
    name: "Difference of Two Squares",
    kind: "formula",
    rarity: "SSR",
    caption: "Identities",
    formula: "a^2 - b^2 = (a + b)(a - b)",
    story:
      "Cut a small square from the corner of a large one and move one strip to the side. The L-shape becomes a rectangle that is a + b long and a − b wide.",
    chapter: 3,
  },
  {
    id: "card-pythagoras",
    no: 6,
    name: "Pythagoras",
    kind: "mathematician",
    rarity: "SR",
    caption: "c. 570–495 BC · Samos",
    story:
      "Led a school in southern Italy that believed numbers explain the world. The theorem named after him was already in use in Babylon about a thousand years earlier.",
    chapter: 11,
  },
  {
    id: "card-al-khwarizmi",
    no: 7,
    name: "Al-Khwarizmi",
    kind: "mathematician",
    rarity: "SR",
    caption: "c. 780–850 · Baghdad",
    story:
      "His book on solving equations gave us the word algebra, from al-jabr in its title, and his own name became the word algorithm. The drawing shows how he completed the square.",
    chapter: 3,
  },
  {
    id: "card-descartes",
    no: 8,
    name: "René Descartes",
    kind: "mathematician",
    rarity: "SR",
    caption: "1596–1650 · France",
    story:
      "Joined algebra to geometry by giving every point a pair of numbers, so that a curve can be written as an equation. The Cartesian plane is named after him.",
    chapter: 5,
  },
  {
    id: "card-euler",
    no: 9,
    name: "Leonhard Euler",
    kind: "mathematician",
    rarity: "SR",
    caption: "1707–1783 · Switzerland",
    story:
      "Showed in 1736 that no walk can cross each of the seven bridges of Königsberg exactly once, because every piece of land has an odd number of bridges. The puzzle began graph theory.",
  },
  {
    id: "card-liu-hui",
    no: 10,
    name: "Liu Hui",
    kind: "mathematician",
    rarity: "SR",
    caption: "3rd century · China",
    formula: "\\pi \\approx 3.1416",
    story:
      "Found π by fitting polygons with more and more sides inside a circle, starting from a hexagon. His method reached about 3.1416.",
    chapter: 1,
  },
  {
    id: "card-f-perfect-square",
    no: 11,
    name: "Perfect Square Identity",
    kind: "formula",
    rarity: "SR",
    caption: "Identities",
    formula: "(a + b)^2 = a^2 + 2ab + b^2",
    story:
      "A square with side a + b is made of a square a², a square b² and two rectangles ab. The same picture with a − b gives (a − b)² = a² − 2ab + b².",
    chapter: 3,
  },
  {
    id: "card-f-triangle-sum",
    no: 12,
    name: "Angle Sum of a Triangle",
    kind: "formula",
    rarity: "SR",
    caption: "Angles",
    formula: "\\angle A + \\angle B + \\angle C = 180^\\circ",
    story:
      "Draw a line through one corner parallel to the opposite side. The alternate angles copy the other two corners onto that line, and the three angles make a straight line.",
    chapter: 6,
  },
  {
    id: "card-f-polygon-sum",
    no: 13,
    name: "Angle Sum of a Polygon",
    kind: "formula",
    rarity: "SR",
    caption: "Polygons",
    formula: "(n - 2) \\times 180^\\circ",
    story:
      "From one corner, a polygon with n sides can be cut into n − 2 triangles. Each triangle adds 180°, so a hexagon has 4 × 180° = 720°.",
    chapter: 10,
  },
  {
    id: "card-f-trig",
    no: 14,
    name: "Trigonometric Ratios",
    kind: "formula",
    rarity: "SR",
    caption: "Trigonometry",
    formula: "\\sin\\theta = \\dfrac{\\text{opposite}}{\\text{hypotenuse}}",
    story:
      "In every right-angled triangle with the same angle θ, the sides are in the same ratios. Cosine is adjacent over hypotenuse, and tangent is opposite over adjacent.",
    chapter: 12,
  },
  {
    id: "card-f-percentage-error",
    no: 15,
    name: "Percentage Error",
    kind: "formula",
    rarity: "SR",
    caption: "Approximation and errors",
    formula: "\\dfrac{\\text{maximum absolute error}}{\\text{measured value}} \\times 100\\%",
    story:
      "A length read as 3 cm to the nearest cm could be anywhere from 2.5 cm up to 3.5 cm. The maximum absolute error is half of the scale interval.",
    chapter: 1,
  },
  {
    id: "card-thales",
    no: 16,
    name: "Thales",
    kind: "mathematician",
    rarity: "R",
    caption: "c. 624–546 BC · Miletus",
    story:
      "One of the first people known to prove facts in geometry instead of only measuring. One result linked to him: an angle drawn in a semicircle is always a right angle.",
  },
  {
    id: "card-eratosthenes",
    no: 17,
    name: "Eratosthenes",
    kind: "mathematician",
    rarity: "R",
    caption: "c. 276–194 BC · Cyrene",
    story:
      "Invented the sieve for finding prime numbers: cross out every multiple and the primes remain. He also estimated the distance round the Earth from shadows in two cities.",
  },
  {
    id: "card-zu-chongzhi",
    no: 18,
    name: "Zu Chongzhi",
    kind: "mathematician",
    rarity: "R",
    caption: "429–500 · China",
    formula: "3.1415926 < \\pi < 3.1415927",
    story:
      "Showed that π lies between 3.1415926 and 3.1415927 and gave the fraction 355/113. Nobody found a more accurate value for about 900 years.",
    chapter: 1,
  },
  {
    id: "card-fibonacci",
    no: 19,
    name: "Fibonacci",
    kind: "mathematician",
    rarity: "R",
    caption: "c. 1170–1250 · Pisa",
    story:
      "His book Liber Abaci (1202) helped bring the digits 0 to 9 into use in Europe. A puzzle in it about rabbits gives the sequence 1, 1, 2, 3, 5, 8, 13.",
  },
  {
    id: "card-pascal",
    no: 20,
    name: "Blaise Pascal",
    kind: "mathematician",
    rarity: "R",
    caption: "1623–1662 · France",
    story:
      "Studied the number triangle in which each number is the sum of the two above it. In China the same triangle is named after Yang Hui, who wrote about it 400 years earlier.",
    chapter: 3,
  },
  {
    id: "card-hypatia",
    no: 21,
    name: "Hypatia",
    kind: "mathematician",
    rarity: "R",
    caption: "died 415 · Alexandria",
    story:
      "Taught mathematics and astronomy in Alexandria and wrote about the curves made by slicing a cone. She is the first woman mathematician whose life is well recorded.",
  },
  {
    id: "card-nightingale",
    no: 22,
    name: "Florence Nightingale",
    kind: "mathematician",
    rarity: "R",
    caption: "1820–1910 · Britain",
    story:
      "Used statistics from army hospitals to show that far more soldiers died of disease than of wounds. Her polar area charts helped persuade the government to make hospitals cleaner.",
    chapter: 7,
  },
  {
    id: "card-ramanujan",
    no: 23,
    name: "Srinivasa Ramanujan",
    kind: "mathematician",
    rarity: "R",
    caption: "1887–1920 · India",
    story:
      "Largely self-taught, he filled notebooks with thousands of results. He studied the number of ways to write a whole number as a sum: for 5 there are 7.",
  },
  {
    id: "card-f-distributive",
    no: 24,
    name: "Distributive Law",
    kind: "formula",
    rarity: "R",
    caption: "Polynomials",
    formula: "a(b + c) = ab + ac",
    story:
      "A rectangle a high and b + c wide can be split into two rectangles with areas ab and ac. Read from right to left, the same law takes out a common factor.",
    chapter: 2,
  },
  {
    id: "card-f-similar",
    no: 25,
    name: "Similar Triangles",
    kind: "formula",
    rarity: "R",
    caption: "Similarity",
    formula: "\\dfrac{a'}{a} = \\dfrac{b'}{b} = \\dfrac{c'}{c} = k",
    story:
      "Triangles with the same three angles have the same shape. Every side of the larger one is the matching side of the smaller one multiplied by the same number.",
    chapter: 9,
  },
  {
    id: "card-f-circle-area",
    no: 26,
    name: "Area of a Circle",
    kind: "formula",
    rarity: "R",
    caption: "Mensuration",
    formula: "A = \\pi r^2",
    story:
      "Cut a circle into thin slices and lay them head to tail. They make a shape close to a rectangle that is πr wide and r tall.",
    chapter: 13,
  },
  {
    id: "card-f-parallel",
    no: 27,
    name: "Alternate Angles",
    kind: "formula",
    rarity: "R",
    caption: "Parallel lines",
    formula: "a = b \\quad (\\text{alt. } \\angle\\text{s})",
    story:
      "When a line crosses two parallel lines, the angles on opposite sides between the lines are equal. If such angles are equal, the two lines must be parallel.",
    chapter: 6,
  },
  {
    id: "card-f-exterior",
    no: 28,
    name: "Exterior Angles of a Polygon",
    kind: "formula",
    rarity: "R",
    caption: "Polygons",
    formula: "\\text{sum of exterior angles} = 360^\\circ",
    story:
      "Walk once round any convex polygon and you turn through each exterior angle in turn. By the time you face the same way again, you have made one full turn.",
    chapter: 10,
  },
  {
    id: "card-f-simultaneous",
    no: 29,
    name: "Simultaneous Equations",
    kind: "formula",
    rarity: "R",
    caption: "Two unknowns",
    formula: "\\begin{cases} a_1x + b_1y = c_1 \\\\ a_2x + b_2y = c_2 \\end{cases}",
    story:
      "Each linear equation in x and y is a straight line. The point where the two lines cross is the one pair of values that fits both equations.",
    chapter: 5,
  },
  {
    id: "card-f-ratio",
    no: 30,
    name: "Dividing in a Ratio",
    kind: "formula",
    rarity: "R",
    caption: "Ratios",
    formula: "\\dfrac{a}{a+b} \\times \\text{total}",
    story:
      "To share a quantity in the ratio a : b, cut it into a + b equal parts. The first share takes a of the parts and the second takes b.",
    chapter: 8,
  },
];

const BY_ID = new Map(CARDS.map((c) => [c.id, c]));

export function cardById(id: string): CardDef | undefined {
  return BY_ID.get(id);
}

/** One row of gacha_draws, as much of it as the pages need. */
export interface DrawRow {
  card_id: string;
  rarity: string;
  drawn_at: string;
  seq: number;
}

/** One card that came out of a draw. */
export interface DrawnCard {
  card: CardDef;
  isNew: boolean;
}

export interface OwnedCard {
  copies: number;
  firstDrawnAt: string;
}

export interface Collection {
  owned: Map<string, OwnedCard>;
  /** Draws made since the last SR or SSR. */
  sinceSr: number;
  /** Draws made since the last SSR. */
  sinceSsr: number;
  totalDraws: number;
}

export function summarizeCollection(rows: readonly DrawRow[]): Collection {
  const sorted = [...rows].sort((a, b) => a.seq - b.seq);
  const owned = new Map<string, OwnedCard>();
  let sinceSr = 0;
  let sinceSsr = 0;
  for (const row of sorted) {
    const have = owned.get(row.card_id);
    if (have) have.copies += 1;
    else owned.set(row.card_id, { copies: 1, firstDrawnAt: row.drawn_at });
    sinceSsr = row.rarity === "SSR" ? 0 : sinceSsr + 1;
    sinceSr = row.rarity === "SSR" || row.rarity === "SR" ? 0 : sinceSr + 1;
  }
  return { owned, sinceSr, sinceSsr, totalDraws: sorted.length };
}

/** Draws left before the next guaranteed SR-or-better and the next guaranteed SSR. */
export function pityLeft(c: Pick<Collection, "sinceSr" | "sinceSsr">): { sr: number; ssr: number } {
  return {
    sr: Math.max(1, GACHA_RULES.srPity - c.sinceSr),
    ssr: Math.max(1, GACHA_RULES.ssrPity - c.sinceSsr),
  };
}

/** The rarity of one draw. `roll` is a random number from 0 (inclusive) to 1 (exclusive). */
export function rollRarity(
  roll: number,
  state: { sinceSr: number; sinceSsr: number; forceSr?: boolean },
): CardRarity {
  if (state.sinceSsr >= GACHA_RULES.ssrPity - 1) return "SSR";
  if (roll < RARITY_INFO.SSR.odds) return "SSR";
  if (
    state.forceSr === true ||
    state.sinceSr >= GACHA_RULES.srPity - 1 ||
    roll < RARITY_INFO.SSR.odds + RARITY_INFO.SR.odds
  ) {
    return "SR";
  }
  return "R";
}

/**
 * A draw worked out in the browser, with the same rules as the database. Only for a teacher's
 * preview and the sandbox students: nothing is saved and no Math Coins are spent.
 */
export function simulateDraw(
  count: number,
  collection: Collection,
  random: () => number = Math.random,
): DrawnCard[] {
  let sinceSr = collection.sinceSr;
  let sinceSsr = collection.sinceSsr;
  const seen = new Set(collection.owned.keys());
  const out: DrawnCard[] = [];
  let gotSr = false;
  for (let i = 0; i < count; i += 1) {
    const last = count >= GACHA_RULES.multiCount && i === count - 1;
    const rarity = rollRarity(random(), { sinceSr, sinceSsr, forceSr: last && !gotSr });
    const pool = CARDS.filter((c) => c.rarity === rarity);
    const card = pool[Math.floor(random() * pool.length)] ?? pool[0];
    if (!card) continue;
    out.push({ card, isNew: !seen.has(card.id) });
    seen.add(card.id);
    sinceSsr = rarity === "SSR" ? 0 : sinceSsr + 1;
    sinceSr = rarity === "R" ? sinceSr + 1 : 0;
    if (rarity !== "R") gotSr = true;
  }
  return out;
}
