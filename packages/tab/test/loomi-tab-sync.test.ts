import { html, fixture, expect } from "@open-wc/testing";
import "../dist/index.js";
import type { LoomiTabs } from "../dist/index.js";

const heads = (el: LoomiTabs) =>
  Array.from(el.shadowRoot!.querySelectorAll<HTMLElement>(".loomi-head"));

describe("loomi-tabs follows attribute changes after first render", () => {
  it("moves the active heading when a framework patches `active`", async () => {
    const el = await fixture<LoomiTabs>(html`<loomi-tabs>
      <loomi-tab label="One" active>1</loomi-tab>
      <loomi-tab label="Two">2</loomi-tab>
    </loomi-tabs>`);
    const [one, two] = Array.from(el.querySelectorAll("loomi-tab"));
    two.setAttribute("active", "");
    await two.updateComplete;
    await el.updateComplete;
    expect(one.active).to.equal(false);
    expect(heads(el).map((h) => h.getAttribute("aria-selected"))).to.deep.equal(["false", "true"]);
  });

  it("re-renders headings when a tab's label changes", async () => {
    const el = await fixture<LoomiTabs>(
      html`<loomi-tabs><loomi-tab label="Old">x</loomi-tab></loomi-tabs>`,
    );
    el.querySelector("loomi-tab")!.label = "New";
    await el.querySelector("loomi-tab")!.updateComplete;
    await el.updateComplete;
    expect(heads(el)[0].textContent).to.contain("New");
  });
});
