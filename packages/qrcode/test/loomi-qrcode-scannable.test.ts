import { html, fixture, expect } from "@open-wc/testing";
import "../dist/index.js";
import type { LoomiQrcode } from "../dist/index.js";

const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
function brightness(color: string): number {
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return (r + g + b) / 765;
}

describe("loomi-qrcode colours", () => {
  afterEach(() => document.documentElement.classList.remove("dark"));

  for (const mode of ["light", "dark"]) {
    it(`draws dark modules on a light background in ${mode} mode`, async () => {
      document.documentElement.classList.toggle("dark", mode === "dark");
      const el = await fixture<LoomiQrcode>(html`<loomi-qrcode value="hi"></loomi-qrcode>`);
      const part = (name: string) =>
        getComputedStyle(el.shadowRoot!.querySelector(`.loomi-qrcode-${name}`)!).fill;
      expect(brightness(part("bg"))).to.be.greaterThan(0.95);
      expect(brightness(part("modules"))).to.be.lessThan(0.25);
    });
  }

  it("uses the palette colours for the gradient instead of black", async () => {
    const el = await fixture<LoomiQrcode>(html`<loomi-qrcode value="hi" gradient></loomi-qrcode>`);
    const colors = [...el.shadowRoot!.querySelectorAll("stop")].map((stop) =>
      brightness(getComputedStyle(stop).stopColor),
    );
    expect(colors).to.have.length(2);
    for (const color of colors) expect(color).to.be.greaterThan(0.25);
  });
});
