import { html, fixture, expect, oneEvent } from "@open-wc/testing";
import type { LoomiFilterBuilder } from "../dist/index.js";
import "../dist/index.js";

describe("loomi-filter-builder", () => {
  it("renders shadow content", async () => {
    const el = await fixture(html`<loomi-filter-builder ></loomi-filter-builder>`);
    expect(el.shadowRoot).to.exist;
    expect(el.shadowRoot!.childElementCount).to.be.greaterThan(0);
  });

  const FIELDS = [
    { key: "name", label: "Name", type: "text" as const },
    { key: "age", label: "Age", type: "number" as const },
  ];

  const build = async (): Promise<LoomiFilterBuilder> => {
    const el = await fixture<LoomiFilterBuilder>(
      html`<loomi-filter-builder></loomi-filter-builder>`,
    );
    el.fields = FIELDS;
    await el.updateComplete;
    return el;
  };

  const addButton = (el: LoomiFilterBuilder): HTMLButtonElement =>
    Array.from(el.shadowRoot!.querySelectorAll("button.command")).find(
      (b) => !b.classList.contains("apply"),
    ) as HTMLButtonElement;

  it("starts empty and says so", async () => {
    const el = await build();
    expect(el.rules).to.have.lengthOf(0);
    expect(el.shadowRoot!.querySelector(".empty")).to.exist;
  });

  it("adds a rule seeded from the first field", async () => {
    const el = await build();
    addButton(el).click();
    await el.updateComplete;

    expect(el.rules).to.have.lengthOf(1);
    expect(el.rules[0].field).to.equal("name");
    expect(el.shadowRoot!.querySelector(".empty"), "the empty note goes away").to.not.exist;
  });

  it("emits loomi-filter-change when a rule is added", async () => {
    const el = await build();
    setTimeout(() => addButton(el).click());
    const event = (await oneEvent(el, "loomi-filter-change")) as CustomEvent;
    expect(event.detail).to.be.an("object");
  });

  it("removes a rule again", async () => {
    const el = await build();
    addButton(el).click();
    await el.updateComplete;
    expect(el.rules).to.have.lengthOf(1);

    (el.shadowRoot!.querySelector(".remove") as HTMLButtonElement).click();
    await el.updateComplete;
    expect(el.rules).to.have.lengthOf(0);
  });

  it("does nothing when there are no fields to filter on", async () => {
    const el = await fixture<LoomiFilterBuilder>(
      html`<loomi-filter-builder></loomi-filter-builder>`,
    );
    await el.updateComplete;
    addButton(el)?.click();
    await el.updateComplete;
    expect(el.rules).to.have.lengthOf(0);
  });

  it("emits loomi-filter-apply from the apply button", async () => {
    const el = await build();
    addButton(el).click();
    await el.updateComplete;

    const apply = el.shadowRoot!.querySelector("button.command.apply") as HTMLButtonElement;
    setTimeout(() => apply.click());
    const event = (await oneEvent(el, "loomi-filter-apply")) as CustomEvent;
    expect(event.detail).to.be.an("object");
  });

  it("names every control for assistive technology", async () => {
    const el = await build();
    addButton(el).click();
    await el.updateComplete;
    for (const control of el.shadowRoot!.querySelectorAll("select, .remove")) {
      expect(control.getAttribute("aria-label"), control.className).to.be.a("string").and.not.be
        .empty;
    }
  });

  describe("ranges and lists", () => {
    const REGION = {
      key: "region",
      label: "Region",
      type: "select" as const,
      options: ["a", "b", "c"].map((value) => ({ value, label: value.toUpperCase() })),
    };
    const AGE = {
      key: "age",
      label: "Age",
      type: "number" as const,
      min: 18,
      max: 99,
      single: true,
    };
    const withRules = async (rules: LoomiFilterBuilder["rules"]) => {
      const el = await fixture<LoomiFilterBuilder>(
        html`<loomi-filter-builder .fields=${[AGE, REGION]} .rules=${rules}></loomi-filter-builder>`,
      );
      await el.updateComplete;
      return el;
    };
    const selects = (el: LoomiFilterBuilder) => [
      ...el.shadowRoot!.querySelectorAll<HTMLSelectElement>(".rule select, select"),
    ];

    it("shows each rule's own field and operator", async () => {
      const el = await withRules([{ id: "1", field: "region", operator: "notEquals", value: "b" }]);
      expect(selects(el).map((s) => s.value)).to.deep.equal(["region", "notEquals", "b"]);
    });

    it("gives a between rule a [min, max] value", async () => {
      const el = await withRules([{ id: "1", field: "age", operator: "between", value: [20, 30] }]);
      const [from, to] = el.shadowRoot!.querySelectorAll<HTMLInputElement>(".range input");
      expect([from.value, to.value, from.min, to.max]).to.deep.equal(["20", "30", "18", "99"]);
      from.value = "25";
      from.dispatchEvent(new Event("input", { bubbles: true }));
      expect(el.rules[0].value).to.deep.equal([25, 30]);
      to.value = "";
      to.dispatchEvent(new Event("input", { bubbles: true }));
      expect(el.rules[0].value).to.deep.equal([25, ""]);
      await expect(el).to.be.accessible();
    });

    it("collects every chosen option for in", async () => {
      const el = await withRules([{ id: "1", field: "region", operator: "in", value: ["a"] }]);
      const select = el.shadowRoot!.querySelector("loomi-select")!;
      await select.updateComplete;
      expect(select.values).to.deep.equal(["a"]);
      select.shadowRoot!.querySelector<HTMLElement>('[role="combobox"], button')!.click();
      await select.updateComplete;
      const options = [...select.shadowRoot!.querySelectorAll<HTMLElement>('[role="option"]')];
      options.find((option) => option.textContent!.includes("C"))!.click();
      expect(el.rules[0].value).to.deep.equal(["a", "c"]);
    });

    it("offers a single field once", async () => {
      const el = await withRules([
        { id: "1", field: "age", operator: "gt", value: 20 },
        { id: "2", field: "region", operator: "equals", value: "a" },
      ]);
      const second = selects(el).filter((s) => s.value === "region")[0];
      expect([...second.options].map((o) => o.disabled)).to.deep.equal([true, false]);
    });
  });
});
