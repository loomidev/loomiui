import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { live } from "lit/directives/live.js";
import {
  anchorFloatingPanel,
  controlSizeStyles,
  fieldStyles,
  loomiDefaultText,
  LoomiElement,
  type LoomiTextFieldLabelPosition,
  loomiTopLabel,
  type LoomiFloatingPanelHandle,
  loomiT,
  onClickOutside,
  themeStyles,
  LOOMI_CONTROL_SIZES,
  resolveLoomiSize,
  type LoomiSize,
  type LoomiSizeSupport,
  toControlValue,
  implicitlySubmit,
  LoomiFieldErrorController,
  attachFormInternals,
  readFormValue,
  type LoomiFormValue,
  submitValueOnSet,
  LoomiNotchController,
} from "@loomidev/core";
import { hasLoomiIcon, loomiIcon, provideLoomiIcons } from "@loomidev/icons";
import xCircleIcon from "@loomidev/icons/heroicons/outline/x-circle.js";

// This component's own icons ship inline so they render on first paint; any other
// `icon` name loads on demand.
provideLoomiIcons({ "x-circle": xCircleIcon });

export type LoomiAutocompleteVariant = "default" | "minimal";

export interface LoomiAutocompleteItem {
  label: string;
  value?: string;
  description?: string;
  image?: string;
}

const DEFAULT_PLACEHOLDER = "Search...";
const booleanAttribute = {
  fromAttribute(value: string | null): boolean {
    return value !== null && value.toLowerCase() !== "false";
  },
  toAttribute(value: boolean): string | null {
    return value ? "" : null;
  },
};

/**
 * `<loomi-autocomplete>` — a text field with a filtered suggestion list.
 * Form-associated: submits `value` under `name`.
 *
 * @fires input - Fired on every keystroke and when a suggestion is picked, after `value` has
 *   updated (composed).
 * @fires change - Fired when a suggestion is picked, the field is cleared, or typed text is
 *   committed by leaving the field (composed).
 * @fires loomi-select - `detail: { item, value, label }` when a suggestion is picked.
 * @cssprop --loomi-autocomplete-panel-z-index - Stacking order of the suggestions panel.
 * @cssprop --loomi-option-hover-bg - Background of the highlighted row. Default `--loomi-surface-hover-primary`.
 * @cssprop --loomi-option-hover-fg - Text colour of the highlighted row. Default `--loomi-text-on-primary`.
 */
@customElement("loomi-autocomplete")
export class LoomiAutocomplete extends LoomiElement {
  static override styles = [
    themeStyles,
    controlSizeStyles,
    fieldStyles,
    css`
      :host {
        display: block;
        margin-bottom: var(--loomi-field-spacing, var(--_loomi-field-spacing-default, 1rem));
        /* Matches .size-regular, the default size. */
        --loomi-control-height: 2.5rem;
        --loomi-control-pad-x: 0.875rem;
        --loomi-control-font-size: 0.875rem;
      }
      :host([hidden]) { display: none; }
      .loomi-ac { position: relative; width: 100%; }
      /* Field chrome + .size-* presets come from @loomidev/core's fieldStyles/controlSizeStyles. */
      input {
        flex: 1 1 auto;
        width: 100%;
        min-width: 0;
        border: 0;
        outline: 0;
        background: transparent;
        color: var(--loomi-text, var(--_loomi-text-default));
        font: inherit;
        font-size: var(--loomi-control-font-size);
        padding: 0 var(--loomi-control-pad-x);
      }
      input::placeholder { color: var(--loomi-text-faint, var(--_loomi-text-faint-default)); }
      input:disabled { cursor: not-allowed; }
      .loomi-selected-image {
        width: 1.65rem;
        height: 1.65rem;
        margin-left: var(--loomi-control-pad-x);
        border-radius: 9999px;
        object-fit: cover;
        flex: none;
      }
      .loomi-selected-image + input {
        padding-left: 0.55rem;
      }
      .loomi-label {
        position: absolute;
        left: var(--loomi-control-pad-x);
        top: 50%;
        transform: translateY(-50%);
        transform-origin: left center;
        color: var(--loomi-text-faint, var(--_loomi-text-faint-default));
        line-height: 1;
        pointer-events: none;
        transition: all 0.15s ease;
        background: var(--loomi-surface, var(--_loomi-surface-default));
        padding-block: 0;
        padding-inline: 0;
        box-shadow: 0 0 0 0.25rem var(--loomi-surface, var(--_loomi-surface-default));
        max-width: calc(100% - var(--loomi-control-pad-x));
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
      input:focus + .loomi-label,
      input:not(:placeholder-shown) + .loomi-label,
      .open .loomi-label {
        top: 0;
        transform: translateY(-50%) scale(0.85);
        color: var(--_loomi-dark-text-primary, var(--loomi-primary-600, var(--_loomi-primary-600-default)));
      }
      :host([invalid]) input:focus + .loomi-label,
      :host([invalid]) input:not(:placeholder-shown) + .loomi-label {
        color: var(--_loomi-dark-text-error, var(--loomi-error-500, var(--_loomi-error-500-default)));
      }
      .loomi-req { color: var(--_loomi-dark-text-error, var(--loomi-error-500, var(--_loomi-error-500-default))); margin-left: 0.15rem; }
      .loomi-suffix {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        padding-right: var(--loomi-control-pad-x);
        flex: none;
      }
      .loomi-iconbtn {
        font: inherit;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: 0;
        background: transparent;
        color: var(--loomi-text-faint, var(--_loomi-text-faint-default));
        cursor: pointer;
        padding: 0.25rem;
        border-radius: 0.375rem;
      }
      .loomi-iconbtn:hover { color: var(--loomi-text-secondary, var(--_loomi-text-secondary-default)); }
      .loomi-icon { width: 1.15em; height: 1.15em; flex: none; }
      /* Top layer (popover), placed by core's anchorFloatingPanel(): an ancestor's
         overflow - a modal, a card - can't clip it or grow a scrollbar to fit it. The UA
         [popover] defaults (centered, inset: 0, system colors) are reset here. */
      .loomi-panel {
        position: fixed;
        inset: auto;
        margin: 0;
        color: inherit;
        z-index: var(--loomi-autocomplete-panel-z-index, 500);
        width: var(--loomi-anchor-width, auto);
        max-height: 14rem;
        overflow: auto;
        border: 1px solid var(--loomi-surface-border, var(--_loomi-surface-border-default));
        border-radius: 0.5rem;
        background: var(--loomi-surface, var(--_loomi-surface-default));
        box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1);
        padding: 0.25rem;
      }
      .loomi-option {
        display: flex;
        align-items: center;
        gap: 0.55rem;
        border-radius: 0.375rem;
        color: var(--loomi-text, var(--_loomi-text-default));
        cursor: pointer;
        padding: 0.5rem 0.6rem;
      }
      .loomi-option:hover,
      .loomi-option.active {
        background: var(--loomi-option-hover-bg, var(--loomi-surface-hover-primary, var(--_loomi-surface-hover-primary-default)));
        color: var(--loomi-option-hover-fg, var(--loomi-text-on-primary, var(--_loomi-text-on-primary-default, var(--loomi-white))));
      }
      .loomi-option:hover .loomi-option-desc,
      .loomi-option.active .loomi-option-desc { color: inherit; }
      .loomi-option img {
        width: 1.5rem;
        height: 1.5rem;
        border-radius: 9999px;
        object-fit: cover;
        flex: none;
      }
      .loomi-option-avatar {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1.5rem;
        height: 1.5rem;
        border-radius: 9999px;
        background: var(--loomi-warning-100, var(--_loomi-warning-100-default, #fef3c7));
        color: var(--loomi-warning-700, var(--_loomi-warning-700-default, #a16207));
        font-size: 0.65rem;
        font-weight: 700;
        line-height: 1;
        flex: none;
        text-transform: uppercase;
      }
      .loomi-option-copy { min-width: 0; display: grid; gap: 0.05rem; }
      .loomi-option-label { font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .loomi-option-desc { color: var(--loomi-text-faint, var(--_loomi-text-faint-default)); font-size: 0.8rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .loomi-empty { color: var(--loomi-text-faint, var(--_loomi-text-faint-default)); padding: 0.75rem; text-align: center; font-size: 0.875rem; }
    `,
  ];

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
  /**
   * An error supplied from outside (a server-side rejection). Shows below the control with
   * `aria-invalid`, blocks submission with a `customError` validity, and clears when the
   * user changes the value.
   */
  @property() error = "";
  protected readonly errorController = new LoomiFieldErrorController(this, () => this.internals);
  private cleanup?: () => void;
  private initialValue = "";
  private initialSelectedValue = "";

  @property({ reflect: true }) name = "";
  @property({ reflect: true }) label = "";
  @property({ attribute: "label-position", reflect: true })
  labelPosition: LoomiTextFieldLabelPosition = "default";
  @property() placeholder: string = DEFAULT_PLACEHOLDER;
  private _value = "";
  /** Current value. Like a native input's, anything assigned is coerced to a string (`null`/`undefined` become `""`). */
  @property()
  get value(): string {
    return this._value;
  }
  set value(value: string) {
    this._value = toControlValue(value);
  }
  @property({ attribute: "selected-value" }) selectedValue = "";
  @property() locale = "";
  /** Size preset: `tiny` | `small` | `regular` | `medium` | `big`. Equal names give equal heights across every form control and `<loomi-button>`. */
  @property() size: LoomiSize = "regular";
  @property() variant: LoomiAutocompleteVariant = "default";
  @property({ type: Array }) data: Array<Record<string, unknown>> = [];
  @property({ attribute: "label-key" }) labelKey = "label";
  @property({ attribute: "value-key" }) valueKey = "value";
  @property({ attribute: "description-key" }) descriptionKey = "description";
  @property({ attribute: "image-key" }) imageKey = "image";
  @property({ converter: booleanAttribute, reflect: true }) required = false;
  /**
   * Only an option from the list is accepted. Typed text that matches none blocks the form
   * from submitting, with a message. Without it, the typed text is submitted as the value.
   */
  @property({ converter: booleanAttribute, reflect: true }) strict = false;
  /** Stops Enter in this field from submitting its form (native implicit submission). */
  @property({ converter: booleanAttribute, attribute: "no-implicit-submit" }) noImplicitSubmit =
    false;
  @property({ converter: booleanAttribute, reflect: true }) disabled = false;
  @property({ converter: booleanAttribute, reflect: true }) readonly = false;
  @property({ converter: booleanAttribute, reflect: true }) invalid = false;
  @property({ type: Boolean, attribute: "show-focus-ring", converter: booleanAttribute })
  showFocusRing = true;

  /** Always true — loomi-autocomplete always shows a clear button once it has a value. */
  get clearable(): true {
    return true;
  }

  @state() private open = false;
  @query(".loomi-ac") private floatAnchorEl?: HTMLElement;
  @query(".loomi-panel") private floatPanelEl?: HTMLElement;
  private floating?: LoomiFloatingPanelHandle;
  @state() private activeIndex = -1;
  @state() private displayValue = "";
  @state() private selectedImage = "";
  @query("input") private inputEl?: HTMLInputElement;
  private suppressValueDisplaySync = false;
  /** The value as of the last `change`; a blur after picking that same value is not a new commit. */
  private committedValue = "";

  /** Options read from `<option>` children, used when `data` is empty. */
  @state() private markupOptions: LoomiAutocompleteItem[] = [];
  private optionObserver?: MutationObserver;

  private readMarkupOptions = (): void => {
    this.markupOptions = Array.from(this.querySelectorAll("option")).map((option) => ({
      label: (option.textContent ?? "").trim() || option.value,
      value: option.value,
      description: option.dataset.description ?? "",
      image: option.dataset.image ?? "",
    }));
  };

  override connectedCallback(): void {
    this.readMarkupOptions();
    this.optionObserver = new MutationObserver(this.readMarkupOptions);
    this.optionObserver.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
    });
    if (!this.hasUpdated) {
      this.initialSelectedValue = this.selectedValue;
      this.initialValue = this.value || this.selectedValue;
    }
    super.connectedCallback();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.optionObserver?.disconnect();
    this.optionObserver = undefined;
    this.releaseFloatingPanel();
    this.cleanup?.();
  }

  override willUpdate(changed: PropertyValues<this>): void {
    // On the very first update, Lit reports `selectedValue` as "changed" even when it's
    // still at its default "" — without the hasUpdated/non-empty guard, that would stomp
    // an initial `value="..."` HTML attribute back to "" before anything ever renders.
    const selectedValueChanged =
      changed.has("selectedValue") && (this.hasUpdated || this.selectedValue !== "");
    if (selectedValueChanged && this.value !== this.selectedValue) {
      this.value = this.selectedValue;
    }
    // A value that didn't come from typing (set from outside, or a pick) is the new baseline
    // for deciding whether leaving the field commits a change.
    if (changed.has("value") && !this.suppressValueDisplaySync) this.committedValue = this.value;
    if (
      changed.has("value") ||
      selectedValueChanged ||
      changed.has("data") ||
      changed.has("labelKey") ||
      changed.has("valueKey") ||
      changed.has("imageKey") ||
      (changed as Map<PropertyKey, unknown>).has("markupOptions")
    ) {
      if (this.suppressValueDisplaySync) {
        this.suppressValueDisplaySync = false;
      } else {
        this.syncDisplayFromValue();
      }
    }
    this.internals.setFormValue(this.value);
    this.syncValidity();
  }

  /** Blocks submitting the form while a required field is empty, like a native input. */
  private syncValidity(): boolean {
    const empty = this.required && !this.value.trim();
    const unmatched = this.strict && !!this.value.trim() && !this.findOptionByValue();
    // Only an empty required field turns red as you go; unmatched text is still being typed.
    this.invalid = empty;
    this.internals.setValidity(
      empty ? { valueMissing: true } : unmatched ? { customError: true } : {},
      empty
        ? loomiT("validation.requiredField", {}, this.locale)
        : unmatched
          ? loomiT("validation.pickFromList", {}, this.locale)
          : "",
      this.inputEl ?? undefined,
    );
    return !empty && !unmatched;
  }

  checkValidity(): boolean {
    this.syncValidity();
    return this.internals.checkValidity();
  }

  reportValidity(): boolean {
    this.syncValidity();
    return this.internals.reportValidity();
  }

  override focus(): void {
    this.inputEl?.focus();
  }

  formResetCallback(): void {
    this.value = this.initialValue;
    this.selectedValue = this.initialSelectedValue;
    this.displayValue = "";
    this.selectedImage = "";
    this.open = false;
    this.activeIndex = -1;
    this.invalid = false;
  }

  /** Clear the field and reopen the suggestion panel. */
  clear(): void {
    this.suppressValueDisplaySync = true;
    this.value = "";
    this.displayValue = "";
    this.selectedImage = "";
    this.internals.setFormValue("");
    this.committedValue = "";
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    this.focus();
    this.show();
  }

  private renderIcon(name: string, cls = "loomi-icon"): TemplateResult | typeof nothing {
    if (!hasLoomiIcon(name)) return nothing;
    return html`<svg class=${cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${loomiIcon(name)}</svg>`;
  }

  private get options(): LoomiAutocompleteItem[] {
    if (!this.data.length) return this.markupOptions.filter((item) => item.label);
    return this.data
      .map((row) => ({
        label: String(row[this.labelKey] ?? ""),
        value: String(row[this.valueKey] ?? row[this.labelKey] ?? ""),
        description: this.descriptionKey ? String(row[this.descriptionKey] ?? "") : "",
        image: this.imageKey ? String(row[this.imageKey] ?? "") : "",
      }))
      .filter((item) => item.label);
  }

  private findOptionByValue(value = this.value): LoomiAutocompleteItem | undefined {
    return this.options.find((item) => (item.value || item.label) === value);
  }

  private syncDisplayFromValue(): void {
    if (!this.value) {
      this.displayValue = "";
      this.selectedImage = "";
      return;
    }

    const selected = this.findOptionByValue();
    this.displayValue = selected?.label ?? this.value;
    this.selectedImage = selected?.image ?? "";
  }

  private get filtered(): LoomiAutocompleteItem[] {
    const q = this.displayValue.trim().toLowerCase();
    return q
      ? this.options.filter(
          (item) =>
            item.label.toLowerCase().includes(q) || (item.value ?? "").toLowerCase().includes(q),
        )
      : this.options;
  }

  private get hasOptionImages(): boolean {
    return this.options.some((item) => item.image);
  }

  private getInitials(label: string): string {
    const parts = label.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`;
    }
    return label.slice(0, 2);
  }

  private show(): void {
    if (this.isDisabled || this.readonly) return;
    this.open = true;
    this.activeIndex = this.filtered.length ? 0 : -1;
    this.cleanup = onClickOutside(this, () => this.hide());
  }

  private hide(): void {
    this.open = false;
    this.activeIndex = -1;
    this.cleanup?.();
    this.cleanup = undefined;
  }

  private choose(item: LoomiAutocompleteItem): void {
    this.value = item.value || item.label;
    this.displayValue = item.label;
    this.selectedImage = item.image || "";
    this.hide();
    this.committedValue = this.value;
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    this.dispatchEvent(
      new CustomEvent("loomi-select", {
        bubbles: true,
        composed: true,
        detail: { item, value: this.value, label: item.label },
      }),
    );
    this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }

  private onInput(event: Event): void {
    // The native `input` event is composed and would reach the host as a second `input`;
    // this component re-fires its own once `value` is up to date.
    event.stopPropagation();
    this.displayValue = (event.target as HTMLInputElement).value;
    this.selectedImage = "";
    this.suppressValueDisplaySync = true;
    this.value = this.displayValue;
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    this.show();
  }

  /** The inner field's native `change`: the user committed free text by leaving the field. */
  private onNativeChange(): void {
    if (this.value === this.committedValue) return;
    this.committedValue = this.value;
    this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }

  private onKeydown(event: KeyboardEvent): void {
    const options = this.filtered;
    // Enter picks the highlighted suggestion; with nothing highlighted it submits the
    // owning form, like a native `<input list>`.
    if (
      event.key === "Enter" &&
      !(this.open && this.activeIndex >= 0 && options[this.activeIndex])
    ) {
      if (implicitlySubmit(event, this.internals, { disabled: this.noImplicitSubmit })) {
        this.hide();
        return;
      }
    }
    if (!this.open && (event.key === "ArrowDown" || event.key === "Enter")) {
      this.show();
      return;
    }
    if (event.key === "Escape") {
      // Closing our own list uses up this Escape, so a surrounding modal stays open.
      if (this.open) event.preventDefault();
      this.hide();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      this.activeIndex = options.length ? (this.activeIndex + 1) % options.length : -1;
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      this.activeIndex = options.length
        ? (this.activeIndex - 1 + options.length) % options.length
        : -1;
    } else if (event.key === "Enter" && this.activeIndex >= 0 && options[this.activeIndex]) {
      event.preventDefault();
      this.choose(options[this.activeIndex]);
    }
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
    const topLabel = !!this.label && this.labelPosition === "top";
    const hasLabel = !!this.label && !topLabel;
    const placeholder = hasLabel
      ? " "
      : loomiDefaultText(
          this.placeholder,
          DEFAULT_PLACEHOLDER,
          "autocomplete.placeholder",
          this.locale,
        );
    const options = this.filtered;
    const showClear = this.clearable && this.value !== "" && !this.isDisabled && !this.readonly;
    const showSelectedImage = this.value !== "" && this.selectedImage !== "";
    const alignOptionMedia = this.hasOptionImages;
    return html`${topLabel ? loomiTopLabel(this.label, this.required, "loomi-control") : nothing}<div class="loomi-ac size-${resolveLoomiSize(this.size, LOOMI_CONTROL_SIZES)} ${this.open ? "open" : ""} ${this.showFocusRing ? "" : "no-focus-ring"}">
      <div class="loomi-field variant-${this.variant}">
        ${showSelectedImage ? html`<img class="loomi-selected-image" src=${this.selectedImage} alt="" />` : nothing}
        <input
          id="loomi-control"
          .value=${live(this.displayValue)}
          name=${this.name || nothing}
          placeholder=${placeholder}
          ?disabled=${this.isDisabled}
          ?readonly=${this.readonly}
          ?required=${this.required}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded=${this.open ? "true" : "false"}
          aria-label=${hasLabel ? this.label : nothing}
          @focus=${this.show}
          @input=${this.onInput}
          @change=${this.onNativeChange}
          @keydown=${this.onKeydown}
        />
        ${hasLabel ? html`<label class="loomi-label">${this.label}${this.required ? html`<span class="loomi-req">*</span>` : nothing}</label>` : nothing}
        ${
          showClear
            ? html`<span class="loomi-suffix">
              <button
                type="button"
                class="loomi-iconbtn"
                aria-label=${loomiT("common.clear", {}, this.locale)}
                @mousedown=${(event: Event) => event.preventDefault()}
                @click=${this.clear}
              >${this.renderIcon("x-circle")}</button>
            </span>`
            : nothing
        }
      </div>
      ${
        this.open
          ? html`<div class="loomi-panel" popover="manual" role="listbox">
        ${
          options.length
            ? options.map(
                (item, index) => html`<div
              class="loomi-option ${index === this.activeIndex ? "active" : ""}"
              role="option"
              aria-selected=${index === this.activeIndex ? "true" : "false"}
              @mouseenter=${() => (this.activeIndex = index)}
              @mousedown=${(event: Event) => event.preventDefault()}
              @click=${() => this.choose(item)}
            >
              ${
                item.image
                  ? html`<img src=${item.image} alt="" />`
                  : alignOptionMedia
                    ? html`<span class="loomi-option-avatar" aria-hidden="true">${this.getInitials(item.label)}</span>`
                    : nothing
              }
              <span class="loomi-option-copy">
                <span class="loomi-option-label">${item.label}</span>
                ${item.description ? html`<span class="loomi-option-desc">${item.description}</span>` : nothing}
              </span>
            </div>`,
              )
            : html`<div class="loomi-empty">${loomiT("select.emptyPlaceholder", {}, this.locale)}</div>`
        }
      </div>`
          : nothing
      }
    </div>`;
  }
}

export interface LoomiAutocompleteSelectDetail {
  item: LoomiAutocompleteItem;
  value: string;
  label: string;
}

/** Event map for `<loomi-autocomplete>`. `loomi-select` is dispatched by several
 * loomi components with different detail shapes, so it is typed per package
 * instead of globally on `HTMLElementEventMap`. */
export interface LoomiAutocompleteEventMap {
  "loomi-select": CustomEvent<LoomiAutocompleteSelectDetail>;
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-autocomplete": LoomiAutocomplete;
  }
}

submitValueOnSet(LoomiAutocomplete, ["value"]);
