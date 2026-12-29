import { html, fixture, expect } from "@open-wc/testing";
import "../dist/loomi-empty-state.js";
import type { LoomiEmptyState } from "../dist/index.js";

describe("loomi-empty-state illustration", () => {
  it("draws the built-in illustration inline, in the theme's colour", async () => {
    const el = await fixture<LoomiEmptyState>(
      html`<loomi-empty-state heading="Nothing"></loomi-empty-state>`,
    );
    const art = el.shadowRoot!.querySelector("svg.loomi-illustration")!;
    expect(art).to.exist;
    expect(art.getAttribute("stroke")).to.equal("currentColor");
    expect(el.shadowRoot!.querySelector("img")).to.be.null;
    expect(art.getBoundingClientRect().width).to.be.greaterThan(0);
  });

  it("uses a custom image without the built-in size", async () => {
    const el = await fixture<LoomiEmptyState>(
      html`<loomi-empty-state image="/x.svg"></loomi-empty-state>`,
    );
    const img = el.shadowRoot!.querySelector("img")!;
    expect(img.getAttribute("src")).to.equal("/x.svg");
    expect(img.hasAttribute("width")).to.be.false;
  });
});
