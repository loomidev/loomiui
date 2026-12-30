import { html, fixture, waitUntil } from "@open-wc/testing";
import { loadCountryFlags } from "../dist/index.js";
import "../dist/index.js";

describe("loomi-countries flags", () => {
  it("swaps the placeholder for the real flag once loaded", async () => {
    const el = await fixture<HTMLElement & { updateComplete: Promise<unknown> }>(
      html`<loomi-countries mode="phone" selection="GH"></loomi-countries>`,
    );
    await loadCountryFlags();
    await waitUntil(() => {
      const svg = el.shadowRoot!.querySelector(".loomi-flag svg");
      return svg && svg.querySelectorAll("path,g,rect").length > 0;
    }, "flag did not load");
  });
});
