import { html, fixture, expect } from "@open-wc/testing";
import { sendKeys } from "@web/test-runner-commands";
import "../dist/index.js";
import "../../autocomplete/dist/index.js";

type Modal = HTMLElement & { open: boolean; updateComplete: Promise<boolean>; hide(): void };
const settle = () => new Promise((r) => setTimeout(r, 50));

describe("loomi-modal open attribute", () => {
  it("opens on load like show(), firing loomi-open", async () => {
    const wrap = document.createElement("div");
    document.body.appendChild(wrap);
    const opened = new Promise((r) => document.addEventListener("loomi-open", r, { once: true }));
    wrap.innerHTML = `<loomi-modal name="onload" open>Hi</loomi-modal>`;
    await opened;
    const modal = document.querySelector<Modal>('loomi-modal[name="onload"]')!;
    expect(modal.open).to.be.true;
    expect(modal.parentElement).to.equal(document.body);
    modal.hide();
    await settle();
    wrap.remove();
  });
});

describe("loomi-modal form attribute", () => {
  it("keeps the modal open while the form is invalid, then submits it", async () => {
    const modal = await fixture<Modal>(html`<loomi-modal name="f" form="gap-form">
      <form id="gap-form" action="javascript:void 0">
        <input name="email" required />
      </form>
    </loomi-modal>`);
    modal.open = true;
    await modal.updateComplete;
    await settle();
    const form = document.getElementById("gap-form") as HTMLFormElement;
    let submits = 0;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submits++;
    });
    const ok = () =>
      (modal.shadowRoot!.querySelector('[part~="ok-button"]') as HTMLElement).click();
    ok();
    await settle();
    expect(submits).to.equal(0);
    expect(modal.open).to.be.true;
    (form.querySelector("input") as HTMLInputElement).value = "a@b.co";
    ok();
    await settle();
    expect(submits).to.equal(1);
    expect(modal.open).to.be.false;
  });
});

describe("Escape inside a modal", () => {
  it("closes an open autocomplete list first and leaves the modal open", async () => {
    const modal = await fixture<Modal>(html`<loomi-modal name="esc">
      <loomi-autocomplete label="Area">
        <option value="East Legon">East Legon</option>
        <option value="Cantonments">Cantonments</option>
      </loomi-autocomplete>
    </loomi-modal>`);
    modal.open = true;
    await modal.updateComplete;
    await settle();
    const ac = modal.querySelector("loomi-autocomplete") as HTMLElement & {
      updateComplete: Promise<boolean>;
    };
    const input = ac.shadowRoot!.querySelector("input")!;
    input.focus();
    await sendKeys({ type: "Ea" });
    await ac.updateComplete;
    expect(ac.shadowRoot!.querySelector('[role="listbox"]')).to.exist;
    await sendKeys({ press: "Escape" });
    await settle();
    expect(modal.open, "first Escape keeps the modal open").to.be.true;
    await sendKeys({ press: "Escape" });
    await settle();
    expect(modal.open, "second Escape closes it").to.be.false;
  });
});
