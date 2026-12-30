import { html, fixture, expect } from "@open-wc/testing";
import "../dist/index.js";
import type { LoomiDatepicker } from "../dist/index.js";

describe("loomi-datepicker accessible name", () => {
  it("is the label alone while empty", async () => {
    const el = await fixture<LoomiDatepicker>(
      html`<loomi-datepicker label="Starts"></loomi-datepicker>`,
    );
    const field = el.shadowRoot!.querySelector(".loomi-field")!;
    expect(field.getAttribute("aria-label")).to.equal("Starts");
  });

  it("includes the chosen date", async () => {
    const el = await fixture<LoomiDatepicker>(
      html`<loomi-datepicker label="Starts" value="2026-12-29"></loomi-datepicker>`,
    );
    const field = el.shadowRoot!.querySelector(".loomi-field")!;
    const text = el.shadowRoot!.querySelector(".loomi-text")!.textContent!.trim();
    expect(text).to.not.equal("");
    expect(field.getAttribute("aria-label")).to.equal(`Starts, ${text}`);
  });

  it("points a top label at both the label and the date", async () => {
    const el = await fixture<LoomiDatepicker>(
      html`<loomi-datepicker label="Starts" label-position="top" value="2026-12-29"></loomi-datepicker>`,
    );
    const field = el.shadowRoot!.querySelector(".loomi-field")!;
    const ids = field.getAttribute("aria-labelledby")!.split(" ");
    expect(ids).to.have.length(2);
    for (const id of ids) expect(el.shadowRoot!.getElementById(id)).to.exist;
  });
});
