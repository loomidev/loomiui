import { html, fixture, expect } from "@open-wc/testing";
import "../dist/loomi-input.js";
import "../../password/dist/loomi-password.js";

const iconSize = (el: Element): number =>
  el.shadowRoot!.querySelector(".loomi-iconbtn .loomi-icon")!.getBoundingClientRect().width;

describe("loomi-input icon buttons", () => {
  it("sizes the clear button with the field's text", async () => {
    const wrap = await fixture(html`<div>
      <loomi-input clearable value="x" size="small"></loomi-input>
      <loomi-input clearable value="x" size="big"></loomi-input>
    </div>`);
    const [small, big] = [...wrap.querySelectorAll("loomi-input")];
    await (big as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    const bigText = parseFloat(getComputedStyle(big.shadowRoot!.querySelector("input")!).fontSize);
    expect(iconSize(big)).to.be.closeTo(bigText * 1.15, 0.5);
    expect(iconSize(big)).to.be.greaterThan(iconSize(small));
  });

  it("sizes the password reveal button with the field's text", async () => {
    const el = await fixture(html`<loomi-password value="x" size="big"></loomi-password>`);
    await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    const text = parseFloat(getComputedStyle(el.shadowRoot!.querySelector("input")!).fontSize);
    expect(iconSize(el)).to.be.closeTo(text * 1.15, 0.5);
  });
});
