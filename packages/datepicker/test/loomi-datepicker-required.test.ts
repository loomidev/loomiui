import { fixture, expect } from "@open-wc/testing";
import "../dist/loomi-datepicker.js";

type Picker = HTMLElement & {
  updateComplete: Promise<unknown>;
  value: string;
  invalid: boolean;
  validate: () => boolean;
};

describe("loomi-datepicker required", () => {
  it("blocks the form while empty, and not once a date is set", async () => {
    const form = (await fixture(
      `<form><loomi-datepicker name="d" required></loomi-datepicker></form>`,
    )) as HTMLFormElement;
    const el = form.firstElementChild as Picker;
    await el.updateComplete;
    expect(form.checkValidity()).to.be.false;
    expect(el.invalid).to.be.false;
    el.value = "2026-12-24";
    await el.updateComplete;
    expect(form.checkValidity()).to.be.true;
  });

  it("shows the invalid state after validate()", async () => {
    const el = (await fixture(`<loomi-datepicker required></loomi-datepicker>`)) as Picker;
    await el.updateComplete;
    expect(el.validate()).to.be.false;
    await el.updateComplete;
    expect(el.hasAttribute("invalid")).to.be.true;
  });

  it("doesn't block a form when not required", async () => {
    const form = (await fixture(
      `<form><loomi-datepicker name="d"></loomi-datepicker></form>`,
    )) as HTMLFormElement;
    await (form.firstElementChild as Picker).updateComplete;
    expect(form.checkValidity()).to.be.true;
  });
});
