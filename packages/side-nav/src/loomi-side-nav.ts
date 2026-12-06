import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property } from "lit/decorators.js";
import {
  LoomiElement,
  motionStyles,
  themeStyles,
  resolveLoomiSize,
  type LoomiSize,
  type LoomiSizeSupport,
  booleanAttribute,
} from "@loomidev/core";
import { hasLoomiIcon, loomiIcon, provideLoomiIcons } from "@loomidev/icons";
import chevronDoubleLeftIcon from "@loomidev/icons/heroicons/outline/chevron-double-left.js";
import chevronDoubleRightIcon from "@loomidev/icons/heroicons/outline/chevron-double-right.js";

// This component's own icons ship inline so they render on first paint; any other
// `icon` name loads on demand.
provideLoomiIcons({
  "chevron-double-left": chevronDoubleLeftIcon,
  "chevron-double-right": chevronDoubleRightIcon,
});

export type LoomiSideNavState = "expanded" | "icons" | "hidden";
export type LoomiSideNavCollapseMode = "icons" | "hidden";
/** The part of the canonical size scale item icons support. */
const SIDE_NAV_ICON_SIZES = [
  "small",
  "regular",
  "medium",
  "big",
] as const satisfies readonly LoomiSize[];

const ICON_SIZES: Record<(typeof SIDE_NAV_ICON_SIZES)[number], string> = {
  small: "1rem",
  regular: "1.15rem",
  medium: "1.35rem",
  big: "1.6rem",
};
/**
 * `<loomi-side-nav-item>` — one link or button in a `<loomi-side-nav>`.
 *
 * @slot - Item label. Falls back to the `label` attribute.
 */
@customElement("loomi-side-nav-item")
export class LoomiSideNavItem extends LoomiElement {
  static override styles = [
    themeStyles,
    css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      .item {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        width: 100%;
        min-height: 2.5rem;
        box-sizing: border-box;
        border: 0;
        border-radius: 0.375rem;
        background: transparent;
        color: var(--loomi-text-secondary, var(--_loomi-text-secondary-default, inherit));
        cursor: pointer;
        font: inherit;
        font-size: 0.875rem;
        font-weight: 500;
        line-height: 1.25;
        padding: 0 0.75rem;
        text-align: left;
        text-decoration: none;
      }
      .item:hover {
        background: var(--loomi-surface-hover, var(--_loomi-surface-hover-default));
        color: var(--loomi-text, var(--_loomi-text-default));
      }
      .item:focus-visible {
        outline: 2px solid var(--loomi-focus-ring-color, var(--_loomi-focus-ring-color-default, var(--loomi-primary-400, var(--_loomi-primary-400-default, #60a5fa))));
        outline-offset: 2px;
      }
      :host([active]) .item {
        background: var(--loomi-primary-50, var(--_loomi-primary-50-default, #eff6ff));
        color: var(--loomi-primary-700, var(--_loomi-primary-700-default, #174ea6));
      }
      svg {
        width: var(--loomi-side-nav-item-icon-size, 1.15rem);
        height: var(--loomi-side-nav-item-icon-size, 1.15rem);
        flex: none;
      }
      .label {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      :host([compact]) .label {
        display: none;
      }
      :host([compact]) .item {
        justify-content: center;
        padding: 0;
      }
    `,
  ];

  @property() href = "";
  @property() icon = "";
  @property() label = "";
  @property({ converter: booleanAttribute, reflect: true }) active = false;
  @property({ converter: booleanAttribute, reflect: true }) compact = false;

  private renderIcon(): TemplateResult | typeof nothing {
    if (!this.icon) return nothing;
    if (!hasLoomiIcon(this.icon)) return nothing;
    return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">${loomiIcon(this.icon)}</svg>`;
  }

  override render(): TemplateResult {
    const content = html`${this.renderIcon()}<span class="label"><slot>${this.label}</slot></span>`;
    return this.href
      ? html`<a class="item" href=${this.href} aria-label=${this.compact ? this.label : nothing} title=${this.compact ? this.label : nothing} aria-current=${this.active ? "page" : nothing}>${content}</a>`
      : html`<button class="item" type="button" aria-label=${this.compact ? this.label : nothing} title=${this.compact ? this.label : nothing} aria-current=${this.active ? "page" : nothing}>${content}</button>`;
  }
}

/**
 * `<loomi-side-nav>` — vertical navigation for app sidebars.
 *
 * @slot - `<loomi-side-nav-item>` elements.
 * @cssprop --loomi-side-nav-current-width - Overrides the current width.
 * @cssprop --loomi-side-nav-icon-width - Overrides the icon width.
 * @cssprop --loomi-side-nav-item-icon-size - Overrides the item icon size.
 * @cssprop --loomi-side-nav-width - Overrides the width.
 */
@customElement("loomi-side-nav")
export class LoomiSideNav extends LoomiElement {
  /** Size names this component supports, from the canonical `LoomiSize` scale. */
  static readonly supportedSizes = { iconSize: SIDE_NAV_ICON_SIZES } satisfies LoomiSizeSupport;

  static override styles = [
    themeStyles,
    motionStyles,
    css`
      :host {
        display: block;
        width: var(--loomi-side-nav-current-width, var(--loomi-side-nav-width, 16rem));
        height: 100%;
        min-height: 0;
        overflow: hidden;
        transition:
          width var(--loomi-motion-duration) var(--loomi-motion-ease),
          transform var(--loomi-motion-duration) var(--loomi-motion-ease),
          opacity var(--loomi-motion-duration) var(--loomi-motion-ease);
      }
      :host([hidden]) {
        display: none;
      }
      :host([state="icons"]) {
        --loomi-side-nav-current-width: var(--loomi-side-nav-icon-width, 4rem);
      }
      :host([state="hidden"]) {
        --loomi-side-nav-current-width: 0px;
        opacity: 0;
        transform: translateX(-100%);
        pointer-events: none;
      }
      .panel {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        width: var(--loomi-side-nav-width, 16rem);
        height: 100%;
        min-height: 0;
        box-sizing: border-box;
        border-right: 1px solid var(--loomi-surface-border, var(--_loomi-surface-border-default));
        background: var(--loomi-surface, var(--_loomi-surface-default));
        color: var(--loomi-text, var(--_loomi-text-default));
        padding: 0.75rem;
        transition: width var(--loomi-motion-duration) var(--loomi-motion-ease);
      }
      :host([state="icons"]) .panel {
        width: var(--loomi-side-nav-icon-width, 4rem);
        padding-inline: 0.5rem;
      }
      .header {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        min-height: 2.5rem;
      }
      .title {
        min-width: 0;
        flex: 1 1 auto;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 0.875rem;
        font-weight: 700;
      }
      :host([state="icons"]) .title {
        display: none;
      }
      .toggle {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 2.25rem;
        height: 2.25rem;
        border: 0;
        border-radius: 0.375rem;
        background: transparent;
        color: var(--loomi-text-muted, var(--_loomi-text-muted-default));
        cursor: pointer;
        padding: 0;
      }
      .toggle:hover {
        background: var(--loomi-surface-hover, var(--_loomi-surface-hover-default));
        color: var(--loomi-text, var(--_loomi-text-default));
      }
      .toggle:focus-visible {
        outline: 2px solid var(--loomi-focus-ring-color, var(--_loomi-focus-ring-color-default, var(--loomi-primary-400, var(--_loomi-primary-400-default, #60a5fa))));
        outline-offset: 2px;
      }
      .toggle svg {
        width: 1.1rem;
        height: 1.1rem;
      }
      nav {
        display: flex;
        flex: 1 1 auto;
        min-height: 0;
        flex-direction: column;
        gap: 0.25rem;
        overflow: hidden auto;
      }
      :host([divided]) nav {
        gap: 0;
      }
      :host([divided]) ::slotted(loomi-side-nav-item:not(:last-child)) {
        border-bottom: 1px solid var(--loomi-surface-border-subtle, var(--_loomi-surface-border-subtle-default, var(--loomi-surface-border, var(--_loomi-surface-border-default))));
        padding-bottom: 0.25rem;
        margin-bottom: 0.25rem;
      }
    `,
  ];

  @property({ reflect: true }) state: LoomiSideNavState = "expanded";
  @property({ attribute: "collapse-mode" }) collapseMode: LoomiSideNavCollapseMode = "icons";
  @property() label = "Navigation";
  @property({ type: Boolean, reflect: true, converter: booleanAttribute }) collapsible = false;
  @property({ type: Boolean, reflect: true, converter: booleanAttribute }) divided = false;
  /** Item icon size: `small` | `regular` | `medium` | `big`. */
  @property({ attribute: "icon-size", reflect: true }) iconSize: LoomiSize = "regular";

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (changed.has("state") || changed.has("iconSize")) {
      this.syncItemState();
    }
  }

  expand(): void {
    this.state = "expanded";
  }

  collapse(): void {
    this.state = this.collapseMode;
  }

  hideNav(): void {
    this.state = "hidden";
  }

  showIcons(): void {
    this.state = "icons";
  }

  toggle(): void {
    this.state = this.state === "expanded" ? this.collapseMode : "expanded";
  }

  private syncItemState = (): void => {
    const iconSize = ICON_SIZES[resolveLoomiSize(this.iconSize, SIDE_NAV_ICON_SIZES)];
    for (const item of this.querySelectorAll<LoomiSideNavItem>("loomi-side-nav-item")) {
      item.compact = this.state !== "expanded";
      item.style.setProperty("--loomi-side-nav-item-icon-size", iconSize);
    }
  };

  private renderToggleIcon(): TemplateResult {
    const icon = this.state === "expanded" ? "chevron-double-left" : "chevron-double-right";
    return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
      ${loomiIcon(icon)}
    </svg>`;
  }

  override render(): TemplateResult {
    return html`
      <aside class="panel" aria-label=${this.label}>
        <div class="header">
          <span class="title">${this.label}</span>
          ${
            this.collapsible
              ? html`<button
                class="toggle"
                type="button"
                aria-label=${this.state === "expanded" ? "Collapse navigation" : "Expand navigation"}
                aria-expanded=${this.state === "expanded" ? "true" : "false"}
                @click=${this.toggle}
              >
                ${this.renderToggleIcon()}
              </button>`
              : nothing
          }
        </div>
        <nav><slot @slotchange=${this.syncItemState}></slot></nav>
      </aside>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-side-nav": LoomiSideNav;
    "loomi-side-nav-item": LoomiSideNavItem;
  }
}
