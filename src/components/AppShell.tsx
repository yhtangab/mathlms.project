import { Link, useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  CheckCircle2,
  Circle,
  GraduationCap,
  LogOut,
  PlayCircle,
  type LucideIcon,
} from "lucide-react";
import { GlobalBars } from "@/components/GlobalBars";
import { Coin } from "@/components/PageParts";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AvatarBadge, FrameStyles, TitleTags } from "@/components/game/AvatarBadge";
import { LevelStyles } from "@/components/game/LevelPanel";
import { LevelUpWatcher } from "@/components/game/LevelUpWatcher";
import { Medallion } from "@/components/game/rpg-kit";
import { ART } from "@/lib/art";
import { useApp } from "@/lib/app-store";
import { displayCoins } from "@/lib/gamification/rules";
import { STUDENT_NAV, TEACHER_NAV, navKey, visibleNav, type NavItem } from "@/lib/nav";
import { cn } from "@/lib/utils";

/** The student's Math Coins balance, shown in the top bar. */
function CoinChip({ amount, onDark = false }: { amount: number; onDark?: boolean }) {
  return (
    <Link
      to="/shop"
      title="Math Coins: open the Shop"
      className={cn(
        "flex items-center gap-1.5 rounded-full py-1 pl-1 pr-3 text-sm font-bold transition-transform hover:-translate-y-0.5",
        onDark ? "bg-white/10 text-nav-foreground" : "bg-gold/25 text-gold-deep",
      )}
    >
      <Coin />
      <span className="tabular-nums">{amount}</span>
      <span className="sr-only">Math Coins</span>
    </Link>
  );
}

/** The student's avatar, name, level and title in the top bar; opens the profile page. */
function ProfileChip({ compact = false }: { compact?: boolean }) {
  const { me, cosmeticsOf } = useApp();
  const c = cosmeticsOf(me.id);
  const firstName = me.name.split(" ")[0] ?? me.name;
  return (
    <Link
      to="/profile"
      title="My profile"
      className="flex items-center gap-2 rounded-full py-0.5 pl-0.5 pr-2 transition-transform hover:-translate-y-0.5"
    >
      <AvatarBadge avatarId={c.avatarId} frameId={c.equippedFrameId} size="sm" />
      {compact ? null : (
        <span className="hidden flex-col leading-tight sm:flex">
          <span className="text-sm font-bold">
            {firstName}
            {me.game ? (
              <span className="ml-1.5 text-xs font-semibold text-muted-foreground">
                Lv {me.game.level}
              </span>
            ) : null}
          </span>
          <TitleTags
            titles={[c.equippedTitle, c.equippedTitle2]}
            className="px-1.5 py-0 text-[10px]"
          />
        </span>
      )}
    </Link>
  );
}

/** A carved medallion. A painted icon replaces the drawing when one is listed in art.ts. */
function RailMark({
  icon: Icon,
  painted,
  active = false,
  size,
}: {
  icon: LucideIcon;
  painted?: string;
  active?: boolean;
  size: number;
}) {
  if (painted && ART.navHasRing) {
    return <img src={painted} alt="" className="rk-nav-img" data-active={active} />;
  }
  return (
    <Medallion size={size} active={active}>
      {painted ? (
        <image href={painted} x={6} y={6} width={88} height={88} />
      ) : (
        <Icon x={25} y={25} width={50} height={50} color="var(--rk-paper-hi)" strokeWidth={2} />
      )}
    </Medallion>
  );
}

/** One entry in the desktop navigation rail: a medallion that turns gold on its own page. */
function RailItem({ item }: { item: NavItem }) {
  const painted = ART.nav[item.status === "live" ? item.to : item.path];
  if (item.status === "soon") {
    return (
      <span
        aria-disabled="true"
        title={`${item.label} is coming soon`}
        className="relative z-[1] flex flex-col items-center gap-1 px-1 py-1.5 text-center text-[11px] font-bold leading-tight text-nav-foreground/45"
      >
        <span className="opacity-60">
          <RailMark icon={item.icon} {...(painted ? { painted } : {})} size={50} />
        </span>
        <span>{item.label}</span>
        <span className="rounded-full bg-white/10 px-1.5 text-[10px] font-semibold">Soon</span>
      </span>
    );
  }
  return (
    <Link
      to={item.to}
      className="relative z-[1] flex flex-col items-center gap-1 px-1 py-1.5 text-center text-[11px] font-bold leading-tight"
    >
      {({ isActive }) => (
        <>
          <RailMark
            icon={item.icon}
            {...(painted ? { painted } : {})}
            active={isActive}
            size={50}
          />
          <span className={isActive ? "text-nav-foreground" : "text-nav-foreground/75"}>
            {item.label}
          </span>
        </>
      )}
    </Link>
  );
}

/** One pill in the mobile navigation strip. */
function PillItem({ item }: { item: NavItem }) {
  if (item.status === "soon") {
    return (
      <span
        aria-disabled="true"
        title={`${item.label} is coming soon`}
        className="flex shrink-0 items-center gap-1.5 rounded-full border border-dashed border-white/30 px-3.5 py-1.5 text-sm font-bold text-nav-foreground/45"
      >
        <item.icon className="h-4 w-4" aria-hidden="true" />
        {item.label}
      </span>
    );
  }
  return (
    <Link to={item.to} className="shrink-0">
      {({ isActive }) => (
        <span
          className={cn(
            "flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-bold",
            isActive ? "ac-tone-gold ac-fill" : "bg-white/10 text-nav-foreground/85",
          )}
        >
          <item.icon className="h-4 w-4" aria-hidden="true" />
          {item.label}
        </span>
      )}
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { session, role, logout, ready, error, me, isPreview } = useApp();
  const navigate = useNavigate();
  const items = visibleNav(role === "student" ? STUDENT_NAV : TEACHER_NAV, isPreview);
  const home = role === "teacher" ? "/teacher" : "/dashboard";
  const context = isPreview
    ? `${me.set} student preview`
    : role === "teacher"
      ? "Teacher"
      : me.id
        ? me.set
        : "Student";
  const showCoins = role === "student" && Boolean(me.id);
  const coins = displayCoins(me);

  const signOut = async () => {
    await logout();
    await navigate({ to: "/", replace: true });
  };

  return (
    <div className="ac-page min-h-screen md:pl-[88px]">
      <FrameStyles />
      <LevelStyles />
      <aside className="ac-rail fixed inset-y-0 left-0 z-40 hidden w-[88px] flex-col md:flex">
        <Link
          to={home}
          aria-label="HLC Math home"
          className="relative z-[1] flex h-[72px] shrink-0 items-center justify-center"
        >
          <RailMark icon={GraduationCap} active size={54} />
        </Link>
        <nav aria-label="Main" className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-2 py-1">
          {items.map((item) => (
            <RailItem key={navKey(item)} item={item} />
          ))}
        </nav>
        <button
          type="button"
          onClick={() => void signOut()}
          className="relative z-[1] mx-2 mb-3 flex flex-col items-center gap-1 px-1 py-1.5 text-[11px] font-bold text-nav-foreground/75 hover:text-nav-foreground"
        >
          <RailMark
            icon={LogOut}
            {...(ART.nav["signout"] ? { painted: ART.nav["signout"] } : {})}
            size={50}
          />
          Sign out
        </button>
      </aside>

      <GlobalBars />

      <header className="ac-rail sticky top-0 z-30 md:hidden">
        <div className="relative z-[1] flex items-center gap-3 px-4 py-2.5">
          <Link to={home} className="ac-display flex items-center gap-2 font-bold">
            <span className="ac-medallion h-8 w-8" data-active="true">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            HLC Mathematics
          </Link>
          <div className="ml-auto flex items-center gap-2">
            {showCoins ? <ProfileChip compact /> : null}
            {showCoins ? <CoinChip amount={coins} onDark /> : null}
            <ThemeToggle className="border-white/20 text-nav-foreground/80 hover:bg-white/10 hover:text-nav-foreground" />
            <button
              type="button"
              onClick={() => void signOut()}
              aria-label="Sign out"
              className="rounded-lg p-2 text-nav-foreground/80 hover:bg-white/10"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
        <nav aria-label="Main" className="relative z-[1] flex gap-1.5 overflow-x-auto px-3 pb-3">
          {items.map((item) => (
            <PillItem key={navKey(item)} item={item} />
          ))}
        </nav>
      </header>

      <div className="ac-topbar hidden h-14 items-center gap-3 px-8 md:flex">
        <p className="flex items-center gap-2.5 text-sm">
          <span className="ac-display text-[17px] font-bold">HLC Mathematics</span>
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary-deep">
            {context}
          </span>
        </p>
        <div className="ml-auto flex items-center gap-3">
          <ThemeToggle />
          {showCoins ? <CoinChip amount={coins} /> : null}
          {showCoins ? <ProfileChip /> : null}
          <p className="truncate text-sm text-muted-foreground">{session?.email}</p>
        </div>
      </div>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-8">
        {!ready ? (
          <p className="text-sm text-muted-foreground">Loading your records…</p>
        ) : error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : !session ? (
          <Link to="/" className="text-primary underline">
            Sign in
          </Link>
        ) : role === "student" && !me.id ? (
          <p className="text-sm">
            Your school account is not linked to a student record yet. Please contact your
            Mathematics teacher.
          </p>
        ) : (
          children
        )}
      </main>
      {role === "student" && Boolean(me.id) ? <LevelUpWatcher /> : null}
    </div>
  );
}

export function TeacherOnly({ children }: { children: ReactNode }) {
  const { role } = useApp();
  return role === "teacher" ? children : <p>Teacher access required.</p>;
}

export function scoreTone(s: number | null) {
  return s === null
    ? "bg-muted text-muted-foreground"
    : s >= 85
      ? "bg-success/15 text-success-deep"
      : s >= 60
        ? "bg-primary/10 text-primary-deep"
        : "bg-destructive/12 text-destructive";
}

export const CHAPTER_STATUS = {
  Completed: { cls: "bg-success/15 text-success-deep", icon: CheckCircle2 },
  "In Progress": { cls: "bg-gold/30 text-gold-deep", icon: PlayCircle },
  "Not Started": { cls: "bg-muted text-muted-foreground", icon: Circle },
};
