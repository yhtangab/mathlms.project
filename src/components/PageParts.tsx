import type { ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Constellation, SceneDeepField } from "@/components/game/space-kit";
import { TONES, toneForPath, type Tone } from "@/lib/tones";
import { cn } from "@/lib/utils";

function usePathname(): string {
  return useRouterState({ select: (state) => state.location.pathname });
}

/**
 * The banner at the top of every page: a strip of deep space tinted in the page's colour, with a
 * small constellation that is always the same for that page.
 * `framed`, or a `scene`, makes the tall version: a black hole by default, or the scene passed.
 * Chips placed in `actions` should use the class "ac-chip-onbanner".
 */
export function PageHeader({
  title,
  description,
  actions,
  tone,
  eyebrow,
  framed = false,
  scene,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  tone?: Tone;
  eyebrow?: string;
  framed?: boolean;
  /** A full-bleed drawing for the tall banner, e.g. <SceneStation />. */
  scene?: ReactNode;
}) {
  const pathname = usePathname();
  const style = TONES[tone ?? toneForPath(pathname)];
  if (framed || scene !== undefined) {
    return (
      <header className={cn("sx-hero", style.tone)}>
        <div className="sx-hero-scene" aria-hidden="true">
          {scene ?? <SceneDeepField seed={pathname} />}
        </div>
        <div className="sx-hero-body">
          {eyebrow ? <p className="ac-banner-eyebrow">{eyebrow}</p> : null}
          <h1 className="sx-hero-title">{title}</h1>
          {description ? <p className="sx-hero-text">{description}</p> : null}
          {actions ? <div className="mt-4 flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
      </header>
    );
  }
  return (
    <header className={cn("ac-banner px-6 py-5 md:px-7 md:py-6", style.tone)}>
      <div className="ac-banner-art" aria-hidden="true">
        <Constellation seed={pathname} />
      </div>
      <div className="ac-banner-body flex flex-wrap items-end gap-3">
        <div className="mr-auto min-w-0 max-w-2xl">
          {eyebrow ? <p className="ac-banner-eyebrow">{eyebrow}</p> : null}
          <h1 className="ac-banner-title">{title}</h1>
          {description ? <p className="ac-banner-text">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}

/** A plain surface with a 1px border and an optional title bar. */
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
              <p className={cn("mt-0.5 text-xs text-muted-foreground", title ? "pl-[17px]" : "")}>
                {description}
              </p>
            ) : null}
          </div>
          {actions}
        </div>
      ) : null}
      <div className={bodyClassName ?? "px-5 py-5"}>{children}</div>
    </section>
  );
}

/** A section heading: a small star in the tone, the words, then a fading line. */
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

/** The round gold coin with an M. `size` "lg" is the big one on the Shop balance. */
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
          "text-xs font-semibold",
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
