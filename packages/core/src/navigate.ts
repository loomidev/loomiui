/**
 * One navigation contract for every LoomiUI component that renders or follows a link
 * (card `url`, side-nav item `href`, tab `url`, `<loomi-button href>`, breadcrumb,
 * pagination, statistic, data-grid `rowHref`, command palette, …).
 *
 * Before following a same-origin link, the component fires `loomi-navigate`: bubbling,
 * composed and cancelable. A client-side router takes over with one listener:
 *
 * ```js
 * document.addEventListener("loomi-navigate", (event) => {
 *   event.preventDefault();
 *   router.push(event.detail.href);
 * });
 * ```
 *
 * Modified clicks (Cmd/Ctrl/Shift/Alt, middle button), `target` other than `_self`,
 * `download` links and links to other origins or non-http(s) schemes are left to the
 * browser and fire nothing.
 */

export interface LoomiNavigateDetail {
  /** The absolute URL being navigated to. */
  href: string;
  /** The click (or key) event that started it, when there was one. */
  originalEvent?: Event;
}

/** Whether `href` is a same-origin http(s) URL a client-side router could handle. */
export function isLoomiRoutableHref(href: string): URL | null {
  if (typeof window === "undefined" || !href) return null;
  try {
    const url = new URL(href, window.location.href);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.origin === window.location.origin ? url : null;
  } catch {
    return null;
  }
}

/**
 * Fire `loomi-navigate` from `host`. Returns `true` when nothing cancelled it (the
 * caller should go ahead and navigate), `false` when a listener took over.
 */
export function dispatchLoomiNavigate(host: Element, href: string, originalEvent?: Event): boolean {
  const url = isLoomiRoutableHref(href);
  if (!url) return true;
  return host.dispatchEvent(
    new CustomEvent<LoomiNavigateDetail>("loomi-navigate", {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail: { href: url.href, originalEvent },
    }),
  );
}

/**
 * Navigate from script (a key press, a select change, a palette command): fires
 * `loomi-navigate`, then assigns `location` unless a listener cancelled it.
 */
export function loomiNavigate(host: Element, href: string, originalEvent?: Event): void {
  if (dispatchLoomiNavigate(host, href, originalEvent)) window.location.assign(href);
}

/**
 * Click handler `LoomiElement` installs on every shadow root: an unmodified click on an
 * anchor this component rendered fires `loomi-navigate`, and cancelling that cancels the
 * click, so the browser doesn't follow the link.
 */
export function handleLoomiLinkClick(host: Element, event: MouseEvent): void {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const root = host.shadowRoot;
  if (!root) return;
  for (const node of event.composedPath()) {
    if (node === host) return;
    if (!(node instanceof HTMLAnchorElement)) continue;
    // Only anchors in this component's own shadow root; nested components handle theirs.
    if (node.getRootNode() !== root) return;
    if (!node.hasAttribute("href") || node.hasAttribute("download")) return;
    const target = node.getAttribute("target");
    if (target && target !== "_self") return;
    if (!dispatchLoomiNavigate(host, node.href, event)) event.preventDefault();
    return;
  }
}

declare global {
  interface HTMLElementEventMap {
    "loomi-navigate": CustomEvent<LoomiNavigateDetail>;
  }
}
