import { html, nothing, svg, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import {
  LoomiElement,
  loomiStyles,
  accentVars,
  type LoomiColor,
  booleanAttribute,
} from "@loomidev/core";
import { hasLoomiIcon, loomiIcon } from "@loomidev/icons";
import { componentStyles } from "./generated/styles.css.js";

export type LoomiTimelinePlacement = "left" | "right" | "alternate";

const CHECK = svg`<path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />`;

/**
 * `<loomi-timeline-item>` — a single timeline entry. Group inside `<loomi-timeline>`.
 *
 * There's nothing to set per-item: the connecting line hides itself on the last item,
 * and `alternate` placement resolves from the item's position among its siblings -
 * both purely in CSS, from the real DOM order.
 *
 * @slot - Custom content (overrides the `content` attribute).
 * @slot content - Alias for the default slot.
 * @slot date - Rich date content (icons, a date and a time), in place of the `date` text.
 * @cssprop --loomi-timeline-date-width - Width of the date column beside the content. Defaults to 6.5rem; `auto` fits each date.
 */
@customElement("loomi-timeline-item")
export class LoomiTimelineItem extends LoomiElement {
  static override styles = loomiStyles(componentStyles);

  @property() date = "";
  @property() content = "";
  @property({ converter: booleanAttribute }) completed = false;
  @property({ converter: booleanAttribute }) stacked = false;
  @property() anchor: "small" | "big" = "small";
  @property() icon = "";
  @property() avatar = "";
  @property({ reflect: true }) placement: LoomiTimelinePlacement = "left";
  @property() color: LoomiColor = "primary" as LoomiColor;
  @state() private hasDateSlot = false;

  override connectedCallback(): void {
    super.connectedCallback();
    this.hasDateSlot = !!this.querySelector(':scope > [slot="date"]');
  }

  private onDateSlotChange = (e: Event): void => {
    this.hasDateSlot = (e.target as HTMLSlotElement).assignedNodes({ flatten: true }).length > 0;
  };

  private renderDate(className: string): TemplateResult | typeof nothing {
    // An empty side column still holds its width, so items with and without dates line up.
    if (!this.date && !this.hasDateSlot && className === "loomi-date-top") {
      // Keep the slot in the tree so content added later is noticed.
      return html`<div class="${className}" hidden><slot name="date" @slotchange=${this.onDateSlotChange}></slot></div>`;
    }
    return html`<div class="${className}" part="date"><slot name="date" @slotchange=${this.onDateSlotChange}>${this.date}</slot></div>`;
  }

  private renderDot(): TemplateResult {
    const big = this.anchor === "big";
    let inner: unknown = nothing;
    if (big) {
      if (this.avatar) inner = html`<img src=${this.avatar} alt="" />`;
      else if (this.icon && hasLoomiIcon(this.icon))
        inner = html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">${loomiIcon(this.icon)}</svg>`;
      else if (this.completed)
        inner = html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">${CHECK}</svg>`;
    }
    const iconColored = big && (this.icon || this.completed) && !this.avatar;
    return html`<span class="loomi-dot ${this.anchor} ${this.completed || iconColored ? "completed" : ""}">${inner}</span>`;
  }

  override render(): TemplateResult {
    const dateCol = !this.stacked ? this.renderDate("loomi-date-col") : nothing;
    const body = html`<div class="loomi-body">
      <div class="loomi-content"><slot name="content"><slot>${this.content}</slot></slot></div>
      ${this.stacked ? this.renderDate("loomi-date-top") : nothing}
    </div>`;

    return html`<div class="loomi-item" style=${accentVars(this.color)}>
      <div class="loomi-side">${dateCol}${body}</div>
      <div class="loomi-anchor">
        ${this.renderDot()}
        <div class="loomi-line"></div>
      </div>
    </div>`;
  }
}

/**
 * `<loomi-timeline>` — wraps `<loomi-timeline-item>` items and shares attributes with them.
 * @slot - `<loomi-timeline-item>` children.
 */
@customElement("loomi-timeline")
export class LoomiTimeline extends LoomiElement {
  static override styles = loomiStyles(componentStyles);

  @property({ converter: booleanAttribute }) stacked = false;
  @property({ converter: booleanAttribute }) completed = false;
  @property() anchor: "small" | "big" = "small";
  @property() icon = "";
  @property() placement: LoomiTimelinePlacement = "left";
  @property() color: LoomiColor = "primary" as LoomiColor;

  private sync = (): void => {
    const items = Array.from(this.querySelectorAll("loomi-timeline-item"));
    items.forEach((item) => {
      if (this.stacked) item.stacked = true;
      if (this.completed) item.completed = true;
      if (this.anchor === "big") item.anchor = "big";
      if (this.icon && !item.icon) item.icon = this.icon;
      // Guarded on the attribute, not the value: the group's placement is a default for
      // its items, and an item that states its own must keep it. `icon` and `color` below
      // already work this way — placement did not, so an explicit
      // <loomi-timeline-item placement="left"> was silently overridden by its group.
      if (!item.hasAttribute("placement")) item.placement = this.placement;
      if (this.color && item.color === ("primary" as LoomiColor)) item.color = this.color;
    });
  };

  override firstUpdated(): void {
    this.sync();
  }

  override render(): TemplateResult {
    return html`<div class="loomi-timeline placement-${this.placement}"><slot @slotchange=${this.sync}></slot></div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-timeline": LoomiTimeline;
    "loomi-timeline-item": LoomiTimelineItem;
  }
}
