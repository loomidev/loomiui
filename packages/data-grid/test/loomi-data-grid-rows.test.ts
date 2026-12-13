import { html, fixture, expect, oneEvent, waitUntil } from "@open-wc/testing";
import "../dist/loomi-data-grid.js";
import type { LoomiDataGrid } from "../dist/index.js";

type Row = { id: string; name: string };
const rows: Row[] = Array.from({ length: 60 }, (_, i) => ({
  id: String(i + 1),
  name: `Row ${i + 1}`,
}));
const columns = [{ key: "name" as const, label: "Name" }];

async function grid(
  attrs: Partial<LoomiDataGrid<Row>> = {},
  markup = html`<loomi-data-grid></loomi-data-grid>`,
) {
  const el = await fixture<LoomiDataGrid<Row>>(markup);
  Object.assign(el, { columns, data: rows, ...attrs });
  await el.updateComplete;
  return el;
}

describe("loomi-data-grid footer", () => {
  it("shows the page-size it paginates by, even when it isn't the first option", async () => {
    const el = await grid({}, html`<loomi-data-grid page-size="25"></loomi-data-grid>`);
    const select = el.shadowRoot!.querySelector("select")!;
    expect(select.value).to.equal("25");
  });

  it("takes page-size-options and always includes the current page-size", async () => {
    const el = await grid(
      {},
      html`<loomi-data-grid page-size="15" page-size-options="20,40"></loomi-data-grid>`,
    );
    const options = Array.from(el.shadowRoot!.querySelectorAll("option")).map((o) => o.value);
    expect(options).to.deep.equal(["15", "20", "40"]);
  });

  it("renders the footer text through translations", async () => {
    const el = await grid();
    const footer = el.shadowRoot!.querySelector(".footer")!.textContent!.replace(/\s+/g, " ");
    expect(footer).to.contain("60 rows");
    expect(footer).to.contain("Page 1 of 6");
    expect(footer).to.contain("Previous");
  });
});

describe("loomi-data-grid rows", () => {
  it("fires a cancelable loomi-row-action with source pointer on click", async () => {
    const el = await grid();
    const cell = el.shadowRoot!.querySelector<HTMLElement>("tbody td")!;
    setTimeout(() => cell.click());
    const event = (await oneEvent(el, "loomi-row-action")) as CustomEvent;
    expect(event.detail.source).to.equal("pointer");
    expect(event.detail.rowKey).to.equal("1");
    expect(event.cancelable).to.equal(true);
  });

  it("fires source keyboard on Enter", async () => {
    const el = await grid();
    const cell = el.shadowRoot!.querySelector<HTMLElement>("tbody td")!;
    cell.focus();
    setTimeout(() =>
      cell.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true, composed: true }),
      ),
    );
    const event = (await oneEvent(el, "loomi-row-action")) as CustomEvent;
    expect(event.detail.source).to.equal("keyboard");
  });

  it("rowHref renders a real anchor and passes href in the event; preventDefault stops navigation", async () => {
    const el = await grid({ rowHref: (row: Row) => `#row-${row.id}` });
    const link = el.shadowRoot!.querySelector<HTMLAnchorElement>("a.row-link")!;
    expect(link.getAttribute("href")).to.equal("#row-1");
    expect(link.getAttribute("part")).to.equal("row-link");

    const before = location.hash;
    const seen: CustomEvent[] = [];
    el.addEventListener("loomi-row-action", (e) => {
      seen.push(e as CustomEvent);
      e.preventDefault();
    });
    el.shadowRoot!.querySelector<HTMLElement>("tbody td")!.dispatchEvent(
      new MouseEvent("click", { bubbles: true, composed: true }),
    );
    // Clicking the padding of the cell, not the link: one event, navigation cancelled.
    expect(seen).to.have.lengthOf(1);
    expect(seen[0].detail.href).to.equal("#row-1");
    expect(location.hash).to.equal(before);
  });

  it("follows rowHref on a row click when not cancelled, reporting the action once", async () => {
    const el = await grid({ rowHref: (row: Row) => `#grid-row-${row.id}` });
    let count = 0;
    el.addEventListener("loomi-row-action", () => count++);
    el.shadowRoot!.querySelector<HTMLElement>("tbody td")!.dispatchEvent(
      new MouseEvent("click", { bubbles: true, composed: true }),
    );
    expect(count).to.equal(1);
    // Firefox follows a scripted link click a moment later, not during the click.
    await waitUntil(() => location.hash === "#grid-row-1", "the row link was followed");
    expect(count).to.equal(1);
    history.replaceState(null, "", location.pathname + location.search);
  });

  it("exposes row and cell parts", async () => {
    const el = await grid();
    expect(el.shadowRoot!.querySelector("tbody tr")!.getAttribute("part")).to.equal("row");
    expect(el.shadowRoot!.querySelector("tbody td")!.getAttribute("part")).to.equal("cell");
  });
});
