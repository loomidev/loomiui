import { fixture, expect } from "@open-wc/testing";
import "../dist/index.js";

describe("loomi-modal: OK button colour", () => {
  afterEach(() => document.documentElement.style.removeProperty("--loomi-button-bg"));

  const okColor = async (markup: string) => {
    const el = await fixture(markup);
    const ok = [...el.shadowRoot!.querySelectorAll("loomi-button")].at(-1)!;
    await ok.updateComplete;
    return getComputedStyle(ok.shadowRoot!.querySelector("button")!).backgroundColor;
  };

  it("follows --loomi-button-bg in a plain modal, not a typed one", async () => {
    document.documentElement.style.setProperty("--loomi-button-bg", "rgb(1, 2, 3)");
    expect(await okColor("<loomi-modal open>Hi</loomi-modal>")).to.equal("rgb(1, 2, 3)");
    expect(await okColor('<loomi-modal open type="error">Hi</loomi-modal>')).to.not.equal(
      "rgb(1, 2, 3)",
    );
  });
});
