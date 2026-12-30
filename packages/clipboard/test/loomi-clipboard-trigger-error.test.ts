import { html, fixture, expect, oneEvent } from "@open-wc/testing";
import "../dist/loomi-clipboard.js";
import type { LoomiClipboard } from "../dist/index.js";

describe("loomi-clipboard trigger and errors", () => {
  let original: PropertyDescriptor | undefined;
  beforeEach(() => {
    original = Object.getOwnPropertyDescriptor(Navigator.prototype, "clipboard");
  });
  afterEach(() => {
    if (original) Object.defineProperty(Navigator.prototype, "clipboard", original);
    delete (navigator as unknown as Record<string, unknown>).clipboard;
  });
  const refuse = () =>
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new DOMException("No", "NotAllowedError")) },
    });

  it('trigger="all" makes the text and icon one button named by the text', async () => {
    const el = await fixture<LoomiClipboard>(
      html`<loomi-clipboard trigger="all" value="x">Copy the link</loomi-clipboard>`,
    );
    const buttons = el.shadowRoot!.querySelectorAll("button");
    expect(buttons).to.have.length(1);
    expect(buttons[0]!.hasAttribute("aria-label")).to.be.false;
    expect(buttons[0]!.querySelector("slot")).to.exist;
    expect(buttons[0]!.getBoundingClientRect().height).to.be.at.least(44);
  });

  it("falls back to the copy command when writeText is refused", async () => {
    refuse();
    const exec = document.execCommand;
    document.execCommand = () => true;
    try {
      const el = await fixture<LoomiClipboard>(
        html`<loomi-clipboard value="abc"></loomi-clipboard>`,
      );
      const copied = oneEvent(el, "loomi-copied");
      el.shadowRoot!.querySelector("button")!.click();
      expect((await copied).detail.value).to.equal("abc");
    } finally {
      document.execCommand = exec;
    }
  });

  it("shows and announces error-label when both ways fail", async () => {
    refuse();
    const exec = document.execCommand;
    document.execCommand = () => false;
    try {
      const el = await fixture<LoomiClipboard>(
        html`<loomi-clipboard value="abc" error-label="Copy failed"></loomi-clipboard>`,
      );
      const failed = oneEvent(el, "loomi-copy-error");
      el.shadowRoot!.querySelector("button")!.click();
      await failed;
      await el.updateComplete;
      const feedback = el.shadowRoot!.querySelector(".loomi-copy-feedback")!;
      expect(feedback.getAttribute("aria-live")).to.equal("polite");
      expect(feedback.textContent!.trim()).to.equal("Copy failed");
    } finally {
      document.execCommand = exec;
    }
  });
});
