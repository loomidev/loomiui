import { html, fixture, expect, fixtureCleanup, oneEvent } from "@open-wc/testing";
import { setViewport } from "@web/test-runner-commands";
import "../dist/index.js";
import type { LoomiNavbar } from "../dist/index.js";

const bar = () => html`
  <loomi-navbar sticky @click=${(e: Event) => e.preventDefault()}>
    <a slot="brand" href="/home">Acme</a>
    <a href="/pricing" aria-current="page">Pricing</a>
    <a href="/docs">Docs</a>
    <button slot="actions">Sign up</button>
  </loomi-navbar>
`;
const shown = (el: Element) => (el as HTMLElement).getClientRects().length > 0;
const settle = async (el: LoomiNavbar) => {
  await new Promise((resolve) => setTimeout(resolve, 60));
  await el.updateComplete;
};

describe("loomi-navbar", () => {
  afterEach(() => {
    fixtureCleanup();
    return setViewport({ width: 1024, height: 768 });
  });

  it("shows links and actions in the bar on a wide screen", async () => {
    await setViewport({ width: 1024, height: 768 });
    const el = await fixture<LoomiNavbar>(bar());
    await settle(el);
    expect(shown(el.querySelector('[href="/docs"]')!)).to.be.true;
    expect(shown(el.querySelector('[slot="actions"]')!)).to.be.true;
    expect(shown(el.shadowRoot!.querySelector(".menu-button")!)).to.be.false;
    expect(el.shadowRoot!.querySelector("nav")!.getAttribute("aria-label")).to.equal("Main");
    const current = getComputedStyle(el.querySelector('[aria-current="page"]')!);
    const other = getComputedStyle(el.querySelector('[href="/docs"]')!);
    expect(current.backgroundColor).not.to.equal(other.backgroundColor);
    el.openMenu();
    await settle(el);
    expect(el.shadowRoot!.querySelector("dialog")).to.equal(null);
    await expect(el).to.be.accessible();
  });

  it("moves them into a drawer on a small one, without moving the page's nodes", async () => {
    await setViewport({ width: 400, height: 700 });
    const el = await fixture<LoomiNavbar>(bar());
    await settle(el);
    const docs = el.querySelector<HTMLElement>('[href="/docs"]')!;
    const button = el.shadowRoot!.querySelector<HTMLElement>(".menu-button")!;
    expect(shown(docs)).to.be.false;
    expect(shown(el.querySelector('[slot="brand"]')!)).to.be.true;

    const opened = oneEvent(el, "loomi-open");
    button.focus();
    button.click();
    await opened;
    expect(el.shadowRoot!.querySelector("dialog")!.matches(":modal")).to.be.true;
    expect(shown(docs)).to.be.true;
    expect(docs.parentElement === el).to.be.true;
    expect(button.getAttribute("aria-expanded")).to.equal("true");
    expect(document.body.style.overflow).to.equal("hidden");
    await expect(el).to.be.accessible();

    const closed = oneEvent(el, "loomi-close");
    docs.click();
    await closed;
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(el.shadowRoot!.querySelector("dialog")).to.equal(null);
    expect(document.body.style.overflow).to.equal("");
    expect(el.shadowRoot!.activeElement === button, "focus returns to the menu button").to.be.true;
  });

  it("closes when the screen grows past the breakpoint", async () => {
    await setViewport({ width: 400, height: 700 });
    const el = await fixture<LoomiNavbar>(bar());
    await settle(el);
    const opened = oneEvent(el, "loomi-open");
    el.openMenu();
    await opened;
    await setViewport({ width: 1024, height: 768 });
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(el.shadowRoot!.querySelector("dialog")).to.equal(null);
    expect(shown(el.querySelector('[href="/docs"]')!)).to.be.true;
  });

  it("never collapses with collapse-below 0, and ignores a malformed breakpoint", async () => {
    await setViewport({ width: 400, height: 700 });
    for (const value of ["0", "}</style><b>"]) {
      const el = await fixture<LoomiNavbar>(
        html`<loomi-navbar collapse-below=${value}><a href="/docs">Docs</a></loomi-navbar>`,
      );
      await settle(el);
      expect(shown(el.querySelector("a")!)).to.be.true;
      expect(el.shadowRoot!.querySelector("b")).to.equal(null);
    }
  });

  it("lets go of the page when removed while open", async () => {
    await setViewport({ width: 400, height: 700 });
    const el = await fixture<LoomiNavbar>(bar());
    await settle(el);
    const opened = oneEvent(el, "loomi-open");
    el.openMenu();
    await opened;
    el.remove();
    expect(document.body.style.overflow).to.equal("");
  });
});
