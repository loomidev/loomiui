import type { ReactiveController, ReactiveControllerHost } from "lit";

/** Space left on each side of the label inside the gap, in px. */
const NOTCH_PAD = 4;

/**
 * Cuts a gap in a field's top border where its floating label sits, so the label needs
 * no background of its own and looks right on any surface: a card, a tinted panel,
 * dark mode or an image.
 *
 * `fieldStyles` draws the border of `.loomi-field` / `.loomi-trigger` on a `::before`
 * layer masked by `--_loomi-notch-x` and `--_loomi-notch-w`. This controller measures
 * each label that sits across a box's top border and sets those two values on the box,
 * or clears them when the label is inside the box. It re-measures after every render,
 * when the label finishes moving, and when the control is resized.
 */
export class LoomiNotchController implements ReactiveController {
  private resizeObserver?: ResizeObserver;
  private readonly onTransition = (): void => this.measure();

  constructor(private readonly host: ReactiveControllerHost & HTMLElement) {
    host.addController(this);
  }

  hostConnected(): void {
    this.host.shadowRoot?.addEventListener("transitionend", this.onTransition);
    this.host.shadowRoot?.addEventListener("transitioncancel", this.onTransition);
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => this.measure());
      this.resizeObserver.observe(this.host);
    }
  }

  hostDisconnected(): void {
    this.host.shadowRoot?.removeEventListener("transitionend", this.onTransition);
    this.host.shadowRoot?.removeEventListener("transitioncancel", this.onTransition);
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
  }

  hostUpdated(): void {
    this.measure();
  }

  /** Sets or clears the gap on every bordered box in the control. */
  measure(): void {
    const root = this.host.shadowRoot;
    if (!root) return;
    const labels = Array.from(root.querySelectorAll<HTMLElement>(".loomi-label"));
    for (const box of root.querySelectorAll<HTMLElement>(".loomi-field, .loomi-trigger")) {
      const boxRect = box.getBoundingClientRect();
      const borderTop = parseFloat(getComputedStyle(box).borderTopWidth) || 0;
      const edge = boxRect.top + borderTop / 2;
      const label = labels.find((el) => {
        const r = el.getBoundingClientRect();
        return (
          r.width > 0 &&
          r.top < edge &&
          r.bottom > edge &&
          r.left >= boxRect.left - 1 &&
          r.right <= boxRect.right + 1
        );
      });
      if (!label || borderTop === 0) {
        box.style.removeProperty("--_loomi-notch-x");
        box.style.removeProperty("--_loomi-notch-w");
        continue;
      }
      const r = label.getBoundingClientRect();
      const x = Math.max(0, r.left - boxRect.left - NOTCH_PAD);
      box.style.setProperty("--_loomi-notch-x", `${x}px`);
      box.style.setProperty("--_loomi-notch-w", `${r.width + NOTCH_PAD * 2}px`);
    }
  }
}
