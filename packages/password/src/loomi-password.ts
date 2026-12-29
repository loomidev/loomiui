import { html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { live } from "lit/directives/live.js";
import {
  anchorFloatingPanel,
  controlSizeStyles,
  fieldStyles,
  LoomiElement,
  type LoomiTextFieldLabelPosition,
  type LoomiFloatingPanelHandle,
  loomiT,
  onClickOutside,
  randomSuffix,
  themeStyles,
  LOOMI_CONTROL_SIZES,
  resolveLoomiSize,
  type LoomiSize,
  type LoomiSizeSupport,
  insertTextAtCaret,
  toControlValue,
  implicitlySubmit,
  attachFormInternals,
  readFormValue,
  type LoomiFormValue,
  submitValueOnSet,
  LoomiNotchController,
} from "@loomidev/core";
import { hasLoomiIcon, loomiIcon, provideLoomiIcons } from "@loomidev/icons";
import chevronDownIcon from "@loomidev/icons/heroicons/outline/chevron-down.js";
import checkIcon from "@loomidev/icons/heroicons/outline/check.js";
import xCircleIcon from "@loomidev/icons/heroicons/outline/x-circle.js";
import eyeIcon from "@loomidev/icons/heroicons/outline/eye.js";
import eyeSlashIcon from "@loomidev/icons/heroicons/outline/eye-slash.js";
import checkCircleIcon from "@loomidev/icons/heroicons/outline/check-circle.js";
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

// This component's own icons ship inline so they render on first paint; any other
// `icon` name loads on demand.
provideLoomiIcons({
  "chevron-down": chevronDownIcon,
  check: checkIcon,
  "x-circle": xCircleIcon,
  eye: eyeIcon,
  "eye-slash": eyeSlashIcon,
  "check-circle": checkCircleIcon,
});

export type LoomiPasswordVariant = "default" | "minimal";
export type LoomiPasswordStrengthToken = "A" | "a" | "1" | "#";

type StrengthRequirement = {
  token: LoomiPasswordStrengthToken;
  label: string;
  met: boolean;
};

const STRENGTH_ORDER: LoomiPasswordStrengthToken[] = ["A", "a", "1", "#"];

/**
 * `<loomi-password>` — a form-associated password input with reveal, prefixes,
 * inline validation and neutral strength requirements.
 *
 * @slot prefix - Custom prefix content (overrides the `prefix`/`prefix-icon` attributes).
 * @csspart field - The bordered field container.
 * @csspart input - The native `<input>`.
 * @fires input - Native input event (composed).
 * @fires change - Native change event (composed).
 */
@customElement("loomi-password")
export class LoomiPassword extends LoomiElement {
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
  private readonly instanceId = randomSuffix();

  @property({ reflect: true }) name = "";
  @property({ reflect: true }) label = "";
  @property({ attribute: "label-position", reflect: true })
  /** \`top\` renders the label above the field, outside its border. */
  labelPosition: LoomiTextFieldLabelPosition = "default";
  /**
   * Accessible name for a field with no visible \`label\`, used as the inner control's
   * \`aria-label\`. Ignored when \`label\` is set.
   */
  @property({ attribute: "accessible-label" }) accessibilityLabel = "";
  /** Host `aria-label`, accepted as an alias of `accessible-label` (as on `<loomi-select>`). */
  @property({ attribute: "aria-label" }) private hostAriaLabel = "";
  @property() locale = "";
  @property() placeholder = "";
  private _value = "";
  /** Current value. Like a native input's, anything assigned is coerced to a string (`null`/`undefined` become `""`). */
  @property()
  get value(): string {
    return this._value;
  }
  set value(value: string) {
    this._value = toControlValue(value);
  }
  @property({ converter: booleanAttribute, reflect: true }) required = false;
  /** Stops Enter in this field from submitting its form (native implicit submission). */
  @property({ converter: booleanAttribute, attribute: "no-implicit-submit" }) noImplicitSubmit =
    false;
  @property({ converter: booleanAttribute, reflect: true }) disabled = false;
  @property({ converter: booleanAttribute, reflect: true }) readonly = false;
  /** Size preset: `tiny` | `small` | `regular` | `medium` | `big`. Equal names give equal heights across every form control and `<loomi-button>`. */
  @property() size: LoomiSize = "regular";
  @property() variant: LoomiPasswordVariant = "default";
  @property() prefix = "";
  @property({ attribute: "prefix-options" }) prefixOptions = "";
  @property({ attribute: "prefix-value" }) prefixValue = "";
  @property({ attribute: "prefix-icon" }) prefixIcon = "";
  @property({ type: Boolean, attribute: "transparent-prefix", converter: booleanAttribute })
  transparentPrefix = true;
  @property({ converter: booleanAttribute }) viewable = true;
  @property({ converter: booleanAttribute }) clearable = false;
  @property() strength = "";
  @property({ attribute: "strength-color" }) strengthColor = "";
  @property({ attribute: "error-message" }) errorMessage = "";
  @property({ converter: booleanAttribute, attribute: "show-error-inline" }) showErrorInline =
    false;
  @property({ converter: booleanAttribute, attribute: "show-placeholder-always" })
  showPlaceholderAlways = false;
  @property({ converter: booleanAttribute, reflect: true }) invalid = false;
  /**
   * An error supplied from outside the component (a server-side rejection). Shows the field
   * invalid with this message below it straight away, sets a `customError` validity, and
   * clears itself as soon as the user edits the value.
   */
  @property() error = "";

  @state() private revealed = false;
  @state() private prefixOpen = false;
  @query(".loomi-affix-dropdown") private floatAnchorEl?: HTMLElement;
  @query(".loomi-affix-panel") private floatPanelEl?: HTMLElement;
  private floating?: LoomiFloatingPanelHandle;

  @query("input") private inputEl!: HTMLInputElement;

  /**
   * Inserts `text` at the caret, replacing any selected text, as if typed, then fires
   * `input`. The inner field keeps its caret while focus is elsewhere, so this works from
   * an external toolbar button.
   */
  insertText(text: string): void {
    if (!this.inputEl || this.isDisabled || this.readonly) return;
    insertTextAtCaret(this.inputEl, text);
  }

  /** Start of the selection in the inner field, as on a native input. */
  get selectionStart(): number | null {
    return this.inputEl?.selectionStart ?? null;
  }
  set selectionStart(value: number | null) {
    if (this.inputEl) this.inputEl.selectionStart = value;
  }

  /** End of the selection in the inner field, as on a native input. */
  get selectionEnd(): number | null {
    return this.inputEl?.selectionEnd ?? null;
  }
  set selectionEnd(value: number | null) {
    if (this.inputEl) this.inputEl.selectionEnd = value;
  }

  /** Selects a range in the inner field, as on a native input. */
  setSelectionRange(
    start: number | null,
    end: number | null,
    direction?: "forward" | "backward" | "none",
  ): void {
    this.inputEl?.setSelectionRange(start, end, direction);
  }

  private cleanupClickOutside?: () => void;

  override connectedCallback(): void {
    if (!this.hasUpdated) this.initialValue = this.value;
    super.connectedCallback();
    this.cleanupClickOutside = onClickOutside(this, () => {
      if (this.prefixOpen) this.prefixOpen = false;
    });
  }

  formResetCallback(): void {
    this.value = this.initialValue;
    this.validationVisible = false;
    this.invalid = false;
    this.error = "";
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.releaseFloatingPanel();
    this.cleanupClickOutside?.();
  }

  override willUpdate(_changed: PropertyValues<this>): void {
    this.internals.setFormValue(this.value);
    this.syncValidity();
  }

  override focus(): void {
    this.inputEl?.focus();
  }

  clear(): void {
    this.value = "";
    this.internals.setFormValue("");
    this.emit("input");
    this.emit("change");
    this.focus();
  }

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
    const empty = this.required && !this.isDisabled && !this.readonly && this.value.trim() === "";
    const weak =
      !empty &&
      !this.isDisabled &&
      !this.readonly &&
      this.strengthRequirements().some((requirement) => !requirement.met);
    const external = this.error.trim() !== "";
    const wasInvalid = this.invalid;
    this.invalid = external || ((empty || weak) && showInvalid);
    const validity = external || weak ? { customError: true } : empty ? { valueMissing: true } : {};
    const message = external
      ? this.error
      : empty
        ? this.errorMessage || loomiT("validation.requiredField", {}, this.locale)
        : weak
          ? this.errorMessage || "Password does not meet the strength requirements."
          : "";
    if (this.inputEl) this.internals.setValidity(validity, message, this.inputEl);
    else this.internals.setValidity(validity, message);

    if (this.invalid && !external && !wasInvalid && !this.showErrorInline && message) {
      // Lazy import — see @loomidev/input's syncValidity for the rationale.
      void import("@loomidev/notification").then(({ showLoomiNotification }) =>
        showLoomiNotification(
          this.label,
          message,
          "error",
          undefined,
          `loomi-password-validation-${this.name || this.instanceId}`,
        ),
      );
    }

    return !empty && !weak && !external;
  }

  private showValidation(): void {
    this.validationVisible = true;
    this.syncValidity(true);
  }

  private emit(type: "input" | "change"): void {
    this.dispatchEvent(new Event(type, { bubbles: true, composed: true }));
  }

  /** Enter submits the owning form, like a native single-line `<input>`. */
  private onFieldKeydown = (e: KeyboardEvent): void => {
    implicitlySubmit(e, this.internals, { disabled: this.noImplicitSubmit });
  };

  private onInput = (e: Event): void => {
    // The native `input` event is composed and would reach the host as a second `input`;
    // this component re-fires its own once `value` is up to date.
    e.stopPropagation();
    this.value = (e.target as HTMLInputElement).value;
    this.error = "";
    if (this.invalid) this.validate();
    this.emit("input");
  };

  private onChange = (): void => {
    this.emit("change");
  };

  private renderIcon(name: string, cls = "loomi-icon"): TemplateResult | typeof nothing {
    if (!hasLoomiIcon(name)) return nothing;
    return html`<svg class=${cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${loomiIcon(name)}</svg>`;
  }

  private parseOptions(options: string): string[] {
    const trimmed = options.trim();
    if (!trimmed) return [];

    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed))
          return parsed.map((option) => String(option).trim()).filter(Boolean);
      } catch {
        // Fall through to simple delimited parsing.
      }
    }

    return trimmed
      .split(/[|,]/)
      .map((option) => option.trim())
      .filter(Boolean);
  }

  private selectedPrefix(options: string[]): string {
    return this.prefixValue || this.prefix || options[0] || "";
  }

  private togglePrefixOpen(): void {
    if (this.isDisabled || this.readonly) return;
    this.prefixOpen = !this.prefixOpen;
  }

  private choosePrefix(value: string): void {
    this.prefixValue = value;
    this.prefix = value;
    this.prefixOpen = false;
    this.dispatchEvent(
      new CustomEvent("loomi-prefix-change", { detail: { value }, bubbles: true, composed: true }),
    );
  }

  private onPrefixTriggerKeydown = (e: KeyboardEvent): void => {
    if (e.key === "Escape" && this.prefixOpen) {
      e.preventDefault();
      this.prefixOpen = false;
    }
  };

  private renderPrefixDropdown(options: string[]): TemplateResult {
    const value = this.selectedPrefix(options);
    return html`<span class="loomi-affix-dropdown ${this.prefixOpen ? "open" : ""}">
      <button
        type="button"
        class="loomi-affix-trigger"
        aria-haspopup="listbox"
        aria-expanded=${this.prefixOpen ? "true" : "false"}
        aria-label="prefix"
        ?disabled=${this.isDisabled || this.readonly}
        @click=${() => this.togglePrefixOpen()}
        @keydown=${this.onPrefixTriggerKeydown}
      >
        <span class="loomi-affix-value">${value}</span>
        ${this.renderIcon("chevron-down", "loomi-affix-chevron")}
      </button>
      ${
        this.prefixOpen
          ? html`<div class="loomi-affix-panel" popover="manual" role="listbox">
            ${options.map(
              (option) => html`<div
                class="loomi-affix-option ${option === value ? "selected" : ""}"
                role="option"
                aria-selected=${option === value ? "true" : "false"}
                @click=${() => this.choosePrefix(option)}
              >
                <span>${option}</span>
                ${option === value ? this.renderIcon("check", "loomi-affix-check") : nothing}
              </div>`,
            )}
          </div>`
          : nothing
      }
    </span>`;
  }

  private renderPrefix(): TemplateResult | typeof nothing {
    const options = this.parseOptions(this.prefixOptions);
    const hasPrefix = this.prefix || this.prefixIcon || options.length > 0;
    if (!hasPrefix) return nothing;
    const cls = `loomi-prefix${this.transparentPrefix ? "" : " loomi-affix-solid"}`;
    return html`<span class=${cls}>
      <slot name="prefix">${options.length > 0 ? this.renderPrefixDropdown(options) : this.prefixIcon ? this.renderIcon(this.prefixIcon) : this.prefix}</slot>
    </span>`;
  }

  private renderSuffix(): TemplateResult | typeof nothing {
    const showClear = this.clearable && this.value !== "" && !this.isDisabled && !this.readonly;
    const showReveal = this.viewable;
    if (!showClear && !showReveal) return nothing;

    return html`<span class="loomi-suffix">
      ${
        showClear
          ? html`<button type="button" class="loomi-iconbtn" aria-label=${loomiT("common.clear", {}, this.locale)} @click=${this.clear}>${this.renderIcon("x-circle")}</button>`
          : nothing
      }
      ${
        showReveal
          ? html`<button type="button" class="loomi-iconbtn" aria-label=${loomiT("input.togglePassword", {}, this.locale)} @click=${() => (this.revealed = !this.revealed)}>${this.renderIcon(this.revealed ? "eye-slash" : "eye")}</button>`
          : nothing
      }
    </span>`;
  }

  private strengthRequirements(): StrengthRequirement[] {
    const tokens = STRENGTH_ORDER.filter((token) => this.strength.includes(token));
    return tokens.map((token) => {
      if (token === "A")
        return {
          token,
          label: loomiT("password.uppercase", {}, this.locale),
          met: /[A-Z]/.test(this.value),
        };
      if (token === "a")
        return {
          token,
          label: loomiT("password.lowercase", {}, this.locale),
          met: /[a-z]/.test(this.value),
        };
      if (token === "1")
        return {
          token,
          label: loomiT("password.number", {}, this.locale),
          met: /[0-9]/.test(this.value),
        };
      return {
        token,
        label: loomiT("password.special", {}, this.locale),
        met: /[^A-Za-z0-9]/.test(this.value),
      };
    });
  }

  private renderStrength(): TemplateResult | typeof nothing {
    const requirements = this.strengthRequirements();
    if (requirements.length === 0) return nothing;

    const style = this.strengthColor ? `--loomi-password-strength-color:${this.strengthColor}` : "";
    return html`<ul class="loomi-strength" aria-label=${loomiT("password.requirements", {}, this.locale)} style=${style}>
      ${requirements.map(
        (requirement) => html`<li class="loomi-strength-item ${requirement.met ? "met" : ""}">
          <span class="loomi-strength-check">${this.renderIcon("check-circle")}</span>
          <span>${requirement.label}</span>
        </li>`,
      )}
    </ul>`;
  }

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
    if (!this.prefixOpen || !anchor || !panel) {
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
    const topLabel = !!this.label && this.labelPosition === "top";
    const hasLabel = !!this.label && !topLabel;
    const ariaLabel = hasLabel
      ? this.label
      : !this.label && (this.accessibilityLabel || this.hostAriaLabel)
        ? this.accessibilityLabel || this.hostAriaLabel
        : nothing;
    const forceFloat = hasLabel && this.showPlaceholderAlways;
    const placeholderAttr = hasLabel && !this.showPlaceholderAlways ? " " : this.placeholder || " ";
    const errorText = this.error.trim()
      ? this.error
      : this.invalid && this.showErrorInline
        ? this.errorMessage
        : "";

    return html`
      ${
        topLabel
          ? html`<label class="loomi-top-label" part="label" for="loomi-control">${this.label}${this.required ? html`<span class="loomi-req">*</span>` : nothing}</label>`
          : nothing
      }
      <div class="loomi-field size-${resolveLoomiSize(this.size, LOOMI_CONTROL_SIZES)} variant-${this.variant} ${forceFloat ? "force-float" : ""}" part="field">
        ${this.renderPrefix()}
        <span class="loomi-inputwrap">
          <input
            class="loomi-input"
            part="input"
            .value=${live(this.value)}
            type=${this.revealed ? "text" : "password"}
            name=${this.name || nothing}
            placeholder=${placeholderAttr}
            ?disabled=${this.isDisabled}
            ?readonly=${this.readonly}
            ?required=${this.required}
            id="loomi-control"
            aria-label=${ariaLabel}
            aria-invalid=${this.invalid ? "true" : "false"}
            aria-describedby=${errorText ? "loomi-error" : nothing}
            @input=${this.onInput}
            @change=${this.onChange}
            @keydown=${this.onFieldKeydown}
            @blur=${this.showValidation}
          />
          ${hasLabel ? html`<label class="loomi-label">${this.label}${this.required ? html`<span class="loomi-req">*</span>` : nothing}</label>` : nothing}
        </span>
        ${this.renderSuffix()}
      </div>
      ${errorText ? html`<p class="loomi-error loomi-field-error" id="loomi-error" part="error">${errorText}</p>` : nothing}
      ${this.renderStrength()}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-password": LoomiPassword;
  }

  interface HTMLElementEventMap {
    // Also dispatched by <loomi-input> — the inline literal detail type must
    // stay identical there for the two global augmentations to merge.
    "loomi-prefix-change": CustomEvent<{ value: string }>;
  }
}

submitValueOnSet(LoomiPassword, ["value"]);
