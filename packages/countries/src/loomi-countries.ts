import { html, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property, state, query } from "lit/decorators.js";
import { unsafeSVG } from "lit/directives/unsafe-svg.js";
import {
  anchorFloatingPanel,
  controlSizeStyles,
  fieldStyles,
  loomiDefaultText,
  LoomiElement,
  type LoomiFieldLabelPosition,
  type LoomiFloatingPanelHandle,
  loomiT,
  onClickOutside,
  themeStyles,
  LOOMI_CONTROL_SIZES,
  resolveLoomiSize,
  type LoomiSize,
  type LoomiSizeSupport,
  LoomiFieldErrorController,
  booleanAttribute,
  attachFormInternals,
  readFormValue,
  type LoomiFormValue,
  submitValueOnSet,
  LoomiNotchController,
  implicitlySubmit,
} from "@loomidev/core";
import { componentStyles } from "./generated/styles.css.js";
import { LOOMI_COUNTRIES, type LoomiCountryRecord } from "./generated/countries-data.js";

export type LoomiCountriesMode = "names" | "phone";

const CHEVRON = svg`<path stroke-linecap="round" stroke-linejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />`;
const CHECK = svg`<path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />`;
const DEFAULT_PLACEHOLDER = "Select a country";
const DEFAULT_EMPTY_PLACEHOLDER = "No countries found";

// Dashed-circle placeholder shown in `mode="phone"` before any country is chosen — kept
// the same footprint as a real flag so picking one doesn't shift the layout.
const NO_FLAG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><circle cx="256" cy="256" r="240" fill="none" stroke="currentColor" stroke-width="20" stroke-dasharray="34 24"/></svg>`;

// Each generated flag's internal mask id is the placeholder "{{U}}" (see scripts/build-data.mjs)
// so two simultaneous instances of the same flag in one shadow root (the trigger and the
// highlighted row in an open panel) never collide over the same id.
function flagMarkup(flag: string, uid: string): string {
  return flag.replaceAll("{{U}}", uid);
}

// A plain disc stands in while the flags load, the same size so nothing shifts.
const LOADING_FLAG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><circle cx="256" cy="256" r="240" fill="currentColor" opacity="0.15"/></svg>`;

// Flags are most of this component's weight (~40 KB gzipped), so they load on demand,
// once for every instance on the page.
let flagTable: Readonly<Record<string, string>> | undefined;
let flagsLoading: Promise<Readonly<Record<string, string>>> | undefined;
const waitingForFlags = new Set<{ requestUpdate(): void }>();

/** Loads the flag artwork ahead of time, e.g. before showing a form that uses it. */
export function loadCountryFlags(): Promise<Readonly<Record<string, string>>> {
  flagsLoading ??= import("./generated/flags-data.js").then((m) => {
    flagTable = m.LOOMI_FLAGS;
    for (const el of waitingForFlags) el.requestUpdate();
    waitingForFlags.clear();
    return flagTable;
  });
  return flagsLoading;
}

function flagFor(code: string): string {
  return flagTable?.[code] ?? LOADING_FLAG;
}

// Same character-stripping technique as @loomidev/input's `numeric` mode — `type="tel"`
// has no built-in keyboard restriction, it just hints a numeric keypad on mobile, so
// letters still pass through untouched without this.
function sanitizePhoneNumber(raw: string): string {
  return raw.replace(/[^0-9]/g, "");
}

// Same Alpine-style mask wildcards as @loomidev/input's `mask`: "9" any digit, "a" any
// letter, "*" any alphanumeric. Every other mask character is a literal inserted
// automatically. Kept identical so anyone who already knows <loomi-input>'s mask syntax
// can reuse it here — "a"/"*" are effectively inert since sanitizePhoneNumber() always
// strips the raw value to digits before a mask is applied.
const MASK_TOKEN_TESTS: Record<string, (char: string) => boolean> = {
  "9": (char) => /[0-9]/.test(char),
  a: (char) => /[A-Za-z]/.test(char),
  "*": () => true,
};

// True if any remaining raw character (from `startIndex` on) could still satisfy some
// token in `mask` — used below to avoid emitting a dangling trailing literal (e.g.
// formatting "241" against "(999) 999-9999" as "(241" rather than "(241) ").
function hasRemainingMaskInput(raw: string, startIndex: number, mask: string): boolean {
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

function applyPhoneMask(raw: string, mask: string): string {
  let result = "";
  let rawIndex = 0;

  for (const maskChar of mask) {
    const tokenTest = MASK_TOKEN_TESTS[maskChar];

    if (!tokenTest) {
      if (raw[rawIndex] === maskChar) rawIndex += 1;
      if (hasRemainingMaskInput(raw, rawIndex, mask)) result += maskChar;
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

/**
 * Lays the digits out with the mask, treating it as a guide rather than a limit: a format
 * is often shorter than real (mobile) numbers, so digits past its end are kept and added
 * after it, up to `maxDigits` (E.164 allows 15 including the country code).
 */
function normalizePhoneValue(raw: string, mask: string, maxDigits = 15): string {
  const digits = sanitizePhoneNumber(raw).slice(0, maxDigits);
  if (!mask) return digits;
  const masked = applyPhoneMask(digits, mask);
  const used = sanitizePhoneNumber(masked).length;
  return used < digits.length ? masked + digits.slice(used) : masked;
}

// Countries whose national numbers keep their leading 0 after the dial code (Italy,
// Vatican City, San Marino); everywhere else a leading 0 is a trunk prefix dropped in E.164.
const KEEPS_LEADING_ZERO = new Set(["+39", "+378"]);

/** National digits to E.164 digits: drops a single leading trunk `0` where the country does. */
function nationalDigits(value: string, dialCode: string): string {
  const digits = sanitizePhoneNumber(value);
  return digits.startsWith("0") && !KEEPS_LEADING_ZERO.has(dialCode) ? digits.slice(1) : digits;
}

/**
 * Splits an international number (`+233 24…` or `00233 24…`) into its country and the
 * national part. A dial code shared by several countries keeps `current` when it is one
 * of them, else picks the most likely one.
 */
function splitInternational(
  raw: string,
  current?: LoomiCountryRecord,
): { country: LoomiCountryRecord; national: string } | undefined {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("+") && !trimmed.startsWith("00")) return undefined;
  let digits = sanitizePhoneNumber(trimmed);
  if (!trimmed.startsWith("+")) digits = digits.slice(2);
  for (let len = Math.min(4, digits.length); len >= 1; len--) {
    const dial = `+${digits.slice(0, len)}`;
    const matches = LOOMI_COUNTRIES.filter((c) => c.dialCode === dial);
    if (!matches.length) continue;
    const country =
      current && current.dialCode === dial
        ? current
        : [...matches].sort((a, b) => a.priority - b.priority)[0];
    return { country, national: digits.slice(len) };
  }
  return undefined;
}

function resolveCountry(input: string): LoomiCountryRecord | undefined {
  const q = input.trim();
  if (!q) return undefined;
  const upper = q.toUpperCase();
  const byCode = LOOMI_COUNTRIES.find((c) => c.code === upper);
  if (byCode) return byCode;
  const lower = q.toLowerCase();
  const byName = LOOMI_COUNTRIES.find((c) => c.name.toLowerCase() === lower);
  if (byName) return byName;
  const dial = q.startsWith("+") ? q : `+${q.replace(/\D/g, "")}`;
  const byDialCode = LOOMI_COUNTRIES.filter((c) => c.dialCode === dial).sort(
    (a, b) => a.priority - b.priority,
  );
  return byDialCode[0];
}

/**
 * `<loomi-countries>` — a searchable country dropdown with flag icons next to each
 * name. Defaults to a full country list (`mode="names"`); set `mode="phone"` to show
 * just the selected country's flag + dial code beside a phone-number input instead.
 *
 * `selection` accepts a country name, ISO 3166-1 alpha-2 code, or dial code, and the
 * property reflects back to the resolved alpha-2 code once a match is found.
 *
 * Form-associated: submits the alpha-2 code under `name` in `names` mode, or the
 * number in E.164 form (`+233244123456`: no spaces, formatting or trunk `0`) in `phone`
 * mode. Typing or pasting a number with its country code (`+233…` or `00233…`) picks
 * that country. The phone-mode number field always accepts
 * digits only, and auto-formats them using the selected country's typical national
 * number layout (e.g. picking Ghana formats "241234567" as `(241)234-567`) — set
 * `mask` (same Alpine-style `9`/`a`/`*` syntax as `<loomi-input>`'s `mask`) to override it.
 *
 * @csspart field - The bordered container (`phone` mode only).
 * @csspart trigger - The clickable trigger / flag button.
 * @csspart panel - The dropdown panel.
 * @csspart input - The phone number `<input>` (`phone` mode only).
 * @fires loomi-select - `detail: { code, name, dialCode }` when a country is chosen.
 * @fires change - Fired when the selection or phone number changes (composed).
 * @fires input - Fired while typing the phone number (composed, `phone` mode only).
 * @cssprop --loomi-option-hover-bg - Background of the highlighted row. Default `--loomi-surface-hover-primary`.
 * @cssprop --loomi-option-hover-fg - Text colour of the highlighted row. Default `--loomi-text-on-primary`.
 */
@customElement("loomi-countries")
export class LoomiCountries extends LoomiElement {
  static override styles = [themeStyles, controlSizeStyles, fieldStyles, componentStyles];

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
  private initialSelection = "";
  private initialValue = "";

  @property({ reflect: true }) name = "";
  @property() mode: LoomiCountriesMode = "names";
  @property({ reflect: true }) label = "";
  /**
   * Accessible name for a picker with no visible `label`, forwarded to the trigger and
   * the option list. Ignored when `label` is set, which names both.
   */
  @property({ attribute: "aria-label" }) accessibilityLabel = "";
  @property({ attribute: "label-position", reflect: true })
  labelPosition: LoomiFieldLabelPosition = "default";
  @property() placeholder: string = DEFAULT_PLACEHOLDER;
  @property() locale = "";
  @property() selection = "";
  /** The phone-mode number portion, excluding the dial code. */
  @property() value = "";
  /** Phone-mode-only formatting mask, e.g. `"(999) 999-9999"` — same syntax as `<loomi-input>`'s `mask`. Overrides the selected country's auto-detected mask; leave blank to use that default. */
  @property() mask = "";
  @property({ converter: booleanAttribute, reflect: true }) disabled = false;
  @property({ converter: booleanAttribute, reflect: true }) readonly = false;
  @property({ converter: booleanAttribute, reflect: true }) required = false;
  /**
   * Phone mode: mark a number that doesn't fill the country's usual format as incomplete,
   * and block submitting it. A basic check only: in countries whose numbers vary in length,
   * the usual format can be longer than some real numbers, so the server should still validate.
   */
  @property({ attribute: "validate-length", converter: booleanAttribute }) validateLength = false;
  /** Size preset: `tiny` | `small` | `regular` | `medium` | `big`. Equal names give equal heights across every form control and `<loomi-button>`. */
  @property() size: LoomiSize = "regular";
  @property({ attribute: "empty-placeholder" }) emptyPlaceholder: string =
    DEFAULT_EMPTY_PLACEHOLDER;
  @property({ converter: booleanAttribute, reflect: true }) invalid = false;

  @state() private open = false;
  @query(".loomi-countries") private floatAnchorEl?: HTMLElement;
  @query(".loomi-panel") private floatPanelEl?: HTMLElement;
  private floating?: LoomiFloatingPanelHandle;
  @state() private search = "";
  @state() private selectedCode = "";
  /** Index of the keyboard-highlighted option within `this.filtered`, while open. */
  @state() private activeIndex = -1;

  @query(".loomi-search") private searchEl?: HTMLInputElement;
  @query(".loomi-trigger") private triggerEl?: HTMLButtonElement;
  @query(".loomi-flag-trigger") private flagTriggerEl?: HTMLButtonElement;
  @query(".loomi-phone-input") private phoneInputEl?: HTMLInputElement;

  private cleanupClickOutside?: () => void;

  override connectedCallback(): void {
    if (!flagTable) {
      waitingForFlags.add(this);
      void loadCountryFlags();
    }
    if (!this.hasUpdated) {
      this.initialSelection = this.selection;
      this.initialValue = this.value;
    }
    super.connectedCallback();
    this.cleanupClickOutside = onClickOutside(this, () => {
      if (this.open) this.close(true);
    });
  }

  formResetCallback(): void {
    this.selection = this.initialSelection;
    this.value = this.initialValue;
    this.selectedCode = resolveCountry(this.initialSelection)?.code ?? "";
    this.open = false;
    this.search = "";
    this.activeIndex = -1;
    this.validationVisible = false;
    this.invalid = false;
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    waitingForFlags.delete(this);
    this.releaseFloatingPanel();
    this.cleanupClickOutside?.();
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("selection")) {
      this.selectedCode = resolveCountry(this.selection)?.code ?? "";
    }
    if (changed.has("mask")) this.maskCountry = this.mask ? this.selectedCode : "";
    if (
      this.mode === "phone" &&
      (changed.has("value") || changed.has("mask") || changed.has("selection"))
    ) {
      if (!this.typingInternational) {
        this.takeInternational(this.value);
        this.value = this.formatNational(this.value);
      }
    }
    this.internals.setFormValue(this.submitValue);
    this.syncValidity();
  }

  /**
   * The country an explicit `mask` was written for: the one selected when it was set. Picking
   * another country goes back to that country's own format. Empty: the mask fits any country.
   */
  private maskCountry = "";

  /** An explicit `mask` wins for its country; otherwise fall back to the selected country's
   * own typical national-number format (empty for the ~20 territories with no known one). */
  private get effectiveMask(): string {
    const ownMask = !this.maskCountry || this.selectedCode === this.maskCountry;
    return (ownMask && this.mask) || this.selectedRecord?.mask || "";
  }

  /** True while the user is typing a number that starts with `+` or `00`, until the field changes. */
  private typingInternational = false;

  /** Digits of a national number, without a trunk `0`, laid out with the mask. */
  private formatNational(raw: string): string {
    const dial = this.selectedRecord?.dialCode ?? "";
    const room = 15 - dial.replace(/\D/g, "").length;
    return normalizePhoneValue(nationalDigits(raw, dial), this.effectiveMask, room);
  }

  /**
   * A number typed or pasted with its country code (`+233 24…`, `00233 24…`) picks that
   * country and keeps only the national part in `value`. Returns whether it did.
   */
  private takeInternational(raw: string): boolean {
    const split = splitInternational(raw, this.selectedRecord);
    if (!split) return false;
    this.selectedCode = split.country.code;
    this.selection = split.country.code;
    this.value = split.national;
    return true;
  }

  /** Phone mode submits E.164: `+`, the dial code and the national digits, without formatting or a trunk `0`. */
  private get submitValue(): string {
    if (this.mode === "phone") {
      const split = splitInternational(this.value, this.selectedRecord);
      const dial = split?.country.dialCode ?? this.selectedRecord?.dialCode ?? "";
      const national = nationalDigits(split?.national ?? this.value, dial);
      return national ? `${dial}${national}` : "";
    }
    return this.selectedCode;
  }

  private get selectedRecord(): LoomiCountryRecord | undefined {
    return this.selectedCode
      ? LOOMI_COUNTRIES.find((c) => c.code === this.selectedCode)
      : undefined;
  }

  private get filtered(): readonly LoomiCountryRecord[] {
    if (!this.search) return LOOMI_COUNTRIES;
    const q = this.search.trim().toLowerCase();
    const qDigits = q.replace(/\D/g, "");
    return LOOMI_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase() === q ||
        (qDigits.length > 0 && c.dialCode.replace("+", "").startsWith(qDigits)),
    );
  }

  /** Clear the current selection (and phone number, in `phone` mode). */
  reset(): void {
    this.selection = "";
    this.selectedCode = "";
    this.value = "";
    this.emitChange();
  }

  private toggleOpen(): void {
    if (this.isDisabled || this.readonly) return;
    if (this.open) {
      this.close(true);
      return;
    }
    this.open = true;
    const selectedIndex = this.filtered.findIndex((c) => c.code === this.selectedCode);
    this.activeIndex = selectedIndex >= 0 ? selectedIndex : this.filtered.length ? 0 : -1;
    this.updateComplete.then(() => this.searchEl?.focus());
  }

  private close(showValidation = false): void {
    this.open = false;
    this.search = "";
    this.activeIndex = -1;
    if (showValidation) this.showValidation();
  }

  private emitChange(): void {
    this.internals.setFormValue(this.submitValue);
    this.syncValidity();
    this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }

  private choose(rec: LoomiCountryRecord): void {
    this.selectedCode = rec.code;
    this.selection = rec.code;
    this.close();
    this.dispatchEvent(
      new CustomEvent("loomi-select", {
        bubbles: true,
        composed: true,
        detail: { code: rec.code, name: rec.name, dialCode: rec.dialCode },
      }),
    );
    this.emitChange();
    if (this.mode === "phone") this.updateComplete.then(() => this.phoneInputEl?.focus());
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
    const empty =
      this.required &&
      !this.isDisabled &&
      !this.readonly &&
      (this.mode === "phone" ? this.value.trim() === "" : this.selectedCode === "");
    const short = !empty && this.isPhoneTooShort();
    this.invalid = (empty || short) && showInvalid;
    const validity = empty ? { valueMissing: true } : short ? { tooShort: true } : {};
    const path = short
      ? "validation.phoneIncomplete"
      : this.mode === "phone"
        ? "validation.requiredField"
        : "validation.selectOption";
    const message = empty || short ? loomiT(path, {}, this.locale) : "";
    const anchor =
      this.mode === "phone" ? this.phoneInputEl : (this.triggerEl ?? this.flagTriggerEl);
    if (anchor) this.internals.setValidity(validity, message, anchor);
    else this.internals.setValidity(validity, message);
    return !empty && !short;
  }

  /** `validate-length`: fewer digits than the country's usual format has. */
  private isPhoneTooShort(): boolean {
    if (!this.validateLength || this.mode !== "phone" || this.isDisabled || this.readonly)
      return false;
    const digits = this.value.replace(/\D/g, "").length;
    if (digits === 0) return false;
    const mask = this.effectiveMask;
    const wanted = mask.replace(/[^9*]/g, "").length;
    return wanted > 0 && digits < wanted;
  }

  private showValidation(): void {
    this.validationVisible = true;
    this.syncValidity(true);
  }

  private onPhoneInput = (e: Event): void => {
    const el = e.target as HTMLInputElement;
    const raw = el.value.trim();
    const international = raw.startsWith("+") || raw.startsWith("00");
    const pasted = /^insert(FromPaste|FromDrop|ReplacementText)$/.test(
      (e as InputEvent).inputType ?? "",
    );
    // Country codes never begin with another country's code, so once one matches and a
    // national digit follows it, the country is settled and the rest can be formatted.
    const settled =
      international &&
      !pasted &&
      (splitInternational(raw, this.selectedRecord)?.national ?? "") !== "";
    if (international && !pasted && !settled) {
      // Still typing the country code: keep "+digits" as typed until the field changes.
      this.typingInternational = true;
      el.value = `${raw.startsWith("+") ? "+" : ""}${sanitizePhoneNumber(raw)}`;
    } else {
      this.typingInternational = false;
      this.takeInternational(raw);
      el.value = this.formatNational(international ? this.value : el.value);
    }
    this.value = el.value;
    if (this.invalid) this.validate();
    this.internals.setFormValue(this.submitValue);
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  };

  private onPhoneChange = (): void => {
    if (this.typingInternational) {
      this.typingInternational = false;
      this.takeInternational(this.value);
      this.value = this.formatNational(this.value);
      if (this.phoneInputEl) this.phoneInputEl.value = this.value;
      this.internals.setFormValue(this.submitValue);
    }
    this.emitChange();
  };

  /** Enter in the number submits the form, as it does in a native text field. */
  private onPhoneKeydown = (e: KeyboardEvent): void => {
    if (e.key !== "Enter") return;
    this.internals.setFormValue(this.submitValue);
    implicitlySubmit(e, this.internals, { disabled: this.isDisabled });
  };

  private onKeydown = (e: KeyboardEvent): void => {
    if (e.key === "Escape") {
      // Closing our own list uses up this Escape, so a surrounding modal stays open.
      if (this.open) e.preventDefault();
      this.close(true);
      return;
    }
    if (!this.open) {
      // Keys typed in the phone number belong to the number: Space is part of how people
      // write it, and Enter submits the form. Only the flag button opens the list.
      if (this.phoneInputEl && e.composedPath().includes(this.phoneInputEl)) return;
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        this.toggleOpen();
      }
      return;
    }
    const opts = this.filtered;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        this.activeIndex = Math.min(this.activeIndex + 1, opts.length - 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        this.activeIndex = Math.max(this.activeIndex - 1, 0);
        break;
      case "Home":
        e.preventDefault();
        this.activeIndex = 0;
        break;
      case "End":
        e.preventDefault();
        this.activeIndex = opts.length - 1;
        break;
      case "Enter":
      case " ":
        // In the search box a space is text, not "choose this option".
        if (e.key === " " && e.composedPath()[0] instanceof HTMLInputElement) break;
        if (this.activeIndex >= 0 && opts[this.activeIndex]) {
          e.preventDefault();
          this.choose(opts[this.activeIndex]);
        }
        break;
    }
  };

  private renderPanel(): TemplateResult | typeof nothing {
    if (!this.open) return nothing;
    const opts = this.filtered;
    const activeId =
      this.activeIndex >= 0 && opts[this.activeIndex]
        ? `loomi-country-${this.activeIndex}`
        : nothing;
    const { labelledBy, ariaLabel } = this.listboxNaming;
    // The listbox is the option list itself, not the panel: the search box (and any
    // extra panel controls) aren't valid listbox children. With no matches there is no
    // listbox, so the expanded trigger's required aria-controls points at the panel. The
    // search box takes focus on open, so it carries aria-activedescendant as well.
    return html`
      <div id="loomi-panel" class="loomi-panel" popover="manual" part="panel">
        <div class="loomi-searchbox">
          <input
            class="loomi-search"
            type="text"
            aria-controls=${opts.length ? "loomi-listbox" : nothing}
            aria-activedescendant=${activeId}
            aria-autocomplete="list"
            placeholder=${loomiT("countries.searchPlaceholder", {}, this.locale)}
            .value=${this.search}
            @input=${(e: Event) => {
              this.search = (e.target as HTMLInputElement).value;
              this.activeIndex = this.filtered.length ? 0 : -1;
            }}
          />
        </div>
        <div
          class="loomi-list"
          id=${opts.length ? "loomi-listbox" : nothing}
          role=${opts.length ? "listbox" : nothing}
          aria-labelledby=${opts.length ? labelledBy : nothing}
          aria-label=${opts.length ? ariaLabel : nothing}
        >
          ${
            opts.length
              ? opts.map((c, i) => {
                  const sel = c.code === this.selectedCode;
                  return html`<div
                  id="loomi-country-${i}"
                  class="loomi-option ${sel ? "selected" : ""} ${i === this.activeIndex ? "active" : ""}"
                  role="option"
                  aria-selected=${sel ? "true" : "false"}
                  @mouseenter=${() => (this.activeIndex = i)}
                  @click=${() => this.choose(c)}
                >
                  <span class="loomi-flag">${unsafeSVG(flagMarkup(flagFor(c.code), `opt-${i}`))}</span>
                  <span class="loomi-option-name">${c.name}</span>
                  ${this.mode === "phone" ? html`<span class="loomi-option-dial">${c.dialCode}</span>` : nothing}
                  ${
                    sel
                      ? html`<svg class="loomi-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">${CHECK}</svg>`
                      : nothing
                  }
                </div>`;
                })
              : html`<div class="loomi-empty">${loomiDefaultText(this.emptyPlaceholder, DEFAULT_EMPTY_PLACEHOLDER, "countries.emptyPlaceholder", this.locale)}</div>`
          }
        </div>
      </div>
    `;
  }

  /** Whether the floating `label` should sit in its "risen" position. Only relevant in
   * `names` mode — `phone` mode floats the label via pure CSS (`:focus-within` /
   * `:placeholder-shown`) since its field contains a real text input to key off. */
  private get floatLabel(): boolean {
    if (!this.label || this.mode === "phone") return false;
    return this.open || !!this.selectedCode;
  }

  /** Names for the option list (and the names-mode trigger). In phone mode it's the country-code list (the `label`
   * names the phone number there); otherwise the label, else the forwarded aria-label,
   * else the value span so the placeholder still names it. */
  private get listboxNaming(): {
    labelledBy: string | typeof nothing;
    ariaLabel: string | typeof nothing;
  } {
    if (this.mode === "phone") {
      return {
        labelledBy: nothing,
        ariaLabel: loomiT("countries.selectCountryCode", {}, this.locale),
      };
    }
    if (this.label) return { labelledBy: "loomi-label", ariaLabel: nothing };
    if (this.accessibilityLabel) return { labelledBy: nothing, ariaLabel: this.accessibilityLabel };
    return { labelledBy: "loomi-value", ariaLabel: nothing };
  }

  private get controlsId(): string | typeof nothing {
    if (!this.open) return nothing;
    return this.filtered.length ? "loomi-listbox" : "loomi-panel";
  }

  private renderNamesMode(): TemplateResult {
    const hasLabel = !!this.label;
    const hasSelection = !!this.selectedCode;
    const reserveLabelSpace = hasLabel && !hasSelection && !this.open;
    const rec = this.selectedRecord;
    const displayText =
      hasSelection && rec
        ? rec.name
        : reserveLabelSpace
          ? `${this.label}${this.required ? " *" : ""}`
          : loomiDefaultText(
              this.placeholder,
              DEFAULT_PLACEHOLDER,
              "countries.placeholder",
              this.locale,
            );

    const activeId =
      this.open && this.activeIndex >= 0 && this.filtered[this.activeIndex]
        ? `loomi-country-${this.activeIndex}`
        : nothing;
    // APG select-only combobox: the trigger's content is read as its value, so it takes
    // the option list's name rather than being named by its content.
    const { labelledBy, ariaLabel } = this.listboxNaming;

    return html`
      <button
        type="button"
        class="loomi-trigger"
        part="trigger"
        role="combobox"
        aria-haspopup="listbox"
        aria-controls=${this.controlsId}
        aria-labelledby=${labelledBy}
        aria-label=${ariaLabel}
        aria-expanded=${this.open ? "true" : "false"}
        aria-activedescendant=${activeId}
        ?disabled=${this.isDisabled}
        @click=${() => this.toggleOpen()}
        @blur=${this.showValidation}
      >
        ${hasSelection && rec ? html`<span class="loomi-flag">${unsafeSVG(flagMarkup(flagFor(rec.code), "trigger"))}</span>` : nothing}
        <span id="loomi-value" class="loomi-value ${hasSelection ? "" : "placeholder"} ${reserveLabelSpace ? "sizer" : ""}">${displayText}</span>
        <svg class="loomi-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${CHEVRON}</svg>
      </button>
      ${
        hasLabel
          ? html`<label id="loomi-label" class="loomi-label">${this.label}${this.required ? html`<span class="loomi-req">*</span>` : nothing}</label>`
          : nothing
      }
    `;
  }

  private renderPhoneMode(): TemplateResult {
    const hasLabel = !!this.label;
    const rec = this.selectedRecord;
    const phoneLabel = this.label || loomiT("countries.phoneNumberLabel", {}, this.locale);

    return html`
      <div class="loomi-field loomi-phone-field" part="field">
        <button
          type="button"
          class="loomi-flag-trigger"
          part="trigger"
          role="combobox"
          aria-haspopup="listbox"
          aria-controls=${this.controlsId}
          aria-expanded=${this.open ? "true" : "false"}
          aria-label=${loomiT("countries.selectCountryCode", {}, this.locale)}
          ?disabled=${this.isDisabled}
          @click=${() => this.toggleOpen()}
          @blur=${this.showValidation}
        >
          <span class="loomi-flag">${unsafeSVG(flagMarkup(rec ? flagFor(rec.code) : NO_FLAG, "trigger"))}</span>
          <svg class="loomi-chevron-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${CHEVRON}</svg>
        </button>
        ${rec ? html`<span class="loomi-dial-code">${rec.dialCode}</span>` : nothing}
        <input
          class="loomi-phone-input"
          part="input"
          type="tel"
          inputmode="numeric"
          .value=${this.value}
          placeholder=${hasLabel ? " " : this.placeholder || " "}
          ?disabled=${this.isDisabled}
          ?readonly=${this.readonly}
          ?required=${this.required}
          aria-label=${phoneLabel}
          aria-invalid=${this.invalid ? "true" : "false"}
          @input=${this.onPhoneInput}
          @change=${this.onPhoneChange}
          @keydown=${this.onPhoneKeydown}
          @blur=${this.showValidation}
        />
      </div>
      ${
        hasLabel
          ? html`<label id="loomi-label" class="loomi-label">${this.label}${this.required ? html`<span class="loomi-req">*</span>` : nothing}</label>`
          : nothing
      }
    `;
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
    const classes = `loomi-countries size-${resolveLoomiSize(this.size, LOOMI_CONTROL_SIZES)} mode-${this.mode} ${this.open ? "open" : ""} ${this.floatLabel ? "float" : ""}`;
    return html`
      <div class=${classes} @keydown=${this.onKeydown}>
        ${this.mode === "phone" ? this.renderPhoneMode() : this.renderNamesMode()}
        ${this.renderPanel()}
      </div>
    `;
  }
}

export interface LoomiCountriesSelectDetail {
  code: string;
  name: string;
  dialCode: string;
}

/** Event map for `<loomi-countries>`. `loomi-select` is dispatched by several
 * loomi components with different detail shapes, so it is typed per package
 * instead of globally on `HTMLElementEventMap`. */
export interface LoomiCountriesEventMap {
  "loomi-select": CustomEvent<LoomiCountriesSelectDetail>;
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-countries": LoomiCountries;
  }
}

submitValueOnSet(LoomiCountries, ["value"]);
