import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import {
  LoomiElement,
  motionStyles,
  themeStyles,
  resolveLoomiSize,
  type LoomiSize,
  type LoomiSizeSupport,
  booleanAttribute,
  belowBreakpoint,
  belowBreakpointStyle,
  elevationStyles,
  loomiDefaultText,
  loomiT,
  LoomiNavDrawer,
  navDrawerStyles,
} from "@loomidev/core";
import { hasLoomiIcon, loomiIcon, provideLoomiIcons } from "@loomidev/icons";
import chevronDoubleLeftIcon from "@loomidev/icons/heroicons/outline/chevron-double-left.js";
import chevronDoubleRightIcon from "@loomidev/icons/heroicons/outline/chevron-double-right.js";
import bars3Icon from "@loomidev/icons/heroicons/outline/bars-3.js";
import xMarkIcon from "@loomidev/icons/heroicons/outline/x-mark.js";

// This component's own icons ship inline so they render on first paint; any other
// `icon` name loads on demand.
provideLoomiIcons({
  "chevron-double-left": chevronDoubleLeftIcon,
  "chevron-double-right": chevronDoubleRightIcon,
  "bars-3": bars3Icon,
  "x-mark": xMarkIcon,
});

export type LoomiSideNavState = "expanded" | "icons" | "hidden";
export type LoomiSideNavCollapseMode = "icons" | "hidden";
export type LoomiSideNavMobile = "" | "drawer";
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
 * @slot badge - A count or tag at the end of the item. Falls back to the `badge` attribute.
 * @csspart badge - The badge pill drawn for the `badge` attribute.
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
        min-height: var(--loomi-side-nav-item-height, 2.5rem);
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
        text-align: start;
        text-decoration: none;
        position: relative;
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
        background: var(--_loomi-dark-selected, var(--loomi-primary-50, var(--_loomi-primary-50-default, #eff6ff)));
        color: var(--_loomi-dark-text-primary, var(--loomi-primary-700, var(--_loomi-primary-700-default, #174ea6)));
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
      .badge {
        box-sizing: border-box;
        min-width: 1.25rem;
        border-radius: var(--loomi-pill-radius, var(--_loomi-pill-radius-default, 9999px));
        background: var(--loomi-primary-600, var(--_loomi-primary-600-default));
        color: var(--loomi-text-on-primary, var(--_loomi-text-on-primary-default));
        font-size: 0.6875rem;
        font-weight: 600;
        line-height: 1.25rem;
        padding: 0 0.375rem;
        text-align: center;
      }
      .end {
        flex: none;
        margin-inline-start: auto;
      }
      :host([compact]) .label {
        display: none;
      }
      /* The rail has no room for a count, so it becomes a dot on the icon. */
      :host([compact]) .end {
        position: absolute;
        top: 0.375rem;
        inset-inline-end: 0.5rem;
      }
      :host([compact]) .badge {
        display: block;
        width: 0.5rem;
        min-width: 0;
        height: 0.5rem;
        overflow: hidden;
        padding: 0;
        text-indent: 100%;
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
  /** Short count or tag shown at the end of the item, e.g. `12` or `New`. */
  @property() badge = "";
  @property({ converter: booleanAttribute, reflect: true }) active = false;
  @property({ converter: booleanAttribute, reflect: true }) compact = false;

  private renderIcon(): TemplateResult | typeof nothing {
    if (!this.icon) return nothing;
    if (!hasLoomiIcon(this.icon)) return nothing;
    return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">${loomiIcon(this.icon)}</svg>`;
  }

  override render(): TemplateResult {
    const content = html`${this.renderIcon()}<span class="label"><slot>${this.label}</slot></span><span class="end"><slot name="badge">${this.badge ? html`<span class="badge" part="badge">${this.badge}</span>` : nothing}</slot></span>`;
    // An aria-label replaces the content, so it has to carry the badge as well.
    const name = this.compact ? [this.label, this.badge].filter(Boolean).join(", ") : nothing;
    return this.href
      ? html`<a class="item" href=${this.href} aria-label=${name} title=${this.compact ? this.label : nothing} aria-current=${this.active ? "page" : nothing}>${content}</a>`
      : html`<button class="item" type="button" aria-label=${name} title=${this.compact ? this.label : nothing} aria-current=${this.active ? "page" : nothing}>${content}</button>`;
  }
}

/**
 * `<loomi-side-nav-group>` — a labelled section of a `<loomi-side-nav>`.
 *
 * @slot - `<loomi-side-nav-item>` elements.
 * @csspart label - The section heading.
 */
@customElement("loomi-side-nav-group")
export class LoomiSideNavGroup extends LoomiElement {
  static override styles = [
    themeStyles,
    css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      :host(:not(:first-child)) {
        margin-top: 0.75rem;
      }
      .group {
        display: flex;
        flex-direction: column;
        gap: var(--loomi-side-nav-gap, 0.25rem);
      }
      .label {
        overflow: hidden;
        padding: 0.25rem 0.75rem;
        color: var(--loomi-text-muted, var(--_loomi-text-muted-default));
        font-size: 0.75rem;
        font-weight: 600;
        line-height: 1.25;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      /* In the icon rail a rule stands in for the heading. */
      :host([compact]:not(:first-child)) .group {
        border-top: 1px solid var(--loomi-surface-border, var(--_loomi-surface-border-default));
        padding-top: 0.75rem;
      }
      :host([compact]) .label {
        display: none;
      }
    `,
  ];

  @property() label = "";
  /** Set by the parent `<loomi-side-nav>` while it shows icons only. */
  @property({ converter: booleanAttribute, reflect: true }) compact = false;

  private onSlotChange = (): void => {
    // Items added to a group don't change the nav's own slot, so pass it on.
    this.closest<LoomiSideNav>("loomi-side-nav")?.syncItems?.();
  };

  override render(): TemplateResult {
    return html`
      <div class="group" role="group" aria-label=${this.label || nothing}>
        ${this.label ? html`<div class="label" part="label" aria-hidden="true">${this.label}</div>` : nothing}
        <slot @slotchange=${this.onSlotChange}></slot>
      </div>
    `;
  }
}

/**
 * `<loomi-side-nav>` — vertical navigation for app sidebars.
 *
 * @slot - `<loomi-side-nav-item>` and `<loomi-side-nav-group>` elements.
 * @slot header - Logo or brand, in place of the visible label. Hidden in the icon rail.
 * @slot footer - Pinned below the items, e.g. a plan or account summary.
 * @fires loomi-open - The mobile drawer opened.
 * @fires loomi-close - The mobile drawer is closing.
 * @csspart panel - The sidebar surface.
 * @csspart header - The row holding the brand or label and the collapse control.
 * @csspart footer - The area around the footer slot.
 * @csspart open-button - The menu button shown on small screens with `mobile="drawer"`.
 * @cssprop --loomi-nav-drawer-width - Width of the mobile drawer.
 * @cssprop --loomi-side-nav-gap - Space between items. Defaults to `0.25rem`.
 * @cssprop --loomi-side-nav-icon-width - Width of the collapsed (icon-only) sidebar.
 * @cssprop --loomi-side-nav-item-height - Minimum height of each item. Defaults to `2.5rem`.
 * @cssprop --loomi-side-nav-item-icon-size - Width and height of each item's icon.
 * @cssprop --loomi-side-nav-width - Width of the expanded sidebar.
 */
@customElement("loomi-side-nav")
export class LoomiSideNav extends LoomiElement {
  /** Size names this component supports, from the canonical `LoomiSize` scale. */
  static readonly supportedSizes = { iconSize: SIDE_NAV_ICON_SIZES } satisfies LoomiSizeSupport;

  static override styles = [
    themeStyles,
    motionStyles,
    elevationStyles,
    navDrawerStyles,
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
        border-inline-end: 1px solid var(--loomi-surface-border, var(--_loomi-surface-border-default));
        background: var(--loomi-surface, var(--_loomi-surface-default));
        color: var(--loomi-text, var(--_loomi-text-default));
        padding: 0.75rem;
        transition: width var(--loomi-motion-duration) var(--loomi-motion-ease);
      }
      :host([state="icons"]) .rail {
        width: var(--loomi-side-nav-icon-width, 4rem);
        padding-inline: 0.5rem;
      }
      .shell {
        height: 100%;
      }
      .header:not([hidden]) {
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
      .brand {
        display: flex;
        min-width: 0;
        flex: 1 1 auto;
        align-items: center;
      }
      :host([state="icons"]) .rail .brand {
        display: none;
      }
      :host([state="icons"]) .rail .header {
        justify-content: center;
      }
      .footer {
        flex: none;
        overflow: hidden;
      }
      :host(.loomi-narrow) {
        --loomi-side-nav-current-width: auto;
        height: auto;
        opacity: 1;
        overflow: visible;
        pointer-events: auto;
        transform: none;
      }
      .narrow .rail {
        display: none;
      }
      .loomi-nav-drawer .panel {
        width: 100%;
        height: auto;
        min-height: 100%;
        border: 0;
      }
      .toggle,
      .open-button {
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
      .toggle:hover,
      .open-button:hover {
        background: var(--loomi-surface-hover, var(--_loomi-surface-hover-default));
        color: var(--loomi-text, var(--_loomi-text-default));
      }
      .toggle:focus-visible,
      .open-button:focus-visible {
        outline: 2px solid var(--loomi-focus-ring-color, var(--_loomi-focus-ring-color-default, var(--loomi-primary-400, var(--_loomi-primary-400-default, #60a5fa))));
        outline-offset: 2px;
      }
      .toggle svg,
      .open-button svg {
        width: 1.1rem;
        height: 1.1rem;
      }
      .open-button {
        display: none;
      }
      .narrow .open-button {
        display: inline-flex;
      }
      nav {
        display: flex;
        flex: 1 1 auto;
        min-height: 0;
        flex-direction: column;
        gap: var(--loomi-side-nav-gap, 0.25rem);
        overflow: hidden auto;
      }
      :host([divided]) nav {
        gap: 0;
      }
      :host([divided]) ::slotted(loomi-side-nav-item:not(:last-child)) {
        border-bottom: 1px solid var(--loomi-surface-border-subtle, var(--_loomi-surface-border-subtle-default, var(--loomi-surface-border, var(--_loomi-surface-border-default))));
        padding-bottom: var(--loomi-side-nav-gap, 0.25rem);
        margin-bottom: var(--loomi-side-nav-gap, 0.25rem);
      }
    `,
  ];

  @property({ reflect: true }) state: LoomiSideNavState = "expanded";
  @property({ attribute: "collapse-mode" }) collapseMode: LoomiSideNavCollapseMode = "icons";
  /** Names the navigation for assistive technology, and heads it unless `label-visible="false"`. */
  @property() label = "Navigation";
  /** Whether `label` is also shown as a heading. */
  @property({ attribute: "label-visible", converter: booleanAttribute }) labelVisible = true;
  /** `drawer` swaps the sidebar for a menu button and an off-canvas drawer on small screens. */
  @property() mobile: LoomiSideNavMobile = "";
  /** Screen width below which `mobile` applies, e.g. `768px` or `48rem`. */
  @property({ attribute: "mobile-below" }) mobileBelow = "768px";
  @property() locale = "";
  @property({ type: Boolean, reflect: true, converter: booleanAttribute }) collapsible = false;
  @property({ type: Boolean, reflect: true, converter: booleanAttribute }) divided = false;
  /** Item icon size: `small` | `regular` | `medium` | `big`. */
  @property({ attribute: "icon-size", reflect: true }) iconSize: LoomiSize = "regular";

  @state() private hasHeader = true;
  private readonly drawer = new LoomiNavDrawer(this, () =>
    this.mobile === "drawer" ? belowBreakpoint(this.mobileBelow) : "",
  );

  protected override firstUpdated(changed: PropertyValues<this>): void {
    super.firstUpdated(changed);
    // An empty slot fires no slotchange.
    this.hasHeader = this.querySelector(':scope > [slot="header"]') !== null;
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.classList.toggle("loomi-narrow", this.drawer.narrow);
    this.syncItems();
  }

  /** Opens the drawer of a `mobile="drawer"` side-nav. Does nothing on wider screens. */
  openDrawer(): void {
    if (this.drawer.narrow) this.drawer.show();
  }

  /** Closes the mobile drawer. */
  closeDrawer(): void {
    this.drawer.close();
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

  /** Passes the rail state and icon size on to the items. Runs by itself when items change. */
  syncItems = (): void => {
    const iconSize = ICON_SIZES[resolveLoomiSize(this.iconSize, SIDE_NAV_ICON_SIZES)];
    const compact = this.state !== "expanded" && !this.drawer.narrow;
    for (const item of this.querySelectorAll<LoomiSideNavItem>("loomi-side-nav-item")) {
      item.compact = compact;
      item.style.setProperty("--loomi-side-nav-item-icon-size", iconSize);
    }
    for (const group of this.querySelectorAll<LoomiSideNavGroup>("loomi-side-nav-group")) {
      group.compact = compact;
    }
  };

  private renderIcon(name: string): TemplateResult {
    return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
      ${loomiIcon(name)}
    </svg>`;
  }

  private onHeaderSlotChange = (event: Event): void => {
    this.hasHeader = (event.target as HTMLSlotElement).assignedNodes().length > 0;
  };

  private renderPanel(label: string, inDrawer: boolean): TemplateResult {
    const control = inDrawer
      ? html`<button
          class="toggle"
          type="button"
          aria-label=${loomiT("common.close", {}, this.locale)}
          @click=${() => this.drawer.close()}
        >
          ${this.renderIcon("x-mark")}
        </button>`
      : this.collapsible
        ? html`<button
            class="toggle"
            type="button"
            aria-label=${loomiT(this.state === "expanded" ? "sideNav.collapse" : "sideNav.expand", {}, this.locale)}
            aria-expanded=${this.state === "expanded" ? "true" : "false"}
            @click=${this.toggle}
          >
            ${this.renderIcon(this.state === "expanded" ? "chevron-double-left" : "chevron-double-right")}
          </button>`
        : nothing;
    const showHeader = this.hasHeader || this.labelVisible || control !== nothing;
    return html`
      <div class="panel ${inDrawer ? "" : "rail"}" part="panel">
        <div class="header" part="header" ?hidden=${!showHeader}>
          <div class="brand">
            <slot name="header" @slotchange=${this.onHeaderSlotChange}
              >${this.labelVisible ? html`<span class="title">${label}</span>` : nothing}</slot
            >
          </div>
          ${control}
        </div>
        <nav aria-label=${label}><slot @slotchange=${this.syncItems}></slot></nav>
        <div class="footer" part="footer"><slot name="footer"></slot></div>
      </div>
    `;
  }

  override render(): TemplateResult {
    const label = loomiDefaultText(this.label, "Navigation", "sideNav.label", this.locale);
    if (this.mobile !== "drawer") return this.renderPanel(label, false);

    const { open, closing, narrow } = this.drawer;
    return html`
      ${belowBreakpointStyle(
        this.mobileBelow,
        ":host{width:auto;height:auto;overflow:visible;opacity:1;transform:none;pointer-events:auto}.rail{display:none}.open-button{display:inline-flex}",
      )}
      <div class="shell${narrow ? " narrow" : ""}">
        <button
          class="open-button"
          part="open-button"
          type="button"
          aria-label=${loomiT("sideNav.open", {}, this.locale)}
          aria-haspopup="dialog"
          aria-expanded=${open ? "true" : "false"}
          @click=${() => this.drawer.show()}
        >
          ${this.renderIcon("bars-3")}
        </button>
        ${
          open
            ? html`<dialog
              class="loomi-nav-drawer${closing ? " closing" : ""}"
              aria-label=${label}
              @cancel=${this.drawer.onCancel}
              @close=${this.drawer.onNativeClose}
              @click=${this.drawer.onClick}
            >
              ${this.renderPanel(label, true)}
            </dialog>`
            : this.renderPanel(label, false)
        }
      </div>
    `;
  }
}

/** Event map for `<loomi-side-nav>`. Both are plain `Event`s with no detail. */
export interface LoomiSideNavEventMap {
  "loomi-open": Event;
  "loomi-close": Event;
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-side-nav": LoomiSideNav;
    "loomi-side-nav-group": LoomiSideNavGroup;
    "loomi-side-nav-item": LoomiSideNavItem;
  }
}
