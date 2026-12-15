import { html, nothing, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import {
  LoomiElement,
  loomiStyles,
  watchDarkMode,
  resolveLoomiSize,
  type LoomiSize,
  type LoomiSizeSupport,
  LOOMI_CONTROL_SIZES,
  booleanAttribute,
  loomiNavigate,
} from "@loomidev/core";
import { loomiIcon } from "@loomidev/icons";
import { buttonStyles } from "./generated/styles.css.js";

export type LoomiButtonType = "primary" | "secondary";
export type LoomiButtonRadius = "none" | "small" | "medium" | "full";
export type LoomiButtonTag = "button" | "a";

/** Closed palette for buttons: brand primary/secondary, plus semantic state colors. */
const BUTTON_COLORS = [
  "primary",
  "secondary",
  "info",
  "success",
  "error",
  "warning",
  "gray",
] as const;
export type LoomiButtonColor = (typeof BUTTON_COLORS)[number];

function isLoomiButtonColor(value: unknown): value is LoomiButtonColor {
  return typeof value === "string" && (BUTTON_COLORS as readonly string[]).includes(value);
}

/** Padding + font-size per size. Literal strings so Tailwind's scanner picks them up. */
const SIZE: Record<(typeof LOOMI_CONTROL_SIZES)[number], string> = {
  tiny: "px-2.5 py-1 text-xs",
  small: "px-3 py-1.5 text-sm",
  regular: "px-4 py-2 text-sm",
  medium: "px-5 py-2.5 text-base",
  big: "px-6 py-3 text-lg",
};

// Corner radius is driven by the --loomi-control-radius token, set per `radius` preset
// in styles.css (`:host([radius="…"])`) — not by a Tailwind utility class here — so a
// theme's `:root { --loomi-control-radius }` can restyle the default. See styles.css.

const BORDER_WIDTH: Record<number, string> = {
  1: "border",
  2: "border-2",
};

/**
 * `<loomi-button>` — a themeable button web component.
 *
 * Structural variant (`type`) and palette (`color`) are independent, and styling is
 * composed from orthogonal attributes (`size`, `radius`, `outline`, `border-width`).
 * Colors resolve through `--loomi-*` custom properties, so the whole theme can be
 * re-skinned from the host page with no rebuild.
 *
 * @slot - Default slot: the button label.
 * @slot prefix - Content rendered before the icon/label.
 * @slot suffix - Content rendered after the label.
 * @csspart button - The underlying `<button>`/`<a>` element.
 * @cssprop --loomi-button-bg - Fill of a solid button with no `color`. Default primary-600.
 * @cssprop --loomi-button-fg - Text colour of a solid button with no `color`. Default `--loomi-text-on-primary`.
 * @cssprop --loomi-button-hover - Hover fill of a solid button with no `color`. Default `--loomi-button-bg` if set, else primary-700.
 * @cssprop --loomi-button-inverse-fg - With `inverse`: outline text/border colour, and a solid button's fill. Default white.
 * @cssprop --loomi-button-inverse-on-fg - With `inverse`: a solid button's text colour. Default primary-700.
 * @cssprop --loomi-button-inverse-hover - With `inverse`: outline hover fill. Default 12% white.
 * @fires click - Native click event (composed; crosses the shadow boundary).
 */
@customElement("loomi-button")
export class LoomiButton extends LoomiElement {
  static override styles = loomiStyles(buttonStyles);

  /**
   * Form-associated so a `can-submit` button with a `name` can put its `name=value` pair
   * into the submission, the way a native submit button does, and so a disabled
   * `<fieldset>` disables it.
   */
  static formAssociated = true;

  private readonly internals?: ElementInternals = this.attachInternals?.();

  constructor() {
    super();
    // `element.click()` (and test tools that click the element they found) dispatch on
    // the host, not on the inner <button>. Act on those like a native button does:
    // after dispatch, unless a listener called preventDefault().
    this.addEventListener("click", (event) => {
      if (event.composedPath()[0] !== this) return;
      if (this.isDisabled) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      queueMicrotask(() => {
        if (event.defaultPrevented) return;
        if (this.isLink) this.followLink();
        else if (this.canSubmit) this.submitOwningForm();
      });
    });
  }

  /** Size names this component supports, from the canonical `LoomiSize` scale. */
  static readonly supportedSizes = { size: LOOMI_CONTROL_SIZES } satisfies LoomiSizeSupport;

  /**
   * `delegatesFocus` so the host behaves like the native control it stands in for:
   * `el.focus()` reaches the inner `<button>`, clicking the padding focuses it, and a
   * component that has to hand focus back to a trigger — a menu closing, a dialog
   * returning — can do so without reaching through the shadow root for it.
   *
   * Without this the host is simply not focusable, and `focus()` on it silently does
   * nothing, which is the kind of failure that only shows up in keyboard testing.
   */
  static override shadowRootOptions: ShadowRootInit = {
    ...LoomiElement.shadowRootOptions,
    delegatesFocus: true,
  };

  /** Structural variant: `primary` is a solid fill; `secondary` is a bordered surface. `color` sets the hue (a colored secondary keeps its outline). */
  @property({ reflect: true }) type: LoomiButtonType = "primary";

  /** Palette override. Empty = derive from `type`. `primary` | `secondary` | `info` | `success` | `error` | `warning` | `gray`. */
  @property() color: LoomiButtonColor | "" = "";

  /** Size preset: `tiny` | `small` | `regular` | `medium` | `big`. Equal names give equal heights across button, input, select and datepicker. */
  @property({ reflect: true }) size: LoomiSize = "regular";

  /**
   * Corner radius preset — a convenience layer over the `--loomi-control-radius` /
   * `--loomi-pill-radius` theme tokens. `medium` (the default) declares nothing and so
   * follows the theme's `--loomi-control-radius`; `none`/`small`/`full` set an explicit
   * shape that overrides the theme. So a global `:root { --loomi-control-radius }` reshapes
   * default buttons, while `radius="small"` etc. keep their fixed corner regardless.
   */
  @property({ reflect: true }) radius: LoomiButtonRadius = "medium";

  /**
   * Render as an outline (surface fill, colored border + text). Primary-only: a
   * `secondary` button is already an outline, so this has no effect on it.
   */
  @property({ converter: booleanAttribute }) outline = false;
  /**
   * For dark surfaces (a hero, a footer, a coloured band): an outline/secondary button
   * becomes a white outline, a solid button becomes white with brand-coloured text.
   */
  @property({ converter: booleanAttribute, reflect: true }) inverse = false;

  /**
   * Render as a circle: square dimensions (width = height), full radius, and no
   * horizontal padding — overriding `radius`. Intended ONLY for icon buttons (set
   * `icon` and drop an `aria-label` for the accessible name); a text label is hidden.
   */
  @property({ converter: booleanAttribute, reflect: true }) circle = false;

  /** Border width for secondary and outline buttons: 1 or 2. */
  @property({ type: Number, attribute: "border-width" }) borderWidth = 1;

  /** Name of a built-in icon (see the icon registry), or one you registered. */
  @property() icon = "";

  /** Position the icon after the label instead of before it. */
  @property({ converter: booleanAttribute, attribute: "icon-right" }) iconRight = false;

  /** Include a spinner (hidden until `show-spinner`). */
  @property({ converter: booleanAttribute, attribute: "has-spinner" }) hasSpinner = false;

  /** Show the spinner. Only has effect when `has-spinner` is set. */
  @property({ converter: booleanAttribute, attribute: "show-spinner" }) showSpinner = false;

  /** Disable the button. */
  @property({ converter: booleanAttribute, reflect: true }) disabled = false;

  /** Render as `button` or as an `a` (link). */
  @property({ reflect: true }) tag: LoomiButtonTag = "button";

  /** href used for link rendering. If present, the component renders an anchor automatically. */
  @property() href = "";

  /** Render the `<button>` as `type="submit"` so it submits a form. */
  @property({ converter: booleanAttribute, attribute: "can-submit" }) canSubmit = false;

  /** Show the focus ring on keyboard focus. */
  @property({ converter: booleanAttribute, attribute: "show-focus-ring" }) showFocusRing = true;

  /** Stretch to fill the container's width (host `display: block`), label centered. */
  @property({ converter: booleanAttribute, attribute: "full-width", reflect: true }) fullWidth =
    false;

  /** Uppercase the label. */
  @property({ converter: booleanAttribute }) uppercase = false;

  /**
   * With `can-submit`, sent with the form as `name=value` when this button submits it, so
   * one form can tell several submit buttons apart (approve / reject). Also reflected
   * for targeting the button from CSS or script.
   */
  @property({ reflect: true }) name = "";

  /** Sent as `name=value` when this `can-submit` button submits its form. */
  @property() value = "";

  /**
   * Whether an ancestor of the page has the `dark` class (see `@loomidev/theme-switcher`).
   * Tracked in JS and reflected as a class in `computeClasses()` because `:host-context()`
   * — the CSS-only way to detect this — has no Firefox support.
   */
  @state() private isDarkContext = false;

  /**
   * `aria-label` written on the host, moved to the inner control.
   *
   * The host has no ARIA role of its own, so a label left on it is both ignored by
   * assistive technology and reported by axe as a prohibited attribute — an icon-only
   * button ends up with no accessible name at all. `<loomi-button aria-label="Close">`
   * is nevertheless what any consumer would naturally write (and what
   * `@loomidev/chat` did), so adopt it rather than requiring `controlElement`.
   *
   * Adopted on connect and before each update, which covers markup and template-driven
   * changes. A bare `setAttribute("aria-label", ...)` on an otherwise idle host is not
   * observed — use the `controlElement` escape hatch documented above for that.
   */
  @state() private adoptedAriaLabel: string | null = null;

  private adoptAriaLabel(): void {
    const label = this.getAttribute("aria-label");
    if (label === null) return;
    this.adoptedAriaLabel = label;
    this.removeAttribute("aria-label");
  }
  private cleanupDarkWatch?: () => void;

  override connectedCallback(): void {
    super.connectedCallback();
    this.adoptAriaLabel();
    this.cleanupDarkWatch = watchDarkMode((isDark) => {
      this.isDarkContext = isDark;
    });
  }

  override willUpdate(): void {
    this.adoptAriaLabel();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.cleanupDarkWatch?.();
  }

  /**
   * The real `<button>`/`<a>` inside the shadow root — the element that actually takes
   * focus and carries the accessible semantics. Exposed because a composed control
   * (`@loomidev/split-button`'s caret, `@loomidev/modal`'s focus trap) needs to focus it
   * or set `aria-*` on it: ARIA placed on this host wouldn't reach the focusable node.
   * Prefer `focus()` below when focusing is all you need.
   */
  get controlElement(): HTMLButtonElement | HTMLAnchorElement | null {
    return this.renderRoot.querySelector<HTMLButtonElement | HTMLAnchorElement>('[part="button"]');
  }

  /**
   * Focus the button. Overridden because the host itself isn't focusable, so the
   * inherited `HTMLElement.focus()` is a silent no-op — which breaks any consumer that
   * needs to return focus here (a menu restoring focus to its trigger, a validation
   * summary focusing the first bad control).
   */
  override focus(options?: FocusOptions): void {
    this.controlElement?.focus(options);
  }

  override blur(): void {
    this.controlElement?.blur();
  }

  /** Make the spinner visible. No-op unless `has-spinner` is set. */
  startSpinner(): void {
    if (this.hasSpinner) this.showSpinner = true;
  }

  /** Hide the spinner. */
  stopSpinner(): void {
    this.showSpinner = false;
  }

  private get effectiveColor(): LoomiButtonColor {
    if (isLoomiButtonColor(this.color)) return this.color;
    return this.type === "secondary" ? "secondary" : "primary";
  }

  private get spinning(): boolean {
    return this.hasSpinner && this.showSpinner;
  }

  /** `type`/`outline` only switch solid fill vs. outline; `color` is the only thing that picks the hue. */
  private treatmentClasses(c: LoomiButtonColor): string[] {
    const w = BORDER_WIDTH[this.borderWidth] ?? BORDER_WIDTH[1];
    // Secondary is already a transparent, neutral-bordered surface treatment (its palette
    // is literally the gray ramp — see palette.json), so outline is a no-op for it: both
    // reuse the same dark-mode-aware --loomi-surface-* tokens instead of secondary's own
    // (theme-static) palette shades.
    // An explicit `color="secondary"` on a solid button fills with the secondary palette
    // like any other colour; only the outline treatments keep the neutral look.
    if (c === "secondary" && (this.type === "secondary" || this.outline)) {
      return [w, "border-solid", "loomi-btn--secondary"];
    }
    // `type="secondary"` is already an outline, so a colored secondary takes the same
    // outline treatment as `outline color="…"` rather than a solid fill.
    if (this.outline || this.type === "secondary") {
      return ["loomi-btn--outline", `text-${c}-600`, w, "border-solid", `loomi-btn--outline-${c}`];
    }
    // Text colour comes from --loomi-text-on-<color> (see styles.css), so a light brand
    // colour can take dark text.
    return [
      `bg-${c}-600`,
      `loomi-btn--on-${c}`,
      `hover:bg-${c}-700`,
      // Without a `color` it's the main button, which --loomi-button-* can recolour.
      isLoomiButtonColor(this.color) ? "" : "loomi-btn--main",
      "border",
      "border-transparent",
    ];
  }

  private computeClasses(): string {
    const c = this.effectiveColor;
    const classes = [
      "loomi-btn",
      "inline-flex",
      "items-center",
      "justify-center",
      "gap-2",
      "font-medium",
      "leading-none",
      "whitespace-nowrap",
      "select-none",
      "transition-colors",
      "duration-150",
      "cursor-pointer",
      SIZE[resolveLoomiSize(this.size, LOOMI_CONTROL_SIZES)],
      ...this.treatmentClasses(c),
    ];

    if (this.uppercase) classes.push("uppercase", "tracking-wide");
    if (this.isDarkContext) classes.push("is-dark");

    if (this.showFocusRing) {
      classes.push(
        "focus:outline-none",
        "focus-visible:outline-none",
        "focus-visible:ring-2",
        "focus-visible:ring-offset-2",
        `focus-visible:ring-${c}-400`,
      );
    } else {
      classes.push("focus:outline-none", "focus-visible:outline-none");
    }

    return classes.join(" ");
  }

  private renderIcon(): TemplateResult | typeof nothing {
    if (!this.icon) return nothing;
    // No name check here (that would bundle the whole Heroicons name list): an unknown
    // or still-loading icon leaves the <svg> empty, and `.loomi-icon:empty` hides it.
    // Keep no whitespace around the directive, or the <svg> is never :empty.
    return html`<svg
      class="loomi-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      aria-hidden="true"
    >${loomiIcon(this.icon)}</svg>`;
  }

  private renderSpinner(): TemplateResult {
    return html`<svg
      class="loomi-spinner"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3"></circle>
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
      ></path>
    </svg>`;
  }

  private renderContent(): TemplateResult {
    // Spinner takes the leading slot; per BladewindUI, icon-right is ignored while spinning.
    const leading = this.spinning
      ? this.renderSpinner()
      : !this.iconRight
        ? this.renderIcon()
        : nothing;
    const trailing = !this.spinning && this.iconRight ? this.renderIcon() : nothing;

    return html`
      <slot name="prefix"></slot>
      ${leading}
      <span class="loomi-label"><slot></slot></span>
      ${trailing}
      <slot name="suffix"></slot>
    `;
  }

  private get isLink(): boolean {
    return this.tag === "a" || !!this.href;
  }

  private followLink(): void {
    // Navigate directly rather than clicking the inner <a>, which would fire a second
    // click on the host.
    const anchor = this.controlElement;
    if (anchor instanceof HTMLAnchorElement && anchor.href) loomiNavigate(this, anchor.href);
  }

  private onClick = (event: Event): void => {
    if (this.isDisabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }

    if (this.canSubmit) this.submitOwningForm();
  };

  /**
   * Submits the `<form>` this button sits in, crossing the shadow boundary.
   *
   * `type="submit"` alone is not enough. The rendered `<button>` lives in this
   * component's shadow root, and form association never crosses a shadow
   * boundary — so a consumer's `<form>` in the light DOM has no idea the button
   * exists, and clicking it did nothing at all. Silently: no error, no submit,
   * just a form that will not send.
   *
   * `requestSubmit()` rather than `submit()` so the form's own validation and
   * its `submit` listeners still run — which is what a framework's
   * `@submit.prevent` handler is attached to.
   */
  private submitOwningForm(): void {
    const form = this.internals?.form ?? this.closestForm();
    if (!form) return;
    // A native submit button adds its own name=value to the submission. The entry list
    // is built synchronously inside requestSubmit(), so set the pair just for that call.
    const sendsValue = !!this.name && !!this.internals;
    if (sendsValue) this.internals!.setFormValue(this.value);
    try {
      form.requestSubmit();
    } finally {
      if (sendsValue) this.internals!.setFormValue(null);
    }
  }

  private closestForm(): HTMLFormElement | null {
    for (let node: Element | null = this.parentElement ?? this; node;) {
      const form = node.closest("form");
      if (form instanceof HTMLFormElement) return form;
      const root: Node = node.getRootNode();
      node = root instanceof ShadowRoot ? root.host : null;
    }
    return null;
  }

  override render(): TemplateResult {
    const cls = this.computeClasses();
    const content = this.renderContent();

    if (this.tag === "a" || this.href) {
      return html`<a
        class=${cls}
        part="button"
        href=${ifDefined(this.isDisabled ? undefined : this.href || undefined)}
        role="button"
        aria-label=${this.adoptedAriaLabel ?? nothing}
        aria-disabled=${this.isDisabled ? "true" : "false"}
        tabindex=${this.isDisabled ? "-1" : "0"}
        @click=${this.onClick}
        >${content}</a
      >`;
    }

    return html`<button
      class=${cls}
      part="button"
      type=${this.canSubmit ? "submit" : "button"}
      aria-label=${this.adoptedAriaLabel ?? nothing}
      ?disabled=${this.isDisabled}
      @click=${this.onClick}
    >
      ${content}
    </button>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-button": LoomiButton;
  }
}
