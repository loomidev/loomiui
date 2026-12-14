import { html, fixture, expect, oneEvent, nextFrame } from "@open-wc/testing";
import "../dist/index.js";
import type { LoomiCalendar } from "../dist/index.js";

const MARCH = new Date(2026, 2, 15);

const EVENTS = [
  {
    id: "standup",
    title: "Standup",
    start: new Date(2026, 2, 16, 9, 0),
    end: new Date(2026, 2, 16, 9, 30),
  },
  {
    id: "review",
    title: "Design review",
    start: new Date(2026, 2, 17, 14, 0),
    end: new Date(2026, 2, 17, 15, 0),
    description: "Go through the new pickers",
  },
];

async function calendar(overrides: Partial<LoomiCalendar> = {}): Promise<LoomiCalendar> {
  const el = await fixture<LoomiCalendar>(
    html`<loomi-calendar .date=${MARCH} .events=${EVENTS}></loomi-calendar>`,
  );
  Object.assign(el, overrides);
  await el.updateComplete;
  await nextFrame();
  return el;
}

const text = (el: LoomiCalendar): string => el.shadowRoot!.textContent ?? "";

describe("loomi-calendar", () => {
  it("renders the shell with a toolbar", async () => {
    const el = await fixture(html`<loomi-calendar></loomi-calendar>`);
    expect(el.shadowRoot!.querySelector(".shell")).to.exist;
  });

  describe("views", () => {
    it("renders the month grid by default", async () => {
      const el = await calendar();
      expect(el.view).to.equal("month");
      expect(el.shadowRoot!.querySelector(".month-view")).to.exist;
      // Weekends are hidden by default, so a default month is a five-column work week.
      expect(el.shadowRoot!.querySelectorAll(".weekday")).to.have.lengthOf(5);
    });

    it("switches to the agenda view and lists events there", async () => {
      const el = await calendar({ view: "agenda" } as Partial<LoomiCalendar>);
      expect(el.shadowRoot!.querySelector(".agenda-view")).to.exist;
      expect(text(el)).to.contain("Design review");
    });

    it("switches to a time grid for week and day", async () => {
      const week = await calendar({ view: "week" } as Partial<LoomiCalendar>);
      // The time grid reuses the month-view class and adds time-view alongside it.
      expect(week.shadowRoot!.querySelector(".time-view")).to.exist;

      const day = await calendar({ view: "day" } as Partial<LoomiCalendar>);
      expect(day.shadowRoot!.querySelector(".time-view")).to.exist;
    });

    it("adds the weekend columns when show-weekends is on", async () => {
      const el = await calendar({ showWeekends: true } as Partial<LoomiCalendar>);
      expect(el.shadowRoot!.querySelectorAll(".weekday")).to.have.lengthOf(7);
    });
  });

  describe("events", () => {
    it("shows event titles in the month grid", async () => {
      const el = await calendar();
      expect(text(el)).to.contain("Standup");
    });

    it("re-renders when the events array is replaced", async () => {
      const el = await calendar();
      expect(text(el)).to.contain("Standup");

      el.events = [
        {
          id: "new",
          title: "Retro",
          start: new Date(2026, 2, 18, 10),
          end: new Date(2026, 2, 18, 11),
        },
      ] as LoomiCalendar["events"];
      await el.updateComplete;

      expect(text(el)).to.contain("Retro");
      expect(text(el), "the old event is gone").to.not.contain("Standup");
    });

    it("emits loomi-event-click with the clicked event", async () => {
      const el = await calendar({ view: "agenda" } as Partial<LoomiCalendar>);
      const item = el.shadowRoot!.querySelector(".agenda-item") as HTMLElement;
      expect(item, "an agenda row is rendered").to.exist;

      setTimeout(() => item.click());
      const event = (await oneEvent(el, "loomi-event-click")) as CustomEvent;
      expect(event.detail.event.id).to.be.a("string");
    });
  });

  describe("locale and timezone", () => {
    it("renders weekday headings in the configured locale", async () => {
      const en = await calendar({ locale: "en" } as Partial<LoomiCalendar>);
      const fr = await calendar({ locale: "fr" } as Partial<LoomiCalendar>);
      const heading = (el: LoomiCalendar) =>
        el.shadowRoot!.querySelector(".weekday")!.textContent!.trim();
      expect(heading(fr), "French headings differ from English").to.not.equal(heading(en));
    });

    it("starts the week on the configured day", async () => {
      // Only observable with weekends shown: hide them and both orders start on Monday.
      const sunday = await calendar({
        weekStarts: "sunday",
        showWeekends: true,
      } as Partial<LoomiCalendar>);
      const monday = await calendar({
        weekStarts: "monday",
        showWeekends: true,
      } as Partial<LoomiCalendar>);
      const first = (el: LoomiCalendar) =>
        el.shadowRoot!.querySelector(".weekday")!.textContent!.trim();
      expect(first(sunday)).to.not.equal(first(monday));
      expect(first(monday)).to.equal("Mo");
    });
  });

  describe("chrome", () => {
    it("exposes the sidebar only when enabled", async () => {
      const off = await calendar({ showSidebar: false } as Partial<LoomiCalendar>);
      expect(off.shadowRoot!.querySelector(".shell")!.classList.contains("has-sidebar")).to.be
        .false;

      const on = await calendar({ showSidebar: true } as Partial<LoomiCalendar>);
      expect(on.shadowRoot!.querySelector(".shell")!.classList.contains("has-sidebar")).to.be.true;
    });

    it("reflects view so it can be styled from the light DOM", async () => {
      const el = await calendar({ view: "agenda" } as Partial<LoomiCalendar>);
      expect(el.getAttribute("view")).to.equal("agenda");
    });

    it("names its context menu for assistive technology", async () => {
      const el = await calendar();
      const menu = el.shadowRoot!.querySelector("loomi-context-menu");
      expect(menu, "the calendar renders a context menu").to.exist;
      expect(menu!.getAttribute("label")).to.be.a("string").and.not.be.empty;
    });
  });

  describe("responsive toolbar (gap 19)", () => {
    async function sized(width: number, attrs = "") {
      const wrapper = await fixture<HTMLDivElement>(
        `<div style="width:${width}px"><loomi-calendar ${attrs}></loomi-calendar></div>`,
      );
      const el = wrapper.querySelector("loomi-calendar") as LoomiCalendar;
      el.date = MARCH;
      el.events = EVENTS as LoomiCalendar["events"];
      await el.updateComplete;
      // compact-view settles on the first ResizeObserver callback.
      await nextFrame();
      await nextFrame();
      await el.updateComplete;
      return el;
    }
    const part = (el: LoomiCalendar, name: string) =>
      el.shadowRoot!.querySelector(`[part~="${name}"]`) as HTMLElement;

    it("wraps the title onto its own row at phone width", async () => {
      const el = await sized(375, "editable");
      const title = part(el, "title").getBoundingClientRect();
      const end = part(el, "toolbar-end").getBoundingClientRect();
      expect(end.top, "navigation sits below the title").to.be.at.least(title.bottom - 1);
      expect(part(el, "title").scrollWidth).to.be.at.most(part(el, "title").clientWidth + 1);
    });

    it("keeps one row on a wide calendar", async () => {
      const el = await sized(1024);
      const start = part(el, "toolbar-start").getBoundingClientRect();
      const end = part(el, "toolbar-end").getBoundingClientRect();
      expect(Math.abs(start.top - end.top)).to.be.below(12);
    });

    it("exposes toolbar parts", async () => {
      const el = await sized(1024);
      for (const name of ["toolbar", "toolbar-start", "toolbar-end", "title"]) {
        expect(part(el, name), name).to.exist;
      }
    });

    it("opens a narrow calendar in its compact view", async () => {
      const narrow = await sized(375, 'compact-view="agenda"');
      expect(narrow.view).to.equal("agenda");
      const wide = await sized(1024, 'compact-view="agenda"');
      expect(wide.view).to.equal("month");
      const explicit = await sized(375, 'compact-view="agenda" view="week"');
      expect(explicit.view, "an explicit view wins").to.equal("week");
    });
  });

  describe("dragging", () => {
    // Firefox throws when asked to capture a pointer that isn't really pressed, which a
    // scripted one never is.
    const { setPointerCapture } = Element.prototype;
    before(() => {
      Element.prototype.setPointerCapture = () => {};
    });
    after(() => {
      Element.prototype.setPointerCapture = setPointerCapture;
    });

    const center = (node: Element) => {
      const r = node.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };
    const pointer = (target: EventTarget, type: string, x: number, y: number) =>
      target.dispatchEvent(
        new PointerEvent(type, {
          pointerId: 1,
          button: 0,
          buttons: type === "pointerup" ? 0 : 1,
          clientX: x,
          clientY: y,
          bubbles: true,
          composed: true,
        }),
      );
    const record = (el: LoomiCalendar) => {
      const changes: CustomEvent[] = [];
      const clicks: CustomEvent[] = [];
      el.addEventListener("loomi-event-change", (e) => changes.push(e as CustomEvent));
      el.addEventListener("loomi-event-click", (e) => clicks.push(e as CustomEvent));
      return { changes, clicks };
    };
    async function drag(el: LoomiCalendar, node: Element, to: { x: number; y: number }) {
      const from = center(node);
      pointer(node, "pointerdown", from.x, from.y);
      pointer(window, "pointermove", (from.x + to.x) / 2, (from.y + to.y) / 2);
      pointer(window, "pointermove", to.x, to.y);
      pointer(window, "pointerup", to.x, to.y);
      (node as HTMLElement).click();
      await el.updateComplete;
    }

    describe("month view across weeks (gap 20)", () => {
      const ALL_DAY = [
        {
          id: "trip",
          title: "Trip",
          start: new Date(2026, 2, 4),
          end: new Date(2026, 2, 4, 23, 59),
          isAllDay: true,
        },
      ];
      async function month() {
        const el = await fixture<LoomiCalendar>(
          html`<loomi-calendar editable show-weekends .date=${MARCH} .events=${ALL_DAY} style="width:900px;height:700px"></loomi-calendar>`,
        );
        await el.updateComplete;
        await nextFrame();
        return el;
      }
      const cell = (el: LoomiCalendar, day: number, otherMonth = false) =>
        Array.from(el.shadowRoot!.querySelectorAll(".month-cell")).find(
          (c) =>
            c.classList.contains("other-month") === otherMonth &&
            c.querySelector(".day-num")!.textContent!.trim() === String(day),
        )!;
      const event = (el: LoomiCalendar) => el.shadowRoot!.querySelector(".spanning-event")!;

      it("drops on a day in another week row", async () => {
        const el = await month();
        const { changes } = record(el);
        await drag(el, event(el), center(cell(el, 20)));
        expect(changes).to.have.lengthOf(1);
        const start = changes[0].detail.event.start as Date;
        expect([start.getMonth(), start.getDate()]).to.deep.equal([2, 20]);
      });

      it("drops on a next-month day shown in the grid", async () => {
        const el = await month();
        const { changes } = record(el);
        await drag(el, event(el), center(cell(el, 2, true)));
        const start = changes[0].detail.event.start as Date;
        expect([start.getMonth(), start.getDate()]).to.deep.equal([3, 2]);
      });

      it("still moves within the same row", async () => {
        const el = await month();
        const { changes } = record(el);
        await drag(el, event(el), center(cell(el, 6)));
        expect((changes[0].detail.event.start as Date).getDate()).to.equal(6);
      });
    });

    describe("month view spanning lanes", () => {
      const allDay = (id: string, from: number, to = from) => ({
        id,
        title: id,
        start: new Date(2026, 2, from),
        end: new Date(2026, 2, to, 23, 59),
        isAllDay: true,
      });
      const timed = (id: string, day: number, hour: number) => ({
        id,
        title: id,
        start: new Date(2026, 2, day, hour),
        end: new Date(2026, 2, day, hour + 1),
      });
      async function month(events: object[], height = 700) {
        const el = await fixture<LoomiCalendar>(
          html`<loomi-calendar editable show-weekends .date=${MARCH} .events=${events as LoomiCalendar["events"]} style=${`width:900px;height:${height}px`}></loomi-calendar>`,
        );
        await el.updateComplete;
        await nextFrame();
        return el;
      }
      const cell = (el: LoomiCalendar, day: number) =>
        Array.from(el.shadowRoot!.querySelectorAll(".month-cell:not(.other-month)")).find(
          (c) => c.querySelector(".day-num")!.textContent!.trim() === String(day),
        )!;
      const spanning = (el: LoomiCalendar, title: string) =>
        Array.from(el.shadowRoot!.querySelectorAll(".spanning-event")).find((n) =>
          n.textContent!.includes(title),
        )!;
      const box = (node: Element) => node.getBoundingClientRect();

      it("draws an all-day event under its day number, inside its cell", async () => {
        const el = await month([allDay("Holiday", 16), timed("Standup", 16, 9)]);
        const day = cell(el, 16);
        const event = box(spanning(el, "Holiday"));
        expect(event.top).to.be.at.least(box(day.querySelector(".day-num")!).bottom);
        expect(event.left).to.be.at.least(box(day).left);
        expect(event.right).to.be.at.most(box(day).right);
        expect(event.bottom).to.be.at.most(box(day).bottom);
        const pill = box(day.querySelector(".event-pill")!);
        expect(pill.top, "timed events follow the lanes").to.be.at.least(event.bottom);
      });

      it("grows a week to fit its lanes and events instead of covering the next one", async () => {
        const el = await month(
          [
            allDay("Retreat", 16, 18),
            allDay("Audit", 17, 19),
            ...[9, 10, 11, 12].map((hour) => timed(`Call ${hour}`, 17, hour)),
          ],
          500,
        );
        const weeks = Array.from(el.shadowRoot!.querySelectorAll(".month-week"));
        const row = cell(el, 17).closest(".month-week")!;
        const next = box(weeks[weeks.indexOf(row) + 1]);
        expect(box(spanning(el, "Audit")).top).to.be.at.least(box(spanning(el, "Retreat")).bottom);
        for (const node of row.querySelectorAll(".month-cell, .spanning-event, .event-pill")) {
          expect(box(node).bottom).to.be.at.most(next.top + 0.5);
        }
      });

      it("keeps a day clear of lanes that don't cross it", async () => {
        const el = await month([allDay("Retreat", 16, 18), timed("Standup", 20, 9)]);
        const day = cell(el, 20);
        expect(day.querySelector(".month-lane-space")).to.equal(null);
      });

      it("spans a three-day event over three columns", async () => {
        const el = await month([allDay("Retreat", 16, 18)]);
        const event = box(spanning(el, "Retreat"));
        expect(event.left).to.be.closeTo(box(cell(el, 16)).left, 6);
        expect(event.right).to.be.closeTo(box(cell(el, 18)).right, 6);
      });

      it("drops on the day under the pointer in another week", async () => {
        const el = await month([allDay("Retreat", 16), allDay("Audit", 24, 26)]);
        const { changes } = record(el);
        await drag(el, spanning(el, "Retreat"), center(cell(el, 25)));
        expect((changes[0].detail.event.start as Date).getDate()).to.equal(25);
      });

      it("resizes to the day under the pointer", async () => {
        const el = await month([allDay("Retreat", 16, 17)]);
        const { changes } = record(el);
        const handle = spanning(el, "Retreat").querySelector(".resize-end")!;
        await drag(el, handle, center(cell(el, 19)));
        expect((changes[0].detail.event.start as Date).getDate()).to.equal(16);
        expect((changes[0].detail.event.end as Date).getDate()).to.equal(19);
      });

      it("lets clicks between events reach the cell", async () => {
        const el = await month([allDay("Retreat", 16)]);
        cell(el, 18).scrollIntoView({ block: "center" });
        const other = box(cell(el, 18));
        const event = box(spanning(el, "Retreat"));
        const hit = el.shadowRoot!.elementFromPoint(
          other.left + other.width / 2,
          event.top + event.height / 2,
        );
        expect(hit).to.equal(cell(el, 18));
      });
    });

    describe("clicks versus drags (gap 21)", () => {
      async function week() {
        const el = await fixture<LoomiCalendar>(
          html`<loomi-calendar editable view="week" .date=${MARCH} .events=${EVENTS} style="width:900px;height:700px"></loomi-calendar>`,
        );
        await el.updateComplete;
        await nextFrame();
        return el;
      }
      const standup = (el: LoomiCalendar) =>
        Array.from(el.shadowRoot!.querySelectorAll(".timed-event")).find((n) =>
          n.textContent!.includes("Standup"),
        )!;

      it("a click emits a click and no change", async () => {
        const el = await week();
        const { changes, clicks } = record(el);
        const node = standup(el);
        const at = center(node);
        pointer(node, "pointerdown", at.x, at.y);
        pointer(window, "pointerup", at.x, at.y);
        (node as HTMLElement).click();
        expect(changes).to.have.lengthOf(0);
        expect(clicks).to.have.lengthOf(1);
      });

      it("a sub-threshold jiggle emits no change", async () => {
        const el = await week();
        const { changes } = record(el);
        const node = standup(el);
        const at = center(node);
        pointer(node, "pointerdown", at.x, at.y);
        pointer(window, "pointermove", at.x + 2, at.y + 2);
        pointer(window, "pointerup", at.x + 2, at.y + 2);
        expect(changes).to.have.lengthOf(0);
      });

      it("a drag emits one change and no click", async () => {
        const el = await week();
        const { changes, clicks } = record(el);
        const node = standup(el);
        const at = center(node);
        await drag(el, node, { x: at.x, y: at.y + 120 });
        expect(changes).to.have.lengthOf(1);
        expect(clicks).to.have.lengthOf(0);
      });
    });
  });
});
