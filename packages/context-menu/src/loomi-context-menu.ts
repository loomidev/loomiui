import { html, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import {
  LoomiElement,
  loomiStyles,
  nextMenuFocusIndex,
  onClickOutside,
  onExitAnimationEnd,
  positionFloatingSubmenu,
  supportsPopover,
  type LoomiSubmenuSide,
  booleanAttribute,
} from "@loomidev/core";
import { hasLoomiIcon, loomiIcon } from "@loomidev/icons";
import { componentStyles } from "./generated/styles.css.js";

const CHEVRON_RIGHT = svg`<path d="m9 18 6-6-6-6" />`;

export type LoomiContextMenuPlacement = "auto" | "left" | "right";

/**
 * `<loomi-context-menu-item>` — a single right-click menu line. Put links/handlers
 * inside, or set `icon`.
 *
 * @slot - Item content.
 * @slot submenu - Nested `<loomi-context-menu-item>` children.
 * @csspart submenu - The floating submenu panel; `data-side` is the side it opened on.
 * @cssprop --loomi-option-hover-bg - Background of the highlighted row. Default `--loomi-surface-hover-primary`.
 * @cssprop --loomi-option-hover-fg - Text colour of the highlighted row. Default `--loomi-text-on-primary`.
 */
@customElement("loomi-context-menu-item")
export class LoomiContextMenuItem extends LoomiElement {
  static override styles = loomiStyles(componentStyles);

  @property() icon = "";
  @property() shortcut = "";
  @property({ converter: booleanAttribute, attribute: "icon-right" }) iconRight = false;
  @property({ converter: booleanAttribute }) header = false;
  @property({ converter: booleanAttribute }) divider = false;
  @property({ converter: booleanAttribute }) hover = true;

  @state() private hasSubmenuItems = false;
  @state() private menuIconRight = false;
  @state() private submenuOpen = false;
  @state() private submenuClosing = false;
  @state() private submenuSide: LoomiSubmenuSide = "right";

  private submenuCloseTimer = 0;
  private submenuFrame = 0;
  private cleanupSubmenu?: () => void;
  private cancelSubmenuExit?: () => void;

  @query(".loomi-item") private itemEl?: HTMLElement;
  @query(".loomi-submenu") private submenuEl?: HTMLElement;

  get hasSubmenu(): boolean {
    return this.hasSubmenuItems;
  }

  get selectable(): boolean {
    return !this.header && !this.divider;
  }

  /** Which side this item's submenu opened on — nested submenus follow it. */
  get resolvedSubmenuSide(): LoomiSubmenuSide {
    return this.submenuSide;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.teardownSubmenu();
  }

  setMenuIconRight(value: boolean): void {
    this.menuIconRight = value;
  }

  focusItem(): void {
    this.renderRoot.querySelector<HTMLElement>(".loomi-item")?.focus();
  }

  private onSubmenuSlotChange = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    this.hasSubmenuItems = slot.assignedElements({ flatten: true }).length > 0;
  };

  private onItemClick(): void {
    if (!this.hasSubmenuItems) return;
    if (this.submenuOpen) this.closeSubmenu();
    else void this.openSubmenu();
  }

  /** True while this item's submenu panel is showing. */
  get isSubmenuOpen(): boolean {
    return this.submenuOpen;
  }

  /** Opens the submenu, if this item has one. Used by the parent menu's ArrowRight. */
  openSubmenuFromKeyboard(): void {
    if (!this.hasSubmenuItems || this.submenuOpen) return;
    void this.openSubmenu();
  }

  // ---------------------------------------------------------------- submenu

  /**
   * Opening is JS rather than a `:host(:hover)` rule because the panel has to be measured
   * and placed once it's visible — and promoted to the top layer, which is what keeps it
   * clear of a `scrollable` menu's own `overflow`.
   */
  private async openSubmenu(): Promise<void> {
    if (!this.hasSubmenuItems) return;
    clearTimeout(this.submenuCloseTimer);
    // Re-hovered mid-close: drop the pending exit rather than letting it hide the panel.
    this.cancelSubmenuExit?.();
    this.cancelSubmenuExit = undefined;
    this.submenuClosing = false;
    if (this.submenuOpen) {
      this.positionSubmenu();
      return;
    }
    this.submenuOpen = true;
    this.cleanupSubmenu = this.observeSubmenu();

    await this.updateComplete;
    const panel = this.submenuEl;
    if (!panel || !this.submenuOpen) return;
    if (supportsPopover(panel) && !panel.matches(":popover-open")) {
      try {
        panel.showPopover();
      } catch {
        // Already open, or detached mid-flight — either way, nothing to do.
      }
    }
    this.positionSubmenu();
  }

  /** Close this item's submenu. The parent menu calls this when it closes. */
  closeSubmenu(): void {
    if (!this.submenuOpen) return;
    this.submenuOpen = false;
    clearTimeout(this.submenuCloseTimer);
    cancelAnimationFrame(this.submenuFrame);
    this.cleanupSubmenu?.();
    this.cleanupSubmenu = undefined;

    const panel = this.submenuEl;
    if (!panel) {
      this.hideSubmenuPanel();
      return;
    }
    this.submenuClosing = true;
    void this.updateComplete.then(() => {
      if (!this.submenuClosing) return;
      this.cancelSubmenuExit = onExitAnimationEnd(panel, () => {
        this.cancelSubmenuExit = undefined;
        this.submenuClosing = false;
        this.hideSubmenuPanel();
      });
    });
  }

  private hideSubmenuPanel(): void {
    const panel = this.submenuEl;
    if (panel && supportsPopover(panel) && panel.matches(":popover-open")) {
      try {
        panel.hidePopover();
      } catch {
        // Already hidden — nothing to do.
      }
    }
  }

  private teardownSubmenu(): void {
    clearTimeout(this.submenuCloseTimer);
    cancelAnimationFrame(this.submenuFrame);
    this.cleanupSubmenu?.();
    this.cleanupSubmenu = undefined;
    this.cancelSubmenuExit?.();
    this.cancelSubmenuExit = undefined;
    this.submenuClosing = false;
    this.hideSubmenuPanel();
  }

  /**
   * Crossing the gap between a row and its submenu leaves both boxes for an instant. The
   * grace period is what keeps that from closing the menu under the pointer — the reason
   * the old CSS-only `:host(:hover)` version was fiddly to use.
   */
  private scheduleSubmenuClose(): void {
    clearTimeout(this.submenuCloseTimer);
    this.submenuCloseTimer = window.setTimeout(() => this.closeSubmenu(), 150);
  }

  private observeSubmenu(): () => void {
    const reposition = (): void => {
      cancelAnimationFrame(this.submenuFrame);
      this.submenuFrame = requestAnimationFrame(() => this.positionSubmenu());
    };
    window.addEventListener("resize", reposition);
    // Capture phase so scrolling the menu body itself repositions the submenu, which is in
    // the top layer and won't move with it.
    window.addEventListener("scroll", reposition, true);
    return () => {
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }

  private positionSubmenu(): void {
    const panel = this.submenuEl;
    const row = this.itemEl;
    if (!panel || !row || !this.submenuOpen) return;
    const parent = this.parentElement;
    this.submenuSide = positionFloatingSubmenu(row, panel, {
      prefer: parent instanceof LoomiContextMenuItem ? parent.resolvedSubmenuSide : undefined,
    });
  }

  private onItemPointerEnter = (): void => {
    void this.openSubmenu();
  };

  private onItemFocusIn = (): void => {
    void this.openSubmenu();
  };

  private onItemFocusOut = (event: FocusEvent): void => {
    // Focus moving into a submenu item retargets to that item's host, which is a child of
    // this one — that isn't leaving.
    const next = event.relatedTarget as Node | null;
    if (next && this.contains(next)) return;
    this.scheduleSubmenuClose();
  };

  override render(): TemplateResult {
    if (this.divider) return html`<div class="loomi-divider"></div>`;
    const iconRight = this.iconRight || this.menuIconRight;
    const hasIcon = !!this.icon && hasLoomiIcon(this.icon);
    const cls = `loomi-item ${iconRight ? "right" : ""} ${this.hasSubmenuItems ? "has-submenu" : ""} ${
      this.header ? "header" : this.hover ? "hoverable" : ""
    }`;
    return html`<div
        class=${cls}
        role=${this.header ? "presentation" : "menuitem"}
        tabindex=${this.header ? nothing : "-1"}
        aria-haspopup=${this.hasSubmenuItems ? "menu" : nothing}
        aria-expanded=${this.hasSubmenuItems ? (this.submenuOpen ? "true" : "false") : nothing}
        @click=${this.onItemClick}
        @mouseenter=${this.hasSubmenuItems ? this.onItemPointerEnter : nothing}
        @mouseleave=${this.hasSubmenuItems ? () => this.scheduleSubmenuClose() : nothing}
        @focusin=${this.hasSubmenuItems ? this.onItemFocusIn : nothing}
        @focusout=${this.hasSubmenuItems ? this.onItemFocusOut : nothing}
      >
      ${hasIcon ? html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">${loomiIcon(this.icon)}</svg>` : nothing}
      <span class="loomi-label"><slot></slot></span>
      ${this.shortcut ? html`<kbd class="loomi-shortcut">${this.shortcut}</kbd>` : nothing}
      ${
        this.hasSubmenuItems
          ? html`<svg class="loomi-submenu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            ${CHEVRON_RIGHT}
          </svg>`
          : nothing
      }
    </div>
    <div
      class="loomi-submenu ${this.submenuOpen || this.submenuClosing ? "open" : ""} ${
        this.submenuClosing ? "closing" : ""
      }"
      part="submenu"
      popover="manual"
      role="menu"
      data-side=${this.submenuSide}
      @mouseenter=${this.hasSubmenuItems ? () => clearTimeout(this.submenuCloseTimer) : nothing}
      @mouseleave=${this.hasSubmenuItems ? () => this.scheduleSubmenuClose() : nothing}
    >
      <slot name="submenu" @slotchange=${this.onSubmenuSlotChange}></slot>
    </div>`;
  }
}

/**
 * `<loomi-context-menu>` — a right-click action menu for target content.
 *
 * @slot target - The region that opens the menu on contextmenu, ContextMenu, or Shift+F10.
 * @slot - `<loomi-context-menu-item>` children.
 * @cssprop --loomi-context-menu-focus-ring - Colour of the focus ring around a focused menu item.
 * @cssprop --loomi-context-menu-target-radius - Corner radius of the focus outline around the target area.
 * @cssprop --loomi-context-menu-z-index - Default: `var(--loomi-dropmenu-z-index, 1000)`.
 */
@customElement("loomi-context-menu")
export class LoomiContextMenu extends LoomiElement {
  static override styles = loomiStyles(componentStyles);

  @property({ converter: booleanAttribute, reflect: true }) disabled = false;
  @property({ converter: booleanAttribute, reflect: true }) divided = false;
  @property() placement: LoomiContextMenuPlacement = "auto";
  @property({ converter: booleanAttribute }) scrollable = false;
  @property({ type: Number }) height = 200;
  @property({ converter: booleanAttribute, attribute: "hide-after-click" }) hideAfterClick = true;
  @property({ converter: booleanAttribute, attribute: "icon-right" }) iconRight = false;
  /**
   * Accessible name for the trigger. The target is a `role="button"`, so it needs a name;
   * slotted text normally supplies one, but a target that is iconic — or empty until a
   * right-click sets a subject, as in `<loomi-calendar>` — has to say it explicitly.
   */
  @property() label = "";

  @state() private open = false;
  @state() private resolvedPlacement: "left" | "right" = "left";
  @state() private focusedIndex = -1;
  @state() private menuX = 0;
  @state() private menuY = 0;
  private anchorX = 0;
  private anchorY = 0;
  private cleanupOutside?: () => void;
  private cleanupListeners?: () => void;
  private placementFrame = 0;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.cleanupOutside?.();
    this.cleanupListeners?.();
    cancelAnimationFrame(this.placementFrame);
  }

  showAt(clientX: number, clientY: number): void {
    if (this.disabled) return;
    this.anchorX = clientX;
    this.anchorY = clientY;
    this.open = true;
    this.focusedIndex = -1;
    this.cleanupOutside?.();
    this.cleanupListeners?.();
    this.cleanupOutside = onClickOutside(this, () => this.hide());
    this.cleanupListeners = this.observePlacement();
    this.schedulePlacement();
  }

  hide(): void {
    // Submenus are in the top layer in their own right, so hiding the menu that holds them
    // isn't enough — each one has to be told to close.
    for (const item of this.querySelectorAll("loomi-context-menu-item")) item.closeSubmenu();
    this.open = false;
    this.focusedIndex = -1;
    this.cleanupOutside?.();
    this.cleanupOutside = undefined;
    this.cleanupListeners?.();
    this.cleanupListeners = undefined;
    cancelAnimationFrame(this.placementFrame);
  }

  private observePlacement(): () => void {
    // A right-click elsewhere closing this menu is `onClickOutside`'s job — it watches
    // `contextmenu` as well as `click`, so there's nothing to duplicate here.
    const reposition = (): void => this.schedulePlacement();
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }

  private schedulePlacement(): void {
    cancelAnimationFrame(this.placementFrame);
    this.placementFrame = requestAnimationFrame(() => {
      void this.updateComplete.then(() => this.resolvePlacement());
    });
  }

  private resolvePlacement(): void {
    if (!this.open) return;
    const menu = this.renderRoot.querySelector<HTMLElement>(".loomi-menu");
    if (!menu) return;

    const menuRect = menu.getBoundingClientRect();
    const menuWidth = menuRect.width || 216;
    const menuHeight = menuRect.height || 160;
    const margin = 8;
    const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
    const viewportHeight = document.documentElement.clientHeight || window.innerHeight;
    const leftFits = this.anchorX + menuWidth <= viewportWidth - margin;
    const rightFits = this.anchorX - menuWidth >= margin;

    if (this.placement !== "auto") {
      this.resolvedPlacement = this.placement;
    } else if (leftFits && !rightFits) {
      this.resolvedPlacement = "left";
    } else if (rightFits && !leftFits) {
      this.resolvedPlacement = "right";
    } else if (rightFits && this.anchorX > viewportWidth / 2) {
      this.resolvedPlacement = "right";
    } else {
      this.resolvedPlacement = "left";
    }

    const desiredX = this.resolvedPlacement === "right" ? this.anchorX - menuWidth : this.anchorX;
    const maxX = Math.max(margin, viewportWidth - margin - menuWidth);
    const maxY = Math.max(margin, viewportHeight - margin - menuHeight);
    this.menuX = Math.min(Math.max(margin, desiredX), maxX);
    this.menuY = Math.min(Math.max(margin, this.anchorY), maxY);
  }

  private getTopLevelItems(): LoomiContextMenuItem[] {
    return Array.from(this.children).filter(
      (child): child is LoomiContextMenuItem =>
        child instanceof LoomiContextMenuItem && child.selectable,
    );
  }

  private focusItemAt(index: number): void {
    const items = this.getTopLevelItems();
    if (!items.length) return;
    const nextIndex = (index + items.length) % items.length;
    this.focusedIndex = nextIndex;
    items[nextIndex].focusItem();
  }

  private applyItemDefaults(): void {
    for (const item of this.querySelectorAll("loomi-context-menu-item")) {
      item.setMenuIconRight(this.iconRight);
    }
  }

  private onSlotChange(): void {
    this.applyItemDefaults();
  }

  private onTargetContextMenu = (event: MouseEvent): void => {
    if (this.disabled) return;
    event.preventDefault();
    this.showAt(event.clientX, event.clientY);
  };

  private onTargetKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled) return;
    if (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return;
    event.preventDefault();
    const target = this.renderRoot.querySelector<HTMLElement>(".loomi-target");
    const rect = target?.getBoundingClientRect();
    this.showAt(
      rect ? rect.left + Math.min(rect.width / 2, 24) : 0,
      rect ? rect.top + Math.min(rect.height, 32) : 0,
    );
    void this.updateComplete.then(() => this.focusItemAt(0));
  };

  private onItemsClick = (event: Event): void => {
    const item = event
      .composedPath()
      .find((target): target is LoomiContextMenuItem => target instanceof LoomiContextMenuItem);
    if (item && item.selectable && !item.hasSubmenu && this.hideAfterClick) this.hide();
  };

  private onMenuKeyDown = (event: KeyboardEvent): void => {
    if (!this.open) return;
    const items = this.getTopLevelItems();
    if (!items.length) return;

    if (event.key === "Escape") {
      event.preventDefault();
      this.hide();
      this.renderRoot.querySelector<HTMLElement>(".loomi-target")?.focus();
      return;
    }

    // APG menu pattern: ArrowRight opens the focused item's submenu, ArrowLeft closes it
    // again. Without these a submenu is reachable by pointer only.
    const focused = this.focusedIndex >= 0 ? items[this.focusedIndex] : undefined;
    if (event.key === "ArrowRight" && focused?.hasSubmenu) {
      event.preventDefault();
      focused.openSubmenuFromKeyboard();
      return;
    }
    if (event.key === "ArrowLeft" && focused?.isSubmenuOpen) {
      event.preventDefault();
      focused.closeSubmenu();
      return;
    }

    const target = nextMenuFocusIndex(event, this.focusedIndex, items.length);
    if (target !== undefined) {
      event.preventDefault();
      this.focusItemAt(target);
    } else if ((event.key === "Enter" || event.key === " ") && this.focusedIndex >= 0) {
      event.preventDefault();
      items[this.focusedIndex].click();
    }
  };

  override updated(changedProperties: PropertyValues<this>): void {
    if (changedProperties.has("iconRight")) this.applyItemDefaults();
    if (changedProperties.has("disabled") && this.disabled) this.hide();
  }

  override render(): TemplateResult {
    return html`<span
      class="loomi-target"
      role="button"
      aria-label=${this.label || nothing}
      tabindex=${this.disabled ? nothing : "0"}
      aria-haspopup="menu"
      aria-expanded=${this.open ? "true" : "false"}
      @contextmenu=${this.onTargetContextMenu}
      @keydown=${this.onTargetKeyDown}
    >
      <slot name="target"></slot>
    </span>
    ${
      this.open
        ? html`<div
          class="loomi-menu ${this.resolvedPlacement} ${this.scrollable ? "scrollable" : ""}"
          style=${`--loomi-context-menu-x:${this.menuX}px;--loomi-context-menu-y:${this.menuY}px;${
            this.scrollable ? `--loomi-menu-height:${this.height}px` : ""
          }`}
          role="menu"
          @click=${this.onItemsClick}
          @keydown=${this.onMenuKeyDown}
        >
          <slot @slotchange=${this.onSlotChange}></slot>
        </div>`
        : nothing
    }`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-context-menu": LoomiContextMenu;
    "loomi-context-menu-item": LoomiContextMenuItem;
  }
}
