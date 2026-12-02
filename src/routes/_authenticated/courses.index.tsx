import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ChartColumn,
  Copy,
  Cylinder,
  Divide,
  Equal,
  Hexagon,
  Puzzle,
  Radical,
  Scale,
  Star,
  Target,
  TrendingUp,
  Triangle,
  TriangleRight,
  type LucideIcon,
} from "lucide-react";
import { AppShell, CHAPTER_STATUS as STATUS, scoreTone } from "@/components/AppShell";
import { ChapterMap, type MapChapter } from "@/components/game/ChapterMap";
import { PageHeader } from "@/components/PageParts";
import { chapterOfLabel } from "@/lib/assessments";
import { useApp } from "@/lib/app-store";
import { CHAPTERS, chapterStatus } from "@/lib/data";
import {
  chapterCompletion,
  chapterStars,
  objectivesFor,
  strandOfChapter,
} from "@/lib/gamification/catalog";
import { TONES, chapterTone } from "@/lib/tones";
import { cn } from "@/lib/utils";

const CHAPTER_RANGE = `1–${CHAPTERS.length}`;

export const Route = createFileRoute("/_authenticated/courses/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Chapters — HLC Math" },
      {
        name: "description",
        content: `S2 Mathematics chapters ${CHAPTER_RANGE} as a star chart, with videos, notes, self-checks and progress.`,
      },
      { property: "og:title", content: "Chapters — HLC Math" },
      { property: "og:description", content: `S2 Mathematics chapters ${CHAPTER_RANGE}.` },
    ],
  }),
  component: Courses,
});

/** A picture for each chapter's topic, used in the list view. */
const CHAPTER_ICONS: Record<number, LucideIcon> = {
  1: Target,
  2: Puzzle,
  3: Equal,
  4: Divide,
  5: TrendingUp,
  6: Triangle,
  7: ChartColumn,
  8: Scale,
  9: Copy,
  10: Hexagon,
  11: Radical,
  12: TriangleRight,
  13: Cylinder,
};

type View = "map" | "list";

/** Which view the student last chose, kept in this browser. A display preference only. */
const VIEW_KEY = "hlc-chapters-view";

function readView(): View {
  try {
    return window.localStorage.getItem(VIEW_KEY) === "list" ? "list" : "map";
  } catch {
    return "map";
  }
}

function Stars({ count }: { count: 0 | 1 | 2 | 3 }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${count} of 3 stars`}>
      {[1, 2, 3].map((i) => (
        <Star
          key={i}
          aria-hidden="true"
          className={cn("h-4 w-4", i <= count ? "fill-gold text-gold-deep" : "text-border")}
        />
      ))}
    </span>
  );
}

function Courses() {
  const { me, videos, selfChecks } = useApp();
  const navigate = useNavigate();
  const [view, setView] = useState<View>("map");

  useEffect(() => {
    setView(readView());
  }, []);

  const choose = (next: View) => {
    setView(next);
    try {
      window.localStorage.setItem(VIEW_KEY, next);
    } catch {
      // Storage can be blocked; the choice then lasts until the page is left.
    }
  };

  const cards = CHAPTERS.map((c, i) => {
    const list = videos.filter((v) => v.chapter === c.id);
    const watched = list.filter((v) => me.completedVideos?.includes(v.id)).length;
    const objectives = objectivesFor(c.id);
    const checked = objectives.filter((o) => selfChecks.includes(o.id)).length;
    const cqDone = (me.assessments ?? []).some(
      (a) =>
        a.kind === "item" &&
        a.category === "chapter_quiz" &&
        a.score !== null &&
        chapterOfLabel(a.label) === c.id,
    );
    const score = me.scores[i] ?? null;
    return {
      chapter: c,
      score,
      status: chapterStatus(score, i, me.scores),
      stars: chapterStars(score),
      completion: chapterCompletion({
        videosTotal: list.length,
        videosWatched: watched,
        objectivesTotal: objectives.length,
        objectivesChecked: checked,
        chapterQuizDone: cqDone,
      }),
    };
  });
  const starTotal = cards.reduce((t, c) => t + c.stars, 0);
  const average = Math.round(cards.reduce((t, c) => t + c.completion.percent, 0) / cards.length);
  const mapChapters: MapChapter[] = cards.map((c) => ({
    id: c.chapter.id,
    title: c.chapter.title,
    short: c.chapter.short,
    percent: c.completion.percent,
    stars: c.stars,
    parts: c.completion.parts.map((p) => ({ label: p.label, done: p.done, total: p.total })),
  }));

  return (
    <AppShell>
      <PageHeader
        title="Chapters"
        description="Each star is a chapter. The lines show which chapters build on which."
        actions={
          <div className="flex gap-2">
            <span className="ac-chip-onbanner flex items-center gap-1.5 tabular-nums">
              <Star className="h-4 w-4 fill-current" aria-hidden="true" />
              {starTotal} / {CHAPTERS.length * 3}
            </span>
            <span className="ac-chip-onbanner tabular-nums">{average}% done</span>
          </div>
        }
      />

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="ac-seg" role="group" aria-label="View">
          <button type="button" aria-pressed={view === "map"} onClick={() => choose("map")}>
            Star chart
          </button>
          <button type="button" aria-pressed={view === "list"} onClick={() => choose("list")}>
            List
          </button>
        </div>
        <p className="text-sm text-muted-foreground">
          {view === "map"
            ? "Choose a star to see what it builds on. Choose it again to open the chapter."
            : "Every chapter in order."}
        </p>
      </div>

      {view === "map" ? (
        <div className="mt-5">
          <ChapterMap
            chapters={mapChapters}
            onOpen={(id) =>
              void navigate({ to: "/courses/$chapter", params: { chapter: String(id) } })
            }
          />
        </div>
      ) : (
        <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(({ chapter: c, score, status, stars, completion }) => {
            const tone = TONES[chapterTone(c.id)];
            const Icon = CHAPTER_ICONS[c.id] ?? Target;
            const S = STATUS[status];
            return (
              <li key={c.id}>
                <Link
                  to="/courses/$chapter"
                  params={{ chapter: String(c.id) }}
                  className="ac-card group flex h-full flex-col p-5"
                >
                  <div className="flex items-start gap-3">
                    <span className={cn("ac-seal", tone.tone)}>
                      <Icon aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Chapter {c.id}
                        {strandOfChapter(c.id) ? ` · ${strandOfChapter(c.id)?.label}` : ""}
                      </p>
                      <p className="ac-display mt-0.5 font-bold leading-snug group-hover:text-primary">
                        {c.title}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                      <span>Progress</span>
                      <span className="tabular-nums text-foreground">{completion.percent}%</span>
                    </div>
                    <div className="ac-bar mt-1.5">
                      <span className={tone.tone} style={{ width: `${completion.percent}%` }} />
                    </div>
                  </div>

                  <ul className="mt-3 flex flex-1 flex-wrap content-start gap-1.5 text-[11px] font-semibold">
                    {completion.parts.map((p) => (
                      <li
                        key={p.id}
                        className={cn(
                          "rounded-full px-2 py-0.5",
                          p.done >= p.total
                            ? "bg-success/15 text-success-deep"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        {p.label}{" "}
                        {p.id === "chapterQuiz"
                          ? p.done
                            ? "done"
                            : "not yet"
                          : `${p.done}/${p.total}`}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
                    <span
                      className={cn(
                        "flex w-fit items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold",
                        S.cls,
                      )}
                    >
                      <S.icon className="h-3.5 w-3.5" aria-hidden="true" /> {status}
                    </span>
                    <span className="flex items-center gap-2">
                      <Stars count={stars} />
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-bold tabular-nums",
                          scoreTone(score),
                        )}
                      >
                        {score === null ? "No mark" : `${score}%`}
                      </span>
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-6 text-xs text-muted-foreground">
        Progress: videos 40%, self-check 40%, chapter quiz 20%. Stars come from your chapter score:
        50% for one star, 70% for two, 85% for three. No chapter is ever locked.
      </p>
    </AppShell>
  );
}
