import { describe, expect, it } from "vitest";
import { CHAPTERS } from "@/lib/data";
import {
  MAP_LINKS,
  MAP_NODES,
  MAP_PREVIEWS,
  buildsOn,
  leadsTo,
  linkState,
  mapState,
  nextUp,
} from "@/lib/gamification/chapter-map";

const at = (o: Record<number, number>) => (chapter: number) => o[chapter] ?? 0;

describe("chapter map", () => {
  it("has one star for every chapter", () => {
    expect(MAP_NODES.map((n) => n.id).sort((a, b) => a - b)).toEqual(CHAPTERS.map((c) => c.id));
  });

  it("only links chapters that exist, and never in a circle", () => {
    const ids = new Set(MAP_NODES.map((n) => n.id));
    for (const l of MAP_LINKS) {
      expect(ids.has(l.from) && ids.has(l.to) && l.from !== l.to, `${l.from}-${l.to}`).toBe(true);
    }
    for (const p of MAP_PREVIEWS) expect(ids.has(p.from), p.id).toBe(true);
    const left = new Set(ids);
    while (left.size > 0) {
      const free = [...left].filter((id) =>
        MAP_LINKS.every((l) => l.to !== id || !left.has(l.from)),
      );
      expect(free.length, "a circle of links").toBeGreaterThan(0);
      for (const id of free) left.delete(id);
    }
  });

  it("keeps stars far enough apart to read their labels", () => {
    for (const a of MAP_NODES) {
      for (const b of MAP_NODES) {
        if (a.id >= b.id) continue;
        expect(Math.hypot(a.x - b.x, a.y - b.y), `wide ${a.id}-${b.id}`).toBeGreaterThanOrEqual(
          130,
        );
        expect(Math.hypot(a.tx - b.tx, a.ty - b.ty), `tall ${a.id}-${b.id}`).toBeGreaterThanOrEqual(
          110,
        );
      }
    }
  });

  it("works out how each star is drawn", () => {
    expect(mapState(1, at({}))).toBe("ready");
    expect(mapState(7, at({}))).toBe("ready");
    expect(mapState(3, at({}))).toBe("ahead");
    expect(mapState(3, at({ 2: 50 }))).toBe("ready");
    expect(mapState(3, at({ 2: 50, 3: 10 }))).toBe("started");
    expect(mapState(3, at({ 3: 100 }))).toBe("done");
    // A "helps" link never holds a chapter back.
    expect(mapState(11, at({}))).toBe("ready");
    // Trigonometry needs both Similarity and Pythagoras.
    expect(mapState(12, at({ 9: 100 }))).toBe("ahead");
    expect(mapState(12, at({ 9: 100, 11: 60 }))).toBe("ready");
  });

  it("suggests what to do next", () => {
    expect(nextUp(at({}))).toBe(1);
    expect(nextUp(at({ 1: 100 }))).toBe(2);
    expect(nextUp(at({ 1: 100, 2: 40, 6: 70 }))).toBe(6);
    expect(nextUp(at(Object.fromEntries(MAP_NODES.map((n) => [n.id, 100]))))).toBeNull();
  });

  it("lists what a chapter builds on and leads to", () => {
    expect(buildsOn(12).map((l) => l.from)).toEqual([9, 11]);
    expect(leadsTo(2).map((l) => l.to)).toEqual([3, 5]);
    expect(buildsOn(13).map((l) => l.kind)).toEqual(["helps"]);
  });

  it("lights a link as the earlier chapter fills up", () => {
    const link = MAP_LINKS.find((l) => l.from === 2 && l.to === 3);
    expect(link).toBeDefined();
    if (!link) return;
    expect(linkState(link, at({ 2: 100 }))).toBe("lit");
    expect(linkState(link, at({ 2: 60 }))).toBe("warm");
    expect(linkState(link, at({ 2: 10 }))).toBe("dim");
  });
});
