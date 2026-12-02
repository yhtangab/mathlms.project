import { useEffect, useRef, type ReactNode } from "react";
import { RankEmblem } from "@/components/game/avatar-glyphs";
import {
  LEVEL_CAP,
  RANKS,
  expForLevel,
  levelProgress,
  rankLabel,
  rankOfLevel,
  type ExpSource,
  type LevelReward,
} from "@/lib/gamification/levels";
import { ProgressTrack } from "@/components/game/space-kit";
import { LEVEL_CSS } from "./level-css";

/** Put this once on any page that shows level parts. AppShell already does. */
export function LevelStyles() {
  return <style>{LEVEL_CSS}</style>;
}

const KIND_LABEL: Record<LevelReward["kind"], string> = {
  avatar: "Profile picture",
  frame: "Frame",
  title: "Title",
};

/** The emblem, level, rank and progress bar. Takes its text colour from its parent. */
export function LevelMeter({ exp, size = "md" }: { exp: number; size?: "sm" | "md" }) {
  const p = levelProgress(exp);
  const rank = rankOfLevel(p.level);
  return (
    <div className="lv-meter" data-size={size}>
      <RankEmblem rank={rank} className="lv-meter-emblem" />
      <div className="lv-meter-body">
        <div className="lv-meter-top">
          <span className="lv-meter-level">Level {p.level}</span>
          <span className="lv-meter-rank">{rankLabel(p.level)}</span>
        </div>
        {size === "md" ? (
          <ProgressTrack
            className="mt-2"
            tone="gold"
            value={p.percent}
            label={`Progress to Level ${Math.min(LEVEL_CAP, p.level + 1)}`}
          />
        ) : (
          <div
            className="lv-bar"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={p.percent}
            aria-label={`Progress to Level ${Math.min(LEVEL_CAP, p.level + 1)}`}
          >
            <span style={{ width: `${p.percent}%` }} />
          </div>
        )}
        <p className="lv-meter-note">
          {p.atCap
            ? `${Math.floor(exp)} EXP. Top level reached.`
            : `${p.into} / ${p.span} EXP · ${p.toNext} to Level ${p.level + 1}`}
        </p>
      </div>
    </div>
  );
}

/**
 * Every level from 1 to 30, grouped by rank, with what each one unlocks.
 * `preview` draws the small picture for a reward, so this file does not need the avatar code.
 */
export function LevelTrack({
  exp,
  rewards,
  preview,
}: {
  exp: number;
  rewards: readonly LevelReward[];
  preview: (reward: LevelReward) => ReactNode;
}) {
  const p = levelProgress(exp);
  return (
    <div>
      {RANKS.map((rank) => {
        const state = p.level > rank.to ? "done" : p.level >= rank.from ? "current" : "locked";
        const levels = Array.from({ length: rank.to - rank.from + 1 }, (_, i) => rank.from + i);
        return (
          <section
            key={rank.id}
            className="lv-rank"
            data-state={state}
            aria-label={`${rank.name} rank`}
          >
            <div className="lv-rank-head">
              <RankEmblem rank={rank} className="lv-rank-emblem" />
              <div>
                <p className="lv-rank-range">
                  Levels {rank.from}–{rank.to}
                </p>
                <p className="lv-rank-name">{rank.name}</p>
                <p className="lv-rank-blurb">{rank.blurb}</p>
              </div>
            </div>
            <ol className="lv-cells" style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {levels.map((level) => {
                const cell = level < p.level ? "done" : level === p.level ? "current" : "locked";
                const mine = rewards.filter((r) => r.level === level);
                return (
                  <li key={level} className="lv-cell" data-state={cell}>
                    <div className="lv-cell-top">
                      <span>Level {level}</span>
                      <span className="lv-cell-need">
                        {cell === "locked"
                          ? `${expForLevel(level) - Math.floor(exp)} EXP to go`
                          : cell === "current"
                            ? "You are here"
                            : "Reached"}
                      </span>
                    </div>
                    {mine.length === 0 ? (
                      <p className="lv-cell-empty">No new item at this level.</p>
                    ) : (
                      mine.map((reward) => (
                        <div key={reward.id} className="lv-reward">
                          {preview(reward)}
                          <span className="lv-reward-name">
                            <span className="lv-reward-kind">{KIND_LABEL[reward.kind]}</span>
                            {reward.name}
                          </span>
                        </div>
                      ))
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}

/** A table of every EXP source: the rule, how many times, and the EXP it has given. */
export function ExpSources({ sources }: { sources: readonly ExpSource[] }) {
  const max = Math.max(1, ...sources.map((s) => s.exp));
  const total = sources.reduce((t, s) => t + s.exp, 0);
  return (
    <div style={{ overflowX: "auto" }}>
      <table className="lv-sources">
        <thead>
          <tr>
            <th scope="col">Activity</th>
            <th scope="col" className="lv-num">
              Times
            </th>
            <th scope="col" className="lv-num">
              EXP
            </th>
          </tr>
        </thead>
        <tbody>
          {sources.map((s) => (
            <tr key={s.id} data-zero={s.exp === 0}>
              <td>
                {s.label}
                <span className="lv-source-rule">{s.rule}</span>
                <div className="lv-source-bar" aria-hidden="true">
                  <span style={{ width: `${(s.exp / max) * 100}%` }} />
                </div>
              </td>
              <td className="lv-num">{s.count === null ? "—" : s.count}</td>
              <td className="lv-num">{s.exp}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td>Total</td>
            <td className="lv-num" />
            <td className="lv-num">{total}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

/** The full-screen "Level up" moment. Shown by LevelUpWatcher. */
export function LevelUpOverlay({
  level,
  rewards,
  preview,
  onClose,
  profileLink,
}: {
  level: number;
  /** Everything unlocked since the level the student last saw. */
  rewards: readonly LevelReward[];
  preview: (reward: LevelReward) => ReactNode;
  onClose: () => void;
  /** A link to the profile page, passed in so this file does not need the router. */
  profileLink?: ReactNode;
}) {
  const box = useRef<HTMLDivElement | null>(null);
  const rank = rankOfLevel(level);
  const newRank = rank.from === level && level > 1;

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    box.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      ref={box}
      tabIndex={-1}
      className="lv-up"
      role="dialog"
      aria-modal="true"
      aria-label={`Level ${level} reached`}
    >
      <div className="lv-up-box">
        <p className="lv-up-kicker">{newRank ? "New rank" : "Level up"}</p>
        <RankEmblem rank={rank} className="lv-up-emblem" />
        <p className="lv-up-level">Level {level}</p>
        <p className="lv-up-rank">{rankLabel(level)}</p>
        {newRank ? <p className="lv-up-blurb">{rank.blurb}</p> : null}
        {rewards.length > 0 ? (
          <ul className="lv-up-list" aria-label="Unlocked">
            {rewards.slice(0, 6).map((reward) => (
              <li key={reward.id}>
                {preview(reward)}
                <span className="lv-reward-name">
                  <span className="lv-reward-kind">{KIND_LABEL[reward.kind]} unlocked</span>
                  {reward.name}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="lv-up-actions">
          {profileLink}
          <button type="button" className="lv-up-btn" data-primary="true" onClick={onClose}>
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
