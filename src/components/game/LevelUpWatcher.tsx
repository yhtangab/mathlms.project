import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AvatarBadge } from "@/components/game/AvatarBadge";
import { LevelUpOverlay } from "@/components/game/LevelPanel";
import { useApp } from "@/lib/app-store";
import { levelRewards } from "@/lib/gamification/catalog";
import type { LevelReward } from "@/lib/gamification/levels";

/** The last level this student was shown, kept in this browser. A display memory only. */
const seenKey = (studentId: string) => `hlc-level-seen:${studentId}`;

function readSeen(studentId: string): number | null {
  try {
    const raw = window.localStorage.getItem(seenKey(studentId));
    const n = raw === null ? NaN : Number(raw);
    return Number.isInteger(n) && n >= 1 ? n : null;
  } catch {
    return null;
  }
}

function writeSeen(studentId: string, level: number): void {
  try {
    window.localStorage.setItem(seenKey(studentId), String(level));
  } catch {
    // Storage can be blocked; the level-up screen may then show again on the next visit.
  }
}

/**
 * Shows the level-up screen once when a student's published level is higher than the one this
 * browser last showed them. Rendered by AppShell for students. Never shows in a teacher preview.
 */
export function LevelUpWatcher() {
  const { me, role, readOnly, cosmeticsOf } = useApp();
  const level = me.game?.level ?? null;
  const [from, setFrom] = useState<number | null>(null);

  useEffect(() => {
    if (role !== "student" || readOnly || !me.id || level === null) return;
    const seen = readSeen(me.id);
    if (seen === null) {
      // First visit on this device: celebrate only the current level, not every level so far.
      if (level > 1) setFrom(level - 1);
      else writeSeen(me.id, level);
    } else if (level > seen) {
      setFrom(seen);
    } else if (level < seen) {
      writeSeen(me.id, level);
    }
  }, [level, me.id, readOnly, role]);

  if (from === null || level === null || level <= from) return null;

  const avatarId = cosmeticsOf(me.id).avatarId;
  const rewards = levelRewards().filter((r) => r.level > from && r.level <= level);
  const preview = (reward: LevelReward) =>
    reward.kind === "avatar" ? (
      <AvatarBadge avatarId={reward.id} frameId={null} size="sm" />
    ) : reward.kind === "frame" ? (
      <AvatarBadge avatarId={avatarId} frameId={reward.id} size="sm" />
    ) : null;
  const close = () => {
    writeSeen(me.id, level);
    setFrom(null);
  };

  return (
    <LevelUpOverlay
      level={level}
      rewards={rewards}
      preview={preview}
      onClose={close}
      profileLink={
        <Link to="/profile" className="lv-up-btn" onClick={close}>
          See my rewards
        </Link>
      }
    />
  );
}
