import { html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { live } from "lit/directives/live.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import {
  LoomiElement,
  controlSizeStyles,
  fieldStyles,
  loomiT,
  randomSuffix,
  themeStyles,
  type LoomiTextFieldLabelPosition,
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
import "@loomidev/popover";
import { hasLoomiIcon, loomiIcon, provideLoomiIcons } from "@loomidev/icons";
import xCircleIcon from "@loomidev/icons/heroicons/outline/x-circle.js";
import informationCircleIcon from "@loomidev/icons/heroicons/outline/information-circle.js";
import { componentStyles } from "./generated/styles.css.js";

// This component's own icons ship inline so they render on first paint; any other
// `icon` name loads on demand.
provideLoomiIcons({ "x-circle": xCircleIcon, "information-circle": informationCircleIcon });

export type LoomiInputType = "text" | "email" | "password" | "search" | "tel" | "url";
export type LoomiInputVariant = "default" | "minimal";
export type LoomiInputDynamicMask = "" | "creditcard" | "credit-card" | ((input: string) => string);

const MASK_TOKEN_TESTS: Record<string, (char: string) => boolean> = {
  "9": (char) => /[0-9]/.test(char),
  a: (char) => /[A-Za-z]/.test(char),
  "*": () => true,
};

const CREDIT_CARD_MASK = "9999 9999 9999 9999";
const AMEX_CARD_MASK = "9999 999999 99999";
const booleanAttribute = {
  fromAttribute(value: string | null): boolean {
    return value !== null && value.toLowerCase() !== "false";
  },
  toAttribute(value: boolean): string | null {
    return value ? "" : null;
  },
};

/** One `prefix-options` / `suffix-options` entry: submitted value and shown label. */
interface AffixOption {
  value: string;
  label: string;
}

/**
 * `<loomi-input>` — a themeable text input with a floating label, text/icon
 * prefixes & suffixes, contextual hints, clearable field, numeric filtering and
 * inline validation. Form-associated: its value submits with the surrounding form.
 *
 * @slot prefix - Custom prefix content (overrides the `prefix`/`prefix-icon` attributes).
 * @slot suffix - Custom suffix content.
 * @csspart field - The bordered field container.
 * @csspart input - The native `<input>`.
 * @fires input - Native input event (composed).
 * @fires change - Native change event (composed).
 * @fires loomi-prefix-change - `detail: { value }` when the prefix dropdown selection changes.
 * @fires loomi-suffix-change - `detail: { value }` when the suffix dropdown selection changes.
 */
@customElement("loomi-input")
export class LoomiInput extends LoomiElement {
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
  /** Falls back to a stable per-instance id when `name` is blank, so a `loomi-notification` toast (see `syncValidity`) re-renders in place across repeated validation failures instead of stacking. */
  private readonly instanceId = randomSuffix();

  @property({ reflect: true }) name = "";
  @property() type: LoomiInputType = "text";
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
  /** Passed to the inner `<input>`, e.g. `off`, `name`, `email`, `one-time-code`. Unset leaves it to the browser. */
  @property() autocomplete = "";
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
  @property({ converter: booleanAttribute }) numeric = false;
  @property({ converter: booleanAttribute, attribute: "with-dots" }) withDots = true;
  @property() mask = "";
  @property({ attribute: "dynamic-mask" }) dynamicMask: LoomiInputDynamicMask = "";
  @property() min = "";
  @property() max = "";
  /** Size preset: `tiny` | `small` | `regular` | `medium` | `big`. Equal names give equal heights across every form control and `<loomi-button>`. */
  @property() size: LoomiSize = "regular";
  @property() variant: LoomiInputVariant = "default";
  @property() prefix = "";
  @property() suffix = "";
  @property({ attribute: "prefix-options" }) prefixOptions = "";
  @property({ attribute: "suffix-options" }) suffixOptions = "";
  @property({ attribute: "prefix-value" }) prefixValue = "";
  @property({ attribute: "suffix-value" }) suffixValue = "";
  /** Submit the selected `prefix-options` value with the form under this name. */
  @property({ attribute: "prefix-name" }) prefixName = "";
  /** Submit the selected `suffix-options` value with the form under this name. */
  @property({ attribute: "suffix-name" }) suffixName = "";
  @property({ attribute: "prefix-icon" }) prefixIcon = "";
  @property({ attribute: "suffix-icon" }) suffixIcon = "";
  @property({ type: Boolean, attribute: "transparent-prefix", converter: booleanAttribute })
  transparentPrefix = true;
  @property({ type: Boolean, attribute: "transparent-suffix", converter: booleanAttribute })
  transparentSuffix = true;
  @property({ converter: booleanAttribute }) viewable = false;
  @property({ converter: booleanAttribute }) clearable = false;
  @property() hint = "";
  @property({ attribute: "error-message" }) errorMessage = "";
  @property({ converter: booleanAttribute, attribute: "show-error-inline" }) showErrorInline =
    false;
  @property({ converter: booleanAttribute, attribute: "show-placeholder-always" })
  showPlaceholderAlways = false;
  @property({ type: Boolean, attribute: "show-focus-ring", converter: booleanAttribute })
  showFocusRing = true;

  @property({ converter: booleanAttribute, reflect: true }) invalid = false;
  /**
   * An error supplied from outside the component (a server-side rejection, a failed async
   * check). Shows the field invalid with this message below it straight away, sets a
   * `customError` validity, and clears itself as soon as the user edits the value.
   */
  @property() error = "";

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

  override connectedCallback(): void {
    if (!this.hasUpdated) this.initialValue = this.value;
    super.connectedCallback();
  }

  formResetCallback(): void {
    this.value = this.initialValue;
    this.validationVisible = false;
    this.invalid = false;
    this.error = "";
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (
      changed.has("value") ||
      changed.has("numeric") ||
      changed.has("withDots") ||
      changed.has("mask") ||
      changed.has("dynamicMask")
    ) {
      // A throwing mask (a custom `dynamicMask` function, say) must never leave the field
      // unrendered: fall back to the raw value and say why.
      try {
        this.value = this.normalizeValue(this.value);
      } catch (error) {
        console.warn("[loomi-input] Couldn't normalise the value; keeping it as typed.", error);
      }
    }

    this.syncFormValue();
    this.syncValidity();
  }

  /**
   * The field's own value, plus the selected affixes when `prefix-name` / `suffix-name`
   * are set. Several entries need a FormData, which (unlike a string) carries its own
   * names, so the field's `name` is added explicitly.
   */
  private syncFormValue(): void {
    const prefix = this.prefixName ? this.affixFormValue("prefix") : undefined;
    const suffix = this.suffixName ? this.affixFormValue("suffix") : undefined;
    if (prefix === undefined && suffix === undefined) {
      this.internals.setFormValue(this.value);
      return;
    }
    const data = new FormData();
    if (this.name) data.append(this.name, this.value);
    if (prefix !== undefined) data.append(this.prefixName, prefix);
    if (suffix !== undefined) data.append(this.suffixName, suffix);
    this.internals.setFormValue(data, this.value);
  }

  /** The selected affix's value, or `undefined` when that side has no options. */
  private affixFormValue(kind: "prefix" | "suffix"): string | undefined {
    const options = this.parseOptions(kind === "prefix" ? this.prefixOptions : this.suffixOptions);
    if (!options.length) return undefined;
    return this.selectedAffix(kind, options);
  }

  /** Focus the underlying input. */
  override focus(): void {
    this.inputEl?.focus();
  }

  /** Clear the field. */
  clear(): void {
    this.value = "";
    this.syncFormValue();
    this.emit("input");
    this.emit("change");
    this.focus();
  }

  /**
   * Run the required-field check right now, independent of blur. Sets the reflected
   * `invalid` attribute to match — which drives the red field border in CSS regardless of
   * whether `error-message` is set — and, when it just became invalid, surfaces
   * `error-message` (if any): inline below the field when `show-error-inline` is set,
   * otherwise as a `loomi-notification` toast. Returns `true` when the field passes (or
   * isn't `required`), `false` otherwise. Call this yourself before a manual submit or API
   * call; a `blur` on the field already triggers the same check automatically.
   */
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
    const external = this.error.trim() !== "";
    const wasInvalid = this.invalid;
    this.invalid = external || (empty && showInvalid);
    const validity = external ? { customError: true } : empty ? { valueMissing: true } : {};
    const message = external
      ? this.error
      : empty
        ? this.errorMessage || loomiT("validation.requiredField", {}, this.locale)
        : "";
    if (this.inputEl) this.internals.setValidity(validity, message, this.inputEl);
    else this.internals.setValidity(validity, message);

    // Inline display (`.loomi-error`, in render()) only covers `show-error-inline`. When
    // it's off, surface the same message as a toast instead of silently dropping it — only
    // on the valid→invalid transition, so re-validating while already invalid (e.g. typing
    // into an empty required field) doesn't spam a new toast on every keystroke.
    if (this.invalid && !external && !wasInvalid && !this.showErrorInline && this.errorMessage) {
      // Lazy import: apps that render errors inline (or never fail validation) don't load the toast system.
      void import("@loomidev/notification").then(({ showLoomiNotification }) =>
        showLoomiNotification(
          this.label,
          this.errorMessage,
          "error",
          undefined,
          `loomi-input-validation-${this.name || this.instanceId}`,
        ),
      );
    }
    return !empty && !external;
  }

  private showValidation(): void {
    this.validationVisible = true;
    this.syncValidity(true);
  }

  private emit(type: "input" | "change"): void {
    this.dispatchEvent(new Event(type, { bubbles: true, composed: true }));
  }

  private sanitizeNumeric(raw: string): string {
    if (!this.numeric) return raw;
    let v = raw.replace(this.withDots ? /[^0-9.]/g : /[^0-9]/g, "");
    if (this.withDots) {
      const i = v.indexOf(".");
      if (i !== -1) v = v.slice(0, i + 1) + v.slice(i + 1).replace(/\./g, "");
    }
    return v;
  }

  private normalizeValue(raw: string): string {
    const clean = this.sanitizeNumeric(raw);
    const mask = this.resolveMask(clean);
    return mask ? this.applyMask(clean, mask) : clean;
  }

  private resolveMask(input: string): string {
    if (typeof this.dynamicMask === "function") return this.dynamicMask(input);

    if (this.isCreditCardMask(this.dynamicMask) || this.isCreditCardMask(this.mask)) {
      const digits = input.replace(/\D/g, "");
      return digits.startsWith("34") || digits.startsWith("37") ? AMEX_CARD_MASK : CREDIT_CARD_MASK;
    }

    return this.mask;
  }

  private isCreditCardMask(mask: LoomiInputDynamicMask | string): boolean {
    return typeof mask === "string" && (mask === "creditcard" || mask === "credit-card");
  }

  private applyMask(raw: string, mask: string): string {
    let result = "";
    let rawIndex = 0;

    for (const maskChar of mask) {
      const tokenTest = MASK_TOKEN_TESTS[maskChar];

      if (!tokenTest) {
        if (raw[rawIndex] === maskChar) rawIndex += 1;
        if (this.hasRemainingTokenInput(raw, rawIndex, mask)) result += maskChar;
        continue;
      }

      while (rawIndex < raw.length) {
        const rawChar = raw[rawIndex++];
        if (tokenTest(rawChar)) {
          result += rawChar;
          break;
        }
      }

      if (rawIndex >= raw.length) break;
    }

    return result;
  }

  private hasRemainingTokenInput(raw: string, startIndex: number, mask: string): boolean {
    const tokenTests = Array.from(
      new Set(
        mask
          .split("")
          .map((char) => MASK_TOKEN_TESTS[char])
          .filter(Boolean),
      ),
    );
    return raw
      .slice(startIndex)
      .split("")
      .some((char) => tokenTests.some((tokenTest) => tokenTest(char)));
  }

  /** Enter submits the owning form, like a native single-line `<input>`. */
  private onFieldKeydown = (e: KeyboardEvent): void => {
    implicitlySubmit(e, this.internals, { disabled: this.noImplicitSubmit });
  };

  private onInput = (e: Event): void => {
    // The native `input` event is composed and would reach the host as a second `input`;
    // this component re-fires its own once `value` is up to date.
    e.stopPropagation();
    const el = e.target as HTMLInputElement;
    const clean = this.normalizeValue(el.value);
    if (clean !== el.value) el.value = clean;
    this.value = el.value;
    this.error = "";
    if (this.invalid) this.validate();
    this.emit("input");
  };

  private onChange = (): void => {
    if (this.numeric && this.value !== "") {
      let n = parseFloat(this.value);
      if (!Number.isNaN(n)) {
        if (this.min !== "" && n < parseFloat(this.min)) n = parseFloat(this.min);
        if (this.max !== "" && n > parseFloat(this.max)) n = parseFloat(this.max);
        this.value = String(n);
      }
    }
    this.emit("change");
  };

  private renderIcon(name: string, cls = "loomi-icon"): TemplateResult | typeof nothing {
    if (!hasLoomiIcon(name)) return nothing;
    return html`<svg class=${cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${loomiIcon(name)}</svg>`;
  }

  /**
   * Affix options: `kg|g|lb` (or comma-separated), a JSON array of strings, a JSON array
   * of `{ value, label }` objects, or a JSON object mapping value to label. The value is
   * what's submitted and reported; the label is what's shown.
   */
  private parseOptions(options: string): AffixOption[] {
    const trimmed = options.trim();
    if (!trimmed) return [];

    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      try {
        const parsed: unknown = JSON.parse(trimmed);
        const entries: unknown[] = Array.isArray(parsed)
          ? parsed
          : parsed && typeof parsed === "object"
            ? Object.entries(parsed).map(([value, label]) => ({ value, label }))
            : [];
        return entries
          .map((option): AffixOption => {
            if (option && typeof option === "object") {
              const o = option as { value?: unknown; label?: unknown };
              const value = String(o.value ?? o.label ?? "").trim();
              return { value, label: String(o.label ?? value).trim() || value };
            }
            const value = String(option).trim();
            return { value, label: value };
          })
          .filter((o) => o.value !== "");
      } catch {
        // Fall through to simple delimited parsing.
      }
    }

    return trimmed
      .split(/[|,]/)
      .map((option) => option.trim())
      .filter(Boolean)
      .map((value) => ({ value, label: value }));
  }

  private selectedAffix(kind: "prefix" | "suffix", options: AffixOption[]): string {
    const explicit = kind === "prefix" ? this.prefixValue : this.suffixValue;
    const text = kind === "prefix" ? this.prefix : this.suffix;
    // `prefix`/`suffix` text may name an option by its label; resolve it to the value.
    const fromText = text
      ? (options.find((o) => o.value === text || o.label === text)?.value ?? "")
      : "";
    return explicit || fromText || options[0]?.value || "";
  }

  private onAffixChange(kind: "prefix" | "suffix", e: Event): void {
    const value = (e.target as HTMLSelectElement).value;
    if (kind === "prefix") {
      this.prefixValue = value;
      this.prefix = value;
    } else {
      this.suffixValue = value;
      this.suffix = value;
    }
    // Listeners may read the form straight away (and submit it), so update it first.
    this.syncFormValue();

    this.dispatchEvent(
      new CustomEvent(`loomi-${kind}-change`, {
        detail: { value },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private renderAffixSelect(kind: "prefix" | "suffix", options: AffixOption[]): TemplateResult {
    const value = this.selectedAffix(kind, options);
    return html`<select class="loomi-affix-select" .value=${value} aria-label=${kind} @input=${(e: Event) => e.stopPropagation()} @change=${(e: Event) => this.onAffixChange(kind, e)}>
      ${options.map((option) => html`<option value=${option.value} ?selected=${option.value === value}>${option.label}</option>`)}
    </select>`;
  }

  private hintKey(): string {
    const value = this.hint.trim();
    return value.endsWith(".html") ? value.slice(0, -5) : value.replace(/^#/, "");
  }

  private escapeSelector(value: string): string {
    return globalThis.CSS?.escape ? globalThis.CSS.escape(value) : value.replace(/["\\]/g, "\\$&");
  }

  private hintSourceHtml(): string | undefined {
    const key = this.hintKey();
    if (!key) return undefined;
    const source = document.querySelector<HTMLElement>(`[data-hint="${this.escapeSelector(key)}"]`);
    return source?.innerHTML;
  }

  private renderHint(): TemplateResult | typeof nothing {
    if (!this.hint.trim()) return nothing;
    const helpIcon = this.renderIcon("help-circle");
    const sourceHtml = this.hintSourceHtml();

    return html`<loomi-popover class="loomi-hint-popover" placement="top" .width=${280}>
      <button type="button" slot="trigger" class="loomi-iconbtn" aria-label=${loomiT("input.showHint", {}, this.locale)}>
        ${helpIcon === nothing ? this.renderIcon("information-circle") : helpIcon}
      </button>
      <span class="loomi-hint-content">${sourceHtml === undefined ? this.hint : unsafeHTML(sourceHtml)}</span>
    </loomi-popover>`;
  }

  private renderPrefix(): TemplateResult | typeof nothing {
    const options = this.parseOptions(this.prefixOptions);
    const hasPrefix = this.prefix || this.prefixIcon || options.length > 0;
    if (!hasPrefix) return nothing;
    const cls = `loomi-prefix${this.transparentPrefix ? "" : " loomi-affix-solid"}`;
    return html`<span class=${cls}>
      <slot name="prefix">${options.length > 0 ? this.renderAffixSelect("prefix", options) : this.prefixIcon ? this.renderIcon(this.prefixIcon) : this.prefix}</slot>
    </span>`;
  }

  private renderSuffix(): TemplateResult | typeof nothing {
    const options = this.parseOptions(this.suffixOptions);
    const showClear = this.clearable && this.value !== "" && !this.isDisabled && !this.readonly;
    const hasSuffix =
      this.suffix || this.suffixIcon || options.length > 0 || showClear || this.hint;
    if (!hasSuffix) return nothing;
    const cls = `loomi-suffix${this.transparentSuffix ? "" : " loomi-affix-solid"}`;
    return html`<span class=${cls}>
      ${
        showClear
          ? html`<button type="button" class="loomi-iconbtn" aria-label=${loomiT("common.clear", {}, this.locale)} @click=${this.clear}>${this.renderIcon("x-circle")}</button>`
          : nothing
      }
      <slot name="suffix">${options.length > 0 ? this.renderAffixSelect("suffix", options) : this.suffixIcon ? this.renderIcon(this.suffixIcon) : this.suffix}</slot>
      ${this.renderHint()}
    </span>`;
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
      <div class="loomi-field size-${resolveLoomiSize(this.size, LOOMI_CONTROL_SIZES)} variant-${this.variant} ${forceFloat ? "force-float" : ""} ${this.showFocusRing ? "" : "no-focus-ring"}" part="field">
        ${this.renderPrefix()}
        <span class="loomi-inputwrap">
          <input
            class="loomi-input"
            part="input"
            .value=${live(this.value)}
            type=${this.type}
            name=${this.name || nothing}
            placeholder=${placeholderAttr}
            inputmode=${this.numeric ? "decimal" : nothing}
            autocomplete=${this.autocomplete || nothing}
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
          ${
            hasLabel
              ? html`<label class="loomi-label">${this.label}${this.required ? html`<span class="loomi-req">*</span>` : nothing}</label>`
              : nothing
          }
        </span>
        ${this.renderSuffix()}
      </div>
      ${errorText ? html`<p class="loomi-error loomi-field-error" id="loomi-error" part="error">${errorText}</p>` : nothing}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-input": LoomiInput;
  }

  interface HTMLElementEventMap {
    // `loomi-prefix-change` is also dispatched by <loomi-password> — the inline
    // literal detail type must stay identical there for the two global
    // augmentations to merge.
    "loomi-prefix-change": CustomEvent<{ value: string }>;
    "loomi-suffix-change": CustomEvent<{ value: string }>;
  }
}

submitValueOnSet(LoomiInput, ["value"]);
