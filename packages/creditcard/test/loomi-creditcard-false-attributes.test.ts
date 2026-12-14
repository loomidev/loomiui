import { expect, fixture } from "@open-wc/testing";
import type { LitElement } from "lit";
import "../dist/index.js";

describe("loomi-creditcard: no-clearing", () => {
  const look = async (attribute: string): Promise<string> => {
    const el = await fixture<LitElement>(`<loomi-creditcard ${attribute}></loomi-creditcard>`);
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
    const el = await fixture<LitElement>("<loomi-creditcard no-clearing></loomi-creditcard>");
    el.setAttribute("no-clearing", "false");
    await el.updateComplete;
    expect(getComputedStyle(el).getPropertyValue("margin-bottom")).to.equal(off);
  });
});
