import { useId } from "react";
import {
  Award,
  Brain,
  Crown,
  Dumbbell,
  Flame,
  Hand,
  Medal,
  Rocket,
  ShieldCheck,
  Star,
  Target,
  TrendingUp,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { TIER_NAMES, type Tier } from "@/lib/gamification/badges";

/** One line icon for each badge id. A badge without an entry gets a star. */
const BADGE_ICONS: Record<string, LucideIcon> = {
  "full-marks": ShieldCheck,
  "homework-hero": Flame,
  "topic-master": Target,
  "active-voice": Hand,
  "comeback-kid": Rocket,
  "mistake-conqueror": Brain,
  "daily-streak": Zap,
  "cq-top1": Medal,
  "cq-top3": Award,
  "cq-bottom3": Dumbbell,
  "board-top1": Crown,
  "board-top3": Award,
  "board-top10": TrendingUp,
};

/**
 * A shield in the metal of its tier (stone when locked, then bronze, silver, gold, diamond)
 * with the badge's icon set into it. The metals are the --metal-* tokens in src/styles.css.
 *
 * `emoji` is still accepted so old callers compile, but it is not drawn. Pass `id`.
 */
export function BadgeIcon({
  id,
  tier,
  size = 96,
  label,
}: {
  /** The badge id, e.g. "homework-hero". Picks the icon. */
  id?: string;
  /** No longer drawn. */
  emoji?: string;
  tier: Tier;
  size?: number;
  /** Shown on hover. Defaults to the tier name. */
  label?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const Icon = (id ? BADGE_ICONS[id] : undefined) ?? Star;
  const m = (part: "hi" | "lo" | "edge" | "ink") => `var(--metal-${tier}-${part})`;
  const tiny = size < 40;
  return (
    <span
      className="ac-shield"
      data-tier={tier}
      style={{ width: size, height: size }}
      title={label ?? TIER_NAMES[tier]}
    >
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`${uid}-face`} x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0" style={{ stopColor: m("hi") }} />
            <stop offset="1" style={{ stopColor: m("lo") }} />
          </linearGradient>
          <linearGradient id={`${uid}-rim`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: m("lo") }} />
            <stop offset="1" style={{ stopColor: m("edge") }} />
          </linearGradient>
          <clipPath id={`${uid}-clip`}>
            <path d="M50 11 L81 22.5 L81 50 C81 68 68.5 81.5 50 89 C31.5 81.5 19 68 19 50 L19 22.5 Z" />
          </clipPath>
        </defs>
        <path
          d="M50 3 L89 17 L89 50 C89 73 73 89 50 97 C27 89 11 73 11 50 L11 17 Z"
          fill={`url(#${uid}-rim)`}
          stroke={m("edge")}
          strokeWidth={tiny ? 3 : 1.5}
          strokeLinejoin="round"
        />
        <path
          d="M50 11 L81 22.5 L81 50 C81 68 68.5 81.5 50 89 C31.5 81.5 19 68 19 50 L19 22.5 Z"
          fill={`url(#${uid}-face)`}
        />
        {tiny ? null : (
          <>
            <path
              d="M50 11 L81 22.5 L81 50 C81 68 68.5 81.5 50 89 C31.5 81.5 19 68 19 50 L19 22.5 Z"
              fill="none"
              stroke={m("edge")}
              strokeWidth={0.8}
              opacity={0.55}
            />
            <g clipPath={`url(#${uid}-clip)`}>
              <path
                d="M10 6 L58 6 L26 96 L10 96 Z"
                fill="white"
                opacity={tier === 0 ? 0.12 : 0.22}
              />
              {tier >= 3 ? (
                <rect
                  className="ac-shield-glint"
                  x={-40}
                  y={0}
                  width={22}
                  height={100}
                  fill="white"
                  opacity={0.5}
                  transform="skewX(-20)"
                />
              ) : null}
            </g>
          </>
        )}
      </svg>
      <Icon
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "50%",
          top: "46%",
          width: size * (tiny ? 0.5 : 0.36),
          height: size * (tiny ? 0.5 : 0.36),
          transform: "translate(-50%, -50%)",
          color: m("ink"),
          strokeWidth: tiny ? 2.6 : 2,
        }}
      />
    </span>
  );
}
