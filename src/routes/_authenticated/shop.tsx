import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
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
import { Button } from "@/components/ui/button";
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
      { name: "description", content: "Spend Math Coins on frames, titles and class rewards." },
      { property: "og:title", content: "Shop — HLC Math" },
      {
        property: "og:description",
        content: "Spend Math Coins on frames, titles and class rewards.",
      },
    ],
  }),
  component: ShopPage,
});

const DAY_MS = 86_400_000;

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

function ShopPage() {
  const { role } = useApp();
  return <AppShell>{role === "teacher" ? <TeacherShop /> : <StudentShop />}</AppShell>;
}

type ShopTab = "all" | "avatar" | "title" | "frame" | "gifts";

const SHOP_TABS: { id: ShopTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "avatar", label: "Avatar" },
  { id: "title", label: "Title" },
  { id: "frame", label: "Frame" },
  { id: "gifts", label: "Gifts" },
];

const LOOK_ORDER = { avatar: 0, title: 1, frame: 2 } as const;

function looksForTab(items: readonly ShopItem[], tab: ShopTab): ShopItem[] {
  return items
    .filter(
      (item) =>
        item.active && item.grants.length === 1 && (tab === "all" || itemKind(item) === tab),
    )
    .sort((a, b) => {
      const byKind = LOOK_ORDER[itemKind(a)] - LOOK_ORDER[itemKind(b)];
      if (tab === "all" && byKind !== 0) return byKind;
      return a.position - b.position;
    });
}

function ShopTabs({ value, onChange }: { value: ShopTab; onChange: (tab: ShopTab) => void }) {
  return (
    <div className="mt-5 flex justify-center">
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
      />
      <ShopTabs value={tab} onChange={setTab} />
      {tab === "gifts" ? null : <LooksEditor kind={tab === "all" ? "all" : tab} />}
      {tab === "all" || tab === "gifts" ? <TeacherPrivileges /> : null}
    </>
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
  const [confirming, setConfirming] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<ShopTab>("all");
  const balance = displayCoins(me);
  const cosmetics = cosmeticsOf(me.id);
  const earned = new Set([
    ...(gameSnapshot?.unlocks.frames ?? []),
    ...(gameSnapshot?.unlocks.titles ?? []),
  ]);
  const tickets = redemptions.filter((r) => r.student_id === me.id);
  const gifts = rewards.filter((r) => r.active);
  const rewardCoins = me.game?.rewardsSpendable ? me.game.rewardCoins : (me.rewardCoins ?? 0);

  const buy = async (item: ShopItem) => {
    setBusy(true);
    try {
      const { error } = await supabase.rpc("buy_shop_item", { _item_id: item.id });
      if (error) throw new Error(error.message);
      await refresh();
      setConfirming(null);
      toast.success(`${item.name} unlocked! Equip it on your profile page.`);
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

  const nextAvailable = (reward: Reward): Date | null => {
    if (!reward.cooldown_days) return null;
    const last = tickets.find((t) => t.reward_id === reward.id && t.status !== "rejected");
    if (!last) return null;
    const next = new Date(new Date(last.created_at).getTime() + reward.cooldown_days * DAY_MS);
    return next.getTime() > Date.now() ? next : null;
  };

  /** The confirm-then-spend button shared by both kinds of item. */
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
          {price - balance} more needed
        </Button>
      );
    }
    if (confirming === key) {
      return (
        <div className="flex gap-2">
          <Button disabled={busy} className="flex-1" onClick={onConfirm}>
            <Check /> Spend {price}
          </Button>
          <Button variant="outline" disabled={busy} onClick={() => setConfirming(null)}>
            Cancel
          </Button>
        </div>
      );
    }
    return (
      <Button className="w-full" variant="wood" onClick={() => setConfirming(key)}>
        {label}
      </Button>
    );
  };

  return (
    <>
      <PageHeader
        title="Shop"
        description={`Spend your ${COIN_NAME} on new looks and class rewards.`}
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

      <section className="ac-panel mt-5 flex flex-wrap items-center gap-4 px-6 py-4">
        <Coin size="lg" />
        <div className="mr-auto">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Your balance
          </p>
          <p className="ac-display text-4xl font-bold tabular-nums">
            {balance} <span className="text-lg">MC</span>
          </p>
        </div>
        <ul className="flex flex-wrap gap-2 text-xs font-semibold">
          <li className="ac-well px-3 py-1">Lessons {me.dailyMarks ?? 0}</li>
          <li className="ac-well px-3 py-1">Videos {me.videoMarks ?? 0}</li>
          <li className="ac-well px-3 py-1">Quiz rewards {rewardCoins}</li>
          <li className="ac-well px-3 py-1">Check-ins {me.checkinCoins ?? 0}</li>
          <li className="ac-well px-3 py-1">Spent {coinsSpentTotal(me)}</li>
        </ul>
      </section>

      <ShopTabs value={tab} onChange={setTab} />

      {tab === "gifts" ? null : (
        <>
          <Ribbon className="mt-6">Looks</Ribbon>
          <p className="mt-2 text-sm text-muted-foreground">Unlocked straight away.</p>
          {looksForTab(shopItems, tab).length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Nothing for sale yet.</p>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              {looksForTab(shopItems, tab).map((item) => {
                const owned = ownedItems.includes(item.id);
                const alreadyEarned = item.grants.every((g) => earned.has(g));
                const grant = item.grants[0];
                const kind = itemKind(item);
                return (
                  <div key={item.id} className="ac-card flex flex-col p-3.5" data-lift="true">
                    <div className="ac-well grid h-24 place-items-center">
                      {kind === "frame" && grant ? (
                        <AvatarBadge avatarId={cosmetics.avatarId} frameId={grant} size="lg" />
                      ) : kind === "avatar" ? (
                        <AvatarBadge avatarId={grant ?? null} frameId={null} size="lg" />
                      ) : (
                        <TitleTag titleId={grant ?? null} />
                      )}
                    </div>
                    <h3 className="ac-display mt-3 text-base font-bold leading-tight">
                      {item.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 flex-1 text-xs text-muted-foreground">
                      {item.description}
                    </p>
                    <p className="mt-3 flex items-center gap-1.5 text-sm font-bold">
                      <Coin />
                      {item.price} MC
                    </p>
                    <div className="mt-2">
                      {owned ? (
                        <Button asChild variant="outline" className="w-full">
                          <Link to="/profile">
                            <Check /> Equip
                          </Link>
                        </Button>
                      ) : alreadyEarned ? (
                        <Button disabled variant="outline" className="w-full">
                          Already unlocked
                        </Button>
                      ) : (
                        spendButton(`item:${item.id}`, item.price, "Buy", () => void buy(item))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === "all" || tab === "gifts" ? (
        <>
          <Ribbon tone="berry" className="mt-10">
            Privileges and gifts
          </Ribbon>
          <p className="mt-2 text-sm text-muted-foreground">Your teacher approves each one.</p>
          {gifts.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">No rewards have been added yet.</p>
          ) : (
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gifts.map((r, i) => {
                const next = nextAvailable(r);
                const Icon = giftIcon(r.name);
                return (
                  <div key={r.id} className="ac-card flex flex-col p-4" data-lift="true">
                    <div className="flex items-start gap-3">
                      <span className={cn("ac-seal", SEAL_TONES[i % SEAL_TONES.length])}>
                        <Icon aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="ac-display font-bold leading-tight">{r.name}</h3>
                        <p className="flex items-center gap-1.5 text-sm font-bold">
                          <Coin />
                          {r.cost} MC
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 flex-1 text-sm">{r.description}</p>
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
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : null}

      <Panel
        tone="gold"
        className="mt-8"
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
                    <span className="block font-bold">{t.reward_name}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(t.created_at)}, {t.cost} MC
                    </span>
                  </span>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", st.cls)}>
                    {st.label}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </>
  );
}
