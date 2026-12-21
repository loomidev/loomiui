import { html, fixture, expect, waitUntil } from "@open-wc/testing";
import "../dist/loomi-tab.js";
import type { LoomiTabs } from "../dist/index.js";

const bar = (el: LoomiTabs) => el.shadowRoot!.querySelector<HTMLElement>("[part='tablist']")!;
const centre = (r: DOMRect) => r.left + r.width / 2;

describe("loomi-tabs align", () => {
  it("exposes the heading row as the tablist part", async () => {
    const el = await fixture<LoomiTabs>(
      html`<loomi-tabs><loomi-tab label="One">1</loomi-tab></loomi-tabs>`,
    );
    expect(bar(el).getAttribute("role")).to.equal("tablist");
  });

  it("centres a pills bar and shrinks it to its headings", async () => {
    const el = await fixture<LoomiTabs>(html`
      <loomi-tabs tab-style="pills" align="center" style="display:block;width:40rem">
        <loomi-tab label="One">1</loomi-tab>
        <loomi-tab label="Two">2</loomi-tab>
      </loomi-tabs>
    `);
    const host = el.getBoundingClientRect();
    const row = bar(el).getBoundingClientRect();
    expect(row.width).to.be.lessThan(host.width / 2);
    expect(Math.abs(centre(row) - centre(host))).to.be.lessThan(2);
  });

  it("centres simple headings inside the full-width row", async () => {
    const el = await fixture<LoomiTabs>(html`
      <loomi-tabs align="center" style="display:block;width:40rem">
        <loomi-tab label="One">1</loomi-tab>
        <loomi-tab label="Two">2</loomi-tab>
      </loomi-tabs>
    `);
    const host = el.getBoundingClientRect();
    const heads = el.shadowRoot!.querySelectorAll(".loomi-head");
    const first = heads[0].getBoundingClientRect();
    const last = heads[1].getBoundingClientRect();
    expect(bar(el).getBoundingClientRect().width).to.be.closeTo(host.width, 1);
    expect(Math.abs((first.left + last.right) / 2 - centre(host))).to.be.lessThan(2);
  });

  it("puts headings at the end", async () => {
    const el = await fixture<LoomiTabs>(html`
      <loomi-tabs tab-style="system" align="end" style="display:block;width:40rem">
        <loomi-tab label="One">1</loomi-tab>
      </loomi-tabs>
    `);
    expect(bar(el).getBoundingClientRect().right).to.be.closeTo(
      el.getBoundingClientRect().right,
      1,
    );
  });

  it("shares the width between headings with stretch", async () => {
    const el = await fixture<LoomiTabs>(html`
      <loomi-tabs tab-style="pills" align="stretch" style="display:block;width:40rem">
        <loomi-tab label="One">1</loomi-tab>
        <loomi-tab label="A much longer label">2</loomi-tab>
      </loomi-tabs>
    `);
    const heads = el.shadowRoot!.querySelectorAll(".loomi-head");
    expect(heads[0].getBoundingClientRect().width).to.be.closeTo(
      heads[1].getBoundingClientRect().width,
      1,
    );
  });

  for (const dir of ["ltr", "rtl"]) {
    for (const align of ["start", "center", "end", "stretch"]) {
      it(`keeps the pill behind the active heading (${align}, ${dir})`, async () => {
        const el = await fixture<LoomiTabs>(html`
          <loomi-tabs dir=${dir} tab-style="pills" align=${align} style="display:block;width:40rem">
            <loomi-tab label="Revenue dashboard">1</loomi-tab>
            <loomi-tab label="Issues">2</loomi-tab>
          </loomi-tabs>
        `);
        const pill = el.shadowRoot!.querySelector<HTMLElement>(".loomi-tab-indicator")!;
        const heads = el.shadowRoot!.querySelectorAll<HTMLElement>(".loomi-head");
        pill.style.transition = "none";
        for (const head of heads) {
          head.click();
          await el.updateComplete;
          await waitUntil(() => {
            const a = pill.getBoundingClientRect();
            const b = head.getBoundingClientRect();
            return (
              Math.abs(a.left - b.left) < 1 &&
              Math.abs(a.top - b.top) < 1 &&
              Math.abs(a.width - b.width) < 1
            );
          }, "pill should sit exactly behind the active heading");
        }
      });
    }
  }

  it("lightens the active label in dark mode", async () => {
    const el = await fixture<LoomiTabs>(html`
      <loomi-tabs tab-style="pills"><loomi-tab label="One">1</loomi-tab></loomi-tabs>
    `);
    const head = el.shadowRoot!.querySelector<HTMLElement>(".loomi-head.active")!;
    head.style.transition = "none";
    const light = getComputedStyle(head).color;
    document.documentElement.classList.add("dark");
    try {
      await waitUntil(() => el.classList.contains("is-dark"));
      expect(getComputedStyle(head).color).to.not.equal(light);
    } finally {
      document.documentElement.classList.remove("dark");
    }
  });
});
