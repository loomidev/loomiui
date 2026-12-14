import { html, fixture, expect, nextFrame, waitUntil } from "@open-wc/testing";
import "../dist/loomi-chart.js";
import type { LoomiChart, LoomiChartPoint } from "../dist/index.js";

const series: LoomiChartPoint[] = [
  { label: "Jan", value: 1200 },
  { label: "Feb", value: 5500 },
  { label: "Mar", value: 4200 },
  { label: "Apr", value: 18900 },
];

async function chart(width: number, attrs: Partial<LoomiChart> = {}, style = "") {
  const wrap = await fixture<HTMLElement>(
    html`<div style=${`width:${width}px`}><loomi-chart locale="en" style=${style}></loomi-chart></div>`,
  );
  const el = wrap.querySelector("loomi-chart")!;
  Object.assign(el, { data: series, ...attrs });
  await settle(el);
  return { wrap, el };
}

async function settle(el: LoomiChart) {
  await nextFrame();
  await nextFrame();
  await el.updateComplete;
}

const box = (el: LoomiChart, selector: string) =>
  el.shadowRoot!.querySelector(selector)!.getBoundingClientRect();

describe("loomi-chart size", () => {
  for (const type of ["bar", "line", "area", "scatter", "heatmap"] as const) {
    it(`draws a ${type} chart across a wide container`, async () => {
      const data =
        type === "heatmap"
          ? series.map((d) => ({ ...d, values: [{ label: "Mon", value: d.value }] }))
          : series;
      const { wrap, el } = await chart(1000, { type, data });
      const svg = box(el, "svg");
      expect(svg.height).to.be.closeTo(160, 1);
      const [, , w, h] = el
        .shadowRoot!.querySelector("svg")!
        .getAttribute("viewBox")!
        .split(" ")
        .map(Number);
      expect(w / h).to.be.closeTo(svg.width / svg.height, 0.01);
      const right = wrap.getBoundingClientRect().right;
      const marks = [...el.shadowRoot!.querySelectorAll(".loomi-axis, .loomi-heatmap-cell")];
      const furthest = Math.max(...marks.map((m) => m.getBoundingClientRect().right));
      expect(right - furthest).to.be.within(0, 30);
    });
  }

  it("keeps axis text the same size at every width", async () => {
    const heights: number[] = [];
    for (const width of [300, 600, 1200]) {
      const { el } = await chart(width);
      heights.push(box(el, ".loomi-ylabel").height);
    }
    expect(heights[1]).to.be.closeTo(heights[0], 0.5);
    expect(heights[2]).to.be.closeTo(heights[0], 0.5);
  });

  it("follows its container", async () => {
    const { wrap, el } = await chart(400);
    const before = el.shadowRoot!.querySelector("svg")!.getAttribute("viewBox");
    wrap.style.width = "900px";
    await waitUntil(() => el.shadowRoot!.querySelector("svg")!.getAttribute("viewBox") !== before);
    expect(box(el, ".loomi-axis").width).to.be.greaterThan(780);
  });

  it("still follows its container after being moved", async () => {
    const { wrap, el } = await chart(400);
    const parent = document.createElement("div");
    parent.style.width = "900px";
    wrap.after(parent);
    parent.append(el);
    await settle(el);
    expect(box(el, ".loomi-axis").width).to.be.greaterThan(780);
    parent.remove();
  });

  it("takes its height from --loomi-chart-max-height", async () => {
    const { el } = await chart(1000, {}, "--loomi-chart-max-height:20rem");
    expect(box(el, "svg").height).to.be.closeTo(320, 1);
    const free = await chart(1000, {}, "--loomi-chart-max-height:none");
    expect(box(free.el, "svg").height).to.be.closeTo(412.5, 1);
  });

  it("fits the left space to the y-axis numbers", async () => {
    for (const data of [series, [{ label: "A", value: 5 }]]) {
      const { wrap, el } = await chart(800, { data });
      expect(box(el, ".loomi-ylabel").left).to.be.closeTo(wrap.getBoundingClientRect().left, 1.5);
    }
  });

  it("draws edge to edge with flush", async () => {
    const { wrap, el } = await chart(800, { type: "line", flush: true, showYAxis: false });
    const outer = wrap.getBoundingClientRect();
    const axis = box(el, ".loomi-axis");
    expect(axis.left).to.be.closeTo(outer.left, 1);
    expect(axis.right).to.be.closeTo(outer.right, 1);
    // Firefox rounds SVG text boxes out to whole pixels, hence the 2px.
    for (const label of el.shadowRoot!.querySelectorAll(".loomi-xlabel")) {
      const rect = label.getBoundingClientRect();
      expect(rect.left).to.be.at.least(outer.left - 2);
      expect(rect.right).to.be.at.most(outer.right + 2);
    }
  });

  it("puts the tooltip on the point under the pointer in a wide chart", async () => {
    const { el } = await chart(1000);
    const bars = el.shadowRoot!.querySelectorAll(".loomi-bar-fill");
    const bar = bars[2].getBoundingClientRect();
    el.shadowRoot!.querySelector(".loomi-canvas")!.dispatchEvent(
      new PointerEvent("pointermove", { clientX: bar.left + 2, clientY: bar.top + 5 }),
    );
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".loomi-chart-tip-label")!.textContent).to.equal("Mar");
  });
});
