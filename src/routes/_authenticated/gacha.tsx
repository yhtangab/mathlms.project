import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { DrawStage } from "@/components/gacha/DrawStage";
import { CardBack, GachaCard, GachaStyles } from "@/components/gacha/GachaCard";
import { Notice, PageHeader, Panel } from "@/components/PageParts";
import { ProgressTrack, Wormhole } from "@/components/game/space-kit";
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
  type CardRarity,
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
type RarityFilter = "all" | CardRarity;

const KIND_FILTERS: { id: KindFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "mathematician", label: "Mathematicians" },
  { id: "formula", label: "Formulas" },
];

const RARITY_FILTERS: { id: RarityFilter; label: string }[] = [
  { id: "all", label: "Any rarity" },
  ...RARITY_ORDER.map((r) => ({ id: r, label: r })),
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
  const [kind, setKind] = useState<KindFilter>("all");
  const [rarity, setRarity] = useState<RarityFilter>("all");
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
  const shown = CARDS.filter(
    (c) => (kind === "all" || c.kind === kind) && (rarity === "all" || c.rarity === rarity),
  );
  const total = (r: CardRarity) => CARDS.filter((c) => c.rarity === r).length;
  const held = (r: CardRarity) =>
    catalogue ? total(r) : CARDS.filter((c) => c.rarity === r && collection.owned.has(c.id)).length;
  const blocked = busy || catalogue || !deckOpen || setupError !== null;
  const canAfford = (count: number) => practice || balance >= price * count;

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

  const drawButton = (count: number, variant: "gold" | "outline") => {
    const cost = price * count;
    const short = !canAfford(count);
    return (
      <Button
        size="lg"
        variant={variant}
        disabled={blocked || short}
        onClick={() => void draw(count)}
        className="min-w-44"
      >
        {short
          ? `${cost - balance} more MC needed`
          : practice
            ? `Try ${count} (not saved)`
            : `Draw ${count} for ${cost} MC`}
      </Button>
    );
  };

  const again = stage?.count ?? 1;
  const canAgain = deckOpen && setupError === null && canAfford(again) && !catalogue;
  const portalHint = catalogue
    ? "Preview a student to try a draw"
    : !deckOpen
      ? "The deck is closed for now"
      : setupError
        ? "Card draws are not set up yet"
        : canAfford(1)
          ? "Tap the wormhole to draw one card"
          : `${price - balance} more MC for one card`;

  return (
    <AppShell>
      <GachaStyles />
      <PageHeader
        title="Card Album"
        description="Thirty mathematician and formula cards. Spend Math Coins to draw them."
        actions={
          <span className="ac-chip-onbanner tabular-nums">
            {ownedCount} of {CARDS.length} collected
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
        className="ac-panel mt-6 grid items-center gap-6 p-5 sm:p-6 md:grid-cols-[240px_minmax(0,1fr)] md:gap-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:p-8"
      >
        <div className="mx-auto flex w-full max-w-[300px] flex-col items-center gap-3">
          <button
            type="button"
            className="sx-portal"
            aria-label="Draw one card"
            disabled={blocked || !canAfford(1)}
            onClick={() => void draw(1)}
          >
            <Wormhole fast={busy || stage !== null} />
          </button>
          <p className="sx-label text-center">{portalHint}</p>
        </div>

        <div className="min-w-0">
          <h2 className="text-xl font-bold">Draw from the deep field</h2>
          <p className="mt-1 max-w-prose text-sm text-muted-foreground">
            Each card is a mathematician or a formula, with a drawing and a short story. A copy of a
            card you already own is still counted in your album and gives 5 EXP.
          </p>

          <div className="mt-5 max-w-md">
            <div
              className="sx-odds"
              role="img"
              aria-label={`Chances: ${RARITY_ORDER.map((r) => `${r} ${Math.round(RARITY_INFO[r].odds * 100)}%`).join(", ")}`}
            >
              {RARITY_ORDER.map((r) => (
                <span key={r} data-rarity={r} style={{ flexGrow: RARITY_INFO[r].odds }} />
              ))}
            </div>
            <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
              {RARITY_ORDER.map((r) => (
                <li key={r} className="flex items-center gap-2">
                  <span className="sx-rarity" data-rarity={r}>
                    {r}
                  </span>
                  <span className="text-muted-foreground">{RARITY_INFO[r].label}</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {Math.round(RARITY_INFO[r].odds * 100)}%
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {catalogue ? null : (
            <div className="mt-5 grid max-w-md gap-4">
              <ProgressTrack
                tone="sky"
                value={((GACHA_RULES.srPity - pity.sr) / (GACHA_RULES.srPity - 1)) * 100}
                caption="SR or better guaranteed"
                detail={`within ${pity.sr} ${pity.sr === 1 ? "draw" : "draws"}`}
                label="Progress to a guaranteed SR"
              />
              <ProgressTrack
                tone="gold"
                value={((GACHA_RULES.ssrPity - pity.ssr) / (GACHA_RULES.ssrPity - 1)) * 100}
                caption="SSR guaranteed"
                detail={`within ${pity.ssr} ${pity.ssr === 1 ? "draw" : "draws"}`}
                label="Progress to a guaranteed SSR"
              />
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            {drawButton(1, "gold")}
            {drawButton(GACHA_RULES.multiCount, "outline")}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            {deckOpen ? (
              <>
                You have{" "}
                <span className="font-mono font-semibold text-foreground">{balance} MC</span>. A
                draw of {GACHA_RULES.multiCount} always includes at least one SR or better.
              </>
            ) : (
              "Your teacher has closed the deck for now."
            )}
            {practice ? " Preview only: nothing is saved and no Math Coins are spent." : null}
          </p>
        </div>
      </section>

      <Panel
        className="mt-6"
        title="Album"
        description={`${ownedCount} of ${CARDS.length} collected`}
        actions={
          <div className="flex max-w-full flex-wrap gap-2">
            <div role="group" aria-label="Card type" className="ac-seg">
              {KIND_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={kind === f.id}
                  onClick={() => setKind(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div role="group" aria-label="Rarity" className="ac-seg">
              {RARITY_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={rarity === f.id}
                  onClick={() => setRarity(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        }
      >
        <ProgressTrack
          className="mb-4"
          tone="green"
          value={(ownedCount / CARDS.length) * 100}
          label="Album progress"
        />
        <ul className="mb-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {RARITY_ORDER.map((r) => (
            <li key={r} className="flex items-center gap-2">
              <span className="sx-rarity" data-rarity={r}>
                {r}
              </span>
              <span className="font-mono tabular-nums">
                {held(r)} / {total(r)}
              </span>
            </li>
          ))}
        </ul>
        {shown.length === 0 ? (
          <p className="text-sm text-muted-foreground">No cards match these filters.</p>
        ) : (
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
        )}
      </Panel>

      <Dialog open={openCard !== null} onOpenChange={(open) => (open ? null : setOpenCard(null))}>
        <DialogContent className="max-h-[90dvh] max-w-3xl overflow-y-auto">
          {openCard ? (
            <div className="grid items-start gap-6 sm:grid-cols-[auto_minmax(0,1fr)]">
              <div className="mx-auto">
                <GachaCard card={openCard} width="min(280px, 70vw)" foil />
              </div>
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  <span className="font-mono">No. {String(openCard.no).padStart(2, "0")}</span>
                  <span className="sx-rarity" data-rarity={openCard.rarity}>
                    {openCard.rarity}
                  </span>
                  <span>{RARITY_INFO[openCard.rarity].label}</span>
                </p>
                <DialogTitle className="mt-2 text-2xl font-bold">{openCard.name}</DialogTitle>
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
