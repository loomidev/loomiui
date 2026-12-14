import { html, fixture, expect } from "@open-wc/testing";
import "../dist/index.js";

const line = (el: Element): string =>
  getComputedStyle(el.querySelector("loomi-dropmenu-item")!).borderBottomWidth;

describe("loomi-dropmenu: divided", () => {
  it("draws no lines by default", async () => {
    const el = await fixture(html`<loomi-dropmenu label="Menu">
      <loomi-dropmenu-item>One</loomi-dropmenu-item><loomi-dropmenu-item>Two</loomi-dropmenu-item>
    </loomi-dropmenu>`);
    expect(line(el)).to.equal("0px");
  });

  it('draws no lines with divided="false"', async () => {
    const el = await fixture(html`<loomi-dropmenu label="Menu" divided="false">
      <loomi-dropmenu-item>One</loomi-dropmenu-item><loomi-dropmenu-item>Two</loomi-dropmenu-item>
    </loomi-dropmenu>`);
    expect(line(el)).to.equal("0px");
  });

  it("draws lines with divided", async () => {
    const el = await fixture(html`<loomi-dropmenu label="Menu" divided>
      <loomi-dropmenu-item>One</loomi-dropmenu-item><loomi-dropmenu-item>Two</loomi-dropmenu-item>
    </loomi-dropmenu>`);
    expect(line(el)).to.equal("1px");
  });
});

describe("loomi-dropmenu-item: radio", () => {
  it('leaves a radio="false" item alone when a radio item is chosen', async () => {
    const el = await fixture(html`<loomi-dropmenu label="Menu">
      <loomi-dropmenu-item checkbox checked radio="false">Wrap</loomi-dropmenu-item>
      <loomi-dropmenu-item radio checked>Left</loomi-dropmenu-item>
      <loomi-dropmenu-item radio>Right</loomi-dropmenu-item>
    </loomi-dropmenu>`);
    const [wrap, left, right] = [...el.querySelectorAll("loomi-dropmenu-item")];
    right.shadowRoot!.querySelector<HTMLElement>("[role]")!.click();
    await right.updateComplete;
    expect([wrap.checked, left.checked, right.checked]).to.deep.equal([true, false, true]);
  });
});
