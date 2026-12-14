import { expect, fixture } from "@open-wc/testing";
import type { LitElement } from "lit";
import "../dist/index.js";

describe("loomi-avatars: stacked", () => {
  const group = (attribute: string) =>
    fixture<LitElement>(
      `<loomi-avatars ${attribute}><loomi-avatar></loomi-avatar><loomi-avatar></loomi-avatar></loomi-avatars>`,
    );
  const overlap = async (el: LitElement): Promise<string> => {
    await el.updateComplete;
    return getComputedStyle(el.querySelector("loomi-avatar:last-of-type")!).marginInlineStart;
  };

  it('is off with stacked="false" and on with a bare stacked', async () => {
    const off = await overlap(await group(""));
    expect(await overlap(await group('stacked="false"'))).to.equal(off);
    expect(await overlap(await group("stacked"))).not.to.equal(off);
  });

  it("turns off when the attribute changes to false later", async () => {
    const off = await overlap(await group(""));
    const el = await group("stacked");
    el.setAttribute("stacked", "false");
    expect(await overlap(el)).to.equal(off);
  });
});
