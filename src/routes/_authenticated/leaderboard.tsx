import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Crown, Medal } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Notice, PageHeader, Panel } from "@/components/PageParts";
import { AnonymousAvatar, AvatarBadge, TitleTags } from "@/components/game/AvatarBadge";
import { BadgeIcon } from "@/components/game/BadgeIcon";
import { OrbitMark } from "@/components/game/space-kit";
import { useApp } from "@/lib/app-store";
import { BADGES, TIER_NAMES } from "@/lib/gamification/badges";
import type {
  BoardMetric,
  BoardScope,
  Leaderboard,
  LeaderboardEntry,
  PublicBadge,
} from "@/lib/gamification/types";
import { boardId, boardTerm } from "@/lib/gamification/world";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/leaderboard")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Leaderboard — HLC Math" },
      { name: "description", content: "S2 Mathematics top 10 by set and form." },
      { property: "og:title", content: "Leaderboard — HLC Math" },
      { property: "og:description", content: "S2 Mathematics top 10 by set and form." },
    ],
  }),
  component: LeaderboardPage,
});

const SCOPES: { id: BoardScope; label: string }[] = [
  { id: "S2M3", label: "S2M3" },
  { id: "S2M5", label: "S2M5" },
  { id: "S2", label: "Whole form (S2)" },
];

const METRICS: { id: BoardMetric; label: string }[] = [
  { id: "total", label: "Academic score" },
  { id: "ca", label: "Continuous Assessment" },
  { id: "exp", label: "EXP" },
];

/** Podium columns, left to right on screen: 2nd, 1st, 3rd (the CSS does the ordering). */
const PODIUM_PLACES = [1, 2, 3] as const;

function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="ac-seg">
      {options.map((o) => (
        <button
          type="button"
          key={String(o.id)}
          onClick={() => onChange(o.id)}
          aria-pressed={value === o.id}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function BadgePins({ badges }: { badges: PublicBadge[] | undefined }) {
  const { badgeDefs } = useApp();
  const [openId, setOpenId] = useState<string | null>(null);
  useEffect(() => {
    if (!openId) return;
    const close = () => setOpenId(null);
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [openId]);
  if (!badges?.length) return null;
  const nameFor = (id: string) =>
    badgeDefs.find((badge) => badge.id === id)?.name ??
    BADGES.find((badge) => badge.id === id)?.name ??
    "Badge";
  return (
    <span className="inline-flex flex-wrap items-center gap-0.5 align-middle">
      {badges.map((badge) => {
        const name = `${nameFor(badge.id)}, ${TIER_NAMES[badge.tier]}`;
        const open = openId === badge.id;
        return (
          <span key={badge.id} className="relative">
            <button
              type="button"
              className="rounded-full"
              aria-label={name}
              onPointerDown={(event) => event.stopPropagation()}
              onMouseEnter={() => setOpenId(badge.id)}
              onMouseLeave={() => setOpenId((current) => (current === badge.id ? null : current))}
              onClick={() => setOpenId(open ? null : badge.id)}
            >
              <BadgeIcon id={badge.id} tier={badge.tier} size={22} label={name} />
            </button>
            {open && (
              <span className="absolute bottom-full left-1/2 z-20 mb-1 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-[11px] font-medium text-background shadow-md">
                {name}
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

function scoreText(board: Leaderboard, score: number): string {
  return board.metric === "exp" ? `${score} EXP` : `${score} / 200`;
}

function LeaderboardPage() {
  const {
    role,
    me,
    boards,
    gameSnapshot,
    gameError,
    gamePublishedAt,
    cosmeticsOf,
    isPreview,
    showAllRanks,
  } = useApp();
  const teacherView = role === "teacher";
  const revealAll = teacherView && showAllRanks;
  const scopes = teacherView ? SCOPES : SCOPES.filter((s) => s.id === me.set);
  const firstBoard = (scope: BoardScope, metric: BoardMetric) =>
    boards.find((b) => b.id === boardId(scope, metric, boardTerm(metric, 1)));
  const startScope: BoardScope = teacherView ? "S2M3" : me.set;
  const [scope, setScope] = useState<BoardScope>(startScope);
  const [metric, setMetric] = useState<BoardMetric>(
    (firstBoard(startScope, "total")?.rankedCount ?? 0) > 0 ? "total" : "ca",
  );
  const [term, setTerm] = useState<1 | 2>(1);

  const viewScope: BoardScope = teacherView ? scope : me.set;
  const board = boards.find((b) => b.id === boardId(viewScope, metric, boardTerm(metric, term)));
  const standing = gameSnapshot?.boards.find((b) => b.boardId === board?.id) ?? null;
  const named = board ? (revealAll ? board.top : board.top.filter((e) => e.rank <= 10)) : [];
  const podium = named.slice(0, 3);
  const rest = named.slice(3);
  const unit = metric === "exp" ? "EXP" : "marks";

  const row = (entry: LeaderboardEntry) => {
    const c = cosmeticsOf(entry.studentId);
    const mine = entry.studentId === me.id;
    const hidden = revealAll && entry.rank > 10;
    return (
      <li key={entry.studentId} className={cn("ac-row", hidden && "opacity-70")} data-me={mine}>
        <span className="ac-row-rank">{entry.rank}</span>
        <AvatarBadge avatarId={c.avatarId} frameId={c.equippedFrameId} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">
            {entry.name}
            {mine ? <span className="ml-2 text-xs text-primary">You</span> : null}
            <span className="ml-2">
              <BadgePins badges={entry.badges} />
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <span>
              {entry.set} {entry.className} {entry.classNo}
            </span>
            <TitleTags titles={[c.equippedTitle, c.equippedTitle2]} />
            {hidden ? <span>(students see this row as anonymous)</span> : null}
          </div>
        </div>
        <span className="font-bold tabular-nums">
          {board ? scoreText(board, entry.score) : entry.score}
        </span>
      </li>
    );
  };

  return (
    <AppShell>
      <PageHeader
        title={teacherView ? "Rankings" : "Leaderboard"}
        description={
          revealAll
            ? "Full rankings with every name. Students only see the top 10 by name; everyone else is anonymous."
            : "The top 10 in your class are shown by name. Everyone else stays anonymous."
        }
      />

      {gameError && teacherView ? (
        <div className="mt-4">
          <Notice tone="error">{gameError}</Notice>
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {teacherView ? (
          <Segmented label="Set or form" options={scopes} value={scope} onChange={setScope} />
        ) : (
          <span className="rounded-full bg-muted px-3.5 py-1.5 text-sm font-bold">{me.set}</span>
        )}
        <Segmented label="Score" options={METRICS} value={metric} onChange={setMetric} />
        {metric === "exp" ? null : (
          <Segmented
            label="Term"
            options={[
              { id: 1 as const, label: "Term 1" },
              { id: 2 as const, label: "Term 2" },
            ]}
            value={term}
            onChange={setTerm}
          />
        )}
      </div>

      {!board || board.rankedCount === 0 ? (
        <div className="mt-6">
          <Notice tone="info">
            {boards.length === 0
              ? "The leaderboard appears after your teacher publishes the marks."
              : "Nobody has a score on this board yet."}
          </Notice>
        </div>
      ) : (
        <>
          <section aria-label="Top 3" className="ac-podium mt-10">
            {PODIUM_PLACES.map((place) => {
              const entry = podium[place - 1];
              if (!entry) return <div key={place} className="ac-podium-col" data-place={place} />;
              const c = cosmeticsOf(entry.studentId);
              // Tied students share a rank, so the metal follows the rank, not the position.
              const metal = Math.min(3, entry.rank);
              return (
                <div key={place} className="ac-podium-col" data-place={place} data-rank={metal}>
                  <div className="ac-podium-face">
                    <AvatarBadge
                      avatarId={c.avatarId}
                      frameId={c.equippedFrameId}
                      size={place === 1 ? "xl" : "lg"}
                    />
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm font-bold">
                    {entry.name}
                    {entry.studentId === me.id ? " (You)" : ""}
                  </p>
                  <BadgePins badges={entry.badges} />
                  <TitleTags titles={[c.equippedTitle, c.equippedTitle2]} className="mt-1" />
                  <p className="mt-1 text-sm font-bold tabular-nums">
                    {scoreText(board, entry.score)}
                  </p>
                  <div className="ac-step" data-rank={metal}>
                    <span className="ac-step-rank">
                      {metal === 1 ? <Crown aria-hidden="true" /> : <Medal aria-hidden="true" />}
                      <span className="sr-only">Rank </span>
                      {entry.rank}
                    </span>
                  </div>
                </div>
              );
            })}
          </section>

          {rest.length > 0 ? <ol className="space-y-2">{rest.map((e) => row(e))}</ol> : null}

          {!revealAll && board.anonymousCodes.length > 0 ? (
            <Panel
              tone="sky"
              className="mt-6"
              title={`Everyone else (${board.anonymousCodes.length})`}
              description="Ranks 11 and below stay private. Cards are in code order, not rank order."
            >
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {board.anonymousCodes.map((code) => {
                  const mine = standing?.anonymousCode === code;
                  return (
                    <li
                      key={code}
                      className={cn(
                        "ac-card flex items-center gap-2 px-2.5 py-2 text-xs font-semibold",
                        mine && "ring-2 ring-primary",
                      )}
                    >
                      <AnonymousAvatar />
                      <span className="min-w-0">
                        Anonymous Mathematician #{code}
                        {mine ? <span className="block text-primary">You</span> : null}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Panel>
          ) : null}
        </>
      )}

      {!teacherView ? (
        <div className="ac-panel sticky bottom-3 z-20 mt-8 flex flex-wrap items-center gap-3 px-4 py-2">
          <OrbitMark size={44} />
          <p className="flex-1 font-bold">
            {!standing || standing.display === "—"
              ? "You do not have a score on this board yet."
              : standing.isTop10
                ? `Your rank: ${standing.display}`
                : `Your rank: 10+. Only ${standing.gapToTop10 ?? 0} ${unit} away from the top 10.`}
          </p>
          {standing?.score !== null && standing?.score !== undefined && board ? (
            <span className="font-bold tabular-nums text-muted-foreground">
              {scoreText(board, standing.score)}
            </span>
          ) : null}
        </div>
      ) : null}

      {gamePublishedAt && !teacherView && !isPreview ? (
        <p className="mt-4 text-xs text-muted-foreground">
          Last updated{" "}
          {new Date(gamePublishedAt).toLocaleString("en-HK", {
            dateStyle: "medium",
            timeStyle: "short",
          })}
          .
        </p>
      ) : null}
    </AppShell>
  );
}
