import { html, fixture, expect } from "@open-wc/testing";
import "../dist/loomi-select.js";

type Select = HTMLElement & { updateComplete: Promise<unknown>; selectedValue: string };

const trigger = (el: Select) =>
  el.shadowRoot!.querySelector(".loomi-trigger, [part=trigger]") as HTMLElement;
const key = async (el: Select, k: string) => {
  trigger(el).dispatchEvent(
    new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true }),
  );
  await el.updateComplete;
};
const active = (el: Select) =>
  el.shadowRoot!.querySelector(".loomi-option.active span")?.textContent?.trim();

const DATA = JSON.stringify([
  { label: "All grains", value: "grains" },
  { divider: true },
  { label: "Maize", value: "maize", disabled: true },
  { label: "Rice", value: "rice" },
]);

describe("loomi-select dividers and disabled options", () => {
  it("draws a divider from data, hidden from assistive tech", async () => {
    const el = (await fixture(html`<loomi-select data=${DATA}></loomi-select>`)) as Select;
    await key(el, "ArrowDown");
    const divider = el.shadowRoot!.querySelector(".loomi-divider")!;
    expect(divider).to.exist;
    expect(divider.getAttribute("aria-hidden")).to.equal("true");
    expect(el.shadowRoot!.querySelectorAll('[role="option"]').length).to.equal(3);
    const maize = el.shadowRoot!.querySelectorAll('[role="option"]')[1];
    expect(maize.getAttribute("aria-disabled")).to.equal("true");
  });

  it("skips dividers and disabled options with the keyboard", async () => {
    const el = (await fixture(html`<loomi-select data=${DATA}></loomi-select>`)) as Select;
    await key(el, "ArrowDown");
    expect(active(el)).to.equal("All grains");
    await key(el, "ArrowDown");
    expect(active(el)).to.equal("Rice");
    await key(el, "ArrowUp");
    expect(active(el)).to.equal("All grains");
    await key(el, "End");
    await key(el, "Enter");
    expect(el.selectedValue).to.equal("rice");
  });

  it("doesn't choose a disabled option on click", async () => {
    const el = (await fixture(html`<loomi-select data=${DATA}></loomi-select>`)) as Select;
    await key(el, "ArrowDown");
    (el.shadowRoot!.querySelectorAll('[role="option"]')[1] as HTMLElement).click();
    await el.updateComplete;
    expect(el.selectedValue).to.equal("");
  });

  it("reads <hr> and <option disabled> among manual options", async () => {
    const el = (await fixture(html`<loomi-select>
      <option value="s">Small</option>
      <hr />
      <option value="xl" disabled>Extra large</option>
    </loomi-select>`)) as Select;
    await key(el, "ArrowDown");
    expect(el.shadowRoot!.querySelector(".loomi-divider")).to.exist;
    expect(el.shadowRoot!.querySelector(".loomi-option.disabled span")!.textContent).to.equal(
      "Extra large",
    );
  });
});
