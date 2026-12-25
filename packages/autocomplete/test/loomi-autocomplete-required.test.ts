import { fixture, expect } from "@open-wc/testing";
import "../dist/loomi-autocomplete.js";

type Ac = HTMLElement & { updateComplete: Promise<unknown>; value: string };

describe("loomi-autocomplete required", () => {
  it("blocks the form while empty, and not once it has a value", async () => {
    const form = (await fixture(
      `<form><loomi-autocomplete name="a" required></loomi-autocomplete></form>`,
    )) as HTMLFormElement;
    const el = form.firstElementChild as Ac;
    await el.updateComplete;
    expect(form.checkValidity()).to.be.false;
    el.value = "Accra";
    await el.updateComplete;
    expect(form.checkValidity()).to.be.true;
  });
});
