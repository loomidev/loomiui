import { html, fixture, expect } from "@open-wc/testing";
import "../dist/loomi-progress.js";
import type { LoomiProgressSteps } from "../dist/index.js";

describe("loomi-progress-steps interactive default", () => {
  it("is not interactive when no step has content", async () => {
    const el = await fixture<LoomiProgressSteps>(html`<loomi-progress-steps current="2">
      <loomi-progress-step label="One"></loomi-progress-step>
      <loomi-progress-step label="Two"></loomi-progress-step>
    </loomi-progress-steps>`);
    await el.updateComplete;
    expect(el.isInteractive).to.equal(false);
    expect(el.shadowRoot!.querySelector(".loomi-steps")!.classList.contains("panels")).to.equal(
      false,
    );
  });

  it("is interactive when a step has content", async () => {
    const el = await fixture<LoomiProgressSteps>(html`<loomi-progress-steps>
      <loomi-progress-step label="One"><p>Body</p></loomi-progress-step>
      <loomi-progress-step label="Two"></loomi-progress-step>
    </loomi-progress-steps>`);
    await el.updateComplete;
    expect(el.isInteractive).to.equal(true);
  });
});
