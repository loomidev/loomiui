import { html, fixture, expect } from "@open-wc/testing";
import "../dist/loomi-slider.js";
import type { LoomiSlider } from "../dist/index.js";

const inputs = (el: LoomiSlider) =>
  Array.from(el.shadowRoot!.querySelectorAll<HTMLInputElement>("input[type='range']"));

describe("loomi-slider labels and formatting", () => {
  it("shows a visible label and names the handles with it", async () => {
    const el = await fixture<LoomiSlider>(html`<loomi-slider label="Age" range></loomi-slider>`);
    expect(el.shadowRoot!.querySelector('[part="label"]')!.textContent).to.equal("Age");
    expect(inputs(el).map((i) => i.getAttribute("aria-label"))).to.deep.equal([
      "Age, minimum",
      "Age, maximum",
    ]);
  });

  it("uses accessible-label with no visible label", async () => {
    const el = await fixture<LoomiSlider>(
      html`<loomi-slider accessible-label="Volume"></loomi-slider>`,
    );
    expect(el.shadowRoot!.querySelector('[part="label"]')).to.equal(null);
    expect(inputs(el)[0].getAttribute("aria-label")).to.equal("Volume");
  });

  it("formats values with prefix, suffix and max-label", async () => {
    const el = await fixture<LoomiSlider>(html`<loomi-slider
      range min="18" max="75" selected="25" selected-end="75" value-suffix=" yrs" max-label="75+"
    ></loomi-slider>`);
    const tips = Array.from(el.shadowRoot!.querySelectorAll(".loomi-value-tooltip")).map((t) =>
      t.textContent!.trim(),
    );
    expect(tips).to.deep.equal(["25 yrs", "75+"]);
    expect(inputs(el)[1].getAttribute("aria-valuetext")).to.equal("75+");
    expect(el.value).to.equal("25 - 75");
  });
});
