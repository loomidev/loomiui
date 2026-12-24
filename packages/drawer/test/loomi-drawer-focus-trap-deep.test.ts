import { html, fixture, expect } from "@open-wc/testing";
import { sendKeys } from "@web/test-runner-commands";
import "../dist/loomi-drawer.js";
import "../../input/dist/loomi-input.js";
import { deepActiveElement } from "../../core/dist/index.js";

describe("loomi-drawer focus trap with Loomi controls", () => {
  it("tabs from one loomi-input to the next", async () => {
    const el = await fixture<HTMLElement & { show(): void; updateComplete: Promise<unknown> }>(html`
      <loomi-drawer>
        <loomi-input id="a" label="A"></loomi-input>
        <loomi-input id="b" label="B"></loomi-input>
      </loomi-drawer>
    `);
    el.show();
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 200));
    const inputA = el.querySelector("#a")!.shadowRoot!.querySelector("input")!;
    const inputB = el.querySelector("#b")!.shadowRoot!.querySelector("input")!;
    inputA.focus();
    await sendKeys({ press: "Tab" });
    expect(deepActiveElement()).to.equal(inputB);
  });
});
