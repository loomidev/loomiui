import {
  css,
  nothing,
  type CSSResultGroup,
  type ReactiveController,
  type ReactiveControllerHost,
} from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { onExitAnimationEnd } from "./motion.js";
import { lockBodyScroll, unlockBodyScroll } from "./scroll-lock.js";

/**
 * A media query for "narrower than `value`", from a length such as `768`, `"768px"` or
 * `"48rem"`. Returns `""` for anything else, since the result is written into a `<style>`.
 */
export function belowBreakpoint(value: string | number | null | undefined): string {
  const match = /^\s*(\d+(?:\.\d+)?)\s*(px|em|rem)?\s*$/i.exec(String(value ?? ""));
  if (!match || Number(match[1]) === 0) return "";
  return `not all and (min-width: ${match[1]}${(match[2] ?? "px").toLowerCase()})`;
}

/**
 * A `<style>` that applies `rules` below the breakpoint. Server-rendered markup has no
 * JavaScript to measure the screen with, so this is what lays a collapsed nav out correctly
 * before hydration. `rules` must be a literal, never consumer input.
 */
export function belowBreakpointStyle(value: string, rules: string): unknown {
  const query = belowBreakpoint(value);
  return query ? unsafeHTML(`<style>@media ${query} {${rules}}</style>`) : nothing;
}

/**
 * Styles for the off-canvas `<dialog class="loomi-nav-drawer">` behind `<loomi-navbar>` and
 * `<loomi-side-nav mobile="drawer">`.
 */
export const navDrawerStyles: CSSResultGroup = css`
  .loomi-nav-drawer {
    position: fixed;
    inset-block: 0;
    inset-inline: 0 auto;
    width: min(var(--loomi-nav-drawer-width, 20rem), calc(100vw - 3rem));
    max-width: none;
    height: 100%;
    max-height: none;
    margin: 0;
    padding: 0;
    border: 0;
    overflow: hidden auto;
    overscroll-behavior: contain;
    background: var(--loomi-surface, var(--_loomi-surface-default));
    color: var(--loomi-text, var(--_loomi-text-default));
    box-shadow: var(--loomi-shadow-elevated);
  }
  .loomi-nav-drawer.from-end {
    inset-inline: auto 0;
  }
  .loomi-nav-drawer::backdrop {
    background: rgb(15 23 42 / 0.5);
  }
  .loomi-nav-drawer[open] {
    --loomi-nav-drawer-from: -100%;
    animation: loomi-nav-drawer-in 0.22s ease;
  }
  .loomi-nav-drawer.from-end[open],
  .loomi-nav-drawer:dir(rtl)[open] {
    --loomi-nav-drawer-from: 100%;
  }
  .loomi-nav-drawer.from-end:dir(rtl)[open] {
    --loomi-nav-drawer-from: -100%;
  }
  .loomi-nav-drawer[open]::backdrop {
    animation: loomi-fade-in 0.22s ease;
  }
  .loomi-nav-drawer.closing {
    animation: loomi-nav-drawer-out 0.18s ease forwards;
  }
  .loomi-nav-drawer.closing::backdrop {
    animation: loomi-fade-out 0.18s ease forwards;
  }
  @keyframes loomi-nav-drawer-in {
    from {
      transform: translateX(var(--loomi-nav-drawer-from));
    }
  }
  @keyframes loomi-nav-drawer-out {
    to {
      transform: translateX(var(--loomi-nav-drawer-from));
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .loomi-nav-drawer,
    .loomi-nav-drawer::backdrop {
      animation-duration: 0.01ms !important;
    }
  }
`;

type NavDrawerHost = ReactiveControllerHost & HTMLElement;

/**
 * Drives a modal `<dialog class="loomi-nav-drawer">` the host renders while `open`.
 *
 * A native dialog rather than `<loomi-drawer>`: the host's slots are projected into it, so
 * the page's own nodes never move and page CSS and listeners keep working while it is open.
 * The browser supplies the focus trap, Escape, and the top layer.
 */
export class LoomiNavDrawer implements ReactiveController {
  /** Render the dialog (and the slots inside it) while true. Stays true through the exit animation. */
  open = false;
  closing = false;
  /** Whether the screen is below the breakpoint. False until the first render, as on a server. */
  narrow = false;

  private mediaQuery = "";
  private media?: MediaQueryList;
  private locked = false;
  private cancelExit?: () => void;

  constructor(
    private readonly host: NavDrawerHost,
    /** The media query under which the drawer applies. Crossing out of it closes the drawer. */
    private readonly query: () => string,
  ) {
    host.addController(this);
  }

  hostDisconnected(): void {
    this.unwatch();
    this.settle();
  }

  hostUpdated(): void {
    this.watch();
  }

  show(): void {
    if (this.open && !this.closing) return;
    this.cancelExit?.();
    this.closing = false;
    this.open = true;
    this.host.requestUpdate();
    void this.host.updateComplete.then(() => {
      const dialog = this.dialog;
      if (!this.open || !dialog || !this.host.isConnected) return;
      if (!dialog.open) dialog.showModal();
      if (!this.locked) {
        lockBodyScroll();
        this.locked = true;
      }
      this.host.dispatchEvent(new Event("loomi-open", { bubbles: true, composed: true }));
    });
  }

  close(): void {
    const dialog = this.dialog;
    if (!this.open || this.closing) return;
    this.host.dispatchEvent(new Event("loomi-close", { bubbles: true, composed: true }));
    if (!dialog?.open) {
      this.settle();
      return;
    }
    this.closing = true;
    this.host.requestUpdate();
    void this.host.updateComplete.then(() => {
      if (this.closing) this.cancelExit = onExitAnimationEnd(dialog, () => this.settle());
    });
  }

  /** Escape: run the exit animation instead of letting the browser drop the dialog at once. */
  readonly onCancel = (event: Event): void => {
    event.preventDefault();
    this.close();
  };

  /** The browser can still close a dialog itself (a second Escape), so stay in step with it. */
  readonly onNativeClose = (): void => {
    if (this.open) this.settle();
  };

  /** A press on the backdrop, or on a link inside, closes the drawer. */
  readonly onClick = (event: MouseEvent): void => {
    const dialog = this.dialog;
    if (!dialog) return;
    const path = event.composedPath();
    const inside = path.slice(0, path.indexOf(dialog));
    if (inside.some((node) => node instanceof Element && node.matches("a[href]"))) {
      this.close();
      return;
    }
    if (path[0] !== dialog) return;
    const box = dialog.getBoundingClientRect();
    const onPanel =
      event.clientX >= box.left &&
      event.clientX <= box.right &&
      event.clientY >= box.top &&
      event.clientY <= box.bottom;
    if (!onPanel) this.close();
  };

  private get dialog(): HTMLDialogElement | null {
    return this.host.shadowRoot?.querySelector("dialog.loomi-nav-drawer") ?? null;
  }

  private settle(): void {
    this.cancelExit?.();
    this.cancelExit = undefined;
    if (this.locked) {
      unlockBodyScroll();
      this.locked = false;
    }
    if (!this.open) return;
    this.open = false;
    this.closing = false;
    // Closed while still rendered, so the browser returns focus to the menu button.
    const dialog = this.dialog;
    if (dialog?.open) dialog.close();
    this.host.requestUpdate();
  }

  private watch(): void {
    const query = this.query();
    if (query === this.mediaQuery) return;
    this.unwatch();
    this.mediaQuery = query;
    if (query) {
      this.media = window.matchMedia(query);
      this.media.addEventListener("change", this.onMedia);
    }
    this.onMedia();
  }

  private unwatch(): void {
    this.media?.removeEventListener("change", this.onMedia);
    this.media = undefined;
    this.mediaQuery = "";
  }

  private onMedia = (): void => {
    const narrow = this.media?.matches ?? false;
    if (narrow === this.narrow) return;
    this.narrow = narrow;
    if (!narrow) this.close();
    this.host.requestUpdate();
  };
}
