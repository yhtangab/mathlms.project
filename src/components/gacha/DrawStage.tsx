import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Wormhole } from "@/components/game/space-kit";
import type { DrawnCard } from "@/lib/gamification/cards";
import { CardBack, GachaCard } from "./GachaCard";

type SlotState = "down" | "charging" | "up";

/** How long the wormhole takes to open before the cards come out. Matches gc-warp-open. */
const WARP_MS = 900;
/** How long an SSR card is pulled in before it turns. Matches the charging rule in gacha-css.ts. */
const CHARGE_MS = 700;
/** The gap between cards when "Reveal all" turns them one after another. */
const STEP_MS = 340;
/** How long the last card takes to finish turning before the buttons appear. */
const SETTLE_MS = 900;

function reducedMotion(): boolean {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Six long diffraction spikes and two short ones, as a bright star shows in a telescope photo. */
function Spikes() {
  return (
    <svg viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
      <g fill="currentColor">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path key={a} d="M0 -98 L2.2 -8 L0 0 L-2.2 -8 Z" transform={`rotate(${a})`} />
        ))}
        {[90, 270].map((a) => (
          <path
            key={a}
            d="M0 -46 L1.2 -6 L0 0 L-1.2 -6 Z"
            transform={`rotate(${a})`}
            opacity={0.7}
          />
        ))}
      </g>
    </svg>
  );
}

/**
 * The full-screen draw: a wormhole opens, the cards fly out face down, and each turns over when
 * it is tapped. It only shows cards the server has already given; closing it early loses nothing.
 */
export function DrawStage({
  cards,
  onClose,
  onAgain,
  againLabel,
  note,
}: {
  cards: readonly DrawnCard[];
  onClose: () => void;
  /** Leave out to hide the "draw again" button. */
  onAgain?: () => void;
  againLabel?: string;
  /** A line under the buttons, e.g. "Preview only: these cards are not saved." */
  note?: string;
}) {
  const [states, setStates] = useState<SlotState[]>(() => cards.map(() => "down"));
  /** False while the wormhole is opening; the cards come out when this turns true. */
  const [open, setOpen] = useState<boolean>(reducedMotion);
  /** True once the last card has finished turning; the buttons wait for this. */
  const [settled, setSettled] = useState(false);
  const timers = useRef<number[]>([]);
  const stage = useRef<HTMLDivElement | null>(null);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  /** Moves one card from one state to the next. Does nothing if the card has already moved on. */
  const step = useCallback((index: number, from: SlotState, to: SlotState) => {
    setStates((prev) => (prev[index] === from ? prev.map((s, i) => (i === index ? to : s)) : prev));
  }, []);

  /** Turns one face-down card over. An SSR card is pulled in first. */
  const reveal = useCallback(
    (index: number) => {
      const drawn = cards[index];
      if (!drawn) return;
      if (drawn.card.rarity === "SSR" && !reducedMotion()) {
        step(index, "down", "charging");
        later(() => step(index, "charging", "up"), CHARGE_MS);
      } else {
        step(index, "down", "up");
      }
    },
    [cards, later, step],
  );

  /** Turns the remaining cards over one after another. */
  const revealAll = useCallback(() => {
    let wait = 0;
    cards.forEach((drawn, i) => {
      if (states[i] !== "down") return;
      later(() => reveal(i), wait);
      wait += drawn.card.rarity === "SSR" ? CHARGE_MS + STEP_MS : STEP_MS;
    });
  }, [cards, later, reveal, states]);

  const allUp = states.every((s) => s === "up");
  const anyDown = states.some((s) => s === "down");

  useEffect(() => {
    if (open) return;
    const t = window.setTimeout(() => setOpen(true), WARP_MS);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    stage.current?.focus();
    const pending = timers.current;
    return () => {
      document.body.style.overflow = previous;
      pending.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  useEffect(() => {
    if (!allUp) return;
    const t = window.setTimeout(() => setSettled(true), SETTLE_MS);
    return () => window.clearTimeout(t);
  }, [allUp]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !open) return;
      if (anyDown) revealAll();
      else if (settled) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [anyDown, onClose, open, revealAll, settled]);

  const single = cards.length === 1 ? cards[0] : undefined;
  const newCount = cards.filter((c) => c.isNew).length;
  const centre = (cards.length - 1) / 2;
  const title = !open
    ? "Opening the wormhole"
    : settled
      ? newCount > 0
        ? `${newCount} new for your album`
        : "Already in your album"
      : cards.length === 1
        ? "Tap the card"
        : "Tap each card";

  return (
    <div
      ref={stage}
      tabIndex={-1}
      className="gc-stage"
      data-open={open}
      role="dialog"
      aria-modal="true"
      aria-label="Card draw"
    >
      <div className="gc-warp" aria-hidden="true">
        <div className="gc-warp-inner">
          <Wormhole fast={!settled} />
        </div>
      </div>
      <p className="gc-stage-title" aria-live="polite">
        {title}
      </p>
      <div className="gc-row" data-count={cards.length === 1 ? 1 : 5}>
        {cards.map((drawn, i) => {
          const state = states[i] ?? "down";
          return (
            <div
              key={i}
              role="button"
              tabIndex={open ? 0 : -1}
              className="gc-slot"
              data-state={state}
              data-rarity={drawn.card.rarity}
              style={{ "--i": i, "--dx": centre - i } as CSSProperties}
              aria-label={
                state === "up"
                  ? `${drawn.card.name}, ${drawn.card.rarity}${drawn.isNew ? ", new" : ", copy"}`
                  : `Card ${i + 1} of ${cards.length}, face down. Turn it over.`
              }
              onClick={() => {
                if (open && state === "down") reveal(i);
              }}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === " ") && open && state === "down") {
                  e.preventDefault();
                  reveal(i);
                }
              }}
            >
              <span className="gc-rays">
                <Spikes />
              </span>
              <span className="gc-ring" />
              <span className="gc-ring" />
              <div className="gc-flip">
                <div className="gc-side">
                  <CardBack />
                </div>
                <div className="gc-side gc-side-face">
                  <GachaCard card={drawn.card} foil={state === "up"} />
                </div>
              </div>
              <span className="gc-tag" data-new={drawn.isNew}>
                {drawn.isNew ? "New" : "Copy"}
              </span>
            </div>
          );
        })}
      </div>
      {single && settled ? <p className="gc-story">{single.card.story}</p> : null}
      <div className="gc-actions">
        {open && anyDown && cards.length > 1 ? (
          <button type="button" className="gc-btn" onClick={revealAll}>
            Reveal all
          </button>
        ) : null}
        {settled && onAgain ? (
          <button type="button" className="gc-btn" onClick={onAgain}>
            {againLabel ?? "Draw again"}
          </button>
        ) : null}
        {settled ? (
          <button type="button" className="gc-btn" data-primary="true" onClick={onClose}>
            Back to album
          </button>
        ) : null}
      </div>
      {note ? <p className="gc-stage-title">{note}</p> : null}
    </div>
  );
}
