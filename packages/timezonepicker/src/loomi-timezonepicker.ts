import { html, nothing, svg, type TemplateResult } from "lit";
import { customElement, property, state, query } from "lit/decorators.js";
import {
  anchorFloatingPanel,
  controlSizeStyles,
  fieldStyles,
  loomiDefaultText,
  LoomiElement,
  type LoomiFieldLabelPosition,
  type LoomiFloatingPanelHandle,
  loomiStyles,
  loomiT,
  onClickOutside,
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
} from "@loomidev/core";
import { componentStyles } from "./generated/styles.css.js";

export type LoomiTimezonepickerVariant = "default" | "minimal";

export interface LoomiTimezoneRecord {
  /** Canonical IANA identifier, e.g. "America/New_York". */
  id: string;
  /** Last path segment of the id, underscores replaced with spaces, e.g. "New York". */
  city: string;
  /** Remaining leading path segments, e.g. "America" (or "Other" for bare ids like "UTC"). */
  region: string;
  /** Current offset from UTC in minutes (DST-aware, computed for "now"). */
  offsetMinutes: number;
  /** Formatted offset, e.g. "UTC+05:30". */
  offsetLabel: string;
  /** Current local time in that zone, formatted per `locale`. */
  time: string;
}

const CHEVRON = svg`<path stroke-linecap="round" stroke-linejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />`;
const CHECK = svg`<path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />`;
const PIN = svg`<path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />`;
const DEFAULT_PLACEHOLDER = "Select a timezone";
const DEFAULT_EMPTY_PLACEHOLDER = "No timezones found";

// A small hand-picked set covering every UTC offset, used only on engines without
// `Intl.supportedValuesOf` (e.g. Safari < 15.4) — modern evergreen browsers and Node 20+
// return the full ~400-zone IANA set instead.
const FALLBACK_ZONE_IDS = [
  "UTC",
  "Pacific/Midway",
  "Pacific/Honolulu",
  "America/Anchorage",
  "America/Los_Angeles",
  "America/Denver",
  "America/Chicago",
  "America/Mexico_City",
  "America/New_York",
  "America/Halifax",
  "America/St_Johns",
  "America/Sao_Paulo",
  "Atlantic/Azores",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Madrid",
  "Europe/Rome",
  "Africa/Lagos",
  "Africa/Cairo",
  "Europe/Moscow",
  "Asia/Dubai",
  "Asia/Kabul",
  "Asia/Karachi",
  "Asia/Kolkata",
  "Asia/Kathmandu",
  "Asia/Dhaka",
  "Asia/Bangkok",
  "Asia/Shanghai",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Asia/Seoul",
  "Australia/Sydney",
  "Pacific/Norfolk",
  "Pacific/Auckland",
  "Pacific/Kiritimati",
];

function supportedTimezoneIds(): string[] {
  try {
    const supportedValuesOf = (Intl as unknown as { supportedValuesOf?: (key: string) => string[] })
      .supportedValuesOf;
    if (typeof supportedValuesOf === "function") {
      const zones = supportedValuesOf("timeZone");
      if (zones.length) return zones;
    }
  } catch {
    /* fall through to the fallback list */
  }
  return FALLBACK_ZONE_IDS;
}

function allTimezoneIds(): string[] {
  const zones = supportedTimezoneIds();
  // `Intl.supportedValuesOf("timeZone")` lists only canonical zone ids, but engines can
  // resolve to an id outside that list — a machine set to UTC reports a bare "UTC", which
  // the canonical set omits. Union the browser's own zone in so it is always selectable;
  // otherwise `browserZone` finds nothing and the "use my timezone" row silently vanishes.
  const mine = browserZoneId();
  return mine && !zones.includes(mine) ? [mine, ...zones] : zones;
}

function splitZoneId(id: string): { city: string; region: string } {
  const parts = id.split("/");
  const city = (parts[parts.length - 1] ?? id).replace(/_/g, " ");
  const region = parts.length > 1 ? parts.slice(0, -1).join(" / ").replace(/_/g, " ") : "Other";
  return { city, region };
}

// Computes the zone's current UTC offset by reading its wall-clock time for `at`,
// re-interpreting those same numbers as UTC, and diffing from the real UTC instant —
// works for any offset granularity (including the 30/45-minute zones) and stays
// DST-correct since it's keyed off `at`, unlike a baked-in offset would be.
function offsetMinutesFor(id: string, at: Date): number {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: id,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
      .formatToParts(at)
      .reduce<Record<string, string>>((acc, part) => {
        if (part.type !== "literal") acc[part.type] = part.value;
        return acc;
      }, {});
    const asUTC = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour),
      Number(parts.minute),
      Number(parts.second),
    );
    const minutes = Math.round((asUTC - at.getTime()) / 60000);
    return minutes === 0 ? 0 : minutes; // normalize -0
  } catch {
    return 0;
  }
}

function formatOffsetLabel(offsetMinutes: number): string {
  const sign = offsetMinutes < 0 ? "-" : "+";
  const abs = Math.abs(offsetMinutes);
  const h = String(Math.floor(abs / 60)).padStart(2, "0");
  const m = String(abs % 60).padStart(2, "0");
  return `UTC${sign}${h}:${m}`;
}

function currentTimeFor(id: string, locale: string, at: Date): string {
  try {
    return new Intl.DateTimeFormat(locale || undefined, {
      timeZone: id,
      hour: "numeric",
      minute: "2-digit",
    }).format(at);
  } catch {
    return "";
  }
}

function buildZoneRecords(locale: string): LoomiTimezoneRecord[] {
  const now = new Date();
  const records = allTimezoneIds().map((id) => {
    const { city, region } = splitZoneId(id);
    const offsetMinutes = offsetMinutesFor(id, now);
    return {
      id,
      city,
      region,
      offsetMinutes,
      offsetLabel: formatOffsetLabel(offsetMinutes),
      time: currentTimeFor(id, locale, now),
    };
  });
  records.sort((a, b) => a.offsetMinutes - b.offsetMinutes || a.city.localeCompare(b.city));
  return records;
}

function browserZoneId(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    return "";
  }
}

/**
 * `<loomi-timezonepicker>` — a searchable dropdown over the full IANA timezone
 * database (`Intl.supportedValuesOf("timeZone")`), each row showing its current local
 * time and live UTC offset (DST-aware, recomputed — not a baked-in value).
 *
 * `selection` accepts a canonical IANA id (e.g. `"Africa/Accra"`) or a bare city name
 * (e.g. `"Accra"`), case-insensitively.
 *
 * Form-associated: submits the IANA id under `name`.
 *
 * @csspart trigger - The clickable trigger.
 * @csspart panel - The dropdown panel.
 * @fires loomi-select - `detail: { id, city, region, offsetLabel }` when a zone is chosen.
 * @fires change - Fired when the selection changes (composed).
 * @cssprop --loomi-option-hover-bg - Background of the highlighted row. Default `--loomi-surface-hover-primary`.
 * @cssprop --loomi-option-hover-fg - Text colour of the highlighted row. Default `--loomi-text-on-primary`.
 */
@customElement("loomi-timezonepicker")
export class LoomiTimezonepicker extends LoomiElement {
  static override styles = loomiStyles(controlSizeStyles, fieldStyles, componentStyles);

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

  @property({ reflect: true }) name = "";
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
  @property({ converter: booleanAttribute, reflect: true }) disabled = false;
  @property({ converter: booleanAttribute, reflect: true }) readonly = false;
  @property({ converter: booleanAttribute, reflect: true }) required = false;
  /** Size preset: `tiny` | `small` | `regular` | `medium` | `big`. Equal names give equal heights across every form control and `<loomi-button>`. */
  @property() size: LoomiSize = "regular";
  @property() variant: LoomiTimezonepickerVariant = "default";
  @property({ attribute: "empty-placeholder" }) emptyPlaceholder: string =
    DEFAULT_EMPTY_PLACEHOLDER;
  @property({ converter: booleanAttribute, reflect: true }) invalid = false;

  @state() private open = false;
  @query(".loomi-timezonepicker") private floatAnchorEl?: HTMLElement;
  @query(".loomi-panel") private floatPanelEl?: HTMLElement;
  private floating?: LoomiFloatingPanelHandle;
  @state() private search = "";
  @state() private selectedId = "";
  /** Index of the keyboard-highlighted option within `this.filtered`, while open. */
  @state() private activeIndex = -1;

  @query(".loomi-search") private searchEl?: HTMLInputElement;
  @query(".loomi-trigger") private triggerEl?: HTMLButtonElement;

  private recordsCache: { locale: string; at: number; records: LoomiTimezoneRecord[] } | null =
    null;

  private cleanupClickOutside?: () => void;

  override connectedCallback(): void {
    if (!this.hasUpdated) this.initialSelection = this.selection;
    super.connectedCallback();
    this.cleanupClickOutside = onClickOutside(this, () => {
      if (this.open) this.close(true);
    });
  }

  formResetCallback(): void {
    this.selection = this.initialSelection;
    this.selectedId = this.resolveZone(this.initialSelection)?.id ?? "";
    this.open = false;
    this.search = "";
    this.activeIndex = -1;
    this.validationVisible = false;
    this.invalid = false;
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.releaseFloatingPanel();
    this.cleanupClickOutside?.();
  }

  override willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has("selection")) {
      this.selectedId = this.resolveZone(this.selection)?.id ?? "";
    }
    this.internals.setFormValue(this.submitValue);
    this.syncValidity();
  }

  /** Pre-built zone list (id, city, region, live offset, live local time) — recomputed
   * at most once a minute (or on a locale change) so offsets stay fresh without a timer. */
  private get records(): LoomiTimezoneRecord[] {
    const now = Date.now();
    if (
      !this.recordsCache ||
      this.recordsCache.locale !== this.locale ||
      now - this.recordsCache.at > 60_000
    ) {
      this.recordsCache = { locale: this.locale, at: now, records: buildZoneRecords(this.locale) };
    }
    return this.recordsCache.records;
  }

  private resolveZone(raw: string): LoomiTimezoneRecord | undefined {
    const q = raw.trim();
    if (!q) return undefined;
    const lower = q.toLowerCase();
    return (
      this.records.find((z) => z.id.toLowerCase() === lower) ??
      this.records.find((z) => z.city.toLowerCase() === lower)
    );
  }

  private get submitValue(): string {
    return this.selectedId;
  }

  private get selectedRecord(): LoomiTimezoneRecord | undefined {
    return this.selectedId ? this.records.find((z) => z.id === this.selectedId) : undefined;
  }

  private get browserZone(): LoomiTimezoneRecord | undefined {
    const id = browserZoneId();
    return id ? this.records.find((z) => z.id === id) : undefined;
  }

  private get filtered(): readonly LoomiTimezoneRecord[] {
    if (!this.search) return this.records;
    const q = this.search.trim().toLowerCase();
    return this.records.filter(
      (z) =>
        z.city.toLowerCase().includes(q) ||
        z.region.toLowerCase().includes(q) ||
        z.id.toLowerCase().includes(q) ||
        z.offsetLabel.toLowerCase().includes(q),
    );
  }

  /** Clear the current selection. */
  reset(): void {
    this.selection = "";
    this.selectedId = "";
    this.emitChange();
  }

  private toggleOpen(): void {
    if (this.isDisabled || this.readonly) return;
    if (this.open) {
      this.close(true);
      return;
    }
    this.open = true;
    const selectedIndex = this.filtered.findIndex((z) => z.id === this.selectedId);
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

  private choose(rec: LoomiTimezoneRecord): void {
    this.selectedId = rec.id;
    this.selection = rec.id;
    this.close();
    this.dispatchEvent(
      new CustomEvent("loomi-select", {
        bubbles: true,
        composed: true,
        detail: { id: rec.id, city: rec.city, region: rec.region, offsetLabel: rec.offsetLabel },
      }),
    );
    this.emitChange();
  }

  private useMyTimezone(): void {
    const rec = this.browserZone;
    if (rec) this.choose(rec);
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
    const empty = this.required && !this.isDisabled && !this.readonly && this.selectedId === "";
    this.invalid = empty && showInvalid;
    const validity = empty ? { valueMissing: true } : {};
    const message = empty ? loomiT("validation.selectOption", {}, this.locale) : "";
    if (this.triggerEl) this.internals.setValidity(validity, message, this.triggerEl);
    else this.internals.setValidity(validity, message);
    return !empty;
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
    const myZone = this.browserZone;
    const activeId =
      this.activeIndex >= 0 && opts[this.activeIndex]
        ? `loomi-timezone-${this.activeIndex}`
        : nothing;
    const ariaLabel = !this.label && this.accessibilityLabel ? this.accessibilityLabel : nothing;
    const labelledBy = this.label ? "loomi-label" : ariaLabel === nothing ? "loomi-value" : nothing;
    // The listbox is the option list itself, not the panel: the search box and the
    // "use my timezone" button aren't valid listbox children. With no matches there is no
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
            placeholder=${loomiT("timezonepicker.searchPlaceholder", {}, this.locale)}
            .value=${this.search}
            @input=${(e: Event) => {
              this.search = (e.target as HTMLInputElement).value;
              this.activeIndex = this.filtered.length ? 0 : -1;
            }}
          />
        </div>
        ${
          myZone
            ? html`<button type="button" class="loomi-detect" @click=${() => this.useMyTimezone()}>
              <svg class="loomi-pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${PIN}</svg>
              <span class="loomi-detect-label">${loomiT("timezonepicker.detectLabel", {}, this.locale)}</span>
              <span class="loomi-detect-zone">${myZone.city} (${myZone.offsetLabel})</span>
            </button>`
            : nothing
        }
        <div
          class="loomi-list"
          id=${opts.length ? "loomi-listbox" : nothing}
          role=${opts.length ? "listbox" : nothing}
          aria-labelledby=${opts.length ? labelledBy : nothing}
          aria-label=${opts.length ? ariaLabel : nothing}
        >
          ${
            opts.length
              ? opts.map((z, i) => {
                  const sel = z.id === this.selectedId;
                  return html`<div
                  id="loomi-timezone-${i}"
                  class="loomi-option ${sel ? "selected" : ""} ${i === this.activeIndex ? "active" : ""}"
                  role="option"
                  aria-selected=${sel ? "true" : "false"}
                  @mouseenter=${() => (this.activeIndex = i)}
                  @click=${() => this.choose(z)}
                >
                  <span class="loomi-option-text">
                    <span class="loomi-option-city">${z.city}</span>
                    <span class="loomi-option-region">${z.region}</span>
                  </span>
                  <span class="loomi-option-meta">
                    <span class="loomi-option-time">${z.time}</span>
                    <span class="loomi-option-offset">${z.offsetLabel}</span>
                  </span>
                  ${
                    sel
                      ? html`<svg class="loomi-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">${CHECK}</svg>`
                      : nothing
                  }
                </div>`;
                })
              : html`<div class="loomi-empty">${loomiDefaultText(this.emptyPlaceholder, DEFAULT_EMPTY_PLACEHOLDER, "timezonepicker.emptyPlaceholder", this.locale)}</div>`
          }
        </div>
      </div>
    `;
  }

  private get floatLabel(): boolean {
    if (!this.label) return false;
    return this.open || !!this.selectedId;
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
    const hasLabel = !!this.label;
    const hasSelection = !!this.selectedId;
    const reserveLabelSpace = hasLabel && !hasSelection && !this.open;
    const rec = this.selectedRecord;
    const displayText =
      hasSelection && rec
        ? `${rec.city} (${rec.offsetLabel})`
        : reserveLabelSpace
          ? `${this.label}${this.required ? " *" : ""}`
          : loomiDefaultText(
              this.placeholder,
              DEFAULT_PLACEHOLDER,
              "timezonepicker.placeholder",
              this.locale,
            );

    const activeId =
      this.open && this.activeIndex >= 0 && this.filtered[this.activeIndex]
        ? `loomi-timezone-${this.activeIndex}`
        : nothing;
    // APG select-only combobox: the trigger's content is read as its value, so the name
    // comes from the label alone (then the forwarded aria-label, then the value span so
    // the placeholder still names it). The option list takes the same name.
    const ariaLabel = !hasLabel && this.accessibilityLabel ? this.accessibilityLabel : nothing;
    const labelledBy = hasLabel ? "loomi-label" : ariaLabel === nothing ? "loomi-value" : nothing;

    const classes = `loomi-timezonepicker size-${resolveLoomiSize(this.size, LOOMI_CONTROL_SIZES)} ${this.open ? "open" : ""} ${this.floatLabel ? "float" : ""}`;
    return html`
      <div class=${classes} @keydown=${this.onKeydown}>
        <button
          type="button"
          class="loomi-trigger variant-${this.variant}"
          part="trigger"
          role="combobox"
          aria-haspopup="listbox"
          aria-controls=${this.open ? (this.filtered.length ? "loomi-listbox" : "loomi-panel") : nothing}
          aria-labelledby=${labelledBy}
          aria-label=${ariaLabel}
          aria-expanded=${this.open ? "true" : "false"}
          aria-activedescendant=${activeId}
          ?disabled=${this.isDisabled}
          @click=${() => this.toggleOpen()}
          @blur=${this.showValidation}
        >
          <span id="loomi-value" class="loomi-value ${hasSelection ? "" : "placeholder"} ${reserveLabelSpace ? "sizer" : ""}">${displayText}</span>
          <svg class="loomi-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${CHEVRON}</svg>
        </button>
        ${
          hasLabel
            ? html`<label id="loomi-label" class="loomi-label">${this.label}${this.required ? html`<span class="loomi-req">*</span>` : nothing}</label>`
            : nothing
        }
        ${this.renderPanel()}
      </div>
    `;
  }
}

export interface LoomiTimezonepickerSelectDetail {
  id: string;
  city: string;
  region: string;
  offsetLabel: string;
}

/** Event map for `<loomi-timezonepicker>`. `loomi-select` is dispatched by several
 * loomi components with different detail shapes, so it is typed per package
 * instead of globally on `HTMLElementEventMap`. */
export interface LoomiTimezonepickerEventMap {
  "loomi-select": CustomEvent<LoomiTimezonepickerSelectDetail>;
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-timezonepicker": LoomiTimezonepicker;
  }
}

submitValueOnSet(LoomiTimezonepicker, ["selection"]);
