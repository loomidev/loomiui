import { html, fixture, expect, waitUntil } from "@open-wc/testing";
import "../dist/loomi-select.js";
import type { LoomiSelect } from "../dist/index.js";

const REGIONS = [
  "Upper West",
  "Upper East",
  "North East",
  "Savannah",
  "Northern",
  "Oti",
  "Bono",
  "Bono East",
].map((label) => ({ label, value: label }));
const ALL = REGIONS.map((region) => region.value);

const width = (el: Element) => el.getBoundingClientRect().width;
const part = (el: LoomiSelect, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector)!;

describe("loomi-select: width with multiple selections", () => {
  for (const [layout, style] of [
    ["grid", "display: grid; grid-template-columns: 1fr 1fr; width: 500px"],
    ["flex", "display: flex; width: 500px"],
    ["shrink-to-fit", "display: inline-block"],
  ]) {
    it(`keeps its width in a ${layout} container as items are selected`, async () => {
      const box = await fixture<HTMLElement>(html`<div style=${style}>
        <loomi-select multiple label="Operational regions" .data=${REGIONS}></loomi-select>
        <span></span>
      </div>`);
      const el = box.querySelector<LoomiSelect>("loomi-select")!;
      await el.updateComplete;
      const before = width(el);
      expect(before).to.be.greaterThan(100);
      el.values = ALL;
      await el.updateComplete;
      expect(width(el)).to.be.closeTo(before, 1);
    });
  }

  it("shows how many are selected only while the names don't fit", async () => {
    const box = await fixture<HTMLElement>(html`<div style="width: 260px">
      <loomi-select multiple label="Regions" .data=${REGIONS} .values=${ALL}></loomi-select>
    </div>`);
    const el = box.querySelector<LoomiSelect>("loomi-select")!;
    el.values = ALL;
    await el.updateComplete;
    const count = part(el, ".loomi-count");
    await waitUntil(() => !count.hidden, "the count should show");
    expect(count.textContent!.trim()).to.equal("8");
    // Inside the trigger, clear of the chevron, and the names are cut before it.
    const countBox = count.getBoundingClientRect();
    expect(countBox.right).to.be.at.most(part(el, ".loomi-chevron").getBoundingClientRect().left);
    expect(part(el, ".loomi-value").getBoundingClientRect().right).to.be.at.most(countBox.left);
    // The full list is still there to be read out.
    expect(part(el, ".loomi-value").textContent).to.equal(ALL.join(", "));

    box.style.width = "900px";
    await waitUntil(() => count.hidden, "the count should go once everything fits");
    box.style.width = "260px";
    await waitUntil(() => !count.hidden, "the count should come back");
    el.values = ["Oti"];
    await el.updateComplete;
    expect(count.hidden).to.equal(true);
  });
});
