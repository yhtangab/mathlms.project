/**
 * Styles for the level meter, the reward track, the EXP table and the level-up screen.
 * Plain CSS, injected once by <LevelStyles />. Colours come from the tokens in src/styles.css.
 */
export const LEVEL_CSS = `
.lv-meter { display: flex; align-items: center; gap: 14px; min-width: 0; }
.lv-meter-emblem { width: 56px; height: 56px; flex-shrink: 0; }
.lv-meter[data-size="sm"] .lv-meter-emblem { width: 40px; height: 40px; }
.lv-meter-body { min-width: 0; flex: 1; }
.lv-meter-top { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 10px; }
.lv-meter-level { font-size: 20px; font-weight: 700; line-height: 1.1; font-variant-numeric: tabular-nums; }
.lv-meter[data-size="sm"] .lv-meter-level { font-size: 17px; }
.lv-meter-rank { font-size: 12px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; opacity: 0.75; }
.lv-bar { margin-top: 8px; height: 6px; border-radius: 999px; overflow: hidden;
  background: color-mix(in oklab, currentColor 16%, transparent); }
.lv-bar > span { display: block; height: 100%; border-radius: inherit; background: var(--gold);
  transition: width 0.6s cubic-bezier(0.2, 0.8, 0.2, 1); }
.lv-meter-note { margin-top: 6px; font-size: 12px; opacity: 0.75; font-variant-numeric: tabular-nums; }

/* Reward track: one block for each rank, one cell for each level. */
.lv-rank { display: grid; grid-template-columns: 190px minmax(0, 1fr); gap: 16px 24px; padding: 20px 0;
  border-top: 1px solid var(--border); }
.lv-rank:first-child { border-top: 0; padding-top: 4px; }
.lv-rank[data-state="locked"] .lv-rank-head { opacity: 0.55; }
.lv-rank-head { display: flex; gap: 12px; align-items: flex-start; }
.lv-rank-emblem { width: 48px; height: 48px; flex-shrink: 0; color: var(--foreground); }
.lv-rank[data-state="current"] .lv-rank-emblem { color: var(--primary); }
.lv-rank-name { font-size: 16px; font-weight: 700; line-height: 1.2; }
.lv-rank-range { font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;
  color: var(--muted-foreground); }
.lv-rank-blurb { margin-top: 4px; font-size: 12px; line-height: 1.4; color: var(--muted-foreground); }
.lv-cells { display: grid; grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); gap: 10px; }
.lv-cell { position: relative; display: flex; flex-direction: column; gap: 8px; min-height: 104px; padding: 10px 12px;
  border: 1px solid var(--border); border-radius: 10px; background: var(--card); }
.lv-cell[data-state="locked"] { background: var(--muted); }
.lv-cell[data-state="locked"] .lv-reward { opacity: 0.5; filter: grayscale(1); }
.lv-cell[data-state="current"] { border-color: var(--primary); box-shadow: 0 0 0 1px var(--primary); }
.lv-cell-top { display: flex; flex-direction: column; gap: 1px; font-size: 11px; font-weight: 700;
  letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted-foreground); }
.lv-cell[data-state="current"] .lv-cell-top { color: var(--primary); }
.lv-cell-need { font-variant-numeric: tabular-nums; letter-spacing: 0; text-transform: none; font-weight: 600; }
.lv-reward { display: flex; align-items: center; gap: 8px; min-width: 0; }
.lv-reward-name { min-width: 0; font-size: 12px; font-weight: 600; line-height: 1.25; }
.lv-reward-kind { display: block; font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;
  color: var(--muted-foreground); }
.lv-cell-empty { margin: auto 0; font-size: 12px; color: var(--muted-foreground); }
@media (max-width: 720px) { .lv-rank { grid-template-columns: minmax(0, 1fr); } }

/* Where the EXP came from. */
.lv-sources { width: 100%; border-collapse: collapse; font-size: 14px; }
.lv-sources th { padding: 0 8px 8px; text-align: left; font-size: 11px; font-weight: 700; letter-spacing: 0.08em;
  text-transform: uppercase; color: var(--muted-foreground); border-bottom: 1px solid var(--border); }
.lv-sources td { padding: 10px 8px; border-bottom: 1px solid var(--border); vertical-align: middle; }
.lv-sources tr:last-child td { border-bottom: 0; }
.lv-sources .lv-num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
.lv-source-rule { display: block; font-size: 12px; color: var(--muted-foreground); }
.lv-source-bar { height: 4px; margin-top: 6px; border-radius: 999px; background: var(--muted); overflow: hidden; }
.lv-source-bar > span { display: block; height: 100%; border-radius: inherit; background: var(--primary); }
.lv-sources tr[data-zero="true"] td { color: var(--muted-foreground); }
.lv-sources tfoot td { font-weight: 700; border-top: 1px solid var(--edge); border-bottom: 0; }

/* Level-up screen. */
.lv-up { position: fixed; inset: 0; z-index: 60; display: grid; place-items: center; padding: 24px;
  background-color: var(--card-stage); background-image: radial-gradient(var(--card-stage-dot) 1px, transparent 1.5px);
  background-size: 22px 22px; color: var(--card-stage-text); animation: lv-fade 0.3s ease-out both; overflow-y: auto; }
.lv-up:focus { outline: none; }
@keyframes lv-fade { from { opacity: 0; } to { opacity: 1; } }
.lv-up-box { display: flex; flex-direction: column; align-items: center; text-align: center; max-width: 420px; }
.lv-up-kicker { font-size: 13px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase;
  color: var(--card-stage-muted); margin: 0; }
.lv-up-emblem { width: 168px; height: 168px; margin: 18px 0 6px; color: var(--card-ssr-accent); }
.lv-up-emblem .lv-emblem-shape { stroke-dasharray: 1; stroke-dashoffset: 1; animation: lv-draw 1.1s ease-out 0.25s forwards; }
.lv-up-emblem > g:last-child { opacity: 0; animation: lv-pop 0.5s cubic-bezier(0.2, 0.9, 0.3, 1.3) 1.05s forwards;
  transform-box: fill-box; }
@keyframes lv-draw { to { stroke-dashoffset: 0; } }
@keyframes lv-pop { from { opacity: 0; } to { opacity: 1; } }
.lv-up-level { margin: 0; font-size: 44px; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums;
  animation: lv-rise 0.5s ease-out 1.2s both; }
.lv-up-rank { margin: 8px 0 0; font-size: 14px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase;
  color: var(--card-ssr-accent); animation: lv-rise 0.5s ease-out 1.3s both; }
.lv-up-blurb { margin: 10px 0 0; font-size: 14px; line-height: 1.5; color: var(--card-stage-muted);
  animation: lv-rise 0.5s ease-out 1.4s both; }
.lv-up-list { list-style: none; margin: 22px 0 0; padding: 0; width: 100%; display: grid; gap: 8px;
  animation: lv-rise 0.5s ease-out 1.55s both; }
.lv-up-list li { display: flex; align-items: center; gap: 12px; padding: 10px 14px; border-radius: 10px; text-align: left;
  border: 1px solid var(--card-stage-line); }
.lv-up-list .lv-reward-kind { color: var(--card-stage-muted); }
.lv-up-list .lv-reward-name { font-size: 14px; }
.lv-up-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 24px;
  animation: lv-rise 0.5s ease-out 1.7s both; }
.lv-up-btn { height: 44px; padding: 0 20px; border-radius: 10px; font: inherit; font-size: 14px; font-weight: 700;
  cursor: pointer; border: 1px solid var(--card-stage-line); background: transparent; color: var(--card-stage-text);
  text-decoration: none; display: inline-flex; align-items: center; }
.lv-up-btn:hover { background: var(--card-stage-hover); }
.lv-up-btn[data-primary="true"] { background: var(--card-stage-text); color: var(--card-stage); border-color: transparent; }
.lv-up-btn:focus-visible { outline: 2px solid var(--card-stage-text); outline-offset: 3px; }
@keyframes lv-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }

@media (prefers-reduced-motion: reduce) {
  .lv-up, .lv-up-level, .lv-up-rank, .lv-up-blurb, .lv-up-list, .lv-up-actions { animation: none; }
  .lv-up-emblem .lv-emblem-shape { animation: none; stroke-dashoffset: 0; }
  .lv-up-emblem > g:last-child { animation: none; opacity: 1; }
  .lv-bar > span { transition: none; }
}
`;

/**
 * The four frames earned by level. Append this string to FRAME_CSS in AvatarBadge.tsx (the
 * instructions say where), so every page that already shows frames gets them.
 */
export const LEVEL_FRAME_CSS = `
.hlc-frame-rule > .hlc-face { box-shadow: 0 0 0 2px var(--card), 0 0 0 3px var(--foreground), 0 0 0 5px var(--card), 0 0 0 6px var(--foreground); }
.hlc-frame-ticks::before {
  content: ""; position: absolute; inset: -7px; border-radius: 9999px; z-index: 0;
  background: repeating-conic-gradient(var(--foreground) 0deg 1.6deg, transparent 1.6deg 10deg);
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 5px), #000 calc(100% - 4.5px));
  mask: radial-gradient(farthest-side, transparent calc(100% - 5px), #000 calc(100% - 4.5px));
}
.hlc-frame-ticks > .hlc-face { box-shadow: 0 0 0 1.5px var(--foreground); }
.hlc-frame-rosette::before {
  content: ""; position: absolute; inset: -8px; border-radius: 9999px; z-index: 0;
  background: repeating-conic-gradient(var(--gold) 0deg 5deg, var(--gold-deep) 5deg 10deg);
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 6px), #000 calc(100% - 5.5px));
  mask: radial-gradient(farthest-side, transparent calc(100% - 6px), #000 calc(100% - 5.5px));
  animation: hlc-spin 40s linear infinite;
}
.hlc-frame-rosette > .hlc-face { box-shadow: 0 0 0 1.5px var(--gold-deep); }
.hlc-frame-quad > .hlc-face { box-shadow: 0 0 0 2px var(--card), 0 0 0 3.5px var(--gold); }
.hlc-frame-quad::before {
  content: ""; position: absolute; inset: -9px; border-radius: 9999px; z-index: 2;
  background:
    radial-gradient(circle 3px at 50% 3px, var(--gold) 96%, transparent),
    radial-gradient(circle 3px at calc(100% - 3px) 50%, var(--gold) 96%, transparent),
    radial-gradient(circle 3px at 50% calc(100% - 3px), var(--gold) 96%, transparent),
    radial-gradient(circle 3px at 3px 50%, var(--gold) 96%, transparent);
  animation: hlc-spin 12s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .hlc-frame-rosette::before, .hlc-frame-quad::before { animation: none; }
}
`;
