import { html, fixture, expect } from "@open-wc/testing";
import "../dist/index.js";
import type { LoomiTimelineItem } from "../dist/index.js";

describe("loomi-timeline-item date", () => {
  it("shows slotted date content beside the content", async () => {
    const el = await fixture<LoomiTimelineItem>(html`
      <loomi-timeline-item content="Approved"><span slot="date" id="d">03:09</span></loomi-timeline-item>
    `);
    const slot = el.shadowRoot!.querySelector(".loomi-date-col slot[name=date]") as HTMLSlotElement;
    expect(slot.assignedElements()[0]!.id).to.equal("d");
  });

  it("shows slotted date content on top when stacked", async () => {
    const el = await fixture<LoomiTimelineItem>(html`
      <loomi-timeline-item stacked content="Approved"><span slot="date">03:09</span></loomi-timeline-item>
    `);
    await el.updateComplete;
    const top = el.shadowRoot!.querySelector(".loomi-date-top") as HTMLElement;
    expect(top.hidden).to.be.false;
  });

  it("fits the date column with --loomi-timeline-date-width: auto", async () => {
    const el = await fixture<LoomiTimelineItem>(html`
      <loomi-timeline-item style="--loomi-timeline-date-width:auto;width:400px" date="03:09" content="x"></loomi-timeline-item>
    `);
    const col = el.shadowRoot!.querySelector(".loomi-date-col") as HTMLElement;
    expect(col.getBoundingClientRect().width).to.be.below(60);
    const body = el.shadowRoot!.querySelector(".loomi-body") as HTMLElement;
    expect(body.getBoundingClientRect().width).to.be.above(250);
  });

  it("keeps the 6.5rem column by default", async () => {
    const el = await fixture<LoomiTimelineItem>(
      html`<loomi-timeline-item date="03:09" content="x"></loomi-timeline-item>`,
    );
    const col = el.shadowRoot!.querySelector(".loomi-date-col") as HTMLElement;
    expect(col.getBoundingClientRect().width).to.equal(104);
  });
});
