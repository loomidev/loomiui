import { html, fixture, expect } from "@open-wc/testing";
import "../dist/loomi-modal.js";
import "../../button/dist/loomi-button.js";

type Modal = HTMLElement & { updateComplete: Promise<unknown>; show: () => void; open: boolean };

async function openModal(): Promise<Modal> {
  const modal = (await fixture(
    html`<loomi-modal name="keep" title="Keep" cancel-button-label="Cancel" close-after-action="false"
      >Body</loomi-modal
    >`,
  )) as Modal;
  modal.show();
  await modal.updateComplete;
  return modal;
}

describe("loomi-modal close-after-action", () => {
  it("stays open after OK when close-after-action is false", async () => {
    const modal = await openModal();
    (modal.shadowRoot!.querySelector('[part="ok-button"]') as HTMLElement).click();
    await modal.updateComplete;
    expect(modal.open).to.be.true;
  });

  it("still closes on Cancel and fires loomi-cancel", async () => {
    const modal = await openModal();
    let cancelled = false;
    modal.addEventListener("loomi-cancel", () => (cancelled = true));
    (modal.shadowRoot!.querySelector('[part="cancel-button"]') as HTMLElement).click();
    await modal.updateComplete;
    expect(cancelled).to.be.true;
    expect(modal.open).to.be.false;
  });
});
