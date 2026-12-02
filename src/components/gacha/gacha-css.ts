/**
 * Styles for the album cards and the draw stage. Plain CSS, injected once by <GachaStyles />.
 *
 * Sizes inside a card are in em, and the card sets font-size to 1/25 of its width, so a card
 * looks the same at any size: set --gc-w on the card or on any parent.
 * Colours come from the --card-* tokens in src/styles.css. Do not write colours here.
 */
export const GACHA_CSS = `
.gc-card {
  --gc-paper: var(--card-r-paper); --gc-ink: var(--card-r-ink); --gc-faint: var(--card-r-faint);
  --gc-accent: var(--card-r-accent); --gc-wash: var(--card-r-wash);
  --gc-accent-wash: var(--card-r-accent-wash); --gc-edge: var(--card-r-edge);
  --art-paper: var(--gc-paper); --art-ink: var(--gc-ink); --art-faint: var(--gc-faint);
  --art-accent: var(--gc-accent); --art-wash: var(--gc-wash); --art-accent-wash: var(--gc-accent-wash);
  position: relative; box-sizing: border-box; display: flex; flex-direction: column;
  width: var(--gc-w, 250px); aspect-ratio: 5 / 7; font-size: calc(var(--gc-w, 250px) / 25);
  padding: 1.5em 1.5em 1.3em; border-radius: 1.3em; overflow: hidden;
  background: var(--gc-paper); color: var(--gc-ink);
  border: 1px solid var(--gc-edge);
  box-shadow: 0 0.1em 0.2em var(--card-shadow), 0 0.8em 1.6em -0.6em var(--card-shadow);
  text-align: left; line-height: 1.2; user-select: none;
}
.gc-card[data-rarity="SR"] {
  --gc-paper: var(--card-sr-paper); --gc-ink: var(--card-sr-ink); --gc-faint: var(--card-sr-faint);
  --gc-accent: var(--card-sr-accent); --gc-wash: var(--card-sr-wash);
  --gc-accent-wash: var(--card-sr-accent-wash); --gc-edge: var(--card-sr-edge);
}
.gc-card[data-rarity="SSR"] {
  --gc-paper: var(--card-ssr-paper); --gc-ink: var(--card-ssr-ink); --gc-faint: var(--card-ssr-faint);
  --gc-accent: var(--card-ssr-accent); --gc-wash: var(--card-ssr-wash);
  --gc-accent-wash: var(--card-ssr-accent-wash); --gc-edge: var(--card-ssr-edge);
}
/* A thin second rule inside the edge, like a printed plate. */
.gc-card::before {
  content: ""; position: absolute; inset: 0.65em; border-radius: 0.8em;
  border: 1px solid var(--gc-edge); opacity: 0.7; pointer-events: none;
}
.gc-card[data-rarity="SR"]::before, .gc-card[data-rarity="SSR"]::before { opacity: 1; }
.gc-head { display: flex; align-items: center; justify-content: space-between; height: 1.6em; }
.gc-no, .gc-foot, .gc-caption {
  font-size: 0.95em; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase;
  color: var(--gc-faint);
}
.gc-rarity { display: flex; align-items: center; gap: 0.5em; font-size: 0.95em; font-weight: 700;
  letter-spacing: 0.16em; color: var(--gc-accent); }
.gc-pips { display: flex; gap: 0.3em; }
.gc-pips i { display: block; width: 0.55em; height: 0.55em; background: var(--gc-accent); transform: rotate(45deg); }
.gc-plate {
  position: relative; margin-top: 0.7em; height: 18.2em; border-radius: 0.5em;
  border: 1px solid color-mix(in oklab, var(--gc-edge) 70%, transparent);
  background: color-mix(in oklab, var(--gc-wash) 35%, var(--gc-paper));
  padding: 0.5em;
}
.gc-name { margin-top: 0.75em; font-size: 1.62em; font-weight: 700; line-height: 1.12; letter-spacing: -0.01em; }
.gc-caption { margin-top: 0.45em; }
.gc-formula { margin-top: 0.6em; font-size: 1.35em; overflow: hidden; white-space: nowrap; }
.gc-formula[data-long="true"] { font-size: 1.05em; }
.gc-formula .katex { font-size: 1em; color: var(--gc-ink); }
.gc-foot { margin-top: auto; display: flex; justify-content: space-between; align-items: baseline; }
.gc-foot b { font-weight: 700; color: var(--gc-accent); }

/* Foil: one slow, pale band of light across SR and SSR cards. Runs only when asked for. */
.gc-foil { position: absolute; inset: 0; pointer-events: none; opacity: 0; border-radius: inherit;
  background: linear-gradient(105deg, transparent 38%, var(--card-foil) 50%, transparent 62%);
  background-size: 260% 100%; background-position: 130% 0; }
.gc-card[data-foil="true"] .gc-foil { opacity: 1; animation: gc-foil 3.6s ease-in-out 0.5s infinite; }
@keyframes gc-foil { 0% { background-position: 130% 0; } 45%, 100% { background-position: -40% 0; } }

/* Card back, also used for cards not yet discovered. */
.gc-back {
  position: relative; box-sizing: border-box; display: grid; place-items: center;
  width: var(--gc-w, 250px); aspect-ratio: 5 / 7; font-size: calc(var(--gc-w, 250px) / 25);
  border-radius: 1.3em; overflow: hidden;
  background: var(--card-back); color: var(--card-back-line);
  border: 1px solid var(--card-back-edge);
  box-shadow: 0 0.1em 0.2em var(--card-shadow), 0 0.8em 1.6em -0.6em var(--card-shadow);
}
.gc-back::before { content: ""; position: absolute; inset: 0.65em; border-radius: 0.8em;
  border: 1px solid var(--card-back-edge); }
.gc-back svg { width: 78%; height: auto; display: block; }
.gc-back[data-dim="true"] { background: var(--card-empty); border-color: var(--card-empty-edge);
  color: var(--card-empty-line); box-shadow: none; }
.gc-back[data-dim="true"]::before { border-color: var(--card-empty-edge); }
.gc-back-no { position: absolute; left: 0; right: 0; bottom: 1.6em; text-align: center;
  font-size: 1.05em; font-weight: 700; letter-spacing: 0.16em; }
.gc-back-rarity { position: absolute; left: 0; right: 0; top: 1.6em; text-align: center;
  font-size: 0.95em; font-weight: 700; letter-spacing: 0.2em; }

/* ---------------------------------------------------------------- Draw stage */
.gc-stage:focus { outline: none; }
.gc-stage {
  position: fixed; inset: 0; z-index: 60; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: clamp(16px, 3vh, 32px);
  padding: 24px 16px calc(24px + env(safe-area-inset-bottom, 0px));
  background-color: var(--card-stage);
  background-image: radial-gradient(var(--card-stage-dot) 1px, transparent 1.5px);
  background-size: 22px 22px; color: var(--card-stage-text);
  animation: gc-fade 0.3s ease-out both; overflow-y: auto;
}
@keyframes gc-fade { from { opacity: 0; } to { opacity: 1; } }
.gc-stage-title { font-size: 13px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase;
  color: var(--card-stage-muted); margin: 0; text-align: center; }
.gc-row { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: center;
  gap: clamp(10px, 2vw, 22px); max-width: 1100px; perspective: 1400px; isolation: isolate; }
.gc-row[data-count="1"] { --gc-w: clamp(200px, 36vh, 300px); }
.gc-row[data-count="5"] { --gc-w: clamp(98px, 17vw, 184px); }

.gc-slot { position: relative; display: flex; flex-direction: column; align-items: center; gap: 10px;
  background: none; border: 0; padding: 0; margin: 0; color: inherit; font: inherit; cursor: pointer;
  animation: gc-deal 0.55s cubic-bezier(0.2, 0.8, 0.25, 1) backwards; animation-delay: calc(var(--i, 0) * 90ms); }
.gc-slot:focus-visible { outline: 2px solid var(--card-stage-text); outline-offset: 6px; border-radius: 14px; }
.gc-slot[data-state="up"] { cursor: default; }
@keyframes gc-deal {
  from { opacity: 0; transform: translate3d(0, 46vh, 0) rotate(calc(-14deg + var(--i, 0) * 7deg)) scale(0.72); }
  to { opacity: 1; transform: none; }
}
.gc-flip { position: relative; width: var(--gc-w); aspect-ratio: 5 / 7; transform-style: preserve-3d;
  transform: rotateY(0deg) scale(1); transition: transform 0.75s cubic-bezier(0.3, 0.1, 0.2, 1); }
.gc-slot[data-rarity="SSR"] .gc-flip { transition-duration: 1.05s; }
.gc-slot[data-state="down"] .gc-flip { animation: gc-idle 2.8s ease-in-out infinite; animation-delay: calc(var(--i, 0) * 180ms + 0.6s); }
.gc-slot[data-state="down"]:hover .gc-flip { transform: rotateY(0deg) scale(1.03); transition-duration: 0.2s; }
@keyframes gc-idle { 0%, 100% { translate: 0 0; } 50% { translate: 0 -5px; } }
/* An SSR card swells and trembles for a moment before it turns. */
.gc-slot[data-state="charging"] .gc-flip { transform: rotateY(0deg) scale(1.1); transition: transform 0.7s ease-in;
  animation: gc-tremble 0.14s linear infinite; }
@keyframes gc-tremble { 0%, 100% { rotate: -0.8deg; } 50% { rotate: 0.8deg; } }
.gc-slot[data-state="up"] .gc-flip { transform: rotateY(180deg) scale(1); }
.gc-side { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.gc-side-face { transform: rotateY(180deg); }

/* A thin line of light round the back hints at what is inside before the flip. */
.gc-slot[data-state="down"][data-rarity="SR"] .gc-back,
.gc-slot[data-state="charging"][data-rarity="SR"] .gc-back { border-color: var(--card-sr-edge); }
.gc-slot[data-state="down"][data-rarity="SSR"] .gc-back,
.gc-slot[data-state="charging"][data-rarity="SSR"] .gc-back { border-color: var(--card-ssr-edge); }

/* One ring that opens out behind an SR or SSR card as it turns. */
.gc-ring { position: absolute; left: 50%; top: calc(var(--gc-w) * 0.7); width: var(--gc-w); height: var(--gc-w);
  margin: calc(var(--gc-w) * -0.5) 0 0 calc(var(--gc-w) * -0.5); border-radius: 50%;
  border: 1px solid var(--card-sr-edge); opacity: 0; pointer-events: none; z-index: -1; }
.gc-slot[data-rarity="SSR"] .gc-ring { border-color: var(--card-ssr-edge); }
.gc-slot[data-state="up"]:not([data-rarity="R"]) .gc-ring { animation: gc-ring 1.1s ease-out both; }
.gc-slot[data-state="up"]:not([data-rarity="R"]) .gc-ring + .gc-ring { animation-delay: 0.22s; }
@keyframes gc-ring { 0% { opacity: 0.9; transform: scale(0.7); } 100% { opacity: 0; transform: scale(2); } }

/* Fine rays behind an SSR card. They appear while it charges and stay, turning slowly. */
.gc-rays { position: absolute; left: 50%; top: calc(var(--gc-w) * 0.7); width: calc(var(--gc-w) * 2.6);
  height: calc(var(--gc-w) * 2.6); margin: calc(var(--gc-w) * -1.3) 0 0 calc(var(--gc-w) * -1.3);
  color: var(--card-ssr-edge); opacity: 0; pointer-events: none; z-index: -1; transition: opacity 0.6s ease-out;
  -webkit-mask-image: radial-gradient(closest-side, #000 30%, transparent 96%);
  mask-image: radial-gradient(closest-side, #000 30%, transparent 96%); }
.gc-rays svg { width: 100%; height: 100%; display: block; animation: gc-turn 40s linear infinite; }
.gc-slot[data-rarity="SSR"][data-state="charging"] .gc-rays,
.gc-slot[data-rarity="SSR"][data-state="up"] .gc-rays { opacity: 0.55; }
@keyframes gc-turn { to { transform: rotate(360deg); } }

.gc-tag { height: 18px; font-size: 11px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase;
  color: var(--card-stage-muted); opacity: 0; transition: opacity 0.4s ease-out 0.6s; }
.gc-slot[data-state="up"] .gc-tag { opacity: 1; }
.gc-tag[data-new="true"] { color: var(--card-ssr-accent); }

.gc-story { max-width: 30rem; text-align: center; font-size: 15px; line-height: 1.55; margin: 0;
  color: var(--card-stage-text); animation: gc-rise 0.5s ease-out 0.5s both; }
@keyframes gc-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.gc-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; min-height: 44px; }
.gc-btn { height: 44px; padding: 0 20px; border-radius: 10px; font: inherit; font-size: 14px; font-weight: 700;
  cursor: pointer; border: 1px solid var(--card-stage-line); background: transparent; color: var(--card-stage-text);
  transition: background-color 0.15s, transform 0.1s; }
.gc-btn:hover { background: var(--card-stage-hover); }
.gc-btn:active { transform: translateY(1px); }
.gc-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.gc-btn[data-primary="true"] { background: var(--card-stage-text); color: var(--card-stage); border-color: transparent; }
.gc-btn[data-primary="true"]:hover { opacity: 0.9; background: var(--card-stage-text); }
.gc-btn:focus-visible { outline: 2px solid var(--card-stage-text); outline-offset: 3px; }

/* An album cell: the card fills the cell, whatever width the grid gives it. */
.gc-cell { container-type: inline-size; --gc-w: 100cqw; display: block; width: 100%; padding: 0; border: 0;
  background: none; font: inherit; color: inherit; text-align: left; border-radius: 5.2cqw; }
button.gc-cell { cursor: pointer; transition: transform 0.15s ease-out; }
button.gc-cell:hover { transform: translateY(-3px); }
button.gc-cell:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
.gc-cell-wrap { position: relative; }
.gc-copies { position: absolute; right: 6px; bottom: 6px; z-index: 1; padding: 1px 7px; border-radius: 999px;
  font-size: 11px; font-weight: 700; background: var(--card); color: var(--foreground); border: 1px solid var(--border); }

/* The deck on the page: three backs fanned slightly. */
.gc-deck { position: relative; width: var(--gc-w); aspect-ratio: 5 / 7; }
.gc-deck > * { position: absolute; inset: 0; transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.25, 1); }
.gc-deck > :nth-child(1) { transform: rotate(-7deg) translate(-7%, 2%); }
.gc-deck > :nth-child(2) { transform: rotate(4deg) translate(6%, 1%); }
.gc-deck:hover > :nth-child(1) { transform: rotate(-11deg) translate(-12%, 2%); }
.gc-deck:hover > :nth-child(2) { transform: rotate(8deg) translate(11%, 1%); }
.gc-deck:hover > :nth-child(3) { transform: translateY(-3%); }

@media (prefers-reduced-motion: reduce) {
  .gc-stage, .gc-slot, .gc-story, .gc-slot[data-state] .gc-flip, .gc-rays svg,
  .gc-slot[data-state="up"]:not([data-rarity="R"]) .gc-ring, .gc-card[data-foil="true"] .gc-foil { animation: none; }
  .gc-flip, .gc-deck > *, .gc-tag, .gc-rays, button.gc-cell { transition: none; }
}
`;
