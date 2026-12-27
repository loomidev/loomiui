import { html, nothing, svg, type PropertyValues, type TemplateResult, isServer } from "lit";
import { customElement, property, state, query } from "lit/decorators.js";
import {
  LoomiElement,
  controlSizeStyles,
  fieldStyles,
  loomiDefaultText,
  loomiT,
  anchorFloatingPanel,
  onClickOutside,
  themeStyles,
  type LoomiFloatingPanelHandle,
  type LoomiTextFieldLabelPosition,
  loomiTopLabel,
  TOP_LABEL_ID,
  LOOMI_CONTROL_SIZES,
  resolveLoomiSize,
  type LoomiSize,
  type LoomiSizeSupport,
  multiValueFormValue,
  attachFormInternals,
  readFormValue,
  type LoomiFormValue,
  submitValueOnSet,
  LoomiNotchController,
} from "@loomidev/core";
import { loomiIcon } from "@loomidev/icons";
import { componentStyles } from "./generated/styles.css.js";

export type LoomiSelectVariant = "default" | "minimal";

interface LoomiOption {
  label: string;
  value: string;
  image?: string;
  /** Shown, but can't be chosen. */
  disabled?: boolean;
  /** A line between options, not an option. */
  divider?: boolean;
}

/** Whether keyboard, mouse and Enter can pick this row. */
const choosable = (o: LoomiOption | undefined): boolean => !!o && !o.divider && !o.disabled;

const CHEVRON = svg`<path stroke-linecap="round" stroke-linejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />`;
const CHECK = svg`<path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />`;
const DEFAULT_PLACEHOLDER = "Select One";
const DEFAULT_EMPTY_PLACEHOLDER = "No options available";
const booleanAttribute = {
  fromAttribute(value: string | null): boolean {
    return value !== null && value.toLowerCase() !== "false";
  },
  toAttribute(value: boolean): string | null {
    return value ? "" : null;
  },
};

/**
 * `<loomi-select>` — a themeable custom select. Supports a `data` array (or JSON),
 * manual `<option>` children, search, multiple selection and a floating label.
 * Form-associated: submits the selected value(s) (comma-joined when multiple).
 *
 * @slot - Manual options as light-DOM `<option value="...">Label</option>` elements.
 * @slot prefix - Custom prefix content (overrides the `prefix`/`prefix-icon` attributes).
 * @csspart trigger - The clickable trigger.
 * @csspart panel - The dropdown panel.
 * @csspart divider - A line between options: an `<hr>` among manual options, or a `data` row with `divider: true`.
 * @cssprop --loomi-select-divider-color - Colour of the lines between options.
 * @fires loomi-select - `detail: { value, label, values }` when an item is chosen.
 * @fires input - Fired when the user changes the selection, after `value` has updated (composed).
 * @fires change - Fired when the user changes the selection (composed).
 * @cssprop --loomi-select-panel-z-index - Stacking order of the options panel.
 * @cssprop --loomi-option-hover-bg - Background of the highlighted row. Default `--loomi-surface-hover-primary`.
 * @cssprop --loomi-option-hover-fg - Text colour of the highlighted row. Default `--loomi-text-on-primary`.
 */
@customElement("loomi-select")
export class LoomiSelect extends LoomiElement {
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
  private validationVisible = false;
  private initialSelectedValue = "";

  @property({ reflect: true }) name = "";
  @property() placeholder: string = DEFAULT_PLACEHOLDER;
  @property({ reflect: true }) label = "";
  /**
   * Accessible name for a select with no visible `label`, forwarded to the trigger
   * button and the options listbox. Ignored when `label` is set, which names both.
   */
  @property({ attribute: "aria-label" }) accessibilityLabel = "";
  @property({ attribute: "label-position", reflect: true })
  labelPosition: LoomiTextFieldLabelPosition = "default";
  @property() locale = "";
  @property({ type: Array }) data: Array<Record<string, unknown>> = [];
  @property({ attribute: "label-key" }) labelKey = "label";
  @property({ attribute: "value-key" }) valueKey = "value";
  @property({ attribute: "image-key" }) imageKey = "";
  @property({ attribute: "selected-value" }) selectedValue = "";
  @property({ converter: booleanAttribute }) searchable = false;
  @property({ converter: booleanAttribute, reflect: true }) multiple = false;
  @property({ type: Number, attribute: "max-selectable" }) maxSelectable = -1;
  @property({ converter: booleanAttribute, reflect: true }) disabled = false;
  @property({ converter: booleanAttribute, reflect: true }) readonly = false;
  @property({ converter: booleanAttribute, reflect: true }) required = false;
  /** Size preset: `tiny` | `small` | `regular` | `medium` | `big`. Equal names give equal heights across every form control and `<loomi-button>`. */
  @property() size: LoomiSize = "regular";
  @property() variant: LoomiSelectVariant = "default";
  @property({ attribute: "empty-placeholder" }) emptyPlaceholder: string =
    DEFAULT_EMPTY_PLACEHOLDER;
  @property({ attribute: "empty-action-label" }) emptyActionLabel = "";
  @property({ attribute: "empty-action-url" }) emptyActionUrl = "";
  @property({ converter: booleanAttribute, reflect: true }) invalid = false;
  /**
   * An error supplied from outside the component (a server-side rejection, a failed async
   * check). Shows the field invalid with this message below it straight away, sets a
   * `customError` validity, and clears itself as soon as the user changes the value.
   */
  @property() error = "";
  @property({ type: Boolean, attribute: "show-focus-ring", converter: booleanAttribute })
  showFocusRing = true;
  /** Leading text affix, rendered inside the field before the value. */
  @property() prefix = "";
  /** Leading icon affix (an `@loomidev/icons` name). Takes precedence over `prefix`. */
  @property({ attribute: "prefix-icon" }) prefixIcon = "";
  /** Transparent (vs solid) leading affix. */
  @property({ type: Boolean, attribute: "transparent-prefix", converter: booleanAttribute })
  transparentPrefix = true;

  /** Whether the `prefix` slot has assigned content. */
  @state() private hasSlottedPrefix = false;

  @state() private open = false;
  @state() private search = "";
  @state() private selected: string[] = [];
  /** Index of the keyboard-highlighted option within `this.filtered`, while open. */
  @state() private activeIndex = -1;

  @query(".loomi-search") private searchEl?: HTMLInputElement;
  @query(".loomi-trigger") private triggerEl?: HTMLButtonElement;
  @query(".loomi-panel") private panelEl?: HTMLElement;
  @query(".loomi-prefix") private prefixEl?: HTMLElement;
  @query(".loomi-value") private valueEl?: HTMLElement;
  @query(".loomi-values") private valuesEl?: HTMLElement;
  @query(".loomi-count") private countEl?: HTMLElement;

  private cleanupClickOutside?: () => void;
  private floating?: LoomiFloatingPanelHandle;
  private prefixObserver?: ResizeObserver;
  private observedPrefix?: HTMLElement;
  private valuesObserver?: ResizeObserver;
  private observedValues?: HTMLElement;

  override connectedCallback(): void {
    if (!this.hasUpdated) this.initialSelectedValue = this.selectedValue;
    super.connectedCallback();
    this.cleanupClickOutside = onClickOutside(this, () => {
      if (this.open) this.close(true);
    });
  }

  formResetCallback(): void {
    this.selectedValue = this.initialSelectedValue;
    this.selected = this.parseSelectedValue();
    this.open = false;
    this.search = "";
    this.activeIndex = -1;
    this.validationVisible = false;
    this.error = "";
    this.invalid = false;
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.cleanupClickOutside?.();
    this.stopRepositioning();
    this.prefixObserver?.disconnect();
    this.prefixObserver = undefined;
    this.observedPrefix = undefined;
    this.valuesObserver?.disconnect();
    this.valuesObserver = undefined;
    this.observedValues = undefined;
  }

  override updated(changed: Map<PropertyKey, unknown>): void {
    super.updated(changed);
    this.trackPrefix();
    this.trackValues();
    if (!this.open) {
      if (changed.has("open")) this.stopRepositioning();
      return;
    }
    const panel = this.panelEl;
    const trigger = this.triggerEl;
    if (!panel || !trigger) return;
    // The panel lives in the top layer, so an ancestor with `overflow` — a modal, a card,
    // a table's scroll wrapper — neither clips it nor grows a scrollbar to make room.
    // Re-placed on every open-state render: filtering changes the panel's height, which
    // can decide whether it fits below the trigger.
    if (this.floating) this.floating.reposition();
    else this.floating = anchorFloatingPanel(trigger, panel);
  }

  /**
   * The label is a sibling of the trigger, so it can't simply follow the prefix in the
   * flow the way <loomi-input>'s does. Instead the distance from the trigger's start edge
   * to where the value begins is measured into `--_loomi-label-offset`, which the label
   * (resting and floated) starts from. Re-measured whenever the prefix resizes.
   */
  private trackPrefix(): void {
    const prefix = this.prefixEl;
    if (prefix === this.observedPrefix) return;
    this.prefixObserver?.disconnect();
    this.observedPrefix = prefix;
    if (!prefix) {
      this.style.removeProperty("--_loomi-label-offset");
      return;
    }
    if (typeof ResizeObserver === "undefined") {
      this.measurePrefix();
      return;
    }
    this.prefixObserver ??= new ResizeObserver(() => this.measurePrefix());
    this.prefixObserver.observe(prefix);
    // A size change moves the trigger's padding without resizing the prefix.
    if (this.triggerEl) this.prefixObserver.observe(this.triggerEl);
  }

  private measurePrefix(): void {
    const trigger = this.triggerEl;
    const value = this.valueEl;
    if (!trigger || !value || !this.prefixEl) return;
    const t = trigger.getBoundingClientRect();
    const v = value.getBoundingClientRect();
    // Not laid out (display: none ancestor) — keep the last good offset.
    if (t.width === 0) return;
    const rtl = getComputedStyle(trigger).direction === "rtl";
    const offset = rtl ? t.right - v.right : v.left - t.left;
    this.style.setProperty("--_loomi-label-offset", `${Math.max(0, offset)}px`);
  }

  /** Keeps the selected count in step with the room there is for the names. */
  private trackValues(): void {
    const values = this.valuesEl;
    if (values !== this.observedValues) {
      this.valuesObserver?.disconnect();
      this.observedValues = values;
      if (values && typeof ResizeObserver !== "undefined") {
        this.valuesObserver ??= new ResizeObserver(() => this.measureValues());
        this.valuesObserver.observe(values);
      }
    }
    this.measureValues();
  }

  /** Shows the count only when the names are cut off; the title then lists them all. */
  private measureValues(): void {
    const values = this.valuesEl;
    const value = this.valueEl;
    const count = this.countEl;
    if (!values || !value || !count) return;
    // Against the whole area, count included, so showing the count can't toggle it back.
    const cut = this.selected.length > 1 && value.scrollWidth > values.clientWidth;
    count.hidden = !cut;
    values.title = cut ? (value.textContent ?? "") : "";
  }

  private renderPrefix(): TemplateResult {
    // The directive lazy-loads an icon that hasn't been registered yet.
    const icon = this.prefixIcon
      ? html`<svg class="loomi-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${loomiIcon(this.prefixIcon)}</svg>`
      : nothing;
    const fallback = icon !== nothing ? icon : this.prefix;
    const visible = this.hasSlottedPrefix || fallback !== "";
    const cls = `loomi-prefix${this.transparentPrefix ? "" : " loomi-affix-solid"}`;
    return html`<span class=${cls} part="prefix" ?hidden=${!visible}>
      <slot name="prefix" @slotchange=${this.onPrefixSlotChange}>${fallback}</slot>
    </span>`;
  }

  private onPrefixSlotChange(e: Event): void {
    const slot = e.target as HTMLSlotElement;
    this.hasSlottedPrefix = slot
      .assignedNodes({ flatten: false })
      .some((n) => n.nodeType === Node.ELEMENT_NODE || (n.textContent ?? "").trim() !== "");
  }

  private stopRepositioning(): void {
    this.floating?.release();
    this.floating = undefined;
  }

  override willUpdate(changed: PropertyValues<this>): void {
    // Re-sync `selected` from `selectedValue` on first render AND whenever it's set
    // again afterwards (e.g. swapping which record a select reflects) — but never when
    // `selected` itself just changed from a user pick, since that doesn't touch
    // `selectedValue` at all.
    // Also on `data`: the options often arrive after `selectedValue` does, and
    // whether an empty value counts as a selection depends on them.
    if (changed.has("selectedValue") || changed.has("data")) {
      this.selected = this.parseSelectedValue();
    }
    // A new selection supersedes an error supplied from outside.
    if (
      this.hasUpdated &&
      (changed as Map<PropertyKey, unknown>).has("selected") &&
      !changed.has("error")
    )
      this.error = "";
    this.syncFormValue();
    this.syncValidity();
  }

  /**
   * The selected value, comma-joined when `multiple` — the same string the form submits.
   * Setting it selects the matching option(s) without firing `input` or `change`, like
   * setting a native `<select>`'s `value`.
   */
  get value(): string {
    return this.currentSelection().join(",");
  }
  set value(value: string) {
    this.selectedValue = value == null ? "" : String(value);
    this.selected = this.parseSelectedValue();
    this.syncFormValue();
  }

  /** The selected values as an array (one entry unless `multiple`). Setting it fires no events. */
  get values(): string[] {
    return [...this.currentSelection()];
  }
  set values(values: string[]) {
    const next = (values ?? []).map(String);
    this.selected = this.multiple ? next : next.slice(0, 1);
    this.selectedValue = this.selected.join(",");
    this.syncFormValue();
  }

  /** Before the first render `selected` hasn't been parsed from `selectedValue` yet. */
  private currentSelection(): string[] {
    return this.hasUpdated ? this.selected : this.parseSelectedValue();
  }

  /** Reset the selection. */
  reset(): void {
    this.selected = [];
    this.emitChange();
  }

  /**
   * Turns `selectedValue` into the list of chosen option values.
   *
   * An empty string is deliberately not treated as "nothing selected" out of
   * hand. A filter whose unfiltered choice is `value=""` — "All categories",
   * "Any status" — is a real selection, and discarding it left those controls
   * showing the placeholder instead of the option the caller had chosen.
   *
   * So an empty value counts when, and only when, the options actually offer
   * one. With no such option there is nothing it could refer to, and it means
   * what it used to: no selection.
   */
  private parseSelectedValue(): string[] {
    if (this.selectedValue === "") {
      return this.options.some((option) => !option.divider && option.value === "") ? [""] : [];
    }

    return this.selectedValue
      .split(",")
      .map((value) => value.trim())
      .filter((value) => value !== "");
  }

  private get options(): LoomiOption[] {
    if (Array.isArray(this.data) && this.data.length) {
      return this.data.map((row) =>
        row.divider
          ? { label: "", value: "", divider: true }
          : {
              label: String(row[this.labelKey] ?? ""),
              value: String(row[this.valueKey] ?? ""),
              image: this.imageKey ? (row[this.imageKey] as string) : undefined,
              disabled: !!row.disabled,
            },
      );
    }
    // Light DOM is not readable during server rendering; hydration fills this in.
    if (isServer) return [];
    return Array.from(this.querySelectorAll<HTMLOptionElement | HTMLHRElement>("option, hr")).map(
      (o) =>
        o instanceof HTMLHRElement
          ? { label: "", value: "", divider: true }
          : {
              label: (o.textContent ?? "").trim(),
              value: o.getAttribute("value") ?? (o.textContent ?? "").trim(),
              image: o.dataset.image,
              disabled: o.disabled,
            },
    );
  }

  private get filtered(): LoomiOption[] {
    if (!this.search) return this.options;
    const q = this.search.toLowerCase();
    // Dividers separate groups of the full list; between search matches they'd only add noise.
    return this.options.filter((o) => !o.divider && o.label.toLowerCase().includes(q));
  }

  private labelFor(value: string): string {
    return this.options.find((o) => !o.divider && o.value === value)?.label ?? value;
  }

  private toggleOpen(): void {
    if (this.isDisabled || this.readonly) return;
    if (this.open) {
      this.close(true);
      return;
    }
    this.open = !this.open;
    if (this.open) {
      const firstSelected = this.filtered.findIndex(
        (o) => choosable(o) && this.selected.includes(o.value),
      );
      this.activeIndex = firstSelected >= 0 ? firstSelected : this.firstChoosable();
      if (this.searchable) this.updateComplete.then(() => this.searchEl?.focus());
    }
  }

  /** The index of the first choosable row from `from`, stepping by `step`; -1 if none. */
  private firstChoosable(from = 0, step = 1): number {
    const opts = this.filtered;
    for (let i = from; i >= 0 && i < opts.length; i += step) if (choosable(opts[i])) return i;
    return -1;
  }

  private close(showValidation = false): void {
    this.open = false;
    this.search = "";
    this.activeIndex = -1;
    if (showValidation) this.showValidation();
  }

  /** Multiple selections submit one entry per value, like a native `<select multiple>`. */
  private syncFormValue(): void {
    this.internals.setFormValue(
      multiValueFormValue(this.name, this.selected, this.multiple),
      this.selected.join(","),
    );
  }

  private emitChange(): void {
    this.syncFormValue();
    this.syncValidity();
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }

  private choose(opt: LoomiOption): void {
    if (!choosable(opt)) return;
    if (this.multiple) {
      const has = this.selected.includes(opt.value);
      if (!has && this.maxSelectable > 0 && this.selected.length >= this.maxSelectable) {
        return;
      }
      this.selected = has
        ? this.selected.filter((v) => v !== opt.value)
        : [...this.selected, opt.value];
    } else {
      this.selected = [opt.value];
      this.close();
    }
    // Keep `selectedValue` in step, so options arriving later (a `data` swap re-parses
    // it) don't revert the user's pick.
    this.selectedValue = this.selected.join(",");
    this.dispatchEvent(
      new CustomEvent("loomi-select", {
        bubbles: true,
        composed: true,
        detail: { value: opt.value, label: opt.label, values: [...this.selected] },
      }),
    );
    this.emitChange();
  }

  private onEmptyAction(): void {
    this.dispatchEvent(
      new CustomEvent("loomi-empty-action", {
        bubbles: true,
        composed: true,
        detail: { url: this.emptyActionUrl },
      }),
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
    const empty = this.required && !this.isDisabled && !this.readonly && this.selected.length === 0;
    const external = this.error.trim() !== "";
    this.invalid = external || (empty && showInvalid);
    const validity = external ? { customError: true } : empty ? { valueMissing: true } : {};
    const message = external
      ? this.error
      : empty
        ? loomiT("validation.selectOption", {}, this.locale)
        : "";
    if (this.triggerEl) this.internals.setValidity(validity, message, this.triggerEl);
    else this.internals.setValidity(validity, message);
    return !empty && !external;
  }

  private showValidation(): void {
    this.validationVisible = true;
    this.syncValidity(true);
  }

  private onKeydown = (e: KeyboardEvent): void => {
    if (e.key === "Escape") {
      // Closing our own list uses up this Escape, so a surrounding modal stays open.
      if (this.open) e.preventDefault();
      this.close(true);
      return;
    }
    if (!this.open) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        this.toggleOpen();
      }
      return;
    }
    const opts = this.filtered;
    switch (e.key) {
      // Dividers and disabled rows are skipped; at either end the highlight stays put.
      case "ArrowDown": {
        e.preventDefault();
        const next = this.firstChoosable(this.activeIndex + 1);
        if (next >= 0) this.activeIndex = next;
        break;
      }
      case "ArrowUp": {
        e.preventDefault();
        const prev = this.firstChoosable(this.activeIndex - 1, -1);
        if (prev >= 0) this.activeIndex = prev;
        break;
      }
      case "Home":
        e.preventDefault();
        this.activeIndex = this.firstChoosable();
        break;
      case "End":
        e.preventDefault();
        this.activeIndex = this.firstChoosable(opts.length - 1, -1);
        break;
      case "Enter":
      case " ":
        // In the search box a space is text, not "choose this option".
        if (e.key === " " && e.composedPath()[0] instanceof HTMLInputElement) break;
        if (choosable(opts[this.activeIndex])) {
          e.preventDefault();
          this.choose(opts[this.activeIndex]);
        }
        break;
    }
  };

  override render(): TemplateResult {
    const topLabel = !!this.label && this.labelPosition === "top";
    const hasLabel = !!this.label && !topLabel;
    const hasSelection = this.selected.length > 0;
    const float = hasLabel && (this.open || hasSelection);
    const reserveLabelSpace = hasLabel && !hasSelection && !this.open;
    const emptyText =
      hasLabel && !this.open
        ? `${this.label}${this.required ? " *" : ""}`
        : loomiDefaultText(
            this.placeholder,
            DEFAULT_PLACEHOLDER,
            "select.placeholder",
            this.locale,
          );
    const displayText = hasSelection
      ? this.selected.map((v) => this.labelFor(v)).join(", ")
      : emptyText;
    const opts = this.filtered;

    // The trigger is an APG select-only combobox: its content (the value span) is read as
    // the combobox's value, not its name, so the name comes from the label alone — also
    // pointing at the value span would read the value twice. With no label, use the
    // forwarded aria-label; with neither, fall back to the value span so the visible
    // placeholder still names it. The listbox takes the same name.
    //
    // The listbox is the option list itself, not the panel: the search box and the
    // empty-state CTA aren't valid listbox children. With no options there is no listbox
    // (an empty one is invalid too), so the expanded trigger's required aria-controls
    // points at the panel holding the empty state instead. When `searchable` moves focus
    // into the search box, it carries aria-activedescendant too, so the highlighted
    // option is still announced while filtering.
    const ariaLabel = !this.label && this.accessibilityLabel ? this.accessibilityLabel : nothing;
    const labelledBy = topLabel
      ? TOP_LABEL_ID
      : hasLabel
        ? "loomi-label"
        : ariaLabel === nothing
          ? "loomi-value"
          : nothing;

    const activeId =
      this.open && this.activeIndex >= 0 && opts[this.activeIndex]
        ? `loomi-opt-${this.activeIndex}`
        : nothing;

    const value = html`<span id="loomi-value" class="loomi-value ${hasSelection ? "" : "placeholder"} ${reserveLabelSpace ? "sizer" : ""}">${displayText}</span>`;

    return html`
      ${topLabel ? loomiTopLabel(this.label, this.required, "loomi-control") : nothing}
      <div
        class="loomi-select size-${resolveLoomiSize(this.size, LOOMI_CONTROL_SIZES)} variant-${this.variant} ${this.open ? "open" : ""} ${float ? "float" : ""} ${this.showFocusRing ? "" : "no-focus-ring"}"
        @keydown=${this.onKeydown}
      >
        <button
          type="button"
          id="loomi-control"
          class="loomi-trigger"
          part="trigger"
          role="combobox"
          aria-haspopup="listbox"
          aria-controls=${this.open ? (opts.length ? "loomi-listbox" : "loomi-panel") : nothing}
          aria-labelledby=${labelledBy}
          aria-label=${ariaLabel}
          aria-expanded=${this.open ? "true" : "false"}
          aria-activedescendant=${activeId}
          aria-invalid=${this.invalid ? "true" : "false"}
          aria-describedby=${this.error.trim() ? "loomi-error" : nothing}
          ?disabled=${this.isDisabled}
          @click=${this.toggleOpen}
          @blur=${this.showValidation}
        >
          ${this.renderPrefix()}
          ${this.multiple ? html`<span class="loomi-values" data-sizer=${emptyText}><span class="loomi-values-row">${value}<span class="loomi-count" aria-hidden="true" hidden>${this.selected.length}</span></span></span>` : value}
          <svg class="loomi-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${CHEVRON}</svg>
        </button>
        ${
          hasLabel
            ? html`<label id="loomi-label" class="loomi-label">${this.label}${this.required ? html`<span class="loomi-req">*</span>` : nothing}</label>`
            : nothing
        }
        ${
          this.open
            ? html`<div id="loomi-panel" class="loomi-panel" part="panel" popover="manual">
              ${
                this.searchable && this.options.length
                  ? html`<div class="loomi-searchbox">
                    <input
                      class="loomi-search"
                      type="text"
                      aria-controls=${opts.length ? "loomi-listbox" : nothing}
                      aria-activedescendant=${activeId}
                      aria-autocomplete="list"
                      placeholder=${loomiT("select.searchPlaceholder", {}, this.locale)}
                      .value=${this.search}
                      @input=${(e: Event) => {
                        // Typing a filter isn't a value change; keep the composed native
                        // event from reaching listeners on the host.
                        e.stopPropagation();
                        this.search = (e.target as HTMLInputElement).value;
                        this.activeIndex = this.firstChoosable();
                      }}
                    />
                  </div>`
                  : nothing
              }
              <div
                class="loomi-list"
                id=${opts.length ? "loomi-listbox" : nothing}
                role=${opts.length ? "listbox" : nothing}
                aria-labelledby=${opts.length ? labelledBy : nothing}
                aria-label=${opts.length ? ariaLabel : nothing}
                aria-multiselectable=${opts.length && this.multiple ? "true" : nothing}
              >
                ${
                  opts.length
                    ? opts.map((o, i) => {
                        if (o.divider) {
                          // Not a listbox child: hidden from assistive tech, which reads
                          // the options either side of it as one list.
                          return html`<div class="loomi-divider" part="divider" aria-hidden="true"></div>`;
                        }
                        const sel = this.selected.includes(o.value);
                        return html`<div
                        id="loomi-opt-${i}"
                        class="loomi-option ${sel ? "selected" : ""} ${i === this.activeIndex ? "active" : ""} ${o.disabled ? "disabled" : ""}"
                        role="option"
                        aria-selected=${sel ? "true" : "false"}
                        aria-disabled=${o.disabled ? "true" : nothing}
                        @mouseenter=${() => {
                          if (!o.disabled) this.activeIndex = i;
                        }}
                        @click=${() => this.choose(o)}
                      >
                        ${o.image ? html`<img src=${o.image} alt="" />` : nothing}
                        <span>${o.label}</span>
                        ${
                          sel
                            ? html`<svg class="loomi-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">${CHECK}</svg>`
                            : nothing
                        }
                      </div>`;
                      })
                    : html`<div class="loomi-empty">
                      <span>${loomiDefaultText(this.emptyPlaceholder, DEFAULT_EMPTY_PLACEHOLDER, "select.emptyPlaceholder", this.locale)}</span>
                      ${
                        this.emptyActionLabel
                          ? this.emptyActionUrl
                            ? html`<a class="loomi-empty-action" href=${this.emptyActionUrl} @click=${this.onEmptyAction}>${this.emptyActionLabel}</a>`
                            : html`<button type="button" class="loomi-empty-action" @click=${this.onEmptyAction}>${this.emptyActionLabel}</button>`
                          : nothing
                      }
                    </div>`
                }
              </div>
            </div>`
            : nothing
        }
        <slot @slotchange=${() => this.requestUpdate()} hidden></slot>
      </div>
      ${this.error.trim() ? html`<p class="loomi-error loomi-field-error" id="loomi-error" part="error">${this.error}</p>` : nothing}
    `;
  }
}

export interface LoomiSelectSelectDetail {
  value: string;
  label: string;
  values: string[];
}

export interface LoomiSelectEmptyActionDetail {
  url: string;
}

/** Event map for `<loomi-select>`. `loomi-select` and `loomi-empty-action` are
 * dispatched by several loomi components with different detail shapes, so they
 * are typed per package instead of globally on `HTMLElementEventMap`. */
export interface LoomiSelectEventMap {
  "loomi-select": CustomEvent<LoomiSelectSelectDetail>;
  "loomi-empty-action": CustomEvent<LoomiSelectEmptyActionDetail>;
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-select": LoomiSelect;
  }
}

submitValueOnSet(LoomiSelect, ["selectedValue"]);
