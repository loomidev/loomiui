import { html, nothing, type PropertyValues, svg, type TemplateResult } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import {
  anchorFloatingPanel,
  controlSizeStyles,
  fieldLabelStyles,
  fieldStyles,
  loomiDefaultText,
  LoomiElement,
  type LoomiTextFieldLabelPosition,
  loomiTopLabel,
  TOP_LABEL_ID,
  type LoomiFloatingPanelHandle,
  loomiStyles,
  loomiT,
  onClickOutside,
  LOOMI_CONTROL_SIZES,
  resolveLoomiSize,
  type LoomiSize,
  type LoomiSizeSupport,
  LoomiFieldErrorController,
  attachFormInternals,
  readFormValue,
  type LoomiFormValue,
  submitValueOnSet,
  LoomiNotchController,
} from "@loomidev/core";
import "@loomidev/modal/loomi-modal.js";
import type { LoomiModal } from "@loomidev/modal";
import { componentStyles } from "./generated/styles.css.js";

const CLOCK = svg`<path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />`;
import { html as staticHtml, unsafeStatic } from "lit/static-html.js";

const pad = (n: number) => String(n).padStart(2, "0");

// The clock face renders inside <loomi-modal>, which relocates its slotted content to
// document.body on show() — once moved, it's no longer a descendant of this component's
// shadow host, so it loses both this shadow root's stylesheet AND the --loomi-* token
// values that stylesheet's :host block defines (custom-property inheritance follows the
// live DOM parent chain, which is severed by the move). So this stylesheet travels with
// the slotted markup itself instead of living in styles.css, and every --loomi-* token
// carries a literal fallback (copied from @loomidev/theme's light-mode defaults) for
// after the content has moved and those tokens are no longer in scope.
const CLOCK_STYLE = `
  .loomi-clock { display: grid; gap: 0.9rem; justify-items: center; }
  .loomi-clock-face { position: relative; width: 20rem; height: 20rem; }
  .loomi-clock-ring.hours { position: absolute; inset: 0; }
  .loomi-clock-ring.minutes {
    position: absolute; left: 50%; top: 50%; width: 12.8rem; height: 12.8rem;
    transform: translate(-50%, -50%); border-radius: 9999px; cursor: pointer;
    background: var(--loomi-surface-muted, var(--_loomi-surface-muted-default, oklch(98.5% 0.002 247.839)));
    border: 1px solid var(--loomi-surface-border-subtle, var(--_loomi-surface-border-subtle-default, oklch(96.7% 0.003 264.542)));
  }
  .loomi-clock button {
    border: 1px solid transparent; border-radius: 9999px; background: transparent;
    color: var(--loomi-text-secondary, var(--_loomi-text-secondary-default, oklch(37.3% 0.034 259.733))); cursor: pointer; font: inherit;
  }
  .loomi-clock button:hover, .loomi-clock button.active {
    background: var(--_loomi-dark-selected, var(--loomi-primary-100, oklch(93% 0.034 272.788)));
    color: var(--_loomi-dark-text-primary, var(--loomi-primary-700, oklch(45.7% 0.24 277.023)));
  }
  .loomi-clock button:focus-visible {
    outline: 2px solid var(--loomi-primary-600, oklch(51.1% 0.262 276.966));
    outline-offset: 2px;
  }
  .loomi-clock-hour {
    position: absolute; left: 50%; top: 50%; width: 2.3rem; height: 2.3rem; margin: -1.15rem;
    transform: rotate(var(--loomi-clock-angle)) translate(8.3rem) rotate(calc(-1 * var(--loomi-clock-angle)));
  }
  .loomi-clock button.loomi-clock-hour {
    font-weight: 700;
  }
  .loomi-clock-minute {
    position: absolute; left: 50%; top: 50%; width: 1.7rem; height: 1.7rem; margin: -0.85rem;
    font-size: 0.75rem;
    transform: rotate(var(--loomi-clock-angle)) translate(5.3rem) rotate(calc(-1 * var(--loomi-clock-angle)));
  }
  .loomi-clock-center {
    position: absolute; left: 50%; top: 50%; width: 3.2rem; height: 3.2rem; margin: -1.6rem;
    z-index: 2; border: 1px solid var(--loomi-surface-border, var(--_loomi-surface-border-default, oklch(92.8% 0.006 264.531)));
    border-radius: 9999px;
    background: var(--loomi-surface, var(--_loomi-surface-default, var(--loomi-white))); color: var(--_loomi-dark-text-primary, var(--loomi-primary-700, oklch(45.7% 0.24 277.023)));
    font: inherit; font-weight: 700; font-size: 0.85rem; cursor: pointer;
  }
  .loomi-clock-center:hover { background: var(--_loomi-dark-selected, var(--loomi-primary-100, oklch(93% 0.034 272.788))); }
  .loomi-clock-ampm { display: flex; justify-content: center; gap: 0.4rem; }
  .loomi-clock-ampm button { min-width: 3rem; padding: 0.4rem 0.65rem; }
`;

const CLOCK_STYLE_TAG = unsafeStatic(`<style>${CLOCK_STYLE}</style>`);
export type LoomiTimepickerVariant = "default" | "minimal";
/** Keeps an inner `<select>`'s composed native `input` from surfacing on the host as a second one. */
const stopEvent = (event: Event): void => event.stopPropagation();
const DEFAULT_PLACEHOLDER = "HH:MM";
const booleanAttribute = {
  fromAttribute(value: string | null): boolean {
    return value !== null && value.toLowerCase() !== "false";
  },
  toAttribute(value: boolean): string | null {
    return value ? "" : null;
  },
};

/**
 * `<loomi-timepicker>` — pick a time. `popup` (input + panel) or `inline`. 12/24-hour.
 * Form-associated: submits a formatted time (e.g. `3:25PM` or `03:25`) under `name`.
 *
 * @fires input - Fired when the user changes the time, after `value` has updated (composed).
 * @fires change - `detail: { value }` when the user changes the time (composed).
 */
@customElement("loomi-timepicker")
export class LoomiTimepicker extends LoomiElement {
  static override styles = loomiStyles(
    controlSizeStyles,
    fieldStyles,
    fieldLabelStyles,
    componentStyles,
  );

  /** Size names this component supports, from the canonical `LoomiSize` scale — shared by every form control. */
  static readonly supportedSizes = { size: LOOMI_CONTROL_SIZES } satisfies LoomiSizeSupport;
  static formAssociated = true;
  private internals = attachFormInternals(this);
  protected readonly notch = new LoomiNotchController(this);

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
  private validationVisible = false;
  private initialSelectedValue = "";
  /** The value as of the last `change` (or programmatic set); a pick that lands on it again is a no-op. */
  private committedValue = "";

  @property({ reflect: true }) name = "";
  /** `popup` (input + panel) or `inline`. Attribute is `tp-style` (`style` is reserved). */
  @property({ attribute: "tp-style" }) tpStyle: "popup" | "inline" | "clock" = "popup";
  @property({ attribute: "hour-format" }) hourFormat: "12" | "24" = "12";
  @property({ attribute: "selected-value" }) selectedValue = "";
  @property({ reflect: true }) label = "";
  @property({ attribute: "label-position", reflect: true })
  labelPosition: LoomiTextFieldLabelPosition = "default";
  @property() placeholder: string = DEFAULT_PLACEHOLDER;
  @property() locale = "";
  /** Size preset: `tiny` | `small` | `regular` | `medium` | `big`. Equal names give equal heights across every form control and `<loomi-button>`. */
  @property() size: LoomiSize = "regular";
  @property() variant: LoomiTimepickerVariant = "default";
  @property({ converter: booleanAttribute, reflect: true }) required = false;
  @property({ converter: booleanAttribute, reflect: true }) invalid = false;
  @property({ type: Boolean, attribute: "show-focus-ring", converter: booleanAttribute })
  showFocusRing = true;

  @state() private hour: number | null = null;
  @state() private minute: number | null = null;
  @state() private ampm: "AM" | "PM" = "AM";
  @state() private open = false;
  @query(".loomi-tp") private floatAnchorEl?: HTMLElement;
  @query(".loomi-panel") private floatPanelEl?: HTMLElement;
  private floating?: LoomiFloatingPanelHandle;
  @state() private parsed = false;
  private cleanup?: () => void;

  @query(".loomi-clock-modal", true) private clockModalEl?: LoomiModal;

  override connectedCallback(): void {
    if (!this.hasUpdated) this.initialSelectedValue = this.selectedValue;
    super.connectedCallback();
  }

  formResetCallback(): void {
    this.selectedValue = this.initialSelectedValue;
    this.applySelectedValue();
    this.open = false;
    this.validationVisible = false;
    this.invalid = false;
    this.cleanup?.();
    this.cleanup = undefined;
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("selectedValue") || !this.parsed) this.applySelectedValue();
    this.internals.setFormValue(this.value);
    this.syncValidity();
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.releaseFloatingPanel();
    this.cleanup?.();
  }

  /** Replace the picked time with whatever `selectedValue` holds. */
  private applySelectedValue(): void {
    this.hour = null;
    this.minute = null;
    this.ampm = "AM";
    if (this.selectedValue) this.parse(this.selectedValue);
    this.parsed = true;
    this.committedValue = this.value;
  }

  /**
   * Reads `h:mm`, `hh:mm` or either with an `AM`/`PM` suffix, converting to the current
   * `hour-format` — so `"15:30"` shows as 3:30PM in 12-hour mode and `"3:30PM"` as 15:30 in
   * 24-hour mode.
   */
  private parse(v: string): void {
    const m = v.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    if (!m) return;
    let hour = parseInt(m[1], 10);
    const minute = parseInt(m[2], 10);
    const period = m[3]?.toUpperCase() as "AM" | "PM" | undefined;
    if (hour > 23 || minute > 59 || (period && (hour < 1 || hour > 12))) return;
    if (this.hourFormat === "24") {
      if (period) hour = period === "PM" ? (hour % 12) + 12 : hour % 12;
    } else {
      this.ampm = period ?? (hour >= 12 ? "PM" : "AM");
      hour = hour % 12 || 12;
    }
    this.hour = hour;
    this.minute = minute;
  }

  /**
   * The formatted time, or "" if incomplete — the same string the form submits. Setting
   * it (as `h:mmAM`/`h:mmPM` or 24-hour `hh:mm`) updates the picker without firing events;
   * an unparseable value clears it, as on a native time input.
   */
  get value(): string {
    if (this.hour === null || this.minute === null) return "";
    return this.hourFormat === "24"
      ? `${pad(this.hour)}:${pad(this.minute)}`
      : `${this.hour}:${pad(this.minute)}${this.ampm}`;
  }
  set value(value: string) {
    this.selectedValue = String(value ?? "");
    this.applySelectedValue();
    this.internals.setFormValue(this.value);
  }

  private commit(): void {
    this.internals.setFormValue(this.value);
    this.syncValidity();
    // Choosing an hour before a minute (or re-picking the same time) leaves the value as
    // it was, and a native time field fires nothing for that either.
    if (this.value === this.committedValue) return;
    this.committedValue = this.value;
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    this.dispatchEvent(
      new CustomEvent("change", { bubbles: true, composed: true, detail: { value: this.value } }),
    );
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
    const empty = this.required && this.value === "";
    this.invalid = empty && showInvalid;
    this.internals.setValidity(
      empty ? { valueMissing: true } : {},
      empty ? loomiT("validation.selectTime", {}, this.locale) : "",
    );
    return !empty;
  }

  private showValidation(): void {
    this.validationVisible = true;
    this.syncValidity(true);
  }

  private toggle(): void {
    if (this.open) {
      this.open = false;
      this.cleanup?.();
      this.showValidation();
      return;
    }
    this.open = true;
    this.cleanup = onClickOutside(this, () => {
      this.open = false;
      this.showValidation();
    });
  }

  /** Enter / Space / ArrowDown open the picker from the focused field, like a select trigger. */
  private onFieldKeydown = (e: KeyboardEvent): void => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " " || (e.key === "ArrowDown" && !this.open)) {
      e.preventDefault();
      this.onFieldClick();
    }
  };

  private onFieldClick(): void {
    if (this.tpStyle === "clock") {
      this.clockModalEl?.show();
      return;
    }
    this.toggle();
  }

  private renderSelects(): TemplateResult {
    const hours =
      this.hourFormat === "24"
        ? Array.from({ length: 24 }, (_, i) => i)
        : Array.from({ length: 12 }, (_, i) => i + 1);
    return html`<div class="loomi-selects">
      <select aria-label=${loomiT("timepicker.hour", {}, this.locale)} @blur=${this.showValidation} @input=${stopEvent} @change=${(
        e: Event,
      ) => {
        const value = (e.target as HTMLSelectElement).value;
        this.hour = value === "" ? null : Number(value);
        this.commit();
      }}>
        <option value="" ?selected=${this.hour === null}>HH</option>
        ${hours.map((h) => html`<option value=${h} ?selected=${this.hour === h}>${this.hourFormat === "24" ? pad(h) : h}</option>`)}
      </select>
      <span class="loomi-colon">:</span>
      <select aria-label=${loomiT("timepicker.minute", {}, this.locale)} @blur=${this.showValidation} @input=${stopEvent} @change=${(
        e: Event,
      ) => {
        const value = (e.target as HTMLSelectElement).value;
        this.minute = value === "" ? null : Number(value);
        this.commit();
      }}>
        <option value="" ?selected=${this.minute === null}>MM</option>
        ${Array.from({ length: 60 }, (_, i) => i).map((m) => html`<option value=${m} ?selected=${this.minute === m}>${pad(m)}</option>`)}
      </select>
      ${
        this.hourFormat === "12"
          ? html`<select aria-label=${loomiT("timepicker.ampm", {}, this.locale)} @blur=${this.showValidation} @input=${stopEvent} @change=${(
              e: Event,
            ) => {
              this.ampm = (e.target as HTMLSelectElement).value as "AM" | "PM";
              this.commit();
            }}>
            <option value="AM" ?selected=${this.ampm === "AM"}>AM</option>
            <option value="PM" ?selected=${this.ampm === "PM"}>PM</option>
          </select>`
          : nothing
      }
    </div>`;
  }

  private selectClockHour(hour: number): void {
    this.hour = hour;
    if (this.minute === null) this.minute = 0;
    this.commit();
  }

  private selectClockMinute(minute: number): void {
    if (this.hour === null) this.hour = this.hourFormat === "24" ? 0 : 12;
    this.minute = minute;
    this.commit();
  }

  /** Toggles 12h/24h format from the clock's center button, converting the currently
   * selected hour (and am/pm) so the underlying time doesn't change. */
  private toggleFormat(): void {
    const next = this.hourFormat === "12" ? "24" : "12";
    if (this.hour !== null) {
      if (next === "24") {
        this.hour = this.ampm === "PM" ? (this.hour % 12) + 12 : this.hour % 12;
      } else {
        this.ampm = this.hour >= 12 ? "PM" : "AM";
        const h12 = this.hour % 12;
        this.hour = h12 === 0 ? 12 : h12;
      }
    }
    this.hourFormat = next;
    this.commit();
  }

  /** Maps a click anywhere on the minute ring's background to the nearest of the 60
   * minutes, so precise values between the 5-minute marks are reachable by mouse. */
  private onMinuteRingClick(e: MouseEvent): void {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const angleFromTop = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90;
    const normalized = ((angleFromTop % 360) + 360) % 360;
    this.selectClockMinute(Math.round(normalized / 6) % 60);
  }

  private renderClock(): TemplateResult {
    const hours =
      this.hourFormat === "24"
        ? Array.from({ length: 24 }, (_, i) => i)
        : Array.from({ length: 12 }, (_, i) => i + 1);
    const minuteMarks = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
    // Interpolated as a *static* value, not a binding: lit-html cannot bind inside a
    // <style> element (a raw-text element), and @lit-labs/ssr rejects the template
    // outright. CLOCK_STYLE is a module constant, so folding it into the static strings
    // is safe and leaves the template server-renderable.
    return staticHtml`${CLOCK_STYLE_TAG}
    <div class="loomi-clock">
      <div class="loomi-clock-face">
        <div class="loomi-clock-ring hours" role="group" aria-label=${loomiT("timepicker.hour", {}, this.locale)}>
          ${hours.map((hour) => {
            // Hour 12 (or 0 in 24h) belongs at the top of the dial, like a real clock —
            // not wherever it happens to fall as the first entry in the hours array.
            const position = hour % hours.length;
            const angle = (position / hours.length) * 360 - 90;
            return html`<button
              type="button"
              class="loomi-clock-hour ${this.hour === hour ? "active" : ""}"
              style=${`--loomi-clock-angle:${angle}deg`}
              @click=${() => this.selectClockHour(hour)}
            >${this.hourFormat === "24" ? pad(hour) : hour}</button>`;
          })}
        </div>
        <div class="loomi-clock-ring minutes" role="group" aria-label=${loomiT("timepicker.minute", {}, this.locale)} @click=${this.onMinuteRingClick}>
          ${minuteMarks.map((minute, index) => {
            const angle = (index / minuteMarks.length) * 360 - 90;
            return html`<button
              type="button"
              class="loomi-clock-minute ${this.minute === minute ? "active" : ""}"
              style=${`--loomi-clock-angle:${angle}deg`}
              @click=${(e: Event) => {
                e.stopPropagation();
                this.selectClockMinute(minute);
              }}
            >${pad(minute)}</button>`;
          })}
        </div>
        <button
          type="button"
          class="loomi-clock-center"
          aria-label=${loomiT("timepicker.toggleFormat", {}, this.locale)}
          @click=${() => this.toggleFormat()}
        >${this.hourFormat}H</button>
      </div>
      ${
        this.hourFormat === "12"
          ? html`<div class="loomi-clock-ampm">
            ${(["AM", "PM"] as const).map(
              (period) =>
                html`<button type="button" class=${this.ampm === period ? "active" : ""} @click=${() => {
                  this.ampm = period;
                  this.commit();
                }}>${period}</button>`,
            )}
          </div>`
          : nothing
      }
    </div>`;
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
    if (this.tpStyle === "inline") {
      return html`${this.label ? html`<span class="loomi-label-static">${this.label}</span>` : nothing}${this.renderSelects()}`;
    }
    const topLabel = !!this.label && this.labelPosition === "top";
    const hasLabel = !!this.label && !topLabel;
    const float = hasLabel && (this.open || !!this.value);
    const hidePlaceholder = hasLabel && !float && this.labelPosition !== "inside";
    return html`${topLabel ? loomiTopLabel(this.label, this.required) : nothing}<div class="loomi-tp size-${resolveLoomiSize(this.size, LOOMI_CONTROL_SIZES)} ${this.open ? "open" : ""} ${float ? "float" : ""} ${this.showFocusRing ? "" : "no-focus-ring"}">
      <div
        class="loomi-field variant-${this.variant}"
        tabindex="0"
        role="button"
        aria-haspopup="dialog"
        aria-expanded=${this.open ? "true" : "false"}
        aria-labelledby=${topLabel ? TOP_LABEL_ID : nothing}
        aria-label=${hasLabel ? this.label : nothing}
        @blur=${this.showValidation}
        @click=${() => this.onFieldClick()}
        @keydown=${this.onFieldKeydown}
      >
        <span class="loomi-text ${this.value ? "" : "placeholder"} ${hidePlaceholder ? "hidden" : ""}">${this.value || loomiDefaultText(this.placeholder, DEFAULT_PLACEHOLDER, "timepicker.placeholder", this.locale)}${!this.value && this.required && !this.label ? html`<span class="loomi-req"> *</span>` : nothing}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">${CLOCK}</svg>
      </div>
      ${hasLabel ? html`<span class="loomi-label">${this.label}${this.required ? html`<span class="loomi-req">*</span>` : nothing}</span>` : nothing}
      ${this.open && this.tpStyle !== "clock" ? html`<div class="loomi-panel" popover="manual" @click=${(e: Event) => e.stopPropagation()}>${this.renderSelects()}</div>` : nothing}
      <loomi-modal
        class="loomi-clock-modal"
        size="regular"
        locale=${this.locale}
        cancel-button-label=""
        @loomi-open=${() => {
          this.open = true;
        }}
        @loomi-close=${() => {
          this.open = false;
          this.showValidation();
        }}
      >${this.renderClock()}</loomi-modal>
    </div>`;
  }
}

export interface LoomiTimepickerChangeDetail {
  /** The formatted time, or `""` while the selection is incomplete. */
  value: string;
}

/** Event map for `<loomi-timepicker>`. `change` carries a timepicker-specific detail,
 * so it is typed per package instead of globally on `HTMLElementEventMap`. */
export interface LoomiTimepickerEventMap {
  change: CustomEvent<LoomiTimepickerChangeDetail>;
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-timepicker": LoomiTimepicker;
  }
}

submitValueOnSet(LoomiTimepicker, ["value"]);
