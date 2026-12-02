/**
 * Styles for the chapter star chart. Plain CSS, injected by <ChapterMap />.
 * Colours come from tokens in src/styles.css: the night sky (--nav, --nav-2), gold, and the
 * --map-* tokens. Do not write colours here.
 */
export const CHAPTER_MAP_CSS = `
.cm { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; align-items: start; }
@media (min-width: 1200px) { .cm[data-tall="false"] { grid-template-columns: minmax(0, 1fr) 320px; } }
.cm[data-tall="true"] .cm-sky { max-width: 460px; margin: 0 auto; }
.cm-sky { position: relative; overflow: hidden; border-radius: 12px; isolation: isolate;
  background: radial-gradient(90% 70% at 30% 20%, color-mix(in oklab, var(--nav-2) 80%, var(--map-algebra) 12%), transparent 70%),
    linear-gradient(160deg, var(--nav) 0%, var(--nav-2) 100%);
  box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--gold) 55%, transparent), inset 0 0 0 5px var(--nav),
    inset 0 0 0 6px color-mix(in oklab, var(--gold) 30%, transparent), 0 2px 0 color-mix(in oklab, var(--nav) 60%, black), 0 16px 26px -18px var(--shade); }
.cm-svg { display: block; width: 100%; height: auto; transform-origin: var(--ox, 50%) var(--oy, 50%);
  transition: transform 0.55s cubic-bezier(0.55, 0, 0.85, 0.35), opacity 0.55s ease-in; }
.cm-sky[data-launch="true"] .cm-svg { transform: scale(2.6); opacity: 0; }
.cm-flash { position: absolute; left: var(--ox); top: var(--oy); width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 999px;
  pointer-events: none; opacity: 0; background: radial-gradient(circle, var(--gold-hi) 0%, color-mix(in oklab, var(--gold) 60%, transparent) 45%, transparent 70%); }
.cm-sky[data-launch="true"] .cm-flash { animation: cm-flash 0.55s ease-in forwards; }
@keyframes cm-flash { 0% { opacity: 0.9; transform: scale(0.6); } 100% { opacity: 0; transform: scale(26); } }

.cm-chart { fill: none; stroke: var(--map-line); stroke-width: 1; opacity: 0.1; }
.cm-dust { fill: var(--map-star); }
.cm-dust[data-g="0"] { animation: cm-twinkle 4.2s ease-in-out infinite; }
.cm-dust[data-g="1"] { animation: cm-twinkle 5.6s ease-in-out 1.3s infinite; }
.cm-dust[data-g="2"] { opacity: 0.5; }
@keyframes cm-twinkle { 0%, 100% { opacity: 0.25; } 50% { opacity: 0.95; } }
.cm-region { fill: var(--map-star); opacity: 0.42; font-family: var(--font-display); font-style: italic; font-size: 15px; letter-spacing: 0.08em; text-anchor: middle; }

.cm-link { fill: none; stroke: var(--map-line); stroke-width: 1.6; stroke-linecap: round; opacity: 0.2; transition: opacity 0.2s ease-out, stroke-width 0.2s ease-out; }
.cm-link[data-kind="helps"] { stroke-dasharray: 5 8; }
.cm-link[data-state="warm"] { opacity: 0.5; }
.cm-link[data-state="lit"] { stroke: var(--gold-hi); opacity: 0.85; }
.cm-link[data-on="true"] { stroke-width: 3; opacity: 1; }
.cm-flow { fill: none; stroke: var(--map-star); stroke-width: 2.4; stroke-linecap: round; stroke-dasharray: 1 22; animation: cm-flow 2.4s linear infinite; }
@keyframes cm-flow { to { stroke-dashoffset: -46; } }
.cm-preview-link { fill: none; stroke: var(--map-line); stroke-width: 1.2; stroke-dasharray: 2 6; opacity: 0.3; }
.cm-preview-mark { fill: none; stroke: var(--map-star); stroke-width: 1.4; opacity: 0.55; }
.cm-preview-text { fill: var(--map-star); opacity: 0.55; font-size: 11.5px; font-style: italic; }
.cm-preview-tag { fill: var(--gold-hi); opacity: 0.7; font-size: 9.5px; font-weight: 700; letter-spacing: 0.14em; }

.cm-node { cursor: pointer; outline: none; --c: var(--map-algebra); }
.cm-node[data-constellation="geometry"] { --c: var(--map-geometry); }
.cm-node[data-constellation="data"] { --c: var(--map-data); }
.cm-node[data-state="done"] { --c: var(--gold-hi); }
.cm-halo { fill: var(--c); opacity: 0.1; transition: opacity 0.2s ease-out; }
.cm-node:hover .cm-halo, .cm-node:focus-visible .cm-halo, .cm-node[data-selected="true"] .cm-halo { opacity: 0.24; }
.cm-node[data-next="true"] .cm-halo { animation: cm-pulse 2.4s ease-in-out infinite; }
@keyframes cm-pulse { 0%, 100% { opacity: 0.12; } 50% { opacity: 0.36; } }
.cm-track { fill: none; stroke: var(--map-line); stroke-width: 4; opacity: 0.16; }
.cm-ring { fill: none; stroke: var(--c); stroke-width: 4; stroke-linecap: round; transition: stroke-dashoffset 0.9s cubic-bezier(0.2, 0.8, 0.2, 1); }
.cm-core { fill: var(--nav); stroke: var(--c); stroke-width: 1.5; }
.cm-node[data-state="started"] .cm-core { fill: color-mix(in oklab, var(--c) 28%, var(--nav)); }
.cm-node[data-state="done"] .cm-core { fill: var(--gold); stroke: var(--gold-hi); }
.cm-node[data-state="ahead"] .cm-core { stroke-dasharray: 3 4; opacity: 0.7; }
.cm-num { fill: var(--map-star); font-family: var(--font-display); font-weight: 700; font-size: 17px; text-anchor: middle; dominant-baseline: central; pointer-events: none; }
.cm-node[data-state="done"] .cm-num { fill: var(--accent-foreground); }
.cm-node[data-state="ahead"] .cm-num, .cm-node[data-state="ahead"] .cm-label { opacity: 0.6; }
.cm-label { fill: var(--map-star); font-size: 12.5px; font-weight: 600; text-anchor: middle; pointer-events: none; }
.cm-pip { fill: var(--map-line); opacity: 0.25; }
.cm-pip[data-on="true"] { fill: var(--gold-hi); opacity: 1; }
.cm-select { fill: none; stroke: var(--map-star); stroke-width: 1.4; stroke-dasharray: 3 6; opacity: 0; transform-box: fill-box; transform-origin: center; }
.cm-node[data-selected="true"] .cm-select { opacity: 0.9; animation: cm-spin 14s linear infinite; }
.cm-node:focus-visible .cm-select { opacity: 0.9; stroke: var(--gold-hi); stroke-dasharray: none; }
@keyframes cm-spin { to { transform: rotate(360deg); } }
.cm-next-tag { fill: var(--gold-hi); font-size: 9.5px; font-weight: 700; letter-spacing: 0.16em; text-anchor: middle; pointer-events: none; }

.cm-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; margin: 12px 2px 0; padding: 0; list-style: none; font-size: 12px; color: var(--muted-foreground); }
.cm-legend li { display: flex; align-items: center; gap: 7px; }
.cm-legend svg { width: 26px; height: 14px; flex-shrink: 0; }

.cm-detail-eyebrow { font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted-foreground); }
.cm-detail-title { margin-top: 2px; font-family: var(--font-display); font-weight: 700; font-size: 1.3rem; line-height: 1.2; }
.cm-detail h3 { margin: 18px 0 6px; font-family: var(--font-sans); font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted-foreground); }
.cm-detail ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px; }
.cm-rel { display: block; width: 100%; padding: 0; border: 0; background: none; font: inherit; color: inherit; text-align: left; cursor: pointer; }
.cm-rel b { font-size: 14px; }
.cm-rel:hover b { color: var(--primary); text-decoration: underline; }
.cm-rel span { display: block; font-size: 12.5px; line-height: 1.4; color: var(--muted-foreground); }
.cm-rel i { font-style: normal; font-size: 10px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted-foreground); margin-left: 6px; }

@media (prefers-reduced-motion: reduce) {
  .cm-svg { transition: none; }
  .cm-dust, .cm-flow, .cm-node[data-next="true"] .cm-halo, .cm-node[data-selected="true"] .cm-select, .cm-sky[data-launch="true"] .cm-flash { animation: none; }
  .cm-flow { display: none; }
}
`;
