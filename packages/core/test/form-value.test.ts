import { html, fixture, expect } from "@open-wc/testing";
import "../../input/dist/index.js";
import "../../textarea/dist/index.js";
import "../../toggle/dist/index.js";
import "../../select/dist/index.js";

describe("formValue and values set from script", () => {
  it("sends a value set from script with the form straight away, firing no events", async () => {
    const form = await fixture<HTMLFormElement>(html`<form>
      <loomi-input name="wifi"></loomi-input>
      <loomi-textarea name="rules"></loomi-textarea>
    </form>`);
    const input = form.querySelector("loomi-input") as HTMLElement & { value: string };
    const textarea = form.querySelector("loomi-textarea") as HTMLElement & { value: string };
    await (input as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    const events: string[] = [];
    input.addEventListener("input", () => events.push("input"));
    input.addEventListener("change", () => events.push("change"));
    input.value = "Home-5G";
    textarea.value = "No parties";
    const data = new FormData(form);
    expect(data.get("wifi")).to.equal("Home-5G");
    expect(data.get("rules")).to.equal("No parties");
    expect(events).to.deep.equal([]);
  });

  it("reads back as a string, an array, or null", async () => {
    const form = await fixture<HTMLFormElement>(html`<form>
      <loomi-input name="a" value="x"></loomi-input>
      <loomi-toggle name="b" value="yes"></loomi-toggle>
      <loomi-select name="c" multiple selected-value="1,2" data='[{"label":"One","value":"1"},{"label":"Two","value":"2"}]'></loomi-select>
    </form>`);
    const [input, toggle, select] = [...form.children] as (HTMLElement & {
      formValue: unknown;
      updateComplete: Promise<unknown>;
      checked?: boolean;
    })[];
    await Promise.all([input.updateComplete, toggle.updateComplete, select.updateComplete]);
    expect(input.formValue).to.equal("x");
    expect(toggle.formValue).to.equal(null);
    toggle.checked = true;
    expect(toggle.formValue).to.equal("yes");
    expect(select.formValue).to.deep.equal(["1", "2"]);
  });
});
