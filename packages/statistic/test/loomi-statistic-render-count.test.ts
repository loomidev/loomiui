import { html, fixture, expect } from "@open-wc/testing";
import "../dist/index.js";
import type { LoomiStatistic } from "../dist/index.js";

describe("loomi-statistic", () => {
  it("renders once on first update (no follow-up update from slot measuring)", async () => {
    const el = await fixture<LoomiStatistic>(
      html`<loomi-statistic label="Farmers" number="738"><span slot="icon">*</span></loomi-statistic>`,
    );
    // Give slotchange a chance to run; it must not schedule another update.
    await new Promise((r) => setTimeout(r, 20));
    expect(el.isUpdatePending).to.equal(false);
    let renders = 0;
    const original = el.render.bind(el);
    (el as unknown as { render: () => unknown }).render = () => (renders++, original());
    await new Promise((r) => setTimeout(r, 20));
    expect(renders).to.equal(0);
  });
});
