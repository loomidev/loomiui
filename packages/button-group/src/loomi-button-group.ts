import { html, nothing, type TemplateResult, type PropertyValues, isServer } from "lit";
import { customElement, property } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import {
  LoomiElement,
  loomiStyles,
  accentVars,
  type LoomiColor,
  resolveLoomiSize,
  type LoomiSize,
  type LoomiSizeSupport,
  LOOMI_CONTROL_SIZES,
  booleanAttribute,
} from "@loomidev/core";
import { hasLoomiIcon, loomiIcon } from "@loomidev/icons";
import type { LoomiTooltipPlacement } from "@loomidev/tooltip";
import "@loomidev/tooltip/loomi-tooltip.js";
import { componentStyles } from "./generated/styles.css.js";

export type LoomiButtonGroupRadius = "none" | "small" | "medium" | "full";

/**
 * Size CSS vars aligned with `<loomi-button>` control tokens.
 *
 * `--loomi-bg-preset-pad-x` (not `--loomi-bg-pad-x`) because these are applied as an
 * inline style on the host (see `applyGroupStyleVars`), which always wins over a
 * stylesheet rule regardless of specificity — an `icon-only`/`circle` attribute
 * selector setting `--loomi-bg-pad-x: 0` in styles.css would otherwise never take
 * effect. `.loomi-bg-btn`'s padding falls back to this preset only when that override
 * is absent.
 */
const SIZE_VARS: Record<(typeof LOOMI_CONTROL_SIZES)[number], string> = {
  tiny: "--loomi-bg-height:2rem;--loomi-bg-preset-pad-x:0.625rem;--loomi-bg-font:0.75rem",
  small: "--loomi-bg-height:2.25rem;--loomi-bg-preset-pad-x:0.75rem;--loomi-bg-font:0.875rem",
  regular: "--loomi-bg-height:2.5rem;--loomi-bg-preset-pad-x:1rem;--loomi-bg-font:0.875rem",
  medium: "--loomi-bg-height:2.75rem;--loomi-bg-preset-pad-x:1.25rem;--loomi-bg-font:1rem",
  big: "--loomi-bg-height:3rem;--loomi-bg-preset-pad-x:1.5rem;--loomi-bg-font:1.125rem",
};

/** `--loomi-bg-preset-item-radius`, not `--loomi-bg-item-radius`, for the same reason as above: `circle` overrides it via a stylesheet rule, which inline styles would otherwise beat. */
const RADIUS_VARS: Record<LoomiButtonGroupRadius, string> = {
  none: "--loomi-bg-radius:0;--loomi-bg-preset-item-radius:0",
  small: "--loomi-bg-radius:0.25rem;--loomi-bg-preset-item-radius:0.125rem",
  medium: "--loomi-bg-radius:0.5rem;--loomi-bg-preset-item-radius:0.375rem",
  full: "--loomi-bg-radius:9999px;--loomi-bg-preset-item-radius:9999px",
};

/**
 * `<loomi-button-group-item>` — a single button within a `<loomi-button-group>`.
 *
 * Set `label` for button text, `icon` for a built-in icon name, `icon-right` to place
 * the icon after the label, `icon-only` to visually hide the label, `selected` to mark
 * this item as active, and `disabled` to disable just this item. The `value` attribute
 * is surfaced in the `loomi-button-group-change` event emitted by the parent. Set
 * `tooltip` for a built-in `<loomi-tooltip>` on hover and keyboard focus.
 *
 * @slot - Button label text (used when the `label` attribute is absent).
 * @csspart tooltip - The `<loomi-tooltip>` wrapping the button (only when `tooltip` is set).
 * @fires loomi-bg-click - Bubbles + composed; `detail: { value }`. Handled by the parent.
 */
@customElement("loomi-button-group-item")
export class LoomiButtonGroupItem extends LoomiElement {
  static override styles = loomiStyles(componentStyles);

  /** Button label text. Falls back to slot text if empty. */
  @property() label = "";

  /** Built-in icon name to render (same registry as `<loomi-button>`). */
  @property() icon = "";

  /** Place the icon after the label instead of before it. */
  @property({ converter: booleanAttribute, attribute: "icon-right" }) iconRight = false;

  /** Visually hide the label and render this item as a square icon button. */
  @property({ converter: booleanAttribute, attribute: "icon-only", reflect: true }) iconOnly =
    false;

  /**
   * Render this item as a circle: square icon button with a full radius, overriding
   * the group's `radius` preset. Implies `icon-only`. Intended ONLY for icon items —
   * set `icon` and an `aria-label` for the accessible name.
   */
  @property({ converter: booleanAttribute, reflect: true }) circle = false;

  /** Accessible label for icon-only buttons. Falls back to label, slot text, or value. */
  @property({ attribute: "aria-label" }) accessibilityLabel = "";

  /** Mark this item as the selected / active item. */
  @property({ converter: booleanAttribute, reflect: true }) selected = false;

  /** Disable this individual item. */
  @property({ converter: booleanAttribute, reflect: true }) disabled = false;

  /** Value surfaced in the `loomi-button-group-change` event. Falls back to `label`. */
  @property() value = "";

  /** Tooltip text shown on hover and keyboard focus. Empty = no tooltip. */
  @property() tooltip = "";

  /** Side the tooltip prefers; it flips when there isn't room. */
  @property({ attribute: "tooltip-position" }) tooltipPosition: LoomiTooltipPlacement = "top";

  /**
   * State inherited from the enclosing group. Read from the group's reflected
   * attributes rather than its properties, and via `closest()` rather than
   * `parentElement`, so it agrees with the stylesheet (which hides the label off those
   * same attributes) even when the group hasn't upgraded yet or a wrapper element sits
   * between the two. Otherwise the label could be hidden with no `aria-label` in its
   * place, leaving an unnamed button.
   */
  private get parentGroupState(): { disabled: boolean; iconOnly: boolean; circle: boolean } {
    const group = this.parentElement?.closest("loomi-button-group");
    if (!group) return { disabled: false, iconOnly: false, circle: false };
    return {
      disabled: group.hasAttribute("disabled"),
      iconOnly: group.hasAttribute("icon-only"),
      circle: group.hasAttribute("circle"),
    };
  }

  private get labelText(): string {
    return this.label || this.textContent?.trim() || "";
  }

  private get accessibleText(): string | undefined {
    return this.accessibilityLabel || this.labelText || this.value || undefined;
  }

  private handleClick(): void {
    if (this.disabled || this.parentGroupState.disabled) return;
    this.dispatchEvent(
      new CustomEvent("loomi-bg-click", {
        bubbles: true,
        composed: true,
        detail: { value: this.value },
      }),
    );
  }

  private renderIcon(): TemplateResult | typeof nothing {
    if (!this.icon) return nothing;
    if (!hasLoomiIcon(this.icon)) return nothing;
    return html`<svg
      class="loomi-bg-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      aria-hidden="true"
    >${loomiIcon(this.icon)}</svg>`;
  }

  override render(): TemplateResult {
    const icon = this.renderIcon();
    const leading = !this.iconRight ? icon : nothing;
    const trailing = this.iconRight ? icon : nothing;
    const inheritedState = this.parentGroupState;
    const disabled = this.disabled || inheritedState.disabled;
    const circle = this.circle || inheritedState.circle;
    const iconOnly =
      this.iconOnly || inheritedState.iconOnly || circle || (!this.labelText && Boolean(this.icon));
    const cls = ["loomi-bg-btn", this.selected ? "selected" : ""].filter(Boolean).join(" ");
    const name = iconOnly ? this.accessibleText : this.labelText;
    // The tip lives in <loomi-tooltip>'s own shadow root, out of reach of an IDREF from
    // this button, so text that adds to the button's name is mirrored into a hidden
    // description here. A tooltip that just repeats the name (the usual icon-only case)
    // is left out so it isn't announced twice.
    const describe = !!this.tooltip && this.tooltip !== name;

    const button = html`
      <button
        class=${cls}
        type="button"
        ?disabled=${disabled}
        aria-pressed=${this.selected ? "true" : "false"}
        aria-label=${ifDefined(iconOnly ? this.accessibleText : undefined)}
        aria-describedby=${ifDefined(describe ? "loomi-bg-tip" : undefined)}
        @click=${this.handleClick}
      >
        ${leading}
        <span class="loomi-bg-label" ?hidden=${iconOnly}><slot>${this.label}</slot></span>
        ${trailing}
      </button>
      ${describe ? html`<span id="loomi-bg-tip" hidden>${this.tooltip}</span>` : nothing}
    `;
    if (!this.tooltip) return button;
    return html`<loomi-tooltip
      class="loomi-bg-tooltip"
      part="tooltip"
      content=${this.tooltip}
      placement=${this.tooltipPosition}
      >${button}</loomi-tooltip
    >`;
  }
}

/**
 * `<loomi-button-group>` — a shrink-wrapped segmented row of toggle buttons.
 *
 * Place `<loomi-button-group-item>` elements as children. The group uses the same
 * tinted track, inner gap, selected surface, accent text, and selected shadow as
 * `<loomi-tabs tab-style="system">`, but the bar is `inline-flex` so it ends with the
 * last button instead of stretching across the parent.
 *
 * @slot - `<loomi-button-group-item>` children.
 * @fires loomi-button-group-change - `detail: { value, label, index }` when selection changes.
 *
 * @example
 * ```html
 * <loomi-button-group color="primary">
 *   <loomi-button-group-item label="Day"   value="day"   icon="calendar" selected></loomi-button-group-item>
 *   <loomi-button-group-item label="Week"  value="week"  icon="calendar-days"></loomi-button-group-item>
 *   <loomi-button-group-item label="Month" value="month"></loomi-button-group-item>
 * </loomi-button-group>
 * ```
 */
@customElement("loomi-button-group")
export class LoomiButtonGroup extends LoomiElement {
  static override styles = loomiStyles(componentStyles);

  /** Size names this component supports, from the canonical `LoomiSize` scale. */
  static readonly supportedSizes = { size: LOOMI_CONTROL_SIZES } satisfies LoomiSizeSupport;

  /** Accent used for the focus ring on the selected item. Accepts any loomi color name. */
  @property() color: LoomiColor = "primary" as LoomiColor;

  /** Size preset — controls padding and font-size of all items: `tiny` | `small` | `regular` | `medium` | `big`. */
  @property({ reflect: true }) size: LoomiSize = "regular";

  /** Corner radius preset, matching `<loomi-button radius="...">`. */
  @property({ reflect: true }) radius: LoomiButtonGroupRadius = "medium";

  /** Render as an outline-only segmented control with no filled track or active fill. */
  @property({ converter: booleanAttribute, reflect: true }) outline = false;

  /** Visually hide labels for every item and render the buttons as square icon buttons. */
  @property({ converter: booleanAttribute, attribute: "icon-only", reflect: true }) iconOnly =
    false;

  /**
   * Render every item as a circle: square icon buttons with a full radius, overriding
   * `radius`. Implies `icon-only`. Intended ONLY for icon items — set `icon` and an
   * `aria-label` on each item for its accessible name.
   */
  @property({ converter: booleanAttribute, reflect: true }) circle = false;

  /** Accessible label for the internal `role="group"` wrapper. */
  @property({ attribute: "aria-label" }) accessibilityLabel = "";

  /** Disable all items in the group at once. */
  @property({ converter: booleanAttribute, reflect: true }) disabled = false;

  private get items(): LoomiButtonGroupItem[] {
    // Light DOM is not readable during server rendering; hydration fills this in on the client.
    if (isServer) return [];
    return Array.from(this.querySelectorAll<LoomiButtonGroupItem>("loomi-button-group-item"));
  }

  private get groupStyleVars(): string {
    const sizeVars = SIZE_VARS[resolveLoomiSize(this.size, LOOMI_CONTROL_SIZES)];
    const radiusVars = RADIUS_VARS[this.radius] ?? RADIUS_VARS.medium;

    return `${accentVars(this.color)};${sizeVars};${radiusVars}`;
  }

  private applyGroupStyleVars(): void {
    if (isServer) return;
    for (const decl of this.groupStyleVars.split(";")) {
      if (!decl) continue;
      const idx = decl.indexOf(":");
      if (idx === -1) continue;
      this.style.setProperty(decl.slice(0, idx).trim(), decl.slice(idx + 1).trim());
    }
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("color") || changed.has("size") || changed.has("radius")) {
      this.applyGroupStyleVars();
    }
  }

  override updated(changed: PropertyValues<this>): void {
    if (changed.has("disabled") || changed.has("iconOnly") || changed.has("circle")) {
      for (const item of this.items) item.requestUpdate();
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.applyGroupStyleVars();
  }

  private onItemClick = (e: Event): void => {
    const clicked = e
      .composedPath()
      .find((el): el is LoomiButtonGroupItem => el instanceof LoomiButtonGroupItem);
    if (!clicked || this.disabled || clicked.disabled) return;

    const items = this.items;
    for (const it of items) it.selected = it === clicked;

    const index = items.indexOf(clicked);
    this.dispatchEvent(
      new CustomEvent("loomi-button-group-change", {
        bubbles: true,
        composed: true,
        detail: {
          value: clicked.value || clicked.label || clicked.textContent?.trim(),
          label: clicked.label || clicked.textContent?.trim(),
          index,
        },
      }),
    );
  };

  override render(): TemplateResult {
    return html`
      <div
        class="loomi-bg-group${this.disabled ? " disabled" : ""}"
        role="group"
        aria-label=${ifDefined(this.accessibilityLabel || undefined)}
        @loomi-bg-click=${this.onItemClick}
      >
        <slot></slot>
      </div>
    `;
  }
}

export interface LoomiButtonGroupClickDetail {
  value: string;
}

export interface LoomiButtonGroupChangeDetail {
  value: string | undefined;
  label: string | undefined;
  index: number;
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-button-group": LoomiButtonGroup;
    "loomi-button-group-item": LoomiButtonGroupItem;
  }

  interface HTMLElementEventMap {
    "loomi-bg-click": CustomEvent<LoomiButtonGroupClickDetail>;
    "loomi-button-group-change": CustomEvent<LoomiButtonGroupChangeDetail>;
  }
}
