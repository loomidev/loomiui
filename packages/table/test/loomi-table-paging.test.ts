import { html, fixture, expect } from "@open-wc/testing";
import "../dist/loomi-table.js";
import type { LoomiTable } from "../dist/index.js";

const rows = (count: number) =>
  Array.from({ length: count }, (_, i) => ({ id: i + 1, name: `Row ${i + 1}` }));

async function table(attrs: Partial<LoomiTable> = {}) {
  const el = await fixture<LoomiTable>(html`<loomi-table paginated page-size="5"></loomi-table>`);
  Object.assign(el, { data: rows(12), ...attrs });
  await el.updateComplete;
  return el;
}
const shown = (el: LoomiTable) => el.shadowRoot!.querySelectorAll("tbody tr");
const first = (el: LoomiTable) => shown(el)[0].textContent!;
const pager = (el: LoomiTable) => el.shadowRoot!.querySelector("loomi-pagination");
const picker = (el: LoomiTable) =>
  el.shadowRoot!.querySelector<HTMLSelectElement>('[part="page-size"] select');

async function next(el: LoomiTable) {
  const buttons = pager(el)!.shadowRoot!.querySelectorAll("button");
  buttons[buttons.length - 1].click();
  await el.updateComplete;
  await pager(el)?.updateComplete;
}

describe("loomi-table paging", () => {
  it("moves to the last page with rows when the data shrinks", async () => {
    const el = await table();
    await next(el);
    await next(el);
    expect(first(el)).to.contain("Row 11");
    el.data = rows(7);
    await el.updateComplete;
    expect(first(el)).to.contain("Row 6");
    expect(pager(el)!.page).to.equal(2);
    el.data = rows(3);
    await el.updateComplete;
    expect(first(el)).to.contain("Row 1");
  });

  it("keeps default-page until the data arrives", async () => {
    const el = await fixture<LoomiTable>(
      html`<loomi-table paginated page-size="5" default-page="2"></loomi-table>`,
    );
    el.data = rows(12);
    await el.updateComplete;
    expect(first(el)).to.contain("Row 6");
  });

  it("has no rows-per-page picker by default", async () => {
    expect(picker(await table())).to.equal(null);
  });

  it("offers the sizes from page-size-options with the current one", async () => {
    const el = await fixture<LoomiTable>(
      html`<loomi-table paginated page-size="5" page-size-options="10, 25"></loomi-table>`,
    );
    el.data = rows(12);
    await el.updateComplete;
    expect([...picker(el)!.options].map((o) => o.value)).to.deep.equal(["5", "10", "25"]);
    expect(picker(el)!.value).to.equal("5");
    await expect(el).to.be.accessible();
  });

  it("goes to the page you set, without an event", async () => {
    const el = await table();
    const events: unknown[] = [];
    el.addEventListener("loomi-page-change", (e) => events.push(e));
    el.page = 3;
    await el.updateComplete;
    expect(first(el)).to.contain("Row 11");
    Object.assign(el, { data: rows(20), page: 1 });
    await el.updateComplete;
    expect(first(el)).to.contain("Row 1");
    expect(pager(el)!.page).to.equal(1);
    expect(events).to.have.lengthOf(0);
  });

  it("keeps page in step with the controls and the rows", async () => {
    const el = await table();
    await next(el);
    expect(el.page).to.equal(2);
    el.page = 99;
    await el.updateComplete;
    expect(el.page).to.equal(3);
    for (const bad of [0, -2, NaN]) {
      el.page = bad;
      await el.updateComplete;
      expect(el.page).to.equal(1);
    }
  });

  it("starts on the page attribute, over default-page", async () => {
    const el = await fixture<LoomiTable>(
      html`<loomi-table paginated page-size="5" page="3" default-page="2"></loomi-table>`,
    );
    el.data = rows(12);
    await el.updateComplete;
    expect(first(el)).to.contain("Row 11");
  });

  it("changes the rows per page, goes back to page 1 and stays available", async () => {
    const el = await table({ pageSizeOptions: [5, 25] });
    await next(el);
    const events: unknown[] = [];
    el.addEventListener("loomi-page-change", (e) => events.push((e as CustomEvent).detail));
    picker(el)!.value = "25";
    picker(el)!.dispatchEvent(new Event("change"));
    await el.updateComplete;
    expect(shown(el)).to.have.lengthOf(12);
    expect(events).to.deep.equal([{ page: 1, pageSize: 25 }]);
    expect(picker(el), "can go back to fewer rows").to.exist;
  });

  it("sends one loomi-page-change per page click", async () => {
    const el = await table();
    const events: unknown[] = [];
    el.addEventListener("loomi-page-change", (e) => events.push((e as CustomEvent).detail));
    await next(el);
    expect(events).to.deep.equal([{ page: 2, pageSize: 5 }]);
  });
});
