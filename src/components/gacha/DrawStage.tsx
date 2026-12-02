import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import type { DrawnCard } from "@/lib/gamification/cards";
import { CardBack, GachaCard } from "./GachaCard";

type SlotState = "down" | "charging" | "up";

/** How long an SSR card trembles before it turns. Matches the charging rule in gacha-css.ts. */
const CHARGE_MS = 700;
/** The gap between cards when "Reveal all" turns them one after another. */
const STEP_MS = 340;
/** How long the last card takes to finish turning before the buttons appear. */
const SETTLE_MS = 900;

function Rays() {
  return (
    <svg viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
      <g stroke="currentColor" strokeLinecap="round">
        {Array.from({ length: 36 }, (_, i) => (
          <line
            key={i}
            x1={0}
            y1={i % 2 === 0 ? -30 : -44}
            x2={0}
            y2={i % 3 === 0 ? -98 : -84}
            strokeWidth={i % 2 === 0 ? 0.5 : 0.3}
            transform={`rotate(${i * 10})`}
          />
        ))}
      </g>
    </svg>
  );
}

/**
 * The full-screen draw: the cards are dealt face down, and each turns over when it is tapped.
 * It only shows cards the server has already given; closing it early loses nothing.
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

  /** Turns one face-down card over. An SSR card trembles first. */
  const reveal = useCallback(
    (index: number) => {
      const drawn = cards[index];
      if (!drawn) return;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (drawn.card.rarity === "SSR" && !still) {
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
      if (e.key !== "Escape") return;
      if (anyDown) revealAll();
      else if (settled) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [anyDown, onClose, revealAll, settled]);

  const single = cards.length === 1 ? cards[0] : undefined;
  const newCount = cards.filter((c) => c.isNew).length;

  return (
    <div
      ref={stage}
      tabIndex={-1}
      className="gc-stage"
      role="dialog"
      aria-modal="true"
      aria-label="Card draw"
    >
      <p className="gc-stage-title" aria-live="polite">
        {settled
          ? newCount > 0
            ? `${newCount} new for your album`
            : "Already in your album"
          : cards.length === 1
            ? "Tap the card"
            : "Tap each card"}
      </p>
      <div className="gc-row" data-count={cards.length === 1 ? 1 : 5}>
        {cards.map((drawn, i) => {
          const state = states[i] ?? "down";
          return (
            <div
              key={i}
              role="button"
              tabIndex={0}
              className="gc-slot"
              data-state={state}
              data-rarity={drawn.card.rarity}
              style={{ "--i": i } as CSSProperties}
              aria-label={
                state === "up"
                  ? `${drawn.card.name}, ${drawn.card.rarity}${drawn.isNew ? ", new" : ", copy"}`
                  : `Card ${i + 1} of ${cards.length}, face down. Turn it over.`
              }
              onClick={() => {
                if (state === "down") reveal(i);
              }}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === " ") && state === "down") {
                  e.preventDefault();
                  reveal(i);
                }
              }}
            >
              <span className="gc-rays">
                <Rays />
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
        {anyDown && cards.length > 1 ? (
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
