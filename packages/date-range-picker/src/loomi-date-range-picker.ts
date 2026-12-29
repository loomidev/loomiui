import { css, html, nothing, type PropertyValues } from "lit";
import { customElement, state } from "lit/decorators.js";
import {
  LoomiElement,
  loomiStyles,
  onClickOutside,
  booleanAttribute,
  loomiT,
  loomiDefaultText,
  loomiDateFormatter,
} from "@loomidev/core";
import "@loomidev/button/loomi-button.js";
import "@loomidev/datepicker/loomi-datepicker.js";
import type {
  DateRangeApplyDetail,
  DateRangeChangeDetail,
  DateRangeOpenChangeDetail,
  DateRangePreset,
  DateRangeValue,
} from "./types.js";

const DEFAULT_LABEL = "Date range";
const DEFAULT_PLACEHOLDER = "Select date range";
const DEFAULT_PRESET_LABELS: Record<string, string> = {
  today: "Today",
  yesterday: "Yesterday",
  "last-7-days": "Last 7 days",
  "last-30-days": "Last 30 days",
  "this-month": "This month",
  "last-month": "Last month",
};

function toIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

function formatDate(value: string, locale: string) {
  if (!value) {
    return "";
  }

  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return loomiDateFormatter(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

function createDefaultPresets(referenceDate = new Date()): DateRangePreset[] {
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );
  const yesterday = addDays(today, -1);
  const last7Start = addDays(today, -6);
  const last30Start = addDays(today, -29);
  const thisMonthStart = startOfMonth(today);
  const lastMonthStart = startOfMonth(new Date(today.getFullYear(), today.getMonth() - 1, 1));
  const lastMonthEnd = endOfMonth(lastMonthStart);

  return [
    {
      id: "today",
      label: DEFAULT_PRESET_LABELS.today,
      startDate: toIsoDate(today),
      endDate: toIsoDate(today),
    },
    {
      id: "yesterday",
      label: DEFAULT_PRESET_LABELS.yesterday,
      startDate: toIsoDate(yesterday),
      endDate: toIsoDate(yesterday),
    },
    {
      id: "last-7-days",
      label: DEFAULT_PRESET_LABELS["last-7-days"],
      startDate: toIsoDate(last7Start),
      endDate: toIsoDate(today),
    },
    {
      id: "last-30-days",
      label: DEFAULT_PRESET_LABELS["last-30-days"],
      startDate: toIsoDate(last30Start),
      endDate: toIsoDate(today),
    },
    {
      id: "this-month",
      label: DEFAULT_PRESET_LABELS["this-month"],
      startDate: toIsoDate(thisMonthStart),
      endDate: toIsoDate(today),
    },
    {
      id: "last-month",
      label: DEFAULT_PRESET_LABELS["last-month"],
      startDate: toIsoDate(lastMonthStart),
      endDate: toIsoDate(lastMonthEnd),
    },
  ];
}

/**
 * `<loomi-date-range-picker>` — a two-month range picker with presets and an optional
 * comparison range.
 *
 * @fires loomi-date-range-change - `detail: { value, presetId }` whenever the range changes.
 * @fires loomi-date-range-apply - `detail: { value, presetId }` when the range is applied.
 * @fires loomi-date-range-open-change - `detail: { open }` when the panel opens or closes.
 * @cssprop --loomi-date-range-picker-z-index - Stacking order of the calendar popover.
 */
@customElement("loomi-date-range-picker")
export class LoomiDateRangePicker extends LoomiElement {
  static properties = {
    ...LoomiElement.properties,
    presets: { attribute: false },
    open: { converter: booleanAttribute, reflect: true },
    startDate: { attribute: "start-date", reflect: true },
    endDate: { attribute: "end-date", reflect: true },
    compareStartDate: { attribute: "compare-start-date" },
    compareEndDate: { attribute: "compare-end-date" },
    presetId: { attribute: "preset-id" },
    label: {},
    placeholder: {},
    min: {},
    max: {},
    comparison: { converter: booleanAttribute, reflect: true },
    locale: {},
    showPresets: { attribute: "show-presets", converter: booleanAttribute, reflect: true },
  };

  static override styles = loomiStyles(css`
    :host {
      --loomi-date-border: var(--loomi-surface-border, var(--_loomi-surface-border-default, #d9dee3));
      --loomi-date-muted: var(--loomi-text-muted, var(--_loomi-text-muted-default, #62717d));
      --loomi-date-surface: var(--loomi-surface, var(--_loomi-surface-default));
      --loomi-date-surface-active: var(--_loomi-dark-selected, var(--loomi-primary-50, var(--_loomi-primary-50-default, #eff6ff)));
      --loomi-date-surface-hover: var(--loomi-surface-hover, var(--_loomi-surface-hover-default, #f9fbfc));
      --loomi-date-text: var(--loomi-text, var(--_loomi-text-default, #172026));
      --loomi-date-text-secondary: var(--loomi-text-secondary, var(--_loomi-text-secondary-default, #33424f));
      --loomi-date-accent: var(--loomi-primary-600, var(--_loomi-primary-600-default, #2563eb));
      --loomi-date-accent-strong: var(--_loomi-dark-text-primary, var(--loomi-primary-700, var(--_loomi-primary-700-default, #174ea6)));
      display: inline-block;
      color: var(--loomi-date-text);
      font-family: Inter, ui-sans-serif, system-ui, sans-serif;
      position: relative;
    }

    .field {
      display: grid;
      gap: 6px;
    }

    label {
      color: var(--loomi-date-text-secondary);
      font-size: 13px;
      font-weight: 700;
    }

    .trigger {
      min-width: 280px;
      min-height: 38px;
      display: inline-flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      border: 1px solid var(--loomi-date-border);
      border-radius: 6px;
      background: var(--loomi-date-surface);
      color: inherit;
      padding: 0 10px;
      font: inherit;
      cursor: pointer;
    }

    .trigger-text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .chevron {
      color: var(--loomi-date-muted);
      font-size: 12px;
    }

    .popover {
      position: fixed;
      z-index: var(--loomi-date-range-picker-z-index, 2147480000);
      top: var(--loomi-date-range-picker-y, 0px);
      left: var(--loomi-date-range-picker-x, 0px);
      width: min(640px, calc(100vw - 32px));
      overflow: visible;
      border: 1px solid var(--loomi-date-border);
      border-radius: 8px;
      background: var(--loomi-date-surface);
      box-shadow: 0 18px 50px rgb(15 23 42 / 0.16);
    }

    .content {
      display: grid;
      grid-template-columns: 180px minmax(0, 1fr);
    }

    :host(:not([show-presets])) .content {
      grid-template-columns: 1fr;
    }

    .presets {
      display: grid;
      align-content: start;
      gap: 4px;
      border-right: 1px solid var(--loomi-date-border);
      padding: 8px;
    }

    .preset {
      min-height: 34px;
      border: 1px solid transparent;
      border-radius: 6px;
      background: transparent;
      color: inherit;
      padding: 0 10px;
      text-align: left;
      font: inherit;
      cursor: pointer;
    }

    .preset:hover,
    .preset[aria-pressed="true"] {
      background: var(--loomi-date-surface-active);
      color: var(--loomi-date-accent-strong);
    }

    .ranges {
      display: grid;
      gap: 16px;
      padding: 16px;
    }

    .range-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }

    .input-field {
      display: grid;
      gap: 6px;
    }

    .input-field span,
    .compare-toggle {
      color: var(--loomi-date-muted);
      font-size: 13px;
      font-weight: 600;
    }

    .compare-toggle {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      width: fit-content;
    }

    .range-grid loomi-datepicker {
      width: 100%;
    }

    .footer {
      display: flex;
      justify-content: end;
      gap: 8px;
      border-top: 1px solid var(--loomi-date-border);
      padding: 12px;
    }

    @media (max-width: 640px) {
      .content,
      .range-grid {
        grid-template-columns: 1fr;
      }

      .presets {
        border-right: 0;
        border-bottom: 1px solid var(--loomi-date-border);
      }
    }
  `);

  presets: DateRangePreset[] = createDefaultPresets();
  open = false;
  startDate = "";
  endDate = "";
  compareStartDate = "";
  compareEndDate = "";
  presetId = "custom";
  label: string = DEFAULT_LABEL;
  placeholder: string = DEFAULT_PLACEHOLDER;
  /** Locale for the built-in text and the displayed dates. Defaults to the shared locale. */
  locale = "";
  min = "";
  max = "";
  comparison = false;
  showPresets = true;
  @state() private popoverX = 0;
  @state() private popoverY = 0;
  private cleanupOutside?: () => void;
  private cleanupPlacement?: () => void;
  private placementFrame = 0;

  connectedCallback() {
    super.connectedCallback();
    // Capture phase: runs before a surrounding modal's document listener, so Escape closes
    // this picker first and the modal sees the Escape as used.
    document.addEventListener("keydown", this.handleDocumentKeydown, true);

    if (!this.startDate || !this.endDate) {
      const defaultPreset =
        this.presets.find((preset) => preset.id === "last-30-days") ?? this.presets[0];
      if (defaultPreset) {
        this.applyPresetValue(defaultPreset, false);
      }
    }
  }

  disconnectedCallback() {
    document.removeEventListener("keydown", this.handleDocumentKeydown, true);
    this.cleanupOutside?.();
    this.cleanupPlacement?.();
    cancelAnimationFrame(this.placementFrame);
    super.disconnectedCallback();
  }

  override updated(changed: PropertyValues<this>): void {
    if (changed.has("open")) {
      this.syncPlacement();
    }
  }

  render() {
    return html`
      <div class="field">
        <label>${loomiDefaultText(this.label, DEFAULT_LABEL, "dateRangePicker.label", this.locale)}</label>
        <button class="trigger" type="button" aria-expanded=${this.open ? "true" : "false"} @click=${this.toggleOpen}>
          <span class="trigger-text">${this.getDisplayValue()}</span>
          <span class="chevron">${loomiT(this.open ? "common.close" : "dateRangePicker.open", {}, this.locale)}</span>
        </button>
      </div>
      ${this.open ? this.renderPopover() : nothing}
    `;
  }

  private renderPopover() {
    return html`
      <section
        class="popover"
        style=${`--loomi-date-range-picker-x:${this.popoverX}px;--loomi-date-range-picker-y:${this.popoverY}px`}
        @click=${(event: Event) => event.stopPropagation()}
      >
        <div class="content">
          ${this.showPresets ? this.renderPresets() : nothing}
          <div class="ranges">
            ${this.renderRangeFields(this.t("primaryRange"), "startDate", "endDate")}
            <label class="compare-toggle">
              <input type="checkbox" .checked=${this.comparison} @change=${this.handleComparisonToggle} />
              <span>${this.t("compare")}</span>
            </label>
            ${this.comparison ? this.renderRangeFields(this.t("comparisonRange"), "compareStartDate", "compareEndDate") : nothing}
          </div>
        </div>
        <div class="footer">
          <loomi-button type="secondary" size="small" @click=${this.closePicker}>${loomiT("common.cancel", {}, this.locale)}</loomi-button>
          <loomi-button size="small" @click=${this.applyRange}>${loomiT("common.apply", {}, this.locale)}</loomi-button>
        </div>
      </section>
    `;
  }

  private renderPresets() {
    return html`
      <nav class="presets" aria-label=${this.t("presets")}>
        ${this.presets.map((preset) => {
          const pressed = this.presetId === preset.id;
          return html`
            <button
              class="preset"
              type="button"
              aria-pressed=${pressed ? "true" : "false"}
              @click=${() => this.handlePresetClick(preset)}
            >
              ${this.presetLabel(preset)}
            </button>
          `;
        })}
      </nav>
    `;
  }

  private renderRangeFields(
    label: string,
    startProperty: "startDate" | "compareStartDate",
    endProperty: "endDate" | "compareEndDate",
  ) {
    return html`
      <section class="input-field">
        <span>${label}</span>
        <div class="range-grid">
          <label class="input-field">
            <span>${this.t("start")}</span>
            <loomi-datepicker
              size="small"
              format="yyyy-mm-dd"
              .locale=${this.locale}
              placeholder=${this.t("selectStart")}
              .selectedValue=${this[startProperty]}
              min-date=${this.min || nothing}
              max-date=${this.max || nothing}
              @change=${(event: Event) => this.handleDatepickerChange(event, startProperty)}
            ></loomi-datepicker>
          </label>
          <label class="input-field">
            <span>${this.t("end")}</span>
            <loomi-datepicker
              size="small"
              format="yyyy-mm-dd"
              .locale=${this.locale}
              placeholder=${this.t("selectEnd")}
              .selectedValue=${this[endProperty]}
              min-date=${this.min || nothing}
              max-date=${this.max || nothing}
              @change=${(event: Event) => this.handleDatepickerChange(event, endProperty)}
            ></loomi-datepicker>
          </label>
        </div>
      </section>
    `;
  }

  private t(key: string): string {
    return loomiT(`dateRangePicker.${key}`, {}, this.locale);
  }

  /** The built-in presets are translated; a preset with its own label keeps it. */
  private presetLabel(preset: DateRangePreset): string {
    const english = DEFAULT_PRESET_LABELS[preset.id];
    return english === undefined
      ? preset.label
      : loomiDefaultText(
          preset.label,
          english,
          `dateRangePicker.presetLabels.${preset.id}`,
          this.locale,
        );
  }

  private toggleOpen = (event: Event) => {
    event.stopPropagation();
    this.open = !this.open;
    this.syncOutsideClick();
    this.dispatchOpenChange();
  };

  private closePicker = () => {
    this.open = false;
    this.syncOutsideClick();
    this.dispatchOpenChange();
  };

  private applyRange = () => {
    this.normalizeRange();
    this.dispatchDateEvent<DateRangeApplyDetail>("loomi-date-range-apply", {
      value: this.getValue(),
      presetId: this.presetId,
    });
    this.closePicker();
  };

  private handlePresetClick(preset: DateRangePreset) {
    this.applyPresetValue(preset, true);
  }

  private handleDatepickerChange(
    event: Event,
    property: "startDate" | "endDate" | "compareStartDate" | "compareEndDate",
  ) {
    const detail = (event as CustomEvent<{ dates?: string[] }>).detail;
    const isoDate = detail?.dates?.[0];
    if (!isoDate) {
      return;
    }

    this[property] = isoDate;
    this.presetId = "custom";
    this.normalizeRange();
    this.dispatchChange();
  }

  private handleComparisonToggle = (event: Event) => {
    this.comparison = (event.target as HTMLInputElement).checked;

    if (!this.comparison) {
      this.compareStartDate = "";
      this.compareEndDate = "";
    } else if (!this.compareStartDate || !this.compareEndDate) {
      this.setDefaultComparisonRange();
    }

    this.dispatchChange();
    this.schedulePlacement();
  };

  private handleDocumentKeydown = (event: KeyboardEvent) => {
    if (!this.open || event.key !== "Escape" || event.defaultPrevented) {
      return;
    }

    event.preventDefault();
    this.closePicker();
  };

  private syncOutsideClick() {
    this.cleanupOutside?.();
    this.cleanupOutside = this.open ? onClickOutside(this, () => this.closePicker()) : undefined;
  }

  private syncPlacement() {
    this.cleanupPlacement?.();
    cancelAnimationFrame(this.placementFrame);
    if (!this.open) {
      this.cleanupPlacement = undefined;
      return;
    }

    const reposition = (): void => this.schedulePlacement();
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    this.cleanupPlacement = () => {
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
    this.schedulePlacement();
  }

  private schedulePlacement(): void {
    cancelAnimationFrame(this.placementFrame);
    this.placementFrame = requestAnimationFrame(() => {
      void this.updateComplete.then(() => this.resolvePlacement());
    });
  }

  private resolvePlacement(): void {
    if (!this.open) return;

    const popover = this.renderRoot.querySelector<HTMLElement>(".popover");
    const trigger = this.renderRoot.querySelector<HTMLElement>(".trigger");
    if (!popover || !trigger) return;

    const triggerRect = trigger.getBoundingClientRect();
    const popoverRect = popover.getBoundingClientRect();
    const margin = 8;
    const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
    const viewportHeight = document.documentElement.clientHeight || window.innerHeight;
    const popoverWidth = popoverRect.width || Math.min(640, viewportWidth - margin * 2);
    const popoverHeight = popoverRect.height || 420;
    const alignLeft = viewportWidth <= 640;

    let x = alignLeft ? triggerRect.left : triggerRect.right - popoverWidth;
    let y = triggerRect.bottom + margin;

    x = Math.min(Math.max(margin, x), Math.max(margin, viewportWidth - margin - popoverWidth));
    y = Math.min(Math.max(margin, y), Math.max(margin, viewportHeight - margin - popoverHeight));

    this.popoverX = x;
    this.popoverY = y;
  }

  private applyPresetValue(preset: DateRangePreset, emitChange: boolean) {
    this.startDate = preset.startDate;
    this.endDate = preset.endDate;
    this.presetId = preset.id;

    if (preset.compareStartDate && preset.compareEndDate) {
      this.comparison = true;
      this.compareStartDate = preset.compareStartDate;
      this.compareEndDate = preset.compareEndDate;
    }

    if (emitChange) {
      this.dispatchChange();
    }
  }

  private normalizeRange() {
    if (this.startDate && this.endDate && this.startDate > this.endDate) {
      const previousStart = this.startDate;
      this.startDate = this.endDate;
      this.endDate = previousStart;
    }

    if (
      this.compareStartDate &&
      this.compareEndDate &&
      this.compareStartDate > this.compareEndDate
    ) {
      const previousStart = this.compareStartDate;
      this.compareStartDate = this.compareEndDate;
      this.compareEndDate = previousStart;
    }
  }

  private setDefaultComparisonRange() {
    if (!this.startDate || !this.endDate) {
      return;
    }

    const start = new Date(`${this.startDate}T00:00:00`);
    const end = new Date(`${this.endDate}T00:00:00`);
    const durationDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000) + 1);
    const comparisonEnd = addDays(start, -1);
    const comparisonStart = addDays(comparisonEnd, -durationDays + 1);

    this.compareStartDate = toIsoDate(comparisonStart);
    this.compareEndDate = toIsoDate(comparisonEnd);
  }

  private dispatchChange() {
    this.dispatchDateEvent<DateRangeChangeDetail>("loomi-date-range-change", {
      value: this.getValue(),
      presetId: this.presetId,
    });
  }

  private dispatchOpenChange() {
    this.dispatchDateEvent<DateRangeOpenChangeDetail>("loomi-date-range-open-change", {
      open: this.open,
    });
  }

  private dispatchDateEvent<TDetail>(name: string, detail: TDetail) {
    this.dispatchEvent(
      new CustomEvent<TDetail>(name, {
        bubbles: true,
        composed: true,
        detail,
      }),
    );
  }

  private getValue(): DateRangeValue {
    const value: DateRangeValue = {
      startDate: this.startDate,
      endDate: this.endDate,
    };

    if (this.comparison && this.compareStartDate && this.compareEndDate) {
      value.compareStartDate = this.compareStartDate;
      value.compareEndDate = this.compareEndDate;
    }

    return value;
  }

  private getDisplayValue() {
    if (!this.startDate || !this.endDate) {
      return loomiDefaultText(
        this.placeholder,
        DEFAULT_PLACEHOLDER,
        "dateRangePicker.placeholder",
        this.locale,
      );
    }

    const primary = `${formatDate(this.startDate, this.locale)} - ${formatDate(this.endDate, this.locale)}`;

    if (!this.comparison || !this.compareStartDate || !this.compareEndDate) {
      return primary;
    }

    const comparison = `${formatDate(this.compareStartDate, this.locale)} - ${formatDate(this.compareEndDate, this.locale)}`;
    return loomiT("dateRangePicker.comparedWith", { primary, comparison }, this.locale);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-date-range-picker": LoomiDateRangePicker;
  }

  interface HTMLElementEventMap {
    "loomi-date-range-change": CustomEvent<DateRangeChangeDetail>;
    "loomi-date-range-apply": CustomEvent<DateRangeApplyDetail>;
    "loomi-date-range-open-change": CustomEvent<DateRangeOpenChangeDetail>;
  }
}
