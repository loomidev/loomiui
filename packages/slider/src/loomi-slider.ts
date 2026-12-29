import { html, nothing, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { live } from "lit/directives/live.js";
import {
  LoomiElement,
  loomiStyles,
  accentVars,
  type LoomiColor,
  LoomiFieldErrorController,
  booleanAttribute,
  loomiT,
  attachFormInternals,
  readFormValue,
  type LoomiFormValue,
  submitValueOnSet,
} from "@loomidev/core";
import { componentStyles } from "./generated/styles.css.js";

const FILL_TRANSITION_MS = 600;

// Registering these as <percentage> custom properties (rather than the untyped default)
// is what makes the browser interpolate them smoothly for the entrance transition below,
// instead of snapping straight to the new value. This has to go through the
// CSS.registerProperty() JS API rather than an `@property` rule in the component's own
// stylesheet - at least in some engines, `@property` declared inside a shadow root's
// adopted stylesheet is parsed fine but silently ignored for animation purposes.
if (typeof CSS !== "undefined" && typeof CSS.registerProperty === "function") {
  for (const name of ["--loomi-range-start", "--loomi-range-end"]) {
    try {
      CSS.registerProperty({ name, syntax: "<percentage>", inherits: true, initialValue: "0%" });
    } catch {
      // Already registered (e.g. hot reload, or another instance's module got here first).
    }
  }
}

/**
 * `<loomi-slider>` — select a numeric value or numeric range with a slider.
 * Form-associated: submits the value under `name`.
 *
 * Label it with `label` (visible) or `accessible-label` (screen readers only). Format the
 * shown values with `value-prefix` / `value-suffix` ("25 yrs", "$40"), and `max-label`
 * for the top of the scale ("75+"). The formatted text is also the handles' `aria-valuetext`.
 *
 * @csspart label - The visible label.
 * @fires input - As the value changes (composed).
 * @fires change - On commit (composed).
 */
@customElement("loomi-slider")
export class LoomiSlider extends LoomiElement {
  static override styles = loomiStyles(componentStyles);
  static formAssociated = true;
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
  private initialSelected = 0;
  private initialSelectedEnd = 100;

  @property({ reflect: true }) name = "";
  @property() color: LoomiColor = "primary" as LoomiColor;
  @property({ type: Number }) min = 0;
  @property({ type: Number }) max = 100;
  @property({ type: Number }) step = 1;
  @property({ type: Number }) selected = 0;
  @property({ type: Number, attribute: "selected-end" }) selectedEnd = 100;
  @property({ converter: booleanAttribute, reflect: true }) range = false;
  @property({ converter: booleanAttribute, reflect: true }) vertical = false;
  @property() marks: string | number[] = "";
  @property({ attribute: "handle-width" }) handleWidth = "";
  @property({ attribute: "track-radius" }) trackRadius = "999px";
  @property({ attribute: "handle-variant" }) handleVariant: "default" | "square" | "line" =
    "default";
  @property({ attribute: "value-target" }) valueTarget = "";
  @property({ type: Boolean, attribute: "show-tooltip", converter: booleanAttribute })
  showTooltip = true;
  @property({ type: Boolean, attribute: "show-values", converter: booleanAttribute })
  showValues = true;
  /** Visible label above the slider; also names the handles for screen readers. */
  @property() label = "";
  /** Name for screen readers when there is no visible `label`. */
  @property({ attribute: "accessible-label" }) accessibleLabel = "";
  /** Text before each shown value, e.g. `$`. */
  @property({ attribute: "value-prefix" }) valuePrefix = "";
  /** Text after each shown value, e.g. ` yrs` (include the space you want). */
  @property({ attribute: "value-suffix" }) valueSuffix = "";
  /** Text shown instead of the value when a handle sits at `max`, e.g. `75+`. */
  @property({ attribute: "max-label" }) maxLabel = "";

  /** False until just after first paint, so the track can render empty for one frame
   * and then fill in to the starting value as an entrance animation. */
  @state() private revealed = false;
  /** True only while the entrance animation should be transitioning, so later drag
   * interactions apply instantly instead of lagging behind a transition. */
  @state() private animatingEntrance = true;
  /** True only while a track click (not a drag) is animating the fill to its target,
   * reusing the same transition as the entrance animation. */
  @state() private animatingClick = false;
  /** Whether the pointer has moved since it went down, so a click (no movement) can
   * be told apart from a drag (movement) in `onInput`. */
  private movedSincePointerDown = false;
  private clickAnimationTimer?: ReturnType<typeof setTimeout>;

  override connectedCallback(): void {
    if (!this.hasUpdated) {
      this.initialSelected = this.selected;
      this.initialSelectedEnd = this.selectedEnd;
    }
    super.connectedCallback();
  }

  formResetCallback(): void {
    this.selected = this.initialSelected;
    this.selectedEnd = this.initialSelectedEnd;
    this.revealed = true;
    this.animatingClick = false;
  }

  override willUpdate(): void {
    this.internals.setFormValue(this.value);
  }

  override firstUpdated(): void {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        this.revealed = true;
        setTimeout(() => {
          this.animatingEntrance = false;
        }, FILL_TRANSITION_MS);
      });
    });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.clickAnimationTimer);
  }

  /**
   * The current value as a string — `"40"`, or `"20 - 80"` with `range` — the same string
   * the form submits. Setting it (a number, or `"start - end"` with `range`) moves the
   * handles without firing `input` or `change`, like a native range input.
   */
  get value(): string {
    if (!this.range) return String(this.startValue);
    return `${this.startValue} - ${this.endValue}`;
  }
  set value(value: string) {
    const [start, end] = String(value ?? "")
      .split(" - ")
      .map((part) => (part.trim() === "" ? NaN : Number(part)));
    if (Number.isFinite(start)) this.selected = start;
    if (this.range && Number.isFinite(end)) this.selectedEnd = end;
    this.internals.setFormValue(this.value);
  }

  private get lowerBound(): number {
    return Math.min(this.min, this.max);
  }

  private get upperBound(): number {
    return Math.max(this.min, this.max);
  }

  private clamp(value: number): number {
    return Math.min(this.upperBound, Math.max(this.lowerBound, value));
  }

  private get selectedValue(): number {
    return this.clamp(this.selected);
  }

  private get selectedEndValue(): number {
    return this.clamp(this.selectedEnd);
  }

  private get startValue(): number {
    return this.range ? Math.min(this.selectedValue, this.selectedEndValue) : this.selectedValue;
  }

  private get endValue(): number {
    return Math.max(this.selectedValue, this.selectedEndValue);
  }

  private get progressStyle(): string {
    const start = this.range ? this.startValue : this.lowerBound;
    const end = this.range ? this.endValue : this.startValue;
    const startPercent = this.revealed ? this.valuePercent(start) : 0;
    const endPercent = this.revealed ? this.valuePercent(end) : 0;

    const handleWidth = this.handleWidth ? ` --loomi-slider-thumb-width: ${this.handleWidth};` : "";
    return `${accentVars(this.color)} --loomi-range-start: ${startPercent}%; --loomi-range-end: ${endPercent}%; --loomi-slider-radius: ${this.trackRadius};${handleWidth}`;
  }

  private valuePercent(value: number): number {
    const span = this.upperBound - this.lowerBound;
    return span ? ((value - this.lowerBound) / span) * 100 : 0;
  }

  /** A value as shown in tooltips and `aria-valuetext`. */
  private formatValue(value: number): string {
    if (this.maxLabel && value >= this.upperBound) return this.maxLabel;
    return `${this.valuePrefix}${value}${this.valueSuffix}`;
  }

  private handleLabel(which: "start" | "end"): string {
    const name = this.label || this.accessibleLabel;
    if (!this.range) return name || loomiT("slider.value");
    if (!name) return loomiT(which === "start" ? "slider.minimumValue" : "slider.maximumValue");
    return loomiT(which === "start" ? "slider.namedMinimum" : "slider.namedMaximum", { name });
  }

  private tooltipStyle(value: number): string {
    const percent = this.valuePercent(value);
    const translate = percent <= 0 ? "0%" : percent >= 100 ? "-100%" : "-50%";
    const arrowPosition =
      percent <= 0 ? "0.65rem" : percent >= 100 ? "calc(100% - 0.65rem)" : "50%";

    return [
      `--loomi-value-position: ${percent}%`,
      `--loomi-value-translate: ${translate}`,
      `--loomi-value-arrow-position: ${arrowPosition}`,
    ].join("; ");
  }

  private onPointerDown = (): void => {
    this.movedSincePointerDown = false;
  };

  private onPointerMove = (): void => {
    this.movedSincePointerDown = true;
  };

  private onInput(handle: "start" | "end", e: Event): void {
    // The native `input` event is composed and would reach the host as a second `input`;
    // this component re-fires its own once `value` is up to date.
    e.stopPropagation();
    const next = Number((e.target as HTMLInputElement).value);

    if (!this.movedSincePointerDown) {
      this.animatingClick = true;
      clearTimeout(this.clickAnimationTimer);
      this.clickAnimationTimer = setTimeout(() => {
        this.animatingClick = false;
      }, FILL_TRANSITION_MS);
    }

    if (handle === "start") {
      this.selected = next;
      if (this.range && next > this.selectedEnd) this.selectedEnd = next;
    } else {
      this.selectedEnd = next;
      if (next < this.selected) this.selected = next;
    }

    this.syncValueTarget();
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  }

  private onChange(): void {
    this.syncValueTarget();
    this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }

  private syncValueTarget(): void {
    if (!this.valueTarget) return;
    const target = document.querySelector<
      HTMLInputElement | HTMLTextAreaElement | HTMLOutputElement
    >(this.valueTarget);
    if (!target) return;
    target.value = this.value;
    target.dispatchEvent(new Event("input", { bubbles: true }));
  }

  private parsedMarks(): number[] {
    const raw = Array.isArray(this.marks)
      ? this.marks
      : String(this.marks)
          .split(",")
          .map((mark) => mark.trim())
          .filter(Boolean);
    return raw
      .map((mark) => Number(mark))
      .filter((mark) => Number.isFinite(mark))
      .map((mark) => this.clamp(mark));
  }

  private renderMarks(): TemplateResult | typeof nothing {
    const marks = this.parsedMarks();
    if (marks.length === 0) return nothing;
    return html`<div class="loomi-marks" aria-hidden="true">
      ${marks.map(
        (mark) => html`<span class="loomi-mark" style=${this.markStyle(mark)}>
          <span class="loomi-mark-label">${mark}</span>
        </span>`,
      )}
    </div>`;
  }

  private markStyle(value: number): string {
    return this.vertical
      ? `bottom: ${this.valuePercent(value)}%`
      : `inset-inline-start: ${this.valuePercent(value)}%`;
  }

  override render(): TemplateResult {
    return html`${this.label ? html`<span class="loomi-slider-label" part="label" aria-hidden="true">${this.label}</span>` : nothing}<div class="loomi-slider ${this.vertical ? "vertical" : "horizontal"}" style=${this.progressStyle}>
      <div class="loomi-control ${this.range ? "loomi-control-range" : ""} handle-${this.handleVariant}">
        <span class="loomi-track ${this.animatingEntrance || this.animatingClick ? "animated-fill" : ""}" aria-hidden="true"></span>
        ${this.renderMarks()}
        <input
          class="loomi-range ${this.range ? "loomi-range-start" : ""}"
          type="range"
          name=${this.name || nothing}
          min=${this.lowerBound}
          max=${this.upperBound}
          step=${this.step}
          aria-label=${this.handleLabel("start")}
          aria-valuetext=${this.formatValue(this.startValue)}
          .value=${live(String(this.startValue))}
          @pointerdown=${this.onPointerDown}
          @pointermove=${this.onPointerMove}
          @input=${(event: Event) => this.onInput("start", event)}
          @change=${this.onChange}
        />
        ${
          this.range
            ? html`<input
              class="loomi-range loomi-range-end"
              type="range"
              min=${this.lowerBound}
              max=${this.upperBound}
              step=${this.step}
              aria-label=${this.handleLabel("end")}
              aria-valuetext=${this.formatValue(this.endValue)}
              .value=${live(String(this.endValue))}
              @pointerdown=${this.onPointerDown}
              @pointermove=${this.onPointerMove}
              @input=${(event: Event) => this.onInput("end", event)}
              @change=${this.onChange}
            />`
            : nothing
        }
        ${
          this.showValues && this.showTooltip
            ? html`<span
                class="loomi-value-tooltip loomi-value-tooltip-start"
                style=${this.tooltipStyle(this.startValue)}
                aria-hidden="true"
                >${this.formatValue(this.startValue)}</span
              >
              ${
                this.range
                  ? html`<span
                    class="loomi-value-tooltip loomi-value-tooltip-end"
                    style=${this.tooltipStyle(this.endValue)}
                    aria-hidden="true"
                    >${this.formatValue(this.endValue)}</span
                  >`
                  : nothing
              }`
            : nothing
        }
      </div>
    </div>`;
  }
}

/** Event map for `<loomi-slider>`. Both are plain `Event`s; read `value` off the
 * element itself. `input` fires while dragging, `change` once the drag settles. */
export interface LoomiSliderEventMap {
  input: Event;
  change: Event;
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-slider": LoomiSlider;
  }
}

submitValueOnSet(LoomiSlider, ["value"]);
