import { html, nothing, svg, type TemplateResult } from "lit";
import { customElement, property } from "lit/decorators.js";
import {
  LoomiElement,
  loomiStyles,
  loomiT,
  accentVars,
  multiValueFormValue,
  LoomiFieldErrorController,
  booleanAttribute,
} from "@loomidev/core";
import "@loomidev/icon/loomi-icon.js";
import { componentStyles } from "./generated/styles.css.js";

const X = svg`<path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />`;

/**
 * `<loomi-tag>` — a themeable label/badge. Faint or dark shade, optional outline,
 * rounded, tiny, and a close button.
 *
 * @slot - Tag content (falls back to the `label` attribute).
 * @fires loomi-close - Fired when the close button is clicked (the tag removes itself unless prevented).
 * @fires loomi-tag-click - Internal event bubbled to `<loomi-tags>` for selection handling.
 */
@customElement("loomi-tag")
export class LoomiTag extends LoomiElement {
  static override styles = loomiStyles(componentStyles);

  @property() label = "";
  @property() locale = "";
  /** Any loomi color plus `info` (maps to blue). */
  @property() color = "primary";
  @property() shade: "faint" | "dark" | "light" = "faint";
  @property({ converter: booleanAttribute, attribute: "show-close-icon" }) showCloseIcon = false;
  @property({ converter: booleanAttribute }) outline = false;
  @property({ converter: booleanAttribute }) rounded = false;
  @property({ converter: booleanAttribute }) tiny = false;
  @property({ converter: booleanAttribute }) uppercasing = false;
  /** Value submitted when inside `<loomi-tags>`. */
  @property() value = "";
  /** Set by the parent `<loomi-tags>` when selected. */
  @property({ converter: booleanAttribute, reflect: true }) selected = false;
  /** Set by the parent `<loomi-tags>` to show pointer cursor and hover. */
  @property({ converter: booleanAttribute, reflect: true }) selectable = false;
  /** Heroicons icon name to display. */
  @property() icon = "";
  /** `left` (default) or `right`. */
  @property({ attribute: "icon-position" }) iconPosition: "left" | "right" = "left";

  private get resolvedColor(): string {
    return this.color === "info" ? "primary" : this.color;
  }

  private onClose = (e: Event): void => {
    e.stopPropagation();
    const ev = new CustomEvent("loomi-close", { bubbles: true, composed: true, cancelable: true });
    const proceed = this.dispatchEvent(ev);
    if (proceed) this.remove();
  };

  private onTagClick = (): void => {
    if (!this.value) return;
    this.dispatchEvent(
      new CustomEvent("loomi-tag-click", {
        bubbles: true,
        composed: true,
        detail: { value: this.value },
      }),
    );
  };

  override render(): TemplateResult {
    const cls = [
      "loomi-tag",
      this.outline ? "outline" : "",
      this.shade,
      this.rounded ? "rounded" : "",
      this.tiny ? "tiny" : "",
      this.uppercasing ? "uppercasing" : "",
      this.selected ? "selected" : "",
    ]
      .filter(Boolean)
      .join(" ");

    const iconEl = this.icon
      ? html`<loomi-icon class="loomi-tag-icon" name=${this.icon}></loomi-icon>`
      : nothing;

    return html`<span class=${cls} style=${accentVars(this.resolvedColor)} @click=${this.value ? this.onTagClick : nothing}>
      ${this.icon && this.iconPosition === "left" ? iconEl : nothing}
      <slot>${this.label}</slot>
      ${this.icon && this.iconPosition === "right" ? iconEl : nothing}
      ${
        this.showCloseIcon
          ? html`<button type="button" class="loomi-close" aria-label=${loomiT("common.remove", {}, this.locale)} @click=${this.onClose}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">${X}</svg>
          </button>`
          : nothing
      }
    </span>`;
  }
}

/**
 * `<loomi-tags>` — a flex container for `<loomi-tag>` elements, optionally functioning
 * as a selectable checkbox-style group. Set `name` to enable selection; each child tag
 * with a `value` becomes togglable. Selected values are submitted comma-joined under `name`.
 *
 * @slot - `<loomi-tag>` children.
 * @fires change - `detail: { values: string[] }` when selection changes.
 */
@customElement("loomi-tags")
export class LoomiTags extends LoomiElement {
  static override styles = loomiStyles(componentStyles);
  static formAssociated = true;
  private internals = this.attachInternals();
  /**
   * An error supplied from outside (a server-side rejection). Shows below the control with
   * `aria-invalid`, blocks submission with a `customError` validity, and clears when the
   * user changes the value.
   */
  @property() error = "";
  protected readonly errorController = new LoomiFieldErrorController(this, () => this.internals);

  @property({ reflect: true }) name = "";
  @property({ type: Number }) max = 0;
  @property({ attribute: "selected-value" }) selectedValue = "";
  @property({ converter: booleanAttribute }) required = false;
  /** Color propagated to child tags that have no explicit `color`. */
  @property() color = "";

  private _selected: string[] = [];
  private _initialized = false;
  private initialSelectedValue = "";

  private get tags(): LoomiTag[] {
    return Array.from(this.querySelectorAll<LoomiTag>("loomi-tag"));
  }

  /** One form entry per selected tag, like `<select multiple>`; nothing without a `name`. */
  private syncFormValue(): void {
    this.internals.setFormValue(
      this.name ? multiValueFormValue(this.name, this._selected) : null,
      this._selected.join(","),
    );
  }

  formResetCallback(): void {
    this.selectedValue = this.initialSelectedValue;
    this._selected = this.initialSelectedValue
      ? this.initialSelectedValue
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean)
      : [];
    this.syncFormValue();
    this.sync();
  }

  override willUpdate(): void {
    if (!this._initialized) {
      this._selected = this.selectedValue
        ? this.selectedValue
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean)
        : [];
      this._initialized = true;
    }
    this.syncFormValue();
  }

  private sync(): void {
    for (const tag of this.tags) {
      if (this.color && !tag.getAttribute("color")) {
        tag.color = this.color;
      }
      tag.selected = this.name ? this._selected.includes(tag.value) : false;
      tag.selectable = !!this.name && !!tag.value;
    }
  }

  override firstUpdated(): void {
    this.sync();
  }

  private onTagClick = (e: Event): void => {
    if (!this.name) return;
    const value = (e as CustomEvent<{ value: string }>).detail.value;
    const has = this._selected.includes(value);
    if (has) {
      this._selected = this._selected.filter((v) => v !== value);
    } else if (this.max > 0 && this._selected.length >= this.max) {
      return;
    } else {
      this._selected = [...this._selected, value];
    }
    this.syncFormValue();
    this.sync();
    this.dispatchEvent(
      new CustomEvent("change", {
        bubbles: true,
        composed: true,
        detail: { values: [...this._selected] },
      }),
    );
  };

  override connectedCallback(): void {
    if (!this.hasUpdated) this.initialSelectedValue = this.selectedValue;
    super.connectedCallback();
    this.setAttribute("data-group", "");
  }

  override render(): TemplateResult {
    return html`<slot
      @slotchange=${() => this.sync()}
      @loomi-tag-click=${this.onTagClick}
    ></slot>`;
  }
}

export interface LoomiTagClickDetail {
  value: string;
}

export interface LoomiTagsChangeDetail {
  /** Values of every currently selected `<loomi-tag>`. */
  values: string[];
}

/** Event map covering both `<loomi-tag>` (`close`, `loomi-tag-click`) and
 * `<loomi-tags>` (`change`). `close` is cancelable — calling `preventDefault()`
 * keeps the tag in the DOM — and carries no detail. */
export interface LoomiTagEventMap {
  "loomi-close": CustomEvent<null>;
  "loomi-tag-click": CustomEvent<LoomiTagClickDetail>;
  change: CustomEvent<LoomiTagsChangeDetail>;
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-tag": LoomiTag;
    "loomi-tags": LoomiTags;
  }

  interface HTMLElementEventMap {
    "loomi-tag-click": CustomEvent<LoomiTagClickDetail>;
  }
}
