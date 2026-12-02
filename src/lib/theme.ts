/** Light and dark mode. The choice is a display preference only, kept in this browser. */
export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "hlc-theme";

/**
 * Runs in <head> before the page paints, so a dark-mode user never sees a white flash.
 * Light is the default: the page only goes dark when the user has chosen it.
 */
export const THEME_SCRIPT = `(function(){try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="dark"){document.documentElement.classList.add("dark")}}catch(e){}})()`;

export function currentTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be blocked; the choice then lasts until the tab is refreshed.
  }
}
