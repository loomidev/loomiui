import { html, nothing, svg, type TemplateResult } from "lit";
import { customElement, property, state, queryAll } from "lit/decorators.js";
import { live } from "lit/directives/live.js";
import {
  LoomiElement,
  loomiDefaultText,
  loomiStyles,
  fieldTopLabelStyles,
  loomiTopLabel,
  TOP_LABEL_ID,
  type LoomiTextFieldLabelPosition,
  loomiT,
  randomSuffix,
  resolveLoomiSize,
  type LoomiSize,
  type LoomiSizeSupport,
  implicitlySubmit,
  LoomiFieldErrorController,
  booleanAttribute,
  attachFormInternals,
  readFormValue,
  type LoomiFormValue,
  submitValueOnSet,
} from "@loomidev/core";
import { componentStyles } from "./generated/styles.css.js";
const DEFAULT_ERROR_MESSAGE = "Verification code is invalid";

const CHECK = svg`<path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />`;

export type LoomiOtpVariant = "default" | "minimal";

/** Which characters each box accepts. `numeric` (default) matches the classic PIN behavior. */
export type LoomiOtpType = "numeric" | "alphanumeric" | "text";

const OTP_SIZES = ["regular", "big"] as const satisfies readonly LoomiSize[];

/** Per-`type` filter for a single typed/pasted character. Applied to input and paste alike. */
const OTP_STRIP: Record<LoomiOtpType, RegExp> = {
  numeric: /[^0-9]/g,
  alphanumeric: /[^A-Za-z0-9]/g,
  text: /\s/g,
};

/**
 * `<loomi-otp>` — a one-time-passcode input of N boxes with auto-advance and paste support.
 * Form-associated: submits the joined code under `name`. `type` controls the accepted
 * characters: `numeric` (default, digits only — the classic PIN), `alphanumeric`, or `text`.
 *
 * @fires input - Fired on every user edit (typing, deleting or pasting), after `value` has
 *   updated (composed).
 * @fires change - Fired when focus leaves the boxes after the code changed (composed).
 * @fires loomi-verify - `detail: { code, pin }` when the last box is filled (`pin` is a
 *   deprecated alias of `code`).
 * @cssprop --loomi-otp-size - Largest width and height of each digit box. With `fluid`, boxes can shrink below it.
 */
@customElement("loomi-otp")
export class LoomiOtp extends LoomiElement {
  static override styles = loomiStyles(fieldTopLabelStyles, componentStyles);

  /** Size names this component supports, from the canonical `LoomiSize` scale. */
  static readonly supportedSizes = { size: OTP_SIZES } satisfies LoomiSizeSupport;
  static formAssociated = true;
  /** Counts as a field that blocks implicit submission, like a native text `<input>`. */
  static blocksImplicitSubmission = true;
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
  /** Falls back to a stable per-instance id when `name` is blank, so a `loomi-notification` toast (see `showError`) re-renders in place across repeated validation failures instead of stacking. */
  private readonly instanceId = randomSuffix();

  @property({ reflect: true }) name = "";
  /**
   * Shown above the boxes with \`label-position="top"\`, where it also names the group;
   * otherwise only the title of the error toast.
   */
  @property() label = "";
  /** \`top\` shows \`label\` above the boxes. The other values leave it hidden. */
  @property({ attribute: "label-position", reflect: true })
  labelPosition: LoomiTextFieldLabelPosition = "default";
  @property({ type: Number, attribute: "total-digits" }) totalDigits = 4;
  /** Digit box size: `regular` | `big`. */
  @property() size: LoomiSize = "regular";
  @property() variant: LoomiOtpVariant = "default";
  /** Accepted characters: `numeric` (default) | `alphanumeric` | `text`. */
  @property() type: LoomiOtpType = "numeric";
  /** Show a divider between the two halves of the code. */
  @property({ converter: booleanAttribute, reflect: true, attribute: "show-separator" })
  showSeparator = false;
  /**
   * Shrink the boxes evenly so the whole row fits the host's width, never growing past
   * the \`size\` (or \`--loomi-otp-size\`) maximum. The gap stays fixed.
   */
  @property({ converter: booleanAttribute, reflect: true }) fluid = false;
  @property({ converter: booleanAttribute, attribute: "hide-digits" }) hideDigits = false;
  /** Stops Enter from submitting the owning form once every box is filled. */
  @property({ converter: booleanAttribute, attribute: "no-implicit-submit" }) noImplicitSubmit =
    false;
  @property({ attribute: "error-message" }) errorMessage: string = DEFAULT_ERROR_MESSAGE;
  @property({ converter: booleanAttribute, attribute: "show-error-inline" }) showErrorInline =
    false;
  @property() locale = "";
  @property({ converter: booleanAttribute, reflect: true }) invalid = false;
  /** Show a spinner in place of the (empty) status slot while an async check is in flight. */
  @property({ converter: booleanAttribute, reflect: true }) validating = false;
  /** Show a green checkmark once an async check has passed. */
  @property({ converter: booleanAttribute, reflect: true }) valid = false;

  @state() private digits: string[] = [];
  @queryAll("input") private boxes!: NodeListOf<HTMLInputElement>;

  /** The code as of the last `change` (or programmatic set); focus leaving fires `change` past it. */
  private committedCode = "";

  override connectedCallback(): void {
    super.connectedCallback();
    // Keep whatever is already entered (a `value` set before connecting, or a move in the
    // DOM), sized to the current box count.
    this.digits = Array.from({ length: this.totalDigits }, (_, i) => this.digits[i] ?? "");
  }

  formResetCallback(): void {
    this.digits = Array(this.totalDigits).fill("");
    this.committedCode = "";
    this.internals.setFormValue("");
    this.resetValidationState();
  }

  /** The current code. */
  get code(): string {
    return this.digits.join("");
  }

  /**
   * The current code — the same string the form submits. Setting it fills the boxes
   * (dropping characters `type` doesn't accept, and any beyond `total-digits`) without
   * firing `input`, `change` or `loomi-verify`, like setting a native input's `value`.
   */
  get value(): string {
    return this.code;
  }
  set value(value: string) {
    const chars = Array.from(String(value ?? "").replace(OTP_STRIP[this.type] ?? /$^/, "")).slice(
      0,
      this.totalDigits,
    );
    this.digits = Array.from({ length: this.totalDigits }, (_, i) => chars[i] ?? "");
    this.committedCode = this.code;
    this.internals.setFormValue(this.code);
  }

  /** @deprecated Use `code` instead. */
  get pin(): string {
    return this.code;
  }

  /** Clear all boxes and focus the first. */
  clear(): void {
    this.digits = Array(this.totalDigits).fill("");
    this.committedCode = "";
    this.internals.setFormValue("");
    this.resetValidationState();
    this.updateComplete.then(() => this.boxes[0]?.focus());
  }

  /** Show a spinner in the status slot while an async validation call is in flight. */
  startValidating(): void {
    this.invalid = false;
    this.valid = false;
    this.validating = true;
  }

  /** Show a green checkmark in the status slot once an async validation call passed. */
  showSuccess(): void {
    this.invalid = false;
    this.validating = false;
    this.valid = true;
  }

  /**
   * Show the error state: every box border turns red (regardless of `error-message`) and,
   * on the valid→invalid transition, `error-message` (or `message`, if passed) surfaces —
   * inline below the boxes when `show-error-inline` is set, otherwise as a
   * `loomi-notification` toast. Pass `message` to override `error-message` for this call.
   */
  showError(message?: string): void {
    if (message !== undefined) this.errorMessage = message;
    const wasInvalid = this.invalid;
    this.validating = false;
    this.valid = false;
    this.invalid = true;
    if (!wasInvalid && !this.showErrorInline && this.errorMessage) {
      // Lazy import — see @loomidev/input's syncValidity for the rationale.
      void import("@loomidev/notification").then(({ showLoomiNotification }) =>
        showLoomiNotification(
          this.label,
          this.resolvedErrorMessage(),
          "error",
          undefined,
          `loomi-otp-validation-${this.name || this.instanceId}`,
        ),
      );
    }
  }

  private resetValidationState(): void {
    this.invalid = false;
    this.valid = false;
    this.validating = false;
  }

  private resolvedErrorMessage(): string {
    return loomiDefaultText(
      this.errorMessage,
      DEFAULT_ERROR_MESSAGE,
      "otp.errorMessage",
      this.locale,
    );
  }

  private commit(): void {
    this.internals.setFormValue(this.code);
    if (this.code.length === this.totalDigits) {
      this.dispatchEvent(
        new CustomEvent("loomi-verify", {
          bubbles: true,
          composed: true,
          detail: { code: this.code, pin: this.code },
        }),
      );
    }
  }

  private get masked(): boolean {
    return this.hideDigits;
  }

  private get separatorIndex(): number {
    return Math.floor(this.totalDigits / 2);
  }

  private renderBox(i: number): TemplateResult {
    const value = this.digits[i] ?? "";
    return html`<span class="loomi-box-wrap">
      <input
        part="box"
        class="loomi-box variant-${this.variant} ${this.masked && value ? "is-masked" : ""}"
        type="text"
        inputmode=${this.type === "numeric" ? "numeric" : "text"}
        autocapitalize="off"
        autocomplete="one-time-code"
        maxlength="1"
        aria-label=${loomiT("otp.digitLabel", { number: i + 1 }, this.locale)}
        aria-invalid=${this.invalid ? "true" : "false"}
        ?disabled=${this.validating}
        .value=${live(value)}
        @input=${(e: Event) => this.onInput(i, e)}
        @keydown=${(e: KeyboardEvent) => this.onKeydown(i, e)}
      />
      ${this.masked && value ? html`<span class="loomi-dot" aria-hidden="true"></span>` : nothing}
    </span>`;
  }

  private onInput(i: number, e: Event): void {
    // The native `input` event is composed and would reach the host before `value` has
    // caught up; re-fire our own from the host once it has.
    e.stopPropagation();
    const input = e.target as HTMLInputElement;
    const ch = input.value.replace(OTP_STRIP[this.type], "").slice(-1);
    // Reflect the filtered value straight into the DOM: when a rejected keystroke leaves
    // `ch` unchanged from the current digit (e.g. "" → ""), Lit dedupes the `.value` binding
    // and would otherwise leave the rejected character visible in the box.
    input.value = ch;
    const next = [...this.digits];
    next[i] = ch;
    this.digits = next;
    if (this.invalid || this.valid || this.validating) this.resetValidationState();
    if (ch && i < this.totalDigits - 1) this.boxes[i + 1]?.focus();
    this.emit("input");
    this.commit();
  }

  private emit(type: "input" | "change"): void {
    this.dispatchEvent(new Event(type, { bubbles: true, composed: true }));
  }

  /** Focus moving between boxes stays inside the control; only leaving it commits. */
  private onFocusOut(e: FocusEvent): void {
    const next = e.relatedTarget as Node | null;
    if (next && this.renderRoot.contains(next)) return;
    if (this.code === this.committedCode) return;
    this.committedCode = this.code;
    this.emit("change");
  }

  private onKeydown(i: number, e: KeyboardEvent): void {
    // A segmented code field behaves like one control split across boxes: the arrows walk
    // between them, and Home/End jump to the ends. Without this the only way back to an
    // earlier digit is the mouse, or clearing everything after it.
    if (e.key === "Backspace" && i > 0) {
      if (this.digits[i]) {
        // Clear this box and step back in one keystroke, rather than leaving the caret in
        // the now-empty box until a second press.
        e.preventDefault();
        const next = [...this.digits];
        next[i] = "";
        this.digits = next;
        (e.target as HTMLInputElement).value = "";
        if (this.invalid || this.valid || this.validating) this.resetValidationState();
        this.emit("input");
        this.commit();
      }
      this.boxes[i - 1]?.focus();
      return;
    }
    if (e.key === "ArrowLeft" && i > 0) {
      e.preventDefault();
      this.boxes[i - 1]?.focus();
      return;
    }
    if (e.key === "ArrowRight" && i < this.totalDigits - 1) {
      e.preventDefault();
      this.boxes[i + 1]?.focus();
      return;
    }
    if (e.key === "Home") {
      e.preventDefault();
      this.boxes[0]?.focus();
      return;
    }
    if (e.key === "End") {
      e.preventDefault();
      this.boxes[this.totalDigits - 1]?.focus();
      return;
    }
    // Enter submits the owning form like a native `<input>` — but only once the code is
    // complete; a half-typed code would just fail validation.
    if (this.code.length === this.totalDigits) {
      implicitlySubmit(e, this.internals, { disabled: this.noImplicitSubmit });
    }
  }

  private onPaste(e: ClipboardEvent): void {
    e.preventDefault();
    const text = (e.clipboardData?.getData("text") ?? "")
      .replace(OTP_STRIP[this.type], "")
      .slice(0, this.totalDigits);
    if (!text) return;
    const next = Array(this.totalDigits).fill("");
    for (let i = 0; i < text.length; i++) next[i] = text[i];
    this.digits = next;
    this.emit("input");
    this.commit();
    this.updateComplete.then(() =>
      this.boxes[Math.min(text.length, this.totalDigits - 1)]?.focus(),
    );
  }

  private renderStatus(): TemplateResult | typeof nothing {
    if (this.validating) {
      return html`<span class="loomi-status is-validating" role="status" aria-label=${loomiT("otp.validating", {}, this.locale)}>
        <svg class="loomi-status-icon loomi-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" opacity="0.25"></circle>
          <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round"></path>
        </svg>
      </span>`;
    }
    if (this.valid) {
      return html`<span class="loomi-status is-valid" role="status" aria-label=${loomiT("otp.valid", {}, this.locale)}>
        <svg class="loomi-status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">${CHECK}</svg>
      </span>`;
    }
    return nothing;
  }

  override render(): TemplateResult {
    const showError = this.invalid && this.showErrorInline && this.errorMessage;
    const topLabel = !!this.label && this.labelPosition === "top";
    return html`${topLabel ? loomiTopLabel(this.label, false) : nothing}<div
      part="boxes"
      role=${topLabel ? "group" : nothing}
      aria-labelledby=${topLabel ? TOP_LABEL_ID : nothing}
      class="loomi-otp size-${resolveLoomiSize(this.size, OTP_SIZES)} ${this.fluid ? "is-fluid" : ""}" @paste=${(e: ClipboardEvent) => this.onPaste(e)} @focusout=${(e: FocusEvent) => this.onFocusOut(e)}>
      ${Array.from(
        { length: this.totalDigits },
        (_, i) => html`
        ${this.renderBox(i)}
        ${this.showSeparator && this.totalDigits > 1 && i === this.separatorIndex - 1 ? html`<span class="loomi-separator" aria-hidden="true">-</span>` : nothing}
      `,
      )}
      ${this.renderStatus()}
    </div>
    ${showError ? html`<p class="loomi-error">${this.resolvedErrorMessage()}</p>` : nothing}`;
  }
}

export interface LoomiOtpVerifyDetail {
  /** The joined one-time-passcode. */
  code: string;
  /** @deprecated Use `code` instead. */
  pin: string;
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-otp": LoomiOtp;
  }

  interface HTMLElementEventMap {
    "loomi-verify": CustomEvent<LoomiOtpVerifyDetail>;
  }
}

submitValueOnSet(LoomiOtp, ["value"]);
