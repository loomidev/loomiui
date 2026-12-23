import { html, fixture, expect } from "@open-wc/testing";
import "../dist/loomi-input.js";

type Input = HTMLElement & { updateComplete: Promise<unknown>; autocomplete: string };

describe("loomi-input autocomplete", () => {
  it("passes autocomplete to the inner input", async () => {
    const el = (await fixture(html`<loomi-input autocomplete="off"></loomi-input>`)) as Input;
    const inner = el.shadowRoot!.querySelector("input")!;
    expect(inner.getAttribute("autocomplete")).to.equal("off");
    el.autocomplete = "email";
    await el.updateComplete;
    expect(inner.getAttribute("autocomplete")).to.equal("email");
  });

  it("leaves autocomplete unset by default", async () => {
    const el = (await fixture(html`<loomi-input></loomi-input>`)) as Input;
    expect(el.shadowRoot!.querySelector("input")!.hasAttribute("autocomplete")).to.be.false;
  });
});
