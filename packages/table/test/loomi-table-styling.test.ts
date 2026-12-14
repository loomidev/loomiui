import { html, fixture, expect } from "@open-wc/testing";
import "../dist/loomi-table.js";
import type { LoomiTable } from "../dist/index.js";

describe("loomi-table: styling hand-written rows", () => {
  it("keeps authored part attributes, so ::part() styles reach them", async () => {
    const style = document.createElement("style");
    style.textContent = "loomi-table::part(status) { color: rgb(10, 20, 30); }";
    document.head.append(style);
    try {
      const el = await fixture<LoomiTable>(html`<loomi-table>
        <template slot="header"><th>Order</th><th>Status</th></template>
        <template slot="body"><tr><td>#1</td><td><span part="status">Paid</span></td></tr></template>
      </loomi-table>`);
      const span = el.shadowRoot!.querySelector<HTMLElement>('[part="status"]')!;
      expect(getComputedStyle(span).color).to.equal("rgb(10, 20, 30)");
    } finally {
      style.remove();
    }
  });

  it('applies a <template slot="styles"> inside the table', async () => {
    const el = await fixture<LoomiTable>(html`<loomi-table>
      <template slot="styles"><style>.flag { color: rgb(40, 50, 60); }</style></template>
      <template slot="body"><tr><td><span class="flag">!</span></td></tr></template>
    </loomi-table>`);
    const span = el.shadowRoot!.querySelector<HTMLElement>(".flag")!;
    expect(getComputedStyle(span).color).to.equal("rgb(40, 50, 60)");
  });

  it("ships badge, muted, thumb and actions cell helpers", async () => {
    const el = await fixture<LoomiTable>(html`<loomi-table>
      <template slot="body"><tr>
        <td><img class="thumb" alt="" /></td>
        <td>Rice<span class="muted">SKU 1</span></td>
        <td><span class="badge badge-success">Paid</span></td>
        <td><div class="actions"><a href="#">Edit</a></div></td>
      </tr></template>
    </loomi-table>`);
    const q = (s: string) => getComputedStyle(el.shadowRoot!.querySelector(s)!);
    expect(q(".thumb").width).to.equal("40px");
    expect(q(".muted").display).to.equal("block");
    expect(q(".badge").display).to.equal("inline-flex");
    expect(q(".badge-success").backgroundColor).to.not.equal(q(".badge").color);
    // Newer Chromium serializes flex-end as flow-end.
    expect(q(".actions").justifyContent).to.be.oneOf(["flex-end", "flow-end"]);
  });
});

describe("loomi-table: page styles against the table's own", () => {
  it('lets <template slot="styles"> win with equal or lower specificity', async () => {
    const el = await fixture<LoomiTable>(html`<loomi-table
      paginated
      page-size="1"
      .data=${[{ a: "1" }, { a: "2" }]}
    >
      <template slot="styles"><style>.loomi-footer { display: none; } td { padding: 3px; }</style></template>
    </loomi-table>`);
    const root = el.shadowRoot!;
    expect(getComputedStyle(root.querySelector(".loomi-footer")!).display).to.equal("none");
    expect(getComputedStyle(root.querySelector("tbody td")!).paddingLeft).to.equal("3px");
  });

  it("keeps its own styles when the page adds none", async () => {
    const el = await fixture<LoomiTable>(
      html`<loomi-table paginated page-size="1" .data=${[{ a: "1" }, { a: "2" }]}></loomi-table>`,
    );
    const root = el.shadowRoot!;
    expect(getComputedStyle(el).display).to.equal("block");
    expect(getComputedStyle(root.querySelector(".loomi-footer")!).display).to.equal("flex");
    expect(getComputedStyle(root.querySelector("tbody td")!).paddingLeft).to.equal("16px");
  });
});
