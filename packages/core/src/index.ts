import { LitElement, isServer, type CSSResultGroup, type PropertyValues } from "lit";
import { themeStyles, type LoomiColor } from "@loomidev/theme";
import { installDarkTokens } from "./dark-mode.js";
import { elevationStyles } from "./elevation.js";
import { focusStyles } from "./focus.js";
import { onLoomiTranslationsChange } from "./translation-events.js";
import { motionStyles } from "./motion.js";
import { handleLoomiLinkClick } from "./navigate.js";
const SERVED = "loomi-served";
const servedKey = (el: Element): string =>
  "" +
  [...Array.from(el.attributes, (a) => (a.name === SERVED ? "" : a.name + a.value)).join()].reduce(
    (hash, c) => (hash * 31 + c.charCodeAt(0)) | 0,
    0,
  );
export * from "./caret.js";
export * from "./dark-mode.js";
export * from "./elevation.js";
export * from "./field.js";
export * from "./focus.js";
export * from "./form-value.js";
export * from "./i18n.js";
export * from "./implicit-submit.js";
export * from "./mention.js";
export * from "./menu-nav.js";
export * from "./motion.js";
export * from "./notch.js";
export * from "./nav-drawer.js";
export * from "./navigate.js";
export * from "./number-format.js";
export * from "./overlay.js";
export * from "./scroll-lock.js";
export * from "./size.js";
export * from "./value.js";
export * from "./field-error.js";

// Re-export the shared theme surface so components import everything from @loomidev/core.
export {
  themeStyles,
  LOOMI_COLORS,
  LOOMI_SHADES,
  isLoomiColor,
  type LoomiColor,
  type LoomiShade,
} from "@loomidev/theme";

/**
 * Prepend the shared theme tokens, motion keyframes, elevation shadow, and focus-ring
 * color to a component's own styles. Use it in `static styles` so every `var(--loomi-*)`
 * reference resolves in the Shadow DOM, `animation: loomi-pop-in var(--loomi-motion-duration) var(--loomi-motion-ease);`
 * (see `motionStyles` in `./motion.ts`) is available without redefining the keyframes,
 * `box-shadow: var(--loomi-shadow-elevated);` (see `./elevation.ts`) is available
 * without retyping the shadow stack, and `outline: 2px solid var(--loomi-focus-ring-color);`
 * (see `./focus.ts`) always resolves to a real color:
 *
 * ```ts
 * static styles = loomiStyles(componentStyles);
 * ```
 */
export function loomiStyles(...styles: CSSResultGroup[]): CSSResultGroup[] {
  // Every component calls this while defining itself, so it's where the page-level
  // dark-mode tokens get installed (see installDarkTokens()).
  installDarkTokens();
  return [themeStyles, motionStyles, elevationStyles, focusStyles, ...styles];
}

function safeClassToken(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^A-Za-z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function componentTypeFromTag(tagName: string): string {
  return safeClassToken(tagName.toLowerCase().replace(/^loomi-/, "")) || "component";
}

/** A short random id, e.g. for de-duplicating notification keys across component instances. */
export function randomSuffix(): string {
  return Math.random().toString(36).slice(2, 7) || String(Date.now()).slice(-5);
}

/** Whether a `<fieldset disabled>` disables `el`. Controls in its first `<legend>` stay enabled. */
function isInDisabledFieldset(el: Element): boolean {
  let fieldset = el.parentElement?.closest("fieldset");
  while (fieldset) {
    if (fieldset.disabled) {
      const legend = Array.from(fieldset.children).find((child) => child.localName === "legend");
      if (!legend?.contains(el)) return true;
    }
    fieldset = fieldset.parentElement?.closest("fieldset");
  }
  return false;
}

/**
 * Shared base for loomi web components. Each host element receives a stable target
 * class using its explicit `name` when present, or `loomi-<component>-<suffix>`, and
 * re-renders while connected whenever its translated copy may have changed.
 */
export class LoomiElement extends LitElement {
  static override properties = {
    name: { type: String, reflect: true },
    formDisabled: { state: true },
  };

  /**
   * Set by the browser (form-associated controls only) when the control is disabled by its
   * own `disabled` attribute or by an ancestor `<fieldset disabled>`.
   */
  declare protected formDisabled: boolean;

  /**
   * Whether the control should behave as disabled: its own `disabled` property, or a
   * disabled `<fieldset>` around it. Form controls read this instead of `disabled`.
   */
  get isDisabled(): boolean {
    return (
      (this as unknown as { disabled?: boolean }).disabled === true ||
      // `formDisabled` is also true for the control's own `disabled` attribute, which is only
      // removed after rendering. So check that a fieldset is really what disables it.
      (this.formDisabled === true && isInDisabledFieldset(this))
    );
  }

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  /**
   * Back/forward navigation and browser autofill hand a form control its saved state.
   * Every control saves its value as a string (the second argument to `setFormValue`), so
   * the default puts it back through `value`; controls with other shapes override this.
   */
  formStateRestoreCallback(state: unknown, _mode?: "restore" | "autocomplete"): void {
    if (typeof state !== "string" || !("value" in this)) return;
    (this as unknown as { value: string }).value = state;
  }

  declare name: string;

  private generatedLoomiName = "";
  private appliedLoomiNameClass = "";
  private releaseTranslations?: () => void;
  private hydrationFlag?: string;

  private loomiLinkClickRoot?: ShadowRoot;
  private onLoomiLinkClick = (event: Event): void =>
    handleLoomiLinkClick(this, event as MouseEvent);

  /**
   * Server-rendered markup arrives with a filled shadow root, which Lit only adopts when its
   * hydration support was installed before `lit-element` loaded. Bundlers can quietly break
   * that order, and Lit would then render a second copy beside the server's. Start from an
   * empty root instead: the component re-renders, but never twice.
   *
   * When Lit does adopt it, it sets a private flag on the element until it has hydrated. Its
   * production build renames that flag, so find it by what appears here, not by name.
   */
  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    const root = this.shadowRoot;
    const ctor = this.constructor as typeof LitElement;
    if (root?.firstChild && !ctor.observedAttributes.includes("defer-hydration")) {
      root.replaceChildren();
    }
    const self = this as unknown as Record<string, unknown>;
    const before = new Set(Object.keys(this));
    const renderRoot = super.createRenderRoot();
    if (root?.firstChild) {
      this.hydrationFlag = Object.keys(this).find((key) => !before.has(key) && self[key] === true);
    }
    return renderRoot;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // The page changed an attribute before this element loaded (an inline script, say):
    // Lit's hydration would keep the server's HTML for the old value, so render afresh.
    const served = this.getAttribute(SERVED);
    if (served && served !== servedKey(this)) this.dropServedRender();
    this.syncLoomiNameClass();
    // Every link a component renders reports `loomi-navigate` before the browser follows
    // it (see navigate.ts). Bubble phase, so a component's own click handler on the
    // anchor (breadcrumb's cancelable event, say) runs first.
    const root = this.shadowRoot;
    if (root && this.loomiLinkClickRoot !== root) {
      root.addEventListener("click", this.onLoomiLinkClick);
      this.loomiLinkClickRoot = root;
    }
    // Re-render translated copy when the shared locale switches or a locale finishes
    // loading (built-in locales other than `en` arrive asynchronously).
    this.releaseTranslations ??= onLoomiTranslationsChange(() => this.requestUpdate());
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.releaseTranslations?.();
    this.releaseTranslations = undefined;
  }

  /**
   * Setting a reflected on/off attribute to `"false"` switches the property off, but Lit
   * doesn't write a property back while it's being set from its own attribute. The attribute
   * would stay, and `:host([active])` would still match. Remove it, as the first render does.
   */
  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if (value === null || !this.hasUpdated) return;
    const lower = value.toLowerCase();
    if (lower !== "false" && lower !== "0") return;
    for (const [key, options] of (this.constructor as typeof LitElement).elementProperties) {
      if (!options.reflect || options.attribute === false) continue;
      const attribute =
        typeof options.attribute === "string" ? options.attribute : String(key).toLowerCase();
      if (attribute !== name) continue;
      const converter = options.converter;
      if (
        (this as unknown as Record<PropertyKey, unknown>)[key] === false &&
        typeof converter === "object" &&
        converter.toAttribute?.(false, options.type) === null
      ) {
        this.removeAttribute(name);
      }
      return;
    }
  }

  protected override update(changedProperties: PropertyValues<this>): void {
    super.update(changedProperties);
    this.syncLoomiNameClass();
  }

  private inLoomiUpdate = false;
  override requestUpdate(...args: Parameters<LitElement["requestUpdate"]>): void {
    super.requestUpdate(...args);
    // Lit's hydration takes the server's HTML as the first render, so a value the page
    // changed after connecting but before hydrating would never show. Render afresh instead,
    // keeping the server's <style> (with hydration, Lit never adopted the component's styles).
    // Changes made during an update, and internal state, are the component's own.
    if (args.length > 1 && !this.inLoomiUpdate && !args[2]?.state) this.dropServedRender();
  }

  private dropServedRender(): void {
    const self = this as unknown as Record<string, unknown>;
    if (!this.hydrationFlag || !self[this.hydrationFlag]) return;
    self[this.hydrationFlag] = false;
    for (const node of [...this.renderRoot.childNodes]) {
      if (node.nodeName !== "STYLE") node.remove();
    }
  }

  // On the server, note the host's attributes as served (see connectedCallback).
  override setAttribute(name: string, value: string): void {
    super.setAttribute(name, value);
    if (isServer && name !== SERVED) super.setAttribute(SERVED, servedKey(this));
  }

  protected override performUpdate(): void {
    this.inLoomiUpdate = true;
    try {
      super.performUpdate();
    } finally {
      this.inLoomiUpdate = false;
    }
  }

  /**
   * Form controls set their form value in `willUpdate`, which runs a microtask after a
   * property changes. Without this, a `change` listener that reads `new FormData(form)` or
   * calls `form.requestSubmit()` would see the previous value. So before a form-associated
   * element fires `input` or `change`, flush its pending update synchronously.
   */
  override dispatchEvent(event: Event): boolean {
    if (
      (event.type === "input" || event.type === "change") &&
      this.isUpdatePending &&
      this.hasUpdated &&
      !this.inLoomiUpdate &&
      (this.constructor as { formAssociated?: boolean }).formAssociated
    ) {
      this.performUpdate();
    }
    return super.dispatchEvent(event);
  }

  private get defaultLoomiName(): string {
    if (!this.generatedLoomiName) {
      this.generatedLoomiName = `loomi-${componentTypeFromTag(this.localName)}-${randomSuffix()}`;
    }
    return this.generatedLoomiName;
  }

  private get loomiNameClass(): string {
    return safeClassToken(this.name || "") || this.defaultLoomiName;
  }

  private syncLoomiNameClass(): void {
    const nextClass = this.loomiNameClass;
    if (this.appliedLoomiNameClass === nextClass) return;
    if (this.appliedLoomiNameClass) this.classList.remove(this.appliedLoomiNameClass);
    this.classList.add(nextClass);
    this.appliedLoomiNameClass = nextClass;
  }
}

/** A single token reference with its private-default fallback, e.g. `var(--loomi-red-600, var(--_loomi-red-600-default))`. */
function token(color: string, shade: number): string {
  return `var(--loomi-${color}-${shade}, var(--_loomi-${color}-${shade}-default))`;
}

/** A single themed color value (with private-default fallback) for inline use. */
export function cssColor(color: LoomiColor | string, shade: number): string {
  return token(color || "primary", shade);
}

/**
 * Build the per-instance accent variables for a color. Set the returned string as the
 * element's inline `style` and reference the slots from plain CSS:
 *
 * | slot | shade |
 * | --- | --- |
 * | `--_loomi-accent` | 600 |
 * | `--_loomi-accent-strong` | 700 |
 * | `--_loomi-accent-soft` | 100, a dark tint in dark mode |
 * | `--_loomi-accent-softer` | 50, likewise |
 * | `--_loomi-accent-ring` | 200 |
 * | `--_loomi-accent-fg` | 700, lightened in dark mode: text on a soft background |
 * | `--_loomi-accent-border` | 200 |
 * | `--_loomi-accent-text` | 600, lightened in dark mode: coloured text on a surface |
 * | `--_loomi-accent-text-strong` | 700, likewise |
 * | `--_loomi-accent-selected` | 100, a dark tint in dark mode: background of the chosen item |
 * | `--_loomi-accent-wash` | 50, likewise |
 *
 * Defaults flow from the global `--loomi-<color>-*` theme slots, so a single `:root`
 * override re-skins every component that uses an accent.
 */
export function accentVars(color: LoomiColor | string): string {
  const c = color || "primary";
  // The two --_loomi-dark-* amounts are only set in dark mode, so light keeps the plain shade.
  const lift = (shade: number) =>
    `color-mix(in oklab, ${token(c, shade)}, white var(--_loomi-dark-accent-lift, 0%))`;
  const tint = (shade: number) =>
    `color-mix(in oklab, ${token(c, shade)}, color-mix(in oklab, ${token(c, 600)} 35%, ${token("gray", 800)}) var(--_loomi-dark-accent-tint, 0%))`;
  return [
    `--_loomi-accent:${token(c, 600)}`,
    `--_loomi-accent-strong:${token(c, 700)}`,
    `--_loomi-accent-soft:${tint(100)}`,
    `--_loomi-accent-softer:${tint(50)}`,
    `--_loomi-accent-ring:${token(c, 200)}`,
    `--_loomi-accent-fg:${lift(700)}`,
    `--_loomi-accent-border:${token(c, 200)}`,
    `--_loomi-accent-text:${lift(600)}`,
    `--_loomi-accent-text-strong:${lift(700)}`,
    `--_loomi-accent-selected:${tint(100)}`,
    `--_loomi-accent-wash:${tint(50)}`,
    "",
  ].join(";");
}

/**
 * Call `handler` when a pointer event lands outside `el` (crossing shadow boundaries
 * via composedPath). Returns a cleanup function. Handy for selects, dropmenus, popovers.
 *
 * `contextmenu` counts as well as `click`: a right-click elsewhere is just as much "the
 * user has moved on" as a left-click, and an open panel left sitting under the browser's
 * own context menu — or under another component's — reads as stuck.
 */
export function onClickOutside(el: Element, handler: () => void): () => void {
  const listener = (e: Event) => {
    if (!e.composedPath().includes(el)) handler();
  };
  document.addEventListener("click", listener, true);
  document.addEventListener("contextmenu", listener, true);
  return () => {
    document.removeEventListener("click", listener, true);
    document.removeEventListener("contextmenu", listener, true);
  };
}
