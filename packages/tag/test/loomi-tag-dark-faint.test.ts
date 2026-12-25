import { html, fixture, expect } from "@open-wc/testing";
import "../dist/index.js";

const lightness = (color: string) => {
  const probe = document.createElement("div");
  probe.style.color = color;
  document.body.appendChild(probe);
  const ctx = document.createElement("canvas").getContext("2d")!;
  ctx.fillStyle = getComputedStyle(probe).color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  probe.remove();
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};

describe("loomi-tag faint in dark mode", () => {
  afterEach(() => document.documentElement.classList.remove("dark"));

  it("uses a dark background and light text", async () => {
    document.documentElement.classList.add("dark");
    const el = await fixture<HTMLElement>(
      html`<loomi-tag label="New" color="success"></loomi-tag>`,
    );
    const inner = el.shadowRoot!.querySelector<HTMLElement>(".loomi-tag")!;
    inner.style.transition = "none";
    const cs = getComputedStyle(inner);
    expect(lightness(cs.backgroundColor)).to.be.below(0.4);
    expect(lightness(cs.color)).to.be.above(0.6);
  });

  it("is unchanged in light mode", async () => {
    const el = await fixture<HTMLElement>(
      html`<loomi-tag label="New" color="success"></loomi-tag>`,
    );
    const inner = el.shadowRoot!.querySelector<HTMLElement>(".loomi-tag")!;
    const cs = getComputedStyle(inner);
    expect(lightness(cs.backgroundColor)).to.be.above(0.85);
    expect(lightness(cs.color)).to.be.below(0.4);
  });
});

describe("page-level semantic tokens", () => {
  afterEach(() => document.documentElement.classList.remove("dark"));

  it("lets page CSS use --loomi-page-text-muted from defaults.css in light and dark", async () => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = new URL("../../theme/src/defaults.css", import.meta.url).href;
    const loaded = new Promise((resolve) => (link.onload = resolve));
    document.head.appendChild(link);
    await loaded;
    const p = await fixture<HTMLElement>(
      html`<p style="color: var(--loomi-page-text-muted)">x</p>`,
    );
    expect(lightness(getComputedStyle(p).color)).to.be.below(0.5);
    document.documentElement.classList.add("dark");
    expect(lightness(getComputedStyle(p).color)).to.be.above(0.6);
    link.remove();
  });
});
