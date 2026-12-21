import { html, fixture, expect } from "@open-wc/testing";
import { LitElement, css, html as litHtml } from "lit";
import { loomiStyles } from "../dist/index.js";

// The semantic tokens used to flip under `:host-context(.dark)`, which only Chromium
// supports, so Safari and Firefox kept components light on a dark page. These run in
// every browser the runner launches (chromium, firefox, webkit).

class DarkProbe extends LitElement {
  static styles = loomiStyles(css`
    .probe {
      background: var(--loomi-surface, var(--_loomi-surface-default));
      color: var(--loomi-text, var(--_loomi-text-default));
      outline: 2px solid var(--loomi-focus-ring-color, var(--_loomi-focus-ring-color-default));
    }
  `);
  render() {
    return litHtml`<div class="probe">probe</div>`;
  }
}
customElements.get("dark-probe") ?? customElements.define("dark-probe", DarkProbe);

// A component whose shadow root holds another component, like a modal's buttons.
class DarkProbeHost extends LitElement {
  static styles = loomiStyles();
  render() {
    return litHtml`<dark-probe></dark-probe>`;
  }
}
customElements.get("dark-probe-host") ?? customElements.define("dark-probe-host", DarkProbeHost);

const probeStyle = (el: Element) => getComputedStyle(el.shadowRoot!.querySelector(".probe")!);

/** The computed form of a CSS colour, for comparing across browsers' serializations. */
function resolved(color: string): string {
  const el = document.createElement("div");
  el.style.color = color;
  document.body.append(el);
  const value = getComputedStyle(el).color;
  el.remove();
  return value;
}

const GRAY_800 = "oklch(27.8% 0.033 256.848)";
const WHITE = "#ffffff";

describe("dark-mode semantic tokens", () => {
  afterEach(() => document.documentElement.classList.remove("dark"));

  it("are light without a dark class", async () => {
    const el = await fixture(html`<dark-probe></dark-probe>`);
    expect(probeStyle(el).backgroundColor).to.equal(resolved(WHITE));
  });

  it("flip when <html> has the dark class", async () => {
    document.documentElement.classList.add("dark");
    const el = await fixture(html`<dark-probe></dark-probe>`);
    expect(probeStyle(el).backgroundColor).to.equal(resolved(GRAY_800));
  });

  it("flip back when the dark class is removed", async () => {
    document.documentElement.classList.add("dark");
    const el = await fixture(html`<dark-probe></dark-probe>`);
    document.documentElement.classList.remove("dark");
    expect(probeStyle(el).backgroundColor).to.equal(resolved(WHITE));
  });

  it("flip under any ancestor with the dark class", async () => {
    const wrap = await fixture(html`<div class="dark"><dark-probe></dark-probe></div>`);
    const el = wrap.querySelector("dark-probe")!;
    expect(probeStyle(el).backgroundColor).to.equal(resolved(GRAY_800));
  });

  it("reach a component nested in another component's shadow root", async () => {
    document.documentElement.classList.add("dark");
    const host = await fixture<DarkProbeHost>(html`<dark-probe-host></dark-probe-host>`);
    await host.updateComplete;
    const inner = host.shadowRoot!.querySelector("dark-probe")!;
    await (inner as DarkProbe).updateComplete;
    expect(probeStyle(inner).backgroundColor).to.equal(resolved(GRAY_800));
  });

  it("use a primary colour overridden on a section, not the page's", async () => {
    document.documentElement.classList.add("dark");
    const wrap = await fixture(
      html`<div style="--loomi-primary-500: rgb(255, 0, 0)"><dark-probe></dark-probe></div>`,
    );
    const el = wrap.querySelector("dark-probe")!;
    expect(probeStyle(el).outlineColor).to.equal("rgb(255, 0, 0)");
  });

  it("leave a page override of the public slot in charge", async () => {
    document.documentElement.classList.add("dark");
    const wrap = await fixture(
      html`<div style="--loomi-surface: rgb(1, 2, 3)"><dark-probe></dark-probe></div>`,
    );
    const el = wrap.querySelector("dark-probe")!;
    expect(probeStyle(el).backgroundColor).to.equal("rgb(1, 2, 3)");
  });
});
