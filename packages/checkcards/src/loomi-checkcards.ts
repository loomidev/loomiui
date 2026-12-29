import { html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property } from "lit/decorators.js";
import {
  LoomiElement,
  loomiStyles,
  accentVars,
  type LoomiColor,
  multiValueFormValue,
  LoomiFieldErrorController,
  loomiT,
  booleanAttribute,
  attachFormInternals,
  readFormValue,
  type LoomiFormValue,
  submitValueOnSet,
} from "@loomidev/core";
import { hasLoomiIcon, provideLoomiIcons } from "@loomidev/icons";
import checkIcon from "@loomidev/icons/heroicons/outline/check.js";
import "@loomidev/icon/loomi-icon.js";
import { componentStyles } from "./generated/styles.css.js";

// The selected-card check mark renders on first paint rather than loading on demand.
provideLoomiIcons({ check: checkIcon });

/**
 * `<loomi-checkcard>` — a single selectable card. Use inside `<loomi-checkcards>`.
 * @slot - Card body content.
 */
@customElement("loomi-checkcard")
export class LoomiCheckcard extends LoomiElement {
  static override styles = loomiStyles(componentStyles);

  @property() value = "";
  @property() title = "";
  @property() icon = "";
  @property() avatar = "";
  @property({ converter: booleanAttribute, reflect: true }) selected = false;
  @property({ converter: booleanAttribute }) compact = false;
  @property() radius: "none" | "small" | "medium" | "full" = "medium";
  @property({ attribute: "align-items" }) alignItems: "top" | "center" = "top";

  private media(): TemplateResult | typeof nothing {
    if (this.avatar) {
      return this.avatar.length <= 3
        ? html`<span class="loomi-avatar">${this.avatar}</span>`
        : html`<img class="loomi-avatar" src=${this.avatar} alt="" />`;
    }
    if (this.icon && hasLoomiIcon(this.icon)) {
      return html`<span class="loomi-media"><loomi-icon name=${this.icon} stroke-width="1.6"></loomi-icon></span>`;
    }
    return nothing;
  }

  override render(): TemplateResult {
    return html`<div
      class="loomi-card r-${this.radius} ${this.compact ? "compact" : ""} ${this.alignItems === "center" ? "center" : ""}"
      role="checkbox"
      aria-checked=${this.selected ? "true" : "false"}
      @click=${() => this.dispatchEvent(new CustomEvent("loomi-checkcard-click", { bubbles: true, composed: true, detail: { value: this.value } }))}
    >
      <loomi-icon class="loomi-check" name="check" stroke-width="3"></loomi-icon>
      ${this.media()}
      <div class="loomi-body">
        ${this.title ? html`<div class="loomi-title">${this.title}</div>` : nothing}
        <div class="loomi-content"><slot></slot></div>
      </div>
    </div>`;
  }
}

/**
 * `<loomi-checkcards>` — selectable cards (a prettier checkbox/radio group).
 * Form-associated: submits the selection under `name` (one entry per value when `max` is above 1).
 *
 * @slot - `<loomi-checkcard>` children.
 * @fires input - Fired when the user changes the selection, after `value` has updated (composed).
 * @fires change - `detail: { values }` when the user changes the selection (composed).
 */
@customElement("loomi-checkcards")
export class LoomiCheckcards extends LoomiElement {
  static override styles = loomiStyles(componentStyles);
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

  @property({ reflect: true }) name = "";
  @property({ type: Number }) max = 1;
  @property() color: LoomiColor = "primary" as LoomiColor;
  @property({ attribute: "border-color" }) borderColor: LoomiColor | "" = "";
  @property({ type: Number, attribute: "border-width" }) borderWidth = 2;
  @property() radius: "none" | "small" | "medium" | "full" = "medium";
  @property({ converter: booleanAttribute }) compact = false;
  @property({ attribute: "selected-value" }) selectedValue = "";
  @property({ converter: booleanAttribute, attribute: "auto-select-new" }) autoSelectNew = true;
  @property({ attribute: "align-items" }) alignItems: "top" | "center" = "top";
  /**
   * A choice must be made: the form won't submit while nothing is selected, and the last
   * selected card can't be clicked off. With `max="1"` this behaves like a required
   * native radio group.
   */
  @property({ converter: booleanAttribute, reflect: true }) required = false;
  /** Locale for the built-in "required" message. */
  @property() locale = "";

  private selected: string[] = [];
  private initialSelectedValue = "";

  private get cards(): LoomiCheckcard[] {
    return Array.from(this.querySelectorAll("loomi-checkcard"));
  }

  override connectedCallback(): void {
    if (!this.hasUpdated) this.initialSelectedValue = this.selectedValue;
    super.connectedCallback();
  }

  formResetCallback(): void {
    this.value = this.initialSelectedValue;
  }

  /**
   * The selected card values, comma-joined — the same string the form submits. Setting it
   * selects the matching cards without firing `input` or `change`.
   */
  get value(): string {
    return this.selected.join(",");
  }
  set value(value: string) {
    this.selectedValue = value == null ? "" : String(value);
    this.applySelectedValue();
  }

  /** The selected card values as an array. Setting it fires no events. */
  get values(): string[] {
    return [...this.selected];
  }
  set values(values: string[]) {
    this.value = (values ?? []).map(String).join(",");
  }

  private applySelectedValue(): void {
    this.selected = this.selectedValue
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    this.syncFormValue();
    if (this.hasUpdated) this.sync();
  }

  /** Several picks (`max` above 1) submit one entry per value, like `<select multiple>`. */
  private syncFormValue(): void {
    this.internals.setFormValue(
      multiValueFormValue(this.name, this.selected, this.max !== 1),
      this.selected.join(","),
    );
    this.syncValidity();
  }

  private syncValidity(): void {
    if (this.error) return; // the error controller owns validity while an error stands
    const missing = this.required && !this.isDisabled && this.selected.length === 0;
    this.internals.setValidity(
      missing ? { valueMissing: true } : {},
      missing ? loomiT("validation.requiredField", {}, this.locale) : "",
      missing ? (this.cards[0] ?? undefined) : undefined,
    );
  }

  checkValidity(): boolean {
    return this.internals.checkValidity();
  }

  reportValidity(): boolean {
    return this.internals.reportValidity();
  }

  get validity(): ValidityState {
    return this.internals.validity;
  }

  get validationMessage(): string {
    return this.internals.validationMessage;
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("selectedValue")) this.applySelectedValue();
    this.syncFormValue();
  }

  private sync(): void {
    for (const card of this.cards) {
      card.selected = this.selected.includes(card.value);
      card.compact = this.compact;
      card.radius = this.radius;
      card.alignItems = this.alignItems;
    }
  }

  override firstUpdated(): void {
    this.sync();
  }

  private onCardClick = (e: Event): void => {
    const value = (e as CustomEvent).detail.value as string;
    const has = this.selected.includes(value);
    if (has) {
      if (this.required && this.selected.length === 1) return; // keep one choice
      this.selected = this.selected.filter((v) => v !== value);
    } else if (this.max === 1) {
      this.selected = [value];
    } else if (this.selected.length < this.max) {
      this.selected = [...this.selected, value];
    } else if (this.autoSelectNew) {
      this.selected = [...this.selected.slice(1), value];
    } else {
      return; // blocked
    }
    // Keep `selectedValue` in step, so re-setting it later to what it held before still
    // registers as a change.
    this.selectedValue = this.selected.join(",");
    this.syncFormValue();
    this.sync();
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    this.dispatchEvent(
      new CustomEvent("change", {
        bubbles: true,
        composed: true,
        detail: { values: [...this.selected] },
      }),
    );
  };

  override render(): TemplateResult {
    const accent = accentVars(this.borderColor || this.color);
    return html`<div class="loomi-cards" style=${accent + `--loomi-cc-border:${this.borderWidth}px`} @loomi-checkcard-click=${this.onCardClick}>
      <slot @slotchange=${() => this.sync()}></slot>
    </div>`;
  }
}

export interface LoomiCheckcardClickDetail {
  value: string;
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-checkcards": LoomiCheckcards;
    "loomi-checkcard": LoomiCheckcard;
  }

  interface HTMLElementEventMap {
    "loomi-checkcard-click": CustomEvent<LoomiCheckcardClickDetail>;
  }
}

submitValueOnSet(LoomiCheckcards, ["selectedValue"]);
