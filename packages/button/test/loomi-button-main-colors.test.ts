import { fixture, expect, nextFrame, waitUntil } from "@open-wc/testing";
import { resetMouse, sendMouse } from "@web/test-runner-commands";
import "../dist/index.js";

const root = document.documentElement.style;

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

describe("loomi-button: main button colours", () => {
  const NAMES = ["--loomi-button-bg", "--loomi-button-fg", "--loomi-button-hover"];
  afterEach(async () => {
    for (const name of NAMES) root.removeProperty(name);
    await resetMouse();
  });
  const button = async (markup: string) => {
    const el = (await fixture(markup)).shadowRoot!.querySelector("button")!;
    el.style.transition = "none";
    return el;
  };

  it("recolours only solid buttons with no color", async () => {
    const others = [
      '<loomi-button color="primary">Go</loomi-button>',
      '<loomi-button color="error">Go</loomi-button>',
      '<loomi-button type="secondary">Go</loomi-button>',
      "<loomi-button outline>Go</loomi-button>",
      "<loomi-button inverse>Go</loomi-button>",
    ];
    const before = [];
    for (const markup of others) before.push(colors(await button(markup)));
    expect(colors(await button("<loomi-button>Go</loomi-button>"))).to.deep.equal(before[0]);

    root.setProperty("--loomi-button-bg", "rgb(1, 2, 3)");
    root.setProperty("--loomi-button-fg", "rgb(4, 5, 6)");
    expect(colors(await button("<loomi-button>Go</loomi-button>"))).to.deep.equal([
      "rgb(1, 2, 3)",
      "rgb(4, 5, 6)",
    ]);
    for (const [i, markup] of others.entries()) {
      expect(colors(await button(markup)), markup).to.deep.equal(before[i]);
    }
  });

  it("changes on hover only when --loomi-button-hover is set", async () => {
    const el = await button("<loomi-button>Go</loomi-button>");
    const rest = colors(el)[0];
    await hover(el);
    expect(colors(el)[0], "default hover").to.not.equal(rest);
    root.setProperty("--loomi-button-bg", "rgb(1, 2, 3)");
    expect(colors(el)[0]).to.equal("rgb(1, 2, 3)");
    root.setProperty("--loomi-button-hover", "rgb(7, 8, 9)");
    expect(colors(el)[0]).to.equal("rgb(7, 8, 9)");
  });
});
