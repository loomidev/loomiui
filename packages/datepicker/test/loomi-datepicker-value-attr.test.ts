import { html, fixture, expect } from "@open-wc/testing";
import "../dist/loomi-datepicker.js";
import type { LoomiDatepicker } from "../dist/index.js";

describe("loomi-datepicker value attribute", () => {
  it("sets the initial date from `value`, like <input value>", async () => {
    const el = await fixture<LoomiDatepicker>(
      html`<loomi-datepicker value="2027-01-18"></loomi-datepicker>`,
    );
    expect(el.value).to.equal("2027-01-18");
  });

  it("still accepts the deprecated selected-value", async () => {
    const el = await fixture<LoomiDatepicker>(
      html`<loomi-datepicker selected-value="2027-01-18"></loomi-datepicker>`,
    );
    expect(el.value).to.equal("2027-01-18");
  });

  it("form reset returns to the `value` attribute", async () => {
    const form = await fixture<HTMLFormElement>(
      html`<form><loomi-datepicker name="d" value="2027-01-18"></loomi-datepicker></form>`,
    );
    const el = form.querySelector<LoomiDatepicker>("loomi-datepicker")!;
    el.value = "2027-02-01";
    form.reset();
    await el.updateComplete;
    expect(el.value).to.equal("2027-01-18");
  });
});
