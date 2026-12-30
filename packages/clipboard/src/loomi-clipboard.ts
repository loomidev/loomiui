import { html, nothing, svg, type TemplateResult } from "lit";
import { customElement, property, state, query } from "lit/decorators.js";
import { LoomiElement, loomiStyles, booleanAttribute } from "@loomidev/core";
import { loomiIcon, provideLoomiIcons } from "@loomidev/icons";
import checkIcon from "@loomidev/icons/heroicons/outline/check.js";
import { componentStyles } from "./generated/styles.css.js";

// This component's own icons ship inline so they render on first paint; any other
// `icon` name loads on demand.
provideLoomiIcons({ check: checkIcon });

export type LoomiClipboardStatus = "idle" | "copied" | "error";

const FEEDBACK_MS = 1600;

const COPY_ICON = svg`<path d="M15 12.9502H8C7.59 12.9502 7.25 12.6102 7.25 12.2002C7.25 11.7902 7.59 11.4502 8 11.4502H15C15.41 11.4502 15.75 11.7902 15.75 12.2002C15.75 12.6102 15.41 12.9502 15 12.9502Z" fill="currentColor"/><path d="M12.38 16.9502H8C7.59 16.9502 7.25 16.6102 7.25 16.2002C7.25 15.7902 7.59 15.4502 8 15.4502H12.38C12.79 15.4502 13.13 15.7902 13.13 16.2002C13.13 16.6102 12.79 16.9502 12.38 16.9502Z" fill="currentColor"/><path d="M14 6.75H10C9.04 6.75 7.25 6.75 7.25 4C7.25 1.25 9.04 1.25 10 1.25H14C14.96 1.25 16.75 1.25 16.75 4C16.75 4.96 16.75 6.75 14 6.75ZM10 2.75C9.01 2.75 8.75 2.75 8.75 4C8.75 5.25 9.01 5.25 10 5.25H14C15.25 5.25 15.25 4.99 15.25 4C15.25 2.75 14.99 2.75 14 2.75H10Z" fill="currentColor"/><path d="M15 22.7499H9C3.38 22.7499 2.25 20.1699 2.25 15.9999V9.99993C2.25 5.43993 3.9 3.48993 7.96 3.27993C8.36 3.25993 8.73 3.56993 8.75 3.98993C8.77 4.40993 8.45 4.74993 8.04 4.76993C5.2 4.92993 3.75 5.77993 3.75 9.99993V15.9999C3.75 19.6999 4.48 21.2499 9 21.2499H15C19.52 21.2499 20.25 19.6999 20.25 15.9999V9.99993C20.25 5.77993 18.8 4.92993 15.96 4.76993C15.55 4.74993 15.23 4.38993 15.25 3.97993C15.27 3.56993 15.63 3.24993 16.04 3.26993C20.1 3.48993 21.75 5.43993 21.75 9.98993V15.9899C21.75 20.1699 20.62 22.7499 15 22.7499Z" fill="currentColor"/>`;

/**
 * `<loomi-clipboard>` — wraps text/content and appends a copy button.
 *
 * @slot - Text or one element whose text content should be copied.
 * @fires loomi-copied - `detail: { value }` after text is copied.
 * @fires loomi-copy-error - `detail: { value, error }` when clipboard write fails.
 */
@customElement("loomi-clipboard")
export class LoomiClipboard extends LoomiElement {
  static override styles = loomiStyles(componentStyles);

  /** Explicit clipboard value. When blank, the component copies slotted text content. */
  @property() value = "";

  /** Accessible label for the icon button. */
  @property({ attribute: "copy-label" }) copyLabel = "Copy to clipboard";

  /** Message shown briefly after a successful copy. */
  @property({ attribute: "copied-label" }) copiedLabel = "Copied";

  /** Message shown briefly, and announced, when the browser refuses to copy. */
  @property({ attribute: "error-label" }) errorLabel = "Couldn't copy";
  /**
   * What copies on click: `icon` (default) is the small icon button beside the content;
   * `all` makes the whole component, text and icon, one button that is easier to tap.
   */
  @property({ reflect: true }) trigger: "icon" | "all" = "icon";
  /** Disable the copy button. */
  @property({ converter: booleanAttribute, reflect: true }) disabled = false;

  @state() private status: LoomiClipboardStatus = "idle";

  @query("slot") private defaultSlot!: HTMLSlotElement;

  private feedbackTimer = 0;

  override disconnectedCallback(): void {
    window.clearTimeout(this.feedbackTimer);
    super.disconnectedCallback();
  }

  private get clipboardValue(): string {
    if (this.value) return this.value;
    const assignedNodes = this.defaultSlot?.assignedNodes({ flatten: true }) ?? [];
    return assignedNodes
      .map((node) => node.textContent ?? "")
      .join("")
      .trim();
  }

  private get isCopied(): boolean {
    return this.status === "copied";
  }

  private setTemporaryStatus(status: LoomiClipboardStatus): void {
    window.clearTimeout(this.feedbackTimer);
    this.status = status;
    if (status === "idle") return;

    this.feedbackTimer = window.setTimeout(() => {
      this.status = "idle";
    }, FEEDBACK_MS);
  }

  private async writeToClipboard(value: string): Promise<void> {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(value);
        return;
      } catch (error) {
        // Refused (no permission, an iframe without clipboard-write, …): the older
        // command still works in many of those places, so try it before giving up.
        try {
          this.execCopy(value);
          return;
        } catch {
          throw error;
        }
      }
    }
    this.execCopy(value);
  }

  private execCopy(value: string): void {
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.inset = "0 auto auto 0";
    textarea.style.opacity = "0";
    document.body.append(textarea);
    textarea.select();

    try {
      if (!document.execCommand("copy")) {
        throw new Error("Copy command was not accepted.");
      }
    } finally {
      textarea.remove();
    }
  }

  private async copy(): Promise<void> {
    if (this.disabled) return;

    const value = this.clipboardValue;
    if (!value) return;

    try {
      await this.writeToClipboard(value);
      this.setTemporaryStatus("copied");
      this.dispatchEvent(
        new CustomEvent("loomi-copied", {
          detail: { value },
          bubbles: true,
          composed: true,
        }),
      );
    } catch (error) {
      this.setTemporaryStatus("error");
      this.dispatchEvent(
        new CustomEvent("loomi-copy-error", {
          detail: { value, error },
          bubbles: true,
          composed: true,
        }),
      );
    }
  }

  private renderIcon(): TemplateResult | typeof nothing {
    if (this.isCopied) {
      return html`<svg
        class="loomi-copy-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        aria-hidden="true"
      >
        ${loomiIcon("check")}
      </svg>`;
    }

    return html`<svg
      class="loomi-copy-icon"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      ${COPY_ICON}
    </svg>`;
  }

  private get feedbackText(): string {
    if (this.status === "copied") return this.copiedLabel;
    if (this.status === "error") return this.errorLabel;
    return "";
  }

  override render(): TemplateResult {
    const feedback = html`<span
      class="loomi-copy-feedback ${this.status}"
      part="feedback"
      aria-live="polite"
      >${this.feedbackText}</span
    >`;
    if (this.trigger === "all") {
      return html`
        <button
          class="loomi-copy-whole ${this.status}"
          part="button"
          type="button"
          ?disabled=${this.disabled}
          @click=${this.copy}
        >
          <span class="loomi-copy-content"><slot></slot></span>
          <span class="loomi-copy-button ${this.status}" aria-hidden="true">${this.renderIcon()}</span>
        </button>
        ${feedback}
      `;
    }
    return html`
      <span class="loomi-copy-content"><slot></slot></span>
      <button
        class="loomi-copy-button ${this.status}"
        part="button"
        type="button"
        aria-label=${this.isCopied ? this.copiedLabel : this.copyLabel}
        ?disabled=${this.disabled}
        @click=${this.copy}
      >
        ${this.renderIcon()}
      </button>
      ${feedback}
    `;
  }
}

export interface LoomiClipboardCopiedDetail {
  value: string;
}

export interface LoomiClipboardCopyErrorDetail {
  value: string;
  error: unknown;
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-clipboard": LoomiClipboard;
  }

  interface HTMLElementEventMap {
    "loomi-copied": CustomEvent<LoomiClipboardCopiedDetail>;
    "loomi-copy-error": CustomEvent<LoomiClipboardCopyErrorDetail>;
  }
}
