import { css, html, nothing, type TemplateResult } from "lit";
import { customElement, property } from "lit/decorators.js";
import {
  LoomiElement,
  LoomiNavDrawer,
  belowBreakpoint,
  belowBreakpointStyle,
  booleanAttribute,
  loomiDefaultText,
  loomiStyles,
  loomiT,
  navDrawerStyles,
} from "@loomidev/core";
import { loomiIcon, provideLoomiIcons } from "@loomidev/icons";
import bars3Icon from "@loomidev/icons/heroicons/outline/bars-3.js";
import xMarkIcon from "@loomidev/icons/heroicons/outline/x-mark.js";

// The two icons the bar draws itself ship inline, so they render on first paint.
provideLoomiIcons({ "bars-3": bars3Icon, "x-mark": xMarkIcon });

/**
 * `<loomi-navbar>` — a site header: brand, links, and actions. Below `collapse-below` the
 * links and actions move into a drawer behind a menu button.
 *
 * Slotted elements stay in the page's own DOM throughout, open drawer included, so page CSS
 * and delegated listeners keep applying to them.
 *
 * @slot - Links. Plain `<a>` elements; mark the current one with `aria-current="page"`.
 * @slot brand - Logo or site name, always visible.
 * @slot actions - Buttons at the end of the bar; moves into the drawer when collapsed.
 * @slot pinned - Actions that stay in the bar when it collapses, beside the menu button.
 * @fires loomi-open - The drawer opened.
 * @fires loomi-close - The drawer is closing.
 * @csspart bar - The row holding the brand, links and actions.
 * @csspart links - The links' container.
 * @csspart actions - The actions' container.
 * @csspart menu-button - The button that opens the drawer.
 * @csspart drawer - The drawer surface.
 * @cssprop --loomi-navbar-height - Height of the bar. Default: `4rem`.
 * @cssprop --loomi-navbar-max-width - Widest the bar's content gets. Default: `none`.
 * @cssprop --loomi-navbar-padding - Space at each side of the bar. Default: `1rem`.
 * @cssprop --loomi-navbar-background - Background of the bar.
 * @cssprop --loomi-navbar-z-index - Stacking order when `sticky`. Default: `30`.
 * @cssprop --loomi-nav-drawer-width - Width of the drawer. Default: `20rem`.
 */
@customElement("loomi-navbar")
export class LoomiNavbar extends LoomiElement {
  static override styles = loomiStyles(
    navDrawerStyles,
    css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      :host([sticky]) {
        position: sticky;
        top: 0;
        z-index: var(--loomi-navbar-z-index, 30);
      }
      header {
        border-bottom: 1px solid var(--loomi-surface-border, var(--_loomi-surface-border-default));
        background: var(
          --loomi-navbar-background,
          var(--loomi-surface, var(--_loomi-surface-default))
        );
        color: var(--loomi-text, var(--_loomi-text-default));
      }
      :host([borderless]) header {
        border-bottom-color: transparent;
      }
      .bar {
        display: flex;
        box-sizing: border-box;
        max-width: var(--loomi-navbar-max-width, none);
        min-height: var(--loomi-navbar-height, 4rem);
        align-items: center;
        gap: 1rem;
        margin-inline: auto;
        padding-inline: var(--loomi-navbar-padding, 1rem);
      }
      .brand {
        display: flex;
        min-width: 0;
        flex: 0 1 auto;
        align-items: center;
        font-weight: 700;
      }
      .links {
        display: flex;
        min-width: 0;
        flex: 1 1 auto;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.25rem;
      }
      :host([align="center"]) .bar > .links {
        justify-content: center;
      }
      :host([align="end"]) .bar > .links {
        justify-content: flex-end;
      }
      .actions,
      .pinned {
        display: flex;
        flex: none;
        align-items: center;
        gap: 0.5rem;
      }
      .end {
        display: flex;
        flex: none;
        align-items: center;
        margin-inline-start: auto;
      }
      /* Margins rather than a gap, so an empty slot leaves no space at the edge. */
      .pinned ::slotted(*),
      .end .menu-button {
        margin-inline-start: 0.5rem;
      }
      .links ::slotted(a) {
        border-radius: 0.375rem;
        color: var(--loomi-text-secondary, var(--_loomi-text-secondary-default));
        font-size: 0.875rem;
        font-weight: 500;
        padding: 0.5rem 0.75rem;
        text-decoration: none;
      }
      .links ::slotted(a:hover) {
        background: var(--loomi-surface-hover, var(--_loomi-surface-hover-default));
        color: var(--loomi-text, var(--_loomi-text-default));
      }
      .links ::slotted(a:focus-visible) {
        outline: 2px solid
          var(--loomi-focus-ring-color, var(--_loomi-focus-ring-color-default));
        outline-offset: 2px;
      }
      .links ::slotted(a[aria-current]:not([aria-current="false"])) {
        background: var(--_loomi-dark-selected, var(--loomi-primary-50, var(--_loomi-primary-50-default)));
        color: var(--_loomi-dark-text-primary, var(--loomi-primary-700, var(--_loomi-primary-700-default)));
      }
      .icon-button {
        display: inline-flex;
        width: 2.5rem;
        height: 2.5rem;
        flex: none;
        align-items: center;
        justify-content: center;
        border: 0;
        border-radius: 0.375rem;
        background: transparent;
        color: inherit;
        cursor: pointer;
        padding: 0;
      }
      .icon-button:hover {
        background: var(--loomi-surface-hover, var(--_loomi-surface-hover-default));
      }
      .icon-button:focus-visible {
        outline: 2px solid
          var(--loomi-focus-ring-color, var(--_loomi-focus-ring-color-default));
        outline-offset: 2px;
      }
      .icon-button svg {
        width: 1.5rem;
        height: 1.5rem;
      }
      .menu-button {
        display: none;
      }
      .narrow .menu-button {
        display: inline-flex;
      }
      .narrow .bar > .links,
      .narrow .end > .actions {
        display: none;
      }
      .drawer-head {
        display: flex;
        min-height: var(--loomi-navbar-height, 4rem);
        align-items: center;
        justify-content: space-between;
        font-weight: 700;
        padding-inline: 1rem;
      }
      .loomi-nav-drawer .links {
        flex-direction: column;
        align-items: stretch;
        padding: 0 0.75rem;
      }
      .loomi-nav-drawer .links ::slotted(a) {
        font-size: 1rem;
        padding: 0.75rem;
      }
      .loomi-nav-drawer .actions {
        flex-direction: column;
        align-items: stretch;
        padding: 1rem;
      }
    `,
  );

  /** Names the links' `<nav>` for assistive technology. */
  @property() label = "Main";
  /**
   * Screen width below which the links and actions move into the drawer, e.g. `768px` or
   * `48rem`. `0` never collapses.
   */
  @property({ attribute: "collapse-below" }) collapseBelow = "768px";
  /** Where the links sit in the space between brand and actions. */
  @property({ reflect: true }) align: "start" | "center" | "end" = "start";
  /** Keeps the bar at the top of the screen while the page scrolls. */
  @property({ converter: booleanAttribute, reflect: true }) sticky = false;
  /** Removes the line under the bar. */
  @property({ converter: booleanAttribute, reflect: true }) borderless = false;
  @property() locale = "";

  private readonly drawer = new LoomiNavDrawer(this, () => belowBreakpoint(this.collapseBelow));

  /** Opens the drawer. Does nothing while the bar isn't collapsed. */
  openMenu(): void {
    if (this.drawer.narrow) this.drawer.show();
  }

  /** Closes the drawer. */
  closeMenu(): void {
    this.drawer.close();
  }

  private renderLinks(label: string): TemplateResult {
    return html`<nav class="links" part="links" aria-label=${label}><slot></slot></nav>`;
  }

  private renderActions(): TemplateResult {
    return html`<div class="actions" part="actions"><slot name="actions"></slot></div>`;
  }

  private renderIcon(name: string): TemplateResult {
    return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
      ${loomiIcon(name)}
    </svg>`;
  }

  override render(): TemplateResult {
    const label = loomiDefaultText(this.label, "Main", "navbar.label", this.locale);
    const menu = loomiT("navbar.menu", {}, this.locale);
    const { open, closing, narrow } = this.drawer;
    return html`
      ${belowBreakpointStyle(
        this.collapseBelow,
        ".bar>.links,.end>.actions{display:none}.menu-button{display:inline-flex}",
      )}
      <header class=${narrow ? "narrow" : ""}>
        <div class="bar" part="bar">
          <div class="brand"><slot name="brand"></slot></div>
          ${open ? nothing : this.renderLinks(label)}
          <div class="end">
            ${open ? nothing : this.renderActions()}
            <div class="pinned"><slot name="pinned"></slot></div>
            <button
              class="icon-button menu-button"
              part="menu-button"
              type="button"
              aria-label=${loomiT("navbar.openMenu", {}, this.locale)}
              aria-haspopup="dialog"
              aria-expanded=${open ? "true" : "false"}
              @click=${() => this.drawer.show()}
            >
              ${this.renderIcon("bars-3")}
            </button>
          </div>
        </div>
        ${
          open
            ? html`<dialog
              class="loomi-nav-drawer from-end${closing ? " closing" : ""}"
              part="drawer"
              aria-label=${menu}
              @cancel=${this.drawer.onCancel}
              @close=${this.drawer.onNativeClose}
              @click=${this.drawer.onClick}
            >
              <div class="drawer-head">
                <span>${menu}</span>
                <button
                  class="icon-button"
                  type="button"
                  aria-label=${loomiT("common.close", {}, this.locale)}
                  @click=${() => this.drawer.close()}
                >
                  ${this.renderIcon("x-mark")}
                </button>
              </div>
              ${this.renderLinks(label)} ${this.renderActions()}
            </dialog>`
            : nothing
        }
      </header>
    `;
  }
}

/** Event map for `<loomi-navbar>`. Both are plain `Event`s with no detail. */
export interface LoomiNavbarEventMap {
  "loomi-open": Event;
  "loomi-close": Event;
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-navbar": LoomiNavbar;
  }
}
