import { html, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { live } from "lit/directives/live.js";
import {
  LoomiElement,
  controlSizeStyles,
  fieldStyles,
  loomiT,
  themeStyles,
  type LoomiTextFieldLabelPosition,
  loomiTopLabel,
  LOOMI_CONTROL_SIZES,
  resolveLoomiSize,
  type LoomiSize,
  type LoomiSizeSupport,
  toControlValue,
  implicitlySubmit,
  attachFormInternals,
  readFormValue,
  type LoomiFormValue,
  submitValueOnSet,
  LoomiNotchController,
} from "@loomidev/core";
import { componentStyles } from "./generated/styles.css.js";

/** Like `converter: booleanAttribute`, but `attr="false"` reads as false — for attributes that default to true. */
const booleanAttribute = {
  fromAttribute(value: string | null): boolean {
    return value !== null && value.toLowerCase() !== "false";
  },
  toAttribute(value: boolean): string | null {
    return value ? "" : null;
  },
};

export type LoomiNumberVariant = "default" | "minimal";

const MINUS = svg`<path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14" />`;
const PLUS = svg`<path stroke-linecap="round" stroke-linejoin="round" d="M12 5v14M5 12h14" />`;

/**
 * `<loomi-number>` — a themeable number stepper with increment/decrement buttons,
 * min/max/step enforcement and a floating label. Form-associated.
 *
 * @csspart field - The bordered container.
 * @csspart input - The native number `<input>`.
 * @fires input - Fired as the value changes (composed).
 * @fires change - Fired on commit (composed).
 */
@customElement("loomi-number")
export class LoomiNumber extends LoomiElement {
  static override styles = [themeStyles, controlSizeStyles, fieldStyles, componentStyles];

  /** Size names this component supports, from the canonical `LoomiSize` scale — shared by every form control. */
  static readonly supportedSizes = { size: LOOMI_CONTROL_SIZES } satisfies LoomiSizeSupport;
  static formAssociated = true;
  /** Counts as a field that blocks implicit submission, like a native text `<input>`. */
  static blocksImplicitSubmission = true;

  private internals = attachFormInternals(this);
  protected readonly notch = new LoomiNotchController(this);

  /**
   * What this control sends with its form right now: a string, an array when it sends
   * several entries, or `null` when it sends nothing. Read-only.
   */
  get formValue(): LoomiFormValue {
    return readFormValue(this.internals);
  }
  private validationVisible = false;
  private initialValue = "";

  @property({ reflect: true }) name = "";
  @property({ reflect: true }) label = "";
  @property({ attribute: "label-position", reflect: true })
  labelPosition: LoomiTextFieldLabelPosition = "default";
  @property() locale = "";
  private _value = "";
  /** Current value. Like a native input's, anything assigned is coerced to a string (`null`/`undefined` become `""`). */
  @property()
  get value(): string {
    return this._value;
  }
  set value(value: string) {
    this._value = toControlValue(value);
  }
  @property({ type: Number }) min = 0;
  @property({ type: Number }) max = 100;
  @property({ type: Number }) step = 1;
  /** Size preset: `tiny` | `small` | `regular` | `medium` | `big`. Equal names give equal heights across every form control and `<loomi-button>`. */
  @property() size: LoomiSize = "regular";
  @property() variant: LoomiNumberVariant = "default";
  @property({ type: Boolean, attribute: "transparent-icons", converter: booleanAttribute })
  transparentIcons = true;
  @property({ converter: booleanAttribute, attribute: "with-dots" }) withDots = true;
  @property({ converter: booleanAttribute, reflect: true }) required = false;
  /** Stops Enter in this field from submitting its form (native implicit submission). */
  @property({ converter: booleanAttribute, attribute: "no-implicit-submit" }) noImplicitSubmit =
    false;
  @property({ converter: booleanAttribute, reflect: true }) disabled = false;
  @property({ converter: booleanAttribute, reflect: true }) invalid = false;
  /**
   * An error supplied from outside the component (a server-side rejection, a failed async
   * check). Shows the field invalid with this message below it straight away, sets a
   * `customError` validity, and clears itself as soon as the user changes the value.
   */
  @property() error = "";

  @query("input") private inputEl!: HTMLInputElement;

  override connectedCallback(): void {
    if (!this.hasUpdated) this.initialValue = this.value;
    super.connectedCallback();
  }

  formResetCallback(): void {
    this.value = this.initialValue;
    this.validationVisible = false;
    this.error = "";
    this.invalid = false;
  }

  override willUpdate(changed: PropertyValues<this>): void {
    // A user edit (typing or a stepper) supersedes an error supplied from outside.
    if (this.hasUpdated && changed.has("value") && !changed.has("error")) this.error = "";
    this.internals.setFormValue(this.value);
    this.syncValidity();
  }

  override focus(): void {
    this.inputEl?.focus();
  }

  private get current(): number {
    const n = parseFloat(this.value);
    return Number.isNaN(n) ? this.min : n;
  }

  private clamp(n: number): number {
    return Math.min(this.max, Math.max(this.min, n));
  }

  /**
   * Apply a user-driven value. Like a native number field, `input` fires only when the value
   * actually moved (a step at the bound, or a commit that needed no clamping, doesn't), and
   * `change` fires on every commit that follows an edit.
   */
  private setValue(n: number, commit: "always" | "if-changed" = "if-changed"): void {
    const next = String(this.clamp(this.withDots ? n : Math.round(n)));
    const moved = next !== this.value;
    this.value = next;
    this.syncValidity();
    if (moved) this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    if (moved || commit === "always") {
      this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    }
  }

  private bump(dir: 1 | -1): void {
    if (this.isDisabled) return;
    this.setValue(this.current + dir * this.step);
  }

  /** Enter submits the owning form, like a native single-line `<input>`. */
  private onFieldKeydown = (e: KeyboardEvent): void => {
    implicitlySubmit(e, this.internals, { disabled: this.noImplicitSubmit });
  };

  private onInput = (e: Event): void => {
    // The native `input` event is composed and would reach the host as a second `input`;
    // this component re-fires its own once `value` is up to date.
    e.stopPropagation();
    const raw = (e.target as HTMLInputElement).value;
    const v = raw.replace(this.withDots ? /[^0-9.-]/g : /[^0-9-]/g, "");
    this.value = v;
    this.syncValidity();
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  };

  // The inner field's native `change` means the user committed typed text.
  private onChange = (): void => {
    if (this.value.trim() === "") {
      this.syncValidity();
      this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
      return;
    }
    this.setValue(this.current, "always");
  };

  validate(): boolean {
    this.validationVisible = true;
    return this.syncValidity(true);
  }

  checkValidity(): boolean {
    this.syncValidity();
    return this.internals.checkValidity();
  }

  reportValidity(): boolean {
    this.validationVisible = true;
    this.syncValidity(true);
    return this.internals.reportValidity();
  }

  private syncValidity(showInvalid = this.validationVisible): boolean {
    const empty = this.required && !this.isDisabled && this.value.trim() === "";
    const external = this.error.trim() !== "";
    this.invalid = external || (empty && showInvalid);
    const validity = external ? { customError: true } : empty ? { valueMissing: true } : {};
    const message = external
      ? this.error
      : empty
        ? loomiT("validation.enterNumber", {}, this.locale)
        : "";
    if (this.inputEl) this.internals.setValidity(validity, message, this.inputEl);
    else this.internals.setValidity(validity, message);
    return !empty && !external;
  }

  private showValidation(): void {
    this.validationVisible = true;
    this.syncValidity(true);
  }

  private renderStep(dir: 1 | -1): TemplateResult {
    const atLimit =
      this.value !== "" && (dir === 1 ? this.current >= this.max : this.current <= this.min);
    const cls = `loomi-step ${dir === 1 ? "inc" : "dec"}${this.transparentIcons ? "" : " solid"}`;
    return html`<button
      type="button"
      class=${cls}
      aria-label=${dir === 1 ? loomiT("number.increment", {}, this.locale) : loomiT("number.decrement", {}, this.locale)}
      ?disabled=${this.isDisabled || atLimit}
      @click=${() => this.bump(dir)}
    >
      <svg class="loomi-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        ${dir === 1 ? PLUS : MINUS}
      </svg>
    </button>`;
  }

  override render(): TemplateResult {
    const topLabel = !!this.label && this.labelPosition === "top";
    const hasLabel = !!this.label && !topLabel;
    const placeholderAttr = hasLabel ? " " : nothing;
    return html`
      ${topLabel ? loomiTopLabel(this.label, this.required, "loomi-control") : nothing}
      <div class="loomi-field size-${resolveLoomiSize(this.size, LOOMI_CONTROL_SIZES)} variant-${this.variant}" part="field">
        ${this.renderStep(-1)}
        <span class="loomi-inputwrap">
          <input
            id="loomi-control"
            class="loomi-input"
            part="input"
            type="number"
            inputmode=${this.withDots ? "decimal" : "numeric"}
            .value=${live(this.value)}
            name=${this.name || nothing}
            min=${this.min}
            max=${this.max}
            step=${this.step}
            placeholder=${placeholderAttr}
            ?disabled=${this.isDisabled}
            ?required=${this.required}
            aria-label=${hasLabel ? this.label : nothing}
            aria-invalid=${this.invalid ? "true" : "false"}
            aria-describedby=${this.error.trim() ? "loomi-error" : nothing}
            @input=${this.onInput}
            @change=${this.onChange}
            @keydown=${this.onFieldKeydown}
            @blur=${this.showValidation}
          />
          ${
            hasLabel
              ? html`<label class="loomi-label">${this.label}${this.required ? html`<span class="loomi-req">*</span>` : nothing}</label>`
              : nothing
          }
        </span>
        ${this.renderStep(1)}
      </div>
      ${this.error.trim() ? html`<p class="loomi-error loomi-field-error" id="loomi-error" part="error">${this.error}</p>` : nothing}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-number": LoomiNumber;
  }
}

submitValueOnSet(LoomiNumber, ["value"]);
