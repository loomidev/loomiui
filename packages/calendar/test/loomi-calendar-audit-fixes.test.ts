import { html, fixture, expect } from "@open-wc/testing";
import "../dist/index.js";
import { addMonths } from "../dist/calendar-utils.js";

type Ev = { start: Date; invitees?: { name: string; status?: string }[] };
type Cal = HTMLElement & {
  updateComplete: Promise<unknown>;
  date: Date;
  view: string;
  startHour: number;
  endHour: number;
  goNext(): void;
  openEditEventModal(event: unknown): void;
  handleEventDraftSave(event: Event): void;
  _eventDraft: Record<string, unknown>;
};
type ChangeDetail = { event: Ev } | null;

describe("loomi-calendar audit fixes", () => {
  it("moves from Jan 31 to Feb 28, not Mar 3", async () => {
    expect(addMonths(new Date(2027, 0, 31), 1).toDateString()).to.equal(
      new Date(2027, 1, 28).toDateString(),
    );
    expect(addMonths(new Date(2027, 2, 31), -1).toDateString()).to.equal(
      new Date(2027, 1, 28).toDateString(),
    );
    const el = await fixture<Cal>(
      html`<loomi-calendar .date=${new Date(2027, 0, 31)}></loomi-calendar>`,
    );
    el.goNext();
    expect(el.date.getMonth()).to.equal(1);
  });

  it("leaves Ctrl/Cmd shortcuts to the browser", async () => {
    const el = await fixture<Cal>(
      html`<loomi-calendar .date=${new Date(2027, 0, 10)}></loomi-calendar>`,
    );
    const shell = el.shadowRoot!.querySelector(".shell")!;
    for (const mod of [{ metaKey: true }, { ctrlKey: true }]) {
      const ev = new KeyboardEvent("keydown", {
        key: "r",
        ...mod,
        bubbles: true,
        composed: true,
        cancelable: true,
      });
      shell.dispatchEvent(ev);
      expect(ev.defaultPrevented).to.be.false;
    }
    await el.updateComplete;
    expect(el.view).to.equal("month");
  });

  it("drags a resource event by an hour", async () => {
    const ev0 = {
      id: "e1",
      title: "A",
      start: new Date(2027, 0, 10, 8, 0),
      end: new Date(2027, 0, 10, 9, 0),
      resourceId: "r1",
    };
    const wrap = await fixture(
      html`<div style="width:1200px"><loomi-calendar view="resource" editable .date=${new Date(2027, 0, 10)} .resources=${[{ id: "r1", label: "R1" }]} .events=${[ev0]}></loomi-calendar></div>`,
    );
    const el = wrap.querySelector("loomi-calendar") as Cal;
    await el.updateComplete;
    let detail: ChangeDetail = null;
    el.addEventListener(
      "loomi-event-change",
      (e: Event) => (detail = (e as CustomEvent<NonNullable<ChangeDetail>>).detail),
    );
    const btn = el.shadowRoot!.querySelector<HTMLElement>(".resource-timeline .timed-event")!;
    const timeline = el.shadowRoot!.querySelector<HTMLElement>(".resource-timeline")!;
    const perHour = timeline.clientWidth / (el.endHour - el.startHour);
    const r = btn.getBoundingClientRect();
    const x = r.left + 5,
      y = r.top + 5;
    btn.dispatchEvent(
      new PointerEvent("pointerdown", {
        pointerId: 1,
        clientX: x,
        clientY: y,
        bubbles: true,
        composed: true,
      }),
    );
    window.dispatchEvent(
      new PointerEvent("pointermove", { pointerId: 1, clientX: x + perHour, clientY: y }),
    );
    window.dispatchEvent(
      new PointerEvent("pointerup", { pointerId: 1, clientX: x + perHour, clientY: y }),
    );
    expect(detail?.event.start.getHours()).to.equal(9);
  });

  it("keeps existing guests' status and avatar when an event is edited", async () => {
    const guest = {
      id: "u1",
      name: "Ama",
      status: "yes",
      avatarUrl: "data:image/gif;base64,R0lGODlhAQABAAAAACw=",
    };
    const ev0 = {
      id: "e1",
      title: "A",
      start: new Date(2027, 0, 10, 8, 0),
      end: new Date(2027, 0, 10, 9, 0),
      invitees: [guest],
    };
    const el = await fixture<Cal>(
      html`<loomi-calendar editable .date=${new Date(2027, 0, 10)} .events=${[ev0]}></loomi-calendar>`,
    );
    let detail: ChangeDetail = null;
    el.addEventListener(
      "loomi-event-change",
      (e: Event) => (detail = (e as CustomEvent<NonNullable<ChangeDetail>>).detail),
    );
    el.openEditEventModal(ev0);
    el._eventDraft = { ...el._eventDraft, invitees: "Ama, Kofi" };
    el.handleEventDraftSave(new Event("loomi-ok", { cancelable: true }));
    expect(detail!.event.invitees![0]).to.deep.equal(guest);
    expect(detail!.event.invitees![1]).to.include({ name: "Kofi", status: "awaiting" });
    document.querySelectorAll("loomi-modal").forEach((m) => m.remove());
  });
});
