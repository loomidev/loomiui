import { html, fixture, expect } from "@open-wc/testing";
import "../dist/loomi-modal.js";
import "../../button/dist/loomi-button.js";

describe("loomi-modal button parts", () => {
  it("exposes the footer buttons as parts that can be themed", async () => {
    await fixture(html`<div>
      <style>
        loomi-modal::part(ok-button) {
          --loomi-button-bg: rgb(28, 35, 33);
        }
      </style>
      <loomi-modal name="parts" title="Parts" cancel-button-label="Cancel">Body</loomi-modal>
    </div>`);
    const modal = document.querySelector("loomi-modal") as HTMLElement & {
      updateComplete: Promise<unknown>;
      show: () => void;
    };
    modal.show();
    await modal.updateComplete;
    const ok = modal.shadowRoot!.querySelector('[part="ok-button"]') as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    expect(ok).to.exist;
    expect(modal.shadowRoot!.querySelector('[part="cancel-button"]')).to.exist;
    await ok.updateComplete;
    const fill = getComputedStyle(ok.shadowRoot!.querySelector(".loomi-btn")!).backgroundColor;
    expect(fill).to.equal("rgb(28, 35, 33)");
  });
});
