import { html, fixture, expect, oneEvent } from "@open-wc/testing";
import "../dist/index.js";
import type { LoomiMap, LoomiMapGeo } from "../dist/index.js";

const square = (id: string, name: string, x: number, y = 0) => ({
  type: "Feature" as const,
  id,
  properties: { name, code: `${id}-code` },
  geometry: {
    type: "Polygon",
    coordinates: [
      [
        [x, y],
        [x + 1, y],
        [x + 1, y + 1],
        [x, y + 1],
        [x, y],
      ],
    ],
  },
});
const geo: LoomiMapGeo = {
  type: "FeatureCollection",
  features: [square("a", "Ashanti", 0), square("b", "Bono", 1), square("c", "Central", 2)],
};
const data = [
  { id: "a", value: 1000 },
  { id: "b", value: 20005 },
];
const regions = (el: LoomiMap) => [...el.shadowRoot!.querySelectorAll<SVGGElement>(".region")];

describe("loomi-map", () => {
  it("shades regions by value and names each one", async () => {
    const el = await fixture<LoomiMap>(
      html`<loomi-map locale="en" .geo=${geo} .data=${data}></loomi-map>`,
    );
    const [a, b, c] = regions(el);
    expect(a.getAttribute("aria-label")).to.equal("Ashanti: 1,000");
    expect(b.getAttribute("aria-label")).to.equal("Bono: 20,005");
    expect(c.getAttribute("aria-label")).to.equal("Central: No data");
    expect(a.getAttribute("fill")).to.contain("primary-100");
    expect(b.getAttribute("fill")).to.contain("primary-900");
    expect(getComputedStyle(b).fill).not.to.equal(getComputedStyle(a).fill);
    expect(el.shadowRoot!.querySelectorAll(".legend li").length).to.equal(6);
    await expect(el).to.be.accessible();
  });

  it("draws north up and fills the width", async () => {
    const el = await fixture<LoomiMap>(html`
      <loomi-map
        .geo=${{ type: "FeatureCollection", features: [square("s", "S", 0, 0), square("n", "N", 0, 1)] }}
      ></loomi-map>
    `);
    const [south, north] = regions(el).map((r) => r.getBoundingClientRect());
    expect(north.top).to.be.lessThan(south.top);
  });

  it("matches data by idKey and formats with valueFormat", async () => {
    const el = await fixture<LoomiMap>(html`
      <loomi-map
        locale="en"
        id-key="code"
        value-format='{"style":"percent"}'
        .geo=${geo}
        .data=${[{ id: "a-code", value: 0.25 }]}
      ></loomi-map>
    `);
    expect(regions(el)[0].getAttribute("aria-label")).to.equal("Ashanti: 25%");
  });

  it("reads quantized TopoJSON, shared and reversed arcs included", async () => {
    const topology: LoomiMapGeo = {
      type: "Topology",
      transform: { scale: [0.5, 0.5], translate: [10, 10] },
      arcs: [
        [
          [2, 0],
          [0, 2],
        ],
        [
          [2, 2],
          [-2, 0],
          [0, -2],
          [2, 0],
        ],
        [
          [2, 2],
          [2, 0],
          [0, -2],
          [-2, 0],
        ],
      ],
      objects: {
        regions: {
          type: "GeometryCollection",
          geometries: [
            { type: "Polygon", id: "l", properties: { name: "Left" }, arcs: [[0, 1]] },
            { type: "Polygon", id: "r", properties: { name: "Right" }, arcs: [[-1, -3]] },
          ],
        },
      },
    };
    const el = await fixture<LoomiMap>(html`<loomi-map .geo=${topology}></loomi-map>`);
    const [left, right] = regions(el).map((r) => r.querySelector("path")!.getBBox());
    expect(left.width).to.be.closeTo(right.width, 0.1);
    expect(left.x + left.width).to.be.closeTo(right.x, 0.1);
    expect(left.height).to.be.closeTo(right.height, 0.1);
  });

  it("reports a chosen region by click and by keyboard", async () => {
    const el = await fixture<LoomiMap>(
      html`<loomi-map selectable .geo=${geo} .data=${data}></loomi-map>`,
    );
    const [a, , c] = regions(el);
    let event = oneEvent(el, "loomi-map-select");
    a.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect((await event).detail).to.include({ id: "a", label: "Ashanti", value: 1000 });
    event = oneEvent(el, "loomi-map-select");
    c.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect((await event).detail.value).to.equal(undefined);
    await el.updateComplete;
    expect(el.selected).to.equal("c");
    expect(c.getAttribute("aria-pressed")).to.equal("true");
    await expect(el).to.be.accessible();
  });

  it("shows a tooltip on hover", async () => {
    const el = await fixture<LoomiMap>(
      html`<loomi-map locale="en" .geo=${geo} .data=${data}></loomi-map>`,
    );
    regions(el)[1].dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, clientX: 100, clientY: 100 }),
    );
    await el.updateComplete;
    const tip = el.shadowRoot!.querySelector(".tooltip")!;
    expect(tip.textContent!.replace(/\s+/g, " ").trim()).to.contain("20,005");
  });

  it("zooms between its limits", async () => {
    const el = await fixture<LoomiMap>(html`<loomi-map zoomable .geo=${geo}></loomi-map>`);
    const width = () =>
      Number(el.shadowRoot!.querySelector("svg.map")!.getAttribute("viewBox")!.split(" ")[2]);
    const [zoomIn, zoomOut] = el.shadowRoot!.querySelectorAll<HTMLButtonElement>(".zoom button");
    expect(width()).to.equal(640);
    expect(zoomOut.disabled).to.equal(true);
    zoomIn.click();
    await el.updateComplete;
    expect(width()).to.equal(320);
    el.resetView();
    await el.updateComplete;
    expect(width()).to.equal(640);
  });

  it("draws boundaries on their own, over tiles", async () => {
    const tile = "data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=#{z}/{x}/{y}";
    const farm = square("f", "Farm 1", -1.6, 6.7);
    const el = await fixture<LoomiMap>(
      html`<loomi-map .features=${farm} tile-url=${tile} attribution="Tiles"></loomi-map>`,
    );
    expect(el.shadowRoot!.querySelector(".boundary")!.getAttribute("aria-label")).to.equal(
      "Farm 1",
    );
    const images = [...el.shadowRoot!.querySelectorAll("image")];
    expect(images.length).to.be.within(1, 30);
    expect(images[0].getAttribute("href")).to.match(/#\d+\/\d+\/\d+$/);
    expect(el.shadowRoot!.querySelector(".attribution")!.textContent).to.equal("Tiles");
    expect(el.shadowRoot!.querySelector(".legend")).to.equal(null);
  });

  it("renders nothing to choose from without data, and doesn't throw", async () => {
    const el = await fixture<LoomiMap>(html`<loomi-map></loomi-map>`);
    expect(regions(el).length).to.equal(0);
  });
});
