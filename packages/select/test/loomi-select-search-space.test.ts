import { html, fixture, expect } from "@open-wc/testing";
import { sendKeys } from "@web/test-runner-commands";
import "../dist/index.js";

describe("loomi-select search box", () => {
  it("types a space instead of choosing the highlighted option", async () => {
    const el = await fixture<HTMLElement & { updateComplete: Promise<unknown>; open: boolean }>(
      html`<loomi-select searchable .data=${[
        { label: "Alpha", value: "a" },
        { label: "Beta", value: "b" },
      ]}></loomi-select>`,
    );
    await el.updateComplete;
    const trigger = el.shadowRoot!.querySelector<HTMLElement>("button, [role='combobox']")!;
    trigger.click();
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 100));
    const search = el.shadowRoot!.querySelector<HTMLInputElement>(".loomi-search")!;
    search.focus();
    await sendKeys({ type: "a" });
    await sendKeys({ press: "ArrowDown" });
    await sendKeys({ press: "Space" });
    await el.updateComplete;
    expect(search.value).to.equal("a ");
    expect(el.open).to.be.true;
  });
});
