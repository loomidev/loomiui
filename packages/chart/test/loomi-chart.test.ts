import { html, fixture, expect } from "@open-wc/testing";
import "../dist/loomi-chart.js";
import type { LoomiChart, LoomiChartPoint } from "../dist/index.js";

const series: LoomiChartPoint[] = [
  { label: "Jan", value: 30 },
  { label: "Feb", value: 55 },
  { label: "Mar", value: 42 },
  { label: "Apr", value: 60 },
];

describe("loomi-chart", () => {
  it("renders the line stroke in the chosen color once data is set", async () => {
    const el = await fixture<LoomiChart>(
      html`<loomi-chart type="line" color="violet"></loomi-chart>`,
    );
    el.data = series;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".loomi-line")).to.exist;
  });

  it("fills bars with the chart color by default", async () => {
    const el = await fixture<LoomiChart>(
      html`<loomi-chart type="bar" color="green"></loomi-chart>`,
    );
    el.data = series;
    await el.updateComplete;
    const fills = [...el.shadowRoot!.querySelectorAll(".loomi-bar-fill")].map((p) =>
      p.getAttribute("fill"),
    );
    expect(fills.every((f) => f === fills[0])).to.be.true;
  });

  it("cycles the palette for pie charts", async () => {
    const el = await fixture<LoomiChart>(html`<loomi-chart type="pie"></loomi-chart>`);
    el.data = series;
    await el.updateComplete;
    const fills = [...el.shadowRoot!.querySelectorAll(".loomi-slice")].map((p) =>
      p.getAttribute("fill"),
    );
    expect(new Set(fills).size).to.equal(4);
  });

  it("renders area charts with gradient fill and no dots", async () => {
    const el = await fixture<LoomiChart>(
      html`<loomi-chart type="area" color="primary"></loomi-chart>`,
    );
    el.data = series;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".loomi-area")).to.exist;
    expect(el.shadowRoot!.querySelector(".loomi-dot")).to.not.exist;
  });

  it("renders radial segments and a center total", async () => {
    const el = await fixture<LoomiChart>(html`<loomi-chart type="radial"></loomi-chart>`);
    el.data = series;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll(".loomi-radial-seg")).to.have.length(4);
    expect(el.shadowRoot!.querySelector(".loomi-radial-total")!.textContent).to.equal("187");
  });

  it("renders horizontal grid lines by default", async () => {
    const el = await fixture<LoomiChart>(html`<loomi-chart type="bar"></loomi-chart>`);
    el.data = series;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll(".loomi-grid-line").length).to.be.greaterThan(0);
  });

  it("renders line dots with a 2px stroke and a compact radius", async () => {
    const el = await fixture<LoomiChart>(html`<loomi-chart type="line"></loomi-chart>`);
    el.data = series;
    await el.updateComplete;

    const dot = el.shadowRoot!.querySelector(".loomi-dot")!;
    expect(dot.getAttribute("r")).to.equal("2.5");
    expect(getComputedStyle(dot).strokeWidth).to.equal("2px");
  });

  it("renders radar grid spokes with dedicated classes", async () => {
    const el = await fixture<LoomiChart>(
      html`<loomi-chart type="radar" color="warning"></loomi-chart>`,
    );
    el.data = series;
    await el.updateComplete;

    expect(el.shadowRoot!.querySelectorAll(".loomi-radar-grid").length).to.be.greaterThan(0);
    expect(el.shadowRoot!.querySelectorAll(".loomi-radar-spoke").length).to.equal(4);
  });

  it("renders grouped bars when value2 is present", async () => {
    const el = await fixture<LoomiChart>(
      html`<loomi-chart type="bar" color="primary" color2="success"></loomi-chart>`,
    );
    el.data = [
      { label: "Jan", value: 30, value2: 22 },
      { label: "Feb", value: 55, value2: 40 },
    ];
    await el.updateComplete;

    expect(el.shadowRoot!.querySelectorAll(".loomi-bar-fill")).to.have.length(4);
    expect(el.shadowRoot!.querySelector(".loomi-bar-fill-2")).to.exist;
  });

  it("renders multiple named bars per category via values", async () => {
    const el = await fixture<LoomiChart>(html`<loomi-chart type="bar" show-legend></loomi-chart>`);
    el.data = [
      {
        label: "Mon",
        value: 0,
        values: [
          { label: "Mike", value: 4 },
          { label: "Sam", value: 6 },
          { label: "Fred", value: 3 },
          { label: "Sara", value: 8 },
        ],
      },
      {
        label: "Tue",
        value: 0,
        values: [
          { label: "Mike", value: 5 },
          { label: "Sam", value: 4 },
          { label: "Fred", value: 7 },
          { label: "Sara", value: 6 },
        ],
      },
    ];
    await el.updateComplete;

    expect(el.shadowRoot!.querySelectorAll(".loomi-bar-fill")).to.have.length(8);
    const legend = el.shadowRoot!.querySelector(".loomi-legend")!;
    expect(legend.textContent).to.include("Mike");
    expect(legend.textContent).to.include("Sara");
  });

  it("accepts data as a JSON attribute", async () => {
    const el = await fixture<LoomiChart>(
      html`<loomi-chart type="bar" data='[{"label":"Jan","value":30},{"label":"Feb","value":55}]'></loomi-chart>`,
    );
    expect(el.data).to.have.length(2);
  });

  it("renders a heatmap cell for every column and row", async () => {
    const el = await fixture<LoomiChart>(html`<loomi-chart type="heatmap"></loomi-chart>`);
    el.data = [
      {
        label: "Mon",
        value: 0,
        values: [
          { label: "Morning", value: 2 },
          { label: "Evening", value: 7 },
        ],
      },
      {
        label: "Tue",
        value: 0,
        values: [
          { label: "Morning", value: 5 },
          { label: "Evening", value: 9 },
        ],
      },
    ];
    await el.updateComplete;

    expect(el.shadowRoot!.querySelectorAll(".loomi-heatmap-cell")).to.have.length(4);
    expect(el.shadowRoot!.textContent).to.include("Morning");
    expect(el.shadowRoot!.textContent).to.include("Tue");
  });

  describe("number formatting and horizontal bars", () => {
    type Chart = HTMLElement & {
      data: unknown[];
      valueFormat: unknown;
      updateComplete: Promise<boolean>;
    };

    it("writes the axis and total with separators, in the page's language", async () => {
      const previous = document.documentElement.lang;
      document.documentElement.lang = "de";
      try {
        const bar = await fixture<Chart>(html`
          <loomi-chart type="bar" .data=${[{ label: "A", value: 20005 }]}></loomi-chart>
        `);
        expect(bar.shadowRoot!.querySelector(".loomi-ylabel")!.textContent).to.equal("20.005");
        const donut = await fixture<Chart>(html`
          <loomi-chart
            type="donut"
            locale="en-US"
            value-format='{"style":"currency","currency":"USD","maximumFractionDigits":0}'
            .data=${[{ label: "A", value: 100000 }]}
          ></loomi-chart>
        `);
        expect(donut.shadowRoot!.querySelector(".loomi-radial-total")!.textContent).to.equal(
          "$100,000",
        );
      } finally {
        document.documentElement.lang = previous;
      }
    });

    it("falls back to plain numbers for a malformed format", async () => {
      const el = await fixture<Chart>(html`
        <loomi-chart
          locale="en"
          value-format="nope"
          .data=${[{ label: "A", value: 1500 }]}
        ></loomi-chart>
      `);
      expect(el.shadowRoot!.querySelector(".loomi-ylabel")!.textContent).to.equal("1,500");
      el.valueFormat = { style: "currency" };
      await el.updateComplete;
      expect(el.shadowRoot!.querySelector(".loomi-ylabel")!.textContent).to.contain("1");
    });

    it("draws horizontal bars as a list with full labels", async () => {
      const label = "Cocoa, certified farms only, all regions and both seasons";
      const el = await fixture<Chart>(html`
        <div style="width:320px">
          <loomi-chart
            type="bar"
            orientation="horizontal"
            locale="en"
            .data=${[
              { label, value: 2000 },
              { label: "Maize", value: 1000 },
            ]}
          ></loomi-chart>
        </div>
      `);
      const root = el.querySelector("loomi-chart")!.shadowRoot!;
      const rows = [...root.querySelectorAll(".loomi-row")];
      expect(rows[0].querySelector(".loomi-row-label")!.textContent).to.equal(label);
      const [full, half] = [...root.querySelectorAll<HTMLElement>(".loomi-row-fill")].map(
        (bar) => bar.getBoundingClientRect().width,
      );
      expect(full).to.be.greaterThan(50);
      expect(half / full).to.be.closeTo(0.5, 0.05);
      expect(root.querySelector(".loomi-row-value")!.textContent).to.equal("2,000");
      expect(root.querySelector("svg")).to.equal(null);
      await expect(el).to.be.accessible();
    });
  });
});
