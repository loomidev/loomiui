import { html, fixture, expect } from "@open-wc/testing";
import type { LitElement } from "lit";
import "../dist/index.js";

/** Items are only rendered while the menu is open. */
const line = async (el: Element): Promise<string> => {
  el.querySelector('[slot="target"]')!.dispatchEvent(
    new MouseEvent("contextmenu", { bubbles: true, composed: true, cancelable: true }),
  );
  await (el as LitElement).updateComplete;
  return getComputedStyle(el.querySelector("loomi-context-menu-item")!).borderBottomWidth;
};

describe("loomi-context-menu: divided", () => {
  it("draws no lines by default", async () => {
    const el = await fixture(html`<loomi-context-menu>
      <div slot="target">File</div><loomi-context-menu-item>One</loomi-context-menu-item><loomi-context-menu-item>Two</loomi-context-menu-item>
    </loomi-context-menu>`);
    expect(await line(el)).to.equal("0px");
  });

  it('draws no lines with divided="false"', async () => {
    const el = await fixture(html`<loomi-context-menu divided="false">
      <div slot="target">File</div><loomi-context-menu-item>One</loomi-context-menu-item><loomi-context-menu-item>Two</loomi-context-menu-item>
    </loomi-context-menu>`);
    expect(await line(el)).to.equal("0px");
  });

  it("draws lines with divided", async () => {
    const el = await fixture(html`<loomi-context-menu divided>
      <div slot="target">File</div><loomi-context-menu-item>One</loomi-context-menu-item><loomi-context-menu-item>Two</loomi-context-menu-item>
    </loomi-context-menu>`);
    expect(await line(el)).to.equal("1px");
  });
});
