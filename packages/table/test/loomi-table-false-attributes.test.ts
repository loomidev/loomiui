import { expect, fixture } from "@open-wc/testing";
import type { LitElement } from "lit";
import "../dist/index.js";

describe("loomi-table: transparent", () => {
  const look = async (attribute: string): Promise<string> => {
    const el = await fixture<LitElement>(`<loomi-table ${attribute}></loomi-table>`);
    await el.updateComplete;
    return getComputedStyle(el.shadowRoot!.querySelector("table")!).getPropertyValue(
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
    const el = await fixture<LitElement>("<loomi-table transparent></loomi-table>");
    el.setAttribute("transparent", "false");
    await el.updateComplete;
    expect(
      getComputedStyle(el.shadowRoot!.querySelector("table")!).getPropertyValue("background-color"),
    ).to.equal(off);
  });

  it("clears the shell, toolbar and footer as well as the table", async () => {
    const backgrounds = async (attribute: string): Promise<string[]> => {
      const el = await fixture<LitElement>(
        `<loomi-table ${attribute} searchable paginated page-size="1" data='[{"name":"A"},{"name":"B"}]'></loomi-table>`,
      );
      await el.updateComplete;
      return [".loomi-shell", ".loomi-toolbar", "table", ".loomi-footer"].map(
        (part) => getComputedStyle(el.shadowRoot!.querySelector(part)!).backgroundColor,
      );
    };
    const clear = "rgba(0, 0, 0, 0)";
    expect(await backgrounds("transparent")).to.deep.equal([clear, clear, clear, clear]);
    expect(await backgrounds("")).not.to.include(clear);
  });
});
