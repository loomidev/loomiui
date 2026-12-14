import { expect, fixture } from "@open-wc/testing";
import type { LitElement } from "lit";
import "../dist/index.js";

describe("loomi-accordion-item: no-padding", () => {
  const look = async (attribute: string): Promise<string> => {
    const el = await fixture<LitElement>(
      `<loomi-accordion-item ${attribute}></loomi-accordion-item>`,
    );
    await el.updateComplete;
    return getComputedStyle(el.shadowRoot!.querySelector(".loomi-inner")!).getPropertyValue(
      "padding-left",
    );
  };

  it('is off with no-padding="false" and on with a bare no-padding', async () => {
    const off = await look("");
    expect(await look('no-padding="false"')).to.equal(off);
    expect(await look("no-padding")).not.to.equal(off);
  });

  it("turns off when the attribute changes to false later", async () => {
    const off = await look("");
    const el = await fixture<LitElement>(
      "<loomi-accordion-item no-padding></loomi-accordion-item>",
    );
    el.setAttribute("no-padding", "false");
    await el.updateComplete;
    expect(
      getComputedStyle(el.shadowRoot!.querySelector(".loomi-inner")!).getPropertyValue(
        "padding-left",
      ),
    ).to.equal(off);
  });
});
