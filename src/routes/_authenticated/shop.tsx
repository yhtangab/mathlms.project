import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  AlarmClock,
  Armchair,
  Check,
  FileCheck,
  Gift,
  Lightbulb,
  Shield,
  Ticket,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Coin, Notice, PageHeader, Panel, Ribbon } from "@/components/PageParts";
import { AvatarBadge, TitleTag } from "@/components/game/AvatarBadge";
import { SceneStation } from "@/components/game/space-kit";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { useIsMobile } from "@/hooks/use-mobile";
import { supabase } from "@/integrations/supabase/client";
import { useApp, type Reward, type ShopItem } from "@/lib/app-store";
import { COIN_NAME, coinsSpentTotal, redemptionStatus } from "@/lib/coins";
import { displayCoins } from "@/lib/gamification/rules";
import { LooksEditor } from "@/components/teacher/LooksEditor";
import { TeacherPrivileges } from "@/routes/_authenticated/awards";
import { itemKind } from "@/lib/gamification/catalog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/shop")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Shop — HLC Math" },
      { name: "description", content: "Spend Math Coins on avatars, frames, titles and rewards." },
      { property: "og:title", content: "Shop — HLC Math" },
      {
        property: "og:description",
        content: "Spend Math Coins on avatars, frames, titles and rewards.",
      },
    ],
  }),
  component: ShopPage,
});

const DAY_MS = 86_400_000;
/** The description 0018_shop_avatars.sql gives every look. Not worth showing. */
const DEFAULT_DESCRIPTION = "Buy it in the Shop.";

/** A line icon for a gift, chosen from its name. Teachers type gift names freely. */
function giftIcon(name: string): LucideIcon {
  const n = name.toLowerCase();
  if (n.includes("hint")) return Lightbulb;
  if (n.includes("late")) return AlarmClock;
  if (n.includes("seat")) return Armchair;
  if (n.includes("homework")) return FileCheck;
  if (n.includes("shield")) return Shield;
  if (n.includes("mystery") || n.includes("prize")) return Gift;
  return Ticket;
}

const SEAL_TONES = [
  "ac-tone-gold",
  "ac-tone-berry",
  "ac-tone-blue",
  "ac-tone-green",
  "ac-tone-sky",
];

function formatDate(value: string | Date) {
  return new Date(value).toLocaleDateString("en-HK", { day: "numeric", month: "short" });
}

function signed(n: number): string {
  return n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0";
}

function ShopPage() {
  const { role } = useApp();
  return <AppShell>{role === "teacher" ? <TeacherShop /> : <StudentShop />}</AppShell>;
}

type ShopTab = "all" | "avatar" | "title" | "frame" | "gifts";
type LookKind = "avatar" | "title" | "frame";
type Sort = "shop" | "low" | "high";

const SHOP_TABS: { id: ShopTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "avatar", label: "Avatar" },
  { id: "title", label: "Title" },
  { id: "frame", label: "Frame" },
  { id: "gifts", label: "Gifts" },
];

const LOOK_KINDS: readonly LookKind[] = ["avatar", "title", "frame"];

const KIND_TEXT: Record<LookKind, { one: string; many: string; blurb: string }> = {
  avatar: {
    one: "Avatar",
    many: "Avatars",
    blurb:
      "A profile picture. It appears next to your name across the site and on the leaderboard.",
  },
  title: {
    one: "Title",
    many: "Titles",
    blurb: "A title shown under your name. You can wear two at once.",
  },
  frame: {
    one: "Frame",
    many: "Frames",
    blurb: "A ring around your profile picture, shown wherever your picture appears.",
  },
};

function looksOfKind(items: readonly ShopItem[], kind: LookKind): ShopItem[] {
  return items
    .filter((i) => i.active && i.grants.length === 1 && itemKind(i) === kind)
    .sort((a, b) => a.position - b.position);
}

function byPrice<T>(list: readonly T[], price: (item: T) => number, sort: Sort): T[] {
  if (sort === "shop") return [...list];
  return [...list].sort((a, b) => (sort === "low" ? price(a) - price(b) : price(b) - price(a)));
}

function ShopTabs({ value, onChange }: { value: ShopTab; onChange: (tab: ShopTab) => void }) {
  return (
    <div role="group" aria-label="Shop sections" className="ac-seg">
      {SHOP_TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-pressed={value === tab.id}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

function TeacherShop() {
  const [tab, setTab] = useState<ShopTab>("all");
  return (
    <>
      <PageHeader
        title="Shop"
        description="Looks unlock straight away. Privileges and gifts wait for your approval."
        scene={<SceneStation />}
      />
      <div className="mt-5">
        <ShopTabs value={tab} onChange={setTab} />
      </div>
      {tab === "gifts" ? null : <LooksEditor kind={tab === "all" ? "all" : tab} />}
      {tab === "all" || tab === "gifts" ? <TeacherPrivileges /> : null}
    </>
  );
}

type LookState =
  { kind: "owned" } | { kind: "earned" } | { kind: "ready" } | { kind: "short"; need: number };

function StateChip({ state }: { state: LookState }) {
  const text =
    state.kind === "owned"
      ? "Owned"
      : state.kind === "earned"
        ? "Unlocked"
        : state.kind === "ready"
          ? "Can buy"
          : `${state.need} more`;
  return (
    <span className="sx-chip" data-state={state.kind}>
      {text}
    </span>
  );
}

/** What a look looks like. Avatars are shown alone; frames go round the student's own avatar. */
function LookPreview({
  item,
  avatarId,
  size,
}: {
  item: ShopItem;
  avatarId: string;
  size: "lg" | "xl";
}) {
  const grant = item.grants[0] ?? null;
  const kind = itemKind(item);
  if (kind === "frame" && grant)
    return <AvatarBadge avatarId={avatarId} frameId={grant} size={size} />;
  if (kind === "avatar") return <AvatarBadge avatarId={grant} frameId={null} size={size} />;
  return <TitleTag titleId={grant} />;
}

function LookCard({
  item,
  state,
  avatarId,
  onOpen,
}: {
  item: ShopItem;
  state: LookState;
  avatarId: string;
  onOpen: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        data-state={state.kind}
        aria-label={`${item.name}, ${item.price} Math Coins. Open details.`}
        className="ac-card sx-item flex h-full w-full flex-col p-2 text-left"
      >
        <span className="sx-viewport grid h-28 w-full place-items-center sm:h-32">
          <LookPreview item={item} avatarId={avatarId} size="lg" />
        </span>
        <span className="mt-2.5 px-1.5 text-sm font-semibold leading-snug">{item.name}</span>
        <span className="mt-auto flex items-center justify-between gap-2 px-1.5 pb-1 pt-2.5">
          <span className="flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums">
            <Coin />
            {item.price}
          </span>
          <StateChip state={state} />
        </span>
      </button>
    </li>
  );
}

function TitleRow({
  item,
  state,
  onOpen,
}: {
  item: ShopItem;
  state: LookState;
  onOpen: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        data-state={state.kind}
        aria-label={`${item.name}, ${item.price} Math Coins. Open details.`}
        className="ac-card sx-item flex w-full items-center gap-3 px-3.5 py-3 text-left"
      >
        <span className="min-w-0 flex-1">
          <TitleTag titleId={item.grants[0] ?? null} />
        </span>
        <span className="flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums">
          <Coin />
          {item.price}
        </span>
        <StateChip state={state} />
      </button>
    </li>
  );
}

function StudentShop() {
  const {
    me,
    rewards,
    redemptions,
    shopItems,
    ownedItems,
    gameSnapshot,
    cosmeticsOf,
    readOnly,
    refresh,
    extrasError,
    coinsError,
  } = useApp();
  const mobile = useIsMobile();
  const [tab, setTab] = useState<ShopTab>("all");
  const [sort, setSort] = useState<Sort>("shop");
  const [affordableOnly, setAffordableOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const balance = displayCoins(me);
  const cosmetics = cosmeticsOf(me.id);
  const earned = useMemo(
    () =>
      new Set([
        ...(gameSnapshot?.unlocks.frames ?? []),
        ...(gameSnapshot?.unlocks.titles ?? []),
        ...(gameSnapshot?.unlocks.avatars ?? []),
      ]),
    [gameSnapshot],
  );
  const tickets = redemptions.filter((r) => r.student_id === me.id);
  const waiting = tickets.filter((t) => t.status === "pending" || t.status === "approved").length;
  const gifts = rewards.filter((r) => r.active);
  const rewardCoins = me.game?.rewardsSpendable ? me.game.rewardCoins : (me.rewardCoins ?? 0);
  const selected = shopItems.find((i) => i.id === selectedId) ?? null;

  const lookState = (item: ShopItem): LookState => {
    if (ownedItems.includes(item.id)) return { kind: "owned" };
    if (item.grants.every((g) => earned.has(g))) return { kind: "earned" };
    if (balance >= item.price) return { kind: "ready" };
    return { kind: "short", need: item.price - balance };
  };

  const nextAvailable = (reward: Reward): Date | null => {
    if (!reward.cooldown_days) return null;
    const last = tickets.find((t) => t.reward_id === reward.id && t.status !== "rejected");
    if (!last) return null;
    const next = new Date(new Date(last.created_at).getTime() + reward.cooldown_days * DAY_MS);
    return next.getTime() > Date.now() ? next : null;
  };

  const openLook = (item: ShopItem) => {
    setSelectedId(item.id);
    setConfirming(null);
    setSheetOpen(true);
  };

  const closeSheet = () => {
    setSheetOpen(false);
    setConfirming(null);
  };

  const buy = async (item: ShopItem) => {
    setBusy(true);
    try {
      const { error } = await supabase.rpc("buy_shop_item", { _item_id: item.id });
      if (error) throw new Error(error.message);
      await refresh();
      setConfirming(null);
      toast.success(`${item.name} bought. Equip it on your profile page.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not buy this item");
    } finally {
      setBusy(false);
    }
  };

  const redeem = async (reward: Reward) => {
    setBusy(true);
    try {
      const { error } = await supabase.rpc("redeem_reward", { _reward_id: reward.id });
      if (error) throw new Error(error.message);
      await refresh();
      setConfirming(null);
      toast.success(`Ticket for ${reward.name} sent. Your teacher will approve it.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not create the ticket");
    } finally {
      setBusy(false);
    }
  };

  /** The confirm-then-spend button shared by looks and gifts. */
  const spendButton = (key: string, price: number, label: string, onConfirm: () => void) => {
    if (readOnly) {
      return (
        <Button disabled variant="outline" className="w-full">
          Preview only
        </Button>
      );
    }
    if (balance < price) {
      return (
        <Button disabled variant="outline" className="w-full">
          {price - balance} more MC needed
        </Button>
      );
    }
    if (confirming === key) {
      return (
        <div className="flex gap-2">
          <Button disabled={busy} variant="gold" className="flex-1" onClick={onConfirm}>
            <Check /> Spend {price} MC
          </Button>
          <Button variant="outline" disabled={busy} onClick={() => setConfirming(null)}>
            Cancel
          </Button>
        </div>
      );
    }
    return (
      <Button className="w-full" variant="gold" onClick={() => setConfirming(key)}>
        {label}
      </Button>
    );
  };

  const kinds: LookKind[] = tab === "all" ? [...LOOK_KINDS] : tab === "gifts" ? [] : [tab];
  const showGifts = tab === "all" || tab === "gifts";
  const shownGifts = byPrice(
    gifts.filter((r) => !affordableOnly || (balance >= r.cost && !nextAvailable(r))),
    (r) => r.cost,
    sort,
  );
  const emptyText = affordableOnly
    ? "Nothing here you can buy right now. Turn off Only what I can buy to see everything."
    : "Nothing for sale here yet.";

  const ledger: { label: string; value: number }[] = [
    { label: "Lessons", value: me.dailyMarks ?? 0 },
    { label: "Videos", value: me.videoMarks ?? 0 },
    { label: "Quiz rewards", value: rewardCoins },
    { label: "Check-ins", value: me.checkinCoins ?? 0 },
    { label: "Spent", value: -coinsSpentTotal(me) },
  ];

  const renderDetail = (item: ShopItem) => {
    const kind = itemKind(item);
    const state = lookState(item);
    const description =
      item.description && item.description !== DEFAULT_DESCRIPTION
        ? item.description
        : KIND_TEXT[kind].blurb;
    return (
      <div className="flex flex-col gap-5 pt-4">
        <div className="sx-viewport grid h-52 place-items-center sm:h-60">
          {kind === "title" ? (
            <div className="flex flex-col items-center gap-3">
              <AvatarBadge
                avatarId={cosmetics.avatarId}
                frameId={cosmetics.equippedFrameId}
                size="lg"
              />
              <p className="font-semibold">{me.name}</p>
              <TitleTag titleId={item.grants[0] ?? null} className="bg-white/90" />
            </div>
          ) : (
            <LookPreview item={item} avatarId={cosmetics.avatarId} size="xl" />
          )}
        </div>
        <div>
          <p className="sx-label">{KIND_TEXT[kind].one}</p>
          <SheetTitle className="mt-1 text-2xl font-bold">{item.name}</SheetTitle>
          <SheetDescription className="mt-1.5 text-sm text-muted-foreground">
            {description}
          </SheetDescription>
        </div>
        <dl className="sx-receipt">
          <div>
            <dt>Price</dt>
            <dd>
              <Coin /> {item.price} MC
            </dd>
          </div>
          <div>
            <dt>Your balance</dt>
            <dd>{balance} MC</dd>
          </div>
          {state.kind === "ready" ? (
            <div>
              <dt>After buying</dt>
              <dd>{balance - item.price} MC</dd>
            </div>
          ) : null}
        </dl>
        <div>
          {state.kind === "owned" ? (
            <Button asChild className="w-full">
              <Link to="/profile" onClick={closeSheet}>
                <Check /> Equip on my profile
              </Link>
            </Button>
          ) : state.kind === "earned" ? (
            <Button disabled variant="outline" className="w-full">
              Already unlocked by your level or a badge
            </Button>
          ) : (
            spendButton(
              `item:${item.id}`,
              item.price,
              `Buy for ${item.price} MC`,
              () => void buy(item),
            )
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <PageHeader
        title="Shop"
        tone="gold"
        description={`Spend your ${COIN_NAME} on new looks and class rewards.`}
        scene={<SceneStation />}
      />
      {extrasError ? (
        <div className="mt-4">
          <Notice tone="info">The Shop is not open yet.</Notice>
        </div>
      ) : null}
      {coinsError ? (
        <div className="mt-4">
          <Notice tone="error">{coinsError}</Notice>
        </div>
      ) : null}

      <section aria-label="Balance" className="sx-ledger mt-5">
        <div className="flex items-center gap-4">
          <Coin size="lg" />
          <div>
            <p className="sx-label">Balance</p>
            <p className="font-mono text-4xl font-semibold leading-none tabular-nums">
              {balance}
              <span className="ml-1.5 text-base font-medium text-muted-foreground">MC</span>
            </p>
            {waiting > 0 ? (
              <a
                href="#tickets"
                className="mt-2 inline-block text-sm font-semibold text-primary hover:underline"
              >
                {waiting} ticket{waiting === 1 ? "" : "s"} waiting
              </a>
            ) : null}
          </div>
        </div>
        <dl className="sx-ledger-grid">
          {ledger.map((row) => (
            <div key={row.label}>
              <dt>{row.label}</dt>
              <dd>{signed(row.value)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="sx-toolbar mt-5">
        <ShopTabs value={tab} onChange={setTab} />
        <div className="flex flex-wrap items-center gap-3 sm:ml-auto">
          <label className="flex items-center gap-2 text-sm font-semibold">
            <Switch checked={affordableOnly} onCheckedChange={setAffordableOnly} />
            Only what I can buy
          </label>
          <select
            aria-label="Sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="sx-select"
          >
            <option value="shop">Shop order</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </div>
      </div>

      {kinds.length > 0 ? (
        <>
          {tab === "all" ? <Ribbon className="mt-8">Looks</Ribbon> : null}
          {kinds.map((kind) => {
            const list = byPrice(
              looksOfKind(shopItems, kind).filter(
                (item) => !affordableOnly || lookState(item).kind === "ready",
              ),
              (item) => item.price,
              sort,
            );
            return (
              <section key={kind} className="mt-6" aria-labelledby={`shop-${kind}`}>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 id={`shop-${kind}`} className="sx-section-title">
                    {KIND_TEXT[kind].many}
                  </h3>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {list.length}
                  </span>
                </div>
                {list.length === 0 ? (
                  <p className="mt-2 text-sm text-muted-foreground">{emptyText}</p>
                ) : kind === "title" ? (
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                    {list.map((item) => (
                      <TitleRow
                        key={item.id}
                        item={item}
                        state={lookState(item)}
                        onOpen={() => openLook(item)}
                      />
                    ))}
                  </ul>
                ) : (
                  <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {list.map((item) => (
                      <LookCard
                        key={item.id}
                        item={item}
                        state={lookState(item)}
                        avatarId={cosmetics.avatarId}
                        onOpen={() => openLook(item)}
                      />
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </>
      ) : null}

      {showGifts ? (
        <section className="mt-10" aria-label="Privileges and gifts">
          <Ribbon tone="berry">Privileges and gifts</Ribbon>
          <p className="mt-2 text-sm text-muted-foreground">
            Your teacher approves each ticket, then you collect it in class.
          </p>
          {shownGifts.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              {gifts.length === 0 ? "No rewards have been added yet." : emptyText}
            </p>
          ) : (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {shownGifts.map((r, i) => {
                const next = nextAvailable(r);
                const Icon = giftIcon(r.name);
                return (
                  <li key={r.id} className="ac-card flex flex-col p-4">
                    <div className="flex items-start gap-3">
                      <span className={cn("ac-seal", SEAL_TONES[i % SEAL_TONES.length])}>
                        <Icon aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-bold leading-tight">{r.name}</h3>
                        <p className="mt-1 flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums">
                          <Coin />
                          {r.cost} MC
                        </p>
                      </div>
                    </div>
                    {r.description ? (
                      <p className="mt-3 flex-1 text-sm text-muted-foreground">{r.description}</p>
                    ) : (
                      <span className="flex-1" />
                    )}
                    {r.cooldown_days ? (
                      <p className="mt-2 text-xs text-muted-foreground">
                        Once every {r.cooldown_days} days
                      </p>
                    ) : null}
                    <div className="mt-4">
                      {next && !readOnly ? (
                        <Button disabled variant="outline" className="w-full">
                          Available again {formatDate(next)}
                        </Button>
                      ) : (
                        spendButton(`gift:${r.id}`, r.cost, "Get ticket", () => void redeem(r))
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : null}

      <div id="tickets" className="mt-8 scroll-mt-44 md:scroll-mt-20">
        <Panel
          tone="gold"
          title="My redemption tickets"
          description="Show an approved ticket to your teacher to collect it."
        >
          {tickets.length === 0 ? (
            <p className="text-sm text-muted-foreground">No tickets yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {tickets.map((t) => {
                const st = redemptionStatus(t.status);
                return (
                  <li key={t.id} className="flex flex-wrap items-center gap-3 py-2.5 text-sm">
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{t.reward_name}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(t.created_at)}, {t.cost} MC
                      </span>
                    </span>
                    <span className={cn("rounded-md px-2.5 py-0.5 text-xs font-semibold", st.cls)}>
                      {st.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>

      <Sheet open={sheetOpen && selected !== null} onOpenChange={(o) => (o ? null : closeSheet())}>
        <SheetContent
          side={mobile ? "bottom" : "right"}
          className={cn(
            "overflow-y-auto",
            mobile ? "max-h-[90dvh] rounded-t-xl" : "w-full sm:max-w-md",
          )}
        >
          {selected ? renderDetail(selected) : null}
        </SheetContent>
      </Sheet>
    </>
  );
}
