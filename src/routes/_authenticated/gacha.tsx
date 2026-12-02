import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState, type CSSProperties } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { DrawStage } from "@/components/gacha/DrawStage";
import { CardBack, GachaCard, GachaStyles } from "@/components/gacha/GachaCard";
import { Notice, PageHeader, Panel } from "@/components/PageParts";
import { MysteryChest, WoodBar } from "@/components/game/rpg-kit";
import { ART } from "@/lib/art";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-store";
import { CHAPTERS } from "@/lib/data";
import {
  CARDS,
  GACHA_RULES,
  RARITY_INFO,
  RARITY_ORDER,
  cardById,
  pityLeft,
  simulateDraw,
  summarizeCollection,
  type CardDef,
  type CardKind,
  type DrawRow,
  type DrawnCard,
} from "@/lib/gamification/cards";
import { isMockStudentId } from "@/lib/gamification/mock-data";
import { displayCoins } from "@/lib/gamification/rules";
export const Route = createFileRoute("/_authenticated/gacha")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Card Album — HLC Math" },
      { name: "description", content: "Draw and collect mathematician and formula cards." },
      { property: "og:title", content: "Card Album — HLC Math" },
      { property: "og:description", content: "Draw and collect mathematician and formula cards." },
    ],
  }),
  component: GachaPage,
});

type KindFilter = "all" | CardKind;

const FILTERS: { id: KindFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "mathematician", label: "Mathematicians" },
  { id: "formula", label: "Formulas" },
];

const SETUP_MESSAGE =
  "Card draws are not set up yet. Run supabase/sql/0019_gacha.sql in the Supabase SQL Editor.";

interface GachaState {
  rows: DrawRow[];
  open: boolean;
  price: number;
}

async function loadGacha(studentId: string): Promise<GachaState> {
  const [draws, config] = await Promise.all([
    supabase
      .from("gacha_draws")
      .select("card_id, rarity, drawn_at, seq")
      .eq("student_id", studentId)
      .order("seq"),
    supabase.from("system_config").select("gacha_open, gacha_price").eq("id", true).maybeSingle(),
  ]);
  const error = draws.error ?? config.error;
  if (error) throw new Error(error.message);
  return {
    rows: draws.data ?? [],
    open: config.data?.gacha_open ?? true,
    price: config.data?.gacha_price ?? GACHA_RULES.defaultPrice,
  };
}

/** Reads the jsonb array that draw_gacha() returns. Unknown card ids are dropped. */
function parseDraw(data: unknown): DrawnCard[] {
  if (!Array.isArray(data)) return [];
  const out: DrawnCard[] = [];
  for (const item of data) {
    if (typeof item !== "object" || item === null) continue;
    const row = item as { card_id?: unknown; is_new?: unknown };
    const card = typeof row.card_id === "string" ? cardById(row.card_id) : undefined;
    if (card) out.push({ card, isNew: row.is_new === true });
  }
  return out;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function GachaPage() {
  const { me, role, readOnly, refresh } = useApp();
  const sandbox = isMockStudentId(me.id);
  const live = Boolean(me.id) && !sandbox;
  /** A signed-in teacher who is not previewing sees every card, to check the content. */
  const catalogue = role === "teacher";

  const query = useQuery({
    queryKey: ["gacha", me.id],
    enabled: live,
    queryFn: () => loadGacha(me.id),
  });
  /** Draws made by a sandbox student in this visit. Never saved. */
  const [sandboxRows, setSandboxRows] = useState<DrawRow[]>([]);
  const [stage, setStage] = useState<{ cards: DrawnCard[]; count: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState<KindFilter>("all");
  const [openCard, setOpenCard] = useState<CardDef | null>(null);

  const rows = live ? query.data?.rows : sandboxRows;
  const collection = useMemo(() => summarizeCollection(rows ?? []), [rows]);
  const price = query.data?.price ?? GACHA_RULES.defaultPrice;
  const deckOpen = query.data?.open ?? true;
  const balance = displayCoins(me);
  const practice = readOnly || sandbox;
  const setupError = live && query.error ? SETUP_MESSAGE : null;
  const pity = pityLeft(collection);
  const ownedCount = catalogue ? CARDS.length : collection.owned.size;
  const shown = CARDS.filter((c) => filter === "all" || c.kind === filter);

  const draw = async (count: number) => {
    if (busy) return;
    if (practice) {
      const cards = simulateDraw(count, collection);
      if (sandbox) {
        const now = new Date().toISOString();
        setSandboxRows((prev) => [
          ...prev,
          ...cards.map((c, i) => ({
            card_id: c.card.id,
            rarity: c.card.rarity,
            drawn_at: now,
            seq: prev.length + i + 1,
          })),
        ]);
      }
      setStage({ cards, count });
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await supabase.rpc("draw_gacha", { _count: count });
      if (error) throw new Error(error.message);
      const cards = parseDraw(data);
      if (cards.length === 0) throw new Error("The draw came back empty. Please try again.");
      setStage({ cards, count });
      // The coins are already spent on the server; these only bring the page up to date.
      void query.refetch();
      void refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not draw a card");
    } finally {
      setBusy(false);
    }
  };

  const drawButton = (count: number, variant: "default" | "outline" | "wood") => {
    const cost = price * count;
    const short = !practice && balance < cost;
    return (
      <Button
        size="lg"
        variant={variant}
        disabled={busy || catalogue || !deckOpen || setupError !== null || short}
        onClick={() => void draw(count)}
        className="min-w-44"
      >
        {short
          ? `${cost - balance} more needed`
          : practice
            ? `Try ${count} (not saved)`
            : `Draw ${count} for ${cost} MC`}
      </Button>
    );
  };

  const again = stage?.count ?? 1;
  const canAgain =
    deckOpen && setupError === null && (practice || balance >= price * again) && !catalogue;

  return (
    <AppShell>
      <GachaStyles />
      <PageHeader
        framed
        title="Card Album"
        description="Spend Math Coins to draw mathematician and formula cards. Collect all 30."
        actions={
          <span className="ac-chip-onbanner tabular-nums">
            {ownedCount} / {CARDS.length} collected
          </span>
        }
      />

      {setupError ? (
        <div className="mt-6">
          <Notice>{setupError}</Notice>
        </div>
      ) : null}
      {catalogue ? (
        <div className="mt-6">
          <Notice tone="info">
            Teacher view: every card is shown face up so you can check the content. Preview a
            student to try a draw.
          </Notice>
        </div>
      ) : null}

      <section
        aria-label="Draw cards"
        className="ac-panel mt-6 grid items-center gap-8 p-6 md:grid-cols-[220px_minmax(0,1fr)] md:p-8"
      >
        <div className="flex flex-col items-center gap-4">
          <div
            className="gc-deck mx-auto my-4"
            style={{ "--gc-w": "150px" } as CSSProperties}
            aria-hidden="true"
          >
            <CardBack />
            <CardBack />
            <CardBack />
          </div>
          <button
            type="button"
            aria-label="Draw one card"
            className="rounded-lg disabled:cursor-not-allowed disabled:opacity-50"
            disabled={
              busy ||
              catalogue ||
              !deckOpen ||
              setupError !== null ||
              (!practice && balance < price)
            }
            onClick={() => void draw(1)}
          >
            {ART.chest.closed && ART.chest.open ? (
              <img
                src={busy || stage !== null ? ART.chest.open : ART.chest.closed}
                alt=""
                width={150}
                height={135}
              />
            ) : (
              <MysteryChest size={150} open={busy || stage !== null} />
            )}
          </button>
        </div>
        <div className="min-w-0">
          <h2 className="text-xl font-bold">Draw from the deck</h2>
          <p className="mt-1 max-w-prose text-sm text-muted-foreground">
            Each card shows a mathematician or a formula, with a drawing and a short story. A copy
            of a card you already own is counted in your album.
          </p>
          <dl className="mt-4 grid max-w-md grid-cols-3 gap-3 text-sm">
            {RARITY_ORDER.map((r) => (
              <div key={r} className="ac-well px-3 py-2">
                <dt>
                  <span className="rk-pill" data-rarity={r}>
                    {r}
                  </span>
                </dt>
                <dd className="mt-0.5 text-lg font-bold tabular-nums">
                  {Math.round(RARITY_INFO[r].odds * 100)}%
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex flex-wrap gap-3">
            {drawButton(1, "wood")}
            {drawButton(GACHA_RULES.multiCount, "outline")}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            {deckOpen ? (
              <>
                You have <span className="font-bold text-foreground">{balance} MC</span>. Drawing{" "}
                {GACHA_RULES.multiCount} always gives at least one SR or better.
              </>
            ) : (
              "Your teacher has closed the deck for now."
            )}
          </p>
          {catalogue ? null : (
            <p className="mt-1 text-xs text-muted-foreground">
              Guaranteed SR or better within {pity.sr} {pity.sr === 1 ? "draw" : "draws"}, and SSR
              within {pity.ssr}.{" "}
              {practice ? "Preview only: nothing is saved and no Math Coins are spent." : null}
            </p>
          )}
        </div>
      </section>

      <Panel
        className="mt-6"
        title="Album"
        description={`${ownedCount} of ${CARDS.length} collected`}
        actions={
          <div role="tablist" aria-label="Card type" className="ac-seg">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={filter === f.id}
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        }
      >
        <WoodBar
          className="mb-5"
          value={(ownedCount / CARDS.length) * 100}
          label="Album progress"
        />
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {shown.map((card) => {
            const owned = collection.owned.get(card.id);
            if (!owned && !catalogue) {
              return (
                <li key={card.id}>
                  <div className="gc-cell">
                    <CardBack dim no={card.no} rarity={card.rarity} />
                  </div>
                  <span className="sr-only">
                    Card {card.no}, {card.rarity}, not collected yet
                  </span>
                </li>
              );
            }
            return (
              <li key={card.id} className="gc-cell-wrap">
                <button
                  type="button"
                  className="gc-cell"
                  onClick={() => setOpenCard(card)}
                  aria-label={`${card.name}, ${card.rarity}. Open the card.`}
                >
                  <GachaCard card={card} />
                </button>
                {owned && owned.copies > 1 ? (
                  <span className="gc-copies">×{owned.copies}</span>
                ) : null}
              </li>
            );
          })}
        </ul>
      </Panel>

      <Dialog open={openCard !== null} onOpenChange={(open) => (open ? null : setOpenCard(null))}>
        <DialogContent className="max-w-3xl">
          {openCard ? (
            <div className="grid items-start gap-6 sm:grid-cols-[auto_minmax(0,1fr)]">
              <div className="mx-auto">
                <GachaCard card={openCard} width="min(280px, 70vw)" foil />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  No. {String(openCard.no).padStart(2, "0")} · {openCard.rarity} ·{" "}
                  {RARITY_INFO[openCard.rarity].label}
                </p>
                <DialogTitle className="mt-1 text-2xl font-bold">{openCard.name}</DialogTitle>
                <p className="mt-0.5 text-sm text-muted-foreground">{openCard.caption}</p>
                <DialogDescription className="mt-4 text-base leading-relaxed text-foreground">
                  {openCard.story}
                </DialogDescription>
                {openCard.chapter ? (
                  <Link
                    to="/courses/$chapter"
                    params={{ chapter: String(openCard.chapter) }}
                    className="mt-4 inline-block text-sm font-bold text-primary hover:underline"
                  >
                    Chapter {openCard.chapter}:{" "}
                    {CHAPTERS.find((c) => c.id === openCard.chapter)?.title ?? "Open the chapter"}
                  </Link>
                ) : null}
                {collection.owned.get(openCard.id) ? (
                  <p className="mt-4 text-xs text-muted-foreground">
                    First drawn {formatDate(collection.owned.get(openCard.id)?.firstDrawnAt ?? "")}.
                    Copies: {collection.owned.get(openCard.id)?.copies ?? 1}.
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      {stage ? (
        <DrawStage
          key={stage.cards.map((c) => c.card.id).join("|") + collection.totalDraws}
          cards={stage.cards}
          onClose={() => setStage(null)}
          {...(canAgain
            ? {
                onAgain: () => {
                  setStage(null);
                  void draw(again);
                },
                againLabel: practice ? `Try ${again} more` : `Draw ${again} more`,
              }
            : {})}
          {...(practice ? { note: "Preview only: these cards are not saved." } : {})}
        />
      ) : null}
    </AppShell>
  );
}
