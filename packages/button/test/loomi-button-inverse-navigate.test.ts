import { html, fixture, expect } from "@open-wc/testing";
import "../dist/loomi-button.js";
import type { LoomiButton } from "../dist/index.js";

const control = (el: LoomiButton) => el.shadowRoot!.querySelector<HTMLElement>(".loomi-btn")!;

describe("loomi-button inverse", () => {
  it("renders a secondary button as a white outline", async () => {
    const el = await fixture<LoomiButton>(
      html`<loomi-button type="secondary" inverse>Go</loomi-button>`,
    );
    const style = getComputedStyle(control(el));
    expect(style.color).to.equal("rgb(255, 255, 255)");
    expect(style.borderTopColor).to.equal("rgb(255, 255, 255)");
  });

  it("renders a solid button white, honouring the custom property", async () => {
    const el = await fixture<LoomiButton>(
      html`<loomi-button inverse style="--loomi-button-inverse-on-fg: rgb(1, 2, 3)">Go</loomi-button>`,
    );
    const style = getComputedStyle(control(el));
    expect(style.backgroundColor).to.equal("rgb(255, 255, 255)");
    expect(style.color).to.equal("rgb(1, 2, 3)");
  });
});

describe("loomi-navigate", () => {
  it("fires on a link button click, and cancelling it stops navigation", async () => {
    const el = await fixture<LoomiButton>(
      html`<loomi-button href="/somewhere?x=1">Go</loomi-button>`,
    );
    const seen: CustomEvent[] = [];
    const listener = (e: Event) => {
      seen.push(e as CustomEvent);
      e.preventDefault();
    };
    document.addEventListener("loomi-navigate", listener);
    const before = location.href;
    control(el).click();
    document.removeEventListener("loomi-navigate", listener);
    expect(seen).to.have.lengthOf(1);
    expect(seen[0].detail.href).to.equal(new URL("/somewhere?x=1", location.href).href);
    expect(location.href).to.equal(before);
  });

  it("ignores modified clicks and other origins", async () => {
    const local = await fixture<LoomiButton>(html`<loomi-button href="#a">Go</loomi-button>`);
    const external = await fixture<LoomiButton>(
      html`<loomi-button href="https://example.com/">Go</loomi-button>`,
    );
    let count = 0;
    const listener = (e: Event) => {
      count++;
      e.preventDefault();
    };
    const block = (e: Event) => e.preventDefault(); // keep the test page from navigating
    document.addEventListener("loomi-navigate", listener);
    document.addEventListener("click", block);
    control(local).dispatchEvent(
      new MouseEvent("click", { bubbles: true, composed: true, cancelable: true, metaKey: true }),
    );
    control(external).dispatchEvent(
      new MouseEvent("click", { bubbles: true, composed: true, cancelable: true }),
    );
    document.removeEventListener("loomi-navigate", listener);
    document.removeEventListener("click", block);
    expect(count).to.equal(0);
  });
});
