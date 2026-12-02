import type { ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { BannerFrame, SceneBookAndQuill } from "@/components/game/rpg-kit";
import { bannerArt } from "@/lib/art";
import { STUDENT_NAV, TEACHER_NAV, type NavItem } from "@/lib/nav";
import { TONES, toneForPath, type Tone } from "@/lib/tones";
import { cn } from "@/lib/utils";

function usePathname(): string {
  return useRouterState({ select: (state) => state.location.pathname });
}

/** The navigation icon of the page being shown, used as the faint drawing in its banner. */
function iconForPath(pathname: string): LucideIcon | null {
  const all: readonly NavItem[] = [...STUDENT_NAV, ...TEACHER_NAV];
  for (const item of all) {
    if (item.status !== "live") continue;
    if (pathname === item.to || pathname.startsWith(`${item.to}/`)) return item.icon;
  }
  return null;
}

/**
 * The banner at the top of every page: the page's own colour, trimmed in gold, with the
 * page's icon drawn large and faint on the right.
 * Chips placed in `actions` should use the class "ac-chip-onbanner".
 */
export function PageHeader({
  title,
  description,
  actions,
  tone,
  eyebrow,
  icon,
  framed = false,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  tone?: Tone;
  eyebrow?: string;
  /** Overrides the faint drawing. Without it, the page's navigation icon is used. */
  icon?: LucideIcon;
  /** Draws the carved frame even when no painted banner has been added. */
  framed?: boolean;
}) {
  const pathname = usePathname();
  const picture = bannerArt(pathname);
  if (picture || framed) {
    return (
      <div className="pt-4">
        <BannerFrame
          art={picture ? <img src={picture} alt="" /> : <SceneBookAndQuill />}
          title={<h1 className="contents">{title}</h1>}
        >
          {eyebrow ? <p className="ac-banner-eyebrow">{eyebrow}</p> : null}
          <div className="flex flex-wrap items-end gap-3">
            {description ? <p className="mr-auto max-w-xl text-sm">{description}</p> : null}
            {actions ? (
              <div className="ac-tone-gold flex flex-wrap items-center gap-2">{actions}</div>
            ) : null}
          </div>
        </BannerFrame>
      </div>
    );
  }
  const style = TONES[tone ?? toneForPath(pathname)];
  const Art = icon ?? iconForPath(pathname);
  return (
    <header className={cn("ac-banner px-6 py-5 md:px-7 md:py-6", style.tone)}>
      {Art ? (
        <div className="ac-banner-art" aria-hidden="true">
          <Art strokeWidth={1.2} />
        </div>
      ) : null}
      <div className="ac-banner-body flex flex-wrap items-end gap-3">
        <div className="mr-auto min-w-0">
          {eyebrow ? <p className="ac-banner-eyebrow">{eyebrow}</p> : null}
          <h1 className="ac-banner-title">{title}</h1>
          {description ? <p className="mt-1.5 text-sm opacity-95">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}

/** A sheet of parchment with a fine double rule and an optional title bar. */
export function Panel({
  title,
  description,
  actions,
  children,
  className,
  bodyClassName,
  tone,
  heading = "base",
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  tone?: Tone;
  heading?: "base" | "lg";
}) {
  const pathname = usePathname();
  const style = TONES[tone ?? toneForPath(pathname)];
  return (
    <section className={cn("ac-panel", className)}>
      {title || actions ? (
        <div className="ac-panel-head">
          <div className="mr-auto min-w-0">
            {title ? (
              <h2 className="ac-panel-title" data-size={heading}>
                <span aria-hidden="true" className={cn("ac-diamond", style.tone)} />
                <span className="min-w-0">{title}</span>
              </h2>
            ) : null}
            {description ? (
              <p className={cn("mt-0.5 text-xs text-muted-foreground", title ? "pl-[19px]" : "")}>
                {description}
              </p>
            ) : null}
          </div>
          {actions}
        </div>
      ) : null}
      <div className={bodyClassName ?? "px-[22px] py-5"}>{children}</div>
    </section>
  );
}

/** A section heading on a strip of cloth. Wood-brown unless a tone is given. */
export function Ribbon({
  children,
  tone,
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return <h2 className={cn("ac-ribbon", tone ? TONES[tone].tone : null, className)}>{children}</h2>;
}

/** The round gold coin with an M. `size` "lg" is the big one on the Shop balance bar. */
export function Coin({ size, className }: { size?: "lg"; className?: string }) {
  return (
    <span
      className={cn("ac-coin", className)}
      {...(size ? { "data-size": size } : {})}
      aria-hidden="true"
    >
      M
    </span>
  );
}

/** A short message box for set-up problems or information. */
export function Notice({
  tone = "warning",
  children,
}: {
  tone?: "warning" | "error" | "info";
  children: ReactNode;
}) {
  const cls =
    tone === "error"
      ? "border-destructive/60 bg-destructive/10 text-destructive"
      : tone === "info"
        ? "border-primary/45 bg-primary/10 text-foreground"
        : "border-gold-deep/60 bg-gold/20 text-foreground";
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("ac-note", cls)}>
      {children}
    </div>
  );
}

/** A number card, used for the main figures on a page. */
export function StatCard({
  label,
  value,
  suffix,
  note,
  tone,
  appearance = "solid",
}: {
  label: string;
  value: string;
  suffix?: string;
  note?: ReactNode;
  tone: Tone;
  appearance?: "solid" | "soft";
}) {
  return (
    <div
      className={cn(
        "h-full rounded-[10px] p-4",
        appearance === "soft" ? "ac-card" : TONES[tone].solid,
      )}
    >
      <p
        className={cn(
          "text-xs font-bold uppercase tracking-wider",
          appearance === "soft" ? TONES[tone].text : "opacity-90",
        )}
      >
        {label}
      </p>
      <p className="ac-display mt-1 text-3xl font-bold tabular-nums">
        {value}
        {suffix ? <span className="text-sm font-semibold opacity-80"> {suffix}</span> : null}
      </p>
      {note ? <div className="mt-1 text-xs font-medium opacity-90">{note}</div> : null}
    </div>
  );
}
