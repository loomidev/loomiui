import { html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import {
  LoomiElement,
  loomiStyles,
  loomiT,
  accentVars,
  lockBodyScroll,
  unlockBodyScroll,
  deepActiveElement,
  trapTabFocus,
  collectTabbable,
  defaultButtonOf,
  OverlayReparent,
  onExitAnimationEnd,
  type LoomiColor,
  resolveLoomiSize,
  type LoomiSize,
  type LoomiSizeSupport,
} from "@loomidev/core";
import "@loomidev/button/loomi-button.js";
import "@loomidev/icon/loomi-icon.js";
import type { LoomiIconSource } from "@loomidev/icon";
import { provideLoomiIcons } from "@loomidev/icons";
import checkCircleIcon from "@loomidev/icons/heroicons/outline/check-circle.js";
import exclamationCircleIcon from "@loomidev/icons/heroicons/outline/exclamation-circle.js";
import exclamationTriangleIcon from "@loomidev/icons/heroicons/outline/exclamation-triangle.js";
import informationCircleIcon from "@loomidev/icons/heroicons/outline/information-circle.js";
import xMarkIcon from "@loomidev/icons/heroicons/outline/x-mark.js";
import { componentStyles } from "./generated/styles.css.js";

// This component's own icons ship inline, so they render on first paint and with
// `@loomidev/icons/manual`.
provideLoomiIcons({
  "check-circle": checkCircleIcon,
  "exclamation-circle": exclamationCircleIcon,
  "exclamation-triangle": exclamationTriangleIcon,
  "information-circle": informationCircleIcon,
  "x-mark": xMarkIcon,
});

export type LoomiModalType = "" | "info" | "error" | "warning" | "success";
/** The parts of the canonical size scale a modal supports, for its width and its backdrop blur. */
const MODAL_SIZES = [
  "tiny",
  "small",
  "regular",
  "big",
  "huge",
  "omg",
] as const satisfies readonly LoomiSize[];
const MODAL_BLUR_SIZES = [
  "small",
  "regular",
  "big",
  "huge",
  "omg",
] as const satisfies readonly LoomiSize[];

const TYPE: Record<string, { color: LoomiColor; icon: string }> = {
  info: { color: "info" as LoomiColor, icon: "information-circle" },
  error: { color: "error" as LoomiColor, icon: "exclamation-circle" },
  warning: { color: "warning" as LoomiColor, icon: "exclamation-triangle" },
  success: { color: "success" as LoomiColor, icon: "check-circle" },
};
const DEFAULT_OK_LABEL = "Okay";
const DEFAULT_CANCEL_LABEL = "Cancel";

const booleanAttribute = {
  fromAttribute(value: string | null): boolean {
    return value !== null && value.toLowerCase() !== "false";
  },
  toAttribute(value: boolean): string | null {
    return value ? "" : null;
  },
};

const registry = new Map<string, LoomiModal>();

/** Open a modal by its `name`. */
export function showLoomiModal(name: string): void {
  registry.get(name)?.show();
}
/** Close a modal by its `name`. */
export function hideLoomiModal(name: string): void {
  registry.get(name)?.hide();
}

// Exposed on `window` so plain `onclick="showLoomiModal('name')"` markup works with no
// build step or module-scoped import, matching every other attribute-driven usage in
// this library.
declare global {
  interface Window {
    showLoomiModal: typeof showLoomiModal;
    hideLoomiModal: typeof hideLoomiModal;
  }
}
if (typeof window !== "undefined") {
  window.showLoomiModal = showLoomiModal;
  window.hideLoomiModal = hideLoomiModal;
}

/**
 * `<loomi-modal>` — an overlay dialog. Open/close via `name` with `showLoomiModal()` /
 * `hideLoomiModal()`, or the instance `show()` / `hide()` methods.
 *
 * @slot - The modal body.
 * @fires loomi-ok - Primary button clicked.
 * @fires loomi-cancel - Secondary button clicked.
 * @fires loomi-close - Dismissed.
 * @csspart ok-button - The OK button (a `loomi-button`).
 * @csspart cancel-button - The Cancel button (a `loomi-button`).
 * @csspart title - The heading.
 * @csspart body - The area holding the slotted content.
 * @cssprop --loomi-modal-title-gap - Space between the title and the content. Defaults to 0.875rem.
 * @cssprop --loomi-modal-z-index - Stacking order of the modal and its backdrop.
 */
@customElement("loomi-modal")
export class LoomiModal extends LoomiElement {
  static override styles = loomiStyles(componentStyles);

  /** Size names this component supports, from the canonical `LoomiSize` scale. `blur-size` also accepts `none`. */
  static readonly supportedSizes = {
    size: MODAL_SIZES,
    blurSize: MODAL_BLUR_SIZES,
  } satisfies LoomiSizeSupport;

  @property() name = "";
  @property() title = "";
  @property() type: LoomiModalType = "";
  @property() icon = "";
  @property({ attribute: "icon-source" }) iconSource: LoomiIconSource = "heroicons";
  /** Dialog width: `tiny` | `small` | `regular` | `big` | `huge` | `omg` (full width). */
  @property() size: LoomiSize = "regular";
  @property() locale = "";
  @property({ converter: booleanAttribute, reflect: true }) open = false;
  /**
   * The id of a `<form>` that the OK button submits, as a native button's `form` attribute
   * does. OK runs the form's validation first and keeps the modal open while it fails.
   */
  @property() form = "";
  @property({ attribute: "ok-button-label" }) okButtonLabel: string = DEFAULT_OK_LABEL;
  @property({ attribute: "cancel-button-label" }) cancelButtonLabel: string = DEFAULT_CANCEL_LABEL;
  @property({ type: Boolean, attribute: "show-action-buttons", converter: booleanAttribute })
  showActionButtons = true;
  @property({ type: Boolean, attribute: "show-close-icon", converter: booleanAttribute })
  showCloseIcon = false;
  @property({ type: Boolean, attribute: "backdrop-can-close", converter: booleanAttribute })
  backdropCanClose = true;
  /** Close after OK is clicked. Set to `false` to close it yourself, e.g. once a save succeeds. Cancel always closes. */
  @property({ type: Boolean, attribute: "close-after-action", converter: booleanAttribute })
  closeAfterAction = true;
  @property({ type: Boolean, attribute: "prevent-scroll", converter: booleanAttribute })
  preventScroll = true;
  @property({ type: Boolean, attribute: "stretch-action-buttons", converter: booleanAttribute })
  stretchActionButtons = false;
  @property({ attribute: "align-buttons" }) alignButtons: "left" | "center" | "right" = "right";
  /** Backdrop blur: `none` | `small` | `regular` | `big` | `huge` | `omg`. */
  @property({ attribute: "blur-size" }) blurSize: "none" | LoomiSize = "regular";

  /** Rendered-but-leaving: the dialog and backdrop are playing their exit animation. */
  @state() private closing = false;

  /** The element focused before `show()` was called, restored when the modal closes. */
  private previouslyFocused: HTMLElement | null = null;
  private cancelExit?: () => void;
  private hasScrollLock = false;
  // Closes when the page that held it goes away (a route change, say): it lives on `<body>`
  // while open, so it wouldn't leave with that page on its own.
  private reparent = new OverlayReparent(this, () => this.hide());

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.name) registry.set(this.name, this);
    document.addEventListener("keydown", this.onKey);
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.name) registry.delete(this.name);
    document.removeEventListener("keydown", this.onKey);
    if (this.reparent.isMovingInDom) return;
    this.releaseFormSubmitter();
    this.releaseScrollLock();
    this.cancelExit?.();
    this.cancelExit = undefined;
    this.setClosing(false);
  }

  /** True between `show()` and `hide()`, so an `open` set from outside can run them. */
  private shown = false;

  protected override updated(changedProperties: PropertyValues<this>): void {
    super.updated(changedProperties);
    // `open` in the markup, or set as a property, opens and closes the modal the same way
    // `show()` and `hide()` do: moved into place, focus moved in, events sent.
    if (changedProperties.has("open")) {
      if (this.open && !this.shown) this.show();
      else if (!this.open && this.shown) {
        // Set from outside: close at once, without the exit animation, as documented.
        this.shown = false;
        this.releaseScrollLock();
        this.dispatchEvent(new Event("loomi-close", { bubbles: true, composed: true }));
        this.previouslyFocused?.focus();
        this.previouslyFocused = null;
        this.reparent.restore();
      }
    }
    if (changedProperties.has("open") || changedProperties.has("preventScroll")) {
      this.syncScrollLock();
    }
    if (changedProperties.has("open") || changedProperties.has("form")) this.syncFormSubmitter();
  }

  /**
   * OK sits outside the linked form, so the form has no submit button of its own and Enter
   * in one of several fields would do nothing. While open, the modal gives the form a hidden
   * native submit button: Enter submits through it, the browser validates first, and the
   * modal then closes as it does after OK.
   */
  private formSubmitter: HTMLButtonElement | null = null;
  private linkedForm: HTMLFormElement | null = null;

  private syncFormSubmitter(): void {
    const form = this.open && this.form ? document.getElementById(this.form) : null;
    const target = form instanceof HTMLFormElement ? form : null;
    if (target === this.linkedForm && (!target || this.formSubmitter?.isConnected)) return;
    this.releaseFormSubmitter();
    if (!target || defaultButtonOf(target)) return;
    const button = document.createElement("button");
    button.type = "submit";
    button.hidden = true;
    button.tabIndex = -1;
    button.setAttribute("aria-hidden", "true");
    button.dataset.loomiModalSubmit = "";
    target.append(button);
    target.addEventListener("submit", this.onFormSubmit);
    this.formSubmitter = button;
    this.linkedForm = target;
  }

  private releaseFormSubmitter(): void {
    this.linkedForm?.removeEventListener("submit", this.onFormSubmit);
    this.formSubmitter?.remove();
    this.formSubmitter = null;
    this.linkedForm = null;
  }

  private onFormSubmit = (e: SubmitEvent): void => {
    if (e.submitter !== this.formSubmitter) return;
    this.dispatchEvent(new Event("loomi-ok", { bubbles: true, composed: true }));
    if (this.closeAfterAction) this.hide();
  };

  /**
   * `open` is reflected and is what `:host` keys its `display` off; while the exit plays,
   * `open` is already false, so the host needs its own reason to keep generating boxes.
   */
  private setClosing(value: boolean): void {
    this.closing = value;
    this.toggleAttribute("closing", value);
  }

  show(): void {
    // Reopened mid-close: drop the pending exit so it can't tear down the modal we're
    // about to show, and clear the class so the entrance plays from the top.
    this.cancelExit?.();
    this.cancelExit = undefined;
    this.setClosing(false);
    this.previouslyFocused = deepActiveElement() as HTMLElement | null;
    this.shown = true;
    this.reparent.moveToBody();
    this.open = true;
    this.syncScrollLock();
    this.dispatchEvent(new Event("loomi-open", { bubbles: true, composed: true }));
    // Move focus into the dialog once it has rendered — first focusable element if
    // there is one (e.g. a footer button), else the dialog container itself.
    this.updateComplete
      .then(() => this.waitForActionButtons())
      .then(() => {
        const focusable = this.getFocusable();
        // Without preventScroll, focusing a control further down (a form's own Save
        // button, say) opens the dialog scrolled past its title on a small screen.
        (focusable[0] ?? this.shadowRoot?.querySelector<HTMLElement>(".loomi-dialog"))?.focus({
          preventScroll: true,
        });
        const content = this.shadowRoot?.querySelector<HTMLElement>(".loomi-content");
        if (content) content.scrollTop = 0;
      });
  }
  hide(): void {
    if (!this.open) return;
    this.shown = false;
    this.open = false;
    // The scroll lock, the `close` event and focus all release now — only the dialog's own
    // visibility waits, so nothing observable is delayed by the animation.
    this.releaseScrollLock();
    this.dispatchEvent(new Event("loomi-close", { bubbles: true, composed: true }));
    this.previouslyFocused?.focus();
    this.previouslyFocused = null;
    this.startExit();
  }

  /**
   * Keeps the backdrop and dialog rendered while they play their `-out` keyframes, then
   * unmounts and returns the host to where the author put it.
   *
   * `reparent.restore()` waits for the same reason: moving a node re-inserts it, which
   * cancels any animation running on it.
   */
  private startExit(): void {
    const backdrop = this.shadowRoot?.querySelector<HTMLElement>(".loomi-backdrop");
    if (!backdrop) {
      this.reparent.restore();
      return;
    }
    this.setClosing(true);
    // Wait for the `closing` class to land before listening: the entrance animation is
    // replaced (not finished) by the exit, so listening any earlier could catch the
    // entrance's own `animationend` on a modal opened and closed in quick succession.
    void this.updateComplete.then(() => {
      if (!this.closing) return;
      this.cancelExit = onExitAnimationEnd(backdrop, () => {
        this.cancelExit = undefined;
        this.setClosing(false);
        this.reparent.restore();
      });
    });
  }

  private syncScrollLock(): void {
    if (this.open && this.preventScroll) {
      if (!this.hasScrollLock) {
        lockBodyScroll();
        this.hasScrollLock = true;
      }
    } else {
      this.releaseScrollLock();
    }
  }

  private releaseScrollLock(): void {
    if (!this.hasScrollLock) return;
    unlockBodyScroll();
    this.hasScrollLock = false;
  }

  /** Focusable elements in template order: close button, slotted body, footer buttons. */
  private getFocusable(): HTMLElement[] {
    const before = Array.from(this.shadowRoot?.querySelectorAll<HTMLElement>(".loomi-close") ?? []);
    const light = collectTabbable(this);
    const after = Array.from(
      this.shadowRoot?.querySelectorAll<HTMLElement>(".loomi-footer loomi-button") ?? [],
    )
      .map((button) => button.shadowRoot?.querySelector<HTMLElement>('[part="button"]') ?? null)
      .filter((button): button is HTMLElement => !!button);
    return [...before, ...light, ...after];
  }

  private async waitForActionButtons(): Promise<void> {
    const buttons = Array.from(
      this.shadowRoot?.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>(
        ".loomi-footer loomi-button",
      ) ?? [],
    );
    await Promise.all(buttons.map((button) => button.updateComplete ?? Promise.resolve()));
  }

  private onKey = (e: KeyboardEvent): void => {
    if (!this.open) return;
    if (e.key === "Escape") {
      // A field inside that closed its own popup marks the Escape as used: one Escape
      // closes one layer. Field handlers run on the field, before this document listener.
      if (e.defaultPrevented) return;
      if (this.backdropCanClose) {
        e.preventDefault();
        this.hide();
      }
      return;
    }
    if (e.key !== "Tab") return;
    trapTabFocus(e, this.getFocusable());
  };

  private onBackdrop = (e: MouseEvent): void => {
    if (e.target === e.currentTarget && this.backdropCanClose) this.hide();
  };

  private onOk = (): void => {
    this.dispatchEvent(new Event("loomi-ok", { bubbles: true, composed: true }));
    if (this.form) {
      const form = document.getElementById(this.form);
      if (form instanceof HTMLFormElement) {
        // An invalid form shows its messages and the modal stays open to fix them.
        if (!form.reportValidity()) return;
        form.requestSubmit();
      }
    }
    if (this.closeAfterAction) this.hide();
  };
  private onCancel = (): void => {
    this.dispatchEvent(new Event("loomi-cancel", { bubbles: true, composed: true }));
    // `close-after-action` only keeps the modal open after OK. Cancel always closes.
    this.hide();
  };

  override render(): TemplateResult | typeof nothing {
    if (!this.open && !this.closing) return nothing;
    const t = this.type ? TYPE[this.type] : undefined;
    const iconName = this.icon || t?.icon || "";
    const actionColor = t?.color ?? ("primary" as LoomiColor);
    const accent = accentVars(actionColor);
    const okLabel =
      this.okButtonLabel === DEFAULT_OK_LABEL
        ? loomiT("modal.ok", {}, this.locale)
        : this.okButtonLabel;
    const cancelLabel =
      this.cancelButtonLabel === DEFAULT_CANCEL_LABEL
        ? loomiT("modal.cancel", {}, this.locale)
        : this.cancelButtonLabel;
    const showOk = this.showActionButtons && this.okButtonLabel;
    const showCancel = this.showActionButtons && this.cancelButtonLabel;
    const dialogClasses = [
      "loomi-dialog",
      this.closing ? "closing" : "",
      `size-${resolveLoomiSize(this.size, MODAL_SIZES)}`,
      iconName ? "has-icon" : "is-default",
      this.showCloseIcon ? "has-close" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return html`<div
      class="loomi-backdrop blur-${this.blurSize === "none" ? "none" : resolveLoomiSize(this.blurSize, MODAL_BLUR_SIZES)} ${this.closing ? "closing" : ""}"
      @click=${this.onBackdrop}
    >
      <div
        class=${dialogClasses}
        role="dialog"
        aria-modal="true"
        aria-label=${this.title || loomiT("modal.dialog", {}, this.locale)}
        tabindex="-1"
        style=${accent}
      >
        ${
          this.showCloseIcon
            ? html`<button class="loomi-close" aria-label=${loomiT("common.close", {}, this.locale)} @click=${() => this.hide()}>
              <loomi-icon name="x-mark" size="1.15rem" stroke-width="2"></loomi-icon>
            </button>`
            : nothing
        }
        <div class="loomi-content">
          ${
            iconName
              ? html`<div class="loomi-icon-wrap">
                <loomi-icon class="loomi-ico" name=${iconName} source=${this.iconSource} size="1.5rem"></loomi-icon>
              </div>`
              : nothing
          }
          <div class="loomi-main">
            ${this.title ? html`<div class="loomi-title" part="title">${this.title}</div>` : nothing}
            <div class="loomi-body" part="body"><slot></slot></div>
          </div>
        </div>
        ${
          showOk || showCancel
            ? html`<div class="loomi-footer ${this.stretchActionButtons ? "stretch" : this.alignButtons}">
              ${
                showCancel
                  ? html`<loomi-button
                    class="loomi-action"
                    part="cancel-button"
                    type="secondary"
                    size="small"
                    ?block=${this.stretchActionButtons}
                    @click=${this.onCancel}
                    >${cancelLabel}</loomi-button
                  >`
                  : nothing
              }
              ${
                showOk
                  ? html`<loomi-button
                    class="loomi-action"
                    part="ok-button"
                    size="small"
                    color=${t?.color ?? ""}
                    ?block=${this.stretchActionButtons}
                    @click=${this.onOk}
                    >${okLabel}</loomi-button
                  >`
                  : nothing
              }
            </div>`
            : nothing
        }
      </div>
    </div>`;
  }
}

/** Event map for `<loomi-modal>`. All four are plain `Event`s with no detail. */
export interface LoomiModalEventMap {
  "loomi-open": Event;
  "loomi-close": Event;
  "loomi-ok": Event;
  "loomi-cancel": Event;
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-modal": LoomiModal;
  }
}
