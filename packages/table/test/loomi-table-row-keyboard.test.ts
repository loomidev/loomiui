import { html, fixture, expect, oneEvent } from "@open-wc/testing";
import { sendKeys } from "@web/test-runner-commands";
import "../dist/index.js";
import type { LoomiTable } from "../dist/index.js";

const data = [
  { id: 1, name: "Ama" },
  { id: 2, name: "Kofi" },
];
const rows = (el: LoomiTable) => [
  ...el.shadowRoot!.querySelectorAll<HTMLTableRowElement>("tbody tr"),
];

describe("loomi-table keyboard rows", () => {
  it("leaves rows out of the tab order by default", async () => {
    const el = await fixture<LoomiTable>(html`<loomi-table .data=${data}></loomi-table>`);
    expect(rows(el)[0].hasAttribute("tabindex")).to.equal(false);
  });

  it("makes clickable rows focusable and fires loomi-row-click on Enter and Space", async () => {
    const el = await fixture<LoomiTable>(html`<loomi-table clickable .data=${data}></loomi-table>`);
    const [first, second] = rows(el);
    expect(first.getAttribute("tabindex")).to.equal("0");
    first.focus();
    let event = oneEvent(el, "loomi-row-click");
    await sendKeys({ press: "Enter" });
    expect((await event).detail.row.name).to.equal("Ama");
    second.focus();
    event = oneEvent(el, "loomi-row-click");
    await sendKeys({ press: " " });
    expect((await event).detail.row.name).to.equal("Kofi");
  });

  it("links each row with rowHref, and lets the page route instead", async () => {
    const el = await fixture<LoomiTable>(
      html`<loomi-table .data=${data} .rowHref=${(r: { id: number }) => `#farmer-${r.id}`}></loomi-table>`,
    );
    const [first] = rows(el);
    expect(first.getAttribute("tabindex")).to.equal("0");
    const link = first.querySelector<HTMLAnchorElement>("a.loomi-row-link")!;
    expect(link.getAttribute("href")).to.equal("#farmer-1");
    expect(link.textContent).to.equal("1");
    expect(link.tabIndex).to.equal(-1);

    const before = location.hash;
    el.addEventListener("loomi-row-click", (e) => e.preventDefault(), { once: true });
    first.focus();
    const event = oneEvent(el, "loomi-row-click");
    await sendKeys({ press: "Enter" });
    expect((await event).detail.href).to.equal("#farmer-1");
    expect(location.hash).to.equal(before);

    first.click();
    expect(location.hash).to.equal("#farmer-1");
    history.replaceState(null, "", location.pathname + location.search);
  });
});
