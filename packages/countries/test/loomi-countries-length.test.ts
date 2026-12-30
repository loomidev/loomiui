import { html, fixture, expect } from "@open-wc/testing";
import "../dist/index.js";

type Phone = HTMLElement & {
  value: string;
  updateComplete: Promise<unknown>;
  checkValidity(): boolean;
  validationMessage?: string;
};

describe("loomi-countries validate-length", () => {
  it("blocks a number shorter than the country's format", async () => {
    const el = await fixture<Phone>(
      html`<loomi-countries mode="phone" selection="GH" validate-length value="024412"></loomi-countries>`,
    );
    await el.updateComplete;
    expect(el.checkValidity()).to.be.false;
  });

  it("accepts a full number", async () => {
    const el = await fixture<Phone>(
      html`<loomi-countries mode="phone" selection="GH" validate-length value="0244123456"></loomi-countries>`,
    );
    await el.updateComplete;
    expect(el.checkValidity()).to.be.true;
  });

  it("does nothing without the attribute", async () => {
    const el = await fixture<Phone>(
      html`<loomi-countries mode="phone" selection="GH" value="024412"></loomi-countries>`,
    );
    await el.updateComplete;
    expect(el.checkValidity()).to.be.true;
  });

  it("leaves an empty field to required", async () => {
    const el = await fixture<Phone>(
      html`<loomi-countries mode="phone" selection="GH" validate-length></loomi-countries>`,
    );
    await el.updateComplete;
    expect(el.checkValidity()).to.be.true;
  });
});
