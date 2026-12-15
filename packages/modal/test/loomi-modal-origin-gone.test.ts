import { html, fixture, expect } from "@open-wc/testing";
import "../dist/index.js";
import type { LoomiModal } from "../dist/index.js";

const frame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r)));

describe("loomi-modal when its page goes away", () => {
  it("closes and is removed when the place it came from leaves the document", async () => {
    const view = await fixture<HTMLDivElement>(
      html`<div><loomi-modal title="Farm">Details</loomi-modal></div>`,
    );
    const modal = view.querySelector("loomi-modal") as LoomiModal;
    const scrollState = () =>
      `${getComputedStyle(document.documentElement).overflow}|${getComputedStyle(document.body).overflow}`;
    const before = scrollState();
    modal.show();
    await modal.updateComplete;
    expect(modal.parentElement).to.equal(document.body);
    expect(scrollState()).to.not.equal(before);

    view.remove();
    await frame();
    expect(modal.open).to.equal(false);
    for (let i = 0; i < 50 && modal.isConnected; i++) await frame();
    expect(modal.isConnected).to.equal(false);
    expect(scrollState()).to.equal(before);
  });

  it("goes back where it was when closed normally", async () => {
    const view = await fixture<HTMLDivElement>(
      html`<div><loomi-modal title="Farm">Details</loomi-modal></div>`,
    );
    const modal = view.querySelector("loomi-modal") as LoomiModal;
    modal.show();
    await modal.updateComplete;
    modal.hide();
    for (let i = 0; i < 50 && modal.parentElement !== view; i++) await frame();
    expect(modal.parentElement).to.equal(view);
  });
});
