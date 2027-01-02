import { html, fixture, expect } from "@open-wc/testing";
import { sendKeys } from "@web/test-runner-commands";
import "../dist/index.js";

type Phone = HTMLElement & {
  value: string;
  selection: string;
  formValue: string | null;
  updateComplete: Promise<unknown>;
};

describe("loomi-countries long numbers", () => {
  for (const [given, country] of [
    ["+2348031234567", "NG"],
    ["+4915112345678", "DE"],
    ["+971501234567", "AE"],
  ] as const) {
    it(`keeps every digit of ${given} (${country})`, async () => {
      const el = await fixture<Phone>(
        html`<loomi-countries mode="phone" .value=${given}></loomi-countries>`,
      );
      await el.updateComplete;
      expect(el.selection).to.equal(country);
      expect(el.formValue).to.equal(given);
    });
  }

  it("keeps typed digits beyond the format", async () => {
    const el = await fixture<Phone>(
      html`<loomi-countries mode="phone" selection="NG"></loomi-countries>`,
    );
    const input = el.shadowRoot!.querySelector(".loomi-phone-input") as HTMLInputElement;
    input.focus();
    await sendKeys({ type: "08031234567" });
    await el.updateComplete;
    expect(el.formValue).to.equal("+2348031234567");
  });

  it("stops at 15 digits with the country code", async () => {
    const el = await fixture<Phone>(
      html`<loomi-countries mode="phone" .value=${"+23380312345678901234"}></loomi-countries>`,
    );
    await el.updateComplete;
    expect(el.formValue!.replace(/\D/g, "")).to.have.length(15);
  });

  it("applies mask only to the country it was set with", async () => {
    const el = await fixture<Phone>(
      html`<loomi-countries mode="phone" selection="GH" mask="99 999 9999" value="244123456"></loomi-countries>`,
    );
    await el.updateComplete;
    expect(el.value).to.equal("24 412 3456");
    el.value = "+447700900123";
    await el.updateComplete;
    expect(el.selection).to.equal("GB");
    expect(el.formValue).to.equal("+447700900123");
    expect(el.value).to.not.equal("77 009 0012");
  });
});
