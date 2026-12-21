import { html, fixture, expect } from "@open-wc/testing";
import "../../side-nav/dist/index.js";
import "../../navbar/dist/index.js";
import "../../alert/dist/index.js";
import "../../button/dist/index.js";
import "../../button-group/dist/index.js";
import "../../bottom-nav/dist/index.js";
import "../../filter-builder/dist/index.js";
import "../../theme-switcher/dist/index.js";
import "../../input/dist/index.js";

const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;

function rgba(color: string): number[] {
  context.clearRect(0, 0, 1, 1);
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  return [...context.getImageData(0, 0, 1, 1).data];
}

function luminance(color: number[]): number {
  const [r, g, b] = color.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The nearest solid background behind an element, through shadow roots. */
function backgroundOf(el: Element): number[] {
  let node: Element | null = el;
  while (node) {
    const color = rgba(getComputedStyle(node).backgroundColor);
    if (color[3] > 250) return color;
    node = node.assignedSlot ?? node.parentElement ?? (node.getRootNode() as ShadowRoot).host;
  }
  return [23, 24, 28, 255];
}

function contrast(el: Element): number {
  const text = luminance(rgba(getComputedStyle(el).color));
  const back = luminance(backgroundOf(el));
  return (Math.max(text, back) + 0.05) / (Math.min(text, back) + 0.05);
}

const cases = {
  "side nav current item": {
    template: html`<loomi-side-nav-item active href="#">Home</loomi-side-nav-item>`,
    find: (el: Element) => el.shadowRoot!.querySelector(".item")!,
    tinted: true,
  },
  "navbar current link": {
    template: html`<loomi-navbar><a href="#" aria-current="page">Docs</a></loomi-navbar>`,
    find: (el: Element) => el.querySelector("a")!,
    tinted: true,
  },
  "faint alert": {
    template: html`<loomi-alert>Saved</loomi-alert>`,
    find: (el: Element) => el.shadowRoot!.querySelector(".loomi-alert")!,
    tinted: true,
  },
  "outline button": {
    template: html`<loomi-button outline>Save</loomi-button>`,
    find: (el: Element) => el.shadowRoot!.querySelector(".loomi-btn")!,
    tinted: false,
  },
  "error secondary button": {
    template: html`<loomi-button type="secondary" color="error">Delete</loomi-button>`,
    find: (el: Element) => el.shadowRoot!.querySelector(".loomi-btn")!,
    tinted: false,
  },
  "bottom nav active item": {
    template: html`<loomi-bottom-nav value="a"
      ><loomi-bottom-nav-item value="a" label="Home"></loomi-bottom-nav-item
    ></loomi-bottom-nav>`,
    find: (el: Element) =>
      el.querySelector("loomi-bottom-nav-item")!.shadowRoot!.querySelector(".loomi-bnavi-link")!,
    tinted: true,
  },
  "filter builder logic switch": {
    template: html`<loomi-filter-builder></loomi-filter-builder>`,
    find: (el: Element) => el.shadowRoot!.querySelector("[aria-pressed='true']")!,
    tinted: true,
  },
  "floated field label": {
    template: html`<loomi-input label="Name" value="Ada"></loomi-input>`,
    find: (el: Element) => el.shadowRoot!.querySelector(".loomi-label")!,
    tinted: false,
  },
};

describe("accent colours in dark mode", () => {
  afterEach(() => document.documentElement.classList.remove("dark"));

  for (const [name, { template, find, tinted }] of Object.entries(cases)) {
    for (const mode of ["light", "dark"]) {
      it(`${name} is readable in ${mode} mode`, async () => {
        document.documentElement.classList.toggle("dark", mode === "dark");
        const el = await fixture<HTMLElement>(
          html`<div style="background:${mode === "dark" ? "#1f2937" : "#ffffff"}">${template}</div>`,
        );
        const host = el.firstElementChild as HTMLElement & { updateComplete?: Promise<unknown> };
        await host.updateComplete;
        const target = find(host) as HTMLElement;
        target.style.transition = "none";
        expect(contrast(target)).to.be.greaterThan(4.5);
        if (tinted) {
          const back = luminance(backgroundOf(target));
          expect(back > 0.5).to.equal(mode === "light");
        }
      });
    }
  }
});
