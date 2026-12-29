import { html, fixture, expect } from "@open-wc/testing";
import "../dist/index.js";

const notchWidth = (el: Element) =>
  (el.shadowRoot!.querySelector(".loomi-field") as HTMLElement).style.getPropertyValue(
    "--_loomi-notch-w",
  );

describe("loomi-input border gap", () => {
  it("cuts a gap in the border for a floated label, and none when the label is inside", async () => {
    const el = await fixture(html`<div style="background:#eef2ff;padding:20px">
      <style>loomi-input, loomi-input * { transition: none !important; }</style>
      <loomi-input label="Wi-Fi name" value="Home-5G"></loomi-input>
      <loomi-input label="Empty"></loomi-input>
    </div>`);
    const [filled, empty] = [...el.querySelectorAll("loomi-input")] as (HTMLElement & {
      updateComplete: Promise<unknown>;
    })[];
    await Promise.all([filled.updateComplete, empty.updateComplete]);
    await new Promise((r) => setTimeout(r, 50));
    expect(parseFloat(notchWidth(filled))).to.be.greaterThan(20);
    expect(notchWidth(empty)).to.equal("");
    const label = filled.shadowRoot!.querySelector(".loomi-label")!;
    expect(getComputedStyle(label).backgroundColor).to.equal("rgba(0, 0, 0, 0)");
  });
});
