import { html, nothing, type TemplateResult } from "lit";
import { customElement, property, state, query } from "lit/decorators.js";
import {
  anchorFloatingPanel,
  LoomiElement,
  type LoomiFloatingPanelHandle,
  loomiStyles,
  loomiT,
  onClickOutside,
  resolveLoomiSize,
  type LoomiSize,
  type LoomiSizeSupport,
  LoomiFieldErrorController,
  booleanAttribute,
  attachFormInternals,
  readFormValue,
  type LoomiFormValue,
  submitValueOnSet,
} from "@loomidev/core";
import { componentStyles } from "./generated/styles.css.js";

const COLORPICKER_SIZES = [
  "small",
  "regular",
  "medium",
  "big",
] as const satisfies readonly LoomiSize[];

/** Must match the swatch panel's `grid-template-columns: repeat(4, ...)` in styles.css. */
const GRID_COLUMNS = 4;

/**
 * `<loomi-colorpicker>` — pick a color. Uses the native color input by default; pass a
 * comma-separated `colors` list to show a swatch palette instead. Form-associated.
 *
 * @fires change - `detail: { value }` when a color is chosen.
 */
@customElement("loomi-colorpicker")
export class LoomiColorpicker extends LoomiElement {
  static override styles = loomiStyles(componentStyles);

  /** Size names this component supports, from the canonical `LoomiSize` scale. */
  static readonly supportedSizes = { size: COLORPICKER_SIZES } satisfies LoomiSizeSupport;
  static formAssociated = true;
  private internals = attachFormInternals(this);

  /**
   * What this control sends with its form right now: a string, an array when it sends
   * several entries, or `null` when it sends nothing. Read-only.
   */
  get formValue(): LoomiFormValue {
    return readFormValue(this.internals);
  }
  /**
   * An error supplied from outside (a server-side rejection). Shows below the control with
   * `aria-invalid`, blocks submission with a `customError` validity, and clears when the
   * user changes the value.
   */
  @property() error = "";
  protected readonly errorController = new LoomiFieldErrorController(this, () => this.internals);
  private initialSelectedValue = "#000000";

  @property({ reflect: true }) name = "";
  @property({ attribute: "selected-value" }) selectedValue = "#000000";

  override formStateRestoreCallback(state: unknown): void {
    if (typeof state === "string" && state !== "") this.selectedValue = state;
  }
  @property({ converter: booleanAttribute, attribute: "show-value" }) showValue = false;
  @property() colors = "";
  @property() locale = "";
  /** Swatch size: `small` | `regular` | `medium` | `big`. */
  @property() size: LoomiSize = "regular";

  @state() private open = false;
  @query(".loomi-cp") private floatAnchorEl?: HTMLElement;
  @query(".loomi-panel") private floatPanelEl?: HTMLElement;
  private floating?: LoomiFloatingPanelHandle;
  /** Index of the keyboard-highlighted chip within `this.palette`, while open. */
  @state() private activeIndex = -1;
  private cleanup?: () => void;

  override connectedCallback(): void {
    if (!this.hasUpdated) this.initialSelectedValue = this.selectedValue;
    super.connectedCallback();
  }

  formResetCallback(): void {
    this.selectedValue = this.initialSelectedValue;
    this.close();
  }

  override willUpdate(): void {
    this.internals.setFormValue(this.selectedValue);
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.releaseFloatingPanel();
    this.cleanup?.();
  }

  private get palette(): string[] {
    return this.colors
      ? this.colors
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean)
      : [];
  }

  private setValue(v: string): void {
    this.selectedValue = v;
    this.internals.setFormValue(v);
    this.dispatchEvent(
      new CustomEvent("change", { bubbles: true, composed: true, detail: { value: v } }),
    );
  }

  private toggle(): void {
    if (this.open) this.close();
    else this.openPanel();
  }

  private openPanel(): void {
    if (this.open) return;
    this.open = true;
    const palette = this.palette;
    const selectedIndex = palette.findIndex(
      (c) => c.toLowerCase() === this.selectedValue.toLowerCase(),
    );
    this.activeIndex = selectedIndex >= 0 ? selectedIndex : palette.length ? 0 : -1;
    this.cleanup = onClickOutside(this, () => this.close());
  }

  private close(): void {
    if (!this.open) return;
    this.open = false;
    this.activeIndex = -1;
    this.cleanup?.();
    this.cleanup = undefined;
  }

  /**
   * The swatch is an APG select-only combobox (`role="combobox"`, named by its
   * `aria-label`, with the current color as visually hidden content read as its value).
   * Keeps real DOM focus on the swatch trigger button and drives the panel virtually via
   * `aria-activedescendant` — the same pattern `@loomidev/select`'s listbox uses, so no
   * explicit refocus is needed after Escape/Enter close the panel.
   */
  private onTriggerKeydown = (e: KeyboardEvent): void => {
    const palette = this.palette;
    if (!palette.length) return;
    if (e.key === "Escape") {
      if (this.open) {
        e.preventDefault();
        this.close();
      }
      return;
    }
    if (!this.open) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        this.openPanel();
      }
      return;
    }
    switch (e.key) {
      case "ArrowRight":
        e.preventDefault();
        this.activeIndex = Math.min(this.activeIndex + 1, palette.length - 1);
        break;
      case "ArrowLeft":
        e.preventDefault();
        this.activeIndex = Math.max(this.activeIndex - 1, 0);
        break;
      case "ArrowDown":
        e.preventDefault();
        this.activeIndex = Math.min(this.activeIndex + GRID_COLUMNS, palette.length - 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        this.activeIndex = Math.max(this.activeIndex - GRID_COLUMNS, 0);
        break;
      case "Home":
        e.preventDefault();
        this.activeIndex -= this.activeIndex % GRID_COLUMNS;
        break;
      case "End":
        e.preventDefault();
        this.activeIndex = Math.min(
          this.activeIndex - (this.activeIndex % GRID_COLUMNS) + GRID_COLUMNS - 1,
          palette.length - 1,
        );
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (this.activeIndex >= 0 && palette[this.activeIndex]) {
          this.setValue(palette[this.activeIndex]);
          this.close();
        }
        break;
    }
  };

  override updated(changed: Map<PropertyKey, unknown>): void {
    super.updated(changed);
    this.syncFloatingPanel();
  }

  /**
   * The panel lives in the top layer, so an ancestor with `overflow` (a modal, a card, a
   * table's scroll wrapper) neither clips it nor grows a scrollbar to make room for it.
   */
  private syncFloatingPanel(): void {
    const anchor = this.floatAnchorEl;
    const panel = this.floatPanelEl;
    if (!this.open || !anchor || !panel) {
      this.releaseFloatingPanel();
      return;
    }
    // Re-placed on every open-state render, since the panel's content can change size.
    if (this.floating) this.floating.reposition();
    else this.floating = anchorFloatingPanel(anchor, panel);
  }

  private releaseFloatingPanel(): void {
    this.floating?.release();
    this.floating = undefined;
  }

  override render(): TemplateResult {
    const palette = this.palette;
    const activeId =
      this.open && this.activeIndex >= 0 && palette[this.activeIndex]
        ? `loomi-color-${this.activeIndex}`
        : nothing;
    const swatch = palette.length
      ? html`<button
            class="loomi-swatch size-${resolveLoomiSize(this.size, COLORPICKER_SIZES)}"
            style="background:${this.selectedValue}"
            role="combobox"
            aria-label=${loomiT("colorpicker.pickColor", {}, this.locale)}
            aria-haspopup="listbox"
            aria-controls=${this.open ? "loomi-color-listbox" : nothing}
            aria-expanded=${this.open ? "true" : "false"}
            aria-activedescendant=${activeId}
            @click=${() => this.toggle()}
            @keydown=${this.onTriggerKeydown}
          ><span class="loomi-sr">${this.selectedValue}</span></button>
          ${
            this.open
              ? html`<div
                id="loomi-color-listbox"
                class="loomi-panel"
                popover="manual"
                role="listbox"
                aria-label=${loomiT("colorpicker.pickColor", {}, this.locale)}
              >
                ${palette.map(
                  (c, i) => html`<button
                    id="loomi-color-${i}"
                    class="loomi-chip ${c.toLowerCase() === this.selectedValue.toLowerCase() ? "selected" : ""} ${i === this.activeIndex ? "active" : ""}"
                    style="background:${c}"
                    role="option"
                    aria-selected=${c.toLowerCase() === this.selectedValue.toLowerCase() ? "true" : "false"}
                    aria-label=${c}
                    @mouseenter=${() => (this.activeIndex = i)}
                    @click=${() => {
                      this.setValue(c);
                      this.close();
                    }}
                  ></button>`,
                )}
              </div>`
              : nothing
          }`
      : html`<input class="loomi-native size-${resolveLoomiSize(this.size, COLORPICKER_SIZES)}" type="color" aria-label=${loomiT("colorpicker.pickColor", {}, this.locale)} name=${this.name || nothing} .value=${this.selectedValue} @input=${(e: Event) => this.setValue((e.target as HTMLInputElement).value)} />`;

    return html`<div class="loomi-cp">
      ${swatch}
      ${this.showValue ? html`<span class="loomi-value">${this.selectedValue}</span>` : nothing}
    </div>`;
  }
}

export interface LoomiColorpickerChangeDetail {
  /** The newly selected color. */
  value: string;
}

/** Event map for `<loomi-colorpicker>`. `change` carries a colorpicker-specific detail,
 * so it is typed per package instead of globally on `HTMLElementEventMap`. */
export interface LoomiColorpickerEventMap {
  change: CustomEvent<LoomiColorpickerChangeDetail>;
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-colorpicker": LoomiColorpicker;
  }
}

submitValueOnSet(LoomiColorpicker, ["selectedValue"]);
