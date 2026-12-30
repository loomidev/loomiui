import { html, fixture, expect } from "@open-wc/testing";
import "../dist/index.js";

const rgb = (color: string): [number, number, number] => {
  const ctx = document.createElement("canvas").getContext("2d")!;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r!, g!, b!];
};
const luminance = ([r, g, b]: [number, number, number]) => {
  const ch = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
};
const contrast = (a: string, b: string) => {
  const [la, lb] = [luminance(rgb(a)), luminance(rgb(b))].sort((x, y) => y - x);
  return (la! + 0.05) / (lb! + 0.05);
};

describe("loomi-tag faint dark-mode contrast", () => {
  afterEach(() => document.documentElement.classList.remove("dark"));

  for (const color of ["primary", "secondary", "success", "error", "warning", "info", "gray"]) {
    it(`${color} text reaches 4.5:1 on its tint`, async () => {
      document.documentElement.classList.add("dark");
      const el = await fixture<HTMLElement>(
        html`<loomi-tag label="New" color=${color}></loomi-tag>`,
      );
      const inner = el.shadowRoot!.querySelector<HTMLElement>(".loomi-tag")!;
      inner.style.transition = "none";
      const cs = getComputedStyle(inner);
      expect(contrast(cs.color, cs.backgroundColor)).to.be.at.least(4.5);
    });
  }
});
