import { html, fixture, expect } from "@open-wc/testing";
import { sendKeys } from "@web/test-runner-commands";
import "../dist/index.js";

type Phone = HTMLElement & {
  value: string;
  formValue: string | null;
  updateComplete: Promise<unknown>;
  open?: boolean;
};
const input = (el: Phone) => el.shadowRoot!.querySelector(".loomi-phone-input") as HTMLInputElement;

describe("loomi-countries phone keys", () => {
  it("keeps Space in the number instead of opening the picker", async () => {
    const el = await fixture<Phone>(
      html`<loomi-countries mode="phone" selection="GH"></loomi-countries>`,
    );
    input(el).focus();
    await sendKeys({ type: "024 412 3456" });
    await el.updateComplete;
    expect(el.shadowRoot!.activeElement).to.equal(input(el));
    expect(el.formValue).to.equal("+233244123456");
    expect(input(el).value).to.equal("24 412 3456");
  });

  it("submits the form on Enter in the number", async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form action="javascript:void 0">
        <loomi-countries mode="phone" selection="GH" name="phone"></loomi-countries>
        <input name="other" />
      </form>
    `);
    form.append(Object.assign(document.createElement("button"), { type: "submit" }));
    let submitted: string | null = null;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submitted = String(new FormData(form).get("phone"));
    });
    const el = form.querySelector("loomi-countries") as Phone;
    await el.updateComplete;
    input(el).focus();
    await sendKeys({ type: "0244123456" });
    await sendKeys({ press: "Enter" });
    expect(submitted).to.equal("+233244123456");
  });

  it("formats a typed international number once the country is known", async () => {
    const el = await fixture<Phone>(
      html`<loomi-countries mode="phone" selection="GH"></loomi-countries>`,
    );
    input(el).focus();
    await sendKeys({ type: "+447700900123" });
    await el.updateComplete;
    expect(el.formValue).to.equal("+447700900123");
    expect(input(el).value).to.not.include("+44");
  });

  it("handles a pasted 00 number", async () => {
    const el = await fixture<Phone>(
      html`<loomi-countries mode="phone" selection="GH"></loomi-countries>`,
    );
    const field = input(el);
    field.value = "00447700900123";
    field.dispatchEvent(
      new InputEvent("input", { inputType: "insertFromPaste", bubbles: true, composed: true }),
    );
    await el.updateComplete;
    expect(el.formValue).to.equal("+447700900123");
    expect(field.value.startsWith("00")).to.be.false;
  });
});
