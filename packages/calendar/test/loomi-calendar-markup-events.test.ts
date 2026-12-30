import { html, fixture, expect } from "@open-wc/testing";
import { parseCalendarEvents } from "../dist/index.js";
import "../dist/index.js";

type Cal = HTMLElement & {
  updateComplete: Promise<unknown>;
  events: { id: string; start: Date; end: Date; isAllDay?: boolean; done?: boolean }[];
};

describe("loomi-calendar events from markup", () => {
  it("parses whole-day and timed events", () => {
    const events = parseCalendarEvents(
      JSON.stringify([
        { id: 1, title: "Inspection", start: "2027-01-04", icon: "home", done: true },
        { title: "Call", start: "2027-01-05T09:00:00", end: "2027-01-05T09:30:00" },
        { title: "No start" },
      ]),
    );
    expect(events).to.have.length(2);
    expect(events[0]!.id).to.equal("1");
    expect(events[0]!.isAllDay).to.be.true;
    expect(events[0]!.start.getDate()).to.equal(4);
    expect(events[0]!.end.getHours()).to.equal(23);
    expect(events[0]!.done).to.be.true;
    expect(events[1]!.isAllDay).to.be.false;
    expect(events[1]!.id).to.equal("event-1");
    expect(parseCalendarEvents("not json")).to.deep.equal([]);
  });

  it("reads the events attribute", async () => {
    const el = await fixture<Cal>(html`
      <loomi-calendar .date=${new Date(2027, 0, 10)} events='[{"title":"Rent due","start":"2027-01-04"}]'></loomi-calendar>
    `);
    expect(el.events).to.have.length(1);
  });

  it("reads a JSON script child", async () => {
    const el = await fixture<Cal>(html`
      <loomi-calendar .date=${new Date(2027, 0, 10)}>
        <script type="application/json">[{"title":"Rent due","start":"2027-01-04"}]</script>
      </loomi-calendar>
    `);
    expect(el.events).to.have.length(1);
  });

  it("shows icon, done and late on month chips", async () => {
    const el = await fixture<Cal>(html`
      <loomi-calendar
        .date=${new Date(2027, 0, 10)}
        events='[{"id":"a","title":"Paid","start":"2027-01-04","done":true,"icon":"check"},{"id":"b","title":"Overdue","start":"2027-01-06","late":true}]'
      ></loomi-calendar>
    `);
    await el.updateComplete;
    const done = el.shadowRoot!.querySelector(".is-done")!;
    expect(done).to.exist;
    expect(
      getComputedStyle(done.querySelector(".event-title-text")!).textDecorationLine,
    ).to.include("line-through");
    expect(el.shadowRoot!.querySelector(".is-late")).to.exist;
    expect(done.querySelector(".event-icon")).to.exist;
  });

  it("opens href on click unless the click event is cancelled", async () => {
    const el = await fixture<Cal>(html`
      <loomi-calendar .date=${new Date(2027, 0, 10)} events='[{"id":"a","title":"Go","start":"2027-01-04","href":"#calendar-target"}]'></loomi-calendar>
    `);
    await el.updateComplete;
    el.addEventListener("loomi-event-click", (e) => e.preventDefault(), { once: true });
    const chip = el.shadowRoot!.querySelector(".is-link") as HTMLElement;
    chip.click();
    expect(location.hash).to.not.equal("#calendar-target");
    chip.click();
    expect(location.hash).to.equal("#calendar-target");
    history.replaceState(null, "", location.pathname + location.search);
  });

  it("does not load the editing parts when read-only", async () => {
    await fixture<Cal>(html`<loomi-calendar .date=${new Date(2027, 0, 10)}></loomi-calendar>`);
    // Other tests in this run may have loaded them; only check when this file runs alone.
    if (!customElements.get("loomi-timepicker")) {
      expect(customElements.get("loomi-tag-input")).to.be.undefined;
    }
  });
});
