import { html, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property } from "lit/decorators.js";
import {
  LoomiElement,
  loomiStyles,
  loomiT,
  accentVars,
  multiValueFormValue,
  LoomiFieldErrorController,
  booleanAttribute,
  toControlValue,
  attachFormInternals,
  readFormValue,
  submitValueOnSet,
  type LoomiFormValue,
} from "@loomidev/core";
import "@loomidev/icon/loomi-icon.js";
import { componentStyles } from "./generated/styles.css.js";

const X = svg`<path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />`;

/**
 * `<loomi-tag>` — a themeable label/badge. Faint or dark shade, optional outline,
 * rounded, tiny, and a close button.
 *
 * Give it an `href` to make it a link (a filter or section chip); `current` marks the
 * link for the page you are on.
 *
 * @slot - Tag content (falls back to the `label` attribute).
 * @fires loomi-close - Fired when the close button is clicked (the tag removes itself unless prevented).
 * @fires loomi-tag-click - Internal event bubbled to `<loomi-tags>` for selection handling.
 */
@customElement("loomi-tag")
export class LoomiTag extends LoomiElement {
  static override styles = loomiStyles(componentStyles);

  @property() label = "";
  @property() locale = "";
  /** Any loomi color plus `info` (maps to blue). */
  @property() color = "primary";
  @property() shade: "faint" | "dark" | "light" = "faint";
  @property({ converter: booleanAttribute, attribute: "show-close-icon" }) showCloseIcon = false;
  @property({ converter: booleanAttribute }) outline = false;
  @property({ converter: booleanAttribute }) rounded = false;
  @property({ converter: booleanAttribute }) tiny = false;
  @property({ converter: booleanAttribute }) uppercasing = false;
  /** Value submitted when inside `<loomi-tags>`. */
  @property() value = "";
  /** Set by the parent `<loomi-tags>` when selected. */
  @property({ converter: booleanAttribute, reflect: true }) selected = false;
  /** Set by the parent `<loomi-tags>` to show pointer cursor and hover. */
  @property({ converter: booleanAttribute, reflect: true }) selectable = false;
  /** Heroicons icon name to display. */
  @property() icon = "";
  /** Makes the tag a real link to this URL. A linked tag shows no close button. */
  @property() href = "";
  /** With `href`: the link to the page you are on. Sets `aria-current="page"` and the selected look. */
  @property({ converter: booleanAttribute, reflect: true }) current = false;
  /** Set by the parent `<loomi-tags>`: `checkbox`, or `radio` when the group is `single`. */
  @property({ attribute: false }) choiceRole: "checkbox" | "radio" | "" = "";
  /** Set by the parent `<loomi-tags>`: whether this tag is the group's Tab stop. */
  @property({ attribute: false }) tabStop = true;
  /** `left` (default) or `right`. */
  @property({ attribute: "icon-position" }) iconPosition: "left" | "right" = "left";

  private get resolvedColor(): string {
    return this.color === "info" ? "primary" : this.color;
  }

  private onClose = (e: Event): void => {
    e.stopPropagation();
    const ev = new CustomEvent("loomi-close", { bubbles: true, composed: true, cancelable: true });
    const proceed = this.dispatchEvent(ev);
    if (proceed) this.remove();
  };

  private onTagClick = (): void => {
    if (!this.value) return;
    this.dispatchEvent(
      new CustomEvent("loomi-tag-click", {
        bubbles: true,
        composed: true,
        detail: { value: this.value },
      }),
    );
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    this.onTagClick();
  };

  /** Focuses the link, or the tag itself when it can be chosen in a `<loomi-tags>` group. */
  override focus(options?: FocusOptions): void {
    const target = this.renderRoot?.querySelector<HTMLElement>(".loomi-tag");
    if (target && (this.href || this.choiceRole)) target.focus(options);
    else super.focus(options);
  }

  override render(): TemplateResult {
    const cls = [
      "loomi-tag",
      this.outline ? "outline" : "",
      this.shade,
      this.rounded ? "rounded" : "",
      this.tiny ? "tiny" : "",
      this.uppercasing ? "uppercasing" : "",
      this.selected || (this.href && this.current) ? "selected" : "",
    ]
      .filter(Boolean)
      .join(" ");

    const iconEl = this.icon
      ? html`<loomi-icon class="loomi-tag-icon" name=${this.icon}></loomi-icon>`
      : nothing;

    const content = html`${this.icon && this.iconPosition === "left" ? iconEl : nothing}
      <slot>${this.label}</slot>
      ${this.icon && this.iconPosition === "right" ? iconEl : nothing}`;
    if (this.href) {
      return html`<a class=${cls} style=${accentVars(this.resolvedColor)} href=${this.href} aria-current=${this.current ? "page" : nothing}>${content}</a>`;
    }
    const role = this.choiceRole;
    return html`<span
      class=${cls}
      style=${accentVars(this.resolvedColor)}
      role=${role || nothing}
      aria-checked=${role ? String(this.selected) : nothing}
      tabindex=${role ? (this.tabStop ? "0" : "-1") : nothing}
      @click=${this.value ? this.onTagClick : nothing}
      @keydown=${role ? this.onKeyDown : nothing}
    >
      ${content}
      ${
        this.showCloseIcon
          ? html`<button type="button" class="loomi-close" aria-label=${loomiT("common.remove", {}, this.locale)} @click=${this.onClose}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">${X}</svg>
          </button>`
          : nothing
      }
    </span>`;
  }
}

/**
 * `<loomi-tags>` — a flex container for `<loomi-tag>` elements, optionally functioning
 * as a selectable group. Set `name` to enable selection; each child tag with a `value`
 * becomes togglable, and each selected value is submitted under `name`. Add `single`
 * for a radio-style group where exactly one tag is chosen.
 *
 * @slot - `<loomi-tag>` children.
 * @fires change - `detail: { values: string[] }` when selection changes.
 */
@customElement("loomi-tags")
export class LoomiTags extends LoomiElement {
  static override styles = loomiStyles(componentStyles);
  static formAssociated = true;
  private internals = attachFormInternals(this);

  /**
   * What this group sends with its form right now: an array of the selected values,
   * the one value with `single`, or `null` when it sends nothing. Read-only.
   */
  get formValue(): LoomiFormValue {
    return readFormValue(this.internals);
  }

  /** The selected values, comma-joined. Setting it selects those tags, the same as `selectedValue`. */
  get value(): string {
    return this._selected.join(",");
  }
  set value(value: string) {
    this.selectedValue = toControlValue(value);
  }

  /** The selected values. Setting it selects those tags, the same as setting `selectedValue`. */
  get values(): string[] {
    return [...this._selected];
  }
  set values(values: string[]) {
    this.selectedValue = values.join(",");
  }
  /**
   * An error supplied from outside (a server-side rejection). Shows below the control with
   * `aria-invalid`, blocks submission with a `customError` validity, and clears when the
   * user changes the value.
   */
  @property() error = "";
  protected readonly errorController = new LoomiFieldErrorController(this, () => this.internals);

  @property({ reflect: true }) name = "";
  @property({ type: Number }) max = 0;
  @property({ attribute: "selected-value" }) selectedValue = "";
  @property({ converter: booleanAttribute }) required = false;
  /** Color propagated to child tags that have no explicit `color`. */
  @property() color = "";
  /**
   * Only one tag can be chosen, like a radio group: choosing a tag clears the others,
   * the group submits a single value, and arrow keys move the choice.
   */
  @property({ converter: booleanAttribute, reflect: true }) single = false;
  /** Keeps the tags on one line that scrolls sideways, with the current or selected tag scrolled into view. */
  @property({ converter: booleanAttribute, reflect: true }) scrollable = false;

  private _selected: string[] = [];
  private _initialized = false;
  private initialSelectedValue = "";

  private get tags(): LoomiTag[] {
    return Array.from(this.querySelectorAll<LoomiTag>("loomi-tag"));
  }

  /** One form entry per selected tag, like `<select multiple>`; nothing without a `name`. */
  private syncFormValue(): void {
    this.internals.setFormValue(
      this.name ? multiValueFormValue(this.name, this._selected, !this.single) : null,
      this._selected.join(","),
    );
  }

  formResetCallback(): void {
    this.selectedValue = this.initialSelectedValue;
    this._selected = this.initialSelectedValue
      ? this.initialSelectedValue
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean)
      : [];
    this.syncFormValue();
    this.sync();
  }

  override willUpdate(changed: PropertyValues<this>): void {
    const external =
      changed.has("selectedValue") && this.selectedValue !== this._selected.join(",");
    if (!this._initialized || external || changed.has("single")) {
      const values = this.selectedValue
        ? this.selectedValue
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean)
        : [];
      this._selected = this.single ? values.slice(0, 1) : values;
      this._initialized = true;
    }
    this.syncFormValue();
  }

  override updated(changed: PropertyValues<this>): void {
    this.internals.role = this.single ? "radiogroup" : this.name ? "group" : null;
    if (changed.has("selectedValue") || changed.has("single") || changed.has("name")) this.sync();
    if (changed.has("scrollable")) this.scrollToCurrent();
  }

  /** Scrolls a `scrollable` row so the current link, or else the selected tag, is in view. */
  private scrollToCurrent(): void {
    if (!this.scrollable) return;
    const tags = this.tags;
    void Promise.all(tags.map((tag) => tag.updateComplete)).then(() => {
      const tag = tags.find((t) => t.current) ?? tags.find((t) => t.selected);
      if (!tag || !this.scrollable) return;
      const centred = tag.offsetLeft - (this.clientWidth - tag.offsetWidth) / 2;
      const max = this.scrollWidth - this.clientWidth;
      const left = Math.min(Math.max(0, centred), max);
      const rtl = getComputedStyle(this).direction === "rtl";
      this.scrollLeft = rtl ? left - max : left;
    });
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (!this.single || !this.name) return;
    const choices = this.tags.filter((t) => t.selectable && !t.hidden);
    const from = choices.findIndex((t) => e.composedPath().includes(t));
    if (from < 0) return;
    const rtl = getComputedStyle(this).direction === "rtl";
    const step: Record<string, number> = {
      ArrowDown: 1,
      ArrowUp: -1,
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
    };
    let to: number;
    if (e.key in step) to = (from + step[e.key] + choices.length) % choices.length;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = choices.length - 1;
    else return;
    e.preventDefault();
    const next = choices[to];
    this.choose(next.value);
    next.focus();
  };

  private sync(): void {
    for (const tag of this.tags) {
      if (this.color && !tag.getAttribute("color")) {
        tag.color = this.color;
      }
      tag.selected = this.name ? this._selected.includes(tag.value) : false;
      tag.selectable = !!this.name && !!tag.value && !tag.href;
      tag.choiceRole = tag.selectable ? (this.single ? "radio" : "checkbox") : "";
    }
    // A radio group has one Tab stop: the chosen tag, or the first one.
    const choices = this.tags.filter((t) => t.selectable);
    const stop = choices.find((t) => t.selected) ?? choices[0];
    for (const tag of choices) tag.tabStop = !this.single || tag === stop;
  }

  override firstUpdated(): void {
    this.sync();
  }

  private onTagClick = (e: Event): void => {
    if (!this.name) return;
    this.choose((e as CustomEvent<{ value: string }>).detail.value);
  };

  /** Toggles a tag (or, with `single`, makes it the choice) and tells listeners. */
  private choose(value: string): void {
    const has = this._selected.includes(value);
    if (this.single) {
      if (has) return;
      this._selected = [value];
    } else if (has) {
      this._selected = this._selected.filter((v) => v !== value);
    } else if (this.max > 0 && this._selected.length >= this.max) {
      return;
    } else {
      this._selected = [...this._selected, value];
    }
    this.selectedValue = this._selected.join(",");
    this.syncFormValue();
    this.sync();
    this.dispatchEvent(
      new CustomEvent("change", {
        bubbles: true,
        composed: true,
        detail: { values: [...this._selected] },
      }),
    );
  }

  override connectedCallback(): void {
    if (!this.hasUpdated) this.initialSelectedValue = this.selectedValue;
    super.connectedCallback();
    this.setAttribute("data-group", "");
  }

  override render(): TemplateResult {
    return html`<slot
      @slotchange=${() => {
        this.sync();
        this.scrollToCurrent();
      }}
      @loomi-tag-click=${this.onTagClick}
      @keydown=${this.onKeyDown}
    ></slot>`;
  }
}

export interface LoomiTagClickDetail {
  value: string;
}

export interface LoomiTagsChangeDetail {
  /** Values of every currently selected `<loomi-tag>`. */
  values: string[];
}

/** Event map covering both `<loomi-tag>` (`close`, `loomi-tag-click`) and
 * `<loomi-tags>` (`change`). `close` is cancelable — calling `preventDefault()`
 * keeps the tag in the DOM — and carries no detail. */
export interface LoomiTagEventMap {
  "loomi-close": CustomEvent<null>;
  "loomi-tag-click": CustomEvent<LoomiTagClickDetail>;
  change: CustomEvent<LoomiTagsChangeDetail>;
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-tag": LoomiTag;
    "loomi-tags": LoomiTags;
  }

  interface HTMLElementEventMap {
    "loomi-tag-click": CustomEvent<LoomiTagClickDetail>;
  }
}

submitValueOnSet(LoomiTags, ["selectedValue"]);
