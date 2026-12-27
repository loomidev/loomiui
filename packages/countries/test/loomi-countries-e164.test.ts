import { html, fixture, expect } from "@open-wc/testing";
import { sendKeys } from "@web/test-runner-commands";
import "../dist/index.js";

type Phone = HTMLElement & {
  value: string;
  selection: string;
  formValue: unknown;
  updateComplete: Promise<unknown>;
};

describe("loomi-countries phone numbers", () => {
  it("submits E.164 without the trunk 0 or formatting", async () => {
    const form = await fixture<HTMLFormElement>(
      html`<form><loomi-countries mode="phone" name="phone" selection="GH"></loomi-countries></form>`,
    );
    const el = form.querySelector("loomi-countries") as Phone;
    await el.updateComplete;
    el.value = "024 412 3456";
    await el.updateComplete;
    expect(new FormData(form).get("phone")).to.equal("+233244123456");
    expect(el.formValue).to.equal("+233244123456");
  });

  it("keeps Italy's leading 0", async () => {
    const el = await fixture<Phone>(
      html`<loomi-countries mode="phone" name="phone" selection="IT" value="06 1234567"></loomi-countries>`,
    );
    await el.updateComplete;
    expect(el.formValue).to.equal("+39061234567");
  });

  it("picks the country from a pasted international number", async () => {
    const el = await fixture<Phone>(
      html`<loomi-countries mode="phone" name="phone" selection="US"></loomi-countries>`,
    );
    await el.updateComplete;
    const input = el.shadowRoot!.querySelector(".loomi-phone-input") as HTMLInputElement;
    input.value = "+233 24 412 3456";
    input.dispatchEvent(
      new InputEvent("input", { bubbles: true, composed: true, inputType: "insertFromPaste" }),
    );
    await el.updateComplete;
    expect(el.selection).to.equal("GH");
    expect(el.formValue).to.equal("+233244123456");
  });

  it("picks the country from a typed international number when the field changes", async () => {
    const el = await fixture<Phone>(
      html`<loomi-countries mode="phone" name="phone" selection="US"></loomi-countries>`,
    );
    await el.updateComplete;
    const input = el.shadowRoot!.querySelector(".loomi-phone-input") as HTMLInputElement;
    input.focus();
    await sendKeys({ type: "+233244123456" });
    expect(input.value).to.equal("+233244123456");
    await sendKeys({ press: "Tab" });
    await el.updateComplete;
    expect(el.selection).to.equal("GH");
    expect(el.formValue).to.equal("+233244123456");
  });

  it("accepts an E.164 value set from script", async () => {
    const el = await fixture<Phone>(
      html`<loomi-countries mode="phone" name="phone"></loomi-countries>`,
    );
    await el.updateComplete;
    el.value = "+447700900123";
    await el.updateComplete;
    expect(el.selection).to.equal("GB");
    expect(el.formValue).to.equal("+447700900123");
  });
});
