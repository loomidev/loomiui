import { expect, fixture, html } from "@open-wc/testing";
import "../dist/loomi-number.js";
import type { LoomiNumber } from "../dist/loomi-number.js";

describe("loomi-number when narrow", () => {
  for (const width of [120, 96]) {
    it(`shows every digit of a three-digit value at ${width}px`, async () => {
      const el = await fixture<LoomiNumber>(
        html`<loomi-number style="width:${width}px" value="180" max="999"></loomi-number>`,
      );
      await el.updateComplete;
      const input = el.shadowRoot!.querySelector(".loomi-input") as HTMLInputElement;
      expect(input.scrollWidth).to.be.at.most(input.clientWidth);
      const cs = getComputedStyle(input);
      const room = input.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const probe = document.createElement("span");
      probe.style.font = cs.font;
      probe.textContent = "180";
      document.body.append(probe);
      const textWidth = probe.getBoundingClientRect().width;
      probe.remove();
      expect(room).to.be.at.least(textWidth);
    });
  }

  it("keeps full padding and steppers when there is room", async () => {
    const el = await fixture<LoomiNumber>(html`<loomi-number style="width:320px"></loomi-number>`);
    const step = el.shadowRoot!.querySelector(".loomi-step") as HTMLElement;
    expect(step.getBoundingClientRect().width).to.equal(40);
  });
});
