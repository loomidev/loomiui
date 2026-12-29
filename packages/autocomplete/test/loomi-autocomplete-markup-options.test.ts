import { html, fixture, expect } from "@open-wc/testing";
import { sendKeys } from "@web/test-runner-commands";
import "../dist/index.js";

type Ac = HTMLElement & { value: string; updateComplete: Promise<boolean> };
const listLabels = (ac: Ac) =>
  Array.from(ac.shadowRoot!.querySelectorAll('[role="option"]')).map((o) =>
    o.textContent!.replace(/\s+/g, " ").trim(),
  );

describe("loomi-autocomplete options in markup", () => {
  it("lists <option> children, with descriptions, and follows changes", async () => {
    const ac = await fixture<Ac>(html`<loomi-autocomplete label="Area">
      <option value="East Legon">East Legon</option>
      <option value="Cantonments" data-description="2 homes">Cantonments</option>
    </loomi-autocomplete>`);
    ac.shadowRoot!.querySelector("input")!.focus();
    await sendKeys({ press: "ArrowDown" });
    await ac.updateComplete;
    expect(listLabels(ac)).to.have.length(2);
    expect(listLabels(ac)[1]).to.contain("2 homes");
    const extra = document.createElement("option");
    extra.value = "Osu";
    extra.textContent = "Osu";
    ac.appendChild(extra);
    await new Promise((r) => setTimeout(r));
    await ac.updateComplete;
    expect(listLabels(ac)).to.have.length(3);
  });

  it("submits typed text by default, and blocks it with strict", async () => {
    const form = await fixture<HTMLFormElement>(html`<form>
      <loomi-autocomplete name="area"><option value="osu">Osu</option></loomi-autocomplete>
    </form>`);
    const ac = form.querySelector("loomi-autocomplete") as Ac & { strict: boolean };
    ac.shadowRoot!.querySelector("input")!.focus();
    await sendKeys({ type: "Labone" });
    await ac.updateComplete;
    expect(new FormData(form).get("area")).to.equal("Labone");
    expect(form.checkValidity()).to.be.true;
    ac.strict = true;
    await ac.updateComplete;
    expect(form.checkValidity()).to.be.false;
    ac.value = "osu";
    await ac.updateComplete;
    expect(form.checkValidity()).to.be.true;
  });
});
