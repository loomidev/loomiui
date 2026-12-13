import { html, fixture, expect } from "@open-wc/testing";
import "../dist/loomi-checkbox.js";
import type { LoomiCheckbox } from "../dist/index.js";

describe("loomi-checkbox error layout", () => {
  it("puts the error message under the control, not beside a long label", async () => {
    const el = await fixture<LoomiCheckbox>(html`<div style="width: 300px">
      <loomi-checkbox
        label="I agree to the terms and conditions, the privacy policy and the data processing agreement for my organisation"
        error="You must agree"
      ></loomi-checkbox>
    </div>`).then((wrap) => wrap.querySelector("loomi-checkbox")!);
    await el.updateComplete;
    const control = el.shadowRoot!.querySelector(".loomi-cb")!.getBoundingClientRect();
    const error = el.shadowRoot!.querySelector('[part="error"]')!.getBoundingClientRect();
    expect(error.top).to.be.at.least(control.bottom - 1);
  });
});
