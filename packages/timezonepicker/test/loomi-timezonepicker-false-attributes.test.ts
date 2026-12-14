import { expect, fixture } from "@open-wc/testing";
import type { LitElement } from "lit";
import "../dist/index.js";

describe("loomi-timezonepicker: no-clearing", () => {
  const look = async (attribute: string): Promise<string> => {
    const el = await fixture<LitElement>(
      `<loomi-timezonepicker ${attribute}></loomi-timezonepicker>`,
    );
    await el.updateComplete;
    return getComputedStyle(el).getPropertyValue("margin-bottom");
  };

  it('is off with no-clearing="false" and on with a bare no-clearing', async () => {
    const off = await look("");
    expect(await look('no-clearing="false"')).to.equal(off);
    expect(await look("no-clearing")).not.to.equal(off);
  });

  it("turns off when the attribute changes to false later", async () => {
    const off = await look("");
    const el = await fixture<LitElement>(
      "<loomi-timezonepicker no-clearing></loomi-timezonepicker>",
    );
    el.setAttribute("no-clearing", "false");
    await el.updateComplete;
    expect(getComputedStyle(el).getPropertyValue("margin-bottom")).to.equal(off);
  });
});
