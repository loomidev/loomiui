import { expect, fixture } from "@open-wc/testing";
import type { LitElement } from "lit";
import "../dist/index.js";

describe("loomi-profile-menu: transparent", () => {
  const look = async (attribute: string): Promise<string> => {
    const el = await fixture<LitElement>(`<loomi-profile-menu ${attribute}></loomi-profile-menu>`);
    await el.updateComplete;
    return getComputedStyle(el.shadowRoot!.querySelector(".loomi-pm-trigger")!).getPropertyValue(
      "background-color",
    );
  };

  it('is off with transparent="false" and on with a bare transparent', async () => {
    const off = await look("");
    expect(await look('transparent="false"')).to.equal(off);
    expect(await look("transparent")).not.to.equal(off);
  });

  it("turns off when the attribute changes to false later", async () => {
    const off = await look("");
    const el = await fixture<LitElement>("<loomi-profile-menu transparent></loomi-profile-menu>");
    el.setAttribute("transparent", "false");
    await el.updateComplete;
    expect(
      getComputedStyle(el.shadowRoot!.querySelector(".loomi-pm-trigger")!).getPropertyValue(
        "background-color",
      ),
    ).to.equal(off);
  });
});
