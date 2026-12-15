import { html, fixture, expect, nextFrame, waitUntil } from "@open-wc/testing";
import { resetMouse, sendMouse } from "@web/test-runner-commands";
import "../../dropmenu/dist/index.js";
import "../../context-menu/dist/index.js";
import "../../select/dist/index.js";
import "../../autocomplete/dist/index.js";
import "../../countries/dist/index.js";
import "../../timezonepicker/dist/index.js";

const root = document.documentElement.style;
const VARS = {
  "--loomi-option-hover-bg": "rgb(1, 2, 3)",
  "--loomi-option-hover-fg": "rgb(4, 5, 6)",
  "--loomi-option-destructive-hover-bg": "rgb(7, 8, 9)",
  "--loomi-option-destructive-hover-fg": "rgb(10, 11, 12)",
};

const colors = (el: Element) => {
  const style = getComputedStyle(el);
  return [style.backgroundColor, style.color];
};

async function hover(el: Element): Promise<void> {
  (el as HTMLElement).style.transition = "none";
  el.scrollIntoView({ block: "center" });
  const box = el.getBoundingClientRect();
  await sendMouse({
    type: "move",
    position: [Math.round(box.x + box.width / 2), Math.round(box.y + box.height / 2)],
  });
  await waitUntil(() => el.matches(":hover"), "pointer is over the element");
  await nextFrame();
}

/** A highlighted option row, built from the component's own class names. */
async function activeOption(tag: string): Promise<Element> {
  const host = await fixture(`<${tag}></${tag}>`);
  const option = document.createElement("div");
  option.className = "loomi-option active";
  host.shadowRoot!.append(option);
  return option;
}

describe("--loomi-option-hover-*", () => {
  afterEach(async () => {
    for (const name of Object.keys(VARS)) root.removeProperty(name);
    await resetMouse();
  });
  const set = () => {
    for (const [name, value] of Object.entries(VARS)) root.setProperty(name, value);
  };

  for (const tag of [
    "loomi-select",
    "loomi-autocomplete",
    "loomi-countries",
    "loomi-timezonepicker",
  ]) {
    it(`colours the highlighted option in <${tag}>`, async () => {
      const option = await activeOption(tag);
      expect(colors(option)[1], "default text").to.equal("rgb(255, 255, 255)");
      set();
      expect(colors(option)).to.deep.equal(["rgb(1, 2, 3)", "rgb(4, 5, 6)"]);
    });
  }

  for (const tag of ["loomi-dropmenu-item", "loomi-context-menu-item"]) {
    it(`colours the item under the pointer in <${tag}>`, async () => {
      const host = await fixture(`<${tag}>Edit</${tag}>`);
      const item = host.shadowRoot!.querySelector(".loomi-item")!;
      await hover(item);
      expect(colors(item)[1], "default text").to.equal("rgb(255, 255, 255)");
      set();
      expect(colors(item)).to.deep.equal(["rgb(1, 2, 3)", "rgb(4, 5, 6)"]);
    });
  }

  it("gives destructive items their own pair", async () => {
    set();
    const host = await fixture(
      html`<loomi-dropmenu-item variant="destructive">Delete</loomi-dropmenu-item>`,
    );
    const item = host.shadowRoot!.querySelector(".loomi-item")!;
    await hover(item);
    expect(colors(item)).to.deep.equal(["rgb(7, 8, 9)", "rgb(10, 11, 12)"]);
  });
});
