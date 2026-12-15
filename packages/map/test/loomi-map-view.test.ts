import { html, fixture, expect } from "@open-wc/testing";
import { sendKeys } from "@web/test-runner-commands";
import "../dist/index.js";
import type { LoomiMap, LoomiMapGeo } from "../dist/index.js";

const square = (id: string, x: number, y = 0, size = 1) => ({
  type: "Feature" as const,
  id,
  properties: { name: id.toUpperCase() },
  geometry: {
    type: "Polygon",
    coordinates: [
      [
        [x, y],
        [x + size, y],
        [x + size, y + size],
        [x, y + size],
        [x, y],
      ],
    ],
  },
});
const grid: LoomiMapGeo = {
  type: "FeatureCollection",
  // a b
  // c d   (north up: a and b are the northern row)
  features: [square("a", 0, 1), square("b", 1, 1), square("c", 0, 0), square("d", 1, 0)],
};
const tile = "data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=#{z}/{x}/{y}";
const groups = (el: LoomiMap) => [...el.shadowRoot!.querySelectorAll<SVGGElement>("g[data-index]")];
const focusedId = (el: LoomiMap) =>
  (el.shadowRoot!.activeElement as SVGGElement | null)?.getAttribute("aria-label")?.split(":")[0];
const viewBox = (el: LoomiMap) =>
  el.shadowRoot!.querySelector("svg.map")!.getAttribute("viewBox")!.split(" ").map(Number);

describe("loomi-map view and keyboard", () => {
  it("makes selectable regions one tab stop, moved with arrow keys", async () => {
    const el = await fixture<LoomiMap>(html`<loomi-map selectable .geo=${grid}></loomi-map>`);
    expect(groups(el).map((g) => g.getAttribute("tabindex"))).to.deep.equal([
      "0",
      "-1",
      "-1",
      "-1",
    ]);
    groups(el)[0].focus();
    await sendKeys({ press: "ArrowRight" });
    await el.updateComplete;
    expect(focusedId(el)).to.equal("B");
    await sendKeys({ press: "ArrowDown" });
    await el.updateComplete;
    expect(focusedId(el)).to.equal("D");
    await sendKeys({ press: "ArrowLeft" });
    await el.updateComplete;
    expect(focusedId(el)).to.equal("C");
    await sendKeys({ press: "Home" });
    await el.updateComplete;
    expect(focusedId(el)).to.equal("A");
    expect(groups(el).filter((g) => g.getAttribute("tabindex") === "0").length).to.equal(1);
  });

  it("puts the tab stop on the chosen region", async () => {
    const el = await fixture<LoomiMap>(
      html`<loomi-map selectable selected="d" .geo=${grid}></loomi-map>`,
    );
    expect(groups(el)[3].getAttribute("tabindex")).to.equal("0");
  });

  it("fits a bounds area around the shapes, and more padding", async () => {
    const farm = square("f", -1.6, 6.7, 0.001);
    const tight = await fixture<LoomiMap>(html`<loomi-map .features=${farm}></loomi-map>`);
    const wide = await fixture<LoomiMap>(
      html`<loomi-map .features=${farm} .bounds=${[-1.61, 6.69, -1.59, 6.71]}></loomi-map>`,
    );
    const size = (el: LoomiMap) =>
      el.shadowRoot!.querySelector("path")!.getBoundingClientRect().width;
    expect(size(wide)).to.be.lessThan(size(tight) / 5);
    const padded = await fixture<LoomiMap>(
      html`<loomi-map padding="20" .features=${farm}></loomi-map>`,
    );
    expect(size(padded)).to.be.lessThan(size(tight));
  });

  it("caps the tile level at max-tile-zoom", async () => {
    const farm = square("f", -1.6, 6.7, 0.0005);
    const el = await fixture<LoomiMap>(
      html`<loomi-map .features=${farm} tile-url=${tile} max-tile-zoom="15"></loomi-map>`,
    );
    const levels = [...el.shadowRoot!.querySelectorAll("image")].map((i) =>
      Number(i.getAttribute("href")!.split("#")[1].split("/")[0]),
    );
    expect(levels.length).to.be.greaterThan(0);
    expect(Math.max(...levels)).to.equal(15);
  });

  it("covers the strips beside a height-capped drawing with tiles", async () => {
    const farm = square("f", -1.6, 6.7, 0.01);
    const el = await fixture<LoomiMap>(html`
      <div style="width:900px">
        <loomi-map
          style="--loomi-map-max-height:8rem"
          zoomable
          .features=${farm}
          tile-url=${tile}
        ></loomi-map>
      </div>
    `).then((d) => d.querySelector("loomi-map") as LoomiMap);
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 50)));
    await el.updateComplete;
    el.zoomIn();
    await el.updateComplete;
    const [x, , w] = viewBox(el);
    const images = [...el.shadowRoot!.querySelectorAll("image")];
    const left = Math.min(...images.map((i) => Number(i.getAttribute("x"))));
    const right = Math.max(
      ...images.map((i) => Number(i.getAttribute("x")) + Number(i.getAttribute("width"))),
    );
    // The drawing is far wider than the viewBox's proportions, so tiles must reach past it.
    expect(left).to.be.lessThan(x - w / 2);
    expect(right).to.be.greaterThan(x + w + w / 2);
  });
});
