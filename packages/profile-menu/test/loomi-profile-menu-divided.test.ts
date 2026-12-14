import { html, fixture, expect } from "@open-wc/testing";
import "../dist/index.js";

const line = (el: Element): string =>
  getComputedStyle(el.querySelector("loomi-dropmenu-item")!).borderBottomWidth;

describe("loomi-profile-menu: divided", () => {
  it("draws no lines by default", async () => {
    const el = await fixture(html`<loomi-profile-menu name="A">
      <loomi-dropmenu-item>One</loomi-dropmenu-item><loomi-dropmenu-item>Two</loomi-dropmenu-item>
    </loomi-profile-menu>`);
    expect(line(el)).to.equal("0px");
  });

  it('draws no lines with divided="false"', async () => {
    const el = await fixture(html`<loomi-profile-menu name="A" divided="false">
      <loomi-dropmenu-item>One</loomi-dropmenu-item><loomi-dropmenu-item>Two</loomi-dropmenu-item>
    </loomi-profile-menu>`);
    expect(line(el)).to.equal("0px");
  });

  it("draws lines with divided", async () => {
    const el = await fixture(html`<loomi-profile-menu name="A" divided>
      <loomi-dropmenu-item>One</loomi-dropmenu-item><loomi-dropmenu-item>Two</loomi-dropmenu-item>
    </loomi-profile-menu>`);
    expect(line(el)).to.equal("1px");
  });
});
