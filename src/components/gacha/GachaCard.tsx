import type { CSSProperties } from "react";
import { MathText } from "@/components/game/MathText";
import type { CardDef, CardRarity } from "@/lib/gamification/cards";
import { CardArt } from "./card-art";
import { GACHA_CSS } from "./gacha-css";

/** Put this once on any page that shows album cards. */
export function GachaStyles() {
  return <style>{GACHA_CSS}</style>;
}

const PIPS: Record<CardRarity, number> = { R: 1, SR: 2, SSR: 3 };

function widthStyle(width: string | undefined): CSSProperties | undefined {
  return width ? ({ "--gc-w": width } as CSSProperties) : undefined;
}

/** The front of one album card. `width` is any CSS length; without it the card is 250px wide. */
export function GachaCard({
  card,
  width,
  foil = false,
  className,
}: {
  card: CardDef;
  width?: string;
  /** Runs the slow band of light on SR and SSR cards. */
  foil?: boolean;
  className?: string;
}) {
  const kind = card.kind === "mathematician" ? "Mathematician" : "Formula";
  return (
    <div
      className={className ? `gc-card ${className}` : "gc-card"}
      data-rarity={card.rarity}
      data-foil={foil && card.rarity !== "R"}
      style={widthStyle(width)}
    >
      <div className="gc-head">
        <span className="gc-no">No. {String(card.no).padStart(2, "0")}</span>
        <span className="gc-rarity">
          <span className="gc-pips" aria-hidden="true">
            {Array.from({ length: PIPS[card.rarity] }, (_, i) => (
              <i key={i} />
            ))}
          </span>
          {card.rarity}
        </span>
      </div>
      <div className="gc-plate">
        <CardArt id={card.id} />
      </div>
      <div className="gc-name">{card.name}</div>
      <div className="gc-caption">{card.caption}</div>
      {card.formula ? (
        <div className="gc-formula" data-long={card.formula.length > 40}>
          <MathText text={`$${card.formula}$`} />
        </div>
      ) : null}
      <div className="gc-foot">
        <span>{kind}</span>
        {card.chapter ? <b>Ch. {card.chapter}</b> : null}
      </div>
      <span className="gc-foil" aria-hidden="true" />
    </div>
  );
}

/** The rosette on the back: 18 ellipses turned through 10° each, inside two circles. */
function Rosette() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth={0.8}>
        {Array.from({ length: 18 }, (_, i) => (
          <ellipse
            key={i}
            cx={100}
            cy={100}
            rx={86}
            ry={30}
            transform={`rotate(${i * 10} 100 100)`}
          />
        ))}
        <circle cx={100} cy={100} r={94} />
        <circle cx={100} cy={100} r={98} strokeWidth={0.5} />
        <circle cx={100} cy={100} r={22} strokeWidth={0.6} />
      </g>
    </svg>
  );
}

/**
 * The back of a card. With `dim` it is the empty slot for a card not yet discovered, and can
 * show that card's number and rarity.
 */
export function CardBack({
  width,
  dim = false,
  no,
  rarity,
  className,
}: {
  width?: string;
  dim?: boolean;
  no?: number;
  rarity?: CardRarity;
  className?: string;
}) {
  return (
    <div
      className={className ? `gc-back ${className}` : "gc-back"}
      data-dim={dim}
      style={widthStyle(width)}
    >
      <Rosette />
      {rarity ? <span className="gc-back-rarity">{rarity}</span> : null}
      {no ? <span className="gc-back-no">No. {String(no).padStart(2, "0")}</span> : null}
    </div>
  );
}
