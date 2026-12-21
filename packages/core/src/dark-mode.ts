import { darkDocumentCss } from "@loomidev/theme";

type DarkModeListener = (isDark: boolean) => void;

let sharedObserver: MutationObserver | undefined;
const listeners = new Set<DarkModeListener>();
let lastIsDark = false;

function readIsDark(): boolean {
  return document.documentElement.classList.contains("dark");
}

function notifyAll(): void {
  const isDark = readIsDark();
  if (isDark === lastIsDark) return;
  lastIsDark = isDark;
  for (const listener of listeners) listener(isDark);
}

/**
 * Watches the `dark` class on `<html>` — the convention `@loomidev/theme-switcher` uses
 * (see its `applyLoomiTheme()`) — for components whose own CSS needs real dark-mode
 * awareness. `:host-context(.dark)` would be the obvious CSS-only tool for this, but it
 * has no Firefox support at all (never implemented, no cross-browser equivalent exists),
 * so detection has to happen here in JS and get reflected onto the component itself
 * (e.g. a class applied in its own `render()` output) rather than relied on as a CSS
 * ancestor-selector. A single shared `MutationObserver` backs every subscriber, so many
 * instances of a dark-mode-aware component on one page don't add one observer each.
 * Calls `listener` immediately with the current value, then again on every change.
 * Returns a cleanup function.
 */
export function watchDarkMode(listener: DarkModeListener): () => void {
  if (!sharedObserver) {
    lastIsDark = readIsDark();
    sharedObserver = new MutationObserver(notifyAll);
    sharedObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
  }
  listener(readIsDark());
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      sharedObserver?.disconnect();
      sharedObserver = undefined;
    }
  };
}

const DARK_TOKENS_KEY = Symbol.for("loomi.darkTokens");

/**
 * Adds the theme's dark-mode token values (`darkDocumentCss` from `@loomidev/theme`) to the
 * page, once. They have to live in page CSS: the in-component alternative,
 * `:host-context(.dark)`, works only in Chromium, so Safari and Firefox kept every component
 * light on a dark page. `loomiStyles()` calls this, so components need nothing else.
 * Safe to call more than once and from several copies of core; does nothing on the server.
 */
export function installDarkTokens(): void {
  if (typeof document === "undefined") return;
  const registry = globalThis as { [DARK_TOKENS_KEY]?: boolean };
  if (registry[DARK_TOKENS_KEY]) return;
  registry[DARK_TOKENS_KEY] = true;
  if ("adoptedStyleSheets" in Document.prototype && "replaceSync" in CSSStyleSheet.prototype) {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(darkDocumentCss);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    return;
  }
  const style = document.createElement("style");
  style.dataset.loomiDarkTokens = "";
  style.textContent = darkDocumentCss;
  document.head.append(style);
}
