import { expect, fixture } from "@open-wc/testing";
import type { LitElement } from "lit";
import "../dist/index.js";

describe("loomi-listview: transparent", () => {
  const look = async (attribute: string): Promise<string> => {
    const el = await fixture<LitElement>(`<loomi-listview ${attribute}></loomi-listview>`);
    await el.updateComplete;
    return getComputedStyle(el.shadowRoot!.querySelector(".loomi-listview")!).getPropertyValue(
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
    const el = await fixture<LitElement>("<loomi-listview transparent></loomi-listview>");
    el.setAttribute("transparent", "false");
    await el.updateComplete;
    expect(
      getComputedStyle(el.shadowRoot!.querySelector(".loomi-listview")!).getPropertyValue(
        "background-color",
      ),
    ).to.equal(off);
  });
});

describe("loomi-listview-item: as-flex", () => {
  const look = async (attribute: string): Promise<string> => {
    const el = await fixture<LitElement>(
      `<loomi-listview-item ${attribute}></loomi-listview-item>`,
    );
    await el.updateComplete;
    return getComputedStyle(el.shadowRoot!.querySelector(".loomi-li")!).getPropertyValue("display");
  };

  it('is off with as-flex="false" and on with a bare as-flex', async () => {
    const off = await look("");
    expect(await look('as-flex="false"')).to.equal(off);
    expect(await look("as-flex")).not.to.equal(off);
  });

  it("turns off when the attribute changes to false later", async () => {
    const off = await look("");
    const el = await fixture<LitElement>("<loomi-listview-item as-flex></loomi-listview-item>");
    el.setAttribute("as-flex", "false");
    await el.updateComplete;
    expect(
      getComputedStyle(el.shadowRoot!.querySelector(".loomi-li")!).getPropertyValue("display"),
    ).to.equal(off);
  });
});
