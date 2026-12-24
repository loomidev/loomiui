import { html, fixture, expect } from "@open-wc/testing";
import "../dist/index.js";
import type { LoomiTable } from "../dist/index.js";

describe("loomi-table sorting", () => {
  it("keeps the checked row after sorting rows that have no id", async () => {
    const el = await fixture<LoomiTable>(
      html`<loomi-table checkable sortable .data=${[{ name: "b" }, { name: "a" }]}></loomi-table>`,
    );
    await el.updateComplete;
    const th = el.shadowRoot!.querySelector<HTMLElement>("thead th.sortable")!;
    th.click();
    await el.updateComplete;
    const firstRow = el.shadowRoot!.querySelector("tbody tr")!;
    const box = firstRow.querySelector("loomi-checkbox") as HTMLElement & { checked: boolean };
    box.checked = true;
    box.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    await el.updateComplete;
    expect(firstRow.textContent).to.include("a");
    expect(el.selectedRows.map((r) => r.name)).to.deep.equal(["a"]);
  });

  it("sorts from the keyboard and reports aria-sort", async () => {
    const el = await fixture<LoomiTable>(
      html`<loomi-table sortable .data=${[{ name: "b" }, { name: "a" }]}></loomi-table>`,
    );
    await el.updateComplete;
    const th = el.shadowRoot!.querySelector<HTMLElement>("thead th.sortable")!;
    expect(th.tabIndex).to.equal(0);
    expect(th.getAttribute("aria-sort")).to.equal("none");
    th.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await el.updateComplete;
    expect(th.getAttribute("aria-sort")).to.equal("ascending");
    expect(el.shadowRoot!.querySelector("tbody tr")!.textContent).to.include("a");
  });
});
