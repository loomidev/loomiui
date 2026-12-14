import { expect, fixture } from "@open-wc/testing";
import type { LitElement } from "lit";
import "../dist/index.js";

describe("loomi-button: block", () => {
  const look = async (attribute: string): Promise<string> => {
    const el = await fixture<LitElement>(`<loomi-button ${attribute}></loomi-button>`);
    await el.updateComplete;
    return getComputedStyle(el).getPropertyValue("display");
  };

  it('is off with block="false" and on with a bare block', async () => {
    const off = await look("");
    expect(await look('block="false"')).to.equal(off);
    expect(await look("block")).not.to.equal(off);
  });

  it("turns off when the attribute changes to false later", async () => {
    const off = await look("");
    const el = await fixture<LitElement>("<loomi-button block></loomi-button>");
    el.setAttribute("block", "false");
    await el.updateComplete;
    expect(getComputedStyle(el).getPropertyValue("display")).to.equal(off);
  });
});
