/**
 * Styles for the album cards and the draw stage. Plain CSS, injected once by <GachaStyles />.
 *
 * Sizes inside a card are in em, and the card sets font-size to 1/25 of its width, so a card
 * looks the same at any size: set --gc-w on the card or on any parent.
 * Colours come from the --card-* tokens in src/styles.css. Do not write colours here.
 */
const STARS = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='420' height='420' fill='%23f3efe2'><circle cx='23' cy='41' r='0.8' opacity='0.5'/><circle cx='151' cy='88' r='1.1' opacity='0.7'/><circle cx='288' cy='71' r='0.9' opacity='0.6'/><circle cx='397' cy='118' r='1' opacity='0.6'/><circle cx='64' cy='150' r='0.7' opacity='0.4'/><circle cx='189' cy='166' r='1.2' opacity='0.75'/><circle cx='318' cy='184' r='0.8' opacity='0.5'/><circle cx='41' cy='268' r='1' opacity='0.6'/><circle cx='246' cy='229' r='0.7' opacity='0.45'/><circle cx='172' cy='351' r='0.9' opacity='0.55'/><circle cx='301' cy='338' r='1.1' opacity='0.65'/><circle cx='366' cy='393' r='0.7' opacity='0.4'/></svg>")`;

const CORNERS = `
    linear-gradient(var(--c), var(--c)) left top / var(--l) 1px no-repeat,
    linear-gradient(var(--c), var(--c)) left top / 1px var(--l) no-repeat,
    linear-gradient(var(--c), var(--c)) right top / var(--l) 1px no-repeat,
    linear-gradient(var(--c), var(--c)) right top / 1px var(--l) no-repeat,
    linear-gradient(var(--c), var(--c)) left bottom / var(--l) 1px no-repeat,
    linear-gradient(var(--c), var(--c)) left bottom / 1px var(--l) no-repeat,
    linear-gradient(var(--c), var(--c)) right bottom / var(--l) 1px no-repeat,
    linear-gradient(var(--c), var(--c)) right bottom / 1px var(--l) no-repeat`;

export const GACHA_CSS = `
.gc-card {
  --gc-paper: var(--card-r-paper); --gc-ink: var(--card-r-ink); --gc-faint: var(--card-r-faint);
  --gc-accent: var(--card-r-accent); --gc-wash: var(--card-r-wash);
  --gc-accent-wash: var(--card-r-accent-wash); --gc-edge: var(--card-r-edge);
  --art-paper: var(--gc-paper); --art-ink: var(--gc-ink); --art-faint: var(--gc-faint);
  --art-accent: var(--gc-accent); --art-wash: var(--gc-wash); --art-accent-wash: var(--gc-accent-wash);
  position: relative; box-sizing: border-box; display: flex; flex-direction: column;
  width: var(--gc-w, 250px); aspect-ratio: 5 / 7; font-size: calc(var(--gc-w, 250px) / 25);
  padding: 1.5em 1.5em 1.3em; border-radius: 0.9em; overflow: hidden;
  background: linear-gradient(160deg, color-mix(in oklab, var(--gc-accent) 9%, transparent), transparent 42%), var(--gc-paper);
  color: var(--gc-ink); border: 1px solid var(--gc-edge);
  box-shadow: 0 0.1em 0.2em var(--card-shadow), 0 1em 2em -1em var(--card-shadow);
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
/* Registration marks in the four corners, like a plate in a star atlas. */
.gc-card::before, .gc-back::before {
  content: ""; position: absolute; inset: 0.7em; pointer-events: none;
  --c: var(--gc-edge); --l: 1.2em;
  background: ${CORNERS};
}
.gc-head { display: flex; align-items: center; justify-content: space-between; height: 1.6em; }
.gc-no, .gc-foot, .gc-caption {
  font-size: 0.95em; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;
  color: var(--gc-faint);
}
.gc-rarity { display: flex; align-items: center; gap: 0.5em; font-size: 0.95em; font-weight: 700;
  letter-spacing: 0.14em; color: var(--gc-accent); }
.gc-pips { display: flex; gap: 0.3em; }
.gc-pips i { display: block; width: 0.5em; height: 0.5em; border-radius: 999px; background: var(--gc-accent); }
.gc-plate {
  position: relative; margin-top: 0.7em; height: 18.2em; border-radius: 0.4em;
  border: 1px solid color-mix(in oklab, var(--gc-edge) 70%, transparent);
  background: color-mix(in oklab, var(--gc-wash) 40%, var(--gc-paper));
  padding: 0.5em;
}
.gc-card[data-rarity="SSR"] .gc-plate {
  background:
    radial-gradient(0.12em 0.12em at 12% 16%, var(--gc-ink) 50%, transparent 60%),
    radial-gradient(0.1em 0.1em at 84% 12%, var(--gc-ink) 50%, transparent 60%),
    radial-gradient(0.14em 0.14em at 90% 78%, var(--gc-ink) 50%, transparent 60%),
    radial-gradient(0.1em 0.1em at 8% 86%, var(--gc-ink) 50%, transparent 60%),
    color-mix(in oklab, var(--gc-wash) 60%, var(--gc-paper));
}
.gc-name { margin-top: 0.75em; font-size: 1.62em; font-weight: 700; font-stretch: 110%; line-height: 1.12; letter-spacing: -0.015em; }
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
.gc-card[data-foil="true"] .gc-foil { opacity: 1; animation: gc-foil 4s ease-in-out 0.5s infinite; }
@keyframes gc-foil { 0% { background-position: 130% 0; } 45%, 100% { background-position: -40% 0; } }

/* Card back: the throat of a wormhole. Also the empty slot for a card not yet found. */
.gc-back {
  position: relative; box-sizing: border-box; display: grid; place-items: center;
  width: var(--gc-w, 250px); aspect-ratio: 5 / 7; font-size: calc(var(--gc-w, 250px) / 25);
  border-radius: 0.9em; overflow: hidden;
  background: radial-gradient(70% 55% at 54% 44%, color-mix(in oklab, var(--card-back-line) 16%, var(--card-back)), var(--card-back) 75%);
  color: var(--card-back-line);
  border: 1px solid var(--card-back-edge);
  box-shadow: 0 0.1em 0.2em var(--card-shadow), 0 1em 2em -1em var(--card-shadow);
}
.gc-back::before { --c: var(--card-back-edge); }
.gc-back svg { width: 82%; height: auto; display: block; }
.gc-back[data-dim="true"] { background: var(--card-empty); border-color: var(--card-empty-edge);
  color: var(--card-empty-line); box-shadow: none; }
.gc-back[data-dim="true"]::before { --c: var(--card-empty-edge); }
.gc-back-no { position: absolute; left: 0; right: 0; bottom: 1.6em; text-align: center;
  font-size: 1.05em; font-weight: 700; letter-spacing: 0.14em; }
.gc-back-rarity { position: absolute; left: 0; right: 0; top: 1.6em; text-align: center;
  font-size: 0.95em; font-weight: 700; letter-spacing: 0.18em; }

/* ---------------------------------------------------------------- Draw stage */
.gc-stage:focus { outline: none; }
.gc-stage {
  position: fixed; inset: 0; z-index: 60; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: clamp(16px, 3vh, 32px);
  padding: 24px 16px calc(24px + env(safe-area-inset-bottom, 0px));
  background-color: var(--card-stage);
  background-image: ${STARS}, radial-gradient(90% 70% at 50% 50%, color-mix(in oklab, var(--primary) 14%, transparent), transparent 70%);
  background-size: 420px 420px, 100% 100%;
  color: var(--card-stage-text);
  animation: gc-fade 0.3s ease-out both; overflow-x: hidden; overflow-y: auto;
}
@keyframes gc-fade { from { opacity: 0; } to { opacity: 1; } }
.gc-stage > :not(.gc-warp) { position: relative; z-index: 1; }
/* The wormhole opens across the screen, then dims behind the cards. */
.gc-warp {
  position: fixed; left: 50%; top: 50%; z-index: 0;
  width: min(96vmin, 780px); aspect-ratio: 1;
  margin: calc(min(96vmin, 780px) / -2) 0 0 calc(min(96vmin, 780px) / -2);
  pointer-events: none;
  -webkit-mask-image: radial-gradient(closest-side, #000 55%, transparent 100%);
  mask-image: radial-gradient(closest-side, #000 55%, transparent 100%);
  animation: gc-warp-open 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
.gc-warp-inner { width: 100%; height: 100%; transition: opacity 0.8s ease-out; }
.gc-stage[data-open="true"] .gc-warp-inner { opacity: 0.4; }
@keyframes gc-warp-open {
  from { opacity: 0; transform: scale(0.08) rotate(-40deg); }
  60% { opacity: 1; }
  to { opacity: 1; transform: none; }
}
.gc-stage-title { font-size: 13px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase;
  color: var(--card-stage-muted); margin: 0; text-align: center; }
.gc-row { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: center;
  gap: clamp(10px, 2vw, 22px); max-width: 1100px; perspective: 1400px; isolation: isolate; }
.gc-row[data-count="1"] { --gc-w: clamp(200px, 36vh, 300px); }
.gc-row[data-count="5"] { --gc-w: clamp(98px, 17vw, 184px); }

.gc-slot { position: relative; display: flex; flex-direction: column; align-items: center; gap: 10px;
  background: none; border: 0; padding: 0; margin: 0; color: inherit; font: inherit; cursor: pointer;
  opacity: 0; }
/* Each card starts at the centre of the row, deep in the wormhole, and flies to its place. */
.gc-stage[data-open="true"] .gc-slot { opacity: 1;
  animation: gc-deal 0.75s cubic-bezier(0.2, 0.8, 0.25, 1) backwards;
  animation-delay: calc(var(--i, 0) * 110ms); }
.gc-slot:focus-visible { outline: 2px solid var(--card-stage-text); outline-offset: 6px; border-radius: 10px; }
.gc-slot[data-state="up"] { cursor: default; }
@keyframes gc-deal {
  from { opacity: 0; transform: translate3d(calc(var(--dx, 0) * var(--gc-w) * 1.1), 0, -500px) rotateY(-90deg) scale(0.2); }
  55% { opacity: 1; }
  to { opacity: 1; transform: none; }
}
.gc-flip { position: relative; width: var(--gc-w); aspect-ratio: 5 / 7; transform-style: preserve-3d;
  transform: rotateY(0deg) scale(1); transition: transform 0.75s cubic-bezier(0.3, 0.1, 0.2, 1); }
.gc-slot[data-rarity="SSR"] .gc-flip { transition-duration: 1.05s; }
.gc-slot[data-state="down"] .gc-flip { animation: gc-idle 3s ease-in-out infinite; animation-delay: calc(var(--i, 0) * 180ms + 1.2s); }
.gc-slot[data-state="down"]:hover .gc-flip { transform: rotateY(0deg) scale(1.03); transition-duration: 0.2s; }
@keyframes gc-idle { 0%, 100% { translate: 0 0; } 50% { translate: 0 -4px; } }
/* An SSR card is pulled in for a moment before it turns. */
.gc-slot[data-state="charging"] .gc-flip { transform: rotateY(0deg) scale(1.08); transition: transform 0.7s ease-in;
  animation: gc-tremble 0.16s linear infinite; }
@keyframes gc-tremble { 0%, 100% { rotate: -0.5deg; } 50% { rotate: 0.5deg; } }
.gc-slot[data-state="up"] .gc-flip { transform: rotateY(180deg) scale(1); }
.gc-side { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.gc-side-face { transform: rotateY(180deg); }

/* A thin coloured edge on the back hints at what is inside. */
.gc-slot[data-state="down"][data-rarity="SR"] .gc-back,
.gc-slot[data-state="charging"][data-rarity="SR"] .gc-back { border-color: var(--card-sr-accent); }
.gc-slot[data-state="down"][data-rarity="SSR"] .gc-back,
.gc-slot[data-state="charging"][data-rarity="SSR"] .gc-back { border-color: var(--card-ssr-edge); }

/* Two rings that open out behind an SR or SSR card as it turns. */
.gc-ring { position: absolute; left: 50%; top: calc(var(--gc-w) * 0.7); width: var(--gc-w); height: var(--gc-w);
  margin: calc(var(--gc-w) * -0.5) 0 0 calc(var(--gc-w) * -0.5); border-radius: 50%;
  border: 1px solid var(--card-sr-accent); opacity: 0; pointer-events: none; z-index: -1; }
.gc-slot[data-rarity="SSR"] .gc-ring { border-color: var(--card-ssr-accent); }
.gc-slot[data-state="up"]:not([data-rarity="R"]) .gc-ring { animation: gc-ring 1.1s ease-out both; }
.gc-slot[data-state="up"]:not([data-rarity="R"]) .gc-ring + .gc-ring { animation-delay: 0.22s; }
@keyframes gc-ring { 0% { opacity: 0.9; transform: scale(0.7); } 100% { opacity: 0; transform: scale(2.1); } }

/* Diffraction spikes behind an SSR card: they open while it charges and stay. */
.gc-rays { position: absolute; left: 50%; top: calc(var(--gc-w) * 0.7); width: calc(var(--gc-w) * 3);
  height: calc(var(--gc-w) * 3); margin: calc(var(--gc-w) * -1.5) 0 0 calc(var(--gc-w) * -1.5);
  color: var(--card-ssr-accent); opacity: 0; pointer-events: none; z-index: -1;
  transform: scale(0.6) rotate(-8deg);
  transition: opacity 0.6s ease-out, transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1); }
.gc-rays svg { width: 100%; height: 100%; display: block; }
.gc-slot[data-rarity="SSR"][data-state="charging"] .gc-rays,
.gc-slot[data-rarity="SSR"][data-state="up"] .gc-rays { opacity: 0.85; transform: none; }

.gc-tag { height: 18px; font-size: 11px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase;
  color: var(--card-stage-muted); opacity: 0; transition: opacity 0.4s ease-out 0.6s; }
.gc-slot[data-state="up"] .gc-tag { opacity: 1; }
.gc-tag[data-new="true"] { color: var(--card-ssr-accent); }

.gc-story { max-width: 30rem; text-align: center; font-size: 15px; line-height: 1.55; margin: 0;
  color: var(--card-stage-text); animation: gc-rise 0.5s ease-out 0.5s both; }
@keyframes gc-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.gc-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; min-height: 44px; }
.gc-btn { height: 44px; padding: 0 20px; border-radius: 8px; font: inherit; font-size: 14px; font-weight: 700;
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
  background: none; font: inherit; color: inherit; text-align: left; border-radius: 3.6cqw; }
button.gc-cell { cursor: pointer; transition: transform 0.15s ease-out; }
button.gc-cell:hover { transform: translateY(-3px); }
button.gc-cell:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
.gc-cell-wrap { position: relative; }
.gc-copies { position: absolute; right: 6px; bottom: 6px; z-index: 1; padding: 1px 7px; border-radius: 6px;
  font-family: var(--font-mono); font-size: 11px; font-weight: 700; background: var(--card); color: var(--foreground);
  border: 1px solid var(--border); }

@media (prefers-reduced-motion: reduce) {
  .gc-stage, .gc-warp, .gc-stage[data-open="true"] .gc-slot, .gc-story, .gc-slot[data-state] .gc-flip,
  .gc-slot[data-state="up"]:not([data-rarity="R"]) .gc-ring, .gc-card[data-foil="true"] .gc-foil { animation: none; }
  .gc-flip, .gc-tag, .gc-rays, .gc-warp-inner, button.gc-cell { transition: none; }
}
`;
