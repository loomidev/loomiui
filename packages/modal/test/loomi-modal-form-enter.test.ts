import { html, fixture, expect } from "@open-wc/testing";
import { sendKeys } from "@web/test-runner-commands";
import "../dist/index.js";
import "../../input/dist/index.js";
import type { LoomiModal } from "../dist/index.js";

describe("loomi-modal form: Enter", () => {
  it("submits a two-field form on Enter and closes like OK", async () => {
    const modal = await fixture<LoomiModal>(html`
      <loomi-modal title="Invite" form="enter-form">
        <form id="enter-form" action="javascript:void 0">
          <loomi-input name="first" label="First"></loomi-input>
          <input name="last" />
        </form>
      </loomi-modal>
    `);
    const form = document.getElementById("enter-form") as HTMLFormElement;
    let submits = 0;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submits++;
    });
    let oks = 0;
    modal.addEventListener("loomi-ok", () => oks++);
    modal.show();
    await modal.updateComplete;
    expect(form.querySelector("[data-loomi-modal-submit]")).to.exist;

    (form.querySelector("input[name=last]") as HTMLInputElement).focus();
    await sendKeys({ press: "Enter" });
    await new Promise((r) => setTimeout(r, 0));
    expect(submits).to.equal(1);
    expect(oks).to.equal(1);
    expect(modal.open).to.be.false;
    await modal.updateComplete;
    expect(form.querySelector("[data-loomi-modal-submit]")).to.be.null;
  });

  it("submits from a Loomi field too", async () => {
    const modal = await fixture<LoomiModal>(html`
      <loomi-modal title="Invite" form="enter-form-2">
        <form id="enter-form-2" action="javascript:void 0">
          <loomi-input name="first" label="First"></loomi-input>
          <loomi-input name="last" label="Last"></loomi-input>
        </form>
      </loomi-modal>
    `);
    const form = document.getElementById("enter-form-2") as HTMLFormElement;
    let submits = 0;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submits++;
    });
    modal.show();
    await modal.updateComplete;
    const input = form.querySelectorAll("loomi-input")[1]!.shadowRoot!.querySelector("input")!;
    input.focus();
    await sendKeys({ press: "Enter" });
    await new Promise((r) => setTimeout(r, 0));
    expect(submits).to.equal(1);
    expect(modal.open).to.be.false;
  });

  it("leaves a form with its own submit button alone", async () => {
    const modal = await fixture<LoomiModal>(html`
      <loomi-modal title="Invite" form="enter-form-3">
        <form id="enter-form-3"><button type="submit">Go</button></form>
      </loomi-modal>
    `);
    modal.show();
    await modal.updateComplete;
    expect(document.querySelector("#enter-form-3 [data-loomi-modal-submit]")).to.be.null;
  });
});

describe("loomi-modal opening position", () => {
  it("opens at the top even when the first focusable control is far down", async () => {
    const modal = await fixture<LoomiModal>(html`
      <loomi-modal title="Long form">
        <div style="height:2000px">Intro</div>
        <button id="far">Save</button>
      </loomi-modal>
    `);
    modal.show();
    await modal.updateComplete;
    await new Promise((r) => setTimeout(r, 50));
    const content = modal.shadowRoot!.querySelector(".loomi-content") as HTMLElement;
    expect(content.scrollTop).to.equal(0);
  });
});
